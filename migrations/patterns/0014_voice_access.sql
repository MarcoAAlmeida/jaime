-- Who may record on /voxscope/callouts, besides the operator. Set on /admin.
ALTER TABLE users ADD COLUMN voice_access INTEGER NOT NULL DEFAULT 0;
