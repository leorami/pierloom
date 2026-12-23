'use strict';
/**
 * Fix proposals with one-click approval, verification and undo.
 * Three reviewed actions exist: regenerate routes, reload nginx, and the
 * Next.js redirect repair. Each proposal shows the exact change and is bound to
 * the signed-in session by a one-use ticket. Nothing here runs a shell or edits
 * a file on its own: writes go through the existing route transaction.
 */
const crypto=require('node:crypto');
const fs=require('node:fs');
const fsp=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {execFile}=require('node:child_process');
const {parseBundle,routeFromSpec}=require('./calliope-route-observer.cjs');
const {proposeRepair}=require('./calliope-first-safe-heal.cjs');
const {runOwnerNextjsRedirectHealSkill}=require('./calliope-owner-nextjs-heal-skill.cjs');

const FIX_KINDS=Object.freeze(['regenerate-routes','reload-nginx','nextjs-redirect']);
const TICKET_TTL_MS=5*60*1000;
const HEARTBEAT_MAX_AGE_MS=20000;
const MAX_HISTORY=50;
// The approval gate accepts one dot in a target name, so bundle fixes use this.
const BUNDLE_TICKET_NAME='generated-bundle.conf';
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const slug=route=>{const s=String(route).split('/').filter(Boolean)[0]||'routes';
 const clean=s.toLowerCase().replace(/[^a-z0-9-]/g,'-').replace(/^[^a-z]+/,'').slice(0,48);
 return clean||'routes';};

/** Run the real generator against a copy of the route files, never the live tree. */
async function generatePreview({root}){
 const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'calliope-preview-'));
 try{
  await fsp.mkdir(path.join(dir,'utils'));
  await fsp.mkdir(path.join(dir,'.artifacts'));
  await fsp.copyFile(path.join(root,'utils','generateAppsBundle.js'),path.join(dir,'utils','generateAppsBundle.js'));
  for(const name of ['apps','overrides']){
   // Modification times decide precedence in the generator, so keep them.
   await fsp.cp(path.join(root,name),path.join(dir,name),{recursive:true,preserveTimestamps:true,
    filter:source=>source===path.join(root,name)||source.endsWith('.conf')});
  }
  await new Promise((resolve,reject)=>execFile(process.execPath,[path.join(dir,'utils','generateAppsBundle.js')],
   {cwd:dir,shell:false,timeout:12000,maxBuffer:256*1024},error=>error?reject(Error('PREVIEW_FAILED')):resolve()));
  return await fsp.readFile(path.join(dir,'build','sites-enabled','apps.generated.conf'),'utf8');
 }finally{await fsp.rm(dir,{recursive:true,force:true});}
}

/** Location blocks that differ between two bundles, ignoring order and comments. */
function diffBundles(live,next){
 const routes=new Map();
 const index=text=>new Map(parseBundle(text).map(b=>{
  const key=`${b.spec} (${b.source||'proxy'})`;
  routes.set(key,routeFromSpec(b.spec));
  return [key,b.lines.join('\n')];
 }));
 const a=index(live),b=index(next),changes=[];
 const change=(type,location,lines)=>changes.push({type,location,route:routes.get(location),lines});
 for(const [key,body] of b){
  if(!a.has(key))change('add',key,body.split('\n').map(l=>'+ '+l));
  else if(a.get(key)!==body){
   const before=new Set(a.get(key).split('\n')),after=new Set(body.split('\n'));
   change('change',key,[
    ...[...before].filter(l=>!after.has(l)).map(l=>'- '+l),
    ...[...after].filter(l=>!before.has(l)).map(l=>'+ '+l)]);
  }
 }
 for(const [key,body] of a)if(!b.has(key))change('remove',key,body.split('\n').map(l=>'- '+l));
 return changes;
}
const describeChanges=changes=>changes.slice(0,8).flatMap(c=>[
 `${c.type==='add'?'Add':c.type==='remove'?'Remove':'Change'} location ${c.location}`,
 ...c.lines.slice(0,6).map(l=>'  '+l)]).concat(changes.length>8?[`…and ${changes.length-8} more blocks`]:[]);

/** Public paths a set of bundle changes touches, one entry each. */
function affectedRoutes(changes){
 const seen=new Map();
 for(const c of changes)if(c.route&&!seen.has(c.route))seen.set(c.route,c.type);
 return [...seen].slice(0,8).map(([route,type])=>({route,type}));
}
const answered=seen=>seen.map(d=>`${d.route} ${d.status===null?'gives no answer':'answers '+d.status}`+
 (d.failing&&d.type!=='remove'&&d.loaded?` (${d.title.toLowerCase()})`:'')).join(', ');

function createCalliopeFixDesk({root,artifactsDir,doctor,lessons,mutation,reviewGate,
 heartbeatFile,preview=generatePreview,now=Date.now,settleMs=750}={}){
 if(typeof root!=='string'||!path.isAbsolute(root)||!doctor||!lessons||typeof mutation!=='function'||!reviewGate)
  throw Error('INVALID_FIX_DESK_CONFIG');
 const bundleFile=path.join(root,'build','sites-enabled','apps.generated.conf');
 const appsDir=path.join(root,'apps');
 const historyFile=path.join(artifactsDir,'calliope','fix-history.json');
 const proposals=new Map();

 const readText=file=>fs.readFileSync(file,'utf8');
 function history(){
  try{const value=JSON.parse(readText(historyFile));return Array.isArray(value)?value:[];}catch{return [];}
 }
 function saveHistory(entries){
  fs.mkdirSync(path.dirname(historyFile),{recursive:true,mode:0o700});
  const temp=historyFile+'.'+crypto.randomBytes(4).toString('hex')+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(entries.slice(0,MAX_HISTORY),null,2)+'\n',{mode:0o600,flag:'wx'});
  fs.renameSync(temp,historyFile);
 }

 /** A reload request with nobody listening would quarantine route changes. */
 function workerReady(){
  if(!heartbeatFile)return true;
  try{return Math.abs(now()-fs.statSync(heartbeatFile).mtimeMs)<HEARTBEAT_MAX_AGE_MS;}catch{return false;}
 }

 function prune(){
  for(const [id,p] of proposals)if(now()>p.expiresAt)proposals.delete(id);
  while(proposals.size>32)proposals.delete(proposals.keys().next().value);
 }

 function issue(sessionBinding,draft){
  const ticket=reviewGate.issueReviewTicket({sessionBinding,appName:draft.appName,route:draft.slug,
   beforeSha256:draft.beforeSha256,afterSha256:draft.afterSha256});
  if(!ticket.ok)return null;
  const id=crypto.randomBytes(8).toString('hex');
  proposals.set(id,{...draft,sessionBinding,expiresAt:now()+TICKET_TTL_MS});
  const lesson=lessons.recall(draft.diagnosis);
  return {id,ticket:ticket.ticket,kind:draft.kind,route:draft.diagnosis.route,title:draft.title,
   changes:draft.changes,undo:draft.undo,expiresInSeconds:TICKET_TTL_MS/1000,
   recognized:lesson&&lesson.fixKind===draft.kind?
    {when:lesson.lastSeen,symptom:lesson.symptom,times:lesson.count,fix:lesson.fix}:null};
 }

 /**
  * Proposals for the given diagnoses. Route-file changes that nginx has not
  * picked up are offered even when no route is failing yet.
  */
 async function propose(diagnoses,sessionBinding){
  prune();
  const out=[],notes=[];
  if(typeof sessionBinding!=='string')return {proposals:out,notes};
  let live,next=null;
  try{live=readText(bundleFile);}catch{return {proposals:out,notes:['The generated route bundle cannot be read.']};}
  try{next=await preview({root});}catch{notes.push('I could not preview a regeneration, so I will not offer one.');}
  const changes=next===null?[]:diffBundles(live,next);
  if(changes.length){
   const touched=diagnoses.find(d=>d.failing&&changes.some(c=>c.location.includes(d.source||'\u0000')))||
    diagnoses.find(d=>d.failing&&d.cause==='ROUTE_MISSING');
   const route=touched?.route||'/routes/';
   out.push({kind:'regenerate-routes',appName:BUNDLE_TICKET_NAME,slug:slug(route),
    beforeSha256:sha(live),afterSha256:sha(next),
    title:'Regenerate routes from your route files and reload nginx',
    changes:describeChanges(changes),reviewed:JSON.stringify(changes),affected:affectedRoutes(changes),
    undo:'Put back the route bundle as it is now and reload nginx. Your route files are not edited.',
    diagnosis:touched||{route,cause:'NOT_LOADED',title:'Route files changed but were not generated',
     evidence:['The route files no longer match the generated bundle.'],source:null,status:null,failing:true}});
  }else{
   const stuck=diagnoses.find(d=>d.cause==='NOT_LOADED');
   if(stuck)out.push({kind:'reload-nginx',appName:BUNDLE_TICKET_NAME,slug:slug(stuck.route),
    beforeSha256:sha(live),afterSha256:sha('reload:'+sha(live)),
    title:'Reload nginx so it serves the routes already on disk',
    changes:['nginx -t (stop if the configuration is rejected)','nginx -s reload','No files change.'],
    undo:'Nothing to undo: no file changes. A rejected configuration leaves the current one running.',
    diagnosis:stuck});
  }
  for(const d of diagnoses.filter(x=>x.cause==='REDIRECT_LOOP'&&x.source?.startsWith('apps/'))){
   const appName=path.basename(d.source);
   let source;try{source=readText(path.join(appsDir,appName));}catch{continue;}
   const repair=proposeRepair({source,route:slug(d.route)});
   if(repair.status!=='PROPOSED'){notes.push(`${d.route} loops, but ${d.source} does not match the reviewed repair.`);continue;}
   const before=new Set(source.split('\n')),after=new Set(String(repair.candidateConfig).split('\n'));
   out.push({kind:'nextjs-redirect',appName,slug:slug(d.route),
    beforeSha256:repair.beforeSha256,afterSha256:repair.afterSha256,
    title:`Apply the reviewed redirect-loop repair to ${d.source}`,
    changes:[...[...before].filter(l=>!after.has(l)).map(l=>'- '+l),...[...after].filter(l=>!before.has(l)).map(l=>'+ '+l)].slice(0,40),
    undo:`Restore ${d.source} exactly as it is now and reload nginx.`,diagnosis:d});
  }
  return {proposals:out.map(draft=>issue(sessionBinding,draft)).filter(Boolean),notes};
 }

 const fail=(httpStatus,code,message)=>({httpStatus,ok:false,code,message,changed:false});

 const settle=()=>settleMs?new Promise(resolve=>setTimeout(resolve,settleMs)):undefined;
 async function verify(route){
  await settle();
  return doctor.diagnose(route);
 }
 /**
  * A regeneration is proven by asking the proxy about each path it touched.
  * A 404 on an added or changed path means nginx is not serving it, unless the
  * app itself is the one answering 404.
  */
 async function probe(affected){
  await settle();
  const seen=[];
  for(const {route,type} of affected){
   const d=await doctor.diagnose(route);
   const loaded=type==='remove'||(d.status!==null&&d.cause!=='NOT_LOADED'&&
    (d.status!==404||d.cause==='APP_NOT_FOUND'));
   seen.push({route,type,status:d.status,cause:d.cause,title:d.title,failing:d.failing,loaded});
  }
  return seen;
 }

 function currentSha(p){
  return p.kind==='nextjs-redirect'?sha(readText(path.join(appsDir,p.appName))):sha(readText(bundleFile));
 }

 async function apply({id,ticket,sessionBinding}){
  prune();
  const p=typeof id==='string'?proposals.get(id):null;
  if(!p)return fail(410,'PROPOSAL_EXPIRED','That proposal expired. Ask me again and I will check afresh.');
  if(!workerReady())return fail(503,'RELOAD_WORKER_NOT_RUNNING',
   'The reload worker on your Mac is not running, so nothing was changed.');
  const consumed=reviewGate.consumeReviewTicket({sessionBinding,appName:p.appName,route:p.slug,
   beforeSha256:p.beforeSha256,afterSha256:p.afterSha256,reviewTicket:ticket});
  if(!consumed.ok)return fail(403,'APPROVAL_REJECTED','That approval is not valid for this session.');
  proposals.delete(id);
  if(currentSha(p)!==p.beforeSha256||(p.reviewed!==undefined&&
     JSON.stringify(diffBundles(readText(bundleFile),await preview({root})))!==p.reviewed))
   return fail(409,'CHANGED_SINCE_PROPOSAL','The files changed after I proposed this, so I did not apply it.');
  const manager=mutation();
  if(!manager)return fail(503,'ROUTE_ACTIVATION_UNAVAILABLE','Route changes are not available on this server.');
  const before=p.diagnosis;
  let result,undo;
  if(p.kind==='nextjs-redirect'){
   const original=readText(path.join(appsDir,p.appName));
   result=await runOwnerNextjsRedirectHealSkill({authenticated:true,appsDir,appName:p.appName,route:p.slug,
    beforeSha256:p.beforeSha256,afterSha256:p.afterSha256,mutation:manager,reviewTicketConsumed:true});
   undo={type:'app',appName:p.appName,content:Buffer.from(original).toString('base64'),expectedSha:p.afterSha256};
  }else{
   const original=fs.readFileSync(bundleFile);
   result=p.kind==='reload-nginx'?await manager.reload():await manager.regenerate({reload:true});
   undo=p.kind==='regenerate-routes'?
    {type:'bundle',content:original.toString('base64'),expectedSha:sha(fs.readFileSync(bundleFile))}:null;
  }
  if(!result.ok)return fail(result.httpStatus||503,result.code||'APPLY_FAILED',
   'The fix did not apply and the previous files were restored.');
  let after,fixedNow,message;
  const affected=p.affected||[];
  if(p.kind==='regenerate-routes'){
   const seen=await probe(affected);
   fixedNow=seen.every(d=>d.loaded);
   after=seen.find(d=>!d.loaded)||seen.find(d=>d.failing&&d.type!=='remove')||seen[0]||
    {cause:'HEALTHY',status:null,title:'Routes regenerated'};
   message=!seen.length?'Done. nginx reloaded the regenerated routes. No public path changed, so there was nothing to test.':
    fixedNow?`Done. I tested it: ${answered(seen)}. I saved this as a lesson.`:
     `The change applied, but the proxy is not serving it yet: ${answered(seen)}. You can undo it.`;
  }else{
   after=await verify(before.route);
   fixedNow=!after.failing;
   message=fixedNow?`Done. ${before.route} was "${before.title}" and is now "${after.title}"${after.status?` (${after.status})`:''}. I saved this as a lesson.`:
    `The change applied, but ${before.route} is still "${after.title}". ${undo?'You can undo it.':''}`;
  }
  const entry={id:crypto.randomBytes(8).toString('hex'),kind:p.kind,title:p.title,route:before.route,
   appliedAt:new Date(now()).toISOString(),before:{cause:before.cause,status:before.status??null},
   after:{cause:after.cause,status:after.status??null},verified:fixedNow,undone:false,undo,affected};
  saveHistory([entry,...history()]);
  if(fixedNow)lessons.solved({diagnosis:before,fixKind:p.kind,fix:p.title,after});
  return {httpStatus:200,ok:true,changed:true,verified:fixedNow,fixId:entry.id,canUndo:!!undo,
   before:entry.before,after:entry.after,message};
 }

 async function undo({fixId}){
  const entries=history();
  const entry=entries.find(e=>e.id===fixId);
  if(!entry)return fail(404,'FIX_NOT_FOUND','I have no record of that fix.');
  if(entry.undone||!entry.undo)return fail(409,'NOTHING_TO_UNDO','There is nothing to undo for that fix.');
  if(!workerReady())return fail(503,'RELOAD_WORKER_NOT_RUNNING',
   'The reload worker on your Mac is not running, so nothing was changed.');
  const manager=mutation();
  if(!manager)return fail(503,'ROUTE_ACTIVATION_UNAVAILABLE','Route changes are not available on this server.');
  const data=Buffer.from(entry.undo.content,'base64');
  const result=entry.undo.type==='app'?
   await manager.editApp(entry.undo.appName,data.toString('utf8'),{expectedBeforeSha256:entry.undo.expectedSha}):
   await manager.restoreBundle({data,expectedCurrentSha256:entry.undo.expectedSha});
  if(!result.ok)return fail(result.httpStatus||503,result.code||'UNDO_FAILED',
   result.httpStatus===409?'The files changed after that fix, so I did not undo it.':'The undo did not apply.');
  let message;
  if(entry.kind==='regenerate-routes'){
   // The paths the fix added are expected to disappear again, and vice versa.
   const seen=await probe((entry.affected||[]).map(a=>({route:a.route,type:'remove'})));
   message=seen.length?`Undone. I tested it: ${answered(seen)}.`:'Undone. The previous routes are back.';
  }else{
   const after=await verify(entry.route);
   message=`Undone. ${entry.route} is now "${after.title}"${after.status?` (${after.status})`:''}.`;
  }
  entry.undone=true;entry.undoneAt=new Date(now()).toISOString();entry.undo=null;
  saveHistory(entries);
  return {httpStatus:200,ok:true,changed:true,message};
 }

 const publicHistory=()=>history().map(({undo,...rest})=>({...rest,canUndo:!!undo}));

 return Object.freeze({propose,apply,undo,history:publicHistory,workerReady});
}

module.exports={createCalliopeFixDesk,generatePreview,diffBundles,FIX_KINDS};
