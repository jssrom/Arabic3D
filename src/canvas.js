function mesh(text){
 const points=[],faces=[];
 for(const line of text.split('\n')){
  const [k,...v]=line.split('#')[0].trim().split(/\s+/);
  if(k==='v')points.push(v.slice(0,3).map(Number));
  if(k==='f'){
   const ids=v.map(t=>{const n=Number(t.split('/')[0]);return n<0?points.length+n:n-1});
   if(ids.length>4002)throw Error();
   for(let j=2;j<ids.length;j++)faces.push([ids[0],ids[j-1],ids[j]]);
  }
  if(points.length>4000||faces.length>4000)throw Error();
 }
 const mid=[],span=[];
 for(let i=0;i<3;i++){
  const a=points.map(p=>p[i]),min=Math.min(...a),max=Math.max(...a);
  mid.push((min+max)/2);span.push((max-min)/2);
 }
 return validateLayer({type:'mesh',points:points.map(p=>p.map((v,i)=>(v-mid[i])/Math.max(...span))),faces,w:37,h:66});
}
function initArt(){
 const bar=$('artBar'),panel=$('artEdit'),root=$('stage'),l=(a,b)=>ar?b:a;
 const items=()=>current().layers||[];
 function btn(parent,text,fn){
  const el=document.createElement('button');el.textContent=text;el.onclick=fn;parent.append(el);return el;
 }
 function insert(a){
  if(items().length>=32)return toast('max');
  const b=validateLayer({x:ar?27:73,...a});
  action(()=>{(current().layers??=[]).push(b)});pick(items().length-1);
 }
 function upload(obj,replace){
  const input=document.createElement('input'),slide=current();
  input.type='file';input.accept=obj?'.obj':'image/jpeg,image/webp,image/png';
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   try{
    if(obj&&f.size>2000000)throw Error();
    const a=obj?mesh(await f.text()):await picture(f);
    if(slide!==current())return;
    if(replace){
     const i=items().indexOf(replace);if(i<0)return;
     action(()=>Object.assign(replace,{data:a.data,w:a.w,h:a.h}));pick(i);
    }else insert(a);
   }catch{toast('error')}
  };input.click();
 }
 function toolbar(){
  bar.replaceChildren();
  const addTool=(a,b,f)=>btn(bar,l(a,b),f);
  addTool('＋ Blank','＋ صفحة فارغة',()=>{
   if(deck.slides.length>=100)return toast('max');
   action(()=>Model.change(deck.slides,()=>deck.slides.splice(++index,0,{...Model.defaults,scene:7})));
  });
  addTool('T Text','T نص',()=>insert({type:'text',text:l('Your text','اكتب هنا'),h:12,color:'#ffffff'}));
  addTool('▰ Rectangle','▰ مستطيل',()=>insert({type:'rect'}));
  addTool('● Circle','● دائرة',()=>insert({type:'circle',w:18,h:32}));
  addTool('▧ Image','▧ صورة',()=>upload(false));addTool('◇ OBJ','◇ OBJ',()=>upload(true));
  addTool('Tint','صبغة',()=>{const input=document.createElement('input');input.type='color';input.value=current().tint||'#324479';input.onchange=()=>action(()=>current().tint=input.value);input.click()});
  if(current().tint)addTool('Clear tint','إلغاء الصبغة',()=>action(()=>delete current().tint));
 }
 function locate(el,a){
  Object.assign(el.style,{left:a.x+'%',top:a.y+'%',width:a.w+'%',height:a.h+'%',transform:'translate(-50%,-50%) rotate('+a.angle+'deg)'});
 }
 function pick(i){
  panel.replaceChildren();
  for(const [j,el] of [...root.querySelectorAll('.hitArt')].entries())el.classList.toggle('chosen',i===j);
  const a=items()[i];if(!a)return;
  function field(k,name,type,min,max){
   const input=document.createElement('input');input.type=type;input.value=a[k];input.setAttribute('aria-label',name);input.title=name;
   if(type==='range'){input.min=min;input.max=max;input.step=k==='opacity'?.01:1;panel.append(name)}
   if(type==='text')input.maxLength=160;
   input.oninput=()=>{record('art'+i+k);a[k]=type==='range'?+input.value:input.value;showArt(root,current());locate(root.querySelectorAll('.hitArt')[i],a)};
   input.onchange=()=>{save();thumbs();groupKey=null};
   panel.append(input);
  }
  if(a.type==='image')btn(panel,l('Replace image','استبدال الصورة'),()=>upload(false,a));
  if(a.type==='text')field('text',l('Text','النص'),'text');
  if(a.type!=='image')field('color',l('Color','اللون'),'color');
  field('angle','↻','range',-180,180);field('opacity',l('Opacity','شفافية'),'range',0,1);
  function move(j){if(j<0||j>=items().length)return;action(()=>items().splice(j,0,items().splice(i,1)[0]));pick(j)}
  btn(panel,l('Front','للأمام'),()=>move(i+1));btn(panel,l('Back','للخلف'),()=>move(i-1));
  btn(panel,l('Copy','نسخ'),()=>insert({...a,x:(a.x+4)%100}));
  btn(panel,l('Remove','حذف'),()=>action(()=>items().splice(i,1)));
  btn(panel,'×',()=>pick(-1));
 }
 function reset(){
  toolbar();panel.replaceChildren();root.querySelectorAll('.hitArt').forEach(e=>e.remove());
  items().forEach((a,i)=>{
   const el=document.createElement('div'),handle=document.createElement('i');
   el.className='hitArt';el.append(handle);root.append(el);locate(el,a);
   el.onpointerdown=e=>{
    if(!e.isPrimary)return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    const resize=e.target===handle,base={...a},box=root.getBoundingClientRect();let moved=false;
    pick(i);
    el.onpointermove=p=>{
     if(!el.hasPointerCapture(p.pointerId))return;
     const dx=(p.clientX-e.clientX)*100/box.width,dy=(p.clientY-e.clientY)*100/box.height;
     if(!moved){if(Math.abs(dx)+Math.abs(dy)<.35)return;record();moved=true}
     const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,v));
     if(resize){
      const ang=a.angle*Math.PI/180;
      a.w=clamp(base.w+2*(dx*Math.cos(ang)+dy*.5625*Math.sin(ang)),2,160);
      a.h=clamp(base.h+2*(dy*Math.cos(ang)-dx*16/9*Math.sin(ang)),2,160);
     }else{a.x=clamp(base.x+dx);a.y=clamp(base.y+dy)}
     locate(el,a);showArt(root,current());
    };
    el.onlostpointercapture=()=>{el.onpointermove=null;if(moved){save();thumbs()}};
   };
  });
 }
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('.hitArt'))pick(-1)});
 return reset;
}
