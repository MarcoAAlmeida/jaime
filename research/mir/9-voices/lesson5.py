# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "soundfile", "matplotlib"]
# ///
"""Chapter 9, lesson 5: one voice out of many. Gilberto Gil and the chorus in Oslodum.

    uv run research/mir/9-voices/lesson5.py

Needs, under listen/: Oslodum through Demucs (chapter 6), then its voice part through two karaoke models with
python-audio-separator 0.49.1 (see the README's Do it yourself). Measures how loud and how wide in stereo the lead and
the chorus are, and writes the clips for the two moments heard by ear (R6 and R7), l5-spectrograms.png and lesson5.json.
"""
import json
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
LISTEN = HERE.parent / "listen"
VOICES = LISTEN / "6-separation/full/htdemucs/audio-7/vocals.wav"
MODELS = {
    "A": "mel_band_roformer_karaoke_aufr33_viperx_sdr_10",
    "B": "UVR_MDXNET_KARA_2",
}
MOMENTS = {"R6": 184, "R7": 215}  # seconds; 8 s each, as in the listening test
LENGTH = 8


def model(key, which):
    name = MODELS[key]
    kind = "Vocals" if which == "lead" else "Instrumental"
    return LISTEN / "9-voices/lead" / name / f"vocals_({kind})_{name}.wav"


parts = {"all voices": VOICES, **{f"{k} {w}": model(k, w) for k in MODELS for w in ("lead", "chorus")}}
audio = {name: sf.read(path, dtype="float32") for name, path in parts.items()}
rate = audio["all voices"][1]
out = {"power_share": {}, "stereo_width": {}, "moments": MOMENTS}

# How the voice part's power is shared, and how wide each part is in stereo
total = float((audio["all voices"][0] ** 2).sum())
for name, (x, _) in audio.items():
    out["power_share"][name] = round(float((x ** 2).sum()) / total, 3)
    frames = librosa.util.frame(x.T, frame_length=4096, hop_length=2048)  # (2, 4096, n)
    mid = ((frames[0] + frames[1]) / 2) ** 2
    side = ((frames[0] - frames[1]) / 2) ** 2
    level = 10 * np.log10(mid.mean(axis=0) + side.mean(axis=0) + 1e-12)
    on = level > np.percentile(level, 95) - 30  # where this part is sounding
    out["stereo_width"][name] = round(float(side.mean(axis=0)[on].sum() / mid.mean(axis=0)[on].sum()), 3)
print(json.dumps(out, indent=1))

# Clips: same volume scale for all
peak = max(np.abs(x).max() for x, _ in audio.values())
names = {"all voices": "all", "A lead": "a-lead", "A chorus": "a-chorus", "B lead": "b-lead", "B chorus": "b-chorus"}
for moment, start in MOMENTS.items():
    for name, (x, _) in audio.items():
        clip = x[int(start * rate):int((start + LENGTH) * rate)] / peak * 0.9
        fade = np.linspace(0, 1, int(0.05 * rate))[:, None]
        clip[:len(fade)] *= fade
        clip[-len(fade):] *= fade[::-1]
        sf.write(HERE / f"l5-{moment.lower()}-{names[name]}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")

# Spectrograms of R6: everyone, then model A's two parts
plt.rcParams.update({"font.size": 10})
fig, axes = plt.subplots(1, 3, figsize=(12, 3.6), sharey=True)
for ax, (name, label) in zip(axes, [("all voices", "All the voices (Demucs)"), ("A lead", "Model A: Gil"), ("A chorus", "Model A: the chorus")]):
    x = audio[name][0][int(MOMENTS["R6"] * rate):int((MOMENTS["R6"] + LENGTH) * rate)].mean(axis=1)
    db = librosa.amplitude_to_db(np.abs(librosa.stft(x, n_fft=2048, hop_length=512)), ref=np.abs(librosa.stft(
        audio["all voices"][0][int(MOMENTS["R6"] * rate):int((MOMENTS["R6"] + LENGTH) * rate)].mean(axis=1), n_fft=2048, hop_length=512)).max())
    freqs = librosa.fft_frequencies(sr=rate, n_fft=2048)
    keep = freqs <= 4000
    times = np.arange(db.shape[1]) * 512 / rate
    ax.pcolormesh(times, freqs[keep], db[keep], vmin=-70, vmax=0, cmap="magma", shading="auto")
    ax.set_title(label, loc="left", fontsize=10)
    ax.set_xlabel("Seconds from 3:04")
axes[0].set_ylabel("Frequency (Hz)")
fig.tight_layout(); fig.savefig(HERE / "l5-spectrograms.png", dpi=130, facecolor="white"); plt.close(fig)
(HERE / "lesson5.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
