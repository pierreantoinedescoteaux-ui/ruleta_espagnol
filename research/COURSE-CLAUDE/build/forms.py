"""Surface word-form frequency list, the classic frequency course used as a baseline: form -> the items it brings.
Usage: forms.py WORK  ->  WORK/forms.json"""
import sys,pickle,collections,json
W=sys.argv[1]; k=pickle.load(open(W+'/kb.pkl','rb')); c=collections.Counter(); it={}
for r in k['R']:
    if r[0]!='os': continue
    for t in k['A'][r[3]]:
        if t[1] and 'BAD' not in t[4]: c[t[0]]+=int(r[2]); it.setdefault(t[0],collections.Counter())[tuple(t[4])]+=1
json.dump([(f,list(it[f].most_common(1)[0][0])) for f,n in c.most_common(12000)],open(W+'/forms.json','w'),ensure_ascii=False)
