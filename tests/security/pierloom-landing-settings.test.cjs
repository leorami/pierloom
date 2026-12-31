'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const landing = fs.readFileSync(path.join(__dirname, '../../status/index.html'), 'utf8');
const login = fs.readFileSync(path.join(__dirname, '../../status/login.html'), 'utf8');

test('public landing sends configuration seekers to Settings instead of the retired dashboard', () => {
  assert.match(landing, /<h3>Settings<\/h3>/);
  assert.match(landing, /href="\/admin\/login\?redirect=\/status\/settings\.html"/);
  assert.match(landing, /Open settings/);
  assert.equal(landing.includes('Routes &amp; configuration'), false);
  assert.equal(landing.includes('redirect=/dashboard/'), false);
});

test('login subtitle names the four workspace destinations', () => {
  assert.match(login, /Sign in to access your applications, health, reports and settings\./);
  assert.equal(login.includes('applications, routes and reports'), false);
});
