/* The Keeler Property — Cross the Bridge */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const EMAIL='info@thekeelerproperty.com';
$$('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());

/* Intro: lantern light (once per session, skippable, never under reduced motion) */
const intro=$('.k-intro');
if(intro){
  let seen=false; try{seen=sessionStorage.getItem('kIntro')==='1'}catch(e){}
  if(RM||seen){intro.remove()}else{
    try{sessionStorage.setItem('kIntro','1')}catch(e){}
    intro.hidden=false; document.documentElement.style.overflow='hidden';
    const end=()=>{if(!intro.isConnected)return;intro.classList.add('is-out');document.documentElement.style.overflow='';setTimeout(()=>intro.remove(),800)};
    const t=setTimeout(end,2200); $('.k-intro__skip',intro).addEventListener('click',()=>{clearTimeout(t);end()});
    addEventListener('keydown',e=>{if(e.key==='Escape'){clearTimeout(t);end()}},{once:true});
  }
}

/* Nav + meter */
const nav=$('[data-nav]'), meter=$('.k-meter');
// home + 404 start transparent over dark hero; inner pages: solid once scrolled, transparent-dark text at top handled via class
const dark=document.body.classList.contains('is-home')||document.body.classList.contains('is-404');
const navUpdate=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  if(nav) nav.classList.toggle('is-solid', dark? y>40 : true);
  if(meter) meter.style.setProperty('--p', h>0?Math.min(1,y/h):0);};
addEventListener('scroll',navUpdate,{passive:true}); navUpdate();

/* Mobile menu */
const burger=$('.k-burger'), menu=$('#k-menu');
if(burger&&menu){
  const close=()=>{menu.hidden=true;burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');nav.classList.remove('is-open');document.documentElement.style.overflow=''};
  const open=()=>{menu.hidden=false;$$('li',menu).forEach((l,i)=>l.style.setProperty('--d',i));burger.setAttribute('aria-expanded','true');burger.setAttribute('aria-label','Close menu');nav.classList.add('is-open');document.documentElement.style.overflow='hidden';setTimeout(()=>$('a',menu).focus(),50)};
  burger.addEventListener('click',()=>menu.hidden?open():close());
  menu.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  addEventListener('keydown',e=>{
    if(menu.hidden)return;
    if(e.key==='Escape'){close();burger.focus()}
    if(e.key==='Tab'){const f=[burger,...$$('a',menu)];const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
  });
  matchMedia('(min-width:1101px)').addEventListener('change',m=>{if(m.matches)close()});
}

/* Reveals */
const rvSel='.k-sec__head,.k-cross__text,.k-portal,.k-story__text,.k-story__collage,.k-card,.k-tag,.k-feature__text,.k-feature__media,.k-barnstack,.k-pinboard>*,.k-amen__list li,.k-row4 li,.k-board,.k-est,.k-coord__grid>*,.k-mosaic li,.k-types__list li,.k-corp__grid>*,.k-byo__grid>*,.k-faq__item,.k-form,.k-card2,.k-cta__text,.k-cta .k-polaroid,.k-pond__text,.k-phero__text,.k-phero__frame,.k-depth__item';
const rvs=$$(rvSel);
if(!RM&&'IntersectionObserver' in window){
  rvs.forEach(el=>{el.classList.add('k-rv');const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty('--d',Math.min(sib,6))});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
  rvs.forEach(el=>io.observe(el));
}

/* In-view helper */
const inView=(el,cb,opts={threshold:0})=>{if(!el)return;new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting)),opts).observe(el)};
const bigRipple=!RM&&matchMedia('(min-width:900px) and (pointer:fine)').matches;

/* Hero ripple on the water */
const hero=$('.k-hero'); if(hero&&bigRipple) inView(hero,v=>hero.classList.toggle('is-rippling',v));

/* Bridge portal */
const portal=$('[data-portal]');
if(portal){
  const imgs=$$('.k-portal__img',portal), planks=$$('.k-plank',portal), refl=$('.k-portal__reflect',portal), sign=$('.k-portal__sign',portal), pond=$('.k-portal__pond',portal);
  let cur=0, timer=null, vis=false, hold=false;
  const go=i=>{cur=(i+imgs.length)%imgs.length;
    imgs.forEach((im,k)=>im.classList.toggle('is-on',k===cur));
    planks.forEach((p,k)=>{p.classList.toggle('is-on',k===cur);p.setAttribute('aria-pressed',k===cur?'true':'false')});
    const im=imgs[cur]; refl.style.backgroundImage=`url(${im.getAttribute('src')})`;
    sign.innerHTML=`<b>${im.dataset.title}</b><span>${im.dataset.cap}</span>`;};
  planks.forEach((p,k)=>p.addEventListener('click',()=>{go(k);restart()}));
  const restart=()=>{clearInterval(timer);if(!RM&&vis&&!hold)timer=setInterval(()=>go(cur+1),5200)};
  portal.addEventListener('mouseenter',()=>{hold=true;restart()});portal.addEventListener('mouseleave',()=>{hold=false;restart()});
  portal.addEventListener('focusin',()=>{hold=true;restart()});portal.addEventListener('focusout',()=>{hold=false;restart()});
  inView(portal,v=>{vis=v;restart();if(bigRipple)pond.classList.toggle('is-rippling',v)});
  // preload others after load
  addEventListener('load',()=>imgs.forEach(im=>{im.loading='eager'}));
}

/* Depth counters */
const nums=$$('.k-depth__num[data-count]');
if(nums.length&&!RM){
  nums.forEach(n=>{const raw=n.dataset.count, tgt=parseFloat(raw.replace(/,/g,'')), dec=(raw.split('.')[1]||'').length, small=n.querySelector('small')?n.querySelector('small').outerHTML:'';
    n._run=()=>{const t0=performance.now(),dur=1600;const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3),v=tgt*e;
      n.innerHTML=(dec?v.toFixed(dec):Math.round(v).toLocaleString('en-US'))+small; if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target._run();io.unobserve(e.target)}}),{threshold:.6});
  nums.forEach(n=>io.observe(n));
}

/* Your-day crossing: lantern travels the path */
const day=$('[data-day]');
if(day){
  const stops=$$('.k-day__stop',day), path=$('.k-day__path',day);
  const upd=()=>{const r=day.getBoundingClientRect(), mid=innerHeight*.55;
    const p=Math.max(0,Math.min(1,(mid-r.top)/r.height)); day.style.setProperty('--dp',p.toFixed(4));
    stops.forEach(s=>{const sr=s.getBoundingClientRect();s.classList.toggle('is-lit',sr.top+sr.height/2<mid||RM)})};
  addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
}

/* Estimator (toll board) */
const est=$('[data-est]');
if(est){
  const g=$('[data-guests]',est), go=$('[data-guests-out]',est), pkg=$('[data-pkg]',est), co=$('[data-coord]',est), tot=$('[data-total]',est), note=$('[data-note]',est), mail=$('[data-est-mail]',est);
  const fmt=n=>'$'+n.toLocaleString('en-US');
  const calc=()=>{let lo=3500,hi=5000; if(pkg.checked){lo+=1000;hi+=3000} if(co.checked){lo+=650;hi+=650}
    const day=(est.querySelector('input[name=day]:checked')||{}).value||'Not sure yet';
    go.textContent=g.value+(g.value==='300'?' (max)':'');
    tot.textContent=fmt(lo)+' – '+fmt(hi);
    note.textContent=`Rental varies with your day of the week and guest count${pkg.checked?'; packages vary with guest count':''}.`;
    const body=`Hi! We'd love to learn more about The Keeler Property.\n\nPreferred day: ${day}\nGuests: about ${g.value}\nPackage (benches, tables & chairs): ${pkg.checked?'Yes':'No'}\nDay-of coordination: ${co.checked?'Yes':'No'}\nEstimate from your site: ${fmt(lo)} – ${fmt(hi)}\n\nCould we schedule a tour?\n\nThank you!`;
    mail.href=`mailto:${EMAIL}?subject=${encodeURIComponent('Wedding inquiry: '+day+', about '+g.value+' guests')}&body=${encodeURIComponent(body)}`;};
  est.addEventListener('input',calc); est.addEventListener('change',calc); est.addEventListener('submit',e=>e.preventDefault()); calc();
}

/* Drag strip */
$$('[data-drag]').forEach(d=>{let down=false,sx=0,sl=0,moved=false;
  d.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=false;sx=e.clientX;sl=d.scrollLeft;d.classList.add('is-drag')});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>3)moved=true;d.scrollLeft=sl-dx});
  addEventListener('pointerup',()=>{down=false;d.classList.remove('is-drag')});
  d.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation()}},true);
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){d.scrollBy({left:300,behavior:RM?'auto':'smooth'})}if(e.key==='ArrowLeft'){d.scrollBy({left:-300,behavior:RM?'auto':'smooth'})}});
});

/* Gallery filters + lightbox */
const gal=$('[data-gal]');
if(gal){
  const items=$$('li',gal);
  $$('.k-filter').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.f;
    $$('.k-filter').forEach(x=>{x.classList.toggle('is-on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});
    items.forEach(li=>li.classList.toggle('is-hidden',f!=='all'&&li.dataset.cat!==f))}));
  const lb=$('.k-lb'), lim=$('img',lb), cap=$('figcaption',lb); let idx=0, last=null;
  const vis=()=>items.filter(li=>!li.classList.contains('is-hidden')).map(li=>$('button',li));
  const show=i=>{const v=vis();idx=(i+v.length)%v.length;const b=v[idx];lim.src=b.dataset.full;lim.alt=b.dataset.alt;cap.textContent=b.dataset.alt};
  const open=b=>{last=b;lb.hidden=false;document.documentElement.style.overflow='hidden';show(vis().indexOf(b));$('.k-lb__x',lb).focus()};
  const close=()=>{lb.hidden=true;lim.removeAttribute('src');document.documentElement.style.overflow='';last&&last.focus()};
  gal.addEventListener('click',e=>{const b=e.target.closest('.k-gal__btn');if(b)open(b)});
  $('.k-lb__x',lb).addEventListener('click',close);$('.k-lb__prev',lb).addEventListener('click',()=>show(idx-1));$('.k-lb__next',lb).addEventListener('click',()=>show(idx+1));
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  addEventListener('keydown',e=>{if(lb.hidden)return;
    if(e.key==='Escape')close(); if(e.key==='ArrowLeft')show(idx-1); if(e.key==='ArrowRight')show(idx+1);
    if(e.key==='Tab'){const f=$$('button',lb);const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
  let tx=null; lb.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>45)show(idx+(dx<0?1:-1));tx=null});
}

/* Contact form -> prefilled email */
const form=$('[data-form]');
if(form){form.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(form),err=$('.k-form__err',form);
  const name=(d.get('name')||'').trim(), em=(d.get('email')||'').trim();
  if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.hidden=false;return} err.hidden=true;
  const lines=[`Name: ${name}`, d.get('partner')?`Partner: ${d.get('partner')}`:'', `Email: ${em}`, d.get('phone')?`Phone: ${d.get('phone')}`:'', `Event: ${d.get('type')}`, d.get('date')?`Date: ${d.get('date')}`:'', d.get('guests')?`Guests: ${d.get('guests')}`:'', d.get('tour')?`Best time for a tour: ${d.get('tour')}`:'', '', d.get('msg')||''].filter((l,i,a)=>l!==''||i===a.length-2);
  location.href=`mailto:${EMAIL}?subject=${encodeURIComponent('Tour request: '+d.get('type')+' – '+name)}&body=${encodeURIComponent(lines.join('\n'))}`;})}

/* Fireflies over the pond */
if(!RM) $$('.k-flies').forEach(c=>{const ctx=c.getContext('2d');let w,h,fl=[],run=false,raf;
  const size=()=>{const r=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);w=r.width;h=r.height;c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(Math.min(30,w/42));fl=Array.from({length:n},()=>({x:Math.random()*w,y:h*(.35+Math.random()*.6),a:Math.random()*6.28,s:.2+Math.random()*.5,r:1+Math.random()*1.8,p:Math.random()*6.28}))};
  const draw=t=>{ctx.clearRect(0,0,w,h);for(const f of fl){f.a+=(Math.random()-.5)*.2;f.x+=Math.cos(f.a)*f.s;f.y+=Math.sin(f.a)*f.s*.6;
      if(f.x<0)f.x=w;if(f.x>w)f.x=0;if(f.y<h*.3)f.y=h*.3;if(f.y>h)f.y=h*.35;
      const o=.35+.65*Math.max(0,Math.sin(t/900+f.p));const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*5);
      g.addColorStop(0,`rgba(255,230,150,${o})`);g.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,f.r*5,0,6.28);ctx.fill()}
    if(run)raf=requestAnimationFrame(draw)};
  size();addEventListener('resize',size);
  inView(c,v=>{if(v&&!run){run=true;raf=requestAnimationFrame(draw)}else if(!v){run=false;cancelAnimationFrame(raf)}});
});

/* CTA lanterns light up */
$$('.k-cta').forEach(s=>inView(s,v=>{if(v)s.classList.add('is-in')},{threshold:.3}));

/* Button ripple */
document.addEventListener('click',e=>{const b=e.target.closest('.k-btn');if(!b||RM)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='k-rip';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.appendChild(s);setTimeout(()=>s.remove(),750)});

/* Pill */
const pill=$('.k-pill'); if(pill){try{if(sessionStorage.getItem('kPill')==='0')pill.remove()}catch(e){}
  const x=$('.k-pill__x',pill); x&&x.addEventListener('click',()=>{pill.remove();try{sessionStorage.setItem('kPill','0')}catch(e){}})}

/* Easter egg: k-i-s-s → kissing bridge */
let buf='';const egg=$('.k-egg');
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select'))return;buf=(buf+(e.key||'').toLowerCase()).slice(-4);
  if(buf==='kiss'&&egg){buf='';egg.hidden=false;egg.innerHTML='<div class="k-egg__msg">Kissing bridge ♥</div>';
    if(!RM)for(let i=0;i<18;i++){const h=document.createElement('span');h.className='k-egg__heart';h.textContent='♥';h.style.left=(10+Math.random()*80)+'vw';h.style.top=(70+Math.random()*25)+'vh';h.style.animationDelay=(Math.random()*.8)+'s';h.style.fontSize=(14+Math.random()*20)+'px';egg.appendChild(h)}
    setTimeout(()=>{egg.hidden=true;egg.innerHTML=''},3400)}});
})();
