'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../../status/login.html'), 'utf8');

test('login disclosure uses a right chevron when closed and a down chevron when open', () => {
  assert.match(html, /summary::after \{content:">"/);
  assert.match(html, /details\[open\] summary::after \{content:"v"\}/);
  assert.equal(html.includes('summary::after {content:"+"'), false);
  assert.equal(html.includes('details[open] summary::after {content:"−"}'), false);
});
