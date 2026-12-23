'use strict';
/**
 * Turns an owner's question into fresh route evidence and a plain answer.
 * Deterministic and local: no model is consulted, and nothing is changed here.
 * Anything that would change a route is returned as a proposal to approve.
 */
const {isTechnical,segment}=require('./calliope-route-doctor.cjs');

const squash=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
const DOCS=/^(?:how (?:do|can|could|should|would) (?:i|we|you)|what does|where (?:can|do|is).*documented)\b/i;
const HISTORY=/\b(?:lessons?|what (?:have|did) you (?:learn\w*|fix\w*)|remember|fix history|undo)\b/i;
const CONFLICT=/\bconflicts?\b/i;
const SCAN=/\b(?:(?:fresh|new|re-?)\s*scan|scan (?:my |the |all )?(?:routes|apps)|run (?:a )?(?:scan|self.?check|health check)|self.?check|check (?:my |all |the )?(?:routes|apps|applications)|(?:what|anything)(?:'s| is)? (?:wrong|broken|failing|down)|which (?:routes|apps|applications) (?:are )?(?:wrong|broken|failing|down)|fix (?:everything|all|my routes|the errors))\b/i;
const OPERATIONAL=/\b(?:why|wrong|fail\w*|errors?|down|up|broken|fix\w*|diagnose\w*|status|health\w*|working|work|reachable|check|still|issue|problem|showing|loading|load|respond\w*|50\d|404)\b/i;

const NEXT_STEP={
 NAME_NOT_FOUND:'Start that app from its own project, or attach its container to the proxy network. I report other projects\' apps; I do not start them.',
 CONNECTION_REFUSED:'Start the app so it listens on that port. I do not start other projects\' apps.',
 TIMEOUT:'The app is not answering in time. Check it in its own project.',
 APP_ERROR:'This error comes from the app itself, so its logs are the place to look.',
 APP_NOT_FOUND:'The app answered "not found". Check that it serves this base path.',
 WRONG_APP:'This route needs a name that only its own app answers to. Change the upstream in its route file once that app is running.',
 REDIRECT_LOOP:'I can offer the reviewed redirect repair when the route file matches it.',
 NOT_LOADED:'A reload should fix this.',
 PROXY_ERROR:'The app answers directly, so compare the route file with what the app expects.',
 ROUTE_MISSING:'Add one with New route, or regenerate if the route file already exists.',
 SIGN_IN:'That is expected for a protected app.',
 SHARED_NAME:'Point the route at the one container\'s own name so nginx cannot pick a neighbor.',
 UNKNOWN:'I could not establish a cause, so I will not guess at a fix.',
 HEALTHY:''
};

const attention=d=>d.failing||d.cause==='SHARED_NAME';
const when=iso=>new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});

function describe(d,lesson){
 const lines=[`${d.route} — ${d.title}${d.status?` (${d.status})`:''}.`];
 for(const fact of d.evidence)lines.push('• '+fact);
 const next=d.cause==='SHARED_NAME'&&d.suggestion?
  `In ${d.source}, use “${d.suggestion}” instead of “${d.host}”.`:NEXT_STEP[d.cause];
 if(next)lines.push('Next: '+next);
 if(lesson)lines.push(`I have seen this before (${when(lesson.lastSeen)}${lesson.route!==d.route?', on '+lesson.route:''}). ${lesson.fix}`);
 return lines.join('\n');
}

function matchRoute(query,routes){
 const explicit=(query.match(/\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*\/?/g)||[])
  .map(r=>r.replace(/[.?!]+$/,'').replace(/\/$/,'')+'/');
 const exact=explicit.find(r=>routes.includes(r));
 if(exact)return exact;
 const q=query.toLowerCase();
 const primary=routes.filter(r=>!isTechnical(r));
 for(const route of primary){
  const name=segment(route);
  const spaced=name.toLowerCase().replace(/[-_]+/g,'[\\s_-]*').replace(/[.]/g,'\\.');
  if(new RegExp('(?:^|[^a-z0-9])'+spaced+'(?:$|[^a-z0-9])').test(q))return route;
 }
 return explicit.find(r=>primary.some(p=>squash(segment(p))===squash(segment(r))))||explicit[0]||null;
}

function classifyQuestion(query,routes){
 if(typeof query!=='string'||!query.trim()||query.length>512||DOCS.test(query.trim()))return null;
 if(HISTORY.test(query))return {intent:'history'};
 if(CONFLICT.test(query))return {intent:'conflicts'};
 const route=matchRoute(query,routes);
 if(route&&(OPERATIONAL.test(query)||query.trim().startsWith('/')))return {intent:'route',route};
 if(SCAN.test(query))return {intent:'scan'};
 return null;
}

const FLAGS=Object.freeze({ok:true,mode:'local_route_doctor',usedAI:false,healingPerformed:false,
 liveAttested:false,executionAuthorized:false,productionChangeAuthorized:false,networkTransferAuthorized:false});

function createRouteConversation({doctor,desk,lessons}={}){
 if(!doctor||!desk||!lessons)throw Error('INVALID_ROUTE_CONVERSATION');
 const reply=(answer,extra={})=>({...FLAGS,answer,sources:['fresh route check'],proposals:[],fixes:[],...extra});

 async function withProposals(lines,diagnoses,sessionBinding,extra){
  const {proposals,notes}=await desk.propose(diagnoses,sessionBinding);
  lines.push(...notes);
  if(proposals.length){
   const recognized=proposals.find(p=>p.recognized);
   lines.push(recognized?
    `I recognize this from ${when(recognized.recognized.when)}: the same fix worked, so I have it ready. Review it and press Approve.`:
    'I have a fix ready. Review the exact change and press Approve; nothing changes until you do.');
   if(!desk.workerReady())lines.push('The reload worker on your Mac is not running, so Approve will not change anything yet.');
  }
  return reply(lines.join('\n'),{...extra,proposals});
 }

 /** A full fresh scan plus diagnosis. Also used by Self-Check. */
 async function sweep(sessionBinding){
  const result=await doctor.scan();
  const learned=lessons.observe(result.diagnoses);
  const bad=result.diagnoses.filter(attention);
  const good=result.diagnoses.filter(d=>!attention(d));
  const lines=[`I just checked ${result.routesChecked} routes and saved a new report.`];
  if(good.length)lines.push(`Responding: ${good.map(d=>segment(d.route)).join(', ')}.`);
  if(bad.length){
   // An app's sub-paths that fail for the same reason are listed under it once.
   const shown=bad.filter(d=>!bad.some(o=>o!==d&&d.route.startsWith(o.route)&&o.cause===d.cause));
   lines.push(`Needs attention (${shown.length}):`);
   for(const d of shown){
    const under=bad.filter(o=>o!==d&&o.route.startsWith(d.route)&&o.cause===d.cause).length;
    const why=d.evidence.find(e=>/resolves|listening|accepts|does not resolve|redirects|directly/i.test(e)&&!/^The proxy/.test(e));
    const lesson=lessons.recall(d);
    lines.push(`• ${d.route} — ${d.title}.${why?' '+why:''}${under?` (${under} more ${under===1?'path':'paths'} under it.)`:''}${lesson?` (Seen before, ${when(lesson.lastSeen)}.)`:''}`);
   }
   lines.push('Ask about any one of them for the evidence and the next step.');
  }else lines.push('Nothing needs attention.');
  for(const l of learned)lines.push(`${l.route} has recovered since the last check. I noted how.`);
  return withProposals(lines,result.diagnoses,sessionBinding,{diagnoses:result.diagnoses,checkedAt:result.generatedAt});
 }

 async function one(route,sessionBinding){
  if(doctor.reportAge()>doctor.staleAfterMs)await doctor.scan().then(r=>lessons.observe(r.diagnoses));
  const d=await doctor.diagnose(route);
  lessons.observe([d]);
  return withProposals([describe(d,lessons.recall(d))],[d],sessionBinding,{diagnoses:[d]});
 }

 async function conflicts(sessionBinding){
  const result=await doctor.scan();
  lessons.observe(result.diagnoses);
  const found=result.conflicts;
  const lines=[];
  if(found.total===null)lines.push('I could not read the generator\'s record of conflicts.');
  else if(!found.total)lines.push('I just regenerated a fresh report: there are no route conflicts in the current bundle.');
  else{
   const settled=found.total===1?'conflict, settled':found.total===2?'conflicts, both settled':'conflicts, all settled';
   lines.push(`${found.total} route ${settled} by the override taking precedence:`);
   for(const c of found.details)lines.push(`• ${c.route}: ${c.kept} is used; the block in ${c.dropped} is skipped.`);
   lines.push('No change is needed unless that app should own the path instead.');
  }
  return reply(lines.join('\n'),{checkedAt:result.generatedAt});
 }

 function historyAnswer(){
  const learned=lessons.all(),fixes=desk.history();
  const lines=[];
  if(!learned.length)lines.push('I have no solved incidents saved yet.');
  else{
   lines.push(`Lessons I keep (${learned.length}):`);
   for(const l of learned.slice(0,8))lines.push(`• ${l.route}: ${l.symptom}. ${l.fix} (${when(l.lastSeen)}${l.count>1?`, ${l.count} times`:''})`);
  }
  return reply(lines.join('\n'),{fixes:fixes.filter(f=>f.canUndo&&!f.undone).slice(0,3)
   .map(f=>({fixId:f.id,title:f.title,route:f.route,appliedAt:f.appliedAt}))});
 }

 async function answer(query,sessionBinding){
  const asked=classifyQuestion(query,doctor.knownRoutes());
  if(!asked)return null;
  if(asked.intent==='history')return historyAnswer();
  if(asked.intent==='conflicts')return conflicts(sessionBinding);
  if(asked.intent==='route')return one(asked.route,sessionBinding);
  return sweep(sessionBinding);
 }

 return Object.freeze({answer,sweep,one});
}

module.exports={createRouteConversation,classifyQuestion,matchRoute,describe};
