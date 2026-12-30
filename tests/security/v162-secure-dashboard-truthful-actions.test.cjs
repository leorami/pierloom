'use strict';
/**
 * #166 / V162 RED→GREEN: secure Dashboard must not advertise enabled Heal/Reindex
 * controls that secure policy blocks; route Check must paint honest non-green
 * observations; Create Route copy must not promise install before owner intent.
 * Source-exact fixtures only — no Docker, live proxy, credentials, or Git writes.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { classifySecureManagementOperation } = require('../../utils/rc2-management-safety-policy.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const dashboardPath = path.join(ROOT, 'dashboard', 'public', 'index.html');
const base = '/devproxy/api';

function readDashboard() {
  assert.equal(fs.existsSync(dashboardPath), true, 'dashboard/public/index.html missing');
  return fs.readFileSync(dashboardPath, 'utf8');
}

function classify(route) {
  return classifySecureManagementOperation({
    method: 'POST',
    pathname: base + route,
    base,
    spoolDirectory: '/private/spool',
    nodeEnv: 'production',
  });
}

test('policy: Audit+Heal / Advanced Heal / Reindex remain blocked in secure spool', () => {
  for (const route of ['/ai/audit-and-heal', '/ai/advanced-heal', '/ai/reindex']) {
    const r = classify(route);
    assert.equal(r.blocked, true, route);
    assert.equal(r.code, 'LEGACY_UNSETTLED_MANAGEMENT_BLOCKED', route);
    assert.equal(r.productionChangeAuthorized, false, route);
  }
});

test('policy: create-route remains permitted (auth/Origin/install still required)', () => {
  const r = classify('/apps/create-route');
  assert.equal(r.blocked, false);
  assert.equal(r.productionChangeAuthorized, false);
});

test('RED: dashboard must not enable Heal/Reindex buttons that call blocked endpoints', () => {
  const html = readDashboard();
  // No live POST callers for blocked management actions.
  assert.doesNotMatch(html, /post\(\s*['"]ai\/audit-and-heal['"]/);
  assert.doesNotMatch(html, /post\(\s*['"]ai\/advanced-heal['"]/);
  assert.doesNotMatch(html, /post\(\s*['"]ai\/reindex['"]/);

  for (const id of ['btnAuditHeal', 'btnAdvHeal', 'btnReindex']) {
    if (!html.includes(`id="${id}"`)) continue;
    // If a legacy id remains for compatibility it must be disabled and not primary/success.
    const btnRe = new RegExp(`<button[^>]*id="${id}"[^>]*>`, 'i');
    const m = html.match(btnRe);
    assert.ok(m, `expected button markup for retained id ${id}`);
    assert.match(m[0], /\bdisabled\b/i, `${id} must be disabled when retained`);
    assert.doesNotMatch(m[0], /\bsuccess\b/i, `${id} must not look like a healing primary`);
  }
});

test('RED: no enabled Audit+Heal / Advanced Heal / Reindex tool cards', () => {
  const html = readDashboard();
  // Marketing headings that previously sat above enabled action buttons.
  assert.doesNotMatch(html, /<h2[^>]*>\s*Audit\s*\+\s*Heal\s*<\/h2>/i);
  assert.doesNotMatch(html, /<h2[^>]*>\s*Advanced Heal\s*<\/h2>/i);
  assert.doesNotMatch(html, /<h2[^>]*>\s*Reindex Knowledge\s*<\/h2>/i);
  assert.doesNotMatch(html, />\s*Audit \+ Heal\s*</);
  assert.doesNotMatch(html, />\s*Advanced Heal\s*</);
  assert.doesNotMatch(html, />\s*Reindex Now\s*</);
});

test('RED: Create Route copy does not promise install before owner intent', () => {
  const html = readDashboard();
  // Card + modal must not say "install it" as the default workflow pitch.
  assert.doesNotMatch(html, /install it in the proxy/i);
  assert.doesNotMatch(html, /Generate a base-path friendly config, install it,/i);
  // Preview remains explicit no-install; Create still reads the checkbox.
  assert.match(html, /collectRoutePayload\(false\)/);
  assert.match(html, /collectRoutePayload\(installFlag\)/);
  assert.match(html, /id="routeInstall"/);
  assert.match(html, /id="btnPreviewRoute"/);
  assert.match(html, /id="btnCreateRoute"/);
});

test('retired Routes tools are unreachable from setup and the shared workspace', () => {
  const html = readDashboard();
  assert.match(html, /location\.replace\('\/status'\)/);
  assert.doesNotMatch(html, /id="(?:btnAudit|btnSelfCheck|btnClearThoughts|routeCheckEvidence)"/);
  assert.deepEqual([...html.matchAll(/await post\('([^']+)'/g)].map(match => match[1]),
    ['apps/create-route', 'apps/create-route']);
  const shared = fs.readFileSync(path.join(ROOT, 'status/common.v230-94dd7b4a586c.js'), 'utf8');
  const entries = shared.slice(shared.indexOf('function workspaceItems()'), shared.indexOf('function buildBottomNav'));
  assert.deepEqual([...entries.matchAll(/\['[^']+', '[^']+', '([^']+)'/g)].map(match => match[1]),
    ['Apps', 'Health', 'Reports', 'Settings']);
});
