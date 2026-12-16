/* Editorial prompts are separate from member-authored posts. */
window.ArenaCommonRoom=(()=>{
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rooms=[
 ['room-tmua1','TMUA 1','Applications','Compare methods for algebra, calculus, probability and geometry.'],
 ['room-tmua2','TMUA 2','Reasoning','Challenge a proof, check a counterexample or untangle a quantifier.'],
 ['room-step2','STEP 2','Written solutions','Share the first step that unlocked a problem. Include your reasoning.'],
 ['room-step3','STEP 3','Advanced maths','Compare approaches to harder pure, mechanics and statistics problems.']
];
const prompts=[
 ['club-algebra','TMUA 1','A shortcut without a calculator','If $x+1/x=3$, find $x^5+1/x^5$ without finding $x$. Can you get there in four steps?','Multiply each symmetric sum by $x+1/x$.','Write $s_n=x^n+x^{-n}$. Then $s_{n+1}=3s_n-s_{n-1}$. Starting from 2 and 3 gives 7, 18, 47 and 123.'],
 ['club-proof','TMUA 2','Break the conjecture','A student claims that if $a+b$ and $ab$ are integers then $a,b$ must be rational. Can you disprove this with two positive numbers?','Choose a quadratic with integer coefficients and a non-square discriminant.','The roots of $x^2-4x+2$ are $2±√2$. Both are positive and irrational. Their sum is 4 and their product is 2.'],
 ['club-series','STEP 2','Where does the area go?','For $n≥1$, let $I_n=\\int_0^1 x^n/(1+x) \\,dx$. Prove $n I_n$ tends to $1/2$ using two bounds.','Combine adjacent integrals, then use monotonicity.','Since $I_{n+1}≤I_n≤I_{n-1}$ and $I_n+I_{n+1}=1/(n+1)$, we get $n/(2(n+1))≤n I_n≤1/2$. Both ends tend to $1/2$.'],
 ['club-complex','STEP 3','A circle hiding in a product','Let $w$ be a primitive seventh root of unity. Evaluate the product of $|1-w^k|$ for $k=1,…,6$. Explain why the answer is real and positive.','Factor the geometric sum polynomial.','The monic polynomial $1+x+…+x^6$ has precisely the six nontrivial seventh roots. Evaluate its factorisation at 1 and take moduli. The product is 7, and all distances are positive.']
];
const key='arena-common-saved-v1';
let saved=new Set(),tab='All',query='',opened='',replies=[],more=false,counts={},compose=false,kind='Question',draft='',channel='General',pending=false,
    activeUser='',message='',serial=0;
const drafts=new Map();
try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))saved=new Set(a.filter(x=>typeof x==='string'))}catch{}
const member=(user,profile)=>!!(user&&!user.is_anonymous&&profile?.handle);
const btn=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-club="'+esc(a)+'">'+esc(t)+'</button>';
const tag=t=>'<span class="cr-tag">'+esc(t)+'</span>';
const stamp=p=>'<b>@'+esc(p.author)+'</b> · '+esc(new Date(p.created_at).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}));
const select=(id,list,v)=>'<select aria-label="'+id+'" id="'+id+'">'+list.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>';
function capture(){
 const box=document.querySelector('#club-post');
 if(box){draft=box.value;kind=document.querySelector('#Category').value;channel=document.querySelector('#Group').value}
 const reply=document.querySelector('#club-reply');if(reply&&opened)drafts.set(opened,reply.value);
 const text=document.querySelector('#club-search');if(text)query=text.value;
}
function reset(){draft='';drafts.clear();opened='';replies=[];compose=false;activeUser='';serial++;pending=false;query='';tab='All';message=''}
function changeUser(user){const id=user?.id||'';if(activeUser!==id){reset();activeUser=id}}
function toggle(id){if(saved.has(id))saved.delete(id);else saved.add(id);try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{message='Saved in this tab only.'}}
async function count(rpc,feed){
 const ids=[...rooms,...prompts].map(x=>x[0]).concat(feed.map(x=>x.id));let all={};
 for(let i=0;i<ids.length;i+=48)Object.assign(all,await rpc('arena_thread_counts',{p_threads:ids.slice(i,i+48)}));
 counts=all
}
async function load(rpc,again=false){
 const id=opened,request=++serial;if(!id)return;
 pending=true;
 try{
 const data=await rpc('arena_replies',{p_thread:id,p_before:again?replies.at(-1)?.created_at||null:null});
 if(request!==serial||opened!==id)return;
 replies=again?[...replies,...data]:data;more=data.length===30;
 if(!more)counts[id]=replies.length;
 }finally{if(request===serial)pending=false}
}
function invite(user){return '<button data-go="cloudaccount">'+(user&&!user.is_anonymous?'Choose a handle':'Sign in to join')+'</button>'}
function thread(id,can,user){
 if(id!==opened)return '';
 const input=can?'<label for="club-reply">Your reply</label><textarea id="club-reply" placeholder="Show your working or ask for a hint…" rows="3" maxlength="1500">'+esc(drafts.get(id))+'</textarea><div class="cr-row"><small>Public · No personal details</small>'+btn('reply','Post reply','primary')+'</div>':invite(user);
 return '<div class="cr-thread" id="open-discussion"><div class="cr-row"><h3>Replies</h3>'+btn('refresh-thread','Refresh')+'</div>'+input+
 (pending?'<p role="status">Loading replies…</p>':replies.length?'':'<p class="muted">No replies yet. What would you try first?</p>')+
 replies.map(p=>'<article><div class="cr-row"><small>'+stamp(p)+'</small>'+(can?btn((p.mine?'delete:':'report:')+p.id,p.mine?'Delete':'Report'):'')+'</div><p class="cr-body">'+esc(p.body)+'</p></article>').join('')+(more?btn('older','Earlier replies'):'')+'</div>'
}
function actions(id,p,can){
 const n=counts[id]||0;
 return '<div class="cr-tools">'+btn('open:'+id,opened===id?'Close replies':n+' '+(n===1?'reply':'replies'))+btn('save:'+id,saved.has(id)?'★ Saved':'☆ Save',saved.has(id)?'cr-active':'')+
 (p?'<button data-online="like:'+esc(id)+'" '+(can?'':'disabled title="Sign in to like"')+' aria-pressed="'+!!p.liked+'">'+(p.liked?'♥':'♡')+' '+Number(p.likes)+'</button>'+(can?'<button data-online="'+(p.mine?'remove':'report')+':'+esc(id)+'">'+(p.mine?'Delete':'Report')+'</button>':''):'')+'</div>'
}
function page({user,profile,feed,feedLoaded,feedMore,status}){
 const can=member(user,profile),activeRoom=rooms.find(x=>x[0]===opened);
 const editor=compose&&can?'<section class="cr-box cr-editor"><div class="cr-row"><h2>New post</h2>'+btn('compose','Close')+'</div><div class="cr-tools">'+select('Category',['Question','Discussion','Milestone'],kind)+select('Group',['General',...rooms.map(x=>x[1])],channel)+'</div><textarea id="club-post" rows="5" maxlength="1450" aria-label="Post text" placeholder="What are you working on? Include the point where you got stuck.">'+esc(draft)+'</textarea><div class="cr-row"><small>Public · Use $…$ for maths. Keep personal details private.</small>'+btn('publish','Publish post','primary')+'</div></section>':'';
 let cards=[];
 const matches=(id,kind,body)=>(tab==='All'||tab===kind||tab==='Saved'&&saved.has(id))&&body.toLowerCase().includes(query.trim().toLowerCase());
 for(const p of feed){
 if(!matches(p.id,p.category,p.author+' '+p.body+' '+p.category))continue;
 cards.push('<article class="cr-box"><div class="cr-row"><span>'+stamp(p)+'</span>'+tag(p.category)+'</div><p class="cr-body">'+esc(p.body)+'</p>'+actions(p.id,p,can)+thread(p.id,can,user)+'</article>')
 }
 for(const [id,subject,title,body,hint,answer] of prompts){
 if(!matches(id,'Problems',subject+' '+body+' '+title))continue;
 cards.push('<article class="cr-box"><div class="cr-row">'+tag(subject)+'<small>Arena problem</small></div><h2>'+title+'</h2><p class="cr-body">'+esc(body)+'</p><details><summary>Hint</summary><p>'+esc(hint)+'</p></details><details><summary>Worked solution</summary><p>'+esc(answer)+'</p></details>'+actions(id,null,can)+thread(id,can,user)+'</article>')
 }
 return '<div class="cr"><header class="cr-hero"><div><div class="cr-label">TMUA ARENA</div><h1>Community</h1><p>Compare solutions, find a study group or challenge a friend.</p></div>'+(can?btn('compose','＋ New post','primary'):invite(user))+'</header>'+status+
 (message?'<p class="cr-message" role="status">'+esc(message)+'</p>':'')+editor+
 '<div class="cr-layout"><div class="cr-main"><div class="cr-search"><input type="search" id="club-search" aria-label="Search loaded posts and problems" placeholder="Search posts and problems" maxlength="100" value="'+esc(query)+'">'+btn('search','Search')+(query?btn('clear','Clear'):'')+'</div>'+
 '<div class="cr-tools cr-tabs">'+['All','Problems','Question','Discussion','Milestone','Saved'].map(x=>btn('tab:'+x,x==='All'?'Latest':x,x===tab?'cr-active':'')).join('')+'<button data-online="feed-refresh">Refresh</button></div>'+
 (!feedLoaded?'<small>Checking for new posts…</small>':'')+(cards.join('')||'<section class="cr-box"><h2>'+(tab==='Saved'?'Save a useful solution':'No matching posts')+'</h2><p>'+(tab==='Saved'?'Choose Save on a post or problem to keep it on this browser.':'Try another search or start a discussion.')+'</p>'+btn('reset','Show all')+'</section>')+(feedMore?'<button data-online="feed-more">Load more posts</button>':'')+
 '</div><div class="cr-side"><section class="cr-box"><h2>Study groups</h2><p>Open discussions for each paper</p>'+rooms.map(([id,label,topic])=>'<button class="cr-room '+(opened===id?'cr-active':'')+'" data-club="open:'+id+'"><span><strong>'+label+'</strong><small>'+topic+'</small></span><b>'+Number(counts[id]||0)+'</b></button>').join('')+
 (activeRoom?'<div class="cr-room-body"><h3>'+activeRoom[1]+'</h3><p>'+activeRoom[3]+'</p>'+thread(opened,can,user)+'</div>':'')+'</section>'+
 '<section class="cr-box cr-duel"><h2>Tidal</h2><p>Take the daily TMUA or ESAT dive, or practise without a timer.</p><button class="primary" data-go="tidal">Play Tidal</button></section><section class="cr-box cr-duel"><h2>Krillion</h2><p>Three lives. No repeats. How far can you go?</p><button class="primary" data-go="krillion">Play Krillion</button></section><section class="cr-box"><h2>Challenge a friend</h2><p>Same paper, independent clocks. Compare scores after you finish.</p><button class="primary" data-go="mocks">Build a challenge</button><button data-go="friend">Live room</button></section>'+
 '<section class="cr-box"><h3>Community guidelines</h3><p>Offer a hint before giving the answer. Keep discussion respectful and avoid sharing personal details or live exam questions.</p></section></div></div></div>'
}
async function act(action,ctx){
 capture();message='';
 const [a,id]=action.split(':'),{rpc,feed,user,profile}=ctx;
 if(a==='tab'||a==='reset'||a==='search'||a==='clear'){serial++;pending=false;if(a==='tab')tab=id;if(a==='reset')tab='All';if(a==='reset'||a==='clear')query='';opened='';replies=[];return}
 if(a==='save'){toggle(id);return}
 if(a==='compose'){compose=!compose;return}
 if(a==='open'){
 serial++;pending=false;opened=opened===id?'':id;more=false;replies=[];
 if(opened)await load(rpc);return
 }
 if(a==='older'||a==='refresh-thread'){await load(rpc,a==='older');return}
 if(!member(user,profile))throw Error('Sign in and choose a public handle to post.');
 if(a==='publish'){
  if(draft.trim().length<5)throw Error('Please write at least five characters.');
  await rpc('arena_post_create',{p_category:kind,p_body:(channel==='General'?'':'['+channel+'] ')+draft.trim()});
  draft='';compose=false;tab='All';query='';opened='';message='Post published.';await ctx.reload();return
 }
 if(a==='reply'){
  const destination=opened,body=(drafts.get(destination)||'').trim();if(body.length<2)throw Error('Write at least two characters.');
  await rpc('arena_reply_create',{p_thread:destination,p_body:body});drafts.delete(destination);message='Reply published.';if(opened===destination)await load(rpc);await count(rpc,feed);return
 }
 if(a==='delete'||a==='report'){
  if(!confirm(a==='delete'?'Remove this reply?':'Report this reply for moderation?'))return;
  await rpc('arena_reply_manage',{p_id:id,p_action:a});message=a==='report'?'Reply reported.':'Reply removed.';await load(rpc);await count(rpc,feed)
 }
}
return {page,act,count,capture,reset,changeUser};
})();
