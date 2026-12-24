'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const status = fs.readFileSync(path.join(ROOT, 'status/status.html'), 'utf8');
const api = fs.readFileSync(path.join(ROOT, 'utils/proxyConfigAPI.js'), 'utf8');

test('Applications shows opted-in local reads without offering writes or ChatGPT', () => {
  assert.match(status, /id="localMcpDiscovery"/);
  assert.match(status, /id="localMcpDiscoveryTitle"/);
  assert.match(status, /Read now/);
  assert.match(status, /apps\/mcp-discovery/);
  assert.match(status, /does not change apps/);
  assert.match(status, /Opted in · read-only/);
  assert.match(status, /Read failed/);
  assert.doesNotMatch(status, /Connect ChatGPT/);
  assert.match(status, /min-height:44px/);
});

test('the management API exposes only a GET discovery read', () => {
  assert.match(api, /local-mcp-discovery\.cjs/);
  assert.match(api, /apps\/mcp-discovery/);
  assert.match(api, /req\.method==='GET' && u\.pathname===apiPath\('apps\/mcp-discovery'\)/);
  assert.doesNotMatch(api, /apps\/mcp-discovery'\) && req\.method==='POST'/);
});
