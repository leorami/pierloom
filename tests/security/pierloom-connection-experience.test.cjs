'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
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
  "route-draft-illustration",
  "route-filter-experience"
].map(name => 'tests/design/' + name + '.test.cjs');

test('native connection experience regressions are part of release qualification', () => {
  const env = { ...process.env };
  // Run an independent native test runner, not a nested worker protocol.
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, ['--test', ...suite], {
    cwd: ROOT, env, encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null, result.stderr || result.stdout);
  assert.equal(result.status, 0, [result.stdout, result.stderr].join('\n'));
  assert.match(result.stdout, /# fail 0\b/);
});
