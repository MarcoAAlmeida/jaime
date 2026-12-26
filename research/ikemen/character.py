"""Reads one IKEMEN GO / M.U.G.E.N character folder: its .def, animations (.air) and drawings (.sff).

The .sff decoder is boterie's studio/scripts/ikemen_sff.py, found in refers_to/boterie or ../boterie.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
for studio in (ROOT / "refers_to/boterie/studio/scripts", ROOT.parent / "boterie/studio/scripts"):
    if (studio / "ikemen_sff.py").is_file():
        sys.path.insert(0, str(studio))
        break
import ikemen_sff  # noqa: E402

FRAME = re.compile(r"\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)")
BOX = re.compile(r"(?i)\s*clsn([12])\s*\[\d+\]\s*=\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)")
HEAD = re.compile(r"(?i)\s*clsn([12])(default)?\s*:")


def text(path):
    return path.read_bytes().decode("utf-8", "replace") if path.is_file() else ""


def actions(air):
    """{action: [frame]}; a frame has its drawing, its time in ticks (60 a second) and its boxes"""
    out, now, default, once, target = {}, None, {}, {}, None
    for line in air.splitlines():
        line = line.split(";")[0]
        if m := re.match(r"(?i)\s*\[begin action\s+(-?\d+)\s*\]", line):
            now = out.setdefault(int(m[1]), [])
            default, once, target = {}, {}, None
        elif now is None:
            continue
        elif m := HEAD.match(line):
            target = default if m[2] else once
            target[m[1]] = []
        elif (m := BOX.match(line)) and target is not None:
            target.setdefault(m[1], []).append(tuple(int(v) for v in m.groups()[1:]))
        elif m := FRAME.match(line):
            g, i, x, y, ticks = (int(v) for v in m.groups())
            boxes = {**default, **once}
            now.append({"sprite": (g, i), "offset": (x, y), "ticks": ticks,
                        "hit": boxes.get("1", []), "hurt": boxes.get("2", [])})
            once = {}
    return out


class Character:
    def __init__(self, folder):
        self.folder = Path(folder)
        found = [d for d in sorted(self.folder.glob("*.def")) if re.search(r"(?mi)^\s*anim\s*=", text(d))]
        if not found:
            raise ValueError(f"no character in {folder}")
        self.definition = next((d for d in found if d.stem.lower() == self.folder.name.lower()), found[0])
        self.source = text(self.definition)
        self.actions = actions(text(self.file("anim")))

    def value(self, key):
        m = re.search(rf'(?mi)^\s*{key}\s*=\s*"?([^;\r\n"]*)', self.source)
        return m[1].strip() if m else ""

    def file(self, key):
        return self.folder / (self.value(key).replace("\\", "/") or "?")

    def drawings(self, wanted=lambda action: True):
        return {f["sprite"] for a, frames in self.actions.items() if wanted(a) for f in frames if f["sprite"][0] >= 0}

    def code_lines(self):
        files = re.findall(r"(?mi)^\s*(?:st\d*|cns|cmd)\s*=\s*([^;\r\n]+)", self.source)
        return sum(len(text(self.folder / f.strip().replace("\\", "/")).splitlines()) for f in files)

    def images(self, sprites=None, palette=1):
        act = self.file(f"pal{palette}")
        return ikemen_sff.read(self.file("sprite"), sprites, act.read_bytes() if act.is_file() else None)
