"""Local topic-first shortlist. No network access, publishing or learner data."""
import argparse
from collections import Counter, defaultdict
import csv
from hashlib import sha256
import json
import math
from pathlib import Path
import re
from runpy import run_path
import sqlite3

from discovery_vectors import external

Inventory = run_path(str(Path(__file__).with_name('pcic-audit.py')))['Inventory']
TAGS = {'Nom':'NC','Verbe':'V','Adjectif':'A','Adverbe':'R','Pronom':'P',
        'Préposition':'SP','Conjonction':'C'}
# Princeton WordNet 3.0. Each is a discovery query, never a context binding.
BRANCHES = {
    'Animaux':'00015388', 'Oiseaux':'01503061','Mammifères':'01861778',
    'Mammifères aquatiques':'02062017','Insectes':'02159955','Poissons':'02512053',
    'Sports et jeux':'00523513','Parties du corps':'05220461','Émotions':'07480068',
    'Fruits':'07705931','Aliments':'07555863','Vêtements':'03051540',
    'Meubles':'03405725','Véhicules':'04524313','Outils':'04451818',
    'Légumes':'07707451','Plantes':'00017222','Boissons':'07881800',
}
ALIASES = {'Animaux':{'Zoologie'},'Sports et jeux':{'Sport'},'Parties du corps':{'Anatomie'},
           'Émotions':{'Sentiments'},'Meubles':{'Mobilier'},'Insectes':{'Entomologie'}}


class Sections(Inventory):
    """Keep numeric curriculum subheadings private. Skip restricted or multiword source items."""
    def handle_starttag(self,tag,attrs):
        super().handle_starttag(tag,attrs)
        if tag in ('h2','h3','h4','h5'):
            self.heading = None
            self.capture = bool(re.fullmatch(r'p[0-9_]+',dict(attrs).get('id','')))
    def handle_data(self,text):
        if getattr(self,'capture',False) and text.strip():
            match=re.match(r'\s*(\d+(?:\.\d+)*)\.\s+',text)
            if match and '[-]' not in text:
                self.heading=match[1]
            self.capture=False
        super().handle_data(text)


def descend(tree, root):
    pending,seen=[root],set()
    while pending:
        node=pending.pop()
        if node not in seen:
            seen.add(node)
            pending.extend(tree.get(node,()))
    return seen


def frequency(files):
    common={}
    for line in files.subtitles.read_text().splitlines():
        word,n=line.rsplit(' ',1)
        common[word]=int(n)
    learning=defaultdict(int)
    with files.elelex.open() as fp:
        for row in csv.DictReader(fp,delimiter='\t'):
            for pos,tag in TAGS.items():
                if row['tag'].startswith(tag):
                    learning[row['word'],pos]+=int(float(row['nb_doc@a1'])+float(row['nb_doc@a2']))
    return common,learning


def queue(files):
    common,learning=frequency(files)
    curriculum=defaultdict(set)
    for file,series in [(files.a,'A'),(files.b,'B')]:
        scan=Sections(series)
        scan.feed(file.read_text())
        for (heading,band),words in scan.words.items():
            if not heading:continue
            for w in words:
                curriculum[w].add((heading,band))
    if not curriculum:raise ValueError('Missing curriculum tables')
    db=sqlite3.connect(files.database.resolve().as_uri()+'?mode=ro',uri=True)
    tree=defaultdict(set)
    for child,parent in db.execute('select synset,parent from broader'):
        tree[parent].add(child)
    classes=defaultdict(set)
    for label,offset in BRANCHES.items():
        for child in descend(tree,offset+'-n'):
            classes[child].add(label)
    means=defaultdict(set)
    for i,concept in db.execute('select entry_id,synset from sense'):
        means[i].add(concept)
    entries=db.execute('select id,source,head,original from entry order by id').fetchall()
    active={w for _,src,w,_ in entries if src=='course'}
    counts=Counter(w for _,src,w,_ in entries if src=='dictionary')
    paths=set()
    for i,src,w,payload in entries:
        row=json.loads(payload)
        if src!='dictionary':continue
        path=row.get('path',[])
        if path:paths.add(tuple(path))
        pos=row['pos']
        branches=Counter(t for cid in means[i] for t in classes[cid])
        agreed=sorted(k for k,n in branches.items() if n==1 and
                      set(path)&({k}|ALIASES.get(k,set())))
        # Frequency ranks a short list only. It never resolves an ambiguous translation.
        priority=math.log1p(common.get(w,0))+math.log1p(learning[w,pos])
        status='review'
        if row.get('origin')=='conflict' or counts[w]>1: status='ambiguous'
        elif agreed and pos=='Nom' and row.get('gender') in ('m','f'):status='corroborated'
        if w in active or row.get('card'):status='existing'
        yield dict(key=[row['es'],row['fr'],row['code']],pos=pos,gender=row.get('gender'),path=path,
                   classes=sorted(branches),agreement=agreed,sections=sorted(curriculum.get(w,())),
                   beginner=bool(learning[w,pos]),frequency=w in common,rank=round(priority,3),status=status)
    print('Dictionary paths',len(paths),'PCIC headings with single-word entries',len({k for links in curriculum.values() for k,b in links}))
    db.close()


def shortlists(pool, limit):
    """Group an already ranked queue. Repeated evidence must not consume another place."""
    groups=defaultdict(list)
    for row in pool:
        if row['status']=='existing':
            continue
        labels=set()
        if row['path']:
            labels.add(('dictionary','/'.join(row['path'])))
        labels.update(('concept',label) for label in row['classes'])
        labels.update(('curriculum',heading) for heading,_ in row['sections'])
        if row['pos'] in ('Adjectif','Adverbe','Préposition','Pronom','Conjonction'):
            labels.add(('grammar',row['pos']))
        for label in labels:
            if len(groups[label])<limit:
                groups[label].append(row)
    for (method,label),rows in sorted(groups.items()):
        yield dict(method=method,label=label,candidates=rows)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    for k in ('database','subtitles','elelex','a','b','out'):
        parser.add_argument(k,type=Path)
    parser.add_argument('--shortlists',type=Path,help='Private lists of review candidates by topic')
    parser.add_argument('--top',type=int,default=20)
    opts=parser.parse_args()
    if opts.top<1:parser.error('--top needs a positive integer')
    lists=external(opts.shortlists) if opts.shortlists else None
    if lists and (lists.exists() or lists==opts.out.resolve()):
        parser.error('Use a distinct new file for the shortlists')
    out=external(opts.out)
    pool=sorted(queue(opts),key=lambda r:(-r['rank'],r['key']))
    with out.open('x') as fp:
        for item in pool: print(json.dumps(item,ensure_ascii=False),file=fp)
    if lists:
        report=Counter()
        with lists.open('x') as fp:
            for group in shortlists(pool,opts.top):
                print(json.dumps(group,ensure_ascii=False),file=fp)
                report[group['method']]+=1
        print('Lists with candidates',dict(report))
    print(dict(Counter(row['status'] for row in pool)))
    for field in ('database','subtitles','elelex','a','b'):
        print(field,sha256(getattr(opts,field).read_bytes()).hexdigest())
if __name__=='__main__':
    main()
