# Replaying the private 5,000-word comparison

See [results, decisions and limits](SCALE-TRIAL.md). This is an editor experiment. Run from the feature checkout using Python 3.12 and Node. Keep data, caches and responses outside the repository. Do not bypass failed source hashes. A new snapshot requires a new baseline.

1. Follow [source setup](PRODUCTION-TRIAL.md#how-to-repeat-the-experiment) including the original WordNet archive and the pinned Tatoeba snapshot. Reuse the same private `$dir` and `$sources`. Get [ELELex](BULK-TRIAL.md#repeat-without-model-calls) if needed.
2. Use a disposable environment. The first run downloads model files only. We used [OPUS-MT converted for ONNX](https://huggingface.co/Xenova/opus-mt-es-fr/tree/3bef5f612825d503f6fb85e0527a1fe30f2578c2). The script validates pinned hashes before loading them.

```sh
work=$(mktemp -d)
python3 -m venv "$work/env"
py="$work/env/bin/python"
"$py" -m pip install numpy==2.5.5 onnxruntime==1.32.0 sentencepiece==0.2.3 simplemma==2.0.0
mkdir -p "$work/mt/onnx"
model=https://huggingface.co/Xenova/opus-mt-es-fr/resolve/3bef5f612825d503f6fb85e0527a1fe30f2578c2
for f in source.spm target.spm vocab.json onnx/encoder_model_quantized.onnx onnx/decoder_model_merged_quantized.onnx
do
  curl -fsSL "$model/$f" -o "$work/mt/$f"
done
python3 -B tests/production_trial_test.py
"$py" -B scripts/scale_trial.py "$sources/ELELex.tsv" "$sources" "$dir" --model "$work/mt" --out "$work/mt.json"
for run in first repeat
do
  "$py" -B scripts/scale_trial.py "$sources/ELELex.tsv" "$sources" "$dir" --cache "$work/mt.json" --out "$work/$run"
done
cmp "$work/first/proposals.jsonl" "$work/repeat/proposals.jsonl"
queue="$work/first/proposals.jsonl"
"$py" -B scripts/align_trial.py "$work/mt" "$queue" "$work/review.jsonl"
"$py" -B scripts/definition_trial.py "$dir" "$queue" "$work/definitions.jsonl"
"$py" -B scripts/sense_trial.py "$work/mt"
```

The ordered target list had digest `f9b7d89e3c4791dbddff09e7556a014779fde24181628507d85f7252ff3f7e37`. The full compiled draft hash was `7e20952056e756d44c63a86936f129966a36c9c3f83d14c685a3d2e190f47ab7`. Compare the same catalog and cached translations. Different quantization or runtime versions can change outputs. The first 1,000 targets are assessed independently to preserve the prior comparison. Adding another 4,000 can introduce new prompt collisions.

On the test CPU, local preparation took 263 seconds, including 66 seconds for headings, 154 for example sentences and 30 for the historical comparison. Reading the cache and exercising both import paths took about 17–22 seconds when lightly loaded. The additional alignment pass took 48 seconds. Excludes downloads, development, editorial review, optional services and parallel workloads. No hosted LLM or translation API is needed for the bulk pass. Local neural inference does use compute.

## Optional comparisons

**Research only.** The second model is [NLLB-200 distilled 600M](https://huggingface.co/facebook/nllb-200-distilled-600M) with noncommercial terms and research scope. Keep it separate from the product.

```sh
"$py" -m pip install tokenizers==0.22.2
mkdir -p "$work/nllb/onnx"
model=https://huggingface.co/Xenova/nllb-200-distilled-600M/resolve/261c31d1a5732c67cdd16d80e8d6088507c7ccea
for f in tokenizer.json onnx/encoder_model_quantized.onnx onnx/decoder_model_merged_quantized.onnx
do
  curl -fsSL "$model/$f" -o "$work/nllb/$f"
done
"$py" -B scripts/second_translator.py "$work/nllb"
```

**Public API.** `python3 -B scripts/translation_probe.py "$work/service"` sends only the 24 fixed, project-authored examples to MyMemory. Reuse the same cache to avoid further requests. The script stops on an error or quota limit. Responses can change. Do not substitute private or licensed content. Consult service terms before production use.

**Review sample.** Sort the direct and machine-translated proposals separately by SHA-256 of `audit5-v1:` plus the Spanish heading. Inspect the first 20 in each group marked `review first`. For the later category review, use `final-review:` and 12 per group before the newly added example warnings. Inspect examples in full, including words surrounding the target. Preserve any new failure as a small independent regression. The anonymous simulations used a mixed 18-item set including the car jack and both meanings of *banco*. No simulator writes grades.
