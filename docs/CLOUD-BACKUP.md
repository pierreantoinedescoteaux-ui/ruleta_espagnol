# Private recovery · R230

**Current status** · Versions 1.85.0 through 1.88.0 save locally. The Cloudflare adapter introduced in 1.86.0 stays disconnected with a null production configuration. The dedicated Cloudflare Worker has ENABLED set to no, no public route or preview URL, and an empty D1 database. No learner has a verified remote backup from this work. Continue to use **Réglages → Sauvegarde → Exporter** from the installation with the right progress. Store the file privately and verify it reached the destination. Keep the app installed.

## One-time owner setup before activation

1. Use [Google Auth Platform → Clients](https://console.cloud.google.com/auth/clients) and select or create a project for Ruleta. If prompted, complete the brand and support contact. Use the external audience for a personal Gmail test and add the intended tester to the test audience. Create a **Web application** OAuth client.
2. Add the exact authorized JavaScript origin `https://pierreantoinedescoteaux-ui.github.io` with no path. The app uses [Google Identity Services](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) in popup mode. It does not request Google Drive permissions. The developer needs the public client ID ending in `.apps.googleusercontent.com`. Keep client secrets, passwords and verification codes private.
3. In [Cloudflare](https://dash.cloudflare.com/) select **Workers & Pages → ruleta-backup-v1 → Settings → Variables and Secrets**. Add a **Secret** called `ALLOWED_EMAILS` containing the intended Gmail or Google Workspace email. Start with one account. Keep ENABLED set to no. If prompted to register the account's first workers.dev subdomain, choose a public name you want to keep for that account. No paid plan, custom domain or API token is needed. The developer can finish configuring the specific Worker URL after this step.
4. Follow the [Worker release checks](../worker/README.md). Match the client ID at both ends. Verify account restrictions, sign-out, real Google login and recovery using disposable progress, including an iPhone installation. Only then enable the adapter at the existing Pages origin, regenerate offline hashes and repeat release checks. Do not ship emulator configuration or test identity code.

## What the learner will do after activation

On the iPhone with the correct progress, open **Réglages → Sauvegarde automatique → Afficher la connexion Google**. Use Google, confirm the displayed account and tap **Activer la sauvegarde**. A read-back must complete before **À jour** appears. On a replacement phone sign in with the same account and choose a dated copy. Confirm replacement only after protecting any independent local progress.

- Changed profiles normally save within five minutes while the app is active. A move into the background can prompt an earlier attempt. Offline changes stay local pending reconnect or the next launch. A closed iPhone web app cannot guarantee background uploads.
- **Sauvegarder maintenant** requests a verified copy. Keep the portable file too. Cloudflare holds the export including the learner's notes, vocabulary, plan and preferences. No voice recordings, authentication credentials or device consent markers are included in the export.
- An empty installation or a different server revision prompts a choice. Each device has one local learner. There is no cross-device merge. A file import pauses cloud uploads until the user chooses again. Restoring a cloud copy replaces local progress and explicitly resumes backups. No automatic duplicate is made just for restoring.
- Switching accounts requires fresh consent. Disconnecting leaves the local profile and remote copies intact. A second person should use a separate browser profile. After an extended absence or revoked session the learner must reconnect. Google credentials stay with Google except for the sign-in assertion verified by the Worker. See the [security boundaries](../worker/README.md#security-boundaries).
- Up to 12 dated versions, including the preceding copy, remain available. The client uses gzip when available. The stored binary limit is 950,000 bytes, before base64. The decoded limit is 16 MiB. Larger files need manual export. A digest checks integrity. The backups are private to the account and authorized administrators, without end-to-end encryption.

## Free usage and rollback

The [Workers free allowance](https://developers.cloudflare.com/workers/platform/limits/) is 100,000 requests per day. [D1 free](https://developers.cloudflare.com/d1/platform/pricing/) includes 100,000 rows written and 5 million rows read per day, with 5 GB across the account. A [single free database](https://developers.cloudflare.com/d1/platform/limits/) has a lower limit of 500 MB. The earlier 85,392-byte sample is about 114 KB in base64. At eleven copies each for 100 learners, bodies alone would use about 125 MB before staging, indexes, history and sessions. A changed backup uses several requests and writes. Monitor actual size, errors and CPU before admitting more people. Quota exhaustion may delay uploads. No billing change was made.

## Candidate checks and limits

Synthetic Google callbacks against a local Worker and D1 passed in mobile Chromium and WebKit. An additional installed-course Chromium check verified a first save, two offline reloads around a changed local score, and automatic read-back with the newer score once online. A simulated upgrade from 1.85.0 to the disconnected 1.86.0 preserved the profile, streak and medal, and launched offline. Real Google popups, mobile Safari storage retention, the live Worker and a physical device restore still need a controlled pilot. The connector could provision and inspect the Worker and database, but subscription details were unavailable. Confirm the free tier before activation. [Reproduction steps](../worker/README.md).

## Previous Firebase evaluation · 1.85.0

The Firebase implementation below is a historical fallback. Do not mix its provider configuration or deployment steps with Cloudflare. No Firebase account was connected.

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
