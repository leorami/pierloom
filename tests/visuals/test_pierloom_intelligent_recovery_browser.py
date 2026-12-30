"""REL-04 recovery review on the dashboard, health, and status pages.

Playwright interception only. Synthetic routes. No listener and no owner data.
"""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser
from tests.visuals.test_pierloom_route_review_browser import Script

ROOT = Path(__file__).resolve().parents[2]
PIXELS = ROOT / "docs" / "receipts" / "evidence" / "pierloom-rel04"


ROUTES = ("/alpha-web/", "/beta-api/")
NO_CHANGE = "This check did not change anything."
NOT_ASKED = "No model was asked about this check, so no cause is suggested."
NOT_USABLE = "A model answer was attempted but was refused or unavailable. No cause is shown."


def audit(body, *, status):
    """Same codes and ok values as utils/rc2-secure-http-audit.cjs, without httpStatus."""
    if not isinstance(body, dict) or sorted(body) != ["timeout", "url", "wait"]:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    route = next((item for item in ROUTES if str(body.get("url", "")).endswith(item)), None)
    if route is None:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    flags = {
        "report": None,
        "routeModified": False,
        "productionChangeAuthorized": False,
        "liveAttested": False,
        "ownerUatApproved": False,
    }
    summary = {
        "mode": "LOCAL_HTTP_HEAD_ONLY",
        "browserAudited": False,
        "healingPerformed": False,
        "redirectFollowed": False,
    }
    if status is None:
        return 503, {"ok": False, "code": "LOCAL_HTTP_PROBE_UNAVAILABLE", "summary": summary, **flags}
    success = 200 <= status < 300
    return 200, {
        "ok": success,
        "code": "LOCAL_HTTP_OK" if success else "LOCAL_HTTP_NOT_GREEN",
        "summary": {**summary, "route": route, "status": status, "reachable": success},
        **flags,
    }


ROUTES = ("/alpha-web/", "/beta-api/")
NO_CHANGE = "This check did not change anything."
NOT_ASKED = "No model was asked about this check, so no cause is suggested."
NOT_USABLE = "A model answer was attempted but was refused or unavailable. No cause is shown."


def audit(body, *, status):
    """Same codes and ok values as utils/rc2-secure-http-audit.cjs, without httpStatus."""
    if not isinstance(body, dict) or sorted(body) != ["timeout", "url", "wait"]:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    route = next((item for item in ROUTES if str(body.get("url", "")).endswith(item)), None)
    if route is None:
        return 400, {"ok": False, "code": "INVALID_AUDIT_TARGET"}
    flags = {
        "report": None,
        "routeModified": False,
        "productionChangeAuthorized": False,
        "liveAttested": False,
        "ownerUatApproved": False,
    }
    summary = {
        "mode": "LOCAL_HTTP_HEAD_ONLY",
        "browserAudited": False,
        "healingPerformed": False,
        "redirectFollowed": False,
    }
    if status is None:
        return 503, {"ok": False, "code": "LOCAL_HTTP_PROBE_UNAVAILABLE", "summary": summary, **flags}
    success = 200 <= status < 300
    return 200, {
        "ok": success,
        "code": "LOCAL_HTTP_OK" if success else "LOCAL_HTTP_NOT_GREEN",
        "summary": {**summary, "route": route, "status": status, "reachable": success},
        **flags,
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

    def test_retired_routes_redirects_without_sending_mutations(self):
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/dashboard/", 390, 844, "dark", ready="dom")
        page.wait_for_url("**/status")
        page.locator("#libraryCards article").first.wait_for()
        self.assertEqual(page.locator("#workspace-nav a span").all_text_contents(),
                         ["Apps", "Health", "Reports", "Settings"])
        self.assertEqual(page.locator("#btnAudit, #btnClearThoughts, #routeRecovery").count(), 0)
        self.assertEqual(self.session.non_get(), [])

    def test_app_and_health_conflict_evidence(self):
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/status/status.html?view=technical", 1365, 900, "dark", conflict_key="ambiguous", ready="header")
        page.wait_for_selector("#reviewRouteConflicts")
        self.assertIn("Review 2 route conflicts", page.locator("#reviewRouteConflicts").inner_text())
        with page.expect_response(lambda r: "routes.json" in r.url or "scan-apps-latest.json" in r.url):
            page.locator("#reloadConfigs").click()
        page.wait_for_timeout(1000)
        self.assertEqual(page.locator("button.conflict-review").count(), 1)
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

        # A scan can name conflicts in nginxWarnings without a usable count.
        self.session.close_page()
        self.session = StatusBrowser(ROOT, self.browser)
        self.session.fixture["conflicts"]["decoded"]["totalConflicts"] = None
        page = self.session.open("/status/health.html", 1365, 900, "light", conflict_key="decoded", ready="header")
        page.wait_for_function(
            "() => document.getElementById('scan-conflicts').textContent === 'Route conflicts detected'",
            timeout=8000,
        )

        self.session.close_page()
        self.session = StatusBrowser(ROOT, self.browser)
        page = self.session.open("/status/health.html", 1365, 900, "light", ready="header")
        page.wait_for_function(
            "() => { const node = document.getElementById('system-health'); return node && node.dataset.systemHealth && node.dataset.systemHealth !== 'pending'; }",
            timeout=8000,
        )
        self.assertEqual(page.locator("#system-health").get_attribute("data-system-health"), "conflict")
        self.assertIn("route conflicts need attention", page.locator("#system-health").inner_text())
        page.locator(".health-evidence-grid").screenshot(path=str(PIXELS / "desktop-light-health.png"))
