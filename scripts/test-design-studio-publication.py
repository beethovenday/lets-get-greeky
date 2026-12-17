"""Regression checks for the read-only publication request gate."""
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("planner", Path(__file__).with_name("plan-design-studio-publication.py"))
planner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(planner)

SOURCE = '1' * 40
BASE = '2' * 40
OWNER = [{
    'merged': True, 'merge_commit_sha': SOURCE, 'merged_by': {'login': 'beethovenday'},
    'base': {'ref': 'main', 'repo': {'full_name': 'beethovenday/lets-get-greeky'}}
}]
APPROVAL = planner.STUDIO + 'approvals/LGG-COMP-08D-COMPOSITION-r02.json'
REGISTRY = planner.STUDIO + 'LGG-DS-Registry-r01.json'
REQUEST = planner.REQUESTS + 'approve-08d-r02.json'


class PublicationGateTests(unittest.TestCase):
    def setUp(self):
        self.diff = [('A', REQUEST), ('A', APPROVAL), ('M', REGISTRY)]
        self.request = {'id': 'approve-08d-r02', 'base': BASE, 'scope': 'Approve 08D r02',
                        'paths': [APPROVAL, REGISTRY]}
        self.prior = BASE
        self.message = 'Previous publication'

    def git(self, *args):
        if args[:3] == ('show', '-s', '--format=%P'):
            return BASE + ' ' + '3' * 40
        if args[0] == 'diff':
            return '\n'.join('\t'.join(pair) for pair in self.diff)
        if args[0] == 'ls-tree':
            return '100644 blob'
        if args[:3] == ('show', '-s', '--format=%B'):
            return self.message
        if args[0] == 'rev-parse':
            return self.prior
        if args[-1].endswith('LGG-DS-Registry-r01.json'):
            return json.dumps({'entries': []})
        if args == ('show', f'{SOURCE}:{REQUEST}'):
            return json.dumps(self.request)
        self.fail(f'Unexpected command {args!r}')

    def check(self, pulls=OWNER):
        with patch.object(planner,'git',side_effect=self.git):
            return planner.plan(SOURCE,pulls)

    def test_approval_only(self):
        self.assertEqual(self.check()['paths'], sorted([APPROVAL, REGISTRY]))

    def test_studio_shell(self):
        name = planner.STUDIO + 'review.html'
        self.diff = [('A', REQUEST), ('M', name)]
        self.request['paths'] = [name]
        self.assertEqual(self.check()['mode'], 'publish')

    def test_unrelated_merge(self):
        self.diff = [('M', 'principal-parts.html'), ('M', planner.REQUESTS+'README.md')]
        self.assertEqual(self.check(), {'mode':'skip'})

    def test_request_requires_owner_merge(self):
        with self.assertRaisesRegex(ValueError, 'owner merge'):
            self.check([])

    def test_moved_base_rejects_concurrent_or_stale_requests(self):
        self.prior = '4'*40
        with self.assertRaisesRegex(ValueError, 'base moved'):
            self.check()

    def test_replay_current_request_is_idempotent(self):
        self.prior = '4'*40
        self.message = f'Studio-Source: {SOURCE}\nStudio-Request: approve-08d-r02'
        self.assertEqual(self.check()['mode'], 'existing')

    def test_unreviewed_changes_fail(self):
        self.diff.append(('M','principal-parts.html'))
        with self.assertRaisesRegex(ValueError, 'Unexpected'):
            self.check()

    def test_unlisted_shell_file_fails(self):
        self.diff.append(('M',planner.STUDIO+'index.html'))
        with self.assertRaisesRegex(ValueError, 'exactly match'):
            self.check()

    def test_withheld_asset_fails(self):
        name = planner.STUDIO+'revisions/LGG-CMP-BRAND-FAVICON/r01/LGG-CMP-BRAND-FAVICON-r01.html'
        self.diff.append(('M',name))
        self.request['paths'].append(name)
        with self.assertRaisesRegex(ValueError,'exactly match'):
            self.check()

    def test_existing_approval_cannot_be_edited(self):
        self.diff[1] = ('M', APPROVAL)
        with self.assertRaisesRegex(ValueError, 'Preserve existing'):
            self.check()


if __name__ == '__main__':
    unittest.main()
