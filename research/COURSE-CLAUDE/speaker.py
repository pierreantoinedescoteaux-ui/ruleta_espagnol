"""A second, structurally different judge. A French->Spanish translation model plays the learner: it must express each
French message using ONLY word forms the learner's knowledge can produce. It may paraphrase. It never sees my item sets
for the message, or the reference. A sentence transformer then compares what it said with the message.
Usage: speaker.py WORK dev|test [messages per source]"""
import sys,os,json,pickle,re,time,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,torch
from bench import *
from transformers import MarianMTModel,MarianTokenizer,LogitsProcessor,LogitsProcessorList
class Only(LogitsProcessor):
    def __init__(s,tok,words):
        s.eos=tok.eos_token_id; s.pad=tok.pad_token_id; V=tok.get_vocab(); n=len(V); s.trie=[{}]; s.term=[False]
        for w in words:
            node=0
            for p in tok.convert_tokens_to_ids(tok.spm_target.encode(w,out_type=str)):
                if p==tok.unk_token_id: node=None; break
                if p not in s.trie[node]: s.trie[node][p]=len(s.trie); s.trie.append({}); s.term.append(False)
                node=s.trie[node][p]
            if node: s.term[node]=True
        s.punct=[i for t,i in V.items() if re.fullmatch(r'▁?[.,!?¿¡:;]+',t)]; s.root=list(s.trie[0]); s.n=n; s.mask={}
    def m(s,node):
        if node not in s.mask:
            a=list(s.trie[node]); a+= s.root+s.punct+[s.eos] if s.term[node] or node==0 else []; v=torch.full((s.n,),-float('inf')); v[a]=0; s.mask[node]=v
        return s.mask[node]
    def __call__(s,ids,sc):
        for r in range(ids.shape[0]):
            node=0
            for t in ids[r].tolist()[1:]:
                if t in s.trie[node]: node=s.trie[node][t]
                elif s.term[node] and t in s.trie[0]: node=s.trie[0][t]
                else: node=0
            sc[r]=sc[r]+s.m(node)[:sc.shape[1]]
        return sc
if __name__=='__main__':
    W,part=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 100; torch.set_num_threads(4); w=World(W); full=w.w.copy(); w.lean()
    tk=MarianTokenizer.from_pretrained('Helsinki-NLP/opus-mt-fr-es'); mt=MarianMTModel.from_pretrained('Helsinki-NLP/opus-mt-fr-es',revision='refs/pr/3',use_safetensors=True).eval()  # same weights in a format that cannot run code
    from sentence_transformers import SentenceTransformer
    st=SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2',device='cpu'); enc=lambda t:st.encode(t,batch_size=128,normalize_embeddings=True,show_progress_bar=False)
    F=json.load(open(W+'/forms.json')); FI=[(f,[w.id[i] for i in it if i in w.id],len(it)) for f,it in F]
    fr=w.planw(w.w,3000,'freq'); so=w.planw(w.w,3000,'soft',lam=.4,gamma=.5); form=[]; kn=set(); 
    P={'course':w.course(True),'CEFR lexicon':w.cefr(),'item frequency':fr,'engine':so}
    rng=np.random.default_rng(9); Q=[]; eng_ids={id(m) for m in w.S['data']['wve']}  # the English phrasebook has no French side
    for k,ms in w.sets[part].items():
        by={}; [by.setdefault(m['key'],m) for m in ms if m['fr'] and id(m) not in eng_ids]; v=list(by.values()); Q+=[(k,v[i]) for i in rng.permutation(len(v))[:N]]
    fren=[m['fr'] for _,m in Q]; qe=enc(fren); re_=enc([m['es'] for _,m in Q]); src=tk(fren,return_tensors='pt',padding=True); nm={x for f in fren for x in re.findall(r'(?<=\w )[A-ZÉ]\w+',f)}
    res={}; t0=time.time()
    def speak(words):
        lp=LogitsProcessorList([Only(tk,words)]); out=[]
        with torch.no_grad():
            for i in range(0,len(fren),50): g=mt.generate(input_ids=src.input_ids[i:i+50],attention_mask=src.attention_mask[i:i+50],num_beams=3,max_new_tokens=24,logits_processor=lp); out+=tk.batch_decode(g,skip_special_tokens=True)
        e=enc(out); return out,.5*(e*qe).sum(1)+.5*(e*re_).sum(1)
    for b in(400,800,1600):
        for n,o in P.items():
            known=w.none.copy(); known[o[:np.searchsorted(np.cumsum(w.cost[o]),b,side='right')]]=True
            ws={f for f,it,c in FI if len(it)==c and known[it].all()}; ws|={x.capitalize() for x in ws}|nm
            out,s=speak(ws); r={k:np.mean([x>=.9 for (q,_),x in zip(Q,s) if q==k]) for k in w.sets[part]}; res[n,b]=(out,s)
            print(f'{b:5d} {n:16} forms {len(ws)//2:5d} | said it: '+'  '.join(f'{k} {100*v:.0f}%' for k,v in r.items())+f'  | mean similarity {s.mean():.3f}',round(time.time()-t0),flush=True)
    pickle.dump((Q,res),open(W+f'/speaker_{part}.pkl','wb'))
    for i in list(range(0,len(Q),max(1,len(Q)//14))): print(fren[i],'|| course:',res['course',400][0][i],f"{res['course',400][1][i]:.2f}",'|| engine:',res['engine',400][0][i],f"{res['engine',400][1][i]:.2f}")
