CREATE TABLE IF NOT EXISTS ruleta_sessions (
  digest TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  email TEXT NOT NULL,
  nonce TEXT UNIQUE NOT NULL,
  expires INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS ruleta_expiry ON ruleta_sessions(expires);
