(()=>{
 const content=document.querySelector('.case-study-content');
 const progress=document.querySelector('.case-study-shell>div:first-child>div');
 const links=[...document.querySelectorAll('.case-study-nav-item')];
 const toggle=document.querySelector('.reader-bar button');
 const profile=document.getElementById('profile');
 const desktop=matchMedia('(min-width:801px)');
 let collapsed=false;
 function layout(){
   const hide=collapsed && desktop.matches;
   document.body.classList.toggle('reading-mode',hide);
   profile.inert=hide;
   toggle.setAttribute('aria-expanded',String(!hide));
   toggle.setAttribute('aria-label',hide?'Show profile':'Hide profile');
 }
 toggle.addEventListener('click',()=>{collapsed=!collapsed;layout()});
 desktop.addEventListener('change',layout);
 layout();
 const figures=[];
 // Scale the complete artwork, including its background and annotations.
 for(const el of content.querySelectorAll('[data-canvas-width]')){
   const w=Number(el.dataset.canvasWidth);
   el.dataset.fig='';
   el.style.width=w+'px';
   figures.push([el,w]);
 }
 for(const el of content.querySelectorAll('[class*="w-["][class*="h-["]')){
   const width=el.className.match(/(?:^| )w-\[([\d.]+)px\]/);
   if(!width || !/(?:^| )h-\[[\d.]+px\]/.test(el.className) || el.matches('.absolute,p,span,a,li,ol,img,video,[data-fig],[data-fig] *') || !el.querySelector('img,video,.absolute'))continue;
   el.dataset.fig='';figures.push([el,Number(width[1])]);
 }
 let active;
 function update(){
   const range=document.documentElement.scrollHeight-innerHeight;
   progress.style.width=Math.min(100,Math.max(0,100*scrollY/(range||1)))+'%';
   const next=scrollY>=range-2?links.at(-1):links.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=180).at(-1)||links[0];
   if(next===active)return;
   active=next;
   const label=document.querySelector('.bar-chapter');
   label.textContent=next.lastChild.textContent;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     label.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
   for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   const list=next.parentElement;
   if(innerWidth>800 && (next.offsetTop<list.scrollTop || next.offsetTop+next.offsetHeight>list.scrollTop+list.clientHeight))list.scrollTop=next.offsetTop-list.clientHeight/2;
   if(innerWidth<=800 && list.scrollWidth>list.clientWidth)list.scrollLeft=next.offsetLeft-(list.clientWidth-next.offsetWidth)/2;
 }
 const pane=document.querySelector('.bar-project');
 const rules=[...content.querySelectorAll('.facts,.lessons section')];
 const galleries=[...content.querySelectorAll('#overview > .overflow-x-auto,.evidence-gallery')];
 function edges(){
   const right=document.documentElement.clientWidth;
   const left=desktop.matches?pane.getBoundingClientRect().left-1:0;
   const boundary=desktop.matches?left+1:0;
   const sizes=galleries.map(el=>{
     const start=el.getBoundingClientRect().left;
     return Math.max(0,right-start-(start-boundary));
   });
   galleries.forEach((el,i)=>el.style.setProperty('--gallery-width',sizes[i]+'px'));
   const offsets=rules.map(el=>left-el.getBoundingClientRect().left);
   content.style.setProperty('--rule-width',(right-left)+'px');
   rules.forEach((el,i)=>el.style.setProperty('--rule-left',offsets[i]+'px'));
 }
 function resize(){
   edges();
   for(const [el,w] of figures){
     const parent=el.parentElement, style=getComputedStyle(parent);
     const available=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
     el.style.zoom=available>0?Math.min(1,available/w):1;
   }
   update();
 }
 const observer=new ResizeObserver(resize);observer.observe(content);observer.observe(toggle);observer.observe(document.documentElement);
 addEventListener('scroll',update,{passive:true});addEventListener('resize',resize);resize();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const videos=Array.from(content.querySelectorAll('video'));
 function preference(){for(const v of videos){v.muted=true;if(reduce.matches){v.autoplay=false;v.pause()}else v.play().catch(()=>{});}}
 reduce.addEventListener('change',preference);preference();
})();
