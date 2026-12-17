// Prompt parser. Never evaluate commands or model responses as code.
const Commands=(()=>{
 const latin=x=>x.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
 const norm=x=>latin(x).replace(/[\u064B-\u065Fـ]/g,'').replace(/[أإآ]/g,'ا').toLowerCase().trim();
 const ordinal=['الاولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة'];
 const topics=[
  [/طاق[ةه] (?:ال)?شمسي|solar energy|solar power/,[
   ['من ضوء الشمس إلى الكهرباء','تلتقط الخلايا الكهروضوئية ضوء الشمس وتحوله إلى تيار كهربائي مستمر.',4],
   ['رحلة التيار','يحوّل العاكس التيار المستمر إلى تيار متردد لتشغيل الأجهزة المتوافقة معه.',8],
   ['متى نحتاج إلى بطارية؟','يمكن تخزين فائض إنتاج النهار لتشغيل بعض الأحمال بعد الغروب.',9],
   ['الظل والغبار','تقل كمية الضوء الواصلة إلى الخلايا عند تراكم الغبار أو وقوع الألواح في الظل.',4],
   ['تجربة على سطح المدرسة','قارن إنتاج لوحين متماثلين في الوقت نفسه، أحدهما مظلّل جزئيًا. سجّل الفرق.',9],
   ['قرار التصميم','ابدأ باستهلاك الموقع وساعات الطلب، ثم حدّد مساحة الألواح وحاجة النظام إلى التخزين.',9]],
   [['From sunlight to power','Photovoltaic cells convert light into direct current.',4],['The inverter','An inverter converts direct current to alternating current for compatible appliances.',8],['After sunset','A battery can store surplus daytime generation for use at night.',9],['Shade and dust','Both can reduce the light reaching the cells.',4],['A rooftop experiment','Compare two identical panels at the same time with one partly shaded.',9],['Design decision','Match panel area and storage to the timing of electricity demand.',9]]],
  [/ادار[ةه] (?:ال)?ازم|crisis management/,[
   ['قبل الأزمة','حدّد الخدمات التي يجب استمرارها، ثم سجّل ما تعتمد عليه كل خدمة.',9],
   ['الإنذار المبكر','اربط كل مؤشر بقرار واضح ومسؤول عن اتخاذه.',11],
   ['مَن يقود الاستجابة؟','حدّد قائد الموقف وبديله ومسؤول التنسيق بين فرق العمل.',9],
   ['صورة مشتركة للموقف','اجمع حالة الخدمات والموارد والبلاغات المؤكدة في سجل واحد محدّث.',9],
   ['تمرين انقطاع الكهرباء','ناقش كيف سيستمر تقديم الخدمات الأساسية إذا طال الانقطاع.',8],
   ['التعافي والتعلّم','وثّق الفجوات وعيّن مسؤولًا وموعدًا لإغلاق كل إجراء تصحيحي.',9]],
   [['Preparedness','Identify essential services and their dependencies.',9],['Early warning','Connect each signal to a decision and an owner.',11],['Leadership','Assign a response lead, a deputy and a coordinator.',9],['Shared picture','Keep one current record of resources and verified incidents.',9],['Exercise','Discuss how services could continue during a prolonged outage.',8],['Recovery','Give every corrective action an owner and a deadline.',9]]],
  [/المجموع[ةه] الشمسي|solar system|الكواكب/,[
   ['الشمس','تدور كواكب المجموعة الشمسية حول نجم واحد هو الشمس.',4],['المريخ','تمنح أكاسيد الحديد سطح المريخ لونه الأحمر.',1],['زحل','تتكوّن حلقات زحل من قطع لا حصر لها من الجليد والصخور.',0],['أورانوس','يميل محور دوران أورانوس بشدة، فيبدو كأنه يدور على جانبه.',5],['نبتون','نبتون أبعد الكواكب الثمانية عن الشمس.',2],['القمر','يدور القمر حول الأرض ويعكس ضوء الشمس.',3]],
   [['Sun','The planets orbit our star, the Sun.',4],['Mars','Iron oxides give Mars its reddish colour.',1],['Saturn','Its rings contain countless pieces of ice and rock.',0],['Uranus','Uranus rotates almost on its side.',5],['Neptune','Neptune is the outermost of the eight planets.',2],['Moon','Our natural satellite reflects sunlight.',3]]]
 ];
 function style(str){
  const x=norm(str),a={};
  for(const [re,key,val] of [[/مطر|rain/,'weather','rain'],[/ثلج|snow/,'weather','snow'],[/ضباب|fog/,'weather','mist'],[/صافي|clear weather/,'weather','clear'],[/ليل|night/,'light','night'],[/فجر|شروق|dawn/,'light','dawn'],[/نهار|daylight/,'light','day'],[/ذهبي|gold/,'color','#ffda9e'],[/بنفسجي|purple/,'color','#dbc5ff'],[/ابيض|white/,'color','#ffffff'],[/فيروزي|mint/,'color','#a3f4ec'],[/سينمائي|cinematic/,'transition','smart'],[/اقتراب|push in/,'camera','push'],[/ثابت|static/,'camera','still']])if(re.test(x))a[key]=val;
  for(const [re,k,v] of [[/مدار|orbit/,'camera','orbit'],[/تتبع|tracking/,'camera','track'],[/ارتفاع|crane/,'camera','crane'],[/عاصف|storm/,'light','storm'],[/مسح|wipe/,'transition','wipe'],[/تلاشي|fade/,'transition','fade'],[/صعود|rise/,'transition','rise']])if(re.test(x))a[k]=v;
  const tint=x.match(/(?:صبغة|tint)\s*(#[a-f0-9]{6})/);if(tint)a.tint=tint[1];
  const dur=x.match(/(\d+)\s*(?:ثوان|ثاني[ةه]|seconds?|secs?)/);
  if(dur)a.seconds=+dur[1];
  return a;
 }
 function create(raw){
  const arab=/[ء-ي]/.test(raw)&&!/بالانجليزي|in english/i.test(norm(raw))||/بالعربي/.test(raw);
  const l=(a,b)=>arab?b:a;
  const [first,...rest]=raw.trim().split(/\n+/),q=latin(first);
  const count=q.match(/(\d+)\s*[- ]?\s*(?:شرائح|شريح[ةه]|سلايد|slides?)/i);
  const body=rest.map(t=>t.replace(/^[-*•]\s*/,'').trim()).filter(Boolean);
  const n=count?+count[1]:body.length?body.length+1:6;
  if(n<1||n>100)throw Error('count');
  const topic=q.replace(count?.[0]||'','').replace(/^.*?(?:\sعن\s+|\sحول\s+|\sبعنوان\s+|\s(?:about|on|titled)\s+)/i,'')
   .replace(/\s+(?:بأسلوب|باللون|بالإنجليزي|بالعربي|لمدة|كل شريحة|سينمائي|in english|in arabic|with a cinematic).*$/i,'')
   .replace(/(?:\s+(?:مكون من|يتكون من|من|في|with|of|in))?[،,.!؟: ]*$/i,'').trim();
  if(body.length&&n===1)throw Error('count');
  if(!topic||/^(?:انشئ|انشي|اعمل|صمم|create|make|build)\s*(عرض|a presentation)/i.test(norm(topic)))throw Error('topic');
  const name=topic.slice(0,64),pack=topics.find(x=>x[0].test(norm(name)))?.[arab?1:2];
  const base=Story.draft([{text:name}]).slides[0].scene;
  const intro=[name,body.length?l('A guided overview','جولة في أبرز المحاور'):pack?pack[0][1]:l('What question should this presentation answer?','ما السؤال الذي نريد الإجابة عنه في هذا العرض؟'),pack?.[0][2]??base];
  const outline=arab?[
   ['الفكرة الأساسية','كيف تشرح «'+name+'» لشخص يسمع عنه لأول مرة؟'],['لماذا يهمّنا؟','من يتأثر بهذا الموضوع، وكيف ينعكس على حياته اليومية؟'],['كيف يعمل؟','تتبّع الخطوات من نقطة البداية حتى النتيجة.'],['مثال تطبيقي','اختر حالة من واقعك واشرح كيف تتغير النتيجة عند تغيير أحد العوامل.'],['التحديات','ما أبرز عائق؟ وما البدائل المتاحة لتجاوزه؟'],['الخطوة التالية','ما الإجراء الأول الذي يمكن تنفيذه؟ وكيف نقيس أثره؟']
  ]:[['The idea','How would you explain '+name+' to a newcomer?'],['Why it matters','Who is affected and how?'],['How it works','Follow the steps from input to outcome.'],['Example','What changes if you change one factor?'],['Challenges','What is the main obstacle and how could it be addressed?'],['Next steps','What action can we take and how will we measure its effect?']];
  const slides=Array.from({length:n},(_,i)=>{
   let row=i===0?intro:null;
   if(i&&body.length){
    const per=Math.max(1,n-1),chunk=body.slice(Math.floor((i-1)*body.length/per),Math.floor(i*body.length/per)).join(' ');
    if(chunk){const parts=chunk.split(/\s*[:：|]\s*/);row=parts.length>1?[parts.shift(),parts.join(' · ')]:[chunk.slice(0,50),chunk.slice(50)];row[3]=chunk}
   }
   if(!row&&pack&&!body.length)row=pack[i===n-1&&n>=4?pack.length-1:i<pack.length-1?i:-1];
   if(!row)row=outline[i===n-1?5:(i-1)%5];
   const [title,desc,scene,notes]=row;
   const cue=Crew.interpret(Story.draft([{text:title+' '+desc}]).slides[0],i);
   return {...cue,...style(q),scene:scene??(cue.scene===9?base:cue.scene),title:title.slice(0,90),body:desc.slice(0,260),notes:(notes||desc).slice(0,4000),align:arab?'right':'left',label:(name.slice(0,33)+' · '+(i+1)+'/'+n),transition:i?'smart':'intro'};
  });
  return {deck:Model.validate({version:1,name,slides}),index:0,kind:body.length?'text':pack&&n<=6?'ready':'outline'};
 }
 function run(raw,deck,index){
  raw=raw.trim();const x=norm(raw);
  if(/^(?:تراجع|undo)$/.test(x))return {kind:'undo'};
  if(/^(?:ابدأ العرض|ابدا العرض|شغل العرض|اعرض|present|play)$/.test(x))return {kind:'play'};
  if(/^(?:صدر الفيديو|تصدير فيديو|export video)$/.test(x))return {kind:'video'};
  if(raw.startsWith('{')){const parsed=JSON.parse(raw);return {deck:Model.validate({version:1,...parsed}),index:0,kind:'text'}}
  if(/^(?:انشئ|انشي|انشا|اعمل|اصنع|جهز|اكتب|صمم|سوي|اريد|ابغى|عرض|create|make|build|generate|presentation)/.test(x)&&!/^اكتب (?:عنوان|نص)/.test(x)||raw.includes('\n'))return create(raw);
  const a=deck.slides.map(s=>({...s})),all=/كل الشرائح|جميع الشرائح|العرض كله|all slides/.test(x);
  const num=x.match(/(?:الشريح[ةه]|شريح[ةه]|slide|سلايد)\s*(?:رقم\s*)?(\d+)/);
  const order=ordinal.findIndex(w=>x.includes(w));
  const i=num?Number(num[1])-1:/الاخير[ةه]|last slide/.test(x)?a.length-1:order>=0?order:index;
  if(i<0||i>=a.length)throw Error('index');
  const save=(idx,kind='edit')=>({deck:Model.validate({...deck,slides:a}),index:idx,kind});
  if(/^(?:انتقل|اذهب|افتح|go to)/.test(x))return {kind:'go',index:i};
  if(/^(?:اضف|ادرج|add|insert)/.test(x)){
   const title=raw.replace(/^.*?(?:شريح[ةه]|سلايد|slide)\s*(?:بعنوان|عن|حول|called|about|titled|:)?\s*/i,'').trim();
   if(!title||title===raw||a.length>=100)throw Error('topic');
   const slide=Model.validate(Story.draft([{text:title}])).slides[0];
   slide.title=title.slice(0,90);slide.body='';slide.notes='';slide.label='';slide.transition='smart';
   Model.change(a,()=>a.push(slide));return save(a.length-1);
  }
  if(/^(?:احذف|حذف|delete|remove)/.test(x)&&!all&&a.length>1&&/شريح|slide|سلايد/.test(x)){
   Model.change(a,()=>a.splice(i,1));return save(Math.min(i,a.length-1));
  }
  if(/^(?:كرر|انسخ|duplicate)/.test(x)&&a.length<100){Model.change(a,()=>a.splice(i+1,0,{...a[i]}));return save(i+1)}
  const move=x.match(/(?:الى|to)\s*(?:الشريحة\s*)?(\d+)$/);
  if(/^(?:انقل|move)/.test(x)&&move){Model.reorder(a,i,+move[1]-1);return save(+move[1]-1)}
  let patch=style(raw);
  const text=raw.match(/[:：]\s*(.+)$/)||raw.match(/\s(?:إلى|الى|to)\s+(.+)$/i);
  if(text&&/عنوان|title|النص|نص الشريحة|body|المقدم|speaker/.test(x.split(/:| الى | to /)[0])){
   const k=/عنوان|title/.test(x.split(/:| الى | to /)[0])?'title':/المقدم|speaker/.test(x)?'speaker':'body';
   patch={[k]:text[1].trim()};
  }else if(/خلفي|مشهد|background|scene/.test(x)){
   const found=[/زحل|saturn/,/مريخ|mars/,/نبتون|neptune/,/قمر|moon/,/شمس|sun/,/اورانوس|uranus/,/غسق|dusk/,/حبر|ink/,/تروس|gears/,/مدين|city/,/محمل|bearing/,/بحر|محيط|ocean/,/نسب|percent/].findIndex(r=>r.test(x));
   if(found>=0)patch.scene=found;
  }
  const short=/اختصر|لخص|shorten/.test(x);
  if(!short&&!Object.keys(patch).length)throw Error('unknown');
  for(const s of all?a:[a[i]]){
   if(short){
    const k=s.body?'body':'title',words=s[k].split(/\s+/);
    if(words.length>1)s[k]=words.slice(0,Math.ceil(words.length*.6)).join(' ').replace(/[،.]+$/,'')+'…';
   }else Object.assign(s,patch);
  }
  return save(i);
 }
 return {run,create};
})();

function initCommands(){
 const form=$('commands'),input=$('commandText'),status=$('commandStatus'),submit=$('commandRun');
 const l=(en,arabic)=>ar?arabic:en;
 const show=(text,error=false)=>{status.textContent=text;status.style.color=error?'#ffb8a8':'#b8edd5'};
 const samples=[
 ['Create a presentation about solar energy with 6 slides','أنشئ عرضًا عن الطاقة الشمسية من ٦ شرائح'],
 ['Change title of slide 2 to Energy storage','غيّر عنوان الشريحة الثانية إلى تخزين الطاقة'],
 ['Set background of slide 2 to ocean at night','غيّر خلفية الشريحة ٢ إلى بحر ليلي'],
 ['Shorten slide 2','اختصر الشريحة الثانية'],
 ['Set all slides to 8 seconds','اجعل مدة كل الشرائح ٨ ثوانٍ'],
 ['Add a slide titled Questions','أضف شريحة بعنوان أسئلة'],
 ['Create a deck about my project\nGoal: Reduce waiting time\nMethod: Simpler forms\nNext step: Test the new process','أنشئ عرضًا عن مشروعي\nالهدف: تقليل وقت الانتظار\nالطريقة: تبسيط النماذج\nالخطوة التالية: اختبار الإجراء الجديد']
 ];
 function refresh(){
  $('searchDeck').textContent=l('Search & create','ابحث وأنشئ');input.placeholder=samples[0][+ar];input.setAttribute('aria-label',l('Presentation command','أمر إنشاء العرض أو تعديله'));
  $('previousDeck').textContent=l('Previous deck','العرض السابق');submit.textContent=l('Run','نفّذ');$('commandHelp').textContent=l('Examples','أمثلة');
  $('commandUndo').textContent=l('Undo','تراجع');
  $('commandHint').textContent=l('Search shares the topic with Wikipedia & Commons. Run stays local.','البحث يرسل الموضوع لويكيبيديا وكومنز. «نفّذ» محلي.');
  const list=$('commandList');list.replaceChildren();
  for(const pair of samples){
   const b=document.createElement('button');b.type='button';b.textContent=pair[+ar].split('\n')[0]+(pair[+ar].includes('\n')?' +':'');
   b.onclick=()=>{input.value=pair[+ar];input.rows=input.value.includes('\n')?4:2;list.hidden=true;input.focus()};list.append(b);
  }
 }
 refresh();$('lang').addEventListener('click',refresh);
 $('commandHelp').onclick=()=>{$('commandList').hidden=!$('commandList').hidden};
 $('commandUndo').onclick=()=>{if(historyList.length){$('undo').click();show(l('Reverted','تم التراجع'))}};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.value.trim()&&e.target.rows===2&&matchMedia('(pointer:fine)').matches){e.preventDefault();form.requestSubmit()}};
 input.oninput=()=>input.rows=input.value.includes('\n')?4:2;
 async function generate(raw){
  if(!globalThis.LanguageModel||await globalThis.LanguageModel.availability()!=='available')return null;
  const session=await globalThis.LanguageModel.create();
  try{
   const answer=await session.prompt('Write a complete presentation matching the language, slide count and topic of this request. Use only supplied facts or stable general knowledge. Never invent statistics or citations. Return only JSON {"name":"max 64 characters","slides":[{"title":"max 90 characters","body":"max 260 characters"}]}. Request: '+JSON.stringify(raw));
   const data=JSON.parse(answer.replace(/^\x60\x60\x60(json)?\s*|\s*\x60\x60\x60$/g,''));
   const wanted=latinDigits(raw).match(/(\d+)\s*(?:شرائح|شريحة|slides?)/i);
   if(wanted&&+wanted[1]!==data.slides.length)return null;
   const slides=data.slides.map(({title,body},i)=>{
    if(!title?.trim()||!body?.trim())throw Error();
    return {...Crew.interpret(Story.draft([{text:title+' '+body}]).slides[0],i),title,body,transition:i?'smart':'intro'};
   });
   return Model.validate({version:1,name:data.name,slides});
  }finally{session.destroy()}
 }
 function latinDigits(v){return v.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))}
 form.onsubmit=async e=>{
  e.preventDefault();const raw=input.value.trim();if(!raw||submit.disabled)return;
  $('commandList').hidden=true;
  try{
   let result;
   if(e.submitter===$('searchDeck')){
    if(raw.includes('\n')||raw.startsWith('{'))return show(l('Enter just a public topic or one command.','أدخل موضوعًا عامًا أو أمرًا من سطر واحد فقط.'),true);
    const req=Commands.create(raw).deck,before=snapshot();
    submit.disabled=$('searchDeck').disabled=true;
    show(l('Searching Wikipedia… ','أبحث في ويكيبيديا… ')+req.name);
    let r;
    try{r=await research(req,title=>show(title+l(' · Finding images…',' · أبحث عن الصور…')))}
    catch{return show(l('No article available. Try a different topic or paste text below your command and use Run.','تعذّر جلب المقال. جرّب موضوعًا آخر أو الصق النص أسفل الأمر واختر «نفّذ».'),true)}
    if(snapshot()!==before||raw!==input.value.trim())return show(l('Project changed. Retry.','تغيّر المشروع، أعد البحث.'),true);
    result={...r,kind:'online',index:0};
   }else result=Commands.run(raw,deck,index);
   if(result.kind==='undo')return $('commandUndo').click();
   if(result.kind==='go'){selectSlide(result.index);show(t('slide')+' '+(index+1));return}
   if(result.kind==='play'){selectSlide(0);start(false);return}
   if(result.kind==='video'){movie();return}
   if(result.kind==='outline'&&globalThis.LanguageModel){
    submit.disabled=true;const before=snapshot();show(l('Checking local model…','جارٍ فحص النموذج المحلي…'));
    const generated=await generate(raw).catch(()=>null);
    if(snapshot()!==before||raw!==input.value.trim())return show(l('Project changed. Run again.','تغيّر المشروع، أعد تنفيذ الأمر.'),true);
    if(generated){result.deck=generated;result.kind='ai'}
   }
   if(result.kind!=='edit'&&JSON.stringify(deck)!==JSON.stringify(Model.sample())){
    try{localStorage.setItem('arabic3d:previous',Model.portable(deck));$('previousDeck').hidden=false}
    catch{if(!confirm(l('Cannot back up this deck. Replace it?','تعذّر حفظ نسخة احتياطية. هل تريد استبدال العرض؟')))return}
   }
   action(()=>{deck=result.deck;index=result.index;tab(false)});
   input.value='';input.rows=2;
   show(result.kind==='edit'?l('Updated slide ','تم التعديل · شريحة ')+(index+1):deck.slides.length+' · '+({
    online:result.count+l(' content slides + credits · ',' شرائح محتوى + صفحة مصادر · ')+result.pics+l(' images · Check relevance and credits',' صور · راجع تطابقها مع النص'),
    ready:l('Slides from local content','شرائح من محتوى محلي'),text:l('Slides from your notes','شرائح من نصك'),
    ai:l('Local AI draft · review facts','مسودة بالذكاء المحلي · راجع الحقائق'),
    outline:l('Outline only · paste source text for details','مخطط مبدئي · أضف نصّك تحت الأمر لتعبئة المحتوى')
   })[result.kind]);
  }catch(err){
   show(({count:l('Choose 1–100 slides.','اختر من شريحة واحدة إلى ١٠٠.'),index:l('Slide not found.','رقم الشريحة غير موجود.'),topic:l('Specify a topic after “about”.','اكتب الموضوع بعد كلمة «عن».'),seconds:l('Choose 2–180 seconds.','اختر مدة من ثانيتين إلى ١٨٠ ثانية.')})[err.message]||l('Try an example or a shorter command.','لم أفهم الأمر. اختر مثالًا أو جرّب أمرًا أقصر.'),true);
  }finally{submit.disabled=$('searchDeck').disabled=false}
 };
 const prior=$('previousDeck');
 try{prior.hidden=!localStorage.getItem('arabic3d:previous')}catch{}
 prior.onclick=()=>{try{load(Model.validate(JSON.parse(localStorage.getItem('arabic3d:previous'))))}catch{toast('error')}};
}

