'use strict';
/**
 * Calliope finds a cause, proposes a reviewed fix, applies it only after a
 * one-use approval, verifies it, can undo it, and remembers it.
 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs/promises');
const fsSync=require('node:fs');
const http=require('node:http');
const os=require('node:os');
const path=require('node:path');
const {execFile}=require('node:child_process');

const ROOT=path.join(__dirname,'../..');
const {parseBundle,routeFromSpec,head}=require('../../utils/calliope-route-observer.cjs');
const {createCalliopeRouteDoctor}=require('../../utils/calliope-route-doctor.cjs');
const {createCalliopeLessons}=require('../../utils/calliope-lessons.cjs');
const {createCalliopeFixDesk,diffBundles}=require('../../utils/calliope-fix-desk.cjs');
const {createRouteConversation,classifyQuestion}=require('../../utils/calliope-route-conversation.cjs');
const {createOwnerHealReviewGate}=require('../../utils/rc2-owner-heal-review-gate.cjs');
const {readRouteReport}=require('../../utils/calliope-route-report-grounding.cjs');
const {createProductionRouteMutationService}=require('../../utils/production-route-mutation.cjs');
const {disposableBrokenLyraSource}=require('../../utils/calliope-nextjs-redirect-fixture.cjs');

const SESSION='a'.repeat(64),OTHER='b'.repeat(64);
const block=(route,host,port=80)=>`location ${route} {\n  set $up ${host}:${port};\n  proxy_pass http://$up;\n}\n`;

/** DNS, TCP and HTTP answers described as data. */
function fakeNetwork({names={},proxy={},direct={},refused=[]}){
 const addresses=new Map();let n=1;
 const addressOf=name=>{if(!addresses.has(name))addresses.set(name,'10.0.0.'+n++);return addresses.get(name);};
 return {
  async lookup(host){
   if(!names[host])throw Object.assign(Error('nope'),{code:'ENOTFOUND'});
   return names[host].map(addressOf);
  },
  async reverse(address){
   for(const [name,value] of addresses)if(value===address)return [name+'.devproxy'];
   return [];
  },
  async connect({host}){
   for(const [name,value] of addresses)if(value===host)return refused.includes(name)?'REFUSED':'OPEN';
   return 'FAILED';
  },
  async head({host,path:p}){
   const table=host==='dev-proxy'?proxy:direct[host]||{};
   const value=typeof table==='function'?table(p):table[p];
   if(value===undefined)return {ok:true,status:404,location:null};
   return typeof value==='number'?{ok:true,status:value,location:null}:{ok:true,...value};
  }
 };
}

async function workspace(t,apps={}){
 const root=await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(),'calliope-routes-')));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 for(const d of ['apps','overrides','utils','build','build/sites-enabled','.artifacts','spool'])
  await fs.mkdir(path.join(root,d),{mode:0o700});
 await fs.copyFile(path.join(ROOT,'utils/generateAppsBundle.js'),path.join(root,'utils/generateAppsBundle.js'));
 for(const [name,body] of Object.entries(apps))await fs.writeFile(path.join(root,'apps',name),body);
 const generate=()=>new Promise((resolve,reject)=>execFile(process.execPath,[path.join(root,'utils/generateAppsBundle.js')],
  {cwd:root},error=>error?reject(error):resolve()));
 await generate();
 const paths={
  root,generate,
  bundle:path.join(root,'build/sites-enabled/apps.generated.conf'),
  diagnostics:path.join(root,'.artifacts/bundle-diagnostics.json'),
  reports:path.join(root,'.artifacts/reports'),
  heartbeat:path.join(root,'spool/worker-heartbeat'),
  app:name=>path.join(root,'apps',name)
 };
 return paths;
}

function assemble(space,network){
 const reloads=[];
 const mutation=createProductionRouteMutationService({
  root:space.root,generateBundle:space.generate,
  lock:{acquire:async()=>({release:async()=>{}})},
  activation:{activate:async({expectedBundleSha256})=>{
   reloads.push(expectedBundleSha256);
   return {status:'RELOAD_AND_VERIFICATION_REPORTED',productionChangeAuthorized:false,liveAttested:false};
  }}
 });
 const doctor=createCalliopeRouteDoctor({bundleFile:space.bundle,diagnosticsFile:space.diagnostics,
  reportsDir:space.reports,network});
 const lessons=createCalliopeLessons({directory:path.join(space.root,'.artifacts/calliope')});
 const desk=createCalliopeFixDesk({root:space.root,artifactsDir:path.join(space.root,'.artifacts'),
  doctor,lessons,mutation:()=>mutation,reviewGate:createOwnerHealReviewGate(),
  heartbeatFile:space.heartbeat,settleMs:0});
 const conversation=createRouteConversation({doctor,desk,lessons});
 return {doctor,lessons,desk,conversation,mutation,reloads};
}

test('location specs become one route each, including the regex form apps use',()=>{
 assert.equal(routeFromSpec('^~ /lyra/'),'/lyra/');
 assert.equal(routeFromSpec('= /_next'),null);
 assert.equal(routeFromSpec('~ ^/airluum(/|$)'),'/airluum/');
 assert.equal(routeFromSpec('@fallback'),null);
 const [one]=parseBundle('# source: apps/a.conf\n'+block('/a/','web',3000));
 assert.deepEqual({...one.upstream},{scheme:'http',host:'web',port:3000});
 assert.equal(one.source,'apps/a.conf');
});

test('a HEAD the app rejects is confirmed with GET before it counts',async t=>{
 const server=http.createServer((req,res)=>{res.statusCode=req.method==='HEAD'?404:200;res.end();});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const result=await head({host:'127.0.0.1',port:server.address().port,path:'/'});
 assert.equal(result.status,200);
});

test('each failing route gets a named cause with its evidence',async t=>{
 const space=await workspace(t,{
  'gone.conf':block('/gone/','gone-web'),
  'dead.conf':block('/dead/','dead-web'),
  'encast.conf':block('/encast/','web'),
  'constitution.conf':block('/constitution/','web'),
  'shared.conf':block('/shared/','app'),
  'loop.conf':block('/loop/','loop-web'),
  'slash.conf':block('/slash/','slash-web'),
  'stale.conf':block('/stale/','stale-web')
 });
 const network=fakeNetwork({
  names:{'dead-web':['dead-web'],web:['encast-web-1'],app:['shared-dev','other-app'],
   'loop-web':['loop-web'],'slash-web':['slash-web'],'stale-web':['stale-web']},
  refused:['dead-web','other-app'],
  proxy:{'/gone/':503,'/dead/':502,'/encast/':200,'/constitution/':404,'/shared/':200,
   '/loop/':{status:308,location:'/loop'},'/loop':{status:301,location:'/loop/'},
   '/slash/':{status:308,location:'/slash'},'/slash':200},
  direct:{'stale-web':{'/stale/':200}}
 });
 const {doctor}=assemble(space,network);
 const result=await doctor.scan();
 const cause=Object.fromEntries(result.diagnoses.map(d=>[d.route,d.cause]));
 assert.deepEqual(cause,{
  '/gone/':'NAME_NOT_FOUND','/dead/':'CONNECTION_REFUSED','/encast/':'HEALTHY',
  '/constitution/':'WRONG_APP','/shared/':'SHARED_NAME','/loop/':'REDIRECT_LOOP',
  '/slash/':'HEALTHY','/stale/':'NOT_LOADED'
 });
 const gone=result.diagnoses.find(d=>d.route==='/gone/');
 assert.match(gone.evidence.join(' '),/“gone-web” does not resolve/);
 assert.equal(result.diagnoses.find(d=>d.route==='/shared/').suggestion,'shared-dev');
 // The report it writes is the one the rest of Calliope already reads.
 const report=readRouteReport({root:space.root});
 assert.equal(report.ok,true);
 assert.equal(report.report.summary['local-proxy']['/gone/'].status,503);
 assert.ok(doctor.reportAge()<60000);
});

test('route questions are recognised; documentation questions are left alone',()=>{
 const routes=['/iwish/','/kyzmet-os/','/constitution/'];
 assert.deepEqual(classifyQuestion('why is iwish down?',routes),{intent:'route',route:'/iwish/'});
 assert.deepEqual(classifyQuestion('is kyzmet os working',routes),{intent:'route',route:'/kyzmet-os/'});
 assert.deepEqual(classifyQuestion('fix /constitution/',routes),{intent:'route',route:'/constitution/'});
 assert.deepEqual(classifyQuestion('run a fresh scan',routes),{intent:'scan'});
 assert.deepEqual(classifyQuestion('what are the route conflicts?',routes),{intent:'conflicts'});
 assert.deepEqual(classifyQuestion('what have you learned?',routes),{intent:'history'});
 assert.equal(classifyQuestion('how do I add a route?',routes),null);
 assert.equal(classifyQuestion('what is Calliope?',routes),null);
});

test('propose, approve once, apply, verify, undo, and recognise the repeat',async t=>{
 const space=await workspace(t,{'demo.conf':block('/demo/','demo-web')});
 let served=false;
 const network=fakeNetwork({names:{'demo-web':['demo-web'],'other-web':['other-web']},
  proxy:p=>p==='/extra/'?(served?200:404):200,direct:{'other-web':{'/extra/':200}}});
 const tools=assemble(space,network);
 // A route file added by hand is not served until the bundle is regenerated.
 await fs.writeFile(space.app('extra.conf'),block('/extra/','other-web'));
 const original=await fs.readFile(space.bundle);
 await fs.writeFile(space.heartbeat,'now\n');

 const first=await tools.conversation.sweep(SESSION);
 assert.equal(first.proposals.length,1,first.answer);
 const proposal=first.proposals[0];
 assert.equal(proposal.kind,'regenerate-routes');
 assert.match(proposal.changes.join('\n'),/Add location \/extra\//);
 assert.deepEqual(await fs.readFile(space.bundle),original,'proposing changes nothing');

 const stolen=await tools.desk.apply({id:proposal.id,ticket:proposal.ticket,sessionBinding:OTHER});
 assert.equal(stolen.code,'APPROVAL_REJECTED');
 assert.deepEqual(await fs.readFile(space.bundle),original);

 const again=(await tools.conversation.sweep(SESSION)).proposals[0];
 served=true;
 const applied=await tools.desk.apply({id:again.id,ticket:again.ticket,sessionBinding:SESSION});
 assert.equal(applied.ok,true,applied.message);
 assert.equal(applied.canUndo,true);
 assert.equal(applied.verified,true);
 assert.match(applied.message,/I tested it: \/extra\/ answers 200/);
 assert.match(String(await fs.readFile(space.bundle)),/location \/extra\//);
 assert.equal(tools.reloads.length,1);
 const replay=await tools.desk.apply({id:again.id,ticket:again.ticket,sessionBinding:SESSION});
 assert.equal(replay.ok,false,'an approval works once');

 served=false;
 const undone=await tools.desk.undo({fixId:applied.fixId});
 assert.equal(undone.ok,true,undone.message);
 assert.match(undone.message,/\/extra\/ answers 404/);
 assert.deepEqual(await fs.readFile(space.bundle),original);
 assert.equal((await tools.desk.undo({fixId:applied.fixId})).code,'NOTHING_TO_UNDO');
 served=false;
 const repeat=(await tools.conversation.sweep(SESSION)).proposals[0];
 assert.equal(repeat.kind,'regenerate-routes');
 assert.ok(repeat.recognized,'she recognises the incident she solved before');
});

test('a regeneration the proxy does not serve is never reported as done',async t=>{
 const space=await workspace(t,{'demo.conf':block('/demo/','demo-web')});
 const tools=assemble(space,fakeNetwork({names:{'demo-web':['demo-web']},
  proxy:p=>p==='/extra/'?404:200,direct:{'demo-web':{'/extra/':200}}}));
 await fs.writeFile(space.heartbeat,'now\n');
 await fs.writeFile(space.app('extra.conf'),block('/extra/','demo-web'));
 const proposal=(await tools.conversation.sweep(SESSION)).proposals[0];
 const applied=await tools.desk.apply({id:proposal.id,ticket:proposal.ticket,sessionBinding:SESSION});
 assert.equal(applied.verified,false);
 assert.doesNotMatch(applied.message,/^Done/);
 assert.match(applied.message,/not serving it yet: \/extra\/ answers 404/);
 assert.equal(tools.lessons.all().length,0,'an unproven fix teaches nothing');
});

test('nothing is changed when the reload helper is not running',async t=>{
 const space=await workspace(t,{'demo.conf':block('/demo/','demo-web')});
 const tools=assemble(space,fakeNetwork({names:{'demo-web':['demo-web']},proxy:{'/demo/':200}}));
 await fs.writeFile(space.app('extra.conf'),block('/extra/','demo-web'));
 const original=await fs.readFile(space.bundle);
 const proposal=(await tools.conversation.sweep(SESSION)).proposals[0];
 const result=await tools.desk.apply({id:proposal.id,ticket:proposal.ticket,sessionBinding:SESSION});
 assert.equal(result.code,'RELOAD_WORKER_NOT_RUNNING');
 assert.deepEqual(await fs.readFile(space.bundle),original);
 assert.equal(tools.reloads.length,0);
 assert.equal(fsSync.existsSync(path.join(space.root,'.artifacts/route-mutation-inflight')),false);
});

test('a route file that changes after review is not applied',async t=>{
 const space=await workspace(t,{'demo.conf':block('/demo/','demo-web')});
 const tools=assemble(space,fakeNetwork({names:{'demo-web':['demo-web']},proxy:{'/demo/':200}}));
 await fs.writeFile(space.heartbeat,'now\n');
 await fs.writeFile(space.app('extra.conf'),block('/extra/','demo-web'));
 const original=await fs.readFile(space.bundle);
 const proposal=(await tools.conversation.sweep(SESSION)).proposals[0];
 await fs.writeFile(space.app('extra.conf'),block('/extra/','somewhere-else'));
 const result=await tools.desk.apply({id:proposal.id,ticket:proposal.ticket,sessionBinding:SESSION});
 assert.equal(result.code,'CHANGED_SINCE_PROPOSAL');
 assert.deepEqual(await fs.readFile(space.bundle),original);
});

test('a block the proxy is not serving is fixed by a reload that changes no file',async t=>{
 const space=await workspace(t,{'demo.conf':block('/demo/','demo-web')});
 let loaded=false;
 const tools=assemble(space,fakeNetwork({names:{'demo-web':['demo-web']},
  proxy:()=>loaded?200:404,direct:{'demo-web':{'/demo/':200}}}));
 await fs.writeFile(space.heartbeat,'now\n');
 const original=await fs.readFile(space.bundle);
 const reply=await tools.conversation.one('/demo/',SESSION);
 assert.equal(reply.proposals[0].kind,'reload-nginx',reply.answer);
 loaded=true;
 const result=await tools.desk.apply({id:reply.proposals[0].id,ticket:reply.proposals[0].ticket,sessionBinding:SESSION});
 assert.equal(result.verified,true,result.message);
 assert.equal(result.canUndo,false);
 assert.deepEqual(await fs.readFile(space.bundle),original);
});

test('the reviewed redirect repair applies with approval and undo restores the file',async t=>{
 const source=disposableBrokenLyraSource();
 const space=await workspace(t,{'lyra.conf':source});
 let repaired=false;
 const tools=assemble(space,fakeNetwork({names:{},
  proxy:p=>repaired?200:p==='/lyra/'?{status:308,location:'/lyra'}:{status:301,location:'/lyra/'}}));
 await fs.writeFile(space.heartbeat,'now\n');
 const reply=await tools.conversation.one('/lyra/',SESSION);
 const proposal=reply.proposals.find(p=>p.kind==='nextjs-redirect');
 assert.ok(proposal,reply.answer);
 assert.equal(await fs.readFile(space.app('lyra.conf'),'utf8'),source);
 repaired=true;
 const result=await tools.desk.apply({id:proposal.id,ticket:proposal.ticket,sessionBinding:SESSION});
 assert.equal(result.ok,true,result.message);
 assert.notEqual(await fs.readFile(space.app('lyra.conf'),'utf8'),source);
 assert.equal((await tools.desk.undo({fixId:result.fixId})).ok,true);
 assert.equal(await fs.readFile(space.app('lyra.conf'),'utf8'),source);
});

test('lessons remember a recovery and never add a kind of fix',async t=>{
 const directory=await fs.mkdtemp(path.join(os.tmpdir(),'calliope-lessons-'));
 t.after(()=>fs.rm(directory,{recursive:true,force:true}));
 const lessons=createCalliopeLessons({directory});
 const failing={route:'/iwish/',source:'apps/iwish.conf',cause:'NAME_NOT_FOUND',failing:true,
  title:'Upstream name not found on the proxy network',status:503,evidence:['x']};
 lessons.observe([failing]);
 const learned=lessons.observe([{...failing,cause:'HEALTHY',failing:false,status:200}]);
 assert.equal(learned.length,1);
 assert.equal(learned[0].fixKind,null);
 assert.match(lessons.recall(failing).fix,/recovered without any Pierloom change/);
 const stored=JSON.parse(await fs.readFile(path.join(directory,'lessons.json'),'utf8'));
 assert.equal(stored.lessons.length,1);
 assert.equal((await fs.stat(path.join(directory,'lessons.json'))).mode&0o777,0o600);
});

test('a bundle difference lists only the blocks that change',()=>{
 const live='# source: apps/a.conf\n'+block('/a/','web');
 const next='# source: apps/a.conf\n'+block('/a/','api');
 const changes=diffBundles(live,next);
 assert.equal(changes.length,1);
 assert.equal(changes[0].type,'change');
 assert.ok(changes[0].lines.includes('+ set $up api:80;'));
 assert.deepEqual(diffBundles(live,live),[]);
});
