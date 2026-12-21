# /// script
# requires-python = ">=3.11"
# dependencies = ["librosa==1.1.0", "numpy", "soundfile", "matplotlib", "praat-parselmouth==0.4.7"]
# ///
"""Chapter 9, lesson 2: an oral "a" and a nasal "ã", both sung by Gilberto Gil in Oslodum.

    uv run research/mir/9-voices/nasal.py

Needs Gil's voice on its own: Oslodum through Demucs, then its voice part through Mel-Roformer Karaoke (see the
lesson on separating a lead singer from a chorus). The two notes were heard by ear: S1 as "a", S12 as "ã".
Writes nasal-a.mp3, nasal-an.mp3, nasal.png and nasal.json.
"""
import json
from pathlib import Path

import librosa
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import parselmouth
import soundfile as sf

HERE = Path(__file__).resolve().parent
GIL = HERE.parent / ("listen/9-voices/lead/mel_band_roformer_karaoke_aufr33_viperx_sdr_10/"
                     "vocals_(Vocals)_mel_band_roformer_karaoke_aufr33_viperx_sdr_10.wav")
NOTES = {"a": ("“a”", 36.52, 37.16), "an": ("“ã”", 143.89, 144.42)}  # S1 and S12 of the listening test
HARMONICS = 8

x, rate = sf.read(GIL, always_2d=True, dtype="float32")
x = x.mean(axis=1)
out = {}
fig, ax = plt.subplots(figsize=(8, 4))
for (key, (label, start, end)), colour, shift in zip(NOTES.items(), ("#2b6587", "#c8321f"), (0, 0)):
    part = x[int((start + 0.05) * rate):int((end - 0.05) * rate)]
    f0 = float(np.nanmedian(librosa.pyin(part, fmin=65, fmax=600, sr=rate)[0]))
    spec = np.abs(np.fft.rfft(part * np.hanning(len(part)), n=1 << 17))
    freqs = np.fft.rfftfreq(1 << 17, 1 / rate)
    levels = np.array([20 * np.log10(spec[(freqs > h * f0 - 15) & (freqs < h * f0 + 15)].max()) for h in range(1, HARMONICS + 1)])
    levels -= levels.max()
    sound = parselmouth.Sound(part.astype(np.float64), sampling_frequency=rate)
    track = sound.to_formant_burg(max_number_of_formants=5, maximum_formant=5000)
    times = np.linspace(0.05, sound.duration - 0.05, 15)
    formants = [round(float(np.nanmedian([track.get_value_at_time(n, t) for t in times]))) for n in (1, 2)]
    out[key] = {"start": start, "end": end, "note_hz": round(f0), "harmonics_hz": [round(h * f0) for h in range(1, HARMONICS + 1)],
                "harmonics_db": [round(float(v), 1) for v in levels], "praat_f1_f2": formants}
    ax.bar(np.arange(1, HARMONICS + 1) * f0 + shift, levels + 45, bottom=-45, width=18, color=colour, label=f"{label}, {f0:.0f} Hz")
    clip = x[int((start - 0.6) * rate):int((end + 0.6) * rate)]
    fade = np.linspace(0, 1, int(0.05 * rate))
    clip = clip / np.abs(clip).max() * 0.8
    clip[:len(fade)] *= fade
    clip[-len(fade):] *= fade[::-1]
    sf.write(HERE / f"nasal-{key}.mp3", clip, rate, format="MP3", subtype="MPEG_LAYER_III")
    print(key, out[key])
ax.axvspan(700, 1000, color="#999", alpha=0.15)
ax.text(850, 2, "the mouth's first formant\nin Gil's “a”", ha="center", va="bottom", fontsize=9, color="#555")
ax.set_ylim(-45, 12); ax.set_xlim(0, 2100)
ax.set_xlabel("Frequency (Hz)"); ax.set_ylabel("dB below the loudest harmonic")
ax.set_title("Gil's harmonics, “a” against “ã”", loc="left")
ax.legend(frameon=False, loc="upper right")
for side in ("top", "right"):
    ax.spines[side].set_visible(False)
fig.tight_layout(); fig.savefig(HERE / "nasal.png", dpi=130, facecolor="white"); plt.close(fig)
(HERE / "nasal.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
