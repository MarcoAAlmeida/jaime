---
title: Gibberish
description: "How a language sounds to someone who doesn't speak it: made-up words with a language's own sounds, read by a speech synthesizer, in 14 languages."
published: true
publishedAt: "2026-12-25"
chapter: 11
tags: [voices]
---

# Gibberish

Listen to a language you don't speak, and you still know what it is. You hear its sounds and its rhythm, with no meaning attached. This chapter does that on
purpose. It takes three lines from the cast of [Attrition](https://games.jaime.stream), a game on this site, translates them, and swaps every word for a made-up
word with the same language's sounds. A speech synthesizer reads both versions.

You can hear the result in [Voxscope's Gibberish](/voxscope/gibberish), in 14 languages. Switch between the real line and the made-up one while it plays.

The chapter covers three things:

1. How the sounds are produced: by a person, by code, and by a neural network.
2. How the made-up words are written, and what had to be fixed along the way. The fixes came from an AI model's knowledge of each language, not from a
   measurement, so this part is about that knowledge and its limits.
3. Ways to turn text into speech, and the ways to add emotion or a martial tone to them. That part is a list of options. None of them is built yet.

## 1. How the sounds are produced

### By a person

[Chapter 9](/notes/mir/9-voices) explains the voice as a **source** and a **filter**. The vocal folds buzz at the pitch of the voice. The throat, tongue and
lips then shape that buzz: they make some frequencies louder, the **formants**, and that is how we tell one vowel from another. Consonants are noise and
stoppages made in the mouth. An "s" is a hiss, a "t" is a short stop and release, and an "m" is a hum through the nose.

Every language uses a small set of these sounds, and allows only some orders of them. Japanese builds words almost entirely from consonant-plus-vowel
syllables. Russian piles consonants together, as in *vzdor*. Swahili ends every word on a vowel. Those choices are a large part of what "sounds like"
Japanese, Russian or Swahili, and the made-up words copy them.

### By code: Attrition's first voices

Before any synthesizer, Attrition's cast spoke in mumbles made entirely in code, in the browser, with the Web Audio API. Each syllable is the source and filter
model in its simplest form:

- **Source:** a sawtooth wave at the character's own pitch, changed a little at random every syllable so it doesn't sound robotic. A sawtooth contains every
  harmonic, as the vocal folds do.
- **Filter:** two band-pass filters at the two formants of a vowel. The vowel is taken from the letters being typed on screen, so the mumble loosely follows
  the text.
- **Rasp:** filtered white noise for the gravelly voices.

It is recognizably a voice, but no language. It has vowels without consonants, and every syllable is the same length.

### By a neural network: Piper

The voices in the demo come from [Piper](https://github.com/OHF-Voice/piper1-gpl), a text-to-speech program that runs on an ordinary laptop processor. It works
in two steps:

1. **Text to phonemes.** A rule-based program turns the spelling into the sounds of that language. For most languages that is
   [eSpeak NG](https://github.com/espeak-ng/espeak-ng), built into Piper. Chinese and Japanese need extra packages, because their spelling says too little about
   the sound: g2pW guesses the reading of each Chinese character, and pyopenjtalk reads Japanese.
2. **Phonemes to sound.** A neural network trained on hours of one speaker turns the phonemes into a waveform, 22,050 samples a second. Each voice is its own
   network, trained on its own recordings.

The first step is why the made-up words work. The phonemizer doesn't care whether a word exists. It applies the language's spelling rules to whatever it is
given, so a made-up word spelt by those rules is pronounced as a native word would be. The second step adds the rhythm, stress and melody that the network
learned from real speech.

## 2. Writing the made-up words

### The method

For each language, a short script holds:

- **the sounds that may start a syllable**, each weighted by roughly how common it is in that language, such as Portuguese *d*, *t*, *s* and *lh*, or Greek
  *στ*, *μπ* and *ντ*;
- **the vowels**, including diphthongs and nasal vowels;
- **typical word endings**, such as Portuguese *-ão* and *-inho*, Russian *-ость*, or Japanese long vowels;
- **the spelling rules** that make the phonemizer say the word as intended.

Each real word becomes a made-up word with the same number of syllables, so the rhythm survives. The choice is seeded by the real word itself, so the same
word always becomes the same made-up word. In the Portuguese lines, *a gente* is always *ru tavinho*, and a listener can hear it come back. Names, such as
the drill instructor Hamza, are kept, as they would be in a real foreign conversation.

Different writing systems need different units:

| Script | Unit replaced | Example rule |
| --- | --- | --- |
| Latin, Cyrillic, Greek, Armenian | syllables counted from the vowels | Swahili words end on a vowel; Greek gets one accented vowel |
| Chinese | each character | another common character; the voice supplies the tones |
| Japanese | morae (kana) | counted from a kana reading of the line |
| Arabic, Persian | syllables estimated from the letters | every short vowel written as a mark, so it is read as intended |

The code is in this folder:

| File | What it holds |
| --- | --- |
| `portuguese.mjs` | Brazilian Portuguese, the first language tried |
| `latin.mjs` | Spanish, French, Italian and English |
| `scripts.mjs` | Chinese, Japanese, Arabic, Persian, Russian, Armenian, Greek and Swahili |
| `nations.mjs` | the earlier sketch: one invented language per nation of Attrition, written in Persian letters |
| `make.mjs` | writes `lines.json`, every line in every language |
| `render.py` | reads `lines.json` aloud with Piper |

`research/mir/playground/gibberish.py` then builds the Voxscope demo from the recordings.

### What an AI model's knowledge was used for

The scripts were written by Claude, an AI model, in conversation with the author. Nothing in them was measured. The sound inventories, the spelling rules
and the word lists come from what the model knows about each language. That knowledge did most of the work, and it has limits, so it is worth listing what
it was used for.

**Translations.** Claude translated the three lines into every language except English. Nobody who speaks those languages has checked them yet.

**Rude words.** A random syllable generator will sooner or later say something rude. Each language has a list of words and fragments the generator must
never produce, and a word that matches is drawn again. The lists were written from the model's knowledge of each language's swear words and body words.
Brazilian Portuguese showed why this matters: the first version produced *cu* and *caca*, both rude in Portuguese. Its list now blocks those,
*cocô* (poo) and a dozen more. Armenian has no list at all, because the model was not confident enough to write one.

**Real words leaking through.** A made-up word that happens to be real breaks the effect: the listener hears meaning. This happened most with short words:

- Portuguese produced *um*, *nem*, *mas*, *que* and *já*.
- English produced *fish*, *tell*, *blow* and *ring*.
- Even the lists of short "non-words" contained real ones: French *tu* and *nu*, Spanish *fe* and *ti*.

Each language now has a list of common real words to avoid. English needed the longest list, because English allows so many short words that almost any
combination is one.

**Spelling.** These were the most frequent fixes, each one a rule of the language the phonemizer depends on:

- In Spanish and Portuguese, *c* and *g* turn soft before *e* and *i*, so a hard sound there is written *qu* and *gu*. Italian writes it *ch* and *gh*.
- In Brazilian Portuguese, *r* at the start of a word and *rr* between vowels are a throaty sound, close to Persian *kh*.
- French and Italian elide short words before a vowel, so the made-up word keeps the apostrophe after a single consonant: *l'obus* became *p'prafanque*.
- Greek puts the accent on the second letter of *ου*, *αι*, *ει* and *οι*, and writes a final sigma as *ς*.
- English endings such as *-ly* and *-tion* need a vowel before them. Without one, the generator wrote *mly*.
- Portuguese never has a nasal vowel before *lh*, *nh*, *r* or *l*.
- Arabic words that began with the article *al-* keep it in the made-up word, which keeps the rhythm of the language.
- Armenian puts its question and exclamation marks on the stressed word itself, not at the end of the sentence.
- Japanese never ends a word on the small *っ*, a held consonant.

**Misunderstandings.** Asked to hear "how Portuguese sounds", the model first respelled the made-up words of Attrition's nations for a Portuguese voice.
What was wanted was Portuguese itself: translate first, then invent words with Portuguese sounds. The method above is the corrected one.

**Licences.** Every Piper voice has its own licence, written in its model card. These were read one by one. One was not enough: the only Swahili voice's
card said only "see URL", and the dataset was traced to its source on Mendeley Data, where it is CC BY 4.0. The only Korean voice is for non-commercial use,
so Korean was dropped.

**What the model could not do** was listen. It never heard a single line. Whether a language sounds right was judged by the author, a native speaker of
Portuguese. The other languages still need a speaker of each to check the translations and the made-up words. Russian and Armenian need it most.

## 3. Ways to turn text into speech

| Method | How it works | Good | Bad |
| --- | --- | --- | --- |
| Code synthesis, as in Attrition | oscillators and filters, no recordings | tiny, instant, any pitch | no consonants, no language |
| Formant synthesis, such as eSpeak NG on its own | rules that drive a model of the vocal tract | every language, a few megabytes | sounds robotic |
| Concatenative synthesis | joins pieces of one speaker's recordings | natural on the sentences it was built for | needs many hours of recordings per voice; joins can be heard |
| Small neural voices, such as Piper | one network per speaker, from phonemes to sound | natural, fast on a laptop, many languages, free voices | flat delivery; each voice's licence differs |
| The browser's own voices (Web Speech API) | the phone's or computer's built-in voices | nothing to install or download | different on every device; the sound can't be filtered or mixed |
| Large generative models, such as Bark or XTTS | one big network for many voices, often cloning a voice from a short sample | expressive, can laugh or hesitate | needs a graphics card; Bark can change speaker mid-sentence; licences vary |
| Cloud services | a company's servers do the work | the best quality, speaking styles | paid, needs an account and the internet, the text leaves the device |

The demo uses Piper because its voices are free to use, it covers many languages, and it runs on the laptop that built this site.

## Emotion and a martial tone

Piper reads every line the same way: calm, even, a newsreader. For Attrition the lines should sound like soldiers on a radio, and the drill instructor
should bark. These are the options, from the cheapest. None of them has been tried yet.

1. **Piper's own settings.** Piper has three: the speaking rate (`length_scale`) and two amounts of randomness, one in the sound (`noise_scale`) and one in
   the timing (`noise_w`). Faster speech with less pause sounds more clipped and urgent. It can't make a voice angry or loud.
2. **Write for it.** The voice follows punctuation: short sentences, exclamation marks and commands are read with more push. The made-up words can help too:
   short, closed syllables and hard consonants sound curt. That is how the invented nation Qasr's words were already made.
3. **Process the sound.** Lowering the pitch by a few semitones makes a voice heavier. Compression makes it louder and more even, and a slight distortion
   adds strain. The radio filter in the demo already does part of this. Processing can make a calm voice sound tougher, but never truly shouting.
4. **Speech markup on a richer engine.** Some engines read SSML, a markup language that sets rate, pitch, volume and emphasis word by word. Some cloud
   voices also offer speaking styles, such as angry or shouting. Those are paid services.
5. **Models that take a description or an example.** Some newer models take a sentence describing the voice, such as "a gruff sergeant barking orders".
   Others copy the delivery of a short reference recording: give them a shouted line, and they shout. Parler-TTS works from a description. XTTS and F5-TTS
   copy a reference recording. Their licences and hardware needs still have to be checked, and this laptop's 4 GB graphics card is a real limit.
6. **A real performance, then voice conversion.** A person performs the gibberish lines with the intended energy, and a voice conversion model such as RVC
   turns that voice into each character's voice. The emotion comes from the performance, which is the hardest part to synthesize. *The Sims* went further
   and had actors improvise their gibberish language, Simlish, directly.
7. **A mix.** Keep the code-made mumbles for short remarks during play, and use performed or prompted lines for the moments that matter, such as the drill
   instructor's welcome.

What makes speech sound martial is fairly well known, and could guide any of these:

- a lower pitch, at full volume;
- a fast pace with no hesitation;
- clipped word endings;
- a falling pitch at the end of a command, so it isn't heard as a question;
- stress on the first syllable of an order.

## Voices used

| Language | Voice | Licence |
| --- | --- | --- |
| Portuguese (Brazil) | cadu | CC0 |
| Spanish | davefx | CC0 |
| French | gilles | CC0 |
| Italian | paola | CC0 recordings, base model CC BY 4.0 |
| English (US) | joe | CC0 |
| English (UK) | cori | CC BY 4.0 |
| Chinese | chaowen | CC0 recordings, base model CC BY 4.0 |
| Japanese | kokoro | CC0 |
| Arabic | clartts | CC BY 4.0 |
| Persian | amir | CC0 |
| Russian | denis | CC0 |
| Armenian | gor | GPL 2.0 |
| Greek | rapunzelina | CC0 recordings, base model CC BY 4.0 |
| Swahili | lanfrica | CC BY 4.0, from Kiptoo Rono's Kiswahili dataset, Dedan Kimathi University of Technology |

Every voice's model card is in the [piper-voices](https://huggingface.co/rhasspy/piper-voices) collection.

## Running it

From the repo root:

```
node research/mir/11-gibberish/make.mjs
uv run research/mir/11-gibberish/render.py
uv run research/mir/playground/gibberish.py research/mir/11-gibberish/lines.json research/mir/listen/11-gibberish
```

The voices download once to `research/mir/listen/voices/`, and the recordings go to `research/mir/listen/11-gibberish/`. Neither folder is in git.
