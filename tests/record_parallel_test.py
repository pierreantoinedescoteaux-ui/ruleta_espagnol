"""A missing job or changed commit cannot be recorded as a release pass."""
import copy
from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from record_parallel import REPO, WORKFLOW, summaries

class Receipts(unittest.TestCase):
    def setUp(self):
        self.run_info=dict(head_repository=dict(full_name=REPO),path=WORKFLOW,event='push',id=123,
                           head_sha='abc',run_attempt=1,status='completed',conclusion='success')
        self.groups={'preflight':[],'phone-2':['@example']}
        self.jobs=[dict(head_sha='abc',run_id=123,status='completed',conclusion='success',name=name,
                   steps=[dict(name='Run assigned checks',conclusion='success')])
                   for name in ['verify','plan','check (preflight)','check (phone-2)']]

    def test_clean(self):
        self.assertEqual(summaries(self.run_info,self.jobs,self.groups,'abc'),{'@example':'pass'})

    def test_wrong_source(self):
        for key,value in [('status','in_progress'),('conclusion','cancelled'),('run_attempt',2),
                          ('head_sha','def'),('path','unrelated'),('head_repository',dict(full_name='other')),
                          ('event','pull_request')]:
            with self.assertRaises(ValueError):
                summaries({**self.run_info,key:value},self.jobs,self.groups,'abc')

    def test_wrong_jobs(self):
        for name,value in [('steps',[]),('steps',[dict(name='Run assigned checks',conclusion='skipped')]),
                           ('head_sha','def'),('run_id',1),('conclusion','failure')]:
            changed=copy.deepcopy(self.jobs)
            changed[-1][name]=value
            with self.assertRaises(ValueError):summaries(self.run_info,changed,self.groups,'abc')
        for changed in [self.jobs[1:],self.jobs[:-1],self.jobs+self.jobs[:1]]:
            with self.assertRaises(ValueError):summaries(self.run_info,changed,self.groups,'abc')

if __name__=='__main__':unittest.main()
