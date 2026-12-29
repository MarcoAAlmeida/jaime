---
title: How a special move is made
description: What happens between pressing the buttons and the fireball landing, and whether Dalva could borrow Ryu's Hadouken.
published: true
publishedAt: "2026-12-26"
chapter: 5
coverImage: hadouken.webp
tags: [fighting, animation, pulp-fight, ikemen]
---

# How a special move is made

Dalva has [all of King's moves](../4-a-fighter-in-one-night/README.md). Can she
borrow one from somebody else, such as Ryu's Hadouken?

**Yes, most of it.** The fireball can be copied as it is, and the throw has to be
drawn again. [Chapter 6](../6-dalva-learns-the-hadouken/README.md) shows the result.

![Ryu throws a fireball that flies across and hits Dalva](hadouken.webp)

## Five parts

| Part | File | What it does |
| --- | --- | --- |
| Command | `.cmd` | Watches the buttons and starts the move |
| State | `.st`, `.cns` | The logic: what happens, and when |
| Animation | `.air` | Which drawings, for how long, with which hit boxes |
| Drawings | `.sff` | The pictures |
| Sounds | `.snd` | The shout and the whoosh |

All but the last two are plain text. [Chapter 1](../1-inside-a-character/README.md)
explains the drawings and boxes.

## A move is a state

A fighter is always in one numbered state: 0 is standing, 20 is walking. A
command moves them to another state, and that state runs until it hands control
back.

```mermaid
flowchart LR
  S[Standing, state 0] -->|down, forward + kick| V[Venom Strike, state 1000]
  V -->|animation ends| S
  V -->|on tick 11| B[Ball, state 1005]
  B -->|touches something| E[Burst, state 1006]
  E --> X[Gone]
```

Dalva already has a fireball, King's Venom Strike. The ball is a **helper**, a
second small object with a state of its own. Once it is out, it no longer needs
her: she is back in her stance before it lands.

![Dalva kicks and a ball of light flies to Ryu, with blue boxes where each can be hit and a red box on the ball](venom-strike.webp)

*Blue boxes can be hit, red boxes hit. The ball has both, so another fireball can
stop it.*

## The code

First the command. This is the usual way to write it, from Kung Fu Man, the
engine's example character. King's file does the same job with a longer method of
its own.

```ini
[Command]
name = "QCF_x"
command = ~D, DF, F, x        ; down, down-forward, forward, punch

[State -1]                    ; checked on every tick
type = ChangeState
value = 1000                  ; go to state 1000
triggerall = command = "QCF_x"
```

Then the state. This is King's Venom Strike, shortened:

```ini
[StateDef 1000]
anim = 1000                   ; play this animation
ctrl = 0                      ; no other move until it ends

[State 1000, Projectile]
type = Helper
trigger1 = AnimElemTime(4) = 1  ; just after the 4th drawing appears
stateNo = 1005                ; the ball's own state
pos = 62,-66                  ; where it starts: ahead of her, at chest height

[State 1000, ChangeState]
type = ChangeState
trigger1 = !AnimTime          ; the animation is over
value = 0                     ; back to standing
ctrl = 1
```

And the ball, shorter still:

```ini
[StateDef 1005]

[State 1005, VelSet]
type = VelSet
x = ...                       ; 4.65, 5.95 or 7.25, depending on the button

[State 1005, HitDef]
type = HitDef
damage = ...
ground.velocity = -10.52, 0   ; how hard the opponent is pushed back
```

There are 60 ticks in a second, and this throw takes 40 of them.

## Borrowing the Hadouken

We used a Ryu made by Phantom.of.the.Server. His move is built the same way, with
the same two state numbers.

| | Venom Strike | Hadouken |
| --- | --- | --- |
| Buttons | Down, forward + kick | Down, forward + punch |
| Throw | 40 ticks | 45 ticks |
| Ball appears | Tick 11 | Tick 12 |
| Slowest ball | 4.65 pixels a tick | 3.33 |
| Fastest ball | 7.25 | 5.00 |

**What can be copied:**

- **The ball**: 12 drawings of it flying and 12 of it bursting. Nobody's body is in
  them.
- **The numbers**: speed, damage and push.

**What can't:**

- **The throw.** Ryu's body is in it, so Dalva needs 11 drawings of her own, made like
  the rest of her moves.

![Ryu's 11 drawings of the throw, with how long each is shown; the ball appears on the fifth](throw.webp)

- **The code, word for word.** The two authors keep track of damage and combos in
  different ways. It is easier to copy King's fireball and give it Ryu's ball and
  numbers.
- **The state numbers.** Both use 1000 and 1005, so the new move needs others.

King has nothing on down, forward + punch, so Dalva can keep both fireballs.

Other moves can be borrowed the same way. Throws are harder, because they also
take over the opponent's body.

## Did it work?

Yes. [Chapter 6](../6-dalva-learns-the-hadouken/README.md) borrows the move with Ryu's
own body first, and then draws it for Dalva.

## Credits

King, by Jmorphman, from SNK's character, with sprite rips by aokmaniac13. Ryu, by
Phantom.of.the.Server, from Capcom's character. Kung Fu Man, by Elecbyte. The
characters belong to their owners, and the images here are only to explain how they
work. The two fireball scenes were put together from the characters' files by
`special_figures.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen); they
are not recordings of a match.
