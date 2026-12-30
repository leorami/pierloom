"""Theme-aware native radios and checkboxes, and the Routes dialog scrollport.

The controls stay real inputs. Forced colors restores the native control.
The Routes dialog keeps one body scroller and a visible footer.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser

ROOT = Path(__file__).resolve().parents[2]


def contrast(a, b):
    def channel(value):
        value = value / 255
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

    def lum(rgb):
        r, g, b = [channel(int(part)) for part in rgb]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    lighter, darker = sorted((lum(a), lum(b)), reverse=True)
    return (lighter + 0.05) / (darker + 0.05)


class ChoiceControls(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(headless=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.session = StatusBrowser(ROOT, self.browser)

    def tearDown(self):
        self.session.close_page()

    def _rgb(self, page, selector, prop):
        return page.locator(selector).first.evaluate(
            """(el, prop) => {
              const value = getComputedStyle(el).getPropertyValue(prop);
              const match = value.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
              if (!match) throw new Error(prop + '=' + value);
              return [Number(match[1]), Number(match[2]), Number(match[3])];
            }""",
            prop,
        )

    def test_detail_radios_follow_the_theme_and_forced_colors(self):
        borders = {}
        for theme in ("dark", "light"):
            page = self.session.open("/status/status.html?view=technical", 1365, 900, theme, ready="header")
            page.get_by_text("Options", exact=True).click()
            radio = page.locator('#detailLevel input[type="radio"]').first
            radio.wait_for(timeout=8000)
            self.assertEqual(radio.evaluate("el => getComputedStyle(el).appearance"), "none")
            self.assertEqual(radio.evaluate("el => el.tagName"), "INPUT")
            borders[theme] = self._rgb(page, '#detailLevel input[type="radio"]', "border-top-color")
            surface = self._rgb(page, "body", "background-color")
            self.assertGreaterEqual(contrast(borders[theme], surface), 3)
            page.emulate_media(forced_colors="active")
            self.assertEqual(radio.evaluate("el => getComputedStyle(el).appearance"), "auto")
        self.assertNotEqual(borders["dark"], borders["light"])

    def test_detail_radios_stay_round_and_keep_a_touch_sized_label(self):
        for width, height in ((1365, 900), (1024, 900), (390, 844), (320, 640)):
            page = self.session.open("/status/status.html?view=technical", width, height, "dark", ready="header")
            page.get_by_text("Options", exact=True).click()
            page.locator("#detailLevel input").first.wait_for(timeout=8000)
            boxes = page.locator("#detailLevel input").evaluate_all(
                """inputs => inputs.map(input => ({
                  radio: input.getBoundingClientRect().toJSON(),
                  label: input.closest('label').getBoundingClientRect().height
                }))"""
            )
            self.assertEqual(len(boxes), 3)
            for box in boxes:
                self.assertAlmostEqual(box["radio"]["width"], box["radio"]["height"], delta=0.5, msg=(width, box))
                self.assertLessEqual(box["radio"]["height"], 20, (width, box))
                self.assertGreaterEqual(box["label"], 32 if width > 899 else 44, (width, box))
            self.session.close_page()

    def test_routes_dialog_scrolls_the_body_and_keeps_the_footer(self):
        for width, height in ((1365, 900), (390, 844)):
            page = self.session.open("/dashboard/#create-route", width, height, "dark", ready="dashboard")
            dialog = page.get_by_role("dialog", name="Connect an application")
            dialog.wait_for(timeout=8000)
            install = page.locator("#routeInstall")
            self.assertTrue(install.is_disabled())
            self.assertEqual(install.evaluate("el => el.type"), "checkbox")
            self.assertEqual(install.evaluate("el => getComputedStyle(el).appearance"), "none")
            metrics = dialog.evaluate(
                """el => {
                  const header = el.querySelector('.modal-header');
                  const body = el.querySelector('.modal-body');
                  const footer = el.querySelector('.modal-footer');
                  const footerBox = footer.getBoundingClientRect();
                  const dialogBox = el.getBoundingClientRect();
                  return {
                    headerOverflow: getComputedStyle(header).overflowY,
                    headerScrolls: header.scrollHeight > header.clientHeight + 1,
                    bodyOverflow: getComputedStyle(body).overflowY,
                    footerInside: footerBox.top >= dialogBox.top && footerBox.bottom <= dialogBox.bottom + 1,
                    footerVisible: footerBox.bottom <= window.innerHeight + 1 && footerBox.top >= 0,
                    dialogInside: dialogBox.top >= 0 && dialogBox.bottom <= window.innerHeight + 1
                  };
                }"""
            )
            self.assertEqual(metrics["headerOverflow"], "visible")
            self.assertFalse(metrics["headerScrolls"])
            self.assertEqual(metrics["bodyOverflow"], "auto")
            self.assertTrue(metrics["footerInside"], metrics)
            self.assertTrue(metrics["footerVisible"], metrics)
            self.assertTrue(metrics["dialogInside"], metrics)
            page.emulate_media(forced_colors="active")
            self.assertEqual(install.evaluate("el => getComputedStyle(el).appearance"), "auto")

    def test_confirm_dialog_uses_the_theme_surface(self):
        page = self.session.open("/status/reports.html", 1365, 900, "dark", reports="populated")
        page.wait_for_selector('[data-report-catalog="populated"]', timeout=8000)
        page.locator("#reportCleanup summary").click()
        page.locator("#prune7").click()
        dialog = page.locator(".dialog-modal")
        dialog.wait_for(timeout=4000)
        surface = self._rgb(page, ".dialog-modal", "background-color")
        self.assertNotEqual(surface, [255, 255, 255])
        text = self._rgb(page, ".dialog-modal p", "color")
        self.assertGreaterEqual(contrast(text, surface), 4.5)
        page.locator(".dialog-btn-cancel").click()
        self.assertEqual(self.session.non_get(), [])
