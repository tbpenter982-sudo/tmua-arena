// One common UTC challenge. Only the day and spoiler-free score are shared.
window.ArenaFive=(()=>{
 const today=()=>Math.floor(Date.now()/86400000);
 const valid=d=>Number.isInteger(d)&&d>=20000&&d<=today();
 const requested=()=>Number(new URLSearchParams(location.search).get('five'));
 const picks=d=>{
  let seed=d*991+7;
  const rand=n=>{seed=seed*16807%2147483647;return seed%n};
  const pool=window.ArenaDrills.bank,used=new Set();
  return [1,2,1,2,1].map(p=>{
   const available=pool.filter(q=>q.paper===p&&!used.has(q.family));
   const q=available[rand(available.length)];used.add(q.family);return q;
  })
 };
 let day,qs,answers,feedback,stored=true;
 const cache=new Map(),key=d=>'arena-five-v1-'+d;
 function read(d){try{const arr=cache.get(d)||JSON.parse(localStorage.getItem(key(d)));if(Array.isArray(arr)&&arr.length<=5&&arr.every(x=>Number.isInteger(x)&&x>=0&&x<5))return arr}catch{}return []}
 function streak(d){let count=0;while(count<3660&&read(d-count).length===5)count++;return count}
 function open(d=today()){day=valid(d)?d:today();qs=picks(day);answers=read(day);feedback=false}
 const date=d=>new Date(d*86400000).toISOString().slice(0,10);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const score=()=>answers.filter((x,i)=>x===qs[i].correct).length;
 function summary(){return 'Math Arena · Daily Five · '+date(day)+'\n'+answers.map((x,i)=>x===qs[i].correct?'🟩':'⬜').join('')+' '+score()+'/5\nCan you beat me? '+location.origin+location.pathname+'?five='+day}
 const card=()=>`<button data-go="five" class="five-card"><span>✦ &nbsp; Daily Five <small>5 shared TMUA puzzles · resets at midnight UTC</small></span><b>${read(today()).length===5?'See results':read(today()).length?'Resume':'Play today'} →</b></button>`;
 function render(){
 const i=answers.length-Number(feedback),q=qs[i],done=i===5;
 let body='<div class="actions"><button data-go="hub">← Home</button>'+(day!==today()?'<button data-go="five">Today’s five</button>':'')+'</div><section class="panel five"><div class="kicker">DAILY FIVE · '+date(day)+' UTC</div>';
 if(done)return body+`<h1>${score()===5?'Perfect round!':'Round complete'} · ${score()}/5</h1><p>${streak(day)} consecutive day(s) completed · saved on this browser</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(summary())}</pre><button class="primary" data-five="share">Copy challenge & score</button> <span role="status" id="copied"></span><h2>Review your round</h2>`+qs.map((x,j)=>`<details><summary>${answers[j]===x.correct?'✓':'×'} ${esc(x.topic)} · Q${j+1}</summary><p>${esc(x.stem)}</p><p>Your answer: ${esc(x.options[answers[j]])} · Correct: ${esc(x.options[x.correct])}</p><p>${esc(x.solution)}</p></details>`).join('')+'</section>';
 return body+`<h2>Question ${i+1} of 5 · ${q.topic}</h2><progress max="5" value="${answers.length}"></progress><p>${esc(q.stem)}</p><div class="five-answers">${q.options.map((x,j)=>`<button data-five="${j}" ${feedback?'disabled':''} class="${feedback&&j===q.correct?'right':''}">${'ABCDE'[j]} &nbsp; ${esc(x)}${feedback&&answers[i]===j?' (you)':''}</button>`).join('')}</div>`+(feedback?`<h3>${answers[i]===q.correct?'Correct!':'Correct answer · '+'ABCDE'[q.correct]}</h3><p>${esc(q.solution)}</p><button class="primary" data-five="next">${i===4?'See results':'Next puzzle'} →</button>`:'<small>One attempt per question. Choose an answer to reveal the method.</small>')+(stored?'':'<p>Browser storage unavailable. Keep this tab open.</p>')+'</section>'
 }
 async function act(v){
 if(v==='share'){const msg=document.getElementById('copied');try{await navigator.clipboard.writeText(summary());msg.textContent='Copied!'}catch{msg.textContent='Select the score and link above to copy.'}return false}
 if(v==='next'){feedback=false;return true}
 if(feedback||answers.length>=5||!/^\d$/.test(v)||+v>4)return false;
 answers.push(+v);feedback=true;cache.set(day,answers);
 try{localStorage.setItem(key(day),JSON.stringify(answers))}catch{stored=false}return true
 }
 return {open,card,render,act,picks,requested,valid,summary}
})();
