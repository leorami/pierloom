"""Applications local-read discovery against intercepted synthetic responses."""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser

ROOT = Path(__file__).resolve().parents[2]


class LocalMcpDiscoveryBrowser(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def test_discovery_panel_is_readable_and_does_not_offer_writes(self):
        session = StatusBrowser(ROOT, self.browser)
        try:
            page = session.open("/status/status.html?view=technical", 1280, 800, "light", ready="header")
            panel = page.locator("#localMcpDiscovery")
            panel.wait_for()
            self.assertTrue(panel.is_visible())
            copy = panel.inner_text()
            self.assertIn("does not change apps", copy)
            self.assertNotIn("ChatGPT", copy)
            page.locator("#localMcpRefresh").click()
            page.wait_for_function(
                "() => document.getElementById('localMcpList') && document.getElementById('localMcpList').innerText.includes('Wizardmaker')"
            )
            text = page.locator("#localMcpList").inner_text()
            self.assertIn("Wizardmaker responded", text)
            self.assertIn("Encast did not respond", text)
            self.assertIn("Opted in · read-only", text)
            self.assertIn("Read failed", text)
            self.assertIn("Last read", text)
            box = page.locator("#localMcpRefresh").bounding_box()
            self.assertIsNotNone(box)
            self.assertGreaterEqual(box["height"], 32)
            page.set_viewport_size({"width": 390, "height": 844})
            phone = page.locator("#localMcpRefresh").bounding_box()
            self.assertGreaterEqual(phone["height"], 44)
        finally:
            session.close_page()

    def test_individual_app_neither_shows_nor_reads_workspace_discovery(self):
        session = StatusBrowser(ROOT, self.browser)
        try:
            page = session.open("/status/status.html?app=%2Falpha-web%2F", 390, 844, "dark", ready="header")
            tools = page.locator('#profileTools')
            expect(tools).to_be_visible()
            tools.get_by_text('Technical details', exact=True).press('Enter')
            expect(page.locator('#appsCard')).to_be_visible()
            expect(tools.locator('#localMcpDiscovery')).to_have_count(0)
            expect(page.locator('#localMcpDiscovery')).to_be_hidden()
            self.assertFalse(any(request['path'].endswith('/apps/mcp-discovery') for request in session.traffic))
        finally:
            session.close_page()


if __name__ == "__main__":
    unittest.main()
