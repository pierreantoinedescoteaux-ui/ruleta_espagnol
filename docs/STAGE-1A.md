# Ruleta Stage 1A · agreed exchange formats v1.1

Approved for local implementation with the seven amendments below. Based on Ruleta main `aa4dee4` and the `prueba` scene and reader conventions. Examples below describe expected behavior. They are not checker results or new production data.

## 1. Skill dictionary

Use `skills[id] = {name, rule}` with short French text. A key is one decision the learner can reuse across topics. Codex resolves existing labels and lesson text. Claude can supply additions and corrections. A situation lists only decisions that can actually be observed in its reply.

```json
{
  "object": {"name":"Choisir lo, la, los ou las","rule":"Reprends le genre et le nombre du nom espagnol. El mapa devient lo."},
  "infinitive": {"name":"Placer le pronom","rule":"Avec ir a + infinitif, place le pronom avant ir ou attache-le à l’infinitif. Lo voy a guardar ou voy a guardarlo."},
  "mente": {"name":"Former un adverbe","rule":"Pour rápido, pars du féminin rápida et ajoute -mente. Tu obtiens rápidamente."}
}
```

| Decision | Keys and status |
|---|---|
| Agreement and direct objects | Existing `js/grammar-context.js` keys `agreement` for adjective agreement, `object` for direct object selection and `infinitive` for placement with an infinitive. Avoid overloading the last key for other placement rules. |
| If a gustar turn appears | Existing `gustar-number` for gusta/gustan, `gustar` for the experiencer and `gustar-past` for the tense contrast. Map by meaning. |
| Word formation and French clues | Reuse `js/rule-data.js` lesson IDs `mente`, `idad` and `cion`. Their registration as shared usage decisions is new. Retain existing item records such as `mente-rapido`. |
| Regular endings | Use `ending-{ar,er,ir}-{tense}-{f}`, e.g. `ending-ir-pres-1`. Turn metadata `verb: {inf:"abrir", tense:"pres", f:1}` uses `js/verbs.js`. Positions 0–4 mean yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes. Use only regular forms. No inferred verb meaning or whole-tense credit. |
| English clues and false friends | Use `en-ant-ante`, `en-ent-ente` for checked pairs only. Use contrast keys `trap-fr-entendre` (hear vs understand) and `trap-en-actual` (real vs current). Never apply an ending guess universally. |

For a differently named checker skill, supply the mapping once. Codex validates keys and registers agreed additions in Ruleta. An unmapped key cannot grant or remove progress.

## 2. Situation and answer key

One situation contains one or more turns in order. Use `{id, topic, turns}`. Pick stable IDs, including for changed variants. The agreed catalog titles are `Dans les transports`, `Au marché` and `Course à pied`.

```json
{
  "id":"transport-map",
  "topic":"Dans les transports",
  "turns":[{
    "id":"transport-map-store",
    "ask":"Bajamos en la próxima estación. ¿Qué vas a hacer con el mapa?",
    "askFr":"On descend à la prochaine station. Que vas-tu faire de la carte ?",
    "cue":"Dis que tu vas la ranger.",
    "model":"Voy a guardarlo.",
    "focus":"el mapa",
    "tests":["object","infinitive"],
    "supplied":[],
    "required":["speaker stores the map","planned action"],
    "alternatives":[
      {"es":"Lo voy a guardar.","avoids":[]},
      {"es":"Voy a guardar el mapa.","avoids":["object","infinitive"]}
    ]
  }]
}
```

- `ask` is the Spanish partner line, `askFr` its matching French translation, `cue` the French reply intention and `model` a valid Spanish reply. Keep the key hidden during independent attempts. `focus` is the word or referent being varied. The same skill with a different focus and topic makes a useful return.
- `tests` lists skills to judge separately. `supplied` lists tested decisions already given away by the exercise. `required` describes facts to preserve, in a form the checker can use. `alternatives` illustrates valid routes and omissions. Neither list requires a general meaning parser. Keep existing `boxes`, match rules, private answer fields and other reader data as needed. Claude's checker owns matching. Codex does not implement a second matcher.
- Optional `transfer` links a known base or a prior-language clue to a candidate. For example, on a `mente` turn use the following metadata. The French or English source uses `lang` and `from` with a string for a prior-language clue. Use explicit catalog references for Spanish. Omit ambiguous links. Codex resolves catalog IDs or exact [es, fr] pairs via `js/stars.js` `keyFor`.

```json
{"transfer":[
  {"skill":"mente","lang":"es","from":["rápido","rapide"],"to":["rápidamente","rapidement"]}
]}
```

Known base plus useful rule, or a relevant familiar language, can justify a quick unaided try. Label this “probably easy, not yet shown” separately from measured proficiency. A false friend blocks the shortcut for that sense. Never infer language knowledge from the interface alone. Preserve both existing rapidement cards and their histories. An ordinary sentence can show an adverb in context without showing that the learner can form a new one.

## 3. Checker result

Claude supplies a standalone offline ES module. Agreed call `read(turn, text, {help: []})`. The third argument is optional. Codex can adapt an existing two-argument reader and combine the effective help list locally. No user state or network inside the reader.

Example reply for the map turn is `Voy a guardarla.`

```json
{
  "status":"read",
  "message":"met",
  "skills":{"object":"miss","infinitive":"ok"},
  "help":[],
  "errors":[{"skill":"object","said":"la","right":"lo","why":"Mapa est masculin en espagnol.","start":13,"end":15}]
}
```

- Keep `status` as `read`, `unsure` or `empty`. Add `message` as `met`, `changed` or `unknown` for the intended facts. Here the map is unambiguous and the ending is wrong. Correct just that part. A changed fact cannot earn success for the intended message. Missing or uncertain evidence never becomes a mistake or a pass by default.
- Each tested skill takes `ok` (shown), `miss` (clear error), `other` (valid route avoiding the skill) or `check` (uncertain). A missing verdict is `check`. Keep native `fixes`, `checks` and `notes` where useful. For precise corrections supply a skill, what was said, the correction and a short French reason. Optional offsets are JS UTF-16 indices into the original text, end excluded. Omit unreliable offsets.
- `help` lists assisted skill IDs. Union built-in `supplied`, actual hints or choices that revealed the decision, and checker help. An assisted success is guided evidence only. A revealed model supplies all its tested answers. Aided misses can receive feedback without recording an unaided failure. An accepted alternative that avoids a skill gets no penalty and no credit for it. Unknown or empty replies get no automatic score. When meaning changes or is uncertain, withhold unsupported credit and request clarification where useful.

| Reply or condition | Message | object | infinitive |
|---|---|---|---|
| Lo voy a guardar. | met | ok | ok |
| Voy a guardarlo. after a hint giving only lo | met | ok with help | ok if independently placed |
| Voy a guardar el mapa. | met | other | other |
| Voy a guardarla. | met with a correction | miss | ok |
| No voy a guardarlo. | changed | withhold credit | withhold credit |

## Integration and acceptance

1. Codex alone edits Ruleta and Continuer. Extend `st.ruleProgress.uses` through `js/grammar-memory.js` and its existing validation and backup path. Preserve prior word, lesson and verb progress. Record each supported decision once per submitted attempt, never on rendering, restoring or replaying the same submission. No second history or stored learner replies.
2. Claude owns bilingual situations, keys and the checker on a separate branch. After agreement, send a revision and import paths for the bundle. Codex integrates. Different tasks can teach a word transformation, contrast agreement, or ask for a contextual reply using the same decisions.
3. Claude independently checks the integrated learner journey. Continuer skips demonstrated material, teaches proactively, asks for a new instance, repairs the exact error, resumes the exchange and revisits the decision later with another word in an unrelated topic. Check assisted, avoided and uncertain answers, old profiles, offline use, restoration and a second practice entry point. Require visible variety across three topics before widening in 1B. No publication or deployment.

### Seven agreed amendments

1. `ending-…` is an exchange identifier only. Write the corresponding form with `grade` and `itemKey` in `js/store.js`. Read its shared ending through `js/verb-progress.js`. Never copy it into `ruleProgress.uses`.
2. Aided success and aided error both count as guided practice. Preserve the earlier weakness flag, independent accuracy and strength.
3. `pronoun-before` is placement with a finite verb. Keep `infinitive` for the infinitive construction. Use `article` for el mapa, `agreement` for adjective agreement and `object` for direct object selection.
4. Register `mente`, `idad`, `cion` and `pronoun-before` before recording uses.
5. Only a new adverb can demonstrate forming it. Consult the two catalog senses, prior rule items, self-marked knowledge and previously displayed examples. Store the authored adverb in the existing rule record. Do not infer a language from the interface or award credit on a prediction.
6. For changed or unknown meaning set every tested skill to `check`. Optional `facts` entries carry `said` and `right`. Correcting the facts never grades the unrelated skills.
7. Errors with `skill: null` are feedback only. An omitted accent in rápidamente gets a note with `ok`.

### Private offline build with checker 1a.2 and situations v2

- Enter with **Continuer en contexte** from Accueil or Règles, even with another round paused. A scheduled trip keeps its primary action, with context one tap away. Choices, hints, typed replies and short rule explanations use the existing practice dialog. Choose shortcuts on the first turn or under **Langues que je connais**.
- `js/transfer-evidence.js` supplies predictions to both Mes mots and the next exercise. `js/transfer-lessons.js` reuses reviewed clozes, word-building items and regular present-tense verb frames. `js/transfer-path.js` selects tasks and schedules repairs and delayed returns. Its settings cursor stores identifiers and dates, never raw replies. `js/transfer-result.js` routes evidence to the existing records.
- `js/stage-situations.js` exports the unchanged parsed content of the Stage 1A JSON. The packager checks the module against `content/stage-1a/situations.json`. The final bundle preserves the original IDs and skill lists. See `content/stage-1a/CHANGES.md` for the revisions. Keep the four frozen modules in `checker/` together. The offline archive excludes authoring files and checker tests. The worker runs the offline analysis in the browser with the same local reader available as a fallback.
- The six teaching scenes include 32 turns in Course à pied, Dans les transports and Au marché. Another 25 single-turn scenes are eligible only for delayed checks after at least two calendar days and a change of topic. The scheduler picks relevant returns from this pool. It does not guarantee that every learner will see all of them. Short exercises draw on 100 available prompts, including 40 from existing regular present-tense frames. The content also includes optional variants and probes. They are not added to the 57 checked turns.

### Private learner retest · 1a.2-r1

- Keep the conversation cursor separate from the last unit or round. Access the same next turn after answering in Au marché, including when a saved rule session predates 1.94. The conversation shows earlier lines and supports an authored bilingual `react` after a message gets through. Local acknowledgements are a fallback until revised situations arrive. On reload only reviewed references can be reconstructed. Free text stays in memory.
- Use one successful independent regular ending as a reason to skip another blank with that ending. Related patterns can shorten the introduction but never create a verb record. Preserve a weak result over predictions. Known forms and earlier rule work inform the next attempt.
- Complete the six linked scenes, then continue into the existing guided dialogues with their own progress, including paused exchanges. Extra isolated work is bounded and delayed returns still take priority. The existing variants sometimes change the actual skill, such as the verb person, so they cannot safely inherit every grade from the base turn.
- Comprehension choices retain guided evidence without suggesting help was requested. A missing fact allows a retry. An unrelated reply with no matching content should remain uncertain. An overlap check cannot judge every paraphrase. Corrections wait for a tap.
- A synthetic replay with model answers reached the end of the six scenes after 36 submissions from fresh and 34 with the supplied expert profile, including 32 conversation turns each. The expert profile started in conversation with no standalone principle screens. This measures routing and pacing only. Recheck natural reactions and unfamiliar replies separately with the next checker and situation bundle.

### Verified and remaining work

- For 1a.2, 33 focused tests passed across transfer, verb progress and offline caching. The seven bundled checker suites matched all 825 expected results, including permitted uncertain outcomes. The earlier 1a.1 build passed a broader selection of 114 tests. `tests/transfer-scenes.test.mjs` uses the shipped content and reader. All 57 models and 220 complete alternatives were accepted. The other 42 listed alternatives request completion. Neither those nor the 12 listed changes of meaning write grades. The checker returned feedback on all 131 labelled mistakes. These are checks against supplied examples, with no independent estimate of quality on novel answers.
- A simulated journey completed all six teaching scenes without using delayed turns early. An earlier long simulation found a same-day loop, now covered by a regression. Aided results, omitted skills, unknown replies, corrections outside the target and separate grades for two verbs have dedicated checks.
- `python3 -B scripts/check_transfer.py` uses a disposable Chromium profile and the offline worker. It verifies a first lesson, an accent note, a real partner reply, targeted correction, a guided repair, return after reload, a comprehension choice, completion of a partial reply and a narrow viewport.
- Keep independent acceptance and language review separate. Before a live release, review Colombian usage, real learner responses, physical-device behavior and the combined release checks. No deployment or public push authorized.

### Release · 1.95.0

The 1a.3 checker and v3 situations replace the private build. The live account and backup settings are retained. No local test account, launcher or test profile ships. Keep the offline inventory in sync with the four checker modules and the situation data. Run the checker tests and content check described in TESTING.md.

When a principle is visible, its answer is guided. Other tested decisions remain independent unless helped. After the initial scenes, Continuer chooses unseen dialogues across topics before repeats, with a separate replay action. A deliberate unit exercise keeps its original local practice options. The welcome card gives Continuer the full content width. Additional explanations on first use are deferred.

The rollback point is ruleta-v1.94.4-pre-stage-1a. Revert the candidate code commit on top of main, validate the earlier app with the current saved profile, and publish through the same Pages origin. Do not clear storage or restore an earlier backup to roll back the code.

### Release checks and recovery

- Run the mobile `claves` journey. Require exactly the three named rule groups and one separate continuation. Open the continuation and check the adverb prompt, then exercise all the original rule paths. The previous count included every button using the same style.
- On the live baseline and candidate, `scripts/check_cloudflare.py` originally tried to click the hidden, disabled Google button offline. Both timed out at that click. The account journey now verifies the offline message, zero automatic requests, the return of the control on reconnect and a failed Google script request after a real tap. Retry and run the backup, restore, conflict and account isolation checks. Run the installed and full-capacity cases too. Use only the loopback Worker and synthetic identities.
- Use one origin and a disposable installed browser profile. Exercise the tagged release, upgrade, add progress offline, reconnect and restore onto a second device. Serve the tagged files again. Open `update.html` using the original browser profile. Require the expected version, full offline verification and a cold offline reopen. Compare the original and added progress, including the new rule record and conversation position. Save again on the old app and restore onto a clean device. A timeout waiting for a Settings label is inconclusive.
- During the local dry run, the server assigned two worker files the same Last-Modified timestamp. It then answered Chrome’s conditional request with HTTP 304 despite the changed content. Republishing the same bytes with a fresh date returned 200. When testing, give the archived files the new publication date on each transition. Require the actual installed version, offline reboot and progress comparison, not just a successful network request.
- To undo this entire release from its original main tip, revert the release commits together, newest first, including the evidence, checks and app. Verify that the resulting tree matches `ruleta-v1.94.4-pre-stage-1a` before publishing a new commit on the same Pages origin. If later releases have landed, reassess changes separately. Keep the database and device storage intact.
