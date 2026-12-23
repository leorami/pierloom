'use strict';
/**
 * Calliope's route diagnosis: a fresh read-only scan, one named cause per
 * failing application, the evidence behind it, and a plain-language report.
 * The only write is the route report the Status page already reads.
 */
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {parseBundle,readBundle,routeTable,defaultNetwork}=require('./calliope-route-observer.cjs');

const STALE_AFTER_MS=15*60*1000;
const SCAN_CONCURRENCY=6;

const CAUSES=Object.freeze({
 HEALTHY:{failing:false,title:'Responding'},
 SIGN_IN:{failing:false,title:'Asks for sign-in'},
 SHARED_NAME:{failing:false,title:'Upstream name is shared by several containers',attention:true},
 NAME_NOT_FOUND:{failing:true,title:'Upstream name not found on the proxy network'},
 CONNECTION_REFUSED:{failing:true,title:'Connection refused'},
 TIMEOUT:{failing:true,title:'No answer before the time limit'},
 APP_ERROR:{failing:true,title:'The app itself returned a server error'},
 APP_NOT_FOUND:{failing:true,title:'The app answered "not found"'},
 WRONG_APP:{failing:true,title:'The route reaches a different application'},
 REDIRECT_LOOP:{failing:true,title:'The route redirects to itself'},
 NOT_LOADED:{failing:true,title:'nginx has not loaded this route'},
 PROXY_ERROR:{failing:true,title:'The proxy could not pass the request on'},
 ROUTE_MISSING:{failing:true,title:'No route is installed for this path'},
 UNKNOWN:{failing:true,title:'Cause not established'}
});

const squash=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
const segment=route=>String(route).split('/').filter(Boolean)[0]||'';
const containerName=ptr=>String(ptr).replace(/\.$/,'').split('.')[0];
const isTechnical=route=>{const p=route.split('/').filter(Boolean);
 return p[0]==='.well-known'||(p.length>1&&(p.includes('_next')||p.includes('.well-known')||p.at(-1)==='mcp'||
  ['static','assets','api'].includes(p[1])));};

function redirectTarget(route,response){
 if(!response.ok||!response.location||![301,302,307,308].includes(response.status))return null;
 try{return new URL(response.location,'http://proxy'+route).pathname;}catch{return null;}
}

async function pool(items,size,worker){
 const out=new Array(items.length);
 let next=0;
 await Promise.all(Array.from({length:Math.min(size,items.length)},async()=>{
  while(next<items.length){const i=next++;out[i]=await worker(items[i],i);}
 }));
 return out;
}

function createCalliopeRouteDoctor({bundleFile,diagnosticsFile,reportsDir,network=defaultNetwork,
 proxyTarget={host:'dev-proxy',port:80},now=Date.now}={}){
 for(const value of [bundleFile,diagnosticsFile,reportsDir])
  if(typeof value!=='string'||!path.isAbsolute(value))throw Error('INVALID_ROUTE_DOCTOR_CONFIG');
 let scanning=null;

 function table(){
  const blocks=parseBundle(readBundle(bundleFile));
  return {blocks,routes:routeTable(blocks)};
 }

 async function upstreamEvidence(upstream,cache){
  const key=upstream.host+':'+upstream.port;
  if(!cache.has(key))cache.set(key,(async()=>{
   let addresses;
   try{addresses=await network.lookup(upstream.host);}
   catch(error){return {resolved:false,error:error.code||'DNS_FAILED',addresses:[],containers:[],tcp:null};}
   const containers=[];
   for(const address of addresses.slice(0,8)){
    let name=null;
    try{const names=await network.reverse(address);name=names&&names[0]?containerName(names[0]):null;}catch{}
    containers.push({address,name});
   }
   const results=await Promise.all(containers.map(async c=>({
    ...c,tcp:await network.connect({host:c.address,port:upstream.port})})));
   return {resolved:true,addresses,containers:results,
    tcp:results.some(r=>r.tcp==='OPEN')?'OPEN':results.some(r=>r.tcp==='REFUSED')?'REFUSED':
     results.some(r=>r.tcp==='TIMEOUT')?'TIMEOUT':'FAILED'};
  })());
  return cache.get(key);
 }

 /** Names the cause for one route from evidence gathered this moment. */
 async function classify(route,block,response,context){
  const evidence=[];
  const status=response.ok?response.status:null;
  evidence.push(status===null?`The proxy gave no HTTP answer for ${route} (${response.error}).`:
   `The proxy answered ${status} for ${route}.`);
  const result=(cause,extra={})=>({route,cause,title:CAUSES[cause].title,failing:CAUSES[cause].failing,
   status,source:block?.source||null,upstream:block?.upstream?
    `${block.upstream.scheme}://${block.upstream.host}:${block.upstream.port}`:null,evidence,...extra});
  if(!block){
   if(status!==null&&status<400)return result('HEALTHY');
   evidence.push('No installed route file covers this path.');
   return result('ROUTE_MISSING');
  }
  if(await loops(route,response)){
   evidence.push(`It redirects to ${response.location}, which comes straight back.`);
   return result('REDIRECT_LOOP');
  }
  const up=block.upstream;
  if(!up){
   if(status!==null&&status<400)return result('HEALTHY');
   if(status===401||status===403)return result('SIGN_IN');
   if(status===404&&block.returnStatus&&block.returnStatus!==404){
    evidence.push(`The bundle answers this path with ${block.returnStatus} itself, but the running proxy does not.`);
    return result('NOT_LOADED');
   }
   return result('UNKNOWN');
  }
  const net=await upstreamEvidence(up,context.cache);
  const names=net.containers.map(c=>c.name).filter(Boolean);
  if(!net.resolved){
   if(status!==null&&status<400)return result('HEALTHY');
   evidence.push(`The name “${up.host}” does not resolve on the proxy's network (${net.error}).`,
    'So the app is stopped, or its container is not attached to the proxy network.');
   return result('NAME_NOT_FOUND',{host:up.host});
  }
  const own=squash(segment(route));
  const foreign=names.filter(name=>!squash(name).includes(own)&&!squash(up.host).includes(own));
  if(names.length===1&&foreign.length===1){
   const owner=context.owners.find(o=>o.segment!==segment(route)&&squash(foreign[0]).includes(squash(o.segment))&&
    o.addresses.includes(net.containers[0].address));
   if(owner){
    evidence.push(`“${up.host}” resolves to “${foreign[0]}”, the container that serves /${owner.segment}/.`,
     `No container for /${segment(route)}/ answers to that name.`);
    return result('WRONG_APP',{host:up.host,reaches:foreign[0]});
   }
  }
  const shared=net.containers.length>1;
  const suggestion=shared?names.find(name=>squash(name).includes(own))||null:null;
  if(shared)evidence.push(`“${up.host}” resolves to ${net.containers.length} containers: `+
   net.containers.map(c=>`“${c.name||c.address}” (port ${up.port} ${c.tcp==='OPEN'?'open':'closed'})`).join(', ')+'.',
   'nginx picks between them, so requests can reach the wrong one.');
  if(status!==null&&status<400){
   if(shared)return result('SHARED_NAME',{host:up.host,suggestion});
   return result('HEALTHY');
  }
  if(status===401||status===403)return result('SIGN_IN');
  if(net.tcp==='REFUSED'){
   evidence.push(up.host==='host.docker.internal'?
    `Nothing is listening on port ${up.port} on this Mac.`:
    `“${up.host}” exists, but nothing accepts connections on port ${up.port}.`);
   return result('CONNECTION_REFUSED',{host:up.host,port:up.port});
  }
  if(net.tcp!=='OPEN'){
   evidence.push(`Connecting to “${up.host}:${up.port}” did not complete (${net.tcp}).`);
   return result('TIMEOUT',{host:up.host,port:up.port});
  }
  const direct=await network.head({scheme:up.scheme,host:up.host,port:up.port,path:route});
  if(!direct.ok){
   evidence.push(`The port is open, but a direct request got no HTTP answer (${direct.error}).`);
   return result(direct.error==='TIMEOUT'?'TIMEOUT':'UNKNOWN',{host:up.host,port:up.port});
  }
  evidence.push(`Asked directly, “${up.host}:${up.port}” answers ${direct.status}.`);
  if(status!==null&&status>=500){
   if(direct.status>=500)return result('APP_ERROR');
   evidence.push('The app answers, so the failure is between the proxy and the app.');
   return result('PROXY_ERROR');
  }
  if(status===404){
   if(direct.status===404)return result('APP_NOT_FOUND');
   evidence.push('The route is in the generated bundle, but the running proxy does not serve it.');
   return result('NOT_LOADED');
  }
  if(status===null)return result('TIMEOUT',{host:up.host,port:up.port});
  return result('UNKNOWN');
 }

 async function contextFor(routes){
  const cache=new Map();
  const owners=[];
  for(const block of routes){
   if(!block.upstream||isTechnical(block.route))continue;
   const net=await upstreamEvidence(block.upstream,cache);
   if(net.resolved&&!owners.some(o=>o.segment===segment(block.route)))
    owners.push({segment:segment(block.route),addresses:net.addresses});
  }
  return {cache,owners};
 }

 const proxyHead=route=>network.head({scheme:'http',host:proxyTarget.host,port:proxyTarget.port,path:route});

 /** A redirect is a loop only when following it once sends the request back. */
 async function loops(route,response){
  const target=redirectTarget(route,response);
  if(target===null)return false;
  if(target===route)return true;
  if(target!==route.replace(/\/$/,''))return false;
  return redirectTarget(target,await proxyHead(target))===route;
 }

 function conflictsFromDiagnostics(){
  let skipped=[];
  try{
   const value=JSON.parse(fs.readFileSync(diagnosticsFile,'utf8'));
   skipped=Array.isArray(value.skipped)?value.skipped:[];
  }catch{return {warnings:[],total:null,details:[]};}
  const details=[];
  for(const row of skipped){
   if(row?.reason!=='overridden_by_override'||typeof row.source!=='string'||typeof row.pathSpec!=='string')continue;
   const route=row.pathSpec.replace(/^(?:=|\^~)\s+/,'');
   let winner=null;
   try{
    winner=parseBundle(readBundle(bundleFile)).find(b=>b.spec===row.pathSpec&&b.source?.startsWith('overrides/'))?.source||null;
   }catch{}
   details.push({route,kept:winner||'the override',dropped:row.source});
  }
  return {total:details.length,details,
   warnings:details.map(d=>`Route ${d.route}: Using persisted resolution - ${d.kept} wins (conflicts with ${d.dropped})`)};
 }

 function writeReport(report){
  fs.mkdirSync(reportsDir,{recursive:true});
  const data=JSON.stringify(report,null,2)+'\n';
  const stamp=report.generatedAt.replace(/[:.]/g,'-');
  const unique=crypto.randomBytes(3).toString('hex');
  fs.writeFileSync(path.join(reportsDir,`scan-apps-${stamp}.json`),data,{mode:0o644,flag:'wx'});
  const temp=path.join(reportsDir,`.scan-apps-latest.${unique}.tmp`);
  fs.writeFileSync(temp,data,{mode:0o644,flag:'wx'});
  fs.renameSync(temp,path.join(reportsDir,'scan-apps-latest.json'));
 }

 function previousNgrok(){
  try{
   const value=JSON.parse(fs.readFileSync(path.join(reportsDir,'scan-apps-latest.json'),'utf8'));
   return typeof value.ngrok==='string'?value.ngrok:null;
  }catch{return null;}
 }

 async function performScan(){
  const {routes}=table();
  const context=await contextFor(routes);
  const responses=await pool(routes,SCAN_CONCURRENCY,block=>proxyHead(block.route));
  const diagnoses=[];
  const metadata={},rows={};
  for(let i=0;i<routes.length;i++){
   const block=routes[i],response=responses[i],route=block.route;
   metadata[route]={sourceFile:block.source||'unknown.conf',
    upstream:block.upstream?`${block.upstream.scheme}://${block.upstream.host}:${block.upstream.port}`:''};
   const url=`http://${proxyTarget.host}${route}`;
   rows[route]=response.ok?{url,status:response.status}:{url,error:response.error};
   if(!isTechnical(route))diagnoses.push(await classify(route,block,response,context));
  }
  const conflicts=conflictsFromDiagnostics();
  const generatedAt=new Date(now()).toISOString();
  const report={generatedAt,ngrok:previousNgrok(),scanner:'calliope-route-doctor',metadata,
   summary:{'local-proxy':rows},
   nginxConflicts:{totalConflicts:conflicts.total??0,newConflicts:0},
   nginxWarnings:conflicts.warnings};
  writeReport(report);
  return Object.freeze({generatedAt,routesChecked:routes.length,diagnoses,conflicts});
 }

 /** One scan at a time; callers that arrive during a scan share its result. */
 function scan(){
  if(!scanning)scanning=performScan().finally(()=>{scanning=null;});
  return scanning;
 }

 async function diagnose(route){
  const {routes}=table();
  const wanted=route.endsWith('/')?route:route+'/';
  const block=routes.find(b=>b.route===wanted)||null;
  const context=await contextFor(routes);
  return classify(wanted,block,await proxyHead(wanted),context);
 }

 function reportAge(){
  try{
   const value=JSON.parse(fs.readFileSync(path.join(reportsDir,'scan-apps-latest.json'),'utf8'));
   const at=Date.parse(value.generatedAt);
   return Number.isFinite(at)?now()-at:Infinity;
  }catch{return Infinity;}
 }

 function knownRoutes(){
  try{return table().routes.map(b=>b.route);}catch{return [];}
 }

 return Object.freeze({scan,diagnose,reportAge,knownRoutes,staleAfterMs:STALE_AFTER_MS});
}

module.exports={createCalliopeRouteDoctor,CAUSES,STALE_AFTER_MS,isTechnical,segment};
