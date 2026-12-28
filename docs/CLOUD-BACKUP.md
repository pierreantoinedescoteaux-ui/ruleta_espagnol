# Private recovery · R230

**1.85.0 deployed with cloud backup disabled.** The app works without an account. The Firebase adapter is optional and disabled while `firebaseConfig` is null. The emulator tests used synthetic profiles. No production database or phone backup has been verified. Until then use **Réglages → Sauvegarde → Exporter** on the device with the progress and check that the file reached a private destination.

## Learner flow after setup

1. On the phone with the right progress, open **Réglages → Sauvegarde automatique → Continuer avec Google**. Check the account and tap **Activer la sauvegarde** once. If the account already holds a backup, check the dates and XP before deciding which to use.
2. Keep practising as usual. Local saves continue offline. Changes trigger an upload while the app is active, normally grouped over five minutes. Leaving the app can trigger an earlier attempt. Network failures retry with backoff. Opening again checks for changes. A suspended or closed web app cannot guarantee an upload. Before clearing storage or changing phones, wait for **À jour** and check the timestamp. **Sauvegarder maintenant** also reads the copy back.
3. On another installation, sign in with the same provider and account. Pick a dated snapshot and confirm replacement. Export any separate local work first. Restoring an older copy leaves the online history intact until progress changes. A mismatch between devices pauses uploads for a choice. There is no merging.
4. Disconnect to stop future backups on this installation. This leaves the local profile and saved copies intact. One browser profile holds one local learner, even after disconnecting. Use separate browser profiles on a shared device. Different sign-in providers can have different identities.

## Deployment gates

- Keep the current GitHub Pages origin so existing browser progress remains accessible. Moving to another domain, installation or browser can open a blank profile.
- Connect the owner to Firebase. Use a dedicated project on [Spark](https://firebase.google.com/pricing) with billing disabled. Confirm the permanent region before creating the default Standard Firestore database. Confirm ownership and a support address for Google sign-in. Register a web app, enable Google in Firebase Authentication, and allow the deployed Pages hostname. Use HTTPS. Leave Apple disabled until [Apple developer requirements](https://firebase.google.com/docs/auth/web/apple) are met and the redirect and popup work on the intended devices.
- Verify the named project is dedicated to this app before deploying the restrictive rules and index exemption. From an authorized shell run `firebase deploy --only firestore:rules,firestore:indexes --project PROJECT_ID`. Test the rules before activating clients. Never replace rules on a shared database.
- Set only the public Web app fields `apiKey`, `authDomain`, `projectId` and `appId` in `js/cloud-config.js`. Keep credentials, tokens and private exports out of source control. Regenerate the offline manifest with `python3 scripts/offline_integrity.py` after the version bump and rerun `python3 scripts/acceptance.py run`. Keep previews disconnected from live accounts.
- Before release, use disposable profiles to test real Google login, token renewal after expiry, browser restart, interrupted saves, a failed pop-up, revocation, and a restore across devices. Verify another user cannot access or replace the first user's data. Test iPhone Safari and the installed icon separately. Then verify a dated save from the intended installation.
- Before wider sharing, set an abuse and access policy, a privacy notice and a deletion path. Firebase administrators have privileged access. Firestore stores the progress export including notebook entries and settings. There is no client-side end-to-end encryption. The app does not send microphone recordings or sign-in tokens as progress. The Firestore rules isolate accounts but anyone able to sign in can consume the project quota. Limit the initial rollout to intended testers.

## Storage and cost

Each snapshot is a private copy of the portable export. Upload compressed bytes when supported, read back, verify the SHA-256 digest, timestamp and import, then publish a pointer with a transaction conditional on the prior revision. An unsuccessful publication can leave an unreferenced snapshot. Check storage before expanding access. The list retains seven distinct dates, up to four additional weekly copies and the most recent predecessor, at most twelve. Copies over 950,000 stored bytes or 16 MiB expanded require manual export. Credentials and the last verified revision stay outside the export.

[Free quota](https://firebase.google.com/docs/firestore/quotas) covers one database, 1 GiB stored, 50,000 reads, 20,000 writes and 20,000 deletes daily, and 10 GiB outbound per month. Each changed save takes two writes, typically four reads plus any cleanup deletes. A simulated profile with one successful recall for each of 2,520 cards used 582,682 bytes of JSON or 85,392 bytes compressed. At that size, 100 people with 11 versions consume about 90 MiB before metadata, indexes or orphaned copies. With five changed saves each a day, verification alone returns about 1.2 GiB a month. Actual histories, notes, usage and browser compression vary. Monitor quotas. Exhaustion can delay backups on Spark. Keep local export available.

## Repeatable checks

Run `node --test tests/cloud-backup.test.mjs tests/storage-boundaries.test.mjs`. Separately, with Java 21, Chromium and Python Playwright installed, use the repository root and a demo project.

```sh
npx --yes firebase-tools@14.27.0 emulators:exec --only auth,firestore --project demo-ruleta 'python3 -B scripts/check_cloud.py'
```

The second check injects demo configuration only in test responses. Ran it with mobile Chromium and repeated it with Playwright WebKit replacing the browser launch. These simulated browser checks leave real device behaviour open. Verified Google and Apple emulator sign-in, offline changes on reconnect, a persisted session, cancellation, fresh and prior-profile recovery, rollback, no automatic duplicate immediately after restore, a stale device blocked from overwriting a later backup, and denied anonymous and cross-account operations. Independent review caught an old profile filter surviving a restore and an unnecessary upload after recovery. Regression checks cover both.

## Dependencies

Bundled Firebase JavaScript SDK 12.9.0 from Google's [CDN](https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js), with [Apache 2.0 license](../vendor/firebase/LICENSE.txt). The corresponding firebase-auth.js and firebase-firestore-lite.js imports of firebase-app.js use a relative path for offline loading. Removed trailing whitespace in firebase-app.js. No analytics, remote learning logic or payment service is required.
