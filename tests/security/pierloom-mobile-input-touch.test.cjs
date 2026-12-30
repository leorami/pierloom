'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const STATUS = path.join(ROOT, 'status');

function currentCss() {
  const html = fs.readFileSync(path.join(STATUS, 'status.html'), 'utf8');
  const name = html.match(/common\.v230-[0-9a-f]{12}\.css/)[0];
  return fs.readFileSync(path.join(STATUS, name), 'utf8');
}

test('compact workspace inputs keep the same selector strength as the 36px desktop rule', () => {
  const css = currentCss();
  const desktop = 'body input:is([type=text],[type=search],[type=number],[type=url],[type=password],[type=email]):not([type=checkbox]),body select,body textarea:not(#aiQuery){box-sizing:border-box;min-height:var(--size-input)';
  const mobile = 'body input:is([type=text],[type=search],[type=number],[type=url],[type=password],[type=email]):not([type=checkbox]),body select,body textarea:not(#aiQuery){min-height:var(--size-touch);font-size:16px}';
  assert.match(css, new RegExp(desktop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(css, new RegExp(mobile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.equal(css.includes('body input:is([type=text],[type=search],[type=number],[type=url],[type=password],[type=email]),body select,body textarea:not(#aiQuery){min-height:var(--size-touch)'), false);
  const status = fs.readFileSync(path.join(STATUS, 'status.html'), 'utf8');
  assert.match(status, /#librarySearch \{ min-height:44px/);
});
