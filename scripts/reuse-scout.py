"""Screen public repository metadata. Print a bounded shortlist, never fetch or run code."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

QUERIES = {
    'schedule': ['fsrs language:TypeScript', '"spaced repetition" library javascript'],
    'meaning': ['Spanish WordNet', 'sinónimos español', 'Spanish synonyms'],
    'verbs': ['Spanish conjugation library', 'Spanish conjugator javascript',
              'Spanish conjugation', 'conjugador español'],
    'speech': ['pronunciation assessment Spanish', 'Spanish pronunciation scoring',
               'pronunciation assessment offline'],
}
# Rank reusable components ahead of finished apps. A keyword match or an SPDX
# label never constitutes permission to copy the repository or its datasets.
SIGNALS = {
    'schedule': (r'fsrs|spaced repetition', r'scheduler|algorithm|scheduling|package'),
    'meaning': (r'wordnet|sin[oó]nimo|synonym|thesaurus', r'lexical|dictionary|colecci[oó]n|dataset|corpus'),
    'verbs': (r'conjuga|conjugue', r'lib(rary)?\b|template|paradigm|morpholog|predict conjugation'),
    'speech': (r'pronunciat|phoneme', r'scor|assess|evaluat'),
}


def search(query, folder, fetch):
    file = folder / (quote(query, safe='') + '.json')
    if not file.exists() and fetch:
        params = urlencode({'q': query, 'per_page': 20})
        req = Request('https://api.github.com/search/repositories?' + params,
                      headers={'User-Agent': 'Ruleta-public-library-survey'})
        with urlopen(req, timeout=15) as response:
            data = json.load(response)
        if data.get('incomplete_results') or not isinstance(data.get('items'), list):
            raise ValueError('Incomplete results for ' + query)
        file.write_text(json.dumps(data))
        time.sleep(6.2)  # conservative spacing for anonymous GitHub search
    if not file.is_file():
        raise FileNotFoundError('Missing query cache for ' + query + '. Use --fetch once.')
    data = json.loads(file.read_text())
    if data.get('incomplete_results'):
        raise ValueError('Incomplete results for ' + query)
    return data['items']


def screen(lane, row):
    name = row['full_name']
    desc = ' '.join((row.get('description') or '').split())
    summary = (name.split('/')[-1] + ' ' + desc).lower()
    text = ' '.join([summary, *row.get('topics', [])]).lower()
    relevant, component = SIGNALS[lane]
    hits = [tag for tag, regex in [
        ('task', relevant), ('component', component),
        ('spanish', r'spanish|español|espanol'),
        ('offline', r'offline|local.first|webassembly|wasm'),
        ('tool', r'library|dataset|package|corpus|toolkit|thesaurus|wordnet|biblioteca|colecci[oó]n'),
    ] if re.search(regex, text)]
    license_id = (row.get('license') or {}).get('spdx_id') or 'unknown'
    flags = []
    if row.get('fork') or row.get('archived'):
        flags.append('mirror/archive')
    if 'task' not in hits:
        flags.append('weak match')
    if license_id in ('NOASSERTION', 'unknown'):
        flags.append('check rights')
    if lane in ('meaning', 'verbs') and not re.search(r'spanish|español|espanol|sin[oó]nimos', summary):
        flags.append('Spanish only inferred')
    if lane == 'speech' and ('offline' not in hits or 'spanish' not in hits):
        flags.append('offline Spanish unconfirmed')
    if lane == 'meaning' and not re.search(relevant, summary):
        flags.append('task only in topics')
    if lane == 'schedule' and not re.search(r'scheduler|algorithm|package|library|toolkit', summary):
        flags.append('finished app')
    if re.search(r'api.samples|azure|cloud api|hosted api|google meaning', text):
        flags.append('external service')
    score = 3 * ('component' in hits) + 2 * ('tool' in hits)
    score += ('spanish' in hits) + ('offline' in hits)
    if lane == 'meaning' and re.search(r'\b(?:synonyms?|sin[oó]nimos|thesaurus|wordnet)\b', summary):
        score += 3
    if re.fullmatch(relevant, name.split('/')[-1].lower()):
        score += 3
    if lane == 'verbs' and 'predict conjugation' in summary:
        score += 2
    if re.search(r'demo|flashcard app|trainer|game|visualizer|drill app', text):
        score -= 2
    return dict(name=name, license=license_id, hits=hits, flags=flags, score=score,
                description=desc[:144], stars=row.get('stargazers_count', 0))


def shortlist(lane, rows, limit):
    ranked = sorted((screen(lane, r) for r in rows),
                    key=lambda r: (-r['score'], -r['stars'], r['name']))
    top, owners, descriptions = [], set(), set()
    for row in ranked:
        owner = row['name'].split('/')[0]
        desc = row['description'].lower()
        if owner in owners or desc and desc in descriptions:
            row['flags'].append('possible same family')
        if not row['flags'] and row['score'] >= 2 and len(top) < limit:
            top.append(row)
            owners.add(owner)
            descriptions.add(desc)
    excluded = [r for r in ranked if r not in top and 'task' in r['hits']]
    for row in excluded:
        if not row['flags']:
            row['flags'].append('below cutoff')
    # Prefer a near-miss with direct language evidence over another language.
    if lane != 'schedule':
        excluded.sort(key=lambda r: not re.search('spanish|español', r['description'].lower()))
    # Let the independent reviewer see one borderline exclusion per lane.
    return {'top': top, 'challenge': excluded[:1]}


# An optional read-only comparison, pinned independently of search rankings.
# Check the data headers separately from each project's package license.
SAMPLES = {
    'mlconjug3': 'Ars-Linguistica/mlconjug3/691b199c60c523edcc3f0753390f02fbd8714e0b/mlconjug3/data/conjug_manager/verbs-es.xml',
    'verbecc': 'bretttolbert/verbecc/aee6007c113ba36848d5348365e984bcb294927e/src/verbecc/data/xml/verbs/verbs-es.xml',
    'thesaurus': 'edublancas/sinonimos/708a6fe4843b803fc880ee837289d262c104e664/open-thesaurus/Thesaurus_es_ES.txt',
}


def compare(folder, fetch):
    def sample(key):
        path = SAMPLES[key]
        file = folder / (key + '-' + path.split('/')[2])
        if not file.is_file() and fetch:
            with urlopen('https://raw.githubusercontent.com/' + path, timeout=20) as response:
                raw = response.read(1_000_001)
            if len(raw) > 1_000_000:
                raise ValueError('Unexpected size for ' + key)
            file.write_text(raw.decode('utf-8-sig'), encoding='utf-8')
        return file.read_text(encoding='utf-8')

    def mappings(key):
        xml = sample(key)
        pairs = dict(re.findall(r'<i>([^<]+)</i>\s*<t>([^<]+)</t>', xml))
        if not pairs or len(pairs) != xml.count('<v>'):
            raise ValueError('Incomplete or duplicate verb mappings in ' + key)
        return pairs

    # Use the checkout's own catalog. Never run downloaded source.
    local = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {catalogVerbs} from './js/verb-roster.js'
        import {exactSenses} from './js/dictionary.js'
        import {inputs, inspectImport} from './scripts/foundations.mjs'
        const pairs = inspectImport(inputs()).review.map(({fr, answers, accepted}) => {
            const forms = answers.map(a => a.toLowerCase().replace(/^(el|la|los|las) /, ''))
            const glosses = forms.map(a => exactSenses(a).flatMap(s => s.fr.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean)))
            const shared = glosses.length > 1 && glosses[0].some(g => glosses.every(set => set.includes(g)))
            return {fr, accepted, forms, shared}
        })
        console.log(JSON.stringify({verbs:catalogVerbs.map(v=>v.inf), pairs}))
    """], cwd=Path(__file__).resolve().parents[1]))
    a, b = mappings('mlconjug3'), mappings('verbecc')
    groups = [{term.strip().lower() for term in line.split(';')}
              for line in sample('thesaurus').splitlines() if line and not line.startswith('#')]
    if not groups:
        raise ValueError('Empty thesaurus')
    for pair in local['pairs']:
        forms = set(pair['forms'])
        pair['thesaurus'] = len(forms) > 1 and any(forms <= group for group in groups)
    return dict(mapping_counts=[len(a), len(b)], shared_verbs=len(a.keys() & b.keys()),
                same_template=sum(b.get(k) == v for k, v in a.items()),
                catalog=len(local['verbs']), missing=[sorted(set(local['verbs']) - d.keys()) for d in (a, b)],
                shared_prompts=local['pairs'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path, help='Local search cache outside this checkout')
    parser.add_argument('--fetch', action='store_true', help='Fetch missing public metadata and any requested samples')
    parser.add_argument('--probe', action='store_true', help='Compare three pinned data samples with local content')
    parser.add_argument('--topic', choices=QUERIES, help='Only search this topic')
    parser.add_argument('--limit', type=int, choices=(1, 2, 3), default=2)
    args = parser.parse_args()
    if args.cache.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
        parser.error('Use a private cache outside the checkout')
    args.cache.mkdir(parents=True, exist_ok=True)
    by_lane, unique, results = {}, set(), 0
    for lane, queries in QUERIES.items():
        if args.topic and args.topic != lane:
            continue
        candidates = {}
        for query in queries:
            found = search(query, args.cache, args.fetch)
            results += len(found)
            for r in found:
                if r.get('visibility') == 'public' and not r.get('private'):
                    candidates[r['id']] = r
        unique.update(candidates)
        by_lane[lane] = shortlist(lane, candidates.values(), args.limit)
    report = dict(results=results, public_projects=len(unique), lanes=by_lane)
    if args.probe:
        report['probe'] = compare(args.cache, args.fetch)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
