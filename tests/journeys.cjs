// Exercise site actions offline with disposable local data and simulated server responses.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),html=read('index.html');
const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const ctx=vm.createContext({window:{localStorage:storage,sessionStorage:storage},location:{pathname:'/tmua-arena/'},localStorage:storage,sessionStorage:storage,console,structuredClone,crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,atob,btoa,Date,setInterval:()=>1,clearInterval(){},confirm:()=>true,document:{querySelector:()=>null,getElementById:()=>true}});
for(const m of html.matchAll(/<script src="\.\/([^"?]+)/g))vm.runInContext(read(m[1]),ctx,{filename:m[1]});
const script=html.slice(html.indexOf('const mod_core='),html.indexOf('const mod_app='));
vm.runInContext(script+'\nwindow.engine=mod_engine;window.vault=mod_vault;',ctx);
const w=ctx.window,raw=html.split('[original,syllabus]=')[1],[old,groups]=JSON.parse(raw.slice(0,raw.indexOf(']];')+2)),bank=[...old,...w.ArenaChallenge],e=new w.engine.Engine(bank),l=w.ArenaLearning;
(async()=>{
const dash=e.dashboard();assert.match(w.ArenaPrep.hub(dash,{}),/data-go/);assert.match(w.ArenaPrep.mocks(),/data-mock/);assert.ok(w.ArenaPrep.sources().includes('https:'));
const run=l.suggest(e.state,groups,'mixed',8);assert.ok(run.length);for(const id of run){const q=l.select(e.state,id);l.record(e.state,id,q,q.correct,false)}
assert.ok(l.syllabus(groups,e.state).length>300);assert.ok(w.ArenaProgress.dashboard(dash,l.progressMap(e.state,groups),150,groups).length>100);
for(const mode of ['Bullet','Blitz','Standard','Rapid','Full Paper'])for(const kind of ['practice','bot']){
const s=e.start({mode,kind,difficulty:'all',bot:1600});const q=s.questions[0];e.action(s.id,'answer',{id:q.id,option:0});e.action(s.id,'flag',{id:q.id});assert.ok(e.action(s.id,'get').flags[q.id]);assert.equal(e.action(s.id,'submit').status,'completed');assert.equal(e.dashboard().attempts,1);e.discard(s.id);assert.equal(e.dashboard().rating,1200)}
const v=new w.vault.Vault();await v.save(e.state);assert.equal(v.guest().sessions.length,0);await v.register('TempLocal','test-only-secret',e.state);v.logout();assert.ok((await v.login('TempLocal','test-only-secret')).learning);await assert.rejects(v.login('TempLocal','wrong'));
for(const f of ['friendPage','accountPage','leaderboardPage','communityPage'])assert.ok(w.ArenaOnline[f]().length>40,f);
const app={isConnected:true,querySelector:()=>null};w.ArenaStep.render(app);assert.match(app.innerHTML,/STEP/);w.ArenaStep.cleanup();
console.log('PASS home, resources, mixed learning, progress, all solo/bot formats, rating rollback, encrypted profiles, online page rendering, STEP landing. No live network.');
})().catch(err=>{console.error(err);process.exitCode=1});
const customEngine=new w.engine.Engine(bank);
const params={mode:'Study',kind:'practice',difficulty:'all',source:'review',questionIds:[bank[10].id,bank[3].id,bank[0].id]};
for(const questionIds of [[],[bank[0].id,bank[0].id],['missing'],bank.slice(0,21).map(q=>q.id)])assert.throws(()=>customEngine.start({...params,questionIds}));
const custom=customEngine.start(params);
assert.deepEqual(Array.from(custom.questions,q=>q.id),params.questionIds);
assert.equal(custom.deadline,null);
assert.equal(customEngine.action(custom.id,'navigate',{index:2}).index,2);
assert.equal(customEngine.action(custom.id,'submit').result.score,0);
console.log('PASS custom set order, validation, navigation and submission');
const coach=w.ArenaCoach;
for(const paper of ['1','2'])for(const length of [5,10,20]){
 const formCode=paper+'-'+length+'-abcd1234',args={kind:'practice',mode:'Full Paper',mock:true,paper,difficulty:'all',formCode};
 const timed=new w.engine.Engine([...bank,...w.ArenaDrills.bank]);
 const start=Date.now(),a=timed.start(args,start);
 assert.equal(a.questions.length,length);assert.equal(a.deadline,start+length*225000);
 assert.ok(a.questions.every(q=>q.paper===+paper&&!q.id.startsWith('drill-')&&!('correct'in q)));
 timed.action(a.id,'answer',{id:a.questions[0].id,option:0},start+5);
 const end=timed.action(a.id,'get',{},a.deadline);
 assert.equal(end.status,'completed');assert.equal(coach.missed(end).length,length-end.result.score);
 assert.ok(coach.recap(end).includes(formCode));
 const picks=coach.suggest(timed,a.deadline+864000000);assert.equal(picks.length,5);assert.equal(new Set(picks.map(x=>x.q.family)).size,5);
 assert.ok(picks[0].why.includes('review'));
 const b=timed.start(args,a.deadline+1);assert.deepEqual(a.questions,b.questions);
}
assert.equal(coach.decode('1-99-00000000'),null);
console.log('PASS timed paper lengths, matching links after history changes, timer, recap, next recommendations');
