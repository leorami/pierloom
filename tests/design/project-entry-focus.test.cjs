/* Run: node --test tests/design/project-entry-focus.test.cjs */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../dashboard/public/index.html'),'utf8');
const start=source.indexOf('      function focusManualRouteEntry()');
const end=source.indexOf('      if (closeRouteModalBtn)',start);
assert(start>=0&&end>start);
function setup(){
 const ids={}; const document={activeElement:null,body:{children:[]},addEventListener(type,fn){this[type]=fn}};
 for(const id of ['routeProjectTitle','routeProjectFile','routeManualEntry','routeName','routeBase','routeUpstream','closeRouteModal','openRouteModal','btnPreviewRoute']){
  ids[id]={id,value:'',disabled:false,isConnected:true,getClientRects(){return [1]},focus(options){this.focusOptions=options;document.activeElement=this}};
 }
 const background={tagName:'MAIN',inert:false},alreadyInert={tagName:'ASIDE',inert:true},body={scrollTop:400};
 const controls=['closeRouteModal','routeProjectFile','routeManualEntry','routeName','routeBase','routeUpstream','btnPreviewRoute'].map(id=>ids[id]);
 const modal={tagName:'DIV',classList:{add(){},remove(){}},contains(el){return controls.includes(el)||el===ids.routeProjectTitle},querySelector(q){return q==='.modal-body'?body:ids.routeProjectTitle},querySelectorAll(){return controls}};
 document.body.children=[background,alreadyInert,modal];document.activeElement=ids.openRouteModal;
 let invalidations=0,resets=0; const redirects=[];
 const api=new Function('document','routeField','routeModal','openRouteModalBtn','routeChecklistFields','invalidateRouteReview','resetProjectIntake','uncertainRouteMessage','location',
 'const setSetupMode=()=>{}, restoreTechnicalSetup=()=>{}; let routeModalOpen=false,routeInstalling=false,routeInstallUncertain=false,routeModalReturnFocus=null,routeModalBackground=[];\n'+source.slice(start,end)+'return {openRouteModal,closeRouteModal,focusManualRouteEntry,lock(){routeInstalling=true},unlock(){routeInstalling=false}}'
 )(document,id=>ids[id],modal,ids.openRouteModal,()=>['routeName','routeBase','routeUpstream'].map(id=>({id,entered:!!ids[id].value.trim()})),()=>invalidations++,()=>resets++,()=> 'Uncertain',{replace(path){redirects.push(path)}});
 return {...api,redirects,ids,body,background,alreadyInert,focus:()=>document.activeElement.id,invalidations:()=>invalidations,resets:()=>resets,key(key,shiftKey=false){let prevented=false;document.keydown({key,shiftKey,preventDefault(){prevented=true}});return prevented}};
}
test('opening starts at the project heading and resets scroll, not the manual form',()=>{
 const h=setup();h.openRouteModal();assert.equal(h.focus(),'routeProjectTitle');assert.equal(h.body.scrollTop,0);assert.equal(h.ids.routeProjectTitle.focusOptions.preventScroll,true);assert(h.background.inert);
 assert(h.key('Tab'));assert.equal(h.focus(),'routeProjectFile');h.ids.routeProjectTitle.focus();assert(h.key('Tab',true));assert.equal(h.focus(),'closeRouteModal');
});
test('manual navigation focuses first missing detail or name when complete without changing draft',()=>{
 const h=setup();h.openRouteModal();h.ids.routeName.value='studio';h.focusManualRouteEntry();assert.equal(h.focus(),'routeBase');
 h.ids.routeBase.value='/studio/';h.focusManualRouteEntry();assert.equal(h.focus(),'routeUpstream');
 h.ids.routeUpstream.value='http://studio:5173';h.focusManualRouteEntry();assert.equal(h.focus(),'routeName');
 assert.equal(h.ids.routeName.value,'studio');assert.equal(h.ids.routeBase.value,'/studio/');assert.equal(h.ids.routeUpstream.value,'http://studio:5173');assert.equal(h.invalidations(),1);
});
test('focus trap, Escape, background state and return to Apps remain intact',()=>{
 const h=setup();h.openRouteModal();h.ids.btnPreviewRoute.focus();assert(h.key('Tab'));assert.equal(h.focus(),'closeRouteModal');assert(h.key('Tab',true));assert.equal(h.focus(),'btnPreviewRoute');
 assert(h.key('Escape'));assert.deepEqual(h.redirects,['/status']);assert(!h.background.inert);assert(h.alreadyInert.inert);assert.equal(h.resets(),1);h.body.scrollTop=200;h.openRouteModal();assert.equal(h.body.scrollTop,0);assert.equal(h.focus(),'routeProjectTitle');
});
test('installation lock and closed modal reject manual navigation',()=>{
 const h=setup();h.focusManualRouteEntry();assert.equal(h.focus(),'openRouteModal');h.openRouteModal();h.lock();h.focusManualRouteEntry();assert.equal(h.focus(),'routeProjectTitle');h.closeRouteModal();assert(h.background.inert);
 assert.match(source,/routeField\('routeManualEntry'\)\.disabled = locked/);
});
test('manual alternative is explicit and focus target is accessible',()=>{
 assert.match(source,/<h3 id="routeProjectTitle" tabindex="-1">Start with your project/);
 assert.match(source,/<button type="button" id="routeManualEntry">Enter details manually<\/button>/);
 assert.match(source,/routeField\('routeManualEntry'\)\.addEventListener\('click', focusManualRouteEntry\)/);
});
