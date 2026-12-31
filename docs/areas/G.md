# G · Device services and data protection

Own offline installation, update behavior, local profiles, speech capabilities, account access, export, backup and recovery. Preserve a working lesson and the learner's data when a service fails.

## Principles

- Keep core learning local and available without sign-in. Distinguish cached lessons, local listening, browser dictation and keyboard dictation. Report actual capabilities and a useful typed fallback. Avoid promising device downloads a browser cannot perform.
- Preserve the last working offline copy through interrupted updates. Check the visible installed version. Avoid unnecessary updates and reloads during practice.
- Isolate accounts and local profiles. Preserve manual export. Check freshness and require explicit restore before overwriting. Never equate a backup with continuous multi-device sync. Use synthetic data only for testing. Never expose secrets or enable production access as a side effect of research.

## Evidence and gaps

R219–224 cover offline recovery and speech readiness. The learner reported repeated updating and a stale installed version. A detected listening voice did not establish offline Spanish dictation. R230 and R247 cover private recovery and the limited beta. The documented setup alone cannot verify present provider availability or a particular phone.

## Dependencies

Simulate failure without a live account. Agree with A, B, D and E on stable keys and schema before migrating. Give F distinct readiness, retry and failure states. Give C a reliable typed path. Hold any live provider change or destructive migration for explicit scope, verified rollback and access checks. Keep unrelated local work moving.

## Start here

[Offline recovery](../OFFLINE.md) · [Cloud setup](../CLOUD-BACKUP.md) · [Worker cache](../../sw.js) · [Client](../../js/offline.js) · [Profiles](../../js/store.js) · [Backup](../../js/cloud-backup.js) · [Speech](../../js/device-speech.js)

Run `node --test tests/offline.test.mjs tests/cloud-backup.test.mjs tests/speech-packs.test.mjs`. Try stale saves, interrupted restore, two synthetic users, missed updates and airplane mode. Keep real-device and provider checks open until observed.
