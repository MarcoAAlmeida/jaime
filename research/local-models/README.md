# Image models at home

Which image models can draw on an ordinary laptop, and what are they good for?
This page is the plan; the notes become a topic on jaime.stream.

## Goal

Our pictures are drawn on rented graphics cards. We want to know which of that
work a laptop can do instead, with no rental and no machine to remember to
switch off.

## Notes

| # | Note | Question | Status |
| --- | --- | --- | --- |
| 1 | [Four gigabytes](1-four-gigabytes/README.md) | Can a laptop with 4 GB of video memory draw Pulp Fight scenes? | draft (2026-12-30) |

## Not tested yet

- FLUX.2 klein 4B, which can also edit a picture.
- Keeping a character the same from picture to picture.
- Z-Image Turbo with a pulp style LoRA.

## To publish

Set `published: true` in the note, and add the topic `local-models` to
`app/utils/topics.ts`.
