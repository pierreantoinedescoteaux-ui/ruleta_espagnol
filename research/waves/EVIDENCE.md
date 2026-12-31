# What we can build on

**Independent comparison after the original Wave 3 briefing** · [Four TUTOR studies at c5310b9](TUTOR-REVIEW.md). Core and Contexts already run together. Test both disclosure guards and stable retries before accepting any scheduler. The studies remain separate pinned inputs. The earlier table describes the bundled baseline.

**Baseline** — App aa4dee4747dcf163b8a9bc444f534cb70071691d (1.94.4). Combined research commit 0684d0a5a6ec0665ae0b20487ec8cbbc7b3f7334. The identical Build 2 evaluator is retained. All catalog stages, the examples in this file, earlier diagnostics and the six outside topics below have already been inspected. Do not reuse them as unseen proof.

| Study and GitHub commit | Reuse now | What limits it |
|---|---|---|
| [REUSE](../REUSE/TRANSFER-RESULTS.md) · ba0b2d89277e07900f4116c414638016ad2a7ef9 | Offline bilingual role proposals. 140 drafts survived two original expansions vs 62 lookup and 294 with trusted roles. The repaired replay yielded 218 vs 72 and 310. | Repaired results are exposed. Ambiguity and cost of editorial review remain open. |
| [COMPOSE](../COMPOSE/TRANSFER-RESULTS.md) · 66bd292dcad930950fbfd71c8f06dfd3a5fd3072 | [Offline workshop](../COMPOSE/Atelier.html), reusable French/Spanish tasks and second-turn clarification. 63 topics drafted and a separate reviewed path in 51. GF was actually tried. | Bounded interpretation. General spontaneous grading failed. Coverage and cheaper production remain different questions. |
| [TUTOR](../TUTOR/RESULTS-A.md) · 810b7c67bba36eed2510fa57f4ac7e0166fe5111 | Targeted repairs, rejoining the task, guided advancement and delayed attempts. [Replay](../TUTOR/REPLAY-A.md) includes 308 synthetic month-scale comparisons. | The single-request bridge resets state. No evidence yet about human retention or optimal progress speed. |

## Joined baseline rerun at the combined commit

Ran the real three adapters on all 2,520 entries in one checkout. The original diagnostic offers 14 public tasks, including deliberately unsupported controls. It runs seven answers for **one** clothing prompt and creates twelve histories from them. Counts below describe coverage. A candidate is a structurally distinct surface with the requested parts. This does not check that the sentence teaches the intended meaning.

| Discovery inputs | Scene requests | Role/item pairs with candidates in multiple contexts | Supported controls | Attempts passed to tutor through discovered facts |
|---|---:|---:|---:|---:|
| Without the external REUSE cache | 827 | 344 | 2 | 0 histories, missing boots task |
| With prepared corpus, dictionary and vector inputs | 1,304 | 528 | 12 | 12 histories, no diagnostic mismatches |

**Decision** — Test packaging a compact, permitted set of precomputed facts for offline use. Do not require the learner to install the research environment. Verify a newly added unit with and without those facts. Prove persistence beyond this one request. An offline benchmark with a prepared cache is a build-host result. An empty-cache failure here says nothing about an installed production app.

```sh
out=$(mktemp -d)
env -u REUSE_DATA -u REUSE_LIGHT python3 -B research/scale/transfer.py CONNECT --stage 63 --out "$out/local.json"
export REUSE_DATA="$out/cache" OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false
unset REUSE_LIGHT
bash research/REUSE/prepare.sh
"$REUSE_DATA/env/bin/python" -B research/scale/transfer.py CONNECT --stage 63 --out "$out/full.json"
```

Read [the installation notes](../REUSE/README.md) for network, version and rights requirements. Reuse the external build cache for identical evidence settings only. Keep each trace outside Git. For substitutions use `--reuse`, `--compose` and `--tutor` with pinned trusted worktree roots.

## External generator · evidence from local uploads

The supplied database matched all 2,520 original Spanish, French and topic triples. Replayed all 380 texts and conditions in rounds 2–4. Builder ratings on the same 50 word/level pairs counted 37 understandable with full data, 32 with partially hidden data and 4 with randomized links. A second AI reviewer agreed on 35 of 40 accept/reject decisions, with prior exposure to some examples. The original 82% vs 66% challenge rates shared only five word/level pairs. They cannot identify a treatment effect.

A local exploratory combination over wear, carry, eat and drink raised 351 existing matching role proposals to 366. Of 20 extra proposals, 15 matched, three disagreed, one was unclear and one could not render. All gains came from food and drinks. No extra matches on the 338 later entries. “Llevar el apellido” does not license physically carrying a surname.

**New CSV test** — Six topics, ten targets each, frozen before generation. Pottery, beekeeping, sailing, tailoring, astronomy and plumbing. One shuffled AI review with the French gloss visible. Missing outputs count against the denominator. No per-word repair or authored links. Short 43/60 acceptable (28 natural), complex 35/60 (9 natural), same-target complex randomized 6/60. 34/60 worked at both levels, seven were natural at both. 44/60 worked at least once. Different strings do not establish a new context. On a later diagnostic, 74 of 100 seeds chose encender or apagar for the sailing sense of la vela. French was stored but unused for disambiguation. Hornear and extraer la miel produced no text in the paired test.

**Cost and limits** — After a memory failure, a local cache and batching adjustment matched the original numerical operations on three synthetic sizes. No full unmodified comparison. The retry took 81 seconds after unpacking, about 4.55 GiB peak process memory, 0.81 MB compressed output and about 0.1 s to sample 180 requests. Installation and review excluded. No proof of automatic selection, human learning or correct French generation.

## Optional external input, independent of this checkout

This is a public repository. The source package has no explicit redistribution grant and includes third-party data, including noncommercial Jehle forms. No archives, output database or verb tables are published here. Keep the user's files local and outside Git. Check rights before product use. Without them, start immediately from the three bundled studies. Label any extra comparison unrun.

SHA-256 of the reviewed inputs:

```text
895a3050fecedec5eb16a1ae650d85dd356356fb1680dab852e2352778d83383  generative-spanish-1-code.zip
8381a9ccb123898e4e8cfc8aab31f5028a8c217adbc152f5181509881bec9ff8  generative-spanish-2-links-a.zip
de2e2f7ed52c32ed99217e76377b0a68e3b1a58b491787f564a3c63beead3733  generative-spanish-3-links-b.zip
```

- With file 1 alone, `python3 -B research/waves/claude_signals.py /path/to/generative-spanish-1-code.zip > /tmp/local-hints.jsonl` reads only the verified JSON. Tested on 1,431 noun rows. Join by exact Spanish and French labels, retain topic and provenance, keep multiple senses separate. A hint is never credit or a reason to reject a reply. Review a new package version separately.
- To build new units locally, extract all three together in a disposable directory, enter generative-spanish, verify `sha256sum -c SHA256SUMS` (48 entries), read build/README.md and SOURCES.md, review code, install pinned build/requirements.txt in an isolated Python 3.13 environment. Run `bash build/rerun.sh out new.csv` with es,topic,fr columns. For the earlier low-memory trial use the separate Ruleta-new-topics-audit.zip, which contains the frozen inputs, edits, review sheet and replay instructions. Generated data and local attachments are not guaranteed in another session.
