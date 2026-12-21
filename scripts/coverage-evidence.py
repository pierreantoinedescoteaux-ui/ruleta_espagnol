"""Private ELELex reading evidence. Reuse the existing matcher and attribution."""
import csv
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

from enrich import CENTAL, TAGS, elelex, normalize, catalog


def evidence(path, cards):
    threshold = 3
    match = elelex(path, threshold)
    # Keep individual tag observations. Several tags may describe the same
    # form in the same document, so never add them together.
    observed = [dict(card=card, rows=match(card)[0]) for card in cards]
    leads = {}
    with path.open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            word, tag = normalize(row['word']), row['tag']
            if not word.isalpha() or not re.fullmatch('[A-Z]+[0-9]?', tag):
                continue
            pos = next((p for p in ('Nom', 'Verbe', 'Adjectif') if tag.startswith(TAGS[p])), None)
            if pos is None or (pos == 'Verbe' and not word.endswith(('ar', 'er', 'ir', 'ír'))):
                continue
            a1, a2 = (int(float(row['nb_doc@' + level])) for level in ('a1', 'a2'))
            if min(a1, a2) < threshold:
                continue
            key = (word, pos)
            if key not in leads or a1 + a2 > leads[key]['documents']:
                leads[key] = dict(word=word, pos=pos, documents=a1+a2, tag=tag)
    return dict(provenance=dict(CENTAL, sha256=sha256(path.read_bytes()).hexdigest(),
                                min_docs=threshold, lead_method='Max A1 + A2 document count for one compatible tag'),
                observed=observed, leads=list(leads.values()))


if __name__ == '__main__':
    print(json.dumps(evidence(Path(sys.argv[1]), catalog(None)), ensure_ascii=False))
