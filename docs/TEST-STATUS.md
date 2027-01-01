# Ruleta · test status

[Requirements](FEATURES.md) · [Review log](REVIEW.md) · [All runs](test-runs/) · [Run a check](TESTING.md)

Select an ID for the expected behavior. Select a date for the exact checks and results in that run. Dates use UTC. The delivery column follows the product brief. **Partial** items still have known gaps even when their tested examples pass.

A pass applies only to the linked checks. **Retest** marks older evidence after a change. Device checks require real hardware. No test grants learner approval.

**[Last full run · 2027-01-01](test-runs/2027-01-01T034849Z-full.md)** · 311 suites and browser flows · 311 passed · 0 failed · 0 incomplete

## À tester sur le téléphone

Utilise l’application installée. Envoie le numéro du test, la version et le résultat dans le chat. Précise ce qui a fonctionné ou ce qui a bloqué. Un essai partiel reste dans la liste.

1. [R81](REVIEW.md?plain=1#L144) · **Application installée**
   Ouvre Ruleta depuis son icône avec Internet. Vérifie la version dans **Réglages**. Ferme l’application, passe en mode avion et rouvre-la. Ta progression doit être intacte. Rétablis ensuite la connexion.
2. [R19](REVIEW.md?plain=1#L28) · **Musique du Sprint**
   Lance un **Sprint** avec le son. Essaie le micro, puis la dictée du clavier. Au bilan, touche **Continuer**. Le morceau doit reprendre sans repartir du début.
3. [R36](REVIEW.md?plain=1#L71) · **Volume du Sprint**
   Pendant ce même **Sprint**, écoute une réponse puis dicte la suivante. La musique doit rester agréable et laisser la voix bien audible. Essaie aussi après une interruption.
4. [R21](REVIEW.md?plain=1#L29) · **Voix des dialogues**
   Active le micro et la lecture automatiques. Ouvre **Course à pied → Dialogues** et réponds à voix haute. Le micro doit attendre la fin de la réplique, puis le dialogue doit avancer.
5. [R70](REVIEW.md?plain=1#L122) · **Retour et balayage**
   Cherche **Course à pied**, commence un exercice et reviens en arrière. Tu dois retrouver le thème avant la recherche. Dans le carnet, balaie entre les niveaux puis vers la droite depuis Bronze. Essaie aussi près du bord.
6. [R230](REVIEW.md?plain=1#L442) · **Private backup**
   Invite-only Google backup on Cloudflare. Verify the first temporary recovery check, then a dated copy. Disconnect, practise, reconnect and check the update. Restore on a separate installation. Check that an older device cannot overwrite newer progress. Real account and iPhone evidence still needed.
7. [R246](REVIEW.md?plain=1#L470) · **Dictate without a connection**
   In Réglages → Hors ligne check what the browser supports. Prepare while online. Try the Spanish test in airplane mode, then compare with the Spanish keyboard microphone in Notes. Report the phone, browser, and which test succeeded.
8. [R247](REVIEW.md?plain=1#L474) · **Join or wait**
   On a clean device, open [Compte et sauvegarde](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/#compte). Try Google sign-in. Identify the account before choosing whether to back up. With a full cohort use a test server to verify the waiting position and the link to continue locally. No real test registration is needed to open this screen.
9. [R261](REVIEW.md?plain=1#L505) · **Keyboard space**
   Keep the Spanish input and submit button visible together when the on-screen keyboard reduces the available height. Verify a corrected article by tapping and a pronoun by pressing Enter. Include the introductory café lesson with its default submit button. Confirm the actual Pixel keyboard separately.
10. [R262](REVIEW.md?plain=1#L506) · **Keep the current day in sync**
   Leave the agenda and calendar open across a local date change. Follow today across a month boundary, preserve a deliberately selected other day and keep an unfinished edit. A lesson done early can earn a badge without a second practice day.
11. [R263](REVIEW.md?plain=1#L510) · **Catch up from Home**
   Open a named late task in one tap. Back returns to Home without credit. Try it again through the agenda and check the assigned date, the actual practice date and the remaining lesson after a reload. After today's work, compare tomorrow's assignment with the calendar.
12. [R264](REVIEW.md?plain=1#L511) · **Scheduled answers**
   Type in the Spanish answer and the French reading task. Keep Vérifier above the keyboard, reach the last optional action by scrolling, and submit by tap or Enter. Also check the café cue above the field. Confirm keyboard behavior on the installed phone.

<details>
<summary>Vérifications réussies sur téléphone · 0</summary>

Aucun résultat confirmé pour cette version.

[Historique de tous les essais](test-runs/)

</details>

**Partial delivery** · [R109](REVIEW.md?plain=1#L193), [R11](REVIEW.md?plain=1#L42), [R112](REVIEW.md?plain=1#L196), [R13](REVIEW.md?plain=1#L44), [R131](REVIEW.md?plain=1#L236), [R14](REVIEW.md?plain=1#L45), [R15](REVIEW.md?plain=1#L25), [R16](REVIEW.md?plain=1#L26), [R168](REVIEW.md?plain=1#L304), [R230](REVIEW.md?plain=1#L442), [R29](REVIEW.md?plain=1#L57), [R33](REVIEW.md?plain=1#L61), [R36](REVIEW.md?plain=1#L71), [R50](REVIEW.md?plain=1#L91), [R53](REVIEW.md?plain=1#L94)

**Review needed** · [R102](REVIEW.md?plain=1#L186), [R128](REVIEW.md?plain=1#L230), [R133](REVIEW.md?plain=1#L244), [R252](REVIEW.md?plain=1#L485), [R256](REVIEW.md?plain=1#L493), [R257](REVIEW.md?plain=1#L497), [R258](REVIEW.md?plain=1#L498), [R259](REVIEW.md?plain=1#L499), [R260](REVIEW.md?plain=1#L500), [R266](REVIEW.md?plain=1#L516), [R267](REVIEW.md?plain=1#L520), [R272](REVIEW.md?plain=1#L529), [R276](REVIEW.md?plain=1#L533), [R84](REVIEW.md?plain=1#L153), [R85](REVIEW.md?plain=1#L154), [R86](REVIEW.md?plain=1#L155), [R87](REVIEW.md?plain=1#L156), [R88](REVIEW.md?plain=1#L157), [R89](REVIEW.md?plain=1#L158), [R90](REVIEW.md?plain=1#L159)

| Area | Tracked | Automated passes | Device or review pending | Future |
|---|---:|---:|---:|---:|
| Phone requests | 271 | 246 | 24 | 19 |
| Core app journeys | 24 | 24 | 0 | 0 |
| Practice and dialogue · answers 4–8 | 16 | 16 | 0 | 0 |
| Data and generation | 5 | 5 | 0 | 0 |
| Verbs · answers 1–3 | 13 | 13 | 0 | 0 |
| Project workflow | 8 | 0 | 8 | 0 |

Some checks overlap. For example, the verb wall is one request with separate checks for recommendations, rings and pronoun progress. A passed simulation can still need a phone check.

## Phone requests

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [R01](REVIEW.md?plain=1#L33) · Verb wall | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R01) | — |
| [R02](REVIEW.md?plain=1#L34) · Exceptions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R02) | — |
| [R03](REVIEW.md?plain=1#L35) · Roulette | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R03) | — |
| [R04](REVIEW.md?plain=1#L36) · Preparation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R04) | — |
| [R05](REVIEW.md?plain=1#L20) · First encounter | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R05) | — |
| [R06](REVIEW.md?plain=1#L41) · Pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R06) | — |
| [R07](REVIEW.md?plain=1#L21) · Sprint variety | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R07) | — |
| [R08](REVIEW.md?plain=1#L22) · Rules | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R08) | — |
| [R09](REVIEW.md?plain=1#L23) · Skip ahead | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R09) | — |
| [R10](REVIEW.md?plain=1#L24) · Review across topics | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R10) | — |
| [R100](REVIEW.md?plain=1#L181) · Conversation templates | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R100) | — |
| [R101](REVIEW.md?plain=1#L182) · Visual workflow | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R101) | — |
| [R102](REVIEW.md?plain=1#L186) · Intermediate curriculum | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R102) |
| [R103](REVIEW.md?plain=1#L187) · Category foundations | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R103) | — |
| [R104](REVIEW.md?plain=1#L188) · Word difficulty evidence | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R104) | — |
| [R105](REVIEW.md?plain=1#L189) · Stable meaning IDs | Requested | — | — |
| [R106](REVIEW.md?plain=1#L190) · Growing foundations | Requested | — | — |
| [R107](REVIEW.md?plain=1#L191) · Load on demand | Requested | — | — |
| [R108](REVIEW.md?plain=1#L192) · Bilingual verb explanations | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R108) | — |
| [R109](REVIEW.md?plain=1#L193) · Verb coverage | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R109) | — |
| [R11](REVIEW.md?plain=1#L42) · Keep the same words | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R11) | — |
| [R110](REVIEW.md?plain=1#L194) · Expansion sequence | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R110) | — |
| [R111](REVIEW.md?plain=1#L195) · Meaning counts | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R111) | — |
| [R112](REVIEW.md?plain=1#L196) · A1 and A2, then B1 | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R112) | — |
| [R113](REVIEW.md?plain=1#L200) · Multiple meanings | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R113) | — |
| [R114](REVIEW.md?plain=1#L201) · Review and assistance | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R114) | — |
| [R115](REVIEW.md?plain=1#L202) · Failed restore | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R115) | — |
| [R116](REVIEW.md?plain=1#L203) · Default edge checks | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R116) | — |
| [R117](REVIEW.md?plain=1#L207) · Practical vocabulary | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R117) | — |
| [R118](REVIEW.md?plain=1#L208) · Two Bronze exchanges | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R118) | — |
| [R119](REVIEW.md?plain=1#L209) · A second situation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R119) | — |
| [R12](REVIEW.md?plain=1#L43) · Related vocabulary | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R12) | — |
| [R120](REVIEW.md?plain=1#L210) · Putting words together | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R120) | — |
| [R121](REVIEW.md?plain=1#L214) · Everyday words and meanings | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R121) | — |
| [R122](REVIEW.md?plain=1#L215) · Reusable import checks | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R122) | — |
| [R123](REVIEW.md?plain=1#L216) · Which meaning did I use? | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R123) | — |
| [R124](REVIEW.md?plain=1#L217) · Share a project | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R124) | — |
| [R125](REVIEW.md?plain=1#L221) · Objets perdus | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R125) | — |
| [R126](REVIEW.md?plain=1#L225) · Using another word | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R126) | — |
| [R127](REVIEW.md?plain=1#L226) · Two new situations | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R127) | — |
| [R128](REVIEW.md?plain=1#L230) · Multilingual meaning test | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R128) |
| [R129](REVIEW.md?plain=1#L234) · Spanish synonyms | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R129) | — |
| [R13](REVIEW.md?plain=1#L44) · Replayable conversations | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R13) | — |
| [R130](REVIEW.md?plain=1#L235) · Dialogue variety | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R130) | — |
| [R131](REVIEW.md?plain=1#L236) · Automatic categories | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R131) | — |
| [R132](REVIEW.md?plain=1#L240) · XP and gamification | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R132) | — |
| [R133](REVIEW.md?plain=1#L244) · Full discovery index | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T210616Z-review.md#R133) |
| [R134](REVIEW.md?plain=1#L248) · More words in familiar categories | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R134) | — |
| [R135](REVIEW.md?plain=1#L252) · Je connais | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R135) | — |
| [R136](REVIEW.md?plain=1#L254) · Nouveaux mots | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R136) | — |
| [R137](REVIEW.md?plain=1#L258) · More ways to ask | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R137) | — |
| [R138](REVIEW.md?plain=1#L259) · Help inside a sentence | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R138) | — |
| [R139](REVIEW.md?plain=1#L260) · Separate the target from the mistake | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R139) | — |
| [R14](REVIEW.md?plain=1#L45) · Word credit | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R14) | — |
| [R140](REVIEW.md?plain=1#L261) · Two levels of familiarity | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R140) | — |
| [R141](REVIEW.md?plain=1#L262) · Stop repeating successful words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R141) | — |
| [R142](REVIEW.md?plain=1#L263) · Review before new words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R142) | — |
| [R143](REVIEW.md?plain=1#L264) · A chance to retry | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R143) | — |
| [R144](REVIEW.md?plain=1#L265) · Progress on the map | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R144) | — |
| [R145](REVIEW.md?plain=1#L266) · Shoes and tennis | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R145) | — |
| [R146](REVIEW.md?plain=1#L267) · Similar verbs | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R146) | — |
| [R147](REVIEW.md?plain=1#L268) · A–Z second tap | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R147) | — |
| [R148](REVIEW.md?plain=1#L269) · Frequency of use | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R148) | — |
| [R149](REVIEW.md?plain=1#L273) · Accept the intended meaning | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R149) | — |
| [R15](REVIEW.md?plain=1#L25) · Fair grading | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R15) | — |
| [R150](REVIEW.md?plain=1#L277) · One lexicon | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R150) | — |
| [R151](REVIEW.md?plain=1#L278) · Faster shared scores | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R151) | — |
| [R152](REVIEW.md?plain=1#L279) · Reusable word parts | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R152) | — |
| [R153](REVIEW.md?plain=1#L280) · Learn by theme | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R153) | — |
| [R154](REVIEW.md?plain=1#L281) · Unit and map progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R154) | — |
| [R155](REVIEW.md?plain=1#L282) · Verb actions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R155) | — |
| [R156](REVIEW.md?plain=1#L283) · Verb or ending | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R156) | — |
| [R157](REVIEW.md?plain=1#L287) · Reusable times | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R157) | — |
| [R158](REVIEW.md?plain=1#L288) · List filters | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R158) | — |
| [R159](REVIEW.md?plain=1#L289) · Synonyms and contrasts | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R159) | — |
| [R16](REVIEW.md?plain=1#L26) · Tap to translate | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R16) | — |
| [R160](REVIEW.md?plain=1#L290) · Lesson pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R160) | — |
| [R161](REVIEW.md?plain=1#L294) · Home and map | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R161) | — |
| [R162](REVIEW.md?plain=1#L295) · Learning words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R162) | — |
| [R163](REVIEW.md?plain=1#L296) · Rules | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R163) | — |
| [R164](REVIEW.md?plain=1#L297) · Next steps | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R164) | — |
| [R165](REVIEW.md?plain=1#L301) · Choose a daily goal | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R165) | — |
| [R166](REVIEW.md?plain=1#L302) · Select themes | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R166) | — |
| [R167](REVIEW.md?plain=1#L303) · Choose a level and date | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R167) | — |
| [R168](REVIEW.md?plain=1#L304) · Phone widget | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R168) | — |
| [R169](REVIEW.md?plain=1#L308) · Similar words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R169) | — |
| [R17](REVIEW.md?plain=1#L27) · Shared topic screen | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R17) | — |
| [R170](REVIEW.md?plain=1#L309) · Explain a mix-up | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R170) | — |
| [R171](REVIEW.md?plain=1#L310) · Fewer repeats | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R171) | — |
| [R172](REVIEW.md?plain=1#L311) · Lexique routes | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R172) | — |
| [R173](REVIEW.md?plain=1#L315) · Places earned through practice | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R173) | — |
| [R174](REVIEW.md?plain=1#L316) · Postcard hunts | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R174) | — |
| [R175](REVIEW.md?plain=1#L317) · Persistent, replaceable scenery | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R175) | — |
| [R176](REVIEW.md?plain=1#L321) · One answer per meaning | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R176) | — |
| [R177](REVIEW.md?plain=1#L322) · Separate a verb from its conjugation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R177) | — |
| [R178](REVIEW.md?plain=1#L323) · Practise an actual mix-up | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R178) | — |
| [R179](REVIEW.md?plain=1#L327) · Compact Mots | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R179) | — |
| [R18](REVIEW.md?plain=1#L37) · Return from a lesson | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R18) | — |
| [R180](REVIEW.md?plain=1#L328) · Recall after a quiz | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R180) | — |
| [R181](REVIEW.md?plain=1#L329) · Verb meanings in context | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R181) | — |
| [R182](REVIEW.md?plain=1#L333) · Home and practice menus | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R182) | — |
| [R183](REVIEW.md?plain=1#L334) · Custom practice by unit | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R183) | — |
| [R184](REVIEW.md?plain=1#L335) · Find and refine | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R184) | — |
| [R185](REVIEW.md?plain=1#L339) · Rappels par mot | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R185) | — |
| [R186](REVIEW.md?plain=1#L343) · Exact form after catch-up | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R186) | — |
| [R187](REVIEW.md?plain=1#L347) · Mes acquis by group | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R187) | — |
| [R188](REVIEW.md?plain=1#L348) · Optional pause for ✓✓ | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R188) | — |
| [R189](REVIEW.md?plain=1#L349) · Keep my place | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R189) | — |
| [R19](REVIEW.md?plain=1#L28) · Sprint music | Phone check | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R19) | Device needed |
| [R190](REVIEW.md?plain=1#L350) · Lexique tiles | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R190) | — |
| [R191](REVIEW.md?plain=1#L354) · Everyday Spanish | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R191) | — |
| [R192](REVIEW.md?plain=1#L355) · Make room to move on | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R192) | — |
| [R193](REVIEW.md?plain=1#L356) · Meaning or ending | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R193) | — |
| [R194](REVIEW.md?plain=1#L360) · Choose your pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R194) | — |
| [R195](REVIEW.md?plain=1#L361) · Spacing and credit | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R195) | — |
| [R196](REVIEW.md?plain=1#L362) · Pause selected words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R196) | — |
| [R197](REVIEW.md?plain=1#L366) · Grammar in context | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R197) | — |
| [R198](REVIEW.md?plain=1#L367) · A1–A2 lexical expansion | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R198) | — |
| [R199](REVIEW.md?plain=1#L368) · Supporting words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R199) | — |
| [R20](REVIEW.md?plain=1#L46) · Coverage by level | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R20) | — |
| [R200](REVIEW.md?plain=1#L372) · One control | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R200) | — |
| [R201](REVIEW.md?plain=1#L373) · Meaning check | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R201) | — |
| [R202](REVIEW.md?plain=1#L374) · Prepositions in use | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R202) | — |
| [R203](REVIEW.md?plain=1#L378) · A second conversation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R203) | — |
| [R204](REVIEW.md?plain=1#L379) · Map and resume | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R204) | — |
| [R205](REVIEW.md?plain=1#L380) · Personal pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R205) | — |
| [R206](REVIEW.md?plain=1#L381) · Find a rule | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R206) | — |
| [R207](REVIEW.md?plain=1#L385) · The first stop | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R207) | — |
| [R208](REVIEW.md?plain=1#L386) · Your bus | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R208) | — |
| [R209](REVIEW.md?plain=1#L390) · Word tiers | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R209) | — |
| [R21](REVIEW.md?plain=1#L29) · Dialogue playback | Phone check | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R21) | Device needed |
| [R210](REVIEW.md?plain=1#L391) · Curriculum order | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R210) | — |
| [R211](REVIEW.md?plain=1#L395) · One result | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R211) | — |
| [R212](REVIEW.md?plain=1#L396) · Credit by meaning | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R212) | — |
| [R213](REVIEW.md?plain=1#L397) · A real rotation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R213) | — |
| [R214](REVIEW.md?plain=1#L398) · Leave Bronze | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R214) | — |
| [R215](REVIEW.md?plain=1#L399) · Dialogue preparation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R215) | — |
| [R216](REVIEW.md?plain=1#L403) · Other answers | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R216) | — |
| [R217](REVIEW.md?plain=1#L404) · Related words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R217) | — |
| [R218](REVIEW.md?plain=1#L405) · Conversation choices | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R218) | — |
| [R219](REVIEW.md?plain=1#L409) · Ready before a flight | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R219) | — |
| [R22](REVIEW.md?plain=1#L50) · Personal stories | Requested | — | — |
| [R220](REVIEW.md?plain=1#L413) · Verify a download | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R220) | — |
| [R221](REVIEW.md?plain=1#L414) · Protect progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R221) | — |
| [R222](REVIEW.md?plain=1#L418) · Listen offline | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R222) | — |
| [R223](REVIEW.md?plain=1#L419) · Dictate offline | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R223) | — |
| [R224](REVIEW.md?plain=1#L423) · Prepare for a trip | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R224) | — |
| [R225](REVIEW.md?plain=1#L427) · Plan toward a deadline | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R225) | — |
| [R226](REVIEW.md?plain=1#L432) · Find tools and resume a phrase | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R226) | — |
| [R227](REVIEW.md?plain=1#L436) · Daily lessons and catch-up | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R227) | — |
| [R228](REVIEW.md?plain=1#L437) · Assigned versus practised | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R228) | — |
| [R229](REVIEW.md?plain=1#L438) · Finish the day | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R229) | — |
| [R23](REVIEW.md?plain=1#L51) · Libre after mastery | Requested | — | — |
| [R230](REVIEW.md?plain=1#L442) · Private backup | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R230) | Device needed |
| [R231](REVIEW.md?plain=1#L443) · Four more topics | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R231) | — |
| [R232](REVIEW.md?plain=1#L444) · Verb meanings | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R232) | — |
| [R233](REVIEW.md?plain=1#L445) · Back and help | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R233) | — |
| [R234](REVIEW.md?plain=1#L449) · Two new conversation topics | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R234) | — |
| [R235](REVIEW.md?plain=1#L450) · Third recall | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R235) | — |
| [R236](REVIEW.md?plain=1#L451) · Difficult words | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R236) | — |
| [R237](REVIEW.md?plain=1#L452) · Leave and return | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R237) | — |
| [R238](REVIEW.md?plain=1#L453) · Small-screen speaking | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R238) | — |
| [R239](REVIEW.md?plain=1#L457) · Every topic | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R239) | — |
| [R24](REVIEW.md?plain=1#L52) · Placement | Requested | — | — |
| [R240](REVIEW.md?plain=1#L458) · Find an exchange | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R240) | — |
| [R241](REVIEW.md?plain=1#L459) · Meaning and uncertainty | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R241) | — |
| [R242](REVIEW.md?plain=1#L463) · Word to decision | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R242) | — |
| [R243](REVIEW.md?plain=1#L464) · Specific search and flexible replies | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R243) | — |
| [R244](REVIEW.md?plain=1#L468) · One missed article | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R244) | — |
| [R245](REVIEW.md?plain=1#L469) · Change the example | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R245) | — |
| [R246](REVIEW.md?plain=1#L470) · Dictate without a connection | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R246) | Device needed |
| [R247](REVIEW.md?plain=1#L474) · Join or wait | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R247) | Device needed |
| [R248](REVIEW.md?plain=1#L478) · Practise confusable forms | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R248) | — |
| [R249](REVIEW.md?plain=1#L479) · One score per use | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R249) | — |
| [R25](REVIEW.md?plain=1#L53) · Progress overview | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R25) | — |
| [R250](REVIEW.md?plain=1#L480) · Grammar inside ordinary practice | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R250) | — |
| [R251](REVIEW.md?plain=1#L481) · Adaptive grammar transfer | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R251) | — |
| [R252](REVIEW.md?plain=1#L485) · Mobile journey gallery | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R252) | Review needed |
| [R253](REVIEW.md?plain=1#L489) · Explain and retry the changed word | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R253) | — |
| [R254](REVIEW.md?plain=1#L490) · Pick the next useful word | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R254) | — |
| [R255](REVIEW.md?plain=1#L491) · Read today's plan and optional work | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R255) | — |
| [R256](REVIEW.md?plain=1#L493) · Focused mobile reviews and persistent UI board | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R256) | Review needed |
| [R257](REVIEW.md?plain=1#L497) · First use and recovery | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R257) | Review needed |
| [R258](REVIEW.md?plain=1#L498) · Find practice and come back | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R258) | Review needed |
| [R259](REVIEW.md?plain=1#L499) · Consistent word and unit progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R259) | Review needed |
| [R26](REVIEW.md?plain=1#L54) · Level book | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R26) | — |
| [R260](REVIEW.md?plain=1#L500) · From the day to the unit | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R260) | Review needed |
| [R261](REVIEW.md?plain=1#L505) · Keyboard space | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R261) | Device needed |
| [R262](REVIEW.md?plain=1#L506) · Keep the current day in sync | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R262) | Device needed |
| [R263](REVIEW.md?plain=1#L510) · Catch up from Home | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R263) | Device needed |
| [R264](REVIEW.md?plain=1#L511) · Scheduled answers | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R264) | Device needed |
| [R265](REVIEW.md?plain=1#L515) · Learn through the units | Requested | — | — |
| [R266](REVIEW.md?plain=1#L516) · Test the destination of the obvious tap | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R266) | Review needed |
| [R268](REVIEW.md?plain=1#L524) · Test the promised distinction | Requested | — | — |
| [R269](REVIEW.md?plain=1#L525) · Continue into varied sentences | Requested | — | — |
| [R27](REVIEW.md?plain=1#L55) · Scenario progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R27) | — |
| [R270](REVIEW.md?plain=1#L526) · Carry knowledge across exercise types | Requested | — | — |
| [R271](REVIEW.md?plain=1#L527) · Preserve focused practice during simplification | Requested | — | — |
| [R272](REVIEW.md?plain=1#L529) · Engine before dependent redesign | Documented | — | **Retest** · [2026-12-31 · Pass](test-runs/2026-12-31T052947Z-review.md#R272) |
| [R273](REVIEW.md?plain=1#L530) · Measure scalable reuse | Requested | — | — |
| [R274](REVIEW.md?plain=1#L531) · Test conditional transfer | Requested | — | — |
| [R275](REVIEW.md?plain=1#L532) · Combine knowledge in replies | Requested | — | — |
| [R276](REVIEW.md?plain=1#L533) · Keep the learning north star across chats | Documented | — | **Retest** · [2026-12-31 · Pass](test-runs/2026-12-31T055528Z-review.md#R276) |
| [R277](REVIEW.md?plain=1#L534) · Teach new Spanish alongside transfer | Requested | — | — |
| [R278](REVIEW.md?plain=1#L538) · Practise without speaking | Requested | — | — |
| [R279](REVIEW.md?plain=1#L539) · Optional help after difficult recall | Requested | — | — |
| [R28](REVIEW.md?plain=1#L56) · Reuse | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R28) | — |
| [R29](REVIEW.md?plain=1#L57) · Dictionary classification | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R29) | — |
| [R30](REVIEW.md?plain=1#L58) · Form lookup | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R30) | — |
| [R31](REVIEW.md?plain=1#L59) · Related topics | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R31) | — |
| [R32](REVIEW.md?plain=1#L60) · Filtered slots | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R32) | — |
| [R33](REVIEW.md?plain=1#L61) · Adaptive progression | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R33) | — |
| [R34](REVIEW.md?plain=1#L62) · Data checks | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R34) | — |
| [R35](REVIEW.md?plain=1#L63) · Small rounds | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R35) | — |
| [R36](REVIEW.md?plain=1#L71) · Sprint volume | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R36) | Device needed |
| [R37](REVIEW.md?plain=1#L72) · One route | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R37) | — |
| [R38](REVIEW.md?plain=1#L73) · Book | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R38) | — |
| [R39](REVIEW.md?plain=1#L74) · Levels | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R39) | — |
| [R40](REVIEW.md?plain=1#L75) · Navigation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R40) | — |
| [R41](REVIEW.md?plain=1#L76) · Controls | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R41) | — |
| [R42](REVIEW.md?plain=1#L80) · All regulars | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R42) | — |
| [R43](REVIEW.md?plain=1#L81) · Skip ahead | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R43) | — |
| [R44](REVIEW.md?plain=1#L82) · Exceptions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R44) | — |
| [R45](REVIEW.md?plain=1#L83) · Round length | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R45) | — |
| [R46](REVIEW.md?plain=1#L84) · Review and next | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R46) | — |
| [R47](REVIEW.md?plain=1#L88) · Distractors | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R47) | — |
| [R48](REVIEW.md?plain=1#L89) · Introductions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R48) | — |
| [R49](REVIEW.md?plain=1#L90) · One pass | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R49) | — |
| [R50](REVIEW.md?plain=1#L91) · Unfamiliar replies | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R50) | — |
| [R51](REVIEW.md?plain=1#L92) · Measures | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R51) | — |
| [R52](REVIEW.md?plain=1#L93) · Sunday | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R52) | — |
| [R53](REVIEW.md?plain=1#L94) · Sentence credit | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#R53) | — |
| [R54](REVIEW.md?plain=1#L95) · Slips | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R54) | — |
| [R55](REVIEW.md?plain=1#L96) · Low score | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R55) | — |
| [R56](REVIEW.md?plain=1#L100) · Mix targets | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R56) | — |
| [R57](REVIEW.md?plain=1#L101) · Shared endings | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R57) | — |
| [R58](REVIEW.md?plain=1#L102) · Quick settings | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R58) | — |
| [R59](REVIEW.md?plain=1#L103) · Save and assistance | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R59) | — |
| [R60](REVIEW.md?plain=1#L104) · Short first lesson | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R60) | — |
| [R61](REVIEW.md?plain=1#L110) · Accents | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R61) | — |
| [R62](REVIEW.md?plain=1#L111) · Endings | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R62) | — |
| [R63](REVIEW.md?plain=1#L112) · Recurring errors | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R63) | — |
| [R64](REVIEW.md?plain=1#L113) · Finish a skill | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R64) | — |
| [R65](REVIEW.md?plain=1#L117) · Preparation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R65) | — |
| [R66](REVIEW.md?plain=1#L118) · Dialogue help | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R66) | — |
| [R67](REVIEW.md?plain=1#L119) · Running title | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R67) | — |
| [R68](REVIEW.md?plain=1#L120) · Resume | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R68) | — |
| [R69](REVIEW.md?plain=1#L121) · Subject actions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R69) | — |
| [R70](REVIEW.md?plain=1#L122) · Navigation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R70) | Device needed |
| [R71](REVIEW.md?plain=1#L126) · Review difficulty | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R71) | — |
| [R72](REVIEW.md?plain=1#L127) · New words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R72) | — |
| [R73](REVIEW.md?plain=1#L128) · One missing word | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R73) | — |
| [R74](REVIEW.md?plain=1#L129) · Pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R74) | — |
| [R75](REVIEW.md?plain=1#L133) · Verb catch-up | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R75) | — |
| [R76](REVIEW.md?plain=1#L137) · Sprint | Requested | — | — |
| [R77](REVIEW.md?plain=1#L431) · New learner onboarding | Preview | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R77) | — |
| [R78](REVIEW.md?plain=1#L141) · Quick feedback | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R78) | — |
| [R79](REVIEW.md?plain=1#L142) · Mes retours | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R79) | — |
| [R80](REVIEW.md?plain=1#L143) · Recurring content bugs | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R80) | — |
| [R81](REVIEW.md?plain=1#L144) · Installed app | Live | — | Device needed |
| [R82](REVIEW.md?plain=1#L145) · Searchable references | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R82) | — |
| [R83](REVIEW.md?plain=1#L149) · Audio-only dialogue | Requested | — | — |
| [R91](REVIEW.md?plain=1#L163) · Unit map | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R91) | — |
| [R92](REVIEW.md?plain=1#L164) · Personal sheets | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R92) | — |
| [R93](REVIEW.md?plain=1#L165) · Practise my words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R93) | — |
| [R94](REVIEW.md?plain=1#L166) · Complete missing fields | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R94) | — |
| [R95](REVIEW.md?plain=1#L170) · Background music | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R95) | — |
| [R96](REVIEW.md?plain=1#L174) · Guitar theme | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R96) | — |
| [R97](REVIEW.md?plain=1#L175) · Sprint guitar | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R97) | — |
| [R98](REVIEW.md?plain=1#L179) · Import safeguards | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R98) | — |
| [R99](REVIEW.md?plain=1#L180) · Units and map | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#R99) | — |

## Core app journeys

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [A01](FEATURES.md?plain=1#L160) · Home | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A01) | — |
| [A02](FEATURES.md?plain=1#L161) · Daily goal | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A02) | — |
| [A03](FEATURES.md?plain=1#L162) · Guided scenes | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A03) | — |
| [A04](FEATURES.md?plain=1#L163) · Search and dictionary | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A04) | — |
| [A05](FEATURES.md?plain=1#L164) · Map and story | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A05) | — |
| [A06](FEATURES.md?plain=1#L165) · Places | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A06) | — |
| [A07](FEATURES.md?plain=1#L166) · Cali | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A07) | — |
| [A08](FEATURES.md?plain=1#L167) · Meeting someone | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A08) | — |
| [A09](FEATURES.md?plain=1#L168) · Lexique | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A09) | — |
| [A10](FEATURES.md?plain=1#L169) · Private notebook | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A10) | — |
| [A11](FEATURES.md?plain=1#L170) · Mode availability | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A11) | — |
| [A12](FEATURES.md?plain=1#L171) · Mes mots | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A12) | — |
| [A13](FEATURES.md?plain=1#L172) · Word placement | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A13) | — |
| [A14](FEATURES.md?plain=1#L173) · Corrections | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A14) | — |
| [A15](FEATURES.md?plain=1#L174) · R and RR | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A15) | — |
| [A16](FEATURES.md?plain=1#L175) · Voice input | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A16) | — |
| [A17](FEATURES.md?plain=1#L176) · Rewards | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A17) | — |
| [A18](FEATURES.md?plain=1#L177) · Conjugations | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A18) | — |
| [A19](FEATURES.md?plain=1#L178) · Sentence practice | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A19) | — |
| [A20](FEATURES.md?plain=1#L179) · Conversation roles | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A20) | — |
| [A21](FEATURES.md?plain=1#L180) · Word formation | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A21) | — |
| [A22](FEATURES.md?plain=1#L181) · Themed vocabulary | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A22) | — |
| [A23](FEATURES.md?plain=1#L182) · Content authoring | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A23) | — |
| [A24](FEATURES.md?plain=1#L183) · Progress and backup | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#A24) | — |

## Practice and dialogue · answers 4–8

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [D01](FEATURES.md?plain=1#L71) · Choices → recall | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D01) | — |
| [D02](FEATURES.md?plain=1#L72) · Automatic transition | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D02) | — |
| [D03](FEATURES.md?plain=1#L73) · Recall → dialogue | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#D03) | — |
| [D04](FEATURES.md?plain=1#L74) · Return to words | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D04) | — |
| [D05](FEATURES.md?plain=1#L75) · Adaptive pace | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D05) | — |
| [D06](FEATURES.md?plain=1#L76) · Level progression | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D06) | — |
| [D07](FEATURES.md?plain=1#L77) · Three levels | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D07) | — |
| [D08](FEATURES.md?plain=1#L78) · Replay variety | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D08) | — |
| [D09](FEATURES.md?plain=1#L79) · Branching | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D09) | — |
| [D10](FEATURES.md?plain=1#L80) · Weak vocabulary | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D10) | — |
| [D11](FEATURES.md?plain=1#L81) · Scenario progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D11) | — |
| [D12](FEATURES.md?plain=1#L82) · Reusable templates | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D12) | — |
| [D13](FEATURES.md?plain=1#L83) · Free replies | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#D13) | — |
| [D14](FEATURES.md?plain=1#L84) · Sentence credit | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#D14) | — |
| [D15](FEATURES.md?plain=1#L85) · Resume and browse | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D15) | — |
| [D16](FEATURES.md?plain=1#L86) · Coverage | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#D16) | — |

## Data and generation

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [M01](FEATURES.md?plain=1#L92) · Related categories | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#M01) | — |
| [M02](FEATURES.md?plain=1#L93) · Dialogue filters | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#M02) | — |
| [M03](FEATURES.md?plain=1#L94) · Generated scenarios | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#M03) | — |
| [M04](FEATURES.md?plain=1#L95) · Metadata coverage | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#M04) | — |
| [M05](FEATURES.md?plain=1#L96) · Meanings in context | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#M05) | — |

## Verbs · answers 1–3

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [V01](FEATURES.md?plain=1#L51) · Recommendations | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V01) | — |
| [V02](FEATURES.md?plain=1#L52) · Trophy wall | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V02) | — |
| [V03](FEATURES.md?plain=1#L53) · Pronoun progress | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V03) | — |
| [V04](FEATURES.md?plain=1#L54) · Irregular verbs | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V04) | — |
| [V05](FEATURES.md?plain=1#L55) · Exceptions | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V05) | — |
| [V06](FEATURES.md?plain=1#L56) · Mixed drills | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V06) | — |
| [V07](FEATURES.md?plain=1#L57) · Table first | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V07) | — |
| [V08](FEATURES.md?plain=1#L58) · Spanish cues | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V08) | — |
| [V09](FEATURES.md?plain=1#L59) · French → Spanish | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V09) | — |
| [V10](FEATURES.md?plain=1#L60) · Skill transfer | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V10) | — |
| [V11](FEATURES.md?plain=1#L61) · Prerequisites | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V11) | — |
| [V12](FEATURES.md?plain=1#L62) · Return to dialogue | Live | [2027-01-01 · Pass](test-runs/2027-01-01T034849Z-full.md#V12) | — |
| [V13](FEATURES.md?plain=1#L63) · Sentence examples | Partial | [2027-01-01 · Examples passed](test-runs/2027-01-01T034849Z-full.md#V13) | — |

## Project workflow

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [R267](REVIEW.md?plain=1#L520) · Learning design for future builds | Documented | — | **Retest** · [2026-12-31 · Pass](test-runs/2026-12-31T050941Z-review.md#R267) |
| [R84](REVIEW.md?plain=1#L153) · Living requirements | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R84) |
| [R85](REVIEW.md?plain=1#L154) · Test history | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R85) |
| [R86](REVIEW.md?plain=1#L155) · Regression checks | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R86) |
| [R87](REVIEW.md?plain=1#L156) · Planning habit | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R87) |
| [R88](REVIEW.md?plain=1#L157) · Older features | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R88) |
| [R89](REVIEW.md?plain=1#L158) · Selective audit | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R89) |
| [R90](REVIEW.md?plain=1#L159) · Phone checklist | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R90) |
