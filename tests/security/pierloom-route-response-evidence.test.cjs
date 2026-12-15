'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../../status/status.html'),'utf8');
const start = source.indexOf('      function reportedRouteResponse(');
const end = source.indexOf('      function severityOf(',start);
assert.ok(start >= 0 && end > start);
function setup() {
  const element = () => ({children:[],classes:[],attrs:{},textContent:'',classList:{add(...names){this.owner.classes.push(...names)}},setAttribute(k,v){this.attrs[k]=v},appendChild(el){this.children.push(el)}});
  const create = () => { const el=element();el.classList.owner=el;return el; };
  const chip = (label,tone,tip) => {const el=create();el.textContent=label;el.tone=tone;el.tip=tip;return el};
  const api = new Function('document','chip',source.slice(start,end)+'return {reportedRouteResponse,addStatusChips}')({createElement:create},chip);
  return {...api,container:create()};
}
test('explicit HTTP response codes preserve historical meanings without diagnosis',()=>{
  const {reportedRouteResponse:r}=setup();
  for(const [code,text,tone] of [[100,'100 Informational','unknown'],[200,'200 Success','ok'],[204,'204 Success','ok'],[302,'302 Redirect','warn'],[308,'308 Permanent redirect','ok'],[401,'401 Client error','warn'],[404,'404 Not found','warn'],[502,'502 Server error','err']]) assert.deepEqual(r({status:code}),{text,tone});
});
test('missing, malformed, transport and explicit no-response evidence stay distinct',()=>{
  const {reportedRouteResponse:r}=setup();
  for(const input of [undefined,null,{}, {status:null}]) assert.deepEqual(r(input),{text:'Not reported',tone:'unknown'});
  for(const status of ['200','0',-1,99,600,NaN,200.5,true]) assert.deepEqual(r({status}),{text:'Invalid status',tone:'unknown'});
  assert.deepEqual(r({status:0}),{text:'No response recorded',tone:'warn'});
  assert.deepEqual(r({error:'socket refused'}),{text:'Transport problem',tone:'warn'});
  assert.deepEqual(r({status:200,error:'old diagnostic'}),{text:'200 Success',tone:'ok'});
});
test('renderer exposes every target and distinguishes local proxy from localhost',()=>{
  const {container,addStatusChips}=setup();
  addStatusChips(container,'/studio/',['local-proxy','localhost','ngrok','other'],{summary:{'local-proxy':{'/studio/':{status:308}},localhost:{'/studio/':{status:0}},ngrok:{'/studio/':{error:'offline'}}}});
  assert.equal(container.attrs.role,'group');assert.equal(container.attrs['aria-label'],'Last scan checks for /studio/');
  assert.deepEqual(container.children.map(el=>el.textContent),['Last scan only','Local proxy: 308 Permanent redirect','localhost: No response recorded','ngrok: Transport problem','other: Not reported']);
  assert.ok(container.children[4].classes.includes('route-check--unknown'));
  assert.equal(container.children[4].tone,'');
});
test('absent target inventory is explicit rather than an empty or green group',()=>{
  const {container,addStatusChips}=setup();addStatusChips(container,'/studio/',[],{});
  assert.deepEqual(container.children.map(el=>el.textContent),['Last scan only','Checks: No targets reported']);
  assert.ok(container.children[1].classes.includes('route-check--unknown'));
});
