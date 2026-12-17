Object.assign(labels,{movie:['Video · 720/1080p','فيديو · 720/1080p']});
function movie(){
 const box=$('studio'),l=(a,b)=>ar?b:a;
 box.replaceChildren();
 function add(tag,text){const e=document.createElement(tag);box.append(e);if(text)e.textContent=text;return e}
 const plan=timeline(deck.slides);
 const type=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&['video/mp4','video/webm;codecs=vp8','video/webm'].find(k=>MediaRecorder.isTypeSupported(k));
 const format=type?.includes('mp4')?'MP4':'WebM';
 add('h3',type?format+' · 720/1080p · '+plan.time+'s':l('Recording unavailable','التسجيل غير متاح هنا'));
 add('p',l('Keep this window visible. Silent linear playback. Planets and gears use poster art. Notes and choices excluded.','أبقِ النافذة ظاهرة. الفيديو صامت ويعرض اللقطات بالترتيب. يستخدم صورًا للكواكب والتروس ويستبعد الملاحظات وخيارات الجمهور.'));
 const resolution=add('select');for(const h of [720,1080])resolution.add(new Option(h+'p',h));
 const canvas=add('canvas');canvas.width=1280;canvas.height=720;canvas.style.width='100%';
 const info=add('p'),start=add('button',l('Record','بدء التسجيل')),cancel=add('button',l('Close','إغلاق'));
 start.className='primary';start.disabled=!type;
 let recorder,stream,frame,url,disposed=false;
 const cleanup=()=>{cancelAnimationFrame(frame);if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(track=>track.stop());document.removeEventListener('visibilitychange',hidden)};
 function fail(){disposed=true;cleanup();info.textContent=l('Recording interrupted. Reopen and keep this tab visible.','توقّف التسجيل. أعد فتح النافذة وأبقِها ظاهرة.')}
 function hidden(){if(document.hidden)fail()}
 cancel.onclick=()=>box.close();
 box.addEventListener('close',()=>{disposed=true;cleanup();if(url)URL.revokeObjectURL(url)},{once:true});
 start.onclick=async()=>{
  start.disabled=resolution.disabled=true;canvas.height=+resolution.value;canvas.width=canvas.height*16/9;
  try{
   const images=[],parts=[],ctx=canvas.getContext('2d');
   images.art=await loadArt(deck.slides);
   await Promise.all([...new Set(deck.slides.map(s=>s.scene))].filter(i=>i<9).map(async i=>{
    const img=images[i]=new Image();img.src=POSTERS[i];await img.decode();
   }));
   await Promise.all(['bold 60px Kufi','30px Sans','bold 60px Inter'].map(f=>document.fonts.load(f)));
   if(disposed)return;
   renderShot(ctx,plan,0,images,world);
   stream=canvas.captureStream(24);
   recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3800000});
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   recorder.onerror=fail;
   recorder.onstop=()=>{
    if(disposed)return;
    if(!parts.length)return fail();
    url=URL.createObjectURL(new Blob(parts,{type}));
    const a=add('a',l('Save video','حفظ الفيديو')+' · '+format);
    a.href=url;a.download='Arabic3D.'+format.toLowerCase();a.style.color='#9beeff';start.hidden=true;
    info.textContent=l('Ready','جاهز');
   };
   document.addEventListener('visibilitychange',hidden);recorder.start(1000);
   const begin=performance.now();
   function step(){
    if(disposed)return;
    const t=(performance.now()-begin)/1000;
    if(t>=plan.time){cleanup();return}
    try{renderShot(ctx,plan,t,images,world);info.textContent=Math.floor(t)+' / '+plan.time+'s';frame=requestAnimationFrame(step)}catch{fail()}
   }
   step();
  }catch{fail()}
 };
 box.showModal();
}
