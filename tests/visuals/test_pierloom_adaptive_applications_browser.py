"""Adaptive Applications detail levels on the actual Status page.

Playwright interception only. Synthetic fixture data, no listener and no owner data.
"""
from __future__ import annotations

import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser, load_fixture

ROOT = Path(__file__).resolve().parents[2]
LEVELS = ("essentials", "builder", "advanced")
STORAGE_BLOCKED = """
(() => {
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function(key, value) {
    if (key === 'statusPrefs') throw new DOMException('blocked', 'QuotaExceededError');
    return setItem.call(this, key, value);
  };
})();
"""


def application_fixture():
    fixture = load_fixture()
    fixture["routes"] = list(fixture["routes"]) + [
        {
            "path": "/alpha-web/mcp",
            "sourceFile": "apps/alpha-web.conf",
            "upstream": "http://alpha-web.invalid:3000",
            "localError": "synthetic-transport",
            "tunnelStatus": 404,
        },
        {
            "path": "/.well-known/oauth-authorization-server/alpha-web",
            "sourceFile": "apps/alpha-web.conf",
            "upstream": "http://alpha-web.invalid:3000",
            "localStatus": 404,
            "tunnelStatus": 404,
        },
    ]
    return fixture


def transport_fixture():
    fixture = application_fixture()
    fixture["routes"] = list(fixture["routes"]) + [
        {
            "path": "/delta-sync/",
            "sourceFile": "apps/delta-sync.conf",
            "upstream": "http://delta-sync.invalid:9",
            "localError": "synthetic-transport",
            "tunnelError": "synthetic-transport",
        }
    ]
    return fixture


def unknown_fixture():
    fixture = application_fixture()
    fixture["generatedAt"] = "not-a-timestamp"
    return fixture


def partial_fixture():
    fixture = application_fixture()
    extra = []
    for index in range(520):
        extra.append({
            "path": f"/bulk-app-{index}/",
            "sourceFile": f"apps/bulk-app-{index}.conf",
            "upstream": f"http://bulk-app-{index}.invalid:9",
            "localStatus": 200,
            "tunnelStatus": 200,
        })
    fixture["routes"] = list(fixture["routes"]) + extra
    return fixture


def inventory(page):
    return page.evaluate(
        """() => [...document.querySelectorAll('.app-card')].map((card) => ({
          name: card.querySelector('.app-card-name')?.textContent || '',
          health: card.querySelector('.app-card-health')?.textContent || '',
          issue: card.querySelector('.app-card-issue')?.textContent || '',
          diagnose: [...card.querySelectorAll('button')].some((button) => button.textContent.trim() === 'Diagnose'),
          open: card.querySelector('a.btn')?.getAttribute('href') || '',
          openTarget: card.querySelector('a.btn')?.getAttribute('target') || '',
          openRel: card.querySelector('a.btn')?.getAttribute('rel') || ''
        }))"""
    )


class AdaptiveApplications(unittest.TestCase):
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

    def open(self, fixture, width, height, theme, extra_init=""):
        self.session = StatusBrowser(ROOT, self.browser, fixture)
        page = self.session.open(
            "/status/status.html?view=technical", width, height, theme, extra_init=extra_init
        )
        page.wait_for_selector(".app-card", timeout=8000)
        page.get_by_text("Options", exact=True).click()
        return page

    def test_child_warning_opens_the_exact_reported_checks_without_a_new_read(self):
        for width, height, theme in ((1365, 900, "light"), (320, 640, "dark")):
            with self.subTest(width=width):
                fixture = application_fixture()
                second = "/alpha-web/worker/"
                fixture["routes"].append({
                    "path": second,
                    "sourceFile": "apps/alpha-web.conf",
                    "upstream": "http://alpha-web.invalid:3000",
                    "localStatus": 502,
                    "tunnelStatus": 200,
                })
                page = self.open(fixture, width, height, theme)
                page.wait_for_function("() => !routeReportFlight")
                card = page.locator(".app-card").filter(has=page.get_by_role("heading", name="alpha web"))
                details = card.locator(".app-technical")
                self.assertEqual(details.get_attribute("open"), None)
                path_row = card.locator(".app-route-issue").filter(has_text=second)
                action = path_row.get_by_role("button", name="View reported checks", exact=True)
                expect(action).to_be_visible(timeout=2500)
                expect(path_row.locator("code")).to_have_text(second)
                expect(path_row.locator('svg[aria-hidden="true"]').first).to_be_visible()
                expect(action).to_have_accessible_description("Route " + second + " · local 502")
                self.assertLessEqual(path_row.locator(".app-route-type").bounding_box()["width"], 1)
                self.assertEqual(card.get_by_role("button", name="View reported checks", exact=True).count(), 2)
                if width == 320:
                    self.assertGreaterEqual(action.bounding_box()["height"], 44)
                self.session.traffic.clear()
                action.press("Enter")
                checks = card.get_by_role("group", name="Reported checks for " + second, exact=True)
                expect(checks).to_be_focused()
                expect(checks).to_contain_text("Last scan only")
                expect(checks).to_contain_text("502 Server error")
                expect(checks).to_be_in_viewport(ratio=1)
                self.assertTrue(checks.evaluate("""el => {
                    const box = el.getBoundingClientRect();
                    return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
                }"""))
                self.assertEqual(page.locator(".app-technical[open]").count(), 1)
                self.assertEqual(len(page.context.pages), 1)
                self.assertEqual(self.session.traffic, [])
                self.session.close_page()

    def test_levels_keep_one_inventory_and_do_not_fetch_or_act(self):
        page = self.open(application_fixture(), 1280, 900, "light")
        self.assertTrue(page.locator("#detailLevel").is_visible())
        self.assertEqual(page.locator("#detailLevel legend").inner_text(), "Detail level")
        self.assertEqual(page.locator("#detailLevel input").count(), 3)
        self.assertTrue(page.locator("#detailLevel input[value='essentials']").is_checked())
        self.assertEqual(
            page.evaluate("() => document.querySelector('#apps').dataset.detailLevel"),
            "essentials",
        )
        baseline = inventory(page)
        # Stale "reported reachable" ranks ahead of a client response in the existing renderer.
        self.assertEqual([card["name"] for card in baseline], ["alpha web", "beta api", "gamma docs"])
        self.assertTrue(baseline[0]["health"].startswith("Older scan:"))
        self.assertIn("MCP /alpha-web/mcp", baseline[0]["issue"])
        self.assertTrue(baseline[0]["diagnose"])
        beta = next(card for card in baseline if card["name"] == "beta api")
        self.assertEqual(beta["open"], "/beta-api/")
        self.assertEqual(beta["openTarget"], "_blank")
        self.assertIn("noopener", beta["openRel"])
        self.assertNotIn("?", beta["open"])
        self.assertNotIn("#", beta["open"])
        for banned in ("Healthy", "Down"):
            self.assertNotIn(banned, page.locator("#apps").inner_text())

        page.locator(".app-card").first.locator("details summary").first.click()
        self.assertIsNotNone(page.locator(".app-card").first.locator("details[open]").first.get_attribute("open"))
        url = page.url
        for level in ("builder", "advanced", "essentials"):
            before = len(self.session.traffic)
            page.locator(f"#detailLevel input[value='{level}']").check()
            page.wait_for_function(
                "(level) => document.querySelector('#apps').dataset.detailLevel === level",
                arg=level,
            )
            page.wait_for_timeout(150)
            self.assertEqual(len(self.session.traffic), before)
            self.assertEqual(page.url, url)
            self.assertEqual(inventory(page), baseline)
            self.assertEqual(
                page.evaluate("() => document.documentElement.getAttribute('data-theme')"),
                "light",
            )
            self.assertGreater(page.locator(".app-card").first.locator("details[open]").count(), 0)
            self.assertTrue(page.locator(".app-card").first.locator(".app-card-issue").is_visible())

        page.locator("#sortMode input[value=alpha]").check()
        page.wait_for_timeout(200)
        ordered = [card["name"] for card in inventory(page)]
        self.assertEqual(ordered, ["alpha web", "beta api", "gamma docs"])
        page.locator("#detailLevel input[value='builder']").check()
        page.wait_for_function("() => document.querySelector('#apps').dataset.detailLevel === 'builder'")
        self.assertTrue(page.locator("#sortMode input[value=alpha]").is_checked())
        self.assertEqual([card["name"] for card in inventory(page)], ordered)

        page.locator("#routeFilter").fill("beta")
        page.wait_for_timeout(500)
        self.assertEqual(page.locator(".app-card").count(), 1)
        page.locator("#detailLevel input[value='advanced']").check()
        page.wait_for_timeout(300)
        self.assertEqual(page.locator("#routeFilter").input_value(), "beta")
        self.assertEqual(page.locator(".app-card").count(), 1)
        self.assertEqual(page.locator(".app-card-name").inner_text(), "beta api")

    def test_exact_hidden_child_search_opens_evidence_at_every_level(self):
        page = self.open(application_fixture(), 1280, 900, "light")
        query = "/.well-known/oauth-authorization-server/alpha-web"
        for level in LEVELS:
            page.locator(f"#detailLevel input[value='{level}']").check()
            page.wait_for_function(
                "(level) => document.querySelector('#apps').dataset.detailLevel === level",
                arg=level,
            )
            page.locator("#routeFilter").fill("")
            page.wait_for_timeout(400)
            if level != "advanced":
                self.assertIsNone(page.locator(".app-card").first.locator(".app-technical").get_attribute("open"))
            page.locator("#routeFilter").fill(query)
            page.wait_for_timeout(500)
            technical = page.locator(".app-card .app-technical")
            self.assertEqual(technical.get_attribute("open"), "")
            # Route cards display the path without the surrounding slashes.
            self.assertIn("oauth-authorization-server/alpha-web", technical.inner_text())
            self.assertIn("oauth-authorization-server/alpha-web", page.locator(".app-card").inner_text())

    def test_warnings_freshness_and_partial_grouping_stay_visible(self):
        page = self.open(transport_fixture(), 1280, 900, "light")
        for level in LEVELS:
            page.locator(f"#detailLevel input[value='{level}']").check()
            page.wait_for_function(
                "(level) => document.querySelector('#apps').dataset.detailLevel === level",
                arg=level,
            )
            health = page.locator(".app-card", has_text="delta sync").locator(".app-card-health")
            self.assertIn("Transport problem", health.inner_text())
            self.assertTrue(health.inner_text().startswith("Older scan:"))
            self.assertEqual(health.get_attribute("data-attention"), "stale")
            expect(health).to_have_attribute("data-observation", "transport")
            expect(health.locator('svg[aria-hidden="true"]')).to_have_count(1)
            expect(page.locator('#workspace-nav .workspace-bottom-link svg[aria-hidden="true"]')).to_have_count(4)
            self.assertNotIn("Down", health.inner_text())
            self.assertNotIn("Healthy", health.inner_text())
            issue = page.locator(".app-card", has_text="alpha web").locator(".app-card-issue")
            self.assertTrue(issue.is_visible())
            self.assertIn("MCP /alpha-web/mcp", issue.inner_text())
        self.session.close_page()

        page = self.open(unknown_fixture(), 1280, 900, "dark")
        for level in LEVELS:
            page.locator(f"#detailLevel input[value='{level}']").check()
            page.wait_for_function(
                "(level) => document.querySelector('#apps').dataset.detailLevel === level",
                arg=level,
            )
            self.assertIn("scan time unknown", page.locator(".app-card-health").first.inner_text())
        self.session.close_page()

        page = self.open(partial_fixture(), 390, 844, "light")
        for level in LEVELS:
            page.locator(f"#detailLevel input[value='{level}']").check()
            page.wait_for_function(
                "(level) => document.querySelector('#apps').dataset.detailLevel === level",
                arg=level,
            )
            chips = page.locator("#summaryChips").inner_text()
            self.assertIn("Partial view", chips)
            self.assertIn("routes not grouped", chips)

    def test_builder_and_advanced_only_change_presentation(self):
        page = self.open(application_fixture(), 1280, 900, "dark")
        card = page.locator(".app-card", has_text="alpha web")
        self.assertFalse(card.locator(".app-target-reading").first.is_visible())
        self.assertTrue(card.locator("summary", has_text="View evidence").is_visible())
        card.locator("summary", has_text="View evidence").click()
        self.assertTrue(card.locator(".app-target-reading").first.is_visible())
        self.assertIn("local 503", card.inner_text())

        page.locator("#detailLevel input[value='builder']").check()
        page.wait_for_function("() => document.querySelector('#apps').dataset.detailLevel === 'builder'")
        shown = page.locator(".app-card", has_text="alpha web").locator(".app-target-reading")
        self.assertTrue(shown.first.is_visible())
        text = " ".join(shown.all_inner_texts())
        self.assertIn("local 503", text)
        self.assertIn("ngrok 404", text)
        self.assertFalse(page.locator(".app-card-provenance").first.is_visible())

        page.locator("#detailLevel input[value='advanced']").check()
        page.wait_for_function("() => document.querySelector('#apps').dataset.detailLevel === 'advanced'")
        card = page.locator(".app-card", has_text="alpha web")
        self.assertTrue(card.locator(".app-target-reading").first.is_visible())
        provenance = card.locator(".app-card-provenance")
        self.assertTrue(provenance.is_visible())
        self.assertIn("apps/alpha-web.conf", provenance.inner_text())
        self.assertIn("http://alpha-web.invalid:3000", provenance.inner_text())
        self.assertEqual(card.locator(".app-technical").get_attribute("open"), "")

    def test_preference_persists_and_storage_failure_stays_usable(self):
        page = self.open(application_fixture(), 1280, 900, "light")
        page.locator("#detailLevel input[value='advanced']").check()
        page.wait_for_function("() => document.querySelector('#apps').dataset.detailLevel === 'advanced'")
        stored = page.evaluate("() => JSON.parse(localStorage.getItem('statusPrefs') || '{}')")
        self.assertEqual(stored.get("detailLevel"), "advanced")
        self.assertNotIn("role", stored)
        self.assertNotIn("expertise", stored)
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector(".app-card", timeout=8000)
        self.assertTrue(page.locator("#detailLevel input[value='advanced']").is_checked())
        self.assertEqual(page.evaluate("() => document.querySelector('#apps').dataset.detailLevel"), "advanced")
        self.session.close_page()

        errors = []
        page = self.open(application_fixture(), 1280, 900, "light", extra_init=STORAGE_BLOCKED)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.locator("#detailLevel input[value='builder']").check()
        page.wait_for_function("() => document.querySelector('#apps').dataset.detailLevel === 'builder'")
        self.assertGreater(page.locator(".app-card").count(), 0)
        self.assertEqual(errors, [])
        self.assertNotIn(
            "recommended for you",
            page.locator("body").inner_text().lower(),
        )

    def test_keyboard_and_compact_light_dark_layouts(self):
        page = self.open(application_fixture(), 1280, 900, "light")
        page.locator("#detailLevel input[value='essentials']").focus()
        page.keyboard.press("ArrowRight")
        page.wait_for_function("() => document.querySelector('#detailLevel input[value=\"builder\"]').checked")
        outline = page.evaluate(
            """() => {
              const el = document.querySelector('#detailLevel input:focus');
              const style = getComputedStyle(el);
              return {style: style.outlineStyle, width: style.outlineWidth};
            }"""
        )
        self.assertNotEqual(outline["style"], "none")
        self.assertNotIn(outline["width"], ("0px", ""))
        page.keyboard.press("Tab")
        self.assertIsNotNone(page.evaluate("() => document.activeElement && document.activeElement.tagName"))
        self.session.close_page()

        for width, theme in ((320, "light"), (390, "dark"), (320, "dark"), (390, "light")):
            page = self.open(application_fixture(), width, 800, theme)
            overflow = page.evaluate(
                "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
            )
            self.assertLessEqual(overflow, 1)
            for label in page.locator("#detailLevel label").all():
                box = label.bounding_box()
                self.assertIsNotNone(box)
                self.assertGreaterEqual(box["height"], 44)
                self.assertGreaterEqual(box["x"], 0)
                self.assertLessEqual(box["x"] + box["width"], width + 1)
            self.assertTrue(page.locator(".app-card").first.is_visible())
            self.session.close_page()

    def test_compact_workspace_details_and_level_are_visibly_discoverable(self):
        for width, theme in ((320, "light"), (390, "dark")):
            page = self.open(application_fixture(), width, 800, theme)
            legend = page.locator("#detailLevel legend")
            box = legend.bounding_box()
            self.assertIsNotNone(box)
            self.assertGreater(box["width"], 40)
            self.assertGreater(box["height"], 10)
            self.assertTrue(page.locator("#workspaceMeta > summary").is_visible())
            page.locator("#workspaceMeta > summary").click()
            self.assertIn("Last scan", page.locator("#workspaceScanMeta").inner_text())
            self.assertIn("Proxy URL", page.locator("#workspaceScanMeta").inner_text())
            self.assertIn("not live health", page.locator("#workspaceScanMeta").inner_text())
            self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width + 1)
            page.locator("#workspaceMeta > summary").click()
            self.assertTrue(page.locator("#conflictSummary").is_visible())
            self.assertTrue(page.locator(".app-card").first.is_visible())
            self.session.close_page()

    def test_status_calliope_open_has_visible_consent_and_keyboard_return(self):
        for width, height, theme in ((1365, 900, "light"), (390, 844, "dark"), (320, 800, "light")):
            page = self.open(application_fixture(), width, height, theme)
            self.assertTrue(page.locator("#aiDrawer").evaluate("el => el.inert"))
            page.locator("#calliopeOpen").click()
            page.wait_for_function("""() => {
                const drawer = document.querySelector('#aiDrawer');
                if (drawer.classList.contains('collapsed') || drawer.inert ||
                    drawer.getAnimations().some(a => a.playState === 'running')) return false;
                const fits = el => {
                    const r = el.getBoundingClientRect();
                    return r.width > 0 && r.height > 0 && r.left >= -1 && r.top >= -1 &&
                        r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
                };
                return fits(drawer) && fits(document.querySelector('#aiQuery')) &&
                    fits(document.querySelector('#aiToolsBtn')) && fits(document.querySelector('#aiSendBtn'));
            }""", timeout=5000)
            self.assertEqual(page.evaluate("document.activeElement.id"), "aiQuery")
            self.assertFalse(page.locator("#aiLocalModelConsent").is_checked())
            self.assertFalse(page.locator("#aiLocalModelDisclosure").is_visible())
            self.assertFalse(page.locator("#aiLocalModelConsent").is_visible())
            page.locator("#aiToolsBtn").click()
            page.wait_for_function("""() => {
                const consent = document.querySelector('#aiLocalModelConsent');
                const r = consent.getBoundingClientRect();
                return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 &&
                    document.elementFromPoint(r.x+r.width/2, r.y+r.height/2) === consent;
            }""", timeout=5000)
            page.keyboard.press("Escape")
            self.assertFalse(page.locator("#aiToolsMenu").is_visible())
            self.assertFalse(page.locator("#aiDrawer").evaluate("el => el.inert"))
            self.assertEqual(page.evaluate("document.activeElement.id"), "aiToolsBtn")
            page.keyboard.press("Escape")
            self.assertTrue(page.locator("#aiDrawer").evaluate("el => el.inert"))
            self.assertEqual(page.evaluate("document.activeElement.id"), "calliopeOpen")
            self.assertEqual(page.locator("#calliopeOpen").get_attribute("aria-pressed"), "false")
            self.assertEqual(self.session.non_get(), [])
            self.session.close_page()
