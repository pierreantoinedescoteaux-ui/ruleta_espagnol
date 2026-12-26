# Ruleta · test status

[Requirements](FEATURES.md) · [Review log](REVIEW.md) · [All runs](test-runs/) · [Run a check](TESTING.md)

Select an ID for the expected behavior. Select a date for the exact checks and results in that run. Dates use UTC. The delivery column follows the product brief. **Partial** items still have known gaps even when their tested examples pass.

A pass applies only to the linked checks. **Retest** marks older evidence after a change. Device checks require real hardware. No test grants learner approval.

**[Last full run · 2026-12-26](test-runs/2026-12-26T061823Z-full.md)** · 226 suites and browser flows · 223 passed · 3 failed · 0 incomplete

[Latest focused run · 2026-12-26](test-runs/2026-12-26T062108Z-focused.md) · 24 suites and browser flows · 24 passed · 0 failed · 0 incomplete

## À tester sur le téléphone

Utilise l’application installée. Envoie le numéro du test, la version et le résultat dans le chat. Précise ce qui a fonctionné ou ce qui a bloqué. Un essai partiel reste dans la liste.

1. [R81](REVIEW.md?plain=1#L142) · **Application installée**
   Ouvre Ruleta depuis son icône avec Internet. Vérifie la version dans **Réglages**. Ferme l’application, passe en mode avion et rouvre-la. Ta progression doit être intacte. Rétablis ensuite la connexion.
2. [R19](REVIEW.md?plain=1#L28) · **Musique du Sprint**
   Lance un **Sprint** avec le son. Essaie le micro, puis la dictée du clavier. Au bilan, touche **Continuer**. Le morceau doit reprendre sans repartir du début.
3. [R36](REVIEW.md?plain=1#L71) · **Volume du Sprint**
   Pendant ce même **Sprint**, écoute une réponse puis dicte la suivante. La musique doit rester agréable et laisser la voix bien audible. Essaie aussi après une interruption.
4. [R21](REVIEW.md?plain=1#L29) · **Voix des dialogues**
   Active le micro et la lecture automatiques. Ouvre **Course à pied → Dialogues** et réponds à voix haute. Le micro doit attendre la fin de la réplique, puis le dialogue doit avancer.
5. [R70](REVIEW.md?plain=1#L122) · **Retour et balayage**
   Cherche **Course à pied**, commence un exercice et reviens en arrière. Tu dois retrouver le thème avant la recherche. Dans le carnet, balaie entre les niveaux puis vers la droite depuis Bronze. Essaie aussi près du bord.

<details>
<summary>Vérifications réussies sur téléphone · 0</summary>

Aucun résultat confirmé pour cette version.

[Historique de tous les essais](test-runs/)

</details>

**Partial delivery** · [R109](REVIEW.md?plain=1#L191), [R11](REVIEW.md?plain=1#L42), [R112](REVIEW.md?plain=1#L194), [R13](REVIEW.md?plain=1#L44), [R131](REVIEW.md?plain=1#L234), [R14](REVIEW.md?plain=1#L45), [R15](REVIEW.md?plain=1#L25), [R16](REVIEW.md?plain=1#L26), [R168](REVIEW.md?plain=1#L302), [R29](REVIEW.md?plain=1#L57), [R33](REVIEW.md?plain=1#L61), [R36](REVIEW.md?plain=1#L71), [R50](REVIEW.md?plain=1#L91), [R53](REVIEW.md?plain=1#L94)

**Review needed** · [R102](REVIEW.md?plain=1#L184), [R128](REVIEW.md?plain=1#L228), [R133](REVIEW.md?plain=1#L242)

**Needs attention** · A01, A02, A03, A04, A05, A06, A07, A08, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A23, A24, D01, D02, D03, D04, D05, D06, D07, D08, D09, D10, D11, D12, D13, D14, D15, D16, M01, M02, M03, M04, M05, R01, R02, R03, R04, R05, R06, R07, R08, R09, R10, R100, R101, R103, R104, R108, R109, R11, R110, R111, R112, R113, R114, R115, R116, R117, R118, R119, R12, R120, R121, R122, R123, R124, R125, R126, R127, R129, R13, R130, R131, R134, R135, R136, R137, R138, R139, R14, R140, R141, R142, R143, R144, R145, R146, R147, R148, R149, R15, R150, R151, R152, R153, R154, R155, R156, R157, R158, R159, R16, R160, R161, R162, R163, R164, R165, R166, R167, R168, R17, R18, R19, R20, R21, R25, R26, R27, R28, R29, R30, R31, R32, R33, R34, R35, R36, R37, R38, R39, R40, R41, R42, R43, R44, R45, R46, R47, R48, R49, R50, R51, R52, R53, R54, R55, R56, R57, R58, R59, R60, R61, R62, R63, R64, R65, R66, R67, R68, R69, R70, R71, R72, R73, R74, R78, R79, R80, R82, R91, R92, R93, R94, R95, R96, R97, R98, R99, V01, V02, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12, V13

| Area | Tracked | Automated passes | Device or review pending | Future |
|---|---:|---:|---:|---:|
| Phone requests | 161 | 0 | 8 | 11 |
| Core app journeys | 24 | 0 | 0 | 0 |
| Practice and dialogue · answers 4–8 | 16 | 0 | 0 | 0 |
| Data and generation | 5 | 0 | 0 | 0 |
| Verbs · answers 1–3 | 13 | 0 | 0 | 0 |
| Project workflow | 7 | 0 | 0 | 0 |

Some checks overlap. For example, the verb wall is one request with separate checks for recommendations, rings and pronoun progress. A passed simulation can still need a phone check.

## Phone requests

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [R01](REVIEW.md?plain=1#L33) · Verb wall | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R01) | — |
| [R02](REVIEW.md?plain=1#L34) · Exceptions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R02) | — |
| [R03](REVIEW.md?plain=1#L35) · Roulette | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R03) | — |
| [R04](REVIEW.md?plain=1#L36) · Preparation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R04) | — |
| [R05](REVIEW.md?plain=1#L20) · First encounter | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R05) | — |
| [R06](REVIEW.md?plain=1#L41) · Pace | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R06) | — |
| [R07](REVIEW.md?plain=1#L21) · Sprint variety | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R07) | — |
| [R08](REVIEW.md?plain=1#L22) · Rules | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R08) | — |
| [R09](REVIEW.md?plain=1#L23) · Skip ahead | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R09) | — |
| [R10](REVIEW.md?plain=1#L24) · Review across topics | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R10) | — |
| [R100](REVIEW.md?plain=1#L179) · Conversation templates | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R100) | — |
| [R101](REVIEW.md?plain=1#L180) · Visual workflow | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R101) | — |
| [R102](REVIEW.md?plain=1#L184) · Intermediate curriculum | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R102) |
| [R103](REVIEW.md?plain=1#L185) · Category foundations | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R103) | — |
| [R104](REVIEW.md?plain=1#L186) · Word difficulty evidence | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R104) | — |
| [R105](REVIEW.md?plain=1#L187) · Stable meaning IDs | Requested | — | — |
| [R106](REVIEW.md?plain=1#L188) · Growing foundations | Requested | — | — |
| [R107](REVIEW.md?plain=1#L189) · Load on demand | Requested | — | — |
| [R108](REVIEW.md?plain=1#L190) · Bilingual verb explanations | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R108) | — |
| [R109](REVIEW.md?plain=1#L191) · Verb coverage | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R109) | — |
| [R11](REVIEW.md?plain=1#L42) · Keep the same words | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R11) | — |
| [R110](REVIEW.md?plain=1#L192) · Expansion sequence | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R110) | — |
| [R111](REVIEW.md?plain=1#L193) · Meaning counts | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R111) | — |
| [R112](REVIEW.md?plain=1#L194) · A1 and A2, then B1 | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R112) | — |
| [R113](REVIEW.md?plain=1#L198) · Multiple meanings | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R113) | — |
| [R114](REVIEW.md?plain=1#L199) · Review and assistance | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R114) | — |
| [R115](REVIEW.md?plain=1#L200) · Failed restore | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R115) | — |
| [R116](REVIEW.md?plain=1#L201) · Default edge checks | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R116) | — |
| [R117](REVIEW.md?plain=1#L205) · Practical vocabulary | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R117) | — |
| [R118](REVIEW.md?plain=1#L206) · Two Bronze exchanges | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R118) | — |
| [R119](REVIEW.md?plain=1#L207) · A second situation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R119) | — |
| [R12](REVIEW.md?plain=1#L43) · Related vocabulary | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R12) | — |
| [R120](REVIEW.md?plain=1#L208) · Putting words together | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R120) | — |
| [R121](REVIEW.md?plain=1#L212) · Everyday words and meanings | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R121) | — |
| [R122](REVIEW.md?plain=1#L213) · Reusable import checks | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R122) | — |
| [R123](REVIEW.md?plain=1#L214) · Which meaning did I use? | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R123) | — |
| [R124](REVIEW.md?plain=1#L215) · Share a project | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R124) | — |
| [R125](REVIEW.md?plain=1#L219) · Objets perdus | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R125) | — |
| [R126](REVIEW.md?plain=1#L223) · Using another word | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R126) | — |
| [R127](REVIEW.md?plain=1#L224) · Two new situations | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R127) | — |
| [R128](REVIEW.md?plain=1#L228) · Multilingual meaning test | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R128) |
| [R129](REVIEW.md?plain=1#L232) · Spanish synonyms | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R129) | — |
| [R13](REVIEW.md?plain=1#L44) · Replayable conversations | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R13) | — |
| [R130](REVIEW.md?plain=1#L233) · Dialogue variety | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R130) | — |
| [R131](REVIEW.md?plain=1#L234) · Automatic categories | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R131) | — |
| [R132](REVIEW.md?plain=1#L238) · XP and gamification | Requested | — | — |
| [R133](REVIEW.md?plain=1#L242) · Full discovery index | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T210616Z-review.md#R133) |
| [R134](REVIEW.md?plain=1#L246) · More words in familiar categories | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R134) | — |
| [R135](REVIEW.md?plain=1#L250) · Je connais | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R135) | — |
| [R136](REVIEW.md?plain=1#L252) · Nouveaux mots | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R136) | — |
| [R137](REVIEW.md?plain=1#L256) · More ways to ask | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R137) | — |
| [R138](REVIEW.md?plain=1#L257) · Help inside a sentence | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R138) | — |
| [R139](REVIEW.md?plain=1#L258) · Separate the target from the mistake | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R139) | — |
| [R14](REVIEW.md?plain=1#L45) · Word credit | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R14) | — |
| [R140](REVIEW.md?plain=1#L259) · Two levels of familiarity | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R140) | — |
| [R141](REVIEW.md?plain=1#L260) · Stop repeating successful words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R141) | — |
| [R142](REVIEW.md?plain=1#L261) · Review before new words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R142) | — |
| [R143](REVIEW.md?plain=1#L262) · A chance to retry | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R143) | — |
| [R144](REVIEW.md?plain=1#L263) · Progress on the map | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R144) | — |
| [R145](REVIEW.md?plain=1#L264) · Shoes and tennis | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R145) | — |
| [R146](REVIEW.md?plain=1#L265) · Similar verbs | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R146) | — |
| [R147](REVIEW.md?plain=1#L266) · A–Z second tap | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R147) | — |
| [R148](REVIEW.md?plain=1#L267) · Frequency of use | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R148) | — |
| [R149](REVIEW.md?plain=1#L271) · Accept the intended meaning | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R149) | — |
| [R15](REVIEW.md?plain=1#L25) · Fair grading | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R15) | — |
| [R150](REVIEW.md?plain=1#L275) · One lexicon | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R150) | — |
| [R151](REVIEW.md?plain=1#L276) · Faster shared scores | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R151) | — |
| [R152](REVIEW.md?plain=1#L277) · Reusable word parts | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R152) | — |
| [R153](REVIEW.md?plain=1#L278) · Learn by theme | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R153) | — |
| [R154](REVIEW.md?plain=1#L279) · Unit and map progress | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R154) | — |
| [R155](REVIEW.md?plain=1#L280) · Verb actions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R155) | — |
| [R156](REVIEW.md?plain=1#L281) · Verb or ending | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R156) | — |
| [R157](REVIEW.md?plain=1#L285) · Reusable times | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R157) | — |
| [R158](REVIEW.md?plain=1#L286) · List filters | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R158) | — |
| [R159](REVIEW.md?plain=1#L287) · Synonyms and contrasts | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R159) | — |
| [R16](REVIEW.md?plain=1#L26) · Tap to translate | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R16) | — |
| [R160](REVIEW.md?plain=1#L288) · Lesson pace | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R160) | — |
| [R161](REVIEW.md?plain=1#L292) · Home and map | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R161) | — |
| [R162](REVIEW.md?plain=1#L293) · Learning words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R162) | — |
| [R163](REVIEW.md?plain=1#L294) · Rules | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R163) | — |
| [R164](REVIEW.md?plain=1#L295) · Next steps | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R164) | — |
| [R165](REVIEW.md?plain=1#L299) · Choose a daily goal | Live | Not tested | — |
| [R166](REVIEW.md?plain=1#L300) · Select themes | Live | Not tested | — |
| [R167](REVIEW.md?plain=1#L301) · Choose a level and date | Live | Not tested | — |
| [R168](REVIEW.md?plain=1#L302) · Phone widget | Partial | Not tested | — |
| [R17](REVIEW.md?plain=1#L27) · Shared topic screen | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R17) | — |
| [R18](REVIEW.md?plain=1#L37) · Return from a lesson | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R18) | — |
| [R19](REVIEW.md?plain=1#L28) · Sprint music | Phone check | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R19) | Device needed |
| [R20](REVIEW.md?plain=1#L46) · Coverage by level | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R20) | — |
| [R21](REVIEW.md?plain=1#L29) · Dialogue playback | Phone check | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R21) | Device needed |
| [R22](REVIEW.md?plain=1#L50) · Personal stories | Requested | — | — |
| [R23](REVIEW.md?plain=1#L51) · Libre after mastery | Requested | — | — |
| [R24](REVIEW.md?plain=1#L52) · Placement | Requested | — | — |
| [R25](REVIEW.md?plain=1#L53) · Progress overview | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R25) | — |
| [R26](REVIEW.md?plain=1#L54) · Level book | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R26) | — |
| [R27](REVIEW.md?plain=1#L55) · Scenario progress | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R27) | — |
| [R28](REVIEW.md?plain=1#L56) · Reuse | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R28) | — |
| [R29](REVIEW.md?plain=1#L57) · Dictionary classification | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R29) | — |
| [R30](REVIEW.md?plain=1#L58) · Form lookup | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R30) | — |
| [R31](REVIEW.md?plain=1#L59) · Related topics | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R31) | — |
| [R32](REVIEW.md?plain=1#L60) · Filtered slots | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R32) | — |
| [R33](REVIEW.md?plain=1#L61) · Adaptive progression | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R33) | — |
| [R34](REVIEW.md?plain=1#L62) · Data checks | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R34) | — |
| [R35](REVIEW.md?plain=1#L63) · Small rounds | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R35) | — |
| [R36](REVIEW.md?plain=1#L71) · Sprint volume | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R36) | Device needed |
| [R37](REVIEW.md?plain=1#L72) · One route | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R37) | — |
| [R38](REVIEW.md?plain=1#L73) · Book | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R38) | — |
| [R39](REVIEW.md?plain=1#L74) · Levels | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R39) | — |
| [R40](REVIEW.md?plain=1#L75) · Navigation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R40) | — |
| [R41](REVIEW.md?plain=1#L76) · Controls | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R41) | — |
| [R42](REVIEW.md?plain=1#L80) · All regulars | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R42) | — |
| [R43](REVIEW.md?plain=1#L81) · Skip ahead | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R43) | — |
| [R44](REVIEW.md?plain=1#L82) · Exceptions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R44) | — |
| [R45](REVIEW.md?plain=1#L83) · Round length | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R45) | — |
| [R46](REVIEW.md?plain=1#L84) · Review and next | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R46) | — |
| [R47](REVIEW.md?plain=1#L88) · Distractors | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R47) | — |
| [R48](REVIEW.md?plain=1#L89) · Introductions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R48) | — |
| [R49](REVIEW.md?plain=1#L90) · One pass | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R49) | — |
| [R50](REVIEW.md?plain=1#L91) · Unfamiliar replies | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R50) | — |
| [R51](REVIEW.md?plain=1#L92) · Measures | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R51) | — |
| [R52](REVIEW.md?plain=1#L93) · Sunday | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R52) | — |
| [R53](REVIEW.md?plain=1#L94) · Sentence credit | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#R53) | — |
| [R54](REVIEW.md?plain=1#L95) · Slips | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R54) | — |
| [R55](REVIEW.md?plain=1#L96) · Low score | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R55) | — |
| [R56](REVIEW.md?plain=1#L100) · Mix targets | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R56) | — |
| [R57](REVIEW.md?plain=1#L101) · Shared endings | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R57) | — |
| [R58](REVIEW.md?plain=1#L102) · Quick settings | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R58) | — |
| [R59](REVIEW.md?plain=1#L103) · Save and assistance | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R59) | — |
| [R60](REVIEW.md?plain=1#L104) · Short first lesson | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R60) | — |
| [R61](REVIEW.md?plain=1#L110) · Accents | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R61) | — |
| [R62](REVIEW.md?plain=1#L111) · Endings | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R62) | — |
| [R63](REVIEW.md?plain=1#L112) · Recurring errors | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R63) | — |
| [R64](REVIEW.md?plain=1#L113) · Finish a skill | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R64) | — |
| [R65](REVIEW.md?plain=1#L117) · Preparation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R65) | — |
| [R66](REVIEW.md?plain=1#L118) · Dialogue help | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R66) | — |
| [R67](REVIEW.md?plain=1#L119) · Running title | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R67) | — |
| [R68](REVIEW.md?plain=1#L120) · Resume | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R68) | — |
| [R69](REVIEW.md?plain=1#L121) · Subject actions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R69) | — |
| [R70](REVIEW.md?plain=1#L122) · Navigation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R70) | Device needed |
| [R71](REVIEW.md?plain=1#L126) · Review difficulty | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R71) | — |
| [R72](REVIEW.md?plain=1#L127) · New words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R72) | — |
| [R73](REVIEW.md?plain=1#L128) · One missing word | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R73) | — |
| [R74](REVIEW.md?plain=1#L129) · Pace | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R74) | — |
| [R75](REVIEW.md?plain=1#L133) · Verb catch-up | Requested | — | — |
| [R76](REVIEW.md?plain=1#L134) · Sprint | Requested | — | — |
| [R77](REVIEW.md?plain=1#L135) · New learner onboarding | Requested | — | — |
| [R78](REVIEW.md?plain=1#L139) · Quick feedback | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R78) | — |
| [R79](REVIEW.md?plain=1#L140) · Mes retours | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R79) | — |
| [R80](REVIEW.md?plain=1#L141) · Recurring content bugs | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R80) | — |
| [R81](REVIEW.md?plain=1#L142) · Installed app | Live | — | Device needed |
| [R82](REVIEW.md?plain=1#L143) · Searchable references | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R82) | — |
| [R83](REVIEW.md?plain=1#L147) · Audio-only dialogue | Requested | — | — |
| [R91](REVIEW.md?plain=1#L161) · Unit map | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R91) | — |
| [R92](REVIEW.md?plain=1#L162) · Personal sheets | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R92) | — |
| [R93](REVIEW.md?plain=1#L163) · Practise my words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R93) | — |
| [R94](REVIEW.md?plain=1#L164) · Complete missing fields | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R94) | — |
| [R95](REVIEW.md?plain=1#L168) · Map music | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R95) | — |
| [R96](REVIEW.md?plain=1#L172) · Guitar theme | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R96) | — |
| [R97](REVIEW.md?plain=1#L173) · Sprint guitar | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T062108Z-focused.md#R97) | — |
| [R98](REVIEW.md?plain=1#L177) · Import safeguards | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R98) | — |
| [R99](REVIEW.md?plain=1#L178) · Units and map | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#R99) | — |

## Core app journeys

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [A01](FEATURES.md?plain=1#L148) · Home | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A01) | — |
| [A02](FEATURES.md?plain=1#L149) · Daily goal | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A02) | — |
| [A03](FEATURES.md?plain=1#L150) · Guided scenes | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A03) | — |
| [A04](FEATURES.md?plain=1#L151) · Search and dictionary | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A04) | — |
| [A05](FEATURES.md?plain=1#L152) · Map and story | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A05) | — |
| [A06](FEATURES.md?plain=1#L153) · Places | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A06) | — |
| [A07](FEATURES.md?plain=1#L154) · Cali | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A07) | — |
| [A08](FEATURES.md?plain=1#L155) · Meeting someone | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A08) | — |
| [A09](FEATURES.md?plain=1#L156) · Lexique | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A09) | — |
| [A10](FEATURES.md?plain=1#L157) · Private notebook | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A10) | — |
| [A11](FEATURES.md?plain=1#L158) · Mode availability | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A11) | — |
| [A12](FEATURES.md?plain=1#L159) · Mes mots | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A12) | — |
| [A13](FEATURES.md?plain=1#L160) · Word placement | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A13) | — |
| [A14](FEATURES.md?plain=1#L161) · Corrections | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A14) | — |
| [A15](FEATURES.md?plain=1#L162) · R and RR | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A15) | — |
| [A16](FEATURES.md?plain=1#L163) · Voice input | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A16) | — |
| [A17](FEATURES.md?plain=1#L164) · Rewards | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A17) | — |
| [A18](FEATURES.md?plain=1#L165) · Conjugations | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A18) | — |
| [A19](FEATURES.md?plain=1#L166) · Sentence practice | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A19) | — |
| [A20](FEATURES.md?plain=1#L167) · Conversation roles | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A20) | — |
| [A21](FEATURES.md?plain=1#L168) · Word formation | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A21) | — |
| [A22](FEATURES.md?plain=1#L169) · Themed vocabulary | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A22) | — |
| [A23](FEATURES.md?plain=1#L170) · Content authoring | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A23) | — |
| [A24](FEATURES.md?plain=1#L171) · Progress and backup | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#A24) | — |

## Practice and dialogue · answers 4–8

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [D01](FEATURES.md?plain=1#L59) · Choices → recall | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D01) | — |
| [D02](FEATURES.md?plain=1#L60) · Automatic transition | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D02) | — |
| [D03](FEATURES.md?plain=1#L61) · Recall → dialogue | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#D03) | — |
| [D04](FEATURES.md?plain=1#L62) · Return to words | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D04) | — |
| [D05](FEATURES.md?plain=1#L63) · Adaptive pace | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D05) | — |
| [D06](FEATURES.md?plain=1#L64) · Level progression | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D06) | — |
| [D07](FEATURES.md?plain=1#L65) · Three levels | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D07) | — |
| [D08](FEATURES.md?plain=1#L66) · Replay variety | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D08) | — |
| [D09](FEATURES.md?plain=1#L67) · Branching | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D09) | — |
| [D10](FEATURES.md?plain=1#L68) · Weak vocabulary | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D10) | — |
| [D11](FEATURES.md?plain=1#L69) · Scenario progress | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D11) | — |
| [D12](FEATURES.md?plain=1#L70) · Reusable templates | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D12) | — |
| [D13](FEATURES.md?plain=1#L71) · Free replies | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#D13) | — |
| [D14](FEATURES.md?plain=1#L72) · Sentence credit | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#D14) | — |
| [D15](FEATURES.md?plain=1#L73) · Resume and browse | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D15) | — |
| [D16](FEATURES.md?plain=1#L74) · Coverage | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#D16) | — |

## Data and generation

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [M01](FEATURES.md?plain=1#L80) · Related categories | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#M01) | — |
| [M02](FEATURES.md?plain=1#L81) · Dialogue filters | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#M02) | — |
| [M03](FEATURES.md?plain=1#L82) · Generated scenarios | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#M03) | — |
| [M04](FEATURES.md?plain=1#L83) · Metadata coverage | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#M04) | — |
| [M05](FEATURES.md?plain=1#L84) · Meanings in context | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#M05) | — |

## Verbs · answers 1–3

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [V01](FEATURES.md?plain=1#L39) · Recommendations | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V01) | — |
| [V02](FEATURES.md?plain=1#L40) · Trophy wall | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V02) | — |
| [V03](FEATURES.md?plain=1#L41) · Pronoun progress | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V03) | — |
| [V04](FEATURES.md?plain=1#L42) · Irregular verbs | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V04) | — |
| [V05](FEATURES.md?plain=1#L43) · Exceptions | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V05) | — |
| [V06](FEATURES.md?plain=1#L44) · Mixed drills | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V06) | — |
| [V07](FEATURES.md?plain=1#L45) · Table first | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V07) | — |
| [V08](FEATURES.md?plain=1#L46) · Spanish cues | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V08) | — |
| [V09](FEATURES.md?plain=1#L47) · French → Spanish | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V09) | — |
| [V10](FEATURES.md?plain=1#L48) · Skill transfer | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V10) | — |
| [V11](FEATURES.md?plain=1#L49) · Prerequisites | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V11) | — |
| [V12](FEATURES.md?plain=1#L50) · Return to dialogue | Live | **Retest** · [2026-12-26 · Pass](test-runs/2026-12-26T061823Z-full.md#V12) | — |
| [V13](FEATURES.md?plain=1#L51) · Sentence examples | Partial | **Retest** · [2026-12-26 · Examples passed](test-runs/2026-12-26T061823Z-full.md#V13) | — |

## Project workflow

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [R84](REVIEW.md?plain=1#L151) · Living requirements | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R84) |
| [R85](REVIEW.md?plain=1#L152) · Test history | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R85) |
| [R86](REVIEW.md?plain=1#L153) · Regression checks | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R86) |
| [R87](REVIEW.md?plain=1#L154) · Planning habit | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R87) |
| [R88](REVIEW.md?plain=1#L155) · Older features | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R88) |
| [R89](REVIEW.md?plain=1#L156) · Selective audit | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R89) |
| [R90](REVIEW.md?plain=1#L157) · Phone checklist | Documented | — | [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R90) |
