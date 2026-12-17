const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const pad=n=>String(n).padStart(2,'0');
const storage='arabic3d:1';
let deck=Model.sample(),index=0,ar=false,historyList=[],future=[],groupKey,saveOK=true;
try{
  ar=(localStorage.getItem('arabic3d:lang')||navigator.language.slice(0,2))==='ar';
  const local=localStorage.getItem(storage);
  if(local)deck=Model.validate(JSON.parse(local));
}catch{saveOK=false}
const stage=createStage($('stage'),VERT,FRAG,POSTERS);
const t=k=>labels[k][Number(ar)], current=()=>deck.slides[index];
const fields=['label','title','body','notes','font','size','transition','speed','zoom'];
function label(el,key){el.title=t(key);el.setAttribute('aria-label',t(key))}
function status(){
  $('status').innerHTML=icon(saveOK?'save':'download')+t(saveOK?'saved':'unsaved');
  $('undo').disabled=!historyList.length;$('redo').disabled=!future.length;
}
function save(){
  try{localStorage.setItem(storage,Model.portable(deck));saveOK=true}catch{saveOK=false}
  status();
}
let alertTimer;
function toast(key){
  $('alert').textContent=t(key);$('alert').hidden=false;
  clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('alert').hidden=true,2800);
}
function snapshot(){return JSON.stringify({deck,index})}
function record(key){
  if(!key||key!==groupKey){
    historyList.push(snapshot());
    while(historyList.length>60||historyList.length>1&&historyList.reduce((n,a)=>n+a.length,0)>32000000)historyList.shift();
  }
  groupKey=key;future=[];
}
function restore(source,destination){
  if(!source.length)return;
  destination.push(snapshot());
  ({deck,index}=JSON.parse(source.pop()));groupKey=null;
  save();render();
}
function action(fn){
  record();fn();save();render(true);
}
function option(parent,key,content,fn){
  const b=document.createElement('button');label(b,key);b.innerHTML=content;b.onclick=fn;$(parent).append(b);return b;
}
function language(){
  directorLabels();
  document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
  all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  all('[data-icon]').forEach(el=>{
    if(!el.querySelector('svg'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
  });
  all('[data-tip]').forEach(el=>label(el,el.dataset.tip));
  for(const name of ['align','objects','colors'])$(name).replaceChildren();
  for(const a of ['left','center','right'])option('align',a,icon(a),()=>action(()=>current().align=a)).dataset.value=a;
  for(let i=0;i<POSTERS.length;i++){
    const b=option('objects',i,'<div class="object"><img alt="" src="'+POSTERS[i]+'">'+icon('check')+'</div>'+t(i),()=>action(()=>current().scene=i));
    b.dataset.value=i;
  }
  ['#ffffff','#dbc5ff','#ffda9e','#a3f4ec'].forEach((color,i)=>{
    const b=option('colors',['white','violet','gold','mint'][i],'',()=>action(()=>current().color=color));
    b.style.background=color;b.dataset.value=color;
  });
  render();
}
function mark(el,active){
  el.classList.toggle('active',active);el.setAttribute('aria-pressed',active);
}
function miniature(b,s,i){
  const frame=b.querySelector('.mini');
  frame.dataset.align=s.align;showArt(frame,s);
  const img=frame.querySelector('img');
  if(img.getAttribute('src')!==POSTERS[s.scene])img.src=POSTERS[s.scene];
  img.style.transform='scaleX('+(s.align==='left'?-1:1)+') scale('+Math.max(s.zoom,1)+')';
  img.style.transformOrigin=s.align==='left'?'50% 50%':'28% 50%';
  const [tag,heading,desc]=frame.querySelector('.copy').children;
  [tag,heading,desc].forEach((el,j)=>{writeText(el,s[['label','title','body'][j]])});
  heading.style.cssText='font-size:'+9.4*s.size+'em;color:'+s.color+';font-family:Inter,'+s.font;
  b.setAttribute('aria-label',t('slide')+' '+(i+1)+' '+s.title);
  mark(b,index===i);
  if(frame.isConnected)fitSlide(frame.querySelector('.copy'),frame);
}
function thumbs(){
  const list=$('thumbs');let dragged;
  list.replaceChildren();
  deck.slides.forEach((s,i)=>{
    const b=document.createElement('button');
    b.className='thumb';b.draggable=true;
    b.innerHTML='<span>'+(i+1)+'</span><div class="mini" dir="ltr"><img alt=""><div class="shade"></div><div class="copy"><div dir="auto"></div><h1 dir="auto"></h1><p dir="auto"></p></div></div>';
    miniature(b,s,i);
    b.onclick=()=>selectSlide(i);
    b.ondragstart=e=>{dragged=i;e.dataTransfer.setData('text/plain',String(i))};
    b.ondragover=e=>{if(dragged!=null){e.preventDefault();b.classList.add('over')}};
    b.ondragend=()=>{dragged=null};
    b.ondragleave=()=>b.classList.remove('over');
    b.ondrop=e=>{
      e.preventDefault();b.classList.remove('over');
      if(dragged!=null && dragged!==i)action(()=>{Model.reorder(deck.slides,dragged,i);index=i});
      dragged=null;
    };
    list.append(b);
  });
}
function fitThumbs(){
  for(const mini of all('.mini'))fitSlide(mini.querySelector('.copy'),mini);
}
new ResizeObserver(fitThumbs).observe($('thumbs'));
document.fonts.addEventListener('loadingdone',fitThumbs);
function sync(){
  const s=current();
  for(const k of ['zoom','size','speed'])document.querySelector('output[for="'+k+'"]').textContent=k==='speed'?s[k]+'×':Math.round(s[k]*100)+'%';
  const enabled=stage.live && (s.scene<6||s.scene>=8);
  $('speed').disabled=!enabled;
  $('zoom').disabled=!enabled||(!stage.gpu&&s.scene<8);
  $('motion').disabled=!enabled||!s.speed;
  $('motion').innerHTML=icon(stage.playing?'pause':'play');
  label($('motion'),stage.playing?'pause':'play');
  $('gpu').textContent=t(!stage.live?'fallback':!enabled?'still':!stage.playing||!s.speed?'paused':s.scene===8?'gears':stage.gpu?'hint':'sky');
  for(const [id,key] of [['objects','scene'],['align','align'],['colors','color']])
    for(const b of $(id).children)mark(b,b.dataset.value===String(s[key]));
}
function nameWidth(){$('name').style.width=Math.min(28,Math.max(5,$('name').value.length+1))+'ch'}
function render(animate=false){
  const s=current(),n=deck.slides.length;
  $('name').value=deck.name;nameWidth();
  $('total').textContent=n;$('slideNo').textContent=t('slide')+' '+pad(index+1);
  $('pagination').innerHTML='<b>'+pad(index+1)+'</b> &nbsp;/&nbsp; '+pad(n);
  $('earlier').disabled=$('prev').disabled=!index;
  $('later').disabled=$('next').disabled=index===n-1;
  $('delete').disabled=n===1;
  for(const k of fields)$(k).value=s[k];
  resetArt();stage.show(s,animate);thumbs();fitThumbs();sync();status();
  const rail=$('thumbs'),item=rail.children[index];
  const r=rail.getBoundingClientRect(),q=item.getBoundingClientRect();
  if(q.bottom>r.bottom)rail.scrollTop+=q.bottom-r.bottom+10;
  else if(q.top<r.top)rail.scrollTop+=q.top-r.top-8;
  if(q.right>r.right||q.left<r.left)rail.scrollLeft+=q.left-r.left-10;
}
function selectSlide(n){
  if(n<0||n>=deck.slides.length)return;
  groupKey=null;index=n;render(true);
}
for(const k of fields.concat('name')){
  const el=$(k);
  el.oninput=()=>{
    record(k);
    if(k==='name'){deck.name=el.value.trim()||t('untitled');nameWidth()}
    else{
      current()[k]=el.type==='range'?Number(el.value):el.value;
      stage.show(current(),k==='transition');sync();
      miniature($('thumbs').children[index],current(),index);
    }
    save();
  };
  el.onblur=()=>{groupKey=null;if(k==='name'){el.value=deck.name;nameWidth()}};
}
$('undo').onclick=()=>restore(historyList,future);
$('redo').onclick=()=>restore(future,historyList);
$('prev').onclick=()=>selectSlide(index-1);
$('next').onclick=()=>selectSlide(index+1);
$('earlier').onclick=()=>action(()=>Model.reorder(deck.slides,index,--index));
$('later').onclick=()=>action(()=>Model.reorder(deck.slides,index,++index));
function add(duplicate){
  if(deck.slides.length>=100)return toast('max');
  action(()=>{
    const slide=duplicate?structuredClone(current()):{...Model.defaults,scene:6,title:t('placeholder'),align:ar?'right':'left'};
    Model.change(deck.slides,()=>deck.slides.splice(++index,0,slide));
  });
  if(!duplicate){tab(false);$('title').focus();$('title').select()}
}
all('.add').forEach(b=>b.onclick=()=>add(false));
$('duplicate').onclick=()=>add(true);
$('delete').onclick=()=>action(()=>{Model.change(deck.slides,()=>deck.slides.splice(index,1));index=Math.min(index,deck.slides.length-1)});
$('lang').onclick=()=>{ar=!ar;try{localStorage.setItem('arabic3d:lang',ar?'ar':'en')}catch{}language()};
$('motion').onclick=()=>{stage.toggle();sync()};
$('replay').onclick=()=>stage.show(current(),true);
$('notesToggle').onclick=()=>{
  $('notes').hidden=!$('notes').hidden;$('notesToggle').setAttribute('aria-expanded',!$('notes').hidden);
  if(!$('notes').hidden)$('notes').focus();
};
function tab(design){
  $('edit').hidden=design;$('style').hidden=!design;
  mark($('editTab'),!design);mark($('styleTab'),design);
}
$('editTab').onclick=()=>tab(false);$('styleTab').onclick=()=>tab(true);
function start(full){
  document.activeElement.blur();
  if(full && document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{});
  presentation(stage,deck,index,n=>{index=n;render();stage.resize();$('present').focus({preventScroll:true})});
}
$('present').onclick=()=>start(false);
$('expand').onclick=()=>start(true);
document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('show')||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
    return;
  }
  if(e.key==='ArrowRight')selectSlide(index+1);
  if(e.key==='ArrowLeft')selectSlide(index-1);
});
function download(text,type,suffix){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download=deck.name.replace(/[^\p{L}\p{N} _-]/gu,'_')+suffix;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function player(){
  const safe=Model.portable({...deck,slides:deck.slides.map(s=>({...s,notes:''}))});
  const html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arabic3D</title><style>'+$('base').textContent+'</style></head><body class="show">'+FRAME+
    '<script>'+$('resources').textContent+'\n'+$('runtime').textContent+'\nconst data='+safe+';document.title=data.name;presentation(createStage(document.getElementById("stage"),VERT,FRAG,POSTERS),data,0);<\/script></body></html>';
  download(html,'text/html','.html');
}
const menu=$('menu');
function dialog(key,items,info){
  menu.querySelector('strong').textContent=t(key);$('options').replaceChildren();
  if(info){
    const p=document.createElement('p');p.textContent=t(info);$('options').append(p);
  }
  for(const [name,symbol,fn] of items)option('options',name,icon(symbol)+t(name),()=>{menu.close();fn()});
  menu.showModal();
}
function load(data){
  dialog('replace',[['confirm','check',()=>action(()=>{deck=data;index=0;tab(false)})],['cancel','close',()=>{}]],'replaceText');
}
menu.querySelector('button').onclick=()=>menu.close();
$('fileMenu').onclick=()=>dialog('file',[
  ['new','plus',()=>load(Model.validate({version:1,name:t('untitled'),slides:[{title:t('placeholder'),scene:6,align:ar?'right':'left'}]}))],
  ['open','open',()=>$('import').click()],['engineering','sliders',()=>load(Model.validate(ENGINEERING))],['sample','cube',()=>load(Model.sample())],['undo','undo',$('undo').onclick],['redo','redo',$('redo').onclick]
]);
$('export').onclick=()=>dialog('export',[['player','play',player],['movie','play',movie],['json','download',()=>download(JSON.stringify(deck,null,2),'application/json','.json')]],'backup');
$('import').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  e.target.value='';
  try{
    if(f.size>48000000)throw Error();
    load(Model.validate(JSON.parse(await f.text())));
  }catch{toast('error')}
};
const resetArt=initArt();tab(false);language();initCommands();
