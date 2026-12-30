"""Integrated V231 workspace journeys. Playwright interception only. No listener or owner data."""
from __future__ import annotations

import json
import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser, load_fixture

ROOT = Path(__file__).resolve().parents[2]
PAGES = (
    "/status/status.html?view=technical",
    "/status/health.html",
    "/status/reports.html",
)


class IntegratedWorkspace(unittest.TestCase):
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

    def test_config_cards_copy_exact_paths_without_invoking_other_actions(self):
        paths = ("/", "/api", "/api/", "/diagnose", "/" + "longsegment" * 12 + "/")
        for width, height, theme in ((1365, 900, "light"), (320, 640, "dark")):
            with self.subTest(width=width):
                fixture = load_fixture()
                template = fixture["routes"][0]
                fixture["routes"] = [
                    {**template, "path": path, "sourceFile": "synthetic-copy.conf"}
                    for path in paths
                ]
                self.session = StatusBrowser(ROOT, self.browser, fixture=fixture)
                page = self.session.open(
                    "/status/status.html?view=technical", width, height, theme,
                    extra_init="""window.copyRequests = [];
                        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
                            writeText: async path => {
                                window.copyRequests.push(path);
                                if (window.denyCopy) throw new DOMException('Denied', 'NotAllowedError');
                                if (window.holdCopy) await new Promise(resolve => { window.finishCopy = resolve; });
                            }
                        }});""",
                )
                page.wait_for_selector(".app-card")
                page.get_by_text("Options", exact=True).click()
                page.get_by_role("button", name="Config files", exact=True).click()
                cards = page.locator("#apps .config-group-card .config-routes-container > .app")
                page.wait_for_function("() => document.querySelectorAll('.config-routes-container > .app').length === 5")
                self.assertEqual(page.evaluate("window.copyRequests"), [])
                page.evaluate("window.__calliopeEnabled = true")
                for path in paths:
                    card = cards.filter(has=page.get_by_text(path, exact=True))
                    self.assertEqual(card.count(), 1, path)
                    self.assertEqual(card.locator("code.config-route-path").evaluate(
                        "el => getComputedStyle(el).overflowWrap"
                    ), "anywhere")
                    self.assertEqual(card.get_by_role("button", name="Notifications", exact=True).count(), 1)
                    button = card.get_by_role("button", name="Copy route path", exact=True)
                    self.assertTrue(card.get_by_role("textbox", name="Route path", exact=True).is_hidden())
                    self.assertGreaterEqual(button.bounding_box()["height"], 44 if width == 320 else 32)
                    button.press("Enter" if width > 320 else "Space")
                    expect(card.locator(".route-path-tools").get_by_role("status")).to_have_text("Route path copied.")
                self.assertEqual(page.evaluate("window.copyRequests"), list(paths))

                path_copy = cards.filter(has=page.get_by_text("/api", exact=True)).get_by_role(
                    "button", name="Copy route path", exact=True,
                )
                page.evaluate("window.holdCopy = true")
                path_copy.press("Enter")
                path_copy.press("Enter")
                self.assertEqual(page.evaluate("window.copyRequests"), [*paths, "/api"])
                self.assertEqual(path_copy.get_attribute("aria-busy"), "true")
                page.evaluate("window.holdCopy = false; window.finishCopy()")
                page.wait_for_function("() => !document.activeElement.hasAttribute('aria-busy')")

                denied = cards.filter(has=page.get_by_text("/api/", exact=True))
                copy = denied.get_by_role("button", name="Copy route path", exact=True)
                page.evaluate("window.denyCopy = true")
                copy.press("Enter")
                expect(denied.locator(".route-path-tools").get_by_role("status")).to_have_text("Copy unavailable. Select the route path to copy it.")
                self.assertTrue(copy.evaluate("button => document.activeElement === button"))
                page.keyboard.press("Tab")
                manual = denied.get_by_role("textbox", name="Route path", exact=True)
                self.assertEqual(manual.input_value(), "/api/")
                expect(manual).to_be_focused()
                page.wait_for_function("""() => {
                    const field = document.activeElement;
                    const box = field.getBoundingClientRect();
                    return field.selectionStart === 0 && field.selectionEnd === field.value.length
                      && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === field;
                }""")
                page.evaluate("Object.defineProperty(navigator, 'clipboard', {value: undefined})")
                copy.press("Enter")
                expect(denied.locator(".route-path-tools").get_by_role("status")).to_have_text("Copy unavailable. Select the route path to copy it.")
                self.assertEqual(page.evaluate("window.copyRequests"), [*paths, "/api", "/api/"])
                self.assertEqual(page.evaluate("document.documentElement.scrollWidth - innerWidth"), 0)
                self.assertEqual(len(page.context.pages), 1)
                self.assertEqual(self.session.non_get(), [])
                self.assertEqual(self.session.external(), [])
                self.session.close_page()

    def test_route_list_preserves_filter_sort_and_discloses_historical_checks(self):
        for width, height, theme in ((1365, 900, "light"), (320, 640, "dark")):
            with self.subTest(theme=theme):
                page = self.session.open("/status/status.html?view=technical", width, height, theme)
                page.wait_for_selector(".app-card")
                page.wait_for_function("() => !routeReportFlight")
                options = page.get_by_text("Options", exact=True)
                cards = page.get_by_role("button", name="Cards", exact=True)
                list_view = page.get_by_role("button", name="List", exact=True)
                config = page.get_by_role("button", name="Config files", exact=True)
                order = page.locator("#sortMode")
                expect(cards).to_have_attribute("aria-pressed", "true")
                expect(list_view).to_be_visible()
                expect(config).to_be_hidden()
                options.press("Enter")
                search = page.get_by_role("textbox", name="Search applications or routes")
                order.get_by_role("radio", name="A–Z", exact=True).check()
                search.fill("/alpha-web/, /beta-api/")
                expect(page.locator(".app-card")).to_have_count(2)
                options.press("Enter")
                list_view.press("Enter")
                expect(list_view).to_be_focused()
                expect(list_view).to_have_attribute("aria-pressed", "true")
                expect(cards).to_have_attribute("aria-pressed", "false")

                rows = page.get_by_role("list", name="Routes", exact=True).locator(".route-list-path")
                expect(rows).to_have_text(["/alpha-web/", "/beta-api/"])
                inventory = page.get_by_role("list", name="Routes", exact=True)
                self.assertAlmostEqual(inventory.bounding_box()["width"], page.locator("#apps").bounding_box()["width"], delta=1)
                expect(search).to_have_value("/alpha-web/, /beta-api/")
                expect(order.locator("input[value=alpha]")).to_be_checked()
                row = rows.first.locator("xpath=ancestor::li")
                expect(row).to_contain_text("503 Server error")
                expect(page.locator("#applicationEvidence")).to_contain_text("Last scan only")
                summary = row.locator("summary")
                if width == 320:
                    self.assertGreaterEqual(summary.bounding_box()["height"], 44)
                self.session.traffic.clear()
                summary.press("Enter")
                checks = row.get_by_role("group", name="Reported checks for /alpha-web/", exact=True)
                expect(checks).to_be_visible()
                expect(checks).to_contain_text("Last scan only")
                expect(summary).to_be_focused()
                self.assertEqual(self.session.traffic, [])
                self.assertEqual(page.evaluate("document.documentElement.scrollWidth - innerWidth"), 0)

                search.fill("/beta-api/, /gamma-docs/")
                expect(rows).to_have_text(["/beta-api/", "/gamma-docs/"])
                options.press("Enter")
                order.get_by_role("radio", name="Attention first", exact=True).check()
                expect(rows).to_have_text(["/gamma-docs/", "/beta-api/"])

                config.click()
                expect(page.locator("#currentConfigView")).to_be_visible()
                expect(list_view).to_have_attribute("aria-pressed", "false")
                expect(page.locator("#apps .config-route-path")).to_have_count(2)
                cards.click()
                expect(page.locator("#currentConfigView")).to_be_hidden()
                expect(page.locator(".app-card")).to_have_count(2)
                expect(search).to_have_value("/beta-api/, /gamma-docs/")
                expect(order.get_by_role("radio", name="Attention first", exact=True)).to_be_checked()
                self.assertEqual(self.session.non_get(), [])
                self.session.close_page()

    def test_route_list_reports_when_no_inventory_routes_are_eligible(self):
        fixture = load_fixture()
        fixture["routes"] = [{**fixture["routes"][0], "path": "/status/"}]
        self.session = StatusBrowser(ROOT, self.browser, fixture)
        page = self.session.open("/status/status.html?view=technical", 390, 844, "dark")
        page.wait_for_function("() => typeof routeReportFlight !== 'undefined' && !routeReportFlight")
        page.get_by_role("button", name="List", exact=True).click()
        expect(page.locator("#applicationEvidence")).to_contain_text("No routes to list in this report")
        expect(page.get_by_role("list", name="Routes", exact=True)).to_have_count(0)
        self.assertEqual(self.session.non_get(), [])

    def test_target_status_search_retains_exact_matches_across_views(self):
        fixture = load_fixture()
        first, second, _ = fixture["routes"]
        first["localStatus"] = "521"
        second["tunnelStatus"] = 521
        self.session = StatusBrowser(ROOT, self.browser, fixture)
        page = self.session.open("/status/status.html?view=technical", 320, 640, "dark")
        page.wait_for_selector(".app-card")
        page.wait_for_function("() => !routeReportFlight")
        search = page.get_by_role("textbox", name="Search applications or routes")
        page.get_by_text("Options", exact=True).press("Enter")
        page.get_by_role("radio", name="Builder", exact=True).check()
        page.get_by_text("Options", exact=True).press("Enter")
        search.fill("localhost:521")
        apps = page.locator(".app-card")
        expect(apps).to_have_count(1)
        expect(apps.first.locator(".app-card-route")).to_have_text(first["path"])
        expect(apps.first.locator(".app-card-evidence")).to_contain_text("local 521")

        page.get_by_text("Options", exact=True).press("Enter")
        page.get_by_role("button", name="Config files", exact=True).click()
        paths = page.locator("#apps .config-route-path")
        expect(search).to_have_value("localhost:521")
        expect(paths).to_have_text([first["path"]])
        expect(page.get_by_role("group", name="Reported checks for " + first["path"], exact=True)).to_contain_text("521")

        for query, expected in (
            ("LoCaL:521", [first["path"]]),
            ("local-proxy:521", [first["path"]]),
            ("tunnel:521", [second["path"]]),
            ("ngrok:521", [second["path"]]),
            ("521", [first["path"], second["path"]]),
            ("ngrok:521junk", []),
            ("local:000", []),
            ("alpha-web.invalid:3000", [first["path"]]),
        ):
            search.fill(query)
            expect(paths).to_have_text(expected)
            if not expected:
                expect(page.locator("#apps").get_by_role("button", name="Clear search")).to_be_visible()
        expect(page.locator("#applicationEvidence")).to_contain_text("Last scan only")
        self.assertEqual(self.session.non_get(), [])
        self.assertEqual(self.session.external(), [])

    def test_no_search_matches_offer_keyboard_recovery_in_both_views(self):
        for width, height, theme, view in (
            (1365, 900, "light", "none"),
            (320, 640, "dark", "config"),
        ):
            with self.subTest(view=view):
                page = self.session.open("/status/status.html?view=technical", width, height, theme)
                page.wait_for_selector(".app-card")
                page.wait_for_function("() => !routeReportFlight")
                if view == "config":
                    page.get_by_text("Options", exact=True).press("Enter")
                    page.get_by_role("button", name="Config files", exact=True).click()
                    page.wait_for_selector(".config-route-identity")
                query = page.get_by_role("textbox", name="Search applications or routes")
                query.fill("no-such-local-service")
                clear = page.locator("#apps").get_by_role("button", name="Clear search", exact=True)
                expect(clear).to_be_visible(timeout=2500)
                expect(page.locator("#applicationRecovery")).to_be_hidden()
                expect(page.locator("#applicationEvidence")).to_contain_text("Last scan only")
                self.assertEqual(page.evaluate("document.documentElement.scrollWidth - innerWidth"), 0)
                clear.press("Enter")
                expect(query).to_be_focused()
                expect(query).to_have_value("")
                selector = ".app-card" if view == "none" else ".config-route-identity"
                expect(page.locator(selector).first).to_be_visible()
                expect(clear).to_have_count(0)
                self.assertEqual(self.session.non_get(), [])
                self.assertEqual(self.session.external(), [])
                self.session.close_page()

    def test_config_route_grouping_dialog_is_keyboard_safe(self):
        cases = (
            (1365, 900, "light", "children", "Group child routes", "Demote (ungroup children)"),
            (320, 640, "dark", "config", "Group entire config file", "Demote (ungroup config file)"),
        )
        for width, height, theme, mode, choice, demote in cases:
            with self.subTest(width=width):
                fixture = load_fixture()
                route = fixture["routes"][0]["path"]
                source = Path(fixture["routes"][0]["sourceFile"]).name
                persisted = {"other.conf": {"/untouched/": True}}
                posts = []

                page = self.session.open("/status/status.html?view=technical", width, height, theme)
                page.wait_for_selector(".app-card")
                page.wait_for_function("() => !routeReportFlight")

                def promotion_request(request_route):
                    nonlocal persisted
                    request = request_route.request
                    if request.method == "POST":
                        body = json.loads(request.post_data)
                        posts.append(body)
                        persisted = body["promotions"]
                    else:
                        self.assertEqual(request.method, "GET")
                    request_route.fulfill(json={"ok": True, "promotions": persisted})

                page.route(
                    "https://devproxy-fixture.invalid/devproxy/api/promotions",
                    promotion_request,
                )
                page.get_by_text("Options", exact=True).press("Enter")
                page.get_by_role("button", name="Config files", exact=True).click()
                card = page.locator("#apps .config-routes-container > .app").filter(
                    has=page.get_by_text(route, exact=True),
                )
                opener = card.get_by_role("button", name="Promote (group routes)", exact=True)
                dialog = page.get_by_role("dialog", name="Group related routes", exact=True)
                cancel = dialog.get_by_role("button", name="Cancel", exact=True)

                for dismiss in ("escape", "cancel", "backdrop"):
                    opener.press("Enter")
                    expect(dialog).to_be_visible(timeout=2500)
                    expect(dialog.get_by_text(route, exact=True)).to_be_visible()
                    expect(dialog.get_by_text(source, exact=True)).to_be_visible()
                    expect(cancel).to_be_focused()
                    self.assertTrue(cancel.evaluate("""el => {
                        const box = el.getBoundingClientRect();
                        return getComputedStyle(el).outlineStyle === 'solid'
                            && el === document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
                    }"""))
                    page.keyboard.press("Shift+Tab")
                    self.assertTrue(dialog.evaluate("el => el.contains(document.activeElement)"))
                    if dismiss == "escape":
                        page.keyboard.press("Escape")
                    elif dismiss == "cancel":
                        cancel.press("Enter")
                    else:
                        page.mouse.click(2, 2)
                    expect(page.locator("dialog.route-group-choice")).to_have_count(0)
                    expect(opener, f"opener focus after {dismiss}").to_be_focused()
                    self.assertEqual(posts, [])
                    self.assertEqual(persisted, {"other.conf": {"/untouched/": True}})

                opener.press("Enter")
                expect(dialog).to_be_visible()
                option = dialog.get_by_role("button", name=choice, exact=True)
                self.assertEqual(dialog.evaluate("el => el.scrollWidth - el.clientWidth"), 0)
                self.assertGreaterEqual(option.bounding_box()["height"], 44)
                option.press("Enter")
                expect(page.locator("dialog.route-group-choice")).to_have_count(0)
                replacement = card.get_by_role("button", name=demote, exact=True)
                expect(replacement).to_be_focused()
                self.assertEqual(posts, [{"promotions": {
                    "other.conf": {"/untouched/": True}, source: {route: {"mode": mode}},
                }}])
                self.assertEqual(len(page.context.pages), 1)
                self.assertEqual(self.session.non_get(), [])
                self.assertEqual(self.session.external(), [])
                self.session.close_page()

    def test_config_route_grouping_reports_unconfirmed_saves(self):
        for width, height, theme, failure in (
            (1365, 900, "light", "denied"),
            (320, 640, "dark", "transport"),
            (390, 844, "dark", "transport"),
        ):
            with self.subTest(failure=failure, width=width):
                route_record = load_fixture()["routes"][0]
                path = route_record["path"]
                source = Path(route_record["sourceFile"]).name
                previous = {"other.conf": {"/untouched/": True}}
                posts = []

                page = self.session.open("/status/status.html?view=technical", width, height, theme)
                page.wait_for_selector(".app-card")
                page.wait_for_function("() => !routeReportFlight")

                def promotion_request(request_route):
                    if request_route.request.method == "GET":
                        request_route.fulfill(json={"ok": True, "promotions": previous})
                        return
                    self.assertEqual(request_route.request.method, "POST")
                    posts.append(json.loads(request_route.request.post_data))
                    if failure == "denied":
                        request_route.fulfill(status=403, json={"ok": False})
                    else:
                        request_route.abort()

                page.route("https://devproxy-fixture.invalid/devproxy/api/promotions", promotion_request)
                page.get_by_text("Options", exact=True).press("Enter")
                page.get_by_role("button", name="Config files", exact=True).click()
                card = page.locator("#apps .config-routes-container > .app").filter(
                    has=page.get_by_text(path, exact=True),
                )
                opener = card.get_by_role("button", name="Promote (group routes)", exact=True)
                opener.scroll_into_view_if_needed()
                opener.press("Enter")
                dialog = page.get_by_role("dialog", name="Group related routes", exact=True)
                dialog.get_by_role("button", name="Group child routes", exact=True).press("Enter")

                feedback = card.get_by_role("status").filter(has_text="Grouping save unconfirmed")
                expect(feedback).to_contain_text(path, timeout=3000)
                expect(feedback).to_be_in_viewport(ratio=1)
                for control in (opener, feedback):
                    self.assertTrue(control.evaluate("""el => {
                        const box = el.getBoundingClientRect();
                        return el.contains(document.elementFromPoint(
                            box.x + box.width / 2, box.y + box.height / 2));
                    }"""))
                expect(opener).to_be_focused()
                if width < 900:
                    exact_path = card.locator(".config-route-path")
                    expect(exact_path).to_have_text(path)
                    self.assertTrue(card.evaluate("""card => {
                        const path = card.querySelector('.config-route-path');
                        const warning = card.querySelector('.route-group-status');
                        const search = document.querySelector('.app-search-field');
                        const disclosure = document.querySelector('.app-secondary-controls');
                        const nav = document.getElementById('workspace-nav');
                        const pathBox = path.getBoundingClientRect();
                        const warningBox = warning.getBoundingClientRect();
                        return disclosure.open
                            && disclosure.getBoundingClientRect().bottom <= search.getBoundingClientRect().top
                            && pathBox.top >= search.getBoundingClientRect().bottom + 4
                            && warningBox.bottom <= nav.getBoundingClientRect().top - 4
                            && path.contains(document.elementFromPoint(
                                pathBox.x + pathBox.width / 2, pathBox.y + pathBox.height / 2));
                    }"""), "Route identity and complete warning must clear pinned controls with Options open.")
                    self.assertGreaterEqual(opener.bounding_box()["width"], 44)
                    self.assertGreaterEqual(opener.bounding_box()["height"], 44)
                expect(card.get_by_role("button", name="Demote", exact=False)).to_have_count(0)
                self.assertEqual(posts, [{"promotions": {**previous, source: {path: {"mode": "children"}}}}])
                self.assertEqual(page.evaluate("JSON.parse(localStorage.getItem('routePromotions'))"), previous)
                self.assertEqual(page.evaluate("document.documentElement.scrollWidth - innerWidth"), 0)
                self.assertEqual(self.session.non_get(), [])
                self.assertEqual(self.session.external(), [])
                self.session.close_page()

    def test_settings_lives_on_its_own_page_and_mounts_monitoring_there(self):
        page = self.session.open("/status/status.html", 390, 844, "light")
        page.locator("#libraryCards article").first.wait_for(timeout=8000)
        self.assertEqual(page.locator("#settingsCard").count(), 0)
        self.assertEqual(page.locator("#monitoringSettingsHost").count(), 0)
        early = [item for item in self.session.traffic if "settings/auto-scan" in item["path"]]
        self.assertEqual(early, [])
        page = self.session.open("/status/settings.html", 390, 844, "light")
        page.wait_for_selector("#settingsCard", timeout=8000)
        self.assertEqual(page.locator("#monitoringSettingsHost").count(), 1)
        self.assertNotIn("loadAutoScanSettings", Path(ROOT, "status/settings.html").read_text(encoding="utf-8"))
        page.wait_for_function(
            "() => document.querySelector('#monitoringSettingsHost')?.shadowRoot?.querySelector('#autoScanSave')",
            timeout=8000,
        )
        for width, height in ((320, 640), (390, 844)):
            page.set_viewport_size({"width": width, "height": height})
            boxes = page.evaluate(
                """() => {
                  const root = document.querySelector('#monitoringSettingsHost').shadowRoot;
                  const save = root.querySelector('#autoScanSave').getBoundingClientRect();
                  const field = root.querySelector('#autoScanInterval').getBoundingClientRect();
                  return { save: save.bottom, field: field.top, disabled: false };
                }"""
            )
            self.assertGreater(boxes["save"], boxes["field"], width)

    def test_reports_selection_is_explicit_and_comparison_stays_truthful(self):
        page = self.session.open("/status/reports.html", 1365, 900, "light", ready="header", reports="pair")
        page.wait_for_selector("[data-report-catalog='populated']", timeout=8000)
        self.assertIn("File modified", page.locator("#reportCatalog").inner_text())
        self.assertNotIn(">Observed<", page.content())
        self.assertTrue(page.locator("[data-report-text]").is_hidden())
        button = page.locator('[data-report-name="health-synthetic.json"]')
        box = button.bounding_box()
        self.assertGreaterEqual(box["height"], 32)
        self.assertEqual(button.get_attribute("aria-pressed"), "false")
        button.click()
        page.wait_for_selector('[data-report-selected="health-synthetic.json"][data-report-phase="ready"]', timeout=8000)
        self.assertEqual(button.get_attribute("aria-pressed"), "true")
        self.assertIn(".report-name:focus-visible", page.content())
        self.assertIn("outline-offset:4px", page.content())
        self.assertNotIn("var(--lnk)", page.content())
        # Selection must be visible after focus leaves, not only machine-readable.
        button.evaluate("el => el.blur()")
        selected_outline = button.evaluate("el => ({ style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) })")
        self.assertEqual(selected_outline["style"], "solid", selected_outline)
        self.assertGreaterEqual(selected_outline["width"], 2, selected_outline)
        other = page.locator('[data-report-name="health-synthetic-older.json"]')
        other_outline = other.evaluate("el => getComputedStyle(el).outlineStyle")
        self.assertNotEqual(other_outline, "solid")
        page.set_viewport_size({"width": 390, "height": 844})
        compact_outline = button.evaluate("el => ({ style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) })")
        self.assertEqual(compact_outline["style"], "solid", compact_outline)
        self.assertGreaterEqual(compact_outline["width"], 2, compact_outline)
        self.assertIn("Observation", page.locator("[data-report-inspection]").inner_text())
        self.assertIn("UTC", page.locator("[data-report-time]").first.inner_text())
        page.locator('[data-report-name="health-synthetic-older.json"]').click()
        compared = page.locator('[data-report-comparison="available"]')
        compared.wait_for(timeout=8000)
        text = compared.inner_text()
        self.assertIn("Different targets or observation times", text)
        self.assertIn("do not establish a live health change", text)
        cards = compared.locator(".comparison-observation")
        self.assertEqual(cards.count(), 2)
        self.assertEqual(cards.locator(".comparison-name").all_inner_texts(),
                         ["health-synthetic.json", "health-synthetic-older.json"])
        for i, target in enumerate(["example-tunnel.invalid", "other.invalid"]):
            card = cards.nth(i)
            self.assertEqual(card.locator("dt").all_inner_texts(),
                             ["Target", "Observed at (UTC)", "Reported status"])
            self.assertEqual(card.locator("dd").first.inner_text(), target)
        self.assertNotIn("undefined", text)
        for width in [390, 1365]:
            page.set_viewport_size({"width": width, "height": 900})
            self.assertLessEqual(page.evaluate("() => document.documentElement.scrollWidth"), width)
            for card in cards.all():
                self.assertTrue(card.is_visible())
                self.assertTrue(card.evaluate("el => el.scrollWidth <= el.clientWidth + 1"))
        tray = page.locator("#reportSelectionList")
        self.assertIn("2 of 2", page.locator("#reportSelectionSummary").inner_text())
        self.assertEqual(tray.locator("li span").all_inner_texts(),
                         ["health-synthetic.json", "health-synthetic-older.json"])
        tray.get_by_role("button", name="Remove health-synthetic.json from selection", exact=True).click()
        self.assertEqual(button.get_attribute("aria-pressed"), "false")
        self.assertEqual(tray.locator("li span").all_inner_texts(), ["health-synthetic-older.json"])
        self.assertIn("1 of 2", page.locator("#reportSelectionSummary").inner_text())
        self.assertEqual(page.evaluate("() => document.activeElement.id"), "reportSelectionSummary")
        page.wait_for_selector('[data-report-selected="health-synthetic-older.json"][data-report-phase="ready"]', timeout=8000)
        self.assertEqual(page.locator("#reportComparison").get_attribute("data-report-comparison"), "unavailable")
        reread = page.get_by_role("button", name="Re-read selected reports", exact=True)
        self.assertEqual(reread.get_attribute("aria-disabled"), "false")
        reread.click()
        page.wait_for_selector('[data-report-selected="health-synthetic-older.json"][data-report-phase="ready"]', timeout=8000)
        self.assertEqual(reread.get_attribute("aria-disabled"), "false")
        self.assertEqual(page.evaluate("() => document.activeElement.id"), "rereadSelectedReports")
        self.assertEqual(tray.locator("li span").all_inner_texts(), ["health-synthetic-older.json"])
        tray.get_by_role("button", name="Remove health-synthetic-older.json from selection", exact=True).click()
        self.assertEqual(reread.get_attribute("aria-disabled"), "true")
        self.assertTrue(page.locator("[data-report-text]").is_hidden())
        bare = self.session.open("/status/reports.html", 390, 844, "dark", ready="header", reports="bare")
        bare.wait_for_selector("[data-report-catalog='populated']", timeout=8000)
        dark_button = bare.locator('[data-report-name="health-bare-a.json"]')
        dark_button.click()
        dark_button.evaluate("el => el.blur()")
        dark_outline = dark_button.evaluate("el => ({ style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) })")
        self.assertEqual(dark_outline["style"], "solid", dark_outline)
        self.assertGreaterEqual(dark_outline["width"], 2, dark_outline)
        bare.locator('[data-report-name="health-bare-b.json"]').click()
        bare.wait_for_selector('[data-report-selected="health-bare-b.json"][data-report-phase="ready"]', timeout=8000)
        bare.wait_for_selector('[data-report-comparison="unavailable"]', timeout=8000)
        unavailable = bare.locator("[data-report-comparison-text]").inner_text()
        self.assertNotIn("Like-for-like", unavailable)
        self.assertNotIn("undefined", unavailable)
        self.assertLessEqual(bare.evaluate("() => document.documentElement.scrollWidth"), 390)

    def _report_reads(self):
        return [
            item for item in self.session.traffic
            if item["method"] == "GET" and item["path"] == "/devproxy/api/reports/read"
        ]

    def _prune_requests(self):
        return [
            item for item in self.session.traffic
            if item["method"] == "POST" and item["path"] == "/devproxy/api/reports/prune"
        ]

    def test_reread_and_cleanup_send_one_request_and_keep_focus(self):
        page = self.session.open("/status/reports.html", 1365, 900, "light", ready="header", reports="pair")
        page.wait_for_selector("[data-report-catalog='populated']", timeout=8000)
        page.locator('[data-report-name="health-synthetic.json"]').click()
        page.locator('[data-report-name="health-synthetic-older.json"]').click()
        page.wait_for_selector('[data-report-comparison="available"]', timeout=8000)
        identity = page.locator("#reportSelectionList li span").all_inner_texts()
        self.assertEqual(identity, ["health-synthetic.json", "health-synthetic-older.json"])
        before = len(self._report_reads())
        self.session.hold_once = ["/devproxy/api/reports/read"]
        reread = page.get_by_role("button", name="Re-read selected reports", exact=True)
        reread.click()
        page.wait_for_selector('[data-report-phase="pending"]', timeout=8000)
        page.evaluate("() => document.getElementById('rereadSelectedReports').click()")
        self.assertEqual(len(self.session.held_routes), 1, self._report_reads())
        self.assertEqual(len(self._report_reads()) - before, 1)
        released = self.session.release_held(
            "/devproxy/api/reports/read",
            body=self.session._report_read_body("name=health-synthetic.json"),
        )
        self.assertEqual(released, 1)
        page.wait_for_selector(
            '[data-report-selected="health-synthetic-older.json"][data-report-phase="ready"]',
            timeout=8000,
        )
        added = self._report_reads()[before:]
        self.assertEqual(
            [item["query"] for item in added],
            ["name=health-synthetic.json", "name=health-synthetic-older.json"],
        )
        self.assertEqual(page.locator("#reportSelectionList li span").all_inner_texts(), identity)
        self.assertEqual(page.evaluate("() => document.activeElement.id"), "rereadSelectedReports")
        self.assertIn("other.invalid", page.locator("[data-report-text]").inner_text())
        page.locator("#reportCleanup summary").click()
        self.session.hold_once = ["/devproxy/api/reports/prune"]
        page.locator("#prune7").click()
        page.locator(".dialog-btn-ok").click()
        page.wait_for_function(
            """() => document.getElementById('prune7').disabled
              && /pending/i.test(document.getElementById('reportCleanupStatus').textContent)""",
            timeout=8000,
        )
        page.locator("#prune7").click(force=True)
        self.assertEqual(len(self._prune_requests()), 1, self._prune_requests())
        self.assertEqual(len(self.session.held_routes), 1)
        self.session.release_held(
            "/devproxy/api/reports/prune",
            body=b'{"ok":true,"deletedCount":1,"deleted":["health-synthetic.json"]}',
        )
        page.wait_for_function(
            "() => /Server reported 1 report deleted/.test(document.getElementById('reportCleanupStatus').textContent)",
            timeout=8000,
        )
        self.assertEqual(len(self._prune_requests()), 1)
        self.assertEqual(page.locator("#reportSelectionList li span").count(), 0)
        self.assertEqual(page.locator("#reportSelected").get_attribute("data-report-phase"), "empty")
        self.assertTrue(page.locator("[data-report-text]").is_hidden())
        self.assertNotIn("other.invalid", page.locator("[data-report-inspection]").inner_text())
        self.assertNotIn("example-tunnel.invalid", page.locator("[data-report-inspection]").inner_text())
        self.assertNotIn("example-tunnel.invalid", page.locator("#reportComparison").inner_text())
        self.assertNotIn("other.invalid", page.locator("#reportComparison").inner_text())
        self.assertEqual(page.locator('[data-report-name="health-synthetic.json"]').get_attribute("aria-pressed"), "false")
        self.assertEqual(page.evaluate("() => document.activeElement.id"), "prune7")

    def test_compact_conflicted_applications_keep_the_first_card_in_reach(self):
        page = self.session.open("/status/status.html?view=technical", 390, 844, "light", conflict_key="ambiguous")
        page.wait_for_selector(".app-card", timeout=8000)
        page.wait_for_function(
            "() => document.body.innerText.includes('Reported conflict count')",
            timeout=8000,
        )
        self.assertTrue(page.locator("#workspace-nav.workspace-bottom-nav").is_visible())
        layout = page.evaluate(
            """() => {
              const card = document.querySelector('.app-card');
              const action = card.querySelector('.app-card-actions .btn, .app-card-actions a, .app-card-actions button');
              const conflict = document.getElementById('conflictCard');
              return {
                cardTop: card.getBoundingClientRect().top,
                actionBottom: action.getBoundingClientRect().bottom,
                overflow: document.documentElement.scrollWidth,
                conflict: conflict.innerText,
                detailClosed: document.querySelector('#conflictDetail') ? !document.querySelector('#conflictDetail').open : false,
              };
            }"""
        )
        self.assertLess(layout["cardTop"], 844, layout)
        self.assertLessEqual(layout["actionBottom"], 844, layout)
        self.assertLessEqual(layout["overflow"], 390, layout)
        self.assertIn("Reported conflict count", layout["conflict"])
        self.assertIn("Review conflict detail", layout["conflict"])
        self.assertTrue(layout["detailClosed"], layout)
        page.locator("#conflictDetail summary").click()
        self.assertTrue(page.locator("#conflictDetail").evaluate("el => el.open"))
        narrow = self.session.open("/status/status.html?view=technical", 320, 700, "light", conflict_key="ambiguous")
        narrow.wait_for_selector(".app-card", timeout=8000)
        self.assertLessEqual(narrow.evaluate("() => document.documentElement.scrollWidth"), 320)
        self.assertGreaterEqual(
            narrow.locator("#routeFilter").bounding_box()["height"],
            32,
        )

    def test_header_badges_stay_circular_when_the_subtitle_wraps(self):
        widths = (1365, 768, 390, 320)
        themes = ("light", "dark")
        for width in widths:
            for theme in themes:
                page = self.session.open(
                    "/status/status.html?view=technical",
                    width,
                    900,
                    theme,
                    conflict_key="ambiguous",
                )
                page.wait_for_selector(".icon-badge", timeout=8000)
                page.evaluate(
                    """() => {
                      document.querySelectorAll('.card-subtitle').forEach((node) => {
                        node.textContent = 'Last scan only, with a long wrapping workspace subtitle that must not squeeze a circular badge into an oval.';
                      });
                    }"""
                )
                boxes = page.evaluate(
                    """() => [...document.querySelectorAll('.icon-badge')].filter((node) => node.getClientRects().length).map((node) => {
                      const box = node.getBoundingClientRect();
                      return { width: box.width, height: box.height };
                    })"""
                )
                self.assertGreaterEqual(len(boxes), 3, (width, theme))
                for box in boxes:
                    self.assertAlmostEqual(box["width"], box["height"], delta=0.5, msg=(width, theme, box))
                    self.assertAlmostEqual(box["width"], 36, delta=0.5, msg=(width, theme, box))
                self.assertLessEqual(page.evaluate("() => document.documentElement.scrollWidth"), width + 1)
                self.session.close_page()

    def test_workspace_pages_share_nav_type_and_shadow(self):
        samples = []
        for path in PAGES:
            ready = "dashboard" if path.startswith("/dashboard") else "header"
            page = self.session.open(path, 1365, 900, "light", ready=ready)
            samples.append(page.evaluate(
                """() => {
                  const link = document.querySelector('nav[aria-label="Workspace"] a');
                  const header = document.querySelector('body > header');
                  const style = getComputedStyle(link);
                  const headerStyle = getComputedStyle(header);
                  return {
                    family: style.fontFamily,
                    size: style.fontSize,
                    radius: style.borderRadius,
                    shadow: style.boxShadow,
                    headerShadow: headerStyle.boxShadow,
                  };
                }"""
            ))
            self.session.close_page()
        self.assertEqual(len({tuple(sorted(sample.items())) for sample in samples}), 1, samples)
        self.assertIn("none", samples[0]["headerShadow"])
        self.assertIn("none", samples[0]["shadow"])
