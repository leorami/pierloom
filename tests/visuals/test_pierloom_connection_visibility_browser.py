"""Connection figure on the real Check Route card.

Synthetic route names only. The local HEAD proof lives in the Node test.
This browser file checks the rendered states, keyboard path, and themes.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser, load_fixture

ROOT = Path(__file__).resolve().parents[2]
# Worktree-relative so hosted Linux CI can create it. /private/tmp does not exist there.
PIXELS = ROOT / "docs" / "receipts" / "evidence" / "pierloom-rel02-integrated"


def verified_audit(body):
    if not isinstance(body, dict) or sorted(body) != ["timeout", "url", "wait"]:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    if not str(body.get("url", "")).endswith("/alpha-web/"):
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    return 200, {
        "ok": True,
        "code": "LOCAL_HTTP_OK",
        "healingPerformed": False,
        "summary": {
            "mode": "LOCAL_HTTP_HEAD_ONLY",
            "route": "/alpha-web/",
            "status": 200,
            "reachable": True,
            "redirectFollowed": False,
            "browserAudited": False,
            "healingPerformed": False,
        },
    }


class ConnectionVisibilityBrowser(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        PIXELS.mkdir(parents=True, exist_ok=True)
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(headless=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def tearDown(self):
        session = getattr(self, "session", None)
        if session is not None:
            session.close_page()

    def test_setup_shows_draft_evidence_without_running_a_check(self):
        for width, theme in ((390, "light"), (1365, "dark")):
            self.session = StatusBrowser(ROOT, self.browser)
            page = self.session.open("/dashboard/#create-route", width, 850, theme, ready="dashboard")
            page.locator("#routeModal.open").wait_for()
            page.emulate_media(forced_colors="active")
            self.assertIn("Draft only", page.locator(".pri-view").text_content())
            self.assertEqual(page.locator("#auditRoute, #routeConnectionState").count(), 0)
            self.assertEqual(self.session.non_get(), [])
            self.session.close_page()
