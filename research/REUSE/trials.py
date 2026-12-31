"""Optional negative-control replay. The entailment model is deliberately not a dependency."""

from sources import DATA
from signals import signals, clean
from collections import Counter
import json
import sys


def nli():
    from tokenizers import Tokenizer
    import onnxruntime as ort
    import numpy as np

    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 3
    m = ort.InferenceSession(
        str(DATA / "nli.onnx"), opt, providers=["CPUExecutionProvider"]
    )
    t = Tokenizer.from_file(str(DATA / "nli.json"))
    t.enable_padding(pad_id=0, pad_token="[PAD]")
    pairs = [
        (v, k)
        for k, items in [
            (
                "una bebida",
                "el agua|el waterpolo|el ojo|el café|la sopa|el vino tinto|el vaso",
            ),
            (
                "un medio de transporte",
                "el piloto|el tren|el autobús|la entrada del metro|la estación",
            ),
            ("un lugar", "el mapa|el jardín"),
            ("una prenda de vestir", "la chaqueta|la talla"),
            (
                "un alimento",
                "la papa|el alimento|el jardín|el tomate|el hambre|la mesa",
            ),
        ]
        for v in items.split("|")
    ]
    for pattern in [
        ("Hablamos de {}.", "Hablamos de {}."),
        ("Veo {}.", "Veo {}."),
        ("{}. ", "Es {}."),
    ]:
        enc = t.encode_batch(
            [(pattern[0].format(a), pattern[1].format(b)) for a, b in pairs]
        )
        ids = np.array([i.ids for i in enc], dtype=np.int64)
        mask = np.array([i.attention_mask for i in enc], dtype=np.int64)
        (out,) = m.run(None, dict(input_ids=ids, attention_mask=mask))
        p = np.exp(out)
        p /= p.sum(1, keepdims=True)
        print(
            pattern, [(pair[0], round(v.item(), 3)) for pair, v in zip(pairs, p[:, 0])]
        )


if __name__ == "__main__":
    if sys.argv[1] == "nli":
        nli()
    else:
        rows = list(map(json.loads, open(sys.argv[1])))
        pairs = [(clean(c["es"]), clean(c["fr"])) for c in rows if c["stage"] == 5]
        results = signals(pairs, True)
        print(Counter(v["qwen3"][0][0] for v in results.values() if "qwen3" in v))
