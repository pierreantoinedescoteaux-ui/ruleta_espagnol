"""Final, independent confirmation sample from links unseen in earlier reviews."""
from audit import BASE, read_data, tokens, unqualified, random, sys, re
from retest import refined, run

def cautious(link, candidates):
    pick = refined(link,candidates)
    if not pick:
        return None
    _,es,fr,w,pos = link
    # Case shifts in a common noun can identify an institution/name.
    if re.search(r'\b'+re.escape(w.capitalize())+r'\b',es):
        return None
    # Postnominal phrases, prepositional idioms and event nouns are risky.
    # Require direct evidence before reusing a noun modified by a complement.
    if pos=='n':
        words = [t for t in tokens(es) if t not in ('el','la','los','las','un','una','unos','unas')]
        if words[0]==w and len(words)>1:
            return None
        if 'de' in words or 'del' in words or len(words)<2:
            return None
        if pick[0]=='dict' and (len(candidates)>1 or ',' in pick[2]):
            return None
    if pos=='a' and set(tokens(es)) & {'a','de','por','en','para','con'}:
        return None
    # Avoid qualified, inflected and competing cards. Keep full word boundaries.
    if sum(c[0]=='card' and c[3]==pos for c in candidates)>1:
        return None
    if len(tokens(unqualified(fr)))<2 or ',' in es:
        return None
    return pick

def confirm(path):
    links,pool = read_data(path)
    initial = set(random.Random(int(BASE,16)).sample(links,100))
    known = initial.copy()
    known.update(row[0] for row in run(path))
    # The second pass oversampled positives. Hold out the entire inspected
    # prefix of the random permutation, including every skipped negative.
    remaining = [x for x in links if x not in initial]
    random.Random(int(BASE,16)+1).shuffle(remaining)
    held = remaining[1+max(i for i,x in enumerate(remaining) if x in known):]
    assert not known.intersection(held)
    random.Random(int(BASE,16)+2).shuffle(held)
    for name,group in [('full',links),('fresh',held)]:
        print(name,len(group),sum(bool(cautious(x,pool[x[3]])) for x in group))
    fresh = [(x,cautious(x,pool[x[3]])) for x in held]
    return fresh[:100], [(x,c) for x,c in fresh if c][:100]

if __name__=='__main__':
    mixed,accepted = confirm(sys.argv[1])
    for i,(link,c) in enumerate(mixed+[r for r in accepted if r not in mixed],1):
        if '--blind' in sys.argv:
            print(i,link[1],link[2],link[3],sep=' | ')
        elif c:
            print(i,link[3],*c,sep=' | ')
