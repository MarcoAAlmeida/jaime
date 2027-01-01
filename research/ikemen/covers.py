"""Draws the cover pictures of notes 4 and 7, from a frame of note 4's fireball scene.

Usage: python research/ikemen/covers.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
SCENE = Image.open(HERE / "5-how-a-special-move-is-made" / "hadouken.webp")
YELLOW, INK, BLUE = (255, 200, 40), (238, 238, 238), (90, 190, 255)


def frame(n):
    SCENE.seek(n)
    return SCENE.convert("RGB")


def throw():
    """Ryu as the ball leaves his hands."""
    frame(14).crop((0, 45, 480, 315)).resize((960, 540), Image.NEAREST).save(
        HERE / "5-how-a-special-move-is-made" / "cover.webp", quality=90, method=6)


def die(size, pips, angle):
    im = Image.new("RGBA", (size, size))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((4, 4, size - 5, size - 5), size // 6, fill=(248, 240, 220), outline=(12, 12, 14), width=8)
    r = size // 11
    for x, y in pips:
        cx, cy = size * (1 + x) // 4, size * (1 + y) // 4
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(200, 40, 45))
    return im.rotate(angle, Image.BICUBIC, expand=True)


def dice():
    """Dalva, two dice, and the two rolls in her Hadouken rule."""
    f = frame(0)
    im = Image.new("RGB", (960, 540), f.getpixel((500, 200)))
    dalva = f.crop((690, 50, 830, 282)).transpose(Image.FLIP_LEFT_RIGHT).resize((280, 464), Image.NEAREST)
    im.paste(dalva, (60, 40))
    d = ImageDraw.Draw(im)
    d.line((0, 503, 960, 503), fill=(70, 70, 82), width=4)
    five, three = [(0, 0), (2, 0), (1, 1), (0, 2), (2, 2)], [(0, 0), (1, 1), (2, 2)]
    for cube, at in ((die(170, five, 12), (430, 50)), (die(170, three, -14), (660, 70))):
        im.paste(cube, at, cube)
    mono = ImageFont.truetype("JetBrainsMono-Bold.ttf", 52)
    d.text((400, 315), "Random < 25", font=mono, fill=YELLOW)
    d.text((400, 395), "→ Hadouken", font=mono, fill=BLUE)
    im.save(HERE / "10-how-the-computer-decides" / "cover.webp", quality=90, method=6)


if __name__ == "__main__":
    throw()
    dice()
