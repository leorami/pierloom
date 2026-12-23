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
const handler=block("      document.getElementById('btnApplyPreset').onclick = () => {",'      const routeModal =');
const names=['Name','Path','Address','Redirect','Websockets','Prefix'];
function setup(){
 const ids=Object.fromEntries(['btnApplyPreset','routePreset','routeName','routeBase','routeUpstream','routeRedirect','routeWebsockets','routePrefixHeader','routePresetImpact','routePresetImpactStatus',...names.flatMap(n=>['routePresetCurrent'+n,'routePresetProposed'+n])].map(id=>[id,{value:'',checked:false,hidden:true,disabled:false,textContent:'',dataset:{}}]));
 const document={getElementById:id=>ids[id]};
 const invalidations=[];
 const api=new Function('document','routeField','invalidateRouteReview',presets+comparison+apply+handler+'let routeInstalling=false,routeInstallUncertain=false;function uncertainRouteMessage(){return "Uncertain";}return {syncPresetImpact,applyPreset,PRESETS,setInstalling:value=>{routeInstalling=value},setUncertain:value=>{routeInstallUncertain=value}};')(document,id=>ids[id],message=>invalidations.push(message));
 return {...api,ids,invalidations};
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

test('an unavailable preset cannot be applied or invalidate an existing review',()=>{
 const h=setup();h.ids.routeName.value='existing';h.ids.routeBase.value='/existing/';h.ids.routeUpstream.value='http://existing:3000';
 for(const key of ['','constructor','__proto__','missing']){
  h.ids.routePreset.value=key;h.syncPresetImpact();assert.equal(h.ids.btnApplyPreset.disabled,true);
  h.ids.btnApplyPreset.onclick();assert.deepEqual(h.invalidations,[]);assert.equal(h.ids.routeName.value,'existing');assert.equal(h.ids.routeBase.value,'/existing/');assert.equal(h.ids.routeUpstream.value,'http://existing:3000');
 }
});
test('selection enables Apply only outside installation; valid apply preserves review invalidation',()=>{
 const h=setup();h.ids.routePreset.value='vite';h.ids.routeName.value='existing';h.syncPresetImpact();assert.equal(h.ids.btnApplyPreset.disabled,false);
 h.setInstalling(true);h.syncPresetImpact();assert.equal(h.ids.btnApplyPreset.disabled,true);h.ids.btnApplyPreset.onclick();assert.deepEqual(h.invalidations,[]);assert.equal(h.ids.routeName.value,'existing');
 h.setInstalling(false);h.syncPresetImpact();assert.equal(h.ids.btnApplyPreset.disabled,false);h.ids.btnApplyPreset.onclick();assert.equal(h.ids.routeName.value,h.PRESETS.vite.name);assert.deepEqual(h.invalidations,['Preset applied. Review the connection before installing.']);
 h.setUncertain(true);h.ids.btnApplyPreset.onclick();assert.equal(h.invalidations.at(-1),'Uncertain');
 h.ids.routePreset.value='';h.syncPresetImpact();assert.equal(h.ids.btnApplyPreset.disabled,true);
});
test('Apply is disabled in initial markup until a valid preset is selected',()=>{assert.match(source,/<button id="btnApplyPreset"[^>]*\bdisabled\b/)});
