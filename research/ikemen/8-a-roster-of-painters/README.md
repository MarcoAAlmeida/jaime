---
title: A roster of painters
description: Provisional notes for Pulp Fight's next fighters, each one painted in the manner of a famous pulp artist.
published: false
chapter: 8
---

# A roster of painters

**Provisional, started 2026-12-27.** Only the idea is decided: each new fighter
in [Pulp Fight](https://games.jaime.stream/pulp-fight/) represents the style of
a famous pulp artist. The characters below are suggestions to argue with.

## Where we start from

- **Dalva and Estela** are painted with SDXL 1.0 and the LoRA Pulp Cover Art
  at 0.8. It was trained on many 1930–1960 covers, so they have a general pulp
  look and no single painter. That can stay the house style.
- **King and Ryu** are other people's sprites, the opponents of story issues
  1 and 2.
- In the story every fight is an issue of a magazine, with its own cover. A
  painter per fighter fits that: **each issue gets its cover artist.**

## The first four

| Artist | What the style brings | Fighter (suggestion) | Where the idea comes from |
| --- | --- | --- | --- |
| **Robert Maguire** (1921–2005) | Gritty noir paperbacks, dramatic light, femmes fatales | A private detective in a wet raincoat | "Detective under a streetlamp in pouring rain" |
| **Earle Bergey** (1901–1952) | 1940s science fiction covers, punchy colour | A rocket pilot who may only be an actress in a serial | "Rocket ship launching over desert mesas" |
| **Gil Elvgren** (1914–1980) | Polished oils, warm light, very expressive faces | A diner waitress who fights with her tray | "1950s diner waitress holding a milkshake" |
| **Glen Orbik** (1963–2015) | Moody, painterly, retro-modern; Hard Case Crime covers | A salvage diver who saw what was in the hold | "A lone diver approaching a glowing wreck at dusk" |

The diver and the detective fit the story as it is: a port, a ship, and a paper
that called Dalva a liar.

**Elvgren needs care.** He is known for pin-ups, and LoRAs of his work will pull
that way. Our rule for Dalva is "competent before pretty": take his light, skin
tones and faces, and leave the poses.

## On the bench

| Artist | Why | Fighter (suggestion) | LoRA found |
| --- | --- | --- | --- |
| **Benício** (1936–2021) | Brazilian: pocket-book covers, among them the spy Brigitte Montfort, and hundreds of film posters, in gouache. The game's city has Brazilian references | A spy | Flux only |
| **Margaret Brundage** (1900–1976) | *Weird Tales* covers in pastel, among them nine for Conan stories. The softest surface here | A sorceress | none |
| **Norman Saunders** (1907–1989) | Hundreds of pulp covers, then the Mars Attacks cards | A monster hunter | SDXL, Krea 2 |
| **Walter Baumhofer** (1904–1987) | Pulp adventure heroes | An aviator | Flux, Krea 2 (tried for Estela) |

Benício is the one I would move into the first four.

## The model we started from

[Pulp Art Diffusion](https://civitai.com/models/1462/pulp-art-diffusion), by
leftyfeep, December 2022. Its prompts take the artist's name: `Glen Orbik`,
`Earle Bergey`, `Robert Maguire` or `Gil Elvgren`.

**It is not a LoRA.** It is a whole Stable Diffusion 1.5 model (2 GB), so it
can't be added to the SDXL recipe that painted Dalva. Its author included
Elvgren because Stable Diffusion knew him but gave poor results.

These do the same job as LoRAs:

| LoRA | For | Artists | Trigger |
| --- | --- | --- | --- |
| [Pulp Art Diffusion LoRA Extraction](https://civitai.com/models/7662) | SD 1.5 | the same four | the artist's name |
| [SDXL AIL Styles](https://civitai.com/models/597010) | **SDXL** | one file each: **Bergey, Maguire**, George Gross, Tom Lovell, Barye Phillips | the artist's name, strength 1 |
| [Elvgren Style Pinup V2](https://civitai.com/models/381002) | **SDXL** | Elvgren | `elvgren` |
| [Gil Elvgren Style](https://civitai.com/models/2088007) | **SDXL**, Krea 2 | Elvgren | `GElvgrn` |
| [Norman Saunders Style](https://civitai.com/models/1497063) | **SDXL**, Krea 2 | Saunders | not checked |

So three of the four have an SDXL LoRA that should fit our recipe. **Orbik has
none that we found**, only the SD 1.5 files. If he stays, either SD 1.5 paints
him first and SDXL paints over it, or we train one.

None has been downloaded or tried. The licences differ: `GElvgrn` asks for
credit and forbids derivatives, and both Elvgren LoRAs limit commercial use.

## The hard question

**Does a painter survive at sprite size?** A fighter is about 424 pixels tall, in
32 colours, with poster shading and a dark outline. Brushwork is the first thing
to go. Then four fighters by four painters could look like one.

What may still tell them apart:

- **Palette**: 32 colours chosen from that painter's covers
- **Light**: Maguire's hard streetlamp, Elvgren's warm glow
- **Shape and costume**: a diver's helmet reads at any size
- **Everything that isn't a sprite**: the issue's cover, the portrait, the stage
  and the win picture, where the style can be shown in full

The pull is the other way in the ring: two fighters on one screen must look like
the same game. My guess is one outline and shading for all, with palette and
light per painter.

## First test

Cheap, and it decides whether the idea works before any fighter is drawn.

1. One woman, one pose, one seed, painted five times: Pulp Cover Art, Maguire,
   Bergey, Elvgren, and Orbik with SD 1.5.
2. Each one as a cover, and reduced to 424 pixels and 32 colours.
3. Hide the names. **Can Marco tell who painted which, at both sizes?**

If only the covers pass, the painters do covers and portraits, and the sprites
keep the house finish.

Then **one** fighter, not four. Dalva took 459 drawings, and Estela's list has
382. Each also needs a master picture, a LoRA of the character and an existing
fighter to borrow moves from.

## Names and rights

This is our reasoning, not legal advice.

- A style as such is generally not protected by copyright; the paintings are.
  Much of this work is still in copyright. **No fighter, pose or cover copies a
  particular painting.**
- The characters get their own names. The artists' names stay out of the game's
  roster and title, so nobody thinks they or their estates took part.
- The notes and credits say whose work we studied.

## Open questions

- [ ] Which four? Does Benício come in, and for whom?
- [ ] New characters only, or does Estela get a painter too? Maguire would suit
      her, but her look is already settled.
- [ ] Do the painters come into the story, one issue each, or stay outside it?
- [ ] Whose moves does each one borrow? That decides much of the body and costume.
- [ ] All women, as now apart from Ryu, or a mix?

## To read and look at

The dates and facts above come from search summaries of these and similar pages.
Read the pages before publishing.

- Orbik: [Wikipedia](https://en.wikipedia.org/wiki/Glen_Orbik)
- Bergey: [SF Encyclopedia](https://sf-encyclopedia.com/entry/bergey_earle_k)
- Maguire: [Illustration History](https://illustrationhistory.org/artists/robert-maguire)
- Elvgren: [Illustration History](https://illustrationhistory.org/artists/gil-elvgren),
  and a [video of his pin-ups](https://www.youtube.com/watch?v=6-EpbGMK3To) by
  Art Peeks (not watched yet)
- Benício: [Wikipedia](https://en.wikipedia.org/wiki/Ben%C3%ADcio)
- Brundage: [Pulp Artists](https://pulpartists.com/Brundage.html)
- Saunders: [Pulp Artists](https://www.pulpartists.com/SN.html)
