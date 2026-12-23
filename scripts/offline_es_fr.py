"""Local, pinned Spanish to French translator for private drafting experiments."""

import json
from pathlib import Path

from production_trial import verify

MODEL = "Xenova/opus-mt-es-fr"
REVISION = "3bef5f612825d503f6fb85e0527a1fe30f2578c2"
FILES = {
    "source.spm": "0807c7b3dabe387a083700920a4b406c7656db09922bf934c25c2fab24706c4d",
    "target.spm": "74ffc930c4af87e3bdec6dde479eb36f05152e1a657ec65dfb923baf4b5d27a9",
    "vocab.json": "00298f6b835a284fc55779eb3af674807e71984169682d5156ed92184b3b0f0a",
    "onnx/decoder_model_merged_quantized.onnx": "f6e43796a68566c95ab387277c223726ac988b307e875c239b340424eb057a92",
    "onnx/encoder_model_quantized.onnx": "f2c497ebe1c3eadb329b8f36b250e7f87f9a327f46615dc5637492702cd0d2af",
}
PAD = 74821


class Translator:
    def __init__(self, folder: Path):
        import onnxruntime as rt
        import sentencepiece as spm

        for fn, digest in FILES.items():
            verify(folder / fn, digest)
        self.vocab = json.loads((folder / "vocab.json").read_text())
        self.tokens = {v: k for k, v in self.vocab.items()}
        self.source = spm.SentencePieceProcessor(model_file=str(folder / "source.spm"))
        self.target = spm.SentencePieceProcessor(model_file=str(folder / "target.spm"))
        options = rt.SessionOptions()
        options.intra_op_num_threads = 2
        options.inter_op_num_threads = 1

        def session(name):
            return rt.InferenceSession(
                str(folder / "onnx" / (name + "_quantized.onnx")),
                options,
                providers=["CPUExecutionProvider"],
            )

        self.encoder = session("encoder_model")
        self.decoder = session("decoder_model_merged")

    def batch(self, seq):
        import numpy as np

        n = len(seq)
        size = max(map(len, seq))
        ids = np.array([x + [PAD] * (size - len(x)) for x in seq], dtype=np.int64)
        mask = (ids != PAD).astype(np.int64)
        (hidden,) = self.encoder.run(None, dict(input_ids=ids, attention_mask=mask))
        state = {
            k.name: np.zeros((n, 8, 0, 64), np.float32)
            for k in self.decoder.get_inputs()
            if k.name.startswith("past_key_values")
        }
        step = np.full((n, 1), PAD, np.int64)
        out = [[] for _ in seq]
        done = set()
        for i in range(min(50, size * 2 + 6)):
            logits, *past = self.decoder.run(
                None,
                dict(
                    encoder_attention_mask=mask,
                    input_ids=step,
                    encoder_hidden_states=hidden,
                    use_cache_branch=np.array([i > 0]),
                    **state,
                ),
            )
            step = logits[:, -1, :PAD].argmax(axis=1).reshape(n, 1).astype(np.int64)
            for j, value in enumerate(step[:, 0]):
                if not value:
                    done.add(j)
                elif j not in done:
                    out[j].append(self.tokens[value])
            if len(done) == n:
                break
            for name, value in zip(self.decoder.get_outputs()[1:], past, strict=True):
                if not i or ".decoder." in name.name:
                    state[name.name.replace("present.", "past_key_values.")] = value
        # Never present a truncated translation or unknown tokens as a complete result.
        return [
            self.target.decode(x).strip() if j in done and x and "<unk>" not in x else ""
            for j, x in enumerate(out)
        ]

    def translate(self, lines):
        encoded = {
            s: [self.vocab.get(p, 1) for p in self.source.encode(s, out_type=str)] + [0]
            for s in sorted(set(lines))
        }
        result = {s: "" for s, x in encoded.items() if not s.strip() or 1 in x or len(x) > 50}
        order = sorted((s for s in encoded if s not in result), key=lambda s: len(encoded[s]))
        for i in range(0, len(order), 32):
            batch = order[i : i + 32]
            result.update(zip(batch, self.batch([encoded[k] for k in batch]), strict=True))
        return result

    def conditional(self, requests):
        """Log probability of a marked French span given Spanish and the same French prefix."""
        import numpy as np

        result = [None] * len(requests)
        rows = []
        for i, (es, fr, left, right) in enumerate(requests):
            src = [self.vocab.get(p, 1) for p in self.source.encode(es, out_type=str)] + [0]
            parts = self.target.encode(fr, return_type="proto").pieces
            indices = [j for j, p in enumerate(parts) if p.begin < right and p.end > left]
            if not indices:
                continue
            tgt = [self.vocab.get(p.piece, 1) for p in parts[: indices[-1] + 1]]
            if 1 in src or 1 in tgt or max(len(src), len(tgt)) > 60:
                continue
            rows.append((i, src, tgt, indices[0]))
        rows.sort(key=lambda row: (len(row[2]), len(row[1])))
        for start in range(0, len(rows), 12):
            batch = rows[start : start + 12]

            def array(idx):
                size = max(len(r[idx]) for r in batch)
                return np.array([r[idx] + [PAD] * (size - len(r[idx])) for r in batch], dtype=np.int64)

            source, target = array(1), array(2)
            mask = (source != PAD).astype(np.int64)
            (hidden,) = self.encoder.run(None, dict(input_ids=source, attention_mask=mask))
            state = {
                k.name: np.zeros((len(batch), 8, 0, 64), np.float32)
                for k in self.decoder.get_inputs()
                if k.name.startswith("past_key_values")
            }
            shifted = np.roll(target, 1, axis=1)
            shifted[:, 0] = PAD
            (logits,) = self.decoder.run(
                ["logits"],
                dict(
                    encoder_attention_mask=mask,
                    input_ids=shifted,
                    encoder_hidden_states=hidden,
                    use_cache_branch=np.array([False]),
                    **state,
                ),
            )
            for j, (i, _, tgt, first) in enumerate(batch):
                score = 0.0
                for k in range(first, len(tgt)):
                    row = logits[j, k, :PAD]
                    centered = row - row.max()
                    score += float(centered[tgt[k]] - np.log(np.exp(centered).sum()))
                result[i] = score
        return result
