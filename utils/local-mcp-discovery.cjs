'use strict';
/**
 * Owner-visible, read-only discovery of opted-in local apps through the shared
 * MCP package. The registry is server-owned. Callers cannot supply a host,
 * port, path, command, or shell. No writes, ChatGPT tunnel, or public /mcp.
 */
const fs = require('node:fs');

const OPT_IN = Object.freeze([
  Object.freeze({
    id: 'wizardmaker',
    label: 'Wizardmaker',
    loopback: Object.freeze({ host: '127.0.0.1', port: 5186, path: '/' }),
    docker: Object.freeze({ host: 'wizardmaker-web', port: 5173, path: '/wizardmaker/' }),
  }),
  Object.freeze({
    id: 'encast',
    label: 'Encast',
    loopback: Object.freeze({ host: '127.0.0.1', port: 5182, path: '/encast/' }),
    docker: Object.freeze({ host: 'encast-web', port: 5173, path: '/encast/' }),
  }),
]);

function runningInDocker() {
  try {
    return fs.existsSync('/.dockerenv');
  } catch {
    return false;
  }
}

function endpointFor(app, docker = runningInDocker()) {
  return docker ? app.docker : app.loopback;
}

async function loadGateway() {
  return import('../packages/dev-proxy-mcp/gateway.mjs');
}

async function buildRegistry(options = {}) {
  const gateway = await loadGateway();
  const docker = options.docker === undefined ? runningInDocker() : options.docker === true;
  const apps = {};
  for (const app of OPT_IN) {
    const endpoint = options.endpoints && options.endpoints[app.id]
      ? options.endpoints[app.id]
      : endpointFor(app, docker);
    apps[app.id] = gateway.createPinnedHttpHealthApp({
      label: app.label,
      host: endpoint.host,
      port: endpoint.port,
      path: endpoint.path,
    });
  }
  return { gateway, apps };
}

function publicApp(id, label, reading, observedAt) {
  const online = reading && reading.online === true;
  const httpStatus = Number.isSafeInteger(reading && reading.httpStatus) ? reading.httpStatus : null;
  return Object.freeze({
    id,
    label,
    optedIn: true,
    access: 'read-only',
    online,
    httpStatus,
    observedAt,
    detail: online
      ? `${label} responded`
      : httpStatus
        ? `${label} answered ${httpStatus}`
        : `${label} did not respond`,
  });
}

async function discoverOptedInApps(options = {}) {
  const observedAt = new Date(options.now ? options.now() : Date.now()).toISOString();
  const { apps } = await buildRegistry(options);
  const results = [];
  for (const app of OPT_IN) {
    let reading;
    try {
      reading = await apps[app.id].status();
    } catch {
      reading = { online: false };
    }
    results.push(publicApp(app.id, app.label, reading, observedAt));
  }
  return Object.freeze({
    ok: true,
    mode: 'LOCAL_MCP_READ_ONLY',
    writes: false,
    chatgpt: false,
    shell: false,
    publicMcp: false,
    observedAt,
    apps: Object.freeze(results),
  });
}

module.exports = {
  OPT_IN,
  discoverOptedInApps,
  buildRegistry,
  runningInDocker,
};
