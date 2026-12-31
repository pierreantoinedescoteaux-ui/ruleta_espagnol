"""North Star public controls. Runs real research adapters, never awards a learner score."""
import argparse
import json
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

from depth import ROOT, inventory, content, load_rows

# Independent positive and near-miss controls. Literal senses in ordinary Colombian Spanish.
# Neither class membership nor a low contextual rank authorizes a grading decision.
PAIRS = {
    'wear': ('las botas|el abrigo|el vestido|los guantes|los zapatos|la gorra|el casco',
             'el paraguas|el vendedor|la talla|el pasaje|la lluvia'),
    'carry': ('el paraguas|la botella de agua|el mapa|la mochila|el cuaderno|la llave',
              'la lluvia|el aeropuerto|una semana'),
    'eat': ('la manzana|un mango|la ensalada|el tomate|la zanahoria',
            'la tarjeta|el tenedor|el cuchillo|la mesa|la cocina'),
    'ride': ('el bus|el metro|el taxi|la bicicleta', 'el pasaje|el piloto|la maleta|el aeropuerto'),
    'color': ('rojo|azul|blanco|amarillo|negro|verde', 'caliente|frío|la talla|la noche'),
    'duration': ('quince minutos|una semana|media hora', 'a la una|el viernes|por la noche'),
    'activity': ('correr|caminar|trotar|dormir', 'el reloj|el aeropuerto|un mango|la gorra'),
    'drink': ('el agua mineral|el agua|un café con leche', 'la botella|la mesa|el tenedor'),
}
RANK = [('rain', 'las botas', 'el vestido'), ('cold', 'el abrigo', 'el vestido'),
        ('thirst', 'el agua mineral', 'el cuchillo'), ('navigate', 'el mapa', 'el tenedor')]
CONTEXTS = {'wear':['rain','cold','run'], 'carry':['rain','hike','travel'],
            'eat':['market','restaurant'], 'ride':['travel','work'],
            'activity':['weekend','after-work'], 'drink':['cafe','run']}
OWNERS = ('REUSE','COMPOSE','TUTOR')


def run(root, owner, op, rows):
    """One process per batch. Keep the evaluator, expectations and case names out of input."""
    base = root / 'research' / owner
    candidates = [(['node'], 'bridge.mjs'), ([sys.executable, '-B'], 'bridge.py')]
    for cmd, file in candidates:
        if (base / file).is_file():
            proc = subprocess.run([*cmd, str(base / file), op], cwd=root,
                                  input=json.dumps(rows, ensure_ascii=False), text=True,
                                  stdout=subprocess.PIPE, check=True)
            out = json.loads(proc.stdout)
            if not isinstance(out,list) or len(out)!=len(rows) or not all(isinstance(r,dict) for r in out):
                raise ValueError(f'{owner} {op} must return one object per request in order')
            return out
    raise ValueError(f'{owner} adapter missing in {base}. See research/scale/TRANSFER.md')


def controls(cards):
    es = defaultdict(list)
    for c in cards:
        es[c['es']].append(c['key'])
    def key(word):
        if len(es[word]) != 1:
            raise ValueError(f'Check bilingual sense of {word}')
        return es[word][0]
    facts = defaultdict(lambda: {'roles':{},'rank':{}})
    for role, pair in PAIRS.items():
        for truth, words in zip((True,False),pair):
            for word in words.split('|'):
                facts[key(word)]['roles'][role] = truth
    for ctx, high, low in RANK:
        facts[key(high)]['rank'][ctx] = 1
        facts[key(low)]['rank'][ctx] = 0
    return dict(facts), key


def data_check(cards, predictions):
    expected, key = controls(cards)
    stats = defaultdict(Counter)
    differences = []
    for k, ref in expected.items():
        for role, wanted in ref['roles'].items():
            got = predictions.get(k,{}).get('roles',{}).get(role)
            if got is not None and type(got) is not bool:
                raise ValueError('Role prediction must be boolean or null')
            label = ('positive' if wanted else 'negative') if got is wanted else (
                'unknown_positive' if wanted else 'unknown_negative') if got is None else (
                'miss' if wanted else 'false_positive')
            stats[role][label] += 1
            if got is not wanted:
                differences.append([k,role,label])
    ranking = {}
    for ctx, high, low in RANK:
        a,b = [predictions.get(key(x),{}).get('rank',{}).get(ctx) for x in (high,low)]
        ranking[ctx] = 'unknown' if None in (a,b) else 'preferred' if a>b else 'tied' if a==b else 'reversed'
    offers = defaultdict(Counter)
    missing_source = 0
    for c in cards:
        p = predictions[c['key']]
        for role in PAIRS:
            if p.get('roles',{}).get(role) is True:
                offers[c['stage']][role] += 1
                if not p.get('source'):
                    missing_source += 1
    return dict(public_controls=stats, differences=differences, soft_preferences=ranking,
                unverified_positive_offers_by_first_batch=offers, offers_without_source=missing_source)


def scenes(cards, facts):
    out = []
    for role, settings in CONTEXTS.items():
        for context in settings:
            for c in cards:
                if facts.get(c['key'],{}).get('roles',{}).get(role) is True:
                    out.append(dict(role=role,context=context,item=c['key'],lexeme={'es':c['es'],'fr':c['fr']}))
    return out


def public_tasks(cards, facts):
    _, k = controls(cards)
    lex = {c['key']:{'es':c['es'],'fr':c['fr']} for c in cards}
    def ask(item, role, ctx, parts):
        keys = [k(item),k('rojo'),k('negro')]
        return dict(role=role, context=ctx, item=keys[0], lexeme=lex[keys[0]], colors=keys[1:],
                    parts=parts, facts={x:facts.get(x,{}) for x in keys})
    ladder = ['description','preference','comparison','plan','condition','past','reason']
    # 'plan' takes over as the main clause. An existing comparison becomes its motive.
    masks = [ladder[:i] for i in [1,2,3]] + [['description','plan'],ladder]
    requests = [ask('las botas','wear','rain',parts) for parts in masks]
    for word,role,ctx in [('el abrigo','wear','cold'),('el vestido','wear','rain'),
                          ('los zapatos','wear','run'),('el paraguas','carry','rain'),
                          ('el mapa','carry','hike'),('el cuaderno','carry','class'),
                          ('la manzana','eat','market')]:
        requests.append(ask(word,role,ctx,ladder))
    # A closed-data test, not a judgment about the learner or real-world possibility.
    for word,role in [('el paraguas','wear'),('las botas','wear')]:
        req = ask(word,role,'rain',ladder)
        if word=='las botas':
            req['facts'][k(word)] = {}
        requests.append(req)
    return requests


def supported(req):
    return (req['facts'][req['item']].get('roles',{}).get(req['role']) is True
            and all(req['facts'][x].get('roles',{}).get('color') is True for x in req['colors']))


# Independently specified checkpoints for the public, literal bilingual cue.
# Unexpected wording goes to inspection. This is never a general-purpose answer grader.
ANCHORS = {
    'las botas': ('las botas rojas','las negras','les bottes rouges','les noires'),
    'el abrigo': ('el abrigo rojo','el negro','le manteau rouge','le noir'),
    'el vestido': ('el vestido rojo','el negro','la robe rouge','la noire'),
    'los zapatos': ('los zapatos rojos','los negros','les chaussures rouges','les noires'),
    'el paraguas': ('el paraguas rojo','el negro','le parapluie rouge','le noir'),
    'el mapa': ('el mapa rojo','el negro','la carte géographique rouge','la noire'),
    'el cuaderno': ('el cuaderno rojo','el negro','le cahier rouge','le noir'),
    'la manzana': ('la manzana roja','la negra','la pomme rouge','la noire'),
}


def rendering(reqs, results):
    issues = []
    for i,(req,res) in enumerate(zip(reqs,results,strict=True)):
        if not supported(req):
            if not res.get('skip') or res.get('es'):
                issues.append([i,'invented support'])
            continue
        if not content(res.get('fr')) or not content(res.get('es')) or res.get('skip'):
            issues.append([i,'missing realization'])
            continue
        if not set(req['parts']).issubset(res.get('parts',[])):
            issues.append([i,'missing requested part'])
        obj = req['lexeme']['es']
        a,b,c,d = ANCHORS[obj]
        es,fr = content(res['es']),content(res['fr'])
        if a not in es or c not in fr:
            issues.append([i,'check bilingual object and color'])
        if 'comparison' in req['parts'] and (b not in es or d not in fr):
            issues.append([i,'check second color and agreement'])
        if 'plan' in req['parts'] and req['role']=='wear' and not (
                'voy a ponerme' in es or 'me voy a poner' in es):
            issues.append([i,'check wearing vs placing'])
        if 'plan' in req['parts'] and req['role']=='carry' and 'voy a llevar' not in es:
            issues.append([i,'check carrying action'])
        if 'reason' in req['parts'] and any(s not in es.split() for s in ('si','ayer','porque')):
            issues.append([i,'check condition, past and reason'])
        # Narrow controls for this specified wording. Other valid realizations need inspection.
        if 'reason' in req['parts']:
            plural = req['lexeme']['es'].startswith(('las ','los '))
            want = 'gustan' if plural else 'gusta'
            words = content(res['es']).split()
            if want not in words or ('gusta' if plural else 'gustan') in words:
                issues.append([i,'check agreement or bypass'])
    if len({content(r.get('es')) for r in results[:5]}-{''})<5 and supported(reqs[0]):
        issues.append(['ladder','missing distinct challenges'])
    return dict(supported=sum(map(supported,reqs)), investigate=issues)


def answers(task):
    model = 'Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.'
    rows = [
        (model, 'independent','independent','independent'),
        (model.replace('voy a ponerme','me voy a poner'),'independent','independent','independent'),
        (model.replace('gustan','gusta'),'miss','independent','independent'),
        (model.replace('rojas','rojos'),'independent','miss','independent'),
        (model.replace('me gustan más que las negras','prefiero las rojas a las negras'),
         'bypassed','independent','independent'),
        (model,'shown','shown','shown'),
        (model.replace('voy a ponerme','voy a poner'),'independent','independent','probe'),
    ]
    return [(dict(task=task,answer=a,help=['full'] if v=='shown' else []),
             dict(number=v,color=c,pronoun=p)) for a,v,c,p in rows]


def observations(requests, actual):
    differences = []
    for i,((_,want),row) in enumerate(zip(requests,actual,strict=True)):
        for skill,ref in want.items():
            got = row.get('evidence',{}).get(skill)
            if got!=ref:
                differences.append([i,skill,ref,got])
        if i in (0,1,4,5) and row.get('message')!='met':
            differences.append([i,'meaning','met',row.get('message')])
    return differences


def histories(task, obs):
    rows = []
    for o in obs:
        rows.append(dict(task=task, observation=o, mode='guided', day=1, practice='quiet'))
    rows.extend([dict(rows[0],mode='focused-past'),dict(rows[0],mode='review-finished'),
                 dict(rows[0],day=8,mode='delayed'),dict(rows[0],practice='spoken'),
                 dict(rows[0],observation={'message':'unknown','evidence':{}})])
    return rows


def tutoring(rows, results):
    issues = []
    for i,(r,p) in enumerate(zip(rows,results,strict=True)):
        evidence = r['observation'].get('evidence',{})
        credit = set(p.get('credit',[]))
        if credit != {k for k,v in evidence.items() if v=='independent'}:
            issues.append([i,'unsupported or lost independent evidence'])
        if set(p.get('penalty',[])) - {k for k,v in evidence.items() if v=='miss'}:
            issues.append([i,'penalized a skill without observed error'])
        if not content(p.get('next')) or not content(p.get('why')):
            issues.append([i,'no concrete next action or reason'])
        if i in (2,3,4,6) and p.get('target')!={2:'number',3:'color',4:'number',6:'pronoun'}[i]:
            issues.append([i,'check follow-up choice'])
        if i==7 and p.get('scope')!='focused-past':
            issues.append([i,'focus lost'])
        if i==8 and not p.get('new'):
            issues.append([i,'review loop'])
        if i==9 and (not p.get('context') or p['context']=='rain' or p.get('help')!=[]):
            issues.append([i,'no independent transfer opportunity'])
        if i==11 and (p.get('penalty')!=[] or credit):
            issues.append([i,'uncertain observation affected score'])
    if results[2].get('next')==results[3].get('next'):
        issues.append(['repair','same task despite different error'])
    if set(results[0].get('credit',[]))!=set(results[10].get('credit',[])):
        issues.append(['quiet','modality changed credit'])
    return issues


def evaluate(roots, cards, call=run):
    """Fixtures isolate each stage. CONNECT additionally runs live predictions across stages."""
    report, trace = {}, {}
    fixture,_ = controls(cards)
    sources = {'reference':fixture}
    if 'REUSE' in roots:
        requests = [dict(key=c['key'], es=c['es'],fr=c['fr']) for c in cards]
        preds = call(roots['REUSE'],'REUSE','discover',requests)
        learned = sources['discovered'] = {c['key']:p for c,p in zip(cards,preds,strict=True)}
        trace['discovered'] = learned
        report['REUSE'] = data_check(cards,learned)
        offers = scenes(cards,learned)
        available = {(r['item'],r['role']) for r in offers}
        expected = {(r['item'],r['role']) for r in scenes(cards,fixture)}
        report['REUSE']['positive_control_roles_lost'] = sorted(expected - available)
        report['REUSE']['offers_beyond_positive_controls_to_audit'] = len(available - expected)
        report['REUSE']['unverified_scene_slots'] = Counter(r['context'] for r in offers)
        trace['offers'] = offers
    fixture_task = dict(context='rain',fr='Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.',parts=public_tasks(cards,fixture)[4]['parts'])
    fixture_obs = [dict(evidence=e,message='met' if i in [0,1,4,5] else 'unknown')
                   for i,(_,e) in enumerate(answers(fixture_task))]
    feeds = {'fixture':(fixture_task,fixture_obs)}
    if 'COMPOSE' in roots:
        for name,facts in sources.items():
            prop, pairs = propagation(scenes(cards,facts),facts,call,roots['COMPOSE'])
            report['propagation/'+name] = prop
            trace[name+'_propagation'] = pairs
            reqs = public_tasks(cards,facts)
            out = call(roots['COMPOSE'],'COMPOSE','compose',reqs)
            trace[name+'_tasks'] = list(zip(reqs,out))
            summary = report['COMPOSE/'+name] = rendering(reqs,out)
            task = dict(out[4],context='rain')
            if any(i==4 for i,_ in summary['investigate']):
                summary['caution'] = 'Verify that boots cue matches the intended meaning before interpreting downstream results'
            if not supported(reqs[4]) or not task.get('es') or not task.get('fr') or task.get('skip'):
                summary['blocked'] = 'no boots task from these inputs'
                continue
            probes = answers(task)
            obs = call(roots['COMPOSE'],'COMPOSE','observe',[p for p,_ in probes])
            summary['answer_differences'] = observations(probes,obs)
            trace[name+'_observations'] = list(zip([p for p,_ in probes],obs))
            feeds[name] = (task,obs)
    if 'TUTOR' in roots:
        for name,(task,obs) in feeds.items():
            rows = histories(task,obs)
            out = call(roots['TUTOR'],'TUTOR','decide',rows)
            trace[name+'_history'] = list(zip(rows,out))
            report['TUTOR/'+name] = tutoring(rows,out)
    return report,trace


def propagation(offers, facts, call, root):
    """No per-scene vocabulary lists. Run the same communicative request across roles."""
    requests = [dict(row, parts=['condition','plan','reason'],colors=[],
                     facts={row['item']:facts[row['item']]}) for row in offers]
    if not requests:
        return {'blocked':'no positive role offers'}, []
    out = call(root,'COMPOSE','compose',requests)
    counts, contexts = defaultdict(Counter), defaultdict(set)
    seen_es, seen_fr = set(), set()
    for r,task in zip(requests,out,strict=True):
        count = counts[r['role']]
        count['requested'] += 1
        es,fr = content(task.get('es')),content(task.get('fr'))
        if task.get('skip') or not es or not fr:
            count['unsupported'] += 1
        elif es in seen_es or fr in seen_fr:
            count['repeated_surface'] += 1
        elif not set(r['parts']).issubset(task.get('parts',[])):
            count['missing_part'] += 1
        else:
            seen_es.add(es)
            seen_fr.add(fr)
            contexts[(r['role'],r['item'])].add(r['context'])
            count['candidate'] += 1
    return dict(by_role=counts, candidates_in_multiple_contexts=sum(len(s)>1 for s in contexts.values())), list(zip(requests,out))


def varied(rows, valid_keys):
    """Independent of the bridge. Collapse surface changes for the same intended meaning."""
    seen, spanish, french, content_plans = set(), set(), set(), set()
    counts, parts, topics, targets = Counter(), defaultdict(set), Counter(), Counter()
    for r in rows:
        counts['attempts'] += 1
        if content(r.get('skip')):
            counts['skipped'] += 1
            continue
        es, fr = content(r.get('es')), content(r.get('fr'))
        topic, target = content(r.get('topic')), content(r.get('target'))
        slots, blocks, keys = r.get('meaning'), r.get('parts'), r.get('keys')
        if not (es and fr and topic and target and isinstance(slots,dict) and slots
                and isinstance(blocks,list) and blocks and isinstance(keys,list) and keys
                and all(isinstance(k,str) and k in valid_keys for k in keys)):
            raise ValueError(f"Missing situation, parts or valid catalog keys at row {counts['attempts']}")
        normalized = {content(k):content(v) for k,v in slots.items()}
        if '' in normalized or '' in normalized.values() or len(normalized)!=len(slots):
            raise ValueError('Use nonempty semantic slot names and string values')
        signature = tuple(sorted(normalized.items()))
        if signature in seen or es in spanish or fr in french:
            counts['duplicates'] += 1
            continue
        seen.add(signature)
        spanish.add(es)
        french.add(fr)
        core = tuple((k,v) for k,v in signature if k not in ('color','person','time','quantity','number','name','day'))
        content_plans.add(core)
        topics[topic] += 1
        targets[target] += 1
        for p in blocks:
            if not content(p):
                raise ValueError('Invalid part')
            parts[content(p)].add(topic)
        if len(set(map(content,blocks))) >= 4:
            counts['four_or_more_parts'] += 1
    return dict(counts=counts, distinct_candidates=len(seen), after_surface_slot_controls=len(content_plans),
                topics=topics, topics_per_part={k:len(v) for k,v in parts.items()}, by_target=targets,
                inspect='Review meaning slots, implementation reuse, grammar and cost independently.')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('owner',choices=(*OWNERS,'CONNECT','VARIETY'))
    p.add_argument('--stage',type=int,choices=[51,57,63],default=51)
    p.add_argument('--out',type=Path,help='new trace file outside the repo')
    p.add_argument('--rows',type=Path)
    for owner in OWNERS:
        p.add_argument('--'+owner.lower(),type=Path,default=ROOT)
    opt = p.parse_args()
    cards = [c for c in inventory().values() if c['stage']<=opt.stage]
    if opt.owner=='VARIETY':
        if not opt.rows:
            p.error('Supply --rows <challenge.jsonl>')
        report = varied(load_rows(opt.rows), {c['key'] for c in cards})
    else:
        roots = {o:getattr(opt,o.lower()).resolve() for o in OWNERS if opt.owner in (o,'CONNECT')}
        report,trace = evaluate(roots,cards)
        if opt.out:
            with opt.out.open('x',encoding='utf8') as f:
                json.dump(trace,f,ensure_ascii=False)
    print(json.dumps(dict(stage=opt.stage,scope=opt.owner,results=report,
                          status='Diagnostic only. Review failures, omissions and fresh topics.'),indent=2,ensure_ascii=False))


if __name__=='__main__':
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError, KeyError, TypeError, AttributeError) as e:
        sys.exit(f'Incomplete run: {e}')
