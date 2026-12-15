function presentation(stage,deck,start,exit){
  let i=start, timer, touch;
  const controls=document.createElement('div');
  controls.id='controls';controls.dir='ltr';
  const cinema=cues(controls,deck,go);
  const abort=new AbortController();
  function on(node,key,fn){node.addEventListener(key,fn,{signal:abort.signal})}
  function button(name,d,fn){
    const b=document.createElement('button');
    b.title=name;b.setAttribute('aria-label',name);
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
    b.onclick=fn;
    controls.append(b);
    return b;
  }
  function reveal(){
    controls.classList.remove('inactive');clearTimeout(timer);
    timer=setTimeout(()=>{if(!controls.matches(':hover'))controls.classList.add('inactive')},2300);
  }
  function go(n){
    i=Math.max(0,Math.min(deck.slides.length-1,n));
    stage.show(deck.slides[i],true);
    cinema.show(deck.slides[i],i);
    count.textContent=(i+1)+' / '+deck.slides.length;
    prev.disabled=i===0;next.disabled=i===deck.slides.length-1;
    sync();reveal();
  }
  function quit(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    if(!exit){go(0);return}
    cinema.stop();abort.abort();clearTimeout(timer);controls.remove();
    document.body.classList.remove('show');exit(i);
  }
  const prev=button('Previous','M15 5L8 12L15 19',()=>go(i-1));
  const count=document.createElement('span');count.setAttribute('aria-live','polite');controls.append(count);
  const next=button('Next','M9 5L16 12L9 19',()=>go(i+1));
  const pause=button('Motion','',()=>{stage.toggle();sync()});
  function sync(){
    pause.hidden=!stage.live || [6,7].includes(deck.slides[i].scene) || !deck.slides[i].speed;
    pause.title=stage.playing?'Pause motion':'Play motion';
    pause.setAttribute('aria-label',pause.title);
    pause.querySelector('path').setAttribute('d',stage.playing?'M8 5V19M16 5V19':'M6 4L19 12L6 20Z');
  }
  sync();
  if(document.fullscreenEnabled)button('Fullscreen','M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',()=>{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else document.documentElement.requestFullscreen().catch(()=>{});
  });
  if(exit)button('Exit','M6 6L18 18M18 6L6 18',quit);
  else button('Restart','M3 12a9 9 0 1 1 2 6M3 4V12H11',()=>go(0));
  document.body.classList.add('show');document.body.append(controls);
  const surface=document.getElementById('stage');
  on(document,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape' && exit){quit();return}
    if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;
    const to={ArrowRight:i+1,ArrowDown:i+1,PageDown:i+1,' ':i+1,ArrowLeft:i-1,ArrowUp:i-1,PageUp:i-1,Home:0,End:deck.slides.length-1};
    if(Object.hasOwn(to,e.key)){e.preventDefault();go(to[e.key])}
  });
  on(document,'pointermove',reveal);
  on(controls,'pointerleave',reveal);
  on(surface,'pointerdown',e=>{touch=e.clientX;reveal()});
  on(surface,'pointerup',e=>{
    if(touch==null)return;
    const dx=e.clientX-touch;touch=null;
    if(Math.abs(dx)>35)go(i+(dx<0?1:-1));
    else if(e.pointerType==='mouse')go(i+(e.clientX<innerWidth*.3?-1:1));
    else reveal();
  });
  on(surface,'pointercancel',()=>touch=null);
  stage.resize();go(i);
}
