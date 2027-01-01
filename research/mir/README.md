# Music information retrieval (MIR)

Getting from a recording to the information a [Strudel](https://codeberg.org/uzu/strudel) pattern needs. This
page is the plan; the results become a series of articles for a MIR section
on jaime.stream, and the base of an audio-to-Strudel pipeline, outlined in
the [introduction](introduction/README.md#where-this-is-going).

## Goal

Find out which library, **[librosa](https://github.com/librosa/librosa)** or **[Essentia](https://github.com/MTG/essentia)** (Python), serves the
pipeline better, by running both on the same real music. Chapters 1 to 4 use
signal processing only. From chapter 5 on, AI models are considered too.

## Chapters

Each chapter takes one question. Chapters 1 to 3, and drums, answer it with both libraries.

| # | Chapter | Question | Did better | Status |
| --- | --- | --- | --- | --- |
|  | [Introduction](introduction/README.md) | How does sound become numbers? | | published |
| 1 | [Hits](1-hits/README.md) | When does something strike? | librosa | published |
| 2 | [Tempo and beat](2-tempo/README.md) | How fast is it, and where does the bar start? | Essentia | published |
| 3 | [Notes](4-notes/README.md) | What is the bass playing? | open | published |
| 4 | [Sounding alike](5-sounding-alike/README.md) | Does the Strudel sound like the recording? | | published |
| 5 | [Unmixing a song](6-separation/README.md) | What is stem separation, and how does [Demucs](https://github.com/adefossez/demucs) work backwards from the mix? | | published |
| 6 | [From sound to notes](7-from-sound-to-notes/README.md) | Can Strudel play a singer's melody? | | published |
| 7 | [Voices](9-voices/README.md) | How does a voice work? | | published |
| 8 | [Comparing models](8-comparing-models/README.md) | Which model separates instrumental songs best? | | plan, not on the site |
| 9 | [Switching voices](10-switching-voices/README.md) | What makes two voices different, and can one replace the other? | | plan, not on the site |
| 10 | [Drums](3-drums/README.md) | Which hits are kick, snare or hi-hat? | tie, neither good enough | written, not on the site |
| 11 | [Gibberish](11-gibberish/README.md) | What does a language sound like to someone who doesn't speak it? | | written, not on the site: [Voxscope](https://jaime.stream/voxscope/gibberish) shows it |

The numbers are the reading order on the site, with the unpublished ones last. Folders, and so addresses, keep the numbers
they were written with, and so do the scripts.

Strudel plays only the instruments. After comparing models, the best stems become patterns, one instrument at a time: drums, bass, then guitar or piano. Chapters 7 and 9 are
about voices for their own sake. The order may still change.

**Both libraries stay** until it is clear which one fits the pipeline best.
Chords, sound character and repetition come later.

## Which library? Both, for now

The case for librosa:

- It did better on hits, and tied on drums.
- It runs on Windows, macOS and Linux. Essentia's latest release has no Windows package.
- Its licence (ISC) allows any use. Essentia's (AGPL) has obligations for
  software offered over a network, which a pipeline behind jaime.stream would be.

The case for Essentia:

- It was clearly better at tempo on short clips. Given the whole song, librosa agreed with it.
- It found all 20 notes of the one real bass line we could check. librosa found 16.

Neither library can pull a mix apart well enough for drums. That calls for
separating the instruments first, whichever we pick: that is chapter 5.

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

| Clip | Recording | Part used |
| --- | --- | --- |
| audio1-a | Lady Gaga, “Fashion”, from the *Confessions of a Shopaholic* soundtrack | [0:00 to 0:15](https://www.youtube.com/watch?v=9fU60gxNScI&t=0s) |
| audio2-a | Chico Science & Nação Zumbi, “A Praieira”, from *Da Lama ao Caos* (1994) | [1:20 to 1:35](https://www.youtube.com/watch?v=jE6p22nz7CU&t=80s) |
| audio3-a | George Gershwin, *Rhapsody in Blue*, Slovak National Philharmonic Orchestra, conducted by Libor Pešek | [3:00 to 3:15](https://www.youtube.com/watch?v=ynEOo28lsbc&t=180s) |
| audio3-b | The same recording | [7:40 to 7:55](https://www.youtube.com/watch?v=ynEOo28lsbc&t=460s) |
| audio4-a | Gal Costa, “Azul”, from *Minha Voz* (1982) | [0:00 to 0:15](https://www.youtube.com/watch?v=kbPV3sR9FMI&t=0s) |
| audio5-a | Synth-generated, no copyright | 0:55 to 1:10, [in the introduction](/notes/mir/introduction) |

- `audio/`: the source MP3s. **Not in git**: commercial music, public repo.
- `clips/`: the cuts. Not in git; recreate with `uv run research/mir/cut_clips.py`.
- `clips.csv`: which parts are cut.
- `note_audio.py`: copies the short excerpts a note discusses into its folder. Those are public.
- `sources.sha256`: checksums of the exact MP3s used.

## How we judge

There is no right answer to compare with, so:

- **By ear:** each script writes the clips to `listen/` (not in git) with a
  click or tone on everything it detected, and `preview.py` plays the Strudel next to the clip.
  Done for `audio1-a`, in chapter 4.
- **Against a known answer:** `synthetic.py` makes a drum and bass loop with
  known times and notes. It checks the code and shows where a method breaks,
  but says little about real music.
- **Against the music:** real hits fall on the beat, and drum patterns repeat.
- **Against each other:** where the two libraries disagree, listen first.
- **By hand:** mark the real hits in 3 or 4 short clips, and score against
  those. **Still to do.**

## Running it

Chapters 1 to 3, and drums, need Linux or WSL with `uv`, because of Essentia. From the repo root, in order:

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
uv run research/mir/covers.py
```

## Open questions

- How can the pipeline do by itself what was done by hand in chapter 4?
- Which separation model gives the cleanest instruments? (chapter 8)
- Can the echo on Fairuz's voice be removed? (chapter 9)
- When does a rebuilt voice start to sound like a person? One phrase from a children's song in five steps: a plain buzz on
  the written notes, then a mouth, then the singer's own pitch, her loudness, and breath. It was to be chapter 7's last lesson.
