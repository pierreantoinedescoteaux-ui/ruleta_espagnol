CREATE TABLE IF NOT EXISTS ruleta_signups (
  ticket INTEGER PRIMARY KEY,
  uid TEXT UNIQUE NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('owner','member','waiting'))
);
CREATE UNIQUE INDEX IF NOT EXISTS ruleta_reserved ON ruleta_signups(kind) WHERE kind='owner';
CREATE INDEX IF NOT EXISTS ruleta_order ON ruleta_signups(kind,ticket);
CREATE TABLE IF NOT EXISTS ruleta_nonce_claims (
  nonce TEXT PRIMARY KEY,
  claim TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ruleta_claim_expiry ON ruleta_nonce_claims(expires);
