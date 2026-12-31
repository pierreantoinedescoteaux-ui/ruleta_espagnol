# Independent reference authoring

The author was a single bilingual AI agent with access to the task brief and `intentions.psv` only. These are original synthetic translations. No generator, comparison results or external sources were consulted.

## Measured elapsed time

The first `date +%s` reading was 1798699941, immediately before reading the intentions. Each family ended with a fresh reading after its rows were written. Times include reading, thinking and file operations, at one-second resolution.

| Family | Rows | End (Unix seconds) | Elapsed seconds |
|---|---:|---:|---:|
| p | 6 | 1798699951 | 10 |
| g | 6 | 1798699957 | 6 |
| m | 6 | 1798699966 | 9 |
| x | 6 | 1798699974 | 8 |
| d | 6 | 1798699983 | 9 |
| c | 4 | 1798699991 | 8 |
| Review | 34 checked | 1798699998 | 7 |

Drafting took 50 seconds and review took 7 seconds. This is one agent run. It does not estimate human authoring time or financial cost.

## Corrections and checks

- During the m interval, revised the g3 alternative to put *ayer* on the experience of liking the concerts. *Los conciertos de ayer* dated the concerts themselves.
- During the d interval, removed *ir a* from the x5 alternative. Going out dancing would have added information.
- Checked the completed draft against the intentions. All 34 IDs occur in order with four nonempty fields and distinct alternatives.

## Interpretation and limitations

- **d1, d2, d3, d4, d5, d6** each have an alternative using *llevar* + duration + gerund. This preserves the ongoing meaning while bypassing *desde hace*. The d4 model uses *estoy esperando* for a wait in progress.
- Other alternatives retain the requested construction. Some emphasize the speaker or experiencer, or move a time expression. They are illustrative, not an exhaustive list of acceptable answers.
- The French clothing cues sometimes use possessives where Spanish naturally uses the definite article. In p6 the singular hat is distributive. In c3 *j’aime ça* allows liking the fruit or eating it. A bare *me gusta* leaves the referent implicit.
- Context and openings are supplied by the intentions. The responses alone cannot enforce a particular translation or remove all ambiguity. The Colombian Spanish judgments have no human validation in this pass.

Notes completed at Unix second 1798700013. Including documentation, the run took 72 seconds.
