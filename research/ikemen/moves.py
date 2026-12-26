"""Plays IKEMEN GO animations into animated pictures, with the game's own timing.

Reads a character's sprites and .air file, and draws one or more fighters side by side on one ground line.
Used by evening_figures.py (note 4) and special_figures.py (note 5). Needs boterie's studio/scripts/ikemen_sff.py.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
BOTERIE = HERE.parents[2] / "boterie"
CHARS = Path("C:/Games/Ikemen_GO-2/chars")
sys.path.insert(0, str(BOTERIE / "studio/scripts"))
import ikemen_sff  # noqa: E402

PANEL, INK, SOFT, GREEN, RED, BLUE = (30, 30, 36), (238, 238, 238), (165, 165, 175), (76, 175, 80), (229, 83, 75), (90, 150, 255)
font = lambda s: ImageFont.truetype("segoeui.ttf", s)


def read_air(path):
    """{action: [frame]}: sprite, offset, ticks, flip, blend, scale, and the red and blue boxes."""
    acts, cur, box, default, frame_box = {}, None, None, {}, {}
    for line in path.read_bytes().decode("latin-1").splitlines():
        line = line.split(";")[0].strip()
        if m := re.match(r"\[begin action\s+(\d+)\]", line, re.I):
            cur, default, frame_box = acts.setdefault(int(m[1]), []), {}, {}
        elif m := re.match(r"clsn([12])(default)?\s*:", line, re.I):
            box = (default if m[2] else frame_box).setdefault(int(m[1]), [])
            box.clear()
        elif m := re.match(r"clsn[12]\[\d+\]\s*=\s*(.+)", line, re.I):
            box.append([float(v) for v in m[1].split(",")[:4]])
        elif cur is not None and re.match(r"-?\d+\s*,", line):
            f = [v.strip() for v in line.split(",")] + [""] * 9
            cur.append({"sprite": (int(f[0]), int(f[1])), "at": (float(f[2] or 0), float(f[3] or 0)), "ticks": int(f[4]),
                        "flip": f[5].upper(), "add": f[6].upper().startswith("A"),
                        "scale": (float(f[7] or 1), float(f[8] or 1)), "boxes": {**{k: list(v) for k, v in default.items()}, **frame_box}})
            frame_box = {}
    return acts


class Fighter:
    def __init__(self, folder, sff, air, act=None):
        d = CHARS / folder
        self.sprites = ikemen_sff.read(d / sff, act=(d / act).read_bytes() if act else None)
        self.air = read_air(d / air)

    def steps(self, action, hold=36):
        """The action as (frame, ticks); a frame held for ever gets `hold` ticks."""
        return [(f, f["ticks"] if f["ticks"] > 0 else hold) for f in self.air[action]]

    def draw(self, im, f, x, y, zoom, extra=1.0):
        """Draws one animation frame with its ground point at x, y."""
        if f["sprite"] not in self.sprites:
            return
        pic, (ax, ay) = self.sprites[f["sprite"]]
        sx, sy = zoom * extra * f["scale"][0], zoom * extra * f["scale"][1]
        size = max(1, round(pic.width * sx)), max(1, round(pic.height * sy))
        pic = pic.convert("RGBA").resize(size, Image.NEAREST if sx >= 1 else Image.LANCZOS)
        ax, ay = ax * sx, ay * sy
        if "H" in f["flip"]:
            pic, ax = pic.transpose(Image.FLIP_LEFT_RIGHT), size[0] - ax
        if "V" in f["flip"]:
            pic, ay = pic.transpose(Image.FLIP_TOP_BOTTOM), size[1] - ay
        at = round(x + f["at"][0] * zoom - ax), round(y + f["at"][1] * zoom - ay)
        if f["add"]:  # light added to what is behind it, as the game does for fireballs
            glow = Image.new("RGB", im.size)
            glow.paste(pic.convert("RGB"), at, pic.getchannel("A"))
            im.paste(ImageChops.add(im, glow))
        else:
            im.paste(pic, at, pic)

    def reach(self, action):
        """How far the action goes left, up, right and down of the ground point, in game pixels."""
        out = [0, 0, 0, 0]
        for f in self.air[action]:
            if f["sprite"] in self.sprites:
                pic, (ax, ay) = self.sprites[f["sprite"]]
                sx, sy = f["scale"]
                x, y, w, h = f["at"][0] - ax * sx, f["at"][1] - ay * sy, pic.width * sx, pic.height * sy
                if "H" in f["flip"]:
                    x = f["at"][0] - (pic.width - ax) * sx
                out = [min(out[0], x), min(out[1], y), max(out[2], x + w), max(out[3], y + h)]
        return out


def king():
    return Fighter("King", "Sprite.sff", "Anim.air", "Palettes/Default.act")


def dalva():
    return Fighter("Dalva", "Sprite.sff", "Anim.air")


def boxes(im, f, x, y, zoom):
    d = ImageDraw.Draw(im)
    for kind, colour in ((2, BLUE), (1, RED)):
        for b in f["boxes"].get(kind, []):
            x0, x1 = sorted((x + b[0] * zoom, x + b[2] * zoom))
            y0, y1 = sorted((y + b[1] * zoom, y + b[3] * zoom))
            d.rectangle((x0, y0, x1, y1), outline=colour, width=2)


def save(frames, path, quality=80):
    """frames: [(picture, ticks)], 60 ticks to a second. Equal pictures in a row become one."""
    out = []
    for im, t in frames:
        if out and ImageChops.difference(out[-1][0], im).getbbox() is None:
            out[-1][1] += t
        else:
            out.append([im, t])
    ends, ms, t = [], [], 0
    for _, ticks in out:  # round the running time, not each frame, so the length stays right
        ends.append(round((t + ticks) * 1000 / 60))
        ms.append(ends[-1] - round(t * 1000 / 60))
        t += ticks
    path.parent.mkdir(exist_ok=True)
    out[0][0].save(path, save_all=True, append_images=[o[0] for o in out[1:]], duration=ms, loop=0, quality=quality, method=6)
    print(f"{path.name}: {len(out)} frames, {t / 60:.2f} s, {path.stat().st_size // 1024} KB, {out[0][0].size}")


def side_by_side(fighters, action, path, zoom=1.9, rest=20, size=None, slow=1):
    """The same action by each fighter (name, Fighter, action or None), on one ground line. `rest`: pause before it repeats."""
    who = [(n, f, a or action) for n, f, a in fighters]
    reach = [f.reach(a) for _, f, a in who]
    lo = [min(r[i] for r in reach) for i in (0, 1)] + [max(r[i] for r in reach) for i in (2, 3)]
    w, h = round((lo[2] - lo[0]) * zoom) + 16, round((lo[3] - lo[1]) * zoom) + 16
    if size:
        w, h = max(w, size[0]), max(h, size[1])
    tracks = [f.steps(a) for _, f, a in who]
    cuts = sorted({0} | {sum(t for _, t in tr[:i + 1]) for tr in tracks for i in range(len(tr))})
    x0, y0 = (w - (lo[2] - lo[0]) * zoom) / 2 - lo[0] * zoom, h - 8 - lo[3] * zoom
    frames = []
    for t, end in zip(cuts, cuts[1:]):
        im = Image.new("RGB", (w * len(who), h + 30), PANEL)
        for n, ((name, f, _), tr) in enumerate(zip(who, tracks)):
            cell = Image.new("RGB", (w, h), PANEL)
            at, now = 0, tr[-1][0]
            for fr, ticks in tr:
                if t < at + ticks:
                    now = fr
                    break
                at += ticks
            f.draw(cell, now, x0, y0, zoom)
            im.paste(cell, (n * w, 0))
            ImageDraw.Draw(im).text((n * w + w / 2, h + 2), name, font=font(17), fill=SOFT, anchor="ma")
        frames.append((im, (end - t) * slow))
    frames[-1] = (frames[-1][0], frames[-1][1] + rest)
    save(frames, path)
