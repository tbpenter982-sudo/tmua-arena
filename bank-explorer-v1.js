/* Search and filter individual TMUA questions without revealing the answer.
   Independent of session state; callers start and save through the existing engine. */
window.ArenaExplorer=(()=>{
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PAGE_SIZE=12;
  const defaults=()=>({query:'',paper:'all',topic:'all',difficulty:'all',source:'all',progress:'all',sort:'unseen',page:1});
  let filters=defaults();
  const sourceOf=q=>q.status==='draft'||String(q.id).startsWith('opentmua-')?'community':'original';
  const normalized=v=>String(v??'').normalize('NFKC').toLowerCase();
  const searchable=q=>normalized([q.id,q.stem,q.topic,'Paper '+q.paper,q.source].join(' '));
  const toSet=v=>v instanceof Set?new Set(v):new Set(Array.isArray(v)?v:[]);
  function eligible(questions){
    const ids=new Set();
    return (Array.isArray(questions)?questions:[]).filter(q=>{
      if(!q||typeof q.id!=='string'||ids.has(q.id)||q.reserved||!q.stem||![1,2].includes(Number(q.paper))||!['published','draft',undefined].includes(q.status))return false;
      ids.add(q.id);return true;
    });
  }
  function select(questions,f,seen,bookmarks){
    const words=normalized(f.query).trim().split(/\s+/).filter(Boolean);
    let rows=questions.filter(q=>
      (f.paper==='all'||String(q.paper)===f.paper)&&
      (f.topic==='all'||q.topic===f.topic)&&
      (f.difficulty==='all'||String(q.difficulty)===f.difficulty)&&
      (f.source==='all'||sourceOf(q)===f.source)&&
      (f.progress==='all'||(f.progress==='unseen'&&!seen.has(q.id))||(f.progress==='seen'&&seen.has(q.id))||(f.progress==='saved'&&bookmarks.has(q.id)))&&
      words.every(w=>searchable(q).includes(w))
    );
    if(f.sort==='unseen')rows.sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id)));
    if(f.sort==='hardest')rows.sort((a,b)=>Number(b.difficulty)-Number(a.difficulty));
    if(f.sort==='easiest')rows.sort((a,b)=>Number(a.difficulty)-Number(b.difficulty));
    if(f.sort==='topic')rows.sort((a,b)=>String(a.topic).localeCompare(String(b.topic)));
    return rows;
  }
  const stylesheet=`
    .bank-search-panel{margin:12px 0 16px}
    .bank-search-panel .grid{grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));margin:12px 0}
    .bank-search-panel input[type=search]{max-width:none;width:100%}
    .bank-search-panel .bank-search-head{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px}
    .bank-search-head h2{margin:0}
    .bank-results-header{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:5px 0 12px}
    .bank-results-header h2{margin:0}
    .bank-results-header label{display:flex;align-items:center;gap:9px;font-size:13px}
    .bank-results-header select{width:auto;padding:8px 11px}
    .bank-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .bank-card{display:flex;flex-direction:column;gap:12px;margin:0;padding:18px}
    .bank-card-top{display:flex;align-items:start;justify-content:space-between;gap:8px}
    .bank-chip-row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
    .bank-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:7px;background:var(--elev);font-size:11px;font-weight:650}
    .bank-chip.unseen{color:var(--accent);background:#f1e4d9}
    .bank-chip.seen{color:var(--success);background:#e4efe8}
    .bank-card h3{font-size:16px;margin:0;overflow-wrap:anywhere}
    .bank-card-stem{font-size:15px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;margin:0;max-height:210px;overflow:auto}
    .bank-card-stem .katex-display{margin:.45em 0}
    .bank-card-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:10px;border-top:1px solid var(--border)}
    .bank-card-footer small{max-width:63%;font-size:11px}
    .bank-card-footer button{padding:7px 12px;font-size:13px}
    .bank-bookmark{flex-shrink:0;display:inline-grid;place-items:center;background:transparent;border-color:transparent;padding:2px 8px;font-size:22px;line-height:1.5;color:var(--muted)}
    .bank-bookmark[aria-pressed=true]{color:var(--accent)}
    .bank-page-nav{display:flex;align-items:center;gap:12px;justify-content:center;margin:18px 0 8px;font-size:13px}
    .bank-empty{text-align:center;padding:26px 16px}
    .bank-empty p{max-width:460px;margin:8px auto 16px}
    .bank-feedback{font-size:13px;color:var(--muted);min-height:0}
    .bank-feedback:not(:empty){margin:8px 0}
    .bank-feedback.is-error{color:var(--red)}
    @media(max-width:680px){.bank-cards{grid-template-columns:1fr}.bank-search-panel .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bank-results-header label{max-width:100%}.bank-card-stem{max-height:260px}}
  `;
  function render(container,{questions=[],seen=[],bookmarks=[],onStart,onBookmark}={}){
    if(!container)return;
    if(!document.getElementById('bank-explorer-styles')){
      const style=document.createElement('style');style.id='bank-explorer-styles';style.textContent=stylesheet;document.head.append(style);
    }
    const all=eligible(questions),seenSet=toSet(seen),savedSet=toSet(bookmarks),pendingSaves=new Set();
    const topics=[...new Set(all.map(q=>q.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    if(filters.topic!=='all'&&!topics.includes(filters.topic))filters.topic='all';
    const root=document.createElement('section');root.className='bank-explorer';
    const option=(v,label)=>'<option value="'+esc(v)+'">'+esc(label)+'</option>';
    const field=(name,label,choices)=>'<div class="field"><label for="bank-'+name+'">'+esc(label)+'</label><select id="bank-'+name+'" data-bank-filter="'+name+'">'+choices.map(([v,l])=>option(v,l)).join('')+'</select></div>';
    root.innerHTML=
      '<div class="page-title"><div class="eyebrow">TMUA · QUESTION BANK</div><h1>Find your next challenge</h1><p class="muted">Search questions, target a weak topic or return to a saved problem. Start an individual question without seeing the answer.</p></div>'+
      '<div class="panel bank-search-panel"><div class="bank-search-head"><h2>Find a question</h2><button type="button" class="quiet" data-bank-reset>Reset filters</button></div>'+
      '<div class="field"><label for="bank-query">Search topics, problem text or question IDs</label><input type="search" id="bank-query" data-bank-query placeholder="e.g. inequality, geometric series, proof…" autocomplete="off"></div>'+
      '<div class="grid">'+
      field('paper','Paper',[['all','All papers'],['1','Paper 1'],['2','Paper 2']])+
      field('topic','Topic',[['all','All topics'],...topics.map(t=>[t,t])])+
      field('difficulty','Level',[['all','All levels'],...['1','2','3','4','5'].map(d=>[d,'Level '+d])])+
      field('source','Source',[['all','All sources'],['original','Original Arena'],['community','OpenTMUA (provisional)']])+
      field('progress','Progress',[['all','All questions'],['unseen','Unseen only'],['seen','Seen'],['saved','Bookmarked']])+
      '</div><small>Level labels are editorial estimates, not statistically calibrated difficulty scores.</small></div>'+
      '<div class="bank-results-header"><h2 data-bank-count aria-live="polite"></h2><label for="bank-sort">Sort <select id="bank-sort" data-bank-filter="sort">'+[['unseen','Unseen first'],['hardest','Hardest first'],['easiest','Easiest first'],['topic','By topic']].map(([v,l])=>option(v,l)).join('')+'</select></label></div>'+
      '<div class="bank-feedback" data-bank-feedback role="status" aria-live="polite"></div><div data-bank-cards></div><div data-bank-pages></div>';
    container.replaceChildren(root);
    const query=root.querySelector('[data-bank-query]');
    const result=root.querySelector('[data-bank-cards]');
    const pages=root.querySelector('[data-bank-pages]');
    const count=root.querySelector('[data-bank-count]');
    const feedback=root.querySelector('[data-bank-feedback]');
    const updateControls=()=>{
      query.value=filters.query;
      root.querySelectorAll('[data-bank-filter]').forEach(e=>{e.value=filters[e.dataset.bankFilter]});
    };
    function announce(message='',error=false){feedback.textContent=message;feedback.classList.toggle('is-error',error);}
    function typeset(){
      if(typeof window.renderMathInElement==='function'){
        try{window.renderMathInElement(result,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false},{left:'$',right:'$',display:false}],throwOnError:false,trust:false,strict:'ignore'});}catch{}
      }
    }
    function draw(){
      const rows=select(all,filters,seenSet,savedSet),pageCount=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));
      filters.page=Math.min(Math.max(filters.page,1),pageCount);
      const visible=rows.slice((filters.page-1)*PAGE_SIZE,filters.page*PAGE_SIZE);
      count.textContent=rows.length===all.length?rows.length+' questions':rows.length+' of '+all.length+' questions';
      if(!visible.length){
        result.innerHTML='<div class="panel bank-empty"><h3>No matching questions</h3><p class="muted">Try a different keyword or broaden the filters. Community questions may be unavailable until imported.</p><button type="button" data-bank-reset>Clear all filters</button></div>';
        pages.innerHTML='';return;
      }
      result.innerHTML='<div class="bank-cards">'+visible.map(q=>{
        const saved=savedSet.has(q.id),attempted=seenSet.has(q.id),community=sourceOf(q)==='community';
        return '<article class="panel bank-card"><div class="bank-card-top"><div class="bank-chip-row"><span class="bank-chip">Paper '+esc(q.paper)+'</span><span class="bank-chip">Level '+esc(q.difficulty)+'</span><span class="bank-chip '+(attempted?'seen':'unseen')+'">'+(attempted?'Seen':'Unseen')+'</span></div>'+
          '<button type="button" class="bank-bookmark" data-bank-save="'+esc(q.id)+'" aria-pressed="'+saved+'" aria-label="'+(saved?'Remove bookmark':'Bookmark question')+'" title="'+(saved?'Remove bookmark':'Bookmark question')+'" '+(pendingSaves.has(q.id)||typeof onBookmark!=='function'?'disabled':'')+'>'+(saved?'★':'☆')+'</button></div>'+
          '<h3>'+esc(q.topic)+'</h3><p class="bank-card-stem">'+esc(q.stem)+'</p>'+
          '<div class="bank-card-footer"><small>'+ (community?'OpenTMUA · unreviewed community content':'Original Arena question')+'</small>'+
          '<button type="button" class="primary" data-bank-start="'+esc(q.id)+'" '+(typeof onStart==='function'?'':'disabled')+'>Practise</button></div></article>';
      }).join('')+'</div>';
      pages.innerHTML=pageCount>1?'<div class="bank-page-nav"><button type="button" data-bank-page="-1" '+(filters.page===1?'disabled':'')+'>← Previous</button><span>Page '+filters.page+' of '+pageCount+'</span><button type="button" data-bank-page="1" '+(filters.page===pageCount?'disabled':'')+'>Next →</button></div>':'';
      typeset();
    }
    function reset(){filters=defaults();updateControls();announce();draw();query.focus();}
    query.addEventListener('input',()=>{filters.query=query.value;filters.page=1;announce();draw();});
    root.addEventListener('change',e=>{
      const key=e.target.dataset.bankFilter;
      if(key){filters[key]=e.target.value;filters.page=1;announce();draw();}
    });
    root.addEventListener('click',async e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.hasAttribute('data-bank-reset')){reset();return;}
      if(b.hasAttribute('data-bank-page')){
        filters.page+=Number(b.dataset.bankPage);draw();count.scrollIntoView({block:'nearest'});return;
      }
      const id=b.dataset.bankStart||b.dataset.bankSave;
      if(!id||!all.some(q=>q.id===id))return;
      if(b.dataset.bankStart){
        if(typeof onStart!=='function')return;
        b.disabled=true;announce();
        try{await onStart(id);}catch(err){announce(err?.message||'Unable to start this question.',true);}finally{if(b.isConnected)b.disabled=false;}
      }else{
        if(typeof onBookmark!=='function'||pendingSaves.has(id))return;
        pendingSaves.add(id);b.disabled=true;announce();
        const next=!savedSet.has(id);
        try{
          const returned=await onBookmark(id,next),saved=typeof returned==='boolean'?returned:typeof returned?.saved==='boolean'?returned.saved:next;
          if(saved)savedSet.add(id);else savedSet.delete(id);
          if(root.isConnected){announce(saved?'Question bookmarked.':'Bookmark removed.');}
        }catch(err){announce(err?.message||'Unable to change the bookmark.',true);}finally{pendingSaves.delete(id);if(root.isConnected)draw();}
      }
    });
    updateControls();draw();
  }
  return {render,select,eligible,sourceOf,reset:()=>{filters=defaults();}};
})();
