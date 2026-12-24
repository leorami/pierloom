/** Login pause experience: visible wait copy, 401 wording, and no correctness hints. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync(new URL('../../status/login.html', import.meta.url), 'utf8');

function extractFunction(name) {
  const start = page.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'missing ' + name);
  let depth = 0;
  let started = false;
  for (let i = start; i < page.length; i += 1) {
    const ch = page[i];
    if (ch === '{') {
      depth += 1;
      started = true;
    } else if (ch === '}') {
      depth -= 1;
      if (started && depth === 0) return page.slice(start, i + 1);
    }
  }
  throw new Error('unterminated ' + name);
}

const helpers = new Function(
  extractFunction('pauseWaitLabel') +
  extractFunction('pauseCopy') +
  extractFunction('waitSecondsFromPause') +
  '; return { pauseWaitLabel, pauseCopy, waitSecondsFromPause };'
)();

test('login page keeps Admin Login, 401 copy, compact sizes, and same-origin redirect policy', () => {
  assert.match(page, /<h1 id="login-title">Admin Login<\/h1>/);
  assert.match(page, /Password not accepted\. Check your admin password and try again\./);
  assert.match(page, /input\[type=password\] \{display:block;width:100%;min-height:36px;padding:7px 12px;/);
  assert.match(page, /font-size:14px;line-height:1\.4;font-family:inherit\}/);
  assert.match(page, /@media\(max-width:899px\) \{\s*\.back, \.btn, summary, input\[type=password\] \{min-height:44px\}\s*input\[type=password\] \{font-size:16px\}/);
  assert.match(page, /<script\s+src="\/assets\/login-redirect-policy\.js"><\/script>/);
  assert.match(page, /DevProxyRedirectPolicy\.safeLoginRedirect\(urlParams\.get\('redirect'\)\)/);
  assert.match(page, /credentials: 'same-origin'/);
  assert.match(page, /id="error" class="error" role="alert"/);
  assert.match(page, /overflow-wrap:anywhere/);
  assert.doesNotMatch(page, /Too many attempts/);
  assert.doesNotMatch(page, /animation:|@keyframes|transition:/);
});

test('paused copy uses retryAfterSeconds, then Retry-After, then a generic sentence', () => {
  assert.equal(helpers.pauseCopy(720), 'Sign-in is paused. Try again in 12 minutes.');
  assert.equal(helpers.pauseCopy(60), 'Sign-in is paused. Try again in 1 minute.');
  assert.equal(helpers.pauseCopy(45), 'Sign-in is paused. Try again in 45 seconds.');
  assert.equal(helpers.pauseCopy(1), 'Sign-in is paused. Try again in 1 second.');
  assert.equal(helpers.pauseCopy(null), 'Sign-in is paused. Try again later.');
  assert.equal(
    helpers.waitSecondsFromPause({ retryAfterSeconds: 720 }, { headers: { get: () => '15' } }),
    720
  );
  assert.equal(
    helpers.waitSecondsFromPause({}, { headers: { get: (name) => name === 'Retry-After' ? '90' : null } }),
    90
  );
  assert.equal(helpers.waitSecondsFromPause({}, { headers: { get: () => null } }), null);
  assert.equal(helpers.pauseCopy(helpers.waitSecondsFromPause({}, { headers: { get: () => null } })), 'Sign-in is paused. Try again later.');
});

test('pause handling disables the form, restores without reload, and never hints at password correctness', () => {
  assert.match(page, /response\.status === 429/);
  assert.match(page, /beginPause\(data, response\)/);
  assert.match(page, /passwordInput\.disabled = true/);
  assert.match(page, /submitBtn\.disabled = true/);
  assert.match(page, /window\.setTimeout\(endPause/);
  assert.match(page, /passwordInput\.disabled = false/);
  assert.match(page, /submitBtn\.disabled = false/);
  assert.doesNotMatch(page, /location\.reload/);
  assert.match(page, /errorDiv\.setAttribute\('tabindex', '-1'\)/);
  assert.match(page, /if \(!policyReady \|\| submitting \|\| paused\) return;/);
  for (const hint of ['almost', 'close', 'nearly', 'incorrect password', 'wrong password', 'password was']) {
    assert.equal(page.toLowerCase().includes(hint), false, hint);
  }
});
