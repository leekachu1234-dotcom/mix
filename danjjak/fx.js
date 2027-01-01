// 이펙트 엔진: 모든 입자·궤적·바닥 문양은 태어날 때 한 번만 기록하고 움직임은 GPU가 계산한다.
import * as T from 'three';
import{Ground}from'./ground.js';
const _c=new T.Color(),KC=new Map();
/** cached linear HDR colour: K('#ff0',2) */
export const K=(h,b=1)=>{const k=h+b;let v=KC.get(k);if(!v){_c.set(h);KC.set(k,v=[_c.r*b,_c.g*b,_c.b*b])}return v};
const R=Math.random,TAU=Math.PI*2,rr=(a,b)=>a+(b-a)*R();
export const uni={uT:{value:0},uPx:{value:1},uVP:{value:new T.Vector2(1,1)},uDim:{value:1},uFlip:{value:null},uFk:{value:new T.Vector4(10,15,0,0)},uSkill:{value:null},uAtlas:{value:null},uGlyph:{value:null}};
const TNJS=`vec3 solid(vec3 c){return c/max(1.,max(c.r,max(c.g,c.b)));}
`;
const NOISE=`vec3 solid(vec3 c){return c/max(1.,max(c.r,max(c.g,c.b)));}
const vec3 INKC=vec3(.0232,.0103,.0159);
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
const END=`
#include <colorspace_fragment>
`;
const mat=(vs,fs,o={})=>new T.ShaderMaterial({uniforms:uni,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,...o});

class Pool{ // ring buffer of instances; `birth` lives at float 3
  constructor(geo,material,cap,vecs,order){
    this.cap=cap;this.st=vecs*4;this.a=new Float32Array(cap*this.st);for(let i=0;i<cap;i++)this.a[i*this.st+3]=-1e6;
    this.buf=new T.InstancedInterleavedBuffer(this.a,this.st,1);this.buf.setUsage(T.DynamicDrawUsage);
    this.geo0=geo;const g=this.geo=new T.InstancedBufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);
    for(let i=0;i<vecs;i++)g.setAttribute('a'+i,new T.InterleavedBufferAttribute(this.buf,4,i*4));
    g.instanceCount=cap;this.mesh=new T.Mesh(g,material);this.mesh.frustumCulled=false;this.mesh.renderOrder=order;this.mesh.visible=false;
    this.i=0;this.lo=1e9;this.hi=-1;this.end=-1;this.hiw=0;this.up=true;this.buf.onUpload(()=>{this.up=true})}
  next(until){const i=this.i;this.i=(i+1)%this.cap;if(i<this.lo)this.lo=i;if(i>this.hi)this.hi=i;if(i>=this.hiw)this.hiw=i+1;if(until>this.end)this.end=until;return i*this.st}
  flush(now){const m=this.mesh;m.visible=this.end>now;
    if(this.hi>=0){if(this.up){this.plo=this.lo;this.phi=this.hi}else{this.plo=Math.min(this.plo,this.lo);this.phi=Math.max(this.phi,this.hi)}this.up=false;this.buf.clearUpdateRanges();this.buf.addUpdateRange(this.plo*this.st,(this.phi-this.plo+1)*this.st);this.buf.needsUpdate=true;this.lo=1e9;this.hi=-1}
    if(!m.visible){this.i=0;this.hiw=0}else this.geo.instanceCount=this.hiw}
  // immediate-mode use (rewritten each frame)
  begin(){this.i=0;this.lo=1e9;this.hi=-1;this.end=-1}
  done(){const m=this.mesh,n=this.hi+1;m.visible=n>0;if(n){this.geo.instanceCount=n;this.buf.clearUpdateRanges();this.buf.addUpdateRange(0,n*this.st);this.buf.needsUpdate=true}}
  clear(){for(let i=0;i<this.cap;i++)this.a[i*this.st+3]=-1e6;this.i=0;this.end=-1;this.hiw=0;this.lo=1e9;this.hi=-1;this.mesh.visible=false}
}
const quad=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g};

/* ---------- billboards ---------- */
/** 카메라가 거의 수직이라 월드 높이는 화면에서 .24배로만 보인다. 땅(.36) 위의 높이를 늘려 튀고 떨어지는 폭을 되살린다 */
export const LIFT=1.5;const SW_=k=>`const float LIFT=${k.toFixed(2)};\n`;
const PV=`${SW_(LIFT)}attribute vec4 a0,a1,a2,a3,a4,a5;uniform float uT,uDim;varying vec2 vU;varying vec4 vC;varying float vAdd,vK3;
void main(){float t=uT-a0.w,L=a1.w;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}
float k=t/L,dr=a4.z;float q=dr>.01?(1.-exp(-dr*t))/dr:t;vec3 p=a0.xyz+a1.xyz*q;p.y+=.5*a4.w*t*t;
float mode=a5.w;if(a4.w<-.5&&p.y<.08)p.y=.08+abs(p.y-.08)*.28;p.y+=max(0.,p.y-.36)*LIFT;
float s=mix(a2.x,a2.y,1.-(1.-k)*(1.-k))*(mode>1.5&&mode<2.5?1.8:1.28);float r=a2.z+a2.w*t;vec2 c=position.xy;float cs=cos(r),sn=sin(r);vec4 mv;
if(mode<.5){c=mat2(cs,sn,-sn,cs)*c*s;mv=viewMatrix*vec4(p,1.);mv.xy+=c;}
else if(mode<1.5){c=mat2(cs,sn,-sn,cs)*c*s;mv=viewMatrix*vec4(p+vec3(c.x,0.,-c.y),1.);}
else if(mode<2.5){vec3 v=a1.xyz*exp(-dr*t);v.y+=a4.w*t;vec3 vv=(viewMatrix*vec4(v,0.)).xyz;vec2 d=normalize(vv.xy+vec2(1e-5));mv=viewMatrix*vec4(p,1.);mv.xy+=(vec2(d.y,-d.x)*c.x+d*c.y*a2.w)*s;}
else{mv=viewMatrix*vec4(p+vec3(0.,(c.y+1.)*s,0.),1.);mv.x+=c.x*s*(a4.x>199.?1.:.6);}
float al=smoothstep(0.,.07,k)*(1.-smoothstep(mode>2.5?.4:.55,1.,k));al*=mix(1.,uDim,smoothstep(.35,.8,s));if(a4.x>199.)al=smoothstep(0.,.03,k)*(1.-smoothstep(.8,1.,k));vC=vec4(mix(a3.rgb,a5.rgb,k),a3.a*al);vAdd=a4.y;
float id=a4.x,N=8.;vK3=0.;if(id>199.){id-=200.;N=4.;vK3=1.;}vU=(vec2(mod(id,N),floor(id/N))+vec2(position.x*.5+.5,.5-position.y*.5))/N;vU.y=1.-vU.y;
gl_Position=projectionMatrix*mv;if(mode<.5||mode>1.5)gl_Position.z-=.012*gl_Position.w*step(.0,1.);}`;
const PF=`uniform sampler2D uAtlas;vec3 solid(vec3 c){return c/max(1.,max(c.r,max(c.g,c.b)));}
const vec3 INKC=vec3(.0232,.0103,.0159);
uniform sampler2D uSkill;varying vec2 vU;varying vec4 vC;varying float vAdd,vK3;void main(){vec2 qx=dFdx(vU)*.75,qy=dFdy(vU)*.75;vec4 t=vK3>.5?textureGrad(uSkill,vU,qx,qy):textureGrad(uAtlas,vU,qx,qy);float a=t.a*vC.a;if(a<.003)discard;if(vAdd<-.5){float w=smoothstep(.86,.97,min(t.r,min(t.g,t.b)));gl_FragColor=vec4(mix(t.rgb*1.45*solid(vC.rgb),vec3(1.),w)*a,a);
#include <colorspace_fragment>
return;}gl_FragColor=vec4(t.rgb*solid(vC.rgb)*a,a);${END}}`;

/* ---------- hand-drawn flipbooks (art2d/fx2.py) ----------
   a0 xyz birth · a1 velocity life · a2 size0 size1 rot spin · a3 rgb alpha · a4 firstFrame frames mode gravity · a5 flipY loops drag tint */
const KV=`${SW_(LIFT)}attribute vec4 a0,a1,a2,a3,a4,a5;uniform float uT,uDim;uniform vec4 uFk;varying vec2 vU;varying vec4 vC;varying float vTi;
void main(){float t=uT-a0.w,L=a1.w;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}float k=t/L,dr=a5.z,q=dr>.01?(1.-exp(-dr*t))/dr:t;vec3 p=a0.xyz+a1.xyz*q;p.y+=.5*a4.w*t*t;float s=mix(a2.x,a2.y,1.-(1.-k)*(1.-k)),r=a2.z+a2.w*t,cs=cos(r),sn=sin(r),m=a4.z;if(a4.w<-.5&&p.y<.06)p.y=.06+abs(p.y-.06)*.3;if(m<.5||m>1.5)p.y+=max(0.,p.y-.36)*LIFT;
vec2 c=position.xy;c.y*=a5.x;vec4 mv;
if(m<.5){c=mat2(cs,sn,-sn,cs)*c*s;mv=viewMatrix*vec4(p,1.);mv.xy+=c;}else if(m<1.5){c=mat2(cs,sn,-sn,cs)*c*s;mv=viewMatrix*vec4(p+vec3(c.x,0.,-c.y),1.);}else{mv=viewMatrix*vec4(p,1.);mv.xy+=vec2(c.x*cs*s,(c.y+.96)*s);}
float f=min(floor(k*a4.y*a5.y),a4.y*a5.y-1.);f=a4.x+mod(f,a4.y);vU=(vec2(mod(f,uFk.x),floor(f/uFk.x))+vec2(position.x*.5+.5,.5-position.y*.5))/uFk.xy;vU.y=1.-vU.y;
vC=vec4(a3.rgb,a3.a*mix(1.,mix(.35,1.,uDim),smoothstep(.9,1.6,s)));vTi=a5.w;gl_Position=projectionMatrix*mv;if(m<.5||m>1.5)gl_Position.z-=.014*gl_Position.w;}`;
const KF=`uniform sampler2D uFlip;varying vec2 vU;varying vec4 vC;varying float vTi;${TNJS}void main(){vec4 t=textureGrad(uFlip,vU,dFdx(vU)*.75,dFdy(vU)*.75);float a=t.a*vC.a;if(a<.01)discard;vec3 c=t.rgb;if(vTi>.5){float w=smoothstep(.84,.96,c.g);c=mix(c*1.38*solid(vC.rgb),vec3(1.),w);}else c*=solid(vC.rgb);gl_FragColor=vec4(c*a,a);${END}}`;

/* ---------- ribbons: trail / laser / lightning ---------- */
const SEG=28,strip=()=>{const p=[],ix=[];for(let i=0;i<=SEG;i++)p.push(i/SEG,-1,0,i/SEG,1,0);for(let i=0;i<SEG;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
const BV=`${SW_(LIFT)}attribute vec4 a0,a1,a2,a3,a4;uniform float uT,uDim;varying vec2 vU;varying vec4 vC;varying float vM,vK,vS;${NOISE}
vec3 P(float s,float t){vec3 p=mix(a0.xyz,a1.xyz,s)+a4.xyz*4.*s*(1.-s);
if(a2.z>1.5){float f=floor(t*26.)+a2.w*17.;float e=smoothstep(0.,.08,s)*smoothstep(1.,.9,s);float L=length(a1.xyz-a0.xyz);
vec3 o=vec3(vn(vec2(s*L*1.5,f))-.5,0.,vn(vec2(s*L*1.5+40.,f+9.))-.5)+.12*vec3(vn(vec2(s*L*7.,f+3.))-.5,vn(vec2(s*L*7.,f+5.))-.5,vn(vec2(s*L*7.,f+7.))-.5);p+=o*e*a4.w;}
p.y+=max(0.,p.y-.36)*LIFT;return p;}
void main(){float t=uT-a0.w,L=a1.w;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}
float s=position.x,k=t/L,w=a2.x,fade=1.;vM=a2.z;w*=a2.z<.5?1.3:1.1;
if(a2.z<.5){float tt=a2.y,h=t/tt,len=a4.w;float s0=max(h-len,0.),s1=min(h,1.);if(s0>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float u=s;s=mix(s0,s1,u);w*=u*(.55+.45*u);fade=u;vU=vec2(u,position.y);}
else{vU=vec2(s,position.y);fade=a2.z<1.5?smoothstep(0.,.08,k)*(1.-smoothstep(.6,1.,k)):(1.-smoothstep(.45,1.,k));w*=a2.z<1.5?(.75+.25*sin(t*70.))*mix(1.25,.3,k*k):1.;}
vK=k;vS=a2.w+t;vec3 p=P(s,t),n=P(s+.015,t);vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(n,1.);vec2 d=normalize(b.xy-a.xy+vec2(1e-6));a.xy+=vec2(-d.y,d.x)*position.y*w;
fade*=mix(1.,mix(uDim,1.,.35),smoothstep(.05,.16,a2.x));vC=vec4(a3.rgb,a3.a*fade);gl_Position=projectionMatrix*a;gl_Position.z-=.015*gl_Position.w;}`;
const BF=`varying vec2 vU;varying vec4 vC;varying float vM,vK,vS;${NOISE}void main(){float d=min(abs(vU.y),1.);float g=pow(1.-d,1.6);float c=smoothstep(vM>1.5?.22:.42,0.,d);
if(vM>.5&&vM<1.5){g*=.75+.5*vn(vec2(vU.x*18.-vS*22.,vU.y*2.));c=smoothstep(.5,.1,d+.12*sin(vU.x*60.-vS*60.)*(1.-d));}
float wb=.12*vn(vec2(vU.x*9.-vS*14.,vU.y))*step(.5,vM);float q=d+wb;float e=fwidth(d)+.02;float wd=clamp(vC.a,0.,1.);float bd=.72*mix(.35,1.,wd);float ed=mix(.35,1.,wd);if(q>ed)discard;vec3 k=mix(INKC,solid(vC.rgb),smoothstep(bd+e,bd-e,q));k=mix(k,vec3(1.),smoothstep(.36*wd+e,.36*wd-e,q));float a=smoothstep(.02,.12,wd)*(vM>.5?.96:.92);gl_FragColor=vec4(k*a,a);${END}}`;

/* ---------- oriented shape quads (ground marks, slashes) ---------- */
const DV=`attribute vec4 a0,a1,a2,a3,a4,a5;uniform float uT,uDim;varying vec2 vU;varying vec4 vC;varying vec3 vC2;varying float vTy,vK,vA,vSd,vSz;
vec3 rq(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){float t=uT-a0.w,L=a2.z;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}float k=t/L;float e=1.-pow(1.-k,3.);float s=mix(a2.x,a2.y,e);
vec3 p=a0.xyz+a5.xyz*t+rq(vec3(position.xy*s,0.),a1);vU=position.xy;vSz=s;vC=a3;if(a2.w<18.5)vC.a*=mix(1.,uDim,smoothstep(.55,1.1,s));vC2=a4.rgb;vTy=a2.w;vK=k;vA=t;vSd=a4.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=a5.w*gl_Position.w;}`;
const DF=`varying vec2 vU;varying vec4 vC;varying vec3 vC2;varying float vTy,vK,vA,vSd,vSz;uniform float uT;${NOISE}
#define PI 3.14159265
float ring(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float ngon(vec2 p,float n,float R,float w){float a=atan(p.x,p.y),b=2.*PI/n;float d=cos(floor(.5+a/b)*b-a)*length(p);return smoothstep(w,0.,abs(d-R));}
vec2 vor(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 o=vec2(h21(n+g),h21(n+g+37.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
void main(){vec2 p=vU;float r=length(p),a=atan(p.y,p.x);float al=0.,add=.5;vec3 c=vC.rgb;float out1=1.-smoothstep(.6,1.,vK);int ty=int(vTy+.5);
if(r>1.42)discard;
if(ty==0){float w=mix(.22,.04,vK)*min(1.,1.5/vSz);al=ring(r,.93-w*.5,w)*(1.-vK*vK);al+=.07*smoothstep(.4,.93,r)*step(r,.93)*(1.-vK);c=mix(c,vC2,ring(r,.93-w*.5,w*.35));}
else if(ty==1){al=pow(max(1.-r,0.),1.8)*(1.-vK);}
else if(ty==2){al=(ring(r,.9,.12)+ring(r,.7,.05))*smoothstep(0.,.12,vK)*out1;}
else if(ty==102){vec2 q=rot(uT*.9+vSd)*p;vec2 q2=rot(-uT*.6)*p;al=ring(r,.93,.035)+ring(r,.8,.02)+ngon(q,3.,.4,.025)*step(r,.81)+ngon(-q,3.,.4,.025)*step(r,.81)+ring(r,.38,.02);
float tk=step(.5,fract(atan(q2.y,q2.x)/PI*12.));al+=tk*step(.835,r)*step(r,.9)*.9;al+=.06*smoothstep(1.,.0,r);al*=smoothstep(0.,.12,vK)*out1;c=mix(c,vC2,.35);}
else if(ty==3){float w=fbm(p*3.+vSd)*.22;float e=smoothstep(.98,.9,r+w*.9);vec2 v=vor(p*4.2+vSd);float cr=smoothstep(.07,.0,v.y);float ed=ring(r+w*.9,.9,.09);float sh=smoothstep(.55,1.,vn(p*9.+vec2(uT*.25,0.)));
al=e*(.13+.34*cr+.08*fbm(p*7.))+ed*.75;c=mix(c,vC2,clamp(cr*.8+ed+sh*.35,0.,1.));al*=smoothstep(0.,.05,vK)*out1;add=.15;}
else if(ty==4){float n=7.;float q=a/PI*n*.5+vSd;float ja=(vn(vec2(r*7.,floor(q)))-.5)*.7;float d=abs(fract(q+ja*r)-.5);float len=.55+.45*h21(vec2(floor(q+ja*r),vSd));float w=.13*(1.-r/len);float l=smoothstep(w,w*.3,d*r*2.)*step(r,len);
float hot=1.-smoothstep(.0,.5,vK);al=l*(1.-smoothstep(.7,1.,vK));vec3 dk=vec3(.05,.025,.02);c=mix(dk,vC.rgb,hot);add=hot*.6;al+=hot*.5*pow(max(1.-r,0.),2.);}
else if(ty==5){float n=fbm(p*2.6+vec2(uT*.35,-uT*.2)+vSd);al=smoothstep(1.,.55,r+n*.35)*(.12+.62*n);c=mix(c,vC2,smoothstep(.45,.8,n));al*=smoothstep(0.,.08,vK)*out1*.85;add=.15;}
else if(ty==6){float s=a+vSd;float sp=.52+.3*abs(sin(s*4.5))+.16*abs(sin(s*7.+1.7));float d=r/sp;float g=smoothstep(1.,.86,d);float i=smoothstep(.72,.6,d+vK*.7);al=g*(1.-smoothstep(.35,1.,vK));c=mix(c,vC2,max(i,smoothstep(1.,.25,d)*(1.-vK)*.85));add=.35;}
else if(ty==7){float f=fract(-a/(2.*PI)+.25);float pl=.5+.5*sin(vA*(8.+vK*26.));al=ring(r,.93,.05)+.5*ring(r,.8,.02)+step(f,vK)*step(r,.8)*(.28+.2*pl)+.16*step(r,.9);c=mix(c,vC2,ring(r,.93,.03)*pl);al*=1.-step(.985,vK);add=.25;}
else if(ty==8){float w=sin((r*3.-vA*2.2)*2.*PI);al=smoothstep(.35,1.,w)*smoothstep(1.,.5,r)*smoothstep(0.,.25,r)*out1;c=mix(c,vC2,smoothstep(.8,1.,w));}
else if(ty==9){float q=a+uT*.6;float ra=pow(.5+.5*sin(q*9.),3.)*.7+pow(.5+.5*sin(q*5.-uT*1.3),4.)*.6;al=ra*pow(max(1.-r,0.),1.1)*1.3+pow(max(1.-r,0.),3.);al*=smoothstep(0.,.15,vK)*out1;c=mix(c,vC2,pow(max(1.-r,0.),2.));add=.6;}
else if(ty==10){float s=vSd;float hd=mix(-2.4,2.6,1.-pow(1.-min(vK*1.7,1.),2.5));float da=hd-a;float tr=smoothstep(2.6,0.,da)*step(0.,da);float w=.34*tr*(1.-vK*.6);float d=(.95-r)/max(w,.001);float b=step(0.,d)*smoothstep(1.,0.,d);
al=b*tr*(1.-smoothstep(.55,1.,vK));c=mix(c,vC2,smoothstep(.62,1.,b)*tr);add=.35;}
else if(ty==11){vec2 q=p;float R0=length(q-vec2(0.,-.35)),R1=length(q-vec2(0.,-.78));float o=smoothstep(1.,.97,R0/.95),i=smoothstep(1.02,1.35,R1/.95);float m=o*i;float ed=smoothstep(.7,1.,R0/.95)*m;al=m*(.55+.45*vn(q*vec2(9.,3.)+vec2(0.,uT*9.)))*smoothstep(0.,.1,vK)*(1.-smoothstep(.8,1.,vK));c=mix(c,vC2,ed);add=.3;}
else if(ty==12){float sw=fbm(vec2(a*1.6+r*5.-uT*1.4,r*3.-uT*.7)+vSd);float e=smoothstep(1.,.72,r+sw*.2);al=e*.72;float rim=ring(r+sw*.2,.86,.16);c=mix(vC2,vC.rgb,rim+smoothstep(.55,.8,sw)*.7);al=max(al*.62,rim*.85);al*=smoothstep(0.,.05,vK)*out1;add=.0;}
else if(ty==13){float q=a+uT*.8;float d=step(.35,fract(q/PI*8.));al=ring(r,.93,.035)*d+.12*ring(r,.93,.1);float pu=fract(uT*.55);al+=ring(r,pu*.93,.06)*(1.-pu)*.5;al*=out1;c=mix(c,vC2,ring(r,.93,.02)*d);}
else if(ty==15){float n=fbm(p*4.+vSd);al=smoothstep(.95,.3,r+n*.4)*.55*(1.-smoothstep(.5,1.,vK));add=0.;}
else if(ty==16){float l1=abs(p.x+p.y)*.707,l2=abs(p.x-p.y)*.707;float w=.1*(1.-vK);float g1=smoothstep(w,0.,l1*(1.+1.5*r))*step(r,mix(.4,1.4,min(vK*5.,1.)));float g2=smoothstep(w,0.,l2*(1.+1.5*r))*step(r,mix(-.6,1.4,min(vK*5.,1.)));al=max(g1,g2)*(1.-vK)*smoothstep(1.,.6,r);c=mix(c,vC2,.6);}
else if(ty==17){vec2 b=abs(p);float m=max(b.x,b.y);float e17=fwidth(m);float qd=b.x>b.y?p.y:p.x;float ds=step(.38,fract(qd*vSz*2.6));float ed=smoothstep(1.-3.2*e17,1.-2.2*e17,m)*step(m,1.)*max(ds,step(.86,min(b.x,b.y)));float cr=step(.8,b.x)*step(.8,b.y);float g=smoothstep(.55,1.,m)*step(m,1.);float pu=.5+.5*sin(uT*4.);float ik=smoothstep(1.-5.*e17,1.-4.2*e17,m)*step(m,1.);al=max(ed,ik*.35)+.035*step(m,1.-5.*e17);c=mix(c,mix(INKC,vC2,ed),ik);}
else if(ty==18){float d=smoothstep(.0,.25,.62-abs(p.x))*smoothstep(1.,.2,abs(p.y));al=d;}
else if(ty==19){al=smoothstep(.72,.7,r)*min(vC.a*.55,.5);gl_FragColor=vec4(0.,0.,0.,1.)*0.+vec4(vC.rgb*al,al);return;}
else if(ty==30){vec2 q=rot(uT*1.6)*p;float a2=atan(q.y,q.x);float gp=step(.22,abs(fract(a2/PI*2.)-.5));al=ring(r,.8,.07)*gp+ring(r,.5,.04);al+=smoothstep(.05,.02,min(abs(p.x),abs(p.y)))*step(.3,r)*step(r,1.);al+=smoothstep(.1,.06,r);c=mix(c,vC2,.35);add=.15;}
else if(ty==31){float f=fract(.25-a/(2.*PI));al=ring(r,.84,.13)*.45;vec3 k=vC2*.25;float on=step(f,vSd)*ring(r,.84,.11);c=mix(k,vC.rgb,clamp(on*1.6,0.,1.));al=max(al,on);add=.0;}
else if(ty==32){vec2 b=abs(p);float m=max(b.x,b.y);float pu=.5+.5*sin(uT*3.);float ed=smoothstep(.8,.86,m)*step(m,.94);vec2 q=rot(uT*.6)*p;float st=ngon(q,4.,.34,.05)*step(r,.6)+ngon(rot(.785)*q,4.,.34,.05)*step(r,.6);al=ed+step(m,.94)*(.3+.12*pu)+st*.8;c=mix(c,vC2,clamp(ed*.5+st*.7,0.,1.));add=.1;}
else if(ty==33){float w=fbm(p*2.2+vec2(uT*.12,uT*.07)+vSd);al=smoothstep(1.,.45,r+(w-.5)*.6)*(.45+.55*w);c=mix(c,vC2,w);add=0.;}
else if(ty==34){vec2 b=abs(p);float m=max(b.x,b.y);float st=step(.5,fract((p.x+p.y)*2.5+uT*.7));float ed=smoothstep(.84,.88,m)*step(m,.95);al=(ed+st*.38*step(m,.88))*(.7+.3*sin(uT*9.))*out1;c=mix(c,vC2,ed*.4);add=.1;}
else if(ty==35){float e=fwidth(r)*1.2;al=smoothstep(1.,1.-e,r);c=mix(c*.55,c,smoothstep(.93+e,.93-e,r));c=mix(c,c*1.16+.03,smoothstep(.72,.72-e,length(p-vec2(-.06,.1))));if(vSd>.5)c=mix(c,.55+.5*cos(a+uT*2.+vec3(0.,2.1,4.2)),step(.72,r)*step(r,.93));add=0.;}
else if(ty==37){float n=fbm(p*3.+vSd)*.16;float R9=r+n;float e=.02;vec2 v=vor(p*3.4+vSd);float in9=smoothstep(1.,1.-e,R9),ck=smoothstep(.05,.035,v.y)*step(.35,vn(p*2.+9.)),rm=smoothstep(.93,.93+e,R9);al=in9*max(max(.1,ck*.24),rm*.5);c=mix(vC.rgb,vC2,max(ck,rm));add=0.;}
else if(ty==36){float fl=vn(vec2(a*2.2+vSd,r*2.2-uT*.9))*.6+vn(vec2(a*4.4-vSd,r*3.5-uT*1.3))*.4;float R9=.62+.3*fl*(1.+.35*sin(a));float e=fwidth(r)*1.3;al=smoothstep(R9+e,R9-e,r);float inn=smoothstep(R9-.13+e,R9-.13-e,r);c=mix(vC.rgb*.42,mix(vC.rgb,vC2,step(r,R9-.24)*.55),inn);add=0.;}
else if(ty>=20){float g=vTy-20.;vec2 sq=abs(p);float bx=pow(pow(sq.x,5.)+pow(sq.y,5.),.2);
float cl=smoothstep(.93,.89,r);al=cl*(g<1.5?.1:g<2.5?.3:g<3.5?.38:g<4.5?.5:.8);vec3 base=c*(g>4.5?.5:g>3.5?.62:.75);
float rg=smoothstep(.95,.92,r)*smoothstep(g>3.5?.8:.84,g>3.5?.83:.87,r);vec3 cc=mix(base,c*1.05,rg);al=max(al,rg*(g<1.5?.75:.96));float hl=ring(r,.895,.022);cc=mix(cc,vC2,hl*(g<1.5?.5:.85));
if(g>2.5){vec2 q=rot(uT*.5)*p;float tk=smoothstep(.6,.72,abs(fract(atan(q.y,q.x)/PI*4.)-.5)*2.)*ring(r,.72,.05);cc=mix(cc,vC2,tk*.45);al=max(al,tk*.9);}
if(g>3.5){float ra=smoothstep(.55,.95,sin(a*8.+uT*1.1))*smoothstep(.12,.6,r)*step(r,.8);cc=mix(cc,c*1.25,ra*.75);al=max(al,ra*.7);float gl=smoothstep(1.25,.9,r)*step(.92,r);cc=mix(cc,c,gl);al=max(al,gl*.42);}
if(g>4.5){vec2 q=rot(-uT*.7)*p;float n3=max(ngon(q,3.,.36,.05),ngon(-q,3.,.36,.05))*step(r,.78);cc=mix(cc,vC2,n3*.35);al=max(al,n3*.85);}
if(g>5.5){float sw=pow(.5+.5*sin(a-uT*3.),12.)*smoothstep(.7,.9,r)*step(r,.97);cc=mix(cc,vec3(1.7,1.5,1.8),sw);al=max(al,sw);}
c=cc;if(vSd>.5){vec3 rb=.6+.6*cos(a+uT*2.+vec3(0.,2.1,4.2));c=mix(c,rb*1.2,.65);}add=.06;}
if(ty==0||ty==2||ty==4||ty==6||ty==10||ty==11||ty==16){float fd=ty==0?1.-vK*vK:ty==4?1.-smoothstep(.7,1.,vK):ty==6?1.-smoothstep(.35,1.,vK):ty==10?1.-smoothstep(.55,1.,vK):ty==16?1.-vK:1.;al/=max(fd,.02);float body=smoothstep(.4,.5,al),co=smoothstep(.8,.9,al);c=mix(INKC,mix(solid(vC.rgb),vec3(1.),co*(ty==4?0.:1.)),body);al=smoothstep(.2,.27,al)*(1.-smoothstep(.55,1.,vK));add=0.;}
else if(ty==9){al=smoothstep(.22,.3,al)*.55*out1;c=solid(vC.rgb);add=0.;}
al=clamp(al,0.,1.)*vC.a;if(al<.004)discard;gl_FragColor=vec4(solid(c)*al,al);${END}}`;

/* ---------- cylinders & domes ---------- */
const CV=`attribute vec4 a0,a1,a2,a3;uniform float uT,uDim;varying vec2 vUq;varying vec4 vC;varying float vK,vTy,vSd,vFq;
void main(){float t=uT-a0.w,L=a1.w;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}float k=t/L;float ty=a3.x;vec3 q=position;float e=1.-pow(1.-k,3.);float r=mix(a1.x,a1.y,e);float hh=a1.z;
if(ty<.5)hh*=smoothstep(0.,.18,k);else if(ty>2.5)hh*=sin(min(k*3.,1.)*1.57)*(1.-k*.6);
float w=r*mix(1.,a3.w,q.y);if(ty>.5&&ty<1.5){w*=.35+q.y*.9;q.x+=sin(q.y*5.-t*7.)*.16;q.z+=cos(q.y*4.-t*6.)*.16;}
vec3 p=a0.xyz+vec3(q.x*w,q.y*hh,q.z*w);vec3 n=normalize((viewMatrix*vec4(normal,0.)).xyz);vFq=abs(n.z);vUq=uv;vC=a2;vC.a*=uDim;vK=k;vTy=ty;vSd=a3.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const CF=`uniform float uT;varying vec2 vUq;varying vec4 vC;varying float vK,vTy,vSd,vFq;${NOISE}void main(){float al=0.,add=.55;vec3 c=vC.rgb;vec2 vU=clamp(vUq,0.,1.);float vF=clamp(vFq,0.,1.);
if(vTy<.5){float st=.55+.45*vn(vec2(vU.x*26.,vU.y*2.-uT*5.+vSd));al=pow(1.-vU.y,1.3)*st*pow(vF,1.3)*(1.-smoothstep(.45,1.,vK));c=mix(c,vec3(1.6),pow(vF,5.)*.55*(1.-vU.y));}
else if(vTy<1.5){float s=vn(vec2(vU.x*9.+vU.y*5.-uT*4.5,vU.y*7.-uT*2.));al=smoothstep(.42,.75,s)*.85*smoothstep(0.,.1,vU.y)*smoothstep(1.,.7,vU.y);al*=smoothstep(0.,.1,vK)*(1.-smoothstep(.75,1.,vK));c=mix(c,vec3(1.3),smoothstep(.7,.95,s)*.7);add=.25;}
else if(vTy<2.5){float n=vn(vec2(vU.x*14.,vU.y*2.5-uT*3.+vSd));al=smoothstep(vU.y,vU.y+.35,n*1.15)*(1.-vU.y);al*=smoothstep(0.,.1,vK)*(1.-smoothstep(.7,1.,vK));}
else{al=pow(1.-vU.y,1.6)*(1.-vK);c=mix(c,vec3(1.5),pow(1.-vU.y,6.)*.6);}
{float b1=smoothstep(.22,.27,al),b2=smoothstep(.5,.56,al);c=mix(solid(vC.rgb),mix(solid(vC.rgb),vec3(1.),.75),b2);al=b1*mix(.5,.85,b2);add=0.;}al=clamp(al*vC.a,0.,1.);if(al<.004)discard;gl_FragColor=vec4(c*al,al*(1.-add));${END}}`;
const HF=`uniform float uT;varying vec2 vUq;varying vec4 vC;varying float vK,vTy,vSd,vFq;${NOISE}void main(){vec2 vU=vUq;float f=pow(1.-clamp(vFq,0.,1.),2.2);float n=vn(vU*vec2(30.,14.)+vec2(uT*2.,-uT*3.));float al=(f*f*1.05+.05*n*f)*(1.-smoothstep(.35,1.,vK));vec3 c=mix(vC.rgb,vec3(1.5),f*f*.5);if(vSd>10.){vec2 h=vU*vec2(22.,9.);h.x+=.5*mod(floor(h.y),2.);vec2 e=abs(fract(h)-.5);float ln=smoothstep(.36,.5,max(e.x,e.y));float sw=pow(.5+.5*sin(vU.y*7.-uT*2.6),12.);al=f*.8+ln*(.07+.4*sw)+.015;c=mix(vC.rgb,vec3(1.4),clamp(f*f*.6+ln*.4,0.,1.));}if(vSd<=10.){al=smoothstep(.3,.36,al)*.6+smoothstep(.62,.68,al)*.4;c=mix(solid(vC.rgb),vec3(1.),smoothstep(.62,.68,al)*.8);}al=clamp(al*vC.a,0.,1.);gl_FragColor=vec4(solid(c)*al,al);${END}}`;

/* ---------- small lit meshes flying A->B ---------- */
const MV=`${SW_(LIFT)}attribute vec3 color;attribute vec4 a0,a1,a2,a3,a4;uniform float uT;uniform vec2 uVP;varying vec3 vC,vN,vV;varying float vE;
void main(){float t=uT-a0.w,tt=a1.w,hold=a4.x;if(t<0.||t>tt+hold){gl_Position=vec4(2.,2.,2.,1.);return;}float s=min(t/tt,1.);
vec3 o=a2.xyz*4.*s*(1.-s);if(a4.z>.5)s*=s;vec3 p=mix(a0.xyz,a1.xyz,s)+o;p.y+=max(0.,p.y-.36)*LIFT;float sc=a2.w;if(hold>.2){float h=t-tt;sc*=h<0.?1.:1.+.18*exp(-h*7.)*cos(h*26.);p.y-=smoothstep(hold-.35,hold,h)*sc*.9;}
vec3 q=position,n=normal;float sp=a3.w;
if(sp>=0.){float a=(t<tt?t:tt)*sp;vec3 ax=normalize(vec3(.8,.35,.5)+a4.y);float c=cos(a),d=sin(a);q=q*c+cross(ax,q)*d+ax*dot(ax,q)*(1.-c);n=n*c+cross(ax,n)*d+ax*dot(ax,n)*(1.-c);}
else{float e=.02,s2=min(s,.98);vec3 d=normalize((a1.xyz-a0.xyz)*e+a2.xyz*4.*((s2+e)*(1.-s2-e)-s2*(1.-s2)));d.y*=1.+LIFT;d=normalize(d);vec3 u=abs(d.y)>.95?vec3(1,0,0):vec3(0,1,0);vec3 x=normalize(cross(u,d)),y=cross(d,x);q=x*q.x+y*q.y+d*q.z;n=x*n.x+y*n.y+d*n.z;}
vec4 mv=viewMatrix*vec4(p+q*sc,1.);
#ifdef INKED
vec3 nv=mat3(viewMatrix)*normalize(q+n*.35);vec4 ck=projectionMatrix*mv,cq=projectionMatrix*(mv-vec4(0.,0.,.02+sc*.12,0.));ck.z=cq.z/cq.w*ck.w;ck.xy+=normalize(nv.xy+vec2(1e-5))*clamp(sc*9.,1.,2.4)*2./uVP*ck.w;gl_Position=ck;return;
#endif
vC=color*(color.r>.98&&color.g>.98&&color.b>.98?a3.rgb:mix(vec3(1.),a3.rgb,a4.w));vN=normalize(n);vV=normalize((vec4(-mv.xyz,0.)*viewMatrix).xyz);gl_Position=projectionMatrix*mv;}`;
const MF=`varying vec3 vC,vN,vV;void main(){vec3 n0=normalize(vN);float d0=dot(n0,normalize(vec3(-.45,.8,.4)));vec3 c0=vC/max(1.,max(vC.r,max(vC.g,vC.b)));gl_FragColor=vec4(c0*mix(vec3(.55,.45,.62),vec3(1.05),smoothstep(.12,.18,d0)),1.);${END}}`;const MFOLD=`varying vec3 vC,vN,vV;void main(){vec3 n=normalize(vN),L=normalize(vec3(-.45,.8,.4));float d=max(dot(n,L),0.);vec3 c=vC*(mix(vec3(.42,.36,.42),vec3(.62,.72,.85),n.y*.5+.5)+d*vec3(1.25,1.15,.95));c+=pow(max(dot(n,normalize(L+vV)),0.),50.)*.9;c+=pow(1.-max(dot(n,vV),0.),3.)*.35;gl_FragColor=vec4(c,1.);${END}}`;
function paint(g,col){g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3);const c=K(col);for(let i=0;i<n;i++)a.set(col==='#ffffff'?[1,1,1]:c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
function join(l){let n=0;for(const g of l)n+=g.attributes.position.count;const o=new T.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(n*3);let i=0;for(const g of l){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,3))}return o}
function lump(d=1,s=1){const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*5.1+s)*Math.cos(v.y*4.3+s*2)*Math.sin(v.z*4.7+1);v.multiplyScalar(1+n*.2);v.y*=.88;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
const GEO={
 rock:()=>paint(lump(1),'#ffffff'),
 bomb:()=>join([paint(new T.SphereGeometry(1,14,10),'#ffffff'),paint(new T.CylinderGeometry(.34,.38,.36,10).translate(0,1.02,0),'#8a8f9c'),paint(new T.CylinderGeometry(.09,.09,.5,6).rotateZ(.4).translate(-.12,1.35,0),'#e8c98a'),paint(new T.IcosahedronGeometry(.2,0).translate(-.24,1.6,0),'#ffcc33')]),
 arrow:()=>join([paint(new T.CylinderGeometry(.045,.045,1.6,6).rotateX(Math.PI/2),'#a06a35'),paint(new T.ConeGeometry(.16,.42,6).rotateX(Math.PI/2).translate(0,0,.95),'#ffffff'),paint(new T.BoxGeometry(.34,.03,.42).translate(0,0,-.72),'#ffffff'),paint(new T.BoxGeometry(.03,.34,.42).translate(0,0,-.72),'#ffffff')]),
 bullet:()=>paint(new T.CapsuleGeometry(.24,.95,3,8).rotateX(Math.PI/2),'#ffffff'),
 missile:()=>join([paint(new T.CylinderGeometry(.3,.3,1.3,10).rotateX(Math.PI/2),'#f4f2ec'),paint(new T.ConeGeometry(.31,.6,10).rotateX(Math.PI/2).translate(0,0,.95),'#ffffff'),paint(new T.BoxGeometry(1.1,.07,.4).translate(0,0,-.55),'#ffffff'),paint(new T.BoxGeometry(.07,1.1,.4).translate(0,0,-.55),'#ffffff'),paint(new T.CylinderGeometry(.33,.33,.14,10).rotateX(Math.PI/2).translate(0,0,.3),'#ffc93c')]),
 coin:()=>join([paint(new T.CylinderGeometry(1,1,.26,16),'#ffb21f'),paint(new T.CylinderGeometry(.74,.74,.32,16),'#ffe06a')]),
 shard:()=>paint(new T.OctahedronGeometry(1,0).scale(.34,1.15,.34).rotateX(Math.PI/2),'#ffffff'),
 orb:()=>paint(new T.SphereGeometry(1,12,8),'#ffffff'),
 bone:()=>join([paint(new T.CapsuleGeometry(.2,1.2,3,8).rotateX(Math.PI/2),'#ffffff'),...[[.24,.8],[-.24,.8],[.24,-.8],[-.24,-.8]].map(([x,z])=>paint(new T.SphereGeometry(.32,8,6).translate(x,0,z),'#ffffff'))]),
 axe:()=>join([paint(new T.CylinderGeometry(.1,.1,2,6).rotateX(Math.PI/2),'#7a4a26'),paint(new T.CylinderGeometry(.75,.75,.16,10,1,false,0,Math.PI).translate(0,0,0).translate(.05,0,.6),'#ffffff')]),
 petal:()=>join([paint(new T.SphereGeometry(.62,10,8),'#ffd23c'),...[0,1,2,3,4,5].map(i=>paint(new T.SphereGeometry(.44,8,6).scale(1,.5,1.1).translate(Math.cos(i/6*TAU)*.78,0,Math.sin(i/6*TAU)*.78),'#ffffff'))]),
 card:()=>join([paint(new T.BoxGeometry(.9,.08,1.7),'#ffffff'),paint(new T.BoxGeometry(.5,.12,.16).translate(0,0,.4),'#d8321e'),paint(new T.BoxGeometry(.16,.12,.9).translate(0,0,0),'#d8321e'),paint(new T.BoxGeometry(.5,.12,.16).translate(0,0,-.4),'#d8321e')]),
 star:()=>{const h=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU,r=i&1?.45:1;i?h.lineTo(Math.cos(a)*r,Math.sin(a)*r):h.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return paint(new T.ExtrudeGeometry(h,{depth:.24,bevelEnabled:false}).translate(0,0,-.12).rotateX(Math.PI/2),'#ffffff')},
 moon:()=>{const h=new T.Shape();h.absarc(0,0,1,-1.35,1.35+Math.PI-1.57,false);h.absarc(.1,.45,.72,Math.PI*.9,-.45,true);return paint(new T.ExtrudeGeometry(h,{depth:.2,bevelEnabled:false}).translate(0,0,-.1).rotateX(Math.PI/2),'#ffffff')},
 leaf:()=>paint(new T.SphereGeometry(1,8,6).scale(.5,.16,1),'#ffffff'),
 flameball:()=>join([paint(new T.SphereGeometry(.62,10,8).translate(0,0,.35),'#ffffff'),paint(new T.ConeGeometry(.6,1.5,8).rotateX(-Math.PI/2).translate(0,0,-.55),'#ff5a1a'),paint(new T.SphereGeometry(.36,8,6).translate(0,.3,.5),'#fff0a0')]),
 drop:()=>join([paint(new T.SphereGeometry(.62,10,8).translate(0,0,.3),'#ffffff'),paint(new T.ConeGeometry(.55,1.1,8).rotateX(-Math.PI/2).translate(0,0,-.5),'#ffffff')]),
 glass:()=>{const g=new T.BufferGeometry();const P=[-.6,-.5,0,.7,-.3,0,.05,.8,0,-.6,-.5,.06,.7,-.3,.06,.05,.8,.06];g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex([0,2,1,3,4,5,0,1,4,0,4,3,1,2,5,1,5,4,2,0,3,2,3,5]);const n=g.toNonIndexed();n.computeVertexNormals();n.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n.attributes.position.count*2),2));return paint(n,'#ffffff')},
 banana:()=>{const l=[];for(let i=0;i<6;i++){const a=-.9+i*.36;l.push(paint(new T.SphereGeometry(.34-.05*Math.abs(i-2.5),8,6).scale(1,.95,1.25).rotateY(-a).translate(Math.cos(a)*1.0-1,0,Math.sin(a)*1.0),i===5?'#6b4a1a':'#ffd92e'))}return join(l)},
 chain:()=>{const l=[];for(const[t,y]of[[.35,.55],[-.35,.75]])for(let i=0;i<14;i++){const a=i/14*TAU;l.push(paint(new T.TorusGeometry(.11,.036,5,8).scale(1.25,.8,1).rotateX(i&1?Math.PI/2:0).rotateY(-a+Math.PI/2).translate(Math.cos(a)*.62,y+Math.sin(a)*t*.62,Math.sin(a)*.62),i&1?'#b9c2d6':'#8d96ad'))}l.push(paint(new T.BoxGeometry(.3,.26,.14).translate(0,.62,.7),'#ffc23c'),paint(new T.TorusGeometry(.1,.035,5,10,Math.PI).translate(0,.75,.7),'#d8dfee'));return join(l)},
 fort:()=>{const l=[];for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;l.push(paint(new T.BoxGeometry(.4,.36,.16).rotateY(-a+Math.PI/2).translate(Math.cos(a)*.56,.18,Math.sin(a)*.56),i&1?'#8b95ae':'#a5afc6'),paint(new T.BoxGeometry(.18,.14,.17).rotateY(-a+Math.PI/2).translate(Math.cos(a)*.56,.42,Math.sin(a)*.56),'#c9d2e4'))}return join(l)},
 die:()=>{const l=[paint(new T.BoxGeometry(1.6,1.6,1.6,1,1,1),'#fffaf0')],f=[[0,0,1],[1,0,0],[0,1,0],[0,0,-1],[-1,0,0],[0,-1,0]],pp={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]};
  f.forEach((n,i)=>{for(const[a,b]of pp[i+1]){const g=new T.SphereGeometry(i?.17:.3,8,6),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...n));g.scale(1,1,.3).translate(a*.42,b*.42,.81).applyQuaternion(q);l.push(paint(g,i==0||i==3?'#e8323c':'#33244f'))}});return join(l)}
};

/* ---------- screen-space numbers & bars ---------- */
const NV=`${SW_(LIFT)}attribute vec4 a0,a1,a2;uniform float uT,uPx;uniform vec2 uVP;varying vec2 vU;varying float vA;
void main(){float t=uT-a0.w,L=a2.x;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}float k=t/L;vec3 p=a0.xyz;p.y+=max(0.,p.y-.36)*LIFT;vec4 c=projectionMatrix*viewMatrix*vec4(p,1.);float pop=a2.z,big=step(1.45,pop);
float s=t<.017?mix(1.15,pop,t/.017):mix(pop,1.,1.-pow(1.-min((t-.034)/.13,1.),2.));if(L>99.)s=1.;float an=big*.14,ca=cos(an),sa=sin(an);float sz=a1.w*uPx*s;vec2 o=vec2(a1.y,0.)*sz+position.xy*sz*vec2(.5,.5)*vec2(1.25,1.25);o=vec2(o.x*ca-o.y*sa,o.x*sa+o.y*ca);
o.y+=uPx*(.32*(1.-pow(1.-k,2.5))+.1);if(L<99.)o.x+=a2.y*uPx*(1.-pow(1.-k,3.));c.xy+=o*2./uVP*c.w;gl_Position=c;
vA=(1.-smoothstep(.68,1.,k))*a2.w;vU=vec2((a1.x+position.x*.5+.5)/20.,1.-(a1.z+.5-position.y*.5)/8.);}`;
const NF=`uniform sampler2D uGlyph;varying vec2 vU;varying float vA;void main(){vec4 t=texture2D(uGlyph,vU);gl_FragColor=t*vA;}`;
const HV=`attribute vec4 a0,a1,a2;uniform float uPx;uniform vec2 uVP;varying vec2 vU;varying vec4 vD;varying float vK2,vAs;void main(){vec4 c=projectionMatrix*viewMatrix*vec4(a0.xyz,1.);vec2 h=vec2(a1.w,a2.x)*uPx;c.xy+=position.xy*h*2./uVP*c.w;gl_Position=c;vU=position.xy;vD=vec4(a0.w,a1.x,a1.y,a1.z);vK2=a2.y;vAs=a1.w/a2.x;}`;
const HF2=`varying vec2 vU;varying vec4 vD;varying float vK2,vAs;
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=vU*vec2(vAs,1.);float d=bx(p,vec2(vAs,1.),1.);float aa=fwidth(d);float o=1.-smoothstep(-aa,0.,d);if(o<.01)discard;float in1=1.-smoothstep(-aa,0.,bx(p,vec2(vAs-.32,.68),.68));
float x=clamp((vU.x*vAs/(vAs-.32))*.5+.5,0.,1.);vec3 bg=vec3(.16,.09,.13);vec3 hp=vK2>.5?mix(vec3(.93,.12,.2),vec3(1.,.42,.2),smoothstep(-.7,.7,vU.y)):mix(vec3(.03,.5,.01),vec3(.09,.78,.03),step(0.,vU.y));
if(vK2>1.5)hp=mix(vec3(1.,.56,.05),vec3(1.,.86,.25),smoothstep(-.7,.7,vU.y));
vec3 c=bg;c=mix(c,vec3(1.,.93,.6),step(x,vD.y));c=mix(c,hp,step(x,vD.x));if(vD.z>0.&&vU.y>-.05)c=mix(c,mix(vec3(.2,.55,1.),vec3(.6,.9,1.),smoothstep(0.,.8,vU.y)),step(x,vD.z));
c+=.22*smoothstep(.1,.5,vU.y)*step(vU.y,.55)*step(x,vD.x);if(vK2>.5){float q=fract(x*10.);c*=1.-.35*step(.96,q)*step(x,.99);}
c=mix(vec3(.09,.05,.09),c,in1);float a=o*vD.w*mix(.85,1.,in1);gl_FragColor=vec4(c*a,a);}`;
const GL='0123456789.만억조경+-!x',GI={};[...GL].forEach((c,i)=>GI[c]=i);
export const fmt=d=>{d=Math.max(0,d);if(!isFinite(d))return'9999경';if(d<1e4)return''+Math.round(d);for(const[u,c]of[[1e16,'경'],[1e12,'조'],[1e8,'억'],[1e4,'만']])if(d>=u){const v=d/u;return(v>=10?Math.min(99999,Math.floor(v)):(Math.floor(v*10)/10))+c}};

/* palette per unit */
const UC={g11:'#7fd858',g12:'#ff9d52',s11:'#fff0c9',s12:'#58c8ff',o11:'#ff6a4a',o12:'#6ec3ff',d11:'#6fe07a',g21:'#ff7a6a',g22:'#c77dff',s21:'#8ee05a',s22:'#ffd07a',o21:'#4f8dff',o22:'#b07bff',d21:'#ffa23c',g31:'#ff9ed0',g32:'#ffd23c',s31:'#3ed08a',s32:'#ff5555',o31:'#ff5a3c',o32:'#3fe0c0',d31:'#5cc4ff',g41:'#3cf0a0',g42:'#7fa0ff',s41:'#b79bff',s42:'#ffcb4a',o41:'#ff4a3a',o42:'#ffe27a',d41:'#ff6a2a',
deer:'#8fe05a',gorilla:'#ff5f5f',rooster:'#ff8a2a',octo:'#ff6fae',reaper:'#8a8cff',firefly:'#ffe45c',cobra:'#6df06a',rabbit:'#cfe0ff',pig:'#ffc53c',asura:'#ff6b2e',mole:'#ff9a4a',chest:'#ffc53c',eggby:'#ffd6f0',dragon:'#5cb8ff',hedge:'#ffb04a',owl:'#a58bff',astro:'#5ff0ff',shroom:'#a5f06a',squirrel:'#ff7a2e',jelly:'#6ff5cf',cannon:'#7db4ff',peng:'#9be8ff',heli:'#ff5f4a',fox:'#ff8c3a',mask:'#ff3a3a',raccoon:'#ffd23c',shadow:'#a56bff'};
const GC=['#ffffff','#dfe6f4','#6ce07c','#5ab4ff','#ffc23e','#ff5f78','#c97bff'];
const E={x:0,y:0,z:0,w:1},QF=[-Math.SQRT1_2,0,0,Math.SQRT1_2],QC=[-.5,0,0,.866]; // flat on ground
const NOO={};
const _q=new T.Quaternion(),_q2=new T.Quaternion(),_e=new T.Euler(),qa=[0,0,0,1];
export const WHITE=K('#ffffff',1.15);
const HOT=K('#fff2c4',1.7),SMK=K('#f4efe6',.95),DUST=K('#e7cf9f',.95),GOLD=K('#ffcf3e',1.4);

/* soft photo sprites are redrawn as inked comic shapes: solid colour, white core, dark edge */
const CM=new Int16Array(64);[[1,61],[2,53],[3,52],[4,54],[5,54],[19,54],[20,54],[6,56],[7,56],[16,56],[8,52],[12,59],[40,59],[13,57],[42,57],[15,58],[43,58],[17,53],[21,60],[47,54],[46,55]].forEach(([a,b])=>CM[a]=b);
const PROJ={g11:['rock','#8b8f9c',1,9],g12:['coin','#ffffff',1,12],g21:['rock','#d9584a',1,9],g22:['shard','#c77dff',.4,-1],g31:['petal','#ff8ac4',1,8],g32:['coin','#ffffff',1,10],g41:['rock','#35d08a',.8,8],g42:['moon','#e8ecff',.3,12],
 s11:['bone','#fff3d6',.5,13],s12:['flameball','#6ad4ff',.2,-1],s21:['arrow','#fff3d6',.3,-1],s22:['arrow','#ffd07a',.05,-1],s31:['bone','#fff3d6',.4,14],s32:['bullet','#ffcb4a',0,-1],s41:['moon','#cfd6e4',.2,14],s42:['bullet','#ffcb4a',0,-1],
 o12:['card','#fff0b8',.3,-1],o22:['star','#b07bff',.3,10],o32:['card','#7af0d0',.3,8],o42:['star','#ffe27a',.3,10],o41:['axe','#c9d2e4',.5,14],d11:['flameball','#ffb03a',.4,-1],d21:['flameball','#ff9a2a',.35,-1],d31:['flameball','#5cc4ff',.3,-1],d41:['flameball','#ff6a2a',.3,-1],
 deer:['leaf','#7fdc4a',.4,-1],rooster:['flameball','#ff7a1e',.3,-1],firefly:['star','#ffe45c',.4,9],cobra:['drop','#7dff5a',.35,-1],pig:['coin','#ffffff',.9,12],dragon:['drop','#8fd8ff',.3,-1],owl:['arrow','#b79bff',.3,-1],squirrel:['bomb','#3a3550',1.1,7],jelly:['drop','#6ff5cf',.5,-1],cannon:['petal','#ff7aa8',.6,9],heli:['bullet','#ffcb4a',0,-1],fox:['bullet','#ffcb4a',0,-1],shadow:['drop','#a56bff',.4,-1]};
const U_=id=>/^[gsod]\d\d$/.test(id||'');
/* what a blow leaves behind: [flipbook, colour, debris] - one shape per family, one colour per hero */
const HITS={'g*':['impact','#d8c4a4','rock'],'s*':['impact','#fff3d6','bone'],'o*':['impact','#ff4a2a',''],'d*':['fire','#ffffff',''],
 rabbit:['impact','#cfe0ff',''],pig:['coin','#ffffff',''],asura:['impact','#ff6b2e',''],mole:['impact','#e0b080','rock'],chest:['impact','#ffd23c',''],dragon:['zap','#6ac4ff',''],hedge:['impact','#ffb04a',''],owl:['magic','#a58bff',''],astro:['zap','#5ff0ff',''],shroom:['wind','#5cf0c0',''],squirrel:['boom','#ffffff',''],jelly:['soul','#6ff5cf',''],cannon:['petal','#ffffff',''],peng:['ice','#ffffff',''],heli:['smoke','#ffffff',''],fox:['impact','#ff9a3a',''],mask:['impact','#ff3a3a',''],raccoon:['coin','#ffffff',''],shadow:['soul','#a56bff',''],
 deer:['impact','#8fe05a','rock'],gorilla:['impact','#7f9cff','rock'],rooster:['fire','#ffffff',''],octo:['impact','#ff6fae',''],reaper:['soul','#b8a8ff',''],firefly:['magic','#ffe45c',''],cobra:['poison','#ffffff','']};
const PLEN=[.2,.2,.24,.28,.32,.4,.6],BIG=new Set(['quake','blizzard','moonSword','luckBomb','moon','roar','lightning','rain','storm','bombBig','quantum','wave','pierce','pierceArrow','snipe','lord','cobraBlast','rocket','pouch','overheat','stun']);
const TGT=new Set(['pouch','rain','bombBig','luckBomb','rocket','cobraBlast','stun','reap','execute','lightning','boulder','freeze','lord','soulHit','quantum']);
/** 둘레를 물들이는 이펙트: [반지름, 세기, 색(없으면 제 색)] */
const LIT={boom:[1.1,.75,[1,.5,.14]],fire:[.8,.6,[1,.46,.12]],bolt:[.9,.6,[.5,.7,1]],pillar:[.9,.55],magic:[.6,.4],ice:[.6,.35,[.4,.75,1]],focus:[1.2,.35]};
export class FX{
  constructor(){
    this.now=0;this.shakeCb=()=>{};this.g=new T.Group();this.hud=new T.Group();
    this.pt=new Pool(quad(),mat(PV,PF),5200,6,30);this.pp=new Pool(quad(),this.pt.mesh.material,420,6,31);
    this.fb=new Pool(quad(),mat(KV,KF),520,6,32);this.fg=new Pool(quad(),this.fb.mesh.material,160,6,13);this.fi=new Pool(quad(),this.fb.mesh.material,120,6,33);this.gd=new Ground();this.A={};
    this.bm=new Pool(strip(),mat(BV,BF),420,5,28);
    const dm=mat(DV,DF);this.dc=new Pool(quad(),dm,420,6,12);this.dp=new Pool(quad(),dm,420,6,10);
    const cyl=new T.CylinderGeometry(1,1,1,28,8,true).translate(0,.5,0);const cm=mat(CV,CF);this.cy=new Pool(cyl,cm,90,4,24);
    this.dm=new Pool(new T.SphereGeometry(1,28,10,0,TAU,0,Math.PI/2),mat(CV,HF),24,4,25);
    const mm=new T.ShaderMaterial({uniforms:uni,vertexShader:MV,fragmentShader:MF,transparent:true}),mk=new T.ShaderMaterial({uniforms:uni,defines:{INKED:1},side:T.BackSide,transparent:true,vertexShader:MV,fragmentShader:'varying vec3 vC,vN,vV;void main(){gl_FragColor=vec4(.0232,.0103,.0159,1.);\n#include <colorspace_fragment>\n}'});const inked=P=>{const m=new T.Mesh(P.geo,mk);m.frustumCulled=false;m.renderOrder=26;P.mesh.renderOrder=26;P.mesh.add(m)};this.m={};for(const k in GEO)this.m[k]=new Pool(GEO[k](),mm,k==='die'?8:k==='rock'||k==='arrow'||k==='bullet'||k==='bone'?160:k==='glass'?90:60,5,5);
    this.nm=new Pool(quad(),mat(NV,NF,{depthTest:false}),900,3,60);this.hb=new Pool(quad(),mat(HV,HF2,{depthTest:false}),260,3,50);
    this.mi={};for(const k of['bomb','shard','chain','fort','banana'])this.mi[k]=new Pool(GEO[k](),mm,k==='shard'?200:24,5,5);
    for(const k in this.m)inked(this.m[k]);for(const k in this.mi)inked(this.mi[k]);this.di=new Pool(this.dm.geo0,this.dm.mesh.material,24,4,25);this.ni=new Pool(quad(),this.nm.mesh.material,260,3,61);
    this.ring=[this.fb,this.fg,this.pt,this.bm,this.dc,this.cy,this.dm,...Object.values(this.m)];
    this.g.add(this.gd.g);for(const p of[...this.ring,this.fi,this.pp,this.dp,...Object.values(this.mi),this.di])this.g.add(p.mesh);this.hud.add(this.hb.mesh,this.nm.mesh,this.ni.mesh);
    this.lit=[];this.area=0;this.load=0;this.q=2;this.hitN=0;this.numN=0;this.acc=new Map();this._glyphs()}
  async init(base){const tx=await new T.TextureLoader().loadAsync(new URL('./tex/fx.webp',base).href);tx.colorSpace=T.SRGBColorSpace;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=2;uni.uAtlas.value=tx;const q=await new T.TextureLoader().loadAsync(new URL('./tex/skill.webp',base).href);q.colorSpace=T.SRGBColorSpace;q.minFilter=T.LinearMipmapLinearFilter;q.anisotropy=2;uni.uSkill.value=q;const J=await(await fetch(new URL('./env/fx2.json',base))).json(),f=await new T.TextureLoader().loadAsync(new URL('./env/fx2.webp',base).href);f.colorSpace=T.SRGBColorSpace;f.minFilter=T.LinearMipmapLinearFilter;uni.uFlip.value=f;uni.uFk.value.set(J.cols,J.rows,0,0);this.A=J.a;await this.gd.init(base)}
  _glyphs(){const c=document.createElement('canvas'),S=100;c.width=20*S;c.height=8*S;const x=c.getContext('2d');const F=`900 74px "Black Han Sans","Jua","Do Hyeon","Pretendard","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif`;
    const st=[['#ffffff','#ffffff','#1a1016'],['#ff5a44','#f01f1f','#1a1016'],['#fff3a0','#ffb81c','#6b3a00'],['#d4fbff','#4fc3ff','#0c2c66'],['#ff4a3a','#d90f1c','#1a1016'],['#dfe3ea','#b9c2d2','#39415a'],['#ffd9d9','#ff4a4a','#5e0a14'],['#d8ffd0','#5fe04a','#0f4a1c']];
    this.gw=[];const draw=()=>{x.clearRect(0,0,c.width,c.height);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font=F;[...GL].forEach((ch,i)=>{this.gw[i]=Math.min(.86,(x.measureText(ch).width+3)/S);const k=x.measureText(ch).width>88?88/x.measureText(ch).width:1;st.forEach((s,r)=>{const X=i*S+S/2,Y=r*S+S/2+3;x.save();x.translate(X,Y);x.scale(k,1);x.strokeStyle=s[2];x.lineWidth=r==1||r==4?17:14;x.strokeText(ch,0,2);const g=x.createLinearGradient(0,-30,0,30);g.addColorStop(.15,s[0]);g.addColorStop(.85,s[1]);x.fillStyle=g;x.fillText(ch,0,0);x.restore()})})};
    draw();const t=new T.CanvasTexture(c);t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;uni.uGlyph.value=t;
    try{document.fonts.addEventListener('loadingdone',()=>{draw();t.needsUpdate=true});document.fonts.load('74px "Black Han Sans"','0123만').catch(()=>{})}catch(e){}}
  quality(q){this.q=q}
  clear(){this.gd.clear();for(const p of this.ring)p.clear();this.nm.clear();this.acc.clear();this.load=0;this.area=0;uni.uDim.value=1}
  /* ---- primitives ---- */
  p(s,x,y,z,vx,vy,vz,life,s0,s1,c,al=1,add=.5,g=0,dr=0,rot=0,rv=0,mode=0,c2=c,dl=0){const M=s0>s1?s0:s1;if(CM[s]){if(s===42){s0*=1.35;s1*=1.35}s=CM[s];add=-1;al=al>.4?1:al*2}else if(s===0||s===50||s===44){al*=.3;add=Math.min(add,.4)}if(M>.6&&add>-1){if(this.area>50)return;this.area+=M*M*.8*al}const P=this.pt,b=this.now+dl,i=P.next(b+life),a=P.a;this.load++;
    a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=vx;a[i+5]=vy;a[i+6]=vz;a[i+7]=life;a[i+8]=s0;a[i+9]=s1;a[i+10]=rot;a[i+11]=rv;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=al;a[i+16]=s;a[i+17]=add;a[i+18]=dr;a[i+19]=g;a[i+20]=c2[0];a[i+21]=c2[1];a[i+22]=c2[2];a[i+23]=mode}
  /** hand-drawn flipbook. mode 0 faces the camera (rot = screen angle of the art's +x), 1 lies on the ground, 3 stands on the ground */
  fk(n,x,y,z,s0,s1,life,c=WHITE,o=NOO){const q=this.A[n];if(!q)return;const lq=LIT[n];if(lq&&s1>.3){const L=this.lit;if(L.length>20)L.shift();L.push({x,y:y+.2,z,r:Math.min(2.2,lq[0]+s1*.8),c:lq[2]||[c[0],c[1],c[2]],k:lq[1],b:this.now+(o.dl||0),life:life*1.15})}if(s1>.55&&s1<1.6&&!o.keep){const M=this.mids||(this.mids=[0,0,0,0]);let k=-1;for(let i=0;i<4;i++)if(M[i]<=this.now){k=i;break}if(k<0){s0*=.5;s1=.42}else M[k]=this.now+(o.dl||0)+life}const m=o.mode||0,P=m===1||o.under||(s1>.8&&!o.top)?this.fg:this.fb,b=this.now+(o.dl||0),i=P.next(b+life),a=P.a;this.load+=2;if(s1>1.1)this.area+=s1*s1*.3;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=o.vx||0;a[i+5]=o.vy||0;a[i+6]=o.vz||0;a[i+7]=life;a[i+8]=s0;a[i+9]=s1;a[i+10]=o.rot||0;a[i+11]=o.rv||0;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=(o.al??1)*(s1>.5&&P===this.fb&&!o.top?.7:1);a[i+16]=q[0];a[i+17]=q[1];a[i+18]=m;a[i+19]=o.g||0;a[i+20]=o.flip||1;a[i+21]=o.loops||1;a[i+22]=o.dr||0;a[i+23]=q[2]}
  /** 매 프레임 그리는 손그림 한 장(발밑에 세움): 얼음 덩어리·발의 얼음 */
  fs(n,x,y,z,s,al=1,flip=1,f=0,mode=3){const q=this.A[n],P=this.fi;if(!q||P.hi>=P.cap-1)return;const i=P.next(1),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=this.now-.5;a[i+4]=a[i+5]=a[i+6]=0;a[i+7]=1e4;a[i+8]=a[i+9]=s;a[i+10]=a[i+11]=0;a[i+12]=a[i+13]=a[i+14]=1;a[i+15]=al;a[i+16]=q[0]+f;a[i+17]=1;a[i+18]=mode;a[i+19]=0;a[i+20]=1;a[i+10]=flip<0?Math.PI:0;a[i+21]=1;a[i+22]=0;a[i+23]=q[2]}
  /** screen angle of a ground direction */
  sa(dx,dz){return Math.atan2(-dz*.97,dx)}
  chest(x,y,z){this.k(15,x,y+.06,z,.4,2.2,1,0,0,1,0,0,0,1);this.c(0,x,y,z,.4,.55,4,.8,K('#ffd84a'),1);this.k(1,x,y,z,.3,.85,.6,.1,0,0,0,0,0,3);this.burst(22,x,y+.6,z,20,3,1.1,.17,.13,WHITE,0,-9,0,1.8,WHITE,1,.1);this.shakeCb(.3)}
  /** drawn picture i (see lab/tools/skillart.py). mode 0 free, 3 grows out of the ground */
  k(i,x,y,z,s0,s1,life,dl=0,rot=0,rv=0,vx=0,vy=0,vz=0,mode=0,g=0,c=WHITE,dr=0){const A=this.area;this.p(200+i,x,y,z,vx,vy,vz,life,s0,s1,c,1,0,g,dr,rot,rv,mode,c,dl);this.area=A+s1*s1*.25}
  /** screen angle that makes an upward picture point along a ground direction */
  ang(dx,dz){return Math.atan2(-dx,-dz*.87)}
  /** persistent sprite, immediate mode */
  sp(s,x,y,z,size,c,al=1,add=.3,rot=0){if(CM[s]){s=CM[s];add=-1}else if(s===0)al*=.5;const P=this.pp;if(P.hi>=P.cap-1)return;const i=P.next(1),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=this.now-1;a[i+4]=a[i+5]=a[i+6]=0;a[i+7]=10;a[i+8]=a[i+9]=size;a[i+10]=rot;a[i+11]=0;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=al;a[i+16]=s;a[i+17]=add;a[i+18]=a[i+19]=0;a[i+20]=c[0];a[i+21]=c[1];a[i+22]=c[2];a[i+23]=0}
  /** ribbon. mode 0 trail(tt,len) 1 laser 2 lightning(amp=len) */
  b(mode,x,y,z,x2,y2,z2,life,w,c,al=1,tt=1,len=.4,ox=0,oy=0,oz=0,dl=0){const P=this.bm,b=this.now+dl;if(mode===0)life=tt*(1+len);const i=P.next(b+life),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=x2;a[i+5]=y2;a[i+6]=z2;a[i+7]=life;a[i+8]=w;a[i+9]=tt;a[i+10]=mode;a[i+11]=R()*10;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=al;a[i+16]=ox;a[i+17]=oy;a[i+18]=oz;a[i+19]=len}
  _d(P,ty,x,y,z,s0,s1,life,c,al,c2,seed,q,vx,vy,vz,bias,b,until){const i=P.next(until),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=q[0];a[i+5]=q[1];a[i+6]=q[2];a[i+7]=q[3];a[i+8]=s0;a[i+9]=s1;a[i+10]=life;a[i+11]=ty;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=al;a[i+16]=c2[0];a[i+17]=c2[1];a[i+18]=c2[2];a[i+19]=seed;a[i+20]=vx;a[i+21]=vy;a[i+22]=vz;a[i+23]=bias}
  /** ground/oriented shape */
  d(ty,x,y,z,s0,s1,life,c,al=1,c2=WHITE,dl=0,seed=R()*9,q=QF,vx=0,vy=0,vz=0,bias=.003){if(q===QF&&y<.3&&s1>.5&&ty!==3&&ty!==4&&ty!==15&&ty!==7)y+=.345;if(s1>.7&&ty!==15)this.area+=s1*s1*.22*al;this._d(this.dc,ty,x,y,z,s0,s1,life,c,al,c2,seed,q,vx,vy,vz,bias,this.now+dl,this.now+dl+life)}
  /** persistent shape, immediate mode */
  dd(ty,x,y,z,s,c,al=1,c2=WHITE,seed=0,bias=.0012){if(this.dp.hi>=this.dp.cap-1)return;this._d(this.dp,ty,x,y,z,s,s,1e4,c,al,c2,seed,QF,0,0,0,bias,this.now-1500,1)}
  /** cylinder 0 pillar 1 tornado 2 flame 3 shock wall */
  c(ty,x,y,z,r0,r1,h,life,c,al=1,top=1,dl=0,P=this.cy){this.area+=P===this.dm?r1*r1*.8*al:Math.max(r0,r1)*h*.4*al;const b=this.now+dl,i=P.next(b+life),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=r0;a[i+5]=r1;a[i+6]=h;a[i+7]=life;a[i+8]=c[0];a[i+9]=c[1];a[i+10]=c[2];a[i+11]=al;a[i+12]=ty;a[i+13]=R()*9;a[i+14]=0;a[i+15]=top}
  dome(x,y,z,r0,r1,life,c,al=1,dl=0){this.c(1.8,x,y,z,r0,r1,Math.max(r0,r1)*.8,life,c,al,1,dl,this.dm)}
  /** flying mesh. spin<0 aligns to path */
  mesh(k,x,y,z,x2,y2,z2,tt,sc,c,spin=-1,ox=0,oy=0,oz=0,dl=0,hold=0,acc=0,tint=0){const P=this.m[k];if(!P)return;tt=Math.max(tt,.03);const b=this.now+dl,i=P.next(b+tt+hold),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=x2;a[i+5]=y2;a[i+6]=z2;a[i+7]=tt;a[i+8]=ox;a[i+9]=oy;a[i+10]=oz;a[i+11]=sc;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=spin;a[i+16]=hold;a[i+17]=R()*2-1;a[i+18]=acc;a[i+19]=tint}
  /* ---- composites ---- */
  burst(s,x,y,z,n,sp,life,s0,s1,c,add=.5,g=0,dr=2,up=.5,c2=c,al=1,dl=0,mode=0){for(let i=0;i<n;i++){const a=R()*TAU,v=sp*rr(.45,1),e=rr(-.2,1);this.p(s,x,y,z,Math.cos(a)*v,v*(up+e*.6),Math.sin(a)*v,life*rr(.7,1.15),s0*rr(.75,1.25),s1,c,al,add,g,dr,R()*TAU,mode===2?rr(1.6,2.6):rr(-5,5),mode,c2,dl)}}
  sparks(x,y,z,n,sp,c,s=.05,life=.32,dl=0){this.burst(42,x,y,z,n,sp,life,s,s*.2,c,.75,-6,1.2,.7,c,1,dl,2)}
  puff(x,y,z,n,sp,s,c=SMK,life=.5,dl=0,al=.85){const m=Math.min(n,sp>1.6?6:3);for(let i=0;i<m;i++){const a=i/m*TAU+R(),v=sp*rr(.7,1.1);this.fk('smoke',x+Math.cos(a)*s*.4,y+s*.4,z+Math.sin(a)*s*.4,s*.8,s*1.15,life*rr(.7,1.05),c,{vx:Math.cos(a)*v,vy:rr(.15,.6),vz:Math.sin(a)*v,dr:3.5,rot:R()*6,flip:R()<.5?1:-1,dl,keep:1})}}
  shock(x,y,z,r,c,life=.42,al=1,dl=0){if(this.area>22&&r>.9)return;r=Math.min(r,1.35);this.fk('ring',x,Math.max(y,.4),z,r*.5,r*.92,Math.min(life,.26),c,{mode:1,al:al*.5,dl,rot:R()*6,keep:1})}
  boom(x,y,z,r,c,c2,dl=0){r=Math.min(r,1.15);this.fk('boom',x,y+r*.4,z,r*.7,r*.92,.44,WHITE,{dl,rot:rr(-.2,.2),flip:R()<.5?1:-1});this.gd.put(r>.6?'crater':'burn',x,z,r>.6?r*1.08:r*1.1,r>.6?2.4:1.2,{dl:dl+.04,cool:.5,grow:.09});if(this.load<900)this.sparks(x,y+.2,z,5,r*5,K('#ffb52e'),.05,.35,dl+.05)}
  ice(x,y,z,n,r,s=.22,hold=.6){for(let i=0;i<n;i++){const a=i/n*TAU+R()*.7,q=r*rr(.35,1),h=s*rr(.7,1.3),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;this.mesh('shard',X,y-h,Z,X+Math.cos(a)*h*.45,y+h*.35,Z+Math.sin(a)*h*.45,.09+R()*.05,h,K('#bdeeff',1.15),-1,0,0,0,R()*.08,hold*rr(.8,1.1))}}
  /** crescent swipe facing yaw */
  slash(x,y,z,yaw,s,c,tilt=.35,life=.26,flip=1,dl=0,c2=HOT){_e.set(-Math.PI/2+tilt,0,0);_q.setFromEuler(_e);_q2.setFromAxisAngle({x:0,y:1,z:0},yaw+Math.PI+(flip>0?0:0));_q2.multiply(_q);if(flip<0){_e.set(0,Math.PI,0);_q.setFromEuler(_e);_q2.multiply(_q)}qa[0]=_q2.x;qa[1]=_q2.y;qa[2]=_q2.z;qa[3]=_q2.w;this.d(10,x,y,z,s*.8,s,life,c,1,c2,dl,0,qa,0,0,0,.02)}
  num(x,y,z,d,style=0,size=.3,pop=1.1,pre='',life=.62,dx=0){const s=pre+(typeof d==='string'?d:fmt(d));let w=0;for(const ch of s)w+=this.gw[GI[ch]??0]||.5;const P=this.nm,b=this.now;if(this.hw){const q=Math.max(0,this.hw-w*size*pop*.5-.12);x=Math.max(this.cx-q,Math.min(this.cx+q,x))}let cx=-w/2;for(const ch of s){const gi=GI[ch];if(gi===undefined)continue;const gw=this.gw[gi];const i=P.next(b+life),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=b;a[i+4]=gi;a[i+5]=(cx+gw/2)*1.05;a[i+6]=style;a[i+7]=size;a[i+8]=life;a[i+9]=dx;a[i+10]=pop;a[i+11]=1;cx+=gw}}
  bar(x,y,z,f,tr,sh,al,w,h,kind){const P=this.hb;if(P.hi>=P.cap-1)return;const i=P.next(1),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=f;a[i+4]=tr;a[i+5]=sh;a[i+6]=al;a[i+7]=w;a[i+8]=h;a[i+9]=kind}
  /** damage number with per-enemy merging */
  dmg(id,x,y,z,d,crit,grade=1,sum=false){let r=this.acc.get(id);if(!r)this.acc.set(id,r={id,s:0,t0:this.now,t:-9,c:0,k:0,x:0,y:0,z:0});if(!r.s&&!r.c&&!r.k)r.t0=this.now;r.x=x;r.y=y;r.z=z;if(sum)r.k+=d;else if(crit)r.c+=d;else r.s+=d;if(this.now-r.t>.26&&this._num(r)){r.s=r.c=r.k=0;r.t=this.now}}
  _num(r){const L=this.nl||(this.nl=[]),n=this.now;for(let i=L.length-1;i>=0;i--)if(L[i].u<n)L.splice(i,1);if(L.length>=9)return false;const v=r.s+r.c+r.k,st=r.k>r.c+r.s?2:r.c>r.s?1:0,size=[.21,.27,.31][st],str=fmt(v);let w=0;for(const c of str)w+=(this.gw[GI[c]??0]||.5)*size*1.1;const h=size*.86;
    for(let k=0;k<3;k++){const Y=r.y+k*h*1.05/.605,X=r.x,S=(Y-.36)*.605-r.z*.97;let ok=true;for(const o of L){const a=n-o.t,oy=o.y+.3*Math.min(1,a*3),ix=Math.min(X+w/2,o.x+o.w/2)-Math.max(X-w/2,o.x-o.w/2),iy=Math.min(S+h/2,oy+o.h/2)-Math.max(S-h/2,oy-o.h/2);if(ix>0&&iy>0&&ix*iy>.22*Math.min(w*h,o.w*o.h)){ok=false;break}}if(ok){const i0=this.nm.i,en=this.ens&&this.ens.get(r.id);this.num(X,Y,r.z+.02,v,st,size,st?1.5:1.3,'',.42,rr(.03,.1)*(R()<.5?-1:1));L.push({x:X,y:S,w,h,t:n,u:n+.42,i0,c:str.length,e:en?r.id:null,dx:en?X-en.x:0,dz:en?r.z+.02-en.z:0,sz:w/2*1.3+.12});return true}}return false}
  /** 떠 있는 피해 숫자가 맞은 적을 따라간다 */
  _follow(){const L=this.nl,P=this.nm;if(!L||!this.ens)return;for(const o of L){if(o.e==null||o.u<this.now)continue;const r=this.ens.get(o.e);if(!r)continue;const q=Math.max(0,this.hw-o.sz),X=Math.max(this.cx-q,Math.min(this.cx+q,r.x+o.dx)),Z=r.z+o.dz;for(let j=0;j<o.c;j++){const i=(o.i0+j)%P.cap;if(P.a[i*P.st+3]!==o.t)continue;P.a[i*P.st]=X;P.a[i*P.st+2]=Z;if(i<P.lo)P.lo=i;if(i>P.hi)P.hi=i}}}
  frame(dt){this._follow();this.now+=dt;uni.uT.value=this.now;this.gd.now=this.now;this.dt=dt;this.load*=Math.exp(-dt*5);this.area*=Math.exp(-dt*1.9);{const D=uni.uDim,v=Math.max(.1,1/(1+Math.max(0,this.area-15)/9));D.value+=(v-D.value)*(1-Math.exp(-dt*(v<D.value?30:4)))}this.hitN=0;
    for(const[id,r]of this.acc){if(r.s+r.c+r.k>0){if(this.now-r.t>.26){if(this._num(r)){r.s=r.c=r.k=0;r.t=this.now}else if(this.now-r.t0>.9)r.s=r.c=r.k=0}}else if(this.now-r.t>1)this.acc.delete(id)}}
  /** 고른 친구 둘레의 가는 고리 */
  fk0(x,y,z,r,t){this.dd(15,x,y,z,r,K('#ffffff'),.9,K('#ffffff'),t*.5,.002)}
  flush(){this.gd.frame(this.now,this.dt||0);this.fi.done();for(const p of this.ring)p.flush(this.now);{let n=0;for(const k in this.m)if(this.m[k].mesh.visible)n++;for(const k in this.m)this.m[k].mesh.children[0].visible=n<4||k==='bomb'||k==='missile';for(const k in this.mi)this.mi[k].mesh.children[0].visible=n<4;/* 붐빌 때 작은 날아가는 것의 바깥선은 생략: 그리기 호출 40 이하 */}this.nm.flush(this.now);this.pp.done();this.dp.done();this.hb.done();for(const k in this.mi)this.mi[k].done();this.di.done();this.ni.done()}
  startImmediate(){this.fi.begin();this.pp.begin();this.dp.begin();this.hb.begin();for(const k in this.mi)this.mi[k].begin();this.di.begin();this.ni.begin()}
  /** persistent hex shield */
  shield(x,y,z,r,c,al=1){const P=this.di;if(P.hi>=P.cap-1)return;const i=P.next(1),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=this.now-10;a[i+4]=a[i+5]=r;a[i+6]=r*1.25;a[i+7]=1e3;a[i+8]=c[0];a[i+9]=c[1];a[i+10]=c[2];a[i+11]=al;a[i+12]=1.8;a[i+13]=20;a[i+14]=0;a[i+15]=1}
  /** persistent number badge */
  badge(x,y,z,str,style=0,size=.24){const P=this.ni;let w=0;for(const ch of str)w+=this.gw[GI[ch]??0]||.5;let cx=-w/2;for(const ch of str){const gi=GI[ch];if(gi===undefined||P.hi>=P.cap-1)continue;const gw=this.gw[gi],i=P.next(1),a=P.a;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=this.now-10;a[i+4]=gi;a[i+5]=(cx+gw/2)*1.05;a[i+6]=style;a[i+7]=size;a[i+8]=1e4;a[i+9]=0;a[i+10]=1;a[i+11]=1;cx+=gw}}
  /** things breaking like glass */
  shatter(x,y,z,r,c,n=14){for(let i=0;i<n;i++){const a=i/n*TAU+R()*.4,e=rr(.1,1.3),X=x+Math.cos(a)*r*Math.cos(e*.9),Y=y+Math.sin(e)*r,Z=z+Math.sin(a)*r*Math.cos(e*.9),q=rr(.7,1.6);this.mesh('glass',X,Y,Z,X+Math.cos(a)*q,.05,Z+Math.sin(a)*q,rr(.45,.75),rr(.09,.2)*Math.min(1.6,r),c,rr(9,16),0,rr(.15,.4),0,0,.12)}this.p(2,x,y+r*.4,z,0,0,0,.22,r*1.3,.3,c,1,.7);this.shock(x,y+.05,z,r*1.7,c,.35);this.sparks(x,y+r*.4,z,8,4,WHITE,.045,.35)}
  im(k,x,y,z,dx,dy,dz,sc,c){const P=this.mi[k];if(P.hi>=P.cap-1)return;const i=P.next(1),a=P.a;a[i]=x-dx;a[i+1]=y-dy;a[i+2]=z-dz;a[i+3]=this.now-2;a[i+4]=x;a[i+5]=y;a[i+6]=z;a[i+7]=.03;a[i+8]=a[i+9]=a[i+10]=0;a[i+11]=sc;a[i+12]=c[0];a[i+13]=c[1];a[i+14]=c[2];a[i+15]=-1;a[i+16]=9e3;a[i+17]=a[i+18]=a[i+19]=0}
  /** persistent mark facing the camera */
  dc2(ty,x,y,z,s,c,al,c2){if(this.dp.hi>=this.dp.cap-1)return;this._d(this.dp,ty,x,y,z,s,s,1e4,c,al,c2,0,QC,0,0,0,.05,this.now-1500,1)}
  /** persistent shape with explicit age */
  ddt(ty,x,y,z,s,c,al,c2,age,life){if(this.dp.hi>=this.dp.cap-1)return;this._d(this.dp,ty,x,y,z,s,s,life,c,al,c2,0,QF,0,0,0,.002,this.now-age,1)}

  /* ================= attacks ================= */
/** M: {x,y,z 무기 끝 · cx,cy,cz 어깨 · r 무기 길이 · a 방향각(도, 아래로 +) · left · dl 닿는 순간까지} */
  atk(kind,id,g,x,y,z,tx,ty,tz,tt,crit,M,cls){const col=UC[id]||GC[g]||'#fff',cl=K(col),busy=this.load>1300&&g<5,L=Math.hypot(tx-x,tz-z),D=M.a*Math.PI/180;tt=Math.max(tt||0,.05);
    if(kind==='melee'||kind==='slash'){const dl=Math.max(0,M.dl-.035),thr=cls==='stab'||cls==='punch'||cls==='throw',no=cls==='bite'||cls==='hop'||cls==='flap'||cls==='cast'||cls==='cannon';if(busy)return;
      if(thr)this.fk('stab',M.x,M.y,M.z,.12+g*.03,.2+g*.05,.17,cl,{rot:M.left?Math.PI+D:-D,dl});
      else if(!no){const sd=z<0?1:0,W=this.bigT||(this.bigT=[-9,-9]),big=g>4&&this.now-W[sd]>.2;if(big)W[sd]=this.now;const R=Math.min(Math.max(.34,M.r)*1.1,big?(g>5?.82:.72):g>4?.56:.5),k=.42,ux=tx-M.cx,uz=tz-M.cz,ul=Math.hypot(ux,uz)||1,q=Math.min(g>4?.62:.46,ul*(g>4?.55:.42)),X=M.cx+ux/ul*q,Z=M.cz+uz/ul*q,A=this.sa(ux,uz),fl=M.left?-1:1,ro=A-(M.left?-.12:.12);
        this.fk('brush',X,M.cy,Z,R*.96,R*1.06,big?.2:.17,cl,{rot:ro,flip:fl,dl,keep:1,top:1});if(big)this.fk('brush',X,M.cy,Z,R*.74,R*.86,.17,WHITE,{rot:ro+.2*fl,flip:fl,dl:dl+.034,keep:1,top:1,al:.9});if(cls==='spin')this.fk('brush',X,M.cy,Z,R*.8,R*.9,.17,cl,{rot:ro+2.6,flip:fl,dl:dl+.05,keep:1,top:1})}
      if(cls==='smash'&&g>2)this.fk('dust',tx,.02,tz,.16+g*.03,.3+g*.05,.34,WHITE,{mode:3,dl:M.dl});
      if(L>M.r+.75&&!no)this.fk('wave',M.x,M.y,M.z,.16+g*.02,.2+g*.03,Math.max(.12,tt),cl,{rot:this.sa(tx-x,tz-z),dl,vx:(tx-M.x)/Math.max(.12,tt),vy:(ty-M.y)/Math.max(.12,tt),vz:(tz-M.z)/Math.max(.12,tt)});return}
    const sx=M.x,sy=M.y,sz=M.z,PJ=PROJ[id],A=this.sa(tx-x,tz-z),gun=kind==='bullet'||cls==='gun'||cls==='cannon'||kind==='bomb';
    if(!busy)this.fk(gun?'muzzle':'glint',sx,sy,sz,.08+g*.018,.12+g*.028,gun?.09:.12,gun?K('#ffd84a'):cl,{rot:gun?A:R()});
    if(kind==='laser'){this.b(1,sx,sy,sz,tx,ty,tz,.2,.05+g*.012,cl,1,1,0);return}
    if(kind==='note'){for(let i=0;i<(busy?1:2);i++)this.p(26,sx,sy,sz,(tx-sx)/tt,(ty-sy)/tt+2.2*tt,(tz-sz)/tt,tt+.05,.16,.19,i?K('#ff9ad8'):cl,1,.1,-4.4,0,rr(-.4,.4),rr(-3,3),0,cl,i*.05);return}
    const q=PJ||['orb',col,.3,0],l=PLEN[g]||.24,k=q[0]==='bullet'?.7:1,h=L*.14*q[2];this.mesh(q[0],sx,sy,sz,tx,ty,tz,tt,l*.5*k,K(q[1]),q[3],0,h,0);if(!busy||g>3)this.b(0,sx,sy,sz,tx,ty,tz,0,.02+l*.1,cl,.75,tt,.28,0,h,0);
    if(!busy&&(id==='fox'||id==='heli'||id==='s42'))this.p(22,sx-(M.left?-.2:.2),sy,sz,M.left?1:-1,1.7,rr(-.4,.4),.42,.032,.03,WHITE,1,0,-7)
  }
  hit(kind,x,y,z,crit,id,g){if(++this.hitN>(this.q?9:6)||(this.load>1500&&!crit&&g<5))return;const T0=HITS[id]||(U_(id)&&HITS[id[0]+'*'])||['impact','#ffe9b8',''],s=(.2+g*.022)*(crit?1.4:1),stand=T0[0]==='fire'||T0[0]==='ice'||T0[0]==='coin'||T0[0]==='soul',cr=false;if(T0[0]==='impact'&&T0[2]!=='rock'&&T0[2]!=='bone')return;if(T0[0]==='ice')return;
    this.fk(cr?'crit':T0[0],x,stand?.05:y,z,s*.75,s*(stand?1.15:1),stand?.3:crit?.24:.19,cr?WHITE:K(T0[1]),{rot:stand?0:R()*6,mode:stand?3:0,flip:stand||R()<.5?1:-1});
    if(this.load<900&&this.now-(this.mkT||-9)>.09){const m=T0[0]==='fire'?'burn':T0[0]==='poison'?'poison':T0[0]==='zap'?'volt':0;if(m){this.mkT=this.now;this.gd.put(m,x,z,.2+g*.012,m==='volt'?.7:1.1,{cool:m==='poison'?0:.7,grow:.08})}}if(this.load>420)return;const n=crit?4:2;
    if(T0[2]==='rock')this.burst(49,x,y,z,n,2.2,.45,.07,.04,K('#a08a72'),0,-8,.4,1);else if(T0[2]==='bone')this.burst(48,x,y,z,n-1,2.2,.45,.08,.05,K('#fff3d6'),0,-8,.4,1);else if(crit)this.sparks(x,y,z,4,4.5,K(T0[1]),.045,.26)}
  aoe(kind,x,z,r){r=Math.max(.3,Math.min(r||.6,1.6));if(kind==='bomb'||kind==='fire'){this.boom(x,.06,z,Math.min(r,.65));return}const G=this.gd;if(kind==='slash')G.put('gash',x,z,r*.62,.8,{rot:rr(-.6,.6),c:K('#ffb08a'),grow:.07});else if(kind==='bolt')G.put('volt',x,z,r*.6,.8,{cool:.6});else if(kind==='note')this.fk('magic',x,.4,z,.16,.3,.26,K('#ffd75c'));if(kind==='rock'){G.put('dent',x,z,r*.62,.8,{al:.8,grow:.06});this.fk('dust',x,.02,z,r*.3,r*.55,.36,WHITE,{mode:3})}}

  /* ================= skills ================= */
  skill(n,o){const f=SK[n];if(BIG.has(n)){const B=this.big||(this.big=[-9,-9]),i=o.side|0;if(B[i]>this.now){const t=TGT.has(n);this.fk('impact',t?o.x:o.x2??o.x,.45,t?o.z:o.z2??o.z,.2,.38,.2,K('#ffe08a'),{rot:R()*6});return}B[i]=this.now+.5}if(f)f(this,o);else this.fk('magic',o.x,o.y+.4,o.z,.3,.6,.35,K('#ffe08a'))}

  /* ================= game moments ================= */
  land(x,y,z,g){this.fk('dust',x,y+.01,z+.05,.3+g*.03,.42+g*.06,.38,WHITE,{mode:3,keep:1});if(g>3){this.fk('pillar',x,y,z,.5,.6+g*.08,.34,K(GC[g]),{mode:3,keep:1});this.fk('magic',x,y+.5,z,.3,.55,.4,K(GC[g]),{dl:.04,keep:1})}}
  dropTrail(x,y,z,g,t){const c=K(GC[g]||'#fff',1.4);this.b(0,x,y+4.5,z,x,y+.4,z,0,.16+g*.02,c,.7,t,.7)}
  merge(x,y,z,g){const c=K(GC[g]||'#fff'),k=.55+g*.09;this.fk('impact',x,y+.45,z,.3,.55+g*.07,.2,WHITE,{keep:1});this.fk('pillar',x,y,z,k,k*1.5,.4,c,{mode:3,dl:.05,keep:1});this.fk('ring',x,y+.04,z,.3,.7+g*.13,.36,c,{mode:1,dl:.05,keep:1});this.fk('dust',x,y,z+.06,.35,.5+g*.06,.42,WHITE,{mode:3,dl:.06,keep:1});this.fk('magic',x,y+.55,z,.3,.5+g*.08,.45,c,{dl:.12,keep:1});
    for(let i=0;i<6+g*2;i++){const a=i/(6+g*2)*TAU+R()*.4,v=rr(1.5,3);this.p(i%3?21:1,x,y+.4,z,Math.cos(a)*v,rr(2.2,4.2),Math.sin(a)*v,rr(.6,.95),.15,.04,i%2?c:K('#ffd84a'),1,0,-6.5,.8,R()*6,rr(-9,9))}if(g>4)this.shakeCb(.22)}
  evolve(x,y,z){const p=K('#ff3a40'),b=K('#ffc83a'),D=.5;for(let i=0;i<14;i++){const a=i/14*TAU,r=rr(1.1,1.9);this.fk('soul',x+Math.cos(a)*r,y+.3,z+Math.sin(a)*r*.8,.13,.05,.46,i%2?p:b,{vx:-Math.cos(a)*r/.46,vz:-Math.sin(a)*r*.8/.46,rot:Math.atan2(Math.sin(a)*.87,-Math.cos(a))+Math.PI/2,dl:rr(0,.1),keep:1})}this.fk('ring',x,y+.04,z,1.7,.4,.5,p,{mode:1,keep:1});
    this.fk('impact',x,y+.6,z,.7,1.4,.24,WHITE,{dl:D,keep:1});this.fk('pillar',x,y,z,1.3,2.3,.6,p,{mode:3,dl:D,keep:1});this.fk('fire',x,y,z-.1,.7,.95,.7,WHITE,{mode:3,dl:D+.05,keep:1});this.fk('ring',x,y+.05,z,.4,1.7,.42,b,{mode:1,dl:D,keep:1});this.fk('dust',x,y,z+.1,.6,1.1,.5,WHITE,{mode:3,dl:D+.04,keep:1});this.fk('crack',x,y+.012,z,.7,.75,1.4,WHITE,{mode:1,dl:D,al:.7,keep:1});
    for(let i=0;i<18;i++){const a=R()*TAU,v=rr(1.4,3.4);this.p(i%3===0?21:1,x,y+.5,z,Math.cos(a)*v,rr(2,5),Math.sin(a)*v,rr(.8,1.4),.17,.04,i%2?p:GOLD,1,0,-4.5,.7,R()*6,rr(-8,8),0,GOLD,D)}setTimeout(()=>this.shakeCb(.4),D*1e3)}
  poof(x,y,z,c=SMK){this.fk('smoke',x,y+.35,z,.3,.5,.4,c,{keep:1});this.fk('magic',x,y+.4,z,.2,.42,.36,GOLD,{dl:.05,keep:1})}
  kill(x,y,z,big,gold){const D=K('#6a5c68'),m=big?5:this.load>1100?1:3;for(let i=0;i<m;i++){const a=i/m*TAU+R(),q=big?.34:.1;this.fk('smoke',x+Math.cos(a)*q,y,z+Math.sin(a)*q*.6,big?.34:.13,big?.62:.25,big?.6:.36,i?D:K('#8d7d88'),{vx:Math.cos(a)*.5,vy:.5,vz:Math.sin(a)*.3,dr:3,rot:R()*6,flip:R()<.5?1:-1,dl:i*.018,keep:1})}const n=big?14:this.load>1100?1:2;for(let i=0;i<n;i++){const a=R()*TAU,v=rr(.5,big?3.2:1.1);this.p(22,x,y,z,Math.cos(a)*v,rr(2.6,big?5.4:3.4),Math.sin(a)*v,rr(.6,big?1.4:.85),big?.13:.09,.07,WHITE,1,0,-10,0,R(),rr(-4,4))}}
  /** variety of deaths. kind of the killing blow decides the flavour */
  death(style,x,y,z){if(style==='ice'){this.fk('icebreak',x,y+.1,z,.3,.5,.42,WHITE,{keep:1});this.gd.put('frost',x,z,.3,1.1,{grow:.08});return}if(style==='fire')this.gd.put('burn',x,z,.26,1.3,{cool:.6});const f={ice:['ice','#ffffff'],fire:['fire','#ffffff'],soul:['soul','#d9c8ff'],boom:['boom','#ffffff'],slash:['impact','#ffffff']}[style];if(f)this.fk(f[0],x,style==='ice'||style==='fire'||style==='soul'?.03:y,z,.22,.36,.38,K(f[1]),{mode:style==='boom'||style==='slash'?0:3});else this.burst(21,x,y,z,3,1.9,.55,.11,.04,GOLD,.1,-6,.5,1)}
  /** dust and flecks thrown away from the attacker */
  /** 닿은 순간. (x,y,z) 닿은 점, (dx,dz) 맞은 방향. 붐비면 조각만 준다 */
  strike(x,y,z,dx,dz,g,crit,c,boss){const L=this.load,n=L>1100?0:L>600?2:crit?5:3,s=(.25+g*.02)*(crit?1.4:1)*(boss?1.25:1);this.fk('splat',x-dx*.06,y,z,s*1.2,s*.95,.1,crit?K('#ff3b22'):g&1?K('#ff7a26'):K('#ff9a2e'),{rot:this.sa(dx,dz)+rr(-.2,.2),flip:R()<.5?1:-1,keep:1,top:1});if(L<700&&crit)this.fk('stab',x+dx*.2,y,z+dz*.14,s*.55,s*.95,.13,crit?K('#ffe08a'):WHITE,{rot:this.sa(dx,dz),dl:.05,keep:1});
    for(let i=0;i<n;i++)this.fk('chip',x,y,z,.05+R()*.03,.04,.42,i&1?K('#fff0c8'):c,{dl:.05,vx:dx*rr(1.2,2.8)+rr(-.5,.5),vy:rr(1.5,2.7),vz:dz*rr(.4,1.2)+rr(-.3,.3),g:-11,rot:R()*6,rv:rr(-14,14),keep:1});if(L<900)this.fk('dust',x+dx*.08,.02,z+.1,.12,crit?.27:.2,.26,WHITE,{mode:3,keep:1})}
  /** 칸 위에 선 유닛 발밑의 큰 자국(길까지 이어짐) */
  both(n,x,z,s,life,o){this.gd.put(n,x,z,s,life,{...o,y:.35,keep:1})}
  /** 두 점 사이를 가르는 긴 자국 */
  scar(n,x,z,X,Z,w,life,o){const L=Math.hypot(X-x,Z-z)/2;this.gd.put(n,(x+X)/2,(z+Z)/2,L,life,{rot:this.sa(X-x,Z-z),sx:w/L,keep:1,...o})}
  /** (x,z)에서 r 안의 길 위 점 n개 */
  spots(x,z,r,n,f){let k=0,S=R()*PATH.length|0;for(let i=0;i<PATH.length&&k<n;i++){const a=PATH[(S+i*7)%PATH.length];if(Math.max(Math.abs(a[0]-x),Math.abs(a[1]-z))<=r){f(a[0]+rr(-.15,.15),a[1]+rr(-.12,.12),k);k++}}}
  tornado(x,y,z,d,c=K('#dff4ff'),s=1){this.fk('twist',x,y,z,.42*s,.66*s,d,c,{mode:3,loops:Math.max(1,Math.round(d/.34)),keep:1,al:.95});this.both('swirl',x,z,.72*s,d+.5,{c});this.fk('dust',x,y,z+.05,.35*s,.5*s,.4,WHITE,{mode:3,keep:1});for(let i=0;i<5;i++){const a=R()*TAU;this.p(24,x+Math.cos(a)*.3*s,y+.2,z+Math.sin(a)*.2*s,Math.cos(a+1.6)*1.3*s,rr(.6,1.5),Math.sin(a+1.6)*1.1*s,rr(.6,1),.12,.06,K('#8fe07a'),1,0,-1,.4,R()*6,9,0,WHITE,rr(0,d*.5))}}
  demote(x,y,z){this.puff(x,y+.35,z,10,1.4,.28,K('#6a4a8a'),.7);for(let i=0;i<3;i++)this.p(39,x+rr(-.25,.25),y+1.25,z,0,-1.1,0,.6,.13,.1,K('#c06aff',1.1),1,0,0,0,0,0,0,WHITE,i*.1);this.shock(x,y+.05,z,.8,K('#a04aff',1.4),.4)}
  heal(x,y,z,r=.7){const c=K('#6dff7a',1.4);this.shock(x,.08,z,r*1.6,c,.6);this.d(8,x,.07,z,r,r*1.5,.9,c,.7);for(let i=0;i<10;i++){const a=R()*TAU,q=R()*r;this.p(i%3?1:28,x+Math.cos(a)*q,rr(.1,.6),z+Math.sin(a)*q,0,rr(.9,1.8),0,rr(.7,1.1),.15,.05,i%3?c:K('#7dff8a',1.1),1,i%3?.6:.05,0,0,0,0,0,WHITE,rr(0,.4))}}
  slam(x,z,r){this.fk('quake',x,-.02,z-.1,r*.7,r*1.05,.55,WHITE,{mode:3,keep:1});this.both('dent',x,z,r*1.15,2.6,{keep:1,grow:.08});this.fk('dust',x,.01,z+.2,r*.8,r*1.3,.55,WHITE,{mode:3,keep:1});for(let i=0;i<7;i++){const a=R()*TAU,q=r*rr(.8,1.8);this.mesh('rock',x,.1,z,x+Math.cos(a)*q,-.1,z+Math.sin(a)*q,rr(.5,.8),rr(.07,.16),K('#a88763'),8,0,rr(.7,1.4),0)}this.shakeCb(.7)}
  /** last enemy of a wave */
  clear_(x,z){const c=K('#ffd84a',1.6);this.d(9,x,.4,z,.6,2.1,1.1,c,.9,HOT);this.shock(x,.1,z,2.3,c,.7);for(let i=0;i<26;i++){const a=i/26*TAU,v=rr(1.6,3.6);this.p([21,1,31][i%3],x,.4,z,Math.cos(a)*v,rr(2,4.4),Math.sin(a)*v,rr(.8,1.4),.16,.05,K(['#ffd84a','#ff7a9a','#6fd8ff','#9af06a'][i&3],1.25),1,.1,-5,.7,R()*6,rr(-8,8))}}
  mission(pts,hidden){const c=K(hidden?'#ffcf3e':'#8fe0ff',1.7),n=pts.length;let mx=0,mz=0;for(const q of pts){mx+=q[0]/n;mz+=q[1]/n}
    pts.forEach((q,i)=>{const dl=i*.09;this.d(9,q[0],.38,q[1],.5,.95,1.2,c,.5,c,dl);this.c(0,q[0],.35,q[1],.3,.36,hidden?3.2:1.8,.8,c,.55,.95,dl);for(let k=0;k<5;k++)this.p(k%2?21:1,q[0],.7,q[1],rr(-1.4,1.4),rr(2.2,4),rr(-1.2,1.2),rr(.7,1.1),.15,.04,k%2?GOLD:c,1,k%2?.05:.7,-5,.5,R()*6,rr(-8,8),0,WHITE,dl);
      if(hidden&&n>1){const b=pts[(i+1)%n];this.b(1,q[0],.8,q[1],b[0],.8,b[1],1.2,.3,K('#ff9a00',2),1,1,0,0,0,0,.35+dl);this.b(0,q[0],.75,q[1],mx,1.1,mz,0,.16,HOT,1,.5,.6,0,.8,0,1+dl*.5)}});
    if(hidden){this.d(2,mx,.42,mz,.6,2.3,1.7,c,.95,HOT,.7);this.p(2,mx,1.1,mz,0,0,0,.5,.5,1.7,HOT,1,.7,0,0,0,1,0,c,1.45);this.shock(mx,.42,mz,3.6,c,.7,1,1.45);for(let i=0;i<34;i++){const a=R()*TAU,v=rr(1.4,4);this.p([22,21,1][i%3],mx,1,mz,Math.cos(a)*v,rr(2.4,5.4),Math.sin(a)*v,rr(.9,1.6),.17,.08,i%3?GOLD:WHITE,1,.05,-6,.5,R()*6,rr(-8,8),0,WHITE,1.45)}this.shakeCb(.3)}}
  /** sustained aura particles, called with chance by view */
  sparkle(x,y,z,c,c2){const a=R()*TAU,r=rr(.25,.46);this.p(R()<.6?1:42,x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r,0,rr(.5,1),0,rr(.8,1.3),rr(.05,.1),.01,c,1,.65,0,0,0,R()<.5?1:2,0,c2)}
  flame(x,y,z,c,c2){const a=R()*TAU,r=rr(.16,.4),s=rr(.2,.34);this.p(R()<.5?6:7,x+Math.cos(a)*r,y+.18,z+Math.sin(a)*r-.05,-Math.cos(a)*.15,rr(.6,1.15),0,rr(.4,.65),s,s*.35,c,.75,.45,0,0,rr(-.15,.15),0,0,c2)}
}
/* every named skill */
const from=o=>o.ux!=null?{...o,x:o.ux,y:.35,z:o.uz}:o;
const eachRay=(n,f)=>{for(let i=0;i<n;i++)f(i/n*TAU+R()*.3,i)};
const SK={
 snipe(F,o){{const X=o.x2??o.x,Z=o.z2??o.z,a=o.ux??o.x,b=o.uz??o.z;F.scar('beam',a,b,X,Z,.3,1.2,{c:K('#ff7a5a'),cool:.5,grow:.04});F.gd.put('crater',X,Z,.8,2,{dl:.05,cool:.5})}const X=o.x2??o.x,Z=o.z2??o.z,sx=o.ux??o.x,sz=o.uz??o.z,y=.85,L=Math.hypot(X-sx,Z-sz)||1,dx=(X-sx)/L,dz=(Z-sz)/L;F.b(1,sx+dx*.6,y,sz+dz*.6,X,.45,Z,.22,.09,K('#ff3b30'),1);F.fk('muzzle',sx+dx*.7,y,sz+dz*.7,.35,.5,.12,K('#ffd84a'),{rot:F.sa(dx,dz),keep:1});F.fk('smoke',sx+dx*.6,y,sz+dz*.6,.2,.34,.45,WHITE,{});F.fk('crit',X,.45,Z,.5,.8,.3,WHITE,{dl:.05,keep:1});F.shakeCb(.22)},
 luckBomb(F,o){const e0=o.e,X=o.x,Z=o.z,r=Math.min(o.r||1.2,2.4),fly=o.ux!=null,d=fly?.36:0;o=from(o);if(fly){F.mesh('bomb',o.x,o.y+.6,o.z,X,.25,Z,.36,.24,K('#e8a51c'),9,0,1.3,0);F.b(0,o.x,o.y+.6,o.z,X,.25,Z,0,.12,K('#ffe07a',1.5),1,.36,.5,0,1.3,0)}if(e0){F.shock(X,.1,Z,.9,GOLD,.35,1,d);F.p(15,X,.5,Z,0,0,0,.35,.7,.15,GOLD,1,.5,0,0,0,0,0,GOLD,d);F.burst(24,X,.4,Z,5,1.4,.7,.12,.06,K('#59d83c',1.2),.05,-3,1,1,GOLD,1,d);return}F.boom(X,.05,Z,r*.85,K('#ffc02a',1.6),K('#b6ff5a',1.5),d);for(let i=0;i<14;i++){const a=R()*TAU,v=rr(1.4,3.2);F.p([24,21,22][i%3],X,.35,Z,Math.cos(a)*v,rr(2.4,4.6),Math.sin(a)*v,rr(.7,1.1),.15,.07,i%3===0?K('#59d83c',1.2):i%3===1?GOLD:WHITE,1,.05,-7,.6,R()*6,rr(-8,8),0,WHITE,d)}F.shakeCb(.2)},
 blizzard(F,o){F.shakeCb(.25);F.gd.freezeAll(o.x,o.z,2.1);const S=o.z<0?1:0;for(let i=0;i<9;i++){const a=PATH[(i*7+S)%PATH.length],d=.05+Math.hypot(a[0]-o.x,a[1]-o.z)*.07;F.fk('ice',a[0]+rr(-.15,.15),-.02,a[1]-.28,.22,rr(.28,.36),1.1,WHITE,{mode:3,dl:d,keep:1,under:1})}for(let i=0;i<14;i++)F.b(0,rr(2,5),rr(.6,2.4),rr(-5.5,4.5),rr(-6,-3),.4,rr(-4,6),0,.035,K('#eaf8ff'),.7,.5,.5,0,.3,0,rr(0,1));for(let i=0;i<20;i++)F.p(23,rr(-3,5),rr(.8,3),rr(-5,5),rr(-5,-3),-1.2,1.5,rr(.6,1),rr(.09,.16),.06,WHITE,1,0,0,.4,R()*6,rr(-5,5),0,WHITE,rr(0,1))},
 pierceArrow(F,o){{const a=o.ux??o.x,b=o.uz??o.z,X=o.x2??o.x,Z=o.z2??o.z-4,k=Math.max(5,Math.hypot(X-a,Z-b))/(Math.hypot(X-a,Z-b)||1);F.scar('beam',a,b,a+(X-a)*k,b+(Z-b)*k,.7,1.9,{c:K('#ff9a3a'),cool:.7,grow:.24})}const X0=o.x2??o.x,Z0=o.z2??o.z-4,sx=o.ux??o.x,sz=o.uz??o.z,L=Math.hypot(X0-sx,Z0-sz)||1,k=Math.max(L,5)/L,X=sx+(X0-sx)*k,Z=sz+(Z0-sz)*k,tt=.24;F.mesh('arrow',sx,.6,sz,X,.4,Z,tt,.62,K('#ffb02e'),-1,0,0,0,0,0,0,.6);F.b(0,sx,.6,sz,X,.4,Z,0,.16,K('#ff7a1e'),1,tt,.8);for(let i=1;i<6;i++){const q=i/6;F.fk('fire',sx+(X-sx)*q,.02,sz+(Z-sz)*q,.18,.3,.36,WHITE,{mode:3,dl:tt*q,keep:1})}F.shakeCb(.1)},
 execute(F,o){F.gd.put('claws',o.x,o.z,.85,1.8,{c:K('#ff7ab0'),dl:.08,rot:rr(-.4,.4),grow:.08});const x=o.x,z=o.z,c=K('#ff4a8e');F.fk('slash',x-.1,.55,z,.55,.75,.2,c,{rot:.7,keep:1});F.fk('slash',x+.1,.55,z,.55,.75,.2,c,{rot:Math.PI-.7,flip:-1,dl:.08,keep:1});F.fk('crit',x,.5,z,.35,.6,.26,WHITE,{dl:.16});F.shakeCb(.16)},
 banana(F,o){F.gd.put('goo',o.x,o.z,(o.r||.8)*1.05,5,{c:K('#ffd83a'),dl:o.ux!=null?.34:0});const X=o.x,Z=o.z,fly=o.ux!=null,d=fly?.36:0,f=from(o);if(fly)F.mesh('banana',f.x,f.y+.6,f.z,X,.15,Z,.36,.27,WHITE,13,0,1.1,0);F.fk('impact',X,.3,Z,.25,.5,.2,K('#ffe23a'),{dl:d});F.fk('dust',X,.01,Z,.3,.5,.4,K('#fff3a8'),{mode:3,dl:d})},
 moon(F,o){F.spots(o.x,o.z,(o.r||2),o.r<1?0:6,(x,z,i)=>F.gd.put(i%3?'gash':'claws',x,z,.66,2,{rot:rr(-1.2,1.2),sx:i%3?.7:1,c:K('#cfdcff'),dl:.08+i*.04,grow:.08}));if(o.r<1)F.gd.put('gash',o.x,o.z,.42,1.1,{rot:rr(-1,1),c:K('#a9c6ff'),grow:.07});const r=Math.min(o.r||2.5,2.1),small=r<1,y=o.y+.45,c=K('#bcd4ff');for(let i=0;i<(small?1:3);i++){const a=i/3*TAU+R()*.5,q=small?0:r*.4,R0=small?.55:r*.4;F.fk('slash',o.x+Math.sin(a)*q,y,o.z+Math.cos(a)*q*.8,R0*.8,R0,.24,c,{rot:F.sa(Math.sin(a),Math.cos(a)),flip:i%2?1:-1,dl:.06+i*.05,keep:1})}if(!small){for(let i=0;i<6;i++){const a=R()*TAU,q=r*rr(.4,.9);F.fk('glint',o.x+Math.cos(a)*q,.5,o.z+Math.sin(a)*q,.08,.2,.3,K('#ffe27a'),{dl:rr(.12,.32)})}}},
 pouch(F,o){F.gd.put('coins',o.x,o.z,.95,2.6,{dl:.16,grow:.2});const X=o.x,Z=o.z,f=from(o);F.mesh('coin',f.x,f.y+.6,f.z,X,.2,Z,.14,.3,WHITE,16,0,.9,0);F.fk('coin',X,.02,Z,.55,.95,.6,WHITE,{mode:3,dl:.13,keep:1});F.fk('impact',X,.35,Z,.3,.55,.2,K('#ffd84a'),{dl:.13});F.burst(22,X,.5,Z,8,2.2,.8,.15,.12,WHITE,0,-10,.3,2.3,WHITE,1,.2)},
 asuraWake(F,o){F.fk('pillar',o.x,o.y,o.z,1.2,2,.55,K('#ff6a2a'),{mode:3,dl:.1,keep:1});F.fk('fire',o.x,o.y,o.z-.1,.8,1.1,.8,WHITE,{mode:3,dl:.12,keep:1});for(let i=0;i<6;i++){const a=i/6*TAU;F.fk('slash',o.x+Math.sin(a)*.5,o.y+.7,o.z+Math.cos(a)*.4,.4,.62,.24,K('#ff4a2a'),{rot:F.sa(Math.sin(a),Math.cos(a)),dl:.14+i*.03,keep:1})}F.fk('dust',o.x,o.y,o.z+.1,.6,1.1,.5,WHITE,{mode:3,dl:.12,keep:1});F.both('burn',o.x,o.z,1.05,2.6,{dl:.12,cool:.6});F.shakeCb(.35)},
 quake(F,o){F.shakeCb(.8);F.fk('dust',o.x,o.y,o.z+.1,.6,1.05,.4,WHITE,{mode:3,keep:1});F.both('dent',o.x,o.z,.72,2.4,{keep:1,grow:.07});const S=o.z<0?1:0;for(let i=0;i<11;i++){const a=PATH[(i*6+S)%PATH.length],x=a[0]+rr(-.15,.15),z=a[1]+rr(-.1,.15),d=.05+Math.hypot(x-o.x,z-o.z)*.045;F.gd.put('fissure',x,z,rr(.55,.7),2.6,{dl:d,rot:rr(-.5,.5)+(i%3?0:1.4),grow:.12});if(i%2===0)F.fk('quake',x,-.03,z-.12,.26,.38,.5,WHITE,{mode:3,dl:d,keep:1,under:1});else F.fk('dust',x,.01,z,.2,.36,.4,WHITE,{mode:3,dl:d,keep:1})}},
 roar(F,o){for(let i=0;i<5;i++){const a=i/5*TAU,q=.85;F.k(5,o.x+Math.cos(a)*q,o.y+.2,o.z+Math.sin(a)*q*.8,.12,.3,.5,i*.03,0,0,-Math.sin(a)*1.1,.35,Math.cos(a)*1.1)}for(let i=0;i<2;i++)F.fk('bolt',o.x+(i?.7:-.7),o.y,o.z-.1,.62,.68,.24,WHITE,{mode:3,dl:.12+i*.07,keep:1});F.both('volt',o.x,o.z,.85,1.5,{dl:.14,cool:.8});F.spots(o.x,o.z,1.6,3,(x,z,i)=>{F.fk('bolt',x,.02,z,.6,.7,.24,WHITE,{mode:3,dl:.2+i*.09,keep:1});F.gd.put('volt',x,z,.62,1.6,{dl:.22+i*.09,cool:.8})})},
 lightning(F,o){const x=o.x,z=o.z;F.k(5,x,2.25,z-.3,.25,.45,.42);F.fk('bolt',x,.02,z,.95,1.02,.3,WHITE,{mode:3,dl:.1,keep:1,top:1});F.fk('zap',x,.4,z,.3,.55,.3,K('#7fd0ff'),{dl:.14});F.gd.put('volt',x,z,.98,1.9,{dl:.12,cool:.8,grow:.07});F.shakeCb(.14)},
 rain(F,o){const r=o.r||1.2,n=9;F.gd.put('starburn',o.x,o.z,r*1.05,2.4,{dl:.3,cool:0,grow:.5,rot:rr(-.3,.3)});for(let i=0;i<n;i++){const a=i/n*TAU*2.4,q=Math.sqrt((i+.5)/n)*r*.85,x=o.x+Math.cos(a)*q,z=o.z+Math.sin(a)*q*.8,dl=.06+i*.055,T0=.2;F.k(7,x,4.6,z,.4,.4,T0,dl,0,0,0,-20.5,0);F.k(7,x,.5,z,.4,.38,.26,dl+T0);F.p(53,x,.15,z,0,0,0,.2,.1,.34,K('#ffd84a'),1,-1,0,0,R(),0,0,WHITE,dl+T0)}},
 whisper(F,o){const c=K('#8f6bff',1.4),X=o.x,Z=o.z;F.gd.put('void',X,Z,.6,1.3,{dl:.28,grow:.12});o=from(o);const W=F.wh||(F.wh=new Map()),k=Math.round(o.x*4)+','+Math.round(o.z*4);if(F.now-(W.get(k)??-9)>.8){W.set(k,F.now);const a=R()*TAU;F.p(27,o.x+Math.cos(a)*.42,o.y+.1,o.z+.3,Math.cos(a)*.3,.7,.1,.8,.08,.1,K('#cbb8ff',1.1),.85,.2,0,1,0,0);F.d(5,o.x,o.y+.05,o.z,.25,.5,.35,c,.6,K('#e6d8ff',1.1))}const ox=rr(-.8,.8);F.b(0,o.x,o.y+.5,o.z,X,.3,Z,0,.1,c,.8,.3,.5,ox,.6,0);F.mesh('orb',o.x,o.y+.5,o.z,X,.3,Z,.3,.07,K('#d9c8ff',1.6),0,ox,.6,0)},
 laser(F,o){{const W=F.lz||(F.lz=[-9,-9]),i=o.side|0,X=o.x2??o.x,Z=o.z2??o.z-4;if(F.now-W[i]>.34){W[i]=F.now;F.scar('beam',o.x,o.z,X,Z,.5,1.1,{c:K('#6fe6ff'),grow:.05,al:.85})}}let X=o.x2??o.x,Z=o.z2??o.z-4;const L=Math.hypot(X-o.x,Z-o.z)||1,k=Math.max(L,4)/L;X=o.x+(X-o.x)*k;Z=o.z+(Z-o.z)*k;const y=o.y+.4,D=.24;F.b(1,o.x,y,o.z,X,.3,Z,D,.14,K('#19b8e8'),1);const q=Math.min(3,L|0);for(let i=0;i<=q;i++){const u=(i+.6)/(q+1);F.k(8,o.x+(X-o.x)*u,y+(.3-y)*u,o.z+(Z-o.z)*u,.08,.22,.2,i*.03,R(),4)}},
 storm(F,o){const r=Math.max(.8,Math.min(o.r||1.2,1.4)),n=r>1.1?3:2,c=K('#8dffd8'),H0=o.y>.2?o.y:.02;F.both('swirl',o.x,o.z,r*1.1,1.7,{c:K('#7fe8c0'),keep:1,grow:.35});F.fk('twist',o.x,H0,o.z-.2,.4,1,.85,c,{mode:3,loops:3,keep:1,al:.9});for(let i=0;i<n;i++){const a=i/n*TAU+.5,v=r*1.5;F.fk('twist',o.x+Math.cos(a)*.3,.04,o.z+Math.sin(a)*.3,.16,.36,.9,c,{mode:3,loops:3,dl:.06,vx:Math.cos(a)*v,vz:Math.sin(a)*v,dr:1.2,keep:1})}for(let i=0;i<14;i++){const a=R()*TAU,v=rr(1.6,3.4);F.p(24,o.x+Math.cos(a)*.3,o.y+.4,o.z+Math.sin(a)*.3,Math.cos(a+1.1)*v,rr(.6,1.9),Math.sin(a+1.1)*v,rr(.6,1.1),.15,.08,i%3?K('#4fe07a'):K('#ffd84a'),1,0,-1.2,.8,R()*6,rr(-9,9),0,WHITE,rr(0,.4))}},
 awake(F,o){F.fk('fire',o.x,o.y,o.z-.12,.6,.85,.7,WHITE,{mode:3,keep:1});F.fk('zap',o.x,o.y+.6,o.z,.4,.7,.3,K('#ffd84a'),{keep:1});F.both('burn',o.x,o.z,.62,1.8,{cool:.6})},
 bombBig(F,o){const X=o.x,Z=o.z,fly=o.ux!=null,f=from(o);if(fly)F.mesh('bomb',f.x,f.y+.6,f.z,X,.3,Z,.3,.34,K('#34304c'),6,0,1.2,0);F.boom(X,.05,Z,1.45,GOLD,GOLD,fly?.3:0);F.burst(53,X,.4,Z,5,3,.55,.2,.05,K('#ffe04a'),-1,-5,1,1.2,WHITE,1,(fly?.3:0)+.08);F.shakeCb(.3)},
 souls(F,o){const n=Math.max(2,Math.min(5,o.n||3)),c=K('#6ff5cf');for(let i=0;i<n;i++){const a=i/n*TAU+R(),tt=.4,X=(o.x2??o.x)+Math.sin(a)*rr(.8,1.4),Z=(o.z2??o.z)+Math.cos(a)*rr(.8,1.3),dl=i*.05;F.gd.put('goo',X,Z,.42,1.6,{c:K('#6ff5cf'),dl:dl+tt,grow:.1});F.fk('soul',o.x,o.y+.7,o.z,.16,.32,tt+.1,c,{dl,vx:(X-o.x)/tt,vy:(.35-o.y-.7)/tt+1.6*tt,vz:(Z-o.z)/tt,g:-3.2,keep:1})}},
 pierce(F,o){{const X=o.x2??o.x,Z=o.z2??o.z-4;F.scar('beam',o.x,o.z,X,Z,.62,1.9,{c:K('#ffb03a'),cool:.6,grow:.07});F.gd.put('petals',o.x+(X-o.x)*.62,o.z+(Z-o.z)*.62,.7,2.2,{dl:.08});}const X=o.x2??o.x,Z=o.z2??o.z-4,y=o.y+.45,L=Math.hypot(X-o.x,Z-o.z)||1,dx=(X-o.x)/L,dz=(Z-o.z)/L;F.fk('muzzle',o.x+dx*.55,y,o.z+dz*.55,.4,.6,.12,K('#ffd84a'),{rot:F.sa(dx,dz),keep:1});F.k(15,o.x+dx*.35,y,o.z+dz*.35,.2,.55,.13,0,0,3);F.b(1,o.x+dx*.5,y,o.z+dz*.5,X,.3,Z,.26,.15,K('#ffb81e'),1);for(let i=0;i<3;i++){const u=(i+.7)/3;F.fk('petal',o.x+(X-o.x)*u,.4,o.z+(Z-o.z)*u,.25,.5,.42,WHITE,{dl:.04+u*.12,rot:R()*6})}F.shakeCb(.14)},
 quantum(F,o){{const X=o.x2??o.x,Z=o.z2??o.z;F.gd.put('petals',X,Z,1.25,2.8,{grow:.5});F.gd.put('crater',X,Z,.8,1.8,{dl:1.5,cool:.5})}const X=o.x2??o.x,Z=o.z2??o.z;F.k(15,X,.3,Z,.4,1.7,.5,0,0,2);for(let i=0;i<8;i++){const x=X+rr(-1.2,1.2),z=Z+rr(-1.1,1.1),dl=.1+i*.07;F.k(9,x,.35,z,.15,.6,.22,dl,R()*6);F.k(11,x,.4,z,.22,.18,.6,dl,R()*6,6,rr(-2,2),2.5,rr(-1,1),0,-6)}F.shakeCb(.3)},
 freeze(F,o){F.gd.put('frost',o.x,o.z,.72,1.9,{grow:.14});F.fk('ice',o.x,-.02,o.z-.16,.3,.42,.6,WHITE,{mode:3,under:1});for(let i=0;i<5;i++){const a=R()*TAU;F.p(23,o.x,.5,o.z,Math.cos(a)*1.4,rr(.8,1.8),Math.sin(a)*1.2,rr(.5,.8),.13,.06,WHITE,1,0,-2,1.5,R()*6,rr(-4,4))}},
 iceField(F,o){for(let i=0;i<8;i++){const a=i/8*TAU,q=(o.r||2)*.8;F.p(23,o.x+Math.cos(a)*.3,.5,o.z+Math.sin(a)*.3,Math.cos(a)*q*1.6,.3,Math.sin(a)*q*1.6,rr(.8,1.1),.12,.05,WHITE,.95,.1,-.2,1.6,R()*6,rr(-3,3),0,WHITE,rr(0,.15))}},
 missile(F,o){if(o.x2==null){F.fk('dust',o.x,o.y,o.z,.4,.6,.4,WHITE,{mode:3});return}const X=o.x2,Z=o.z2,sx=o.ux??o.x,sz=o.uz??o.z,s=(F._ms=-(F._ms||1)),tt=.34,sy=o.y+.75,ox=s*rr(.4,.8);F.mesh('missile',sx+s*.25,sy,sz,X,.2,Z,tt,.2,K('#ff4438'),-1,ox,.8,0);if(F.load<900)for(let i=1;i<4;i++){const u=i/4,w=4*u*(1-u);F.fk('smoke',sx+s*.25+(X-sx)*u+ox*w,sy+(.2-sy)*u+.8*w,sz+(Z-sz)*u,.06,.11,.3,WHITE,{dl:tt*u,rot:R()*6})}F.fk('boom',X,.28,Z,.2,.34,.36,WHITE,{dl:tt});F.gd.put('crater',X,Z,.34,1.3,{dl:tt+.03,cool:.5})},
 rocket(F,o){const X=o.x,Z=o.z,f=from(o),tt=.24;F.mesh('missile',f.x,f.y+.5,f.z,X,.2,Z,tt,.36,K('#ff3b30'),-1,0,.4,0,0,0,1);for(let i=1;i<5;i++){const u=i/5;F.fk('smoke',f.x+(X-f.x)*u,f.y+.5+(.2-f.y-.5)*u+1.6*u*(1-u),f.z+(Z-f.z)*u,.09,.15,.34,WHITE,{dl:tt*u,rot:R()*6})}F.boom(X,.05,Z,Math.min(o.r||1,1),0,0,tt);F.shakeCb(.14)},
 timebomb(F,o){if(o.e){F.p(15,o.x,.4,o.z,0,0,0,.35,.9,.1,K('#ff3a34',1.6),1,.5);return}const r=o.r||1,D=Math.min(Math.max(o.dur||1.5,.3),6),y=.3;F.d(7,o.x,.09,o.z,r,r,D,K('#ff3a34',1.4),1,K('#ffe08a',1.6));F.mesh('bomb',o.x,1.6,o.z,o.x,y*.7,o.z,.16,.22,K('#d8322c'),0,0,0,0,0,D-.16);for(let i=0;i<D*7;i++)F.p(1,o.x-.05,.62,o.z,rr(-.6,.6),rr(.4,1.3),rr(-.6,.6),.25,.09,.02,GOLD,1,.75,-3,0,R(),0,0,GOLD,.16+i/7);},
 wave(F,o){const X=o.x2??o.x,Z=o.z2??o.z-5,L=Math.hypot(X-o.x,Z-o.z)||1,V=Math.max(L,4),dx=(X-o.x)/L,dz=(Z-o.z)/L,D=.36,A=F.sa(dx,dz),c=K('#ff2a34');F.fk('wave',o.x+dx*.5,o.y+.3,o.z+dz*.5,.5,.8,D,c,{rot:A,dl:.05,vx:dx*V/D,vz:dz*V/D,keep:1});F.scar('beam',o.x+dx*.3,o.z+dz*.3,o.x+dx*V,o.z+dz*V,.8,2,{c:K('#ff4a3a'),cool:.7,grow:D+.05,dl:.05});for(let i=1;i<5;i++){const u=i/5;F.fk('fire',o.x+dx*V*u,.02,o.z+dz*V*u-.1,.14,.22,.5,WHITE,{mode:3,dl:.08+D*u,keep:1,under:1})}F.shakeCb(.12)},
 moonSword(F,o){F.shakeCb(.5);const c=K('#ff2a34');for(let i=0;i<7;i++){const x=rr(-2.4,2.4),z=(o.z<0?-5:0)+.4+i*.75;if(i<6)F.gd.put('claws',x,z,.72,2.2,{c:K('#ff5a4a'),cool:.7,dl:.08+i*.05,rot:rr(-1,1),grow:.08});F.fk('slash',x,.6,z,.5,.8,.2,c,{dl:.05+i*.05,rot:R()*TAU,flip:i%2?1:-1,keep:1})}for(let i=0;i<12;i++)F.p(31,rr(-4,4),rr(1,3.4),rr(-5,5),rr(-.7,.2),-1.2,rr(-.2,.5),rr(.7,1.1),.12,.1,c,1,0,0,0,R()*6,rr(-4,4),0,WHITE,rr(.2,.5))},
 coinCrit(F,o){F.gd.put('coins',o.x,o.z,.42,1.3,{y:.35,dl:.2,keep:1});F.fk('coin',o.x,o.y+.3,o.z,.35,.55,.5,WHITE,{mode:3});F.burst(22,o.x,.9,o.z,3,1.9,.7,.13,.1,WHITE,0,-10,0,1.9)},
 dice(F,o){F.both('coins',o.x,o.z,.6,2,{dl:.5});const n=Math.max(1,Math.min(6,o.n||1+R()*6|0)),y=o.y;F.mesh('die',o.x-.7,y+2.2,o.z+.1,o.x,y+1.5,o.z,.45,.2,WHITE,16,0,.35,0);F.k(15,o.x,y+1.5,o.z,.3,1.15,1,.44,0,.9);F.p(31+n,o.x,y+1.5,o.z+.2,0,0,0,1,.42,.38,WHITE,1,0,0,0,-.1,.1,0,WHITE,.46);F.burst(22,o.x,y+1.3,o.z,8+n*2,2.8,.9,.15,.12,WHITE,0,-9,0,1.6,WHITE,1,.5)},
 soulHit(F,o){const X=o.x,Z=o.z,far=o.ux!=null,f=from(o),c=K('#a566ff');F.k(13,X,-.02,Z+.1,.18,.56,.46,.02,rr(-.15,.15),0,0,0,0,3);F.gd.put('void',X,Z,.62,1.6,{});if(far)F.fk('soul',X,.5,Z,.24,.16,.34,c,{dl:.2,vx:(f.x-X)/.34,vy:1,vz:(f.z-Z)/.34})},
 lord(F,o){const r=Math.min(o.r||1.2,1.6);F.both('void',o.x,o.z,r,2.4,{keep:1,grow:.35});for(let i=0;i<6;i++){const a=i/6*TAU+.3,q=r*.72;F.k(13,o.x+Math.cos(a)*q,o.y,o.z+Math.sin(a)*q*.8,.16,.56,.58,.05+i*.035,-Math.cos(a)*.3,0,0,0,0,3)}},
 boulder(F,o){const D=Math.min(o.dur||3,12),x=o.x,z=o.z,d=.3;F.mesh('rock',x+.2,7,z-.8,x,.33,z,d,.44,K('#9c8a74'),1.3,0,0,0,0,D,1);F.gd.put('dent',x,z,.85,D+1,{dl:d,grow:.07,keep:1});F.fk('dust',x,.01,z+.15,.5,.8,.46,WHITE,{mode:3,dl:d,keep:1});F.burst(24,x,.6,z,6,2.2,.8,.16,.1,K('#59c83c'),0,-3,1,1.2,WHITE,1,d);setTimeout(()=>F.shakeCb(.2),300)},
 stun(F,o){const x=o.x,z=o.z;F.fk('crit',x,.45,z,.35,.6,.26,WHITE,{});F.gd.put('dent',x,z,.8,2,{grow:.06});F.fk('dust',x,.01,z+.05,.35,.55,.4,WHITE,{mode:3,keep:1});for(let i=0;i<5;i++){const a=i/5*TAU;F.p(60,x,.6,z,Math.cos(a)*2.2,1.8,Math.sin(a)*2.2,.5,.18,.08,K('#ffd23c'),1,-1,-4,2,R()*6,9)}F.shakeCb(.1)},
 overheat(F,o){F.fk('fire',o.x,.02,o.z,.4,.62,.5,WHITE,{mode:3});F.gd.put('burn',o.x,o.z,.6,1.7,{cool:.6})},
 reap(F,o){F.gd.put('gash',o.x,o.z,.95,1.8,{c:K('#a98cff'),rot:rr(-.5,.5),grow:.09});const x=o.x,z=o.z,c=K('#b8a8ff');F.fk('slash',x-.1,.55,z,.6,.8,.22,c,{rot:.4,keep:1});F.fk('soul',x,.5,z,.3,.42,.6,c,{dl:.14,vy:1,keep:1})},
 charm(F,o){const c=K('#ffd84a');F.both('swirl',o.x,o.z,1.1,1.2,{c:K('#ffe27a'),al:.75,grow:.3});F.fk('magic',o.x,o.y+.8,o.z,.25,.45,.4,c);for(let i=0;i<4;i++){const a=i/4*TAU+R();F.p(28,o.x+Math.cos(a)*.9,o.y+.2,o.z+Math.sin(a)*.8,0,.6,0,.9,.1,.05,K('#ff7ab0'),1,0,0,0,0,rr(-1,1),0,c,rr(0,.3))}},
 cobraBlast(F,o){const x=o.x,z=o.z,c=K('#7dff5a');if(o.ux!=null)F.b(0,o.ux,.95,o.uz,x,.3,z,0,.14,c,1,.12,.8);F.fk('poison',x,.35,z,.45,.75,.5,WHITE,{dl:.08});F.gd.put('poison',x,z,.95,3,{dl:.12,grow:.2});F.shakeCb(.08)},
 forge(F,o){const ok=o.ok!==false,x=o.x,y=o.y+.35,z=o.z;if(ok){F.fk('crit',x,y+.2,z,.4,.75,.28,WHITE,{keep:1});F.fk('pillar',x,o.y,z,.7,1.1,.4,GOLD,{mode:3,dl:.06,keep:1});F.fk('magic',x,y+.5,z,.35,.7,.45,GOLD,{dl:.1,keep:1});F.sparks(x,y,z,10,4.5,K('#ffb03a'),.06,.45)}else{F.fk('smoke',x,y+.2,z,.4,.7,.6,K('#8a828e'),{keep:1});F.sparks(x,y,z,4,2,K('#ff5a3a'),.04)}},
 egg(F,o){F.fk('pillar',o.x,o.y,o.z,.9,1.6,.5,K('#ffc4ec'),{mode:3,keep:1});F.fk('magic',o.x,o.y+.7,o.z,.5,.95,.5,K('#ffd84a'),{dl:.08,keep:1});F.fk('petal',o.x,o.y+.6,o.z,.5,1,.6,WHITE,{dl:.1,keep:1});F.both('petals',o.x,o.z,.95,2.2,{grow:.4})},
};
export const PATH=[];{const seg=[[3.4,2],[1,2],[1,5],[-1,5],[-1,2],[-3,2],[-3,0],[3.6,0]];for(let i=0;i<7;i++){const[a,b]=seg[i],[c,d]=seg[i+1],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/1.1));for(let k=0;k<n;k++)for(const s of[1,-1])PATH.push([a+(c-a)*k/n,(b+(d-b)*k/n)*s])}}
export const SKILLS=Object.keys(SK);
