# Take Ruleta offline

## Still seeing 1.88.0 or an earlier release

Keep your app installed and its data intact. Open Ruleta with Internet and stay in the foreground. In 1.88, **Actualiser** is hidden while **Mise à jour…** is running. If the button never appears, open [the update page](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/update.html) in the same Chrome profile. Wait for the verified version, then fully close and reopen Ruleta from its usual icon. A browser with a different profile or storage partition cannot update your existing installation. Never clear storage to get an update.

**Starting with 1.92.1** the installed app checks for a release automatically when opened online, on reconnect and on returning from the background after a minute. After a verified download, Ruleta waits for an idle home screen. It does not force navigation over a lesson, an open dialog or an unsaved profile. **Réglages → Vérifier les mises à jour** is independent of speech downloads and the cached course check. Android controls whether downloads can run when the app is closed.

A scoped worker stages a separate cache with up to six concurrent copies, verifies each reused file against the new release, retries a failed download twice and verifies the complete cache before taking over. An interrupted update leaves the working package in place. The recovery page is deliberately served outside the lesson cache. It checks the published and installed versions and verifies all course files before offering to open Ruleta. It does not access learner data.

A local HTTPS fixture installed 1.88.0 and relaunched after switching the files to 1.90.0. Both mobile Chromium and Linux WebKit found the update on startup and retained the progress sample. WebKit’s emulated offline toggle returned an internal reload error, so the follow-up shut down the web server and relaunched successfully from cache. The public 1.90.0 course cached 402 entries and relaunched offline in Chromium. The physical iPhone is a separate check.

## When the microphone stops away from Wi-Fi · 1.90.0

**Phone report** · The learner lost access to dictation away from Wi-Fi. The exact installed build, mobile data state and result of a separate Notes test remain unconfirmed. The course, the voice that reads Spanish, browser recognition and keyboard dictation are independent. A working example voice or keyboard cannot confirm that Ruleta’s microphone works.

**Try on the installed phone**

1. With Internet, open **Réglages → Hors ligne → Voix et micro → Dicter mes réponses → Espagnol**. If a browser download is offered, tap **Télécharger pour le mode hors ligne** once and accept the browser prompt. Wait for the module check. A browser may expose no installation method, even if the keyboard understands Spanish. Declining the module leaves the course and written answers available.
2. Enable airplane mode, explicitly turn Wi-Fi off and reopen the icon. Tap **Tester le micro** where offered. Say *Hola, ¿cómo estás?* and compare the temporary transcript. Then try a Spanish reply in a dialogue. Check microphone access for both the site and the browser if permission fails. Never infer offline readiness just from switching off Wi-Fi while mobile data is active.
3. If the browser cannot use a local recognizer, try the keyboard field using the Spanish keyboard’s own microphone. If it works, use that keyboard in written answers. If it fails, repeat in Notes or Keep with the same keyboard and airplane mode. A failure there too points to the keyboard, device or language support. Ruleta cannot read your Notes or Keep test or install a system keyboard pack.
4. Reconnect to Wi-Fi for setup. On iPhone, add Spanish under **Réglages → Général → Clavier → Claviers** and enable dictation under **Clavier**. On Android with Gboard, add Spanish under **Paramètres → Langues → Ajouter un clavier**, enable voice typing, allow the microphone and wait for any offered updates. Retry the airplane-mode test. A particular phone, language or keyboard may still require Internet. See [Apple dictation](https://support.apple.com/fr-ca/guide/iphone/iph2c0651d2/ios), [Gboard languages](https://support.google.com/gboard/answer/2842292?hl=fr) and [Gboard voice typing](https://support.google.com/gboard/answer/11197787?hl=fr).

**Regression checks** · One unresponsive locale used to hide an installed Spanish alternative. A network error also ended an answer even if the phone still reported a connection and had a local pack. [Speech tests](../tests/speech-packs.test.mjs) cover both failures, simultaneous locale results, blocked checks, download errors, cancellation and stale transcripts. During an online lesson, if the speech service fails before speech starts, the shared microphone can ask for one repeat with a confirmed local pack. It cannot join partial answers across services, trigger a download or retry a local session remotely. The explicit settings test always requires local processing, including when a browser exposes that control without a pack query. See [browser checks](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static) and [installation behavior](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/install_static).

**Local checks** · All 41 cases in the speech pack, mic and voice input suites passed. The Chromium `offline_download` and `offline_speech` flows passed in a separate local copy with fresh cache hashes. A fresh Chromium 156 profile offered Colombian Spanish without requesting a download. Simulated service failure switched to local Mexican Spanish and advanced once in a Gym dialogue and once in an isolated roulette control. With recognition disabled, a 412 × 915 Android profile in Chromium and a 320 × 670 iPhone profile in Linux WebKit showed the right keyboard setup, cleared text on language change and fit without horizontal scrolling.

**Device limits** · Simulated browsers cannot establish real Spanish transcription quality, the installed phone’s permissions or the availability of operating-system downloads. Keep the physical phone checks open.

## One download · 1.81.0

**Réglages → Hors ligne** checks your installed copy. The public site starts downloading the course automatically. Tap **Télécharger pour le mode hors ligne** if offered. The same tap requests the selected dictation language if your browser offers a download. Spanish is selected initially. Use Wi-Fi. Your browser might ask for permission or confirmation. The download does not open the microphone.

- **✓ Prêt hors ligne · cours** covers lessons, the dictionary, the map and music. If there is nothing else Ruleta can install, the button becomes **Vérifier le mode hors ligne**. A tap with Internet verifies and restores missing course files. Declining speech access leaves typed practice available.
- **Voix et dictée** have separate checks. A browser pack is for understanding your speech. Your phone controls the voice that reads examples. Use the steps shown on your device for anything missing. Check **Écouter un exemple** and **Tester le micro** or the keyboard in airplane mode.
- Choose French or English separately if you answer in those languages. Ruleta never queues extra languages automatically. During a browser download the open panel checks again for up to two minutes. After that, tap **Vérifier le téléchargement** or return to the panel.

**Verification** · A fresh Chromium profile simulated an available download, confirmed activation during the same tap, detected asynchronous completion, repaired a deleted icon and performed zero extra installations. A second run declined dictation, retained the course and retried successfully. An independent learner noticed an unnecessary download prompt after reopening with an installed pack. The button now follows current device status and the regression reopens online and offline. WebKit reopened after the local server stopped, retained settings and entered a real branching dialogue. Upgrading from 1.80.0 retained the Bronze list and all 2,520 meanings. Physical devices, real browser pack installation and microphone accuracy remain unverified.

**Published build** · [Full run](test-runs/2026-12-28T185320Z-full.md) passed all 278 checks. Six public responses matched `8ea0413`. Chromium cached 372 entries, reopened in a fresh offline tab and entered a dialogue from the map. The live checker offered a Spanish download when connected and a course check offline. No operating-system pack or live mic was used.

**Separate feasibility trial** · Kept the [Spanish Vosk 0.42 small model](https://alphacephei.com/vosk/models) and vosk-browser 0.0.8 outside the release. The source archive alone was 39.8 MB. In a local trial with eSpeak NG synthetic Latin American Spanish at 148 words per minute, trailing silence and streamed audio, both desktop browser engines transcribed 3 of 12 short utterances exactly ignoring punctuation and case. *Quiero caminar media hora* became *quiero cambiar media hora*. After the test page was loaded again and the network disabled, Chromium reopened the stored model. WebKit exceeded the 15-second wait. This small synthetic stress test does not measure human accuracy. Require real learner recordings with consent and a reliable offline restart before considering this extra download.

## Voice and microphone · 1.80.0

Open **Réglages → Hors ligne** or search for *micro hors ligne*. The course, spoken examples and dictation use three independent resources. The course can be complete without either speech service.

1. **Écouter l’espagnol** checks the browser’s list of local Spanish voices. Tap **Écouter un exemple**. If none is visible, install a Spanish voice in the device settings and return. Ruleta cannot install system voices itself. In airplane mode the lesson selects a local Spanish voice, preferring Colombia. A device can hide its voices or report one as local even when its data still needs downloading. Confirm the sound by ear.
2. **Dicter mes réponses** checks the language you select. Use the shared download button on Wi-Fi when offered. The browser can require a separate permission and language pack. Try **Tester le micro**, say the displayed phrase and check what was heard. A pack check alone does not test access to the microphone. The trial has no effect on your score.
3. If the browser cannot confirm on-device dictation, try the phone’s own keyboard microphone in the practice field. Add the Spanish keyboard in system settings. If dictation works there you can use that keyboard in text answers. This does not establish browser microphone support. Typing works independently.
4. Repeat with Wi-Fi off in airplane mode, including a real dialogue after reopening the icon. Check French or English separately for exercises that ask for responses in those languages.

The site checks only the browser's speech capabilities. A device check never installs anything or records audio. The explicit local mic test requires on-device processing and displays its result temporarily. Regular lessons request on-device recognition when the browser reports offline and exposes that control. The browser may still rely on network services for normal online sessions or on older implementations. The phone's keyboard uses its own privacy settings. Test by disconnecting before a trip.

References for maintainers · [language pack checks](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static), [activation and download](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/install_static), [Apple speech settings](https://support.apple.com/fr-ca/guide/iphone/iph96b214f0/ios), [Android voices](https://support.google.com/accessibility/android/answer/6006983?hl=fr).

### Validation

An isolated reviewer reproduced misleading indicators after a local voice or an installed recognizer failed. The checker keeps failures visible on return, offers the keyboard and allows a download recheck. The [mobile test](../scripts/smoke.py) simulates voice list changes, a refused installation, successful activation, failure on actual use, cancellation, language switching and a local Spanish response in a dialogue. The [full run](test-runs/2026-12-28T182100Z-full.md) passed all 277 checks. An upgrade from 1.79.1 retained the existing Bronze list, progress and settings. A separate iPhone-sized WebKit simulation reopened offline with the test server stopped. Browser simulations do not establish actual microphone quality, device language availability or successful installation of third-party speech data.

The [release checks](test-runs/2026-12-28T182327Z-focused.md) passed. On the public URL 11 changed responses matched `723353d` and Chromium cached 372 entries. On a clean browser with no local Spanish voice and a downloadable dictation pack, the panel showed setup guidance online and prompted reconnection offline. No real pack installation or microphone access was requested.

## Recovery and sharing · 1.79.1

1. Protect the working course before switching releases. Reject incorrect contents even on a successful HTTP status. Test an interrupted install, a stale module, a missing startup file and retry.
2. Protect the local profile before writing. Handle blocked reads, malformed data, full storage and an older window. Test retry and export without awarding a second grade.
3. Check the same version on Chromium and WebKit with isolated learners. Keep installed-device checks separate.

**Before travel** · Open the installed icon with Internet. In Réglages → Hors ligne, use the download or verification button and wait for ✓ Prêt hors ligne · cours. If launch itself fails, reconnect and tap Réessayer. Keep a private copy from Réglages → Sauvegarde → Exporter outside the browser. Avoid clearing website data to fix an installation.

**If saving fails** · Export the current session from the warning before leaving. For lack of space, free space elsewhere and retry. The export contains the session currently open, which can differ from the last save. A conflict means another window changed that save. Keep both copies separately if needed. Reopen to load the last saved version. Import replaces progress and does not merge it. A damaged or blocked profile is protected from normal writes.

**Sharing decision** · For a small trial send only the public URL. Separate phones or browser profiles have separate local progress. Two tabs in the same profile share one save. Use one at a time. The app checks the previously read value before writing, then listens for changes made by other windows. Local storage does not provide a transaction across windows. Simultaneous writers can still displace one session. Avoid editing on two tabs even when offline. Consider optional account-backed recovery once learners need a restore after device loss or continuity across devices. Offline practice must keep working without sign-in. Any future sync needs a conflict policy for simultaneous offline changes and must never upload a notebook by default.

## Original plan for 1.79.0

1. Keep the installable website, public link and device storage. No accounts or native build. The previous release tried every request online before falling back to cache. It could install without the 3D library. Two earlier abrupt disconnects timed out.
2. Download the complete version as one package in the browser. Serve the verified copy locally, keep the previous working release on a failed update and let missing files be repaired. Leave external links and unrelated requests alone.
3. Make readiness and installation understandable in Réglages. Provide instructions for iPhone and Android, preserve export and import, and prefer installed Spanish voices offline. Never promise offline dictation.
4. Test interrupted installation, recovery, startup without network, real practice, saved progress, local files and upgrades. Check the mobile flow with an independent learner and verify the deployed app separately.

## First use and sharing

Share [the ordinary Ruleta link](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/). Each person starts with their own local progress. Sharing this URL does not include a notebook, progress or feedback. Changing device, browser or installing a separate home-screen copy can create a new storage area. If you have progress, **Réglages → Sauvegarde → Exporter** first. Import the file in the new copy if it starts empty. Keep that file private.

- On Android open the link in Chrome, use **⋮ → Add to Home screen → Install**, or use the install button in Ruleta if Chrome offers it.
- On iPhone open the link in Safari, then **Share → Add to Home Screen → Add**. Enable **Open as Web App** when offered.
- Open the installed icon once with Internet. Wait for **Réglages → Hors ligne → ✓ Prêt hors ligne** before disconnecting. Search for *hors ligne* or *installer* to go straight there. The same check works in a regular browser.
- **Vérifier le mode hors ligne** checks the full file list and repairs missing files when connected. **Réparer** also works after you reconnect. **Réessayer** retries an incomplete installation. **Actualiser** reopens a newly installed version. There is no forced reload during a lesson.
- To check before a trip, switch on airplane mode, close and reopen Ruleta. Look up a word, practise and reopen to check your progress. The app can run entirely from this device. A downloaded Spanish system voice can work when disconnected. Device dictation, online voices and external source links can require a connection. Typed answers remain available.
- Browser storage can be cleared manually or reclaimed under storage pressure. Avoid private browsing. Verify the package before a trip and keep a separate progress export. A fresh download will restore the course. Only a private backup can restore deleted local progress.

## Development

The same static HTML, CSS, modules and assets run online and offline. There is one published installation URL. Each release still needs a new version in the worker and UI. Add new local assets to the worker inventory. Run the existing checkpoint and acceptance tools. Preview cache names and site scope separate builds. On an HTTP loopback development server use the explicit download button when testing offline, so local changes normally remain immediately visible.

Rumbo 1.79.0 has about 13 MB of local files and 370 cache entries including the launch routes. The script checks the inventory against the filesystem. Since 1.79.1, run `python3 scripts/offline_integrity.py` after changing any packaged file, including index.html, before acceptance. The checkpoint rejects stale hashes. Preview staging recalculates them after renaming the save key. The browser checks the release bytes on installation and repair. Opening Hors ligne or tapping Vérifier reads the cached responses in small batches and checks their SHA-256 and web script, page and stylesheet types. Background startup uses a lightweight file inventory. A missing page can use its equivalent launch URL. Missing assets can recover through a validated network response from the same release. An unavailable older asset may require waiting for the entire next release to download. Installation fetches the full set with fresh requests before replacing the worker. An unsuccessful update leaves the last successful copy available. The current worker serves only package URLs from its own cache. Unknown URLs, writes and external links pass through. Progress and user exports stay separate from course content.

## Recovery evidence · 1.79.1

- Published app `2194bfc`. All 16 changed public responses matched the release. A fresh 412 × 915 Chromium profile cached all 370 entries from the public link. It passed offline reload, flag persistence, dictionary and scenario checks, then reopened a new tab offline and answered a dialogue from the map.

- An independent reviewer reproduced the old silent overwrite using two windows and a synthetic 171 XP backup. An old window then saved a preference with zero XP. On the new release the save remains at 171 XP, a conflict warning opens and a private export is available. With a simultaneous write in two Chromium windows, the losing window was warned. A separate browser profile started at zero. The test does not guarantee atomic writes or automatic recovery of a closed window.
- Forcing a quota error left the last save intact. Export included the pending change and retry succeeded without regrading. Blocking reads left an existing synthetic 171 XP save untouched. A malformed profile stayed intact until an explicit 128 XP import restored it. Clearing a profile while the app was open prevented the old tab from silently repopulating it.
- The reviewer also reproduced a false-ready state on HTTP 200 with an HTML page instead of a module. Local fault injection on the release rejected stale JavaScript at HTTP 200, kept 1.79.0 playable offline and installed 1.79.1 after retry. A deliberately damaged startup script opened the recovery prompt, which restored it on reconnect. Upgrading retained the 20 Bronze cards and evidence. WebKit with a simulated iPhone profile opened a dialogue with the server stopped and kept the selected lesson length.
- The [initial run](test-runs/2026-12-28T173043Z-full.md) exposed two redundant warnings on failed draft submissions and one test clearing storage after startup. Rechecked [local rollback](test-runs/2026-12-28T172417Z-focused.md) and [fresh learner setup](test-runs/2026-12-28T172234Z-focused.md). The [final run](test-runs/2026-12-28T174957Z-full.md) passed all 275 suites and flows. These tests use isolated profiles. Real storage eviction and physical phone installation remain device checks.

## Installation evidence · 1.79.0

- [Offline regression tests](../tests/offline.test.mjs) cover interrupted installation, activation, launch routes, missing files, partial repair, scoped caches and unrelated requests. [Mobile flow](../scripts/smoke.py) searches for the setting, removes and restores the 3D library in a synthetic profile, disconnects, reopens through a link with a query, checks content and settings, then starts a conversation.
- In an independent French-language mobile simulation, interrupting the download gave an incomplete status. Reconnecting restored the package. The learner could close the tab, reopen offline, answer *elle → ella* and recover the 1/20 session. The review prompted the search shortcut and a fix for unsolicited HTTP development installs after reconnecting.
- A simulated upgrade from 1.78.0 retained the 2,520 meanings, saved Bronze, prior evidence, a Silver medal, XP, streak and the flag on *comprender*. The [upgrade test](../scripts/check-learning-update.py) now verifies the active worker’s complete scoped package before disconnecting. A separate local fault injection served an HTTP 503 for the 3D library during a simulated next release. The old package reopened offline and supplied that library. Removing the failure installed the next package successfully.
- WebKit with the iPhone 13 browser profile displayed the French Safari instructions and readiness. Playwright’s network emulation produced an internal navigation error on reopening. In a separate test with the origin server shut down, WebKit reopened in a new tab, retained a changed setting and started a time dialogue. These simulations leave hardware installation, storage eviction and device speech services for a phone check.

## Personal cloud backup · R230 · Proposal

The released app stores progress locally. Open **Réglages → Sauvegarde → Exporter** in the installation that shows the correct progress. Keep the dated JSON file in a private location such as iCloud Drive. Confirm the file has finished syncing. **Importer** replaces progress, so keep a copy of the current profile before restoring an older one. The file can contain private notes.

A local mobile Chromium check exported a synthetic profile from release revision `8ea0413`. Fresh profiles on 1.81.0 and 1.84.0 both recovered the XP and a graded verb form after reload. The backup edge check rejected malformed files and a failed write while retaining existing progress. This verifies the file route only.

### Question for the learner

1. Which would you prefer for Ruleta — **A. Automatic Google Drive backups** after a one-time connection, **B. A weekly reminder to save to iCloud Drive** with a tap to start the export, or **C. Another private cloud provider**?

**Answer received for 1.** The learner wants automatic backups after setup and asked about Google or Apple login on free hosting. Keep the app local by default. The original Drive and reminder ideas are superseded. The [Cloudflare backup candidate](CLOUD-BACKUP.md) uses Google login to identify a private D1 history. The deployed service remains closed while Google setup is outstanding.

**Reason for the choice.** [Drive's browser flow](https://developers.google.com/identity/oauth2/web/guides/use-token-model) requires a user gesture after token expiry. Ruleta can use a persistent, revocable session instead. A phone may suspend the app before an upload finishes. Check the timestamp after reconnecting.

### Acceptance criteria

Verify the previous version survives an interrupted save and a fresh installation. Require an explicit restore. Keep sign-in credentials out of exports. Group changes over five minutes while active, retry failed saves, and preserve older versions. Check sign-in, expiry, return from offline practice, restore and disconnect on the deployed origin before claiming live recovery.


## Rehearse a recent upgrade without a real account

Use a trusted local copy of the previous release as the starting point. From the repository root, replace the revision below with the last published app revision. The example checks 1.94.0 as the prior version. The optional flag assumes the prior release already supports the trip plan and automatic updates. For legacy builds omit it.

```sh
prior=$(mktemp -d)
git archive f3c20e4 -- js css assets vendor index.html update.html sw.js manifest.webmanifest | tar -x -C "$prior"
python3 -B scripts/check-learning-update.py --automatic "$prior"
```

The browser starts on loopback with synthetic progress. It requests a worker update in Settings and waits for the page to update automatically on Home. It then reloads offline and checks both the saved state and an actual search destination. The release under test must stay unchanged. A passing rehearsal does not verify Play Store updates, real accounts or the installed phone.
