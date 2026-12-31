# D · Personal tutor and learner memory

Own how evidence changes learner state and what to ask next. A learner should be able to keep pressing Continue, learn new material and revisit it after a delay.

## Principles

- Apply an attempt once. Track what was supplied, recognized, recalled independently and demonstrated later. A related pattern can prompt a useful question. It cannot silently award mastery. Separate verb meaning, form and use.
- Keep the course bookmark. Honor chosen review or a chosen tense, then offer a way forward. Mix introduction, contrast, retrieval and transfer. Treat 60–80% as a rough guide for sustained comparable attempts. Never force errors.
- Separate novelty, support, challenge and pace. Prefer useful spaced recalls for difficult items. A string of immediate successes can reflect the tiny pool.

## Evidence and gaps

R195 and R249 cover credit. The [FSRS replay](../../scripts/research/revisit/README.md) found that translating Easy directly could defer the first review by about 54 days. A guarded adapter still left overdue items. R270, R274 and R277 need evidence across activities, ambiguous errors, learner histories and days. Simulations can find loops but cannot establish learning gains.

## Dependencies

Use synthetic histories and a fixed bank now. B supplies eligible targets. C reports attempted and supplied choices. Send C the next request, E a qualifying event and F a reason and return destination. Consult G before persistence or migration changes. Wait for reliable assessment before changing real scores. Wait for E's agreed completion policy before awarding plan credit.

## Start here

[Continue](../LEARNING-DESIGN.md#what-continue-means) · [Teaching loop](../ARCHITECTURE.md#learning-systems) · [Review](../../js/review.js) · [Word evidence](../../js/word-evidence.js) · [Verb grades](../../js/store.js) · [Next step](../../js/next-step.js)

Run `node --test tests/adaptive-review.test.mjs tests/verb-credit.test.mjs tests/repair-retention.test.mjs`. Replay a quick learner, an assisted correction, a long break, an explicit review, duplicate submission and undo.
