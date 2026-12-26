"""Draws the figures of note 3 from the pictures made in boterie.

Usage: python research/ikemen/redraw_figures.py [path to boterie]
Needs boterie's studio/outputs/last-fare/, which is not in git: the figures are the record.
"""
import csv
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
OUT = HERE / "3-from-one-fighter-to-another"
BOTERIE = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parents[2] / "boterie"
SRC = BOTERIE / "studio/outputs/last-fare"
PANEL, INK, SOFT, GREEN, RED = (30, 30, 36), (238, 238, 238), (165, 165, 175), (76, 175, 80), (229, 83, 75)
font = lambda s: ImageFont.truetype("segoeui.ttf", s)
S = 300


def king(pose):
    return Image.open(SRC / f"ikemen-guides/{pose}-king.png").convert("RGB")


def shot(code):
    batch, code = ("3", code[1:]) if code[0] == "B" else ("2", code)
    row, k = code.split(".")
    return Image.open(next((SRC / f"last-fare-ikemen-poses-{batch}/upright").glob(f"{int(row):02}-{k}-*.png"))).convert("RGB")


def first(path):
    return Image.open(sorted((SRC / path).glob("*.png"))[0]).convert("RGB")


def grid(name, cells, cols):
    """cells: (picture, title, line under it, border colour or None)"""
    gap, cap = 14, 62
    rows = (len(cells) + cols - 1) // cols
    im = Image.new("RGB", (cols * (S + gap) + gap, rows * (S + cap + gap) + gap), PANEL)
    d = ImageDraw.Draw(im)
    for n, (pic, title, under, edge) in enumerate(cells):
        x, y = gap + n % cols * (S + gap), gap + n // cols * (S + cap + gap)
        im.paste(pic.resize((S, S), Image.LANCZOS), (x, y))
        if edge:
            d.rectangle((x, y, x + S - 1, y + S - 1), outline=edge, width=4)
        d.text((x + S / 2, y + S + 6), title, font=font(20), fill=INK, anchor="ma")
        d.text((x + S / 2, y + S + 34), under, font=font(16), fill=SOFT, anchor="ma")
    im.save(OUT / f"{name}.webp", quality=88)
    print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def main():
    grid("one-picture", [
        (king("kick"), "King's kick", "the guide", None),
        (first("last-fare-ikemen-poses-1/v2-1500/kick-king"), "Two pictures", "mirrored", RED),
        (first("last-fare-ikemen-pose-lock-two/two-nolora/kick"), "Two pictures, no LoRA", "just stands there", RED),
        (shot("2.3"), "One picture", "holds the pose, almost", GREEN)], 4)
    grid("kept", [
        (king("stance"), "King", "stance", None), (shot("1.3"), "Dalva", "kept: everything right", GREEN),
        (king("crouch"), "King", "crouch", None), (shot("3.4"), "Dalva", "kept", GREEN),
        (king("flash"), "King", "Silent Flash", None), (shot("15.3"), "Dalva", "kept: best of the lot", GREEN),
        (king("handstand"), "King", "handstand", None), (shot("9.3"), "Dalva", "kept: the hanging jacket", GREEN)], 4)
    grid("rejected", [
        (shot("4.1"), "Tornado Kick", "should show her back", RED), (shot("5.1"), "Tornado Kick", "three legs, a giant head", RED),
        (shot("B3.1"), "Tornado Kick", "gave up on the kick", RED), (shot("10.1"), "Head-first fall", "faces the camera", RED),
        (shot("7.1"), "Handstand", "no hands on the ground", RED), (shot("8.2"), "Handstand", "floating in the air", RED),
        (shot("12.2"), "Somersault", "straight, and staring", RED), (shot("16.1"), "Silent Flash", "a different pose", RED)], 4)
    grid("outline", [
        (king("kick"), "King's kick", "near leg stands, far leg kicks", None), (shot("2.3"), "75% the same outline", "the wrong leg kicks", RED),
        (king("tornado"), "King's Tornado Kick", "we see her back", None), (shot("4.4"), "83% the same outline", "we see Dalva's front", RED)], 4)
    pair = []
    for pose, label in (("tornado", "Tornado Kick"), ("headfall", "Head-first fall, turned upright")):
        sheet = Image.open(SRC / f"ikemen-guides-2/{pose}-sheet.png").convert("RGB")
        old = king(pose)
        pair += [(old.rotate(180) if pose == "headfall" else old, "King", label, None), (sheet, "In Dalva's colours", "four frames in a row", None)]
    grid("recoloured", pair, 4)
    for b in ("2", "3"):
        for r in csv.DictReader((SRC / f"last-fare-ikemen-poses-{b}/overlap.csv").open()):
            if r["code"] in ("2.3", "4.4", "1.3", "15.3", "B3.1"):
                print(r)


if __name__ == "__main__":
    main()
