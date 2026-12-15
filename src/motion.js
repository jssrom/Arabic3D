// Angle in degrees. Relative speeds follow the 16-to-32 tooth ratio.
function gearAngles(time){return [time*30,-time*60]}
function fitSlide(copy,root){
  if(!root.clientWidth)return;
  copy.style.fontSize='1cqw';
  const fits=()=>copy.scrollHeight<=root.clientHeight*.82 && copy.scrollWidth<=copy.clientWidth+1;
  if(fits())return;
  let lo=.05,hi=1;
  for(let i=0;i<10;i++){
    const mid=(lo+hi)/2;
    copy.style.fontSize=mid+'cqw';
    if(fits())lo=mid;else hi=mid;
  }
  copy.style.fontSize=lo+'cqw';
}
// Isolate measurements without interpreting user-supplied HTML.
function writeText(element,value){
  element.replaceChildren();
  element.hidden=!value;
  if(!value)return;
  if(!/\p{Script=Arabic}/u.test(value)){element.textContent=value;return}
  const run=/[0-9]+(?:[.,:/-][0-9]+)*(?:[ \u00a0]+(?:rpm|mm|cm|kg|Hz|kW|km\/h|N·m|MPa|bar)\b|%)?/g;
  let offset=0;
  for(const match of value.matchAll(run)){
    element.append(value.slice(offset,match.index));
    const isolate=document.createElement('bdi');
    isolate.dir='ltr';isolate.textContent=match[0];element.append(isolate);
    offset=match.index+match[0].length;
  }
  element.append(value.slice(offset));
}
