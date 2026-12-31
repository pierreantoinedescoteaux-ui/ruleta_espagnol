"""Optional authoring sources. No runtime lookup or catalog-specific weights."""

from collections import defaultdict, Counter
from functools import lru_cache
import os
import re
from pathlib import Path
from zipfile import ZipFile

DATA = Path(os.environ["REUSE_DATA"]) if os.environ.get("REUSE_DATA") else None

# WordNet 3.0 noun ancestors, most specific applicable affordance first.
ROOTS = {
    "rainGear": "04507155",
    "boots": "02872752",
    "warm": "03057021 03441112 04049405",
    "wearable": "03051540 03380867 03381126 03597469",
    "beverage": "07881800 07935504 14845743",
    "edible": "00021265 07557434 07705931 07707451",
    "transport": "04524313 04019101 02834778 03757138 04530566",
    "guide": "03720163",
    "text": "06267145 04217882 06793426 06410904 02870092 03217458 06470073 06492939 06788785 06627006 06558678 06253690 06279326 06504462 06508816 06589574 06746580 06268096 06623614",
    "portable": "04447443 04571292 03084204 03777754 04183516 04253437 03489162 03241496 03438257 03265032 03832673 04381994 04516672 02773037 02773838 02774152 02876657 03613294 04608567 06258852 03985232 02992529 04459362 03739693 04571088",
    "site": "03933529 03638321 04157320 03313333 02913152 03953020 04105893 02914991 03315023 04602044 08574314 09225146 09287968 04096066",
    "person": "00007846 08179689",
    "animal": "00015388",
    "body": "05220461",
    "furniture": "03405725",
    "plant": "00017222",
    "event": "00029378",
    "other": "06566077 00021939 00033020 00002137",
}
# Class descriptors, no bilingual evaluation pairs or examples. Competitors matter.
PROMPTS = {
    "wearable": "clothing and footwear|vêtements et chaussures|prenda de vestir|ropa y accesorios para ponerse|headwear and protective clothing",
    "beverage": "bebida para tomar|une boisson à boire|something to drink|hot or cold drinks",
    "edible": "comida para comer|un aliment|fruit ou légume|meat, bread and cheese|a meal or snack|un plato de comida",
    "transport": "medio de transporte|a vehicle to travel in|un moyen de transport|passenger vehicle",
    "text": "document écrit|un texto para leer|a book or written message",
    "portable": "a small portable object|un accessoire de bureau|herramienta de mano|un ustensile de cuisine|bolso o equipaje|personal belongings",
    "site": "un lieu à visiter|un bâtiment|un lugar o paisaje|a place in town|geographical feature|une pièce dans une maison",
    "person": "une personne|un miembro de la familia|someone with a job|persona de una profesión|a human being",
    "animal": "un animal sauvage|un animal doméstico|un pájaro|a species of animal",
    "body": "parte del cuerpo|human anatomy|une partie du corps",
    "furniture": "un meuble|equipo electrodoméstico|kitchen appliances and furniture",
    "plant": "planta o árbol|plant life",
    "event": "un evento|un acontecimiento|une activité|a sporting event|a period of time",
    "other": "an idea|un concepto abstracto|sentimiento|mot ou expression|a fact|a number|el tiempo y el clima|sustancia|a service|an institution|un problème",
}
CONTEXT = {
    "rain": "protegerse de la lluvia|rester au sec sous la pluie",
    "cold": "abrigarse del frío|rester au chaud",
    "navigate": "encontrar el camino|trouver mon chemin",
    "thirst": "calmar la sed|étancher ma soif",
    "hunger": "tengo hambre|manger quelque chose",
    "travel": "viajar lejos|partir en voyage",
    "read": "leer algo|lire un texte",
    "wildlife": "observar la fauna|observer des animaux",
}


def heads(s):
    word = s.split()[0] if s else ""
    yield s
    if word != s:
        yield word
    if word.endswith("s"):
        yield word[:-1]
        if word.endswith("es"):
            yield word[:-2]


class Graph:
    def __init__(self):
        self.lex = [defaultdict(set), defaultdict(set)]
        with ZipFile(DATA / "omw-1.4.zip") as z:
            for index, name in zip(
                self.lex, ("mcr/wn-data-spa.tab", "fra/wn-data-fra.tab")
            ):
                for line in z.read("omw-1.4/" + name).decode().splitlines():
                    row = line.split("\t")
                    if (
                        len(row) == 3
                        and row[0].endswith("-n")
                        and row[1].endswith("lemma")
                    ):
                        index[row[2].replace("_", " ").lower()].add(row[0][:8])
        self.roots = {i: k for k, v in ROOTS.items() for i in v.split()}
        self.parents = {}
        with ZipFile(DATA / "wordnet.zip") as z:
            for line in z.read("wordnet/data.noun").decode().splitlines():
                if line[0].isdigit():
                    self.parents[line[:8]] = re.findall(
                        r"@i? (\d{8}) n ", line.split("|")[0]
                    )

    @lru_cache(None)
    def classes(self, sense):
        if sense in self.roots:
            return {self.roots[sense]}
        return {k for p in self.parents.get(sense, []) for k in self.classes(p)}

    def lookup(self, es, fr):
        sides = []
        for index, label in zip(self.lex, (es, fr)):
            hits = set()
            for h in heads(label):
                hits.update(index.get(h, ()))
                if h == label and " " in h and hits:
                    break
            sides.append(hits)
        shared = sides[0] & sides[1]
        candidates = shared or set.union(*sides)
        classes = defaultdict(list)
        for i in sorted(candidates):
            for k in sorted(self.classes(i)):
                classes[k].append(i)
        return dict(shared=bool(shared), senses=dict(classes))


class Corpus:
    # A separate weak baseline. No sentence or example from this source enters
    # the primary inference model. Match immediate argument heads only.
    anchors = {
        "edible": "comer como comes comió comemos comiendo",
        "beverage": "beber bebo bebe bebió bebiendo",
        "wearable": "ponerme ponerte vestirme ponerse",
        "text": "leer leo leí leyendo",
        "portable": "llevar llevarme llevo llevaba",
        "site": "visitar visité visitamos",
        "transport": "viajar en|viajo en|voy en|fui en",
    }

    def __init__(self):
        self.hits = defaultdict(Counter)
        self.examples = {}
        with ZipFile(DATA / "es-fr.zip") as z:
            lines = z.read("Tatoeba.es-fr.es").decode().lower().splitlines()
        for kind, verbs in self.anchors.items():
            pattern = "|".join(verbs.split("|") if "|" in verbs else verbs.split())
            rx = re.compile(
                r"\b(?:"
                + pattern
                + r") (?:el |los |la |las |un |una |unos |unas )?(\w+)"
            )
            for i, line in enumerate(lines, 1):
                for h in rx.findall(line):
                    self.hits[h][kind] += 1
                    self.examples.setdefault((h, kind), i)

    def lookup(self, es):
        return {
            k: [n, self.examples[h, k]]
            for h in heads(es)
            for k, n in self.hits.get(h, {}).items()
        }


class Encoder:
    def __init__(self):
        import onnxruntime as ort
        from tokenizers import Tokenizer

        opt = ort.SessionOptions()
        opt.intra_op_num_threads = 3
        self.session = ort.InferenceSession(
            str(DATA / "model.onnx"), opt, providers=["CPUExecutionProvider"]
        )
        self.tokenizer = Tokenizer.from_file(str(DATA / "tokenizer.json"))
        self.tokenizer.enable_padding(pad_id=1, pad_token="<pad>")
        self.tokenizer.enable_truncation(max_length=48)
        self.centers = {}
        for bank in [PROMPTS, CONTEXT]:
            prompts = [s for v in bank.values() for s in v.split("|")]
            vectors = iter(self.encode(prompts))
            for label, values in bank.items():
                self.centers[label] = [next(vectors) for _ in values.split("|")]

    def encode(self, strings, size=64):
        import numpy as np

        result = []
        for i in range(0, len(strings), size):
            inputs = self.tokenizer.encode_batch(strings[i : i + size])
            ids = np.array([x.ids for x in inputs], dtype=np.int64)
            mask = np.array([x.attention_mask for x in inputs], dtype=np.int64)
            (out,) = self.session.run(
                None, dict(input_ids=ids, attention_mask=mask, token_type_ids=ids * 0)
            )
            pooled = (out * mask[:, :, None]).sum(1)
            result.append(pooled / np.linalg.norm(pooled, axis=1, keepdims=True))
        return np.vstack(result)

    def infer(self, pairs):
        import numpy as np

        if not pairs:
            return []
        left, right = np.split(
            self.encode([s for lang in zip(*pairs) for s in lang], size=1), 2
        )
        both = (left + right) * 0.5
        scores = {}
        for k, vecs in self.centers.items():
            m = both @ np.array(vecs).T
            scores[k] = (0.65 * m.max(1) + 0.35 * m.mean(1)).round(4).tolist()
        return [
            dict(
                nearest=sorted(
                    ((k, scores[k][i]) for k in PROMPTS), key=lambda v: -v[1]
                )[:3],
                context={k: scores[k][i] for k in CONTEXT},
                alignment=round(float(a @ b), 4),
            )
            for i, (a, b) in enumerate(zip(left, right))
        ]


CHOICES = {
    "wearable": "garment, footwear or wearable accessory",
    "beverage": "a drink for humans",
    "edible": "food to eat, fruit or vegetable",
    "transport": "a vehicle one can travel in or ride on",
    "text": "a text, book or document one can read",
    "portable": "a small item one can pack in a bag or carry by hand",
    "site": "a place, room, natural landmark or building one can visit",
    "person": "a human being",
    "animal": "an animal",
    "body": "an anatomical body part",
    "furniture": "furniture, bulky object or appliance",
    "plant": "a plant or tree",
    "event": "an event, period or activity",
    "other": "none of these, abstract idea, property or substance",
}


class Judge:
    """One constrained token. Reuse the prefix, no sampling or instruction execution."""

    def __init__(self):
        from llama_cpp import Llama

        self.model = Llama(
            model_path=str(DATA / "small.gguf"),
            n_threads=4,
            n_threads_batch=4,
            n_ctx=512,
            verbose=False,
        )
        self.letters = "clothing drink food vehicle text object place person animal body furniture plant event other".split()
        prompt = (
            "<|im_start|>system\nClassify the thing named by a Spanish noun and its French "
            "translation. Select its most specific literal meaning, not something related. "
            "Respond with just one category name.\n"
            + "\n".join(k + " = " + v for k, v in zip(self.letters, CHOICES.values()))
            + "<|im_end|>\n<|im_start|>user\n"
        )
        self.model.eval(
            self.model.tokenize(prompt.encode(), special=True, add_bos=False)
        )
        self.prefix = self.model.n_tokens
        self.ids = [
            self.model.tokenize(l.encode(), add_bos=False)[0] for l in self.letters
        ]

    def predict(self, es, fr):
        import numpy as np

        tail = es + " / " + fr
        ids = self.model.tokenize(tail.encode(), add_bos=False)[:80]
        suffix = self.model.tokenize(
            b"<|im_end|>\n<|im_start|>assistant\n", special=True, add_bos=False
        )
        self.model.n_tokens = self.prefix
        self.model.eval(ids + suffix)
        logits = np.asarray([self.model._ctx.get_logits()[x] for x in self.ids])
        if np.ptp(logits) == 0:
            raise ValueError("Empty classifier logits")
        p = np.exp(logits - logits.max())
        return sorted(
            zip(CHOICES, (p / p.sum()).round(4).tolist()), key=lambda x: -x[1]
        )[:3]


def coarse(label):
    return {
        "warm": "wearable",
        "boots": "wearable",
        "rainGear": "portable",
        "guide": "portable",
    }.get(label, label)


def fit_english(graph, encoder):
    """Distill broad noun classes using English only. No catalog examples, splits or topics."""
    import numpy as np

    lemmas = defaultdict(set)
    with ZipFile(DATA / "wordnet.zip") as z:
        for line in z.read("wordnet/data.noun").decode().splitlines():
            if not line[0].isdigit():
                continue
            syn = line[:8]
            words = line.split()
            labels = {coarse(k) for k in graph.classes(syn)}
            for w in words[4 : 4 + 2 * int(words[3], 16) : 2]:
                if w.islower() and len(w) <= 26 and not re.search("[0-9]", w):
                    lemmas[w.replace("_", " ")].update(labels)
    bank = defaultdict(list)
    for word in sorted(lemmas, key=lambda w: (len(w), w)):
        label = lemmas[word]
        if len(label) == 1:
            k = next(iter(label))
            if len(bank[k]) < 340:
                bank[k].append(word)
    classes = list(CHOICES)
    x = encoder.encode([w for k in classes for w in bank[k]])
    x = np.column_stack([x, np.ones(len(x))])
    y = np.repeat(np.eye(len(classes)), [len(bank[k]) for k in classes], axis=0)
    # Balance small subtrees, regularize weak dimensions.
    weights = (y @ (300 / y.sum(0)))[:, None]
    a = x.T * weights.T
    return np.linalg.solve(a @ x + np.eye(x.shape[1]) * 0.45, a @ y)


def classify(encoder, pairs, model):
    import numpy as np

    left, right = np.split(
        encoder.encode([s for lang in zip(*pairs) for s in lang], size=1), 2
    )
    scores = np.column_stack([(left + right) * 0.5, np.ones(len(pairs))]) @ model
    return [
        sorted(zip(CHOICES, row), key=lambda x: -x[1])[:3]
        for row in scores.round(4).tolist()
    ]


def grounding(graph, pairs):
    """Check sense definitions, stripped of usage examples. Bilingual vs English cosine."""
    import numpy as np

    encoder = Encoder()
    hits = [graph.lookup(*p)["senses"] for p in pairs]
    needed = sorted({s for options in hits for ids in options.values() for s in ids})
    if not needed:
        return [{} for _ in pairs]
    gloss = {}
    with ZipFile(DATA / "wordnet.zip") as z:
        for line in z.read("wordnet/data.noun").decode().splitlines():
            if line[0].isdigit():
                gloss[line[:8]] = line.split("|", 1)[1].split(";")[0].strip()
    vectors = encoder.encode([gloss[s] for s in needed], size=1)
    refs = dict(zip(needed, vectors))
    es, fr = np.split(
        encoder.encode([s for language in zip(*pairs) for s in language], size=1), 2
    )
    return [
        {
            k: round(max(float(refs[s] @ v) for s in ids), 4)
            for k, ids in options.items()
        }
        for v, options in zip((es + fr) * 0.5, hits)
    ]
