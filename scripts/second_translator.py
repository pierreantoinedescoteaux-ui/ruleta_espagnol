"""Optional NLLB comparison for private, non-commercial research only."""

import argparse
from pathlib import Path
from time import perf_counter

from production_trial import verify
from sense_trial import CASES

FILES = {
    "onnx/decoder_model_merged_quantized.onnx": "dd66608c2a4194e78f95548fa0e64f24302303698c5b09fa8e1f9e16ec00676b",
    "onnx/encoder_model_quantized.onnx": "5cde664eacba07a62f198857ec6c06e09572b1ebb77c8137f1fa99ac604a3a28",
    "tokenizer.json": "8ac789ad7dabea44d41537822d48c516ba358374c51813e2cba78c006e150c94",
}


def benchmark(folder):
    import numpy as np
    import onnxruntime as rt
    from tokenizers import Tokenizer

    start = perf_counter()
    for fn, sha in FILES.items():
        verify(folder / fn, sha)
    tok = Tokenizer.from_file(str(folder / "tokenizer.json"))
    options = rt.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1

    def engine(name):
        return rt.InferenceSession(
            str(folder / "onnx" / (name + "_quantized.onnx")),
            options,
            providers=["CPUExecutionProvider"],
        )

    encoder = engine("encoder_model")
    decoder = engine("decoder_model_merged")
    tests = [
        (s + ending, expected) for s, a, b, x, y in CASES for ending, expected in [(x, a), (y, b)]
    ]
    rows = [
        [tok.token_to_id("spa_Latn")] + tok.encode(s, add_special_tokens=False).ids + [2]
        for s, _ in tests
    ]
    n = len(rows)
    width = max(map(len, rows))
    ids = np.array([row + [1] * (width - len(row)) for row in rows], dtype=np.int64)
    mask = (ids != 1).astype(np.int64)
    (hidden,) = encoder.run(None, dict(input_ids=ids, attention_mask=mask))
    state = {
        k.name: np.zeros((n, 16, 0, 64), np.float32)
        for k in decoder.get_inputs()
        if k.name.startswith("past_key_values")
    }
    step = np.tile(np.array([[2, tok.token_to_id("fra_Latn")]], dtype=np.int64), (n, 1))
    done = set()
    outputs = [[] for _ in rows]
    for i in range(48):
        logits, *past = decoder.run(
            None,
            dict(
                encoder_attention_mask=mask,
                input_ids=step,
                encoder_hidden_states=hidden,
                use_cache_branch=np.array([i > 0]),
                **state,
            ),
        )
        step = logits[:, -1].argmax(axis=1).reshape(n, 1).astype(np.int64)
        for j, x in enumerate(step[:, 0]):
            if x == 2:
                done.add(j)
            elif j not in done:
                outputs[j].append(int(x))
        if len(done) == n:
            break
        for name, value in zip(decoder.get_outputs()[1:], past, strict=True):
            if i == 0 or ".decoder." in name.name:
                state[name.name.replace("present.", "past_key_values.")] = value
    matches = 0
    for j, (s, expected) in enumerate(tests):
        text = tok.decode(outputs[j]).strip() if j in done else ""
        matches += text.casefold().startswith(expected.casefold() + " ")
        print(s, text)
    print("Expected initial phrase", matches, "of", n, "seconds", round(perf_counter() - start, 2))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    benchmark(p.parse_args().model)
