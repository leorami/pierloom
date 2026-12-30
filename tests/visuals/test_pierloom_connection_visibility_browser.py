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

    def open(self, width, height, theme, fixture=None):
        self.session = StatusBrowser(ROOT, self.browser, fixture)
        page = self.session.open("/dashboard/", width, height, theme, ready="dashboard")
        page.wait_for_selector("#auditRoute option[value='/alpha-web/']", state="attached", timeout=8000)
        return page

    def choose(self, page, route):
        page.locator("#auditRouteTrigger").focus()
        self.assertEqual(page.evaluate("() => document.activeElement && document.activeElement.id"), "auditRouteTrigger")
        page.locator("#auditRouteTrigger").click()
        page.locator("#auditRouteChoices").get_by_role("radio", name=route, exact=True).click()
        page.locator("#btnAudit").focus()
        self.assertEqual(page.evaluate("() => document.activeElement && document.activeElement.id"), "btnAudit")
        page.wait_for_function(
            "() => document.getElementById('routeConnection').hidden === false",
            timeout=8000,
        )

    def card(self, page):
        return page.locator(".tool-card", has=page.locator("#routeConnection"))

    def assert_no_overflow(self, page):
        box = page.evaluate(
            """() => ({
              scroll: document.documentElement.scrollWidth,
              client: document.documentElement.clientWidth
            })"""
        )
        self.assertLessEqual(box["scroll"], box["client"] + 1)

    def shoot(self, page, name):
        self.card(page).screenshot(path=str(PIXELS / name))

    def test_keyboard_reaches_the_check_and_saved_facts_stay_configured(self):
        for theme, width, height, name in (
            ("dark", 1365, 900, "connection-configured-desktop-dark.png"),
            ("light", 390, 844, "connection-configured-mobile-light.png"),
            ("light", 1365, 900, "connection-configured-desktop-light.png"),
            ("dark", 390, 844, "connection-configured-mobile-dark.png"),
        ):
            page = self.open(width, height, theme)
            self.choose(page, "/alpha-web/")
            page.keyboard.press("Shift+Tab")
            self.assertEqual(page.evaluate("() => document.activeElement.id"), "auditRouteTrigger")
            page.keyboard.press("Tab")
            self.assertEqual(page.evaluate("() => document.activeElement.id"), "btnAudit")
            self.assertEqual(page.locator("#routeConnectionState").inner_text(), "Configured")
            self.assertEqual(page.locator("#routeConnection-app").inner_text(), "alpha-web")
            self.assertEqual(page.locator("#routeConnection-app-state").inner_text(), "Configured")
            self.assertEqual(page.locator("#routeConnection-route").inner_text(), "/alpha-web/")
            self.assertEqual(page.locator("#routeConnection-route-state").inner_text(), "Configured")
            self.assertEqual(page.locator("#routeConnection-proxy").inner_text(), "Local proxy")
            self.assertEqual(page.locator("#routeConnection-proxy-state").inner_text(), "Configured")
            self.assertEqual(page.locator("#routeConnection-destination").inner_text(), "http://alpha-web.invalid:3000")
            self.assertEqual(page.locator("#routeConnection-destination-state").inner_text(), "Configured")
            self.assertIn("Not a live connection", page.locator("#routeConnectionNext").inner_text())
            self.assertEqual(page.locator("#routeConnection").get_attribute("data-connection-state"), "configured")
            self.assertIn("Draft only", page.locator("#routeModal .pri-draft").inner_text())
            self.assert_no_overflow(page)
            self.shoot(page, name)
            self.session.close_page()

    def test_verified_local_head_does_not_verify_the_destination(self):
        page = self.open(1365, 900, "light")
        self.session.audit_responder = verified_audit
        self.choose(page, "/alpha-web/")
        page.keyboard.press("Enter")
        page.wait_for_function(
            """() => document.getElementById('routeConnection').dataset.connectionState === 'verified'
              && document.getElementById('routeCheckEvidence').dataset.observation === 'reachable'""",
            timeout=8000,
        )
        self.assertEqual(page.locator("#routeConnection-destination-state").inner_text(), "Configured")
        self.assertEqual(page.locator("#routeConnection-proxy-state").inner_text(), "Verified")
        self.assertIn("destination service is healthy", page.locator("#routeConnectionNext").inner_text())
        self.assertIn("Route /alpha-web/: Reachable", page.locator("#routeCheckEvidence").inner_text())
        self.assert_no_overflow(page)
        self.shoot(page, "connection-verified-desktop-light.png")

    def test_denied_check_is_unavailable(self):
        page = self.open(390, 844, "dark")
        self.choose(page, "/alpha-web/")
        page.keyboard.press("Enter")
        page.wait_for_function(
            """() => document.getElementById('routeConnection').dataset.connectionState === 'unavailable'""",
            timeout=8000,
        )
        self.assertEqual(page.locator("#routeCheckEvidence").get_attribute("data-observation"), "unavailable")
        self.assertEqual(page.locator("#routeConnection-proxy-state").inner_text(), "Configured")
        self.assertEqual(page.locator("#routeConnection-destination-state").inner_text(), "Configured")
        self.assertIn("could not run", page.locator("#routeConnectionNext").inner_text())
        self.assert_no_overflow(page)
        self.shoot(page, "connection-unavailable-mobile-dark.png")

    def test_missing_identity_is_unknown_and_forced_colors_keep_the_words(self):
        fixture = load_fixture()
        fixture["routes"] = [{
            "path": "/delta/",
            "sourceFile": "",
            "upstream": "",
            "localStatus": 200,
            "tunnelStatus": 200,
        }]
        page = self.session_open_delta(fixture)
        page.emulate_media(forced_colors="active")
        self.choose(page, "/delta/")
        self.assertEqual(page.locator("#routeConnectionState").inner_text(), "Unknown")
        self.assertEqual(page.locator("#routeConnection-app").inner_text(), "Unknown")
        self.assertEqual(page.locator("#routeConnection-destination").inner_text(), "Unknown")
        self.assertIn("missing an application identity or destination", page.locator("#routeConnectionNext").inner_text())
        self.assert_no_overflow(page)
        self.shoot(page, "connection-unknown-forced-desktop-light.png")

    def session_open_delta(self, fixture):
        self.session = StatusBrowser(ROOT, self.browser, fixture)
        page = self.session.open("/dashboard/", 1365, 900, "light", ready="dashboard")
        page.wait_for_selector("#auditRoute option[value='/delta/']", state="attached", timeout=8000)
        return page
