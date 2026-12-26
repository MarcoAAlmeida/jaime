# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
"""Figures for the IKEMEN notes, from characters installed in an IKEMEN GO folder.

    python research/ikemen/figures.py C:/Games/Ikemen_GO-2/chars

The characters are not in this repo: the figures can only be remade on a machine that has them.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from character import Character

HERE = Path(__file__).parent
NOTE = HERE / "1-inside-a-character"
WIDTH, BACK, INK, SOFT = 1400, (30, 30, 36), (240, 238, 232), (165, 163, 158)
HIT, HURT, AXIS = (255, 92, 92), (92, 160, 255), (255, 214, 64)


def font(size):
    for name in ("segoeui.ttf", "arial.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def save(im, name):
    im.convert("RGB").save(NOTE / name, "WEBP", quality=88, method=6)
    print(name, im.size)


def up(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))),
                     Image.Resampling.NEAREST if k >= 1 else Image.Resampling.LANCZOS)


def stand(im, axis, sheet, x, ground, k):
    """Draws the picture with its axis point at (x, ground)."""
    sheet.paste(big := up(im, k), (round(x - axis[0] * k), round(ground - axis[1] * k)), big)


def label(d, x, y, title, sub=""):
    d.text((x, y), title, font=font(24), fill=INK, anchor="ma")
    for i, line in enumerate(sub.split("\n")):
        d.text((x, y + 32 + 23 * i), line, font=font(17), fill=SOFT, anchor="ma")


def cast(chars):
    names = [("kfm", "Kung Fu Man", "240 drawings\nthe engine's sample"), ("Nokia 3310", "Nokia 3310", "194 drawings\ndrawn in Paint"),
             ("King", "King", "794 drawings\narcade sprites"), ("UMK3_Scorpion", "Scorpion", "3,146 drawings\nfilmed actors"),
             ("Akatsuki", "Akatsuki", "1,133 drawings\nhigh resolution"), ("Bowser", "Bowser", "3,704 drawings\nhigh resolution")]
    at = [100, 270, 440, 610, 830, 1160]
    im = Image.new("RGB", (WIDTH, 620), BACK)
    d = ImageDraw.Draw(im)
    d.line((30, 490, WIDTH - 30, 490), fill=(80, 80, 90), width=2)
    for (folder, title, sub), x in zip(names, at):
        c = Character(chars / folder)
        first = next(f["sprite"] for f in c.actions[0] if f["sprite"][0] >= 0)
        pic, _ = c.images({first})[first]
        pic = pic.crop(pic.getbbox())
        im.paste(pic, (x - pic.width // 2, 490 - pic.height), pic)
        label(d, x, 508, title, sub)
        print(f"  {title}: {pic.height} px tall")
    save(im, "cast.webp")


def kick(king):
    frames = king.actions[240]
    pics, k, step = king.images({f["sprite"] for f in frames}), 2.2, 2 * WIDTH // len(frames) - 30
    rows = [frames[:5], frames[5:]]
    im = Image.new("RGB", (WIDTH, 800), BACK)
    d = ImageDraw.Draw(im, "RGBA")
    n = 0
    for r, row in enumerate(rows):
        ground = 300 + r * 385
        for i, f in enumerate(row):
            n += 1
            x = 110 + i * step
            stand(*pics[f["sprite"]], im, x, ground, k)
            for boxes, color in ((f["hurt"], HURT), (f["hit"], HIT)):
                for x0, y0, x1, y1 in boxes:
                    x0, x1, y0, y1 = min(x0, x1), max(x0, x1), min(y0, y1), max(y0, y1)
                    d.rectangle((x + x0 * k, ground + y0 * k, x + x1 * k, ground + y1 * k), fill=(*color, 60), outline=color, width=2)
            d.line((x - 12, ground, x + 12, ground), fill=AXIS, width=3)
            d.line((x, ground - 12, x, ground + 12), fill=AXIS, width=3)
            g, s = f["sprite"]
            d.text((x, ground + 18), f"{n}:  {g},{s}", font=font(20), fill=INK, anchor="ma")
            d.text((x, ground + 44), f"{f['ticks']} tick{'s' * (f['ticks'] != 1)}", font=font(17), fill=SOFT, anchor="ma")
    x = 110 + 4 * step
    for i, (color, words) in enumerate(((HURT, "can be hit"), (HIT, "hits"), (AXIS, "axis, on the ground"))):
        d.rectangle((x - 60, 520 + i * 40, x - 40, 540 + i * 40), fill=color)
        d.text((x - 28, 530 + i * 40), words, font=font(19), fill=INK, anchor="lm")
    save(im, "kick.webp")


def palettes(king):
    im = Image.new("RGB", (WIDTH, 440), BACK)
    d = ImageDraw.Draw(im)
    for i, p in enumerate((1, 5, 6, 7, 9, 10)):
        x = 125 + i * 230
        stand(*king.images({(0, 0)}, p)[0, 0], im, x, 370, 3)
        d.text((x, 390), f"palette {p}", font=font(20), fill=INK, anchor="ma")
    save(im, "palettes.webp")


def moves(king):
    """One telling frame per move: the first that can hit, else the middle one."""
    wanted = [(0, "Stand"), (20, "Walk"), (11, "Crouch"), (41, "Jump"), (130, "Guard"), (5002, "Hit"), (5110, "Down"),
              (220, "Heavy punch"), (225, "Close punch"), (230, "Light kick"), (240, "Medium kick"), (250, "Heavy kick"), (255, "Close kick"), (450, "Sweep"),
              (458, "Slide"), (650, "Jump kick"), (1000, "Venom Strike"), (1101, "Surprise Rose"), (1201, "Trap Shot"), (1300, "Tornado Kick"), (3101, "Silent Flash")]
    im = Image.new("RGB", (WIDTH, 930), BACK)
    d = ImageDraw.Draw(im)
    for i, (a, name) in enumerate(wanted):
        frames = [f for f in king.actions[a] if f["sprite"][0] >= 0]
        f = next((f for f in frames if f["hit"]), frames[len(frames) // 2])
        pic, _ = king.images({f["sprite"]})[f["sprite"]]
        pic = pic.crop(pic.getbbox())
        pic = up(pic, min(1.9, 188 / pic.width))
        x, ground = 100 + i % 7 * 200, 250 + i // 7 * 305
        im.paste(pic, (x - pic.width // 2, ground - pic.height), pic)
        d.text((x, ground + 10), name, font=font(20), fill=INK, anchor="ma")
    save(im, "king-moves.webp")


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    cast(folder)
    king = Character(folder / "King")
    kick(king)
    palettes(king)
    moves(king)
