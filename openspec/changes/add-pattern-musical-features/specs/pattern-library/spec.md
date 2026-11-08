## ADDED Requirements

### Requirement: Deploying Keeps Derived Features In Step With The Catalog

The system SHALL, as part of deployment and after the catalog is
reconciled, make sure every curated pattern has derived features
(`pattern-analysis`) that match its current code. It SHALL recompute
a pattern's features only when the pattern is new, its code changed,
or the feature extractor's version changed, and leave the stored
features of every other pattern untouched. Features of a pattern
removed from the catalog SHALL be removed with it. A pattern whose
features fail SHALL be stored as failed and SHALL NOT fail the deploy.
Local setup SHALL do the same against the local database.

#### Scenario: Only changed patterns are recomputed
- **WHEN** a deploy runs after one pattern's code was edited and
  nothing else changed
- **THEN** only that pattern's features are recomputed, and every
  other pattern's stored features are unchanged

#### Scenario: Deploying twice recomputes nothing the second time
- **WHEN** a deploy runs again with an unchanged manifest and
  extractor
- **THEN** no features are recomputed

#### Scenario: A new extractor version recomputes everything
- **WHEN** the feature extractor's version is bumped and the
  application is deployed
- **THEN** every curated pattern's features are recomputed

#### Scenario: A removed pattern's features leave with it
- **WHEN** a curated pattern is removed from the manifest and the
  application is deployed
- **THEN** its stored features are gone too

#### Scenario: A failing pattern doesn't block a deploy
- **WHEN** one pattern fails to evaluate during a deploy
- **THEN** the deploy completes, and that pattern's features are
  stored with an error status
