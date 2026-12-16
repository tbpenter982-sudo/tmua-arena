/* A shared paper has the same draw on every device. No account data goes in links. */
window.ArenaCoach=(()=>{
 const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const lengths={5:'18 min 45 sec',10:'37 min 30 sec',20:'75 min'};
 const decode=code=>{
  const parts=/^([12])-(5|10|20)-([0-9a-f]{8})(-v2)?$/i.exec(String(code));
  return parts?{paper:parts[1],length:Number(parts[2]),seed:parseInt(parts[3],16),modern:!!parts[4]}:null
 };
 const shared=()=>new URLSearchParams(location.search).get('paper');
 const make=(p,n)=>p+'-'+n+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0')+'-v2';
 const url=code=>location.origin+location.pathname+'?paper='+code;
 let code=null;
 function mocks(){
  code=code|| (decode(shared())?shared():make(1,5));
  const spec=decode(code);
  const select=(name,values,current)=>'<select id="form-'+name+'" aria-label="'+name+'">'+values.map(([k,label])=>'<option value="'+k+'" '+(String(current)===String(k)?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  return `<section class="panel share-paper"><div class="eyebrow">TMUA · CHALLENGE A FRIEND</div><h2>Same paper, separate timers</h2>
  <p>Copy a link to race a friend or sit the paper solo. Each timer starts when that person begins. Scores stay private until you share them.</p>
  <div class="actions"><label>Paper ${select('paper',[[1,'1 · Knowledge'],[2,'2 · Reasoning']],spec.paper)}</label><label>Length ${select('length',Object.entries(lengths).map(([k,v])=>[k,k+' questions · '+v]),spec.length)}</label><button data-reroll>Shuffle paper</button></div>
  <div class="actions"><button class="primary" data-begin-paper>Begin timed paper</button><button data-copy-paper="${code}">Copy paper link</button><span class="paper-code">#${code}</span></div><div class="share-note" role="status"></div>
  <small>Drawn from the original question bank. A shuffled paper may include questions you have seen.</small></section>`
 }
 function change(){code=make(document.getElementById('form-paper').value,document.getElementById('form-length').value);
 const box=document.querySelector('.share-paper');box.querySelector('.paper-code').textContent='#'+code;
 box.querySelector('[data-copy-paper]').dataset.copyPaper=code;box.querySelector('.share-note').textContent='New paper ready.'}
 function launch(){const spec=decode(code);if(!spec)throw Error('Invalid paper code');return {mode:'Full Paper',kind:'practice',paper:spec.paper,mock:true,difficulty:'all',formCode:code}}
 async function copy(btn,session){
  const c=btn.dataset.copyPaper;if(!decode(c))return;
  const message=(session?.formCode===c&&session.result?'TMUA Paper '+session.paper+' · '+session.result.score+'/'+session.questions.length+' — can you beat me?\n':'')+url(c);
  const note=btn.closest('section').querySelector('.share-note');
  try{await navigator.clipboard.writeText(message);note.textContent='Copied!'}catch{note.textContent=message}
 }
 function missed(s){return s.questions.filter(q=>q.correct!==s.answers[q.id])}
 function recap(s){
  const errors=missed(s),skips=errors.filter(q=>!Object.hasOwn(s.answers,q.id)).length;
  const topics=new Map();for(const q of errors)topics.set(q.topic,(topics.get(q.topic)||0)+1);
  return `<section class="panel review-next"><h2>${errors.length?'Review your gaps':'Full marks'}</h2><p>${errors.length? (errors.length-skips)+' incorrect · '+skips+' unanswered. '+Array.from(topics).sort((a,b)=>b[1]-a[1]).map(([t,n])=>escape(t)+' ('+n+')').join(' · '):'Try a new topic or raise the difficulty.'}</p>
  <div class="actions">${errors.length?'<button class="primary" data-redo>Retry missed questions ('+errors.length+')</button>':''}<button data-go="picks">Suggested questions</button>${decode(s.formCode)?'<button data-copy-paper="'+s.formCode+'">Copy score & paper</button>':''}</div><div class="share-note" role="status"></div></section>`
 }
 function suggest(engine,now=Date.now()){
  const all=engine.bank.filter(q=>q.status==='published'&&!q.reserved),seen=engine.seen(),errors=engine.state.mistakes;
  const stats=new Map(),avoid=new Set(),out=[];
  for(const s of engine.state.sessions.filter(s=>s.status==='completed').slice(-10))for(const q of s.questions){
   const t=stats.get(q.topic)||{total:0,wrong:0};t.total++;if(s.answers[q.id]!==q.correct)t.wrong++;stats.set(q.topic,t)
  }
  const add=(q,why)=>{if(!q||avoid.has(q.family)||out.length===5)return;out.push({q,why});avoid.add(q.family)};
  const due=all.filter(q=>errors[q.id]?.due<=now).sort((a,b)=>errors[a.id].due-errors[b.id].due);
  for(const q of due){if(out.length===2)break;add(q,'Due for review')}
  const fresh=all.filter(q=>!seen.has(q.id)),offset=Math.floor(now/86400000);
  const sample=(list,why)=>{if(list.length)add(list[offset%list.length],why)};
  for(const [topic,t] of [...stats].filter(([,t])=>t.wrong).sort((a,b)=>b[1].wrong/b[1].total-a[1].wrong/a[1].total)){
   const list=fresh.filter(q=>q.topic===topic&&!avoid.has(q.family));
   sample(list,t.wrong+' of '+t.total+' missed recently in '+topic);if(out.length>=4)break
  }
  for(const pool of [fresh,all])for(const paper of [1,2,1,2,1]){
   if(out.length>=5)break;
   const list=pool.filter(q=>q.paper===paper&&!avoid.has(q.family));
   const subset=list.filter(q=>!q.variant&&q.difficulty===(out.length<2?2:out.length===4?4:3));
   sample(subset.length?subset:list,pool===all?'Spaced recap':out.length===4?'Stretch question':'New practice')
  }
  return out
 }
 function picks(engine){
  const items=suggest(engine);
  return `<section class="picks"><h1>Suggested questions</h1><p>Start with due reviews and gaps from your last ten completed sessions. Fill the rest with a mix of both papers. Skips count as misses.</p>
  <div class="actions"><button class="primary" data-pick-set>Practise all ${items.length}</button><button data-go="endless">Endless practice</button><button data-go="explore">Browse bank</button></div>
  ${items.map(({q,why},i)=>`<article class="panel" data-suggested="${escape(q.id)}"><div class="eyebrow">${escape(why)}</div><h2>${i+1}. ${escape(q.topic)} · Paper ${q.paper}</h2><p class="line">${escape(q.stem)}</p><button data-coach-pick="${escape(q.id)}">Try this question</button></article>`).join('')}</section>`
 }
 function home(){return `<div class="lab-links"><button data-go="endless"><span aria-hidden="true">∞</span><strong>Endless practice</strong><small>Build a combo across eight topics</small></button><button data-go="picks"><span aria-hidden="true">◎</span><strong>Picked for you</strong><small>Five questions based on your results</small></button><button data-go="mocks"><span aria-hidden="true">◷</span><strong>Challenge a friend</strong><small>Share a 5, 10 or 20-question paper</small></button></div>`}
 return {decode,shared,make,mocks,change,launch,copy,missed,recap,suggest,picks,home}
})();
