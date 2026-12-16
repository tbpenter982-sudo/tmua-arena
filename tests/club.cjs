const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const env=({search='',hash='',stored=false,failed=false}={})=>{
 let session=stored?{user:{id:'local_test'}}:null;
 const data=new Map(),fields={},calls=[];
 if(stored)data.set('sb-demo-auth-token','stored');
 const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const document={querySelector:s=>fields[s]||null,querySelectorAll:()=>[]};
 const location={hash,search,pathname:'/tmua-arena/',origin:'https://example.org',assign:url=>calls.push(url)};
 const fake={auth:{
  getSession:async()=>({data:{session}}),
  exchangeCodeForSession:async code=>{assert.equal(code,'example');if(failed)return {error:new Error('failed')};session={user:{id:'local_test'}};return {data:{session}}},
  signInWithOAuth:async opts=>{calls.push(opts.options.redirectTo);return {data:{url:'https://demo.supabase.co/auth/v1/authorize'}}},
  signOut:async()=>{session=null;return {}}
 },rpc:async(name,args)=>{
  calls.push(name);
  if(name==='arena_profile')return {data:{handle:'TestLearner'}};
  if(name==='arena_posts')return {data:[]};
  if(name==='arena_thread_counts')return {data:{'room-step2':1}};
  if(name==='arena_replies')return {data:[{id:'one',author:'TestLearner',body:'<script>bad</script>',mine:true,created_at:'2026-01-03'}]};
  if(name==='arena_reply_create'){assert.equal(args.p_body,'Example proof');assert.equal(args.p_thread,'room-step2')}
  return {data:true}
 }};
 const ctx=vm.createContext({window:{ARENA_CONFIG:{url:'https://demo.supabase.co',publishableKey:'sb_publishable_fake'},ArenaChallenge:[],ArenaStepBank:[]},document,confirm:()=>true,localStorage:storage,sessionStorage:storage,location,URL,URLSearchParams,history:{replaceState:(a,b,c)=>calls.push(c)},fake});
 for(const name of ['common-room.js','variety.js','krillion.js','online-v1.js']){
  const code=read(name).replace(/import\('https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase[^']+'\)/,'Promise.resolve({createClient:()=>fake})');
  vm.runInContext(code,ctx);
 }
 return {online:ctx.window.ArenaOnline,krill:ctx.window.ArenaKrillion,ctx,fields,calls,data}
};
(async()=>{
 const slow=env();
 await slow.online.enter('community',()=>{});
 let resolveRead;
 const original=slow.ctx.fake.rpc;
 slow.ctx.fake.rpc=(name,args)=>name==='arena_replies'?new Promise(r=>resolveRead=r):original(name,args);
 const opening=slow.online.click('club:open:room-tmua1');
 await slow.online.click('club:save:club-algebra');
 assert.match(slow.online.communityPage(),/★ Saved/);
 await slow.online.click('club:tab:Saved');
 resolveRead({data:[]});await opening;
 assert.match(slow.online.communityPage(),/★ Saved/);assert.doesNotMatch(slow.online.communityPage(),/Break the conjecture/);
 const a=env();assert.equal(await a.online.restore(),false);
 await a.online.enter('community',()=>{});
 assert.match(a.online.communityPage(),/Study groups/);assert.match(a.online.communityPage(),/Arena problem/);
 await a.online.click('club:save:club-algebra');await a.online.click('club:tab:Saved');
 assert.match(a.online.communityPage(),/shortcut/);assert.doesNotMatch(a.online.communityPage(),/Break the conjecture/);
 await a.online.click('club:open:room-step2');assert.doesNotMatch(a.online.communityPage(),/<script>/);assert.doesNotMatch(a.online.communityPage(),/id="club-reply"/);
 await a.online.click('google');assert(a.calls.includes('https://example.org/tmua-arena/'));assert(a.calls.includes('https://demo.supabase.co/auth/v1/authorize'));
 const b=env({search:'?code=example'});assert.equal(await b.online.restore(),true);assert.equal(b.online.identity(),'@TestLearner');assert(b.calls.includes('/tmua-arena/'));
 await b.online.enter('community',()=>{});await b.online.click('club:open:room-step2');
 assert.match(b.online.communityPage(),/id="club-reply"/);
 b.fields['#club-reply']={value:'Example proof'};await b.online.click('club:reply');assert(b.calls.includes('arena_reply_create'));
 await b.online.click('club:delete:one');assert(b.calls.includes('arena_reply_manage'));
 await b.online.click('signout');assert.equal(b.online.identity(),'');
 const c=env({search:'?code=example',failed:true});await c.online.restore();await c.online.enter('cloudaccount',()=>{});assert.match(c.online.accountPage(),/expired/);
 const d=env({stored:true});assert.equal(await d.online.restore(),false);assert.equal(d.online.identity(),'@TestLearner');
 const e=env({hash:'#error=access_denied'});assert.equal(await e.online.restore(),true);await e.online.enter('cloudaccount',()=>{});assert.match(e.online.accountPage(),/cancelled/);
 const game=a.krill;game.render();
 for(let i=0;i<4;i++){
 const run=JSON.parse(a.data.get('arena-krillion-1')).state;
 const q=a.ctx.window.ArenaVariety.find(x=>x.id===run.ids[run.index]);
 assert.equal(await game.act(String((q.correct+Number(i>0))%5)),true);
 assert.equal(await game.act('1'),false);
 await game.act('next');
 }
 assert.match(game.render(),/1 correct in 4 attempts/);await game.act('start');assert.match(game.render(),/3 \/ 3 lives/);
 console.log('PASS mock OAuth return, cancellation, failure, stored account, guest privacy, saved items, member replies, delete and Krillion');
})().catch(err=>{console.error(err);process.exitCode=1});
