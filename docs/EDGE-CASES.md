# Boundary and recovery checks · 1.49.1 trial

The learner wants separate meanings of the same Spanish spelling to work from discovery through review, including the equivalent of 1.a, 1.b and 1.c. Edge checks are now a default across the product. Starting point and rollback revision `4c334b0`. Keep the installed release unchanged.

## Execution plan

1. Trace homonyms through dictionary lookup, private cards, typed and spoken exercises, dialogue roles, incidental credit, grading and backup. Scan the full source and compare three meanings of *mango* and two of *muñeca*. Exercise the opposite sense, unknown context, and spelling collisions.
2. Audit independent modules for lost progress, malformed data, mixed review, lower and upper thresholds, assisted retries and incorrect answers. Reproduce each failure in isolation before changing shared code.
3. Verify cross-screen behavior and recovery. Use a fresh mobile profile and a returning one, recheck existing links, data imports, navigation, offline use and scheduled review. Check for duplicate or missing learner evidence.
4. Preserve red/green evidence, run the full acceptance suite, repair and repeat failed paths. Record what can only be judged on a real phone or by the learner. No deployment.
