'use strict';
/**
 * Read-only observation of the installed routes.
 * Reads the generated nginx bundle, asks the proxy for HEAD responses, and
 * collects network evidence for each upstream named in that bundle (DNS,
 * reverse DNS, TCP connect, direct HEAD). Nothing is written, no command runs,
 * and no address comes from a request: every host and port is taken from the
 * owner's own route files.
 */
const dns=require('node:dns');
const fs=require('node:fs');
const http=require('node:http');
const https=require('node:https');
const net=require('node:net');

const MAX_BUNDLE_BYTES=2*1024*1024;
const MAX_ROUTES=64;
const PROBE_TIMEOUT_MS=2500;
const HOST=/^[A-Za-z0-9]([A-Za-z0-9_.-]{0,250}[A-Za-z0-9])?$/;
const SKIP_ROOT=/^(?:_next|__nextjs[\w-]*|favicon\.ico|e2e|victory|test\d*)$/;

/** One route string for a location spec, or null for internal blocks. */
function routeFromSpec(spec){
 if(typeof spec!=='string'||spec.length>256)return null;
 let s=spec.trim();
 if(s.startsWith('@'))return null;
 if(s.startsWith('~')){
  // Accept only a literal path prefix followed by a common optional-slash tail.
  const m=/^~\*?\s+\^(\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9_-]+)*)(?:\(\/\|\$\)|\/\?\$|\$)$/.exec(s);
  if(!m)return null;
  s=m[1];
 }else{
  const m=/^(?:\^~\s+|=\s+)?(\/[A-Za-z0-9._\/-]*)$/.exec(s);
  if(!m)return null;
  s=m[1];
 }
 const parts=s.split('/').filter(Boolean);
 if(!parts.length||SKIP_ROOT.test(parts[0])||
   parts.some(p=>p.startsWith('.')&&p!=='.well-known'))return null;
 return '/'+parts.join('/')+'/';
}

/** Parse `location` blocks and their upstream out of the generated bundle. */
function parseBundle(text){
 const blocks=[];
 let source=null,block=null,depth=0;
 for(const raw of String(text).split('\n')){
  const line=raw.trim();
  const marker=/^# source:\s*((?:apps|overrides)\/[A-Za-z0-9_-]{1,80}\.conf)$/.exec(line);
  if(marker){source=marker[1];continue;}
  if(line.startsWith('#'))continue;
  if(!block){
   const open=/^location\s+(.+?)\s*\{(.*)$/.exec(line);
   if(!open)continue;
   block={source,spec:open[1],body:[]};
   depth=1;
   const rest=open[2];
   for(const c of rest)depth+=c==='{'?1:c==='}'?-1:0;
   if(rest)block.body.push(rest.replace(/\}\s*$/,''));
  }else{
   for(const c of line)depth+=c==='{'?1:c==='}'?-1:0;
   block.body.push(line);
  }
  if(block&&depth<=0){
   blocks.push(finishBlock(block));
   block=null;
  }
 }
 return blocks;
}
function finishBlock({source,spec,body}){
 const text=body.join('\n');
 const vars=new Map();
 for(const m of text.matchAll(/\bset\s+\$([A-Za-z0-9_]+)\s+([^;\s]+)\s*;/g))vars.set(m[1],m[2]);
 let upstream=null;
 const pass=/\bproxy_pass\s+(https?):\/\/([^;\s\/]+)([^;\s]*)\s*;/.exec(text);
 if(pass){
  let [, scheme, target]=pass;
  if(target.startsWith('$'))target=vars.get(target.slice(1))||'';
  const m=/^([^:\/]+)(?::(\d{1,5}))?$/.exec(target);
  if(m&&HOST.test(m[1])){
   const port=m[2]?Number(m[2]):(scheme==='https'?443:80);
   if(port>0&&port<65536)upstream=Object.freeze({scheme,host:m[1],port});
  }
 }
 const returned=pass?null:/(?:^|\n|;)\s*return\s+(\d{3})/.exec(text);
 const returnStatus=returned?Number(returned[1]):null;
 const lines=body.map(line=>line.trim()).filter(line=>line&&line!=='}'&&!line.startsWith('#'));
 return Object.freeze({source,spec,route:routeFromSpec(spec),upstream,returnStatus,lines:Object.freeze(lines)});
}

function readBundle(file){
 const st=fs.lstatSync(file);
 if(!st.isFile()||st.isSymbolicLink()||st.size>MAX_BUNDLE_BYTES)throw Error('BUNDLE_UNREADABLE');
 return fs.readFileSync(file,'utf8');
}

/** Ordered application routes, each with the block that serves it. */
function routeTable(blocks){
 const table=new Map();
 for(const block of blocks){
  if(!block.route)continue;
  const current=table.get(block.route);
  // Prefer the block that actually proxies over a bare redirect for the same path.
  if(!current||(!current.upstream&&block.upstream))table.set(block.route,block);
 }
 return [...table.values()].slice(0,MAX_ROUTES);
}

function withTimeout(promise,ms,code){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(Object.assign(Error(code),{code})),ms);
 })]).finally(()=>clearTimeout(timer));
}

/** One status line: no redirects, no credentials, a fixed timeout, body discarded. */
function statusOf(method,{scheme='http',host,port,path,timeoutMs=PROBE_TIMEOUT_MS,hostHeader}){
 return new Promise(resolve=>{
  const client=scheme==='https'?https:http;
  let done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);resolve(value);};
  const request=client.request({
   hostname:host,port,path,method,agent:false,
   // Local development upstreams commonly use self-signed certificates. Only a
   // status line is read and nothing is sent to them.
   ...(scheme==='https'?{rejectUnauthorized:false}:{}),
   headers:{Accept:'text/html,*/*',...(hostHeader?{Host:hostHeader}:{})}
  },response=>{
   const status=response.statusCode;
   const location=typeof response.headers.location==='string'?response.headers.location.slice(0,300):null;
   response.destroy();
   finish({ok:true,status,location});
  });
  const timer=setTimeout(()=>{request.destroy();finish({ok:false,error:'TIMEOUT'});},timeoutMs);
  request.on('error',error=>finish({ok:false,error:error.code||'REQUEST_FAILED'}));
  request.end();
 });
}

/**
 * HEAD first. Some apps reject HEAD on a page that loads fine, so a 404, 405 or
 * 501 is confirmed with GET before it is reported.
 */
async function head(target){
 const first=await statusOf('HEAD',target);
 if(!first.ok||![404,405,501].includes(first.status))return first;
 const second=await statusOf('GET',target);
 return second.ok?second:first;
}

function connect({host,port,timeoutMs=PROBE_TIMEOUT_MS}){
 return new Promise(resolve=>{
  const socket=net.connect({host,port});
  let done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);socket.destroy();resolve(value);};
  const timer=setTimeout(()=>finish('TIMEOUT'),timeoutMs);
  socket.once('connect',()=>finish('OPEN'));
  socket.once('error',error=>finish(error.code==='ECONNREFUSED'?'REFUSED':error.code||'FAILED'));
 });
}

const defaultNetwork=Object.freeze({
 async lookup(host){
  const rows=await withTimeout(dns.promises.lookup(host,{all:true,family:4}),PROBE_TIMEOUT_MS,'DNS_TIMEOUT');
  return rows.map(row=>row.address);
 },
 async reverse(address){
  return await withTimeout(dns.promises.reverse(address),PROBE_TIMEOUT_MS,'DNS_TIMEOUT');
 },
 connect,
 head
});

module.exports={routeFromSpec,parseBundle,readBundle,routeTable,head,connect,defaultNetwork,MAX_ROUTES};
