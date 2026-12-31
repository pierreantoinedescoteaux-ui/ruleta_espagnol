"""Turn parsed sentences into reusable knowledge items, with no per-word or per-topic rules.

Item kinds
  W:lemma|POS     a word sense-free lexeme (content words) or a function word
  E:cell:ending   a verb ending shared by every regular verb       learned once
  S:lemma:stem    an irregular stem (tener -> teng, tien)          reuses the regular endings
  F:lemma:form    a form no rule explains (es, fue, hizo)
  M:...           noun/adjective number and gender marking
  V:lemma>x       what a verb selects (ir>a+VERB, acordar>se, gustar>dat), kept only when unusually frequent
  X:...           clause patterns (relative que, si-clause, estar+gerund, haber+participle ...)
  P:words         a fixed expression whose French does not translate word by word
Usage: knowledge.py WORK  ->  WORK/kb.pkl"""
import sys,re,pickle,collections,math,unicodedata,json
import numpy as np
W=sys.argv[1] if __name__=='__main__' else None
strip=lambda s:''.join(c for c in unicodedata.normalize('NFD',s) if c not in '\u0301\u0308')  # keep ñ
def phon(s):
    s=strip(s.lower()); s=re.sub('qu(?=[ei])','k',s); s=re.sub('gu(?=[ei])','G',s); s=re.sub('g(?=[ei])','j',s)
    s=re.sub('c(?=[ei])','s',s); return re.sub('c','k',s).replace('z','s').replace('g','G').replace('v','b')
CL={'me','te','se','lo','la','le','nos','os','los','las','les'}

class Verbs:
    """Learns the regular endings from a paradigm table; every other form is an exception."""
    def __init__(s,path,lemmas=None):
        s.an=collections.defaultdict(list); cnt=collections.defaultdict(collections.Counter)
        for l in open(path,encoding='utf8'):
            p=l.rstrip('\n').split('\t')
            if len(p)<3 or not p[2].startswith('V;') or ' ' in p[1] or ' ' in p[0]: continue
            lem,form,f=p; base=re.sub(r'se$','',lem)
            if not re.search('[aeií]r$',base): continue
            fs=f.split(';')[1:]; cl='PRO' in fs
            if cl: fs=fs[:max(i for i,x in enumerate(fs) if x in('ACC','DAT'))]
            if 'FUT' in fs and 'SBJV' in fs: continue
            if 'V.CVB' in fs: cell='GER'
            elif 'V.PTCP' in fs: cell='PART'
            elif 'NFIN' in fs or not fs: cell='INF'
            else:
                per=[x for x in fs if x in'123']; num='PL' if 'PL' in fs else 'SG'
                if not per: continue
                pn=per[0]+num
                if 'FORM' in fs and per[0]=='2': pn='3'+num
                m='IMP' if 'IMP' in fs else 'COND' if 'COND' in fs else 'SUBJ' if 'SBJV' in fs else 'IND'
                t='IPFV' if 'IPFV' in fs else 'PRET' if 'PFV' in fs else 'PAST' if 'PST' in fs else 'FUT' if 'FUT' in fs else 'PRS'
                if pn=='2PL' : pass
                cell=m+('' if m in('COND','IMP') else '.'+t)+'.'+pn
            s.an[form.lower()].append((base,cell,cl))
            if not cl and base==lem and cell!='INF': (e:=s.end(base,form)) and cnt[base[-2:].replace('í','i'),cell].update([e])
        s.rule={k:{e for e,n in c.items() if e and n>.35*sum(c.values())} or {c.most_common(1)[0][0]} for k,c in cnt.items()}
    @staticmethod
    def end(lem,form):
        a,b=phon(lem[:-2]+'a')[:-1],phon(form)
        return b[len(a):] if b.startswith(a) else ''
    def items(s,lem,cell,form):
        """Which reusable parts produce this form?"""
        if cell=='INF': return []
        cls=lem[-2:].replace('í','i'); R=s.rule.get((cls,cell),set()); f=phon(form); st=phon(lem[:-2]+'a')[:-1]
        for e in R:
            if f==st+e: return [f'E:{cell}:{e}']
        for e in sorted(R,key=len,reverse=True):
            if f.endswith(e) and len(f)>len(e)+1: return [f'E:{cell}:{e}',f'S:{lem}:{f[:-len(e)]}']
        return [f'F:{lem}:{strip(form.lower())}']
    @staticmethod
    def guess(tok,lemma,morph):
        # The paradigm table lacks whole verbs, including tener, querer and venir. Fall back on the tagger.
        m=re.match(r'(.*?(?:[aeií]r|ndo))((?:me|te|se|nos|los?|las?|les?)+)$',strip(tok)); cl=bool(m) and m[2]!='' and not re.search('[aeií]r$|ndo$',tok)
        if cl and m[1][-1]=='r': return (m[1],'INF',True)
        if not re.search('[aeií]r$',lemma) or len(lemma)<3: return None
        g=dict(x.split('=') for x in morph.split('|') if '=' in x); vf=g.get('VerbForm')
        if vf in('Inf','Ger','Part'): return (lemma,{'Inf':'INF','Ger':'GER','Part':'PART'}[vf],cl)
        if vf!='Fin' or 'Person' not in g: return None
        pn=g['Person']+('PL' if g.get('Number')=='Plur' else 'SG')
        t={'Pres':'PRS','Imp':'IPFV','Past':'PRET','Fut':'FUT'}.get(g.get('Tense'),'PRS'); m=g.get('Mood')
        if m=='Cnd': return (lemma,'COND.'+pn,cl)
        if m=='Imp': return (lemma,'IMP.'+pn,cl)
        return (lemma,'SUBJ.'+('PAST' if t in('IPFV','PRET') else t)+'.'+pn if m=='Sub' else 'IND.'+t+'.'+pn,cl)
    def analyse(s,tok,lemma,morph,freq):
        c=s.an.get(tok.lower())
        if not c: return s.guess(tok.lower(),lemma,morph)
        imp='Mood=Imp' in morph; sub='Mood=Sub' in morph; fin='VerbForm=Fin' in morph; part='VerbForm=Part' in morph
        per=re.search(r'Person=(\d)',morph)
        def sc(a):
            l,cell,cl=a
            return (4*(l==lemma)+math.log1p(freq.get(l,0))*.4+1.5*(cell.startswith('IMP')==imp)+1*(cell.startswith('SUBJ')==sub)
                    +(1 if per and cell[-3:-2]==per[1] else 0)+(1 if (cell in('GER','INF','PART'))!=fin else 0)+(1 if (cell=='PART')==part else 0))
        return max(c,key=sc)

CONT={'NOUN':'N','ADJ':'A','VERB':'V','AUX':'V'}
NAMES=set()  # words the corpus writes with a capital mid-sentence more often than without
def analyse(par,V,vf):
    """Sentence -> tokens [(surface, unit, lemma, pos, [items], dep, head)], None if untrustworthy."""
    out=[]
    for i,(t,l,p,dep,h,m) in enumerate(par):
        low=t.lower(); l=l.lower().split(' ')[0]
        if p in('PUNCT','SPACE','SYM'): out.append((low,None,l,p,[],dep,h,m)); continue
        if low in NAMES and t[:1].isupper() or (p=='NUM' and re.search(r'\d',t)): out.append((low,None,l,'PROPN',[],dep,h,m)); continue
        if p=='PROPN': p='NOUN'; l=low
        it=[]
        va=V.analyse(t,l,m,vf) if p in('VERB','AUX') or (p in('PROPN','ADJ','NOUN') and i==0) else None
        if va and p not in('VERB','AUX') and va[1]!='INF' and not va[2]: va=None
        if va:
            l,cell,cl=va; b=low; c2=[]
            if cl:
                while True:
                    m2=re.match(r'(.*?)(me|te|se|los?|las?|les?|nos)$',b)
                    if not m2 or len(c2)>=2 or len(m2[1])<2: break
                    x=re.search(r'(me|te|se|nos|los|las|les|lo|la|le)$',b)[1]; b=b[:-len(x)]; c2.append(x)
                    if any(a[0]==l and a[1]==cell and not a[2] for a in V.an.get(b,[])+V.an.get(strip(b),[])): break
            it=[f'W:{l}|V']+V.items(l,cell,b)+[f'W:{x}|f' for x in c2]+(['X:enclitic'] if c2 else [])
            out.append((low,it[0],l,'VERB',it,dep,h,m+'|cell='+cell+('|clit='+'+'.join(c2) if c2 else ''))); continue
        if p in('VERB','AUX'): out.append((low,'BAD',l,p,['BAD'],dep,h,m)); continue
        if p=='NOUN':
            it=[f'W:{l}|N']
            if 'Number=Plur' in m and l!=low: it.append('M:plural')
        elif p=='ADJ':
            it=[f'W:{l}|A']
            if 'Number=Plur' in m and l!=low: it.append('M:plural')
            if 'Gender=Fem' in m and low.rstrip('s').endswith('a') and not l.endswith('a'): it.append('M:adj.fem')
        elif p=='ADV' and low.endswith('mente') and len(low)>7: it=[f'W:{low}|f','M:mente']
        else: it=[f'W:{low}|f']
        out.append((low,it[0],l,p,it,dep,h,m))
    return out

def clause(toks):
    """Clause patterns and verb selection candidates, read off the parse."""
    X=set(); C=set(); n=len(toks); kids=collections.defaultdict(list)
    for i,t in enumerate(toks):
        if t[6]!=i: kids[t[6]].append(i)
    for i,t in enumerate(toks):
        low,u,l,p,it,dep,h,m=t
        if p=='VERB':
            mk=[toks[k] for k in kids[i] if toks[k][5] in('mark','case') or toks[k][3]=='SCONJ']
            for k in mk:
                d=dep.split(':')[0]
                if d in('advcl','ccomp','acl','xcomp','csubj') and h!=i: X.add(f'X:{d}:{k[0]}')
            if dep.startswith('acl:relcl') or (dep=='acl' and any('Rel' in toks[k][7] for k in kids[i])): X.add('X:relative')
            cell=m.split('|cell=')[1].split('|')[0] if '|cell=' in m else ''
            for k in kids[i]:
                a=toks[k]
                if a[3]=='VERB' and a[5].startswith('aux'):
                    if cell=='GER': X.add('X:progressive')
                    elif cell=='PART': X.add('X:perfect' if a[2]=='haber' else 'X:passive')
                    elif cell=='INF':
                        j=[toks[q][0] for q in range(k+1,i) if toks[q][3] in('ADP','SCONJ')]
                        C.add((a[2],(j[0] if j else '0')+'+INF'))
                if a[3]=='PRON' and k<i and 'Reflex=Yes' in a[7] or (a[0]=='se'): C.add((l,'se'))
                if a[3]=='PRON' and 'Case=Dat' in a[7] and k<i and 'Reflex' not in a[7]: C.add((l,'dat'))
                if a[3]=='VERB' and a[5] in('xcomp','ccomp','advcl','csubj','obj') and k>i:
                    c2=a[7].split('|cell=')[1].split('|')[0] if '|cell=' in a[7] else ''
                    j=[toks[q][0] for q in range(i+1,k) if toks[q][3] in('ADP','SCONJ')]
                    if c2=='INF': C.add((l,(j[0] if j else '0')+'+INF'))
                    elif j and c2.startswith('SUBJ'): C.add((l,j[0]+'+SUBJ'))
                if a[3] in('NOUN','PRON','PROPN') and a[5] in('obl','obj','obl:arg') and k>i:
                    c3=[toks[q][0] for q in kids[k] if toks[q][5]=='case' and q>i]
                    if c3: C.add((l,c3[0]+'+N'))
            if 'clit=' in m and 'se' in m.split('clit=')[1].split('+'): C.add((l,'se'))
            if cell.startswith('IMP') : X.add('X:command')
            if cell.startswith('SUBJ') and h!=i: X.add('X:subordinate subjunctive')
        if low=='que' and any(toks[q][0] in('más','menos','mejor','peor','mayor','menor') for q in range(max(0,i-4),i)): X.add('X:comparison')
    return X,C

def ibm1(pairs,it=6):
    """IBM Model 1 by EM over lemma pairs: a bilingual dictionary with no dictionary."""
    ei,fi={},{}; A=[];B=[];S=[]
    for s,(e,f) in enumerate(pairs):
        e=[ei.setdefault(x,len(ei)) for x in e]; f=[fi.setdefault(x,len(fi)) for x in f+['NULL']]
        for x in e:
            A+= [x]*len(f); B+=f; S+=[s]*len(f)
    A=np.array(A);B=np.array(B);S=np.array(S); key=A.astype(np.int64)*len(fi)+B; uk,inv=np.unique(key,return_inverse=True)
    pos=S.astype(np.int64)*4096
    # token id of the Spanish side inside its sentence, to normalise the posteriors
    tok=np.cumsum(np.r_[True,(B[:-1]==fi['NULL'])])-1
    t=np.ones(len(uk)); fu=uk%len(fi)
    for _ in range(it):
        w=t[inv]; z=np.bincount(tok,w); post=w/z[tok]; c=np.bincount(inv,post,len(uk)); t=c/np.bincount(fu,c,len(fi))[fu]
    # p(fr | es) from the final counts
    eu=uk//len(fi); q=c/np.bincount(eu,c,len(ei))[eu]; E=list(ei);F=list(fi); d=collections.defaultdict(list)
    for a,b,pv,n in zip(eu,fu,q,c):
        if pv>.008 and n>.8 and F[b]!='NULL': d[E[a]].append((float(pv),F[b]))
    return {k:sorted(v,reverse=True)[:15] for k,v in d.items()}

if __name__=='__main__':
    R,pe,pf=pickle.load(open(W+'/parsed.pkl','rb')); V=Verbs(W+'/dl/unimorph.tsv')
    print({k:v for k,v in list(V.rule.items()) if k[1] in('IND.PRS.1SG','IND.PRS.3SG','IND.PRET.3SG')})
    # an expression is literal when its content words are visibly there in French
    vf=collections.Counter(l.lower().split(' ')[0] for r in R if r[0]=='os' for (_,l,p,*_x) in pe[r[3]] if p in('VERB','AUX'))
    up,lo=collections.Counter(),collections.Counter()
    for p in pe.values():
        for i,t in enumerate(p):
            if i and t[0][:1].isupper() and p[i-1][2]!='PUNCT': up[t[0].lower()]+=1
            elif not t[0][:1].isupper(): lo[t[0].lower()]+=1
    NAMES.update(w for w,n in up.items() if n>2*lo[w]); print(len(NAMES),'names')
    A={s:analyse(p,V,vf) for s,p in pe.items()}
    fl={s:[t[1].lower() for t in p if t[2] not in('PUNCT','SPACE')] for s,p in pf.items()}
    con=lambda a:[t[1] for t in a if t[1] and t[1]!='BAD']
    osr=[r for r in R if r[0]=='os']; D=ibm1([(con(A[r[3]]),fl[r[4]]) for r in osr if len(con(A[r[3]]))>0])
    print({k:D.get(k) for k in('W:tener|V',)})
    # --- verb selection, kept when a verb takes a marker far more than verbs in general
    cv=collections.Counter(); c1=collections.Counter(); cx=collections.Counter(); N=0; cl={}
    for s,a in A.items(): cl[s]=clause(a)
    for r in osr:
        n=int(r[2]); a=A[r[3]]
        for l in {t[2] for t in a if t[3]=='VERB'}: c1[l]+=n; N+=n
        for c in cl[r[3]][1]: cv[c]+=n; cx[c[1]]+=n
    keep={c for c,n in cv.items() if n>=12 and n/c1[c[0]]>=.08 and (n/c1[c[0]])/(cx[c[1]]/N)>=2.5 and not c[1].startswith('0')}
    print(len(keep),sorted(keep,key=lambda c:-cv[c])[:60])
    # --- fixed expressions: frequent, sticky, and French does not contain the parts
    g=collections.Counter(); u=collections.Counter(); lit=collections.defaultdict(float); T=0
    for r in osr:
        a=[t for t in A[r[3]]]; n=int(r[2]); f=set(fl[r[4]])
        ex=[t[1] is not None and t[1]!='BAD' and any(q in f for pv,q in D.get(t[1],[])) for t in a]
        for i,t in enumerate(a): u[t[0]]+=n; T+=n
        for k in(2,3,4):
            for i in range(len(a)-k+1):
                w=a[i:i+k]
                if any(t[1] is None or t[1]=='BAD' for t in w): continue
                key=tuple(t[0] for t in w); g[key]+=n; c=[x for x,t in zip(ex[i:i+k],w) if not t[1].endswith('|f') or len(t[0])>3]; lit[key]+=n*(sum(c)/len(c) if c else 1)
    ph={}
    for key,n in g.items():
        if n<25: continue
        pmi=math.log(n/T)-sum(math.log(u[w]/T) for w in key); L=lit[key]/n
        if pmi/(len(key)-1)>2.2 and L<.35: ph[key]=(n,round(pmi,2),round(L,2))
    # drop pieces that only live inside a longer kept expression
    for key in list(ph):
        for o in ph:
            if len(o)>len(key) and any(o[i:i+len(key)]==key for i in range(len(o))) and g[o]>.6*g[key]: ph.pop(key,None); break
    print(len(ph),[' '.join(k) for k in sorted(ph,key=lambda k:-ph[k][0])[:120]])
    pickle.dump(dict(R=R,A=A,cl=cl,keep=keep,ph=ph,D=D,fl=fl,rule=V.rule,names=NAMES),open(W+'/kb.pkl','wb'),protocol=5)
