// The same stage runs in the editor and standalone player. No GPU is required for static playback.
function createStage(root, vertex, fragment, posters){
  const canvas=root.querySelector('canvas'), poster=root.querySelector('img');
  const copy=root.querySelector('.copy'), [label,title,body]=copy.children;
  const gears=root.querySelector('.mechanism'), wheels=gears.querySelectorAll('[data-wheel]');
  const machine=gears.querySelector('[data-machine]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, uniforms={}, slide, playing=!reduced.matches;
  let origin=0,prior=null,t=0, last=0, frame, x=0, y=0, tx=0, ty=0, dirty=true;
  function setup(){
    try{
      gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
      if(!gl) return;
      program=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const s=gl.createShader(type);
        gl.shaderSource(s,source);
        gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const a=gl.getAttribLocation(program,'position');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      for(const k of ['time','mirror','resolution','tilt','kind','zoom']) uniforms[k]=gl.getUniformLocation(program,k);
    }catch(err){console.warn('Using stills',err);gl=null}
  }
  setup();
  // A second canvas is necessary if an existing GL context is lost.
  const sky=document.createElement('canvas');
  sky.hidden=true;sky.setAttribute('aria-hidden','true');
  canvas.after(sky);
  const ctx=sky.getContext('2d');
  const stars=Array.from({length:380},(_,i)=>{
    const unit=k=>Math.abs(Math.sin(i*k+1)*1e4)%1;
    return [unit(2.64)-.5,unit(4.12)-.5,unit(.54),unit(3.56)];
  });
  function backdrop(){
    const w=sky.width,h=sky.height;
    ctx.clearRect(0,0,w,h);
    if(slide.scene>5)return;
    ctx.fillStyle='#fff8ff';
    for(const [u,v,z,phase] of stars){
      const depth=.46+(z+1-(t*.018)%1)%1;
      const a=(u-x*.019)/depth+.5, b=(v-y*.029)/depth+.5;
      if(a<0||a>1||b<0||b>1)continue;
      const px=slide.align==='left'?1-a:a;
      const dist=Math.hypot((px-.283)*1.778,b-.49);
      if(dist<.31*slide.zoom)continue;
      ctx.globalAlpha=Math.max(0,Math.min(1,(depth-.46)*5,(1.46-depth)*6))*(.42+.29*Math.sin(phase*12+t*1.5));
      ctx.beginPath();ctx.arc(a*w,b*h,(.00025+.00057*phase)*w/depth,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function resize(){
    let w=Math.min(1920,Math.max(16,Math.round(root.clientWidth*devicePixelRatio/16)*16));
    if(canvas.width!==w){sky.width=canvas.width=w;sky.height=canvas.height=w*9/16;dirty=true}
    fit();wake();
  }
  function fit(){if(slide)fitSlide(copy,root)}
  function wake(){
    if(!frame && slide && (gl||ctx||slide.scene===8) && !document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!slide)return;
    const moving=playing && slide.speed>0 && (slide.scene<6 || slide.scene>=8);
    if(!dirty && !moving)return;
    if(!dirty && now-last<32){wake();return}
    if(moving){
      t+=Math.min(.08,(now-last)/1000)*slide.speed;
      x+=(tx-x)*.085;y+=(ty-y)*.085;
    }
    last=now;dirty=false;
    if(slide.scene>=9){
      sky.hidden=false;canvas.hidden=true;world(ctx,slide,t,t-origin,prior);
      if(moving)wake();
      return;
    }
    if(slide.scene===8){
      gearAngles(t).forEach((angle,i)=>wheels[i].setAttribute('transform','rotate('+angle+')'));
      if(moving)wake();
      return;
    }
    sky.hidden=!!gl;
    if(!gl){
      backdrop();
      if(moving)wake();
      return;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
    gl.uniform1f(uniforms.time,t);
    gl.uniform1f(uniforms.mirror,slide.align==='left'?-1:1);
    gl.uniform1f(uniforms.zoom,slide.zoom);
    gl.uniform1i(uniforms.kind,slide.scene);
    gl.uniform2f(uniforms.tilt,x,y);
    gl.drawArrays(gl.TRIANGLES,0,3);
    canvas.hidden=false;
    if(moving)wake();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;canvas.hidden=true;dirty=true;wake()});
  canvas.addEventListener('webglcontextrestored',()=>{setup();dirty=true;wake()});
  root.addEventListener('pointermove',e=>{
    const r=root.getBoundingClientRect();
    tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;
  });
  root.addEventListener('pointerleave',()=>{tx=ty=0});
  new ResizeObserver(resize).observe(root);
  document.addEventListener('visibilitychange',wake);
  document.fonts.addEventListener('loadingdone',fit);
  function show(s,animate=false){
    const keep=slide?.scene===s.scene&&s.transition==='smart';
    if(animate){prior=keep?shotPose(slide,t-origin,prior):null;origin=keep?t:0}
    else{prior=null;origin=t}
    slide=s;showArt(root,s);
    root.dataset.align=s.align;
    gears.hidden=s.scene!==8;
    poster.hidden=!gears.hidden;
    if(s.scene===8){
      sky.hidden=canvas.hidden=true;
      gears.style.transform=s.align==='left'?'scaleX(-1)':'';
      machine.setAttribute('transform','translate(405 460) scale('+s.zoom+') translate(-405 -460)');
    }else poster.src=posters[s.scene];
    poster.style.transform='scaleX('+(s.align==='left'?-1:1)+') scale('+Math.max(1,s.zoom)+')';
    poster.style.transformOrigin=s.align==='left'?'50% 50%':'28% 50%';
    for(const [el,key] of [[label,'label'],[title,'title'],[body,'body']]){
      writeText(el,s[key]);
    }
    title.style.fontFamily='Inter,'+s.font+',sans-serif';
    title.style.fontSize=(s.size*9.4)+'em';
    title.style.color=s.color;
    fit();
    if(animate){
      if(!keep)x=y=tx=ty=t=0;
      if(!reduced.matches && s.transition!=='cut'){
        const rise=s.transition==='rise';
        copy.getAnimations().forEach(a=>a.cancel());
        copy.animate([{opacity:0,translate:rise?'0 12%':'0 0'},{opacity:1,translate:'0 0'}],{duration:560,easing:'ease-out'});
        if(s.transition==='intro')root.animate([{clipPath:'inset(49% 0)'},{clipPath:'inset(0)'}],{duration:1300});
        else if(s.transition==='wipe')root.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:700});
        else if(!keep)root.animate([{opacity:.38},{opacity:1}],{duration:350});
      }
    }
    dirty=true;wake();
  }
  resize();
  return {show,fit,resize,toggle(){playing=!playing;wake()},get playing(){return playing},get live(){return !!(gl||ctx||slide?.scene===8)},get gpu(){return !!gl}};
}
