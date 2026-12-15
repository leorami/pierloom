'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const suite = [
  "connection-checklist",
  "draft-path-evidence",
  "focused-connection",
  "preset-impact",
  "project-entry-focus",
  "project-manifest-intake",
  "reviewed-connection",
  "route-draft-illustration"
].map(name => 'tests/design/' + name + '.test.cjs');

function runTap(files, cwd) {
  const env = { ...process.env };
  // Run an independent native test runner, not a nested worker protocol.
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], {
    cwd, env, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024
  });
}

test('native connection experience regressions are part of release qualification', () => {
  const result = runTap(suite, ROOT);
  assert.ifError(result.error);
  assert.equal(result.signal, null, result.stderr || result.stdout);
  assert.equal(result.status, 0, [result.stdout, result.stderr].join('\n'));
  assert.match(result.stdout, /# tests 68\b/);
  assert.match(result.stdout, /# fail 0\b/);
});

test('a genuine connection experience failure exits non-zero', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pierloom-rel03-fail-'));
  const file = path.join(dir, 'genuine-failure.test.cjs');
  fs.writeFileSync(file, [
    "'use strict';",
    "const test = require('node:test');",
    "const assert = require('node:assert/strict');",
    "test('genuine failure', () => { assert.equal(1, 2); });",
    ""
  ].join('\n'));
  try {
    const result = runTap([file], dir);
    assert.ifError(result.error);
    assert.equal(result.signal, null);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stdout, /# fail [1-9]\d*\b/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
