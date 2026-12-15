function cues(controls,deck,go){
 const bar=document.createElement('div');bar.id='speakerBar';document.body.append(bar);
 const avatar=document.createElement('span'),speaker=document.createElement('span');avatar.className='host';avatar.hidden=true;
 bar.append(avatar,speaker);
 function make(parent,name,icon,fn){
  const el=document.createElement('button');el.title=name;el.setAttribute('aria-label',name);el.textContent=icon;el.onclick=fn;parent.append(el);return el;
 }
 let slide,idx,auto=false,timer,ac,tone,pan,volume,voice=false,utter;
 const branch=make(bar,'Choice','',()=>go(slide.jump-1));
 const clock=make(controls,'Auto · توقيت','▷',()=>{auto=!auto;schedule()});
 function schedule(){
  clearTimeout(timer);
  if(idx===deck.slides.length-1)auto=false;
  clock.textContent=auto?'Ⅱ':'▷';clock.setAttribute('aria-pressed',auto);
  if(auto&&!slide.jump)timer=setTimeout(()=>go(idx+1),1000*slide.seconds);
 }
 function tune(){
  if(!ac)return;
  tone.frequency.setTargetAtTime(({night:110,dawn:165,storm:98,day:196})[slide.light],ac.currentTime,.4);
  const side=slide.align==='left'?1:-1;
  for(const [param,value] of [[pan.positionX,side],[pan.positionY,slide.camera==='crane'?1:0],[pan.positionZ,slide.mood==='tension'?-.6:-1.6]]){
   param.cancelScheduledValues(ac.currentTime);param.setTargetAtTime(value,ac.currentTime,.22);
  }
  if(['track','orbit'].includes(slide.camera))pan.positionX.setTargetAtTime(-side,ac.currentTime+.8,slide.seconds/4);
  tone.detune.setTargetAtTime(({calm:0,curious:300,tension:600,relief:700})[slide.mood]||0,ac.currentTime,.5);
 }
 const music=make(controls,'Spatial sound · صوت محيطي','♫',async()=>{
  if(ac){await ac.close();ac=null;music.setAttribute('aria-pressed',false);return}
  ac=new AudioContext();tone=ac.createOscillator();pan=ac.createPanner();pan.panningModel="HRTF";pan.positionZ.value=-1;volume=ac.createGain();
  volume.gain.value=.035;tone.type='triangle';tone.connect(pan).connect(volume).connect(ac.destination);
  tune();tone.start();await ac.resume();music.setAttribute('aria-pressed',true);
 });
 music.hidden=!window.AudioContext;
 function narrate(){
  if(utter){utter=null;speechSynthesis.cancel()}
  avatar.hidden=!voice;avatar.classList.remove('speaking');
  if(!voice)return;
  const txt=slide.title+'. '+slide.body;
  const lang=/[ء-ي]/.test(txt)?'ar':'en';
  const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(lang));
  if(!v){speaker.textContent+=lang==='ar'?' · لا يوجد صوت عربي محلي':' · No local voice';return}
  const u=utter=new SpeechSynthesisUtterance(txt);u.voice=v;u.lang=v.lang;
  u.pitch=slide.voice==='low'?.76:slide.voice==='bright'?1.24:1;
  u.rate=slide.mood==='tension'?1.12:.96;
  avatar.style.filter=slide.voice==='low'?'hue-rotate(62deg)':slide.voice==='bright'?'hue-rotate(210deg)':'none';
  u.onboundary=()=>{if(u===utter)avatar.animate([{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],250)};
  u.onstart=()=>{if(u===utter)avatar.classList.add('speaking')};
  u.onend=u.onerror=()=>{if(u===utter)avatar.classList.remove('speaking')};speechSynthesis.speak(u);
 }
 const talk=make(controls,'Local narration · قراءة محلية','◉',()=>{voice=!voice;talk.setAttribute('aria-pressed',voice);speaker.textContent=slide.speaker;narrate()});
 talk.hidden=!window.speechSynthesis;window.speechSynthesis?.getVoices();
 return {show(s,i){
  slide=s;idx=i;branch.hidden=!s.jump;branch.textContent=s.choice||'↗ '+s.jump;branch.setAttribute('aria-label',branch.textContent);
  speaker.textContent=s.speaker;schedule();tune();narrate();
 },stop(){clearTimeout(timer);bar.remove();ac?.close();if(utter)speechSynthesis.cancel()}};
}
