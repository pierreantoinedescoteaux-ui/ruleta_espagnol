"""Collect, clean and parse sentences. Usage: corpus.py WORK
Reads WORK/dl, writes WORK/sent.tsv (source, group, count, es, fr) and WORK/parsed.pkl."""
import sys,re,bz2,json,collections,pickle,hashlib,os
from multiprocessing import Pool
W=sys.argv[1]; D=W+'/dl/'
def norm(s): return re.sub(r'\s+',' ',s.strip(' -–—"«»\t')).strip()
bad=re.compile(r'[\[\]{}<>♪#*=/\\|@_]|\.\.\.|…|http|\d{4,}')
def ok(s,lo=2,hi=12): return lo<=len(re.findall(r'\w+',s))<=hi and not bad.search(s)
rows=[]
def subtitles(limit=260000,step=19):
    # An evenly spread systematic sample, so that no film, year or genre dominates.
    c=collections.Counter(); fr={}
    with open(D+'os.es',encoding='utf8',errors='ignore') as a,open(D+'os.fr',encoding='utf8',errors='ignore') as b:
        for i,(x,y) in enumerate(zip(a,b)):
            if i%step: continue
            x,y=norm(x),norm(y)
            if not(ok(x,1) and ok(y,1)) or len(re.findall(r'[.!?]\s',x)): continue
            n,m=len(x.split()),len(y.split())
            if max(n,m)>2.5*min(n,m)+1: continue
            c[x]+=1; fr.setdefault(x,collections.Counter())[y]+=1
    for x,n in sorted(c.items(),key=lambda t:(-t[1],hashlib.md5(t[0].encode()).digest()))[:limit]:
        rows.append(('os','',n,x,fr[x].most_common(1)[0][0]))
def tatoeba():
    rd=lambda f:{l.split('\t')[0]:norm(l.rstrip('\n').split('\t')[2]) for l in bz2.open(D+f,'rt',encoding='utf8')}
    es,fr=rd('spa.tsv.bz2'),rd('fra.tsv.bz2'); linked=set()
    for l in bz2.open(D+'links.bz2','rt'):
        a,b=l.split()[:2]
        if a in es and b in fr and ok(es[a]) and ok(fr[b]): rows.append(('tat',b,1,es[a],fr[b])); linked.add(a)
    pool=sorted({es[a] for a in es if a not in linked and ok(es[a],2,10)},key=lambda s:hashlib.md5(s.encode()).digest())[:150000]
    for s in pool: rows.append(('pool','',1,s,''))
def massive():
    rd=lambda f:{(d:=json.loads(l))['id']:d for l in open(D+'1.0/data/'+f,encoding='utf8')}
    a,b=rd('es-ES.jsonl'),rd('fr-FR.jsonl')
    for i in a:
        if ok(a[i]['utt'],2,14): rows.append(('mas',a[i]['scenario']+'/'+a[i]['intent'],1,norm(a[i]['utt']),norm(b[i]['utt'])))
def voyage():
    for l in open(D+'wv_fr.txt',encoding='utf8'):
        m=re.match(r'\{\{Traduction\|([^|]*)\|([^|]*)\|',l)
        if l.startswith('=='): sec=l.strip('= \n')
        if m: rows.append(('wvf',sec,1,m[2],m[1]))
    for l in open(D+'wv_en.txt',encoding='utf8'):
        if l.startswith('=='): sec=l.strip('= \n')
        m=re.match(r"[;:]?\s*;?\s*([^:]+?)\s*:\s*(.+?)\s*(\(''|\(|$)",l)
        if m and l.startswith(';'): rows.append(('wve',sec,1,m[2].strip("' "),m[1].strip("' ")))
def parse(chunk):
    import spacy; 
    es,fr=chunk; out=[]
    nlp=spacy.load('es_core_news_md',disable=['ner'])
    for d in nlp.pipe(es,batch_size=512):
        out.append([(t.text,t.lemma_,t.pos_,t.dep_,t.head.i,str(t.morph)) for t in d])
    nf=spacy.load('fr_core_news_sm',disable=['ner']); of=[]
    for d in nf.pipe(fr,batch_size=512): of.append([(t.text,t.lemma_,t.pos_,t.dep_,t.head.i,'') for t in d])
    return out,of
if __name__=='__main__':
    if not os.path.exists(W+'/sent.tsv'):
        subtitles(); tatoeba(); massive(); voyage()
        with open(W+'/sent.tsv','w',encoding='utf8') as f:
            for r in rows: f.write('\t'.join(str(x).replace('\t',' ') for x in r)+'\n')
    R=[l.rstrip('\n').split('\t') for l in open(W+'/sent.tsv',encoding='utf8')]
    print(collections.Counter(r[0] for r in R),flush=True)
    E=sorted({r[3] for r in R}); F=sorted({r[4] for r in R if r[4]}); k=24
    with Pool(4) as p: res=p.map(parse,[(E[i::k],F[i::k]) for i in range(k)],chunksize=1)
    pe,pf={},{}
    for i,(a,b) in enumerate(res): pe.update(zip(E[i::k],a)); pf.update(zip(F[i::k],b))
    pickle.dump((R,pe,pf),open(W+'/parsed.pkl','wb'),protocol=5); print(len(pe),len(pf))
