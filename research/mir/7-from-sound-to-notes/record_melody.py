# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile", "playwright"]
# ///
"""Record what Strudel plays for both attempts, silently, from the note's own page.

    uv run research/mir/7-from-sound-to-notes/record_melody.py      (after melody2.py; the site must run at localhost:3000)

Writes listen/7-notes/strudel *.wav, and first-strudel.mp3, second-strudel.mp3, bass-strudel.mp3 for the player.
"""
import base64
import json
import re
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
MIR = HERE.parent
OUT = MIR / "listen" / "7-notes"
OUT.mkdir(parents=True, exist_ok=True)
RATE, SECONDS = 44100, 30

# Everything bound for the speakers goes to a recorder instead (as in record.py).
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
  window.blocks = []; window.tape.port.onmessage = e => window.blocks.push(e.data);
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

data = json.loads((HERE / "melody2.json").read_text(encoding="utf-8"))
# The patterns exactly as the note shows them
codes = re.findall(r"::strudel-pattern\n---\ncode: \|\n(.*?)\n---", (HERE / "README.md").read_text(encoding="utf-8"), re.S)
first, second = ("\n".join(line[2:] for line in c.split("\n")) for c in codes)
head, rest = second.split("// the singer", 1)
singer, bass = rest.split("// the bass", 1)
parts = {"first": first, "second": head + "// the singer" + singer, "bass": head + "// the bass" + bass}

takes = {}
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
    for key, code in parts.items():
        page = browser.new_page()
        page.add_init_script(TAP)
        page.goto("http://localhost:3000/notes/mir/7-from-sound-to-notes", wait_until="networkidle")
        editor = page.get_by_test_id("pattern-editor").last
        editor.scroll_into_view_if_needed()
        content = editor.locator(".cm-content")
        content.wait_for(timeout=60000)
        page.wait_for_timeout(4000)
        content.click()
        page.keyboard.press("Control+a")
        page.keyboard.insert_text(code.rstrip())
        play, stop = editor.get_by_test_id("pattern-play"), editor.get_by_test_id("pattern-stop")
        play.click(); page.wait_for_timeout(5000); stop.click(); page.wait_for_timeout(2000)  # first pass loads the sounds
        if editor.get_by_text("Pattern error").count():
            raise SystemExit(f"{key}: pattern error")
        page.evaluate("startTape()")
        play.click(); page.wait_for_timeout((SECONDS + 5) * 1000); stop.click()
        got = page.evaluate("stopTape()")
        page.close()
        x = np.frombuffer(base64.b64decode(got["data"]), dtype=np.float32).reshape(-1, 2)
        x = librosa.resample(x.T, orig_sr=got["rate"], target_sr=RATE).T
        loud = np.flatnonzero(np.abs(x).max(axis=1) > 0.002)
        if not len(loud):
            raise SystemExit(f"{key}: no sound")
        start = data["starts"][key]  # the first note's place in the excerpt
        begin = loud[0] - round(start * RATE)
        x = np.pad(x, ((max(0, -begin), SECONDS * RATE), (0, 0)))[max(0, begin):][:SECONDS * RATE]
        sf.write(OUT / f"strudel {key}.wav", x, RATE, subtype="PCM_24")
        takes[key] = x
        print(f"{key}: first note at {start:.2f} s, peak {np.abs(x).max():.2f}")
    browser.close()

# As loud as the singer, so the comparison is about the tune. The second attempt and its bass keep Strudel's balance.
level = lambda y: np.sqrt(np.mean(y[np.abs(y).max(axis=1) > 0.005] ** 2))
voice = sf.read(HERE / "voice.mp3", always_2d=True)[0]
gains = {k: level(voice) / level(takes[k]) for k in ("first", "second")}
gains["bass"] = gains["second"]
for key, x in takes.items():
    y = x * gains[key]
    print(f"{key}: gain {gains[key]:.2f}, peak {np.abs(y).max():.2f}")
    sf.write(HERE / f"{key}-strudel.mp3", np.clip(y, -1, 1), RATE, format="MP3", subtype="MPEG_LAYER_III")
