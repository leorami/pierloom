'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { createConstrainedLocalHttpAudit } = require('../../utils/rc2-secure-http-audit.cjs');

const source = fs.readFileSync(path.join(__dirname, '../../dashboard/public/index.html'), 'utf8');

function classifyRouteConnection() {
  const start = source.indexOf('      function classifyRouteConnection(');
  const end = source.indexOf('      function selectedRouteMeta(', start);
  assert.ok(start >= 0 && end > start);
  return new Function(`${source.slice(start, end)}\nreturn classifyRouteConnection;`)();
}

const savedMeta = {
  sourceFile: 'apps/sample.conf',
  upstream: 'http://sample.invalid:9'
};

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

test('saved route metadata and the draft illustration are never verified', () => {
  const classify = classifyRouteConnection();
  const saved = classify({ route: '/airluum/', meta: savedMeta, phase: 'saved' });
  assert.equal(saved.state, 'configured');
  assert.equal(saved.nodes.app, 'configured');
  assert.equal(saved.nodes.route, 'configured');
  assert.equal(saved.nodes.proxy, 'configured');
  assert.equal(saved.nodes.destination, 'configured');
  assert.equal(saved.identity, 'sample');
  assert.notEqual(saved.state, 'verified');
  const missing = classify({
    route: '/airluum/',
    meta: { sourceFile: '', upstream: '' },
    phase: 'saved'
  });
  assert.equal(missing.state, 'unknown');
  assert.equal(missing.nodes.destination, 'unknown');
  const modalStart = source.indexOf('<section class="pri-view"');
  const modalEnd = source.indexOf('<p id="routeReviewMessage"', modalStart);
  const modal = source.slice(modalStart, modalEnd);
  assert.match(modal, /Draft only/);
  assert.match(modal, /not a reachability check/);
  assert.equal(modal.includes('data-connection-state'), false);
  assert.equal(modal.includes('routeConnection'), false);
});

test('real local HEAD maps reachable, unreachable, and unavailable without verifying the destination', async () => {
  const classify = classifyRouteConnection();
  const reachableServer = await listen(200);
  const unreachableServer = await listen(503);
  try {
    const reachable = await auditOn(reachableServer.address().port, '/airluum/');
    assert.equal(reachable.summary.status, 200);
    assert.equal(reachable.summary.mode, 'LOCAL_HTTP_HEAD_ONLY');
    const verified = classify({
      route: '/airluum/',
      meta: savedMeta,
      phase: 'result',
      audit: reachable
    });
    assert.equal(verified.state, 'verified');
    assert.equal(verified.nodes.route, 'verified');
    assert.equal(verified.nodes.proxy, 'verified');
    assert.equal(verified.nodes.destination, 'configured');
    assert.equal(verified.nodes.app, 'configured');
    assert.match(verified.next, /does not show that the public tunnel or the destination service is healthy/);

    const unreachable = await auditOn(unreachableServer.address().port, '/airluum/');
    assert.equal(unreachable.summary.status, 503);
    assert.equal(unreachable.ok, false);
    const observed = classify({
      route: '/airluum/',
      meta: savedMeta,
      phase: 'result',
      audit: unreachable
    });
    assert.equal(observed.state, 'observed');
    assert.equal(observed.nodes.destination, 'configured');
    assert.match(observed.next, /No repair was attempted/);

    const unavailableAudit = await auditOn(1, '/airluum/');
    assert.equal(unavailableAudit.code, 'LOCAL_HTTP_PROBE_UNAVAILABLE');
    const unavailable = classify({
      route: '/airluum/',
      meta: savedMeta,
      phase: 'result',
      audit: unavailableAudit
    });
    assert.equal(unavailable.state, 'unavailable');
    assert.equal(unavailable.nodes.proxy, 'configured');
    assert.equal(unavailable.nodes.destination, 'configured');
    assert.match(unavailable.next, /could not run/);
  } finally {
    await Promise.all([reachableServer, unreachableServer].map(server => new Promise(resolve => server.close(resolve))));
  }
});
