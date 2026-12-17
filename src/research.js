// Only the explicit online action sends the topic. No HTML from results enters the DOM.
async function wiki(host,params,signal){
 const url='https://'+host+'/w/api.php?'+new URLSearchParams({origin:'*',format:'json',formatversion:2,action:'query',...params});
 const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!res.ok)throw Error('network');
 const data=await res.json();
 if(data.parse)return data.parse;
 if(!data.query)throw Error('empty');
 return data.query.pages||[];
}
function passages(text,title){
 const list=[],more=[];
 let heading=title;
 for(let line of text.split('\n')){
  line=line.trim();
  if(/^==/.test(line)){heading=line.replace(/^=+|=+$/g,'').trim();continue}
  if(line.length<45||/مراجع|وصلات خارجية|انظر أيضا|references|external links|see also/i.test(heading))continue;
  let chunk='';
  for(const sentence of line.split(/(?<=[.!؟?])\s+/)){
   if(chunk.length+sentence.length>232)break;
   chunk+=(chunk?' ':'')+sentence;
  }
  if(!chunk)chunk=line.slice(0,225).replace(/\s+\S*$/,'')+'…';
  const row={title:heading.slice(0,78),body:chunk};
  if(!list.some(x=>x.title===row.title))list.push(row);else more.push(row);
 }
 return list.concat(more);
}
async function picture(blob){
 if(blob.size>12000000||!/^image\/(png|jpeg|webp)$/.test(blob.type))throw Error('image');
 const img=new Image(),url=URL.createObjectURL(blob);
 try{
  img.src=url;await img.decode();
  const c=document.createElement('canvas'),scale=Math.min(1,1000/Math.max(img.width,img.height));
  c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale);
  const png=blob.type==='image/png';
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const aspect=c.width/c.height;
  return {type:'image',data:png?c.toDataURL():c.toDataURL('image/jpeg',.8),w:Math.max(2,Math.min(43,42*aspect)),h:Math.max(2,Math.min(75,76.44/aspect))};
 }finally{URL.revokeObjectURL(url)}
}
async function photos(topic,article,limit,signal){
 const result=[];
 const titles=(article.images||[]).map(a=>'File:'+a.title.slice(a.title.indexOf(':')+1)).filter(x=>/\.(jpe?g|webp|png)$/i.test(x)&&!/(logo|icon|wiki|flag|commons)/i.test(x)).slice(0,32);
 const query={generator:'search',gsrsearch:'intitle:"'+topic.replace(/"/g,'')+'" filetype:bitmap',gsrnamespace:6,gsrlimit:24};
 const get=opts=>wiki('commons.wikimedia.org',{...opts,prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:960,iiextmetadatafilter:'LicenseShortName|Artist|LicenseUrl'},signal);
 const pages=titles.length?await get({titles:titles.join('|')}):await get(query);
 const candidates=[];
 const rank=p=>titles.length?(titles.indexOf(p.title)+1||1000):p.index;
 for(const p of pages.sort((a,b)=>rank(a)-rank(b))){
  const info=p.imageinfo?.[0],meta=info?.extmetadata,license=meta?.LicenseShortName?.value;
  if(!/^(CC0|Public domain|CC BY(-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/.test(license||'')||!/^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(info.thumburl)||!Number.isInteger(p.pageid))continue;
  const author=(meta.Artist?.value||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(author.length>80||(!author&&license.startsWith('CC BY')))continue;
  const link=license.startsWith('CC BY')?(meta.LicenseUrl?.value||'https://creativecommons.org/licenses/'+(license.includes('SA')?'by-sa':'by')+'/'+license.slice(-3)+'/'):'';
  if(link&&(!/^https?:\/\/creativecommons\.org\/licenses\/by/.test(link)||link.length>66))continue;
  const title=p.title.slice(5).replace(/\.\w+$/,'');
  if(title.length+author.length>108)continue;
  candidates.push({url:info.thumburl,credit:[title,author,license,link,'https://commons.wikimedia.org/?curid='+p.pageid].filter(Boolean).join(' · ')});
 }
 for(let i=0;i<Math.min(limit+3,candidates.length)&&result.length<limit;i+=3){
  const group=await Promise.allSettled(candidates.slice(i,i+3).map(async item=>{
   const r=await fetch(item.url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
   if(!r.ok)throw Error('image');
   return {layer:await picture(await r.blob()),credit:item.credit};
  }));
  for(const p of group)if(p.status==='fulfilled'&&p.value.layer.data.length<370000&&result.length<limit)result.push(p.value);
 }
 return result;
}
async function research(request,progress){
 const name=request.name,arab=/[ء-ي]/.test(name),lang=arab?'ar':'en',host=lang+'.wikipedia.org',n=Math.min(12,request.slides.length);
 const l=(a,b)=>arab?b:a;
 const signal=AbortSignal.timeout(18000);
 const pages=await wiki(host,{generator:'search',gsrsearch:name,gsrnamespace:0,gsrlimit:4,prop:'extracts|langlinks',lllang:'en',explaintext:1,exintro:1,exlimit:4,exchars:1200},signal);
 const sorted=pages.sort((a,b)=>a.index-b.index),first=sorted.find(p=>p.extract?.length>=45&&Number.isInteger(p.pageid));
 if(!first)throw Error('empty');
 progress(first.title);

 const [full]=await wiki(host,{pageids:first.pageid,prop:'extracts|images',imlimit:50,explaintext:1,exsectionformat:'wiki'},signal).catch(()=>[]);
 const parsed=full?.images?.length?await wiki(host,{action:'parse',pageid:first.pageid,prop:'images|wikitext'},signal).catch(()=>null):null;
 const body=String(parsed?.wikitext||'').replaceAll('_',' ').toLowerCase();
 const ordered=(parsed?.images||[]).map(t=>t.replaceAll('_',' ')).filter(t=>body.includes(t.toLowerCase())).sort((a,b)=>body.indexOf(a.toLowerCase())-body.indexOf(b.toLowerCase()));
 const rows=passages(full?.extract||first.extract,first.title).slice(0,n);
 if(!rows.length)throw Error('empty');
 const sections=body.split(/\n\s*={2,}/);
 const sectionFor=row=>sections.find(t=>t.trimStart().split('=')[0].trim()===row.title.toLowerCase());
 const priority=rows.slice(1).flatMap(row=>ordered.filter(t=>sectionFor(row)?.includes(t.toLowerCase())));
 if(ordered.length)ordered.splice(0,ordered.length,...new Set([ordered[0],...priority,...ordered]));
 const article=ordered.length?{images:ordered.map(t=>({title:'File:'+t}))}:full||first;
 const term=first.langlinks?.[0]?.title||first.title;
 const pics=photos(term,article,Math.min(n,6),signal).catch(()=>[]);
 const images=await pics,slides=[],refs=[];
 if(images.length<Math.min(n,6)&&article.images?.length&&!signal.aborted){
  const extra=await photos(term,{},Math.min(n,6)-images.length,signal).catch(()=>[]);
  for(const pic of extra)if(!images.some(p=>p.credit===pic.credit))images.push(pic);
 }
 // Prefer pictures explicitly embedded in the matching section of the article.
 const source=body;
 const assigned=new Map(),pool=images.slice(0,rows.length);
 for(const [i,row] of rows.entries()){
  if(!i||!source)continue;
  const section=sectionFor(row);
  if(!section)continue;
  const match=pool.findIndex(p=>section.includes(p.credit.split(' · ')[0].toLowerCase()+'.'));
  if(match>=0)assigned.set(i,pool.splice(match,1)[0]);
 }
 const origin='https://'+host+'/?curid='+first.pageid;
 const attribution=l('Wikipedia contributors · Excerpts, shortened','مساهمو ويكيبيديا · مقتطفات مختصرة')+'\n'+origin+'\nCC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/';
 for(const [i,row] of rows.entries()){
  // Unmatched pictures belong in the overview, not on a technical slide.
  const group=i===0?pool:assigned.has(i)?[assigned.get(i)]:[];
  const right=arab!==(i%2===1),art=[],credits=[];
  const cols=group.length>2?2:1,lines=Math.ceil(group.length/cols);
  for(const [j,image] of group.entries()){
   const a=image.layer,scale=Math.min(1,(45/cols-2)/a.w,(79/lines-3)/a.h);
   const x=(right?26:74)+(j%cols-(cols-1)/2)*45/cols,y=50+(Math.floor(j/cols)-(lines-1)/2)*79/lines;
   art.push({...a,x,y,w:Math.max(2,a.w*scale),h:Math.max(2,a.h*scale)});
   credits.push(image.credit);
   refs.push({title:l('Slide','شريحة')+' '+(i+1)+(group.length>1?' / '+(j+1):''),body:image.credit});
  }
  slides.push({...row,label:(first.title.slice(0,30)+' · '+(i+1)+'/'+rows.length),scene:7,transition:i?'wipe':'intro',size:.72,align:art.length?(right?'right':'left'):'center',notes:[attribution,...credits].join('\n'),layers:art,seconds:14});
 }
 // Keep attribution visible in offline players and video, even without notes.
 const layers=[];
 function line(text,y,h,color='#ffffff'){
  layers.push({type:'text',text,x:50,y,w:91,h,color});
 }
 line(l('Sources','المصادر')+'  ·  '+first.title.slice(0,45),7,6,'#85ede1');
 line(attribution.split('\n')[0]+' · '+origin,14,4);
 line(attribution.split('\n')[2],19,3.8,'#bbcedd');
 for(const [i,r] of refs.entries()){
  const parts=r.body.split(' · '),cut=parts.findIndex(x=>/^https?:/.test(x));
  line(r.title+'  ·  '+parts.slice(0,cut).join(' · '),27+i*12,4);
  line(parts.slice(cut).join('   '),32+i*12,3.7,'#bbcedd');
 }
 slides.push({title:'',scene:7,layers,notes:attribution+'\n'+refs.map(r=>r.body).join('\n'),seconds:12});
 return {deck:Model.validate({version:1,name,slides}),count:rows.length,pics:refs.length};
}
