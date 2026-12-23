'use strict';
/**
 * Calliope's memory of solved incidents: symptom, cause, fix and proof.
 * Lessons are data. They help her recognize a repeat and say what worked, and
 * they never add a fix kind or skip an approval: every proposal is derived
 * again from the current evidence.
 */
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');

const MAX_LESSONS=200;
const MAX_INCIDENTS=200;
const text=(value,max=400)=>typeof value==='string'?value.slice(0,max):'';

function createCalliopeLessons({directory,now=Date.now}={}){
 if(typeof directory!=='string'||!path.isAbsolute(directory))throw Error('INVALID_LESSON_STORE');
 const file=path.join(directory,'lessons.json');

 function load(){
  try{
   const value=JSON.parse(fs.readFileSync(file,'utf8'));
   return {lessons:Array.isArray(value.lessons)?value.lessons:[],
    incidents:value.incidents&&typeof value.incidents==='object'?value.incidents:{}};
  }catch{return {lessons:[],incidents:{}};}
 }
 function save(state){
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  const temp=file+'.'+crypto.randomBytes(4).toString('hex')+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(state,null,2)+'\n',{mode:0o600,flag:'wx'});
  fs.renameSync(temp,file);
 }
 const signature=(cause,source,fixKind)=>[cause,source||'-',fixKind||'outside'].join('|');

 function record(state,{diagnosis,fixKind,fix,after}){
  const id=signature(diagnosis.cause,diagnosis.source,fixKind);
  const stamp=new Date(now()).toISOString();
  const existing=state.lessons.find(l=>l.id===id);
  const lesson={
   id,cause:text(diagnosis.cause,40),fixKind:fixKind||null,route:text(diagnosis.route,160),
   source:text(diagnosis.source,160)||null,symptom:text(diagnosis.title,160),
   evidence:(diagnosis.evidence||[]).slice(0,4).map(line=>text(line)),fix:text(fix),
   proof:{before:{cause:diagnosis.cause,status:diagnosis.status??null},
    after:{cause:text(after?.cause,40),status:after?.status??null},at:stamp},
   count:(existing?.count||0)+1,firstSeen:existing?.firstSeen||stamp,lastSeen:stamp
  };
  state.lessons=[lesson,...state.lessons.filter(l=>l.id!==id)].slice(0,MAX_LESSONS);
  return lesson;
 }

 /** A fix was applied and verified: remember it. */
 function solved({diagnosis,fixKind,fix,after}){
  const state=load();
  const lesson=record(state,{diagnosis,fixKind,fix,after});
  delete state.incidents[diagnosis.route];
  save(state);
  return lesson;
 }

 /**
  * Feed every scan through here. Failing routes become open incidents; a route
  * that recovers without a Pierloom change teaches that too.
  */
 function observe(diagnoses){
  const state=load();
  const learned=[];
  for(const d of diagnoses){
   const open=state.incidents[d.route];
   if(d.failing){
    if(!open||open.cause!==d.cause)
     state.incidents[d.route]={...d,evidence:(d.evidence||[]).slice(0,4),since:new Date(now()).toISOString()};
   }else if(open){
    learned.push(record(state,{diagnosis:open,fixKind:null,
     fix:'It recovered without any Pierloom change (the app was started or repaired).',after:d}));
    delete state.incidents[d.route];
   }
  }
  const keys=Object.keys(state.incidents);
  for(const key of keys.slice(MAX_INCIDENTS))delete state.incidents[key];
  save(state);
  return learned;
 }

 /** The most relevant earlier lesson for a diagnosis, preferring the same app. */
 function recall(diagnosis){
  const lessons=load().lessons.filter(l=>l&&l.cause===diagnosis.cause);
  return lessons.find(l=>l.source===diagnosis.source)||lessons.find(l=>l.fixKind)||null;
 }

 const all=()=>load().lessons;

 return Object.freeze({solved,observe,recall,all});
}

module.exports={createCalliopeLessons};
