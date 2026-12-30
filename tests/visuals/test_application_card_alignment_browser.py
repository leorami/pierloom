"""Keep every Applications card on the same title, path, status, action, and evidence slots.

Playwright interception only. No listener is started.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser
from tests.visuals.test_pierloom_adaptive_applications_browser import application_fixture

ROOT = Path(__file__).resolve().parents[2]

MEASURE = """() => {
  const cards = [...document.querySelectorAll('#apps[data-layout="applications"] > .app-card')];
  return cards.map((card) => {
    const box = (el) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        left: Math.round(rect.left * 10) / 10,
        right: Math.round(rect.right * 10) / 10,
        top: Math.round(rect.top * 10) / 10,
        bottom: Math.round(rect.bottom * 10) / 10,
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
      };
    };
    const name = card.querySelector('.app-card-name');
    const path = card.querySelector('.app-card-route');
    const health = card.querySelector('.app-card-health');
    const issue = card.querySelector('.app-card-issue');
    const actions = card.querySelector('.app-card-actions');
    const evidence = card.querySelector('.app-technical > summary');
    const cardBox = box(card);
    return {
      name: name ? name.textContent : '',
      card: cardBox,
      title: box(name),
      path: box(path),
      health: box(health),
      issue: box(issue),
      actions: box(actions),
      evidence: box(evidence),
      healthInHeading: !!(health && health.closest('.app-card-heading')),
      pathInHeading: !!(path && path.closest('.app-card-heading')),
    };
  });
}"""


class ApplicationCardAlignment(unittest.TestCase):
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

    def open(self, width, height, theme):
        self.session = StatusBrowser(ROOT, self.browser, application_fixture())
        page = self.session.open("/status/status.html?view=technical", width, height, theme)
        page.wait_for_selector(".app-card", timeout=8000)
        return page

    def assert_slots(self, cards, width):
        self.assertGreaterEqual(len(cards), 3)
        self.assertTrue(any(card["issue"] for card in cards), cards)
        lefts = []
        action_rights = []
        evidence_lefts = []
        for card in cards:
            self.assertFalse(card["healthInHeading"], card)
            self.assertFalse(card["pathInHeading"], card)
            self.assertIsNotNone(card["title"], card)
            self.assertIsNotNone(card["path"], card)
            self.assertIsNotNone(card["health"], card)
            self.assertIsNotNone(card["actions"], card)
            self.assertIsNotNone(card["evidence"], card)
            self.assertLessEqual(abs(card["title"]["left"] - card["path"]["left"]), 1.5, card)
            self.assertLessEqual(abs(card["title"]["left"] - card["health"]["left"]), 1.5, card)
            self.assertLessEqual(abs(card["title"]["left"] - card["evidence"]["left"]), 2.5, card)
            self.assertGreaterEqual(card["path"]["top"], card["title"]["bottom"] - 1, card)
            self.assertGreaterEqual(card["health"]["top"], card["path"]["bottom"] - 1, card)
            if card["issue"]:
                self.assertLessEqual(abs(card["title"]["left"] - card["issue"]["left"]), 1.5, card)
                self.assertGreaterEqual(card["issue"]["top"], card["health"]["bottom"] - 1, card)
                self.assertGreaterEqual(card["evidence"]["top"], card["issue"]["bottom"] - 1, card)
            else:
                self.assertGreaterEqual(card["evidence"]["top"], card["health"]["bottom"] - 1, card)
            self.assertGreaterEqual(card["actions"]["left"], card["title"]["right"] - 1, card)
            self.assertLessEqual(card["actions"]["right"], card["card"]["right"] - 6, card)
            self.assertLessEqual(abs(card["actions"]["top"] - card["title"]["top"]), 8, card)
            self.assertLessEqual(card["actions"]["bottom"], card["path"]["top"] + 2, card)
            lefts.append(card["title"]["left"])
            action_rights.append(card["actions"]["right"])
            evidence_lefts.append(card["evidence"]["left"])
        if width >= 900:
            columns = {}
            for card in cards:
                key = round(card["card"]["left"])
                columns.setdefault(key, []).append(card)
            for group in columns.values():
                title_left = [item["title"]["left"] for item in group]
                action_right = [item["actions"]["right"] for item in group]
                self.assertLessEqual(max(title_left) - min(title_left), 1.5, group)
                self.assertLessEqual(max(action_right) - min(action_right), 1.5, group)
            rows = {}
            for card in cards:
                key = round(card["card"]["top"])
                rows.setdefault(key, []).append(card)
            for group in rows.values():
                if len(group) < 2:
                    continue
                bottoms = [item["card"]["bottom"] for item in group]
                evidence_bottoms = [item["evidence"]["bottom"] for item in group]
                self.assertLessEqual(max(bottoms) - min(bottoms), 1.5, group)
                self.assertLessEqual(max(evidence_bottoms) - min(evidence_bottoms), 2.5, group)
        else:
            self.assertLessEqual(max(lefts) - min(lefts), 1.5, cards)
            self.assertLessEqual(max(action_rights) - min(action_rights), 1.5, cards)
            self.assertLessEqual(max(evidence_lefts) - min(evidence_lefts), 1.5, cards)

    def test_cards_keep_the_same_slots_at_desktop_and_phone_widths(self):
        for width, height, theme in (
            (1280, 900, "light"),
            (1280, 900, "dark"),
            (390, 844, "light"),
            (390, 844, "dark"),
            (320, 640, "light"),
        ):
            with self.subTest(width=width, theme=theme):
                page = self.open(width, height, theme)
                self.assertLessEqual(page.evaluate("() => document.documentElement.scrollWidth"), width)
                self.assert_slots(page.evaluate(MEASURE), width)
                self.session.close_page()
