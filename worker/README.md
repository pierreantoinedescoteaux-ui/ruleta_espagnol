# Ruleta backup Worker

**1.89.0** · The dedicated workers.dev route is enabled with a private email list, D1 and a rate limit. Preview URLs are off. The disabled configuration below describes initial provisioning. See [first use, invitations and remaining phone checks](../docs/CLOUD-BACKUP.md).

This is a separate optional service. The GitHub Pages app remains static. Use a recent Node 24 installation for local checks. Only the Worker bundle requires npm.

```sh
cd worker
npm ci
npm test
npm run build
cd ..
python3 -B scripts/check_cloudflare.py
python3 -B scripts/check_cloudflare.py --webkit
python3 -B scripts/check_cloudflare.py --installed
```

The last three commands need Python Playwright and the appropriate browsers. Run them sequentially. The installed check generates hashes in a disposable directory and exercises the service worker, two offline reloads and reconnection in Chromium. The test service binds only to loopback, with disposable D1 storage, a simulated Google callback and identities. Never deploy dev.mjs, test-server.mjs, *.test.mjs or the static website as the Worker. Only deploy dist/worker.js built from index.js. The test identity implementation is absent from that bundle.

## Provisioning and rollback

Use the Cloudflare management API on the intended free account. Verify the names and binding IDs on every change. Never repurpose other databases, routes or Workers. There is no subscription change. The existing resources are both named ruleta-backup-v1. Run session.sql and storage.sql in that dedicated D1 database before first use. Both are idempotent. Keep metadata and credentials separate. The disabled deployment uses these settings.

- ES module worker.js with compatibility date 2026-08-06, matching the tested workerd runtime.
- D1 binding DB. Use the database UUID from the account. Rate limit binding LIMIT with namespace 230186, 60 per 60 seconds per location and key. This limits bursts, without guaranteeing a global budget.
- Text binding ENABLED set to no, no sign-in credentials, workers.dev route off, preview URLs off. The only allowed browser origin is the Pages host in index.js.
- Observability on, head sampling 0.05, invocation logs off, traces sampled at 0.01. Avoid logging identities, payloads, cookies, headers, tokens or query parameters. Platform administrators retain access to the database.

Before activation verify the provider setup in [the recovery guide](../docs/CLOUD-BACKUP.md). Set GOOGLE_CLIENT_ID to the public client ID, set ALLOWED_EMAILS privately as a comma-separated secret for approved Google accounts and set ENABLED to yes only after reviewing the release. Preserve existing secrets when replacing a script. Confirm the intended endpoint and account subdomain with the owner before choosing a shared account name. Verify unauthorized requests fail first. Do a disposable end-to-end trial with an allowed real account before opening learner access. Keep an explicit onboarding choice per install.

To pause the service set ENABLED to no, disable its public route and keep D1 intact. Roll back the Worker only to a tested compatible version. Disable the app adapter on the next static release if needed. Local learning and export remain available. Revoking Google access does not revoke existing app sessions. To revoke an account, first remove its address from ALLOWED_EMAILS and invalidate its ruleta_sessions rows. For approved erasure, verify the Google sub and use a single parameterized D1 batch to delete only that user's sessions, snapshots, commit IDs and finally state. Keep service deletion separate from erasure of local files.

## Security boundaries

Use Google's signature keys through jose, verify the audience, issuer, expiry, issuance time and nonce, and restrict enrollment to approved verified Gmail or hosted Google Workspace addresses. Each Google subject owns a separate history. The app receives a random token. D1 retains its digest, a unique nonce digest and the verified account identity. Tokens expire after about 30 inactive days. Active use refreshes the deadline at most daily. Logged-out sessions retain their nonce through expiry. Later logins purge expired rows. Sign-out clears the local grant immediately. Server revocation is best effort online. A lost offline device may retain a usable session until expiry or administrative revocation.

Every write stages an immutable payload. The app reads it back, verifies metadata, digest and importability, then requests a revision-checked commit. The server cannot certify a learner's own file contents. D1 validates the history shape and computes pruning itself. At most 12 published copies and four temporary uploads per subject. Unpublished copies expire after 24 hours, with physical cleanup on future uploads. Small retired IDs remain to prevent reuse. A failed commit can drop a stage, never a committed version. The newest revision follows commit order, so a corrected phone clock cannot block future backups.

The client stores the session in IndexedDB and the consent marker outside the exported profile. Like the existing local profile it is accessible to scripts on the same origin. Keep all projects served from this Pages host trusted. Avoid personal information in the repository. These private backups are access-controlled, without end-to-end encryption.
