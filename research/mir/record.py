# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile", "playwright"]
# ///
"""Record the Strudel patterns of preview.html to listen/strudel/*.wav, silently.

    uv run research/mir/record.py [name ...]      (preview.py must be running; uses the installed Chrome or Edge)

Each file covers the same 15 seconds as its clip: the pattern starts where its first bar starts.
"""
import base64
import sys

import numpy as np
import soundfile as sf
from playwright.sync_api import sync_playwright

from preview import HERE, LEADS

# Everything bound for the speakers goes to a recorder instead.
TAP = """
const connect = AudioNode.prototype.connect;
window.tap = null;
AudioNode.prototype.connect = function (to, ...rest) {
  if (!(to instanceof AudioDestinationNode)) return connect.call(this, to, ...rest);
  if (!window.tap) window.tap = new GainNode(this.context, { channelCount: 2, channelCountMode: "explicit" });
  return connect.call(this, window.tap);
};
window.record = async (clip, seconds) => {
  const section = document.querySelector(`[data-clip="${clip}"]`), editor = section.querySelector("strudel-editor").editor;
  const wait = s => new Promise(r => setTimeout(r, s * 1000));
  editor.evaluate(); await wait(6); editor.stop(); await wait(2);   // first pass loads the sounds
  const context = window.tap.context;
  if (!window.tape) {
    const code = `registerProcessor("tape", class extends AudioWorkletProcessor {
      process([input]) { if (input[0]) this.port.postMessage([input[0].slice(), (input[1] || input[0]).slice()]); return true; } })`;
    await context.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
    window.tape = new AudioWorkletNode(context, "tape");
    connect.call(window.tap, window.tape);
    connect.call(window.tape, context.destination);                 // it outputs silence, but must be connected to run
  }
  const blocks = []; window.tape.port.onmessage = e => blocks.push(e.data);
  editor.evaluate(); await wait(seconds + 1); editor.stop(); await wait(0.5);
  window.tape.port.onmessage = null;
  const out = new Float32Array(blocks.length * 256);
  blocks.forEach(([l, r], b) => { for (let i = 0; i < 128; i++) { out[b * 256 + 2 * i] = l[i]; out[b * 256 + 2 * i + 1] = r[i]; } });
  const bytes = new Uint8Array(out.buffer); let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { rate: context.sampleRate, data: btoa(text), error: String(editor.repl.state.error || "") };
};
"""

folder = HERE / "listen" / "strudel"
folder.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    for channel in ("chrome", "msedge"):
        try:
            browser = p.chromium.launch(channel=channel, args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
            break
        except Exception as problem:
            print(f"{channel}: {str(problem).splitlines()[0]}")
    page = browser.new_page()
    page.add_init_script(TAP)
    page.goto("http://localhost:8123/preview.html")
    page.wait_for_function("[...document.querySelectorAll('strudel-editor')].every(e => e.editor?.code)")
    for clip, lead in LEADS.items():
        if sys.argv[1:] and clip not in sys.argv[1:]:
            continue
        got = page.evaluate("([c, s]) => record(c, s)", [clip, 15])
        rate, x = int(got["rate"]), np.frombuffer(base64.b64decode(got["data"]), dtype=np.float32).reshape(-1, 2)
        loud = np.flatnonzero(np.abs(x).max(axis=1) > 0.002)
        if got["error"] or not len(loud):
            raise SystemExit(f"{clip}: no sound. {got['error']}")
        out = np.concatenate([np.zeros((round(lead * rate), 2), dtype=np.float32), x[loud[0]:]])[:15 * rate]  # every pattern starts on its first step
        peak = float(np.abs(out).max())
        out *= min(1.0, 0.97 / peak)  # turn down rather than clip
        sf.write(folder / f"{clip}.wav", out, rate, subtype="PCM_24")
        print(f"{clip}: {len(out) / rate:.2f} s at {rate} Hz, starts at {lead:.2f} s, peak {peak:.2f}")
    browser.close()
