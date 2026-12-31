#!/usr/bin/env python3
"""Keep Origin app brands when a catalog refresh cannot reread every checkout."""
from __future__ import annotations

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'scripts' / 'export-app-profiles.py'
SPEC = importlib.util.spec_from_file_location('export_app_profiles', SCRIPT)
EXPORT = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = EXPORT
SPEC.loader.exec_module(EXPORT)

PREVIOUS = {
    'source': 'apps/iwish.conf',
    'name': 'I Wish',
    'summary': 'A private prototype for turning wishes into plans.',
    'accent': {'light': '#8A5D13', 'dark': '#E6C27A'},
    'mark': 'data:image/png;base64,aaa',
}


class AppProfileExportTests(unittest.TestCase):
    def test_missing_checkout_retains_the_previous_brand(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'catalog.json'
            output.write_text(json.dumps({'schema': 1, 'profiles': {'/iwish/': PREVIOUS}}))
            with mock.patch.object(EXPORT, 'read_profile', side_effect=OSError('missing checkout')):
                EXPORT.export_catalog(Path(directory), output)
            catalog = json.loads(output.read_text())
            self.assertEqual(catalog['profiles']['/iwish/']['name'], 'I Wish')
            self.assertEqual(catalog['profiles']['/iwish/']['accent']['light'], '#8A5D13')
            self.assertTrue(catalog['profiles']['/iwish/']['mark'].startswith('data:image/png;base64,'))

    def test_empty_refresh_does_not_erase_current_brands(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'catalog.json'
            original = json.dumps({'schema': 1, 'profiles': {'/iwish/': PREVIOUS}}, separators=(',', ':'))
            output.write_text(original)
            with mock.patch.object(EXPORT, 'SOURCES', {'/iwish/': EXPORT.SOURCES['/iwish/']}):
                with mock.patch.object(EXPORT, 'valid_retained_profile', return_value=False):
                    with mock.patch.object(EXPORT, 'read_profile', side_effect=OSError('missing checkout')):
                        EXPORT.export_catalog(Path(directory), output)
            self.assertEqual(output.read_text(), original)

    def test_refresh_keeps_a_previous_logo_when_the_new_read_has_none(self):
        fresh = {
            'source': 'apps/iwish.conf',
            'name': 'I Wish',
            'summary': 'A private prototype for turning wishes into plans.',
            'accent': {'light': '#8A5D13', 'dark': '#E6C27A'},
        }
        kept = EXPORT.retain_previous_brand(dict(fresh), PREVIOUS, 'apps/iwish.conf')
        self.assertEqual(kept['mark'], PREVIOUS['mark'])


if __name__ == '__main__':
    unittest.main()
