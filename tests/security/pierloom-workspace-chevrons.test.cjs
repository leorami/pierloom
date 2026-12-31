'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '../../status/workspace-surfaces.css'), 'utf8');
const pages = ['status.html', 'health.html', 'reports.html', 'settings.html'].map((name) =>
  fs.readFileSync(path.join(__dirname, '../../status', name), 'utf8')
);

test('workspace disclosures use a right chevron when closed and a down chevron when open', () => {
  assert.match(css, /#profileTools > summary \.disclosure-indicator \{ margin-inline-start: auto; transform: rotate\(-90deg\); \}/);
  assert.match(css, /#profileTools\[open\] > summary \.disclosure-indicator \{ transform: none; \}/);
  assert.match(css, /#canvasTrigger \.canvas-chevron \{ transform:rotate\(-90deg\); \}/);
  assert.match(css, /#canvasTrigger\[aria-expanded="true"\] \.canvas-chevron \{ transform:none; \}/);
  assert.match(css, /content: ">";/);
  assert.match(css, /content: "v";/);
  assert.equal(css.includes('rotate(180deg)'), false);
});

test('workspace pages load the updated disclosure stylesheet', () => {
  for (const html of pages) {
    assert.match(html, /workspace-surfaces\.css\?v=7/);
    assert.equal(html.includes('workspace-surfaces.css?v=6'), false);
  }
});
