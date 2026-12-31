# Rebuild from public data

`WORK` is any folder outside the repository. Python 3 with the versions in `requirements.txt`, Node 20+, [Ollama](https://ollama.com)
with `gemma3:4b`. Run the steps one at a time: the model slows about tenfold when anything else uses the processor.

| Put in `WORK/dl/` | From |
|---|---|
| `spa.tsv.bz2`, `fra.tsv.bz2`, `links.bz2` | downloads.tatoeba.org, per-language sentences (spa, fra) and spa-fra links |
| `os.es`, `os.fr` | OPUS OpenSubtitles v2018, es-fr, Moses format |
| `1.0/data/*.jsonl` | Amazon MASSIVE 1.0 |
| `wv_fr.txt`, `wv_en.txt` | raw wikitext of French Wikivoyage *Guide linguistique espagnol* and English *Spanish phrasebook* |
| `unimorph.tsv` | github.com/unimorph/spa |
| `es-en.txt`, `es-fr.txt` | MUSE dictionaries, dl.fbaipublicfiles.com/arrival/dictionaries |
| `ELELex.tsv` | cental.uclouvain.be/cefrlex (baseline only) |
| `duo.csv` | Duolingo spaced repetition traces, Harvard Dataverse (only for `effort.py`) |

```sh
python build/corpus.py WORK && python build/knowledge.py WORK          # sentences, then items per sentence
node build/course.mjs > WORK/course.json                               # the current course, read only
python build/space.py WORK develop.csv challenge.csv retest.csv && python build/forms.py WORK
python build/retrieve.py WORK topics.json 2500 phrase                  # mine subtitles for each interest
python build/imagine.py WORK topics.json s:,v:                         # test interests, twice 40 sentences
python build/imagine.py WORK topics.json t: one                        # inventory topics, 40 sentences
python build/extra.py WORK && python build/merge.py WORK
python bench.py WORK first                                             # development comparison
python bench.py WORK final test                                        # held-out comparison, now opened
python build/judge_embed.py WORK; python speaker.py WORK test 200      # the two other judges
python build/effort.py WORK                                            # real learners
python build/pack.py WORK pack.json.gz && node --test engine.test.mjs
```

Other experiments: `bench.py WORK interest | interest2 | profiles | reach | course | robust | small | general | oracle`, `bridges.py WORK`.
Files in `results/` starting with `dev_` were produced before `merge.py` existed. The three vocabulary CSVs are not in this folder.
