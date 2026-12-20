"""Record Strudel silently, from a pattern editor on a page of the local site (http://localhost:3000)."""
import base64
from contextlib import contextmanager

import librosa
import numpy as np
from playwright.sync_api import sync_playwright

RATE = 44100

# Everything bound for the speakers goes to a recorder instead.
TAP = """
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function (to, ...rest) {
  if (!(to instanceof AudioDestinationNode) || this.context instanceof OfflineAudioContext) return connect.call(this, to, ...rest);
  if (!window.tap) window.tap = new GainNode(this.context, { channelCount: 2, channelCountMode: "explicit" });
  return connect.call(this, window.tap);
};
window.startTape = async () => {
  const context = window.tap.context;
  if (!window.tape) {
    const code = `registerProcessor("tape", class extends AudioWorkletProcessor {
      process([input]) { if (input[0]) this.port.postMessage([input[0].slice(), (input[1] || input[0]).slice()]); return true; } })`;
    await context.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
    window.tape = new AudioWorkletNode(context, "tape");
    connect.call(window.tap, window.tape);
    connect.call(window.tape, context.destination);
  }
  window.blocks = []; window.first = -1;
  window.tape.port.onmessage = e => {
    if (window.first < 0 && e.data[0].some(v => Math.abs(v) > 0.002)) window.first = window.blocks.length;
    window.blocks.push(e.data);
  };
  return context.sampleRate;
};
window.stopTape = () => {
  window.tape.port.onmessage = null;
  const out = new Float32Array(window.blocks.length * 256);
  window.blocks.forEach(([l, r], b) => { for (let i = 0; i < 128; i++) { out[b * 256 + 2 * i] = l[i]; out[b * 256 + 2 * i + 1] = r[i]; } });
  const bytes = new Uint8Array(out.buffer); let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { rate: window.tap.context.sampleRate, data: btoa(text) };
};
"""


@contextmanager
def strudel(path):
    """Gives record(code, seconds), which returns the sound from its first audible moment, as (samples, 2)."""
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
        page = browser.new_page()
        page.add_init_script(TAP)
        page.goto(f"http://localhost:3000{path}", wait_until="networkidle")
        editor = page.get_by_test_id("pattern-editor").last
        editor.scroll_into_view_if_needed()
        content = editor.locator(".cm-content")
        content.wait_for(timeout=60000)
        page.wait_for_timeout(4000)
        play, stop = editor.get_by_test_id("pattern-play"), editor.get_by_test_id("pattern-stop")

        def record(code, seconds, warm_up=5):
            content.click()
            page.keyboard.press("Control+a")
            page.keyboard.insert_text(code.strip())
            play.click(); page.wait_for_timeout(warm_up * 1000); stop.click(); page.wait_for_timeout(2500)  # loads the sounds
            if editor.get_by_text("Pattern error").count():
                raise SystemExit(f"pattern error in:\n{code}")
            rate = page.evaluate("startTape()")
            play.click()
            # Strudel can take a while to start, so count from the first sound
            page.wait_for_function("n => first >= 0 && blocks.length - first > n", arg=(seconds + 5) * rate / 128, timeout=(seconds + 40) * 1000)
            stop.click()
            got = page.evaluate("stopTape()")
            page.wait_for_timeout(1500)
            x = np.frombuffer(base64.b64decode(got["data"]), dtype=np.float32).reshape(-1, 2)
            x = librosa.resample(x.T, orig_sr=got["rate"], target_sr=RATE).T
            loud = np.abs(x).max(axis=1) > 0.002
            # A click is over in a moment: the start is the first sound still there for most of the next 50 ms
            n = RATE // 20
            lasting = np.convolve(loud, np.ones(n), "full")[n - 1:][:len(loud)] > 0.6 * n
            start = np.flatnonzero(loud & lasting)
            if not len(start):
                raise SystemExit(f"no sound from:\n{code}")
            x = x[start[0]:][:round(seconds * RATE)]
            if len(x) < seconds * RATE - RATE // 2:
                raise SystemExit(f"only {len(x) / RATE:.1f} of {seconds} seconds from:\n{code}")
            return x

        yield record
        browser.close()
