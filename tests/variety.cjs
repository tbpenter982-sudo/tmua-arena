const assert=require('node:assert/strict');
global.window={};
for(const module of ['tmua-challenge-v1','step-bank-v1','variety','drills','bank-explorer-v1','coach'])require('../'+module+'.js');
const bank=window.ArenaVariety,written=window.ArenaStepBank.filter(q=>q.collection==='mix');
assert.equal(bank.length,72);assert.equal(new Set(bank.map(q=>q.family)).size,72);
assert.equal(new Set(bank.map(q=>q.stem)).size,72);
assert.equal(written.length,8);
for(const p of [1,2])assert.equal(bank.filter(q=>q.paper===p).length,36);
for(const q of bank){
 assert.equal(new Set(q.options).size,5);assert.ok(q.options[q.correct]);
 for(const x of [q.stem,...q.options,q.solution])assert(!x.includes('§')&&x.split('$').length%2===1,x);
}
for(const q of written){
 assert.equal(q.parts.length,3);assert.equal(q.parts.reduce((n,x)=>n+x.marks,0),20);
 for(const p of q.parts){assert.equal(p.rubric.reduce((n,x)=>n+x.marks,0),p.marks);assert.equal(p.hints.length,2);assert(p.solution.length>100)}
}
const answer=(k,v)=>{const q=bank.find(q=>q.id==='mix-'+k);assert.equal(q.options[q.correct].replace('−','-'),String(v),k)};
const range=n=>Array.from({length:n},(_,i)=>i+1);
answer('last-two',(7n**2027n+3n**2027n)%100n);
answer('one-truth',range(24).filter(x=>[x%2===0,x%4===0,x%2===1||x%3===0].filter(Boolean).length===1).length);
answer('zeros',range(71).filter(x=>72%((x+1)**2)===0).length);
answer('committee',range(14).filter(x=>{const [a,b,c]=[1,2,4].map(y=>!!(x&y));return a!==b||a===c}).length);
answer('reflection',Math.hypot(7-1,5+3));
answer('chord-locus','$(5,5)$');
answer('area-symmetry',6**3/12);
answer('variance',((6+4**2)*5+100)/6-25);
answer('reverse-rate',(3*(4/2)**2+2)/2);
const paths=(x,y)=>x===2&&y===1?0:x===4&&y===3?1:(x<4?paths(x+1,y):0)+(y<3?paths(x,y+1):0);
answer('paths',paths(0,0));
const list=[...bank,...window.ArenaDrills.bank],api=window.ArenaExplorer;
for(let i=0;i<80;i++){
 const set=api.variety(list,new Set());assert.equal(set.length,10);
 assert.equal(new Set(set.map(q=>q.family)).size,10);assert.equal(set.filter(q=>q.paper===1).length,5);
 assert.equal(new Set(set.map(q=>q.topic)).size,10);
}
const saved=new Set(bank.slice(0,69).map(q=>q.id));
assert(api.variety(bank,saved,3).every(q=>!saved.has(q.id)));
assert.equal(api.variety(window.ArenaDrills.bank.filter(q=>q.family==='drill-1'),new Set()).length,1);
const fractions=range(32).flatMap(d=>range(d).filter(n=>5*d<12*n&&7*n<3*d).map(n=>n+'/'+d));
assert.deepEqual(fractions,['8/19','11/26','13/31']);
for(const n of range(30).slice(2))assert(Math.abs(range(n-1).reduce((s,k)=>s+1/Math.sin(Math.PI*k/n)**2,0)-(n*n-1)/3)<1e-8);
assert.equal(window.ArenaCoach.decode('1-5-98d4a49a').modern,false);
assert.equal(window.ArenaCoach.decode('1-5-98d4a49a-v2').modern,true);
console.log('PASS 72 TMUA items and 8 written problems, selected mathematical checks, mixed sets and legacy codes');
