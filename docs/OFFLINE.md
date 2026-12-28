# Take Ruleta offline

## Plan for 1.79.0

1. Keep the installable website, public link and device storage. No accounts or native build. The previous release tried every request online before falling back to cache. It could install without the 3D library. Two earlier abrupt disconnects timed out.
2. Download the complete version as one package in the browser. Serve the verified copy locally, keep the previous working release on a failed update and let missing files be repaired. Leave external links and unrelated requests alone.
3. Make readiness and installation understandable in Réglages. Provide instructions for iPhone and Android, preserve export and import, and prefer installed Spanish voices offline. Never promise offline dictation.
4. Test interrupted installation, recovery, startup without network, real practice, saved progress, local files and upgrades. Check the mobile flow with an independent learner and verify the deployed app separately.

## First use and sharing

Share [the ordinary Ruleta link](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/). Each person starts with their own local progress. Sharing this URL does not include a notebook, progress or feedback. Changing device, browser or installing a separate home-screen copy can create a new storage area. If you have progress, **Réglages → Sauvegarde → Exporter** first. Import the file in the new copy if it starts empty. Keep that file private.

- On Android open the link in Chrome, use **⋮ → Add to Home screen → Install**, or use the install button in Ruleta if Chrome offers it.
- On iPhone open the link in Safari, then **Share → Add to Home Screen → Add**. Enable **Open as Web App** when offered.
- Open the installed icon once with Internet. Wait for **Réglages → Hors ligne → ✓ Prêt hors ligne** before disconnecting. Search for *hors ligne* or *installer* to go straight there. The same check works in a regular browser.
- **Vérifier** asks the active worker to check its full file list. **Réparer** downloads missing files after you reconnect. **Réessayer** retries an incomplete installation. **Actualiser** reopens a newly installed version. There is no forced reload during a lesson.
- To check before a trip, switch on airplane mode, close and reopen Ruleta. Look up a word, practise and reopen to check your progress. The app can run entirely from this device. A downloaded Spanish system voice can work when disconnected. Device dictation, online voices and external source links can require a connection. Typed answers remain available.
- Browser storage can be cleared manually or reclaimed under storage pressure. Avoid private browsing. Verify the package before a trip and keep a separate progress export. A fresh download will restore the course. Only a private backup can restore deleted local progress.

## Development

The same static HTML, CSS, modules and assets run online and offline. There is one published installation URL. Each release still needs a new version in the worker and UI. Add new local assets to the worker inventory. Run the existing checkpoint and acceptance tools. Preview cache names and site scope separate builds. On an HTTP loopback development server use the explicit download button when testing offline, so local changes normally remain immediately visible.

Rumbo 1.79.0 has about 13 MB of local files and 370 cache entries including the launch routes. The script checks the inventory against the filesystem. At runtime the active service worker checks cached URLs, not file hashes or a hardware guarantee. Installation fetches the full set with fresh requests before replacing the worker. An unsuccessful update leaves the last successful copy available. The current worker serves only package URLs from its own cache. Unknown URLs, writes and external links pass through. Progress and user exports stay separate from course content.

## Evidence

- [Offline regression tests](../tests/offline.test.mjs) cover interrupted installation, activation, launch routes, missing files, partial repair, scoped caches and unrelated requests. [Mobile flow](../scripts/smoke.py) searches for the setting, removes and restores the 3D library in a synthetic profile, disconnects, reopens through a link with a query, checks content and settings, then starts a conversation.
- In an independent French-language mobile simulation, interrupting the download gave an incomplete status. Reconnecting restored the package. The learner could close the tab, reopen offline, answer *elle → ella* and recover the 1/20 session. The review prompted the search shortcut and a fix for unsolicited HTTP development installs after reconnecting.
- A simulated upgrade from 1.78.0 retained the 2,520 meanings, saved Bronze, prior evidence, a Silver medal, XP, streak and the flag on *comprender*. The [upgrade test](../scripts/check-learning-update.py) now verifies the active worker’s complete scoped package before disconnecting. A separate local fault injection served an HTTP 503 for the 3D library during a simulated next release. The old package reopened offline and supplied that library. Removing the failure installed the next package successfully.
- WebKit with the iPhone 13 browser profile displayed the French Safari instructions and readiness. Playwright’s network emulation produced an internal navigation error on reopening. In a separate test with the origin server shut down, WebKit reopened in a new tab, retained a changed setting and started a time dialogue. These simulations leave hardware installation, storage eviction and device speech services for a phone check.
