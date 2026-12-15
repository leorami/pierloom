'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../../status/status.html'),'utf8');
const start = source.indexOf('      function routeFilterTerms(');
const end = source.indexOf('      function applicationRouteMatches(',start);
assert.ok(start >= 0 && end > start);
const api = new Function('Event',source.slice(start,end)+'return {routeFilterTerms, applicationFilterSummary, bindRouteInventoryFilter}')(class TestEvent {constructor(type,options){this.type=type;this.bubbles=options.bubbles}});

test('separator-only input is unfiltered and alternatives are normalized',()=>{
  assert.deepEqual(api.routeFilterTerms(' ,  , '),[]);
  assert.deepEqual(api.routeFilterTerms(' /API, ERR  ngrok:200 '),['/api','err','ngrok:200']);
});
test('counts distinguish grouped applications from matching individual routes',()=>{
  assert.equal(api.applicationFilterSummary(2,3,[],1,4),'2 of 3 grouped applications');
  assert.equal(api.applicationFilterSummary(0,3,['502'],1,2),'0 of 3 grouped applications · 1 matching infrastructure route · 2 matching ungrouped routes');
  assert.match(api.applicationFilterSummary(0,3,['missing'],0,0),/No application or route matches.*Clear the filter/);
});
test('clear uses the existing input pipeline, restores focus and disables when empty',()=>{
  const listeners={}; let focused=false, calls=0;
  const input={value:'',addEventListener(n,f){listeners[n]=f},focus(){focused=true},dispatchEvent(event){assert.equal(event.bubbles,true);listeners[event.type]({target:this})}};
  const clear={disabled:false,addEventListener(n,f){listeners[n]=f}};
  const prefs={filter:'err'};
  api.bindRouteInventoryFilter(input,clear,prefs,()=>calls++);
  assert.equal(input.value,'err');assert.equal(clear.disabled,false);
  listeners.click();assert.equal(input.value,'');assert.equal(prefs.filter,'');assert.equal(focused,true);assert.equal(clear.disabled,true);assert.equal(calls,1);
  input.value='502';listeners.input({target:input});assert.equal(prefs.filter,'502');assert.equal(clear.disabled,false);assert.equal(calls,2);
});
test('real inventory retains historical evidence and accessible filter description',()=>{
  assert.match(source,/aria-describedby="routeFilterHelp applicationEvidence"/);
  assert.match(source,/applicationFilterSummary\(shown, projected\.cards\.length, filterParts, infraHits\.length, ungroupedHits\.length\)/);
  assert.match(source,/Last scan only; not live health\./);
  assert.match(source,/bindRouteInventoryFilter\(filterEl, document\.getElementById\('clearRouteFilter'\), preferences, debounced\)/);
});