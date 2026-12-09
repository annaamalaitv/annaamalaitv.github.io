// Portfolio site: navigation, lightbox, plan viewer, sliders, research charts. No libraries.
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
// ---------- header ----------
const top=$('.top');
if(top){
  $('.menu-btn',top)?.addEventListener('click',()=>top.classList.toggle('open'));
  $$('.dd>button',top).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();b.parentElement.classList.toggle('open')}));
  document.addEventListener('click',()=>$$('.dd.open').forEach(d=>d.classList.remove('open')));
  const onS=()=>top.classList.toggle('scrolled',scrollY>40); addEventListener('scroll',onS,{passive:true}); onS();
}
// ---------- reveal + side index ----------
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.reveal').forEach(el=>io.observe(el));
const side=$$('.side a');
if(side.length){
  const secs=side.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){side.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-35% 0px -60% 0px'});
  secs.forEach(s=>so.observe(s));
}
// ---------- home ----------
const band=$('.band'); if(band) requestAnimationFrame(()=>setTimeout(()=>band.classList.add('go'),250));
$$('.chip').forEach(c=>c.addEventListener('click',()=>{
  $$('.chip').forEach(x=>x.setAttribute('aria-pressed',x===c)); const f=c.dataset.f;
  $$('.tile').forEach(t=>t.classList.toggle('dim',f!=='all'&&t.dataset.cat!==f));
}));
// ---------- lightbox ----------
const lb=document.createElement('div'); lb.className='lb'; lb.innerHTML='<button class="x" aria-label="Close">×</button><button class="pr" aria-label="Previous">‹</button><img alt=""><div class="c"></div><div class="n"></div><button class="nx" aria-label="Next">›</button>';
document.body.appendChild(lb); let set=[],idx=0;
function show(i){idx=(i+set.length)%set.length; const it=set[idx]; $('img',lb).src=it.src; $('img',lb).alt=it.cap||''; $('.c',lb).innerHTML=it.cap||''; $('.n',lb).textContent=set.length>1?`${idx+1} / ${set.length}`:''; $('.pr',lb).style.display=$('.nx',lb).style.display=set.length>1?'':'none'}
function openLB(items,i){set=items;show(i);lb.classList.add('on');document.body.style.overflow='hidden'}
function closeLB(){lb.classList.remove('on');document.body.style.overflow=''}
window.openLB=openLB;
$('.x',lb).onclick=closeLB; $('.pr',lb).onclick=()=>show(idx-1); $('.nx',lb).onclick=()=>show(idx+1);
lb.addEventListener('click',e=>{if(e.target===lb)closeLB()});
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return; if(e.key==='Escape')closeLB(); if(e.key==='ArrowLeft')show(idx-1); if(e.key==='ArrowRight')show(idx+1)});
document.addEventListener('click',e=>{
  const z=e.target.closest('[data-lb]'); if(!z) return; e.preventDefault();
  const g=z.dataset.lb, all=$$(`[data-lb="${g}"]`);
  openLB(all.map(a=>({src:a.dataset.full||a.getAttribute('href')||a.src,cap:a.dataset.cap||''})),all.indexOf(z));
});
// ---------- compare sliders ----------
$$('.cmp').forEach(c=>{const r=$('input',c),b=$('.b',c),h=$('.h',c);
  const set=v=>{b.style.clipPath=`inset(0 0 0 ${v}%)`;h.style.left=v+'%'}; r.addEventListener('input',()=>set(r.value)); set(r.value)});
// ---------- horizontal strips ----------
$$('[data-hs]').forEach(n=>{const s=$(n.dataset.hs);$$('button',n).forEach(b=>b.onclick=()=>s.scrollBy({left:(+b.dataset.d)*s.clientWidth*.8,behavior:'smooth'}))});
// ---------- inline svg loader ----------
const cache={};
// works from a web server (fetch) and from a double-clicked local file (script fallback)
const getText=u=>new Promise((ok,no)=>{const k=u.split('/').pop();
  if(location.protocol!=='file:') return fetch(u).then(r=>r.text()).then(ok,no);
  if(window.PLANS&&PLANS[k]) return ok(PLANS[k]);
  const s=document.createElement('script');s.src=u+'.js';s.onload=()=>ok(PLANS[k]);s.onerror=no;document.head.appendChild(s)});
const getSVG=u=>cache[u]||(cache[u]=getText(u));
$$('[data-svg]').forEach(async el=>{el.innerHTML=await getSVG(el.dataset.svg); el.dispatchEvent(new Event('svgload'))});
// ---------- plan viewer ----------
function niceLen(m){const s=[1,2,5,10,20,50,100];return s.find(v=>v>=m)||100}
$$('.pv').forEach(pv=>{
  const cfg=JSON.parse($('script[type="application/json"]',pv).textContent);
  const stage=$('.pv-stage',pv), tip=$('.pv-tip',pv), sbI=$('.sb i',pv), sbT=$('.sb span',pv), cap=$('.pv-cap',pv);
  let svg,vb0,vb,cur=0;
  const tabs=$('.tabs',pv);
  cfg.plans.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.t;b.setAttribute('role','tab');b.onclick=()=>load(i);tabs.appendChild(b)});
  async function load(i){
    cur=i; $$('button',tabs).forEach((b,j)=>b.setAttribute('aria-selected',i===j));
    const p=cfg.plans[i]; stage.querySelector('svg')?.remove();
    stage.insertAdjacentHTML('afterbegin',await getSVG(p.src)); svg=stage.querySelector('svg');
    svg.removeAttribute('width');svg.removeAttribute('height');svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    vb0=svg.getAttribute('viewBox').split(/[ ,]+/).map(Number); vb=[...vb0];
    if(p.unit) svg.dataset.unit=p.unit;
    (p.overlay?[p.overlay]:[]).forEach(o=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','ov');g.innerHTML=o;svg.appendChild(g)}); (p.cams||[]).forEach(c=>addCam(c,p));
    const ovb=$('.ovbtn',pv); if(ovb){ovb.style.display=p.overlay?'':'none'; if(ovb.getAttribute('aria-pressed')==='true') $$('.ov',svg).forEach(g=>g.classList.add('on'))}
    if(cap) cap.innerHTML=p.cap||''; apply();
  }
  function addCam(c,p){ // c: {x,y,a(deg, 0=north/up, clockwise),img,cap}
    const g=document.createElementNS(NS,'g'); g.setAttribute('class','cam'); const r=(p.camR||1.1);
    const a=(c.a-90)*Math.PI/180, L=r*2.6;
    const x1=c.x+L*Math.cos(a-.42),y1=c.y+L*Math.sin(a-.42),x2=c.x+L*Math.cos(a+.42),y2=c.y+L*Math.sin(a+.42);
    g.innerHTML=`<path d="M${c.x},${c.y} L${x1},${y1} A${L},${L} 0 0 1 ${x2},${y2} Z" fill="#B8955A" fill-opacity=".28"/><circle class="o" cx="${c.x}" cy="${c.y}" r="${r}" fill="#1B3A2B" stroke="#fff" stroke-width="${r*.18}"/><text x="${c.x}" y="${c.y}" text-anchor="middle" dominant-baseline="central" font-family="JetBrains Mono" font-size="${r*1.1}" fill="#fff">${c.n}</text>`;
    g.addEventListener('click',()=>{const cs=p.cams;openLB(cs.map(k=>({src:k.img,cap:k.cap})),cs.indexOf(c))});
    g.dataset.tip=c.t||'View'; svg.appendChild(g);
  }
  function apply(){
    svg.setAttribute('viewBox',vb.join(' '));
    const W=stage.clientWidth,H=stage.clientHeight, ppm=Math.min(W/vb[2],H/vb[3]); // px per drawing unit
    const u=cfg.plans[cur].unit||1; // drawing units per metre
    const m=niceLen(110/(ppm*u)); sbI.style.width=(m*ppm*u)+'px'; sbT.textContent=m+' m';
  }
  function zoomAt(f,cx,cy){ // cx,cy in stage px
    const W=stage.clientWidth,H=stage.clientHeight, s=Math.min(W/vb[2],H/vb[3]);
    const ox=(W-vb[2]*s)/2, oy=(H-vb[3]*s)/2, px=vb[0]+(cx-ox)/s, py=vb[1]+(cy-oy)/s;
    let nw=vb[2]/f, nh=vb[3]/f; const minW=vb0[2]/14; if(nw<minW){nh*=minW/nw;nw=minW} if(nw>vb0[2]*1.2){nh*=vb0[2]*1.2/nw;nw=vb0[2]*1.2}
    vb=[px-(px-vb[0])*nw/vb[2], py-(py-vb[1])*nh/vb[3], nw, nh]; apply();
  }
  stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  const pts=new Map(); let last=null,pinch=null;
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('.cam'))return;stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);stage.classList.add('grab');last=[e.clientX,e.clientY];if(pts.size===2){const [a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  stage.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)){hover(e);return}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    const W=stage.clientWidth,H=stage.clientHeight,s=Math.min(W/vb[2],H/vb[3]);
    if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=stage.getBoundingClientRect();zoomAt(d/pinch,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pinch=d;return}
    vb[0]-=(e.clientX-last[0])/s; vb[1]-=(e.clientY-last[1])/s; last=[e.clientX,e.clientY]; apply();
  });
  const up=e=>{pts.delete(e.pointerId);if(!pts.size)stage.classList.remove('grab');pinch=null;const v=[...pts.values()][0];if(v)last=v};
  stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  stage.addEventListener('pointerleave',()=>tip.style.opacity=0);
  function hover(e){
    const t=e.target.closest('.hit,.room,.cam'); const r=stage.getBoundingClientRect();
    if(!t){tip.style.opacity=0;return}
    let h;
    if(t.classList.contains('cam')) h=`${t.dataset.tip}<small>click to open</small>`;
    else{const s=t.dataset.s; h=t.dataset.n.replace('&#201;','É')+(s?`<small>${s.split(' × ').map(v=>(v/1000).toFixed(2)).join(' × ')} m · ${(s.split(' × ').reduce((a,b)=>a*b,1)/1e6).toFixed(0)} m²</small>`:'')}
    tip.innerHTML=h; tip.style.opacity=1;
    let x=e.clientX-r.left+14,y=e.clientY-r.top+14; if(x+tip.offsetWidth>r.width)x-=tip.offsetWidth+28; tip.style.left=x+'px';tip.style.top=y+'px';
  }
  $('[data-z="in"]',pv).onclick=()=>zoomAt(1.5,stage.clientWidth/2,stage.clientHeight/2);
  $('[data-z="out"]',pv).onclick=()=>zoomAt(1/1.5,stage.clientWidth/2,stage.clientHeight/2);
  $('[data-z="fit"]',pv).onclick=()=>{vb=[...vb0];apply()};
  const ovb=$('.ovbtn',pv); if(ovb) ovb.onclick=()=>{const on=ovb.getAttribute('aria-pressed')!=='true';ovb.setAttribute('aria-pressed',on);$$('.ov',svg).forEach(g=>g.classList.toggle('on',on))};
  addEventListener('resize',()=>svg&&apply());
  load(0);
});
// ---------- toggles that swap content ----------
$$('.tg').forEach(tg=>{const bs=$$('button:not(.ovbtn)',tg);if(!bs.length)return;bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$(tg.dataset.group).forEach(el=>el.hidden=el.dataset.k!==b.dataset.k); tg.dispatchEvent(new CustomEvent('pick',{detail:b.dataset.k}))})});
// ---------- acoustic rays ----------
$$('[data-rays]').forEach(box=>box.addEventListener('svgload',()=>{
  const rays=$$('.ray',box), cards=$$('.delay div');
  const pick=i=>{rays.forEach((r,j)=>r.classList.toggle('on',i===j));cards.forEach((c,j)=>c.classList.toggle('on',i===j))};
  rays.forEach((r,i)=>{r.addEventListener('mouseenter',()=>pick(i));r.addEventListener('click',()=>pick(i))});
  cards.forEach((c,i)=>{c.addEventListener('mouseenter',()=>pick(i));c.addEventListener('click',()=>pick(i))});
}));
// ---------- carpet plot ----------
const cp=$('.carpet');
if(cp){
  getText(cp.dataset.src).then(t=>JSON.parse(t)).then(D=>{
    const cv=$('canvas',cp),ctx=cv.getContext('2d'),tt=$('.tt',cp); cv.width=365;cv.height=24;
    const stops=[[0,[14,30,21]],[.35,[27,58,43]],[.6,[47,107,79]],[.85,[184,149,90]],[1,[236,220,178]]];
    const col=t=>{for(let i=1;i<stops.length;i++){const [b,cb]=stops[i],[a,ca]=stops[i-1];if(t<=b){const u=(t-a)/(b-a);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*u))}}return stops[4][1]};
    const pct=(arr,p)=>{const s=[...arr].sort((a,b)=>a-b);return s[Math.floor(p/100*(s.length-1))]};
    const lo=pct(D.base,1),hi=pct(D.base,99.5); $('.lo',cp).textContent=lo.toLocaleString()+' kW'; $('.hi',cp).textContent=hi.toLocaleString()+' kW';
    let key='base';
    const draw=()=>{const v=D[key],img=ctx.createImageData(365,24);for(let d=0;d<365;d++)for(let h=0;h<24;h++){const c=col(Math.min(1,Math.max(0,(v[d*24+h]-lo)/(hi-lo)))),i=(h*365+d)*4;img.data[i]=c[0];img.data[i+1]=c[1];img.data[i+2]=c[2];img.data[i+3]=255}ctx.putImageData(img,0,0);
      const avg=v.reduce((a,b)=>a+b,0)/v.length,pk=Math.max(...v),b=D.base.reduce((a,b)=>a+b,0)/v.length;
      $('[data-st=avg]').textContent=Math.round(avg).toLocaleString()+' kW'; $('[data-st=peak]').textContent=pk.toLocaleString()+' kW';
      $('[data-st=chg]').textContent=(key==='base'?'—':'+'+((avg/b-1)*100).toFixed(1)+'%')};
    draw();
    $('.occ')?.addEventListener('pick',e=>{key=e.detail;draw()});
    const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=[31,28,31,30,31,30,31,31,30,31,30,31];
    cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect(),d=Math.floor((e.clientX-r.left)/r.width*365),h=Math.floor((e.clientY-r.top)/r.height*24);if(d<0||d>364||h<0||h>23)return;
      let m=0,dd=d;while(dd>=ML[m]){dd-=ML[m];m++} const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][(d)%7]; // EnergyPlus TMY run starts on a Sunday
      tt.innerHTML=`${wd} ${dd+1} ${M[m]} · ${String(h).padStart(2,'0')}:00–${String(h+1).padStart(2,'0')}:00<br><b>${D[key][d*24+h].toLocaleString()} kW</b>`;
      tt.style.opacity=1; const pr=cp.getBoundingClientRect(); let x=e.clientX-pr.left+12; if(x+tt.offsetWidth>pr.width)x-=tt.offsetWidth+24; tt.style.left=x+'px'; tt.style.top=(e.clientY-pr.top+12)+'px'});
    cv.addEventListener('mouseleave',()=>tt.style.opacity=0);
  });
}
})();
