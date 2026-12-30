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

    def check(self, page, status, route="/alpha-web/"):
        self.session.audit_responder = lambda body: audit(body, status=status)
        page.wait_for_selector(f"#auditRoute option[value='{route}']", state="attached", timeout=8000)
        page.locator("#auditRouteTrigger").click()
        page.locator("#auditRouteChoices").get_by_role("radio", name=route, exact=True).click()
        page.locator("#btnAudit").click()
        self.wait_for_review(page)

    def wait_for_review(self, page):
        page.wait_for_function(
            "() => !document.getElementById('btnAudit').disabled && !document.getElementById('routeRecovery').hidden",
            timeout=8000,
        )

    def shot(self, page, name):
        # The non-green error toast is fixed over the phone-sized review. Close it for the capture.
        while page.locator(".toast .toast-dismiss").count():
            page.locator(".toast .toast-dismiss").first.click()
        page.locator("#routeRecovery").scroll_into_view_if_needed()
        page.locator("#routeRecovery").screenshot(path=str(PIXELS / name))

    def comparison(self, page):
        text = page.locator("#routeRecoveryComparison").inner_text()
        self.assertTrue(text.endswith(NO_CHANGE), text)
        self.assertNotRegex(text.replace(NO_CHANGE, ""), r"(?i)pierloom|repair|recover|fix|authori|succe|verif")
        return text

    def assert_no_authorization(self, page):
        self.assertEqual(page.locator("#routeRecoveryAuthorize, #routeRecoveryOutcome").count(), 0)
        self.assertEqual(page.locator("#routeRecovery :is(button, input, select, a, [role='button'])").count(), 0)
        self.assertEqual(
            page.get_by_role("button", name=re.compile(r"^authori[sz]e", re.I), include_hidden=True).count(), 0,
        )
        card = page.locator(".tool-card", has=page.locator("#btnAudit")).inner_text()
        note = page.locator("#secureCapabilityNote").inner_text()
        for text in (card, note):
            self.assertNotRegex(text, r"(?i)authori|succeeded|recovery verified")
        self.assertIn("Check Route is read-only: it reports what it observed and does not change a route.", note)
        self.assertEqual(page.locator(".dialog-overlay").count(), 0)

    def assert_only_audits_sent(self, count):
        sent = self.session.non_get()
        self.assertEqual(
            [(item["method"], item["path"]) for item in sent],
            [("POST", "/devproxy/api/ai/audit")] * count,
        )

    def test_recovery_review_compares_read_only_checks(self):
        page = self.open_dashboard(1365, 900, "light")
        page.evaluate(
            """() => {
              window.__recoveryCompletion = () => ({
                usedAI: true,
                hypotheses: [{ text: 'Invented cause', evidenceIds: ['status:999'] }]
              });
            }"""
        )
        self.check(page, 502)
        text = page.locator("#routeRecovery").inner_text()
        self.assertIn("502", text)
        self.assertIn("LOCAL_HTTP_NOT_GREEN", text)
        self.assertIn("Public tunnel availability was not measured.", text)
        self.assertIn("Destination service health was not measured.", text)
        self.assertIn(NOT_USABLE, text)
        self.assertNotIn("Invented cause", text)
        self.assertIn("Since the last check", text)
        self.assertIn("no earlier check of this route", self.comparison(page))
        self.assert_no_authorization(page)
        page.evaluate("() => { delete window.__recoveryCompletion; }")

        self.check(page, 200)
        self.assertIn(NOT_ASKED, page.locator("#routeRecovery").inner_text())
        self.assertIn("The route is reachable now. It was not reachable at the last check.", self.comparison(page))
        self.assert_no_authorization(page)

        self.check(page, 200)
        self.assertIn("The route is still reachable, as at the last check.", self.comparison(page))
        self.assert_no_authorization(page)
        self.shot(page, "desktop-light-outcome.png")
        self.assert_only_audits_sent(3)

    def test_stale_review_is_hidden_and_history_stays_per_route(self):
        page = self.open_dashboard(1365, 900, "light")
        review = page.locator("#routeRecovery")
        self.check(page, 200)
        page.locator("#auditRouteTrigger").click()
        page.locator("#auditRouteChoices").get_by_role("radio", name="/beta-api/", exact=True).click()
        self.assertFalse(review.is_visible())
        page.locator("#auditRouteTrigger").click()
        page.locator("#auditRouteChoices").get_by_role("radio", name="/alpha-web/", exact=True).click()
        self.assertFalse(review.is_visible())

        self.check(page, 502, "/beta-api/")
        self.assertIn("no earlier check of this route", self.comparison(page))
        self.assertNotIn("/alpha-web/", review.inner_text())

        self.check(page, 502)
        self.assertIn("The route is not reachable now. It was reachable at the last check.", self.comparison(page))
        self.check(page, 404)
        self.assertIn("The route is still not reachable, as at the last check.", self.comparison(page))

        self.check(page, None)
        self.assertEqual(page.locator("#routeCheckEvidence").get_attribute("data-observation"), "unavailable")
        self.assertIn("this check did not report whether the route was reachable", self.comparison(page))
        self.assertIn("Nothing from this check was usable.", review.inner_text())
        self.assertNotIn("404", review.inner_text())
        self.assertIn(NOT_ASKED, review.inner_text())
        self.check(page, 200)
        self.assertIn("the last check did not report whether the route was reachable", self.comparison(page))
        self.assert_only_audits_sent(6)

        # Hold one answer to look at the page while the check is still running.
        held = []
        page.route("**/devproxy/api/ai/audit", lambda route: held.append(route))
        with page.expect_request("**/devproxy/api/ai/audit"):
            page.locator("#btnAudit").click()
        self.assertFalse(review.is_visible())
        page.locator("#auditRouteTrigger").click()
        page.locator("#auditRouteChoices").get_by_role("radio", name="/beta-api/", exact=True).click()
        page.wait_for_timeout(50)
        self.assertEqual(len(held), 1)
        status, payload = audit(held[0].request.post_data_json, status=502)
        held[0].fulfill(status=status, content_type="application/json", body=json.dumps(payload))
        page.wait_for_function("() => !document.getElementById('btnAudit').disabled", timeout=8000)
        self.assertFalse(review.is_visible())
        self.assertEqual(page.locator("#auditRoute").input_value(), "/beta-api/")
        page.unroute("**/devproxy/api/ai/audit")

        # The held answer still counts as the last check of the route it was for.
        self.check(page, 502)
        self.assertIn("The route is still not reachable, as at the last check.", self.comparison(page))

        # A reload starts a new page visit.
        page.reload(wait_until="domcontentloaded")
        self.check(page, 200)
        self.assertIn("no earlier check of this route", self.comparison(page))

    def test_an_install_from_the_same_page_resets_the_comparison(self):
        page = self.open_dashboard(1365, 900, "light")
        script = Script()
        self.session.create_route_responder = script
        self.check(page, 502)
        page.locator("#openRouteModal").click()
        page.locator("#setupAdvanced").click()
        page.locator("#routeName").fill("sample-app")
        page.locator("#routeBase").fill("/sample/")
        page.locator("#routeUpstream").fill("http://sample.invalid:3000")
        page.locator("#btnPreviewRoute").click()
        page.wait_for_function("() => !document.getElementById('routeInstall').disabled", timeout=8000)
        page.locator("#routeInstall").check()
        page.locator("#btnCreateRoute").click()
        page.wait_for_function(
            "() => document.getElementById('routeReviewMessage').textContent.includes('reported the configuration installed')",
            timeout=8000,
        )
        self.assertEqual(script.install_count(), 1)
        page.locator("#closeRouteModal").click()
        self.assertFalse(page.locator("#routeRecovery").is_visible())
        self.check(page, 200)
        self.assertIn("no earlier check of this route", self.comparison(page))

    def test_dashboard_confirmation_focuses_cancel_and_escape_sends_nothing(self):
        page = self.open_dashboard(1365, 900, "light")
        page.locator("#btnClearThoughts").click()
        page.wait_for_selector(".dialog-overlay")
        page.wait_for_function("() => document.activeElement && document.activeElement.textContent.trim() === 'Cancel'")
        page.keyboard.press("Escape")
        page.wait_for_selector(".dialog-overlay", state="detached")
        self.assertEqual(self.session.non_get(), [])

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
            self.check(page, 502)
            text = page.locator("#routeRecovery").inner_text()
            self.assertIn(NOT_ASKED, text)
            self.assertIn("Public tunnel availability was not measured.", text)
            self.assertIn("no earlier check of this route", self.comparison(page))
            self.assert_no_authorization(page)
            self.assertEqual(page.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"), True)
            self.shot(page, name)

        self.session.close_page()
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
        page.locator("#system-health").screenshot(path=str(PIXELS / "desktop-light-health.png"))
