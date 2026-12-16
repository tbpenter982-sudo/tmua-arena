/* Online multiplayer/authentication module. Server owns room state and Elo. */
window.ArenaOnline=(()=>{
const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes=['Bullet','Blitz','Standard','Rapid','Full Paper'];
const config=window.ARENA_CONFIG||{};
const configured=typeof config.url==='string'&&/^https:\/\/[^/]+\.supabase\.co\/?$/.test(config.url)&&typeof config.publishableKey==='string'&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey);
let clientPromise=null,user=null,profile=null,room=null,roomCode='',activePage='',error='',loading=false,refreshing=false,lastPoll=0,clockOffset=0,index=0,leaderboard=[],boardMode='Standard',boardLoaded=false,notice='',requestRedraw=()=>{},generation=0;
try{roomCode=sessionStorage.getItem('arena-online-room-v1')||'';}catch{}
function refresh(){requestRedraw();}
function saveCode(c){roomCode=c;try{if(c)sessionStorage.setItem('arena-online-room-v1',c);else sessionStorage.removeItem('arena-online-room-v1');}catch{}}
function errorText(e){return String(e?.message||e||'Request failed');}
function setError(e){error=errorText(e);refresh();}
const club=window.ArenaCommonRoom;
let bootMessage='',bootError='',legacy=false;
function identity(){return user&&!user.is_anonymous?(profile?.handle?'@'+profile.handle:'Signed in'):''}
function callbackURL(){return location.origin+location.pathname.replace(/index\.html$/,'')}
async function restore(){
 if(!configured)return false;
 const qs=new URLSearchParams(location.search),hash=new URLSearchParams((location.hash||'').slice(1));
 const code=qs.get('code'),failure=qs.get('error')||hash.get('error');
 legacy=hash.has('access_token')&&hash.has('refresh_token');
 let pending=false,prior=false;
 try{pending=Number(sessionStorage.getItem('arena-google-start'))>Date.now()-15*60*1000;sessionStorage.removeItem('arena-google-start')}catch{}
 try{prior=!!localStorage.getItem('sb-'+new URL(config.url).hostname.split('.')[0]+'-auth-token')}catch{}
 const callback=!!(code||failure||legacy||pending);
 if(!callback&&!prior)return false;
 try{
  if(failure)throw Error(failure==='access_denied'?'Sign-in was cancelled. You can try again.':'Google could not complete sign-in. Please try again from this page.');
  if(code){const c=await client();const result=await c.auth.exchangeCodeForSession(code);if(result.error)throw Error('The sign-in link has expired or was opened in a different browser. Start again in this tab.')}
  await loadProfile();
  if(callback){if(!identity())throw Error('No signed-in session came back. Retry in this browser with site storage enabled.');bootMessage=profile?.handle?'Signed in as @'+profile.handle+'.':'Signed in. Choose a handle to post or play rated matches.'}
 }catch(e){if(callback)bootError=errorText(e)}
 finally{if(code||failure||legacy){try{history.replaceState(null,'',location.pathname)}catch{}}}
 return callback
}
async function client(){
 if(!configured)throw Error('Online backend has not been configured.');
 if(!clientPromise)clientPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>createClient(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:legacy,flowType:legacy?'implicit':'pkce'}})).catch(e=>{clientPromise=null;throw e;});
 return clientPromise;
}
async function rpc(name,args={}){const c=await client();const {data,error:e}=await c.rpc(name,args);if(e)throw e;return data;}
let nickname='';try{nickname=localStorage.getItem('arena-nickname')||'';}catch{}let feed=[],feedLoaded=false,feedMore=false;
async function identify(guest=false){
 const c=await client();let {data:{session},error:e}=await c.auth.getSession();if(e)throw e;
 if(!session&&guest){const result=await c.auth.signInAnonymously();if(result.error){if(/anonymous.*disabled|anonymous.*not enabled/i.test(result.error.message||''))throw Error('Guest access is temporarily unavailable. The site owner must enable anonymous sign-ins in Supabase.');throw result.error;}session=result.data.session;}
 if(user?.id!==session?.user?.id)profile=null;user=session?.user||null;club.changeUser(user);return user;
}
async function loadProfile(){if(!await identify()) {profile=null;return;}profile=await rpc('arena_profile',{p_handle:null});}
async function loadBoard(){boardLoaded=false;leaderboard=await rpc('arena_leaderboard',{p_mode:boardMode});boardLoaded=true;}
async function pollRoom(force=false){
 if(!configured||!roomCode||refreshing||(!force&&Date.now()-lastPoll<2200))return;
 refreshing=true;lastPoll=Date.now();const token=generation,c=roomCode;
 try{
  if(!await identify())throw Error('Your session expired. Enter the room again.');
  const result=await rpc('arena_state',{p_code:c});
  if(token!==generation||c!==roomCode)return;
  const previous=room;room=result;clockOffset=Number(room.clock)-Date.now();if(!Number.isFinite(clockOffset))clockOffset=0;
  if(previous?.code!==room.code||previous?.status==='lobby'&&room.status==='active')index=0;
  const changed=!previous||previous.status!==room.status||JSON.stringify(previous.players)!==JSON.stringify(room.players)||JSON.stringify(previous.answers)!==JSON.stringify(room.answers)||previous.submitted!==room.submitted;
  if(changed)refresh();else updateTimer();
 }catch(e){if(token===generation&&c===roomCode){error=errorText(e);if(/not found|not a member|expired/i.test(error)){room=null;saveCode('');}refresh();}}
 finally{refreshing=false;}
}
const setupWarning=()=>'<div class="panel"><h2>Online service not connected</h2><p>The room, cloud account and leaderboard interfaces are ready, but the owner has not connected the database. Guest practice and bot matches still work.</p><p class="muted">No fake players or ratings are shown.</p></div>';
const status=()=>error?'<p role="alert" class="auth-alert">'+esc(error)+'</p>':notice?'<p class="auth-note" role="status">'+esc(notice)+'</p>':'';
const options=(xs,val)=>xs.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('');
const fmt=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
function timerText(){if(!room||room.status!=='active')return '';const now=Date.now()+clockOffset;return now<Number(room.starts)?'Starts in '+Math.ceil((Number(room.starts)-now)/1000):fmt(Number(room.deadline)-now);}
function updateTimer(){const e=$('#onlineTimer');if(e)e.textContent=timerText();const ready=room?.status==='active'&&Date.now()+clockOffset>=Number(room.starts)&&!room.submitted&&Date.now()+clockOffset<Number(room.deadline);document.querySelectorAll('[data-online^="answer:"],[data-online="clear"],[data-online="submit"]').forEach(b=>b.disabled=!ready||loading);}
function pairs(){if(room?.style!=='paired')return null;const p=room?.players||[],i=p.findIndex(x=>x.self);return i<0?null:p[i%2===0?i+1:i-1];}
function roster(){return '<div class="roster">'+room.players.map(p=>'<div class="player-pill"><span class="player-dot '+(p.online?'online':'')+'" aria-label="'+(p.online?'Online':'Away')+'"></span><div><b>'+esc(p.name)+'</b><br><small>'+esc((p.host?'Host · ':p.self?'You · ':'')+(room.status==='lobby'?(p.ready?'Ready':'Not ready'):room.status==='complete'?p.score+'/'+room.questions.length+(p.ratingAfter!=null?' · Elo '+p.ratingAfter+' ('+(p.ratingAfter-p.ratingBefore>=0?'+':'')+(p.ratingAfter-p.ratingBefore)+')':''):p.answered+'/'+room.questions.length+(p.submitted?' · submitted':'')))+'</small></div></div>').join('')+'</div>';}
function friendPage(){
 const head='<div class="page-title"><h1>Play friends</h1></div>';
 if(!configured)return head+setupWarning();
 if(!room)return head+status()+(!user||user.is_anonymous?'<div class="panel guest-nick"><label for="guestNick">Nickname</label><input id="guestNick" maxlength="20" autocomplete="off" placeholder="Your nickname" value="'+esc(nickname)+'"><small>Casual · no Elo</small></div>':'')+'<div class="lobby-grid"><div class="panel"><h2>Create room</h2><div class="grid"><div class="field"><label>Format</label><select id="onlineMode">'+options(modes,'Standard')+'</select></div><div class="field"><label>Paper</label><select id="onlinePaper"><option value="mixed">Mixed</option><option value="1">Paper 1</option><option value="2">Paper 2</option></select></div><div class="field"><label>Mode</label><select id="onlineStyle"><option value="paired">Paired duels · 2–8</option><option value="ffa">Free-for-all · 2–8</option></select></div></div><label class="checkline"><input type="checkbox" id="onlineRated"> Rated (account required)</label><button class="primary" data-online="create" '+(loading?'disabled':'')+'>Create room</button></div><div class="panel"><h2>Join room</h2><label for="onlineCode">Room code</label><input id="onlineCode" autocomplete="off" maxlength="8" placeholder="A1B2C3D4"><button class="primary" data-online="join" '+(loading?'disabled':'')+'>Join</button>'+(roomCode?'<button data-online="resume">Resume '+esc(roomCode)+'</button>':'')+'</div></div>';
 if(room.status==='cancelled')return head+status()+'<div class="panel"><h2>Lobby closed</h2><button data-online="leave">Return</button></div>';
 const title='<div class="panel"><div class="actions"><h2>Room '+esc(room.code)+'</h2><button data-online="copy">Copy code</button></div><p>'+esc(room.mode)+' · '+esc(room.paper==='mixed'?'Mixed papers':'Paper '+room.paper)+' · '+esc(room.style==='paired'?'Paired 1v1s':'Free-for-all')+' · '+(room.ranked?'Rated':'Casual')+'</p>'+roster()+'</div>';
 const self=room.players.find(p=>p.self);
 if(room.status==='lobby')return head+status()+title+'<div class="panel"><p>'+room.players.length+'/8 players. '+(room.style==='paired'?'Even player count required.':'Minimum 2 players.')+'</p><div class="actions"><button data-online="ready">'+(self?.ready?'Unready':'Ready')+'</button>'+(room.host?'<button class="primary" data-online="start">Start match</button>':'<span class="muted">Waiting for host</span>')+'<button data-online="leave">Leave lobby</button></div></div>';
 if(room.status==='active'){
  const q=room.questions[index];if(!q)return head+title+'<div class="panel">Loading questions…</div>';
  const op=pairs(),enabled=Date.now()+clockOffset>=Number(room.starts)&&!room.submitted&&Date.now()+clockOffset<Number(room.deadline)&&!loading;
  return head+status()+title+'<div class="matchhead"><b>Question '+(index+1)+' / '+room.questions.length+'</b><div class="timer" id="onlineTimer">'+timerText()+'</div><b>'+esc(op?'vs '+op.name:'Free-for-all')+'</b></div><div class="panel"><p class="muted">Paper '+q.paper+' · '+esc(q.topic)+'</p><p class="stem">'+esc(q.stem)+'</p>'+q.options.map((o,i)=>'<button class="option '+(room.answers[q.id]===i?'selected':'')+'" data-online="answer:'+i+'" '+(enabled?'':'disabled')+'><span>'+String.fromCharCode(65+i)+'</span><span class="option-body">'+esc(o)+'</span></button>').join('')+'<div class="actions"><button data-online="prev" '+(index===0?'disabled':'')+'>Previous</button><button data-online="next" '+(index===room.questions.length-1?'disabled':'')+'>Next</button><button data-online="clear" '+(enabled?'':'disabled')+'>Clear</button><button class="primary" data-online="submit" '+(enabled?'':'disabled')+'>'+(room.submitted?'Submitted · waiting for others':'Submit')+'</button></div><div class="qnav">'+room.questions.map((v,i)=>'<button class="'+(room.answers[v.id]!==undefined?'answered ':'')+(i===index?'current':'')+'" data-online="index:'+i+'">'+(i+1)+'</button>').join('')+'</div><p class="muted">Results after everyone submits or time expires.</p><button data-online="leave">Submit and leave</button></div>';
 }
 if(room.status==='complete'){const op=pairs(),result=op?(self.score>op.score?'Victory':self.score===op.score?'Draw':'Defeat'):'Match complete';return head+status()+title+'<div class="panel"><h2>'+esc(result)+' · '+self.score+'/'+room.questions.length+'</h2><p>'+esc(op?'Opponent: '+op.score+'/'+room.questions.length:'Leaderboard shown above')+'</p><button class="primary" data-online="leave">Return to lobby menu</button></div><div class="panel"><h2>Worked solutions</h2>'+room.questions.map((q,i)=>'<details><summary>'+ (i+1)+'. '+esc(q.topic)+' · '+(room.answers[q.id]===q.correct?'Correct':'Incorrect / unanswered')+'</summary><p class="stem">'+esc(q.stem)+'</p><p>Correct: '+esc(q.options[q.correct])+'</p><p>'+esc(q.solution)+'</p></details>').join('')+'</div>';}
 return head+status()+title;
}
function accountPage(){
 const h='<div class="page-title"><h1>Account</h1></div>';
 if(!configured)return h+setupWarning()+'<div class="panel"><button data-go="account">Use existing local profile</button></div>';
 if(user&&!user.is_anonymous){return h+status()+'<div class="panel"><h2>'+esc(profile?.handle?'@'+profile.handle:'Choose a public handle')+'</h2><label for="cloudHandle">Handle (3–24 letters, numbers, underscores)</label><input id="cloudHandle" maxlength="24" value="'+esc(profile?.handle||'')+'"><button class="primary" data-online="handle">Save handle</button> <button data-go="community">Community</button><div class="grid">'+(profile?.ratings||[]).map(x=>'<div class="metric"><small>'+esc(x.mode)+'</small><strong>'+x.rating+'</strong><small>'+x.games+' rated duels</small></div>').join('')+'</div><button data-online="signout">Sign out</button> <button data-go="account">Local training profile</button></div>';}
 return h+status()+'<div class="panel auth-panel"><button data-online="google"><span aria-hidden="true" class="google-letter">G</span>Continue with Google</button><div class="auth-divider">or</div><div class="field"><label for="cloudEmail">Email</label><input id="cloudEmail" type="email" autocomplete="email"></div><div class="field"><label for="cloudPass">Password</label><input id="cloudPass" type="password" autocomplete="current-password"></div><div class="actions"><button class="primary" data-online="login">Sign in</button><button data-online="register">Create account</button></div><p class="muted">Casual play is available without an account. Local training progress stays separate.</p><button data-go="account">Local training profile</button></div>';
}
function leaderboardPage(){
 const h='<div class="page-title"><h1>Leaderboard</h1><p class="muted">TMUA · Rated matches</p></div>';
 if(!configured)return h+setupWarning();
 return h+status()+'<div class="panel"><label>Match format</label><select id="boardMode">'+options(modes,boardMode)+'</select><button data-online="board">Refresh</button>'+(boardLoaded?(leaderboard.length?'<table><thead><tr><th>Rank</th><th>Player</th><th>Elo</th><th>Games</th></tr></thead><tbody>'+leaderboard.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(p.handle)+'</td><td>'+p.rating+'</td><td>'+p.games+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">No completed rated duels yet.</p>'):'<p class="muted">Loading leaderboard…</p>')+'</div>';
}
function rememberNickname(){const n=$('#guestNick')?.value.trim()||nickname;if(!/^[A-Za-z0-9][A-Za-z0-9 _-]{1,19}$/.test(n))throw Error('Choose a nickname (2–20 letters, numbers, spaces, underscores or hyphens).');nickname=n;try{localStorage.setItem('arena-nickname',n);}catch{}return n;}
async function loadFeed(more=false){
 try{
 const data=await rpc('arena_posts',{p_category:'All',p_before:more?feed.at(-1)?.created_at||null:null});
 feed=more?[...feed,...data]:data;feedMore=data.length===30;await club.count(rpc,feed)
 }finally{feedLoaded=true}
}
function communityPage(){return club.page({user,profile,feed,feedLoaded,feedMore,status:status()})}
async function enter(page,cb){
 activePage=page;requestRedraw=cb;if(!configured)return;
 error=bootError;notice=bootMessage;bootError=bootMessage='';
 try{
 if(page==='friend'){await identify();if(roomCode)await pollRoom(true);else refresh()}
 else if(page==='cloudaccount'){if(!notice&&!error)await loadProfile();if(activePage===page)refresh()}
 else if(page==='leaderboard'){await loadBoard();refresh()}
 else if(page==='community'){await loadProfile();await loadFeed();if(activePage===page){club.capture();refresh()}}
 }catch(e){if(activePage===page){if(page==='community')feedLoaded=true;setError(e)}}
}
async function click(action){
 // Browsing, saving and switching threads must never wait for an unrelated write.
 if(/^club:(tab:|search$|reset$|clear$|save:|compose$|open:|refresh-thread$|older$)/.test(action)){
  error='';notice='';
  const reading=/^club:(open:|refresh-thread$|older$)/.test(action);
  try{
   const task=club.act(action.slice(5),{user,profile,feed,rpc,reload:loadFeed});
   if(reading&&activePage==='community')refresh();
   await task;
  }catch(e){if(activePage==='community')error=errorText(e)}
  if(activePage==='community'){if(reading)club.capture();refresh()}
  return
 }
 if(loading)return;error='';notice='';loading=true;
 const startedOn=activePage;
 try{
  if(action.startsWith('club:')){await club.act(action.slice(5),{user,profile,feed,rpc,reload:loadFeed});return}
  if(activePage==='community')club.capture();
  if(action==='google'){
    const button=$('[data-online="google"]');if(button){button.disabled=true;button.textContent='Connecting to Google…'}
  }
  const c=await client();
  if(action==='create'){const mode=$('#onlineMode').value,paper=$('#onlinePaper').value,style=$('#onlineStyle').value,ranked=$('#onlineRated').checked;await identify(!ranked);if(!user)throw Error('Sign in before creating a rated match.');if(ranked&&user.is_anonymous)throw Error('Rated rooms require a permanent account.');const n=user.is_anonymous?rememberNickname():null;const result=await rpc('arena_create_named',{p_mode:mode,p_paper:paper,p_style:style,p_ranked:ranked,p_nickname:n});generation++;saveCode(result);await pollRoom(true);}
  else if(action==='join'){const code=$('#onlineCode').value.trim().toUpperCase();if(!/^[A-F0-9]{8}$/.test(code))throw Error('Enter the eight-character room code.');await identify(true);const n=user.is_anonymous?rememberNickname():null;const result=await rpc('arena_join_named',{p_code:code,p_nickname:n});generation++;saveCode(result);await pollRoom(true);}
  else if(action==='resume'){await pollRoom(true);}
  else if(action==='copy'){await navigator.clipboard.writeText(roomCode);notice='Room code copied.';}
  else if(action==='ready'){await rpc('arena_ready',{p_code:roomCode,p_ready:!room.players.find(x=>x.self)?.ready});await pollRoom(true);}
  else if(action==='start'){await rpc('arena_start',{p_code:roomCode});await pollRoom(true);}
  else if(action==='prev'){index=Math.max(0,index-1);}
  else if(action==='next'){index=Math.min(room.questions.length-1,index+1);}
  else if(action.startsWith('index:')){index=Math.max(0,Math.min(room.questions.length-1,Number(action.slice(6))));}
  else if(action.startsWith('answer:')||action==='clear'){const option=action==='clear'?null:Number(action.slice(7));await rpc('arena_answer',{p_code:roomCode,p_question:room.questions[index].id,p_option:option});await pollRoom(true);}
  else if(action==='submit'){if(Object.keys(room.answers).length<room.questions.length&&!confirm('Submit with unanswered questions?'))return;await rpc('arena_submit',{p_code:roomCode});await pollRoom(true);}
  else if(action==='leave'){if(room?.status==='active'&&!confirm('Submit your saved answers and leave this match?'))return;await rpc('arena_leave',{p_code:roomCode});generation++;saveCode('');room=null;}
  else if(action==='feed-refresh'||action==='feed-more'){await loadFeed(action==='feed-more')}
  else if(action.startsWith('like:')){const p=feed.find(x=>x.id===action.slice(5));if(p){await rpc('arena_post_like',{p_id:p.id,p_liked:!p.liked});p.likes=Number(p.likes)+(p.liked?-1:1);p.liked=!p.liked;}}
  else if(action.startsWith('remove:')){if(!confirm('Delete this post?'))return;await rpc('arena_post_remove',{p_id:action.slice(7)});feed=feed.filter(x=>x.id!==action.slice(7));}
  else if(action.startsWith('report:')){if(!confirm('Report this post for moderation?'))return;await rpc('arena_post_report',{p_id:action.slice(7)});notice='Report submitted.';}
  else if(action==='board'){boardMode=$('#boardMode').value;await loadBoard();}
  else if(action==='handle'){const handle=$('#cloudHandle').value.trim();profile=await rpc('arena_profile',{p_handle:handle});notice='Handle saved. You can now post and reply.';}
  else if(action==='signout'){if(roomCode)throw Error('Leave your room before signing out.');const result=await c.auth.signOut();if(result.error)throw result.error;user=profile=null;club.reset();feed=[];feedLoaded=false;}
  else if(action==='google'){if(roomCode)throw Error('Leave your guest room before switching accounts.');const redirectTo=callbackURL();
  const result=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo,skipBrowserRedirect:true,queryParams:{prompt:'select_account'}}});
  if(result.error)throw result.error;
  const target=new URL(result.data.url);if(target.origin!==new URL(config.url).origin)throw Error('Unexpected sign-in destination.');
  try{sessionStorage.setItem('arena-google-start',String(Date.now()))}catch{}
  location.assign(target.href);return;}
  else if(action==='login'||action==='register'){if(roomCode)throw Error('Leave your guest room before switching accounts.');const email=$('#cloudEmail').value.trim(),password=$('#cloudPass').value;if(!email||!password)throw Error('Enter your email and password.');if(action==='register'&&password.length<10)throw Error('Use a password of at least 10 characters.');const result=action==='login'?await c.auth.signInWithPassword({email,password}):await c.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname.replace(/index\.html$/,'')}});if(result.error)throw result.error;await loadProfile();if(!user||user.is_anonymous)notice='Check your email to confirm the new account.';}
 }catch(e){error=errorText(e);}finally{loading=false;if(activePage===startedOn)refresh();updateTimer();}
}
function tick(){if(activePage==='friend'&&roomCode){updateTimer();if(!loading&&!['complete','cancelled'].includes(room?.status))pollRoom().catch(setError);}}
return {friendPage,accountPage,leaderboardPage,communityPage,enter,click,tick,configured,restore,identity};
})();
