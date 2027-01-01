# E · Goals, daily work and calendar

Own what is scheduled, what counts for a day, and what happens when dates or pace change. The learner should see the deadline, remaining workload and next real lesson at a glance.

## Principles

- Use the shared lesson identifier and the familiar artwork. Named units open the unit. Keep separate level assessments out of the daily lesson list. Opening a route earns nothing.
- Track the assigned day separately from the actual practice day. Early completion may earn tomorrow's badge without creating a practice streak for tomorrow. Show partial work. Keep estimates transparent and the deadline under learner control.
- Rebuild remaining work when a date changes. Preserve earned history and explain future changes. After completion offer advancing, free practice or stopping.

## Evidence and gaps

R227–229 cover the plan and calendar. R260 fixed a route where only the companion button reached the named unit. **R265 and UX25 are still open.** The 1.95.1 working branch removes daily challenges. One finished series in the assigned unit earns one plan slot. Check early work, overdue work, legacy credit and replay with tests/unit-plan.test.mjs and the plan_calendar mobile journey. This records attendance in practiceDays, with no claim of independent assessment. R262 covers the overnight transition.

## Dependencies

Simulate edits and early work now with sample lessons. B owns milestone and unit IDs, C describes demonstrated work, D owns evidence. F renders and tests the click and return path. G protects saved schedules. Hold a live change to what earns the day until the product rule for partial, completed and optional work is settled. Keep date fixes independent.

## Start here

[Plan history](../GOALS.md) · [Delivery blocks](../PRODUCT-PLAN.md) · [UI queue](../UI-BOARD.md) · [Trip plan](../../js/trip-plan.js) · [Days](../../js/plan-days.js) · [Calendar](../../js/plan-calendar.js)

Run `node --test tests/plan-days.test.mjs tests/plan-links.test.mjs tests/trip-plan.test.mjs`. Trace Home and a selected date through Back, completion, reload, moving the deadline halfway through, and a local month boundary. Check both dates and credit.
