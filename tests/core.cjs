/* Deterministic, offline logic/integration checks. Run: node tests/core.cjs */
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const store=new Map();
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const ctx=vm.createContext({window:{},crypto:webcrypto,console,localStorage,structuredClone,Date,TextEncoder,TextDecoder});
const load=file=>vm.runInContext(read(file),ctx,{filename:file});
for(const f of ['diagnostics-v4.js','learn-content-v1.js','learn-content-a.js','learn-content-b.js','learn-content-c.js','learn-content-d.js','learn-transfer-v1.js','learn-v1.js','exam-v1.js','progress-v1.js','tmua-challenge-v1.js','step-bank-v1.js','variety.js','drills.js','step-v1.js','bank-explorer-v1.js'])load(f);
const html=read('index.html');
const literal=html.slice(html.indexOf('[original,syllabus]=')+'[original,syllabus]='.length);
const [old,syllabus]=JSON.parse(literal.slice(0,literal.indexOf(']];')+2));
vm.runInContext(html.slice(html.indexOf('const mod_core='),html.indexOf('const mod_vault='))+'\nwindow.__core=mod_core;window.__engine=mod_engine;',ctx);
const {__core:core,__engine:{Engine},ArenaChallenge,ArenaLearning:learn,ArenaExam:exam,ArenaStep:step,ArenaStepBank:stepQs,ArenaExplorer:explorer}=ctx.window;
const bank=[...old,...ArenaChallenge,...ctx.window.ArenaDrills.bank];
assert.ok(bank.length>108,'challenge bank expanded');
for(const q of bank)assert.equal(core.validate(q).length,0,q.id+': '+core.validate(q).join(', '));
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length,'unique bank ids');
const q=bank[0],t=Date.now(),e=new Engine(bank);
let s=e.start({kind:'practice',mode:'Study',difficulty:'all',questionId:q.id},t);
assert.equal(s.questions.length,1);
assert.equal(s.questions[0].id,q.id);
assert.equal(s.deadline,null);
assert.equal(s.questions[0].correct,undefined,'answer hidden in public view');
assert.equal(e.action(s.id,'get',{},t+5000000).status,'active','untimed study does not expire');
e.action(s.id,'answer',{id:q.id,option:q.correct},t+5000100);
s=e.action(s.id,'submit',{},t+5000200);
assert.equal(s.result.score,1);
assert.equal(e.dashboard(t+5000300).attempts,1);
e.discard(s.id);
assert.equal(e.dashboard(t+5000400).attempts,0,'discard removes session from stats');
for(const paper of ['1','2']){
  const initial=t+6000000;
  let p=e.start({kind:'practice',mode:'Full Paper',paper,difficulty:'all',mock:true},initial);
  assert.equal(p.questions.length,20,'full paper');
  assert.equal(new Set(p.questions.map(q=>q.id)).size,20,'no repeated question ids');
  assert.ok(p.questions.every(q=>String(q.paper)===paper),'paper classification');
  assert.equal(p.deadline-initial,75*60000,'75 minute deadline');
  assert.equal(exam.indices(p,'incomplete').length,20);
  assert.equal(exam.status(p,p.questions[0]),'Incomplete');
  assert.equal(exam.status(p,p.questions[1]),'Unseen');
  const prev=p.questions[0].id;
  p=e.action(p.id,'answer',{id:prev,option:0},initial+100);
  p=e.action(p.id,'flag',{id:prev},initial+200);
  assert.equal(exam.indices(p,'incomplete').length,19);
  assert.equal(exam.indices(p,'flagged').length,1);
  assert.equal(exam.status(p,p.questions[0]),'Complete');
  p=e.action(p.id,'navigate',{index:19},initial+300);
  assert.equal(exam.next(p,'all',1),null);
  assert.ok(exam.render(p,{screen:'review'}).includes('19 incomplete questions'));
  p=e.action(p.id,'submit',{},initial+400);
  assert.equal(p.status,'completed');
  assert.equal(e.dashboard(initial+500).attempts,1,'unanswered not counted as attempted');
  assert.equal(e.dashboard(initial+500).history[0].answered,1,'history tracks actual answered count');
  assert.equal(e.dashboard(initial+500).rating,1200,'solo paper does not alter Elo');
  e.discard(p.id);
  assert.equal(e.dashboard(initial+600).history.length,0);
}
// Repeated mock should draw a different set now that more than 20 items exist per paper.
const freshEngine=new Engine(bank);
let first=freshEngine.start({kind:'practice',mode:'Full Paper',paper:'1',difficulty:'all',mock:true},t+7000000);
freshEngine.action(first.id,'submit',{},t+7000001);
const second=freshEngine.start({kind:'practice',mode:'Full Paper',paper:'1',difficulty:'all',mock:true},t+7100000);
assert.ok(second.questions.some(q=>!first.questions.some(v=>v.id===q.id)),'second mock uses fresh questions');
freshEngine.discard(second.id);
assert.equal(freshEngine.dashboard(t+7100001).history.length,1);
// A previously imported question remains reviewable even if the source is not loaded.
const historical={...q,id:'opentmua-smoke-historical',status:'draft'};
const importedEngine=new Engine([...bank,historical]);
let imp=importedEngine.start({kind:'practice',mode:'Study',source:'external',difficulty:'all',questionId:historical.id},t);
imp=importedEngine.action(imp.id,'submit',{},t+100);
importedEngine.state.bookmarks.push(historical.id);
importedEngine.bank=bank;
imp=importedEngine.start({kind:'practice',mode:'Study',source:'review',pool:'bookmarks',difficulty:'all',questionId:historical.id},t+200);
assert.equal(imp.questions[0].id,historical.id);
importedEngine.discard(imp.id);
console.log('PASS',bank.length,'TMUA bank items / untimed direct practice / both full mocks / review navigator / discard');
const groups=syllabus.flatMap(x=>x.skills);
assert.equal(learn.keys.length,groups.length);
let pools=0;
for(const id of learn.keys){const p=learn.pool(id);assert.ok(p.length>=3,id);pools+=p.length;for(const item of p){assert.ok(item.wrong.length>=3,id);assert.ok(!item.wrong.includes(item.answer),id);}}
const ls={},id=learn.keys[0];
const item=learn.select(ls,id,'adaptive',t);
const nxt=learn.select(ls,id,'adaptive',t,item.key);
assert.notEqual(nxt.key,item.key,'skip selects a different item');
learn.record(ls,id,item,item.correct,false,t);
const a=learn.stateFor(ls,id);
assert.equal(a.attempts,1);
learn.record(ls,id,item,item.correct,false,t+1000);
assert.equal(a.events.at(-1).credit,false,'same-day retry does not grant credit');
const transferSkill=learn.keys.find(id=>learn.pool(id).some(q=>q.type==='transfer'));const transferState={};
const pool=learn.pool(transferSkill);
for(let i=0;i<2;i++){const q=learn.select(transferState,transferSkill,'drill',t);learn.record(transferState,transferSkill,q,q.correct,false,t);}
const check=learn.select(transferState,transferSkill,'check',t);learn.record(transferState,transferSkill,check,check.correct,false,t);
const transfer=learn.select(transferState,transferSkill,'transfer',t);learn.record(transferState,transferSkill,transfer,(transfer.correct+1)%4,false,t);
assert.notEqual(learn.select(transferState,transferSkill,'adaptive',t+1000).key,transfer.key,'wrong transfer no same-day repetition loop');
console.log('PASS',learn.keys.length,'skills and',pools,'exercise variants / skip / mastery evidence');
const filtered=explorer.select(bank,{query:q.id,paper:'all',topic:'all',difficulty:'all',source:'all',progress:'all',sort:'unseen'},new Set(),new Set());
assert.equal(filtered.length,1);
assert.equal(filtered[0].id,q.id);
console.log('PASS bank search exact ID');
assert.equal(new Set(stepQs.map(x=>x.id)).size,stepQs.length);
for(const q of stepQs){
  assert.equal(step.total(q),20,q.id+' must have 20 marks');
  const checks={};
  q.parts.forEach((p,i)=>{assert.equal(p.rubric.reduce((n,r)=>n+r.marks,0),p.marks,q.id+' part '+i);p.rubric.forEach((r,j)=>checks[i+':'+j]=true);});
  assert.equal(step.score(q,checks),20,q.id);
  assert.equal(step.score(q,{}),0,q.id);
}
for(const level of ['2','3']){
  assert.equal(step.ready(level),true,'STEP '+level+' has enough original questions');
  const qs=step.mockPool(level),m={ids:qs.map(q=>q.id),answers:{}};
  assert.equal(qs.length,12);assert.equal(step.mockTotal(m),0);
  for(const q of qs){const checks={};q.parts.forEach((p,i)=>p.rubric.forEach((r,j)=>checks[i+':'+j]=true));m.answers[q.id]={checks};}
  assert.equal(step.mockTotal(m),120,'best six scores cap at 120');
}
console.log('PASS',stepQs.length,'STEP questions and rubrics / both mock pools / best-six scoring');
