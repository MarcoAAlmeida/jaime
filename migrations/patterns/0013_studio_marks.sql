-- Marco's marks on a studio run (/studio): one row per drawing or move.
-- The pictures and each run's manifest are in the R2 bucket STUDIO.
--
-- `item` is "drawing/<id>" or "move/<id>"; `pick` is the file of the
-- chosen try, for drawings.
CREATE TABLE studio_marks (
  run        TEXT NOT NULL,
  item       TEXT NOT NULL,
  verdict    TEXT CHECK (verdict IN ('accept', 'reject')),
  pick       TEXT,
  note       TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (run, item)
);
