# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Turn the results of chapters 2 to 4 into Strudel, on a page with the original clips beside it.

    uv run research/mir/preview.py      then open http://localhost:8123/preview.html

Writes preview.html and serves this folder until stopped. Local only: it plays the clips.
"""
import html
import json
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
NAMES = "c c# d d# e f f# g g# a a# b".split()
read = lambda path: json.loads((HERE / path).read_text(encoding="utf-8"))["clips"]
tempo, drums, notes = read("2-tempo/tempo.json"), read("3-drums/drums.json"), read("4-notes/notes.json")


def place(clip):
    """Bar line at or before the clip's start, and the length of a 16th note."""
    grid = tempo[clip]["grid"]
    step = grid["beat"] / 4
    line = grid["first"] + tempo[clip]["essentia"]["bar"] * grid["beat"]
    return line - np.ceil(line / (16 * step)) * 16 * step, step


def opening(clip, tracker=None):
    """Number of the first full bar in the clip; with a tracker, the first one that has notes."""
    start, step = place(clip)
    first = int(np.ceil(-start / (16 * step)))
    if tracker:
        first = max(first, min(round((n[0] - start) / step) // 16 for n in notes[clip][tracker]["notes"] if round((n[0] - start) / step) >= 16 * first))
    return first


def lead(clip, tracker=None):
    """Seconds into the clip at which the Strudel pattern begins."""
    start, step = place(clip)
    return start + opening(clip, tracker) * 16 * step


def drum_lines(clip, lib="essentia"):
    """One bar per sound: the steps labelled in at least 60% of the bars."""
    start, step = place(clip)
    heard = np.bincount(np.unique(np.floor((np.arange(0, 15, 0.001) - start) / step).astype(int)) % 16, minlength=16)
    for kind, sound in (("kick", "bd"), ("snare", "sd"), ("hat", "hh")):
        seen = {round((t - start) / step) for t in drums[clip][lib][kind]["times"]}
        count = np.bincount([s % 16 for s in seen], minlength=16)
        bar = [sound if c >= 0.6 * h else "~" for c, h in zip(count, heard)]
        if sound in bar:
            yield f's("{" ".join(bar)}")'


def bass_line(clip, tracker="librosa_pyin"):
    """Every full bar of the clip, notes rounded to 16ths."""
    start, step = place(clip)
    first, last = opening(clip, tracker), int((15 - start) // (16 * step))
    cells = [None] * (16 * last)
    for begin, end, midi in notes[clip][tracker]["notes"]:
        a, b = round((begin - start) / step), round((end - start) / step)
        for i in range(a, min(max(b, a + 1), len(cells))):
            cells[i] = (a, NAMES[midi % 12] + str(midi // 12 - 1))
    bars = []
    for bar in range(first, last):
        row, out = cells[bar * 16:bar * 16 + 16], []
        for i, cell in enumerate(row):
            if cell and i and row[i - 1] == cell:
                out[-1][1] += 1
            else:
                out.append([cell[1] if cell else "~", 1])
        bars.append("[" + " ".join(n if k == 1 else f"{n}@{k}" for n, k in out) + "]")
    return 'note(`<\n    ' + "\n    ".join(bars) + '\n  >`).s("sawtooth").lpf(500)'


def song(clip, *lines):
    bpm = 60 / tempo[clip]["grid"]["beat"]
    return f"setcpm({bpm:.1f} / 4)\n\nstack(\n  " + ",\n  ".join(lines) + "\n).gain(.5)"


# Second version of audio1-a. Put together by hand from measurements of the clip, not yet by a script:
# the riff with its double last note, the strength of the bass's first 24 overtones, and what
# enters in bar 5. The riff is assumed to go on under the drums; 8 of its 10 notes still match there.
RIFF_V2 = """setcpm(118 / 4)

// overtones measured up to the 24th, continued at the same slope up to the 80th
const tone = [1, .158, .251, .056, .126, .035, .079, .025, .063, .02, .05, .016, .04, .014, .033, .011, .028, .01, .025, .01, .022, .009, .02, .008]
for (let k = 25; k <= 80; k++) tone.push((k % 2 ? .46 : .19) / k)

const bass = note("<[c2@2 ~ ~ c2@2 ~ g#1@2 ~ g#1@2 g#1@2 ~ ~] [a#1@2 ~ ~ a#1@2 ~ c2@2 ~ c2@2 c2@2 ~ ~]>")
  .s("user").partials(tone).attack(.004).release(.02).clip(.95).gain(.6)

const rise = s("~@5 white@11").attack(1.2).release(.1).hpf(800).gain(.1)

const drums = stack(
  s("bd*4").gain(.4),
  s("~@12 [sd,cp] ~ ~ ~").gain(.4),
  s("~ ~ ~ ~ ~ ~ hh ~ hh ~ hh hh hh ~ hh ~").gain(.3),
  note("~@10 f1@6").s("sine").penv(19).pdecay(.7).release(.05).gain(.45),
  s("white").slow(2).decay(3).sustain(.2).hpf(500).lpf(4000).gain(.26)
)

arrange(
  [3, bass],
  [1, stack(bass.late(1), rise)],
  [2, stack(bass, drums)]
).postgain(.7)"""

# Third version: the second one plus the instrument that joins at 6.8 s, first noticed by ear. It plays the
# bass's phrase a twelfth higher in nearly the same tone (measure.py, part 4). In the recording it is spread
# between left and right; here it sits in the middle. Its level was set by hand.
RIFF_V3 = RIFF_V2.replace("const rise =", """// joins for the second time round, a twelfth above the bass
const lead = note("<[g3@2 ~ ~ g3@2 ~ d#3@2 ~ d#3@2 d#3@2 ~ ~] [f3@2 ~ ~ f3@2 ~ g3@2 ~ g3@2 g3@2 ~ ~]>")
  .s("user").partials(tone).attack(.004).release(.02).clip(.95).gain(.2)

const rise =""").replace("""  [3, bass],
  [1, stack(bass.late(1), rise)],""", """  [2, bass],
  [1, stack(bass, lead)],
  [1, stack(bass.late(1), lead.late(1), rise)],""")

# key (also the recording's file name), clip, title, note, code, seconds into the clip where it starts
CARDS = [
    ("audio1-a-v3", "audio1-a", "third version", "The second version plus the instrument that joins at 6.8 s, doubling the bass higher up. Nothing else changed.", RIFF_V3, lead("audio1-a", "librosa_pyin")),
    ("audio1-a-v2", "audio1-a", "second version", "Corrected riff, measured bass sound, and the instruments that join at 10.8 s. Assembled by hand from measurements.", RIFF_V2, lead("audio1-a", "librosa_pyin")),
    ("audio1-a", "audio1-a", "first version", "Straight from chapter 4. Wrong: one note per bar missing, a broken ending, no switch, the wrong sound.", song("audio1-a", bass_line("audio1-a")), lead("audio1-a", "librosa_pyin")),
    ("audio2-a", "audio2-a", "drums", "Hi-hats are the weakest label. The snare on beat 3 is doubtful.", song("audio2-a", *drum_lines("audio2-a")), lead("audio2-a")),
    ("audio4-a", "audio4-a", "drums and bass", "Quiet notes between the main ones may belong to other instruments.", song("audio4-a", *drum_lines("audio4-a"), bass_line("audio4-a")), lead("audio4-a", "librosa_pyin")),
]
LEADS = {card[0]: card[5] for card in CARDS}

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>MIR preview: clip and Strudel</title>
<script src="https://unpkg.com/@strudel/repl@VERSION"></script>
<style>
body { font: 16px/1.5 system-ui, sans-serif; max-width: 1200px; margin: 2rem auto; padding: 0 1rem; background: #14161a; color: #e8e8e4 }
section { margin: 2.5rem 0 } h2 { margin-bottom: 0 } p { color: #a9adb5; margin: .3rem 0 1rem }
.pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 1.5rem; align-items: start }
@media (max-width: 800px) { .pair { grid-template-columns: minmax(0, 1fr) } }
h3 { font-size: 1rem; margin: 0 0 .6rem } .next { margin-top: 1.5rem } h3 small { color: #a9adb5; font-weight: normal }
audio { width: 100% } button { font: inherit; padding: .4rem 1rem; margin: 0 .5rem .8rem 0; cursor: pointer }
</style></head><body>
<h1>Clip and Strudel</h1>
<p>Except where noted, generated from the chapters' output and unedited. Edit the code and press Play again to hear changes. The first Play takes a moment to load sounds.</p>
SECTIONS
<script>
const sections = [...document.querySelectorAll("section")];
const quiet = () => sections.forEach(s => { s.querySelectorAll("audio").forEach(a => a.pause()); s.querySelector("strudel-editor").editor?.stop(); });
for (const s of sections) {
  const strudel = s.querySelector("strudel-editor");
  // several editors on one page do not keep their own code, so hand it over once each is ready
  const ready = setInterval(() => {
    if (!strudel.editor) return;
    clearInterval(ready);
    setTimeout(() => strudel.editor.setCode(s.querySelector("script").textContent), 300);
  }, 50);
  s.querySelector(".play").onclick = () => { quiet(); strudel.editor.evaluate(); };
  s.querySelector(".stop").onclick = quiet;
  for (const audio of s.querySelectorAll("audio")) audio.onplay = () => {
    sections.forEach(o => o.querySelector("strudel-editor").editor?.stop());
    document.querySelectorAll("audio").forEach(o => { if (o !== audio) o.pause(); });
  };
}
</script></body></html>
"""
SECTION = """<section data-clip="{key}"><h2>{clip}: {what}</h2><p>{note}</p>
<div class="pair"><div><h3>Original <small>{clip}.wav</small></h3>
<audio controls src="clips/{clip}.wav"></audio>
<h3 class="next">Strudel, recorded <small>{key}.wav</small></h3>
<audio controls src="listen/strudel/{key}.wav"></audio></div>
<div><h3>Strudel</h3>
<button class="play">Play Strudel</button><button class="stop">Stop</button>
<script type="text/plain">{code}</script>
<strudel-editor></strudel-editor></div></div></section>"""

if __name__ == "__main__":
    body = "\n".join(SECTION.format(key=k, clip=c, what=w, note=html.escape(n), code=code) for k, c, w, n, code, _ in CARDS)
    (HERE / "preview.html").write_text(PAGE.replace("VERSION", "1.4.0").replace("SECTIONS", body), encoding="utf-8", newline="\n")
    for card in CARDS:
        print(f"// {card[0]}\n{card[4]}\n")
    if "--no-serve" not in sys.argv:
        print("http://localhost:8123/preview.html", flush=True)
        ThreadingHTTPServer(("127.0.0.1", 8123), partial(SimpleHTTPRequestHandler, directory=HERE)).serve_forever()
