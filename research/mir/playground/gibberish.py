# /// script
# dependencies = ["librosa==1.1.0", "soundfile", "numpy", "imageio-ffmpeg"]
# ///
"""Prepare Voxscope's Gibberish demo: each language heard as a foreigner hears it.

    uv run research/mir/playground/gibberish.py <lines.json> <wav folder>

The input is three lines from the cast of Attrition (games.jaime.stream), in 14
languages, each also turned into made-up words with that language's own sounds:
<lines.json> holds the text, and the WAV folder the same lines read by Piper
(https://github.com/OHF-Voice/piper1-gpl), named <line>-<language>-<real|fake>-<voice>.wav.

For each language it writes, to public/voxscope/gibberish/:
  <id>.webm   four channels: the real lines in 1-2, the gibberish in 3-4, line by
              line at the same moments, so switching between them stays in place.
  <id>.json   the parts' names, each line as a passage, and the pitch of the gibberish,
              in the format of prepare.py, for app/components/voxscope/Player.vue.
And lines.json, the text of every line, real, made up and in English, for the page.
"""
import json
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf

LIVE = Path(__file__).parent.parent.parent.parent / "public/voxscope/gibberish"
LINES = [0, 3, 5]  # which of the six lines: two officers and the drill instructor
WHO = ["Qasr, fire control", "Dunes, fire control", "Dunes, drill instructor"]  # who says each, the passages' names
# id on the page: (id in the input, voice)
LANGUAGES = {
    "pt": ("pt", "cadu"), "es": ("es", "davefx"), "fr": ("fr", "gilles"), "it": ("it", "paola"),
    "en-us": ("en", "joe"), "en-gb": ("gb", "cori"),
    "zh": ("zh", "chaowen"), "ja": ("ja", "kokoro"), "ar": ("ar", "clartts"),
    "fa": ("fa", "amir"), "ru": ("ru", "denis"), "hy": ("hy", "gor"),
    "el": ("el", "rapunzelina"), "sw": ("sw", "lanfrica"),
}
SR = 22050
HOP = 256
GAP = 0.7  # seconds of quiet after each line


def main(lines_file, wavs):
    data = json.loads(Path(lines_file).read_text(encoding="utf-8"))
    langs = {lang["id"]: lang for lang in data["langs"]}
    LIVE.mkdir(parents=True, exist_ok=True)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    text = {}
    for page_id, (lang_id, voice) in LANGUAGES.items():
        real, fake, passages, at = [], [], [], 0.0
        for i in LINES:
            r, _ = librosa.load(Path(wavs) / f"{i}-{lang_id}-real-{voice}.wav", sr=SR, mono=True)
            f, _ = librosa.load(Path(wavs) / f"{i}-{lang_id}-fake-{voice}.wav", sr=SR, mono=True)
            n = max(len(r), len(f)) + int(GAP * SR)
            real.append(np.pad(r, (0, n - len(r))))
            fake.append(np.pad(f, (0, n - len(f))))
            passages.append([round(at, 2), round(at + max(len(r), len(f)) / SR, 2)])
            at += n / SR
        real, fake = np.concatenate(real), np.concatenate(fake)
        four = np.stack([real, real, fake, fake], axis=1)
        wav = LIVE / f"{page_id}.wav"
        sf.write(wav, four, SR, subtype="PCM_16")
        # channelmap keeps the channels in order (as in prepare.py): a layout alone would remix them
        subprocess.run([ffmpeg, "-v", "error", "-y", "-i", wav, "-af", "channelmap=0-0|1-1|2-2|3-3:quad",
                        "-c:a", "libopus", "-mapping_family", "1", "-b:a", "128k", LIVE / f"{page_id}.webm"], check=True)
        wav.unlink()
        f0, voiced, _ = librosa.pyin(fake, fmin=65, fmax=500, sr=SR, hop_length=HOP)
        midi = [round(float(m), 2) if v else None for m, v in zip(librosa.hz_to_midi(f0), voiced)]
        out = {"parts": ["real", "gibberish"], "passages": passages, "labels": WHO, "step": HOP / SR, "midi": midi}
        (LIVE / f"{page_id}.json").write_text(json.dumps(out), encoding="utf-8")
        text[page_id] = [{"real": langs[lang_id]["lines"][i]["real"], "fake": langs[lang_id]["lines"][i]["fake"], "en": data["who"][i]["en"]} for i in LINES]
        print(f"{page_id}: {at:.1f} s, {voice}, {(LIVE / f'{page_id}.webm').stat().st_size // 1024} KB")
    (LIVE / "lines.json").write_text(json.dumps(text, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:3])
