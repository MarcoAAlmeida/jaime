"""Makes this note's pictures from the drawings of bench.py. Usage: python -X utf8 figures.py <bench.py's out folder>"""
import sys
from pathlib import Path
from PIL import Image
out, here = Path(sys.argv[1]), Path(__file__).resolve().parent
for scene in ("street", "cab", "newsroom"):
    im = Image.new("RGB", (1408, 970), "white")   # top row SDXL, bottom row Z-Image Turbo
    for y, model in enumerate(("sdxl-pulp", "zimage")):
        for x, seed in enumerate((20261230, 20261231)):
            im.paste(Image.open(out / model / scene / f"{seed}.png").convert("RGB").resize((700, 479), Image.LANCZOS), (x * 708, y * 491))
    im.save(here / f"{scene}.webp", quality=84)
