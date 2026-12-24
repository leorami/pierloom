import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { createPinnedHttpHealthApp } from '../../packages/dev-proxy-mcp/gateway.mjs';

const require = createRequire(import.meta.url);
const { discoverOptedInApps, OPT_IN } = require('../../utils/local-mcp-discovery.cjs');
const { classifyManagementRequest } = require('../../utils/managementAuthPolicy.cjs');

function listen(handler) {
  const server = createServer(handler);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('opt-in registry is exactly the two server-owned local apps', () => {
  assert.deepEqual(OPT_IN.map((app) => app.id), ['wizardmaker', 'encast']);
  assert.equal(OPT_IN.every((app) => app.loopback.host === '127.0.0.1'), true);
});

test('pinned reader rejects a client-supplied host, path escape, and unregistered port shape', () => {
  assert.throws(() => createPinnedHttpHealthApp({ host: '169.254.169.254', port: 80, path: '/' }), /PINNED_APP_HOST/);
  assert.throws(() => createPinnedHttpHealthApp({ host: '127.0.0.1', port: 5186, path: '/../secret' }), /PINNED_APP_PATH/);
  assert.throws(() => createPinnedHttpHealthApp({ host: 'evil.example/path', port: 80, path: '/' }), /PINNED_APP_HOST/);
});

test('discovery reads two isolated apps and keeps a failure on one from changing the other', async (t) => {
  let encastStatus = 200;
  const wizard = await listen((_req, res) => { res.writeHead(200); res.end('wizard'); });
  const encast = await listen((_req, res) => { res.writeHead(encastStatus); res.end('encast'); });
  t.after(() => Promise.all([
    new Promise((resolve) => wizard.close(resolve)),
    new Promise((resolve) => encast.close(resolve)),
  ]));
  const endpoints = {
    wizardmaker: { host: '127.0.0.1', port: wizard.address().port, path: '/' },
    encast: { host: '127.0.0.1', port: encast.address().port, path: '/' },
  };
  const first = await discoverOptedInApps({ docker: false, endpoints, now: () => Date.parse('2026-12-24T00:00:00Z') });
  assert.equal(first.ok, true);
  assert.equal(first.writes, false);
  assert.equal(first.chatgpt, false);
  assert.equal(first.shell, false);
  assert.equal(first.publicMcp, false);
  assert.deepEqual(first.apps.map((app) => [app.id, app.online, app.httpStatus]), [
    ['wizardmaker', true, 200],
    ['encast', true, 200],
  ]);
  encastStatus = 503;
  const second = await discoverOptedInApps({ docker: false, endpoints });
  assert.equal(second.apps.find((app) => app.id === 'encast').online, false);
  assert.equal(second.apps.find((app) => app.id === 'encast').httpStatus, 503);
  assert.equal(second.apps.find((app) => app.id === 'wizardmaker').online, true);
  assert.equal(JSON.stringify(second).includes('"wizard"'), false);
  assert.equal(second.apps.every((app) => !Object.hasOwn(app, 'body') && !Object.hasOwn(app, 'host')), true);
});

test('a hung app times out without changing the other opted-in read', async (t) => {
  const wizard = await listen((_req, res) => { res.writeHead(200); res.end('ok'); });
  const hung = await listen(() => {});
  t.after(() => Promise.all([
    new Promise((resolve) => wizard.close(resolve)),
    new Promise((resolve) => hung.close(resolve)),
  ]));
  const started = Date.now();
  const reading = await discoverOptedInApps({
    docker: false,
    endpoints: {
      wizardmaker: { host: '127.0.0.1', port: wizard.address().port, path: '/' },
      encast: { host: '127.0.0.1', port: hung.address().port, path: '/' },
    },
  });
  assert.ok(Date.now() - started < 5000);
  assert.equal(reading.apps.find((app) => app.id === 'wizardmaker').online, true);
  assert.equal(reading.apps.find((app) => app.id === 'encast').online, false);
  assert.equal(reading.apps.find((app) => app.id === 'encast').detail, 'Encast did not respond');
});

test('discovery stays authenticated and read-only on the management API', () => {
  const get = classifyManagementRequest('GET', '/devproxy/api/apps/mcp-discovery');
  const post = classifyManagementRequest('POST', '/devproxy/api/apps/mcp-discovery');
  assert.equal(get.requiresAuth, true);
  assert.equal(post.requiresAuth, true);
  assert.equal(get.isPublic, false);
});
