/* Settings page: notifications service card and automatic route scans. */
(function () {
  const NOTIF_BRIDGE_PAIR_KEY = 'devproxy-notifications-pairing-tab';
  const NOTIF_BRIDGE_BASE = 'http://' + (location.hostname === 'localhost' ? 'localhost' : '127.0.0.1') + ':17888';
  const NOTIF_SERVICE_STATUS_ENDPOINT = NOTIF_BRIDGE_BASE + '/service/status';
  const NOTIF_SERVICE_INSTALL_ENDPOINT = NOTIF_BRIDGE_BASE + '/service/install';
  const NOTIF_SERVICE_UNINSTALL_ENDPOINT = NOTIF_BRIDGE_BASE + '/service/uninstall';

  function getBridgeToken(interactive) {
    let token = '';
    try { token = sessionStorage.getItem(NOTIF_BRIDGE_PAIR_KEY) || ''; } catch {}
    if (!token && interactive) {
      const supplied = window.prompt(
        'Enter your local notifications bridge pairing token. On your Mac, find it in ' +
        '~/Library/Application Support/Dev Tunnel Proxy/notification-bridge.token. ' +
        'Never paste this token into a chat or issue.'
      );
      if (supplied && supplied.trim().length >= 32) {
        token = supplied.trim();
        try { sessionStorage.setItem(NOTIF_BRIDGE_PAIR_KEY, token); } catch {}
      }
    }
    return token;
  }

  async function authorizedBridgeFetch(endpoint, options, interactive) {
    if (new URL(endpoint).origin !== new URL(NOTIF_BRIDGE_BASE).origin) throw new Error('Untrusted notifications bridge URL');
    const token = getBridgeToken(interactive);
    if (!token) throw new Error('Pair your local notifications bridge to continue');
    const res = await fetch(endpoint, {
      ...(options || {}),
      cache: 'no-store',
      headers: { ...((options && options.headers) || {}), Authorization: 'Bearer ' + token },
    });
    if (res.status === 401 || res.status === 403) {
      try { sessionStorage.removeItem(NOTIF_BRIDGE_PAIR_KEY); } catch {}
      throw new Error('Notification bridge pairing rejected. Check its token and allowed UI origin.');
    }
    return res;
  }

  function showDialog(options) {
    return window.DTP.showDialog(options);
  }

  function createIcon(name, size) {
    const solar = { 'file-text': 'document', search: 'search', bell: 'bell' };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'workspace-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.width = (size || 16) + 'px';
    svg.style.height = (size || 16) + 'px';
    svg.style.display = 'inline-block';
    svg.style.verticalAlign = 'middle';
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '/status/assets/workspace-solar.svg?v=2#' + (solar[name] || name));
    svg.appendChild(use);
    return svg;
  }

  function refreshIcons() {}

  function isMacOS() {
    return navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  }

  async function probeBridgeHealth() {
    try {
      const resp = await fetch(NOTIF_BRIDGE_BASE + '/health', { cache: 'no-store' });
      return resp.ok;
    } catch {
      return false;
    }
  }

  async function checkServiceStatus() {
    try {
      const resp = await authorizedBridgeFetch(NOTIF_SERVICE_STATUS_ENDPOINT);
      if (!resp.ok) return null;
      return await resp.json();
    } catch {
      return null;
    }
  }

  async function installService() {
    const resp = await authorizedBridgeFetch(NOTIF_SERVICE_INSTALL_ENDPOINT, { method: 'POST' }, true);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data && data.error || 'HTTP ' + resp.status);
    return data;
  }

  async function uninstallService() {
    const resp = await authorizedBridgeFetch(NOTIF_SERVICE_UNINSTALL_ENDPOINT, { method: 'POST' }, true);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data && data.error || 'HTTP ' + resp.status);
    return data;
  }

  async function showLogsModal(status) {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.style.zIndex = '9999';
    const modal = document.createElement('div');
    modal.className = 'modal large';
    modal.style.cssText = 'max-width: min(900px, 90vw); max-height: 85vh; display: flex; flex-direction: column;';
    const title = document.createElement('h2');
    title.style.marginBottom = '16px';
    title.style.display = 'flex';
    title.style.alignItems = 'center';
    title.style.gap = '8px';
    title.appendChild(createIcon('file-text', 18));
    title.appendChild(document.createTextNode('Notifications System Logs'));
    modal.appendChild(title);
    refreshIcons();
    if (status.engine && status.engine.logPath) {
      const engineSection = document.createElement('div');
      engineSection.style.cssText = 'margin-bottom: 16px; padding: 16px; background: var(--codeBg); border-radius: 8px; line-height: 1.6;';
      engineSection.innerHTML =
        '<div style="margin-bottom: 12px;"><strong>Notifications Engine</strong></div>' +
        '<div style="margin-bottom: 8px;"><strong>Output:</strong><br><code>' + status.engine.logPath + '</code></div>' +
        '<div><strong>Errors:</strong><br><code>' + status.engine.errPath + '</code></div>';
      modal.appendChild(engineSection);
    }
    if (status.bridge && status.bridge.logPath) {
      const bridgeSection = document.createElement('div');
      bridgeSection.style.cssText = 'margin-bottom: 16px; padding: 16px; background: var(--codeBg); border-radius: 8px; line-height: 1.6;';
      bridgeSection.innerHTML =
        '<div style="margin-bottom: 12px;"><strong>Notifications Bridge</strong></div>' +
        '<div style="margin-bottom: 8px;"><strong>Output:</strong><br><code>' + status.bridge.logPath + '</code></div>' +
        '<div><strong>Errors:</strong><br><code>' + status.bridge.errPath + '</code></div>';
      modal.appendChild(bridgeSection);
    }
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn';
    closeBtn.textContent = 'Close';
    closeBtn.onclick = function () { overlay.remove(); };
    modal.appendChild(closeBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    closeBtn.focus();
  }

  async function initNotificationsServiceCard() {
    const subcard = document.getElementById('notificationsSubcard');
    const statusText = document.getElementById('notificationsServiceText');
    const serviceChip = document.getElementById('notificationsServiceChip');
    const logsChip = document.getElementById('notificationsLogsChip');
    if (!subcard || !statusText || !serviceChip || !logsChip) return;
    if (!isMacOS()) {
      subcard.style.display = 'none';
      return;
    }
    subcard.style.display = 'block';
    serviceChip.disabled = logsChip.disabled = true;
    serviceChip.onclick = logsChip.onclick = null;
    const bridgeUp = await probeBridgeHealth();
    if (!bridgeUp) {
      statusText.textContent = 'Notifications bridge is not running. Start it locally with: node macos/notifications-bridge.js';
      serviceChip.style.display = 'flex';
      serviceChip.textContent = 'Not running';
      serviceChip.className = 'btn chip';
      logsChip.style.display = 'none';
      return;
    }
    const status = await checkServiceStatus();
    if (!status) {
      statusText.textContent = 'Notifications bridge is not yet paired. Pair this browser tab before checking status.';
      serviceChip.style.display = 'flex';
      serviceChip.textContent = 'Pair Bridge';
      serviceChip.className = 'btn chip ok';
      serviceChip.disabled = false;
      serviceChip.onclick = async function () {
        if (!getBridgeToken(true)) return;
        const verified = await checkServiceStatus();
        if (!verified) {
          await showDialog({ title: 'Bridge unavailable', message: 'Pairing was not verified. Check the local bridge is running and its origin policy permits this page.' });
          return;
        }
        initNotificationsServiceCard();
      };
      logsChip.style.display = 'none';
      return;
    }
    const isInstalled = status.engine && status.engine.installed || false;
    const isRunning = status.engine && status.engine.running || false;
    if (isInstalled && isRunning) {
      statusText.innerHTML = '<strong>Running</strong> as background service';
      serviceChip.innerHTML = '<span>Uninstall</span>';
      serviceChip.className = 'btn chip warn';
      logsChip.style.display = 'flex';
      serviceChip.disabled = false;
      serviceChip.onclick = async function () {
        const confirmed = await showDialog({
          type: 'confirm',
          title: 'Uninstall Background Service',
          message: 'Stop and uninstall the notifications engine background service?',
          okText: 'Uninstall',
          cancelText: 'Cancel',
        });
        if (!confirmed) return;
        try {
          await uninstallService();
          await showDialog({ title: 'Service Uninstalled', message: 'Background service uninstalled successfully.' });
          initNotificationsServiceCard();
        } catch (e) {
          await showDialog({ title: 'Uninstall Failed', message: e.message });
        }
      };
    } else {
      statusText.innerHTML = 'Not installed as background service';
      serviceChip.innerHTML = '<span>Install</span>';
      serviceChip.className = 'btn chip ok';
      logsChip.style.display = 'none';
      serviceChip.disabled = false;
      serviceChip.onclick = async function () {
        const confirmed = await showDialog({
          type: 'confirm',
          title: 'Install Background Service',
          message: 'Install the notifications engine as a background service (LaunchAgent)? It will start on login and monitor your notification rules.',
          okText: 'Install',
          cancelText: 'Cancel',
        });
        if (!confirmed) return;
        try {
          await installService();
          await showDialog({ title: 'Service Installed', message: 'Background service installed and started successfully.' });
          initNotificationsServiceCard();
        } catch (e) {
          await showDialog({ title: 'Install Failed', message: e.message });
        }
      };
    }
    if ((status.engine && status.engine.logPath) || (status.bridge && status.bridge.logPath)) {
      logsChip.disabled = false;
      logsChip.onclick = async function () { await showLogsModal(status); };
    }
  }

  function mountMonitoring() {
    const host = document.getElementById('monitoringSettingsHost');
    if (!host || !window.DevProxyMonitoringSettings || !window.DTP || !DTP.config) return;
    window.DevProxyMonitoringSettings.mount(host, { endpoint: DTP.config.apiPath('settings/auto-scan') });
  }

  function start() {
    initNotificationsServiceCard();
    mountMonitoring();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
