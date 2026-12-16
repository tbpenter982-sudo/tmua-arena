(()=>{
'use strict';
const $=s=>document.querySelector(s),stage=$('#stage'),modal=$('#modal');
const day=()=>Math.floor(Date.now()/86400000);
const date=d=>new Date(d*86400000).toISOString().slice(0,10);
const tracks={tmua:'TMUA',mix:'All modules',physical:'M1 + M2 + Physics',...TidalBank.modules};
const memory=new Map();
let stored=true;
function read(key){if(!stored)return memory.get(key);try{return JSON.parse(localStorage.getItem('tidal-v1:'+key))??memory.get(key)}catch{return memory.get(key)}}
function write(key,x){memory.set(key,x);try{localStorage.setItem('tidal-v1:'+key,JSON.stringify(x))}catch{stored=false}}
const params=new URLSearchParams(location.search);
const validTrack=x=>Object.hasOwn(tracks,x);
let track=[params.get('track'),read('track'),'tmua'].find(validTrack),esat=track==='tmua'?'physical':track;
let run,qs,screen,audio,sound=!!read('sound');
const key=(d,m)=>d+'-'+m;
const depth=r=>r.answers.reduce((n,a)=>n+a.points,0);
const completed=r=>r?.answers?.length===7;
const label=m=>m==='tmua'?'TMUA':'ESAT · '+tracks[m];
const metres=n=>n.toLocaleString('en-GB')+' m';
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function math(s){
 return String(s).split('$').map((v,i)=>{
 if(!(i%2))return h(v);
 if(window.katex)try{return katex.renderToString(v,{throwOnError:true,trust:false})}catch{}
 const symbols={ge:'≥',le:'≤',ldots:'…',exists:'∃',forall:'∀',ne:'≠',pm:'±',pi:'π',cdot:'·',cos:'cos',lfloor:'⌊',rfloor:'⌋'};
 return '<span class="math">'+h(v).replace(/\\sqrt\{([^}]+)\}/g,'√($1)').replace(/\\binom\{([^}]+)\}2/g,'C($1, 2)').replace(/\\([a-z]+)/g,(_,s)=>symbols[s]||s).replace(/\\[; ]/g,' ').replace(/\\([{}])/g,'$1').replace(/([_^])(?:\{([^}]+)\}|(.))/g,(_,t,x,y)=>t==='^'?'<sup>'+(x||y)+'</sup>':'<sub>'+(x||y)+'</sub>')+'</span>'
 }).join('')
}
function icon(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
 $('#sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
}
function ping(freq=440,delay=0){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();audio.resume();
 const o=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay;
 o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.12,start);g.gain.exponentialRampToValueAtTime(.0001,start+.32);
 o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+.34)
}
$('#sound').onclick=()=>{sound=!sound;write('sound',sound);icon();ping(600)};icon();
function popup(html){$('#content').innerHTML=html;modal.showModal()}
$('#info').onclick=()=>popup(`<h2>How to play</h2>
<p>Choose TMUA or an ESAT track. Everyone on that track gets the same seven daily questions until midnight UTC. You have 90 seconds per question. Practice has no clock.</p>
<p><b>Correct</b> · Descend 1,000 m. Reach 7,000 m for a perfect dive.</p>
<p><b>Sonar</b> · Rule out two wrong answers. A correct answer then earns 500 m. A miss or timeout earns zero.</p>
<p>Pick A–E or use keys 1–5. Press Enter after feedback to continue. The daily clock keeps running if you leave a question.</p>
<p>Daily results stay in this browser, separate from your exam history. Practice can repeat question types. Game scores are unofficial.</p>
<details><summary>Study references</summary><p>UAT-UK · <a href="https://esat-tmua.ac.uk/about-the-tests/tmua-test/" target="_blank" rel="noopener">TMUA</a> and <a href="https://esat-tmua.ac.uk/about-the-tests/esat-test/" target="_blank" rel="noopener">ESAT</a></p><p>OpenStax · ${['precalculus-2e','calculus-volume-1','college-physics-2e','chemistry-2e','biology-2e'].map((s,i)=>'<a target="_blank" rel="noopener" href="https://openstax.org/books/'+s+'/pages/preface">'+['Precalculus','Calculus','Physics','Chemistry','Biology'][i]+'</a>').join(' · ')}</p></details>`);
function logo(){
 const grid=['11111 111 11110 01110 11000','11111 111 11111 11111 11000','01110 010 11011 11011 11000','01110 010 11011 11111 11000','01110 010 11011 11111 11000','01110 111 11111 11011 11111','01110 111 11110 11011 11111'];
 let path='';
 grid.forEach((s,y)=>[...s].forEach((a,x)=>{if(a==='1')path+='M'+(x*4)+' '+(y*4)+'h4v4h-4Z'}));
 return `<svg viewBox="-4 -4 116 38" aria-hidden="true" shape-rendering="crispEdges"><defs><path id="type" d="${path}"/><linearGradient id="tint" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".49" stop-color="#fffbe0"/><stop offset=".5" stop-color="#b9fbf5"/><stop offset="1" stop-color="#63d9f3"/></linearGradient></defs><use href="#type" stroke="#092245" stroke-width="4" transform="translate(0 3)"/><use href="#type" stroke="#092245" stroke-width="4"/><use href="#type" fill="#2271ac" transform="translate(0 3)"/><use href="#type" fill="url(#tint)"/></svg>`
}
function lobby(){
 screen='lobby';run=null;setDive(0,false);
 const r=read(key(day(),track)),tm=track==='tmua';
 stage.innerHTML=`<div class="title"><h1 aria-label="Tidal">${logo()}</h1><div class="subtitle">DAILY DEEP-SEA CHALLENGE</div></div>
 <section class="lobby"><div class="switch" aria-label="Test">
 <button data-act="tmua" aria-pressed="${tm}">TMUA</button><button data-act="esat" aria-pressed="${!tm}">ESAT</button></div>
 <div class="config">${tm?'7 questions · 90s each · 7,000 m':'<select aria-label="ESAT track" id="track">'+Object.entries(tracks).filter(([id])=>id!=='tmua').map(([id,v])=>'<option value="'+id+'" '+(id===track?'selected':'')+'>'+v+'</option>').join('')+'</select><span>7 × 90s</span>'}</div>
 <button class="primary" data-act="start">${completed(r)?'View results':r?'Resume dive':'Start daily dive'}</button>
 <div class="buttons"><button data-act="practice">∞ Practice</button><button data-act="log">Logbook</button></div>
 <p class="minor">${date(day())} UTC &nbsp;·&nbsp; ${completed(r)?metres(depth(r)):'Resets at 00:00'}</p></section>`;
 if(!tm)$('#track').onchange=e=>choose(e.target.value);
 scrollTo(0,0)
}
function choose(m){track=m;if(m!=='tmua')esat=m;write('track',m);lobby()}
function save(){if(!run.practice)write(key(run.day,run.track),run)}
function start(practice=false,d=day()){
 const seed=practice?Math.floor(Math.random()*4294967296):Math.imul(d,2654435761);
 run=(!practice&&read(key(d,track)))||{day:d,track,seed,practice,answers:[],sonar:false,until:0,feedback:false};
 qs=TidalBank.set(track,run.seed);
 if(completed(run))return finish();
 if(!run.until&&!practice&&!run.feedback)run.until=Date.now()+90000;
 save();question();tick()
}
function blocks(){return '<div class="blocks" aria-hidden="true">'+qs.map((q,i)=>'<i class="'+(run.answers[i]?run.answers[i].points===1000?'hit':run.answers[i].points?'half':'miss':i===run.answers.length&&!run.feedback?'current':'')+'"></i>').join('')+'</div>'}
function index(){return run.answers.length-Number(run.feedback)}
function cuts(q){
 const wrong=q.options.map((_,j)=>j).filter(j=>j!==q.correct),off=(run.seed+index())&3;
 return run.sonar?[wrong[off],wrong[(off+1)%4]]:[]
}
function question(){
 screen='question';setDive(depth(run),true);
 const i=index(),q=qs[i],a=run.answers[i],cut=cuts(q),long=q.options.some(v=>v.length>8);
 stage.innerHTML=`<div class="game"><section class="panel">
 <div class="row"><button class="text" data-act="exit">Surface</button><b class="small">${run.practice?'Practice':date(run.day)}</b><span class="depth">${metres(depth(run))}</span></div>
 ${blocks()}
 <div class="row"><span class="eyebrow">${i+1}/7 · ${q.subject}</span><b id="timer">${run.practice?'Untimed':''}</b></div>
 <p class="small">${q.topic}</p>
 <div class="stem">${math(q.stem)}</div>
 <div class="opts ${long?'long':''}">${q.options.map((x,j)=>`<button data-option="${j}" ${a||cut.includes(j)?'disabled':''} class="${a&&j===q.correct?'good':a&&j===a.pick?'bad':cut.includes(j)?'cut':''}"><b>${'ABCDE'[j]}</b><span>${math(x)}</span></button>`).join('')}</div>
 ${a?`<strong role="status" class="status">${a.points?'Correct · +'+metres(a.points):(a.pick===-1?'Time up':'Incorrect')+' · Answer '+'ABCDE'[q.correct]}</strong><p class="explain">${math(q.solution)}</p><button class="primary" data-act="next">${i===6?'See results':'Next question'}</button>`:`<div class="row">${run.sonar?'<strong>Sonar active</strong>':'<button data-act="sonar">Sonar · remove 2</button>'}<span class="small">Worth ${run.sonar?'500':'1,000'} m</span></div>`}
 ${!stored?'<p class="minor">Storage unavailable. Keep this tab open.</p>':''}</section></div>`;
 tick()
}
function tick(){
 if(screen!=='question'||run.feedback||run.practice)return;
 let s=Math.ceil((run.until-Date.now())/1000);
 if(s<=0)return answer(-1);
 const clock=$('#timer');clock.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');clock.style.color=s<=10?'#ff8992':'#b3d4ed'
}
setInterval(tick,250);
function answer(pick){
 if(screen!=='question'||run.feedback)return;
 const q=qs[index()];
 if(cuts(q).includes(pick))return;
 if(!run.practice&&Date.now()>=run.until)pick=-1;
 const points=pick===q.correct?(run.sonar?500:1000):0;
 run.answers.push({pick,points,sonar:run.sonar});run.feedback=true;run.until=0;
 save();ping(points?523:153);if(points)ping(784,.12);question()
}
function next(){
 if(!run.feedback)return;
 run.sonar=false;run.feedback=false;if(completed(run)){save();return finish()}
 run.until=run.practice?0:Date.now()+90000;save();question();scrollTo(0,0)
}
function finish(){
 screen='result';setDive(depth(run),true);
 stage.innerHTML=`<div class="game"><section class="panel"><div class="eyebrow">${label(track)} · ${run.practice?'Practice':date(run.day)}</div>
 <div class="big">${metres(depth(run))}</div><h2>${depth(run)===7000?'Seabed reached!':'Dive complete'} · ${run.answers.filter(x=>x.points).length}/7</h2>
 ${blocks()}<div class="buttons"><button data-act="home">Surface</button><button class="primary" data-act="${run.practice?'practice':'share'}">${run.practice?'Go again':'Copy score'}</button></div><div role="status" id="message"></div>
 <h3>Review your dive</h3>${qs.map((q,i)=>{const a=run.answers[i];return `<details><summary>${i+1}. ${q.topic} · +${a.points} m</summary><p>${math(q.stem)}</p><p>Your answer · ${a.pick<0?'Timed out':math(q.options[a.pick])}${a.sonar?' · Sonar used':''}</p><p>Correct · ${math(q.options[q.correct])}</p><p>${math(q.solution)}</p></details>`}).join('')}</section></div>`;scrollTo(0,0)
}
async function share(){
 const msg=$('#message'),url=new URL(location.href);url.search='';url.searchParams.set('track',track);url.searchParams.set('day',run.day);
 const s='Tidal · '+label(track)+' · '+date(run.day)+'\n'+run.answers.map(a=>a.points===1000?'🟩':a.points?'🟦':'⬜').join('')+' '+metres(depth(run))+'\n'+url.href;
 try{await navigator.clipboard.writeText(s);msg.textContent='Score and challenge link copied.'}catch{msg.textContent=s}
}
function log(){
 popup('<h2>Logbook</h2><p>'+label(track)+' · last 7 days, UTC</p>'+Array.from({length:7},(_,i)=>{
 const d=day()-i,r=read(key(d,track));return '<button class="log" data-day="'+d+'"><span>'+date(d)+'</span><span>'+(completed(r)?metres(depth(r)):r?'Resume':'Start')+'</span></button>'
 }).join('')+'<p class="minor">Saved on this browser. Practice is unrecorded.</p>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {option,act,day:d}=b.dataset;
 if(d){modal.close();return start(false,+d)}
 if(option!==undefined)return answer(+option);
 if(!act)return;
 ping(330);
 switch(act){
 case 'tmua':case 'esat':choose(act==='tmua'?act:esat);break;
 case 'start':case 'practice':start(act==='practice');break;
 case 'sonar':if(!run.feedback){run.sonar=true;save();question()}break;
 case 'next':next();break;
 case 'share':share();break;
 case 'log':log();break;
 case 'exit':if(run.practice){popup('<h2>End practice?</h2><p>This round will be discarded.</p><button data-act="home">End practice</button>');break}
 case 'home':modal.close();history.replaceState(null,'',location.pathname);lobby();break
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open||screen!=='question'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const k=e.key.toLowerCase();
 if(run.feedback&&k==='enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();next()}
 else if(/^[a-e1-5]$/.test(k))answer(/[1-5]/.test(k)?Number(k)-1:k.charCodeAt(0)-97)
});
let currentDay=day();
setInterval(()=>{if(day()!==currentDay&&!modal.open){currentDay=day();if(screen==='lobby')lobby()}},1000);
const d=Number(params.get('day'));
if(Number.isInteger(d)&&d>20000&&d<=day())start(false,d);else lobby()
})();
