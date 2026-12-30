"""App library rendering and opt-in technical view, without live requests."""
from pathlib import Path
import unittest
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

from tests.visuals.status_browser_harness import StatusBrowser, load_fixture

ROOT = Path(__file__).resolve().parents[2]
MARK = ('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8'
        '/x8AAwMCAO+1NsQAAAAASUVORK5CYII=')


class CatalogBrowser(StatusBrowser):
    profile_summary = 'Initial source description.'

    def _handle(self, route):
        parsed = urlparse(route.request.url)
        if parsed.hostname == 'devproxy-fixture.invalid' and parsed.path == '/status/app-profiles/catalog.json':
            if self.profile_summary is None:
                route.fulfill(status=503)
                return
            route.fulfill(json={'schema': 1, 'profiles': {
                '/teststudio/': {'source': 'apps/teststudio.conf', 'name': 'Teststudio',
                                 'summary': self.profile_summary, 'mark': MARK,
                                 'accent': {'light': '#126777', 'dark': '#85E0CD'}},
                '/workshop/': {'source': 'apps/workshop.conf', 'name': 'Workshop AI',
                                  'summary': 'A mismatched profile.', 'mark': MARK},
            }})
            return
        super()._handle(route)


class AppLibraryBrowser(unittest.TestCase):
    def test_sidebar_toggle_shares_the_apps_panel_left_edge(self):
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, load_fixture())
            page = session.open('/status/status.html', 1365, 800, 'light', ready='header')
            toggle = page.get_by_role('button', name='Collapse app sidebar')
            library = page.locator('#appLibrary')
            for width in (820, 899, 900, 1280, 1365, 1720):
                with self.subTest(width=width):
                    page.set_viewport_size({'width': width, 'height': 800})
                    self.assertAlmostEqual(toggle.bounding_box()['x'], library.bounding_box()['x'], delta=1)
            x = toggle.bounding_box()['x']
            toggle.press('Enter')
            expect(library).to_be_hidden()
            expand = page.get_by_role('button', name='Expand app sidebar')
            self.assertAlmostEqual(expand.bounding_box()['x'], x, delta=1)
            expand.press('Enter')
            expect(library).to_be_visible()
            self.assertAlmostEqual(toggle.bounding_box()['x'], library.bounding_box()['x'], delta=1)
            session.close_page()
            browser.close()

    def test_search_placeholder_fits_at_default_and_minimum_sidebar_widths(self):
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, load_fixture())
            page = session.open('/status/status.html', 1365, 800, 'light', ready='header')
            sidebar = page.get_by_role('complementary', name='App list')
            search = sidebar.get_by_role('searchbox', name='Search by name')
            connect = sidebar.get_by_role('link', name='Connect an app')
            divider = page.get_by_role('separator', name='Resize app sidebar')
            for resize, label_visible in ((None, False), ('Home', False), ('End', True)):
                with self.subTest(resize=resize):
                    if resize:
                        divider.press(resize)
                    expect(connect).to_be_visible()
                    self.assertEqual(connect.locator('span').is_visible(), label_visible)
                    field = search.bounding_box()
                    action = connect.bounding_box()
                    self.assertAlmostEqual(action['y'] + action['height'] / 2, field['y'] + field['height'] / 2, delta=1)
                    self.assertGreaterEqual(action['width'], 44)
                    measured = search.evaluate("""input => {
                      const style = getComputedStyle(input);
                      const text = getComputedStyle(input, '::placeholder');
                      const measure = document.createElement('canvas').getContext('2d');
                      measure.font = [text.fontWeight, text.fontSize, text.fontFamily].join(' ');
                      return {
                        space: input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
                        text: measure.measureText(input.placeholder).width,
                      };
                    }""")
                    self.assertGreaterEqual(measured['space'], measured['text'] + 12)
            session.close_page()
            browser.close()

    def test_sidebar_fills_available_height_and_scrolls_only_the_app_rows(self):
        fixture = load_fixture()
        template = fixture['routes'][0]
        fixture['routes'] = [
            {**template, 'path': f'/fixture-{index:02}/', 'sourceFile': f'apps/{index}.conf'}
            for index in range(20)
        ]
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, fixture)
            for width, height, theme in ((1365, 900, 'light'), (390, 620, 'dark')):
                with self.subTest(width=width):
                    page = session.open('/status/status.html', width, height, theme, ready='header')
                    sidebar = page.get_by_role('complementary', name='App list')
                    credit = sidebar.get_by_text('made with ❤️ in austin', exact=True)
                    rows = sidebar.locator('#libraryCards')
                    expect(rows.locator('article')).to_have_count(20)
                    expect(credit).to_be_in_viewport()
                    box = sidebar.bounding_box()
                    toolbar = page.locator('body > header').bounding_box()
                    bottom = page.get_by_role('navigation', name='Workspace').bounding_box()
                    self.assertGreater(box['y'] - toolbar['height'], 4)
                    self.assertGreater(bottom['y'] - box['y'] - box['height'], 4)
                    self.assertLess(bottom['y'] - box['y'] - box['height'], 28)
                    credit_y = credit.bounding_box()['y']
                    rows.evaluate('list => list.scrollTop = list.scrollHeight')
                    self.assertGreater(rows.evaluate('list => list.scrollTop'), 0)
                    self.assertAlmostEqual(credit.bounding_box()['y'], credit_y, delta=1)
                    expect(sidebar.locator('#librarySearch')).to_be_in_viewport()
                    sidebar.get_by_role('searchbox', name='Search by name').fill('fixture 00')
                    expect(rows.locator('article')).to_have_count(1)
                    self.assertEqual(sidebar.bounding_box(), box)
                    self.assertAlmostEqual(credit.bounding_box()['y'], credit_y, delta=1)
            session.close_page()
            browser.close()

    def test_sidebar_counts_use_distinct_routes_from_the_saved_scan(self):
        fixture = load_fixture()
        template = fixture['routes'][0]
        fixture['routes'] = [
            {**template, 'path': path, 'sourceFile': source, 'localStatus': local,
             'tunnelStatus': remote, 'localError': error, 'tunnelError': None}
            for path, source, local, remote, error in (
                ('/teststudio/', 'apps/teststudio.conf', 503, 502, None),
                ('/teststudio/api/', 'apps/teststudio.conf', 500, 503, None),
                ('/teststudio/mcp/', 'apps/teststudio.conf', 401, 403, None),
                ('/teststudio/redirect/', 'apps/teststudio.conf', 308, 308, None),
                ('/teststudio/preview/', 'apps/preview.conf', 503, 200, None),
                ('/healthy/', 'apps/healthy.conf', 200, 302, None),
                ('/unmeasured/', 'apps/unmeasured.conf', None, None, None),
                ('/offline/', 'apps/offline.conf', None, 200, 'offline'),
                ('/favicon.ico', 'apps/infrastructure.conf', 503, 503, None),
            )
        ]
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, fixture)
            for width, theme in ((1365, 'light'), (320, 'dark')):
                with self.subTest(width=width, theme=theme):
                    page = session.open('/status/status.html', width, 800, theme, ready='header')
                    library = page.locator('#appLibrary')
                    expect(library.get_by_text('Issues in the last scan', exact=True)).to_have_count(0)
                    for name, count, description in (
                        ('Teststudio', '3', '3 issues in the last scan'),
                        ('teststudio / preview', '1', '1 issue in the last scan'),
                        ('healthy', '0', '0 issues in the last scan'),
                        ('unmeasured', '—', 'No issue count available from the last scan'),
                        ('offline', '1', '1 issue in the last scan'),
                    ):
                        row = library.get_by_role('link', name=name, exact=True)
                        tile = row.locator('..')
                        badge = tile.locator('.library-issue-count')
                        if count == '0':
                            expect(badge).to_have_count(0)
                        else:
                            expect(badge).to_have_text(count)
                        expect(row).to_have_accessible_description(description)
                    expect(library.locator('.library-issue-count[data-attention]')).to_have_count(3)
                    badge = library.get_by_role('link', name='View 3 issues for Teststudio')
                    expect(badge).to_have_attribute('href', '?app=%2Fteststudio%2F&view=issues')
                    if width < 820:
                        badge.click()
                    else:
                        badge.press('Enter')
                    issues = page.get_by_role('region', name='Issues for Teststudio')
                    expect(issues.get_by_role('heading')).to_be_focused()
                    expect(issues.get_by_role('listitem')).to_have_text([
                        '/teststudio/ · local 503 · ngrok 502',
                        '/teststudio/api/ · local 500 · ngrok 503',
                        '/teststudio/mcp/ · local 401 · ngrok 403',
                    ])
                    self.assertTrue(page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                    self.assertEqual(session.non_get(), [])
            session.close_page()
            browser.close()

    def test_page_title_tracks_content_and_centers_without_a_sidebar(self):
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, load_fixture())
            for theme in ('light', 'dark'):
                for name in ('Apps', 'Health', 'Reports', 'Settings'):
                    path = '/status/' + ('status' if name == 'Apps' else name.lower()) + '.html'
                    page = session.open(path, 820, 850, theme, ready='header')
                    title = page.locator('body > header .workspace-title')
                    expect(title).to_have_text(name)
                    expect(title.locator('svg use')).to_have_attribute('href', '/status/assets/workspace-solar.svg#' + name.lower())
                    if name == 'Apps':
                        divider = page.locator('#sidebarDivider')
                        for key in ('Home', 'End'):
                            divider.press(key)
                            page.wait_for_function("Math.abs(document.querySelector('.workspace-title').getBoundingClientRect().x - document.querySelector('#appProfile').getBoundingClientRect().x) < 1")
                        page.locator('#sidebarToggle').click()
                    for width in (1365, 820, 390, 320):
                        with self.subTest(name=name, theme=theme, width=width):
                            page.set_viewport_size(dict(width=width, height=850))
                            page.wait_for_function("""() => {
                                const r = document.querySelector('.workspace-title').getBoundingClientRect();
                                return Math.abs(r.x + r.width / 2 - innerWidth / 2) < 1;
                            }""", timeout=2000)
                            expect(title).to_be_visible()
                            self.assertTrue(title.evaluate("""el => {
                                const t = el.getBoundingClientRect();
                                return [...document.querySelectorAll('body > header button,.workspace-brand')].every(b => {
                                    const r = b.getBoundingClientRect();
                                    return !r.width || r.right <= t.left || r.left >= t.right;
                                });
                            }"""))
                    page.locator('#canvasTrigger').click()
                    page.locator('.canvas-choice').filter(has_text='Mist').click()
                    expect(page.locator('body')).to_have_attribute('data-app-canvas', 'mist')
                    page.keyboard.press('Escape')
                    expect(page.locator('#canvasOptions')).to_be_hidden()
                    session.close_page()
            browser.close()

    def test_shared_toolbar_is_compact_and_the_mark_follows_the_theme(self):
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            session = CatalogBrowser(ROOT, browser, load_fixture())
            for width, theme in ((1365, 'light'), (390, 'dark')):
                for path in ('/status/status.html', '/status/health.html'):
                    with self.subTest(width=width, theme=theme, path=path):
                        page = session.open(path, width, 800, theme,
                                            ready='header',
                                            has_touch=width < 820)
                        header = page.locator('.workspace-header')
                        logo = header.get_by_role('link', name='Pierloom Apps')
                        action = header.get_by_role('button', name='Toggle theme')
                        action_size = 44 if width < 820 else 32
                        self.assertLessEqual(header.bounding_box()['height'], 50 if width < 820 else 46)
                        self.assertEqual(action.bounding_box()['height'], action_size)
                        self.assertEqual(logo.locator('img').bounding_box()['height'], action_size)
                        expect(logo).to_have_attribute('href', '/status')
                        mark = logo.locator('img')
                        content = mark.evaluate('image => getComputedStyle(image).content')
                        if theme == 'light':
                            self.assertIn('/status/assets/logo-light.svg', content)
                        else:
                            self.assertEqual(content, 'normal')
                            expect(mark).to_have_attribute('src', '/status/assets/logo.svg')
            session.close_page()
            browser.close()

    def test_exact_catalog_join_and_technical_navigation(self):
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            fixture = load_fixture()
            template = fixture['routes'][0]
            fixture['routes'].extend([
                {**template, 'path': '/teststudio/', 'sourceFile': 'apps/teststudio.conf'},
                {**template, 'path': '/workshop/', 'sourceFile': 'apps/unrelated.conf'},
            ])
            session = CatalogBrowser(ROOT, browser, fixture)
            for width, theme in ((1280, 'light'), (320, 'dark')):
                page = session.open('/status/status.html', width, 800, theme, ready='header', has_touch=width < 820)
                library = page.locator('#appLibrary')
                card = library.get_by_role('article').filter(has=page.get_by_role('heading', name='Teststudio', exact=True))
                expect(card).to_be_visible()
                labels = library.locator('.library-card h2')
                self.assertTrue(labels.evaluate_all(
                    "items => items.length > 0 && items.every(item => getComputedStyle(item).fontWeight === '400')"
                ))
                expect(card.locator('img')).to_have_count(1)
                self.assertTrue(card.locator('img').evaluate('image => image.complete && image.naturalWidth > 0'))
                expect(card).to_have_attribute('data-project-theme', '')
                expect(library.get_by_role('heading', name='Workshop AI')).to_have_count(0)
                expect(page.locator('#appsCard')).to_be_hidden()
                expect(page.locator('.overviewCard')).to_be_hidden()
                expect(library.get_by_text('Technical details', exact=True)).to_have_count(0)
                expect(library.get_by_role('link', name='Connect an app')).to_be_visible()
                trigger = page.get_by_role('button', name='Canvas appearance, Studio')
                if width < 820:
                    trigger.tap()
                    page.locator('.canvas-choice').filter(has_text='Linen').tap()
                else:
                    trigger.press('Enter')
                    studio = page.get_by_role('radio', name='Studio')
                    expect(studio).to_be_focused()
                    studio.press('ArrowRight')
                    page.get_by_role('radio', name='Mist').press('ArrowRight')
                expect(page.get_by_role('radio', name='Linen')).to_be_checked()
                expect(page.locator('body')).to_have_attribute('data-app-canvas','linen')
                expect(page.locator('#canvasOptions')).to_be_visible()
                self.assertTrue(page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                page.get_by_role('radio', name='Linen').press('Escape')
                expect(page.get_by_role('button', name='Canvas appearance, Linen')).to_be_focused()
                expect(page.locator('#canvasOptions')).to_be_hidden()
                if width >= 820:
                    divider = page.get_by_role('separator',name='Resize app sidebar')
                    divider.press('End')
                    expect(divider).to_have_attribute('aria-valuenow','420')
                    page.get_by_role('button', name='Collapse app sidebar').press('Enter')
                    expect(library).to_be_hidden()
                    page.get_by_role('button', name='Expand app sidebar').press('Enter')
                    expect(library).to_be_visible()
                library.get_by_label('Search by name').fill('unmatchable')
                expect(library.get_by_role('status')).to_have_text('No apps match your search.')
                library.get_by_label('Search by name').fill('teststudio')
                card.get_by_role('link', name='Teststudio', exact=True).press('Enter')
                profile = page.locator('#appProfile')
                expect(profile.get_by_role('heading', name='Teststudio', exact=True)).to_be_focused()
                expect(page.get_by_role('button', name='Canvas appearance, Linen')).to_be_visible()
                surface = profile.locator('#appProfileContent')
                expect(surface).to_have_attribute('data-project-theme', '')
                self.assertEqual(surface.evaluate('el => getComputedStyle(el).getPropertyValue("--project-accent").trim()'),
                                 '#126777' if theme == 'light' else '#85E0CD')
                session.profile_summary = 'Updated source description.'
                page.evaluate("window.dispatchEvent(new Event('focus'))")
                expect(profile.get_by_text(session.profile_summary)).to_be_visible()
                session.profile_summary = None
                page.evaluate("window.dispatchEvent(new Event('focus'))")
                expect(surface).not_to_have_attribute('data-project-theme', '')
                session.profile_summary = 'Initial source description.'
                page.evaluate("window.dispatchEvent(new Event('focus'))")
                expect(profile.get_by_text(session.profile_summary)).to_be_visible()
                self.assertEqual(profile.get_by_role('heading', name='Teststudio', exact=True).evaluate(
                    'heading => getComputedStyle(heading).outlineStyle'), 'none')
                address = profile.get_by_role('link', name='https://example-tunnel.invalid/teststudio/ (opens in a new tab)', exact=True)
                expect(address).to_have_attribute('href', 'https://example-tunnel.invalid/teststudio/')
                expect(address).to_have_attribute('target', '_blank')
                expect(address).to_have_attribute('rel', 'noopener noreferrer')
                expect(address).to_have_css('text-decoration-line', 'none')
                expect(address.locator('.profile-address-text')).to_have_css('text-decoration-line', 'underline')
                expect(address.get_by_text('↗')).to_have_css('text-decoration-line', 'none')
                if width >= 820:
                    address_url = 'https://example-tunnel.invalid/teststudio/'
                    page.context.route(address_url, lambda route: route.fulfill(body='Fixture app'))
                    current_url = page.url
                    with page.expect_popup() as opened:
                        address.click()
                    popup = opened.value
                    popup.wait_for_load_state('domcontentloaded')
                    self.assertEqual(popup.url, address_url)
                    self.assertIsNone(popup.evaluate('window.opener'))
                    popup.close()
                    self.assertEqual(page.url, current_url)
                expect(profile.get_by_role('heading', name='Last reported check')).to_be_visible()
                expect(page.locator('#appsCard')).to_be_hidden()
                location = page.url
                profile.get_by_text('Technical details', exact=True).press('Enter')
                expect(page.locator('#appsCard')).to_be_visible()
                expect(page.locator('#routeFilter')).to_have_value('/teststudio/')
                self.assertEqual(page.url, location)
                profile.get_by_text('Technical details', exact=True).press('Enter')
                expect(page.locator('#appsCard')).to_be_hidden()
                if width < 820:
                    expect(library).to_be_hidden()
                    expect(page.get_by_role('link', name='Back to apps', exact=True)).to_be_visible()
                else:
                    expect(library).to_be_visible()
                    expect(library.get_by_role('link', name='Teststudio', exact=True)).to_have_attribute('aria-current','page')
                expect(page.locator('#workspace-nav a[href="/status"]')).to_be_visible()
                self.assertTrue(page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                self.assertEqual(session.non_get(), [])
            session.close_page()
            browser.close()
