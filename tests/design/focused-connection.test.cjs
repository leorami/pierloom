/* Run: node --test tests/design/focused-connection.test.cjs */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../dashboard/public/index.html'),'utf8');
const slice=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert(start>=0&&end>start);return source.slice(start,end)};
const required=slice('<div class="modal-grid route-required-grid">','<details class="route-advanced"');
const options=slice('<details class="route-advanced"','<section class="draft-path-evidence"');
const consent=slice('<section class="route-authorization input-group"','<div class="modal-footer"');
test('required details remain visible before optional settings',()=>{
 for(const id of ['routeName','routeBase','routeUpstream'])assert(required.includes('id="'+id+'"'));
 assert(!/<details\b/.test(required));
 assert.match(options,/<details class="route-advanced" id="routeAdvanced">/);
 assert.match(options,/<summary>Optional presets and routing settings<span class="route-option-summary"/);
 for(const id of ['routePreset','btnApplyPreset','routeRedirect','routeWebsockets','routePrefixHeader'])assert(options.includes('id="'+id+'"'));
 for(const id of ['routeRedirect','routeWebsockets','routePrefixHeader'])assert.match(options,new RegExp('id="'+id+'" checked'));
 assert(!options.includes('id="routeInstall"'));
});
test('preset replacement consequence is explicitly associated with its button',()=>{
 assert.match(options,/<button id="btnApplyPreset" type="button" aria-describedby="routePresetWarning" disabled>/);
 assert.match(options,/id="routePresetWarning">Applying a preset replaces the current draft name, path, service address and routing options/);
});
test('installation authorization remains visible and initially disabled after review evidence',()=>{
 assert(source.indexOf('<section class="route-authorization input-group"')>source.indexOf('<details id="routePreviewEvidence"'));
 assert.match(consent,/aria-labelledby="routeAuthorizationTitle"/);
 assert.match(consent,/A successful connection review is required/);
 assert.match(consent,/type="checkbox" id="routeInstall" disabled aria-describedby="routeReviewMessage"/);
 assert.match(consent,/may expose it through the existing tunnel/);
 assert(!/<details\b/.test(consent));
 for(const id of ['routeName','routeBase','routeUpstream','routePreset','btnApplyPreset','routeRedirect','routeWebsockets','routePrefixHeader','routeInstall'])assert.equal(source.split('id="'+id+'"').length,2);
});
test('native disclosure and accessible controls retain responsive and forced-colors support',()=>{
 assert.match(source,/@media\(max-width:600px\)\{#routeModal \.route-required-grid,#routeModal \.route-advanced-body\{grid-template-columns:minmax\(0,1fr\)\}\}/);
 assert.match(source,/@media\(forced-colors:active\)\{#routeModal \.route-advanced,#routeModal \.route-authorization\{border-color:CanvasText\}\}/);
 assert.match(source,/querySelectorAll\('button, input, select, textarea, a\[href\], summary,/);
 assert.match(source,/!el.disabled && el.getClientRects\(\).length > 0/);
});


test('collapsed routing disclosure exposes all three actual default option values with textual states',()=>{
 const summary=slice('<summary>Optional presets and routing settings','</summary>');
 for(const id of ['Redirect','Websockets','Prefix'])assert.match(summary,new RegExp('id="routeOption'+id+'Value">On<'));
 assert(!/<button\b|<input\b|<a\b/.test(summary));
 assert.match(source,/route-option-summary span\[data-enabled="false"\]\{border-style:dashed\}/);
 assert.match(source,/@media\(forced-colors:active\)\{#routeModal \.route-option-summary span\{border-color:CanvasText/);
});
test('summary mirrors the exact draft payload in all eight combinations without editing it or activating review',()=>{
 const collect=slice('      function collectRoutePayload(','      function scrollToCreateRouteIfNeeded(');
 const sync=slice('      function syncRouteOptionSummary()','      function syncRouteIllustration()');
 const ids=Object.fromEntries(['routeName','routeBase','routeUpstream','routeRedirect','routeWebsockets','routePrefixHeader','routeOptionSummary','routeOptionRedirect','routeOptionRedirectValue','routeOptionWebsockets','routeOptionWebsocketsValue','routeOptionPrefix','routeOptionPrefixValue'].map(id=>[id,{value:'',checked:false,dataset:{},textContent:''}]));
 const api=new Function('document','routeField',collect+sync+'return {collectRoutePayload,syncRouteOptionSummary}')( {getElementById:id=>ids[id]},id=>ids[id]);
 for(let mask=0;mask<8;mask++){
  for(const [i,id] of ['routeRedirect','routeWebsockets','routePrefixHeader'].entries())ids[id].checked=!!(mask&(1<<i));
  const before=JSON.stringify(api.collectRoutePayload(false));api.syncRouteOptionSummary();assert.equal(JSON.stringify(api.collectRoutePayload(false)),before);
  for(const [i,id] of ['Redirect','Websockets','Prefix'].entries()){const enabled=!!(mask&(1<<i));assert.equal(ids['routeOption'+id].dataset.enabled,String(enabled));assert.equal(ids['routeOption'+id+'Value'].textContent,enabled?'On':'Off');}
 }
 assert(!/post\(|fetch\(|\.click\(|invalidateRouteReview\(/.test(sync));
 assert.match(source,/syncPresetImpact\(\);\s+syncRouteOptionSummary\(\);/);
});
