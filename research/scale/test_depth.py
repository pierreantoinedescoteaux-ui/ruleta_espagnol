import unittest
from depth import audit, inventory, check_probes


class ScaleAudit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = inventory()

    def rows(self):
        # Synthetic routing test only. No claims about any module.
        return [dict(key=k, batch=c['stage'], family=f'group {i%4}', output=f'test output {i}')
                for i,(k,c) in enumerate(self.catalog.items())]

    def test_probes_preserve_uncertainty_and_detect_wrong_or_missing(self):
        cases = [{'id': name,'expected': {'hit': True}} for name in 'abcd']
        actual = {'a': {'hit':True}, 'b':{'hit':None}, 'c':{'hit':1}}
        result = check_probes(cases,actual)
        self.assertEqual(result,{'matched':['a'], 'unknown':['b'],
                                 'different':[{'case':'c','fields':['hit']}], 'missing':['d']})
        with self.assertRaises(ValueError):
            check_probes(cases,{'a':{}})

    def test_broad_is_only_ready_for_review(self):
        result = audit(self.catalog, self.rows())
        self.assertEqual(result['status'], 'READY FOR REVIEW')
        self.assertEqual(result['distinct_candidates'], 2520)
        self.assertEqual(result['topics_with_candidates'], 63)
        self.assertEqual(result['new_key_coverage'][63], [196,196])

    def test_tiny_studies_cannot_pass_as_full_runs(self):
        for size in [32,46,81]:
            rows = self.rows()
            self.assertEqual(audit(self.catalog, rows[:size])['status'], 'INCOMPLETE')
            for row in rows[size:]:
                row.pop('output')
                row['skip'] = 'unsupported'
            report = audit(self.catalog, rows)
            self.assertEqual(report['status'], 'INVESTIGATE')
            self.assertEqual(report['distinct_candidates'], size)

    def test_bad_inputs(self):
        rows = self.rows()
        for bad in [dict(rows[1],batch=63),dict(rows[1],skip='conflict'),
                    dict(rows[1],key='invented'),dict(rows[1],family=''),rows[0]]:
            with self.assertRaises(ValueError):
                audit(self.catalog, [rows[0],bad])

    def test_padding(self):
        rows = self.rows()
        for i,r in enumerate(rows):
            r['output'] = self.catalog[r['key']]['es'] if i%2 else 'one repeated decision'
        result = audit(self.catalog,rows)
        self.assertEqual(result['status'],'INVESTIGATE')
        self.assertEqual(result['repeated_or_copied'],2519)

    def test_late_collapse(self):
        rows = self.rows()
        for row in rows:
            if row['batch']==63:
                row.pop('output')
                row['skip']='missing support'
        result = audit(self.catalog,rows)
        self.assertGreater(result['distinct_candidates'],2000)
        self.assertEqual(result['status'],'INVESTIGATE')
        self.assertTrue(any('63' in s for s in result['investigate']))

    def test_one_family(self):
        result = audit(self.catalog, (dict(r,family='one') for r in self.rows()))
        self.assertEqual(result['status'],'INVESTIGATE')


if __name__ == '__main__':
    unittest.main()
