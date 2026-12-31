"""Audit breadth of an actual Build 2 run. Never assigns a quality score."""
import argparse
import json
import re
import subprocess
import sys
import tempfile
import unicodedata
from collections import Counter
from pathlib import Path

STAGES = (5, 20, 51, 57, 63)
OWNERS = ('COMPOSE', 'REUSE', 'TUTOR')
ROOT = Path(__file__).resolve().parents[2]


def load_rows(path):
    with path.open(encoding='utf8') as src:
        for n, line in enumerate(src, 1):
            row = json.loads(line)
            if not isinstance(row, dict):
                raise ValueError(f'{path}:{n} expected a JSON object')
            yield row


def inventory():
    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp) / 'catalog.jsonl'
        subprocess.run(['node', str(ROOT / 'research/scale/catalog.mjs'), '63', str(dest)],
                       check=True, stdout=subprocess.DEVNULL)
        return {row['key']: row for row in load_rows(dest)}


def content(s):
    if not isinstance(s, str):
        return ''
    return ' '.join(re.findall(r'\w+', unicodedata.normalize('NFC', s).casefold()))


def audit(catalog, rows):
    """Output attribution is conservative. A repeated result cannot earn more coverage."""
    used, skipped, outputs, families = set(), set(), set(), Counter()
    by_stage = {s: set() for s in STAGES}
    all_topics = {topic for row in catalog.values() for topic in row['topics']}
    topics, misses = Counter(), Counter()
    duplicates = 0
    for line, row in enumerate(rows, 1):
        key, stage = row.get('key'), row.get('batch')
        if not isinstance(key, str) or key not in catalog or type(stage) is not int or stage not in STAGES:
            raise ValueError(f'line {line} requires a catalog key and integer batch')
        card = catalog[key]
        if card['stage'] != stage:
            raise ValueError(f'line {line} must attribute a key to its first expansion batch')
        if key in used or key in skipped:
            raise ValueError(f'line {line} duplicates a primary key')
        skip = content(row.get('skip'))
        output = content(row.get('output'))
        if skip and not output:
            skipped.add(key)
            misses[skip] += 1
            continue
        family = content(row.get('family'))
        if skip or not output or not family:
            raise ValueError(f'line {line} needs a family and output, or a reason to skip')
        if output in {content(key), content(card['es']), content(card['fr']), family} or output in outputs:
            duplicates += 1
            skipped.add(key)
            continue
        outputs.add(output)
        used.add(key)
        families[family] += 1
        by_stage[stage].add(key)
        # Credit one originating topic only. Shared vocabulary cannot inflate breadth.
        topics[card['topics'][0]] += 1
    totals = Counter(row['stage'] for row in catalog.values())
    coverage = {s: [len(by_stage[s]), totals[s]] for s in STAGES}
    warnings = []
    missing = len(catalog) - len(used) - len(skipped)
    if missing:
        warnings.append(f'{missing} missing outcomes. Account for failures too.')
    if len(used) < 1000 or len(topics) < 32:
        warnings.append('Limited reach. Attack the largest uncovered group or justify the reachable scope.')
    if len(families) < 3:
        warnings.append('Little variety. Test materially different families.')
    for s in (57, 63):
        if len(by_stage[s]) * 2 < totals[s]:
            warnings.append(f'Batch {s} covers under half its new keys. Diagnose the expansion loss.')
    if duplicates:
        warnings.append('Check repeated outputs and unchanged labels. These received no coverage.')
    return {'all_keys': len(catalog), 'missing': missing, 'distinct_candidates': len(used),
            'repeated_or_copied': duplicates, 'topics_with_candidates': len(topics),
            'new_key_coverage': coverage, 'families': families.most_common(15),
            'top_omissions': misses.most_common(10),
            'unrepresented_topics': sorted(all_topics-set(topics)), 'investigate': warnings,
            'status': 'INCOMPLETE' if missing else 'INVESTIGATE' if warnings else 'READY FOR REVIEW'}



def check_probes(cases, observed):
    """Compare normalized results from the build against public regression expectations."""
    if not isinstance(observed, dict):
        raise ValueError('observations.json needs an object keyed by case ID')
    expected_ids = {case['id'] for case in cases}
    if set(observed) - expected_ids or len(expected_ids) != len(cases):
        raise ValueError('check case IDs')
    result = {'matched': [], 'unknown': [], 'different': [], 'missing': []}
    for case in cases:
        name = case['id']
        if name not in observed:
            result['missing'].append(name)
            continue
        actual = observed[name]
        if not isinstance(actual, dict) or set(actual) != set(case['expected']):
            raise ValueError(f'{name} must include each expected field, use null for uncertainty')
        def equal(value, ref):
            return type(value) is type(ref) and value == ref
        diff = [k for k, ref in case['expected'].items()
                if actual[k] is not None and not equal(actual[k], ref)]
        if diff:
            result['different'].append({'case': name, 'fields': diff})
        elif None in actual.values():
            result['unknown'].append(name)
        else:
            result['matched'].append(name)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('goal', choices=OWNERS)
    parser.add_argument('--file', type=Path, help='default research/GOAL/coverage.jsonl')
    parser.add_argument('--observations', type=Path, help='default research/GOAL/observations.json')
    args = parser.parse_args()
    path = args.file or ROOT / 'research' / args.goal / 'coverage.jsonl'
    try:
        if not path.is_file():
            raise ValueError(f'No {path.name} yet. See research/scale/DEPTH.md.')
        result = audit(inventory(), load_rows(path))
        own = ROOT / 'research' / args.goal
        predictions = args.observations or own / 'observations.json'
        observed = json.loads(predictions.read_text(encoding='utf8')) if predictions.is_file() else {}
        cases = json.loads((own / 'regressions.json').read_text(encoding='utf8'))
        probes = result['regressions'] = check_probes(cases, observed)
        if probes['missing']:
            result['status'] = 'INCOMPLETE'
        if probes['different'] or probes['unknown']:
            result['investigate'].append('Reproduce differences. Distinguish safe abstention from false credit.')
            if result['status'] != 'INCOMPLETE':
                result['status'] = 'INVESTIGATE'
    except (OSError, ValueError, subprocess.CalledProcessError) as e:
        print(f'INCOMPLETE: {e}', file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return {'INCOMPLETE': 2, 'INVESTIGATE': 1, 'READY FOR REVIEW': 0}[result['status']]


if __name__ == '__main__':
    sys.exit(main())
