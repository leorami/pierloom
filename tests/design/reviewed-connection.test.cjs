/* Run: node --test tests/design/reviewed-connection.test.cjs */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../dashboard/public/index.html'),'utf8');
function block(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);assert(start>=0&&end>start);return source.slice(start,end)}
const collect=block('      function collectRoutePayload(','      function scrollToCreateRouteIfNeeded(');
const review=block('      // Route creator — review is a UI intent boundary','      function uncertainRouteMessage()');
const handler=block("      document.getElementById('btnPreviewRoute').onclick", "      document.getElementById('btnCreateRoute').onclick");
function setup(respond){
 const ids=Object.fromEntries(['routeName','routeBase','routeUpstream','routeRedirect','routeWebsockets','routePrefixHeader','routeDraft-path','routeDraft-upstream','routeInstall','btnCreateRoute','btnPreviewRoute','routeReviewMessage','routePreviewText','routePreviewEvidence','routeReviewedSummary','routeReviewedPath','routeReviewedUpstream','routeSubmittedPathRow','routeSubmittedPath','routeSubmittedUpstreamRow','routeSubmittedUpstream','routeActionState','routeActionStateTitle','routeActionStateDetail','routeAuthorizationJump'].map(id=>[id,{value:'',textContent:'',dataset:{},checked:false,disabled:false,hidden:true,open:false}]));
 ids.routeName.value='studio';ids.routeBase.value='/studio';ids.routeUpstream.value='http://studio-web:5173/';
 let focused=null;
 ids.routeInstall.focus=()=>{focused='routeInstall'};
 const calls=[];
 const post=async (name,payload)=>{calls.push({name,payload});return respond(payload)};
 const api=new Function('document','setRouteDownload','post','let routeModalOpen=false;\nconst uncertainRouteMessage=()=> "Uncertain";\n'+collect+review+handler+'return {syncRouteReview,invalidateRouteReview,focusRouteAuthorization,open(){routeModalOpen=true},close(){routeModalOpen=false},uncertain(){routeInstallUncertain=true},installing(){routeInstalling=true}}')({getElementById:id=>ids[id]},()=>{},post);
 return {...api,ids,calls,focused:()=>focused,preview:()=>ids.btnPreviewRoute.onclick()};
}
const receipt={ok:true,installed:null,config:'location /studio/ {}',basePath:'/studio/',upstream:'http://studio-web:5173'};
test('confirmed preview displays returned and submitted differences without installing',async()=>{
 const h=setup(()=>receipt);h.syncRouteReview();assert(h.ids.routeReviewedSummary.hidden);await h.preview();
 assert.equal(h.calls.length,1);assert.equal(h.calls[0].name,'apps/create-route');assert.equal(h.calls[0].payload.options.install,false);
 assert(!h.ids.routeReviewedSummary.hidden);assert.equal(h.ids.routeReviewedPath.textContent,'/studio/');assert.equal(h.ids.routeSubmittedPath.textContent,'/studio');
 assert.equal(h.ids.routeReviewedUpstream.textContent,'http://studio-web:5173');assert.equal(h.ids.routeSubmittedUpstream.textContent,'http://studio-web:5173/');
 assert(!h.ids.routeSubmittedPathRow.hidden);assert(!h.ids.routeSubmittedUpstreamRow.hidden);
 assert.match(h.ids.routeReviewMessage.textContent,/Both returned values differ/);
 assert(!h.ids.routeInstall.disabled);assert(!h.ids.routeInstall.checked);assert(h.ids.btnCreateRoute.disabled);
 assert.equal(h.ids.routeBase.value,'/studio');assert.equal(h.ids.routeUpstream.value,'http://studio-web:5173/');
});
test('equal values omit submitted duplicates; raw configuration evidence remains',async()=>{
 const h=setup(p=>({...receipt,basePath:p.basePath,upstream:p.upstream}));await h.preview();
 assert(h.ids.routeSubmittedPathRow.hidden);assert(h.ids.routeSubmittedUpstreamRow.hidden);assert.equal(h.ids.routeSubmittedPath.textContent,'');
 assert.match(h.ids.routeReviewMessage.textContent,/Returned path and service address match the submitted values/);
 assert(!h.ids.routePreviewEvidence.hidden);assert.match(h.ids.routePreviewText.textContent,/location \/studio\/ \{\}/);
});
test('edit invalidation clears every prior reviewed value and consent',async()=>{
 const h=setup(()=>receipt);await h.preview();h.ids.routeInstall.checked=true;h.syncRouteReview();assert(!h.ids.btnCreateRoute.disabled);
 h.ids.routeBase.value='/other/';h.invalidateRouteReview('Changed');
 assert(h.ids.routeReviewedSummary.hidden);assert(h.ids.routeInstall.disabled);assert(!h.ids.routeInstall.checked);assert(h.ids.btnCreateRoute.disabled);
 for(const id of ['routeReviewedPath','routeReviewedUpstream','routeSubmittedPath','routeSubmittedUpstream'])assert.equal(h.ids[id].textContent,'');
});
test('stale asynchronous receipt cannot recreate summary after draft invalidation',async()=>{
 let resolve;const h=setup(()=>new Promise(r=>{resolve=r}));const pending=h.preview();h.ids.routeBase.value='/other/';h.invalidateRouteReview('Changed');resolve(receipt);await pending;
 assert(h.ids.routeReviewedSummary.hidden);assert(h.ids.routeInstall.disabled);assert.equal(h.ids.routeReviewedPath.textContent,'');
});
test('failed or unconfirmed preview never shows returned summary',async()=>{
 for(const response of [()=>{throw Error('offline')},()=>({...receipt,installed:'studio.conf'}),()=>({...receipt,config:''}),()=>({...receipt,upstream:null})]){
  const h=setup(response);await h.preview();assert(h.ids.routeReviewedSummary.hidden);assert(h.ids.routeInstall.disabled);assert(h.ids.btnCreateRoute.disabled);
 }
});
test('uncertain install remains locked even after a non-installing preview',async()=>{
 const h=setup(()=>receipt);h.uncertain();await h.preview();assert(!h.ids.routeReviewedSummary.hidden);assert(h.ids.routeInstall.disabled);assert(h.ids.btnCreateRoute.disabled);
});
test('returned and submitted values remain literal, not HTML',async()=>{
 const h=setup(()=>({...receipt,basePath:'<img onerror=alert(1)>'}));await h.preview();assert.equal(h.ids.routeReviewedPath.textContent,'<img onerror=alert(1)>');
 const renderer=block('      function renderReviewedRouteSummary(', '      function clearRoutePreviewEvidence()');
 assert(!/innerHTML|insertAdjacentHTML/.test(renderer));
});


test('a single differing value is named in live review feedback and does not authorize installation',async()=>{
 for(const [key,phrase] of [['basePath','Returned path differs'],['upstream','Returned service address differs']]){
  const h=setup(p=>({...receipt,basePath:p.basePath,upstream:p.upstream,[key]:receipt[key]}));await h.preview();
  assert(h.ids.routeReviewMessage.textContent.includes(phrase));assert.match(h.ids.routeReviewMessage.textContent,/No route installed/);
  assert.equal(h.ids.routeSubmittedPathRow.hidden,key!=='basePath');assert.equal(h.ids.routeSubmittedUpstreamRow.hidden,key!=='upstream');
  assert(!h.ids.routeInstall.checked);assert(h.ids.btnCreateRoute.disabled);
 }
});
test('difference labels are textual and use forced-color fallback',()=>{
 const html=block('<section class="review-receipt"','<details id="routePreviewEvidence"');
 assert.match(html,/Different from submitted path/);assert.match(html,/Different from submitted address/);assert.match(source,/receipt-submitted strong[^\n]*color:CanvasText/);
});


test('persistent action state mirrors existing gate without granting consent',async()=>{
 const h=setup(()=>receipt);const state=()=>h.ids.routeActionState.dataset.state;
 h.syncRouteReview();assert.equal(state(),'review');assert(h.ids.btnCreateRoute.disabled);
 await h.preview();assert.equal(state(),'consent');assert(h.ids.btnCreateRoute.disabled);
 h.ids.routeInstall.checked=true;h.syncRouteReview();assert.equal(state(),'ready');assert(!h.ids.btnCreateRoute.disabled);assert.match(h.ids.routeActionStateDetail.textContent,/Reachability is not verified/);
 h.ids.routeBase.value='/other';h.invalidateRouteReview('Changed');assert.equal(state(),'review');assert(h.ids.btnCreateRoute.disabled);assert(!h.ids.routeInstall.checked);
});
test('uncertain and installing outcomes supersede review and consent guidance',async()=>{
 const h=setup(()=>receipt);await h.preview();h.ids.routeInstall.checked=true;h.uncertain();h.syncRouteReview();assert.equal(h.ids.routeActionState.dataset.state,'uncertain');assert(h.ids.btnCreateRoute.disabled);assert.match(h.ids.routeActionStateDetail.textContent,/reload before retrying/);
 h.installing();h.syncRouteReview();assert.equal(h.ids.routeActionState.dataset.state,'installing');assert(h.ids.btnCreateRoute.disabled);assert.match(h.ids.routeActionStateDetail.textContent,/Do not retry/);
});


test('authorization shortcut appears only for current reviewed unselected consent and focuses without selecting',async()=>{
 const h=setup(()=>receipt);h.syncRouteReview();assert(h.ids.routeAuthorizationJump.hidden);
 await h.preview();assert(!h.ids.routeAuthorizationJump.hidden);h.open();h.focusRouteAuthorization();assert.equal(h.focused(),'routeInstall');
 assert(!h.ids.routeInstall.checked);assert(h.ids.btnCreateRoute.disabled);assert.equal(h.calls.length,1);
 h.ids.routeInstall.checked=true;h.syncRouteReview();assert(h.ids.routeAuthorizationJump.hidden);
 h.ids.routeBase.value='/other';h.invalidateRouteReview('Changed');assert(h.ids.routeAuthorizationJump.hidden);
});
test('authorization shortcut cannot focus stale, closed, uncertain or installing consent',async()=>{
 for(const mode of ['closed','stale','uncertain','installing','disabled','chosen']){
  const h=setup(()=>receipt);await h.preview();if(mode!=='closed')h.open();
  if(mode==='stale')h.ids.routeBase.value='/other';if(mode==='uncertain')h.uncertain();if(mode==='installing')h.installing();if(mode==='disabled')h.ids.routeInstall.disabled=true;if(mode==='chosen')h.ids.routeInstall.checked=true;
  h.focusRouteAuthorization();assert.equal(h.focused(),null);assert.equal(h.calls.length,1);
 }
 const helper=block('      function focusRouteAuthorization()', '      function syncRouteReview()');assert(!/\.click\(|post\(|fetch\(|\.checked\s*=(?!=)/.test(helper));
});
