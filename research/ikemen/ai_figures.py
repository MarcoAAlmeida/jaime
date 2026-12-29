"""Draws the figure of note 10: one minute of the dice behind Dalva's fireball rule, at three difficulties.

Usage: python -X utf8 research/ikemen/ai_figures.py
The dice are the engine's own (Random and Rand in pulp-fight's src/common.go), and the rule is the first trigger of
"Venom Strike" in her Command.cmd. The opponent stays far away and never taunts, she has no power for Double Strike, and after a
throw she can't throw again for BUSY ticks, a round number for the throw plus the ball's flight. A match has many other rolls in between.
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

IMAX, TICKS, BUSY = 2**31 - 1, 3600, 90


class Dice:
    def __init__(self, seed):
        self.seed = seed

    def roll(self):
        w = self.seed // 127773
        self.seed = (self.seed - w * 127773) * 16807 - w * 2836
        if self.seed <= 0:
            self.seed += IMAX - (self.seed == 0)
        return self.seed // (IMAX // 1000 + 1)


def minute(level, dice):
    throws, free = [], 0
    for tick in range(TICKS):
        if tick >= free and dice.roll() < 25 * (level**2 / 64):
            throws.append((tick / 60, "Hadouken" if dice.roll() < 500 else "Venom Strike"))
            free = tick + BUSY
    return throws


for level in range(1, 9):
    odds = sum(n < 25 * (level**2 / 64) for n in range(1000))
    print(f"level {level}: {odds} in 1000 a tick, {1000 / odds / 60:.1f} s on average")

fig, ax = plt.subplots(figsize=(10, 3.4), dpi=130, facecolor="#16110f")
ax.set_facecolor("#16110f")
colours, dice = {"Hadouken": "#5cc8ff", "Venom Strike": "#ffb35c"}, Dice(1999)
for row, level in enumerate((2, 5, 8)):
    throws = minute(level, dice)
    print(level, len(throws), throws[:4])
    ax.hlines(row, 0, 60, color="#4a3f3a", lw=1)
    for move, colour in colours.items():
        ax.scatter([t for t, m in throws if m == move], [row] * sum(m == move for _, m in throws), s=90, color=colour, zorder=3, label=move if not row else None)
    ax.text(61, row, f"{len(throws)}", color="#f3e9df", va="center", fontsize=13)
ax.scatter([], [])
ax.set_yticks(range(3), ["Level 2", "Level 5", "Level 8"], fontsize=13)
ax.set_xticks(range(0, 61, 10), [f"{s} s" for s in range(0, 61, 10)], fontsize=11)
ax.set_xlim(-1, 64)
ax.set_ylim(2.6, -0.6)
ax.tick_params(colors="#f3e9df", length=0)
for s in ax.spines.values():
    s.set_visible(False)
handles = [plt.Line2D([], [], marker="o", ls="", ms=9, color=c, label=m) for m, c in colours.items()]
ax.legend(handles=handles, loc="upper center", bbox_to_anchor=(0.5, 1.2), ncol=2, frameon=False, labelcolor="#f3e9df", fontsize=12)
fig.savefig(Path(__file__).parent / "10-how-the-computer-decides/dice.webp", bbox_inches="tight", pil_kwargs={"quality": 90})
