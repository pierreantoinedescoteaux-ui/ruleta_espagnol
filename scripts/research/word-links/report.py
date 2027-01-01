"""Rebuild the standalone review and verify sampling, decisions and totals."""
import csv
import sys
from collections import Counter
from pathlib import Path
from audit import BASE, HERE, read_data, choose, sample_rows
from retest import refined, run
from confirm import cautious, confirm

path = sys.argv[1]
links, pool = read_data(path)
first = sample_rows(path)
second = run(path)
mixed, accepted = confirm(path)
third = mixed + [r for r in accepted if r not in mixed]
trials = [
    ('initial', 'Overlap with a forced choice', [(x,a) for x,a,b,r in first], lambda x:choose(x,pool[x[3]])[0]),
    ('strict', 'Whole French words and word class', [(x,b) for x,a,b,r in first], lambda x:choose(x,pool[x[3]])[1]),
    ('refined', 'Compound checks', [(x,c) for x,a,b,c in second], lambda x:refined(x,pool[x[3]])),
    ('confirmation', 'Final conservative rule', third, lambda x:cautious(x,pool[x[3]]))
]
with (HERE/'review.tsv').open() as f:
    reviews = list(csv.DictReader(f,delimiter='\t'))
assert len(reviews)==sum(len(t[2]) for t in trials)
assert len({x for t in trials for x,_ in t[2]})==436
summary = []
details = []
for name, title, rows, predict in trials:
    labels = [r for r in reviews if r['trial']==name]
    assert len(rows)==len(labels)
    decisions = sum(bool(predict(x)) for x in links)
    details += ['', '## '+title, '', 'Rows 1–100 are the uniform sample.']
    if len(rows)>100:
        details += ['The following rows extend the same random draw to 100 proposed links.']
    details += ['', '| # | Spanish | French | Word | Intended reading | Proposal | Verdict | Reason for concern |',
                '|---:|---|---|---|---|---|---|---|']
    for i,((x,pick),label) in enumerate(zip(rows,labels),1):
        assert (str(i),x[0],x[3])==(label['row'],label['study_id'],label['lemma'])
        assert predict(x)==pick
        assert (label['verdict']=='undecided')==(pick is None)
        assert (label["note"]!="-")==(label['verdict'] in ('wrong','unclear'))
        proposal = '—'
        if pick:
            source,key,gloss,tag=pick
            proposal = f'{key} → {gloss}' if source=='card' else f'Dictionary {key} · {gloss} ({tag})'
        fields = [str(i),x[1],x[2],x[3],label['intended'],proposal,label['verdict'],label["note"]]
        details.append('| '+' | '.join(fields)+' |')
    for n in sorted({100,len(rows)}):
        counts = Counter(r['verdict'] for r in labels[:n])
        linked=n-counts['undecided']
        assert linked==counts['verified']+counts['wrong']+counts['unclear']
        if n>100:
            assert linked==100
        sample = '100 random pairs' if n==100 else '100 proposals'
        u = counts['undecided'] if n==100 else '—'
        summary.append(f"| {title} | {sample} | {linked} | {counts['verified']} | {counts['wrong']} | {counts['unclear']} | {u} | {100*counts['verified']/linked:.1f}% | {1218-decisions} |")
print(*summary,sep='\n')
header=(HERE/'README.md').read_text()
expected=header.split('\n|---',1)[1].split('\n',1)[1].split('\n\n',1)[0]
assert expected.splitlines()==summary
Path(sys.argv[2]).write_text(header+'\n'+'\n'.join(details)+'\n')
