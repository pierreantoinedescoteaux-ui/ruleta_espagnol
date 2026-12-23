"""Private coverage probe for a local PCIC A1–A2 specific-notions inventory.

Only counts are printed. An optional private draft contains local keys. This is deliberately a spelling comparison. It never
redistributes the source, assigns levels to a word, or creates learner records.
"""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re

from enrich import elelex, label, normalize


class Inventory(HTMLParser):
    def __init__(self, series='A'):
        super().__init__()
        if series not in ('A', 'B'):
            raise ValueError('Expected paired A or B columns')
        self.series = series
        self.words = defaultdict(set)
        self.heading = self.band = self.item = None
        self.sections = set()
        self.cells = Counter()
        self.complex = []
        self.skipped = self.items = 0

    def handle_starttag(self, tag, attrs):
        props = dict(attrs)
        if tag == 'h2':
            h = re.fullmatch('p([0-9]+)', props.get('id',''))
            self.heading = int(h[1]) if h else None
            if self.heading:
                self.sections.add(self.heading)
        if tag == 'td' and self.heading:
            m = re.search(self.series.lower()+'([12])$', props.get('headers',''))
            self.band = self.series+m[1] if m else None
            if self.band:
                self.cells[self.band] += 1
        elif tag == 'li' and self.band:
            self.item = []
        elif self.item is not None:
            # A cross-reference, alternate rendering, example, use restriction
            # or fill-in pattern needs review. Skip the whole marked-up item.
            self.item.append('~')

    def handle_data(self, text):
        if self.item is not None:
            self.item.append(text)

    def handle_endtag(self, tag):
        if tag == 'li' and self.item is not None:
            self.items += 1
            parts = [word.strip() for word in ''.join(self.item).split(',')]
            if all(re.fullmatch('[a-záéíóúüñ]+', word) for word in parts):
                self.words[self.heading,self.band].update(parts)
            else:
                self.skipped += 1
                # Do not expand alternatives or treat each token as a card.
                # A line identifier is stable only within this source revision.
                terms=set(re.findall('[a-záéíóúüñ]+',normalize(''.join(self.item))))
                self.complex.append((self.items,self.heading,self.band,terms))
            self.item = None
        if tag == 'td':
            self.band = self.item = None


def load(file):
    return [json.loads(row) for row in file.read_text().splitlines() if row.strip()]


def review_lines(scan,cards,uses=None):
    """Prioritize editorial review. Even a line with every token still needs a sense check."""
    examples=defaultdict(set)
    for card in cards:
        text=normalize(card['es']+' '+card['example'])
        for token in set(re.findall('[a-záéíóúüñ]+',text)):
            examples[token].add(card['id'])
    # Keep the original label + primary example baseline comparable across runs.
    # An occurrence in a second example is still only a spelling clue.
    additional=set()
    if uses is not None:
        counts=Counter(c['es'] for c in cards)
        for row in uses:
            if counts[row[3]]!=1:
                raise ValueError('Reconcile inactive or ambiguous Spanish target at reference '+str(row[0]))
            additional.update(re.findall('[a-záéíóúüñ]+',normalize(row[4])))
    for line,theme,band,terms in scan.complex:
        missing=terms-examples.keys()
        seen=set.intersection(*(examples[t] for t in terms)) if terms and not missing else set()
        state='missing-token' if missing else 'same-card' if seen else 'inspect'
        result=dict(line=line,theme=theme,band=band,state=state,missing_count=len(missing),
                    sample_cards=sorted(seen)[:3])
        if uses is not None:
            result['missing_with_uses']=len(missing-additional)
        yield result


def verify_uses(scan,contents,file):
    # Ordinals are meaningful only for the agreed inventory text and parser.
    # This verifies the crosswalk. A person must judge the pedagogical fit.
    if sha256(contents).hexdigest()!='5d61462f6826103e141b56615ed44a9d0001027198af504ff2a859deae60be9a':
        raise ValueError('Reconcile the reference revision before comparing example numbers.')
    expected=Counter((n,theme,band) for n,theme,band,terms in scan.complex)
    rows=json.loads(file.read_text(encoding='utf-8'))
    if not isinstance(rows,list) or any(not isinstance(r,list) or len(r) not in (6,10)
                                        or any(not isinstance(v,str) or not v.strip() for v in r[3:6])
                                        for r in rows):
        raise ValueError('Invalid bilingual example link.')
    actual=Counter(tuple(row[:3]) for row in rows)
    if expected!=actual:
        raise ValueError('Missing, repeated or misplaced use. Recheck the reference and the examples.')
    print('Reviewed example links',len(actual),dict(Counter(band for n,theme,band in actual)))
    return rows


def compare(source, folder, lexicon, queue, review=None, expressions=None, uses=None):
    scan=Inventory()
    contents=source.read_bytes()
    scan.feed(contents.decode('utf-8-sig'))
    scan.close()
    if scan.sections!=set(range(1,21)) or not scan.items or not scan.cells['A1'] or scan.cells['A1']!=scan.cells['A2']:
        raise ValueError('Review the PCIC inventory format before using this comparison.')
    links=verify_uses(scan,contents,uses) if uses else None
    rows=load(folder/'dictionary.jsonl')
    dictionary=Counter(normalize(r['es']) for r in rows)
    match=elelex(lexicon,3)
    cards=load(folder/'active.jsonl')
    covered={label(c) for c in cards}
    # Surface possible reuse before drafting. A token in a sentence is a
    # lead, never sufficient evidence for a sense or for credit.
    in_examples=defaultdict(set)
    for card in cards:
        for token in re.findall(r'[a-záéíóúüñ]+',normalize(card.get('example','')+' '+card['es'])):
            in_examples[token].add(card['id'])
    early={normalize(r['es']) for r in rows if any(item['first_band'] in ('A1','A2') for item in match(r)[0])}
    paths={normalize(r['es']) for r in rows if r.get('path')}
    proposals={normalize(r['sense'][0]) for r in load(queue)}
    simple={k for k,v in dictionary.items() if v==1}
    groups=[set.union(*(words for (_,level),words in scan.words.items() if level==b)) for b in ('A1','A2')]
    print('Input SHA-256',sha256(contents).hexdigest())
    print(len(scan.sections),'themes,',scan.cells['A1'],'paired cells,',scan.items-scan.skipped,'plain lists,', scan.skipped,'excluded list items')
    print('| Inventory | Spellings | In dictionary | One source meaning | Has path | Early reading clue | Active | Missing active, one source meaning | Also in noun queue |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|')
    for name, words in [('A1',groups[0]), ('A2',groups[1]), ('Combined',set.union(*groups))]:
        nums=[len(words & pool) for pool in (words,dictionary.keys(),simple,paths,early,covered,simple-covered,proposals)]
        print('|',name,'|',' | '.join(map(str,nums)),'|')
    both=set.union(*groups)
    targets=(both & early & simple & paths)-covered
    flags=list(review_lines(scan,cards,links))
    print('Excluded items for human review (token proximity only)',dict(Counter(x['state'] for x in flags)))
    if links is not None:
        print('Rows with a missing spelling including linked uses',sum(x['missing_with_uses']>0 for x in flags))
    if expressions:
        # Never copy the reference lists or the absent tokens into the queue.
        with expressions.open('x',encoding='utf-8') as out:
            for row in flags:
                print(json.dumps(row,ensure_ascii=False),file=out)
    print('Useful for review if context fits',len(targets))
    print('Already occurs inside a card or example', len(targets & in_examples.keys()))
    if review:
        # Only reference Ruleta's own source rows. Never copy the inventory,
        # assign a CEFR band, activate dialogue slots or issue proficiency.
        draft=[dict(sense=[r['es'],r['fr'],r['code']],path=r['path'],possible_reuse=sorted(in_examples[normalize(r['es'])]),
            needs=['spoken use in Colombia','existing phrase or sentence key','unit fit',
                   'paired example','role and agreement']) for r in rows if normalize(r['es']) in targets]
        if len(draft)!=len(targets) or any(not d['path'] for d in draft):
            raise ValueError('Review queue no longer has an unambiguous dictionary link')
        with review.open('x',encoding='utf8') as out:
            for item in draft:
                print(json.dumps(item,ensure_ascii=False),file=out)
    print('Proposals with both signals',len((both & early & proposals)-covered))
    print('Unrepresented by these simple lists in both bands',sorted(n for n in scan.sections if not (scan.words[n,'A1']|scan.words[n,'A2'])))
    print('Active vocabulary overlap by section. Zero means no exact simple label in this sample.')
    for n in sorted(scan.sections):
        union=scan.words[n,'A1']|scan.words[n,'A2']
        print(n, len(union & covered),'/',len(union))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ['inventory','metadata','elelex','proposals']:
        p.add_argument(name,type=Path)
    p.add_argument('--review',type=Path,help='New private JSONL file for editorial checks')
    p.add_argument('--expressions',type=Path,help='New private JSONL coverage queue for the excluded items')
    p.add_argument('--uses',type=Path,help='Verify same-revision example links by line, section and band')
    args=p.parse_args()
    compare(args.inventory,args.metadata,args.elelex,args.proposals,args.review,args.expressions,args.uses)
