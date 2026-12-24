/** DEVPROXY-003 RED-first: notifications sidecar requires the Config API admin session. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { writeSecureSessionFile, credentialIdentity } = require('../../utils/admin-session-security.cjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TRUSTED_ORIGIN = 'http://127.0.0.1:18080';
const TOKEN = 'a'.repeat(64);
const UNKNOWN = 'b'.repeat(64);
const EXPIRED = 'c'.repeat(64);

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const chosen = server.address().port;
      server.close((error) => error ? reject(error) : resolve(chosen));
    });
  });
}

function request(port, method, urlPath, options = {}) {
  return new Promise((resolve, reject) => {
    const headers = { ...(options.headers || {}) };
    if (options.body != null) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(options.body);
    }
    const req = http.request({
      host: '127.0.0.1', port, path: urlPath, method, headers,
    }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }));
    });
    req.on('error', reject);
    req.end(options.body);
  });
}

function jsonKeys(body) {
  try { return Object.keys(JSON.parse(body)).sort(); }
  catch { return []; }
}

function assertUnauthorized(response) {
  assert.equal(response.status, 401);
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.equal(response.headers.etag, undefined);
  assert.equal(response.headers['x-pierloom-store-state'], undefined);
  assert.equal(response.headers['x-pierloom-store-revision'], undefined);
  assert.deepEqual(JSON.parse(response.body), { error: 'Unauthorized' });
  assert.equal(jsonKeys(response.body).includes('routes'), false);
}

function storeDigest(file) {
  if (!fs.existsSync(file)) return 'absent';
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function writeSession(file, token, { expiresAt, credentialId } = {}) {
  const now = Date.now();
  const entries = new Map([[token, {
    createdAt: now - 1000,
    expiresAt: expiresAt ?? now + 60_000,
    lastUsed: now,
  }]]);
  writeSecureSessionFile(file, entries, credentialId);
}

async function waitReady(port, child) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (child.exitCode != null) throw new Error('notifications sidecar exited before health');
    try {
      const health = await request(port, 'GET', '/devproxy/api/notifications/health');
      if (health.status === 200) return;
    } catch { /* still binding */ }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('notifications sidecar did not become ready');
}

async function withSidecar(t, extraEnv, fn) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'pierloom-notifications-isolation-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const store = path.join(directory, 'route-notifications.json');
  const sessionFile = path.join(directory, 'admin-session.json');
  const port = await freePort();
  assert.equal([3001, 3002, 8080, 443].includes(port), false);
  const env = {
    ...process.env,
    NOTIFICATIONS_API_PORT: String(port),
    NOTIFICATIONS_STORE_PATH: store,
    NOTIFICATIONS_ARTIFACT_DIR: directory,
    NOTIFICATIONS_SESSION_FILE: sessionFile,
    DEVPROXY_TRUSTED_ORIGINS: TRUSTED_ORIGIN,
    ...extraEnv,
  };
  if (!Object.prototype.hasOwnProperty.call(extraEnv || {}, 'ADMIN_PASSWORD')) {
    delete env.ADMIN_PASSWORD;
  }
  const child = spawn(process.execPath, ['utils/notificationsAPI.js'], {
    cwd: ROOT,
    env,
    stdio: 'ignore',
  });
  t.after(() => { if (child.exitCode == null) child.kill(); });
  await waitReady(port, child);
  await fn({ port, store, sessionFile, directory });
}

test('unauthenticated notifications store access is denied and health stays public', { timeout: 20000 }, async (t) => {
  await withSidecar(t, {}, async ({ port, store }) => {
    const health = await request(port, 'GET', '/devproxy/api/notifications/health');
    assert.equal(health.status, 200);
    assert.deepEqual(JSON.parse(health.body), { ok: true });
    assert.equal(health.headers['x-pierloom-store-revision'], undefined);

    const anonymousGet = await request(port, 'GET', '/devproxy/api/notifications');
    assertUnauthorized(anonymousGet);

    const before = storeDigest(store);
    const anonymousPost = await request(port, 'POST', '/devproxy/api/notifications', {
      body: JSON.stringify({ routes: {} }),
    });
    assertUnauthorized(anonymousPost);
    assert.equal(storeDigest(store), before);
  });
});

test('authenticated reads and saves expose the same exact store revision independently of the HTTP ETag', { timeout: 20000 }, async (t) => {
  await withSidecar(t, {}, async ({ port, store, sessionFile }) => {
    writeSession(sessionFile, TOKEN);
    const endpoint = '/devproxy/api/notifications';
    const headers = { Cookie: 'admin_session=' + TOKEN, Origin: TRUSTED_ORIGIN };
    const absent = await request(port, 'GET', endpoint, { headers });
    assert.equal(absent.status, 200);
    assert.equal(absent.headers['x-pierloom-store-revision'], '"pierloom-absent"');
    assert.equal(absent.headers.etag, absent.headers['x-pierloom-store-revision']);

    const save = (revision, origin = TRUSTED_ORIGIN) => request(port, 'POST', endpoint, {
      headers: { ...headers, Origin: origin, 'If-Match': revision },
      body: JSON.stringify({ routes: { sample: { notifications: [{ id: 'rule', enabled: true }] } } }),
    });
    const created = await save(absent.headers['x-pierloom-store-revision']);
    assert.equal(created.status, 200);
    const revision = created.headers['x-pierloom-store-revision'];
    assert.equal(revision, '"pierloom-' + storeDigest(store) + '"');
    assert.equal(created.headers.etag, revision);

    const reopened = await request(port, 'GET', endpoint, { headers });
    assert.equal(reopened.headers['x-pierloom-store-revision'], revision);
    assert.deepEqual(JSON.parse(reopened.body), JSON.parse(created.body));
    for (const [match, origin, status] of [
      [absent.headers['x-pierloom-store-revision'], TRUSTED_ORIGIN, 412],
      ['W/' + revision, TRUSTED_ORIGIN, 400],
      [revision, 'https://foreign.invalid', 403],
    ]) {
      const response = await save(match, origin);
      assert.equal(response.status, status);
      assert.equal(response.headers['x-pierloom-store-revision'], undefined);
      assert.equal(revision, '"pierloom-' + storeDigest(store) + '"');
    }
  });
});

test('valid cookie and bearer sessions can read the store; expired or unknown tokens cannot', { timeout: 20000 }, async (t) => {
  await withSidecar(t, {}, async ({ port, sessionFile }) => {
    writeSession(sessionFile, TOKEN);

    const cookieGet = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
    });
    assert.equal(cookieGet.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(cookieGet.body), 'routes'), true);

    const bearerGet = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Authorization: 'Bearer ' + TOKEN },
    });
    assert.equal(bearerGet.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(bearerGet.body), 'routes'), true);

    writeSession(sessionFile, EXPIRED, { expiresAt: Date.now() - 1000 });
    const expired = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + EXPIRED },
    });
    assertUnauthorized(expired);

    writeSession(sessionFile, TOKEN);
    const unknown = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Authorization: 'Bearer ' + UNKNOWN },
    });
    assertUnauthorized(unknown);
  });
});

test('cookie POST requires a trusted Origin; bearer POST may omit Origin', { timeout: 20000 }, async (t) => {
  await withSidecar(t, {}, async ({ port, sessionFile }) => {
    writeSession(sessionFile, TOKEN);
    const payload = JSON.stringify({ routes: {} });

    const missingOrigin = await request(port, 'POST', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
      body: payload,
    });
    assert.equal(missingOrigin.status, 403);
    assert.deepEqual(JSON.parse(missingOrigin.body), { error: 'Origin denied' });
    assert.equal(jsonKeys(missingOrigin.body).includes('routes'), false);

    const trusted = await request(port, 'POST', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN, Origin: TRUSTED_ORIGIN },
      body: payload,
    });
    assert.equal(trusted.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(trusted.body), 'routes'), true);

    const bearer = await request(port, 'POST', '/devproxy/api/notifications', {
      headers: { Authorization: 'Bearer ' + TOKEN },
      body: payload,
    });
    assert.equal(bearer.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(bearer.body), 'routes'), true);
  });
});

test('ADMIN_PASSWORD revokes a session bound to a different credential id', { timeout: 20000 }, async (t) => {
  const password = 'fixture-admin-password-' + 'd'.repeat(24);
  await withSidecar(t, { ADMIN_PASSWORD: password }, async ({ port, sessionFile }) => {
    writeSession(sessionFile, TOKEN, { credentialId: credentialIdentity(password + '-other') });
    const revoked = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
    });
    assertUnauthorized(revoked);

    writeSession(sessionFile, TOKEN, { credentialId: credentialIdentity(password) });
    const allowed = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
    });
    assert.equal(allowed.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(allowed.body), 'routes'), true);
  });
});

test('newly written session files are honored without restarting the sidecar', { timeout: 20000 }, async (t) => {
  await withSidecar(t, {}, async ({ port, sessionFile }) => {
    const before = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
    });
    assertUnauthorized(before);
    writeSession(sessionFile, TOKEN);
    const after = await request(port, 'GET', '/devproxy/api/notifications', {
      headers: { Cookie: 'admin_session=' + TOKEN },
    });
    assert.equal(after.status, 200);
    assert.equal(Object.hasOwn(JSON.parse(after.body), 'routes'), true);
  });
});
