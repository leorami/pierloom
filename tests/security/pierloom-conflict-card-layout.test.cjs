'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../../status/status.html'), 'utf8');

test('Route Conflicts title stays on one line and open detail uses the full card width', () => {
  assert.match(html, /#conflictCardTitle\{[^}]*white-space:nowrap/);
  assert.match(html, /#conflictCard \.header-main\{flex:1 1 220px;min-width:0\}/);
  assert.match(html, /#conflictCard \.card-subtitle\{display:block\}/);
  assert.match(html, /#conflictDetail\[open\]\{flex:1 1 100%;min-width:0\}/);
});
