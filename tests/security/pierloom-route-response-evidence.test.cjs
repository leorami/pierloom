'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../status/status.html'), 'utf8');
const start = source.indexOf('      function reportedCheckStatus(raw){');
const end = source.indexOf('      function severityOf(route, targets, routes){', start);
assert.ok(start >= 0 && end > start);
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
const api = new Function('document', source.slice(start, end) + 'return {reportedCheckStatus, reportedObservation, addStatusChips};')({
  createElement: () => new Element()
});
function render(targets, routes){
  const container = new Element();
  api.addStatusChips(container, '/studio/', targets, routes);
  return container;
}
function chips(view){
  return view.children.filter(child => child.className.split(' ').includes('route-check')).map(child => ({
    text: child.textContent,
    tone: (child.className.match(/route-check--(\S+)/) || [])[1]
  }));
}

const SCAN = ', from the last scan';

test('explicit HTTP response codes preserve historical meanings without diagnosis', () => {
  const cases = [
    [100, 'localhost100 Informational', 'unknown'],
    [200, 'localhost200 Success', 'ok'],
    [204, 'localhost204 Success', 'ok'],
    ['204', 'localhost204 Success', 'ok'],
    [302, 'localhost302 Redirect', 'warn'],
    [308, 'localhost308 Permanent redirect', 'ok'],
    [401, 'localhost401 Client error', 'warn'],
    [404, 'localhost404 Not found', 'warn'],
    [502, 'localhost502 Server error', 'err']
  ];
  for (const [status, text, tone] of cases) {
    const view = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status } } } });
    assert.deepEqual(chips(view), [{ text: text + SCAN, tone }], String(status));
    assert.doesNotMatch(view.textContent, /cause|diagnos/i, String(status));
  }
});

test('missing, malformed, transport and explicit no-response evidence stay distinct', () => {
  const missing = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: null } } } });
  assert.equal(chips(missing)[0].text, 'localhostNot reported' + SCAN);
  assert.equal(chips(missing)[0].tone, 'unknown');
  for (const status of ['red', -1, 99, 600, 200.5, true]) {
    const view = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status } } } });
    assert.equal(chips(view)[0].text, 'localhostInvalid status' + SCAN, String(status));
    assert.equal(chips(view)[0].tone, 'unknown', String(status));
    assert.doesNotMatch(view.textContent, /Server error|Success/, String(status));
  }
  const none = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: 0 } } } });
  assert.equal(chips(none)[0].text, 'localhostNo response' + SCAN);
  assert.equal(chips(none)[0].tone, 'warn');
  const transport = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { error: 'socket refused' } } } });
  assert.equal(chips(transport)[0].text, 'localhostCheck failed' + SCAN);
  assert.doesNotMatch(chips(transport)[0].text, /socket refused/);
  assert.equal(chips(transport)[0].tone, 'warn');
  const observed = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: 200, error: 'old diagnostic' } } } });
  assert.match(chips(observed)[0].text, /200 Success/);
  assert.doesNotMatch(chips(observed)[0].text, /old diagnostic/);
});

test('renderer exposes every target and keeps the qualified localhost name', () => {
  const view = render(['local-proxy', 'localhost', 'ngrok', 'other'], {
    summary: {
      'local-proxy': { '/studio/': { status: 308 } },
      localhost: { '/studio/': { status: 0 } },
      ngrok: { '/studio/': { error: 'offline' } }
    }
  });
  assert.equal(view.attrs.role, 'group');
  assert.equal(view.attrs['aria-label'], 'Reported checks for /studio/');
  assert.equal(view.children[0].textContent, 'Last scan only');
  assert.deepEqual(chips(view).map(chip => chip.text), [
    'localhost308 Permanent redirect',
    'localhostNo response',
    'ngrokCheck failed',
    'otherNot reported'
  ].map(text => text + SCAN));
  assert.equal(chips(view)[3].tone, 'unknown');
});

test('absent target inventory is explicit rather than an empty or green group', () => {
  const view = render([], {});
  assert.equal(view.children[0].textContent, 'Last scan only');
  assert.deepEqual(chips(view), [{ text: 'ChecksNo targets reported' + SCAN, tone: 'unknown' }]);
  assert.doesNotMatch(view.textContent, /Server error|Success/);
});

test('visible chip text says last scan once, and each chip still announces it', () => {
  const view = render(['local-proxy', 'ngrok'], {
    summary: { 'local-proxy': { '/studio/': { status: 0 } }, ngrok: { '/studio/': { error: 'offline' } } }
  });
  for (const badge of view.children.slice(1)) {
    const visible = badge.children.filter(part => part.className !== 'route-check-scan').map(part => part.textContent).join(' ');
    assert.doesNotMatch(visible, /last scan/i);
    assert.equal(badge.children.at(-1).className, 'route-check-scan');
    assert.equal(badge.children.at(-1).textContent, SCAN);
  }
  assert.match(source, /\.route-check-scan\{position:absolute;width:1px;height:1px;[^}]*clip:rect\(0,0,0,0\)/);
});
