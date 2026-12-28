# Take Ruleta offline

## Plan for 1.79.0

1. Keep the installable website, public link and device storage. No accounts or native build. The previous release tried every request online before falling back to cache. It could install without the 3D library. Two earlier abrupt disconnects timed out.
2. Download the complete version as one package in the browser. Serve the verified copy locally, keep the previous working release on a failed update and let missing files be repaired. Leave external links and unrelated requests alone.
3. Make readiness and installation understandable in Réglages. Provide instructions for iPhone and Android, preserve export and import, and prefer installed Spanish voices offline. Never promise offline dictation.
4. Test interrupted installation, recovery, startup without network, real practice, saved progress, local files and upgrades. Check the mobile flow with an independent learner and verify the deployed app separately.
