CREATE TABLE IF NOT EXISTS ruleta_state (uid TEXT PRIMARY KEY, revision TEXT NOT NULL DEFAULT '', entries TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(entries)));
CREATE TABLE IF NOT EXISTS ruleta_snapshots (uid TEXT NOT NULL, id TEXT NOT NULL, revision TEXT NOT NULL, created INTEGER NOT NULL, format TEXT NOT NULL CHECK(format IN ('gzip','json')), body TEXT NOT NULL CHECK(length(body) BETWEEN 4 AND 1266668), readback INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(uid,id), FOREIGN KEY(uid) REFERENCES ruleta_state(uid));
CREATE INDEX IF NOT EXISTS ruleta_stage_age ON ruleta_snapshots(created) WHERE published=0;
CREATE TABLE IF NOT EXISTS ruleta_commit_ids (uid TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY(uid,id), FOREIGN KEY(uid) REFERENCES ruleta_state(uid));
