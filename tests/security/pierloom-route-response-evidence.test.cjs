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

test('explicit HTTP response codes preserve historical meanings without diagnosis', () => {
  const cases = [
    [100, 'localhost100 Informational. Last scan only.', 'unknown'],
    [200, 'localhost200 Success. Last scan only.', 'ok'],
    [204, 'localhost204 Success. Last scan only.', 'ok'],
    ['204', 'localhost204 Success. Last scan only.', 'ok'],
    [302, 'localhost302 Redirect. Last scan only.', 'warn'],
    [308, 'localhost308 Permanent redirect. Last scan only.', 'ok'],
    [401, 'localhost401 Client error. Last scan only.', 'warn'],
    [404, 'localhost404 Not found. Last scan only.', 'warn'],
    [502, 'localhost502 Server error. Last scan only: Reported server error on that scan', 'err']
  ];
  for (const [status, text, tone] of cases) {
    const view = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status } } } });
    assert.deepEqual(chips(view), [{ text, tone }], String(status));
    assert.doesNotMatch(view.textContent, /cause|diagnos/i, String(status));
  }
});

test('missing, malformed, transport and explicit no-response evidence stay distinct', () => {
  const missing = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: null } } } });
  assert.equal(chips(missing)[0].text, 'localhostNot reported. Last scan only.');
  assert.equal(chips(missing)[0].tone, 'unknown');
  for (const status of ['red', -1, 99, 600, 200.5, true]) {
    const view = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status } } } });
    assert.equal(chips(view)[0].text, 'localhostInvalid status. Last scan only.', String(status));
    assert.equal(chips(view)[0].tone, 'unknown', String(status));
    assert.doesNotMatch(view.textContent, /Server error|Success/, String(status));
  }
  const none = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { status: 0 } } } });
  assert.match(chips(none)[0].text, /No response recorded on that scan/);
  assert.equal(chips(none)[0].tone, 'warn');
  const transport = render(['local-proxy'], { summary: { 'local-proxy': { '/studio/': { error: 'socket refused' } } } });
  assert.match(chips(transport)[0].text, /Transport problem/);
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
    'localhost308 Permanent redirect. Last scan only.',
    'localhostNo response. Last scan only: No response recorded on that scan',
    'ngrokTransport problem. Last scan only: transport problem, distinct from an unknown reading',
    'otherNot reported. Last scan only.'
  ]);
  assert.equal(chips(view)[3].tone, 'unknown');
});

test('absent target inventory is explicit rather than an empty or green group', () => {
  const view = render([], {});
  assert.equal(view.children[0].textContent, 'Last scan only');
  assert.deepEqual(chips(view), [{ text: 'ChecksNo targets reported. Last scan only.', tone: 'unknown' }]);
  assert.doesNotMatch(view.textContent, /Server error|Success/);
});
