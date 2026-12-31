"""A versioned local sense index. Facts suggest exercises, never mark answers."""

import hashlib
from pathlib import Path
import re
from frames import bind
from qualifiers import qualification, purpose, ambiguity, note, reference
from language import language, analyze, normalize_labels
from signals import clean, signals, strip_article, DATA
from sources import coarse

HERE = Path(__file__).parent
VERSION = hashlib.sha256(
    b"".join(
        (HERE / n).read_bytes()
        for n in (
            "engine.py",
            "prepare.sh",
            "qualifiers.py",
            "derivation.py",
            "parts.py",
            "frames.py",
            "signals.py",
            "language.py",
            "sources.py",
            "forms.mjs",
        )
    )
).hexdigest()[:12]
# One ordinary literal class may participate in several independent frames.
TYPES = {
    "wearable": "wear carry",
    "warm": "wear carry",
    "boots": "wear carry",
    "rainGear": "carry",
    "guide": "carry consult",
    "portable": "carry",
    "beverage": "drink",
    "edible": "eat",
    "transport": "ride",
    "site": "visit photograph",
    "animal": "photograph",
    "season": "photograph",
    "occasion": "photograph",
    "person": "talk",
    "topical": "carry wear",
    "itinerary": "consult read",
    "printed": "carry read",
    "body": "pain",
    "text": "read",
    "document": "carry read",
    "container": "carry",
    "activity": "activity",
    "duration": "duration",
    "color": "color",
}
ROLES = sorted({r for roles in TYPES.values() for r in roles.split()})
# A finite lookup competitor and exception layer, at head level, never keyed by test.
HEADS = {
    "portable": "botella termo frasco copa taza lata bolsa maletín billetera cartera cuaderno bolígrafo lápiz estuche papel tijeras tenedor cuchillo cuchara",
    "beverage": "café té infusión jugo zumo batido leche cerveza vino gaseosa refresco limonada chocolate avena",
    "site": "tienda papelería aeropuerto terminal estación puerto parada parqueadero garaje taller panadería librería farmacia biblioteca cafetería supermercado",
    "person": "taxista conductor piloto pasajero ciclista chofer viajero cajero repartidor",
    "other": "hora minuto mes semana talla tamaño color precio tarifa velocidad tráfico ruta distancia pasaje boleto billete clima temperatura lluvia turno noche fecha",
    "wearable": "ropa pantalón camiseta sombrero pijama gafas jeans suéter sandalia camisa chaleco falda",
    "transport": "tren avión barco autobús coche carro camioneta camión moto tranvía",
    "edible": "pera piña sandía naranja papaya lechuga cebolla zanahoria papa fruta pan carne pescado pollo queso ensalada arroz arepa",
    "text": "novela cuento revista periódico informe contrato libro artículo",
}
LOOKUP = {h: k for k, v in HEADS.items() for h in v.split()}


def propose(es, fr, obs, method):
    graph = obs.get("wn3", {})
    senses = graph.get("senses", {})
    candidates = [k for k in senses if k not in ("other", "event", "plant")]
    groups = {coarse(k) for k in candidates}
    vector = obs.get("mini2", {})
    train = obs.get("ridge2", [])
    head = strip_article(es).split()[0]
    match = next(
        (
            LOOKUP[h]
            for h in (head, head.removesuffix("s"), head.removesuffix("es"))
            if h in LOOKUP
        ),
        None,
    )
    preferred = next(
        (k for k in ("guide", "rainGear", "boots", "warm") if k in candidates), None
    )
    prior = preferred or (candidates[0] if len(groups) == 1 else None)
    top, score = train[0] if train else (None, 0)
    near, cos = vector["nearest"][0] if vector else (None, 0)
    if method == "lookup":
        return match, "lexicon", "draft"
    if method == "graph":
        return prior, "graph", "draft"
    if method == "embedding":
        return near if cos >= 0.4 else None, "prototype", "draft"
    if method == "trained":
        return top if score >= 0.27 else None, "ridge", "draft"
    if method == "corpus":
        keys = obs.get("opus1", {})
        return (
            max(keys, key=lambda k: keys[k][0]) if keys else None,
            "corpus",
            "observed pair",
        )
    if method == "qwen":
        return obs["qwen3"][0][0], "qwen", "draft"
    if method == "withoutGraph":
        prior, groups, candidates = None, set(), []
    if method == "withoutVectors":
        top, score, near, cos = None, 0, None, 0
    if method == "withoutLookup":
        match = None
    # A modifier may change the sense. Never infer the content from its container,
    # the vehicle from a stop, the bearer from a nationality, or a place from an address.
    if method != "withoutLookup":
        if re.search(r"\b(?:poupée|jouet|peluche|figurine)\b", fr):
            return "portable", "toy qualifier", "draft"
        if (
            re.search(r"\b(?:plante du pied|mollet|poignet|cheville)\b", fr)
            and "body" in senses
        ):
            return "body", "body qualifier", "draft"
        # A qualifier can override the noun altogether. Ambiguous heads alone
        # are insufficient evidence for a literal action on a compound.
        if re.search(
            r"\b(?:à main|arme|explosif|de juguete|en juguete|de madera|pour bébé|de bebé|à jouer)\b",
            es + " " + fr,
        ):
            return None, "nonliteral head or special use", "unknown"
        if re.search(r"\b(?:fruit du|fruit de|fruta de)\b", fr) and "edible" in groups:
            return "edible", "food qualifier", "draft"
        if re.match(r"^(?:la|une) guide\b", fr):
            return "person", "feminine agent", "draft"
        if re.search(r"\b(?:marine|géographique|routière)\b", fr) and "carte" in fr:
            return "guide", "orientation qualifier", "draft"
        if re.search(r"\b(?:cologne|toilette|parfumée)\b", fr):
            return "topical", "cosmetic qualifier", "draft"
        if re.search(r"\b(?:billet|ticket|permis|diplôme)\b", strip_article(fr)):
            return "document", "document qualifier", "draft"
        if re.match(
            r"^(?:champú|jabón|desodorante|perfume|colonia|gel|crema|loción|aceite)\b",
            head,
        ):
            if re.search(
                r"\b(?:cheveux|visage|peau|mains|savon|shampoing|parfum|déodorant|cologne|corporel|solaire)\b",
                fr,
            ):
                return "topical", "cosmetic qualifier", "draft"
            if re.search(
                r"\b(?:cuisine|liquide entière|dessert|pâtissière|comestible)\b", fr
            ):
                return "edible", "food qualifier", "draft"
            return None, "clarify application or food", "unknown"
        if re.search(r"\b(?:entrée|plat|soupe)\b", fr) and "premier plat" in fr:
            return "edible", "dish qualifier", "draft"
        if re.match(r"^(itinéraire|plan de voyage)\b", strip_article(fr)):
            return "itinerary", "route qualifier", "draft"
        if (
            re.search(
                r"\b(?:visita|instalación|manifestación|construcción|conservación)\b",
                head,
            )
            and "event" in senses
        ):
            return None, "event or place", "unknown"

        if re.search(r"\b(?:mobile|portatif|portable|de poche)\b", fr):
            return "portable", "portable qualifier", "supported"
        if re.match(
            r"^(magazine|journal|brochure|dépliant|livre|manuel|cahier de texte)\b",
            strip_article(fr),
        ):
            return "printed", "printed medium", "draft"
        if re.search(
            r"\b(?:courriel|e-mail|texte|page web|message|annonces|logiciel)\b", fr
        ):
            return (
                ("other" if "logiciel" in fr else "text"),
                "medium qualifier",
                "draft",
            )
        if re.search(
            r"\b(?:ordenador|computador|máquina|impresora|aparato|dispositivo)\b", es
        ):
            return None, "appliance size unknown", "unknown"
        if "telefónica" in es and head in ("tarjeta", "carte"):
            return "portable", "calling instrument", "draft"
        if "(langue" in fr or re.search(r"\b(?:langue|idioma)\b", fr):
            return "other", "language qualifier", "supported"
        if re.search(
            r"\b(?:automático|eléctrica|eléctrico|numérique|électrique|automatique)\b",
            es + " " + fr,
        ):
            if match == "person" or prior == "person":
                return None, "device or agent", "unknown"
        if re.match(
            "^(?:carné|tarjeta|billete|boleta|pasaporte|licencia|permiso|receta|certificado|diploma|documento|formulario|factura)\\b",
            head,
        ):
            return "document", "document type", "draft"
        if re.match(
            "^(?:botella|vaso|copa|tarro|bote|frasco|envase|lata|taza|paquete|bolsa|caja|saco|cesta|canasta)\\b",
            head,
        ):
            return "container", "container head", "draft"
    if match:
        if match in groups or match == top:
            return match, "head + class", "supported"
        return match, "head", "draft"
    if method != "broad" and "plant" in senses and prior == "beverage":
        return None, "plant or drink", "unknown"
    if prior == "body" and " " in strip_article(es) and not graph.get("shared"):
        return prior, "body head", "draft"
    if preferred and prior and graph.get("shared"):
        return preferred, "specific ancestor", "supported"
    if top in groups and (score >= 0.22 or graph.get("shared")):
        return (
            next(k for k in candidates if coarse(k) == top),
            "graph + ridge",
            "supported",
        )
    if "animal" in groups and "person" in groups and len(groups) == 2:
        return "animal", "animal or metaphor", "draft"
    if prior and graph.get("shared"):
        return prior, "common ancestor", "draft"
    if prior == "person" and (" " in strip_article(es) or len(senses) > 2):
        return None, "unconfirmed person", "unknown"
    if prior and (score < 0.36 or coarse(prior) == near):
        return prior, "ancestor", "draft"
    if method != "broad" and top in (
        "beverage",
        "transport",
        "body",
        "person",
        "wearable",
        "text",
    ):
        if "event" in senses or score < 0.50 or " " in strip_article(es):
            return None, "associated concept", "unknown"
    if score >= 0.36 or (top == near and score >= 0.23 and cos > 0.4):
        return top, "ridge", "draft"
    if method == "broad":
        return top or near, "low margin", "draft"
    return None, "insufficient evidence", "unknown"


def choose(es, fr, obs, method):
    kind, source, level = propose(es, fr, obs, method)
    if method not in ("hybrid", "strict", "withoutLookup"):
        return kind, source, level
    gloss = obs.get("gloss1", {})
    # A cross-language dictionary match can be an archaic or figurative sense.
    # Require independent definition support for weak graph-only decisions.
    if (
        kind == "body"
        and " " in strip_article(es)
        and "body" in gloss
        and obs.get("ridge2", [[None]])[0][0] == "body"
    ):
        return kind, source, level
    if source in ("ancestor", "common ancestor") and kind in (
        "person",
        "site",
        "body",
        "text",
    ):
        if (
            gloss.get(kind, 0) < 0.40
            or gloss.get("other", 0) > gloss.get(kind, 0) + 0.04
        ):
            return None, "competing definition", "unknown"
    if not kind and source in (
        "insufficient evidence",
        "associated concept",
        "weak argument",
    ):
        candidates = sorted(gloss, key=lambda k: -gloss[k])
        if candidates and candidates[0] in TYPES and gloss[candidates[0]] >= 0.52:
            return candidates[0], "definition", "draft"
    return kind, source, level


def confidence(kind, source):
    if source == "observed pair":
        return "observed in corpus"
    return "inferred" if kind else "unknown"


def infer(card, obs, method="hybrid"):
    if method == "withoutGraph":
        # The ridge classifier is still trained externally on English classes.
        obs = {k: v for k, v in obs.items() if k not in ("wn3", "gloss1")}
    elif method == "withoutVectors":
        obs = {k: v for k, v in obs.items() if k == "wn3"}
    elif method == "withoutGloss":
        obs = {k: v for k, v in obs.items() if k != "gloss1"}
    es, fr = normalize_labels(card["es"], card["fr"])
    family, features = language(es, fr)
    if es != clean(card["es"]):
        features["suppliedArticles"] = [es, fr]
    kind, source, level = family, "forms", "structural"
    if family == "noun":
        kind, source, level = choose(es, fr, obs, method)
        if method == "strict" and level != "supported":
            kind = None
    if (
        family == "noun"
        and kind
        and method in ("hybrid", "strict", "broad", "withoutLookup", "withoutGraph")
        and obs.get("mini2", {}).get("alignment", 1) < 0.14
    ):
        kind, source, level = None, "check bilingual sense", "unknown"
    if family == "noun" and ("comment dire" in fr or "?" in fr):
        kind, source, level = None, "metalinguistic prompt", "unknown"
    if family == "noun" and method in ("hybrid", "strict", "broad") and obs:
        evidence = obs.get("wn3", {})
        alignment = obs.get("mini2", {}).get("alignment", 1)
        if (
            not evidence.get("shared")
            and alignment < 0.40
            and len(evidence.get("senses", {})) >= 3
            and source not in ("container head", "head + class")
        ):
            kind, source, level = None, "competing senses", "unknown"
    if (
        family == "noun"
        and kind == "text"
        and re.search(r"\b(?:téléphonique|appel)\b", fr)
    ):
        kind, source, level = None, "spoken or written", "unknown"
    if family == "noun" and ("," in fr or " ou " in fr):
        kind, source, level = None, "multiple translations", "unknown"
    if family == "noun" and method in (
        "hybrid",
        "strict",
        "withoutVectors",
        "withoutLookup",
        "withoutGraph",
        "withoutGloss",
        "broad",
    ):
        rule = qualification(es, fr)
        if rule and rule[0] == "season" and kind != "site":
            # Keep a licensed photograph but don't invent a new activity
            # solely from a time qualifier.
            rule = ("event", "temporal complement")
        explicit = note(fr)
        if explicit and (not rule or rule[0] != "unfit"):
            rule = (explicit, "explicit sense note")
            features["senseNote"] = explicit
        if (
            rule
            and (
                rule[0] == "unfit"
                or source
                not in (
                    "check bilingual sense",
                    "metalinguistic prompt",
                    "multiple translations",
                )
            )
            and (method != "withoutLookup" or rule[0] == "unfit")
        ):
            kind, source = rule
            level = "draft" if kind else "unknown"
    if family == "noun" and method in ("hybrid", "strict", "withoutLookup"):
        conflict = ambiguity(kind, source, obs)
        if conflict:
            if conflict == "recordable event":
                # A holiday can be documented without being a destination.
                kind, source, level = "occasion", conflict, "draft"
            else:
                kind, source, level = None, conflict, "unknown"
    if (
        kind == "site"
        and method in ("hybrid", "strict", "withoutVectors")
        and (caveat := reference(card))
    ):
        kind, source, level = None, caveat, "unknown"
        features["review"] = caveat
    if method == "strict" and family == "noun" and level != "supported":
        kind, level = None, "unknown"
    if family == "unknown":
        kind, level = None, "unknown"
    positive = set(TYPES.get(kind, "").split())
    # Negatives only express scope within this set of literal frames.
    roles = (
        {r: r in positive for r in ROLES}
        if kind
        and (positive or kind in ("other", "event", "plant", "furniture", "verb"))
        else {}
    )
    # These are grammar boundaries, not deductions from missing semantic data.
    if family == "noun":
        roles.update(activity=False, color=False)
        if kind in ("other", "event", "plant", "furniture") or level == "draft":
            # Uncertain alternatives remain absent. A role violation in one task
            # is never a claim about every possible use of a word.
            roles = {
                r: v
                for r, v in roles.items()
                if v or r in ("activity", "color", "duration")
            }
            if kind in (
                "other",
                "event",
                "plant",
                "furniture",
                "person",
                "container",
                "document",
                "text",
                "site",
                "animal",
                "portable",
            ):
                roles.update(wear=False, ride=False, drink=False, eat=False)
            if kind in (
                "other",
                "event",
                "plant",
                "furniture",
                "person",
                "site",
                "animal",
            ):
                roles.update(carry=False)
    if family in ("clock", "thermal"):
        roles.update(duration=False, color=False)
    rank = {}
    if family == "noun":
        rank = {
            k: round(v * 0.35, 4)
            for k, v in obs.get("mini2", {}).get("context", {}).items()
        }
        boosts = {
            "boots": {"rain": 0.82, "cold": 0.6},
            "warm": {"cold": 0.92},
            "guide": {"navigate": 0.9},
            "rainGear": {"rain": 0.95},
            "beverage": {"thirst": 0.8},
            "transport": {"travel": 0.9},
            "edible": {"hunger": 0.85},
            "animal": {"wildlife": 0.95},
            "text": {"read": 0.8},
        }
        rank.update(boosts.get(kind, {}))
        extra = purpose(kind, es, fr)
        if extra:
            rank.update(extra)
            features["purpose"] = extra
    if kind == "unfit":
        rank.update(hunger=-1, thirst=-1)
        features["caution"] = source
    options = ["edible", "topical"] if source == "clarify application or food" else []
    return bind(
        dict(
            clarify=options,
            key=card["key"],
            es=card["es"],
            fr=card["fr"],
            family=family,
            kind=kind,
            features=features,
            roles=roles,
            rank=rank,
            source=source + "@" + VERSION,
            status=confidence(kind, level),
            reliability=level,
            limits="literal draft only, never credit or reject",
            evidence=obs,
        )
    )


def build(rows, previous=None, method="hybrid"):
    """Authoritative snapshot. Removed keys disappear. Edited senses lose overrides."""
    if len({c["key"] for c in rows}) != len(rows):
        raise ValueError("duplicate identity")
    cfg = [VERSION, method, bool(DATA), bool(DATA and (DATA / "fr.tsv").exists())]
    old = {} if not previous or previous["config"] != cfg else previous["index"]
    reuse, delta = {}, []
    for c in rows:
        if not all(isinstance(c[k], str) and c[k].strip() for k in ("key", "es", "fr")):
            raise ValueError("missing bilingual identity")
        before = old.get(c["key"])
        if before and all(c[k] == before[k] for k in ("es", "fr")):
            reuse[c["key"]] = before
        else:
            delta.append(c)
    labels = [normalize_labels(r["es"], r["fr"]) for r in delta]
    evidence = signals(labels, method == "qwen", method == "withoutVectors")
    for c, pair in zip(delta, labels):
        reuse[c["key"]] = infer(c, evidence[pair], method)
    return dict(config=cfg, index={c["key"]: reuse[c["key"]] for c in rows}), len(delta)


def query(snapshot, role, context="", limit=10):
    matches = [r for r in snapshot["index"].values() if r["roles"].get(role) is True]
    return sorted(matches, key=lambda r: (-r["rank"].get(context, 0), r["key"]))[:limit]


def diagnostic(snapshot, word):
    parses = analyze(word)
    roots = {p[0] for p in parses["analyses"]}
    cards = [
        c for c in snapshot["index"].values() if c["features"].get("lemma") in roots
    ]
    return dict(**parses, related=[c["key"] for c in cards], credit=None)


def adjudicate(snapshot, decisions):
    """Explicit, reversible editorial overlay scoped to a version and an exact sense."""
    from copy import deepcopy
    from frames import FRAMES

    updated = deepcopy(snapshot)
    for entry in decisions:
        f = updated["index"][entry["key"]]
        if any(f[k] != entry[k] for k in ("es", "fr", "source")):
            raise ValueError("stale decision")
        role = entry["role"]
        if role not in FRAMES or (
            entry["value"] is not None and type(entry["value"]) is not bool
        ):
            raise ValueError("unsupported role or value")
        f["roles"][role] = entry["value"]
        f.setdefault("review", {})[role] = dict(
            reason=entry["reason"], status="reviewed"
        )
        updated["index"][entry["key"]] = bind(f)
    return updated


def clarify(f, reading):
    """Interpret an explicit user/editor choice for this prompt only. No stored credit."""
    if reading not in f["clarify"]:
        raise ValueError("not a proposed sense")
    roles = {r: True for r in TYPES[reading].split()}
    return bind(
        dict(
            f,
            kind=reading,
            roles=roles,
            clarify=[],
            status="selected for prompt",
            reliability="draft",
        )
    )
