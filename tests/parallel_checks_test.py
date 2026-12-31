"""Check that splitting a release cannot silently lose coverage."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from parallel_checks import partition, verify_partition, verify_results, schedule, inventory

class Parallel(unittest.TestCase):
    def test_entire_app(self):
        groups=schedule()
        self.assertEqual(groups.pop('preflight'),[])
        self.assertEqual(groups['gallery'],['@visual_gallery'])
        self.assertCountEqual([n for batch in groups.values() for n in batch],list(inventory()))
        for key,values in groups.items():
            self.assertTrue(all(v.startswith('@')!=key.startswith('code') for v in values))

    def test_durations_and_new_checks(self):
        names=['@visual_gallery','a','@b','@c','@d','@e']
        groups=partition(names,2,1,{'@d':20,'@b':3})
        self.assertEqual(groups,partition(reversed(names),2,1,{'@d':20,'@b':3}))
        self.assertEqual(groups['phone-1'],['@d'])
        self.assertEqual(groups['phone-2'],['@b','@c','@e'])
        with self.assertRaises(ValueError):partition(names,2,1,{'a':-1})

    def test_no_partial_success(self):
        for groups in ({'a':['x']},{'a':['x','y'],'b':['x']},{'a':['x','y'],'b':[]}):
            with self.assertRaises(ValueError):verify_partition(groups,['x','y'])
        for values in ({'x':'pass'},{'x':'pass','y':'incomplete'},{'x':'fail','y':'pass'},
                       {'x':'pass','y':'pass','z':'pass'}):
            with self.assertRaises(ValueError):verify_results(['x','y'],values)
        verify_results(['x','y'],{'x':'pass','y':'pass'})

if __name__=='__main__':unittest.main()
