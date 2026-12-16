/* Independent checks for repeated TMUA families and selected challenge items. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const literal=read('index.html').split('[original,syllabus]=')[1];
const [original]=JSON.parse(literal.slice(0,literal.indexOf(']];')+2));
const window={};
vm.runInNewContext(read('tmua-challenge-v1.js'),{window});
const bank=new Map([...original,...window.ArenaChallenge].map(q=>[q.id,q]));
let checks=0;
function unique(id,test){
  const q=bank.get(id);
  assert.ok(q,id);
  const hits=Array.from(q.options,(s,i)=>test(s)?i:-1).filter(i=>i>=0);
  assert.deepEqual(hits,[q.correct],id);
  checks++;
}
function number(id,value){
  unique(id,s=>{
    const [n,d=1]=s.replaceAll('$','').split('/').map(Number);
    return Math.abs(n/d-value)<1e-10;
  });
}
for(let k=2;k<=5;k++){
  const id=name=>'original-'+name+'-'+k;
  const x=(k+2+Math.sqrt((k+2)**2-4))/2;
  number(id('reciprocal'),x**3+x**(-3));
  number(id('rootcount'),[k*k+1+k*k,k*k+1-k*k].reduce((n,t)=>n+(t>0?2:t===0?1:0),0));
  const r=1-k/(3*k);
  number(id('geometric'),k*r/(1-r*r));
  const f=t=>t**3-3*k*k*t, F=t=>t**3/3-k*t*t/2;
  number(id('tangent'),Math.abs(f(k)-f(-k)));
  number(id('area'),Math.abs(F(k))+Math.abs(F(2*k)-F(k)));
  number(id('circle'),0);
  let redPairs=0,total=0;
  for(let i=0;i<k;i++)for(let j=i+1;j<2*k+2;j++){
    total++;
    if(j<k)redPairs++;
  }
  number(id('conditional'),redPairs/total);
  unique(id('log'),s=>+s>k&&s*(s-k)===k+1);
  unique(id('necessary'),s=>s==='P is sufficient but not necessary for Q');
  unique(id('counterexample'),s=>s*s>k*k&&+s<=k);
  unique(id('cancel'),s=>(s-k)*(+s+k+1)===k*(s-k)&&+s+k+1!==k);
  unique(id('quantifiers'),s=>s==='Some integer greater than '+k+' is not divisible by '+k);
  unique(id('parity'),s=>s==='n² + '+(2*k+1)+'n');
  unique(id('square'),s=>s==='x ≤ −'+k+' or x ≥ '+k);
}
const challenge=name=>'arena-challenge-2026-'+name;
// Compute the discriminant of each pair's sum from its values at -1, 0, 1.
const pairId=challenge('counterexample-root-order');
const sums={
  '$f(x)=(x-3)^2-1$, $g(x)=(x+3)^2-1$':x=>(x-3)**2-1+(x+3)**2-1,
  '$f(x)=x^2-1$, $g(x)=x^2-4$':x=>x*x-1+x*x-4,
  '$f(x)=(x-1)^2-4$, $g(x)=(x+1)^2-4$':x=>(x-1)**2-4+(x+1)**2-4,
  '$f(x)=x(x-2)$, $g(x)=x(x+2)-1$':x=>x*(x-2)+x*(x+2)-1,
  '$f(x)=(x+2)^2-1$, $g(x)=(x+2)^2-4$':x=>(x+2)**2-1+(x+2)**2-4
};
unique(pairId,s=>{
  const f=sums[s],b=(f(1)-f(-1))/2,c=f(0),a=f(1)-b-c;
  return b*b-4*a*c<=0;
});
assert.doesNotMatch(bank.get(pairId).solution,/first pair/);
// Equivalent choices must not appear twice, even if both are distractors.
const chainId=challenge('contraposition-chain');
const rows=Array.from({length:8},(_,i)=>({P:!!(i&4),Q:!!(i&2),R:!!(i&1)}));
function implication(s){
  const [,a,u,b,v]=s.match(/^If \$([PQR])\$ is (true|false) then \$([PQR])\$ is (true|false)\.$/);
  return row=>row[a]!== (u==='true') || row[b]=== (v==='true');
}
const signatures=bank.get(chainId).options.map(s=>rows.map(implication(s)).join());
assert.equal(new Set(signatures).size,signatures.length);
unique(chainId,s=>rows.filter(({P,Q,R})=>(!P||Q)&&(R||!Q)).every(implication(s)));
let eligible=0,even=0;
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a*b%3===0){
  eligible++;
  if((a+b)%2===0)even++;
}
assert.equal(eligible,2*even);
unique(challenge('dice-condition'),s=>s===String.raw`$\frac12$`);
const weights=[10,15*2,5/2];
assert.equal(17*weights[1],12*weights.reduce((a,b)=>a+b));
unique(challenge('frequency-area'),s=>s===String.raw`$\frac{12}{17}$`);
let count=0;
const n=2**5*3**4*5**2;
for(let d=12;d<=n;d+=12)if(n%d===0&&d%90!==0)count++;
number(challenge('counting-divisors'),count);
console.log('PASS',checks,'TMUA answer checks');
