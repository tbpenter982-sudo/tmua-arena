const assert=require('node:assert/strict');
const map=new Map();
global.window={ArenaStepBank:[]};
global.location={origin:'https://example.org',pathname:'/arena/',search:'?five=20100'};
global.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
require('../drills.js');require('../five.js');
const {bank,written}=window.ArenaDrills;
assert.equal(new Set(bank.map(q=>q.stem)).size,2400);
assert.equal(new Set(written.map(q=>q.parts[0].stem)).size,216);
const range=n=>Array.from({length:n},(_,i)=>i+1);
for(let i=0;i<100;i++){
 const a=i%10+2,b=Math.floor(i/10)+2,c=a+b,n=i+3;
 const x=(a+1+Math.sqrt((a+1)**2-4))/2;
 const u=(a+Math.sqrt(a*a+4*b))/2,v=a-u;
 let power=1n,m=0;while(power% (5n**BigInt(n))!==0n)power*=BigInt(++m);
 const check=[
 Math.round(x**3+x**-3+b*(x*x+x**-2)),b+2*(a+4-1),
 (-2*c)**3+(1-a)*(-2*c)+b,
 Math.round((2*Math.sqrt(c*c-1))**2),
 Math.round((a-1+2*b)*a*(a-1)/(c*(c-1)-b*(b-1))),
 n-(1-n),Math.round(a*(4*a/2*(b+11-a/2)+a*(b+11-a))),
 range(n*6).filter(j=>[0,2,4].includes(j%6)).length,
 range(5).reduce(z=>2*z+b,a),Math.round((u*u-v*v)**2),
 range(n+4).filter(j=>j>=3).reduce((s,j)=>s+Math.max(0,n+3-j),0),
 Math.min(...range(2*a+1).map(j=>(j-1)**2+(2*a-j+1)**2)),
 n+1,range(2*n+1).filter(j=>(j-n-1)**2<n*n).length,
 a+4+b+3-(c+5-Math.min(a,b)),
 String.raw`$\exists x\ge ${a}\;\forall y:\ y^2\ne x+${b}$`,
 range(2*n).filter(j=>j<2*n+1-j).length,
 +(c>=2*a),m,+((1+Math.sqrt(1+4*c))/2<4),
 n*(n+1)/2+b-range(n-1).reduce((s,j)=>s+j,0),
 range(n).filter(j=>Number.isInteger(n*(n+j)/j)).length,
 range(n).filter(j=>j*(j+1)<n*(n+1)).length,
 range(n).reduce((t,j)=>t+range(j-1).filter(l=>(j+l)%2).length,0)
 ];
 check.forEach((ans,j)=>{const q=bank[i*24+j];assert.equal(q.options.length,5);assert.equal(new Set(q.options).size,5);assert.equal(q.options[q.correct],String(ans),q.id);assert(!q.solution.includes('undefined'))})
}
for(const q of written)for(const p of q.parts){assert.equal(p.rubric.reduce((s,x)=>s+x.marks,0),p.marks);assert(p.hints.length>=2&&p.solution.length>30)}
const f=window.ArenaFive;
(async()=>{
for(let d=20000;d<20365;d++){const qs=f.picks(d);assert.equal(new Set(qs.map(x=>x.family)).size,5);assert.deepEqual(qs,f.picks(d))}
f.open(20100);
for(const q of f.picks(20100)){await f.act(String(q.correct));assert.equal(await f.act('0'),false);assert(f.render().includes('Correct!'));await f.act('next')}
assert(f.summary().includes('5/5'));assert(f.summary().includes('?five=20100'));f.open(20100);assert(f.render().includes('Perfect round'));f.open(20101);assert(f.render().includes('Question 1 of 5'));
console.log('PASS 2400 keys, 216 written variants, 365 daily draws, score, sharing and recovery');
})();
