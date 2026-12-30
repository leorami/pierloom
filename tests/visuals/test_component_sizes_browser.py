"""Measure Pierloom controls against docs/design/COMPONENT_SIZES.md.

Desktop targets are 32px. Phone targets keep a 44px touch area. The pages are
served by Playwright interception only. No listener is started.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

from urllib.parse import urlparse

from tests.visuals.status_browser_harness import PAGES, StatusBrowser
from tests.visuals.test_pierloom_intelligent_recovery_browser import ROUTES, audit

LOGIN = "/admin/login?redirect=/reports?page=2"
ENTRY_ORIGIN = "https://devproxy-entry-fixture.invalid"

ROOT = Path(__file__).resolve().parents[2]
DESKTOP = (1280, 800)
PHONE = (390, 844)

MEASURE_JS = """() => {
  const visible = (el) => {
    if (!el.checkVisibility()) return false;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return rect.width > 1 && rect.height > 1 && style.visibility !== 'hidden' && style.display !== 'none' && style.opacity !== '0';
  };
  const header = document.querySelector('body > header');
  const controls = [...document.querySelectorAll('button, a.btn, a.button, a.tab, a.back, select, textarea, summary, input:not([type=hidden]):not([type=checkbox]):not([type=radio])')]
    .filter(visible)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      id: el.id || '',
      name: (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || '').trim().slice(0, 48),
      height: Math.round(el.getBoundingClientRect().height * 10) / 10,
      font: parseFloat(getComputedStyle(el).fontSize),
    }));
  const small = [...document.querySelectorAll('body *')].flatMap((el) => {
    const text = [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent.trim()).join('');
    if (!text || !visible(el)) return [];
    const size = parseFloat(getComputedStyle(el).fontSize);
    return size < 12 ? [{ text: text.slice(0, 40), size, tag: el.tagName.toLowerCase() }] : [];
  });
  return {
    header: header ? Math.round(header.getBoundingClientRect().height * 10) / 10 : null,
    workspaceHeader: header?.classList.contains("workspace-header"),
    controls,
    small: small.slice(0, 8),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
}"""


class ComponentSizeBrowser(unittest.TestCase):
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
        self.entry_context = None

    def tearDown(self):
        self.session.close_page()
        if self.entry_context is not None:
            self.entry_context.close()
            self.entry_context = None

    def _open_public(self, path, width, height, theme):
        if self.entry_context is not None:
            self.entry_context.close()
        self.entry_context = self.browser.new_context(
            viewport={"width": width, "height": height},
            device_scale_factor=1,
            color_scheme=theme,
            service_workers="block",
            locale="en-US",
        )
        page = self.entry_context.new_page()

        def route(handler):
            url = urlparse(handler.request.url)
            if url.scheme != "https" or url.netloc != "devproxy-entry-fixture.invalid":
                handler.abort()
                return
            if url.path == "/":
                target = ROOT / "status/index.html"
            elif url.path == "/admin/login":
                target = ROOT / "status/login.html"
            elif url.path == "/assets/login-redirect-policy.js":
                target = ROOT / "status/assets/login-redirect-policy.js"
            elif url.path.startswith("/status/assets/"):
                target = ROOT / url.path.lstrip("/")
            else:
                handler.abort()
                return
            handler.fulfill(path=str(target))

        page.route("**/*", route)
        page.goto(ENTRY_ORIGIN + path, wait_until="load")
        return page

    def _assert_scale(self, page, width, label):
        state = page.evaluate(MEASURE_JS)
        self.assertIsNotNone(state["header"], label)
        self.assertLessEqual(state["overflow"], 1, (label, state["overflow"]))
        self.assertEqual(state["small"], [], (label, state["small"]))
        if state["workspaceHeader"]:
            self.assertEqual(state["header"], 46 if width >= 900 else 49, (label, state["header"]))
        elif width >= 900:
            self.assertGreaterEqual(state["header"], 50, (label, state["header"]))
            self.assertLessEqual(state["header"], 54, (label, state["header"]))
        else:
            self.assertGreaterEqual(state["header"], 50, (label, state["header"]))
            self.assertLessEqual(state["header"], 56, (label, state["header"]))
        problems = []
        for control in state["controls"]:
            height = control["height"]
            if width >= 900:
                if height < 24:
                    problems.append({**control, "why": "below 24px"})
                if control["tag"] in {"button", "select", "input"} and height > 40 and control["id"] != "aiQuery":
                    problems.append({**control, "why": "taller than the desktop scale"})
                if control["tag"] in {"input", "select", "textarea"} and control["font"] < 13:
                    problems.append({**control, "why": "input text under 13px"})
            else:
                if control["tag"] in {"button", "select", "input", "textarea", "summary"} and height < 44:
                    problems.append({**control, "why": "phone touch area under 44px"})
                if control["tag"] in {"input", "select", "textarea"} and control["id"] != "aiQuery" and control["font"] < 16:
                    problems.append({**control, "why": "phone input text under 16px"})
        self.assertEqual(problems, [], (label, problems[:12]))

    def test_shared_pages_keep_the_size_scale(self):
        for width, height in (DESKTOP, PHONE):
            for theme in ("light", "dark"):
                for name, path in PAGES.items():
                    destination = path + "?view=technical" if name == "status" else path
                    page = self.session.open(destination, width, height, theme)
                    if name == "status":
                        page.wait_for_selector(".app-card", timeout=8000)
                    self._assert_scale(page, width, f"{name} {width} {theme}")
                    self.session.close_page()

    def test_drawer_dialog_and_settings_keep_the_size_scale(self):
        for width, height in (DESKTOP, PHONE):
            page = self.session.open(PAGES["status"] + "?view=technical", width, height, "dark")
            page.wait_for_selector(".app-card", timeout=8000)
            page.locator("#calliopeOpen").click()
            page.wait_for_function(
                "() => !document.getElementById('aiDrawer').classList.contains('collapsed')",
                timeout=4000,
            )
            composer = page.locator("#aiQuery").bounding_box()
            send = page.locator("#aiSendBtn").bounding_box()
            if width >= 900:
                self.assertGreaterEqual(composer["height"], 40)
                self.assertLessEqual(composer["height"], 44)
                self.assertGreaterEqual(send["height"], 32)
                self.assertLessEqual(send["height"], 40)
            else:
                self.assertGreaterEqual(composer["height"], 44)
                self.assertGreaterEqual(send["height"], 44)
            page.keyboard.press("Escape")
            page.wait_for_function(
                "() => document.getElementById('aiDrawer').classList.contains('collapsed')",
                timeout=4000,
            )
            self.session.close_page()
            page = self.session.open("/status/settings.html", width, height, "dark")
            page.wait_for_function(
                "() => document.querySelector('#monitoringSettingsHost')?.shadowRoot?.querySelector('#autoScanSave')",
                timeout=8000,
            )
            save = page.evaluate(
                """() => document.querySelector('#monitoringSettingsHost').shadowRoot
                  .querySelector('#autoScanSave').getBoundingClientRect().height"""
            )
            self.assertGreaterEqual(save, 32 if width >= 900 else 44)
            if width >= 900:
                self.assertLessEqual(save, 40)
            self.session.close_page()

            dash = self.session.open("/dashboard/", width, height, "light", ready="dashboard")
            dash.locator("#openRouteModal").click()
            dash.get_by_role("dialog", name="Connect an application").wait_for(timeout=8000)
            self._assert_scale(dash, width, f"routes dialog {width}")
            self.session.close_page()

    def test_dashboard_actions_follow_width_and_pointer_capability(self):
        cases = (
            (1100, False, False),
            (1100, True, True),
            (899, False, True),
            (900, False, False),
            (390, True, True),
        )
        self.session.audit_responder = lambda body: audit(body, status=503)
        for width, has_touch, uses_touch_sizes in cases:
            with self.subTest(width=width, has_touch=has_touch):
                page = self.session.open(
                    "/dashboard/", width, 844, "light", ready="dashboard", has_touch=has_touch,
                )
                self.assertEqual(
                    page.evaluate("matchMedia('(any-pointer: coarse)').matches"), has_touch,
                )
                contextual = 44 if uses_touch_sizes else 32
                primary = 44 if uses_touch_sizes else 36

                self.assertEqual(page.locator("#themeToggle").bounding_box()["height"], contextual)
                launcher = page.locator("#openRouteModal")
                self.assertEqual(launcher.bounding_box()["height"], primary)
                if has_touch:
                    launcher.tap()
                else:
                    launcher.focus()
                    page.keyboard.press("Enter")

                dialog = page.get_by_role("dialog", name="Connect an application")
                dialog.wait_for()
                close = dialog.get_by_role("button", name="Close", exact=True)
                close_box = close.bounding_box()
                self.assertEqual((close_box["width"], close_box["height"]), (contextual, contextual))
                self.assertEqual(dialog.get_by_role("button", name="Continue", exact=True).bounding_box()["height"], primary)
                dialog.get_by_role("button", name="Advanced connection settings").click()
                self.assertEqual(dialog.locator("#btnPreviewRoute").bounding_box()["height"], primary)
                self.assertEqual(dialog.locator("#routeChecklistNext").bounding_box()["height"], contextual)
                self.assertTrue(dialog.locator("#btnCreateRoute").is_disabled())
                self.assertEqual(dialog.evaluate("el => el.scrollWidth - el.clientWidth"), 0)
                if width < 900:
                    self.assertEqual(
                        dialog.locator("#routeName").evaluate("el => getComputedStyle(el).fontSize"), "16px",
                    )
                if has_touch:
                    close.tap()
                else:
                    page.keyboard.press("Escape")
                    self.assertEqual(page.evaluate("document.activeElement.id"), "openRouteModal")
                dialog.wait_for(state="hidden")

                page.locator(f"#auditRoute option[value='{ROUTES[0]}']").wait_for(state="attached")
                page.locator("#auditRouteTrigger").click()
                page.locator("#auditRouteChoices").get_by_role("radio", name=ROUTES[0], exact=True).click()
                page.locator("#btnAudit").click()
                explain = page.locator("#btnExplain")
                explain.wait_for()
                self.assertEqual(explain.bounding_box()["height"], contextual)
                self.assertEqual(page.evaluate("document.documentElement.scrollWidth - innerWidth"), 0)
                self.assertEqual(
                    [entry["path"] for entry in self.session.traffic if entry["method"] == "POST"],
                    ["/devproxy/api/ai/audit"],
                )

    def test_public_entry_pages_keep_the_size_scale(self):
        for width, height in (DESKTOP, PHONE):
            for path in ("/", LOGIN):
                page = self._open_public(path, width, height, "dark")
                self._assert_scale(page, width, f"{path} {width}")
                sign = (
                    page.get_by_role("link", name="Sign in", exact=True).first
                    if path == "/"
                    else page.get_by_role("button", name="Sign in", exact=True)
                )
                box = sign.bounding_box()
                self.assertGreaterEqual(box["height"], 32 if width >= 900 else 44)
                if width >= 900:
                    self.assertLessEqual(box["height"], 40)
