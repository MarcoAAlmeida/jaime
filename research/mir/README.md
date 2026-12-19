# Music information retrieval (MIR)

Getting from a recording to the information a Strudel pattern needs. This
page is the plan; the results become a series of articles for a MIR section
on jaime.stream, and the base of an audio-to-Strudel pipeline.

## Goal

Find out which library, **librosa** or **Essentia** (Python), serves the
pipeline better, by running both on the same real music. No AI models at
this stage; they come later.

## Chapters

Each chapter takes one question and implements it in both libraries.

| # | Chapter | Question | Did better | Status |
| --- | --- | --- | --- | --- |
|  | [Introduction](introduction/README.md) | How does sound become numbers? | | published |
| 1 | [Hits](1-hits/README.md) | When does something strike? | librosa | published |
| 2 | [Tempo and beat](2-tempo/README.md) | How fast is it, and where does the bar start? | Essentia | published |
| 3 | [Drums](3-drums/README.md) | Which hits are kick, snare or hi-hat? | tie, neither good enough | published |
| 4 | [Notes](4-notes/README.md) | What is the bass playing? | open | published |
| 5 | [Sounding alike](5-sounding-alike/README.md) | Does the Strudel sound like the recording? | | published |

**Then pick the library.** Chords, sound character and repetition come
after, with the winner.

## Which library? Still open

The case for librosa:

- It did better on hits, and tied on drums.
- It runs on Windows, macOS and Linux. Essentia's latest release has no Windows package.
- Its licence (ISC) allows any use. Essentia's (AGPL) has obligations for
  software offered over a network, which a pipeline behind jaime.stream would be.

The case for Essentia:

- It was clearly better at tempo on short clips. Given the whole song, librosa agreed with it.
- It found all 20 notes of the one real bass line we could check. librosa found 16.

Neither library can pull a mix apart well enough for drums. That calls for
separating the instruments first, whichever we pick.

## How the chapters are made

The code comes first, then the writing: every figure and number comes from
something we ran. A chapter contains:

1. The question, and why Strudel needs the answer
2. How it works, briefly, with sources
3. The librosa version and the Essentia version
4. Results on the same clips: plots, numbers, audio
5. What failed, and which library did better

Readers are fellow engineers. [The research guide](../README.md) has the rules for folders, publishing and music. Cite the original papers, and only ones
actually read. Report failures. No filler.

## Audio

Real songs, because that is what the pipeline will be given. Nobody has the
Strudel for them.

| Name here | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion” | 0:00 to 0:15 |
| audio2-a | Chico Science & Nação Zumbi, “Praieira” | 1:20 to 1:35 |
| audio3-a, audio3-b | George Gershwin, *Rhapsody in Blue* | 3:00 to 3:15, 7:40 to 7:55 |
| audio4-a | Gal Costa, “Azul” | 0:00 to 0:15 |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10 |

- `audio/`: the source MP3s. **Not in git**: commercial music, public repo.
- `clips/`: the cuts. Not in git; recreate with `uv run research/mir/cut_clips.py`.
- `clips.csv`: which parts are cut, and why.
- `note_audio.py`: copies the short excerpts a note discusses into its folder. Those are public.
- `sources.sha256`: checksums of the exact MP3s used.

## How we judge

There is no right answer to compare with, so:

- **By ear:** each script writes the clips to `listen/` (not in git) with a
  click or tone on everything it detected, and `preview.py` plays the Strudel next to the clip.
  Done for `audio1-a`, in chapter 5.
- **Against a known answer:** `synthetic.py` makes a drum and bass loop with
  known times and notes. It checks the code and shows where a method breaks,
  but says little about real music.
- **Against the music:** real hits fall on the beat, and drum patterns repeat.
- **Against each other:** where the two libraries disagree, listen first.
- **By hand:** mark the real hits in 3 or 4 short clips, and score against
  those. **Still to do.**

## Running it

Chapters 1 to 4 need Linux or WSL with `uv`, because of Essentia. From the repo root, in order:

```bash
uv run research/mir/1-hits/hits.py
uv run research/mir/2-tempo/tempo.py
uv run research/mir/3-drums/drums.py
uv run research/mir/4-notes/notes.py
```

The rest runs on Windows too. `record.py` needs `preview.py` running in another terminal:

```bash
uv run research/mir/preview.py
uv run research/mir/record.py
uv run research/mir/compare.py
uv run research/mir/figures.py
uv run research/mir/note_audio.py
```

## Open questions

- How can the pipeline do by itself what was done by hand in chapter 5?
- Can the instruments be separated first, so that drums and bass stop hiding each other?
