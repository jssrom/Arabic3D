precision highp float;
uniform vec2 resolution;
uniform float time, zoom, mirror;
uniform int kind;
uniform vec2 tilt;
const vec3 white=vec3(1.);
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
  float a=0.;
  float w=.5;
  for(int i=0;i<6;i++){
    a+=w*noise(p);
    p=mat2(1.6,-1.25,1.25,1.6)*p+4.5;
    w*=.5;
  }
  return a;
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float stars(vec2 uv,float scale){
  vec2 p=uv*scale;
  vec2 i=floor(p);
  float k=hash(i);
  vec2 d=fract(p)-.1-.8*vec2(hash(i+9.),hash(i-9.));
  float star=exp(-dot(d,d)*650.)+.05*exp(-length(d)*10.);
  return star*smoothstep(.76,1.,k)*(.7+.3*sin(time*2.+k*1024.));
}
// Ray and depth are in camera space. An inclined plane intersects the rings.
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  if(mirror<0.)uv.x=1.-uv.x;
  vec2 p=(uv-vec2(.283,.508))*vec2(1.777778,1.);
  vec3 hue=vec3(.53,.32,.89);
  if(kind==1)hue=vec3(.92,.32,.12);
  if(kind==2)hue=vec3(.15,.48,1.);
  if(kind==3)hue=vec3(.42,.59,.76);
  if(kind==4)hue=vec3(1.,.46,.12);
  if(kind==5)hue=vec3(.17,.74,.74);
  vec2 sk=p+tilt*.025;
  float sky=fbm(sk*3.8+vec2(10.,2.));
  float mist=fbm(sk*7.+sky*2.);
  float haze=exp(-abs(sk.y-.45*sk.x+.3*sky-.18)*5.);
  vec3 col=vec3(.022,.022,.057)+hue*(.015+pow(mist,3.)*haze*.96+sky*.07);
  col+=vec3(.25,.33,.85)*pow(sky,4.)*.6;
  col+=vec3(.97,.78,1.)*(stars(sk,31.)+stars(sk+2.,67.)*.74+stars(sk+3.,111.)*.51);
  if(kind==6)col=vec3(.035,.028,.095)+hue*.53*exp(-2.8*length(sk+vec2(.36,.1)));
  if(kind==7)col=vec3(.055,.065,.093);
  if(kind<6){
    p=(p+tilt*.06+vec2(.006*sin(.28*time),.01*sin(.46*time)))/zoom;
    float rad=kind==0?.263:.297;
    vec2 q=rot(-.41-tilt.x*.16-.035*sin(time*.24))*p/rad;
    float d=length(q);
    vec3 ray=vec3(q,0.);
    float a=.285+tilt.y*.16+.06*sin(time*.33);
    vec3 axis=vec3(0.,cos(a),sin(a));
    vec3 light=normalize(vec3(-.58,.91,-.15+.21*sin(time*.17)));
    float sun=dot(normalize(q+vec2(.00001)),light.xy);
    vec3 rim=mix(hue,vec3(1.,.78,.59),float(kind==0)*smoothstep(.0,.85,sun));
    col+=rim*(.3*exp(-abs(d-1.)*6.)+.6*exp(-abs(d-1.)*68.))*(.3+.7*max(sun,0.));
    float z=sqrt(max(0.,1.-d*d));
    if(d<1.){
      vec3 n=vec3(q,z);
      float diff=dot(n,light);
      float v=dot(n,axis);
      float x=n.x*4.+n.z*.5+time*.26;
      vec2 s=vec2(x,v*7.);
      float bumps=fbm(s*1.5);
      float y=v+.018*bumps+.01*noise(s*4.);
      float bands=fbm(vec2(x*.25,y*19.))*.65+noise(vec2(x*.6,y*99.))*.25+noise(vec2(x,y*287.))*.1;
      vec3 mat=mix(vec3(.46,.28,.52),vec3(1.35,1.14,.83),smoothstep(.22,.78,bands+.055*sin(v*25.)));
      if(kind==1 || kind==3 || kind==4){
        float terrain=fbm(vec2(x,v*4.)*2.+bumps*3.)+.27*fbm(s*14.);
        if(kind==1)mat=mix(vec3(.33,.09,.067),vec3(1.39,.69,.35),smoothstep(.39,.93,terrain));
        if(kind==3)mat=vec3(.87,.89,.95)*smoothstep(.13,.95,terrain);
        if(kind==4)mat=mix(vec3(1.,.19,.03),vec3(1.6,1.35,.52),smoothstep(.35,1.,terrain));
      }
      if(kind==2)mat=mix(vec3(.07,.22,.79),vec3(.43,.86,1.4),bands);
      if(kind==5)mat=mix(vec3(.12,.54,.69),vec3(.68,1.2,1.1),bands);
      vec3 ambient=(mat*.25+hue*.35)*(.66-.47*z-.17*n.x);
      col=mat*pow(max(0.,diff+.17),.75)+ambient;
      if(kind==0){
        float t=-dot(n,axis)/dot(light,axis);
        float r=length(n+light*t);
        if(t>0. && r>1.32 && r<2.28)col*=.58;
      }
      col+=rim*pow(1.-z,3.)*(.48+max(sun,0.));
      if(kind==4)col=mat*(.82+.18*z);
    }
    if(kind==0){
      ray.z=-q.y/tan(a);
      float r=length(ray);
      if((d>=1. || ray.z>z) && r>1.12 && r<2.34){
        float opacity=smoothstep(1.12,1.47,r)*(1.-smoothstep(2.24,2.34,r));
        float grit=noise(vec2(r*440.,.25));
        float b=noise(vec2(r*30.,.1));
        opacity*=.55+.23*grit+.18*b;
        opacity*=.24+.76*smoothstep(.013,.035,abs(r-1.964));
        if(abs(r-2.174)<.013||abs(r-1.57)<.007)opacity*=.34;
        float sh=length(ray-light*max(0.,-dot(ray,light)));
        vec3 ring=mix(vec3(.58,.41,.71),vec3(1.26,1.08,.92),.42*b+.28*grit+.26);
        ring*=.2+.8*smoothstep(.89,1.12,sh);
        col=mix(col,ring,opacity);
      }
    }
    if(kind==0 || kind==4){
      vec2 flare=p-vec2(-.218,.145);
      if(kind==4)flare=p-vec2(-.245,.17);
      col+=vec3(1.,.69,.39)*(.54*exp(-length(flare)*12.)+1.35*exp(-length(flare)*85.)+.22*exp(-abs(flare.y)*420.-abs(flare.x)*6.));
    }
    col*=1.-.67*smoothstep(.47,.86,uv.x);
  }
  col+=(hash(gl_FragCoord.xy)-.5)*.022;
  gl_FragColor=vec4(col,1.);
}
