/** DEVPROXY-003 RED-first login throttle. Helper-only; no live server or owner secrets. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {
  createAdminLoginThrottle,
  clientKeyFromRequest,
  retryAfterSeconds,
  pausedLoginPayload,
  LOGIN_THROTTLE_MAX_FAILURES,
  LOGIN_THROTTLE_WINDOW_MS,
} = require('../../utils/admin-login-throttle.cjs');

const WINDOW_MS = 15 * 60 * 1000;
const passwordLike = 'distinct-admin-password-' + 'a'.repeat(35);
const tokenLike = 'a'.repeat(64);

function tempThrottle(t, nowRef) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devproxy003-throttle-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'admin-login-throttle.json');
  const throttle = createAdminLoginThrottle({
    file,
    now: () => nowRef.now,
  });
  return { dir, file, throttle };
}

test('throttle constants are five failures inside a fifteen-minute window', () => {
  assert.equal(LOGIN_THROTTLE_MAX_FAILURES, 5);
  assert.equal(LOGIN_THROTTLE_WINDOW_MS, WINDOW_MS);
});

test('client key uses socket remoteAddress and ignores X-Forwarded-For', () => {
  const req = {
    socket: { remoteAddress: '203.0.113.10' },
    headers: { 'x-forwarded-for': '198.51.100.20, 192.0.2.1' },
  };
  assert.equal(clientKeyFromRequest(req), '203.0.113.10');
  assert.equal(clientKeyFromRequest({ socket: {}, headers: { 'x-forwarded-for': '198.51.100.20' } }), 'unknown');
});

test('retryAfterSeconds helper rounds remaining pause up to whole seconds', () => {
  assert.equal(retryAfterSeconds(1_000, 1_000), 0);
  assert.equal(retryAfterSeconds(1_001, 1_000), 1);
  assert.equal(retryAfterSeconds(2_500, 1_000), 2);
  assert.equal(retryAfterSeconds(500, 1_000), 0);
});

test('five failures pause the client; earlier failures stay unpaused', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { throttle } = tempThrottle(t, nowRef);
  const key = '203.0.113.10';
  for (let i = 1; i <= 4; i += 1) {
    const status = throttle.recordFailure(key);
    assert.equal(status.paused, false, 'failure ' + i);
    assert.equal(status.failures, i);
  }
  const fifth = throttle.recordFailure(key);
  assert.equal(fifth.paused, true);
  assert.equal(fifth.failures, 5);
  assert.equal(fifth.retryAfterSeconds, 15 * 60);
  assert.equal(fifth.pausedUntil, nowRef.now + WINDOW_MS);
  const again = throttle.inspect(key);
  assert.equal(again.paused, true);
});

test('paused helper payload is the 429 contract and does not include password hints', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { throttle } = tempThrottle(t, nowRef);
  const key = '203.0.113.11';
  for (let i = 0; i < 5; i += 1) throttle.recordFailure(key);
  const payload = pausedLoginPayload(throttle.inspect(key));
  assert.deepEqual(Object.keys(payload).sort(), ['error', 'pausedUntil', 'retryAfterSeconds']);
  assert.equal(payload.error, 'Sign-in paused');
  assert.equal(payload.retryAfterSeconds, 15 * 60);
  assert.equal(payload.pausedUntil, nowRef.now + WINDOW_MS);
  const encoded = JSON.stringify(payload);
  assert.doesNotMatch(encoded, /password|close|invalid/i);
});

test('window recovery uses injected now() after fifteen minutes', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { throttle } = tempThrottle(t, nowRef);
  const key = '203.0.113.12';
  for (let i = 0; i < 5; i += 1) throttle.recordFailure(key);
  assert.equal(throttle.inspect(key).paused, true);
  nowRef.now += WINDOW_MS - 1;
  const stillPaused = throttle.inspect(key);
  assert.equal(stillPaused.paused, true);
  assert.equal(stillPaused.retryAfterSeconds, 1);
  nowRef.now += 1;
  const recovered = throttle.inspect(key);
  assert.equal(recovered.paused, false);
  assert.equal(recovered.failures, 0);
  const after = throttle.recordFailure(key);
  assert.equal(after.paused, false);
  assert.equal(after.failures, 1);
});

test('successful login clears that client failure budget only', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { throttle } = tempThrottle(t, nowRef);
  const a = '203.0.113.13';
  const b = '203.0.113.14';
  for (let i = 0; i < 4; i += 1) throttle.recordFailure(a);
  for (let i = 0; i < 5; i += 1) throttle.recordFailure(b);
  throttle.clear(a);
  assert.equal(throttle.inspect(a).paused, false);
  assert.equal(throttle.inspect(a).failures, 0);
  assert.equal(throttle.inspect(b).paused, true);
});

test('throttle persistence is 0600 JSON and survives a new helper instance', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { file, throttle } = tempThrottle(t, nowRef);
  const key = '203.0.113.15';
  for (let i = 0; i < 5; i += 1) throttle.recordFailure(key);
  assert.equal(fs.statSync(file).mode & 0o077, 0, 'secret file permissions');
  const restarted = createAdminLoginThrottle({ file, now: () => nowRef.now });
  const status = restarted.inspect(key);
  assert.equal(status.paused, true);
  assert.equal(status.failures, 5);
});

test('throttle file never stores passwords or session tokens', (t) => {
  const nowRef = { now: 1_700_000_000_000 };
  const { file, throttle } = tempThrottle(t, nowRef);
  throttle.recordFailure('203.0.113.16');
  const raw = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(raw, new RegExp(passwordLike));
  assert.doesNotMatch(raw, new RegExp(tokenLike));
  assert.doesNotMatch(raw, /ADMIN_PASSWORD|admin_session|password|token/i);
  const parsed = JSON.parse(raw);
  const encoded = JSON.stringify(parsed);
  assert.equal(encoded.includes(passwordLike), false);
  assert.equal(encoded.includes(tokenLike), false);
});
