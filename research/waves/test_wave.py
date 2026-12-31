"""Local Git exercises, including stale sibling revisions and interrupted publication."""
import json
import tempfile
import unittest
from pathlib import Path
import session as w


class WaveTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        original = w.ROOT
        self.addCleanup(setattr,w,'ROOT',original)
        w.ROOT = Path(self.tmp.name)
        w.git('init','-q','-b',w.PREFIX+'REUSE')
        w.git('config','user.name','Test')
        w.git('config','user.email','test@example.invalid')
        w.git('config','commit.gpgsign','false')
        self.base=self.commit('initial','one')
        self.heads={x:self.base for x in ('base',*w.OWNERS)}
        self.note={'owner':'REUSE','base':self.base,'wave':w.WAVE,'state':'partial',
                   'next':'probe another sense','limit':'draft only','finding':'ambiguous'}

    def write(self,path,text):
        f=w.ROOT/path
        f.parent.mkdir(exist_ok=True,parents=True)
        f.write_text(text)

    def commit(self,path,text):
        self.write(path,text)
        w.git('add','.')
        w.git('commit','-qm','test')
        return w.git('rev-parse','HEAD')

    def save(self):
        return self.commit(w.record(self.note['owner']),json.dumps(self.note))

    def status(self,h):
        return w.inspect(self.note['owner'],self.heads,h)

    def test_interrupted(self):
        self.assertEqual(self.status(None)[0],'absent')
        self.assertEqual(self.status(self.base)[0],'no checkpoint')
        self.assertEqual(self.status(self.commit('research/REUSE/demo','x'))[0],'unreported')
        self.assertEqual(self.status(self.save())[0],'partial')
        self.assertEqual(self.status(self.commit('research/REUSE/demo','y'))[0],'checkpoint outdated')

    def test_no_self_certification(self):
        for i,state in enumerate(['shipped','candidate','negative']):
            self.note.update(state=state,replay='inspect',proof='research/REUSE/absent')
            with self.assertRaises(ValueError): self.status(self.save())

    def test_old_base(self):
        self.note.update(base='f'*40)
        with self.assertRaises(ValueError): self.status(self.save())

    def test_crossover(self):
        self.write('research/TUTOR/other','x')
        with self.assertRaises(ValueError): self.status(self.save())

    def test_dirty_and_wrong_checkout(self):
        w.local('REUSE',self.heads)
        with self.assertRaises(ValueError): w.local('TUTOR',self.heads)
        self.write('unrelated','x')
        with self.assertRaises(ValueError): w.local('REUSE',self.heads)

    def test_sibling_moved(self):
        self.write('research/INTEGRATE/proof','first actual replay')
        self.note.update(owner='INTEGRATE',state='candidate',proof='research/INTEGRATE/proof',replay='test')
        with self.assertRaises(ValueError): self.status(self.save())
        self.note['inputs']={k:self.base for k in w.OWNERS if k!='INTEGRATE'}
        head=self.save()
        self.assertEqual(self.status(head)[:2],('candidate',[]))
        w.git('switch','-qc','updated',self.base)
        self.heads['TUTOR']=self.commit('research/TUTOR/a','changed')
        self.assertEqual(self.status(head)[1],['TUTOR'])
        self.note['inputs']['REUSE']=self.heads['TUTOR']
        with self.assertRaises(ValueError):
            w.validate('INTEGRATE',self.note,self.heads,w.paths(self.base,head),head)

    def test_remote_visibility(self):
        w.git('remote','add','origin',str(w.ROOT))
        w.git('branch',w.PREFIX+'base')
        with self.assertRaises(ValueError): w.snapshot()
        w.git('branch','research/waves')
        self.assertEqual(w.snapshot()['REUSE'],self.base)
        self.assertIsNone(w.snapshot()['TUTOR'])
        self.heads['REUSE']=self.save()
        self.assertEqual(w.snapshot()['REUSE'],self.heads['REUSE'])
        w.git('switch','-qc','other',self.base)
        w.git('branch','-f',w.PREFIX+'REUSE',self.base)
        w.git('switch','-q',w.PREFIX+'REUSE')
        with self.assertRaises(ValueError): w.local('REUSE',self.heads)


if __name__=='__main__':
    unittest.main()
