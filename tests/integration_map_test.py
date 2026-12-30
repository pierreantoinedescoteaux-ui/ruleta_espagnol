"""Fixture tests for the lightweight direct caller inventory."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from integration_map import inventory, verify, sources, ROOT, preferences


class IntegrationMapTests(unittest.TestCase):
    def test_import_alias_lazy_reexport_and_possible_parallel_path(self):
        graph=inventory({'drawer':"import {multiSelect as choose} from './filter-menu.js'",
                         'later':"""import("./filter-menu.js")""",
                         'index':"export {valid} from './filter-menu.js'",
                         'sibling':"panel.innerHTML='<select>'",
                         'plain':'const label = "Frequencies"'})
        self.assertEqual(graph['filters']['callers']['filter-menu'], ['drawer','index','later'])
        self.assertEqual(graph['filters']['inspect'],['sibling'])

    def test_setting_added_removed_repeated(self):
        intents={'voice':['autoMic','rate']}
        self.assertEqual(preferences('<i data-k="rate"><i data-k="autoMic">',intents),[])
        changes=preferences('<i data-k="rate"><i data-k="rate"><i data-k="extra">',intents)
        self.assertEqual(len(changes),3)
        self.assertEqual({c.split()[0] for c in changes},{'rate','autoMic','extra'})

    def test_missing_owner_or_invalid_check_requires_review(self):
        files=sources()
        checks={s.split()[0] for s in (ROOT/'data/acceptance.txt').read_text().splitlines() if s.strip()}
        graph=inventory(files)
        verify(graph,files,checks)
        with self.assertRaises(ValueError):
            verify(graph,files,checks-{'R228'})
        files.pop('correction')
        with self.assertRaises(ValueError):
            verify(graph,files,checks)


if __name__=='__main__':
    unittest.main()
