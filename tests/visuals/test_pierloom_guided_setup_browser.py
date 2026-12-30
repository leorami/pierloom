"""Guided setup journeys through the intercepted browser, with no live writes."""
from pathlib import Path
import unittest
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser


ROOT = Path(__file__).resolve().parents[2]
APP = "http://localhost:3099/"


class GuidedSetupBrowser(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.session = StatusBrowser(ROOT, self.browser)
        self.addCleanup(self.session.close_page)

    def open(self, width, theme):
        page = self.session.open("/dashboard/#connect-app", width, 750, theme, ready="dashboard")
        expect(page.get_by_role("heading", name="Start with your app")).to_be_focused()
        self.session.context.route(APP, lambda route: route.fulfill(
            body="<h1>Fixture studio</h1>", content_type="text/html",
        ))
        return page

    def confirm_app(self, page):
        page.get_by_label("App name").fill("Fixture studio")
        page.get_by_label("App address", exact=True).fill(APP)
        page.get_by_label("App address", exact=True).press("Enter")
        expect(page.get_by_role("heading", name="Does your app open?")).to_be_focused()
        confirmed = page.get_by_role("button", name="Yes, my app opened")
        expect(confirmed).to_be_disabled()
        with page.expect_popup() as popup_info:
            page.get_by_role("link", name="Open app on this device").press("Enter")
        with_popup = popup_info.value
        expect(with_popup.get_by_role("heading", name="Fixture studio")).to_be_visible()
        self.assertIsNone(with_popup.evaluate("window.opener"))
        with_popup.close()
        confirmed.press("Enter")
        expect(page.get_by_role("heading", name="How do you want to open it?")).to_be_focused()

    def test_setup_focus_marks_controls_and_leaves_headings_unoutlined(self):
        for width, theme in ((320, "dark"), (1365, "light")):
            with self.subTest(width=width, theme=theme):
                page = self.open(width, theme)
                address_title = page.get_by_role("heading", name="Start with your app")
                expect(address_title).to_have_css("outline-style", "none")
                page.keyboard.press("Tab")
                name = page.get_by_label("App name")
                expect(name).to_be_focused()
                expect(name).to_have_css("outline-style", "solid")
                name.fill("Fixture studio")
                address = page.get_by_label("App address", exact=True)
                address.fill(APP)
                address.press("Enter")
                check_title = page.get_by_role("heading", name="Does your app open?")
                expect(check_title).to_be_focused()
                expect(check_title).to_have_css("outline-style", "none")
                page.keyboard.press("Tab")
                opener = page.get_by_role("link", name="Open app on this device")
                expect(opener).to_be_focused()
                expect(opener).to_have_css("outline-style", "solid")

    def test_narrow_local_setup_and_invalid_address(self):
        page = self.open(320, "dark")
        page.get_by_label("App name").fill("Fixture studio")
        page.get_by_label("App address", exact=True).fill("javascript:alert(1)")
        page.get_by_role("button", name="Continue", exact=True).press("Enter")
        self.assertFalse(page.get_by_label("App address", exact=True).evaluate("el => el.validity.valid"))
        expect(page.locator("#setupOpenLocal")).to_be_hidden()
        self.confirm_app(page)
        expect(page.get_by_role("radio", name="Keep using my app address")).to_be_checked()
        self.assertTrue(page.locator(".modal-body").evaluate("el => el.scrollWidth <= el.clientWidth"))
        page.get_by_role("button", name="Finish without a link").press("Enter")
        expect(page.get_by_role("heading", name="Keep opening your app as usual")).to_be_focused()
        page.get_by_role("button", name="Done").press("Enter")
        expect(page.locator("#routeModal")).to_be_hidden()
        self.assertFalse(any(req["method"] == "POST" for req in self.session.traffic))

    def test_link_draft_never_installs_and_back_requires_fresh_confirmation_after_edit(self):
        posts = []

        def preview(body):
            posts.append(body)
            return 200, {"ok": True, "installed": None, "basePath": body["basePath"],
                         "upstream": body["upstream"], "config": "# fixture"}

        self.session.create_route_responder = preview
        page = self.open(1280, "light")
        self.confirm_app(page)
        page.get_by_role("radio", name="Prepare a Pierloom link").check()
        page.get_by_role("button", name="Review link", exact=True).press("Enter")
        expect(page.get_by_text("Draft settings checked.", exact=False)).to_be_visible()
        expect(page.locator("#routeInstall")).to_be_disabled()
        expect(page.locator("#btnCreateRoute")).to_be_hidden()
        self.assertEqual(len(posts), 1)
        self.assertIs(posts[0]["options"]["install"], False)
        self.assertEqual(posts[0]["upstream"], "http://host.docker.internal:3099/")
        self.assertRegex(posts[0]["basePath"], r"^/app-fixture-studio-[a-f0-9]{24}/$")
        page.get_by_role("button", name="Back to access").press("Enter")
        expect(page.locator("#routeReviewedSummary")).to_be_hidden()
        page.get_by_role("button", name="Back", exact=True).press("Enter")
        page.get_by_role("button", name="Edit address").press("Enter")
        page.get_by_label("App address", exact=True).fill("http://localhost:3100/")
        page.get_by_role("button", name="Continue", exact=True).press("Enter")
        expect(page.get_by_role("button", name="Yes, my app opened")).to_be_disabled()

    def test_same_host_different_port_requires_a_private_window(self):
        page = self.open(1280, "light")
        page.get_by_label("App name").fill("Fixture studio")
        page.get_by_label("App address", exact=True).fill(f"https://{urlparse(page.url).hostname}:9999/")
        page.get_by_role("button", name="Continue", exact=True).press("Enter")
        expect(page.get_by_text("paste the app address into a private browser window", exact=False)).to_be_visible()
        expect(page.get_by_role("link", name="Open app on this device")).to_have_count(0)
        expect(page.get_by_role("button", name="Yes, my app opened")).to_be_enabled()
        self.assertEqual(self.session.non_get(), [])

    def test_narrow_failed_and_mismatched_preview_stay_drafts(self):
        outcomes = iter([503, 200])

        def preview(body):
            return next(outcomes), {"ok": True, "installed": None, "basePath": "/wrong/",
                                    "upstream": body["upstream"], "config": "# fixture"}

        self.session.create_route_responder = preview
        page = self.open(320, "dark")
        self.confirm_app(page)
        page.get_by_role("radio", name="Prepare a Pierloom link").check()
        page.get_by_text("Use a different address from Pierloom", exact=True).press("Enter")
        page.get_by_label("App address as seen by Pierloom").fill("http://service.fixture/a-path")
        page.get_by_role("button", name="Review link", exact=True).press("Enter")
        expect(page.get_by_label("App address as seen by Pierloom")).to_be_focused()
        expect(page.locator("#setupLinkError")).to_be_visible()
        page.get_by_label("App address as seen by Pierloom").fill("http://service.fixture:3099/")
        page.get_by_role("button", name="Review link", exact=True).press("Enter")
        expect(page.locator("#routeReviewMessage")).to_contain_text("Review unavailable")
        page.get_by_role("button", name="Preview link setup").press("Enter")
        expect(page.locator("#routeReviewMessage")).to_contain_text("Review unavailable")
        expect(page.locator("#routeReviewedSummary")).to_be_hidden()
        expect(page.locator("#routeInstall")).to_be_disabled()
