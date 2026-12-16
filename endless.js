// Eight independent cycles. Only numeric counters are persisted, never markup.
window.ArenaEndless = (() => {
  const R = String.raw;
  const topics = ['Algebra','Sequences','Geometry','Calculus','Probability','Reasoning','Trigonometry','Logarithms'];
  const count = 4096;
  function gcd(a,b){return b ? gcd(b,a%b) : a}

  function question(topic, id) {
    const a=2+id%16, b=2+(id>>4)%16, c=2+(id>>8)%16;
    const n=a+b+c, d=3*a+4*b, m=500+5*c, k=b+16;
    const p=a*(a-1)+b*(b-1)+c*(c-1);
    const lo=Math.floor(a*b/7), hi=Math.floor(a*(b+c)/7);
    function make(stem, value, errors, hint, solution){
      // A repeated misconception may coincide with another choice.
      const options=[...new Set([value,...errors,value+1,value-1,value+2,value+3,value+4])]
        .filter(x=>topic<4||x>=0).slice(0,5);
      let seed=73+id*197+topic*7411;
      for(let i=4;i>0;i--){
        seed=seed*16807%2147483647;
        const j=seed%(i+1);
        [options[i],options[j]]=[options[j],options[i]];
      }
      return {stem,options,correct:options.indexOf(value),hint,solution};
    }
    switch(topic){
      case 0: return make(
        R`The roots of $x^2-${a}x-${b}=0$ are $u$ and $v$. Find $(u+${c})(v+${c})$.`,
        c*c+a*c-b,[c*c+a*c+b,c*c-a*c-b,a*c-b,c*c-b],
        'Expand the product and group the two terms containing a single root.',
        R`Comparing coefficients in $(x-u)(x-v)$ gives $u+v=${a}$ and $uv=-${b}$. The product is $uv+${c}(u+v)+${c*c}=${c*c+a*c-b}$.`);
      case 1: return make(
        R`In an arithmetic sequence, $u_{${a}}=${b}$ and $u_{${a+4}}=${b+4*c}$. Find the sum of the first ten terms, starting at $u_1$.`,
        10*b+(55-10*a)*c,[10*b+(45-10*a)*c,10*b+45*c,10*b+(65-10*a)*c,10*b+(50-10*a)*c],
        'Count the gaps between the two known terms. Then pair the first and tenth terms.',
        R`Four steps add $${4*c}$, so the common difference is $${c}$. Counting from term $${a}$ gives $u_1=${b-(a-1)*c}$ and $u_{10}=${b+(10-a)*c}$. Five equal pairs give $5(u_1+u_{10})=${10*b+(55-10*a)*c}$.`);
      case 2: return make(
        R`A circle with centre $(${a},${b})$ touches the line $3x+4y+${c}=0$. If its radius is $r$, find $25r^2$.`,
        (d+c)**2,[(d-c)**2,d*d,(4*a+3*b+c)**2,d+c,(d+2*c)**2],
        'The radius to the point of contact is perpendicular to the line. Use its normal vector.',
        R`The normal $(3,4)$ has length $5$. Projecting onto this direction gives the perpendicular distance $r=|${3*a}+${4*b}+${c}|/5$. Hence $25r^2=${d+c}^2=${(d+c)**2}$.`);
      case 3: return make(
        R`Find the $y$-intercept of the tangent to $y=x^3-${a}x^2+${b}$ at $x=${c}$.`,
        b+a*c*c-2*c**3,[c**3-a*c*c+b,3*c*c-2*a*c,b-a*c*c+2*c**3,b-2*c**3],
        'Write the tangent as $y=mx+q$ and substitute the point of contact to isolate $q$.',
        R`The gradient is $m=3x^2-${2*a}x$ at $x=${c}$, giving $m=${3*c*c-2*a*c}$. The curve has height $${c**3-a*c*c+b}$ there, so $q=${c**3-a*c*c+b}-${c}(${3*c*c-2*a*c})=${b+a*c*c-2*c**3}$.`);
      case 4: return make(
        R`A bag holds ${a} red, ${b} blue and ${c} gold beads. Two are drawn uniformly without replacement. If $p$ is the probability of matching colours, find $${n*(n-1)}p$.`,
        p,[p/2,p+n,n*(n-1)-p,p-c*(c-1),p-a*(a-1)],
        'Count ordered pairs. Once you pick the first bead, one fewer of that colour remains.',
        R`There are $${n} \times ${n-1}=${n*(n-1)}$ equally likely ordered pairs. Counting matching pairs by colour gives $${a}\cdot ${a-1}+${b}\cdot ${b-1}+${c}\cdot ${c-1}=${p}$.`);
      case 5: {
        const x=Math.floor(m/a),y=Math.floor(m/k),l=a*k/gcd(a,k),z=Math.floor(m/l);
        return make(
          R`How many integers from $1$ to $${m}$ inclusive are divisible by exactly one of $${a}$ and $${k}$?`,
          x+y-2*z,[x+y-z,x+y,x-y,x+y-2*Math.floor(m/(a*k)),x+y-2*z+2],
          'A common multiple is counted twice when you add the two totals. Should it count at all?',
          R`There are $${x}$ multiples of $${a}$ and $${y}$ of $${k}$. Their least common multiple is $${l}$, giving $${z}$ shared multiples. Remove both copies of each to get $${x}+${y}-2\cdot ${z}=${x+y-2*z}$.`);
      }
      case 6: return make(
        R`How many solutions of $\sin(${a}x)=0$ satisfy $${b}\pi/7 < x \le ${b+c}\pi/7$?`,
        hi-lo,[hi,hi-lo+1,hi-lo-1,2*(hi-lo),Math.floor(a*c/7)],
        'Write the zeros as integer multiples of $\\pi$ divided by the coefficient of $x$. Check the endpoints.',
        R`Write $${a}x=j\pi$ for an integer $j$. Then $${a*b}/7 < j \le ${a*(b+c)}/7$. Subtract the count through the excluded lower endpoint from the upper count to get $${hi}-${lo}=${hi-lo}$.`);
      case 7: return make(
        R`If $\log_{${a}}(x-${b})+\log_{${a}}(x+${c})=2$, find $x^2+(${c}-${b})x$.`,
        a*a+b*c,[a*a-b*c,a*a,2*a+b*c,a+b*c,a*a+b+c],
        'Combine the logs and expand the resulting product. You do not need to solve for $x$.',
        R`Since $x>${b}$, combining the logs gives $(x-${b})(x+${c})=${a}^2$. Expand and move the constant to the right to get $${a*a}+${b*c}=${a*a+b*c}$.`);
    }
  }

  const key='arena-endless-v1';
  const zeroes=()=>topics.map(()=>0);
  let saved=true, current, mode=-1;
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      const valid=x=>Number.isSafeInteger(x)&&x>=0;
      if(data && [data.salt,data.combo,data.best,data.score].every(valid) &&
         [data.seen,data.misses].every(xs=>Array.isArray(xs)&&xs.length===topics.length&&xs.every(valid)))return data;
    }catch{}
    return {salt:Math.floor(Math.random()*count),combo:0,best:0,score:0,seen:zeroes(),misses:zeroes()};
  }
  const state=load(), total=()=>state.seen.reduce((a,b)=>a+b,0);
  function suggested(){
    const need=Math.max(...state.misses);
    return need?state.misses.indexOf(need):state.seen.indexOf(Math.min(...state.seen));
  }
  function draw(topic){
    // Interleave weaker topics with broad coverage. An odd stride visits every residue modulo 4096.
    if(topic<0)topic=total()%2?suggested():state.seen.indexOf(Math.min(...state.seen));
    const id=(state.salt+topic*773+state.seen[topic]*2531)%count;
    current={...question(topic,id),topic,answer:null};
  }
  function answer(i){
    if(current.answer!==null || !Number.isInteger(i) || i<0 || i>4)return;
    const t=current.topic, ok=i===current.correct;
    current.answer=i;
    state.seen[t]++;
    state.misses[t]=Math.max(0,state.misses[t]+(ok?-1:1));
    state.score+=Number(ok);
    state.combo=ok?state.combo+1:0;
    state.best=Math.max(state.best,state.combo);
    try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}
  }

  const css=`
  .endless{max-width:870px;margin:auto}
  .endless .ee-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .endless .ee-head{border-radius:18px;background:linear-gradient(112deg,#0b2c3a,#135752);padding:22px 26px;color:white}
  .endless h1{font-size:clamp(24px,4vw,32px);margin:0;letter-spacing:-.9px;color:white}
  .endless .ee-head span{font-size:13px;color:#b9ebe2}.endless .ee-head strong{display:block;color:white;font-size:21px}
  .endless .ee-stats{display:flex;gap:24px}
  .endless .ee-top{margin:0 0 12px}.endless select{border:1px solid var(--border);border-radius:9px;padding:10px;background:white}
  .endless .ee-body{background:white;border:1px solid var(--border);padding:clamp(16px,3vw,30px);border-radius:18px;margin:14px 0}
  .endless .ee-meta{font-size:13px;color:var(--accent);font-weight:700}
  .endless progress{width:90px;accent-color:var(--accent);height:10px;margin-left:8px}
  .endless .ee-problem{font-size:19px;line-height:1.75;color:var(--ink);margin:18px 0;overflow:auto}
  .endless .ee-choices{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:18px}
  .endless .ee-choices button{font-size:18px;padding:13px 5px}
  .endless .ee-choices small{display:block;font-size:12px;margin-bottom:5px;color:var(--muted)}
  .endless .ee-choices .ee-ok{opacity:1;color:#07554d;background:#dcf7ed;border-color:#228266}
  .endless .ee-choices .ee-no{opacity:1;color:#8f2e3b;background:#ffeff1;border-color:#bf6877}
  .endless summary{color:var(--accent);font-weight:600;cursor:pointer}
  .endless .ee-result{border-top:1px solid var(--border);padding-top:16px;line-height:1.8}
  .endless .ee-result p,.endless details p{overflow:auto;color:var(--fg)}
  .endless .ee-foot{font-size:13px;color:var(--muted)}
  @media(max-width:540px){.endless .ee-choices{gap:5px}.endless .ee-choices button{font-size:14px;padding:10px 1px}.endless .ee-head{padding:16px}.endless .ee-stats{width:100%;justify-content:space-between}.endless .ee-problem{font-size:16px}.endless .ee-top button{padding:10px}}
  `;
  function render(app,focus=false){
    if(!current)draw(mode);
    const q=current, done=q.answer!==null, ok=q.correct===q.answer;
    const next=suggested(), goal=5*(1+Math.floor(state.combo/5));
    const feedback=ok?(state.combo%5?'Correct!':`★ ${state.combo} in a row!`):`Answer ${'ABCDE'[q.correct]} · ${q.options[q.correct]}`;
    app.innerHTML=`<style>${css}</style><section class="endless" tabindex="-1">
      <div class="ee-row ee-top"><button data-go="hub">← Home</button>
        <select aria-label="Practice topic"><option value="-1">Adaptive mix</option>${topics.map((t,i)=>`<option value="${i}" ${mode===i?'selected':''}>${t}</option>`).join('')}</select>
      </div>
      <div class="ee-row ee-head"><div><h1>Endless practice</h1><span>TMUA · Untimed</span></div>
        <div class="ee-stats"><span>Correct<strong>${state.score} / ${total()}</strong></span><span>Combo<strong>×${state.combo}</strong></span><span>Best run<strong>${state.best}</strong></span></div>
      </div>
      <div class="ee-body">
        <div class="ee-row ee-meta"><span>Q${total()+Number(!done)} · ${topics[q.topic]}</span>
        <label>Goal · ${goal} in a row<progress value="${state.combo}" max="${goal}"></progress></label></div>
        <p class="ee-problem">${q.stem}</p>
        <div class="ee-choices">${q.options.map((x,i)=>`<button data-pick="${i}" ${done?'disabled':''} class="${done&&i===q.correct?'ee-ok':q.answer===i?'ee-no':''}"><small>${'ABCDE'[i]}${done&&i===q.correct?' ✓':q.answer===i?' ×':''}</small>${x}</button>`).join('')}</div>
        ${done?`<div role="status" class="ee-result"><strong>${feedback}</strong><p>${q.solution}</p>
          <div class="ee-row"><button class="primary" data-next>Next question →</button>
          ${state.misses[next]&&mode!==next?`<button data-revisit>Review ${topics[next]} →</button>`:''}</div></div>`:
          `<details><summary>Show a hint</summary><p>${q.hint}</p></details>`}
      </div>
      <div class="ee-foot">${state.misses[next]?`Suggested practice · ${topics[next]} based on missed questions.`:'Adaptive mix alternates review with your least practised topics.'}
      ${saved?'Endless stats stay separate on this browser.':'Storage unavailable. Keep this tab open.'}</div>
    </section>`;
    const root=app.querySelector('.endless');
    if(window.renderMathInElement)window.renderMathInElement(root,{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false,trust:false});
    root.querySelector('select').onchange=e=>{mode=Number(e.target.value);draw(mode);render(app,true)};
    root.onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn||btn.disabled||!root.isConnected)return;
      if(btn.hasAttribute('data-pick'))answer(Number(btn.dataset.pick));
      else if(btn.hasAttribute('data-next'))draw(mode);
      else if(btn.hasAttribute('data-revisit'))draw(next);
      else return;
      render(app,true);
    };
    root.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.tagName==='SELECT'||done)return;
      const i='abcde'.indexOf(e.key.toLowerCase());
      if(i>=0){e.preventDefault();answer(i);render(app,true)}
    };
    if(focus||document.activeElement===document.body)(root.querySelector('[data-next]')||root).focus({preventScroll:true});
  }
  return {render,question,topics,count};
})();
