# Twisting a fighting game into something else, with AI

[IKEMEN GO](https://github.com/ikemen-engine/Ikemen-GO) is an open-source
fighting game engine that plays characters made for M.U.G.E.N, the engine
fans have been building fighters for since 1999. This page is the plan for
the research; the chapters become the IKEMEN notes on jaime.stream.

## Goal

Learn what a fighting game character is made of, then make one of our own:
**Dalva**, the taxi driver from
[The Last Fare](https://games.jaime.stream/last-fare/), in her yellow
uniform, drawn with AI from her existing look. The research is published
here. The full game is played locally; a small version, with Dalva and King,
is at [games.jaime.stream](https://games.jaime.stream/pulp-fight/).

jah's fighter ([LoRA notes](../loras/README.md), chapters 5 to 7) stays on
hold. What we learn here applies to him too.

## Notes

| # | Note | Question | Status |
| --- | --- | --- | --- |
| 1 | [Inside a character](1-inside-a-character/README.md) | How do sprites work, and what does a new character take? | written |
| 2 | [Can AI turn one fighter into another?](3-from-one-fighter-to-another/README.md) | Can AI redraw a move with a new character, and keep her the same in every frame? | written: single poses, 15 of 84 kept |
| 3 | [A fighter in one night](4-a-fighter-in-one-night/README.md) | Can she have every move, and can the two of them be filmed? | written |
| 4 | [How a special move is made](5-how-a-special-move-is-made/README.md) | How does a move work, and can she borrow one from another fighter? | written |
| 5 | [Dalva learns the Hadouken](6-dalva-learns-the-hadouken/README.md) | Does the borrowed move work, and can she have it with her own body? | written |
| 6 | [A fighting game in a browser tab](7-the-game-in-a-browser/README.md) | Can it run on a web page, and load fast enough? | written |
| 7 | [How the computer decides](10-how-the-computer-decides/README.md) | How does the computer opponent choose its moves? | written |
| 8 | [How a stage works](11-how-a-stage-works/README.md) | What is a stage made of, and what in it can move? | written |
| 9 | [From King to Óscar](12-one-fighter-into-another/README.md) | How is every drawing of a fighter painted again as someone else, and can a laptop do it for a whole fighter? | the method is written; results are added as we go (since 2027-01-01) |
| 10 | [From concept to sprites](8-from-concept-to-sprites/README.md) | How do we make the next fighter without the rework of the first two? | proposal (2026-12-27) |
| 11 | [A roster of painters](9-a-roster-of-painters/README.md) | Which pulp artist paints each issue, and who fights in it? | research (2026-12-27) |

The numbers are the reading order on the site; the folders, and so the
addresses, keep the numbers they were written with.

Dalva moves like King, by Jmorphman (chosen on 2026-12-25).

## Decided (2026-12-25)

- **Finish:** poster shading with a dark outline, 32 colours, about 424 px
  tall on a 1280×720 screen. Chosen from three mock-ups made in boterie.
- **Default look first.** Other suit colours came later, as palettes (note 5).
- **Moves:** King's, 255 drawings of her 794. The list is in boterie,
  `studio/characters/nina/ikemen/shots.json`.

## Files

- `character.py` reads a character folder. It uses the sprite reader in
  boterie, `studio/scripts/ikemen_sff.py`.
- `survey.py` counts what each character is made of, into `survey.csv`.
- `figures.py` draws the figures of note 1, `redraw_figures.py` those of note 2
  (from pictures in boterie's `studio/outputs/`, which is not in git).
- `moves.py` plays a character's animations into animated pictures, with the
  game's timing. `evening_figures.py` uses it for note 3, which also needs
  boterie's outputs, and `special_figures.py` for note 4.
- `throw_figures.py` draws the figures of note 5, from boterie's outputs.
- `ai_figures.py` rolls the engine's dice for the figure of note 7.
- `covers.py` draws the covers of notes 4 and 7.
- `stage_figures.py` plays a stage file for the figures of note 8.
- `swap_figures.py` draws the figures of note 9, from boterie's outputs and the
  fighters of Pulp Fight.

The characters are other people's work and are not in this repo. The scripts
take the path to an installed `chars` folder.
