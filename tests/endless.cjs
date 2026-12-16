const assert=require('node:assert/strict');
global.window={};
const initial={salt:0,combo:0,best:0,score:0,seen:Array(8).fill(0),misses:Array(8).fill(0)};
let snapshot=JSON.stringify(initial);
global.localStorage={getItem:()=>snapshot,setItem:(_,s)=>{snapshot=s}};
require('../endless.js');
const {topics,count,question}=window.ArenaEndless;
const stems=new Set();
for(let id=0;id<count;id++){
  const a=2+id%16,b=2+Math.floor(id/16)%16,c=2+Math.floor(id/256);
  const u=(a+Math.sqrt(a*a+4*b))/2;
  const sequence=Array.from({length:10},(_,i)=>b+(1+i-a)*((b+4*c)-b)/4);
  const x=a-3*(3*a+4*b+c)/25,y=b-4*(3*a+4*b+c)/25;
  const f=t=>t**3-a*t*t+b;
  const gradient=(f(c+1)-f(c-1))/2-1;
  const beads='R'.repeat(a)+'B'.repeat(b)+'G'.repeat(c);
  let matches=0, exclusive=0, zeros=0;
  for(let i=0;i<beads.length;i++)for(let j=0;j<beads.length;j++)matches+=i!==j&&beads[i]===beads[j];
  for(let i=1;i<=500+5*c;i++)exclusive+=(i%a===0)!==(i%(16+b)===0);
  for(let i=0;i<=a*(b+c);i++)zeros+=i*7>a*b&&i*7<=a*(b+c);
  const root=(b-c+Math.sqrt((b+c)**2+4*a*a))/2;
  assert.ok(root>b);
  const checks=[
    Math.round((u+c)*(a-u+c)),sequence.reduce((s,t)=>s+t,0),Math.round(25*((x-a)**2+(y-b)**2)),
    f(c)-c*gradient,matches,exclusive,zeros,Math.round(root*root+(c-b)*root)
  ];
  topics.forEach((topic,t)=>{
    const q=question(t,id);
    stems.add(q.stem);
    assert.equal(q.options.length,5);
    assert.equal(new Set(q.options).size,5);
    assert.ok(q.options.every(Number.isSafeInteger));
    assert.equal(q.options[q.correct],checks[t],q.stem);
    assert.doesNotMatch(q.stem+q.hint+q.solution,/undefined|NaN/);
    for(const text of [q.stem,q.hint,q.solution])assert.equal(text.split('$').length%2,1);
  });
}
assert.equal(stems.size,topics.length*count);
console.log('PASS',stems.size,'distinct endless stems, answer keys and five unique choices');

// Exercise the state transitions in Node even without an installed browser.
global.document={body:{}};
const select={},root={isConnected:true,focus(){},querySelector:s=>s==='select'?select:null};
const app={querySelector:()=>root};
window.ArenaEndless.render(app);
const click=(attr,pick)=>root.onclick({target:{closest:()=>({hasAttribute:name=>name===attr,dataset:{pick}})}});
assert.ok(app.innerHTML.includes(question(0,0).stem));
click('data-pick',(question(0,0).correct+1)%5);
click('data-pick',question(0,0).correct);
assert.equal(JSON.parse(snapshot).score,0);
assert.match(app.innerHTML,/Review Algebra/);
click('data-revisit');
assert.ok(app.innerHTML.includes(question(0,2531).stem));
click('data-pick',question(0,2531).correct);
assert.equal(JSON.parse(snapshot).combo,1);
assert.deepEqual(JSON.parse(snapshot).misses,initial.misses);
click('data-next');
assert.match(app.innerHTML,/Q3 · Sequences/);
select.onchange({target:{value:'4'}});
assert.match(app.innerHTML,/Q3 · Probability/);
console.log('PASS single scoring, suggestions, variants, combo, adaptive mix and manual topic');

if(process.argv.includes('--browser'))(async()=>{
  const {chromium}=require('playwright');
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
  try{
    const page=await browser.newPage({viewport:{width:320,height:680}});
    await page.route('https://arena.test/',route=>route.fulfill({contentType:'text/html',body:'<main></main>'}));
    await page.goto('https://arena.test/');
    await page.addStyleTag({path:require.resolve('../studio.css')});
    await page.addScriptTag({path:require.resolve('../endless.js')});
    await page.evaluate(()=>{localStorage.setItem('arena-endless-v1',JSON.stringify({salt:0,combo:0,best:0,score:0,seen:Array(8).fill(0),misses:Array(8).fill(0)}));ArenaEndless.render(document.querySelector('main'))});
    const pick=i=>page.click('[data-pick="'+i+'"]');
    await pick((question(0,0).correct+1)%5);
    assert.match(await page.textContent('[data-revisit]'),/Algebra/);
    assert.equal(await page.locator('[data-pick]:disabled').count(),5);
    await page.click('[data-revisit]');
    assert.equal(await page.textContent('.ee-problem'),question(0,2531).stem);
    await pick(question(0,2531).correct);
    assert.match(await page.textContent('.ee-stats'),/×1/);
    await page.click('[data-next]');
    for(let i=0;i<topics.length;i++){
      await page.selectOption('.endless select',String(i));
      assert.match(await page.textContent('.ee-meta'),new RegExp(topics[i]));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.click('details summary');
    assert.ok(await page.isVisible('details p'));
    await page.evaluate(()=>document.querySelector('main').innerHTML='');
    await page.keyboard.press('a');
    assert.equal(await page.textContent('main'),'');
    console.log('PASS mobile layout, suggestions, lockout, combo, topic filter, hint and navigation');
  } finally {await browser.close()}
})()
