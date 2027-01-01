"""Draws the figures of note 5, Dalva learns the Hadouken.

Usage: python -X utf8 research/ikemen/throw_figures.py
Needs boterie next to this repo, with its studio/outputs/ (not in git).
"""
import json
import re
import sys
from importlib import import_module
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageSequence

HERE = Path(__file__).resolve().parent
BOT = HERE.parents[2] / "boterie/studio"
LF, PUB = BOT / "outputs/last-fare", BOT / "outputs/last-fare/pub-dalva"
OUT = HERE / "6-dalva-learns-the-hadouken"
RYU = Path("C:/Games/Ikemen_GO-2/chars/ryu")
PANEL, INK, SOFT = (30, 31, 37), (238, 238, 238), (170, 172, 180)
sys.path.insert(0, str(BOT / "scripts"))
cutter = import_module("ikemen-build")
SHEETS = {s["sheet"]: s for s in json.loads((LF / "ikemen-set-3/sheets.json").read_text())}
# Marco's picks: sheet -> file
PICK = {"135-throw-wind-up": "last-fare-ikemen-set-3/half/135-throw-wind-up/135-throw-wind-up_00002_.png",
        "139-charge": "last-fare-ikemen-set-3/half/139-charge/139-charge_00003_.png",
        "136-throw-push": "hadouken-hands/sheet-done.png",
        "137-throw-return-charge": "last-fare-ikemen-set-3/half/137-throw-return-charge/137-throw-return-charge_00001_.png"}


def font(size):
    return ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", size)


def save(im, name, **k):
    im.save(OUT / name, quality=86, method=6, **k)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")


def strip(items, name, w, h, cols=None):
    """Pictures side by side, each with a line of text under it."""
    cols = cols or len(items)
    rows = -(-len(items) // cols)
    im = Image.new("RGB", (cols * w + (cols - 1) * 10, rows * (h + 40)), PANEL)
    d = ImageDraw.Draw(im)
    for i, (p, text) in enumerate(items):
        x, y = i % cols * (w + 10), i // cols * (h + 40)
        p = p.convert("RGB")
        k = max(w / p.width, h / p.height)
        p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        im.paste(p.crop(((p.width - w) // 2, (p.height - h) // 2, (p.width + w) // 2, (p.height + h) // 2)), (x, y))
        d.text((x + w / 2, y + h + 7), text, font=font(19), fill=INK, anchor="ma")
    save(im, name)


def cell(path, i):
    im = Image.open(path).convert("RGB")
    return im.crop((i % 2 * 512, i // 2 * 512, i % 2 * 512 + 512, i // 2 * 512 + 512))


def drawing(key):
    """Her finished drawing for one of Ryu's frames, and its ground point."""
    order = ["135-throw-wind-up"] if key == "1600-0" else ["139-charge", "136-throw-push", "137-throw-return-charge"]
    for s in order:
        if key in SHEETS[s]["cells"]:
            i = SHEETS[s]["cells"].index(key)
            x, y = SHEETS[s]["ground"][i]
            return Image.fromarray(cutter.cut((str(LF / PICK[s]), i, False, None, None))), (x - i % 2 * 512, y - i // 2 * 512)


def side_by_side():
    """The whole throw at the game's speed, Ryu and Dalva."""
    data = json.loads(re.search(r"const D=(\{.*?\}),c=document", (PUB / "moves/index.html").read_text(encoding="utf-8"), re.S)[1])
    frames, ticks, seen = [], [], {}
    for f in data["moves"][0]["frames"]:
        im = Image.new("RGB", (1100, 430), PANEL)
        ImageDraw.Draw(im).line((0, 406, 1100, 406), fill=(70, 70, 82), width=2)
        r, (ax, ay) = Image.open(PUB / f"moves/ryu-{f['ryu']}.png").convert("RGBA"), data["his"][f["ryu"]]
        im.paste(r, (round(180 - ax), round(404 - ay)), r)
        her, (x, y) = seen.setdefault(f["her"], drawing(f["her"]))
        im.paste(her, (round(720 - x), round(404 - y)), her)
        frames.append(im.resize((825, 322), Image.LANCZOS))
        ticks.append(round(f["t"] * 1000 / 60))
    ticks[-1] += 500
    save(frames[0], "side-by-side.webp", save_all=True, append_images=frames[1:], duration=ticks, loop=0)


def main():
    OUT.mkdir(exist_ok=True)
    side_by_side()
    shots = [Image.open(PUB / f"{n}.png") for n in ("char090", "ox073")]
    strip([(s.crop((8, 32, s.width - 8, s.height - 8)), t) for s, t in zip(shots, ("The giant ball", "It lands"))], "borrowed.webp", 540, 300)
    shots = [Image.open(PUB / f"{n}.png") for n in ("game-beam", "game-ball")]
    strip([(s.crop((8, 32, s.width - 8, s.height - 8)), t) for s, t in zip(shots, ("Dalva's beam", "Pub Dalva's giant ball"))], "in-game.webp", 540, 300)
    names = (("now", "Dalva"), ("B", "Oxblood"), ("A", "Charcoal"), ("G", "Khaki"), ("H", "Pink"))
    suits = []
    for n, t in names:
        im = next(ImageSequence.Iterator(Image.open(PUB / f"{n}-stance.webp"))).convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 128)).getbbox())
        im = im.resize((round(im.width * 380 / im.height), 380), Image.LANCZOS)
        bg = Image.new("RGB", (220, 400), (107, 74, 42))
        bg.paste(im, ((220 - im.width) // 2, 12), im)
        suits.append((bg, t))
    strip(suits, "suits.webp", 220, 400)
    line = Image.open(PUB / "outline.png").convert("RGB")
    strip([(line.crop((0, 0, 530, 450)), "Before"), (line.crop((546, 0, 1076, 450)), "After")], "outline.webp", 530, 450)
    second = LF / "ikemen-set-3/139-charge.png"
    guides = import_module("ikemen-throw-guides")
    guides.ARMS = {}  # the first guide, before the arms were drawn on
    ryu = import_module("ikemen_sff").read(RYU / "ryusprite.sff", {(1000, 4)}, act=(RYU / "ryupalettes/default.act").read_bytes())[1000, 4][0]
    her, first = guides.dress(ryu, (1600, 4)), Image.new("RGB", (512, 512), (200, 200, 200))
    first.paste(her, ((512 - her.width) // 2, (512 - her.height) // 2 + 12), her)
    zoom = lambda im: im.crop((60, 70, 460, 470))
    strip([(zoom(first), "First guide"), (zoom(cell(LF / PICK["135-throw-wind-up"].replace("00002", "00001"), 3)), "What came out"),
           (zoom(cell(second, 2)), "Arms drawn on"), (zoom(cell(LF / PICK["139-charge"], 2)), "What came out")], "charging.webp", 290, 290)
    kata = "last-fare-kata-4/v2/{0}-3-throw/{0}-3-throw_0000{1}_.png"
    box = (1090, 280, 1290, 470)
    hands = lambda f: Image.open(LF / f).convert("RGB").crop(box)
    ryu = Image.open(PUB / "moves/ryu-1600-8.png").convert("RGBA")
    bg = Image.new("RGB", ryu.size, (120, 122, 130))
    bg.paste(ryu, (0, 0), ryu)
    strip([(bg.crop((bg.width - 200, 0, bg.width, 190)), "Ryu"), (hands(kata.format("b-taxi", 4)), "Before"),
           (hands("last-fare-hadouken-hands-2/v2/b-taxi/b-taxi_00001_.png"), "A failed repair"), (hands("hadouken-hands/b-taxi-done.png"), "After")], "hands.webp", 290, 275)
    wide = (880, 250, 1392, 560)
    strip([(Image.open(LF / f).convert("RGB").crop(wide), t) for p, n in (("a-moonlight", 2), ("c-dawn", 4))
           for f, t in ((kata.format(p, n), "Before"), (f"hadouken-hands/{p}-done.png", "After"))], "before-after.webp", 545, 330, 2)
    sheet = "last-fare-ikemen-set-3/half/136-throw-push/136-throw-push_00001_.png"
    push = lambda f: cell(LF / f, 3).crop((20, 60, 512, 470))
    strip([(push(sheet), "Before"), (push("hadouken-hands/sheet-done.png"), "After")], "game-hands.webp", 545, 454)
    room = "last-fare-kata-4-plates/v2/c-dawn/c-dawn_00004_.png"
    strip([(Image.open(LF / f), t) for f, t in ((room, "1. The empty room"), ("kata-warehouse/c-dawn-2-charge.png", "2. Rough figures pasted in"),
           ("last-fare-kata-4b/v2/c-dawn-2-charge/c-dawn-2-charge_00004_.png", "3. Painted"))], "warehouse.webp", 420, 227)
    strip([(Image.open(LF / f), t) for f, t in (("last-fare-kata-4/v2/c-dawn-1-stance/c-dawn-1-stance_00001_.png", "Floor and sky changed"),
           ("last-fare-kata-4b/v2/c-dawn-1-stance/c-dawn-1-stance_00001_.png", "Drawn again, room kept"))], "floor.webp", 545, 295)
    save(Image.open(LF / "hadouken-hands/b-taxi-done.png").convert("RGB").resize((1200, 648), Image.LANCZOS), "cover.webp")


if __name__ == "__main__":
    main()
