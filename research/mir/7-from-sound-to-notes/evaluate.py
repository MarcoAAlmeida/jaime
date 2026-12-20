# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "soundfile", "matplotlib"]
# ///
"""How close is each Strudel recording to the singer? The same pitch tracker listens to both.

    uv run research/mir/7-from-sound-to-notes/evaluate.py      (after record_melody.py)

Writes recorded.json and evaluation.png.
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
MIR = HERE.parent
RATE, HOP = 44100, 256


def track(y, low, high, frame):
    hz, voiced, _ = librosa.pyin(y, sr=RATE, fmin=low, fmax=high, frame_length=frame, hop_length=HOP)
    loud = librosa.feature.rms(y=y, frame_length=frame, hop_length=HOP)[0]
    return librosa.hz_to_midi(np.where(voiced & (20 * np.log10(loud / np.percentile(loud, 95) + 1e-6) > -30), hz, np.nan))


def stem(name):
    return sf.read(MIR / f"listen/6-separation/full/htdemucs/audio4/{name}.wav", always_2d=True, dtype="float32")[0][15 * RATE:45 * RATE].mean(axis=1)


VOICE, BASS = (130, 1050, 2048), (35, 260, 4096)
truth = {"voice": track(stem("vocals"), *VOICE), "bass": track(stem("bass"), *BASS)}
ms = 1000 * HOP / RATE
results, curves = {}, {}
for key in ("first", "second", "bass"):
    y = sf.read(MIR / f"listen/7-notes/strudel {key}.wav", always_2d=True, dtype="float32")[0].mean(axis=1)
    heard = curves[key] = track(y, *(BASS if key == "bass" else VOICE))
    real = truth["bass" if key == "bass" else "voice"]
    sung = ~np.isnan(real)

    def score(shift):
        return 100 * float(np.mean(np.nan_to_num(np.abs(np.roll(heard, shift) - real)[sung], nan=99) < 0.6))

    near = {s: score(s) for s in range(-35, 36)}
    best = max(near, key=near.get)
    far = [score(s) for s in range(round(2000 / ms), len(real) - round(2000 / ms), 7)]  # at least two seconds out of place
    gap = np.abs(heard - real)[sung]
    results[key] = {"right": round(score(0)), "silent": round(100 * float(np.isnan(gap).mean())), "wrong": round(100 * float((np.nan_to_num(gap) >= 0.6).mean())),
                    "best": round(near[best]), "move_ms": round(best * ms), "by_chance": round(float(np.mean(far))), "luckiest": round(max(far))}
    print(key, results[key])
(HERE / "recorded.json").write_text(json.dumps(results, indent=1), encoding="utf-8")

times = librosa.times_like(truth["voice"], sr=RATE, hop_length=HOP)
fig, axes = plt.subplots(2, 1, figsize=(7.5, 4.8), sharex=True, sharey=True)
for ax, key, title in zip(axes, ("first", "second"), ("First attempt", "Second attempt")):
    ax.plot(times, truth["voice"], color="#b4b9c1", lw=3.5, label="the singer")
    ax.plot(times, curves[key], color="#c8321f", lw=1.3, label="Strudel")
    ax.set_title(title, loc="left", fontsize=10); ax.spines[["top", "right"]].set_visible(False); ax.set_ylabel("Note")
axes[0].set_xlim(9.5, 18); axes[0].set_ylim(60, 74); axes[0].set_yticks(range(60, 75, 2), [librosa.midi_to_note(m) for m in range(60, 75, 2)])
axes[1].set_xlabel("Time in the excerpt (seconds)"); axes[0].legend(loc="lower right", bbox_to_anchor=(1, 1), ncols=2, frameon=False)
fig.tight_layout(); fig.savefig(HERE / "evaluation.png", dpi=130)
