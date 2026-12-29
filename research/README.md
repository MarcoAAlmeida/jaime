# Research

Each topic we study has one folder here: the write-ups, scripts, data and
images, side by side. The write-ups we choose to publish become the notes on
jaime.stream.

## Folder structure

```
research/
  <topic>/                 one folder per topic: mir, loras, …
    README.md              the plan: goal, list of notes, status
    <note>/                one folder per note
      README.md            the note itself
      *.png, *.mp3, *.mp4  images, sound clips and videos the note uses
      *.py, *.json         scripts and results behind it
    audio/                 source recordings, never in git
    clips/                 cuts made from them, never in git
```

- A topic's shared scripts sit next to its `README.md`.
- Names are lowercase with hyphens. They become the address:
  `research/mir/introduction/` is `/notes/mir/introduction`.
- Keep the script that made each figure or number, so it can be made again.

## Publishing a note

Notes are drafts until their `README.md` starts with:

```yaml
---
title: From sound to numbers
description: One or two sentences, shown on the card.
published: true
publishedAt: "2026-12-19"
chapter: 1                    # place in the topic's reading order, 0 for the introduction
coverImage: spectrogram.png   # optional
tags: [rhythm, audio-analysis] # at least one, on one line, from shared/tags.ts
---
```

- The site gets only published notes, and only the images, audio and video they use.
  Those files must be in the note's own folder.
- `/notes` lists the topics, and each topic's page lists its notes by `chapter`.
  Add a new topic, or a placeholder for a planned note, in `app/utils/topics.ts`.
- `shared/tags.ts` is the one list of tags for the whole site. The build fails
  on a published note with no tags, or with one that isn't on the list.
- Restart the dev server after publishing or unpublishing a note.
- The repo is public: a draft in git can be read on GitHub, even though the
  site doesn't show it.

## Music and copyright

### Music with an open licence

Songs whose licence allows sharing and changing them, such as Kevin MacLeod's
on incompetech.com (CC BY 4.0), can be committed and published in full, with
the credit the licence asks for. `AGENTS.md`, "Music sources", lists the
sources we use and the credit text. The rules below don't apply to them.

### Commercial recordings

Some research uses commercial recordings. We rely on the exceptions for study
and commentary: Art. 46 (III and VIII) of Lei nº 9.610/98 in Brazil, and fair
use (17 U.S.C. § 107) in the United States. They depend on how a clip is used,
and no length is automatically safe, so we keep to these rules:

1. **Full commercial recordings are never committed or published**, except
   Fairuz's "Ya Sahir Al Aynayn", in full at `/voxscope`. The others stay in
   `audio/`, which git ignores. So do working cuts, in `clips/`.
2. **A clip is published only when the note discusses what you hear in it.**
   Copy that one clip into the note's folder. This puts it in the public repo too.
3. **15 seconds at most**, and less if that is enough. Up to 30 when the note
   needs to follow something for longer, such as a singer coming in.
4. **Credit it next to the clip:** artist, title and recording.
5. **Nothing is sold**, and clips are never background music or decoration.
6. **If a rights holder asks, we take the clip down.**

Music we made or generated ourselves doesn't need the exceptions. Say so in
the note.

Visitors read the public version at
[jaime.stream/copyright](https://jaime.stream/copyright)
(`app/pages/copyright.vue`). Change the two together. This is our reasoning,
not legal advice.
