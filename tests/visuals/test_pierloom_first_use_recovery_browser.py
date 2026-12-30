"""First-use Applications recovery on the actual Status page.

Playwright interception only. Synthetic reports, no listener and no owner data.
"""
from __future__ import annotations

import json
import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser, load_fixture, routes_document

ROOT = Path(__file__).resolve().parents[2]
COLD = {
    "missing": "The last scan report could not be reached. Count and time are unknown.",
    "http-503": "The last scan report is unavailable. Count and time are unknown.",
    "http-403": "The last scan report was not authorized. Count and time are unknown.",
    "invalid": "The last scan report was not valid JSON. Count and time are unknown.",
    "schema-array": "The last scan report did not match the expected report. Count and time are unknown.",
    "schema-summary": "The last scan report did not match the expected report. Count and time are unknown.",
    "schema-ack": "The last scan report did not match the expected report. Count and time are unknown.",
}
FORBIDDEN = ("no applications configured", "0 of 0", "Report re-read", "Loading")


class FirstUseRecovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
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

    def open(self, routes="report", width=1365, height=900, theme="light", hold=(), clock=False):
        self.session = StatusBrowser(ROOT, self.browser)
        return self.session.open(
            "/status/status.html?view=technical", width, height, theme,
            routes=routes, ready="header", hold_once=hold, install_clock=clock,
        )

    def settle(self, page):
        page.wait_for_function(
            """() => {
              const text = ['applicationRecovery', 'apps', 'applicationEvidence']
                .map(id => { const node = document.getElementById(id); return node ? node.innerText : ''; })
                .join('\\n');
              return text.trim().length > 0 && !/Reading the last scan report/.test(text)
                && !/^Loading/.test((document.getElementById('apps') || {}).innerText || '');
            }""",
            timeout=8000,
        )

    def recovery_text(self, page):
        return page.evaluate(
            """() => {
              const slot = document.getElementById('applicationRecovery');
              const apps = document.getElementById('apps');
              const evidence = document.getElementById('applicationEvidence');
              return [slot, apps, evidence].map(node => node ? node.innerText : '').join('\\n');
            }"""
        )

    def assert_quiet(self):
        self.assertEqual(self.session.non_get(), [], self.session.traffic)
        self.assertEqual(self.session.external(), [], self.session.traffic)

    def route_gets(self):
        return [
            item for item in self.session.traffic
            if item["method"] == "GET" and item["path"] == "/routes.json"
        ]

    def test_cold_failures_keep_navigation_and_unknown_count(self):
        for mode, expected in COLD.items():
            for width, height, theme in ((1365, 900, "light"), (390, 844, "dark"), (320, 640, "light")):
                page = self.open(mode, width, height, theme)
                self.settle(page)
                text = self.recovery_text(page)
                self.assertIn(expected, text, f"{mode} {width}")
                for banned in FORBIDDEN:
                    self.assertNotIn(banned, text.lower() if banned == "no applications configured" else text, f"{mode} {banned}")
                self.assertNotIn("no applications configured", text.lower(), mode)
                retry = page.locator("#retryRouteReport")
                self.assertEqual(retry.inner_text(), "Retry reading the last scan report")
                review = page.locator("#applicationRecovery a[href='/dashboard/#create-route']")
                self.assertEqual(review.inner_text(), "Review a connection")
                self.assertIn("Connection review does not repair this report.", text)
                self.assertTrue(page.locator("#workspace-nav a[href='/status']").is_visible())
                self.assertEqual(page.locator("#workspace-nav a[href='/status']").count(), 1)
                self.assertTrue(page.locator("#routeFilter").is_enabled())
                self.assertTrue(page.get_by_role("button", name="List", exact=True).is_enabled())
                box = retry.bounding_box()
                self.assertIsNotNone(box, mode)
                self.assertGreaterEqual(box["y"], 0)
                self.assertLess(box["y"], height, f"{mode} {width}x{height}")
                self.assert_quiet()
                self.session.close_page()

    def test_conflict_review_focus_survives_report_reread(self):
        for width, height, theme in ((1365, 900, "light"), (320, 640, "dark")):
            with self.subTest(width=width):
                page = self.open(width=width, height=height, theme=theme)
                review = page.locator("#reviewRouteConflicts")
                review.wait_for()
                refresh = page.locator("body > header #reloadConfigs")
                status = page.locator("#headerRefreshStatus")

                def reread(report, focus, code=200):
                    self.session.hold_once.append("/routes.json")
                    with page.expect_request(lambda request: "/routes.json?_t=" in request.url):
                        refresh.click()
                    focus.focus()
                    self.assertEqual(
                        self.session.release_held("/routes.json", body=json.dumps(report).encode(), status=code),
                        1,
                    )
                    page.wait_for_function(
                        """() => !document.getElementById('headerRefreshStatus').textContent
                          .startsWith('Reading the last scan report')"""
                    )

                report = routes_document(self.session.fixture, "ambiguous")
                report["nginxConflicts"] = {"totalConflicts": 0}
                report["nginxWarnings"] = ["Synthetic warning"]
                reread(report, review)
                self.assertEqual(review.inner_text(), "Review route warnings")
                self.assertEqual(page.evaluate("document.activeElement.id"), "reviewRouteConflicts")
                self.assertEqual(review.count(), 1)

                reread({}, review, code=503)
                self.assertEqual(status.inner_text(), "Could not re-read. Nothing was changed.")
                self.assertEqual(page.locator("#applicationEvidence").get_attribute("data-report-state"), "prior")
                self.assertEqual(page.evaluate("document.activeElement.id"), "reviewRouteConflicts")

                report["nginxWarnings"] = []
                reread(report, review)
                self.assertEqual(review.count(), 0)
                self.assertEqual(page.evaluate("document.activeElement.id"), "workspaceEvidenceTitle")
                self.assertTrue(page.locator("#workspaceEvidenceTitle").evaluate("""heading => {
                    const box = heading.getBoundingClientRect();
                    return heading.contains(document.elementFromPoint(
                        box.x + box.width / 2, box.y + box.height / 2
                    ));
                }"""))

                report["nginxConflicts"] = {"totalConflicts": 2}
                reread(report, page.locator("#routeFilter"))
                self.assertEqual(review.count(), 1)
                self.assertEqual(page.evaluate("document.activeElement.id"), "routeFilter")
                self.assert_quiet()
                self.session.close_page()

    def test_valid_empty_is_not_zero_and_offers_connection_review(self):
        for width, height, theme in ((1365, 900, "light"), (1365, 900, "dark"), (390, 844, "light"), (320, 640, "dark")):
            page = self.open("empty", width, height, theme)
            self.settle(page)
            text = self.recovery_text(page)
            self.assertIn("No recorded inventory in the last scan report.", text)
            self.assertIn("This does not mean no applications are configured.", text)
            self.assertNotIn("0 of 0", text)
            self.assertNotIn("Applications 0", page.locator("#summaryChips").inner_text())
            review = page.locator("#applicationRecovery a[href='/dashboard/#create-route']")
            self.assertEqual(review.count(), 1)
            self.assertEqual(review.inner_text(), "Review a connection")
            self.assertEqual(page.locator("#retryRouteReport").count(), 0)
            self.assertTrue(page.locator("body > header #reloadConfigs").is_enabled())
            box = review.bounding_box()
            self.assertIsNotNone(box)
            self.assertGreaterEqual(box["y"], 0)
            self.assertLess(box["y"], height, f"{width} {theme}")
            self.assert_quiet()
            self.session.close_page()

    def test_unmatched_observations_do_not_become_applications(self):
        page = self.open("unmatched")
        self.settle(page)
        text = self.recovery_text(page)
        self.assertIn("Unmatched observations", text)
        self.assertIn("/sample/", text)
        self.assertIn("200", text)
        self.assertIn("transport problem", text)
        self.assertNotIn("not-a-route", text)
        self.assertNotIn("/broken/", text)
        self.assertNotIn("No recorded inventory in the last scan report.", text)
        panel = page.locator("#applicationRecovery")
        self.assertEqual(panel.locator("a, button").count(), 1)
        self.assertEqual(panel.locator("a").get_attribute("href"), "/dashboard/#create-route")
        self.assertNotIn("Open", panel.inner_text())
        self.assertNotIn("Diagnose", panel.inner_text())
        self.assert_quiet()

    def test_infrastructure_only_keeps_unknown_ownership(self):
        page = self.open("infra-only", 390, 844, "dark")
        self.settle(page)
        text = page.locator("#apps").inner_text()
        self.assertIn("Infrastructure (1 routes, ownership unknown)", text)
        self.assertIn("favicon.ico", text)
        self.assertNotIn("No recorded inventory", self.recovery_text(page))
        self.assert_quiet()

    def test_partial_grouping_keeps_the_total_when_filtered(self):
        page = self.open("partial", 1365, 900, "light")
        page.wait_for_function(
            "() => document.body.innerText.includes('Partial view')",
            timeout=8000,
        )
        evidence = page.locator("#applicationEvidence").inner_text()
        self.assertIn("512 of 512", evidence)
        self.assertIn("Partial grouping", evidence)
        page.locator("#routeFilter").fill("zzz-no-such")
        page.wait_for_function(
            "() => document.getElementById('apps').innerText.includes('No application or route matches that search.')",
            timeout=8000,
        )
        evidence = page.locator("#applicationEvidence").inner_text()
        self.assertIn("0 of 512", evidence)
        self.assertNotIn("No recorded inventory", evidence)
        self.assert_quiet()

    def test_failed_reread_keeps_prior_evidence_and_its_original_time(self):
        page = self.open("report")
        self.settle(page)
        self.assertIn("alpha-web", page.locator("#apps").inner_text().lower())
        self.session.routes_mode = "http-503"
        self.session.traffic.clear()
        page.locator("body > header #reloadConfigs").click()
        page.wait_for_function(
            "() => (document.getElementById('applicationEvidence').innerText || '').includes('Prior last scan report')",
            timeout=8000,
        )
        evidence = page.locator("#applicationEvidence").inner_text()
        self.assertIn("2026-11-03T06:33:01.466Z", evidence)
        self.assertIn("The last scan report is unavailable.", evidence)
        self.assertIn("alpha-web", page.locator("#apps").inner_text().lower())
        self.assertNotIn("0 of 0", page.locator("#apps").inner_text())
        self.assertNotIn("Report re-read", page.locator("#headerRefreshStatus").inner_text())
        self.assertEqual(len(self.session.stamped_route_reads()), 1, self.session.traffic)
        self.assertEqual(self.session.non_get(), [])
        self.assertEqual(page.evaluate("() => performance.getEntriesByType('navigation').length"), 1)

    def test_presentation_changes_keep_prior_report_warning_until_a_successful_reread(self):
        page = self.open("report", 390, 844, "dark")
        self.settle(page)
        self.session.routes_mode = "http-503"
        reread = page.get_by_role("button", name="Re-read the last scan report")
        reread.press("Enter")
        evidence = page.locator("#applicationEvidence")
        expect(evidence).to_have_attribute("data-report-state", "prior")
        prior = evidence.inner_text()
        self.assertIn("2026-11-03T06:33:01.466Z", prior)
        search = page.get_by_role("textbox", name="Search applications or routes")
        search.fill("missing-local-service")
        clear = page.locator("#apps").get_by_role("button", name="Clear search", exact=True)
        expect(clear).to_be_visible()
        expect(evidence).to_have_text(prior)
        clear.press("Enter")
        expect(search).to_be_focused()
        expect(page.locator(".app-card").first).to_be_visible()
        expect(evidence).to_have_text(prior)
        page.get_by_text("Options", exact=True).press("Enter")
        page.get_by_role("button", name="Config files", exact=True).click()
        expect(page.locator(".config-route-identity").first).to_be_visible()
        expect(evidence).to_have_text(prior)
        self.session.routes_mode = "report"
        reread.press("Enter")
        expect(page.locator("#headerRefreshStatus")).to_contain_text("Last scan report interpreted.")
        expect(evidence).not_to_have_attribute("data-report-state", "prior")
        expect(evidence).not_to_contain_text("The newer read did not replace it.")
        self.assert_quiet()

    def test_retry_is_one_get_and_keeps_focus(self):
        page = self.open("http-503", 320, 640, "dark")
        self.settle(page)
        self.session.traffic.clear()
        page.locator("#retryRouteReport").focus()
        page.evaluate(
            """() => {
              const button = document.getElementById('retryRouteReport');
              button.click();
              button.click();
            }"""
        )
        page.wait_for_function(
            """() => performance.getEntriesByType('resource').filter(entry => entry.name.includes('/routes.json')).length >= 2""",
            timeout=8000,
        )
        self.assertEqual(page.evaluate("document.activeElement.id"), "retryRouteReport")
        gets = self.route_gets()
        self.assertEqual(len(gets), 1, self.session.traffic)
        self.assertEqual(gets[0]["method"], "GET")
        self.assertTrue(gets[0]["query"].startswith("_t="), gets[0])
        self.assert_quiet()

    def test_successful_retry_clears_failure_and_keeps_focus_in_applications(self):
        cases = (
            (1365, 900, "light", False, False),
            (320, 640, "dark", True, False),
            (390, 844, "light", False, True),
        )
        for width, height, theme, empty, move_focus in cases:
            with self.subTest(width=width, empty=empty, move_focus=move_focus):
                page = self.open("http-503", width, height, theme)
                self.settle(page)
                retry = page.get_by_role("button", name="Retry reading the last scan report")
                evidence = page.locator("#applicationEvidence")
                self.assertEqual(evidence.get_attribute("data-report-state"), "cold")
                self.session.traffic.clear()
                self.session.hold_once.append("/routes.json")
                with page.expect_request(lambda request: "/routes.json?_t=" in request.url):
                    retry.press("Enter")
                self.assertEqual(page.evaluate("document.activeElement.id"), "retryRouteReport")
                if move_focus:
                    page.locator("#routeFilter").focus()

                report = routes_document(self.session.fixture, "ambiguous")
                if empty:
                    report.update(summary={}, metadata={}, nginxWarnings=[], nginxConflicts={})
                self.assertEqual(
                    self.session.release_held("/routes.json", body=json.dumps(report).encode()),
                    1,
                )
                page.wait_for_function(
                    """() => document.getElementById('headerRefreshStatus').textContent
                      .startsWith('Last scan report interpreted')"""
                )
                expected_focus = "routeFilter" if move_focus else "applicationsTitle"
                self.assertEqual(page.evaluate("document.activeElement.id"), expected_focus)
                if not move_focus:
                    heading = page.get_by_role("heading", name="Applications", exact=True)
                    self.assertTrue(heading.evaluate("""heading => {
                        const box = heading.getBoundingClientRect();
                        return heading.contains(document.elementFromPoint(
                            box.x + box.width / 2, box.y + box.height / 2
                        ));
                    }"""))
                self.assertIsNone(evidence.get_attribute("data-report-state"))
                self.assertNotIn("unavailable", self.recovery_text(page))
                self.assertEqual(retry.count(), 0)
                recovery = page.locator("#applicationRecovery")
                self.assertEqual(recovery.get_by_role("link", name="Review a connection").count(), int(empty))
                if empty:
                    self.assertIn("This does not mean no applications are configured.", recovery.inner_text())
                else:
                    self.assertIn("alpha-web", page.locator("#apps").inner_text().lower())
                self.assertEqual(len(self.session.stamped_route_reads()), 1)
                self.assertEqual(page.evaluate("performance.getEntriesByType('navigation').length"), 1)
                self.assert_quiet()
                self.session.close_page()

    def test_pending_read_is_shared_and_a_late_response_cannot_replace_a_newer_one(self):
        page = self.open("report", hold=("/routes.json",), clock=True)
        page.wait_for_function(
            "() => document.getElementById('apps').innerText.includes('Reading the last scan report')",
            timeout=8000,
        )
        page.locator("#retryRouteReport").click()
        self.assertEqual(len(self.route_gets()), 1, self.session.traffic)
        page.clock.fast_forward(8000)
        page.wait_for_function(
            "() => document.body.innerText.includes('The last scan report could not be reached.')",
            timeout=8000,
        )
        self.assertNotIn("alpha-web", page.locator("#apps").inner_text().lower())
        self.session.routes_mode = "empty"
        page.locator("#retryRouteReport").click()
        page.wait_for_function(
            "() => document.body.innerText.includes('No recorded inventory in the last scan report.')",
            timeout=8000,
        )
        body = json.dumps(routes_document(load_fixture(), "ambiguous")).encode("utf-8")
        released = self.session.release_held("/routes.json", body=body)
        self.assertEqual(released, 1)
        self.assertIn("No recorded inventory in the last scan report.", self.recovery_text(page))
        self.assertNotIn("alpha-web", page.locator("#apps").inner_text().lower())
        self.assertEqual(len(self.route_gets()), 2, self.session.traffic)
        self.assert_quiet()

    def test_filtered_populated_report_does_not_replace_the_inventory_total(self):
        page = self.open("report", 390, 844, "light")
        self.settle(page)
        before = page.locator("#applicationEvidence").inner_text()
        self.assertIn("of 3", before)
        page.locator("#routeFilter").fill("zzz-no-such")
        page.wait_for_function(
            "() => document.getElementById('apps').innerText.includes('No application or route matches that search.')",
            timeout=8000,
        )
        evidence = page.locator("#applicationEvidence").inner_text()
        self.assertIn("0 of 3", evidence)
        self.assertNotIn("No recorded inventory", evidence)
        page.keyboard.press("Tab")
        self.assert_quiet()
