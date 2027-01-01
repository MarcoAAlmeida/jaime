"""Draws the figures of note 12, One fighter into another: Ryo's and Estela's drawings, from the guide to the game.

Usage: python -X utf8 research/ikemen/swap_figures.py [figure ...]
Needs boterie beside this repo, with its studio/outputs (not in git), and the fighters in C:/Games/Pulp-Fight/chars.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

import moves
from moves import BOTERIE, INK, PANEL, SOFT, font

OUT = Path(__file__).resolve().parent / "12-one-fighter-into-another"
STUDIO, LF = BOTERIE / "studio", BOTERIE / "studio/outputs/last-fare"
GUIDES, WORDS, GREY = LF / "ryo-guides/all", LF / "ryo-all-small/words", (200, 200, 200)
SHEET = "small-20"  # the high kick


def keep(im, name, quality=84):
    im.save(OUT / f"{name}.webp", quality=quality, method=6)
    print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def row(items, name, h, gap=14, cols=None, w=None):
    """Pictures of one height, each with its words below."""
    ims = [(im.convert("RGB").resize((round(im.width * h / im.height), h), Image.LANCZOS), t) for im, t in items]
    cols = cols or len(ims)
    cw = w or max(i.width for i, _ in ims)
    rows = -(-len(ims) // cols)
    out = Image.new("RGB", (cols * cw + (cols - 1) * gap, rows * (h + 44)), PANEL)
    d = ImageDraw.Draw(out)
    for n, (im, t) in enumerate(ims):
        x, y = n % cols * (cw + gap), n // cols * (h + 44)
        out.paste(im, (x + (cw - im.width) // 2, y))
        d.text((x + cw / 2, y + h + 8), t, font=font(20), fill=INK, anchor="ma")
    keep(out, name)


def try_(n, sheet=SHEET):
    return Image.open(WORDS / sheet / f"{sheet}_0000{n}_.png").convert("RGB")


def figure(path, side=470):
    """One cut drawing on grey, the figure in the middle, at its own scale."""
    im = Image.open(path).convert("RGBA")
    flat = Image.new("RGBA", im.size, (*GREY, 255))
    flat.alpha_composite(im)
    return middle(flat.convert("RGB"), side)


def middle(im, side):
    b = ImageChops.difference(im, Image.new("RGB", im.size, im.getpixel((3, 3)))).convert("L").point(lambda v: 255 * (v > 30)).getbbox()
    x, y = (b[0] + b[2] - side) // 2, (b[1] + b[3] - side) // 2
    out = Image.new("RGB", (side, side), GREY)
    out.paste(im.crop((max(x, 0), max(y, 0), min(x + side, im.width), min(y + side, im.height))), (max(-x, 0), max(-y, 0)))
    return out


def count():
    """Every drawing of the original that had to be painted again."""
    layout, cells = json.loads((GUIDES / "layout.json").read_text("utf-8")), {}
    draw = {tuple(map(int, k.split("-"))) for k in json.loads((STUDIO / "characters/ryo/ikemen/full-run.json").read_text("utf-8"))["draw"]}
    for name, s in layout.items():
        pic, (cw, ch) = Image.open(GUIDES / f"{name}.png").convert("RGB"), s["cell"]
        for i, c in enumerate(s["cells"]):
            x, y = i % s["cols"] * cw, i // s["cols"] * ch
            if tuple(c["sprite"]) in draw:  # the others only fill a sheet
                cells.setdefault(tuple(c["sprite"]), pic.crop((x, y, x + cw, y + ch)))
    cells = sorted(cells.items())
    cols, size = 28, 50
    out = Image.new("RGB", (cols * size, -(-len(cells) // cols) * size), GREY)
    for i, (_, im) in enumerate(cells):
        im.thumbnail((size, size), Image.LANCZOS)
        out.paste(im, (i % cols * size + (size - im.width) // 2, i // cols * size + size - im.height))
    print(len(cells), "drawings")
    keep(out, "count")


def sheet():
    im = Image.open(STUDIO / "characters/ryo/picks-4/fight-sheet.png").convert("RGB")
    im.thumbnail((1400, 1400), Image.LANCZOS)
    keep(im, "sheet")


def guide():
    im = Image.open(GUIDES / f"{SHEET}.png").convert("RGB")
    im.thumbnail((1000, 1000), Image.LANCZOS)
    keep(im, "guide")


def swap():
    row([(Image.open(GUIDES / f"{SHEET}.png"), "Picture 1: the pose"), (try_(1), "What came out")], "swap", 760)


def tries():
    row([(try_(n).crop((512, 512, 1536, 1024)), f"Try {n}") for n in (1, 2, 3)], "tries", 300)


def kick():
    moves.CHARS = Path("C:/Games/Pulp-Fight/chars")
    ryu = moves.Fighter("ryu", "ryusprite.sff", "ryuanim.air", "ryupalettes/default.act")
    ryo = moves.Fighter("Ryo", "Ryo.sff", "Ryo.air")
    moves.side_by_side([("The original", ryu, None), ("Ryo", ryo, None)], 241, OUT / "kick.webp", zoom=2.6, slow=2)


def faults():
    """The original, a try we did not use, and the accepted one."""
    draw = json.loads((STUDIO / "characters/ryo/ikemen/full-run.json").read_text("utf-8"))["draw"]
    picks = json.loads((STUDIO / "characters/ryo/ikemen/picks.json").read_text("utf-8"))["picks"]
    layout = json.loads((GUIDES / "layout.json").read_text("utf-8"))
    cut, items = LF / "ryo-all-cut", []
    for n, bad, why in FAULTS:
        k = draw[n - 1]
        name, i = next((a, i) for a, s in layout.items() for i, c in enumerate(s["cells"]) if c["sprite"] == list(map(int, k.split("-"))))
        s = layout[name]
        (cw, ch), x, y = s["cell"], i % s["cols"], i // s["cols"]
        folder, file = picks[k].split("/")
        good = next(p for d in (folder, *(x.name for x in cut.iterdir() if x.is_dir())) for p in cut.glob(f"{d}/frame-{n}/{file}"))
        print(n, k, name, picks[k], good.relative_to(cut))
        for im, t in ((middle(Image.open(GUIDES / f"{name}.png").convert("RGB").crop((x * cw, y * ch, x * cw + cw, y * ch + ch)), 470), "The original"),
                      (figure(cut / f"words/frame-{n}/words_0000{bad}_.png"), f"Not used: {why}"), (figure(good), "Accepted")):
            items.append((im, t))
    row(items, "faults", 400, cols=3, w=430)


FAULTS = [(327, 1, "the old jacket is back"), (379, 1, "legs too wide"), (476, 3, "a pointing finger")]


def nine():
    """Estela's stance drawn one drawing at a time, and nine in one picture."""
    frames = json.loads((LF / "estela-15-guides/frames.json").read_text("utf-8"))
    stance = sorted((v["sprite"][1], int(n)) for n, v in frames.items() if v["sprite"][0] == 0)
    one = [sorted((LF / f"estela-15-moves/sheet12/frame-{n}").glob("*.png"))[0] for _, n in stance]
    all_ = [sorted((LF / f"estela-16-cut/one-sheet/frame-{n}").glob("*.png"))[0] for _, n in stance]
    out, h = [], 560
    for a, b in zip(one, all_):
        im = Image.new("RGB", (2 * h + 14, h + 34), PANEL)
        for i, (f, t) in enumerate(((a, "One at a time"), (b, "Nine in one picture"))):
            p = Image.open(f).convert("RGBA")
            flat = Image.new("RGBA", p.size, (*GREY, 255))
            flat.alpha_composite(p)
            im.paste(flat.convert("RGB").resize((h, h), Image.LANCZOS), (i * (h + 14), 0))
            ImageDraw.Draw(im).text((i * (h + 14) + h / 2, h + 4), t, font=font(18), fill=SOFT, anchor="ma")
        out.append((im, 7))
    moves.save(out, OUT / "nine.webp")


def game():
    im = Image.open(LF / "ryo-game/shots/moves/shots_00003_.png").convert("RGB")
    im.thumbnail((1280, 1280), Image.LANCZOS)
    keep(im, "game")


def size():
    """The pier: King as he was, the swap that kept his size, and the one told to be shorter."""
    p = STUDIO / "outputs/pulp-fight"
    row([(Image.open(LF / "last-fare-ikemen-art-2/v2/b-sifu/b-sifu_00008_.png"), "The old picture"), (Image.open(p / "pier-2/swap/swap/2.png"), "Swapped: as tall as the original"),
         (Image.open(p / "pier-3/edit/shorter/1.png"), "Asked to be shorter than she is")], "size", 330, w=612)


if __name__ == "__main__":
    for f in sys.argv[1:] or ("count", "sheet", "guide", "swap", "tries", "kick", "faults", "nine", "game", "size"):
        globals()[f]()
