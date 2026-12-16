/* One locally saved run per browser. No ratings and no public posting. */
window.ArenaKrillion=(()=>{
 const key='arena-krillion-1';
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const pool=()=>window.ArenaVariety;
 const find=id=>pool().find(q=>q.id===id);
 let state,best=0,saved=true;
 function start(){
  const ids=pool().map(q=>q.id);
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  state={ids,index:0,lives:3,score:0,combo:0,answer:null};save()
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({state,best}));saved=true}catch{saved=false}}
 function load(){
  if(state)return;
  try{
   const stored=JSON.parse(localStorage.getItem(key));const s=stored?.state;
   if(Number.isSafeInteger(stored?.best)&&stored.best>=0)best=stored.best;
   if(s&&Array.isArray(s.ids)&&s.ids.length===pool().length&&new Set(s.ids).size===s.ids.length&&s.ids.every(id=>find(id))&&[s.index,s.score,s.lives,s.combo].every(x=>Number.isSafeInteger(x)&&x>=0)&&s.index<=s.ids.length&&s.lives<=3&&(s.answer===null||[0,1,2,3,4].includes(s.answer)))state=s
  }catch{}
  if(!state)start()
 }
 const button=(a,t,cls='')=>'<button class="'+cls+'" data-krill="'+a+'">'+t+'</button>';
 function render(){
  load();const s=state,q=find(s.ids[s.index]),done=s.answer===null&&(!s.lives||!q);
  const title='<div class="cr"><header class="cr-hero"><div><div class="cr-label">THREE LIVES · PERSONAL BEST '+best+'</div><h1>Krillion</h1><p>One point per correct answer. Three misses end the run.</p></div><button data-go="community">Community</button></header></div>';
  if(done)return title+'<section class="panel five"><h2>'+(s.lives?'All questions cleared!':'Run complete')+'</h2><p>'+s.score+' correct in '+s.index+' attempts.</p><div class="actions">'+button('start','Play again','primary')+button('share','Copy score & challenge')+'</div><p role="status" id="krill-status"></p></section>';
  return title+'<section class="panel five"><div class="cr-row"><strong>♥ '+s.lives+' / 3 lives</strong><strong>'+s.score+' points · '+s.combo+' in a row</strong></div><p>Problem '+(s.index+1)+' of '+s.ids.length+' · '+esc(q.topic)+'</p><p>'+esc(q.stem)+'</p><div class="five-answers">'+
  q.options.map((x,j)=>'<button data-krill="'+j+'" '+(s.answer===null?'':'disabled')+' class="'+(s.answer!==null&&j===q.correct?'right':'')+'">'+('ABCDE'[j])+' &nbsp; '+esc(x)+(s.answer===j?' (you)':'')+'</button>').join('')+'</div>'+
  (s.answer===null?'<small>Untimed · Each question appears once per run.</small>':'<h3>'+(s.answer===q.correct?'Correct!':'Correct answer · '+'ABCDE'[q.correct])+'</h3><p>'+esc(q.solution)+'</p>'+button('next',s.lives&&s.index+1<s.ids.length?'Next question':'See score','primary'))+
  (saved?'':'<p>Progress is available in this tab only.</p>')+'</section>'
 }
 async function act(a){
  load();const s=state,q=find(s.ids[s.index]);
  if(a==='share'){
   const t='Krillion · '+s.score+' correct on TMUA Arena. Can you beat me? '+location.origin+location.pathname+'?play=krillion';
   const el=document.querySelector('#krill-status');try{await navigator.clipboard.writeText(t);el.textContent='Copied!'}catch{el.textContent=t}return false
  }
  if(a==='start'&&(!s.lives||!q)){start();return true}
  if(a==='next'&&s.answer!==null){s.index++;s.answer=null;save();return true}
  if(!q||!s.lives||s.answer!==null||!(/^[0-4]$/).test(a))return false;
  s.answer=+a;
  if(+a===q.correct){s.score++;s.combo++;best=Math.max(best,s.score)}else{s.lives--;s.combo=0}
  save();return true
 }
 return {act,render}
})();
