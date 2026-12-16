/* Exercise STEP browser handlers using isolated storage and a controllable clock. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const read=()=>JSON.parse(storage.getItem('arena-step-v1'));
let now=Date.now();
class Clock extends Date{static now(){return now;}}
const navigatorStatus={textContent:''};
const current={querySelector:()=>navigatorStatus,classList:{toggle(){}},setAttribute(){}};
const root={isConnected:true,innerHTML:'',querySelector:s=>s==='.step-workspace'?root:s==='.step-navigator .active'?current:null};
function mount(){
 const ctx=vm.createContext({window:{},document:{getElementById:()=>true},localStorage:storage,Date:Clock,setInterval:()=>1,clearInterval(){},confirm:()=>true});
 for(const name of ['step-bank-v1.js','step-v1.js'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',name),'utf8'),ctx);
 ctx.window.ArenaStep.render(root);return ctx.window;
}
function click(step){const target={dataset:{step},closest:()=>target};root.onclick({target,preventDefault(){}});}
const input=(dataset,value)=>root.oninput({target:{dataset,value,closest:()=>root}});
const change=(dataset,checked)=>root.onchange({target:{dataset,checked,closest:()=>root}});
const app=mount(),first=app.ArenaStepBank[0];
click('screen:bank');click('open:'+first.id);
input({write:0},'<working>');click('hint:0');assert.match(root.innerHTML,/Hint 1/);
mount();click('open:'+first.id);assert.match(root.innerHTML,/&lt;working&gt;/);
click('reveal');assert.match(root.innerHTML,/Worked solution/);change({rubric:'0:0'},true);
input({reflection:''},'Recheck the sign.');click('save');
assert.equal(read().attempts[0].assisted,true);assert.equal(read().attempts[0].reflection,'Recheck the sign.');
assert.equal(read().attempts[0].score,first.parts[0].rubric[0].marks);
click('remove:'+read().attempts[0].id);assert.equal(read().attempts.length,0);
for(const level of ['2','3']){
 click('screen:mocks');click('start-mock:'+level);assert.match(root.innerHTML,/Shortlist Q1/);
 assert.doesNotMatch(root.innerHTML,/Worked solution|Reveal hint/);
 const id=read().mock.ids[0];
 for(let i=0;i<7;i++){click('mockjump:'+i);click('plan');}
 assert.equal(read().mock.plan.length,6);assert.match(root.innerHTML,/six picks are full/);
 mount();click('resume');assert.match(root.innerHTML,/Q7\/12/);assert.match(root.innerHTML,/Next blank pick · Q1/);
 click('mockjump:0');click('plan');assert.equal(read().mock.plan.length,5);
 input({write:0},'proof');assert.equal(navigatorStatus.textContent,'Draft');
 input({write:0},'');assert.equal(navigatorStatus.textContent,'Blank');
 change({paper:''},true);assert.equal(navigatorStatus.textContent,'Draft');
 click('screen:bank');click('open:'+id);assert.match(root.innerHTML,/running mock/);click('resume');
 now+=10800100;input({write:0},'late');assert.equal(read().mock.phase,'mark');
 assert.equal(read().mock.answers[id].written[0],'');assert.match(root.innerHTML,/Worked solution/);
 change({rubric:'0:0'},true);click('save-mock');
 const saved=read().attempts;assert.equal(saved.length,12);assert.equal(saved.filter(a=>a.attempted).length,1);
 assert.equal(saved[0].seconds,10800);assert.ok(saved[0].score>0,'unshortlisted answer still counts');
 click('remove-session:'+saved[0].session);assert.equal(read().attempts.length,0);
 click('start-mock:'+level);click('abort-mock');assert.equal(read().mock,null);
}
console.log('PASS STEP hints, drafts, reflection, self-marking, both mock planners, lock, time, reload, scoring and discard');
