/* Returning student tests for activity accounting, priority lessons and dashboards. */
const assert=require('node:assert/strict');
global.window={};
require('../progress-v1.js');
const {priorities,dashboard,derive}=window.ArenaProgress;
const now=Date.now(),days=86400000;
const groups=[{skills:['a','b','c','d','e','f'].map(id=>({id,name:'Skill <'+id+'>'}))}];
const event=(key,correct,hint=false,at=now)=>({key,correct,hint,at});
const evidence={
 a:{events:[event('a',false,false,now-days),event('a',true)]},
 b:{events:[event('b',false,false,now-8*days)],reviewDue:true},
 c:{events:[event('c',true,true)]},
 d:{events:[event('d',false),event('d',false),event('d2',false)]},
 e:{events:[event('e',false,false,now-8*days)]},
 f:{events:[event('f',false,false,now+days)]}
};
const list=priorities(evidence,groups,now);
assert.deepEqual(list.map(x=>x.id),['b','d','c']);
assert.equal(list[1].missed,2);
assert.equal(list[2].assisted,1);
const home=dashboard({},evidence,6,groups);
assert.equal((home.match(/data-learn-lesson=/g)||[]).length,3);
assert.ok(home.includes('data-learn-lesson="d"')&&home.includes('Skill &lt;d&gt;'));
assert.ok(dashboard({},{},6,groups).includes('data-learn-mix="mixed"'));
assert.ok(!dashboard({},{},6).includes('priority-panel'));
const history=[{answered:1,total:20,completed:now,score:1}];
const p=derive({attempts:1,correct:1,history},{},6,now);
assert.equal(p.heat.at(-1).count,1);
assert.equal(p.accuracy,100);
assert.equal(p.recentScore,5);
const prior=derive({history:Array.from({length:16},(_,i)=>({answered:1,total:1,score:i===15?0:1,completed:now-i*days}))},{},6,now);
assert.equal(prior.recentScore,100);
assert.equal(prior.points.length,15);
assert.equal(derive({history:[]},{},6,now).recentScore,null);
console.log('PASS progress priorities, mixed practice, lesson targets, accuracy, recent score and activity');
