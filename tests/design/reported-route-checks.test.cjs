'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../status/status.html'), 'utf8');
const start = source.indexOf('      function reportedCheckStatus(raw){');
const end = source.indexOf('      function applyFilter(routeGroups, filterValue, targets, routes){', start);
assert(start >= 0 && end > start);
class Element {
  constructor(){
    this.children = []; this.className = ''; this.attrs = {}; this._text = '';
    this.classList = { add: name => { if (!this.className.split(' ').includes(name)) this.className += ' ' + name; } };
  }
  set textContent(value){ this._text = String(value); this.children = []; }
  get textContent(){ return this._text + this.children.map(child => child.textContent).join(''); }
  setAttribute(name, value){ this.attrs[name] = value; }
  appendChild(child){ this.children.push(child); return child; }
  append(...children){ children.forEach(child => this.appendChild(child)); }
}
const api = new Function('document', source.slice(start, end) + 'return {addStatusChips, severityOf};')({
  createElement: () => new Element()
});
function render(targets, routes){
  const container = new Element();
  api.addStatusChips(container, '/studio/', targets, routes);
  return container;
}
test('reported responses stay distinct from missing evidence', () => {
  const view = render(['local-proxy', 'ngrok', 'other'], {
    summary: {
      'local-proxy': { '/studio/': { status: 200 } },
      ngrok: { '/studio/': { status: 308 } },
      other: { '/studio/': { status: 0 } }
    }
  });
  assert.equal(view.attrs.role, 'group');
  assert.match(view.attrs['aria-label'], /Reported checks for \/studio\//);
  assert.match(view.textContent, /localhost200 Success/);
  assert.match(view.textContent, /ngrok308 Permanent redirect/);
  assert.match(view.textContent, /otherNo response/);
  assert.equal(api.severityOf('/studio/', ['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: 308 } } } }), 'ok');
  assert.equal(api.severityOf('/studio/', ['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: 502 } } } }), 'err');
  assert.equal(api.severityOf('/missing/', ['local-proxy'], { summary: {} }), 'warn');
});
test('absent targets and unreported statuses are not server errors', () => {
  const empty = render([], { summary: {} });
  assert.match(empty.textContent, /No targets reported/);
  const missing = render(['local-proxy'], { summary: { 'local-proxy': {} } });
  assert.match(missing.textContent, /Not reported/);
  assert.doesNotMatch(missing.textContent, /Server error/);
  assert.equal(api.severityOf('/studio/', ['local-proxy'], { summary: { 'local-proxy': { '/studio/': {} } } }), 'warn');
});
