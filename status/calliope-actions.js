/**
 * Calliope's fix cards: the exact change, one Approve button, and Undo.
 * Shared by the Applications, Health, Reports and Routes pages.
 * Approval tickets stay in memory: they are never written to storage or chat.
 */
(function (global) {
  'use strict';

  var STYLE = [
    '.calliope-actions{display:grid;gap:10px;margin-top:10px;min-width:0}',
    '.calliope-fix{border:1px solid var(--border,#8884);border-radius:12px;padding:10px 12px;min-width:0;background:var(--chip,transparent)}',
    '.calliope-fix p{margin:0 0 8px;overflow-wrap:anywhere}',
    '.calliope-fix-title{font-weight:600}',
    '.calliope-fix-note{font-size:12px;color:var(--muted,inherit)}',
    '.calliope-fix pre{margin:6px 0 8px;max-height:220px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}',
    '.calliope-fix summary{cursor:pointer;min-height:32px;display:flex;align-items:center;gap:6px}',
    '.calliope-fix button{min-height:32px;margin-right:8px}',
    '@media (max-width:899px){.calliope-fix button,.calliope-fix summary{min-height:44px}}',
    '.calliope-fix-status:empty{display:none}',
    '.ai-pre{white-space:pre-wrap}'
  ].join('\n');

  function ensureStyle() {
    var doc = global.document;
    if (!doc || doc.getElementById('calliopeActionsStyle')) return;
    var style = doc.createElement('style');
    style.id = 'calliopeActionsStyle';
    style.textContent = STYLE;
    (doc.head || doc.documentElement).appendChild(style);
  }

  function el(tag, className, text) {
    var node = global.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label) {
    var node = el('button', 'btn', label);
    node.type = 'button';
    return node;
  }

  function endpoint(path) {
    var config = global.DTP && global.DTP.config;
    return config && typeof config.apiPath === 'function' ? config.apiPath(path) : '/devproxy/api/' + path;
  }

  function send(path, body) {
    return global.fetch(endpoint(path), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return null; }).then(function (data) {
        if (data && typeof data.message === 'string') return data;
        if (response.status === 401 || response.status === 403) {
          return { ok: false, message: 'Please sign in to Pierloom again. Nothing was changed.' };
        }
        return { ok: false, message: 'I did not get a usable answer, so I cannot say what happened. Ask me to check the route.' };
      });
    }, function () {
      return { ok: false, message: 'I could not reach Pierloom, so I cannot say what happened. Ask me to check the route.' };
    });
  }

  function undoButton(fixId, card, status) {
    var undo = button('Undo');
    undo.addEventListener('click', function () {
      undo.disabled = true;
      status.textContent = 'Undoing…';
      send('ai/undo-fix', { fixId: fixId }).then(function (result) {
        status.textContent = result.message;
        if (result.ok) undo.remove();
        else undo.disabled = false;
      });
    });
    card.appendChild(undo);
  }

  function proposalCard(proposal) {
    var card = el('section', 'calliope-fix');
    card.setAttribute('aria-label', 'Proposed fix for ' + proposal.route);
    card.appendChild(el('p', 'calliope-fix-title', proposal.title));
    if (proposal.recognized) {
      card.appendChild(el('p', 'calliope-fix-note',
        'I have fixed this before: ' + proposal.recognized.symptom + '. The same fix worked.'));
    }
    var details = el('details');
    details.open = true;
    details.appendChild(el('summary', '', 'Exact change'));
    details.appendChild(el('pre', '', (proposal.changes || []).join('\n')));
    card.appendChild(details);
    card.appendChild(el('p', 'calliope-fix-note', 'Undo: ' + proposal.undo));
    var status = el('p', 'calliope-fix-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    var approve = button('Approve fix');
    approve.classList.add('primary');
    approve.addEventListener('click', function () {
      approve.disabled = true;
      status.textContent = 'Applying…';
      send('ai/apply-fix', { id: proposal.id, ticket: proposal.ticket }).then(function (result) {
        status.textContent = result.message;
        // The ticket is still unused only when the helper was not running.
        if (result.code === 'RELOAD_WORKER_NOT_RUNNING') { approve.disabled = false; return; }
        approve.remove();
        if (result.ok && result.canUndo) undoButton(result.fixId, card, status);
      });
    });
    card.appendChild(approve);
    card.appendChild(status);
    return card;
  }

  function fixCard(fix) {
    var card = el('section', 'calliope-fix');
    card.setAttribute('aria-label', 'Applied fix for ' + fix.route);
    card.appendChild(el('p', 'calliope-fix-title', fix.title));
    card.appendChild(el('p', 'calliope-fix-note', fix.route + ', applied ' + String(fix.appliedAt).slice(0, 16).replace('T', ' ') + ' UTC'));
    var status = el('p', 'calliope-fix-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    undoButton(fix.fixId, card, status);
    card.appendChild(status);
    return card;
  }

  /** A node holding the answer's approve and undo controls, or null. */
  function node(data) {
    var proposals = data && Array.isArray(data.proposals) ? data.proposals.slice(0, 4) : [];
    var fixes = data && Array.isArray(data.fixes) ? data.fixes.slice(0, 3) : [];
    if (!proposals.length && !fixes.length) return null;
    ensureStyle();
    var root = el('div', 'calliope-actions');
    proposals.forEach(function (proposal) { root.appendChild(proposalCard(proposal)); });
    fixes.forEach(function (fix) { root.appendChild(fixCard(fix)); });
    return root;
  }

  ensureStyle();
  global.CalliopeActions = Object.freeze({ node: node, send: send });
})(typeof window !== 'undefined' ? window : globalThis);
