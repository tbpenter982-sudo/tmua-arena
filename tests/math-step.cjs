/* Run with node tests/math-step.cjs. Check answers as displayed to learners. */
const assert=require('node:assert/strict');
global.window={};
require('../step-bank-v1.js');
const fixed=window.ArenaStepBank.slice();
require('../drills.js');
const {written}=window.ArenaDrills;
const part=(id,index)=>fixed.find(q=>q.id===id).parts[index];
assert.match(part('f-01',0).solution,/n\^3-1\)-\(n-1\)/);
assert.match(part('s3-p03',0).stem,/n\\ge0.+n\\ge2/);
assert.match(part('s3-p03',0).solution,/\\int_0\^\{\\pi\/2\}/);
assert.ok(part('s3-st02',0).solution.includes('$t<0$, $P(T>t)=1$'));
for(const q of window.ArenaStepBank){
 for(const p of q.parts){
  for(const field of [p.stem,...p.hints,p.solution]){
   assert.equal(field.split('$').length%2,1,q.id);
   assert.doesNotMatch(field,/undefined|NaN|[\x00-\x1f]/,q.id);
  }
 }
}
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,actual+' vs '+expected);
assert.equal(written.length,216);
for(let m=2;m<=37;m++){
 const [rec,integral,tangent,number,repeat,journey]=written.slice((m-2)*6,(m-1)*6);
 const sol=(q,i)=>q.parts[i].solution;
 // Compare the transformed sequence with direct iteration.
 const base=Number(sol(rec,1).match(/u_0=1\/(\d+)/)[1]);
 let x=m+1;
 for(let j=0;j<=4;j++){
  close((x-m)/(x+m),(1/base)**(2**j));
  x=(x+m*m/x)/2;
 }
 // The recurrence implies (1+m) times the limiting value is 1.
 const denom=Number(sol(integral,2).match(/limit is \$1\/(\d+)/)[1]);
 close(1/denom+m/denom,1);
 // Recover the two tangents at a point on the proposed locus.
 const v=Number(sol(tangent,2).match(/v=(\d+)-1\/4/)[1])-1/4;
 for(const u of [-2,0,3]){
  const offset=Math.sqrt(u*u-v+m);
  close(2*(u-offset)*2*(u+offset),-1);
 }
 // Enumerate the original divisibility condition, without a prime test.
 const solutions=[];
 for(let n=1;n<=(m+1)**2;n++)if((n*n+2*m+1)%(n+m)===0)solutions.push(n);
 assert.equal(solutions[0],1);
 assert.ok(sol(number,1).includes('$n='+solutions.at(-1)+'$'));
 const verdict=sol(number,2);
 assert.equal(verdict.includes('there are exactly two solutions'),solutions.length===2,number.id);
 if(solutions.length>2){
  const witness=Number(verdict.match(/third solution \$n=(\d+)/)[1]);
  assert.ok(solutions.slice(1,-1).includes(witness),number.id);
 }
 // Sum the probabilities of repeat on each draw, tracking survival independently.
 let survival=1,even=0,mean=0;
 for(let k=2;survival>1e-15;k++){
  const probability=survival/m;
  if(k%2===0)even+=probability;
  mean+=k*probability;
  survival-=probability;
 }
 close(mean,Number(sol(repeat,1).match(/=(\d+)\$\.$/)[1]));
 const [,a,b]=sol(repeat,2).match(/=(\d+)\/(\d+)\$/);
 close(even,a/b);
 // Simpson's rule is exact for this quadratic velocity on each leg.
 const velocity=t=>(t-m)*(t-3*m);
 const leg=(a,b)=>(b-a)*(velocity(a)+4*velocity((a+b)/2)+velocity(b))/6;
 const legs=[leg(0,m),leg(m,3*m),leg(3*m,4*m)];
 assert.equal(legs[0]+legs[1],0);
 const distance=legs.reduce((s,d)=>s+Math.abs(d),0);
 assert.ok(sol(journey,2).includes('total distance is $'+distance+'$'));
 close(distance/legs[2],3);
}
console.log('PASS STEP fixed proof regressions and selected calculations across all 216 written variants');
