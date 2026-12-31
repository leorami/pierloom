'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');

function source() {
  return fs.readFileSync(path.join(ROOT, 'status/monitoring-settings.js'), 'utf8');
}

test('Settings keeps unsaved scan drafts inside the monitoring component', () => {
  const js = source();
  const html = fs.readFileSync(path.join(ROOT, 'status/settings.html'), 'utf8');
  const hashed = html.match(/monitoring-settings\.v232-[0-9a-f]{12}\.js/)[0];
  assert.equal(hashed, `monitoring-settings.v232-${require('node:crypto').createHash('sha256').update(js).digest('hex').slice(0, 12)}.js`);
  assert.equal(fs.readFileSync(path.join(ROOT, 'status', hashed), 'utf8'), js);
  assert.match(js, /id="autoScanLeave"/);
  assert.match(js, /Stay on Settings/);
  assert.match(js, /Leave without saving/);
  assert.match(js, /beforeunload/);
  assert.match(js, /hasUnsavedDraft/);
});

test('hashed Settings document still loads the monitoring component once', () => {
  const html = fs.readFileSync(path.join(ROOT, 'status/settings.html'), 'utf8');
  assert.equal([...html.matchAll(/monitoring-settings\.v232-[0-9a-f]{12}\.js/g)].length, 1);
  assert.match(html, /settings-page\.js/);
});

test('dirty scan draft intercepts workspace navigation until the owner stays or leaves', async () => {
  const nodes = new Map();
  const listeners = { click: [], beforeunload: [] };
  function node(id) {
    if (!nodes.has(id)) {
      nodes.set(id, {
        id, value: '', checked: false, disabled: false, hidden: false, textContent: '', dataset: {}, listeners: {}, attrs: {},
        setAttribute(k, v) { this.attrs[k] = v; },
        addEventListener(k, fn) { this.listeners[k] = fn; },
        focus() { this.focused = true; },
      });
    }
    return nodes.get(id);
  }
  const root = { getElementById: node, innerHTML: '' };
  class Host { attachShadow() { this.shadowRoot = root; return root; } }
  class Controller { constructor() { this.signal = { aborted: false }; } abort() { this.signal.aborted = true; } }
  class LocalURL { constructor(pathName, origin) { this.pathname = pathName; this.origin = origin; this.search = ''; this.hash = ''; } }
  const assigned = [];
  const win = {
    HTMLElement: Host,
    location: { origin: 'https://fixture.invalid', pathname: '/status/settings.html', search: '', assign(href) { assigned.push(href); } },
    AbortController: Controller,
    setTimeout(fn) { return 1; },
    clearTimeout() {},
    fetch: async () => ({ ok: true, json: async () => ({ ok: true, settings: { enabled: true, intervalSeconds: 30 } }) }),
    document: {
      addEventListener(type, fn) { listeners[type].push(fn); },
    },
    addEventListener(type, fn) { listeners[type].push(fn); },
  };
  new Function('window', 'URL', source())(win, LocalURL);
  const instance = win.DevProxyMonitoringSettings.mount(new Host(), { endpoint: '/devproxy/api/settings/auto-scan' });
  for (let i = 0; i < 20; i++) await Promise.resolve();
  assert.equal(instance.hasUnsavedDraft(), false);
  node('autoScanInterval').value = '45';
  node('autoScanInterval').listeners.input();
  assert.equal(instance.hasUnsavedDraft(), true);
  const link = { href: '/status', target: '', getAttribute: () => '/status', closest() { return this; } };
  let prevented = false;
  listeners.click[0]({ defaultPrevented: false, button: 0, target: link, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(node('autoScanLeave').hidden, false);
  node('autoScanStay').listeners.click();
  assert.equal(node('autoScanLeave').hidden, true);
  assert.equal(node('autoScanInterval').value, '45');
  prevented = false;
  listeners.click[0]({ defaultPrevented: false, button: 0, target: link, preventDefault() { prevented = true; } });
  node('autoScanLeaveAnyway').listeners.click();
  assert.deepEqual(assigned, ['/status']);
  assert.equal(instance.hasUnsavedDraft(), false);
});
