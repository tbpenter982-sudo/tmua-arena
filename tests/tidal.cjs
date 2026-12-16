const assert=require('node:assert/strict');
global.window=global;global.ArenaStepBank=[];require('../drills.js');require('../tidal-bank.js');
for(let i=0;i<7;i++){
 let m=TidalBank.variants(i);assert.equal(m.length,5);
 for(let bank of m)for(let [name,s,x,r,d] of bank){assert.ok(Number.isInteger(x));if(d)assert.equal(new Set([x,...d]).size,5,name+' '+i)}
 let a=i+2,b=i+3;
 assert.equal(m[1][5][2],(a+b)**2-2*a*b);
 assert.equal(m[1][4][2],6*a*a-4*a);
 assert.equal(m[0][0][2],5*a);
 assert.equal(m[3][3][2],2*a+(2*a+2)/2);
 assert.equal(m[4][0][2],b*2**a*0.75)
}
for (const track of ['tmua','mix','physical','0','1','2','3','4'])for(let d=20600;d<21000;d++){
 const seed=Math.imul(d,2654435761),qs=TidalBank.set(track,seed);
 assert.deepEqual(qs,TidalBank.set(track,seed));
 assert.equal(qs.length,7);assert.equal(new Set(qs.map(q=>q.stem)).size,7);
 if(track==='mix')assert.equal(new Set(qs.map(q=>q.subject)).size,5);
 if(track==='physical')assert.equal(new Set(qs.map(q=>q.subject)).size,3);
 for(let q of qs){assert.equal(new Set(q.options).size,5,q.stem);assert.ok(q.options[q.correct]);assert.ok(q.solution.length>10)}
}
console.log('All 280 ESAT variants and 3200 daily sets checked.');
// Exercise the deadline and score logic with a controlled browser clock.
const fs=require('node:fs'),vm=require('node:vm');
const nodes={},events={},data=new Map(),timers=[];
let now=Date.UTC(2026,11,16,12),distance;
const el=s=>nodes[s]??={style:{},setAttribute(){},close(){},showModal(){}};
const context={
 document:{querySelector:el,addEventListener:(name,fn)=>events[name]=fn},
 location:{search:'',pathname:'/tidal.html'},history:{replaceState(){}},
 localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},
 Date:class extends Date{static now(){return now}},TidalBank,URLSearchParams,
 setInterval:f=>timers.push(f),setDive:n=>distance=n,scrollTo(){},window:{}
};
vm.runInNewContext(fs.readFileSync(require.resolve('../tidal.js'),'utf8'),context);
const press=(act,option)=>events.click({target:{closest:()=>({dataset:{act,option}})}});
const stage=el('#stage');
press('start');assert.equal(el('#timer').textContent,'1:30');
now+=91000;timers[0]();assert.match(stage.innerHTML,/Time up/);assert.equal(distance,0);
press('next');press('sonar');press('exit');press('start');assert.match(stage.innerHTML,/Sonar active/);
const qs=TidalBank.set('tmua',Math.imul(Math.floor(now/86400000),2654435761));
for(let i=1;i<7;i++){
 press(null,String(qs[i].correct));assert.equal(distance,i*1000-500);
 press('next')
}
assert.match(stage.innerHTML,/6\/7/);press('home');press('start');assert.equal(distance,5500);
press('home');press('practice');now+=360000;timers[0]();assert.doesNotMatch(stage.innerHTML,/Time up/);
console.log('Timeout, saved sonar, resumed score, completion and untimed practice passed.');
