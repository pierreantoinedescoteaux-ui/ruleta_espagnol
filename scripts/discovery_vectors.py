"""Cache only the public dictionary/course labels. The app never loads these vectors."""
from hashlib import sha256
import json
from pathlib import Path
import tempfile

from concept_pilot import E5, Embedder, ROOT, read


def labels(folder):
    return read(folder / "active.jsonl") + read(folder / "dictionary.jsonl")


def external(path):
    path = path.resolve()
    if path.is_relative_to(ROOT):
        raise ValueError("Choose a work folder outside the repository")
    return path


def comparison_label(row):
    # Keep disambiguators such as (fruit), but avoid grouping unrelated
    # headwords simply because they share a regional usage note.
    gloss = row["fr"]
    for suffix in (" (Colombie)", " (Espagne)"):
        gloss = gloss.removesuffix(suffix)
    return row["es"] + " / " + gloss


def embeddings(rows, model, directory):
    return encode_labels([comparison_label(row) for row in rows], model, directory)


def encode_labels(names, model, directory):
    import numpy as np
    folder = external(directory)
    folder.mkdir(parents=True, exist_ok=True)
    keys = list(dict.fromkeys(names))
    index = {k: i for i, k in enumerate(keys)}
    signature = sha256(json.dumps([E5, keys], ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    path = folder / (signature + ".npy")
    if not path.exists():
        encoder = Embedder(model)
        with tempfile.TemporaryDirectory(dir=folder) as scratch:
            tmp = Path(scratch) / "vectors.npy"
            matrix = np.lib.format.open_memmap(tmp, mode="w+", dtype="float32", shape=(len(keys), 384))
            for i in range(0, len(keys), 2048):
                chunk = keys[i:i+2048]
                matrix[i:i+len(chunk)] = encoder.encode(chunk)
                print("Encoded", i + len(chunk), "/", len(keys), flush=True)
            del matrix
            tmp.replace(path)
    vectors = np.load(path, mmap_mode="r", allow_pickle=False)
    if vectors.shape != (len(keys), 384) or not np.allclose(np.linalg.norm(vectors, axis=1), 1, atol=.001):
        raise ValueError("Invalid vector cache")
    return vectors[[index[name] for name in names]]


if __name__ == "__main__":
    import sys
    source, model, cache = map(Path, sys.argv[1:])
    print(embeddings(labels(source), model, cache).shape)
