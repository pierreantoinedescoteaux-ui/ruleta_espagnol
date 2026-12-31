"""Exercise publication on a disposable remote, including two stale launch views."""
import contextlib
import io
import pathlib
import re
import tempfile
import unittest
from unittest.mock import patch
import session as w


class PromptTest(unittest.TestCase):
    def test_every_paste_maps_to_one_matching_assignment(self):
        folder = pathlib.Path(__file__).resolve().parent
        blocks = re.findall(r"```text\n(.*?)\n```", (folder/'GOALS.md').read_text(), re.S)
        self.assertEqual((folder/'commands.txt').read_text(), '\n\n'.join(blocks)+'\n')
        self.assertCountEqual([b.split()[0] for b in blocks],[*w.ROLES,'COORDINATOR'])
        for block in blocks:
            name = block.split()[0]
            if name=='COORDINATOR':
                continue
            self.assertEqual(re.findall(r'session.py claim ([A-Z]+)',block),[name])
            self.assertIn(w.branch(name),block)
            self.assertIn('research/waves/'+name+'.md',block)
            self.assertTrue((folder/(name+'.md')).exists())


class ClaimTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(setattr, w, 'ROOT', w.ROOT)
        w.ROOT = pathlib.Path(tmp.name) / 'writer'
        w.ROOT.mkdir()
        w.git('init','-q','-b',w.branch('REUSE'))
        w.git('config','user.name','Test')
        w.git('config','user.email','test@example.invalid')
        w.git('config','commit.gpgsign','false')
        w.git('commit','--allow-empty','-qm','base')
        self.base = w.git('rev-parse','HEAD')
        w.git('branch','research/waves')
        w.git('branch',w.branch('base'))
        w.git('branch',w.branch('TUTOR'))
        remote = str(w.ROOT.parent / 'remote.git')
        w.git('clone','-q','--bare','.',remote)
        w.git('remote','add','origin',remote)
        self.heads = w.snapshot()
        self.out = io.StringIO()
        ctx = contextlib.redirect_stdout(self.out)
        ctx.__enter__()
        self.addCleanup(ctx.__exit__,None,None,None)

    def test_two_writers_and_resume(self):
        # Both sessions already checked the exact same base before either push.
        stale = w.ROOT.parent/'duplicate'
        w.git('clone','-q',w.git('remote','get-url','origin'),str(stale))
        run = w.claim('REUSE', self.heads)
        head = w.git('rev-parse','HEAD')
        self.assertEqual(w.paths(self.base,head),set())
        with patch.object(w,'ROOT',stale):
            w.git('config','user.name','Second')
            w.git('config','user.email','second@example.invalid')
            w.git('config','commit.gpgsign','false')
            with self.assertRaisesRegex(ValueError,run):
                w.claim('REUSE', self.heads)
            self.assertEqual(w.git('rev-parse','HEAD'),self.base)
        current = w.snapshot()
        self.assertEqual(current['REUSE'],head)
        self.assertEqual(current['TUTOR'],self.base)
        note = dict(owner='COMPOSE', wave=w.WAVE, base=self.base, state='partial',
                    inputs={'REUSE':self.base},finding='a',limit='b',next='c')
        self.assertEqual(w.validate('COMPOSE',note,current,set(),self.base)[1],[])
        with self.assertRaisesRegex(ValueError,'duplicate'):
            w.claim('REUSE',current)
        with self.assertRaisesRegex(ValueError,'mismatch'):
            w.verify_run('REUSE',current,'another')
        self.assertEqual(w.verify_run('REUSE',current,run),head)
        with patch('sys.argv',['session','board']):
            w.main()
        self.assertIn('claimed only',self.out.getvalue())
        self.assertIn(run,self.out.getvalue())
        self.assertNotIn('candidate',self.out.getvalue())

    def test_dirty_or_wrong_role(self):
        with self.assertRaises(ValueError):
            w.claim('TUTOR',self.heads)
        (w.ROOT/'draft').write_text('unrelated')
        w.git('add','draft')
        with self.assertRaises(ValueError):
            w.claim('REUSE',self.heads)
        self.assertEqual(self.heads,w.snapshot())
        self.assertEqual(w.git('diff','--cached','--name-only'),'draft')

    def test_optional_and_unregistered_work(self):
        w.git('switch','-qc',w.branch('VALIDATE'))
        run = w.claim('VALIDATE', self.heads)
        w.git('commit','--allow-empty','-qm','later work')
        w.git('push','origin',w.branch('VALIDATE'))
        self.assertEqual(w.reservation('VALIDATE',w.snapshot()),run)
        w.git('switch','-q',w.branch('REUSE'))
        w.git('commit','--allow-empty','-qm','old work')
        w.git('push','origin',w.branch('REUSE'))
        with self.assertRaisesRegex(ValueError,'Preserve'):
            w.claim('REUSE',w.snapshot())


if __name__=='__main__':
    unittest.main()
