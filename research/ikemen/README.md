# A fighter for IKEMEN GO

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
| 2 | Choosing her moves | Which existing fighter moves the way Dalva would? | King, by Jmorphman (2026-12-25) |
| 3 | [From one fighter to another](3-from-one-fighter-to-another/README.md) | Can AI redraw a move with a new character, and keep her the same in every frame? | first try written: single poses. Movement not tried yet |
| 7 | [The game in a browser](7-the-game-in-a-browser/README.md) | Can it run on a web page, and load fast enough? | written |

## Decided (2026-12-25)

- **Finish:** poster shading with a dark outline, 32 colours, about 424 px
  tall on a 1280×720 screen. Chosen from three mock-ups made in boterie.
- **Default look first.** Other suit colours come later, as palettes.
- **Moves:** King's, 255 drawings of her 794. The list is in boterie,
  `studio/characters/nina/ikemen/shots.json`.

## Files

- `character.py` reads a character folder. It uses the sprite reader in
  boterie, `studio/scripts/ikemen_sff.py`.
- `survey.py` counts what each character is made of, into `survey.csv`.
- `figures.py` draws the figures of note 1, `redraw_figures.py` those of note 3
  (from pictures in boterie's `studio/outputs/`, which is not in git).

The characters are other people's work and are not in this repo. The scripts
take the path to an installed `chars` folder.
