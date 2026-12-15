// Illustrative tooth outlines. Not for machining.
function wheel(n,accent){
  const pitch=7*n, root=pitch-16, step=2*Math.PI/n;
  const path=[];
  for(let i=0;i<n;i++){
    for(const [u,r] of [[-.5,root],[-.335,root],[-.225,pitch],[-.14,pitch+13],[.14,pitch+13],[.225,pitch],[.335,root]]){
      path.push([Math.cos((i+u)*step),Math.sin((i+u)*step)].map(x=>(r*x).toFixed(2)).join(' '));
    }
  }
  const count=n===32?8:6;
  const slots=Array.from({length:count},(_,i)=>
    '<g transform="rotate('+360*i/count+')"><circle cx="'+pitch*.61+'" r="'+pitch*.158+'" fill="#071521" stroke="#79909e" stroke-width="2"/><circle cx="'+pitch*.61+'" r="'+pitch*.138+'" fill="#07121d" stroke="#223544" stroke-width="3"/><circle cx="'+pitch*.34+'" r="4" fill="#17232f" stroke="#8ba6b7"/></g>').join('');
  return '<g data-wheel="'+n+'"><path d="M'+path.join(' L')+'Z" fill="url(#metal)" stroke="#d3e6ee" stroke-width="1.7" stroke-linejoin="round"/>'+
    '<circle r="'+(root-7)+'" fill="url(#steel)" stroke="#112335" stroke-width="5"/>'+
    '<circle r="'+(root-13)+'" fill="none" stroke="'+accent+'" stroke-width="2.5"/>'+slots+
    '<circle r="'+pitch*.27+'" fill="url(#metal)" stroke="#c6d6e0" stroke-width="1.5"/>'+
    '<circle r="'+pitch*.17+'" fill="#071422" stroke="#112237" stroke-width="5"/>'+
    '<circle r="'+pitch*.15+'" fill="none" stroke="'+accent+'" stroke-width="2"/>'+
    '<path d="M'+(root-32)+' -12l19 12-19 12Z" fill="'+accent+'"/></g>';
}
module.exports=()=>`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" fill="none" stroke="none" aria-hidden="true">
<defs>
<radialGradient id="navy" cx=".2" cy=".53" r=".73"><stop stop-color="#11364b"/><stop offset=".52" stop-color="#091a2b"/><stop offset="1" stop-color="#060f1b"/></radialGradient>
<linearGradient id="metal" x1="0" x2=".77" y1="0" y2="1"><stop stop-color="#f8ffff"/><stop offset=".3" stop-color="#95b5c8"/><stop offset=".54" stop-color="#f9fefe"/><stop offset=".72" stop-color="#70869b"/><stop offset="1" stop-color="#b3d2e6"/></linearGradient>
<linearGradient id="steel" x1=".8" x2=".25" y1="0" y2="1"><stop stop-color="#0f2432"/><stop offset=".34" stop-color="#5a798e"/><stop offset=".58" stop-color="#263d52"/><stop offset=".9" stop-color="#577180"/><stop offset="1" stop-color="#b5c6cf"/></linearGradient>
<pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="#93d9ef" stroke-opacity=".14" fill="none"/></pattern>
</defs>
<rect width="1600" height="900" fill="url(#navy)"/><rect width="1600" height="900" fill="url(#grid)"/>
<g data-machine=""><g transform="translate(333 534) rotate(-30)">
  <g fill="none" stroke="#61c9df" stroke-opacity=".5">
    <circle r="271" stroke-dasharray="2 7" stroke-width="8"/><circle r="287"/>
    <circle cx="336" r="151" stroke-dasharray="2 7" stroke-width="6"/><circle cx="336" r="163"/>
    <path d="M-358 0H547M0 -340V345M336 -235V245" stroke-dasharray="12 9"/>
  </g>
  <g fill="none" stroke-width="4" stroke-linecap="round">
    <path d="M-287 0A287 287 0 0 1 0 -287" stroke="#6cf5ed"/>
    <path d="M336 -163A163 163 0 0 1 499 0" stroke="#ffbc66"/>
  </g>
  ${wheel(32,'#6cf5ed')}
  <g transform="translate(336 0) rotate(11.25)">${wheel(16,'#ffbc66')}</g>
</g></g></svg>`;
