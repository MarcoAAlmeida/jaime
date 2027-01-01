"""Draws the figures of note 4, How a special move is made.

Usage: python -X utf8 research/ikemen/special_figures.py
Needs King, Dalva and Ryu (by Phantom.of.the.Server) installed in the game. The two fireball scenes are put together
here from each character's drawings, times, speeds and starting points; they are not recordings of a match.
"""
from moves import HERE, INK, PANEL, SOFT, Fighter, Image, ImageDraw, boxes, dalva, font, save

OUT = HERE / "5-how-a-special-move-is-made"
Z, GROUND, W, H = 2.1, 278, 920, 322
STANCE, HIT = 0, 5002


def at(steps, t, loop=False):
    """The frame showing at tick t."""
    total = sum(n for _, n in steps)
    if loop:
        t %= total
    for f, n in steps:
        if t < n:
            return f
        t -= n
    return steps[-1][0]


def fireball(name, who, foe, start, pos, speed, end, show_boxes, labels):
    """`who` throws; the ball appears at tick `start`, `pos` from the ground point, and flies `speed` a tick; `end` is its burst."""
    throw, ball, burst = who.steps(1000), who.steps(1005), who.steps(end)
    x0, x1 = 90, W - 150
    gap = (x1 - x0) / Z - 14  # the front of the opponent's body
    hit = start + round((gap - pos[0]) / speed)
    done = sum(n for _, n in throw)
    frames = []
    for t in range(hit + 44):
        im = Image.new("RGB", (W, H), PANEL)
        ImageDraw.Draw(im).line((0, GROUND + 3, W, GROUND + 3), fill=(70, 70, 82), width=2)
        me = at(throw, t) if t < done else at(who.steps(STANCE), t - done, True)
        other = at(foe.steps(HIT), t - hit) if hit <= t < hit + 24 else at(foe.steps(STANCE), t, True)
        who.draw(im, me, x0, GROUND, Z)
        flipped = Image.new("RGB", (W, H), PANEL)  # the opponent faces left
        ImageDraw.Draw(flipped).line((0, GROUND + 3, W, GROUND + 3), fill=(70, 70, 82), width=2)
        foe.draw(flipped, other, W - x1, GROUND, Z)
        if show_boxes:
            boxes(flipped, other, W - x1, GROUND, Z)
        half = flipped.transpose(Image.FLIP_LEFT_RIGHT)
        cut = 590
        im.paste(half.crop((cut, 0, W, H)), (cut, 0))
        if show_boxes:
            boxes(im, me, x0, GROUND, Z)
        if t >= start:
            x = x0 + (pos[0] + speed * (min(t, hit) - start)) * Z
            f = at(ball, (t - start) % 26) if t < hit else at(burst, t - hit)
            if t < hit or t - hit < sum(n for _, n in burst):
                who.draw(im, f, x, GROUND + pos[1] * Z, Z, .5)
                if show_boxes and t < hit:
                    boxes(im, {"boxes": {k: [[v / 2 for v in b] for b in bs] for k, bs in f["boxes"].items()}}, x, GROUND + pos[1] * Z, Z)
        phase = labels[0] if t < start else labels[1] if t < hit else labels[2]
        ImageDraw.Draw(im).text((W / 2, 10), phase, font=font(20), fill=INK, anchor="ma")
        frames.append((im, 1))
    frames[-1] = (frames[-1][0], 25)
    # every second tick is enough to see it move, and halves the file
    save([(frames[i][0], sum(n for _, n in frames[i:i + 2])) for i in range(0, len(frames), 2)], OUT / f"{name}.webp", quality=78)
    print(name, "throw", done, "ticks, ball at", start, "hits at", hit)


def poses(ryu):
    steps = ryu.steps(1000)
    cols, w, h = 6, 200, 190
    im = Image.new("RGB", (cols * w, 2 * (h + 26)), PANEL)
    d = ImageDraw.Draw(im)
    for i, (f, n) in enumerate(steps):
        x, y = i % cols * w, i // cols * (h + 26)
        ryu.draw(im, f, x + 62, y + h - 6, 1.6)
        d.text((x + w / 2, y + h), f"{n} ticks" + (" · ball" if i == 4 else ""), font=font(16), fill=INK if i == 4 else SOFT, anchor="ma")
    im.save(OUT / "throw.webp", quality=88, method=6)
    print("throw", im.size, len(steps), "drawings")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    d, ryu = dalva(), Fighter("ryu", "ryusprite.sff", "ryuanim.air", "ryupalettes/default.act")
    words = ("the throw", "the ball flies by itself", "it hits, and removes itself")
    fireball("venom-strike", d, ryu, 11, (62, -66), 4.65, 1007, True, words)
    fireball("hadouken", ryu, d, 12, (80, -67), 3.33, 1006, False, words)
    poses(ryu)
