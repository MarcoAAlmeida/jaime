-- Marco's wish list for his channels: films in the studio that he wants on
-- YouTube or TikTok. Nothing is uploaded by this.
ALTER TABLE studio_marks ADD COLUMN youtube INTEGER NOT NULL DEFAULT 0;
ALTER TABLE studio_marks ADD COLUMN tiktok INTEGER NOT NULL DEFAULT 0;
