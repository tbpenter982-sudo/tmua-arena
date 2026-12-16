/* Timed STEP mini-mocks, tested offline with the same bank and handlers as the app. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
let now=Date.now(),saved=null;
class Clock extends Date{static now(){return now;}}
const localStorage={getItem:()=>saved,setItem:(key,value)=>{assert.equal(key,'arena-step-v1');saved=value;}};
const read=()=>JSON.parse(saved);
const score={textContent:''};
const root={isConnected:true,querySelector:s=>s==='.step-workspace'?root:s==='#stepScore'?score:null};
function mount(){
 const ctx=vm.createContext({window:{},document:{getElementById:()=>true},localStorage,Date:Clock,setInterval:()=>1,clearInterval(){},confirm:()=>true});
 for(const name of ['step-bank-v1.js','step-v1.js'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',name),'utf8'),ctx);
 ctx.window.ArenaStep.render(root);
 return ctx.window.ArenaStepBank;
}
function click(step){const target={dataset:{step},closest:()=>target};root.onclick({target,preventDefault(){}});}
const set=(mini,value)=>root.onchange({target:{dataset:{mini},value,closest:()=>root}});
const write=value=>root.oninput({target:{dataset:{write:0},value,closest:()=>root}});
const mark=rubric=>root.onchange({target:{dataset:{rubric},checked:true,closest:()=>root}});
const bank=mount(),question=id=>bank.find(q=>q.id===id);
for(const [level,section,count] of [['2','Mixed',3],['3','Mechanics',2],['2','Statistics',2],['3','Pure',1]]){
 saved=null;mount();click('screen:mocks');assert.match(root.innerHTML,/Build a mini-mock/);
 set('level',level);set('count','3');set('section',section);
 if(count===2&&bank.filter(q=>q.level===level&&q.category===section).length===2)assert.doesNotMatch(root.innerHTML,/90 min/);
 set('count',String(count));click('start-mini');
 const m=read().mock,max=count*20;
 assert.equal(m.format,'mini');assert.equal(m.deadline-m.started,count*1800000);
 assert.equal(m.ids.length,count);assert.equal(new Set(m.ids).size,count);
 assert.ok(m.ids.every(id=>question(id).level===level));
 if(section==='Mixed')assert.equal(new Set(m.ids.map(id=>question(id).category)).size,count);
 else assert.ok(m.ids.every(id=>question(id).category===section));
 assert.doesNotMatch(root.innerHTML,/Worked solution|Reveal hint|best six|\/12\b/i);
 if(count>1){click('plan');assert.match(root.innerHTML,/All questions count/);}
 click('mockjump:'+(count-1));write('a proof');
 click('screen:bank');click('open:'+m.ids[0]);assert.match(root.innerHTML,/running mock/);
 mount();click('resume');assert.ok(root.innerHTML.includes('Q'+count+'/'+count));assert.match(root.innerHTML,/a proof/);
 assert.equal(read().mock.deadline,m.deadline);
 now+=count*1800000;write('too late');
 assert.equal(read().mock.phase,'mark');assert.match(root.innerHTML,/Worked solution/);assert.doesNotMatch(root.innerHTML,/too late/);
 mount();click('resume');assert.ok(root.innerHTML.includes('0 / '+max+' provisional'));
 for(const [index,id] of m.ids.entries()){
  click('mockjump:'+index);
  question(id).parts.forEach((p,i)=>p.rubric.forEach((r,j)=>mark(i+':'+j)));
  click('marked');
 }
 assert.equal(score.textContent,max+' / '+max+' provisional');
 click('save-mock');assert.equal(read().mock,null);
 assert.equal(read().attempts.length,count);
 assert.ok(read().attempts.every(a=>a.session===m.id&&a.source==='mock'&&a.format==='mini'&&a.score===20&&a.seconds===count*1800));
 assert.ok(root.innerHTML.includes(max+' / '+max));assert.doesNotMatch(root.innerHTML,/best six|\/ 120</i);
 click('screen:history');assert.match(root.innerHTML,/Mini-mock/);assert.ok(root.innerHTML.includes(max+'/'+max));
 click('result:'+m.id);assert.ok(root.innerHTML.includes(max+' / '+max));
 if(section==='Mixed'){
  click('screen:mocks');set('count','3');click('start-mini');
  assert.ok(read().mock.ids.every(id=>!m.ids.includes(id)),'Fresh questions preferred');
  click('abort-mock');
 }
 click('screen:history');click('remove-session:'+m.id);assert.equal(read().attempts.length,0);
}
// Full papers saved by the previous version lacked format metadata.
click('screen:mocks');click('start-mock:2');
const legacy=read();delete legacy.mock.format;saved=JSON.stringify(legacy);
mount();click('resume');assert.match(root.innerHTML,/Q1\/12/);click('finish-mock');click('save-mock');
assert.match(root.innerHTML,/0 \/ 120/);assert.equal(read().attempts.length,12);
console.log('PASS STEP mini-mock selection, timing, locks, resume, scoring, history, fresh sets and legacy full paper');
