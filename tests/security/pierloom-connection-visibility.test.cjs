'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { createConstrainedLocalHttpAudit } = require('../../utils/rc2-secure-http-audit.cjs');

const source = fs.readFileSync(path.join(__dirname, '../../dashboard/public/index.html'), 'utf8');

function listen(status) {
  const server = http.createServer((_req, res) => {
    res.writeHead(status);
    res.end();
  });
  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });
}

function auditOn(port, route) {
  const auditor = createConstrainedLocalHttpAudit({
    requestImpl: (opts, cb) => http.request({ ...opts, hostname: '127.0.0.1', port }, cb)
  });
  return auditor.audit({ url: route });
}

test('setup draft does not claim verified route reachability', () => {
  assert.doesNotMatch(source, /routeConnectionState|classifyRouteConnection/);
  const modalStart = source.indexOf('<section class="pri-view"');
  const modalEnd = source.indexOf('<p id="routeReviewMessage"', modalStart);
  const modal = source.slice(modalStart, modalEnd);
  assert.match(modal, /Draft only/);
  assert.match(modal, /not a reachability check/);
  assert.equal(modal.includes('data-connection-state'), false);
  assert.equal(modal.includes('routeConnection'), false);
});

test('real local HEAD maps reachable, unreachable, and unavailable without verifying the destination', async () => {
  const reachableServer = await listen(200);
  const unreachableServer = await listen(503);
  try {
    const reachable = await auditOn(reachableServer.address().port, '/sample/');
    assert.equal(reachable.summary.status, 200);
    assert.equal(reachable.summary.mode, 'LOCAL_HTTP_HEAD_ONLY');
    assert.notEqual(reachable.summary?.destinationVerified, true);
    assert.notEqual(reachable.healingPerformed, true);

    const unreachable = await auditOn(unreachableServer.address().port, '/sample/');
    assert.equal(unreachable.summary.status, 503);
    assert.equal(unreachable.ok, false);
    assert.notEqual(unreachable.summary?.destinationVerified, true);
    assert.notEqual(unreachable.healingPerformed, true);

    const unavailableAudit = await auditOn(1, '/sample/');
    assert.equal(unavailableAudit.code, 'LOCAL_HTTP_PROBE_UNAVAILABLE');
    assert.notEqual(unavailableAudit.summary?.destinationVerified, true);
    assert.notEqual(unavailableAudit.healingPerformed, true);

  } finally {
    await Promise.all([reachableServer, unreachableServer].map(server => new Promise(resolve => server.close(resolve))));
  }
});
