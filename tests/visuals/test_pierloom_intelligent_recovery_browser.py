"""REL-04 recovery review on the dashboard, health, and status pages.

Playwright interception only. Synthetic routes. No listener and no owner data.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser

ROOT = Path(__file__).resolve().parents[2]
PIXELS = ROOT / "docs" / "receipts" / "evidence" / "pierloom-rel04"


def audit(body, *, status, reachable):
    if not isinstance(body, dict) or sorted(body) != ["timeout", "url", "wait"]:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    if not str(body.get("url", "")).endswith("/alpha-web/"):
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    return 200, {
        "ok": True,
        "code": "LOCAL_HTTP_HEAD_ONLY",
        "healingPerformed": False,
        "summary": {
            "mode": "LOCAL_HTTP_HEAD_ONLY",
            "route": "/alpha-web/",
            "status": status,
            "reachable": reachable,
        },
    }


class IntelligentRecoveryBrowser(unittest.TestCase):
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

    def open_dashboard(self, width, height, theme, *, forced=False, enlarge=False):
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/dashboard/", width, height, theme, routes="zero", ready="dashboard")
        if forced:
            page.emulate_media(forced_colors="active", color_scheme=theme)
        if enlarge:
            page.evaluate("() => { document.body.style.fontSize = '28px'; }")
        return page

    def check(self, page, status, reachable):
        self.session.audit_responder = lambda body: audit(body, status=status, reachable=reachable)
        page.wait_for_selector("#auditRoute option[value='/alpha-web/']", state="attached", timeout=8000)
        page.locator("#auditRoute").select_option("/alpha-web/")
        page.locator("#btnAudit").click()
        page.wait_for_function(
            "() => { const node = document.getElementById('routeRecovery'); return node && !node.hidden && /alpha-web/.test(node.innerText); }",
            timeout=8000,
        )

    def shot(self, page, name):
        page.locator("#routeRecovery").scroll_into_view_if_needed()
        page.locator("#routeRecovery").screenshot(path=str(PIXELS / name))

    def test_recovery_review_outcome_and_keyboard_dialog(self):
        page = self.open_dashboard(1365, 900, "light")
        page.evaluate(
            """() => {
              window.__recoveryCompletion = () => ({
                usedAI: true,
                hypotheses: [{ text: 'Invented cause', evidenceIds: ['status:999'] }]
              });
            }"""
        )
        self.check(page, 502, False)
        text = page.locator("#routeRecovery").inner_text()
        self.assertIn("502", text)
        self.assertIn("Public tunnel availability was not measured.", text)
        self.assertIn("Destination service health was not measured.", text)
        self.assertIn("Inference did not complete. No cause is shown.", text)
        self.assertNotIn("Invented cause", text)
        self.assertTrue(page.locator("#routeRecoveryAuthorize").is_visible())
        page.evaluate("() => { delete window.__recoveryCompletion; }")
        page.locator("#routeRecoveryAuthorize").click()
        page.wait_for_selector(".dialog-modal[role='dialog']")
        self.assertEqual(page.evaluate("() => document.activeElement && document.activeElement.className"), "dialog-btn-cancel")
        page.keyboard.press("Escape")
        self.assertIn("Not authorized", page.locator("#routeRecoveryOutcome").inner_text())
        page.locator("#routeRecoveryAuthorize").click()
        page.locator(".dialog-btn-ok").click()
        self.assertIn("not verified", page.locator("#routeRecoveryOutcome").inner_text().lower())
        self.assertEqual(page.locator("#routeRecovery").get_attribute("data-outcome"), "not_verified")
        self.check(page, 200, True)
        page.wait_for_function(
            "() => document.getElementById('routeRecovery').dataset.outcome === 'succeeded'",
            timeout=8000,
        )
        self.assertIn("later read-only check succeeded", page.locator("#routeRecoveryOutcome").inner_text())
        self.shot(page, "desktop-light-outcome.png")
        posts = [item for item in self.session.traffic if item["method"] == "POST"]
        self.assertTrue(posts)
        self.assertTrue(all(item["path"] == "/devproxy/api/ai/audit" for item in posts))

    def test_recovery_viewports_and_status_navigation(self):
        cases = [
            (390, 844, "light", False, False, "mobile-light-review.png"),
            (320, 640, "dark", False, False, "compact-dark-review.png"),
            (320, 480, "light", False, False, "short-light-review.png"),
            (390, 844, "light", False, True, "enlarged-light-review.png"),
            (1365, 900, "light", True, False, "forced-light-review.png"),
        ]
        for width, height, theme, forced, enlarge, name in cases:
            if getattr(self, "session", None):
                self.session.close_page()
            page = self.open_dashboard(width, height, theme, forced=forced, enlarge=enlarge)
            self.check(page, 502, False)
            text = page.locator("#routeRecovery").inner_text()
            self.assertIn("Inference did not complete. No cause is shown.", text)
            self.assertIn("Public tunnel availability was not measured.", text)
            box = page.locator("#routeRecoveryAuthorize").bounding_box()
            self.assertIsNotNone(box)
            self.assertGreaterEqual(box["height"], 44)
            self.assertEqual(page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"), True)
            self.shot(page, name)

        self.session.close_page()
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/status/status.html", 1365, 900, "dark", conflict_key="ambiguous", ready="header")
        page.wait_for_selector("#reviewRouteConflicts")
        self.assertIn("Review 2 route conflicts", page.locator("#reviewRouteConflicts").inner_text())
        page.locator("#reviewRouteConflicts").scroll_into_view_if_needed()
        page.locator("#reviewRouteConflicts").screenshot(path=str(PIXELS / "desktop-dark-conflict.png"))
        page.locator("#reviewRouteConflicts").click()
        self.assertEqual(page.evaluate("() => document.activeElement && document.activeElement.id"), "conflictCardTitle")

        self.session.close_page()
        self.session = StatusBrowser(ROOT, self.browser)
        self.session.fixture["generatedAt"] = ""
        self.session.fixture["conflicts"]["decoded"]["totalConflicts"] = 0
        page = self.session.open("/status/health.html", 1365, 900, "light", conflict_key="decoded", ready="header")
        page.wait_for_function(
            "() => document.getElementById('scan-time') && document.getElementById('scan-time').textContent === 'Unknown'",
            timeout=8000,
        )
        conflicts = page.locator("#scan-conflicts")
        self.assertEqual(conflicts.inner_text(), "0 reported on that scan")
        self.assertNotRegex(conflicts.get_attribute("class") or "", r"\bok\b")
        self.assertNotEqual(page.locator("#system-health").get_attribute("data-system-health"), "healthy")
        page.locator("#routes-report-card").screenshot(path=str(PIXELS / "desktop-light-unknown-scan.png"))

        self.session.close_page()
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/status/health.html", 1365, 900, "light", ready="header")
        page.wait_for_function(
            "() => { const node = document.getElementById('system-health'); return node && node.dataset.systemHealth && node.dataset.systemHealth !== 'pending'; }",
            timeout=8000,
        )
        self.assertEqual(page.locator("#system-health").get_attribute("data-system-health"), "conflict")
        self.assertIn("route conflicts need attention", page.locator("#system-health").inner_text())
        page.locator("#system-health").screenshot(path=str(PIXELS / "desktop-light-health.png"))
