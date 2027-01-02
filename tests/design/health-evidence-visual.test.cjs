/* Run: node --test tests/design/health-evidence-visual.test.cjs
 * Actual Health generation logic with an inert DOM and synthetic read receipts.
 * No real network or application data.
 */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../status/health.html'),'utf8');
const start=source.indexOf('      let healthGeneration = 0;');
const end=source.indexOf('      try{ if (window.DTP && DTP.attachCalliope)',start);
assert(start>=0&&end>start,'actual Health renderer required');
const states=['pending','available','partial','unavailable'];
const cards=['health-observation-card','routes-report-card','status-snapshot-card'];
const fields=['observed-health','observed-at','report-available','scan-time','scan-freshness','scan-conflicts','targets','ngrok-url','status-report-time','status-freshness','status-source','status-json','routes-json','health-read-summary','system-health'];
function setup(read){
  const node=()=>({dataset:{},textContent:'',className:'',removeAttribute(key){delete this[key]}});
  const ids=Object.fromEntries([...cards,...fields].map(id=>[id,node()]));
  const main=node();
  const document={getElementById:id=>ids[id],querySelector:q=>q==='main'?main:null};
  const fetch=async url=>{const value=await read(url);return {ok:value!==undefined,status:value===undefined?503:200,json:async()=>value}};
  const refresh=new Function('document','fetch',source.slice(start,end)+'return refreshHealth;')(document,fetch);
  return {ids,main,refresh,lanes:()=>cards.map(id=>ids[id].dataset.evidenceState)};
}
const now=()=>new Date(Date.now()-120000).toISOString();
function fixture(options={}){
  const time=now();
  return {'/health.json':{status:options.proxy||'ok'},'/status.json':{ngrok:'https://studio.example.invalid',...(options.partial?{}:{generatedAt:time})},'/routes.json':{generatedAt:time,nginxConflicts:{totalConflicts:2},summary:{local:{},ngrok:{}}}};
}
test('all three headings keep a decorative Solar icon and no evidence-state chips',()=>{
  const headings=Array.from(source.matchAll(/<div class="evidence-heading card-heading">.*?<\/svg><\/span><div class="evidence-heading-copy card-heading-copy"><h2 id="([^"]+)">[^<]+<\/h2>(.*?)<\/div><\/div>/g));
  assert.equal(headings.length,3);
  assert.deepEqual(headings.map(x=>x[1]),['health-observation-title','routes-report-title','status-snapshot-title']);
  for(const h of headings){
    assert.match(h[0],/aria-hidden="true"/);assert.match(h[0],/focusable="false"/);
    assert.match(h[0],/workspace-solar\.svg\?v=2#/);
    assert.doesNotMatch(h[2],/evidence-state-label|Evidence available|Reading evidence|Evidence incomplete|Evidence unavailable/);
  }
  assert.doesNotMatch(source,/Evidence available/);
  assert.match(source,/@media\(forced-colors:active\)\{body\[data-page="health"\] \.evidence-role-icon\{display:none\}/);
});
test('pending and partial evidence follow independent lanes',async()=>{
  const data=fixture({partial:true});const h=setup(url=>data[url]);const work=h.refresh();
  assert.deepEqual(h.lanes(),['pending','pending','pending']);await work;
  assert.deepEqual(h.lanes(),['available','available','partial']);
  assert.equal(h.ids['status-report-time'].textContent,'Unknown');assert.equal(h.ids['status-freshness'].textContent,'Unknown');assert.equal(h.main.dataset.healthState,'partial');
  assert.equal(h.ids['system-health'].dataset.systemHealth,'conflict');
});
test('available evidence does not mean healthy proxy',async()=>{
  const data=fixture({proxy:'unavailable'});const h=setup(url=>data[url]);await h.refresh();
  assert.deepEqual(h.lanes(),['available','available','available']);assert.equal(h.main.dataset.healthState,'complete');
  assert.equal(h.ids['observed-health'].textContent,'Proxy not ok');assert.equal(h.ids['observed-health'].className,'value err');
  assert.match(h.ids['health-read-summary'].textContent,/not a health verdict/);
});
test('unavailable sources stay unavailable without false success',async()=>{
  const h=setup(()=>undefined);await h.refresh();
  assert.deepEqual(h.lanes(),['unavailable','unavailable','unavailable']);
  assert.equal(h.ids['observed-health'].textContent,'Unavailable');assert.equal(h.main.dataset.healthState,'unavailable');
});
test('the report writer and Health name the same warning field',()=>{
  const writer=fs.readFileSync(path.join(__dirname,'../../test/scanApps.js'),'utf8');
  assert.match(writer,/nginxWarnings: routes\.conflictWarnings/);
  assert.match(source,/doc\.nginxWarnings/);
});
test('system health keeps healthy, partial, unknown, conflict, and reported error distinct',async()=>{
  const time=now();
  const healthy={'/health.json':{status:'ok'},'/status.json':{ngrok:'https://studio.example.invalid',generatedAt:time},'/routes.json':{generatedAt:time,nginxConflicts:{totalConflicts:0},summary:{local:{},ngrok:{}}}};
  const h=setup(url=>healthy[url]);await h.refresh();
  assert.equal(h.ids['system-health'].dataset.systemHealth,'healthy');
  assert.equal(h.ids['scan-conflicts'].textContent,'0 reported on that scan');
  // test/scanApps.js writes nginxWarnings; conflictWarnings stays accepted.
  const warning='Route /studio/: NEW CONFLICT - a.conf wins (first config) over b.conf';
  for(const field of ['nginxWarnings','conflictWarnings']){
    const uncounted={'/health.json':{status:'ok'},'/status.json':{ngrok:'https://studio.example.invalid',generatedAt:time},'/routes.json':{generatedAt:time,nginxConflicts:{},[field]:[warning],summary:{local:{},ngrok:{}}}};
    const w=setup(url=>uncounted[url]);await w.refresh();
    assert.equal(w.ids['system-health'].dataset.systemHealth,'conflict',field);
    assert.equal(w.ids['scan-conflicts'].textContent,'Route conflicts detected',field);
    assert.deepEqual(w.lanes(),['available','available','available'],field);
  }
  const broken={'/health.json':{status:'unavailable'},'/status.json':{ngrok:'https://studio.example.invalid',generatedAt:time},'/routes.json':{generatedAt:time,nginxConflicts:{totalConflicts:0},summary:{local:{},ngrok:{}}}};
  const e=setup(url=>broken[url]);await e.refresh();
  assert.equal(e.ids['system-health'].dataset.systemHealth,'error');
  assert.equal(e.main.dataset.healthState,'complete');
  const quiet={'/health.json':{status:'ok'},'/status.json':{ngrok:'https://studio.example.invalid'},'/routes.json':{nginxConflicts:{totalConflicts:0},summary:{local:{},ngrok:{}}}};
  const p=setup(url=>quiet[url]);await p.refresh();
  assert.equal(p.ids['system-health'].dataset.systemHealth,'partial');
  assert.equal(p.ids['scan-time'].textContent,'Unknown');
  assert.doesNotMatch(p.ids['scan-conflicts'].className, /\bok\b/);
  const missing=setup(()=>undefined);await missing.refresh();
  assert.equal(missing.ids['system-health'].dataset.systemHealth,'unknown');
});
test('a year-old status snapshot is marked older without changing scan freshness grammar',async()=>{
  const time=now();
  const data={'/health.json':{status:'ok'},'/status.json':{ngrok:'https://studio.example.invalid',generatedAt:'2026-01-07T23:21:31.927Z'},'/routes.json':{generatedAt:time,nginxConflicts:{totalConflicts:0},summary:{local:{}}}};
  const h=setup(url=>data[url]);await h.refresh();
  assert.equal(h.ids['status-freshness'].textContent,'Older snapshot');
  assert.equal(h.ids['scan-freshness'].textContent,'Recent scan');
  assert.match(source,/Saved Status JSON/);
  assert.doesNotMatch(source,/Latest Status JSON/);
  assert.match(source,/Saved Routes JSON/);
  assert.doesNotMatch(source,/Latest Routes JSON/);
  assert.match(source,/aria-labelledby="status-json-title"/);
  assert.match(source,/aria-describedby="status-json-desc"/);
  assert.match(source,/aria-labelledby="routes-json-title"/);
  assert.match(source,/aria-describedby="routes-json-desc"/);
});
test('late earlier generation cannot overwrite newer evidence',async()=>{
  const data=fixture();const waits=[];let old=true;
  const h=setup(url=>old?new Promise(resolve=>waits.push(resolve)):data[url]);
  const first=h.refresh();assert.equal(waits.length,3);old=false;await h.refresh();
  waits.forEach(resolve=>resolve(undefined));const result=await first;
  assert.equal(result.stale,true);assert.deepEqual(h.lanes(),['available','available','available']);
});
