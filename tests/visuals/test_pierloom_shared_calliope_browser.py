"""Shared Calliope drawer layout and accessibility on Health and Reports."""
from __future__ import annotations

import os
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import ROOT as _UNUSED_ROOT, StatusBrowser

ROOT = Path(__file__).resolve().parents[2]
CAPTURE = os.environ.get("PIERLOOM_SHARED_CALLIOPE_CAPTURE_DIR", "")


class SharedCalliopeDrawer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(headless=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.sessions = []

    def tearDown(self):
        for session in self.sessions:
            session.close_page()
        self.sessions = []

    def open_page(self, path, width, height, theme):
        session = StatusBrowser(ROOT, self.browser)
        self.sessions.append(session)
        page = session.open(path, width, height, theme, ready="header")
        page.locator("body > header #calliopeOpen").wait_for(state="visible", timeout=8000)
        page.locator("#aiDrawer").wait_for(state="attached", timeout=8000)
        return session, page

    def capture(self, page, name):
        if not CAPTURE:
            return
        Path(CAPTURE).mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(Path(CAPTURE) / name), full_page=False)

    def assert_drawer_inside_viewport(self, page, width, height):
        bounds = page.locator("#aiDrawer").evaluate("""el => {
            const r = el.getBoundingClientRect();
            return {left:r.left, top:r.top, right:r.right, bottom:r.bottom,
                    width:r.width, height:r.height};
        }""")
        self.assertGreaterEqual(bounds["left"], -1, bounds)
        self.assertGreaterEqual(bounds["top"], -1, bounds)
        self.assertLessEqual(bounds["right"], width + 1, bounds)
        self.assertLessEqual(bounds["bottom"], height + 1, bounds)
        self.assertGreater(bounds["width"], 200, bounds)
        self.assertGreater(bounds["height"], 180, bounds)
        self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width + 1)

    def test_mobile_shared_drawer_is_a_bounded_overlay_and_returns_focus(self):
        cases = ((320, 568, "dark"), (375, 667, "light"), (768, 1024, "dark"), (899, 800, "light"))
        for width, height, theme in cases:
            with self.subTest(width=width, height=height, theme=theme):
                session, page = self.open_page("/status/health.html", width, height, theme)
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                opener = page.locator("body > header #calliopeOpen")
                drawer = page.locator("#aiDrawer")
                self.assertEqual(drawer.get_attribute("role"), "complementary")
                self.assertEqual(drawer.get_attribute("aria-label"), "Calliope assistant")
                self.assertEqual(drawer.get_attribute("aria-hidden"), "true")
                self.assertTrue(drawer.evaluate("el => el.inert"))
                content_before = page.locator(".container").first.bounding_box()

                opener.click()
                page.wait_for_function("() => document.body.classList.contains('ai-open')")
                page.wait_for_function("() => document.getElementById('aiDrawer') && !document.getElementById('aiDrawer').classList.contains('collapsed')")
                self.assertTrue(drawer.is_visible())
                self.assertIsNone(drawer.get_attribute("aria-hidden"))
                self.assertFalse(drawer.evaluate("el => el.inert"))
                self.assertEqual(drawer.locator("#aiQuery").get_attribute("aria-label"), "Ask Calliope")
                close = drawer.get_by_role("button", name="Close Calliope")
                self.assertTrue(close.is_visible())
                close_box = close.bounding_box()
                self.assertGreaterEqual(close_box["width"], 44)
                self.assertGreaterEqual(close_box["height"], 44)
                self.assert_drawer_inside_viewport(page, width, height)

                content_after = page.locator(".container").first.bounding_box()
                self.assertGreaterEqual(content_after["width"], width - 40)
                self.capture(page, f"shared-calliope-health-{width}-{theme}.png")
                close.click()
                page.wait_for_function("() => document.getElementById('aiDrawer').classList.contains('collapsed')")
                page.wait_for_function("() => document.activeElement && document.activeElement.id === 'calliopeOpen'")
                self.assertEqual(drawer.get_attribute("aria-hidden"), "true")
                self.assertTrue(drawer.evaluate("el => el.inert"))
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width + 1)
                self.assertEqual(errors, [])
                self.assertEqual([
                    item for item in session.traffic
                    if item["method"] == "POST" and item["path"] in (
                        "/devproxy/api/ai/ask", "/devproxy/api/ai/self-check?http=1"
                    )
                ], [])

    def test_desktop_reports_drawer_closes_with_escape_and_restores_opener(self):
        session, page = self.open_page("/status/reports.html", 1280, 800, "dark")
        opener = page.locator("body > header #calliopeOpen")
        opener.click()
        page.wait_for_function("() => document.body.classList.contains('ai-open')")
        drawer = page.get_by_role("complementary", name="Calliope assistant")
        self.assertTrue(drawer.is_visible())
        self.assert_drawer_inside_viewport(page, 1280, 800)
        self.capture(page, "shared-calliope-reports-desktop-dark.png")
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('aiDrawer').classList.contains('collapsed')")
        page.wait_for_function("() => document.activeElement && document.activeElement.id === 'calliopeOpen'")
        self.assertEqual(drawer.get_attribute("aria-hidden"), "true")
        self.assertTrue(drawer.evaluate("el => el.inert"))
        self.assertFalse([
            item for item in session.traffic
            if item["method"] == "POST" and item["path"].startswith("/devproxy/api/ai/")
        ])

    def test_status_page_keeps_its_existing_page_specific_drawer(self):
        _, page = self.open_page("/status/status.html", 1280, 900, "light")
        drawer = page.locator("#aiDrawer")
        self.assertTrue(drawer.count())
        self.assertNotIn("ai-drawer--shared", drawer.get_attribute("class") or "")
        self.assertNotEqual(page.locator("body").get_attribute("data-calliope-layout"), "shared")
        self.assertEqual(drawer.locator(".ai-close").count(), 0)
