(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const paused=new WeakSet();
  const watch=new IntersectionObserver(entries=>{
    for(const {target:v,isIntersecting} of entries){
      if(!isIntersecting)v.pause();
      else if(!reduce.matches&&!paused.has(v))v.play().catch(()=>{});
    }
  },{threshold:0.1});
  for(const v of document.querySelectorAll('video')){
    v.muted=true;
    v.addEventListener('pause',()=>{const r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)paused.add(v)});
    v.addEventListener('play',()=>paused.delete(v));
    watch.observe(v);
  }
  reduce.addEventListener('change',()=>{if(reduce.matches)document.querySelectorAll('video').forEach(v=>v.pause())});
  function clock(){
    const now=new Date();
    for(const box of document.querySelectorAll('[data-framer-name="Local time"]')){
      const fields=box.querySelectorAll('span');
      for(const span of fields){
        const opts=span.textContent.includes(':')?{hour:'numeric',minute:'2-digit'}:{month:'short',day:'numeric'};
        span.textContent=now.toLocaleString('en-US',{...opts,timeZone:'America/New_York'});
      }
    }
  }
  clock();setInterval(clock,60000);
})();
for(const toggle of document.querySelectorAll('[data-framer-name="Menu button"]')){
 const menu=document.createElement('nav');
 menu.className='case-menu';menu.hidden=true;
 menu.innerHTML='<a href="../index.html">Home</a><a href="../index.html#work">Selected Work</a><a href="../all-works/index.html">All Works</a><a href="../about/index.html">Info</a><a href="../contact/index.html">Contact</a>';
 document.body.append(menu);
 toggle.setAttribute('role','button');toggle.setAttribute('aria-label','Portfolio menu');
 function show(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 show(false);
 toggle.onclick=()=>show(menu.hidden);
 toggle.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(menu.hidden);if(!menu.hidden)menu.firstChild.focus()}};
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);toggle.focus()}});
}
// Preserve the compact chapter picker on narrower screens.
for(const button of document.querySelectorAll('div[data-highlight="true"][tabindex="0"]:not([data-framer-name="Menu button"])')){
 if(button.closest('header')||button.parentElement.closest('div[data-highlight]'))continue;
 const menu=document.createElement('nav');
 menu.className='case-menu';menu.hidden=true;menu.style.cssText='left:auto;right:16px;max-height:70vh;overflow:auto';
 document.body.append(menu);
 button.setAttribute('role','button');button.setAttribute('aria-label','Case study chapters');button.setAttribute('aria-expanded','false');button.style.cursor='pointer';
 function toggle(open){
   if(open){
     const found=new Set();menu.replaceChildren();
     for(const a of document.querySelectorAll('#main a[data-reading-link]')){
       if(found.has(a.hash)||a.closest('[data-reading-unused]'))continue;
       found.add(a.hash);let link=document.createElement('a');link.href=a.hash;link.textContent=a.querySelector('p')?.textContent||a.textContent;menu.append(link);
     }
     menu.style.top=Math.max(16,button.getBoundingClientRect().bottom)+'px';
   }
   menu.hidden=!open;button.setAttribute('aria-expanded',String(open))
 }
 button.onclick=()=>toggle(menu.hidden);
 button.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(menu.hidden);if(!menu.hidden)menu.firstChild?.focus()}};
 document.addEventListener('click',e=>{if(!button.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);button.focus()}});
}
