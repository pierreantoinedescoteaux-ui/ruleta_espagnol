"""Read-only orientation for a fresh agent. Python standard library, no network."""
from pathlib import Path
import json
import re
import sys
import unicodedata

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
DATA=json.loads((HERE/'routes.json').read_text())
BASE=str(HERE.relative_to(ROOT))
CITIES=json.loads((HERE/'palette.json').read_text())['stage']
GENERATORS=json.loads((HERE/'recipes.json').read_text())


def normalize(raw):
    name=unicodedata.normalize('NFKD',raw.casefold()).encode('ascii','ignore').decode()
    return ' '+' '.join(re.findall('[a-z0-9]+',name))+' '


def route(raw):
    q=normalize(raw)
    ambiguous=False
    if ' date ' in q:
        if re.search(r'\b(calendar|birth|expiry|expiration|today|what date|day|arrival|flight|time|departure|schedule|event|due)\b',q):
            q=q.replace(' date ',' time ')
        elif re.search(r'\b(on a|meeting a|dinner|first|romantic|coffee|for a|blind|lunch|someone)\s+date\b',q):
            q=q.replace(' date ',' dating ')
        else:
            ambiguous=True
            q=q.replace(' date ',' ')
    if re.search(r'\b(train for|train a|train my|train the|train at the gym)\b',q):
        q=q.replace(' train ',' ')
    hits=[]
    if ambiguous:
        hits.append(dict(files=['@assets/topics/time.webp','library.webp'],brief='AMBIGUOUS. Check calendar versus social invitation before choosing a recipe.'))
    if ' time ' in q:
        hits.append(dict(files=['@assets/topics/time.webp','@scripts/topic-time.py'],brief='Use the time reference for a calendar or schedule.'))
    for city in CITIES:
        if normalize(city) in q:
            refs=['art/'+city+'.webp','@assets/cities/trail-'+city+'.webp','plaza.py','palette.json','EXTRACT.md','motion/extracted/places.json','../review/city-parts.webp']
            if (ROOT/f'assets/{city}.webp').exists():
                refs.insert(0,'@assets/'+city+'.webp')
            if city=='bogota':
                refs.append('trail-comparison.webp')
            hits.append(dict(files=refs,job=city,brief='Inspect the original scenery for landmarks. For new work search library.py search cutout first and use CUTOUTS.md. For scene extraction use EXTRACT.md and python3 -B '+BASE+'/scout.py '+city+'. Keep the sky clear. The city draft below is a full reference.'))
    for entry in DATA['routes']:
        if any(normalize(word) in q for word in entry['keywords'].split('|')):
            hit=entry.copy()
            for key in (GENERATORS if hit.get('lead')=='furniture' else []):
                if normalize(key) in q:
                    hit['job']=key
                    break
            hits.append(hit)
    if not hits:
        for p in sorted((ROOT/'assets/topics').glob('*.webp')):
            if normalize(p.stem) in q:
                hits.append(dict(files=['@assets/topics/'+p.name],brief='Related local art. Confirm the intended meaning before reuse.'))
    return hits


def locate(item):
    path=ROOT/item[1:] if item.startswith('@') else HERE/item
    if not path.is_file() or not path.resolve().is_relative_to(ROOT):
        raise ValueError(item)
    return path.relative_to(ROOT)


def main(brief):
    hits=route(brief)
    print('Review only. Check current branch, authority and ART-PROGRESS.md before edits.')
    sound=any('SOUND-STUDY.md' in hit['files'] for hit in hits)
    if sound:
        print('Read',BASE+'/.agents/skills/ruleta-sound/SKILL.md')
        print('Check existing recordings, instrument coverage and rights. Share a short listening test for confirmation.')
        if len(hits)==1:
            for item in hits[0]['files']:
                print(' ',locate(item))
            return
    if len(hits)==1 and '@docs/areas/X.md' in hits[0]['files']:
        print(hits[0]['brief'])
        for item in hits[0]['files']:
            print(' ',locate(item))
        return
    print('Read',BASE+'/.agents/skills/ruleta-art/SKILL.md','and',BASE+'/GUIDE.md')
    print('Inspect the listed images at native and phone scale. Confirm subject, crop, live layers and fallback.')
    if not hits or any(hit['brief'].startswith('GAP') for hit in hits):
        from gaps import brief as gap_brief
        print(gap_brief(brief))
    if not hits:
        print('GAP. No curated match. Search by object and setting, then use the sourcing procedure in GUIDE.md.')
        print('Reference anchors: assets/rumbo.webp, assets/topics/coffee.webp and assets/topics/run.webp.')
    for hit in hits:
        print('\n'+hit['brief'])
        for item in hit['files']:
            print(' ',locate(item))
        if 'lead' in hit:
            print('Research lead only. Verify each model before importing.',DATA['leads'][hit['lead']])
        key=hit.get('job')
        if key:
            spec=GENERATORS.get(key,{})
            if 'file' in spec or 'pieces' in spec:
                print('Optional pinned CC0 study requires python3 -B',BASE+'/sourcekit.py fetch')
            print('python3 -B',BASE+'/library.py build',key,'--draft')
    print('\nIf the fit is weak, record the gap, compare an existing part with a licensed alternative and add a route plus a regression case.')
    print('Use a physical object or scene from the world. Reject icon shorthand, baked words and ungrounded figures.')


if __name__=='__main__':
    main(' '.join(sys.argv[1:]))
