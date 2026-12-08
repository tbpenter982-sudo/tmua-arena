window.ArenaLessons=(()=>{
const lessons={};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const frac=(a,b)=>{if(b<0){a=-a;b=-b;}const g=gcd(a,b);a/=g;b/=g;return b===1?String(a):a+'/'+b;};
const q=(stem,answer,wrong,solution)=>({stem,answer:String(answer),wrong:wrong.map(String),solution});
const N=(stem,a,solution,wrong=[])=>q(stem,a,[...wrong,a+1,a-1,a+2,a-2,2*a,a+3],solution);
const add=(id,rule,trap,gen,count=12)=>{lessons[id]={rule,trap,gen,count};};
const group=(g,i,r,t,f)=>add('25-'+g+'-'+i,r,t,f);
return {lessons,add,group,q,N,frac};
})();