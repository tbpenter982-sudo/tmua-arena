/* Skill evidence, adaptive selection, lesson and assessment views. */
window.ArenaLearning=(()=>{
const DAY=86400000,levels=['Not started','Learning','Practising','Secure','Retained'];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lessons=window.ArenaLessons.lessons,transfers=window.ArenaTransfer||{},original=window.TMUA_DIAGNOSTICS||{};
const keys=Object.keys(lessons);
const spec='https://esat-tmua.ac.uk/prepare/';
function stateFor(state,id){return state.learning?.skills?.[id]||{items:{},events:[],due:null,secureAt:null,retainedAt:null,lastAttempt:null};}
function seed(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function shuffle(a,s){a=[...a];let x=seed(s)||1;for(let i=a.length-1;i>0;i--){x^=x<<13;x^=x>>>17;x^=x<<5;const j=(x>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function normalize(raw,key,type){if(!raw?.stem||!raw.solution)throw Error('Missing learning content: '+key);const answer=String(raw.answer),wrong=[...new Set(raw.wrong.map(String))].filter(x=>x!==answer);if(wrong.length<3)throw Error('Invalid learning choices: '+key);return {key,type,stem:raw.stem,answer,wrong,solution:raw.solution};}
function pool(id){
 const l=lessons[id];if(!l)return [];
 const items=[];for(let a=4;a<3+l.count;a++)items.push(normalize(l.gen(a),id+':d'+a,'drill'));
 const o=original[id];if(o)items.push(normalize({stem:o.stem,answer:o.options[o.correct],wrong:o.options.filter((_,i)=>i!==o.correct),solution:o.solution},id+':check','check'));
 for(const [i,t] of (transfers[id]||[]).entries())items.push(normalize({stem:t[0],answer:t[1],wrong:t[2],solution:t[3]},id+':t'+i,'transfer'));
 return items;
}
function evidence(state,id,now=Date.now()){
 const s=stateFor(state,id),vs=Object.entries(s.items||{}),drills=vs.filter(([k,v])=>k.includes(':d')&&v.credit).length,check=vs.some(([k,v])=>k.endsWith(':check')&&v.credit),transfer=vs.some(([k,v])=>k.includes(':t')&&v.credit);
 const events=s.events||[],seen=new Set(),recent=[];
 // The latest eligible attempt on each distinct item counts once in the rolling window.
 for(const e of [...events].reverse()){if(e.hint||(e.correct&&e.credit===false)||seen.has(e.key))continue;recent.unshift(e);seen.add(e.key);if(recent.length===3)break;}
 const good=recent.filter(e=>e.correct).length,latest=events.at(-1);
 const qualifies=drills>=2&&(check||transfer)&&recent.length>=3&&good>=2&&recent.at(-1)?.correct===true&&(!latest||(!latest.hint&&latest.correct));
 let level=!s.lastAttempt?0:drills||check||transfer?2:1;
 if(s.learned&&!s.lastAttempt)level=1;
 if(qualifies)level=s.retainedAt&&s.secureAt&&s.retainedAt-s.secureAt>=2*DAY?4:3;
 const errors=vs.filter(([,v])=>v.needsReview??(v.lastCorrect===false||v.lastHint===true));
 return {level,label:levels[level],drills,check,transfer,qualifies,attempts:s.attempts||0,correct:s.correct||0,unassistedCorrect:s.unassistedCorrect??events.filter(e=>e.correct&&!e.hint).length,assisted:s.assisted??events.filter(e=>e.hint).length,historyTruncated:s.historyTruncated??(s.assisted===undefined&&s.attempts>events.length),errors:errors.length,reviewCount:s.reviewCount??(s.retainedAt?1:0),due:s.due,reviewDue:!!s.due&&s.due<=now,lastAttempt:s.lastAttempt,secureAt:s.secureAt,retainedAt:s.retainedAt,legacy:!!state.diagnostics?.[id]?.passed};
}
function summary(state,groups,now=Date.now()){
 const all=groups.flatMap(g=>g.skills.map(s=>({...s,group:g.name}))),list=all.map(s=>({...s,...evidence(state,s.id,now)}));
 const counts=Array(5).fill(0);list.forEach(s=>counts[s.level]++);
 return {list,total:list.length,counts,secure:counts[3]+counts[4],due:list.filter(s=>s.reviewDue).length,retained:counts[4],practised:list.filter(s=>s.attempts).length};
}
function suggest(state,groups,mode='mixed',limit=8,now=Date.now()){
 const candidates=summary(state,groups,now).list.filter(s=>lessons[s.id]&&(mode!=='due'||s.reviewDue));
 const rank=s=>s.reviewDue?0:s.level===1||s.level===2?1:s.level===0?2:s.level===3?3:4;
 candidates.sort((a,b)=>rank(a)-rank(b)||(a.due??0)-(b.due??0)||b.errors-a.errors||(a.lastAttempt??0)-(b.lastAttempt??0)||a.id.localeCompare(b.id));
 const out=[],used=new Set();
 function pick(list,max){
  while(out.length<max){const available=list.filter(s=>!used.has(s.id));if(!available.length)break;
   const urgency=rank(available[0]),tier=available.filter(s=>rank(s)===urgency);
   const counts=new Map();for(const x of out)counts.set(x.group,(counts.get(x.group)||0)+1);
   tier.sort((a,b)=>(counts.get(a.group)||0)-(counts.get(b.group)||0));
   const next=tier[0];out.push(next);used.add(next.id);
  }
 }
 // Do not let a fixed logic quota displace overdue reviews.
 pick(candidates.filter(s=>s.reviewDue),limit);
 if(mode==='mixed'&&out.length<limit&&limit>=4){
  const logicNeed=Math.max(0,Math.min(2,Math.floor(limit/3))-out.filter(s=>s.id.startsWith('26-')).length);
  pick(candidates.filter(s=>s.id.startsWith('26-')),Math.min(limit,out.length+logicNeed));
 }
 pick(candidates,limit);
 const reordered=[],remaining=[...out];while(remaining.length){const last=reordered.at(-1),next=last?remaining.findIndex(s=>s.group!==last.group):-1;reordered.push(remaining.splice(next<0?0:next,1)[0]);}
 return reordered.map(s=>s.id);
}
function select(state,id,mode='adaptive',now=Date.now(),excludeKey=null){
 const p=pool(id),s=stateFor(state,id),ev=evidence(state,id,now),seen=s.items||{};
 const eligible=q=>!seen[q.key]||now-seen[q.key].lastAt>=DAY;
 const hasError=q=>!!seen[q.key]&&(seen[q.key].needsReview??(!seen[q.key].lastCorrect||seen[q.key].lastHint));
 if(!p.length)throw Error('No exercises for this skill');
 const priority=(a,b)=>Number(!!seen[a.key])-Number(!!seen[b.key])||(seen[a.key]?.credit?1:0)-(seen[b.key]?.credit?1:0)||(seen[a.key]?.lastAt??0)-(seen[b.key]?.lastAt??0);
 let subset=p;
 if(mode==='drill')subset=p.filter(q=>q.type==='drill');
 else if(mode==='check')subset=p.filter(q=>q.type==='check');
 else if(mode==='transfer')subset=p.filter(q=>q.type==='transfer');
 else if(mode==='mistake')subset=p.filter(q=>seen[q.key]&&(seen[q.key].needsReview??(!seen[q.key].lastCorrect||seen[q.key].lastHint)));
 else if(ev.reviewDue&&ev.qualifies)subset=p.filter(q=>q.type!=='drill');
 else if(ev.reviewDue)subset=p;
 else if(!ev.qualifies&&ev.drills<2)subset=p.filter(q=>q.type==='drill');
 else if(!ev.qualifies&&!ev.check&&!ev.transfer)subset=p.filter(q=>q.type!=='drill');
 else if(!ev.transfer&&p.some(q=>q.type==='transfer'))subset=p.filter(q=>q.type==='transfer');
 else subset=p;
 if(!subset.length)subset=p;
 // Do not force a just-failed check or challenge back on screen when another eligible question is available.
 // The explicit retry mode can still revisit errors immediately for worked practice.
 if(mode==='adaptive'){
  const overdueErrors=p.filter(q=>hasError(q)&&eligible(q));
  if(ev.reviewDue&&overdueErrors.length)subset=overdueErrors;
  else if(subset.some(eligible))subset=subset.filter(eligible);
  else if(p.some(eligible))subset=p.filter(eligible);
 }
 // Skip advances without creating progress evidence.
 if(excludeKey){const alt=subset.filter(q=>q.key!==excludeKey);if(alt.length)subset=alt;else if(mode==='adaptive'&&p.some(q=>q.key!==excludeKey))subset=p.filter(q=>q.key!==excludeKey);}
 const ordered=[...subset].sort((a,b)=>priority(a,b)||a.key.localeCompare(b.key));
 let chosen=ordered[0];
 if(mode==='adaptive'&&ev.reviewDue){
  const overdueError=ordered.find(q=>seen[q.key]&&(seen[q.key].needsReview??(!seen[q.key].lastCorrect||seen[q.key].lastHint))&&now-seen[q.key].lastAt>=DAY);
  const fresh=ordered.find(q=>!seen[q.key]&&q.type!=='drill');
  if(overdueError)chosen=overdueError;else if(fresh)chosen=fresh;
 }
 const repeat=!!seen[chosen.key],opts=shuffle([chosen.answer,...chosen.wrong.slice(0,3)],chosen.key+':'+(seen[chosen.key]?.attempts||0));
 return {...chosen,options:opts,correct:opts.indexOf(chosen.answer),repeat};
}
function record(state,id,item,choice,hint=false,now=Date.now()){
 if(!keys.includes(id)||!Number.isInteger(choice)||choice<0||choice>=item.options.length||!Number.isFinite(now))throw Error('Invalid skill attempt');
 const before=evidence(state,id,now),root=state.learning??={version:1,skills:{}},s=root.skills[id]??={items:{},events:[],attempts:0,correct:0,secureAt:null,retainedAt:null,due:null,learned:true};
 const old=s.items[item.key],right=choice===item.correct,eligible=right&&!hint&&(!old||now-old.lastAt>=DAY);
 // Only a distinct question or a properly delayed retry can add evidence; repeated same-day guesses do not.
 // Initialise aggregate counters from retained event history for existing profiles.
 s.historyTruncated??=(s.assisted===undefined&&s.attempts>s.events.length);s.assisted??=s.events.filter(e=>e.hint).length;s.unassistedCorrect??=s.events.filter(e=>e.correct&&!e.hint).length;
 s.items[item.key]={attempts:(old?.attempts||0)+1,firstAt:old?.firstAt??now,lastAt:now,credit:!!old?.credit||eligible,firstCorrect:old?.firstCorrect??(right&&!hint),lastCorrect:right,lastHint:!!hint,needsReview:!right||hint||(!eligible&&!!(old?.needsReview??(old?.lastCorrect===false||old?.lastHint)))};
 s.events.push({at:now,key:item.key,correct:right,hint:!!hint,credit:eligible});if(s.events.length>80)s.events=s.events.slice(-80);
 s.attempts=(s.attempts||0)+1;s.correct=(s.correct||0)+Number(right);s.assisted+=Number(hint);s.unassistedCorrect+=Number(right&&!hint);s.lastAttempt=now;
 let after=evidence(state,id,now);
 if(!right||hint){s.retainedAt=null;s.reviewCount=0;s.secureAt=null;s.due=now+DAY;}
 else if(after.qualifies){
  if(!s.secureAt)s.secureAt=now;
  const delayed=!!before.secureAt&&before.qualifies&&before.reviewDue&&now-before.secureAt>=2*DAY&&eligible&&item.type!=='drill';
  if(delayed){s.retainedAt=now;s.reviewCount=before.reviewCount+1;s.due=now+Math.min(28,7*2**Math.min(2,s.reviewCount-1))*DAY;}
  else if(before.level===4){s.due=before.due??now+7*DAY;}
  else{s.due=s.secureAt+2*DAY;}
 }else{s.due=now+DAY;}
 return {right,eligible,newLevel:evidence(state,id,now).level,oldLevel:before.level};
}
function markRead(state,id){const r=state.learning??={version:1,skills:{}};r.skills[id]??={items:{},events:[],attempts:0,correct:0,secureAt:null,retainedAt:null,due:null};r.skills[id].learned=true;}
function progressMap(state,groups){return Object.fromEntries(summary(state,groups).list.map(s=>[s.id,{passed:s.level>=3,retained:s.level>=4,reviewDue:s.reviewDue,attempts:s.attempts,correct:s.correct,assisted:s.assisted,unassistedCorrect:s.unassistedCorrect,historyTruncated:s.historyTruncated,lastAttempt:s.lastAttempt||state.diagnostics?.[s.id]?.lastAttempt||null,events:state.learning?.skills?.[s.id]?.events||[]}]));}
function status(s){return '<span class="learn-status l'+s.level+'">'+esc(s.label)+(s.reviewDue?' · due':'')+'</span>';}
function dots(s){return '<span class="level-dots" aria-label="'+esc(s.label)+'">'+Array.from({length:4},(_,i)=>'<i class="'+(s.level>i?'on':'')+'"></i>').join('')+'</span>';}
function syllabus(groups,state){const z=summary(state,groups),ids=suggest(state,groups,'mixed',1),next=z.list.find(s=>s.id===ids[0]),mistakes=z.list.filter(s=>s.errors).sort((a,b)=>Number(b.reviewDue)-Number(a.reviewDue)||b.errors-a.errors||(a.lastAttempt??0)-(b.lastAttempt??0));
 return '<div class="page-title"><h1>Syllabus</h1></div><div class="learn-hero"><div><small>Learning pathway</small><h2>'+z.secure+' / '+z.total+' secure</h2><div class="learn-segments" aria-label="Skill proficiency">'+z.counts.map((n,i)=>n?'<span class="l'+i+'" style="flex:'+n+'" title="'+n+' '+levels[i]+'"></span>':'').join('')+'</div><div class="learn-legend">'+levels.map((x,i)=>'<span><i class="l'+i+'"></i>'+esc(x)+' '+z.counts[i]+'</span>').join('')+'</div></div><div class="learn-hero-actions">'+(next?'<button class="primary" data-learn-lesson="'+esc(next.id)+'">Continue learning →</button>':'')+'<button data-learn-mix="due" '+(z.due?'':'disabled')+'>Due reviews · '+z.due+'</button><button data-learn-mix="mixed">Mixed practice · 8</button></div></div>'+ (next?'<div class="recommend-row"><span>Recommended next</span><b>'+esc(next.name)+'</b><button data-learn-lesson="'+esc(next.id)+'">Open →</button></div>':'')+(mistakes.length?'<details class="panel"><summary><b>Mistakes &amp; assisted practice</b> · '+mistakes.length+' skills to revisit</summary><p class="muted">These skills contain a recent incorrect or hint-assisted item. Revisit them without hints; wait for scheduled reviews to test retrieval, rather than memorising answers.</p>'+mistakes.map(s=>'<div class="skillrow"><div><b>'+esc(s.name)+'</b><div class="skillstate">'+s.errors+' unresolved item'+(s.errors===1?'':'s')+' · '+(s.reviewDue?'review due':s.due?'review '+new Date(s.due).toLocaleDateString(undefined,{month:"short",day:"numeric"}):'continue practice')+'</div></div><button data-learn-lesson="'+esc(s.id)+'">Revisit →</button></div>').join('')+'</details>':'')+'<div class="filter-row learn-filter"><input id="skillSearch" aria-label="Search skills" placeholder="Search skills…"><label class="checkline"><input id="remainingOnly" type="checkbox"> Not secure</label><a href="'+spec+'" target="_blank" rel="noopener">Official specification ↗</a></div><div class="skill-list">'+groups.map(g=>{const gs=z.list.filter(s=>s.group===g.name),n=gs.filter(s=>s.level>=3).length;return '<details class="panel skillgroup"><summary><b>'+esc(g.name)+'</b><small>'+n+'/'+gs.length+' secure</small></summary>'+gs.map(s=>'<div class="skillrow" data-passed="'+(s.level>=3?'yes':'no')+'"><div><b>'+esc(s.name)+'</b><div class="skillstate">'+status(s)+'</div></div>'+dots(s)+'<button data-learn-lesson="'+esc(s.id)+'">'+(s.level?'Continue':'Learn')+'</button></div>').join('')+'</details>';}).join('')+'</div><details class="help-detail"><summary>How proficiency is calculated</summary><p>Secure requires two distinct drill answers and one independent check or transfer answer, with at least two correct answers among the three most recent distinct items and an unassisted correct latest attempt. Retained requires an unassisted check or challenge at a scheduled review at least 48 hours after reaching Secure. Successful retrieval extends the next review to 7, 14, then 28 days. Incorrect and assisted attempts schedule a one-day retry. Same-day retries and hints do not add new evidence. Numeric drill variants are not independent exam questions. These are preparation indicators, not official TMUA scores.</p><p>The 150 entries are an adapted study map, not an item-by-item certified transcription of the official specification. Historical one-question passes are preserved but do not grant Secure.</p><p>The pathway uses retrieval, spaced review and interleaved practice; its exact intervals and evidence thresholds are practical rules, not validated TMUA score predictions. <a href="https://doi.org/10.1177/1529100612453266" target="_blank" rel="noopener">Review of learning techniques</a> · <a href="https://doi.org/10.1037/edu0000367" target="_blank" rel="noopener">Interleaved mathematics practice</a>.</p></details>';
}
function lesson(skill,state){const id=skill.id,l=lessons[id],s=evidence(state,id),ex=l.gen(3);return '<div class="learn-breadcrumb"><button data-go="syllabus">← Syllabus</button></div><div class="page-title"><h1>'+esc(skill.name)+'</h1>'+status(s)+'</div><div class="learn-layout"><section class="panel lesson-panel"><h2>Key idea</h2><p class="lesson-rule">'+esc(l.rule)+'</p><div class="worked-example"><h3>Worked example</h3><p class="stem">'+esc(ex.stem)+'</p><p>'+esc(ex.solution)+'</p><p class="worked-answer"><b>'+esc(ex.answer)+'</b></p></div><div class="common-trap"><b>Watch out</b><p>'+esc(l.trap)+'</p></div><div class="actions"><button class="primary" data-learn-start="adaptive">Practise →</button><button data-learn-start="check">Skill check</button>'+(transfers[id]?.length?'<button data-learn-start="transfer">Challenge</button>':'')+(s.errors?'<button data-learn-start="mistake">Retry mistakes · '+s.errors+'</button>':'')+'</div></section><aside class="panel lesson-progress"><h2>Your evidence</h2>'+dots(s)+status(s)+'<div class="learn-evidence"><span>Distinct drill answers</span><b>'+Math.min(s.drills,2)+'/2</b><span>Independent check</span><b>'+(s.check||s.transfer?'✓':'—')+'</b><span>Delayed review</span><b>'+(s.level===4?'✓':'—')+'</b><span>Attempts</span><b>'+s.attempts+'</b><span>Accuracy</span><b>'+(s.attempts?Math.round(s.correct/s.attempts*100)+'%':'—')+'</b><span>Assisted attempts</span><b>'+s.assisted+'</b><span>Delayed reviews passed</span><b>'+s.reviewCount+'</b><span>Items needing revisit</span><b>'+s.errors+'</b></div>'+(s.due?'<p class="muted small-note">Review '+(s.reviewDue?'due now':new Date(s.due).toLocaleDateString(undefined,{month:"short",day:"numeric"}))+'</p>':'')+(s.legacy?'<p class="small-note muted">Previous diagnostic passed. New evidence is required.</p>':'')+'</aside></div>';
}
function exercise(ctx,state){const {skill,item,choice,answered,hint,mixed,index,total,result}=ctx,l=lessons[skill.id],s=evidence(state,skill.id);
 const kind=item.type==='transfer'?'Challenge':item.type==='check'?'Skill check':'Practice';
 return '<div class="learn-breadcrumb"><button data-learn-back>← '+(mixed?'End mixed practice':'Lesson')+'</button></div><div class="page-title"><h1>'+(mixed?'Mixed practice':esc(skill.name))+'</h1><p class="muted">'+(mixed?(index+1)+' / '+total+' · ':'')+esc(kind)+(item.repeat?' · Review':' · New question')+'</p></div><div class="panel learn-question"><p class="stem">'+esc(item.stem)+'</p>'+item.options.map((o,i)=>'<button class="option '+(choice===i?'selected ':'')+(answered&&i===item.correct?'learn-correct ':answered&&choice===i?'learn-incorrect ':'')+'" data-learn-choice="'+i+'" '+(answered?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span><span class="option-body">'+esc(o)+'</span></button>').join('')+(!answered?'<div class="actions"><button class="primary" data-learn-submit '+(choice===null?'disabled':'')+'>Check answer</button><button data-learn-hint '+(hint?'disabled':'')+'>Hint</button><button data-learn-skip>Skip</button></div>'+(hint?'<div class="common-trap"><b>Hint</b><p>'+esc(l.rule)+'</p><small>Assisted practice does not earn proficiency evidence.</small></div>':''):'<div class="learn-feedback '+(result.right?'right':'wrong')+'"><h2>'+(result.right?'Correct':'Incorrect')+'</h2><p><b>'+esc(item.answer)+'</b></p><p>'+esc(item.solution)+'</p><small>'+esc(result.newLevel>result.oldLevel?'Progress: '+levels[result.newLevel]:result.eligible?'Evidence recorded':hint?'Assisted attempt':result.right?'Repeated practice':'Review scheduled')+'</small>'+(!result.right||hint?'<p class="small-note muted">Before moving on: identify the step where your reasoning failed, then attempt the next problem without the hint. A review is scheduled for tomorrow.</p>':'')+'</div><div class="actions"><button class="primary" data-learn-next>'+(mixed&&index+1===total?'Finish review':'Next question →')+'</button><button data-learn-back>'+ (mixed?'End mixed practice':'Back to lesson')+'</button>'+(!mixed?'<button class="danger" data-learn-undo>Discard attempt</button>':'')+'</div>')+'</div>';
}
function mixedEnd(stats){return '<div class="page-title"><h1>Review complete</h1></div><div class="panel"><div class="mixed-score">'+stats.correct+' / '+stats.answered+'</div><p class="muted">Correct answers · '+stats.skipped+' skipped · '+stats.assisted+' assisted</p><div class="actions"><button class="primary" data-learn-save>Save practice</button><button class="danger" data-learn-discard>Discard practice</button></div></div>';}
return {keys,pool,stateFor,evidence,summary,suggest,select,record,markRead,progressMap,syllabus,lesson,exercise,mixedEnd,levels};
})();