---
title: How the computer decides
description: The computer opponent has no plan. It is a list of rules read 60 times a second, with a roll of the dice on each. How Dalva's rules work, line by line, and the older trick Estela uses.
published: true
publishedAt: "2026-12-29"
chapter: 10
coverImage: dice.webp
tags: [fighting, pulp-fight, ikemen]
---

# How the computer decides

When the computer plays Dalva, does it know about her new
[Hadouken](../6-dalva-learns-the-hadouken/README.md)? It does, and looking for the
reason showed us how a computer opponent works in IKEMEN GO.

**It is a list of rules, written by the character's author, read from top to bottom 60
times a second. Most rules end with a roll of the dice.**

## Two players in one file

[Chapter 5](../5-how-a-special-move-is-made/README.md) showed how a move starts: an
entry in the `.cmd` file says "go to state 1600 if these conditions hold". Dalva has
two entries for each kind of move, one for each kind of player:

```ini
triggerAll = !AILevel              ; a person: the buttons come next
triggerAll = AILevel && NumEnemy   ; the computer: no buttons at all
```

`AILevel` is 0 for a person, and the difficulty, 1 to 8, for the computer. So the
computer doesn't press down, forward and punch. It goes straight to the move.

Dalva has [43 rules for the computer](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Dalva/Command.cmd#L3459-L3945), nearly all of
them by Jmorphman, for King. We only added her new moves to three.

## One tick

```mermaid
flowchart TD
  A["Update the notes to self: is my ball still flying?"] --> B{"Rule 1: all conditions true?"}
  B -->|yes| X[Change state, stop reading]
  B -->|no| C{"Rule 2?"}
  C -->|yes| X
  C -->|no| D["... to the last rule"]
  D -->|nothing fits| E[Carry on as before]
```

The first rule that fits wins, so **the order of the list is the order of priority**.
Dalva's starts with recovering from a fall and jumping over danger, then dodging and guarding, then
attacks, and ends with the taunt. The engine runs the list in
[`actionRun`](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/char.go#L11922-L11962), and changing state
[stops the reading](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/bytecode.go#L5196-L5222).

## The Hadouken rule

This is [the whole rule](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Dalva/Command.cmd#L3798-L3809), without two lines about combos
and falling opponents:

```ini
[State -1, Venom Strike]
type = ChangeState
value = ifElse(Power >= 500 && Random < 100 && var(20) <= 60, 1030, ifElse(Random < 500, 1600, 1000))
triggerAll = AILevel && NumEnemy
triggerAll = RoundState = 2 && StateType != A && !NumProjID(131035)
triggerAll = !var(39)
triggerAll = P2BodyDist x >= 75 && P2Dist y >= -80 && EnemyNear, vel y >= 0
trigger1 = (ctrl || StateNo = 52 || (StateNo = [100,101])) && Random < (25 * (AILevel ** 2 / 64.0))
trigger2 = (ctrl || StateNo = 52 || (StateNo = [100,101]))
trigger2 = EnemyNear, StateNo = 195 && Random < (50 * (AILevel ** 2 / 64.0))
```

**When.** Every `triggerAll` must be true: the round is on, she is on the ground, none of
her projectiles is out, and the opponent is at least 75 units away.

**Why now.** One of the numbered triggers must be true as well. Lines with the same number
belong together.

- `trigger1`: she is free to act, landing or running, and the dice agree.
- `trigger2`: the same, but the opponent is taunting. The odds double.

**What.** `value` picks the move with more dice. State 1600 is the Hadouken, 1000 is
King's Venom Strike, and 1030 is the Double Strike, which costs half a bar of power.

So the Hadouken shares a rule with the kick she already had, and a coin decides between
them. That was all it took to teach it to the computer.

## The dice

`Random` is a number [from 0 to 999](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/bytecode.go#L2327-L2328), new each time it is
read. The rule compares it with 25, scaled by the square of the difficulty:

| Level | Chance in a tick | Average wait |
| --- | --- | --- |
| 1 | 1 in 1000 | 16.7 s |
| 2 | 2 in 1000 | 8.3 s |
| 5 | 10 in 1000 | 1.7 s |
| 8 | 25 in 1000 | 0.7 s |

![One minute at levels 2, 5 and 8, with a dot for each throw: 9, 17 and 30 throws, blue for Hadouken and orange for Venom Strike](dice.webp)

*One minute with the opponent always far away, simulated with the engine's own dice. We
gave each throw a second and a half before the next one could start.*

Without the dice she would throw on the first tick it was allowed, every time. The dice make
it look like a decision.

**The number is the habit.** The giant ball's
[rule](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Dalva/Command.cmd#L3923-L3936) uses 10 when she is simply free to act, and
1000 while the opponent is blocking. At level 8, 1000 always wins: if she is free, has the
power and no earlier rule fits, blocking is answered with a super.

## What it can and can't see

A rule sees this tick: distances, states, power, life. For anything older, the author has to
leave notes, in numbered variables. `var(39)` says a projectile is still out, and is
[cleared](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Dalva/States/System.st#L3481-L3502) once it is gone.

A combo is one more rule. "My punch hit, and the opponent is stunned for at least three more
ticks" allows the next punch. Nothing plans the third one.

It also only does what somebody wrote:

- It never cancels a punch into a Hadouken. A person can, because
  [their rule](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Dalva/Command.cmd#L3147-L3176) allows it.
- [Bootleg Dalva](../6-dalva-learns-the-hadouken/README.md), called Pub Dalva back then,
  can throw a second ball while the first is flying. Her computer version never does,
  because the rule still says `!var(39)`.

## The engine presses buttons too

Behind the rules, the engine has a small player of its own, the same for every
character. It is not clever:

- It [holds random directions and presses random buttons](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/input.go#L1874-L1917). Buttons come
  a little more often at higher levels.
- Now and then it [pretends that a random command was done](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/char.go#L13245-L13252), such as a
  fireball motion.

Dalva's attacks ignore all this, because the button entries say `!AILevel`. The
directions still move her: walking, crouching and jumping
[belong to the engine](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/src/char.go#L11738-L11780).

## Estela's trick

Estela Vidal, who moves like Mature, has no `AILevel` anywhere. Her code uses an older way,
and it depends on that pretending. It lists
[30 commands with impossible timing](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Estela/Estela.cmd#L1-L12), such as up, down and
forward in a single tick:

```ini
[Command]
name = "CPU1"
command = U, D, F
time = 1
```

No person can do that. The engine, pretending commands at random, sooner or later does. When
it happens, she [writes it down](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/chars/Estela/Estela.cmd#L545-L579):

```ini
[State -1, AI]
type = VarSet
trigger1 = command = "CPU1"
; ... up to CPU30
var(59) = 1
```

From then on her own rules ask for `var(59) = 1`. **She finds out that she is the computer
by noticing that she did something impossible.**

There is a catch. The dice in her rules have fixed numbers, so the difficulty doesn't change
them. A higher level only helps her find out sooner, and makes the engine press more buttons.

## What we learned

- **Personality is distances, odds and order.** Changing how a fighter plays means
  editing those three, not writing a program.
- **A new move needs a rule for the computer too.** Otherwise only people use it.
- **Rules have to be kept in step.** Bootleg Dalva got her advantage in the entry for people,
  and the computer's entry stayed as it was.

## Credits

King, by Jmorphman, and Mature, whose code Estela uses, by tJ on a base by Warusaki3, as in the
[game's credits](https://github.com/MarcoAAlmeida/pulp-fight/blob/8b750506b71828cdca84f116f60afb2a44c110b0/game/CREDITS.txt), both from SNK's characters. IKEMEN GO is by its
[contributors](https://github.com/ikemen-engine/Ikemen-GO). The code quoted is from
[Pulp Fight](https://github.com/MarcoAAlmeida/pulp-fight), as it was on 28 December 2026. The figure is made
by `ai_figures.py`, in this topic's
[folder](https://github.com/MarcoAAlmeida/jaime/tree/main/research/ikemen).
