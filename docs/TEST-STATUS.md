# Ruleta · test status

[Requirements](FEATURES.md) · [Review log](REVIEW.md) · [All runs](test-runs/) · [Run a check](TESTING.md)

Select an ID for the expected behavior. Select a date for the exact checks and results in that run. Dates use UTC. The delivery column follows the product brief. **Partial** items still have known gaps even when their tested examples pass.

A pass applies only to the linked checks. **Retest** marks older evidence after a change. Device checks require real hardware. No test grants learner approval.

**[Last full run · 2026-12-26](test-runs/2026-12-26T231752Z-full.md)** · 238 suites and browser flows · 236 passed · 2 failed · 0 incomplete

[Latest audit run · 2026-12-26](test-runs/2026-12-26T232457Z-audit.md) · 81 suites and browser flows · 81 passed · 0 failed · 0 incomplete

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

| Area | Tracked | Automated passes | Device or review pending | Future |
|---|---:|---:|---:|---:|
| Phone requests | 177 | 163 | 8 | 10 |
| Core app journeys | 24 | 24 | 0 | 0 |
| Practice and dialogue · answers 4–8 | 16 | 16 | 0 | 0 |
| Data and generation | 5 | 5 | 0 | 0 |
| Verbs · answers 1–3 | 13 | 13 | 0 | 0 |
| Project workflow | 7 | 0 | 0 | 0 |

Some checks overlap. For example, the verb wall is one request with separate checks for recommendations, rings and pronoun progress. A passed simulation can still need a phone check.

## Phone requests

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [R01](REVIEW.md?plain=1#L33) · Verb wall | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R01) | — |
| [R02](REVIEW.md?plain=1#L34) · Exceptions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R02) | — |
| [R03](REVIEW.md?plain=1#L35) · Roulette | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R03) | — |
| [R04](REVIEW.md?plain=1#L36) · Preparation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R04) | — |
| [R05](REVIEW.md?plain=1#L20) · First encounter | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R05) | — |
| [R06](REVIEW.md?plain=1#L41) · Pace | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R06) | — |
| [R07](REVIEW.md?plain=1#L21) · Sprint variety | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R07) | — |
| [R08](REVIEW.md?plain=1#L22) · Rules | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R08) | — |
| [R09](REVIEW.md?plain=1#L23) · Skip ahead | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R09) | — |
| [R10](REVIEW.md?plain=1#L24) · Review across topics | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R10) | — |
| [R100](REVIEW.md?plain=1#L179) · Conversation templates | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R100) | — |
| [R101](REVIEW.md?plain=1#L180) · Visual workflow | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R101) | — |
| [R102](REVIEW.md?plain=1#L184) · Intermediate curriculum | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R102) |
| [R103](REVIEW.md?plain=1#L185) · Category foundations | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R103) | — |
| [R104](REVIEW.md?plain=1#L186) · Word difficulty evidence | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R104) | — |
| [R105](REVIEW.md?plain=1#L187) · Stable meaning IDs | Requested | — | — |
| [R106](REVIEW.md?plain=1#L188) · Growing foundations | Requested | — | — |
| [R107](REVIEW.md?plain=1#L189) · Load on demand | Requested | — | — |
| [R108](REVIEW.md?plain=1#L190) · Bilingual verb explanations | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R108) | — |
| [R109](REVIEW.md?plain=1#L191) · Verb coverage | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R109) | — |
| [R11](REVIEW.md?plain=1#L42) · Keep the same words | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R11) | — |
| [R110](REVIEW.md?plain=1#L192) · Expansion sequence | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R110) | — |
| [R111](REVIEW.md?plain=1#L193) · Meaning counts | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R111) | — |
| [R112](REVIEW.md?plain=1#L194) · A1 and A2, then B1 | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R112) | — |
| [R113](REVIEW.md?plain=1#L198) · Multiple meanings | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R113) | — |
| [R114](REVIEW.md?plain=1#L199) · Review and assistance | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R114) | — |
| [R115](REVIEW.md?plain=1#L200) · Failed restore | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R115) | — |
| [R116](REVIEW.md?plain=1#L201) · Default edge checks | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R116) | — |
| [R117](REVIEW.md?plain=1#L205) · Practical vocabulary | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R117) | — |
| [R118](REVIEW.md?plain=1#L206) · Two Bronze exchanges | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R118) | — |
| [R119](REVIEW.md?plain=1#L207) · A second situation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R119) | — |
| [R12](REVIEW.md?plain=1#L43) · Related vocabulary | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R12) | — |
| [R120](REVIEW.md?plain=1#L208) · Putting words together | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R120) | — |
| [R121](REVIEW.md?plain=1#L212) · Everyday words and meanings | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R121) | — |
| [R122](REVIEW.md?plain=1#L213) · Reusable import checks | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R122) | — |
| [R123](REVIEW.md?plain=1#L214) · Which meaning did I use? | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R123) | — |
| [R124](REVIEW.md?plain=1#L215) · Share a project | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R124) | — |
| [R125](REVIEW.md?plain=1#L219) · Objets perdus | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R125) | — |
| [R126](REVIEW.md?plain=1#L223) · Using another word | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R126) | — |
| [R127](REVIEW.md?plain=1#L224) · Two new situations | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R127) | — |
| [R128](REVIEW.md?plain=1#L228) · Multilingual meaning test | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T180454Z-review.md#R128) |
| [R129](REVIEW.md?plain=1#L232) · Spanish synonyms | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R129) | — |
| [R13](REVIEW.md?plain=1#L44) · Replayable conversations | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R13) | — |
| [R130](REVIEW.md?plain=1#L233) · Dialogue variety | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R130) | — |
| [R131](REVIEW.md?plain=1#L234) · Automatic categories | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R131) | — |
| [R132](REVIEW.md?plain=1#L238) · XP and gamification | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R132) | — |
| [R133](REVIEW.md?plain=1#L242) · Full discovery index | Documented | — | **Retest** · [2026-12-23 · Pass](test-runs/2026-12-23T210616Z-review.md#R133) |
| [R134](REVIEW.md?plain=1#L246) · More words in familiar categories | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R134) | — |
| [R135](REVIEW.md?plain=1#L250) · Je connais | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R135) | — |
| [R136](REVIEW.md?plain=1#L252) · Nouveaux mots | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R136) | — |
| [R137](REVIEW.md?plain=1#L256) · More ways to ask | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R137) | — |
| [R138](REVIEW.md?plain=1#L257) · Help inside a sentence | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R138) | — |
| [R139](REVIEW.md?plain=1#L258) · Separate the target from the mistake | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R139) | — |
| [R14](REVIEW.md?plain=1#L45) · Word credit | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R14) | — |
| [R140](REVIEW.md?plain=1#L259) · Two levels of familiarity | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R140) | — |
| [R141](REVIEW.md?plain=1#L260) · Stop repeating successful words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R141) | — |
| [R142](REVIEW.md?plain=1#L261) · Review before new words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R142) | — |
| [R143](REVIEW.md?plain=1#L262) · A chance to retry | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R143) | — |
| [R144](REVIEW.md?plain=1#L263) · Progress on the map | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R144) | — |
| [R145](REVIEW.md?plain=1#L264) · Shoes and tennis | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R145) | — |
| [R146](REVIEW.md?plain=1#L265) · Similar verbs | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R146) | — |
| [R147](REVIEW.md?plain=1#L266) · A–Z second tap | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R147) | — |
| [R148](REVIEW.md?plain=1#L267) · Frequency of use | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R148) | — |
| [R149](REVIEW.md?plain=1#L271) · Accept the intended meaning | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R149) | — |
| [R15](REVIEW.md?plain=1#L25) · Fair grading | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R15) | — |
| [R150](REVIEW.md?plain=1#L275) · One lexicon | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R150) | — |
| [R151](REVIEW.md?plain=1#L276) · Faster shared scores | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R151) | — |
| [R152](REVIEW.md?plain=1#L277) · Reusable word parts | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R152) | — |
| [R153](REVIEW.md?plain=1#L278) · Learn by theme | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R153) | — |
| [R154](REVIEW.md?plain=1#L279) · Unit and map progress | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R154) | — |
| [R155](REVIEW.md?plain=1#L280) · Verb actions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R155) | — |
| [R156](REVIEW.md?plain=1#L281) · Verb or ending | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R156) | — |
| [R157](REVIEW.md?plain=1#L285) · Reusable times | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R157) | — |
| [R158](REVIEW.md?plain=1#L286) · List filters | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R158) | — |
| [R159](REVIEW.md?plain=1#L287) · Synonyms and contrasts | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R159) | — |
| [R16](REVIEW.md?plain=1#L26) · Tap to translate | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R16) | — |
| [R160](REVIEW.md?plain=1#L288) · Lesson pace | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R160) | — |
| [R161](REVIEW.md?plain=1#L292) · Home and map | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R161) | — |
| [R162](REVIEW.md?plain=1#L293) · Learning words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R162) | — |
| [R163](REVIEW.md?plain=1#L294) · Rules | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R163) | — |
| [R164](REVIEW.md?plain=1#L295) · Next steps | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R164) | — |
| [R165](REVIEW.md?plain=1#L299) · Choose a daily goal | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R165) | — |
| [R166](REVIEW.md?plain=1#L300) · Select themes | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R166) | — |
| [R167](REVIEW.md?plain=1#L301) · Choose a level and date | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R167) | — |
| [R168](REVIEW.md?plain=1#L302) · Phone widget | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R168) | — |
| [R169](REVIEW.md?plain=1#L306) · Similar words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R169) | — |
| [R17](REVIEW.md?plain=1#L27) · Shared topic screen | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R17) | — |
| [R170](REVIEW.md?plain=1#L307) · Explain a mix-up | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R170) | — |
| [R171](REVIEW.md?plain=1#L308) · Fewer repeats | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R171) | — |
| [R172](REVIEW.md?plain=1#L309) · Lexique routes | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R172) | — |
| [R173](REVIEW.md?plain=1#L313) · Places earned through practice | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R173) | — |
| [R174](REVIEW.md?plain=1#L314) · Postcard hunts | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R174) | — |
| [R175](REVIEW.md?plain=1#L315) · Persistent, replaceable scenery | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R175) | — |
| [R176](REVIEW.md?plain=1#L319) · One answer per meaning | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R176) | — |
| [R177](REVIEW.md?plain=1#L320) · Separate a verb from its conjugation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R177) | — |
| [R178](REVIEW.md?plain=1#L321) · Practise an actual mix-up | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R178) | — |
| [R179](REVIEW.md?plain=1#L325) · Compact Mots | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R179) | — |
| [R18](REVIEW.md?plain=1#L37) · Return from a lesson | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R18) | — |
| [R180](REVIEW.md?plain=1#L326) · Recall after a quiz | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R180) | — |
| [R181](REVIEW.md?plain=1#L327) · Verb meanings in context | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R181) | — |
| [R182](REVIEW.md?plain=1#L331) · Home and practice menus | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R182) | — |
| [R183](REVIEW.md?plain=1#L332) · Custom practice by unit | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R183) | — |
| [R184](REVIEW.md?plain=1#L333) · Find and refine | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R184) | — |
| [R19](REVIEW.md?plain=1#L28) · Sprint music | Phone check | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R19) | Device needed |
| [R20](REVIEW.md?plain=1#L46) · Coverage by level | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R20) | — |
| [R21](REVIEW.md?plain=1#L29) · Dialogue playback | Phone check | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R21) | Device needed |
| [R22](REVIEW.md?plain=1#L50) · Personal stories | Requested | — | — |
| [R23](REVIEW.md?plain=1#L51) · Libre after mastery | Requested | — | — |
| [R24](REVIEW.md?plain=1#L52) · Placement | Requested | — | — |
| [R25](REVIEW.md?plain=1#L53) · Progress overview | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R25) | — |
| [R26](REVIEW.md?plain=1#L54) · Level book | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R26) | — |
| [R27](REVIEW.md?plain=1#L55) · Scenario progress | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R27) | — |
| [R28](REVIEW.md?plain=1#L56) · Reuse | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R28) | — |
| [R29](REVIEW.md?plain=1#L57) · Dictionary classification | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R29) | — |
| [R30](REVIEW.md?plain=1#L58) · Form lookup | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R30) | — |
| [R31](REVIEW.md?plain=1#L59) · Related topics | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R31) | — |
| [R32](REVIEW.md?plain=1#L60) · Filtered slots | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R32) | — |
| [R33](REVIEW.md?plain=1#L61) · Adaptive progression | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R33) | — |
| [R34](REVIEW.md?plain=1#L62) · Data checks | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R34) | — |
| [R35](REVIEW.md?plain=1#L63) · Small rounds | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R35) | — |
| [R36](REVIEW.md?plain=1#L71) · Sprint volume | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R36) | Device needed |
| [R37](REVIEW.md?plain=1#L72) · One route | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R37) | — |
| [R38](REVIEW.md?plain=1#L73) · Book | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R38) | — |
| [R39](REVIEW.md?plain=1#L74) · Levels | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R39) | — |
| [R40](REVIEW.md?plain=1#L75) · Navigation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R40) | — |
| [R41](REVIEW.md?plain=1#L76) · Controls | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R41) | — |
| [R42](REVIEW.md?plain=1#L80) · All regulars | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R42) | — |
| [R43](REVIEW.md?plain=1#L81) · Skip ahead | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R43) | — |
| [R44](REVIEW.md?plain=1#L82) · Exceptions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R44) | — |
| [R45](REVIEW.md?plain=1#L83) · Round length | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R45) | — |
| [R46](REVIEW.md?plain=1#L84) · Review and next | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R46) | — |
| [R47](REVIEW.md?plain=1#L88) · Distractors | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R47) | — |
| [R48](REVIEW.md?plain=1#L89) · Introductions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R48) | — |
| [R49](REVIEW.md?plain=1#L90) · One pass | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R49) | — |
| [R50](REVIEW.md?plain=1#L91) · Unfamiliar replies | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R50) | — |
| [R51](REVIEW.md?plain=1#L92) · Measures | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R51) | — |
| [R52](REVIEW.md?plain=1#L93) · Sunday | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R52) | — |
| [R53](REVIEW.md?plain=1#L94) · Sentence credit | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#R53) | — |
| [R54](REVIEW.md?plain=1#L95) · Slips | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R54) | — |
| [R55](REVIEW.md?plain=1#L96) · Low score | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R55) | — |
| [R56](REVIEW.md?plain=1#L100) · Mix targets | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R56) | — |
| [R57](REVIEW.md?plain=1#L101) · Shared endings | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R57) | — |
| [R58](REVIEW.md?plain=1#L102) · Quick settings | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R58) | — |
| [R59](REVIEW.md?plain=1#L103) · Save and assistance | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R59) | — |
| [R60](REVIEW.md?plain=1#L104) · Short first lesson | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R60) | — |
| [R61](REVIEW.md?plain=1#L110) · Accents | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R61) | — |
| [R62](REVIEW.md?plain=1#L111) · Endings | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R62) | — |
| [R63](REVIEW.md?plain=1#L112) · Recurring errors | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R63) | — |
| [R64](REVIEW.md?plain=1#L113) · Finish a skill | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R64) | — |
| [R65](REVIEW.md?plain=1#L117) · Preparation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R65) | — |
| [R66](REVIEW.md?plain=1#L118) · Dialogue help | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R66) | — |
| [R67](REVIEW.md?plain=1#L119) · Running title | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R67) | — |
| [R68](REVIEW.md?plain=1#L120) · Resume | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R68) | — |
| [R69](REVIEW.md?plain=1#L121) · Subject actions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R69) | — |
| [R70](REVIEW.md?plain=1#L122) · Navigation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R70) | Device needed |
| [R71](REVIEW.md?plain=1#L126) · Review difficulty | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R71) | — |
| [R72](REVIEW.md?plain=1#L127) · New words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R72) | — |
| [R73](REVIEW.md?plain=1#L128) · One missing word | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R73) | — |
| [R74](REVIEW.md?plain=1#L129) · Pace | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R74) | — |
| [R75](REVIEW.md?plain=1#L133) · Verb catch-up | Requested | — | — |
| [R76](REVIEW.md?plain=1#L134) · Sprint | Requested | — | — |
| [R77](REVIEW.md?plain=1#L135) · New learner onboarding | Requested | — | — |
| [R78](REVIEW.md?plain=1#L139) · Quick feedback | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R78) | — |
| [R79](REVIEW.md?plain=1#L140) · Mes retours | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R79) | — |
| [R80](REVIEW.md?plain=1#L141) · Recurring content bugs | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R80) | — |
| [R81](REVIEW.md?plain=1#L142) · Installed app | Live | — | Device needed |
| [R82](REVIEW.md?plain=1#L143) · Searchable references | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R82) | — |
| [R83](REVIEW.md?plain=1#L147) · Audio-only dialogue | Requested | — | — |
| [R91](REVIEW.md?plain=1#L161) · Unit map | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R91) | — |
| [R92](REVIEW.md?plain=1#L162) · Personal sheets | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R92) | — |
| [R93](REVIEW.md?plain=1#L163) · Practise my words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R93) | — |
| [R94](REVIEW.md?plain=1#L164) · Complete missing fields | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R94) | — |
| [R95](REVIEW.md?plain=1#L168) · Background music | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R95) | — |
| [R96](REVIEW.md?plain=1#L172) · Guitar theme | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R96) | — |
| [R97](REVIEW.md?plain=1#L173) · Sprint guitar | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R97) | — |
| [R98](REVIEW.md?plain=1#L177) · Import safeguards | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#R98) | — |
| [R99](REVIEW.md?plain=1#L178) · Units and map | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#R99) | — |

## Core app journeys

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [A01](FEATURES.md?plain=1#L148) · Home | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A01) | — |
| [A02](FEATURES.md?plain=1#L149) · Daily goal | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A02) | — |
| [A03](FEATURES.md?plain=1#L150) · Guided scenes | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A03) | — |
| [A04](FEATURES.md?plain=1#L151) · Search and dictionary | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A04) | — |
| [A05](FEATURES.md?plain=1#L152) · Map and story | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A05) | — |
| [A06](FEATURES.md?plain=1#L153) · Places | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A06) | — |
| [A07](FEATURES.md?plain=1#L154) · Cali | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A07) | — |
| [A08](FEATURES.md?plain=1#L155) · Meeting someone | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A08) | — |
| [A09](FEATURES.md?plain=1#L156) · Lexique | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A09) | — |
| [A10](FEATURES.md?plain=1#L157) · Private notebook | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A10) | — |
| [A11](FEATURES.md?plain=1#L158) · Mode availability | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A11) | — |
| [A12](FEATURES.md?plain=1#L159) · Mes mots | Live | [2026-12-26 · Pass](test-runs/2026-12-26T232457Z-audit.md#A12) | — |
| [A13](FEATURES.md?plain=1#L160) · Word placement | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A13) | — |
| [A14](FEATURES.md?plain=1#L161) · Corrections | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A14) | — |
| [A15](FEATURES.md?plain=1#L162) · R and RR | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A15) | — |
| [A16](FEATURES.md?plain=1#L163) · Voice input | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A16) | — |
| [A17](FEATURES.md?plain=1#L164) · Rewards | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A17) | — |
| [A18](FEATURES.md?plain=1#L165) · Conjugations | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A18) | — |
| [A19](FEATURES.md?plain=1#L166) · Sentence practice | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A19) | — |
| [A20](FEATURES.md?plain=1#L167) · Conversation roles | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A20) | — |
| [A21](FEATURES.md?plain=1#L168) · Word formation | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A21) | — |
| [A22](FEATURES.md?plain=1#L169) · Themed vocabulary | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A22) | — |
| [A23](FEATURES.md?plain=1#L170) · Content authoring | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A23) | — |
| [A24](FEATURES.md?plain=1#L171) · Progress and backup | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#A24) | — |

## Practice and dialogue · answers 4–8

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [D01](FEATURES.md?plain=1#L59) · Choices → recall | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D01) | — |
| [D02](FEATURES.md?plain=1#L60) · Automatic transition | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D02) | — |
| [D03](FEATURES.md?plain=1#L61) · Recall → dialogue | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#D03) | — |
| [D04](FEATURES.md?plain=1#L62) · Return to words | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D04) | — |
| [D05](FEATURES.md?plain=1#L63) · Adaptive pace | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D05) | — |
| [D06](FEATURES.md?plain=1#L64) · Level progression | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D06) | — |
| [D07](FEATURES.md?plain=1#L65) · Three levels | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D07) | — |
| [D08](FEATURES.md?plain=1#L66) · Replay variety | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D08) | — |
| [D09](FEATURES.md?plain=1#L67) · Branching | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D09) | — |
| [D10](FEATURES.md?plain=1#L68) · Weak vocabulary | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D10) | — |
| [D11](FEATURES.md?plain=1#L69) · Scenario progress | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D11) | — |
| [D12](FEATURES.md?plain=1#L70) · Reusable templates | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D12) | — |
| [D13](FEATURES.md?plain=1#L71) · Free replies | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#D13) | — |
| [D14](FEATURES.md?plain=1#L72) · Sentence credit | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#D14) | — |
| [D15](FEATURES.md?plain=1#L73) · Resume and browse | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D15) | — |
| [D16](FEATURES.md?plain=1#L74) · Coverage | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#D16) | — |

## Data and generation

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [M01](FEATURES.md?plain=1#L80) · Related categories | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#M01) | — |
| [M02](FEATURES.md?plain=1#L81) · Dialogue filters | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#M02) | — |
| [M03](FEATURES.md?plain=1#L82) · Generated scenarios | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#M03) | — |
| [M04](FEATURES.md?plain=1#L83) · Metadata coverage | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#M04) | — |
| [M05](FEATURES.md?plain=1#L84) · Meanings in context | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#M05) | — |

## Verbs · answers 1–3

| Feature | Delivery | Last automated check | Other evidence |
|---|---|---|---|
| [V01](FEATURES.md?plain=1#L39) · Recommendations | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V01) | — |
| [V02](FEATURES.md?plain=1#L40) · Trophy wall | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V02) | — |
| [V03](FEATURES.md?plain=1#L41) · Pronoun progress | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V03) | — |
| [V04](FEATURES.md?plain=1#L42) · Irregular verbs | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V04) | — |
| [V05](FEATURES.md?plain=1#L43) · Exceptions | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V05) | — |
| [V06](FEATURES.md?plain=1#L44) · Mixed drills | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V06) | — |
| [V07](FEATURES.md?plain=1#L45) · Table first | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V07) | — |
| [V08](FEATURES.md?plain=1#L46) · Spanish cues | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V08) | — |
| [V09](FEATURES.md?plain=1#L47) · French → Spanish | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V09) | — |
| [V10](FEATURES.md?plain=1#L48) · Skill transfer | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V10) | — |
| [V11](FEATURES.md?plain=1#L49) · Prerequisites | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V11) | — |
| [V12](FEATURES.md?plain=1#L50) · Return to dialogue | Live | [2026-12-26 · Pass](test-runs/2026-12-26T231752Z-full.md#V12) | — |
| [V13](FEATURES.md?plain=1#L51) · Sentence examples | Partial | [2026-12-26 · Examples passed](test-runs/2026-12-26T231752Z-full.md#V13) | — |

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
