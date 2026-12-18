(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'image-viewer';
  dialog.setAttribute('aria-label','Image viewer');
  dialog.innerHTML = '<div class="iv-stage"><div class="iv-art"></div></div><div class="iv-tools"></div>';
  document.body.append(dialog);
  const stage = dialog.firstChild, art = stage.firstChild, tools = dialog.lastChild;
  const caption=document.createElement('div');
  caption.className='iv-caption';
  caption.id='viewer-context';
  dialog.prepend(caption);
  const marks = {
    close: ['1000001','0100010','0010100','0001000','0010100','0100010','1000001'],
    prev: ['0001000','0010000','0100000','1111111','0100000','0010000','0001000'],
    next: ['0001000','0000100','0000010','1111111','0000010','0000100','0001000'],
    open: ['0011111','0000011','0000101','0001001','1010001','1000000','1111100']
  };
  function button(icon,label,action) {
    const b=document.createElement('button');
    b.type='button'; b.className='iv-'+icon; b.title=label;
    b.setAttribute('aria-label',label);
    let dots='';
    marks[icon].forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v==='1') dots+='<circle cx="'+(3+x*3.5)+'" cy="'+(3+y*3.5)+'" r="1.35"/>';
    }));
    b.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 27 27" fill="currentColor">'+dots+'</svg>';
    b.onclick=action;
    return b;
  }
  const count=document.createElement('output');
  count.setAttribute('aria-live','polite');
  const prev=button('prev','Previous image',()=>move(-1));
  const next=button('next','Next image',()=>move(1));
  const close=button('close','Close image viewer',()=>dialog.close());
  close.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3L17 17M17 3L3 17" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  close.setAttribute('aria-keyshortcuts','Escape');
  close.title='Close (Escape)';
  close.autofocus=true;
  const minus=button('prev','Zoom out',()=>magnify(zoom/1.5));
  const plus=button('next','Zoom in',()=>magnify(zoom*1.5));
  minus.className='iv-minus';plus.className='iv-plus';
  minus.textContent='−';plus.textContent='+';
  tools.append(prev,count,next);
  const actions=document.createElement('div');
  actions.className='iv-actions';
  actions.append(minus,plus,close);dialog.append(actions);
  let slides=[], index=0, trigger, current, zoom=1, onChange;
  function fit(){
    if(!dialog.open || !current) return;
    const {w,h,board}=current;
    if(!w||!h)return;
    const width=Math.min(innerWidth*(innerWidth<=800 ? .92:.76),1080);
    const base=Math.min(width/w,Math.min(innerHeight*(caption.hidden ? .72:.55),innerHeight*(caption.hidden?1:.76)-104)/h);
    dialog.style.width=w*base+'px';
    stage.style.height=h*base+'px';
    const scale=base*zoom;
    art.style.width=w*scale+'px'; art.style.height=h*scale+'px';
    if(board)board.style.transform='scale('+scale+') translateX('+(-(current.x||0))+'px)';
  }
  function render(){
    const slide=slides[index];
    zoom=1;dialog.classList.remove('zoomed');
    art.replaceChildren();current=null;
    minus.hidden=plus.hidden=!!slide.video;
    minus.disabled=true;plus.disabled=false;
    count.hidden=next.hidden=prev.hidden=slides.length<2;
    count.textContent=(index+1)+' / '+slides.length;
    prev.disabled=index===0;next.disabled=index===slides.length-1;
    if(slide.video){
      const original=slide.video;
      const video=document.createElement('video');
      current={video,w:original.videoWidth||original.width,h:original.videoHeight||original.height};
      slide.resume=!original.paused;
      original.pause();
      video.muted=video.loop=video.autoplay=video.playsInline=true;
      video.onloadedmetadata=()=>{
        if(current?.video===video){current.w=video.videoWidth;current.h=video.videoHeight;fit()}
      };
      video.src=original.currentSrc||original.src;
      art.append(video);fit();
      video.play().catch(()=>{if(video.isConnected)video.controls=true});
    }else if(slide.element){
      const board=document.createElement('div');
      board.className='iv-board'; board.style.width=(slide.full||slide.w)+'px';
      const copy=slide.element.cloneNode(true);
      copy.querySelectorAll('img').forEach(i=>i.loading='eager');
      copy.querySelectorAll('[tabindex]').forEach(i=>i.removeAttribute('tabindex'));
      copy.removeAttribute('tabindex');copy.removeAttribute('data-enlarge');
      copy.style.zoom=1;copy.style.position='relative';copy.style.left='0';copy.style.top='0';
      board.append(copy);art.append(board);current={...slide,board};fit();
    }else{
      const img=new Image();img.alt=slide.alt||'Project image';
      img.onload=()=>{if(img.parentNode===art){current={w:img.naturalWidth,h:img.naturalHeight};fit()}};
      img.src=slide.src;art.append(img);
    }
    stage.scrollTo(0,0);
  }
  function move(delta){
    if(!slides[index+delta])return;
    index+=delta;render();onChange?.(index);
  }
  function open(el,list,i=0,sync){
    trigger=el;slides=list;index=i;onChange=sync;
    const rail=el.closest('.overflow-x-auto');
    const description=rail?.previousElementSibling;
    const heading=rail?.closest('.evidence-gallery')?.previousElementSibling || rail?.parentElement.querySelector('h2');
    caption.replaceChildren();
    caption.hidden=!description?.matches('p');
    dialog.removeAttribute('aria-describedby');
    if(!caption.hidden){
      if(heading?.matches('h2')){
        const title=document.createElement('strong');
        title.textContent=heading.textContent.trim();
        caption.append(title);
      }
      caption.append(description.textContent.trim());
      dialog.setAttribute('aria-describedby',caption.id);
    }
    dialog.showModal();render();close.focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{
    current?.video?.pause();
    const slide=slides[index];
    if(slide?.resume)slide.video.play().catch(()=>{});
    art.replaceChildren();current=null;slides=[];onChange=null;
    trigger?.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown',e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  });
  function magnify(value,x=stage.clientWidth/2,y=stage.clientHeight/2,dx=0,dy=0){
    if(!current||current.video)return;
    const old=zoom;
    zoom=Math.min(6,Math.max(1,value));
    const ratio=zoom/old;
    const left=(stage.scrollLeft+x)*ratio-x-dx,top=(stage.scrollTop+y)*ratio-y-dy;
    dialog.classList.toggle('zoomed',zoom>1);
    minus.disabled=zoom<=1;plus.disabled=zoom>=6;
    fit();stage.scrollTo(left,top);
  }
  const points=new Map();
  let start,swiped=false;
  function gesture(){
    const [a,b=a]=points.values(),r=stage.getBoundingClientRect();
    return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top,
      distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  }
  stage.onpointerdown=e=>{
    if(!current||current.video||e.button!==0)return;
    if(!points.size){start=gestureStart(e);swiped=false}
    points.set(e.pointerId,e);
    art.setPointerCapture(e.pointerId);
    if(points.size>1)swiped=true;
  };
  function gestureStart(e){return {x:e.clientX,y:e.clientY}}
  stage.onpointermove=e=>{
    if(!points.has(e.pointerId))return;
    const before=gesture();
    points.set(e.pointerId,e);
    const after=gesture();
    if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)swiped=true;
    if(!swiped)return;
    const dx=after.x-before.x,dy=after.y-before.y;
    if(points.size===2 && before.distance) magnify(zoom*after.distance/before.distance,before.x,before.y,dx,dy);
    else if(zoom>1)stage.scrollBy(-dx,-dy);
  };
  stage.onpointerup=stage.onpointercancel=e=>{
    if(!points.delete(e.pointerId))return;
    if(points.size){start=null;return}
    if(!start||e.type==='pointercancel'||zoom>1||slides.length<2)return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.clientY-start.y)*1.5)move(dx<0?1:-1);
  };
  dialog.addEventListener('close',()=>{points.clear();swiped=false});
  stage.onwheel=e=>{
    if(!current||current.video||(!e.ctrlKey&&!e.metaKey))return;
    e.preventDefault();
    const r=stage.getBoundingClientRect();
    magnify(zoom*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top);
  };
  dialog.onclick=e=>{
    if(swiped && e.target.closest('.iv-stage')){swiped=false;return}
    if(e.target===stage||e.target===dialog)dialog.close();
    else if(current?.video && e.target===current.video){
      const v=current.video;
      if(!v.controls)v.paused?v.play():v.pause();
    }else if(art.contains(e.target)&&current){
      const r=stage.getBoundingClientRect();
      magnify(zoom>1?1:2.2,e.clientX-r.left,e.clientY-r.top);
    }
  };
  window.addEventListener('resize',fit);
  const source=img=>({src:img.currentSrc||img.src,alt:img.alt});
  function bind(el,action,label){
    el.dataset.enlarge='';
    el.style.cursor='zoom-in';
    el.style.pointerEvents='auto';
    const link=el.closest('a');
    if(!link || link.classList.contains('resource')){
      el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',label);
      el.setAttribute('aria-haspopup','dialog');
      el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();action(e)}};
    }
    el.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();action(e);
    });
  }
  // Carter boards contain text, arrows and cropped screenshots. Keep the whole composition.
  document.querySelectorAll('#case .overflow-x-auto').forEach(rail=>{
    const track=rail.firstElementChild;
    if(!track || rail.querySelectorAll('img').length<2)return;
    const strip=track.hasAttribute('data-fig') && track.querySelectorAll('img').length>1;
    const panels=[...(strip?track:rail).children].filter(el=>el.querySelector('img')).sort((a,b)=>a.offsetLeft-b.offsetLeft);
    if(panels.length<2)return;
    const freeform=strip && panels.every(el=>getComputedStyle(el).position==='absolute');
    if(freeform){
      for(const layer of track.children)if(!panels.includes(layer))layer.style.pointerEvents='none';
    }
    const group=()=>panels.map((el,i)=>{
      if(!freeform)return {element:el,w:el.offsetWidth,h:el.offsetHeight};
      const x=i?el.offsetLeft-16:0;
      return {element:track,x,full:track.offsetWidth,w:(panels[i+1]?.offsetLeft-16||track.offsetWidth)-x,h:track.offsetHeight};
    });
    function select(i){
      const panel=panels[i];
      rail.scrollLeft+=panel.getBoundingClientRect().left-rail.getBoundingClientRect().left;
    }
    panels.forEach((el,i)=>bind(el,()=>open(el,group(),i,select),'Expand gallery, slide '+(i+1)+' of '+panels.length));
    rail.dataset.galleryBound='';
    rail.addEventListener('click',e=>{
      if(e.defaultPrevented||e.target.closest('button,a'))return;
      const x=e.clientX;
      const nearest=panels.filter(el=>el.getBoundingClientRect().left<=x+12).at(-1)||panels[0];
      open(nearest,group(),panels.indexOf(nearest),select);
    });
  });
  const composite=document.querySelector('#case [data-name="Lifesavers Sitting"]')?.parentElement;
  if(composite)bind(composite,()=>open(composite,[{element:composite,w:composite.offsetWidth,h:composite.offsetHeight}]),'Expand illustration');
  function register(img){
    if(img.closest('[data-no-zoom],[data-gallery-bound],[data-enlarge],button')||!img.src)return;
    const link=img.closest('a');
    const rail=img.closest('.launch,.sheets');
    const walk=img.getRootNode().host?.id==='user-walkthrough';
    const label=img.alt||img.closest('[data-name]')?.dataset.name||'project image';
    bind(img,()=>{
      if(walk && typeof walkthroughSlides!=='undefined'){
        const list=walkthroughSlides.map((src,i)=>({src,alt:'User walkthrough, slide '+(i+1)}));
        open(img,list,Math.max(0,list.findIndex(s=>new URL(s.src,location.href).href===img.src)),i=>{
          img.dispatchEvent(new CustomEvent('viewer-slide',{detail:i}));
        });
      }else if(rail){
        const group=[...rail.querySelectorAll('img')];
        open(img,group.map(source),group.indexOf(img),i=>{
          if(rail.matches('.launch'))rail.scrollLeft=rail.children[i].offsetLeft-rail.children[0].offsetLeft;
        });
      }else open(link||img,[source(img)]);
    },'Enlarge '+label);
  }
  document.querySelectorAll('#case img,.poster-preview img').forEach(register);
  document.querySelectorAll('.play-cards .play-item video').forEach(video=>{
    const item=video.closest('.play-item');
    const show=()=>open(video,[{video}]);
    bind(video,show,'Open '+video.getAttribute('aria-label'));
    item.style.cursor='zoom-in';
    item.addEventListener('click',e=>{if(e.target===item)show()});
  });
  const poster=document.querySelector('.poster-preview');
  poster?.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();open(poster,[source(poster.querySelector('img'))]);
  });
  document.querySelectorAll('.amazon-section').forEach(section=>section.shadowRoot?.querySelectorAll('img').forEach(register));
  document.querySelectorAll('body:not(.home-grid) .project .project-cover').forEach(cover=>{
    const img=cover.querySelector('img');
    if(!img||cover.querySelector('video'))return;
    const card=cover.closest('.project');
    const btn=button('open','Enlarge '+card.querySelector('.project-title .flip-label span')?.textContent,()=>{
      const slide=cover.matches('.museum-cover')?{element:cover,w:cover.offsetWidth,h:cover.offsetHeight}:source(img);
      open(btn,[slide]);
    });
    card.append(btn);
  });
})();
