"""Counts what every character in an IKEMEN GO folder is made of.

    python research/ikemen/survey.py C:/Games/Ikemen_GO-2/chars

Writes survey.csv beside this file. A drawing counts once however many animations use it.
basics: standing, walking, jumping, guarding, being hit, falling (actions 0-199 and 5000-5999)
normals: plain punches, kicks and throws (200-999); the rest is specials, supers and effects.
"""
import csv
import statistics
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from character import Character

FIELDS = ["folder", "author", "format", "animations", "drawings", "basics", "normals", "rest", "code_lines"]


def basic(a):
    return 0 <= a < 200 or 5000 <= a < 6000


def count(folder):
    try:
        c = Character(folder)
        with open(c.file("sprite"), "rb") as f:
            version = f.read(16)[15]
    except (ValueError, OSError):
        return None
    every, basics = c.drawings(), c.drawings(basic)
    normals = c.drawings(lambda a: 200 <= a < 1000) - basics
    return [folder.name, c.value("author"), version, len(c.actions), len(every), len(basics), len(normals),
            len(every) - len(basics) - len(normals), c.code_lines()]


def main():
    folders = sorted(d for d in Path(sys.argv[1]).iterdir() if d.is_dir())
    with ThreadPoolExecutor(8) as pool:
        rows = [r for r in pool.map(count, folders) if r and r[4]]
    with open(Path(__file__).parent / "survey.csv", "w", newline="", encoding="utf-8") as f:
        csv.writer(f, lineterminator="\n").writerows([FIELDS, *rows])
    print(len(rows), "characters;", sum(r[2] == 1 for r in rows), "in the old sprite format")
    for i, name in list(enumerate(FIELDS))[3:]:
        low, mid, high = statistics.quantiles([r[i] for r in rows], n=4)
        print(f"{name:11} quarter {low:7.0f}   median {mid:7.0f}   three quarters {high:7.0f}")


if __name__ == "__main__":
    main()
