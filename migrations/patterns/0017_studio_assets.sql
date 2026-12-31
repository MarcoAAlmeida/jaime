-- What the studio's search knows. The files themselves are in the R2 bucket
-- STUDIO; a file's row is deleted just before the file.
--
-- One row per picture, film or sound. `recipe` is a StudioInfo as JSON.
-- The *_words are for matching only: plain lower-case words, each after a space;
-- a tag is one word, "#pulp-fight".
CREATE TABLE studio_assets (
  run          TEXT NOT NULL,
  file         TEXT NOT NULL,
  grp          TEXT NOT NULL,
  kind         TEXT NOT NULL CHECK (kind IN ('picture', 'film', 'sound')),
  created_at   TEXT NOT NULL,
  recipe       TEXT,
  file_words   TEXT NOT NULL,
  recipe_words TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (run, file)
);

-- What a run's manifest says of each group (or fighter's drawing), which its
-- files inherit. `names` is {"<file name>": ["<name>", "<its words>"]}.
CREATE TABLE studio_groups (
  run        TEXT NOT NULL,
  id         TEXT NOT NULL,
  run_title  TEXT NOT NULL,
  title      TEXT NOT NULL,
  tags       TEXT NOT NULL,
  characters TEXT NOT NULL,
  names      TEXT NOT NULL,
  words      TEXT NOT NULL,
  PRIMARY KEY (run, id)
);
