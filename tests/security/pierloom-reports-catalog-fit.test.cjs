'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../../status/reports.html'), 'utf8');

test('desktop report catalog keeps names, types, and timestamps on one readable line', () => {
  assert.match(html, /table-layout:fixed/);
  assert.match(html, /\.report-name\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/);
  assert.match(html, /td:nth-child\(2\)\{width:13%;white-space:nowrap\}/);
  assert.match(html, /\.report-utc\{display:block;color:var\(--muted\);font-size:12px;white-space:nowrap\}/);
  assert.equal(html.includes('.report-utc{display:block;color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'), false);
  assert.match(html, /button\.title = nameTd\.textContent/);
  assert.match(html, /grid-template-columns:minmax\(0,1\.85fr\) minmax\(240px,\.7fr\)/);
});

test('compact report catalog still wraps names for small screens', () => {
  assert.match(html, /@media \(max-width:560px\)\{[\s\S]*\.report-name\{white-space:normal;overflow:visible;text-overflow:unset\}/);
});
