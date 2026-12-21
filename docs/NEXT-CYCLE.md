# Rules, faster learning and conversations

Planning checkpoint after Rituales 1.29. The current app remains available. Start from the latest reviewed branch and keep its commit as the rollback point. [Decisions and controls](PACE-AND-RULES.md) · [Rule atlas](RULE-ATLAS.md) · [Contrast inventory](CONTRASTS.md) · [Conversation design](DIALOGUE-DESIGN.md).

## One delivery in four autonomous rounds

| Round | Shared work and parallel work | Evidence required before moving on |
|---|---|---|
| 1 · Establish the data and expand thin topics | Freeze stable sense links, capability checks and versioned evidence format first. In parallel, source and review additions to colors and useful time expressions. Build a small balanced fixture of patterns, exceptions and ambiguous words. | Run the gap report, compare old and new coverage, and check a prior save, personal card, sparse group and new derived form. The old four-color group remains a small-deck fixture. No new word lowers an earned level. |
| 2 · Teach and transfer rules | Prioritize one shared lesson and assessment path. Pilot -mente, -ité → -idad, -tion → -ción, action nouns and llevar with duration. In parallel, implement the speed control and retryable placement using the evidence contract. | Each pilot has a model, a different guided example, at least two held-out bases or contexts and one boundary case. Check unfamiliar words, assistance, retries, accents, speech fallback, limited supply and a group without Dialogue. A learned pattern can suggest a verified relative in another mode. |
| 3 · Differentiate and converse | Use the same rule references for contextual decisions. Begin with identity, location and existence, requesting vs asking, and reason vs purpose. Independently run the new conversation selector on S02 hiking, then X03 meeting people with an optional X08 invitation branch. Update the shared logic between trials. | Test 3–4 meaningful alternatives or short production, never artificial filler. Verify evidence stays separate. Sample both speakers, short exits, refusal, topic drift and return. Rerun Gym, Café, Bus and the older exchange packs. Show new usable words and exercised intentions per trial. |
| 4 · Integrate and challenge | A fresh simulated learner tries three tasks without instructions. Test new and returning profiles, personal vocabulary, search, Mémoire, reminders, rewards and offline upgrade. Review language separately from technical QA. | Demonstrate a familiar group skipped with weak words retained, genuinely faster new-word intake, and correct use of a rule on a fresh example. Record failures, corrections and retests. Run one full integration suite, then share a stable preview, branch and concise progress delta. |

Use a fifth round only if cross-topic or learner tests expose a repeatable failure. Keep fixes inside the current delivery. Each round uses narrow regression checks and a local recovery point. Capture the current round, evidence, unresolved issue and next command in RESUME before a pause. One coordinator approves shared data, reviews language and merges. Agents can independently check sources, curate disjoint fixtures or try the integrated experience. Reuse script output and pass changed IDs only. No full history or duplicate checkouts needed for research.

## Data that survives new content

- **Sense.** Preserve existing identifiers and aliases. Some IDs currently derive from the bilingual pair. Migrate explicitly before changing either label. A spelling match only creates a possible link. Use meaning, part of speech, register and provenance to confirm it. Keep optional English separate. No automatic upload of private entries.
- **Relationship.** Link two sense IDs with direction, pattern, requested meaning, applicable form, evidence, restrictions and review status. The reverse direction needs its own unambiguous cue. *Grabar* can lead to a recording or a device. Do not copy the source word's proficiency onto a derived word.
- **Practice.** A usable bilingual meaning supports introduction and recall. A quiz needs distinct alternatives. Timed Sprint keeps its recall prerequisite. Translated sentences, conjugations, rule practice and dialogue each need their own validated inputs. Unknown metadata stays unknown. Test every new shared behavior on a small group, a broader topic and cross-topic review.
- **Rule.** Record explanation, type, enabling conditions, models, transfer examples, disconfirming examples and trusted references. A productive pattern can license a transformation within its scope. A lexical resemblance can suggest an attested pair. A context contrast needs a discriminating cue. Store accepted variants separately from errors.
- **Evidence.** Separate self-assessment, assisted recognition, unaided recall, rule transfer to a different base, and later retention. Measure first attempts, distinct bases and days. Credit a speech transcript for meaning where appropriate. Do not use it as proof of spelling. Ignore cancelled input and unresolved recognition. A background mistake cannot veto the main skill.

## Avoid dependence on shortcuts

Model the pattern, hide the cue, change the base and later change the context. Mix old and new rules after individual practice. Revisit both a regular case and a misleading one after a delay. If the learner overgeneralizes, contrast two examples and offer a fresh application. A possible answer may be wrong for the meaning without being a nonexistent word. Track this separately. Reopen the rule with the book at any point. Keep vocabulary practice available by itself.

For a first proposal, qualify a related sense after independent success on the base and transfer to two distinct examples of the rule. Rank reviewed pairs already in the target context first. Introduce at most one new relative per ten prompts inside the chosen intake budget. In a narrow category, use outside words as optional support only. Let the learner opt into an expanded pool. A new relationship must never silently mark a word known.

## Recurring editorial review

Run `node scripts/content-gaps.mjs` for counts and `node scripts/content-gaps.mjs --json` for individual project cards and views. Compare two revisions on stable IDs. This script reads only the built-in catalog. It shares search-view counting with `scripts/audit-generator.mjs`. Some metadata comes from defaults. The report checks for missing inputs, not linguistic quality.

At 62ea107 the audit saw 571 senses, 155 overlapping search views, 60 views below five items, 42 with just one example per target and 14 with dialogue. Every view had sentence targets. 352 senses lacked optional English. Counts overlap. A complete small set such as subject pronouns needs no padding. Track contextual suitability separately from count.

The scheduled reviewer should inspect the current development line, prioritize regressions, then one useful enrichment batch. Check gaps against the original sources, prioritize missing practice inputs and then improve thin high-value groups. Keep eligibility independent of optional fields. Use the [content workflow](TOPIC-WORKFLOW.md) for expansions. Review changed topics individually. Skip personal data, inferred labels without evidence and unrelated cleanup. Safe changes go through a separate review branch with tests. Preserve the base and public release. If blocked, record the exact missing evidence and proceed to another eligible item. Report only new findings, tested changes or a blocker. A schedule cannot guarantee every inference will be resolvable.

## Remaining product choices

Proposed defaults pending the learner's reply. The approved choices in the [brief](PACE-AND-RULES.md) stand.

1. Place **Règles** directly on the home screen as well as in Lexique, or keep it in Lexique with contextual entry points only.
2. Start with a practical mix of formation and grammar patterns, or concentrate first on French bridges and word families.
3. For a close two-way contrast, offer three complete situations to match or a short spoken response. Avoid a weak third distractor.
4. Let a free conversation follow a side topic to a natural ending. During a structured exercise offer one optional return to an unfinished goal. Alternatively use the same open behavior everywhere.
