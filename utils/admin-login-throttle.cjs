'use strict';
// DEVPROXY-003: dependency-free admin login throttle. Never stores passwords or tokens.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const LOGIN_THROTTLE_MAX_FAILURES=5;
const LOGIN_THROTTLE_WINDOW_MS=15*60*1000;
const MAX_CLIENT_KEY_LENGTH=128;
const MAX_TRACKED_CLIENTS=4096;
const CLIENT_KEY_PATTERN=/^[A-Za-z0-9:._%-]+$/;

function retryAfterSeconds(pausedUntil,now=Date.now()){
  const until=typeof pausedUntil==='number'?pausedUntil:Date.parse(pausedUntil);
  const current=typeof now==='number'?now:Date.now();
  if(!Number.isFinite(until)||!Number.isFinite(current))return 0;
  return Math.max(0,Math.ceil((until-current)/1000));
}

function clientKeyFromRequest(req){
  const addr=req?.socket?.remoteAddress;
  if(typeof addr!=='string')return 'unknown';
  const key=addr.trim();
  if(!key||key.length>MAX_CLIENT_KEY_LENGTH||!CLIENT_KEY_PATTERN.test(key))return 'unknown';
  return key;
}

function pausedLoginPayload(status){
  return {
    error:'Sign-in paused',
    retryAfterSeconds:Number.isSafeInteger(status?.retryAfterSeconds)?status.retryAfterSeconds:0,
    pausedUntil:Number.isFinite(status?.pausedUntil)?status.pausedUntil:(status?.pausedUntil||null),
  };
}

function sanitizeClientKey(value){
  if(typeof value!=='string')return null;
  const key=value.trim();
  if(!key||key.length>MAX_CLIENT_KEY_LENGTH||!CLIENT_KEY_PATTERN.test(key))return null;
  return key;
}

function sanitizeFailures(list,now){
  if(!Array.isArray(list))return [];
  const out=[];
  for(const ts of list){
    if(!Number.isSafeInteger(ts)||ts>now+1000)continue;
    if(now-ts>=LOGIN_THROTTLE_WINDOW_MS)continue;
    out.push(ts);
  }
  out.sort((a,b)=>a-b);
  return out.slice(-LOGIN_THROTTLE_MAX_FAILURES);
}

function emptyState(){
  return {clients:Object.create(null)};
}

function readThrottleFile(file,now){
  const state=emptyState();
  if(typeof file!=='string'||!file)return state;
  try{
    const st=fs.lstatSync(file);
    if(!st.isFile())return state;
    if(st.mode&0o077)fs.chmodSync(file,0o600);
    const value=JSON.parse(fs.readFileSync(file,'utf8'));
    const clients=value&&typeof value==='object'&&!Array.isArray(value)?value.clients:null;
    if(!clients||typeof clients!=='object'||Array.isArray(clients))return state;
    let tracked=0;
    for(const [rawKey,entry] of Object.entries(clients)){
      const key=sanitizeClientKey(rawKey);
      if(!key||!entry||typeof entry!=='object'||Array.isArray(entry))continue;
      const failures=sanitizeFailures(entry.failures,now);
      if(!failures.length)continue;
      state.clients[key]={failures};
      tracked+=1;
      if(tracked>=MAX_TRACKED_CLIENTS)break;
    }
  }catch{}
  return state;
}

function writeThrottleFile(file,state){
  if(typeof file!=='string'||!file)return;
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const clients={};
  for(const [key,entry] of Object.entries(state.clients)){
    if(!entry||!Array.isArray(entry.failures)||!entry.failures.length)continue;
    clients[key]={failures:entry.failures.slice()};
  }
  const record=JSON.stringify({clients,savedAt:new Date().toISOString()},null,2);
  const temp=file+'.tmp-'+process.pid+'-'+crypto.randomBytes(8).toString('hex');
  try{
    fs.writeFileSync(temp,record,{encoding:'utf8',flag:'wx',mode:0o600});
    fs.renameSync(temp,file);
    fs.chmodSync(file,0o600);
  }catch(e){
    try{fs.unlinkSync(temp);}catch{}
    throw e;
  }
}

function statusFromFailures(failures,now){
  if(failures.length>=LOGIN_THROTTLE_MAX_FAILURES){
    const pausedUntil=failures[0]+LOGIN_THROTTLE_WINDOW_MS;
    return {
      paused:true,
      failures:failures.length,
      retryAfterSeconds:retryAfterSeconds(pausedUntil,now),
      pausedUntil,
    };
  }
  return {paused:false,failures:failures.length,retryAfterSeconds:0,pausedUntil:null};
}

function createAdminLoginThrottle(options={}){
  const file=options.file;
  const nowFn=typeof options.now==='function'?options.now:Date.now;
  let state=readThrottleFile(file,nowFn());

  function persist(){
    writeThrottleFile(file,state);
  }

  function currentFailures(clientKey,now){
    const key=sanitizeClientKey(clientKey)||'unknown';
    const entry=state.clients[key];
    const failures=sanitizeFailures(entry?.failures,now);
    if(failures.length)state.clients[key]={failures};
    else delete state.clients[key];
    return {key,failures};
  }

  function inspect(clientKey){
    const now=nowFn();
    const {failures}=currentFailures(clientKey,now);
    return statusFromFailures(failures,now);
  }

  function recordFailure(clientKey){
    const now=nowFn();
    const {key,failures}=currentFailures(clientKey,now);
    const before=statusFromFailures(failures,now);
    if(before.paused)return before;
    failures.push(now);
    state.clients[key]={failures};
    persist();
    return statusFromFailures(failures,now);
  }

  function clear(clientKey){
    const key=sanitizeClientKey(clientKey)||'unknown';
    if(state.clients[key]){
      delete state.clients[key];
      persist();
    }
  }

  return {
    inspect,
    status:inspect,
    recordFailure,
    clear,
    recordSuccess:clear,
  };
}

module.exports={
  createAdminLoginThrottle,
  createLoginThrottle:createAdminLoginThrottle,
  clientKeyFromRequest,
  retryAfterSeconds,
  pausedLoginPayload,
  LOGIN_THROTTLE_MAX_FAILURES,
  LOGIN_THROTTLE_WINDOW_MS,
};
