"""Draws the figures and films of note 4, A fighter in one night.

Usage: python -X utf8 research/ikemen/evening_figures.py [sheets] [moves] [stills] [films]   (all when none is named)
Needs boterie's studio/outputs/last-fare/, which is not in git, and King and Dalva installed in the game.
"""
import importlib.util
import json
import sys

import av

from moves import (BOTERIE, GREEN, HERE, INK, PANEL, RED, SOFT, Image, ImageDraw, dalva, font, king, save, side_by_side)

OUT = HERE / "4-a-fighter-in-one-night"
LF = BOTERIE / "studio/outputs/last-fare"
FILM = LF / "kata-film-1"

# sheet -> (second set?, tries shown, the try picked or None)
SHEETS = {"05-heavy-kick-1": (0, (1, 2, 3, 4), 4), "64-tornado-kick-2": (0, (1, 2, 3, 4), 2), "16-run-and-dash-1": (0, (1, 2, 3, 4), 2),
          "71-silent-flash-2": (0, (1, 2, 3, 4), None), "133-3110": (1, (1, 2, 3, 4), 1),
          "54-entrance-2": (0, (1, 2, 3, 4), None), "130-190": (1, (1, 3, 5, 7), 7)}
MOVES = {"stance": 0, "walk": 20, "run": 100, "jump": 41, "roll": 710, "dizzy": 5300,
         "heavy-punch": 220, "medium-kick": 240, "heavy-kick": 250, "double-kick": 255, "sweep": 450, "jumping-kick": 650,
         "surprise-rose": 1100, "trap-shot": 1201, "tornado-kick": 1300, "mirage-kick": 1400,
         "illusion-dance": 3010, "silent-flash": 3110, "phantom-strike": 3200, "hook-buster": 820,
         "win": 181, "lose": 170}


def module(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), BOTERIE / f"studio/scripts/{name}.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def four(path, k):
    im = Image.open(path).convert("RGB")
    h = im.width // 2
    return [im.crop((x, y, x + h, y + h)).resize((k, k), Image.LANCZOS) for y in (0, h) for x in (0, h)]


def sheets(k=300, cap=34, gap=8):
    """King, the recoloured guide and four tries: the four frames of each sheet, played one after the other."""
    for name, (two, tries, pick) in SHEETS.items():
        page = LF / f"ikemen-set-page{'-2' if two else ''}/{name}"
        cells = [("King", four(page / "King.jpg", k), None), ("The guide", four(LF / f"ikemen-set{'-2' if two else ''}/{name}.png", k), None)]
        cells += [(f"Try {i}" + (", picked" if t == pick else ""), four(page / f"{t}.jpg", k), GREEN if t == pick else RED if pick is None else None)
                  for i, t in enumerate(tries, 1)]
        frames = []
        for f in range(4):
            im = Image.new("RGB", (3 * (k + gap) + gap, 2 * (k + cap + gap) + gap), PANEL)
            d = ImageDraw.Draw(im)
            for n, (title, pics, edge) in enumerate(cells):
                x, y = gap + n % 3 * (k + gap), gap + n // 3 * (k + cap + gap)
                im.paste(pics[f], (x, y))
                if edge:
                    d.rectangle((x, y, x + k - 1, y + k - 1), outline=edge, width=4)
                d.text((x + k / 2, y + k + 4), title, font=font(19), fill=edge or INK, anchor="ma")
            frames.append((im, 18))  # 0.3 s each: slow enough to compare
        save(frames, OUT / f"sheet-{name.split('-', 1)[1] if not two else {'133-3110': 'silent-flash-again', '130-190': 'entrance-again'}[name]}.webp")


def moves():
    k, d = king(), dalva()
    for name, action in MOVES.items():
        side_by_side([("King", k, None), ("Dalva", d, None)], action, OUT / f"{name}.webp", zoom=1.8, size=(270, 270))
    side_by_side([("Dalva", d, None)], 190, OUT / "entrance.webp", zoom=2.6, size=(420, 330), rest=50)


def row(name, cells, w, h, cap=60, gap=10, quality=88):
    im = Image.new("RGB", (len(cells) * (w + gap) + gap, h + cap + gap), PANEL)
    d = ImageDraw.Draw(im)
    for n, (pic, title, under) in enumerate(cells):
        x = gap + n * (w + gap)
        im.paste(pic.convert("RGB").resize((w, h), Image.LANCZOS), (x, gap))
        d.text((x + w / 2, h + gap + 5), title, font=font(21), fill=INK, anchor="ma")
        d.text((x + w / 2, h + gap + 33), under, font=font(16), fill=SOFT, anchor="ma")
    im.save(OUT / f"{name}.webp", quality=quality, method=6)
    print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def stills():
    page = LF / "ikemen-set-page-2"
    head = lambda n, t, i: four(page / f"newface-{n}/{t}.jpg", 330)[i]
    row("faces", [(head("01", "King", 0), "Before", "no eyes, no nose"), (head("01", 4, 0), "After", "a face, same pose"),
                  (head("03", "King", 0), "Before", "a blank"), (head("03", 4, 0), "After", "a face, same pose")], 330, 330)

    # the kick blur: King's frame, the leg as the model drew it, the leg pinched in code
    g, b = module("ikemen-guides"), module("ikemen-build")
    s = next(s for s in json.loads((LF / "ikemen-set-2/sheets.json").read_text()) if s["sheet"] == "129-1201")
    legs = g.FULL_LEGS["129-1201"]
    i = next(i for i, l in enumerate(legs) if l)
    raw = Image.open(sorted((LF / "last-fare-ikemen-set-2/half/129-1201").glob("*_.png"))[1]).convert("RGB").resize((1024, 1024))
    cell = raw.crop((i % 2 * 512, i // 2 * 512, i % 2 * 512 + 512, i // 2 * 512 + 512))
    k = 1024 / 596
    bent = b.pinch(cell, *[(x * k - i % 2 * 512, y * k - i // 2 * 512) for x, y in legs[i]])
    row("blur", [(four(page / "129-1201/King.jpg", 440)[i], "King", "the leg is a streak"), (cell, "Drawn by the model", "a whole leg, on purpose"),
                 (bent, "In the game", "the middle pinched by code")], 440, 440)

    row("kata-guide", [(Image.open(LF / "kata-guides/kick-2.png"), "1. The guide", "game drawings pasted on an empty pier"),
                       (Image.open(LF / "kata-film/kick-2-raw.png"), "2. Painted", "same poses, but the sky changed"),
                       (Image.open(LF / "kata-film/kick-2.png"), "3. Levelled", "the fighters back on the same pier")], 600, 324)
    clip = sorted((FILM / "5-kick-s1").glob("*.png"))
    row("first-last", [(Image.open(clip[i]), t, u) for i, t, u in [
        (0, "First picture", "ours"), (4, "Frame 5", "the model's"), (8, "Frame 9", "the model's"), (16, "Last picture", "ours")]], 480, 258)
    row("paintings", [(Image.open(page / f"art-{n}.jpg"), t, u) for n, t, u in [
        ("sifu-2/2", "King, her sifu", "for the intro"), ("c-knockout-2/2", "Knockout", "for the ending")]], 720, round(720 * 752 / 1392))
    Image.open(LF / "kata-film/kick-2.png").convert("RGB").resize((1200, 648), Image.LANCZOS).save(OUT / "cover.webp", quality=86)


def read(path):
    with av.open(str(path)) as c:
        return [f.to_image() for f in c.decode(video=0)]


def film(name, frames, fps=16, crf=24):
    """H.264 with its index at the front, so it plays while it loads."""
    path = OUT / f"{name}.mp4"
    w, h = (v // 2 * 2 for v in frames[0].size)
    with av.open(str(path), "w", options={"movflags": "+faststart"}) as c:
        s = c.add_stream("libx264", rate=fps, options={"crf": str(crf), "preset": "slow"})
        s.width, s.height, s.pix_fmt = w, h, "yuv420p"
        for im in frames:
            c.mux(s.encode(av.VideoFrame.from_image(im.convert("RGB").resize((w, h), Image.LANCZOS))))
        c.mux(s.encode())
    print(f"{path.name}: {len(frames)} frames, {len(frames) / fps:.1f} s, {path.stat().st_size // 1024} KB, {w}x{h}")


def compare(name, left, right, titles, fps):
    out = []
    for a, b in zip(left, right):
        im = Image.new("RGB", (1290, 380), PANEL)
        for x, pic, t in ((0, a, titles[0]), (650, b, titles[1])):
            im.paste(pic.convert("RGB").resize((640, 344), Image.LANCZOS), (x, 0))
            ImageDraw.Draw(im).text((x + 320, 349), t, font=font(20), fill=INK, anchor="ma")
        out.append(im)
    film(name, out, fps)


def films():
    done = FILM / "films"
    kata = read(done / "kata.mp4")
    film("kata", kata, crf=25)
    for n in ("punch", "punch-fast", "kick", "kick-fast"):
        film(n, [f.resize((640, 344), Image.LANCZOS) for f in read(done / f"{n}.mp4")])
    clip = lambda c: [Image.open(f) for f in sorted((FILM / c).glob("*.png"))]
    fast, good = clip("fast-5-kick-s1"), clip("5-kick-s1")[::2]
    hold = lambda c: [c[0]] * 2 + c + [c[-1]] * 3
    compare("smeared", hold(fast) * 2, hold(good) * 2, ("Asked for in 9 frames", "Every second frame of 17"), 5)
    compare("bob", clip("1-bob-s1")[:33], kata[:33], ("“ready to strike”", "no word about fighting"), 16)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for step in sys.argv[1:] or ("sheets", "moves", "stills", "films"):
        {"sheets": sheets, "moves": moves, "stills": stills, "films": films}[step]()
