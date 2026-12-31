"""Mechanical tests for the evaluator. These synthetic doubles are not product evidence."""
import json
import tempfile
import unittest
from pathlib import Path
import transfer as t


class Transfer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cards = [c for c in t.inventory().values() if c['stage']<=51]
        cls.facts, k = t.controls(cls.cards)
        cls.boots = k('las botas')

    def test_paired_semantics_and_missing(self):
        pred = {c['key']:self.facts.get(c['key'],{}) for c in self.cards}
        good = t.data_check(self.cards,pred)
        self.assertFalse(good['differences'])
        self.assertEqual(len(t.scenes(self.cards,pred)),71)
        self.assertEqual(list(good['soft_preferences'].values()),['preferred']*4)
        pred[self.boots] = dict(roles={'wear':False,'drink':True},rank={'rain':-1})
        _, k = t.controls(self.cards)
        pred[k('el paraguas')] = dict(roles={'wear':True})
        bad = t.data_check(self.cards,pred)
        self.assertEqual(bad['public_controls']['wear']['miss'],1)
        self.assertEqual(bad['public_controls']['wear']['false_positive'],1)
        self.assertEqual(bad['public_controls']['carry']['unknown_positive'],1)
        self.assertEqual(bad['soft_preferences']['rain'],'reversed')

    def test_never_accept_a_topic_or_constant_label(self):
        p = {c['key']:dict(roles={r:True for r in t.PAIRS}) for c in self.cards}
        result = t.data_check(self.cards,p)
        self.assertTrue(all(s['false_positive'] for s in result['public_controls'].values()))
        self.assertEqual(len(t.data_check(self.cards,{k:{} for k in p})['differences']),69)

    def test_input_changes_reach_the_next_stage(self):
        def call(root,owner,op,rows):
            if op=='discover':
                self.assertTrue(all(set(r)=={'key','es','fr'} for r in rows))
                return [{} if r['key']==self.boots else self.facts.get(r['key'],{}) for r in rows]
            if op=='compose':
                return [dict(es='gustan',fr='example',parts=r['parts']) if t.supported(r)
                        else dict(skip='unknown') for r in rows]
            if op=='observe':
                return [dict(message='met',evidence={'number':'independent'}) for r in rows]
            return [dict(credit=['number']) for r in rows]
        report,tr = t.evaluate(dict.fromkeys(t.OWNERS),self.cards,call)
        self.assertIn('blocked',report['COMPOSE/discovered'])
        self.assertNotIn('TUTOR/discovered',report)
        self.assertIn('TUTOR/reference',report)
        self.assertEqual(len(tr['reference_propagation'])-len(tr['discovered_propagation']),3)
        self.assertTrue(report['COMPOSE/reference']['investigate'])
        self.assertTrue(report['COMPOSE/reference']['answer_differences'])
        self.assertTrue(report['TUTOR/fixture'])
        self.assertEqual(report['propagation/reference']['candidates_in_multiple_contexts'],0)

    def test_repeated_phrases_and_unearned_credit(self):
        req = t.public_tasks(self.cards,self.facts)
        self.assertEqual(len(req),14)
        self.assertEqual(sum(map(t.supported,req)),12)
        out = [dict(es='gustan',fr='tous',parts=r['parts']) for r in req]
        issues = t.rendering(req,out)['investigate']
        self.assertIn([13,'invented support'],issues)
        self.assertIn(['ladder','missing distinct challenges'],issues)
        rows = t.histories({},[dict(evidence=w) for _,w in t.answers({})])
        issues = t.tutoring(rows,[dict(credit=['number','color','pronoun']) for r in rows])
        self.assertIn([5,'unsupported or lost independent evidence'],issues)
        self.assertIn([8,'review loop'],issues)
        self.assertIn([9,'no independent transfer opportunity'],issues)
        self.assertIn([11,'uncertain observation affected score'],issues)

    def test_1000_copies_and_trivial_swaps(self):
        rows = [dict(es=f'model {i}',fr=f'cue {i}',keys=[self.boots],topic='a',target='b',
                     meaning=dict(action='wear',person=str(i%10)),parts=['a','b','c','d'])
                for i in range(1000)]
        report = t.varied(rows,{self.boots})
        self.assertEqual(report['distinct_candidates'],10)
        self.assertEqual(report['after_surface_slot_controls'],1)
        with self.assertRaises(ValueError):
            t.varied(rows,{})

    def test_anchors_check_both_languages_and_pronouns(self):
        reqs = t.public_tasks(self.cards,self.facts)
        out = [dict(skip='out') for _ in reqs]
        es = 'Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras.'
        fr = 'Si demain il pleut, je vais mettre les bottes rouges que j’ai achetées hier parce qu’elles me plaisent plus que les noires.'
        def anchor(es,fr):
            out[4] = dict(es=es,fr=fr,parts=reqs[4]['parts'])
            return [msg for i,msg in t.rendering(reqs,out)['investigate'] if i==4]
        self.assertEqual(anchor(es,fr),[])
        self.assertEqual(anchor(es.replace('voy a ponerme','me voy a poner'),fr),[])
        for word,bad in [('gustan','gusta'),('rojas','rojos'),('negras','negros'),('ponerme','poner')]:
            self.assertTrue(anchor(es.replace(word,bad),fr))
        self.assertTrue(anchor(es,fr.replace('rouges','rouge')))

    def test_full_chain_propagates_observation_instead_of_reference(self):
        def call(root,owner,op,rows):
            if op=='discover':
                return [self.facts.get(r['key'],{}) for r in rows]
            if op=='compose':
                return [dict(es='forma '+r['context'],fr='sens '+r['context'],parts=r['parts'])
                        if t.supported(r) else dict(skip='unknown') for r in rows]
            if op=='observe':
                return [dict(message='unknown',evidence={}) for r in rows]
            return [dict(credit=[],penalty=[]) for r in rows]
        report,tr = t.evaluate(dict.fromkeys(t.OWNERS),self.cards,call)
        self.assertEqual(tr['discovered_history'][0][0]['observation']['message'],'unknown')
        self.assertEqual(tr['fixture_history'][0][0]['observation']['message'],'met')
        self.assertIn('caution',report['COMPOSE/discovered'])
        self.assertTrue(report['COMPOSE/discovered']['answer_differences'])
        self.assertGreater(report['propagation/discovered']['by_role']['wear']['repeated_surface'],0)

    def test_opaque_keys_and_translations_survive_propagation(self):
        rows = t.scenes(self.cards,self.facts)
        water = next(row for row in rows if row['item']=='cafe.agua')
        self.assertEqual(water['lexeme']['es'],'el agua')
        self.assertEqual(water['role'],'drink')

    def test_process_and_missing_adapter(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            home = root/'research/REUSE'
            home.mkdir(parents=True)
            with self.assertRaises(ValueError):
                t.run(root,'REUSE','discover',[])
            (home/'bridge.py').write_text('import sys\nprint(sys.stdin.read())')
            self.assertEqual(t.run(root,'REUSE','discover',[{'es':'sí'}]),[{'es':'sí'}])
            (home/'bridge.py').write_text('print("[]")')
            with self.assertRaises(ValueError):
                t.run(root,'REUSE','discover',[{}])


if __name__=='__main__':
    unittest.main()
