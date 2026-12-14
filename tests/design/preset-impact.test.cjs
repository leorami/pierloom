/* Run: node --test tests/design/preset-impact.test.cjs */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../dashboard/public/index.html'),'utf8');
function block(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);assert(start>=0&&end>start);return source.slice(start,end)}
const presets=block('      const PRESETS = {','      function setRouteDownload');
const comparison=block('      // Compare the exact values used by applyPreset;','      function syncRouteIllustration()');
const apply=block('      function applyPreset(key)','      async function post');
const names=['Name','Path','Address','Redirect','Websockets','Prefix'];
function setup(){
 const ids=Object.fromEntries(['routePreset','routeName','routeBase','routeUpstream','routeRedirect','routeWebsockets','routePrefixHeader','routePresetImpact','routePresetImpactStatus',...names.flatMap(n=>['routePresetCurrent'+n,'routePresetProposed'+n])].map(id=>[id,{value:'',checked:false,hidden:true,textContent:'',dataset:{}}]));
 const document={getElementById:id=>ids[id]};
 const api=new Function('document','routeField',presets+comparison+apply+'return {syncPresetImpact,applyPreset,PRESETS};')(document,id=>ids[id]);
 return {...api,ids};
}
test('unselected or non-own preset never displays a comparison',()=>{const h=setup();for(const key of ['','constructor','__proto__','missing']){h.ids.routePreset.value=key;h.syncPresetImpact();assert(h.ids.routePresetImpact.hidden)}});
test('all presets accurately predict the existing apply implementation without mutation',()=>{
 for(const key of Object.keys(setup().PRESETS)){
  const h=setup();h.ids.routePreset.value=key;h.ids.routeName.value='studio';h.ids.routeBase.value='/studio/';h.ids.routeUpstream.value='http://studio:5173';h.ids.routeRedirect.checked=true;h.ids.routeWebsockets.checked=true;h.ids.routePrefixHeader.checked=true;
  h.syncPresetImpact();assert(!h.ids.routePresetImpact.hidden);assert.equal(h.ids.routeName.value,'studio');assert.equal(h.ids.routeBase.value,'/studio/');assert.equal(h.ids.routeUpstream.value,'http://studio:5173');
  const proposed=names.map(n=>h.ids['routePresetProposed'+n].textContent.replace(/ \(changes\)$/,''));
  h.applyPreset(key);
  const actual=[h.ids.routeName.value,h.ids.routeBase.value,h.ids.routeUpstream.value,...['routeRedirect','routeWebsockets','routePrefixHeader'].map(n=>h.ids[n].checked?'On':'Off')];
  assert.deepEqual(proposed,actual);
  h.syncPresetImpact();assert.equal(h.ids.routePresetImpactStatus.textContent,'All six values already match this preset.');
  for(const n of names)assert.equal(h.ids['routePresetProposed'+n].dataset.change,'no');
 }
});
test('manual edits and literal values are reflected, including whitespace and flag changes',()=>{
 const h=setup();h.ids.routePreset.value='vite';h.applyPreset('vite');h.ids.routeName.value='<img onerror=alert(1)>';h.ids.routeBase.value='   ';h.ids.routeUpstream.value='';h.ids.routeWebsockets.checked=false;h.syncPresetImpact();
 assert.equal(h.ids.routePresetCurrentName.textContent,'<img onerror=alert(1)>');assert.equal(h.ids.routePresetCurrentPath.textContent,'Whitespace only');assert.equal(h.ids.routePresetCurrentAddress.textContent,'Empty');assert.equal(h.ids.routePresetCurrentWebsockets.textContent,'Off');assert.equal(h.ids.routePresetImpactStatus.textContent,'4 of 6 settings would change.');
 assert(!/innerHTML|insertAdjacentHTML|post\(|fetch\(|invalidateRouteReview\(/.test(comparison));
});
test('comparison is accessible and separate from installation authority',()=>{
 const html=block('<section class="preset-impact"','</section>');
 assert.match(html,/role="status" aria-live="polite"/);assert.match(html,/scope="col"/);assert.equal((html.match(/scope="row"/g)||[]).length,6);
 assert.match(html,/does not install a route/);assert(!/<button\b|<input\b/.test(html));assert.match(source,/syncRouteChecklist\(\);\s+syncPresetImpact\(\);/);
});
