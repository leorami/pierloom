'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '../..');
const STATUS = path.join(ROOT, 'status');
const pages = ['status.html', 'health.html', 'reports.html', 'settings.html'].map((name) =>
  fs.readFileSync(path.join(STATUS, name), 'utf8')
);

function currentSharedJs() {
  const html = pages[0];
  const name = html.match(/common\.v230-[0-9a-f]{12}\.js/)[0];
  const bytes = fs.readFileSync(path.join(STATUS, name));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 12), name.slice('common.v230-'.length, -3));
  return { name, source: bytes.toString('utf8') };
}

test('shared header tools carry visible labels beside their icons', () => {
  const { source } = currentSharedJs();
  assert.match(source, /id="reloadConfigs"[^>]*>'\+workspaceIcon\('refresh'\)\+'<span class="header-tool-label">Refresh<\/span>/);
  assert.match(source, /<span class="header-tool-label">Light mode<\/span>/);
  assert.match(source, /<span class="header-tool-label">Calliope<\/span>/);
  assert.match(source, /label\.textContent = nextLabel/);
  assert.match(source, /'Dark mode'/);
});

test('wider windows show header tool labels and compact windows keep icon-only tools', () => {
  const css = fs.readFileSync(path.join(STATUS, 'mobile-workspace.css'), 'utf8');
  assert.match(css, /body > header\.workspace-header \.header-actions :is\(#reloadConfigs, #themeToggle, #calliopeOpen\):not\(\[hidden\]\) \{\n    width: auto;/);
  assert.match(css, /body > header\.workspace-header \.header-tool-label \{ display: none; \}/);
  const surfaces = fs.readFileSync(path.join(STATUS, 'workspace-surfaces.css'), 'utf8');
  assert.match(surfaces, /#canvasTrigger :is\(#canvasCurrent,\.canvas-chevron\) \{ display: none; \}/);
});

test('workspace pages load the labeled header assets', () => {
  const { name } = currentSharedJs();
  for (const html of pages) {
    assert.match(html, new RegExp(name.replace('.', '\\.')));
    assert.match(html, /mobile-workspace\.css\?v=5/);
    assert.match(html, /workspace-surfaces\.css\?v=7/);
    assert.equal(html.includes('common.v230-bd118ca65eba.js'), false);
  }
});
