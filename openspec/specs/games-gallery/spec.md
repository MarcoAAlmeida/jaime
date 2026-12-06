# games-gallery Specification

## Purpose

A page that lists every small browser game jaime.stream serves, newest first, so visitors can
find and play them, and so the games stand as a record of how they evolved: a game replaced by a
newer one stays listed and playable.

## Requirements

### Requirement: A Gallery Lists Every Game jaime.stream Serves
The system SHALL provide a page at `/games` listing every game, one card each, ordered by the
date the game started, newest first. Each card SHALL show a thumbnail, the title, the start date,
a short description of what the game tried, and its status.

#### Scenario: A visitor browses the games
- **WHEN** a visitor opens `/games`
- **THEN** every listed game appears as a card with its thumbnail, title, date, description and
  status, newest first

### Requirement: A Playable Game Opens From Its Card
The system SHALL link each playable card to the game's own URL. A card whose game is not
playable yet ("coming soon") SHALL be listed without a Play link.

#### Scenario: Opening a game
- **WHEN** a visitor activates Play on a playable card
- **THEN** the browser opens that game's URL

#### Scenario: A game that is not playable yet
- **WHEN** a visitor views a "coming soon" card
- **THEN** it shows the title and description but offers no Play link

### Requirement: Retired Games Stay Listed And Playable
The system SHALL keep a game's card and URL when the game is retired in favour of a newer one,
marking the card as retired, so the gallery records how the games evolved.

#### Scenario: A retired game
- **WHEN** a visitor views a retired game's card
- **THEN** it is marked as retired and its Play link still opens the game

### Requirement: The Gallery Is Reachable From The Site Header
The system SHALL show a "Games" link in the landing header that opens `/games`.

#### Scenario: Finding the gallery
- **WHEN** a visitor clicks "Games" in the header
- **THEN** the games gallery opens
