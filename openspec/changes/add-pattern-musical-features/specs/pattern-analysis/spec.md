## ADDED Requirements

### Requirement: Each Library Pattern Has Derived Features

The system SHALL derive, for every curated library pattern, a set of
features computed only from its code. Nothing in them is a model's
opinion, and mood or vibe stays in the human-assigned tags. Features
SHALL be deterministic: the same code always gives the same features.
They SHALL be computed without audio output and without network
access.

#### Scenario: The same code always gives the same features
- **WHEN** a pattern's features are computed twice from unchanged code
- **THEN** both results are identical, including the feature line

#### Scenario: Patterns that load samples are analysed offline
- **WHEN** a pattern calls `samples(...)` with a remote sample map
- **THEN** its features are computed without fetching anything

### Requirement: Features Include The Functions Used

The features SHALL list the distinct Strudel names the pattern's code
uses, in order of first use, as the static code analysis reports them
(script-declared names excluded).

#### Scenario: A pattern's functions are listed
- **WHEN** a pattern's code is `$: note("c e g").s("piano").lpf(800)`
- **THEN** its functions used are `note`, `s` and `lpf`

### Requirement: Features Describe The Music From The Pattern's Events

The system SHALL evaluate each pattern headlessly over a fixed number
of cycles, from every active `$:` block (muted `_$:` blocks
excluded), and derive from the resulting events:
- **rhythm:** onsets per cycle, the finest subdivision of the cycle
  that onsets fall on, and a syncopation measure;
- **pitch** (when the pattern has pitched events): the pitch classes
  used, the lowest and highest note, how melodic motion splits
  between steps and leaps, and the key and mode only when they can be
  inferred with confidence;
- **sounds:** the distinct sound names the events ask for (a drum
  machine bank included);
- **layers:** the number of independent parts (active `$:` blocks,
  or the arguments of a top-level `stack`);
- **tempo:** the tempo the pattern sets, or the default when it sets
  none.

#### Scenario: Four-on-the-floor has a regular quarter-note grid
- **WHEN** a pattern is `s("bd*4")`
- **THEN** its rhythm reports 4 onsets per cycle on a quarter-note
  grid with no syncopation

#### Scenario: A C major scale reports C major
- **WHEN** a pattern is `note("c3 d3 e3 f3 g3 a3 b3 c4")`
- **THEN** its pitch reports key C major, range C3–C4, and motion
  that is entirely stepwise

#### Scenario: Drums only have no pitch features
- **WHEN** a pattern produces only unpitched sample events
- **THEN** it has no pitch features and no key, rather than invented
  ones

#### Scenario: An ambiguous pitch set reports no key
- **WHEN** a pattern's pitches fit no single key with confidence
  (for example, a chromatic run)
- **THEN** pitch classes and range are reported and the key is left
  empty

#### Scenario: Every active $: block counts
- **WHEN** a pattern has three `$:` blocks, one of them muted as `_$:`
- **THEN** its events come from the two active blocks and it reports
  2 layers

#### Scenario: Off-beat accents count as syncopation; steady hats don't
- **WHEN** one pattern's onsets anticipate the beat with nothing
  sounding on the following beat, and another pattern plays steady
  16th-note hats
- **THEN** the first reports syncopation and the second reports none

### Requirement: Features Have A Plain-Language Feature Line

The system SHALL build, for each pattern with features, one short
line of text from the computed features (key or pitch summary,
rhythm, tempo, sounds, layers and the functions used), in a fixed
order and wording, suitable as input to a text embedding. It SHALL
contain no mood or vibe words.

#### Scenario: The feature line reflects the numbers
- **WHEN** a pattern in C minor, on a 16th-note grid, with 3 layers,
  is analysed
- **THEN** its feature line mentions C minor, the 16th-note grid and
  3 layers

### Requirement: Failures Are Marked, Not Skipped

A pattern whose code fails to evaluate SHALL be stored with an error
status and a short reason. A pattern that evaluates but produces no
events in the analysed cycles SHALL be stored with a no-events status.
Both SHALL still carry the functions used, which need no evaluation.
Neither SHALL stop other patterns from being analysed.

#### Scenario: A pattern that throws is marked
- **WHEN** a pattern's code throws during evaluation
- **THEN** its stored features have an error status with the reason
  and its functions used, and every other pattern is still analysed

#### Scenario: A silent pattern is marked
- **WHEN** a pattern evaluates but produces no events
- **THEN** its stored features have a no-events status
