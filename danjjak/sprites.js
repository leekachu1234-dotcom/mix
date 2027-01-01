// 캐릭터 그림 재생기: 층을 나눈 2D 그림 + 뼈대(rigpose.js). 부품 하나 = 인스턴스 하나, 그리기 호출은 전부 합쳐 한 번.
// 그림이 없는 id 는 예전 통그림(dist/spr)으로, 그것도 없으면 비슷한 그림으로 대신한다.
import{LU,LGLSL}from'./live.js';
import * as T from 'three';
import {rigPose} from './rigpose.js';
import {uni} from './fx.js';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,SLOTS=14,F=24;
export const thN={value:new T.Color(1,1,1)};
const SV=`attribute vec4 i0,i1,i2,i3,i4,i5;uniform vec2 uVP;varying vec2 vP;flat varying vec4 vR,vFx;flat varying float vT,vS,vA;
void main(){vec4 mv=viewMatrix*vec4(i0.xyz,1.),c0=projectionMatrix*mv;float css=projectionMatrix[1][1]*uVP.y*.5/c0.w;float k=max(length(i2.xy),1e-5);float m=i4.w>.05?(i4.w+1.)/(css*k):0.;
vec2 uv=position.xy*.5+.5,p=i5.xy+uv*i1.zw+position.xy*m;vP=i1.xy+uv*i1.zw+position.xy*m;
if(abs(i3.z)>.004){vec2 a=abs(i5.xy),b=abs(i5.xy+i1.zw),r=max(a,b);float g=i3.z*length(p)/length(r),c=cos(g),s=sin(g);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
vec2 o=i2.xy*p.x+i2.zw*p.y+i3.xy;gl_Position=projectionMatrix*(mv+vec4(o,0.,0.));
#ifdef XRAY
c0=projectionMatrix*(mv+vec4(0.,0.,.62,0.));
#endif
gl_Position.z=c0.z/c0.w*gl_Position.w;vR=vec4(i1.xy,i1.xy+i1.zw);vFx=i4;vT=i0.w;vA=i3.w;vS=1./(css*k);}`;
const names=[...Array(SLOTS).keys()].map(i=>'uA'+i);
const SF=`uniform sampler2D ${names.join(',')};uniform vec3 uNight;uniform float uPR;${LGLSL}varying vec2 vP;flat varying vec4 vR,vFx;flat varying float vT,vS,vA;
vec4 T0(vec2 p,vec2 dx,vec2 dy){if(p.x<vR.x||p.y<vR.y||p.x>vR.z||p.y>vR.w)return vec4(0.);
#define S(n,t) if(vT<n+.5){vec2 z=1./vec2(textureSize(t,0));return textureGrad(t,p*z,dx*z,dy*z);}
${names.map((n,i)=>`S(${i}.,${n})`).join('')}return vec4(0.);}
void main(){vec2 dx=dFdx(vP)*.72,dy=dFdy(vP)*.72;float a;vec3 c;
if(vFx.w>.05){float o=0.,Q=vFx.w*vS;vec2 ex=dx*.6,ey=dy*.6;for(int i=0;i<24;i++){float g=float(i)*.2618;vec2 d=vec2(cos(g),sin(g))*Q;o=max(o,T0(vP+d,ex,ey).a);if((i&1)==0)o=max(o,T0(vP+d*.55,ex,ey).a);}a=smoothstep(.3,.7,max(o,T0(vP,ex,ey).a));c=vFx.rgb;}
else{vec4 t=T0(vP,dx,dy);c=max(t.rgb,vec3(.027,.0103,.013));a=t.a;float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(.16,.52,1.)*(.3+l*1.1),vFx.y*.85*smoothstep(.015,.06,l));c*=1.-vFx.z;c=mix(c,vec3(1.),vFx.x);}
a*=vA;if(a<.02)discard;if(vFx.w<=.05){vec3 g=lit(gl_FragCoord.xy/uPR);c+=c*g*.9;}gl_FragColor=vec4(c*uNight,a);
#include <colorspace_fragment>
}`;
/** 통그림용 박자 */
function curve(a){if(a<-.13)return 0;if(a<0){const k=(a+.13)/.13;return-(1-(1-k)*(1-k))}if(a<.06)return -1+2.18*Math.pow(a/.06,.7);if(a<.13)return 1.18;if(a<.55){const k=(a-.13)/.42;return 1.18*Math.exp(-k*4.2)*cos(k*7.5)}return 0}
const LIB={},INF={},AT={};let clock=0;
const SFB=[[/^x_hell1/,'e_kn'],[/^x_hell/,'e_sold'],[/^x_/,'e_monk'],[/^e_/,'e_sold'],[/^gi_/,'g42'],[/^k_tent/,'octo'],[/^(b_|w\d|h_|a_|c_|k_)/,'b_war'],[/^as_/,'asura'],[/^dr_/,'d31'],[/^owlet/,'owl'],[/^p_egg/,'eggby']];
/** 이름 → 그림 정보 {k,rig,a,H,W,…} 또는 null */
export function info(k){let r=INF[k];if(r!==undefined)return r;r=null;if(k){r=LIB[k]||null;if(!r)for(const[x,f]of SFB)if(x.test(k)&&LIB[f]){r=LIB[f];break}}return INF[k]=r}
const get=async u=>{try{const q=await fetch(new URL(u,import.meta.url));return q.ok?await q.json():{}}catch(e){return{}}};
function prep(J,dir,out){for(const k in J){const e=J[k];e.k=k;e.a=dir+e.a;if(e.p){e.rig=true;let x0=0,x1=0,y0=0,y1=0;for(const p of e.p){if(p.show||p.r[2]<=6)continue;const X=p.x+p.o[0]/e.s,Y=p.y+p.o[1]/e.s;x0=Math.min(x0,X);x1=Math.max(x1,X+p.r[2]/e.s);y0=Math.min(y0,Y);y1=Math.max(y1,Y+p.r[3]/e.s)}e.box=[x0,y0,x1,y1];e.H=e.th||e.h;e.W=e.tw||Math.min(x1-x0,e.h*1.6)*.8}else{const f=e.f[0];e.H=Math.max(.2,Math.min(f[3]/e.s,(e.h||9)*.98));e.W=f[2]/e.s;e.box=[-f[4]/e.s,-f[5]/e.s,(f[2]-f[4])/e.s,(f[3]-f[5])/e.s]}out[k]=e}}
export async function loadLib(){const[S,R]=await Promise.all([get('./spr/spr.json'),get('./rig/rig.json')]);prep(S,'spr/',LIB);prep(R,'rig/',LIB);for(const k in INF)delete INF[k]}
let HEROP=null;const HERO={};
/** 큰 그림(높이 760) 목록은 처음 필요할 때 한 번만 읽는다 */
export const heroLib=()=>HEROP||(HEROP=get('./rig/hero.json').then(J=>{prep(J,'rig/',HERO)}));
export const heroInfo=k=>HERO[k]||null;
/** 무기 끝 찾기: 무기 든 부품에서 회전 중심으로부터 가장 먼 불투명 점. e.tip=[부품, x, y](그림 단위) e.wa=평소 각도 e.tr=길이 */
let TC=null;function tips(im,a){for(const J of[LIB,HERO])for(const k in J){const e=J[k];if(e.a!==a||!e.rig||e.tip)continue;const w=e.cls==='bite'||e.cls==='cannon'||e.cls==='hop'||e.cls==='flap';let i=-1;for(const n of w?['jaw','head','body']:['armL','armL0','armR','head','body'])if((i=e.p.findIndex(p=>p.n===n&&p.r[2]>6))>=0)break;if(i<0)continue;const p=e.p[i],r=p.r,q=Math.min(1,72/Math.max(r[2],r[3])),W=Math.max(1,r[2]*q|0),H=Math.max(1,r[3]*q|0);if(!TC){TC=document.createElement('canvas');TC.width=TC.height=72}const x=TC.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,72,72);x.drawImage(im,r[0],r[1],r[2],r[3],0,0,W,H);const d=x.getImageData(0,0,W,H).data;let b=-1e9,X=0,Y=0;for(let j=0;j<H;j++)for(let l=0;l<W;l++)if(d[(j*W+l)*4+3]>150){const u=(p.o[0]+(l+.5)/q)/e.s,v=(p.o[1]+(j+.5)/q)/e.s,m=w?u*2-Math.abs(v)*.4:u*u+v*v;if(m>b){b=m;X=u;Y=v}}e.tip=[i,X,Y];e.wa=Math.atan2(Y,X)*180/Math.PI;e.tr=Math.hypot(X,Y)}}
const SB=new Float32Array(8*96),SO={px:0,py:0,tx:0,ty:0};
/** 이 공격이 닿는 순간의 어깨와 무기 끝(그림 단위, y 아래) */
export function strike(e,t,c){if(!e||!e.rig||!e.tip||e.p.length>96)return null;rigPose(e,t,c,SB);const m=e.tip[0]*8,x=e.tip[1],y=e.tip[2];SO.px=SB[m+4];SO.py=SB[m+5];SO.tx=SB[m]*x+SB[m+2]*y+SO.px;SO.ty=SB[m+1]*x+SB[m+3]*y+SO.py;return SO}
export function load(a){let t=AT[a];if(t)return t.p;t=AT[a]={tex:null,used:clock};const url=new URL('./'+a+'.webp',import.meta.url).href;
  const put=im=>{try{tips(im,a)}catch(e){}const x=new T.Texture(im);x.flipY=false;x.colorSpace=T.SRGBColorSpace;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=1;x.needsUpdate=true;x.onUpdate=()=>{x.onUpdate=null;im.close&&im.close()};t.tex=x};
  const old=()=>new Promise(ok=>{const im=new Image();im.onload=()=>{put(im);ok()};im.onerror=()=>{t.bad=true;ok()};im.src=url});
  return t.p=(typeof createImageBitmap==='function'?fetch(url).then(q=>{if(!q.ok)throw 0;return q.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(put).catch(old):old())}
export const ready=a=>!!(AT[a]&&AT[a].tex);
/** 그래픽 장치를 잃었다 되찾으면 그림을 다시 읽는다 */
export function lostAll(){for(const k in AT)delete AT[k]}
/** 오래 안 쓴 보스·큰 그림은 메모리에서 뺀다 */
export function sweep(keep=1800){for(const a in AT){const t=AT[a];if(t.tex&&/\/(b_|h_)/.test(a)&&clock-t.used>keep){t.tex.dispose();delete AT[a]}}}

const XA=.9;
export class Sprites{
  constructor(maxParts=2600,grid=6){this.isSpr=true;this.cap=maxParts;this.it=[];this.n=0;this.np=0;this.slot=Array(SLOTS).fill(null);this.age=new Int32Array(SLOTS).fill(-9);this.flip=1;this.tmp=new Float32Array(8*96);this.clr();
    const d=new T.DataTexture(new Uint8Array(4),1,1);d.needsUpdate=true;this.dummy=d;const u={uVP:uni.uVP,uNight:thN,...LU};for(const n of names)u[n]={value:d};this.u=u;
    this.buf=new T.InstancedInterleavedBuffer(new Float32Array(maxParts*F),F,1);this.buf.setUsage(T.DynamicDrawUsage);const g=this.geo=new T.InstancedBufferGeometry(),P=[],I=[];
    for(let j=0;j<=grid;j++)for(let i=0;i<=grid;i++)P.push(i/grid*2-1,j/grid*2-1,0);for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){const q=j*(grid+1)+i;I.push(q,q+1,q+grid+2,q,q+grid+2,q+grid+1)}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);for(let i=0;i<6;i++)g.setAttribute('i'+i,new T.InterleavedBufferAttribute(this.buf,4,i*4));
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:SV,fragmentShader:SF,transparent:true,depthWrite:true,side:T.DoubleSide}));this.mesh.frustumCulled=false;this.mesh.renderOrder=20;
    // 유닛 뒤에 가려진 적만 비쳐 보이게 한 번 더: 깊이가 더 먼 곳에만 그린다
    this.xb=new T.InstancedInterleavedBuffer(new Float32Array(1400*F),F,1);this.xb.setUsage(T.DynamicDrawUsage);const h=this.xg=new T.InstancedBufferGeometry();h.setAttribute('position',g.attributes.position);h.setIndex(g.index);for(let i=0;i<6;i++)h.setAttribute('i'+i,new T.InterleavedBufferAttribute(this.xb,4,i*4));this.xm=new T.Mesh(h,new T.ShaderMaterial({uniforms:u,defines:{XRAY:1},vertexShader:SV,fragmentShader:SF,transparent:true,depthWrite:false,depthFunc:T.GreaterDepth,side:T.DoubleSide}));this.xm.frustumCulled=false;this.xm.renderOrder=21;this.mesh.add(this.xm)}
  _slot(a){const t=AT[a];t.used=clock;let i=this.slot.indexOf(a);if(i<0){i=this.slot.indexOf(null);if(i<0){let b=1e18;for(let k=0;k<SLOTS;k++)if(this.age[k]<b){b=this.age[k];i=k}if(b===clock)return-1}this.slot[i]=a}if(this.u[names[i]].value!==t.tex)this.u[names[i]].value=t.tex;this.age[i]=clock;return i}
  clr(){this.en=false;this.f=0;this.dx=this.dy=0;this.qx=this.qy=1;this.tilt=0;this.flip=1;this.al=1;this.R=null}
  reset(){this.clr()}
  begin(){this.n=0;this.np=0;clock++}
  /** 이 순간의 자세. o:{atk,n,skill(0~1),moving,walk,dance,hurt,asleep,ph,rec(자세를 기억할 곳),lite(두 프레임에 한 번만 계산)} */
  pose(id,t,o,e=info(id)){const f=this.flip;this.clr();this.flip=f;if(!e)return;
    if(e.rig){let b=this.tmp;const r=o.rec;if(r){b=r.rb;const n=e.p.length*8;if(!b||r.rk!==e){if(!b||b.length<n)b=r.rb=new Float32Array(n);r.rk=e;r.rn=-1}if(o.lite&&r.rn>=0&&((clock+r.rs)&1)){this.R=b;return}if(r.rn<0){r.rn=0;r.rs=Math.random()*2|0}}rigPose(e,t,o,b);this.R=b;return}
    const br=sin(t*2.7),v=curve(o.atk??9);this.qy=1+.022*br;this.qx=1-.014*br;
    if(o.moving){const w=o.walk*11.5,c=Math.abs(cos(w));this.f=(Math.floor(w/TAU*4)%4+4)%4;this.dy=.05*c;this.tilt=.06*sin(w);this.qy*=.96+.06*c}
    if(o.dance){const w=t*7.4+(o.ph||0),q=Math.abs(sin(w*.5));this.dy=.16*q;this.qy*=.9+.17*q;this.qx*=1.06-.1*q;this.tilt=.1*sin(w*.5);this.f=q>.8&&sin(w*.25)>.2?3:0}
    if(v!==0){const w=Math.max(0,-v),k=Math.max(0,v);if(w>0){this.f=1;this.tilt=.07*w;this.qy*=1-.08*w;this.qx*=1+.06*w;this.dx=-.05*w}else{this.f=k>.12?2:0;this.tilt=-.1*k;this.dx=.1*k;this.qy*=1-.05*k;this.qx*=1+.07*k}}
    if(o.skill>0){this.f=3;this.tilt=0;this.dx=0;this.qy=1+.05*sin(t*30)}if(o.big&&this.f===2)this.f=1;if(o.hurt)this.f=4;if(o.asleep){this.qy*=.95;this.f=0}if(this.f>=e.f.length)this.f=e.f.length>2?0:Math.min(this.f===2?1:0,e.f.length-1)}
  /** 발이 (x,y,z)에 놓이게 그린다 */
  put(k,x,y,z,yaw,lean,roll,sx,sy,sz,flash,frost,dark){this.draw(info(k),x,y,z,yaw,roll,sx,sy,flash,frost,dark)}
  draw(e,x,y,z,yaw,roll,sx,sy,flash,frost,dark){this.last=null;if(!e||!(Math.abs(sx)>1e-4)||(e.rig&&!this.R)){this.clr();return}const at=AT[e.a];if(!at||!at.tex){if(!at)load(e.a);this.clr();return}const sl=this._slot(e.a);if(sl<0){this.clr();return}
    const L=e.rig?e.z:null,N=L?L.length:1,q=this.it[this.n]||(this.it[this.n]={d:new Float32Array(F*24),n:0,key:0,w:0,r:0,g:0,b:0});if(q.d.length<N*F)q.d=new Float32Array((N+4)*F);
    const cy=cos(yaw),fl=this.flip*(cy<0?-1:1),A=sx*this.qx*Math.max(.14,Math.abs(cy))*fl,D=sy*this.qy,g=(roll||0)+this.tilt*fl,c=cos(g),s=sin(g),h0=roll?e.H*.5*sy:0,cA=c*A,sA=s*A,cD=c*D,sD=s*D,X=s*h0+this.dx*fl,Y=h0*(1-c)+this.dy,u=1/e.s,d=q.d,O=this.R,al=this.al;let n=0;
    for(let i=0;i<N;i++){let a=1,b=0,c2=0,d2=1,tx=0,ty=0,be=0,op=1,r,o0,o1;if(L){const p=e.p[L[i]],m=L[i]*8;op=O[m+7];r=p.r;if(op<.02||r[2]<=6&&r[3]<=6)continue;a=O[m];b=O[m+1];c2=O[m+2];d2=O[m+3];tx=O[m+4];ty=O[m+5];be=O[m+6];o0=p.o[0];o1=p.o[1]}else{r=e.f[Math.min(this.f,e.f.length-1)];o0=-r[4];o1=-r[5]}
      const j=n*F;d[j]=x;d[j+1]=y;d[j+2]=z;d[j+3]=sl;d[j+4]=r[0];d[j+5]=r[1];d[j+6]=r[2];d[j+7]=r[3];d[j+8]=(cA*a+sD*b)*u;d[j+9]=(sA*a-cD*b)*u;d[j+10]=(cA*c2+sD*d2)*u;d[j+11]=(sA*c2-cD*d2)*u;d[j+12]=cA*tx+sD*ty+X;d[j+13]=sA*tx-cD*ty+Y;d[j+14]=be;d[j+15]=op*al;d[j+16]=flash;d[j+17]=frost;d[j+18]=dark;d[j+19]=0;d[j+20]=o0;d[j+21]=o1;n++}
    q.n=n;q.w=0;q.en=this.en;q.key=z+y*.02;this.last=q;this.n++;this.clr()}
  /** 방금 그린 캐릭터 전체 뒤에 한 겹의 빛나는 테두리 */
  outline(width,gy,r,g,b,gold){const q=this.last;if(!q||width<1)return;/* 전장판 그림은 바깥선이 이미 굵다: 가는 보정선은 톱니만 만든다 */q.w=width;q.r=gold?r+(1.4-r)*(.5+.5*sin(performance.now()*.006)):r;q.g=g;q.b=b}
  end(){const n=this.n,I=this.it;for(let i=1;i<n;i++){const a=I[i];let j=i-1;while(j>=0&&I[j].key>a.key){I[j+1]=I[j];j--}I[j+1]=a}const D=this.buf.array,cap=this.cap;let m=0;
    for(let i=0;i<n;i++){const q=I[i],k=q.n;if(!k||m+k*2>cap)continue;const s=k===q.d.length/F?q.d:q.d.subarray(0,k*F);if(q.w>0){D.set(s,m*F);for(let j=0;j<k;j++){const o=(m+j)*F;D[o+16]=q.r;D[o+17]=q.g;D[o+18]=q.b;D[o+19]=q.w}m+=k}D.set(s,m*F);m+=k}
    {const X=this.xb.array;let z=0;for(let i=0;i<n;i++){const q=I[i],k=q.n;if(!q.en||z+k*2>1400)continue;const s=q.d.subarray(0,k*F);X.set(s,z*F);X.set(s,(z+k)*F);for(let j=0;j<k;j++){const o=(z+j)*F;X[o+16]=X[o+17]=X[o+18]=1;X[o+19]=1.6;X[(z+k+j)*F+15]*=XA;X[(z+k+j)*F+16]=0}z+=k*2}this.xg.instanceCount=z;this.xm.visible=z>0;if(z){this.xb.clearUpdateRanges();this.xb.addUpdateRange(0,z*F);this.xb.needsUpdate=true}}
    this.np=m;this.geo.instanceCount=m;this.mesh.visible=m>0;if(m){this.buf.clearUpdateRanges();this.buf.addUpdateRange(0,m*F);this.buf.needsUpdate=true}}
}
