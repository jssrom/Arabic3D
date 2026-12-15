Object.assign(labels,{direct:['Director','الإخراج'],smart:['Continuity','استمرار'],intro:['Opening','افتتاحية'],wipe:['Wipe','مسح'],9:['City','مدينة'],10:['Bearing','محمل'],11:['Ocean','محيط'],12:['Percentage','نسبة']});
function directorLabels(){$('direct').onclick=openStudio}
async function pdfScenes(file){
 if(file.size>40*1024*1024)throw Error('40 MB');
 const urls=PDFLIB.map(b=>URL.createObjectURL(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'text/javascript'})));
 let task;
 try{
  const pdf=await import(urls[0]);pdf.GlobalWorkerOptions.workerSrc=urls[1];
  task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true});
  const doc=await task.promise,lines=[],count=Math.min(doc.numPages,24);
  for(let i=0;i<count;i++){
   const page=1+Math.round(i*(doc.numPages-1)/Math.max(1,count-1));
   const p=await doc.getPage(page),content=await p.getTextContent();
   lines.push({text:content.items.map(o=>o.str).join(' ').trim(),page});p.cleanup();
  }
  return lines;
 }finally{try{await task?.destroy()}finally{urls.forEach(u=>URL.revokeObjectURL(u))}}
}
function openStudio(){
 const box=$('studio'),s={...current()},l=(en,arabic)=>ar?arabic:en;
 box.replaceChildren();
 function add(parent,tag,text){const el=document.createElement(tag);parent.append(el);if(text)el.textContent=text;return el}
 function btn(parent,title,fn){const b=add(parent,'button',title);b.className='secondary';b.onclick=fn;return b}
 const head=add(box,'div');head.className='row';add(head,'strong',t('direct')+' · '+(index+1));btn(head,'×',()=>box.close());
 const grid=add(box,'div');grid.className='filmGrid';
 function field(key,en,arabic,choices,max){
  const label=add(grid,'label',l(en,arabic));
  const el=add(label,choices?'select':'input');
  if(choices)choices.forEach((o,i)=>el.add(new Option(ar?o[1]:o[0],key==='jump'?i:o[0])));
  else if(max){el.type='number';el.min=key==='seconds'?2:0;el.max=max;el.required=true}
  else el.maxLength=key==='speaker'?42:48;
  el.value=s[key];el.oninput=()=>s[key]=max||key==='jump'?Number(el.value):el.value;
 }
 field('seconds','Seconds','المدة بالثواني',null,180);
 field('speaker','Presenter','المقدّم');
 const moods=[['calm','هدوء'],['curious','فضول'],['tension','توتّر'],['relief','انفراج']];
 field('mood','Mood','المشاعر',moods);
 field('voice','Voice','نبرة الشخصية',[['auto','طبيعية'],['low','عميقة'],['bright','مشرقة']]);
 if(s.scene===10)field('motion','Assembly','حركة الأجزاء',[['hold','ثابت'],['open','تفكيك'],['close','تجميع']]);
 if([9,11].includes(s.scene))field('motion','Time lapse','حركة الزمن',[['hold','ثابت'],['advance','تقدّم'],['reverse','رجوع']]);
 field('jump','Audience destination','مسار الجمهور',[['Off','بدون'],...deck.slides.map((v,i)=>Array(2).fill((i+1)+' · '+v.title))]);
 field('choice','Choice label','نص الخيار');
 if(s.scene>=9){
  field('camera','Camera','الكاميرا',[['orbit','مدار'],['push','اقتراب'],['crane','ارتفاع'],['track','تتبّع'],['still','ثابتة']]);
  field('light','Light','الإضاءة',[['night','ليل'],['dawn','فجر'],['day','نهار'],['storm','عاصفة']]);
  field('weather','Weather','الطقس',[['clear','صافٍ'],['rain','مطر'],['snow','ثلج'],['mist','ضباب']]);
  if(s.scene===12)field('percent','Percent','النسبة',null,100);
  else if(s.scene===10)field('explode','Separation','تفكيك الأجزاء',null,100);
  else field('era','Time · 0–100','الزمن · ٠–١٠٠',null,100);
 }else add(grid,'p',l('For camera and weather, choose City, Bearing, Ocean or Percentage.','للكاميرا والطقس اختر مدينة أو محمل أو محيط أو نسبة من المحتوى.'));
 btn(box,l('Apply shot','تطبيق اللقطة'),()=>{if([...grid.querySelectorAll('input')].every(e=>e.reportValidity())){box.close();action(()=>deck.slides[index]=s)}}).className='primary';
 const duration=deck.slides.reduce((n,v)=>n+v.seconds,0);
 const review=add(box,'details');add(review,'summary',l('Timeline & review','التوقيت والمراجعة')+' · '+duration+'s');add(review,'pre',Story.review(deck,ar));
 const arc=add(review,'div');arc.className='arc';
 deck.slides.forEach((shot,i)=>{
  const k=Crew.moods.indexOf(shot.mood);
  const b=btn(arc,(i+1)+' '+moods[k][Number(ar)],()=>{box.close();selectSlide(i)});
  b.style.borderBottom=[3,9,18,5][k]+'px solid '+['#6fafff','#cc93ff','#fe906b','#5cd4ab'][k];
  b.style.flexGrow=shot.seconds;
 });
 add(review,'pre',Crew.critique(deck,ar).join('\n'));
 btn(review,l('Save AI brief without notes','حفظ تعليمات للذكاء الاصطناعي دون الملاحظات'),()=>download(Story.brief(deck),'text/plain','.txt'));
 add(box,'h3',l('Storyboard','مخطط المشاهد'));
 add(box,'p',l('One line per shot or excerpts from up to 24 PDF pages. Review before replacing.','كل سطر لقطة، أو مقتطفات من ٢٤ صفحة كحد أقصى من ملف PDF نصي. راجع المسودة قبل الاستبدال.'));
 const input=add(box,'textarea');input.dir='auto';input.placeholder=l('City at dawn in rain','مدينة عند الفجر تحت المطر');
 const file=add(box,'input');file.type='file';file.accept='.pdf';
 const row=add(box,'div'),out=add(box,'pre');let pending;
 function preview(d){
  pending=Model.validate(d);out.textContent=Story.review(pending,ar);use.hidden=false;
 }
 const generate=btn(row,l('Draft','أنشئ مسودة'),async()=>{
  use.hidden=true;generate.disabled=true;out.textContent='…';
  try{const lines=file.files.length?await pdfScenes(file.files[0]):input.value.split('\n').map(text=>({text}));
   if(box.open&&box.contains(out)){
    const draft=Story.draft(lines);draft.slides=draft.slides.map(Crew.interpret);preview(draft);
   }
  }catch{out.textContent=l('Enter text or select a readable text PDF under 40 MB.','اكتب نصًا أو اختر ملف PDF نصيًا قابلًا للقراءة حتى ٤٠ ميغابايت.')}
  finally{generate.disabled=false}
 });
 btn(row,l('City demo','تجربة المدينة'),()=>preview(Story.demo()));
 const use=btn(box,l('Use draft','استخدام المسودة'),()=>{box.close();load(pending)});use.hidden=true;
 const assist=add(box,'details');add(assist,'summary',l('Direct the current deck','إخراج العرض الحالي'));
 add(assist,'p',l('Preview suggestions before applying. Local AI requires an installed browser model.','راجع المقترحات قبل اعتمادها. يتطلب فريق الذكاء الاصطناعي نموذجًا مثبتًا في المتصفح.'));
 btn(assist,l('Rule-based direction','إخراج بالقواعد'),()=>preview({...deck,slides:deck.slides.map(Crew.interpret)}));
 const stop=new AbortController();box.addEventListener('close',()=>stop.abort(),{once:true});
 const ai=btn(assist,l('Local AI crew','فريق الذكاء المحلي'),async()=>{
  ai.disabled=true;use.hidden=true;
  try{
   const result=await Crew.run(deck,role=>out.textContent=role+'…',stop.signal);
   if(!stop.signal.aborted){preview(result.deck);out.textContent+='\n'+result.reviews.join('\n')}
  }catch{out.textContent=l('No compatible local result. Try rule-based direction.','تعذّر الحصول على نتيجة محلية صالحة. جرّب الإخراج بالقواعد.')}
  finally{ai.disabled=false}
 });
 box.showModal();
}
