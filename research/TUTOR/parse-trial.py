"""Optional independent build-time reader. No runtime dependency or model distribution."""
import json
import sys
from ufal.udpipe import Model, Pipeline

model = Model.load(sys.argv[1])
parser = Pipeline(model, 'tokenize', '', '', 'conllu')
for line in sys.stdin:
    answer = json.loads(line)['answer']
    rows = [x.split('\t') for x in parser.process(answer).splitlines() if x and not x.startswith('#')]
    links = []
    for verb in rows:
        if verb[1].lower() not in ('gusta','gustan'):
            continue
        for word in rows:
            if word[6] == verb[0] and word[7] == 'nsubj' and word[3] == 'NOUN':
                if 'Number=' not in word[5]:
                    continue
                agrees = verb[1].lower().endswith('n') == ('Number=Plur' in word[5])
                links.append([word[1], 'independent' if agrees else 'miss'])
    print(json.dumps(dict(answer=answer, links=links, number=links[0][1] if len(links)==1 else 'probe'),ensure_ascii=False))
