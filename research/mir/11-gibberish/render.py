# /// script
# dependencies = ["piper-tts[zh,ja]==1.9.2"]
# ///
"""Read every line of lines.json aloud with Piper, real and made up.

    node research/mir/11-gibberish/make.mjs
    uv run research/mir/11-gibberish/render.py           every language
    uv run research/mir/11-gibberish/render.py el sw     only these

Voices download once to listen/voices/; the recordings go to
listen/11-gibberish/<line>-<language>-<real|fake>-<voice>.wav (listen/ is not
in git). A file that already exists is kept. Then
research/mir/playground/gibberish.py builds Voxscope's demo from them.
"""
import json
import sys
import wave
from pathlib import Path

from piper import PiperVoice
from piper.download_voices import download_voice

HERE = Path(__file__).parent
LISTEN = HERE.parent / "listen"
VOICES = LISTEN / "voices"
OUT = LISTEN / "11-gibberish"
LOCALE = {"pt": "pt_BR", "es": "es_ES", "fr": "fr_FR", "it": "it_IT", "en": "en_US", "gb": "en_GB", "zh": "zh_CN",
          "ja": "ja_JP", "ar": "ar_JO", "fa": "fa_IR", "ru": "ru_RU", "hy": "hy_AM", "el": "el_GR", "sw": "sw_CD"}


def main(only):
    data = json.loads((HERE / "lines.json").read_text(encoding="utf-8"))
    VOICES.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    for lang in data["langs"]:
        if only and lang["id"] not in only:
            continue
        for name in lang["voices"]:
            model = VOICES / f"{LOCALE[lang['id']]}-{name}-medium.onnx"
            if not model.exists():
                download_voice(model.stem, VOICES)
            voice = PiperVoice.load(str(model))
            for i, line in enumerate(lang["lines"]):
                for kind in ("real", "fake"):
                    file = OUT / f"{i}-{lang['id']}-{kind}-{name}.wav"
                    if not line[kind] or file.exists():
                        continue
                    with wave.open(str(file), "wb") as w:
                        voice.synthesize_wav(line[kind], w)
                    print(file.name)


if __name__ == "__main__":
    main(set(sys.argv[1:]))
