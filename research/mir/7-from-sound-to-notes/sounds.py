# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile", "matplotlib", "playwright"]
# ///
"""The sounds Strudel has for a melody: the basic waves, a vowel filter and recorded voices.

    uv run research/mir/7-from-sound-to-notes/sounds.py [name ...]      ("figure" for only waves.png; after melody2.py; the site must run at localhost:3000)

Writes wave-*.mp3 (one phrase on each wave), tune-*.mp3 (the whole excerpt on other sounds) and waves.png.
"""
import json
import re
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from tape import RATE, strudel  # noqa: E402

start = json.loads((HERE / "melody2.json").read_text(encoding="utf-8"))["starts"]["second"]
singer = (HERE / "second.strudel").read_text(encoding="utf-8").split("// the bass")[0].replace(".lpf(2500)", "")
voice = sf.read(HERE / "voice.mp3", always_2d=True)[0]
level = lambda y: np.sqrt(np.mean(y[np.abs(y).max(axis=1) > 0.005] ** 2))


def save(name, x, seconds):
    """Placed where the singer starts, and as loud as the singer."""
    x = np.pad(x, ((round(start * RATE), seconds * RATE), (0, 0)))[:seconds * RATE]
    gain = min(level(voice) / level(x), 0.95 / np.abs(x).max())
    sf.write(HERE / f"{name}.mp3", x * gain, RATE, format="MP3", subtype="MPEG_LAYER_III")
    print(f"{name}: gain {gain:.2f}")


TUNES = {"tune-triangle": '.s("triangle")', "tune-sawtooth": '.s("sawtooth")', "tune-vowel": '.s("sawtooth").vowel("a")',
         "tune-oohs": '.s("gm_voice_oohs")', "tune-sax": '.s("gm_tenor_sax")'}
WAVES = ("sine", "triangle", "square", "sawtooth")
HELD = {**{w: f'note("a3").s("{w}")' for w in WAVES}, "sawtooth, vowel a": 'note("a3").s("sawtooth").vowel("a")'}
held = {}
with strudel("/notes/mir/7-from-sound-to-notes") as record:
    for name, code in HELD.items():
        held[name] = record(f"setcpm(40)\n{code}.gain(.5)", 1.4, warm_up=1)[RATE // 5:RATE // 5 + RATE].mean(axis=1)
    wanted = lambda name: not sys.argv[1:] or name in sys.argv[1:]  # noqa: E731
    for wave in filter(lambda w: wanted(f"wave-{w}"), WAVES):
        save(f"wave-{wave}", record(re.sub(r'\.s\("triangle"\)', f'.s("{wave}")', singer), 7.4), 10)
    for name, sound in ((n, s) for n, s in TUNES.items() if wanted(n)):
        save(name, record(re.sub(r'\.s\("triangle"\)', lambda _: sound, singer), 28.5, warm_up=8), 30)

# One second of a held A (220 Hz): its shape, and how strong each multiple of 220 Hz is
fig, axes = plt.subplots(len(held), 2, figsize=(7.5, 7), gridspec_kw={"width_ratios": [1, 1.5]}, sharex="col")
for (shape, bars), (name, y) in zip(axes, held.items()):
    n = round(RATE / 220 * 3)
    up = np.flatnonzero((y[:-n - 1] <= 0) & (y[1:-n] > 0))[0]
    shape.plot(np.arange(n) / RATE * 1000, y[up:up + n] / np.abs(y).max(), color="#c8321f", lw=1.5)
    power = np.abs(np.fft.rfft(y * np.hanning(len(y))))
    parts = np.array([power[220 * k - 3:220 * k + 4].max() for k in range(1, 17)])
    bars.bar(range(1, 17), parts / parts.max(), color="#2b6384", width=0.6)
    print(name, np.round(parts[:8] / parts.max(), 2))
    shape.set_ylabel(name.replace(", ", ",\n"), rotation=0, ha="right", va="center"); shape.set_yticks([]); bars.set_yticks([])
    for ax in (shape, bars):
        ax.spines[["top", "right", "left"]].set_visible(False)
axes[0][0].set_title("Shape of the wave", fontsize=10); axes[0][1].set_title("What it is made of", fontsize=10)
axes[-1][0].set_xlabel("Milliseconds"); axes[-1][1].set_xlabel("Multiple of the note's frequency"); axes[-1][1].set_xticks(range(1, 17))
fig.tight_layout(); fig.savefig(HERE / "waves.png", dpi=130)
