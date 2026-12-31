"""Draws the figures of note 11 from Estela's roof in pulp-fight: its layers side by side, and the camera moving over them.

Usage: python -X utf8 research/ikemen/stage_figures.py [game screenshot for the cover]
It plays the stage file the way the engine does (backGround.draw in pulp-fight's src/stage.go), for the settings this stage uses:
a layer is at start - camera * delta, plus its velocity and its wave. Needs PyAV (pip install av) and boterie's ikemen_sff.py.
"""
import math
import re
import sys
from pathlib import Path

import av
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
PUB = HERE.parents[2]
sys.path.insert(0, str(PUB / "boterie/studio/scripts"))
import ikemen_sff  # noqa: E402

OUT, STAGE = HERE / "11-how-a-stage-works", PUB / "pulp-fight/game/stages/estela-roof"
W, H, SECONDS, FPS = 1280, 720, 12, 30
sprites = {k: (p.convert("RGBA"), at) for k, (p, at) in ikemen_sff.read(STAGE.with_suffix(".sff")).items()}


def read_stage():
    """The layers in drawing order, each with its frames: (sprite, ticks, light or None)"""
    layers, actions, cur = [], {}, None
    for line in STAGE.with_suffix(".def").read_text("latin-1").splitlines():
        line = line.split(";")[0].strip()
        if m := re.match(r"\[begin action (\d+)\]", line, re.I):
            cur = actions.setdefault(int(m[1]), [])
        elif m := re.match(r"\[bg (.+)\]", line, re.I):
            cur = {"name": m[1]}
            layers.append(cur)
        elif line.startswith("["):
            cur = None
        elif isinstance(cur, dict) and "=" in line:
            k, v = line.split("=", 1)
            cur[k.strip().lower()] = v.strip() if k.strip().lower() == "type" else [float(n) for n in v.split(",")]
        elif isinstance(cur, list) and line:
            f = [v.strip() for v in line.split(",")] + [""] * 3
            light = re.match(r"AS(\d+)D256$|A$", f[6])
            cur.append(((int(f[0]), int(f[1])), int(f[4]), int(light[1] or 256) / 256 if light else None))
    for b in layers:
        b["frames"] = actions[int(b["actionno"][0])] if "actionno" in b else [(tuple(map(int, b["spriteno"])), 1, None)]
    return layers


def frame_at(frames, tick):
    tick %= sum(f[1] for f in frames)
    for f in frames:
        if tick < f[1]:
            return f
        tick -= f[1]


def draw(screen, b, tick, camera):
    sprite, _, light = frame_at(b["frames"], tick)
    picture, (ax, ay) = sprites[sprite]
    x = W / 2 + b["start"][0] - camera * b["delta"][0] + b.get("velocity", [0])[0] * tick - ax
    y = b["start"][1] - ay
    if "sin.y" in b:
        size, time, _ = b["sin.y"]
        y += size * math.sin(2 * math.pi * tick / time)
    step = b["tilespacing"][0] if "tile" in b else 0
    if step:
        x = (x + picture.width) % step - picture.width
    x, y = round(x), round(y)
    if light is None:
        return screen.paste(picture, (x, y), picture)
    box = (max(0, x), max(0, y), min(W, x + picture.width), min(H, y + picture.height))
    if box[0] >= box[2] or box[1] >= box[3]:
        return None
    glow = np.asarray(picture.convert("RGB").crop((box[0] - x, box[1] - y, box[2] - x, box[3] - y)), float) * light
    screen.paste(Image.fromarray((np.asarray(screen.crop(box), float) + glow).clip(0, 255).astype(np.uint8)), box[:2])


def panels(layers):
    """Four groups of layers, back to front, at one moment"""
    tick, font = 335, ImageFont.truetype("segoeui.ttf", 30)
    groups = [("1. Sky, tower and star: slower than the roof", ["Sky"], (24, 24, 30)), ("2. Light: glow and steam, added to what is behind", ["Star", "Steam"], (0, 0, 0)),
              ("3. Roof: moves with the fighters", ["Roof"], (24, 24, 30)), ("4. All together, with the blowing pages", ["Sky", "Star", "Steam", "Roof", "Page"], (0, 0, 0))]
    sheet = Image.new("RGB", (2 * W + 30, 2 * (H + 60) + 20), (30, 30, 36))
    for i, (title, names, back) in enumerate(groups):
        screen = Image.new("RGB", (W, H), back)
        for b in layers:
            if b["name"] in names:
                draw(screen, b, tick, 0)
        at = (i % 2 * (W + 30), i // 2 * (H + 80))
        ImageDraw.Draw(sheet).text((at[0] + 8, at[1] + 8), title, font=font, fill=(238, 238, 238))
        sheet.paste(screen, (at[0], at[1] + 60))
    sheet.resize((sheet.width * 5 // 8, sheet.height * 5 // 8), Image.LANCZOS).save(OUT / "layers.webp", quality=82)


def film(layers):
    """The camera goes from one end to the other and back"""
    with av.open(str(OUT / "camera.mp4"), "w", options={"movflags": "faststart"}) as c:
        v = c.add_stream("libx264", rate=FPS, options={"crf": "26", "preset": "medium"})
        v.width, v.height, v.pix_fmt = 960, 540, "yuv420p"
        for n in range(SECONDS * FPS):
            screen = Image.new("RGB", (W, H))
            for b in layers:
                draw(screen, b, n * 60 // FPS, 160 * math.sin(4 * math.pi * n / (SECONDS * FPS)))
            c.mux(v.encode(av.VideoFrame.from_image(screen.resize((960, 540), Image.LANCZOS))))
        c.mux(v.encode(None))


layers = read_stage()
print([(b["name"], len(b["frames"])) for b in layers])
panels(layers)
film(layers)
if len(sys.argv) > 1:
    Image.open(sys.argv[1]).convert("RGB").save(OUT / "roof.webp", quality=85)
