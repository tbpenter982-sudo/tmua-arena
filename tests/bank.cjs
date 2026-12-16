/* Question-bank interaction test, using DOM event handlers without a browser dependency. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const make=()=>({
  isConnected:true, events:{},fields:{},value:'',classList:{toggle(){}},
  querySelector(k){return this.fields[k]??=make();},
  querySelectorAll(){return [];},
  addEventListener(type,fn){this.events[type]=fn;},scrollIntoView(){},focus(){}
});
const ctx=vm.createContext({window:{},document:{getElementById:()=>true,createElement:make}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../bank-explorer-v1.js'),'utf8'),ctx);
const api=ctx.window.ArenaExplorer;
const questions=Array.from({length:24},(_,i)=>({paper:i%2+1,topic:'Series',difficulty:2,id:'id-'+i,stem:'Problem '+i,status:'published',solution:'hidden solution'}));
let root,started,saved;
const display=()=>api.render({replaceChildren:el=>root=el},{questions,seen:[],bookmarks:['id-2'],onStartSet:ids=>started=Array.from(ids),onBookmark:(id,v)=>{saved=[id,v];return {saved:v};}});
function click(key,val=''){
  const attr='data-bank-'+key;
  const target={dataset:{['bank'+key[0].toUpperCase()+key.slice(1)]:val},closest(){return this;},hasAttribute:a=>a===attr};
  return root.events.click({target});
}
const field=k=>root.querySelector('[data-bank-'+k+']');
const cards=()=>field('cards').innerHTML;
(async()=>{
 display();
 assert.doesNotMatch(cards(),/hidden solution/);
 await click('add','id-0');await click('page','1');await click('add','id-16');
 field('query').value='Problem 23';field('query').events.input();
 assert.doesNotMatch(cards(),/data-bank-add="id-0"/);
 await click('add','id-23');await click('toggle');
 assert.match(cards(),/data-bank-add="id-0"/);
 assert.match(cards(),/data-bank-add="id-16"/);
 await click('add','id-16');await click('run');assert.deepEqual(started,['id-0','id-23']);
 await click('clear');assert.equal(field('set').hidden,true);
 await click('reset');
 for(let i=0;i<21;i++)await click('add','id-'+i);
 assert.match(field('feedback').textContent,/already has 20/);
 await click('run');assert.equal(started.length,20);
 await click('save','id-2');assert.deepEqual(saved,['id-2',false]);
 api.showSaved();display();assert.match(cards(),/data-bank-add="id-2"/);
 assert.doesNotMatch(cards(),/data-bank-add="id-1"/);
 console.log('PASS bank selection across filters and pages, ordered launch, 20-item cap, clearing and saved-only view');
})().catch(err=>{console.error(err);process.exitCode=1;});
