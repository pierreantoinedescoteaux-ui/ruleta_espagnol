"""Blind labels join by digest. Input vocabulary comes from the pinned catalog."""
import argparse
from pathlib import Path
import hashlib
import re
import json

p=argparse.ArgumentParser()
p.add_argument('catalog',type=Path)
p.add_argument('folder',type=Path)
p.add_argument('--collect',action='store_true')
opt=p.parse_args()
digest=lambda r:hashlib.sha256(('roles-v1/'+r['key']).encode()).hexdigest()
cards=sorted(map(json.loads,opt.catalog.read_text().splitlines()),key=digest)
assert len(set(digest(c)[:16] for c in cards))==len(cards)==2520
for i in range(3):
    subset=cards[i::3]
    text=''.join(f"{j+1}\t{c['es']}\t{c['fr']}\n" for j,c in enumerate(subset))
    path=opt.folder/f'judge{i}.tsv'
    if opt.collect:
        assert path.read_text()==text
        data={}
        for line in path.with_suffix('.txt').read_text().splitlines():
            j,roles=line.split()
            assert int(j) not in data
            assert re.fullmatch(r'-|(?:[NWCEDRA]\??)+',roles),line
            assert len(set(roles.replace('?','')))==len(roles.replace('?','')),line
            data[int(j)]=roles
        assert set(data)==set(range(1,841))
        for j,c in enumerate(subset):print(digest(c)[:16],data[j+1],sep='\t')
    else:path.write_text(text)
