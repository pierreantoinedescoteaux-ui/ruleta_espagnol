"""Optional local adapter. Read a verified upload as data, without extracting or running code."""
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile

CODE='895a3050fecedec5eb16a1ae650d85dd356356fb1680dab852e2352778d83383'
def signals(path):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest()!=CODE:
        raise ValueError('Different package. Review the new version separately before using it.')
    with ZipFile(path) as z:
        db=json.loads(z.read('generative-spanish/vocab.json'))
    for r in db['entries']:
        if r['pos']!='N' or r['lemma'] not in db['nouns']:
            continue
        n=db['nouns'][r['lemma']]
        yield dict(es=r['raw'],fr=r['gloss'],topic=r['topic'],lemma=r['lemma'],
                   objects=n['obj'],reflexive=n['refl'],adjectives=n['adj'],weather=n['w'],
                   basis='unverified lemma associations',source=CODE,credit=False)


if __name__=='__main__':
    for row in signals(sys.argv[1]):
        print(json.dumps(row,ensure_ascii=False))
