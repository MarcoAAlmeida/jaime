# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow", "matplotlib"]
# ///
"""Figures and numbers for the LoRA notes, from boterie's studio (the images are made there, on rented GPUs).

    uv run research/loras/figures.py [path/to/boterie]

boterie defaults to refers_to/boterie when it is checked out, else the sibling clone ../boterie.
Its studio/outputs/ is not in git: these figures can only be remade on a machine that has them.
"""
import csv
import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
BOTERIE = Path(sys.argv[1]) if len(sys.argv) > 1 else next(
    p for p in (ROOT / "refers_to/boterie", ROOT.parent / "boterie") if (p / "studio").is_dir())
JAH = BOTERIE / "studio/characters/jah"
OUT = BOTERIE / "studio/outputs/jah"
WIDTH = 1400  # every figure is this wide


def save(img: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(path, "WEBP", quality=85, method=6)
    print(f"{path.relative_to(HERE)}  {img.width}x{img.height}")


def fit(img: Image.Image, width=WIDTH):
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def font(size):
    for name in ("DejaVuSans.ttf", "arial.ttf", "Arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def labelled(rows: list[tuple[str, Image.Image]], label_w=210):
    """Stacks images, each with a label on its left, on white."""
    rows = [(text, fit(img, WIDTH - label_w)) for text, img in rows]
    sheet = Image.new("RGB", (WIDTH, sum(img.height for _, img in rows)), "white")
    draw, y = ImageDraw.Draw(sheet), 0
    for text, img in rows:
        sheet.paste(img, (label_w, y))
        draw.multiline_text((16, y + img.height // 2), text, fill="#222", font=font(26), anchor="lm")
        y += img.height
    return sheet


def side_by_side(images: list[Image.Image], height=700, gap=40):
    images = [img.resize((round(img.width * height / img.height), height), Image.LANCZOS) for img in images]
    sheet = Image.new("RGB", (sum(i.width for i in images) + gap * (len(images) - 1), height), "white")
    x = 0
    for img in images:
        sheet.paste(img.convert("RGB"), (x, 0))
        x += img.width + gap
    return fit(sheet)


def rows_of(overview: Path, row_h: float, label_w: int, rows: list[int]):
    """Cuts whole rows out of a contact sheet, without its label column."""
    img = Image.open(overview)
    return [img.crop((label_w, round(r * row_h), img.width, round((r + 1) * row_h))) for r in rows]


# --- introduction -------------------------------------------------------------------------------

def low_rank_diagram(path: Path):
    """W0 (d x k, frozen) plus B (d x r) times A (r x k), drawn to scale for d = k = 12, r = 2."""
    d, k, r = 12, 12, 2
    fig, ax = plt.subplots(figsize=(9, 3.4), dpi=160)
    ax.set_xlim(0, 40), ax.set_ylim(-3, d + 1), ax.axis("off"), ax.set_aspect("equal")

    def box(x, y, w, h, colour, text):
        ax.add_patch(plt.Rectangle((x, y), w, h, facecolor=colour, edgecolor="#222", lw=1.2))
        ax.text(x + w / 2, -1.4, text, ha="center", va="top", fontsize=10)

    box(0, 0, k, d, "#c9ced6", "$W_0$, frozen\n$d \\times k$")
    ax.text(k + 1.6, d / 2, "+", fontsize=22, ha="center", va="center")
    box(k + 3.2, 0, r, d, "#d6313b", "$B$, trained\n$d \\times r$")
    ax.text(k + 3.2 + r + 1.3, d / 2, "×", fontsize=18, ha="center", va="center")
    box(k + 3.2 + r + 2.6, d - r, k, r, "#4ed8af", "$A$, trained\n$r \\times k$")
    ax.text(39.5, d / 2, f"{d * k} numbers frozen\n{r * (d + k)} trained", ha="right", va="center", fontsize=10)
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path.with_suffix(".png"), bbox_inches="tight", facecolor="white")
    plt.close(fig)
    img = Image.open(path.with_suffix(".png"))
    save(fit(img), path)
    path.with_suffix(".png").unlink()


def introduction():
    here = HERE / "introduction"
    low_rank_diagram(here / "low-rank.webp")
    # prompts alone: 10 looks x 8 of the 20 images per look; rows 0 and 4 (sunglasses, surfer)
    explore = rows_of(OUT / "jah-explore-1/overview-noobai.jpg", 2190 / 10, 110, [0, 4])
    save(labelled([("Prompt:\nsunglasses", explore[0]), ("Prompt:\nsurfer", explore[1])]), here / "prompts-alone.webp")
    # LoRA v1, epoch 9, strength 0.6 / 0.8 / 1.0 (rows 6-8 of 12)
    v1 = rows_of(OUT / "jah-lora-v1-test/overview.jpg", 2280 / 12, 92, [6, 7, 8])
    save(labelled([(f"Epoch 9\nstrength {s}", img) for s, img in zip(("0.6", "0.8", "1.0"), v1)]), here / "lora-v1.webp")


# --- chapter 1 ----------------------------------------------------------------------------------

def cover():
    """The introduction's cover: six lions from two prompts, and jah as he is today. Made from pictures in this repo."""
    here = HERE / "introduction"
    old = Image.open(here / "prompts-alone.webp").convert("RGB").crop((508, 0, 954, 434))
    jah = Image.open(ROOT / "public/jah/jah-thumbs-up.webp").convert("RGBA")
    jah.thumbnail((520, 660), Image.LANCZOS)
    img = Image.new("RGB", (1280, 720), "#f6ead2")
    old = old.resize((round(old.width * 720 / old.height), 720), Image.LANCZOS)
    img.paste(old, (0, 0))
    img.paste(jah, (old.width + (1280 - old.width - jah.width) // 2, (720 - jah.height) // 2), jah)
    save(img, here / "cover.webp")


def made(batches: list[str]):
    """Images made per batch, from the manifests the batch runner writes."""
    counts = {b: sum(1 for _ in csv.DictReader(open(OUT / b / "manifest.csv", encoding="utf-8"))) for b in batches}
    return counts, sum(counts.values())


def one_jah():
    here = HERE / "1-one-jah"
    save(fit(Image.open(JAH / "keep/reference-anthro-sheet.png"), 900), here / "old-sheet.webp")
    save(side_by_side([Image.open(JAH / "ref/crop01-x4.png"), Image.open(JAH / "master/master-v1.png")]), here / "crop-to-master.webp")
    save(labelled([(text, Image.open(OUT / f"jah-master-1/sheet-qwen-eyes-{name}.jpg"))
                   for text, name in (("Round", "round"), ("Oval", "oval"), ("Dot", "dot"))]), here / "eyes.webp")
    save(labelled([("Two images in", Image.open(OUT / "jah-sheet-2-fatigues/sheet-qwen-fatigues-roundhouse-kick.jpg")),
                   ("Clothes only", Image.open(OUT / "jah-sheet-3-fatigues/sheet-qwen-fatigues-roundhouse-kick.jpg"))]), here / "fatigues.webp")
    save(fit(Image.open(JAH / "keep/sheet-identity.png"), 1100), here / "sheet-identity.webp")
    save(fit(Image.open(JAH / "keep/sheet-poses.png")), here / "sheet-poses.webp")
    save(fit(Image.open(JAH / "keep/sheet-outfits.png")), here / "sheet-outfits.webp")
    # 128 px sprites, shown enlarged: nearest neighbour and lossless, so the pixels stay pixels
    pixels = Image.open(JAH / "keep/pixel-128.png").convert("RGB")
    pixels = pixels.resize((WIDTH, round(pixels.height * WIDTH / pixels.width)), Image.NEAREST)
    pixels.save(here / "pixel-128.webp", "WEBP", lossless=True)
    print(f"1-one-jah/pixel-128.webp  {pixels.width}x{pixels.height}")

    batches = ["jah-master-1", "jah-master-fix-1", "jah-sheet-1", "jah-sheet-2", "jah-sheet-2-fatigues",
               "jah-sheet-3-eyes", "jah-sheet-3-fatigues", "jah-mascot-1"]
    counts, total = made(batches)
    kept = 35  # picks/ at the end of 2026-12-18; it has grown since (chapter 2)
    numbers = {"made": counts, "made_total": total, "kept": kept, "cost_usd": 0.57}  # cost: balance 20.07 -> 19.50, session 2026-12-18 #1
    (here / "numbers.json").write_text(json.dumps(numbers, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(numbers))


# --- chapters 2-4 -------------------------------------------------------------------------------

def strip(files, height=300, gap=6):
    """Pictures in one row, same height, on white."""
    ims = [Image.open(f).convert("RGB") for f in files]
    ims = [i.resize((round(i.width * height / i.height), height), Image.LANCZOS) for i in ims]
    row = Image.new("RGB", (sum(i.width for i in ims) + gap * (len(ims) - 1), height), "white")
    x = 0
    for i in ims:
        row.paste(i, (x, 0))
        x += i.width + gap
    return row


def grid(files, cols, cell=200, gap=4):
    ims = [Image.open(f).convert("RGB") for f in files]
    ims = [i.resize((cell, round(i.height * cell / i.width)), Image.LANCZOS) for i in ims]
    h = max(i.height for i in ims)
    rows = -(-len(ims) // cols)
    sheet = Image.new("RGB", (cols * (cell + gap) - gap, rows * (h + gap) - gap), "white")
    for n, i in enumerate(ims):
        sheet.paste(i, ((n % cols) * (cell + gap), (n // cols) * (h + gap)))
    return fit(sheet)


def batch(name, concept, model="*"):
    return sorted((OUT / name).glob(f"{model}/{concept}/*.png"))


def dataset():
    here = HERE / "2-dataset"
    picks = sorted(p for p in (JAH / "picks").glob("*.png") if p.stem not in ("expressions", "turnaround"))
    save(grid(picks, 10, 140), here / "dataset.webp")
    save(fit(strip([JAH / "picks" / f"face-{n}.png" for n in ("laugh", "surprised", "sulky", "sleepy")])), here / "faces.webp")
    save(labelled([("Round 1:\n\"three-quarter\nback view\"", strip(batch("jah-dataset-1", "view-back34")[:4])),
                   ("Round 2:\nsays where\nhe looks", strip([JAH / "picks" / f"{n}.png" for n in
                                                              ("gi-pose-walk", "nerd-pose-stance", "gi-view-side", "nerd-pose-roar")]))]),
         here / "gaze.webp")
    counts, total = made(["jah-dataset-1", "jah-dataset-2", "jah-faces-1"])
    numbers = {"made": counts, "made_total": total, "pictures": len(picks), "training_images": 2 * len(picks),
               "cost_usd_rounds_1_2": 0.38}  # balance 19.50 -> 19.12, session 2026-12-20 #1; faces ran on the training pod
    (here / "numbers.json").write_text(json.dumps(numbers, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(numbers))


def training():
    here = HERE / "3-training"
    samples = sorted((OUT / "lora-jah-q1/out/samples").glob("*.jpg"), key=lambda f: f.name.split("__")[1])
    rows = [(f"Step {s}", strip([f for f in samples if int(f.name.split("__")[1].split("_")[0]) == s], 400))
            for s in (0, 1000, 2000, 3000)]
    save(labelled(rows), here / "samples.webp")
    numbers = {"base": "Qwen/Qwen-Image-2512", "trainer": "ostris/ai-toolkit 8aec173", "rank": 16, "lr": 1e-4,
               "steps": 3000, "seconds_per_step": 3, "training_hours": 2.6, "training_images": 140,
               "gpu": "A40 48 GB, USD 0.59/h", "cost_usd": 2.56}  # balance 19.06 -> 16.50, session 2026-12-21 #1
    (here / "numbers.json").write_text(json.dumps(numbers, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(numbers))


def does_it_hold():
    here = HERE / "4-does-it-hold"
    rows = []
    for concept, label in (("pose-run", "Run"), ("pose-roundhouse-kick", "Kick"), ("turn-back", "Back"),
                           ("new-bicycle", "Bicycle\n(new scene)"), ("new-rain", "Rain\n(new scene)")):
        rows.append((label, strip(batch("jah-compare-lora", concept) + batch("jah-compare-editor", concept), 340)))
    save(labelled(rows), here / "compare.webp")
    save(labelled([(f"Step {s}", strip(batch("jah-q1-test-1", "no-gaze-guitar", f"s{s}") + batch("jah-q1-test-1", "gi-kick", f"s{s}"), 360)) for s in (1000, 2000, 3000)]),
         here / "checkpoints.webp")
    save(labelled([("LoRA,\nasked to\nlook away", strip(batch("jah-q1-test-1", "gi-kick", "s3000") + batch("jah-q1-test-1", "reading-tree", "s3000"), 340)),
                   ("Side views", strip(batch("jah-q1-test-1", "walk-left", "s3000") + batch("jah-q1-test-1", "nerd-laptop", "s3000"), 340))]),
         here / "gaze.webp")
    save(labelled([("LoRA", strip(batch("jah-sheets-1", "turn-jeans-back34")[:3], 360)),
                   ("Editor, from\nthe back view", strip(batch("jah-back34-1", "back34-jeans-a")[:3], 360))]), here / "back34.webp")
    save(fit(Image.open(JAH / "keep/sheet-turn-jeans.png")), here / "sheet-turn-jeans.webp")
    save(fit(Image.open(JAH / "keep/sheet-faces.png")), here / "sheet-faces.webp")
    save(fit(Image.open(JAH / "keep/sheet-poses-gi.png")), here / "sheet-poses-gi.webp")
    save(fit(Image.open(JAH / "keep/sheet-outfits-lora.png")), here / "sheet-outfits.webp")
    counts, total = made(["jah-q1-test-1", "jah-sheets-1", "jah-sheets-2", "jah-compare-lora", "jah-compare-editor", "jah-back34-1"])
    numbers = {"made": counts, "made_total": total,
               "cost_usd": {"test": 0.33, "sheets": 1.19, "compare": 0.50, "back34": 0.11}}  # balances, session 2026-12-21 #1
    (here / "numbers.json").write_text(json.dumps(numbers, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(numbers))


if __name__ == "__main__":
    print(f"boterie: {BOTERIE}")
    introduction()
    cover()
    one_jah()
    dataset()
    training()
    does_it_hold()
