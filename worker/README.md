# Ruleta backup Worker

**1.91.0** · [Google accounts and recovery](../docs/CLOUD-BACKUP.md) use the 100-account policy below.

**Previous 1.89.0** · The dedicated workers.dev route is enabled with a private email list, D1 and a rate limit. Preview URLs are off. The disabled configuration below describes initial provisioning. See [first use, invitations and remaining phone checks](../docs/CLOUD-BACKUP.md).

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

## Optional 100-account beta

Use only the existing dedicated service and free D1 database. The original invitation policy remains the default. First apply **signup.sql** after session.sql and storage.sql. The five additive statements are safe to repeat. Verify the expected private owner and that no additional accounts already require migration. Preserve the rate limiter, main module, DB, single private ALLOWED_EMAILS entry, GOOGLE_CLIENT_ID and ENABLED flag. Enable the new policy with an explicit text binding `REGISTRATION=beta100` only after testing the app and Worker. Remove this binding to return to invitation-only access without erasing saved data. Multiple owner addresses fail closed in beta.

Google Identity Services must accept the app origin and the intended audience. A Google client in testing can still restrict access independently. Verified Gmail and hosted Google Workspace users are supported. Each stable Google subject gets a single registration. The owner keeps a reserved place, even before the first sign-in. Another 99 places go to other learners. A previous owner installation keeps working. Other installations must send `registration: "beta100"` with the Google credential and a fresh nonce after seeing the account disclosure.

When full, login returns HTTP 403 and `{"code":"waitlisted","position":1}` for the first waiting learner. The queue stores the Google subject, ticket and state. No session, email or progress is created for someone waiting. Independent nonce hashes and random replay markers expire after ten minutes and are cleaned by later requests. A new sign-in checks position and advances the oldest tickets first when places become available. There are no automatic email notifications. Signing out does not release a place.

To leave the queue, the same person signs in again with a fresh Google credential and nonce and `registration: "withdraw"`. The result is `{"withdrawn":true}` on removal or `{"withdrawn":false}` if no ticket was waiting. Neither case creates a session or removes an active account. On an authorized member erasure, delete the matching registration together with that user's private records in one batch. Never release a seat by deleting the account's backups alone.

New member uploads are limited to 160,000 bytes after optional compression, before base64. Owner uploads retain the previous 950,000-byte limit. The worst-case encoded payload for 99 members plus one owner with 12 published and 4 temporary copies each totals about 358.2 MB. Allow room for indexes, sessions, historical revision IDs and queue growth. Monitor D1 usage, daily quotas and abuse. Keep manual export available. The seat cap does not guarantee uptime or daily quota headroom.

Use `npm test` in this directory for the disposable D1 concurrency, isolation and rollback-policy checks. `node dev.mjs --beta` permits local signups. `node dev.mjs --full` simulates a full beta. Both use synthetic credentials only. The browser checks use `python3 -B scripts/check_cloudflare.py` and the `--full` option from the repository root.

## Provisioning and rollback

Use the Cloudflare management API on the intended free account. Verify the names and binding IDs on every change. Never repurpose other databases, routes or Workers. There is no subscription change. The existing resources are both named ruleta-backup-v1. Run session.sql and storage.sql in that dedicated D1 database before first use. Both are idempotent. Keep metadata and credentials separate. The disabled deployment uses these settings.

- ES module worker.js with compatibility date 2026-08-06, matching the tested workerd runtime.
- D1 binding DB. Use the database UUID from the account. Rate limit binding LIMIT with namespace 230186, 60 per 60 seconds per location and key. This limits bursts, without guaranteeing a global budget.
- Text binding ENABLED set to no, no sign-in credentials, workers.dev route off, preview URLs off. The only allowed browser origin is the Pages host in index.js.
- Observability on, head sampling 0.05, invocation logs off, traces sampled at 0.01. Avoid logging identities, payloads, cookies, headers, tokens or query parameters. Platform administrators retain access to the database.

Before activation verify the provider setup in [the recovery guide](../docs/CLOUD-BACKUP.md). Set GOOGLE_CLIENT_ID to the public client ID, set ALLOWED_EMAILS privately as a comma-separated secret for approved Google accounts and set ENABLED to yes only after reviewing the release. Preserve existing secrets when replacing a script. Confirm the intended endpoint and account subdomain with the owner before choosing a shared account name. Verify unauthorized requests fail first. Do a disposable end-to-end trial with an allowed real account before opening learner access. Keep an explicit onboarding choice per install.

To pause the service set ENABLED to no, disable its public route and keep D1 intact. Roll back the Worker only to a tested compatible version. Disable the app adapter on the next static release if needed. Local learning and export remain available. Revoking Google access does not revoke existing app sessions. For the invitation-only rollback policy, remove a revoked address from ALLOWED_EMAILS before revoking sessions. In the beta never add members to the single owner secret. For an authorized erasure first verify the requester’s Google identity and resolve the exact subject. Revoke that subject’s sessions, preserving nonce replay protection, then delete only that subject’s snapshots, commit IDs, state and signup record in a transactional batch. Expired session records are cleaned at login. This releases the member seat. A later application can join again. To withdraw a waiting ticket, use the in-app Google confirmation.

## Security boundaries

Use Google's signature keys through jose, verify the audience, issuer, expiry, issuance time and nonce, and restrict enrollment to approved verified Gmail or hosted Google Workspace addresses. Each Google subject owns a separate history. The app receives a random token. D1 retains its digest, a unique nonce digest and the verified account identity. Tokens expire after about 30 inactive days. Active use refreshes the deadline at most daily. Logged-out sessions retain their nonce through expiry. Later logins purge expired rows. Sign-out clears the local grant immediately. Server revocation is best effort online. A lost offline device may retain a usable session until expiry or administrative revocation.

Every write stages an immutable payload. The app reads it back, verifies metadata, digest and importability, then requests a revision-checked commit. The server cannot certify a learner's own file contents. D1 validates the history shape and computes pruning itself. At most 12 published copies and four temporary uploads per subject. Unpublished copies expire after 24 hours, with physical cleanup on future uploads. Small retired IDs remain to prevent reuse. A failed commit can drop a stage, never a committed version. The newest revision follows commit order, so a corrected phone clock cannot block future backups.

The client stores the session in IndexedDB and the consent marker outside the exported profile. Like the existing local profile it is accessible to scripts on the same origin. Keep all projects served from this Pages host trusted. Avoid personal information in the repository. These private backups are access-controlled, without end-to-end encryption.
