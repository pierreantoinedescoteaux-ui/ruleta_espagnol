"""Regenerate the public-safe GitHub diagrams from the measured counters, offline."""

import argparse
import json
import xml.etree.ElementTree as ET
from html import escape
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"
INK = "#152F3A"
MUTED = "#47616B"
RULE = "#D3DFDF"
PAPER = "#FAFBF7"
DATA = "#00776C"
CODE = "#165EB1"
AI = "#7342AC"
HUMAN = "#A54B0A"
TINT = {DATA: "#E0F4EB", CODE: "#E6F0FE", AI: "#F1EAFB", HUMAN: "#FFF0D9"}
KIND = {DATA: "Source", CODE: "Script", AI: "AI model", HUMAN: "Review"}


def n(x):
    return f"{x:,}"


def check(data):
    d = data
    assert sum(d["held"].values()) + d["compiler"]["cards"] == d["sample"]
    assert sum(d["oldHeld"].values()) + d["prior"] == d["sample"]
    assert sum(d["earlier"].values()) == sum(d["previousSteps"].values()) == d["prior"]
    assert sum(d["steps"].values()) == d["compiler"]["cards"] == d["prior"] + sum(d["gained"].values())
    for key, count in d["oldHeld"].items():
        assert count - d["held"][key] == d["gained"].get(key, 0)
    for name, steps in [("original", "previousSteps"), ("all", "steps")]:
        g = d["groups"][name]
        assert (
            sum(g[k] for k in ("semantic", "incidental", "competing", "unassigned"))
            == d[steps]["needs topic"]
        )
        assert sum(g.values()) == d[steps]["needs topic"] + d[steps]["verify sense"]
    b = d["basic"]
    assert sum(d["reverse"].values()) == b["singleOutside"]
    assert sum(d["blockedPos"].values()) == d["previousSteps"]["needs topic"]
    assert 0 <= b["singleOutside"] <= b["singleGloss"] <= b["practice"] <= b["original"] <= d["sample"]
    assert 0 <= b["practice"] - b["outside"] <= d["compiler"]["cards"]


class Sheet:
    def __init__(self, page, title, desc, height):
        self.height = height
        self.a = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="{height}" viewBox="0 0 640 {height}" role="img" aria-labelledby="title description"><title id="title">{escape(title)}</title><desc id="description">{escape(desc)}</desc>'
        ]
        self.box(0, 0, 640, height, PAPER, 0)
        self.box(0, 0, 640, 8, DATA, 0)
        self.txt(30, 43, "RULETA    /    WORD IMPORT", 15, DATA, 700, spacing=1.4)
        self.txt(610, 43, f"0{page}   /   04", 15, MUTED, 700, "end", 1.3)
        self.txt(30, 90, title, 32, INK, 700)
        self.txt(30, 122, desc, 18, MUTED)

    def txt(self, x, y, t, size=18, color=INK, weight=400, anchor="start", spacing=0):
        self.a.append(
            f'<text x="{x}" y="{y}" font-family="Arial, Liberation Sans, sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}" letter-spacing="{spacing}">{escape(str(t))}</text>'
        )

    def box(self, x, y, w, h, fill, r=10):
        self.a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"/>')

    def line(self, x1, y1, x2, y2, color=RULE, width=2):
        self.a.append(
            f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{width}" fill="none"/>'
        )

    def symbol(self, x, y, c):
        if c == DATA:
            self.a.append(f'<circle cx="{x}" cy="{y}" r="8" fill="{c}"/>')
        if c == CODE:
            self.box(x - 8, y - 8, 16, 16, c, 2)
        if c == AI:
            self.a.append(f'<path d="M{x} {y - 10}l10 10 -10 10 -10 -10Z" fill="{c}"/>')
        if c == HUMAN:
            self.a.append(f'<path d="M{x} {y - 10}l10 18h-20Z" fill="{c}"/>')

    def legend(self, y=165):
        for x, k in zip([42, 184, 322, 488], KIND):
            self.symbol(x, y - 6, k)
            self.txt(x + 17, y, KIND[k], 17, k, 700)

    def block(self, y, color, step, desc):
        self.box(76, y, 534, 83, TINT[color], 12)
        self.symbol(48, y + 41, color)
        self.txt(95, y + 32, step, 21, color, 700)
        self.txt(95, y + 60, desc, 17)

    def section(self, y, t):
        self.txt(30, y, t, 16, MUTED, 700, spacing=1.1)

    def bar(self, y, k, x, total, color):
        self.txt(30, y, k, 18)
        self.box(305, y - 14, 215, 14, "#E1E9E5", 7)
        self.box(305, y - 14, round(215 * x / total, 2), 14, color, min(7, 107 * x / total))
        self.txt(610, y, n(x), 20, color, 700, "end")

    def draw(self):
        self.line(30, self.height - 58, 610, self.height - 58)
        self.txt(30, self.height - 23, "Offline study    /    Ritmo 1.51.0", 16, MUTED, 700)
        self.txt(610, self.height - 23, "23 DEC 2026", 15, MUTED, 700, "end", 1)
        xml = "\n".join(self.a + ["</svg>"]) + "\n"
        ET.fromstring(xml)
        return xml


def overview(d):
    a = Sheet(
        1,
        "How a word reaches Ruleta",
        "The import runs offline. Only approved content goes to phones.",
        972,
    )
    a.legend()
    a.line(48, 235, 48, 791, "#BDCDCA", 3)
    b = d["basic"]
    a.block(
        192,
        DATA,
        "01   Choose the words",
        f"ELELex ranks {n(d['sample'])} new Spanish spellings by frequency.",
    )
    a.block(
        287,
        CODE,
        "02   Find possible meanings",
        f"Dictionaries and WordNet give {n(b['original'])} class matches.",
    )
    a.block(
        382,
        CODE,
        "03   Check the translation and grammar",
        "FreeDict and MUSE add evidence. Keep senses separate.",
    )
    a.block(
        477,
        DATA,
        "04   For sentences, find an example",
        "Tatoeba supplies sentences, translations and authors.",
    )
    a.block(
        572,
        AI,
        "05   Fill gaps and check the target",
        "OPUS fills translation gaps and scores word links.",
    )
    a.block(
        667,
        CODE,
        "06   Test each exercise separately",
        "Check prompts, topics, dialogue slots and saved progress.",
    )
    a.block(
        762,
        HUMAN,
        "07   Read, correct and approve",
        "Check the intended sense, natural wording and source rights.",
    )
    a.txt(30, 889, "No experimental words were released.", 21, INK, 700)
    return a.draw()


def branches(d):
    a = Sheet(
        2,
        "One list, two practice routes",
        f"The same {n(d['sample'])} words can qualify for either route or both.",
        1000,
    )
    a.legend()
    b = d["basic"]
    a.box(30, 194, 580, 166, TINT[CODE], 16)
    a.txt(51, 230, "A   /   Word practice", 22, CODE, 700)
    a.txt(51, 287, n(b["practice"]), 45, INK, 700)
    a.txt(195, 268, "passed the choice, recall", 19)
    a.txt(195, 295, "and progress restore test.", 19)
    a.txt(
        51,
        334,
        f"{n(b['singleGloss'])} have one French label in the stricter dictionary check.",
        17,
        CODE,
        700,
    )
    a.section(409, "B   /   COMPLETE SENTENCE DRAFTS")
    prev = d["earlier"]
    count = d["compiler"]["cards"]
    a.bar(453, "Existing sentence pairs", prev["paired"], count, DATA)
    a.bar(493, "+ French word forms", prev["paired"] + prev["inflection"], count, CODE)
    a.bar(533, "+ Local translation", d["prior"], count, AI)
    a.bar(573, "+ Second example", count, count, AI)
    a.txt(30, 613, "Each row includes the one above. These are drafts.", 18, MUTED)
    a.section(673, "HOW THE TWO ROUTES OVERLAP")
    parts = [
        ("Word only", b["outside"], CODE),
        ("Both routes", b["practice"] - b["outside"], DATA),
        ("Sentence only", count - b["practice"] + b["outside"], AI),
    ]
    for i, (label, x, c) in enumerate(parts):
        dx = 30 + i * 197
        a.box(dx, 696, 186, 97, TINT[c], 12)
        a.txt(dx + 93, 738, n(x), 29, c, 700, "middle")
        a.txt(dx + 93, 770, label, 18, INK, 400, "middle")
    a.txt(30, 835, f"Without the word-only route, {n(b['outside'])} possible practice", 19, INK, 700)
    a.txt(30, 862, "words would be hidden by missing sentence cards.", 19, INK, 700)
    a.txt(
        30,
        909,
        f"{n(b['slot'])} exact dialogue match. Conversation quality remains untested.",
        17,
        MUTED,
    )
    return a.draw()


def gaps(d):
    a = Sheet(
        3,
        "Where the process slows down",
        "Follow the sentence route. Each draft has one next action.",
        1040,
    )
    a.legend()
    a.section(219, f"FROM {n(d['sample'])} WORDS TO {n(d['compiler']['cards'])} SENTENCE DRAFTS")
    h = d["held"]
    vals = [
        ("Example or French wording", h["French cue absent"] + h["no exact Spanish example"]),
        ("Uncertain meaning", h["sense"]),
        ("Missing word class match", h["no matching class"]),
        ("Duplicate prompt", h["conflict"]),
        ("Gender or context checks", h["gender"] + h["noun context"] + h["supporting words"]),
    ]
    for j, (label, v) in enumerate(vals):
        a.bar(260 + 38 * j, label, v, vals[0][1], CODE)
    a.txt(
        30,
        464,
        f"Trying another example recovered {n(sum(d['gained'].values()))} drafts.",
        19,
        AI,
        700,
    )
    a.line(30, 491, 610, 491)
    a.section(537, f"NEXT ACTION FOR THE {n(d['compiler']['cards'])} DRAFTS")
    p = d["steps"]
    vals = [
        ("Find a lesson topic", p["needs topic"]),
        ("Check the intended sense", p["verify sense"]),
        ("Read a mapped draft", p["inspect mapped draft"]),
        ("Check dictionary category", p["verify dictionary category"]),
        ("Split or repair", p["clarify prompt"] + p["split meanings"] + p["check example"]),
    ]
    for j, (label, v) in enumerate(vals):
        a.bar(580 + 38 * j, label, v, max(i for _, i in vals), HUMAN)
    a.box(30, 770, 580, 184, TINT[HUMAN], 16)
    a.txt(50, 806, "Why a good translation can still fail", 21, HUMAN, 700)
    a.txt(50, 843, "“Es un lince con los números.”", 21, INK, 700)
    a.txt(50, 875, "It means someone is good with numbers.", 18)
    a.txt(50, 904, "For an animal lesson, use a literal example instead.", 18)
    a.txt(50, 933, "“El lince duerme.”   →   “Le lynx dort.”", 18, HUMAN, 700)
    return a.draw()


def comparison(d):
    p = json.loads((DOCS / "word-comparison.json").read_text())
    attempts = json.loads((DOCS / "word-causes.json").read_text())
    for reason, counts in attempts.items():
        if reason != "bilingual":
            assert sum(counts.values()) == d["held"][reason]
    fallback = attempts["bilingual"]
    assert fallback["checked"] == d["basic"]["singleOutside"]
    assert sum(fallback["reverse"].values()) == fallback["rows"] == sum(fallback["attempt"].values())
    m = p["combined"]
    for k in ("courseMajority", "modelMajority", "rows"):
        assert p["single"][k] + p["phrase"][k] == m[k]
    a = Sheet(
        4,
        "Edited or translated?",
        f"Same {m['rows']} Spanish targets. Same sentences. Same questions.",
        998,
    )
    a.legend()
    a.line(48, 235, 48, 528, "#BDCDCA", 3)
    a.block(
        192,
        DATA,
        "01   Hold the Spanish side fixed",
        f"{p['single']['rows']} individual words and {p['phrase']['rows']} phrases from the course.",
    )
    a.block(
        287,
        HUMAN,
        "A    Existing editorial process",
        "Choose a French cue, translate in context, edit and check.",
    )
    a.block(
        382, AI, "B    Automatic translation", "OPUS translates the cue and the sentence separately."
    )
    a.block(
        477,
        CODE,
        "02   Hide the source and shuffle",
        "Three AI readers grade each French version separately.",
    )
    a.section(613, "BOTH CUE AND EXAMPLE ACCEPTED BY A MAJORITY")
    a.bar(659, "A    Edited course", m["courseMajority"], m["rows"], HUMAN)
    a.bar(699, "B    Local translation", m["modelMajority"], m["rows"], AI)
    a.txt(
        30,
        744,
        f"All three agreed on {m['courseUnanimous']} edited and {m['modelUnanimous']} automatic versions.",
        18,
        MUTED,
    )
    a.box(30, 777, 580, 136, TINT[DATA], 16)
    a.txt(50, 815, "Separate check on extra bilingual drafts", 21, DATA, 700)
    extra = p["followup"]["combined"]
    a.txt(
        50,
        852,
        f"Two readers accepted {extra['cue']} of {extra['rows']} word translations together.",
        18,
        INK,
    )
    a.txt(
        50, 883, f"They agreed on {extra['both']} complete examples. Hold the rest for edits.", 18, INK
    )
    return a.draw()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = json.loads((DOCS / "word-pipeline.json").read_text())
    check(data)
    for name, fn in [
        ("route", overview),
        ("practice", branches),
        ("checks", gaps),
        ("comparison", comparison),
    ]:
        path = DOCS / f"word-{name}.svg"
        svg = fn(data)
        if args.check:
            if not path.exists() or path.read_text() != svg:
                raise SystemExit("Stale diagram. Run python3 -B scripts/word_map.py")
        else:
            path.write_text(svg)
    print("Import counts balance. All four diagrams are current.")


if __name__ == "__main__":
    main()
