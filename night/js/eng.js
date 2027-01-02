// 그림 엔진: three.js 위에 떼 그리기·땅·풀·알갱이·번개·후처리를 얹었다
import * as T from './three.js';import {fxTex,PV,PF,BF} from './fx.js';
export {T};
const R=Math.random,TAU=Math.PI*2;
// ── 그림 묶음 읽기
const bmp=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);b.close?.();return g.getImageData(0,0,c.width,c.height)};
export const arr=async(u,srgb,an=4)=>{const d=await bmp(u),S=d.width,n=d.height/S,t=new T.DataArrayTexture(new Uint8Array(d.data.buffer),S,S,n);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
let W1;const one=()=>{if(W1)return W1;W1=new T.DataArrayTexture(new Uint8Array([255,255,255,255]),1,1,1);W1.needsUpdate=true;return W1};
// ── 공용 셰이더 조각
export const U={uT:{value:0},uHs:{value:new T.Vector4(0,0,0,0)},uWet:{value:0},uAct:{value:0},uBlood:{value:null},uWind:{value:1},uPush:{value:[0,1,2,3].map(()=>new T.Vector4(0,0,0,0))}};
export const NZ=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}`;
const BONE=`uniform sampler2D tB;attribute vec4 aJ;attribute vec4 aW;attribute vec4 aC;attribute vec4 aM;attribute vec4 aX;attribute vec4 iP;attribute vec4 iQ;attribute vec4 iA;attribute vec4 iC;attribute vec4 iE;attribute vec4 iG;attribute vec4 iH;
uniform vec4 uPiv[6];uniform vec2 uWst;
#ifdef TG
uniform vec3 uTg[6];
#endif
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
mat4 b1(float j,int r){int x=int(j+.5)*3;vec4 a=texelFetch(tB,ivec2(x,r),0),b=texelFetch(tB,ivec2(x+1,r),0),c=texelFetch(tB,ivec2(x+2,r),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 sk(int r){mat4 m=b1(aJ.x,r)*aW.x+b1(aJ.y,r)*aW.y;
#ifdef FULL
if(aW.z>.01)m+=b1(aJ.z,r)*aW.z;if(aW.w>.01)m+=b1(aJ.w,r)*aW.w;return m/max(.01,aW.x+aW.y+aW.z+aW.w);
#else
return m/max(.01,aW.x+aW.y);
#endif
}
mat4 fr(float f){int a=int(f);float k=fract(f);mat4 m=sk(a);if(k>.02)m=m*(1.-k)+sk(a+1)*k;return m;}
mat4 mSk;float vCut;
void pose(){
#ifdef SKIN
mSk=fr(iA.x);float w=aX.y>3.5?iE.z:iA.z;if(w>.01)mSk=mSk*(1.-w)+fr(iA.y)*w;
#else
mSk=mat4(1.);
#endif
}
vec3 place(vec3 p){vec3 o=(mSk*vec4(p,1.)).xyz;vCut=0.;
#ifdef SKIN
if(iA.w>-.5){int k=int(iA.w+.5);vec4 pv=uPiv[k];vec3 c=(b1(pv.w,int(iA.x))*vec4(pv.xyz,1.)).xyz;if(abs(aX.y-iA.w)>.5){vCut=1.;o=c;}o-=c;}
if(abs(iE.w)>.01){float s=smoothstep(uWst.x,uWst.y,o.y)*iE.w;float cs=cos(s),sn=sin(s);o.xz=vec2(o.x*cs+o.z*sn,-o.x*sn+o.z*cs);}
#endif
vec3 w=qr(iQ,o*iP.w)+iP.xyz;
#ifdef SKIN
float hb=clamp((w.y-iP.y)/max(.01,(uWst.y-uWst.x)*6.25*iP.w),0.,1.3);w.xz+=iH.xy*hb*hb;w.y-=dot(iH.xy,iH.xy)*hb*.28;
#endif
return w;}
vec3 turn(vec3 n){n=mat3(mSk)*n;
#ifdef SKIN
if(abs(iE.w)>.01){float s=smoothstep(uWst.x,uWst.y,position.y)*iE.w;float cs=cos(s),sn=sin(s);n.xz=vec2(n.x*cs+n.z*sn,-n.x*sn+n.z*cs);}
#endif
return qr(iQ,n);}`;
const CF=`varying vec2 vU;varying vec3 vC;flat varying vec4 vM;varying vec2 vX;varying vec4 vI;varying vec4 vEf;varying vec4 vGl;varying vec3 vWp;varying vec4 vLp;flat varying vec3 vHs;uniform vec4 uSf;uniform vec4 uEy;uniform vec3 uEc;uniform vec3 uEm;uniform highp sampler2DArray tC;uniform highp sampler2DArray tN;uniform float uT;uniform vec4 uHs;uniform float uWet;uniform float uAct;
${NZ}
vec3 nt_;float nz_,bd_,wt_,ck_,ch_;`;
export function charMat(o){const m=new T.MeshStandardMaterial({side:T.DoubleSide,...o.mat});const un={tB:{value:o.bone},tC:{value:o.c},tN:{value:o.n},uPiv:{value:o.piv},uWst:{value:o.wst},uT:U.uT,uHs:U.uHs,uWet:U.uWet,uAct:U.uAct,uSf:{value:new T.Vector4(...(o.sf||[0,0,0,0]))},uEy:{value:new T.Vector4(...(o.ey||[0,-9,1,0]))},uEc:{value:new T.Vector3(...(o.ec||[0,0,0]))},uEm:{value:new T.Vector3(...(o.em||[7,0,.55]))}};const def={};if(o.hq)def.HQ=1;if(o.bone)def.SKIN=1;if(o.full)def.FULL=1;if(o.fade)def.FADE=1;if(o.prop)def.PROPS=1;if(o.xr)def.XR=1;if(o.tg){def.TG=1;un.uTg={value:o.tg}}m.defines={...m.defines,...def};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${BONE}\nvarying vec2 vU;varying vec3 vC;flat varying vec4 vM;varying vec2 vX;varying vec4 vI;varying vec4 vEf;varying vec4 vGl;varying vec3 vWp;varying vec4 vLp;flat varying vec3 vHs;`).replace('#include <beginnormal_vertex>',`pose();vec3 objectNormal=turn(normal);`).replace('#include <begin_vertex>',`vec3 transformed=place(position);vU=uv;vC=aC.rgb*aC.rgb*iC.rgb;vHs=vec3(iH.zw,step(.5,aX.y)*step(aX.y,1.5));
#ifdef TG
vC*=uTg[int(aX.z+.5)];
#endif
vM=aM;vX=aX.xz;vI=iC;vEf=iE;vGl=iG;vWp=transformed;vLp=vec4(position,vCut*iA.y);
#ifdef SKIN
{float H=(uWst.y-uWst.x)*6.25;vLp.xyz=vec3(position.x,position.y-uWst.x+.46*H,position.z)/H;}
#endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+CF).replace('#include <map_fragment>',`
#ifdef FADE
{vec2 q=(gl_FragCoord.xy-uHs.xy)/uHs.z;if(vViewPosition.z<uHs.w-1.2&&dot(q,q)<1.){float a=h21(floor(gl_FragCoord.xy));if(a>smoothstep(.35,1.,length(q))*.9+.12)discard;}}
#endif
vec4 tx=texture(tC,vec3(vU,min(vM.x,31.)));if(vM.x>254.5)tx=vec4(1.);if(tx.a<.45)discard;nt_=texture(tN,vec3(vU,min(vM.y,31.))).xyz;if(vM.y>254.5)nt_=vec3(.5,.5,1.);
diffuseColor.rgb=tx.rgb*vC;
#ifdef PROPS
{vec3 k=diffuseColor.rgb;float gr=max(0.,k.g-max(k.r,k.b)*1.02);k=mix(k,vec3(.05,.065,.025),smoothstep(0.,.05,gr));float l=dot(k,vec3(.3,.6,.1));k=mix(vec3(l),k,.72)*vec3(.58,.6,.6);float ms=fb(vWp.xz*1.7+vWp.y*1.3),up=smoothstep(.2,.9,normalize(vNormal*mat3(viewMatrix)).y);k=mix(k,vec3(.035,.045,.02)*(.6+ms),smoothstep(.5,.72,ms+up*.1)*.62);if(uAct>1.5)k=k*vec3(.55,.42,.38)+vec3(.5,.06,.006)*smoothstep(.55,.0,vWp.y)*smoothstep(.5,.75,ms);else if(uAct>.5)k=mix(k*.9,vec3(.26,.30,.37)*(.75+ms*.4),smoothstep(.42,.72,up+(ms-.5)*.3));k*=mix(.45,1.,smoothstep(-.05,.7,vWp.y));diffuseColor.rgb=k;}
#endif
nz_=.5;bd_=0.;wt_=0.;ck_=0.;ch_=0.;
#ifndef PROPS
{vec3 L=vLp.xyz;float sd=vHs.y;vec2 q=L.xy*9.+L.z*vec2(7.,5.)+sd*17.;
#ifdef HQ
nz_=fb(q);
#else
nz_=vn(q*1.6);
#endif
float g2=vn(L.xz*13.+L.y*vec2(9.,6.)+sd*31.);vec3 k=diffuseColor.rgb;float cv=dot(tx.rgb,vec3(.3,.6,.1));k*=mix(.6,1.1,smoothstep(.02,.3,cv))*mix(.62,1.,smoothstep(0.,.4,L.y))*1.22;
float d=uSf.x*min(1.,smoothstep(.44,.74,nz_)*.75+smoothstep(.3,.02,L.y-nz_*.14)*.85);k=mix(k,vec3(.032,.024,.016)*(.6+nz_),d*.72);
k=mix(k,vec3(.026,.042,.012)*(.5+g2),uSf.w*smoothstep(.52,.74,g2*.75+(nz_-.5)*.6+.1));
float ba=uSf.y*(.25+sd*1.15);bd_=smoothstep(-.03,.06,g2*.6+nz_*.5+.1*smoothstep(.5,.85,L.y)-1.02+.5*ba)*step(.01,ba);k=mix(k,mix(vec3(.075,.006,.004),vec3(.018,.002,.0015),nz_),bd_*.93);
wt_=uSf.z*smoothstep(.45,.75,g2);ch_=abs(vHs.x);if(ch_>.001){float c=smoothstep(.0,.35,ch_*1.35-(1.-nz_)*.6);k=mix(k,vHs.x>0.?vec3(.011,.008,.007)*(.5+nz_):vec3(.085,.085,.095)*(.3+nz_*1.3),c);ch_=c;bd_*=1.-c;wt_*=1.-c;}
diffuseColor.rgb=k;}
#endif
float dz_=0.;if(vEf.x>.001){dz_=smoothstep(.0,.13,nz_-vEf.x*1.08+.06);if(nz_<vEf.x*1.08-.06)discard;}
float gr_=smoothstep(.15,.75,vLp.w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.003,.002),gr_);bd_=max(bd_,gr_);float fz_=min(vEf.y,1.);if(fz_>0.){diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.008,.045,.13),vec3(.075,.23,.43),nz_),fz_*.85);ck_=max(0.,vEf.y-1.);ck_*=smoothstep(.012+.05*ck_,0.,abs(nz_-.5))+smoothstep(.02,0.,abs(nz_-.34))*step(.5,ck_);}`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(vM.z/255.*nt_.z,.3*step(vM.w,40.)+.1,1.);
#ifndef PROPS
roughnessFactor=max(roughnessFactor+(nz_-.5)*.35,uEm.z);
#endif
roughnessFactor=mix(roughnessFactor,.16,fz_);roughnessFactor*=1.-uWet*.22;roughnessFactor=mix(roughnessFactor,.42,wt_);roughnessFactor=mix(roughnessFactor,.44,bd_);roughnessFactor=clamp(mix(roughnessFactor,1.,ch_),.12,1.);`)
  .replace('#include <metalnessmap_fragment>',`float metalnessFactor=vM.w/255.*(1.-fz_)*(1.-ch_)*(1.-bd_)*(1.-uSf.x*smoothstep(.5,.7,nz_)*.8);`)
  .replace('#include <normal_fragment_maps>',`{vec3 mn=vec3(nt_.xy*2.-1.,0.);
#ifndef PROPS
mn.xy*=.4;
#endif
mn.z=sqrt(max(.05,1.-dot(mn.xy,mn.xy)));vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 a=cross(q1,normal),b=cross(normal,q0);vec3 t=a*s0.x+b*s1.x,bt=a*s0.y+b*s1.y;float d=max(dot(t,t),dot(bt,bt));float sc=d==0.?0.:inversesqrt(d);normal=normalize(t*mn.x*sc*faceDirection+bt*mn.y*sc*faceDirection+normal*mn.z);}`)
  .replace('#include <opaque_fragment>',`#include <opaque_fragment>
#ifdef XR
{float rm=max(0.,1.-abs(dot(normal,normalize(vViewPosition))));gl_FragColor=vec4(vec3(1.5,.85,.25)*(.1+rm*rm*1.5),0.);}
#elif !defined(PROPS)
{vec3 c=gl_FragColor.rgb;float l=max(c.r,max(c.g,c.b));float q=pow(l,.4545)*5.5,b=floor(q),t=clamp((q-b-.5)*3.+.5,0.,1.);float l2=pow((b+t)/5.5,2.2);c*=mix(1.,l2/max(l,1e-4),step(l,2.5));float g=dot(c,vec3(.3,.6,.1));c=max(vec3(0.),mix(vec3(g),c,1.22));
float nv=abs(dot(normalize(vNormal),normalize(vViewPosition))),ink=smoothstep(.36,.20,nv);float em=clamp(max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b))*1.2,0.,1.);c=mix(c,c*.07+vec3(.002,.0015,.002),ink*(1.-em*.8));gl_FragColor.rgb=c;}
#endif`).replace('#include <emissivemap_fragment>',`float nd_=abs(dot(normal,normalize(vViewPosition)));float rm=pow(max(0.,1.-nd_),2.2);
#ifndef PROPS
{float wy=(normal*mat3(viewMatrix)).y;diffuseColor.rgb*=mix(.45,1.,smoothstep(.02,.45,nd_))*mix(.55,1.,smoothstep(-.7,.35,wy));}
{vec2 e=vec2(abs(vLp.x)-uEy.x,vLp.y-uEy.y);float k=smoothstep(uEy.z,uEy.z*.25,length(e))*step(uEy.w,vLp.z)*vHs.z*(1.-ch_)*(1.-fz_);totalEmissiveRadiance+=uEc*k;diffuseColor.rgb*=1.-k;}
#endif
totalEmissiveRadiance+=tx.rgb*vC*vX.x*uEm.x*(1.-ch_)*(.35+nz_*1.3)*mix(1.,.02+rm*.55+smoothstep(.04,.0,abs(nz_-.5))*.9,uEm.y);
totalEmissiveRadiance+=vGl.rgb*vGl.a*(rm*2.3+.07)*(1.-ch_*.88);totalEmissiveRadiance+=vec3(.04,.16,.42)*fz_*rm*.45+vec3(.3,1.1,2.2)*ck_;
if(vHs.x<0.)totalEmissiveRadiance+=vGl.rgb*vGl.a*ch_*4.*smoothstep(.035,.0,abs(nz_-.47-.05*sin(uT*7.+vHs.y*40.)));
if(ch_>.01&&vHs.x>0.)totalEmissiveRadiance+=vec3(4.2,.62,.05)*ch_*min(1.,vGl.a*1.8)*(smoothstep(.07,.0,abs(nz_-.46))+.1*smoothstep(.6,.3,nz_));
if(vEf.x>.001)totalEmissiveRadiance+=(vGl.a>.001?vGl.rgb*2.2:vec3(.22,.018,.006))*(1.-dz_);totalEmissiveRadiance+=vI.a*(vec3(1.5,.7,.4)*rm*.75+tx.rgb*vec3(1.,.55,.34)*.62+vec3(.05,.03,.022));`)};
 m.customProgramCacheKey=()=>'ch'+Object.keys(def).join();
 const d=new T.MeshDepthMaterial({side:T.DoubleSide});d.defines={...def};d.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${BONE}`).replace('#include <begin_vertex>','pose();vec3 transformed=place(position);')};d.customProgramCacheKey=()=>'cd'+Object.keys(def).join();return[m,d]}
// ── 모델 하나(같은 모델 수백 마리를 한 번에 그린다)
const ST=28;
// 모델마다 겉면: sf [때, 피, 젖음, 이끼], ey 눈 자리 [옆, 높이, 크기, 앞](키=1), ec 눈 빛, em [빛나는 곳 세기, 가장자리만, 거칠기 바닥]
const SF={zombie:{sf:[.7,.75,.3,.15],ey:[.019,.935,.013,.02],ec:[2.6,1.7,.35]},bloat:{sf:[.6,.6,.6,.35],ey:[.019,.931,.013,.02],ec:[1.5,2.6,.4]},imp:{sf:[.6,.3,.15,0],em:[9,0,.6]},skeleton:{sf:[.9,.35,0,.55],em:[9,0,.66]},archer:{sf:[.9,.2,0,.4],ey:[.0155,.948,.013,.005],ec:[5,.75,.08],em:[7,0,.66]},spider:{sf:[.6,.2,.55,.1],ey:[.042,.597,.02,.1],ec:[5,.16,.05],em:[7,0,.5]},witch:{sf:[.6,.15,.15,.5],em:[9,0,.66]},knight:{sf:[0,0,0,0],ey:[.03,.908,.018,.02],ec:[1.2,4.5,9],em:[1,1,.42]},stalker:{sf:[.6,1,.4,0],ey:[.026,.935,.014,.02],ec:[4.5,1.1,.6],em:[7,0,.64]},wolf:{sf:[.55,.6,.25,0],em:[60,0,.68]},mummy:{sf:[.9,.55,0,.2],em:[9,0,.72]},brute:{sf:[.6,1,.5,.1],ey:[.017,.937,.01,.02],ec:[4,1.6,.2]},sknight:{sf:[.65,.45,0,.3],ey:[.018,.925,.011,.02],ec:[5,1.2,.15],em:[7,0,.42]},king:{sf:[.5,.25,0,.25],em:[9,0,.45]},boss:{sf:[.6,.5,.15,0],ey:[.036,.872,.016,.08],ec:[6,.9,.08],em:[7,0,.66]},lava:{sf:[.15,0,0,0],em:[3.4,0,.7]},dragon:{sf:[.6,.25,0,.3],em:[9,0,.62]},hero:{sf:[.22,0,0,0],em:[7,0,.5]},npc:{sf:[.25,0,0,0],em:[7,0,.5]}};
export class Model{constructor(eng,nm){this.eng=eng;this.nm=nm;this.ok=0;this.n=0}
 async load(cap=160,o={}){const b=await(await fetch(`g/${this.nm}.bin`)).arrayBuffer(),hl=new DataView(b).getUint32(0,true),h=this.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let p=4+hl;const tk=(A,n)=>{const a=new A(b,p,n);p+=a.byteLength;return a};const n=h.n;const P=tk(Float32Array,n*3),UV=tk(Float32Array,n*2),N=tk(Int8Array,n*4),J=tk(Uint8Array,n*4),W=tk(Uint8Array,n*4),C=tk(Uint8Array,n*4),M=tk(Uint8Array,n*4),X=tk(Uint8Array,n*4),I=h.lods.map(l=>tk(h.w32?Uint32Array:Uint16Array,h.w32?l:l+(l&1)));let bone=null;if(h.frames){const d=tk(Uint16Array,h.frames*h.joints*12);this.bd=d;bone=new T.DataTexture(d,h.joints*3,h.frames,T.RGBAFormat,T.HalfFloatType);bone.needsUpdate=true}
  const[c,nn]=await Promise.all([h.cl?arr(`g/${this.nm}_c.webp`,1):one(),h.nl?arr(`g/${this.nm}_n.webp`,0):one()]);const g=this.geo=new T.InstancedBufferGeometry(),at=(k,a,z,nz)=>g.setAttribute(k,new T.BufferAttribute(a,z,nz));at('position',P,3);at('uv',UV,2);at('normal',N,4,true);at('aJ',J,4);at('aW',W,4,true);at('aC',C,4,true);at('aM',M,4);{const x=new Float32Array(n*4);for(let i=0;i<n*4;i++)x[i]=i%4==0?X[i]/255:X[i];at('aX',x,4)}
  const ix=new(h.w32?Uint32Array:Uint16Array)(h.lods[0]+h.lods[1]);ix.set(I[0].subarray(0,h.lods[0]));ix.set(I[1].subarray(0,h.lods[1]),h.lods[0]);g.setIndex(new T.BufferAttribute(ix,1));this.cap=cap;this.d=new Float32Array(cap*ST);this.ib=new T.InstancedInterleavedBuffer(this.d,ST,1);this.ib.setUsage(T.DynamicDrawUsage);['iP','iQ','iA','iC','iE','iG','iH'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(this.ib,4,i*4)));
  const H=h.hi-h.lo;const[m,dm]=charMat({bone,c,n:nn,piv:h.piv.map(v=>new T.Vector4(...v)),wst:new T.Vector2(h.lo+H*.46,h.lo+H*.62),full:o.full,fade:o.fade,prop:o.prop,tg:o.tg,hq:this.eng.hi&&!o.prop,...(SF[this.nm]||{}),mat:o.mat||{}});this.m=new T.Mesh(g,m);this.m.customDepthMaterial=dm;this.m.frustumCulled=false;this.m.castShadow=o.sh!==0;this.m.receiveShadow=true;this.m.visible=false;const L=h.lods,lo=()=>g.setDrawRange(L[0],L[1]),hi=()=>this.eng.hi||o.near?g.setDrawRange(0,L[0]):lo();hi();this.m.onBeforeShadow=lo;this.m.onAfterShadow=hi;this.eng.scene.add(this.m);if(o.xray){const[xm]=charMat({bone,c,n:nn,piv:h.piv.map(v=>new T.Vector4(...v)),wst:new T.Vector2(h.lo+H*.46,h.lo+H*.62),full:1,tg:o.tg,xr:1,mat:{depthWrite:false,depthFunc:T.GreaterDepth,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}});this.x=new T.Mesh(g,xm);this.x.frustumCulled=false;this.x.renderOrder=1;this.m.renderOrder=2;this.eng.scene.add(this.x)}if(h.frames&&!o.near){const g2=this.geo2=new T.InstancedBufferGeometry();for(const k in g.attributes)if(k[0]!='i')g2.setAttribute(k,g.attributes[k]);g2.setIndex(g.index);this.d2=new Float32Array(cap*1.4*ST|0);this.cap2=this.d2.length/ST|0;this.ib2=new T.InstancedInterleavedBuffer(this.d2,ST,1);this.ib2.setUsage(T.DynamicDrawUsage);['iP','iQ','iA','iC','iE','iG','iH'].forEach((k,i)=>g2.setAttribute(k,new T.InterleavedBufferAttribute(this.ib2,4,i*4)));g2.setDrawRange(L[0],L[1]);this.m2=new T.Mesh(g2,m);this.m2.customDepthMaterial=dm;this.m2.frustumCulled=false;this.m2.castShadow=true;this.m2.receiveShadow=true;this.m2.visible=false;this.n2=0;this.eng.scene.add(this.m2)}this.H=H;this.ok=1;return this}
 // 한 마리 넣기
 put(x,y,z,s,qx,qy,qz,qw,fa,fb,mx,part,r,g,b,fl,dis,frz,ml,tw,gr=0,gg=0,gb=0,ga=0,bx=0,bz=0,ch=0,sd=.3){if(!this.ok||this.n>=this.cap)return;const d=this.d;let i=this.n++*ST;d[i++]=x;d[i++]=y-this.h.lo*s;d[i++]=z;d[i++]=s;d[i++]=qx;d[i++]=qy;d[i++]=qz;d[i++]=qw;d[i++]=fa;d[i++]=fb;d[i++]=mx;d[i++]=part;d[i++]=r;d[i++]=g;d[i++]=b;d[i++]=fl;d[i++]=dis;d[i++]=frz;d[i++]=ml;d[i++]=tw;d[i++]=gr;d[i++]=gg;d[i++]=gb;d[i++]=ga;d[i++]=bx;d[i++]=bz;d[i++]=ch;d[i++]=sd}
 low(...a){if(!this.m2)return this.put(...a);if(this.n2>=this.cap2)return;const n=this.n,d=this.d,c=this.cap;this.n=this.n2;this.d=this.d2;this.cap=this.cap2;this.put(...a);this.n2=this.n;this.n=n;this.d=d;this.cap=c}
 end(){if(!this.ok)return;if(this.m2){this.m2.visible=this.n2>0;this.geo2.instanceCount=this.n2;if(this.n2){this.ib2.clearUpdateRanges();this.ib2.addUpdateRange(0,this.n2*ST);this.ib2.needsUpdate=true}this.n2=0}this.m.visible=this.n>0;if(this.x)this.x.visible=this.m.visible;this.geo.instanceCount=this.n;if(this.n){this.ib.clearUpdateRanges();this.ib.addUpdateRange(0,this.n*ST);this.ib.needsUpdate=true}this.n=0}
 row(c,u,loop){const q=this.h.clips[c]||this.h.clips.idle;if(!q)return 0;u=loop?u-Math.floor(u):u<0?0:u>1?1:u;return q[0]+Math.min(u*(q[1]-1),q[1]-1.001)}
 // 뼈 하나의 자세(줄 셋)
 bone(row,j,o){const q=((row|0)*this.h.joints+j)*12;for(let i=0;i<12;i++){const v=this.bd[q+i],e=v>>10&31,f=v&1023;o[i]=(v&32768?-1:1)*(e?(1+f/1024)*2**(e-15):f/1024*2**-14)}return o}
 len(c){return(this.h?.clips[c]||this.h?.clips.idle||[0,1,1])[2]}}
export const TI={glow:0,smoke:1,smoke2:2,star:3,ring:4,flame:5,flame2:6,streak:7,splat:8,crack:9,rune:10,snow:11,dust:12,arc:13,disc:14,leaf:15};
// 알갱이: 한 번에 그린다. 밝기는 1을 넘어도 되고 넘은 만큼 번진다
export class Parts{constructor(eng,cap){this.cap=cap;this.L=[];this.n=0;this.d=new Float32Array(cap*16);const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.b=new T.InstancedInterleavedBuffer(this.d,16,1);this.b.setUsage(T.DynamicDrawUsage);['a0','a1','a2','a3'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(this.b,4,i*4)));
  this.tx=fxTex(T);this.mat=new T.ShaderMaterial({uniforms:{t:{value:this.tx}},vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
  this.m=new T.Mesh(g,this.mat);this.m.frustumCulled=false;this.m.renderOrder=20;eng.scene.add(this.m);this.free=[]}
 // 한 장만 바로 그리기
 im(k,x,y,z,s,r,g,b,a=1,add=1,rot=0,flat=0,vx=0,vy=0,vz=0,st=0){if(this.n>=this.cap)return;const d=this.d;let i=this.n++*16;d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=rot;d[i++]=vx;d[i++]=vy;d[i++]=vz;d[i++]=st;d[i++]=r;d[i++]=g;d[i++]=b;d[i++]=a;d[i++]=s;d[i++]=TI[k];d[i++]=flat;d[i++]=add}
 // 살아 움직이는 알갱이 o:{x,y,z,vx,vy,vz,life,s0,s1,c:[r,g,b],c1,a,add,grav,drag,rot,w,st,flat,fin}
 add(o){if(this.L.length>=this.cap*.8)return;o.t=0;this.L.push(o)}
 step(dt){const L=this.L;let w=0;for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.life)continue;L[w++]=p;if(p.dl>0){p.dl-=dt;p.t=0;continue}const dr=p.drag?Math.exp(-p.drag*dt):1;p.vx*=dr;p.vy=p.vy*dr-(p.grav||0)*dt;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03&&p.vy<0&&!p.flat){if(p.hit){p.hit(p);p.t=p.life;continue}p.y=.03;p.vy*=-(p.bn??.25);p.vx*=.5;p.vz*=.5}p.rot=(p.rot||0)+(p.w||0)*dt;const u=p.t/p.life,s=p.s0+(p.s1-p.s0)*(p.ez?1-(1-u)*(1-u)*(1-u):u),a=(p.a??1)*(p.fin&&u<p.fin?u/p.fin:1)*(u>(p.fo??.5)?1-(u-(p.fo??.5))/(1-(p.fo??.5)):1),c=p.c,e=p.c1;if(e){const k=Math.min(1,u*(p.cs||1));this.im(p.k,p.x,p.y,p.z,s,c[0]+(e[0]-c[0])*k,c[1]+(e[1]-c[1])*k,c[2]+(e[2]-c[2])*k,a,p.add??1,p.rot,p.flat||0,p.vx,p.vy,p.vz,p.st||0)}else this.im(p.k,p.x,p.y,p.z,s,c[0],c[1],c[2],a,p.add??1,p.rot,p.flat||0,p.vx,p.vy,p.vz,p.st||0)}L.length=w}
 end(){this.g.instanceCount=this.n;this.m.visible=this.n>0;if(this.n){this.b.clearUpdateRanges();this.b.addUpdateRange(0,this.n*16);this.b.needsUpdate=true}this.n=0}}
// ── 번개 리본
export class Bolts{constructor(eng,cap=9000){this.eng=eng;this.cap=cap;this.L=[];const g=this.g=new T.BufferGeometry();this.p=new Float32Array(cap*3);this.q=new Float32Array(cap*4);g.setAttribute('position',this.ap=new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('k',this.aq=new T.BufferAttribute(this.q,4).setUsage(T.DynamicDrawUsage));this.m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:`attribute vec4 k;varying vec4 c;varying float s;void main(){c=vec4(k.rgb,1.);s=k.a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:BF,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}));this.m.frustumCulled=false;this.m.renderOrder=21;eng.scene.add(this.m)}
 add(a,b,w,c,life,o={}){if(this.L.length<90)this.L.push({a,b,w,c,life,t:0,tk:0,...o})}
 path(a,b,am){const n=Math.max(5,Math.min(64,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*4.2|0)),o=[];let ox=0,oy=0,oz=0;for(let i=0;i<=n;i++){const u=i/n,e=Math.sin(u*Math.PI);ox=ox*.78+(R()-.5)*am*.62;oy=oy*.78+(R()-.5)*am*.62;oz=oz*.78+(R()-.5)*am*.62;o.push([a[0]+(b[0]-a[0])*u+ox*e,a[1]+(b[1]-a[1])*u+oy*e*.6,a[2]+(b[2]-a[2])*u+oz*e])}return o}
 rib(P,w,c,k){const cp=this.eng.cam.position,p=this.p,q=this.q;let rn=1;for(let i=0;i<P.length-1&&this.n<this.cap-6;i++){const A=P[i],B=P[i+1],dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],ex=cp.x-A[0],ey=cp.y-A[1],ez=cp.z-A[2];let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;const l=Math.hypot(nx,ny,nz)||1,t=i/(P.length-1),ro=i?rn:1,rl=rn=.55+R()*.75,w0=w*(k?1-t:1)*ro,w1=w*(k?1-(i+1)/(P.length-1):1)*rl;nx/=l;ny/=l;nz/=l;const V=[[A,w0,1],[A,w0,-1],[B,w1,1],[A,w0,-1],[B,w1,-1],[B,w1,1]];for(const[v,e,s]of V){const j=this.n++;p[j*3]=v[0]+nx*e*s;p[j*3+1]=v[1]+ny*e*s;p[j*3+2]=v[2]+nz*e*s;q[j*4]=c[0];q[j*4+1]=c[1];q[j*4+2]=c[2];q[j*4+3]=s}}}
 step(dt){this.n=0;let w=0;for(const b of this.L){b.t+=dt;if(b.t>=b.life)continue;this.L[w++]=b;if((b.tk-=dt)<=0){b.tk=.045;const d=Math.hypot(b.b[0]-b.a[0],b.b[1]-b.a[1],b.b[2]-b.a[2]);b.P=this.path(b.a,b.b,b.am??Math.min(1.5,.25+d*.09));b.Q=b.w>.1?this.path(b.a,b.b,(b.am??Math.min(1.5,.25+d*.09))*1.5):null;b.B=[];if(b.w>.06)for(let i=2;i<b.P.length-1;i++)if(R()<(b.br??.3)){const s=b.P[i],l=(.5+R()*1.6)*(b.bl||1),dr=Math.atan2(b.b[2]-b.a[2],b.b[0]-b.a[0])+(R()-.5)*2.4;b.B.push(this.path(s,[s[0]+Math.cos(dr)*l,Math.max(.05,s[1]+(b.a[1]>b.b[1]+2?-R()*l:(R()-.5)*l)),s[2]+Math.sin(dr)*l],.3))}}const u=b.t/b.life,i=(1-u)*(1-u)*(.75+R()*.5),c=b.c.map(x=>x*i);this.rib(b.P,b.w*(.55+.45*(1-u)),c);if(b.Q)this.rib(b.Q,b.w*.45,c);for(const q of b.B)this.rib(q,b.w*.5,c,1)}this.L.length=w;this.g.setDrawRange(0,this.n);this.m.visible=this.n>0;if(this.n){for(const[a,z]of[[this.ap,3],[this.aq,4]]){a.clearUpdateRanges();a.addUpdateRange(0,this.n*z);a.needsUpdate=true}}}}
// ── 땅에 남는 자국: 피(빨강) 그을음(초록) 달아오름(파랑) 얼음(투명도)
export class Marks{constructor(eng,S){this.e=eng;this.L=48;this.rt=new T.WebGLRenderTarget(S,S,{depthBuffer:false,generateMipmaps:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});U.uBlood.value=this.rt.texture;this.q=[];this.sc=new T.Scene();this.cam=new T.OrthographicCamera(0,48,48,0,-1,1);this.N=256;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.d=new Float32Array(this.N*12);this.b=new T.InstancedInterleavedBuffer(this.d,12,1);['a0','a1','a2'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(this.b,4,i*4)));
  const mk=(o)=>new T.ShaderMaterial({uniforms:{t:{value:eng.parts.tx}},vertexShader:`attribute vec4 a0,a1,a2;varying vec2 u;varying vec4 c;void main(){vec2 p=position.xy;u=(vec2(mod(a1.x,4.),floor(a1.x/4.))+p*.496+.5)/4.;c=a2;float cs=cos(a0.w),sn=sin(a0.w);p=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs)*vec2(a0.z);gl_Position=projectionMatrix*vec4(a0.xy+p*vec2(1.,a1.y),0.,1.);}`,fragmentShader:`uniform sampler2D t;varying vec2 u;varying vec4 c;void main(){gl_FragColor=c*texture2D(t,u).r;}`,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,...o});this.m=new T.Mesh(g,mk({}));this.m.frustumCulled=false;this.sc.add(this.m);
  this.fs=new T.Scene();this.fm=new T.ShaderMaterial({uniforms:{k:{value:new T.Vector4(.004,.004,.02,.03)}},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform vec4 k;void main(){gl_FragColor=k;}`,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.ReverseSubtractEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor});const f=new T.Mesh(new T.PlaneGeometry(2,2),this.fm);f.frustumCulled=false;this.fs.add(f);this.ox=this.oz=null;this.ft=0;
  this.cs=new T.Scene();this.cq=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0,transparent:true,opacity:0,blending:T.NoBlending,depthTest:false}));this.cs.add(this.cq);this.wipe=1}
 // k 그림, 반지름, [피,그을음,열,얼음]
 add(k,x,z,r,c,rot=R()*TAU,sq=1){if(this.q.length<400)this.q.push([TI[k],x,z,r,c,rot,sq])}
 clear(x0,z0,w,h){const r=this.e.r,L=this.L;const m=(a)=>((a%L)+L)%L;this.cq.scale.set(w,h,1);for(const ax of[0,-L])for(const az of[0,-L]){this.cq.position.set(m(x0)+w/2+ax,m(z0)+h/2+az,0);r.render(this.cs,this.cam)}}
 step(dt,cx,cz){const r=this.e.r,L=this.L;r.setRenderTarget(this.rt);r.autoClear=false;if(this.wipe){r.setClearColor(0,0);r.clear();this.wipe=0;this.ox=cx;this.oz=cz}
  const H=L/2;if(Math.abs(cx-this.ox)>1){const s=Math.sign(cx-this.ox),d=Math.min(L,Math.abs(cx-this.ox));this.clear(s>0?this.ox+H:this.ox-H-d,cz-H,d,L);this.ox=cx}if(Math.abs(cz-this.oz)>1){const s=Math.sign(cz-this.oz),d=Math.min(L,Math.abs(cz-this.oz));this.clear(cx-H,s>0?this.oz+H:this.oz-H-d,L,d);this.oz=cz}
  if((this.ft+=dt)>.25){this.ft=0;this.t2=(this.t2||0)+1;this.fm.uniforms.k.value.set(this.t2%3?0:.004,this.t2%2?0:.004,.03,.02);r.render(this.fs,this.cam)}
  if(this.q.length){let n=0;const d=this.d,m=a=>((a%L)+L)%L;while(this.q.length&&n<this.N-4){const[k,x,z,s,c,ro,sq]=this.q.shift(),X=m(x),Z=m(z);for(const ax of X<s?[0,L]:X>L-s?[0,-L]:[0])for(const az of Z<s?[0,L]:Z>L-s?[0,-L]:[0]){let i=n++*12;d[i++]=X+ax;d[i++]=Z+az;d[i++]=s;d[i++]=ro;d[i++]=k;d[i++]=sq;i+=2;d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=c[3]}}this.g.instanceCount=n;this.b.needsUpdate=true;r.render(this.sc,this.cam)}r.setRenderTarget(null)}}
// ── 땅
export const ZG=[[[2,0,1],[.5,.56,.5],.5],[[3,2,0],[.46,.5,.6],.6],[[5,4,6],[.62,.53,.5],.35],[[3,2,0],[.66,.58,.5],.2]];// 지역마다 [바닥 그림 셋, 물들임, 젖은 정도]
export const GU={zA:{value:new T.Vector3()},zB:{value:new T.Vector3()},cA:{value:new T.Vector3()},cB:{value:new T.Vector3()},wv:{value:new T.Vector4(0,0,999,0)},pd:{value:new T.Vector2()},town:{value:0}};
export const MASK=`float mk1(vec2 p){return smoothstep(.42,.58,fb(p*.085+3.));}float mk2(vec2 p){return smoothstep(.55,.66,fb(p*.16+40.));}`;
export function ground(eng,c,n){const m=new T.MeshPhysicalMaterial({roughness:1,specularIntensity:.38});m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,{tC:{value:c},tN:{value:n},uT:U.uT,tD:U.uBlood,uWet:U.uWet,uAct:U.uAct});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','vec3 transformed=position;vWp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWp;uniform highp sampler2DArray tC;uniform highp sampler2DArray tN;uniform sampler2D tD;uniform float uT;uniform float uWet;uniform float uAct;uniform vec3 zA,zB,cA,cB;uniform vec4 wv;uniform vec2 pd;uniform float town;
${NZ}${MASK}
struct G{vec3 c;vec3 n;float h;};
G gs(vec2 p,float l,float s){vec2 u=p*s;float k=smoothstep(.35,.65,vn(p*.21+l*7.));vec2 u2=vec2(-u.y,u.x)*.87+.37;vec4 a=texture(tC,vec3(u,l)),b=texture(tC,vec3(u2,l));vec3 x=texture(tN,vec3(u,l)).xyz,y=texture(tN,vec3(u2,l)).xyz;x.xy=x.xy*2.-1.;y.xy=y.xy*2.-1.;y.xy=vec2(y.y,-y.x);k=clamp((k-.5)*2.+(b.a-a.a)*2.+.5,0.,1.);G g;g.c=mix(a.rgb,b.rgb,k);g.n=mix(x,y,k);g.h=(mix(a.a,b.a,k)-.5)*2.;return g;}
G mx(G a,G b,float k){k=clamp((k-.5)*2.6+(b.h-a.h)*.9+.5,0.,1.);G g;g.c=mix(a.c,b.c,k);g.n=mix(a.n,b.n,k);g.h=mix(a.h,b.h,k);return g;}
G zn(vec2 p,vec3 z){G a=gs(p,z.x,.27),b=gs(p,z.y,.25);G g=mx(a,b,mk1(p));float k=mk2(p);if(k>.01)g=mx(g,gs(p,z.z,.24),k);return g;}
vec3 gN;float gR;vec3 gE;`).replace('#include <map_fragment>',`vec2 p=vWp.xz;float wd=length(p-wv.xy)-wv.z;float wk=smoothstep(1.2,-1.2,wd+(fb(p*.5)-.5)*5.);G g;vec3 tn;if(wk>.99){g=zn(p,zB);tn=cB;}else if(wk<.01){g=zn(p,zA);tn=cA;}else{G a=zn(p,zA),b=zn(p,zB);g=mx(a,b,wk);tn=mix(cA,cB,wk);}
float mac=fb(p*.055+9.);vec3 col=g.c*tn*(.62+mac*.8);vec4 d=texture(tD,p/48.);
float pu=smoothstep(pd.x,pd.x+.1,fb(p*.13+70.)*.7+(1.-g.h)*.35)*pd.y;gR=g.n.z;gN=vec3(g.n.xy,0.);col*=mix(1.,.5,pu);gN*=1.-pu*.94;if(pu>.05&&uWet>.1){vec2 q=p*2.2,i=floor(q);float t0=h21(i),t=fract(uT*1.3+t0*7.);vec2 f=fract(q)-.5-(vec2(h21(i+3.),h21(i+9.))-.5)*.5;float r=length(f);gN.xy+=f/max(r,.01)*sin((r-t*.5)*40.)*smoothstep(.1,0.,abs(r-t*.5))*(1.-t)*.13*pu;}
gR=max(.52,mix(gR,gR*.8,uWet*.7));gR=mix(gR,.33,pu);col*=1.-uWet*.22;
vec3 aE=vec3(0.);
if(uAct>.5&&uAct<1.5){col=mix(col*.8,vec3(.035,.06,.08)+vec3(.05,.07,.08)*smoothstep(.02,.0,abs(fb(p*.8+8.)-.5)),pu*.85);float f1=fb(p*.13+21.),sn=smoothstep(.34,.62,f1*.95+g.h*.2+.1*vn(p*2.3))*(1.-pu*.9);vec3 sc=mix(vec3(.085,.11,.155),vec3(.20,.225,.265),fb(p*.9+4.)*.8+.35*vn(p*.23));col=mix(col,sc,sn*.94);vec2 e=vec2(.18,0.);gN.xy=mix(gN.xy,vec2(vn(p*1.3+e.xy)-vn(p*1.3-e.xy),vn(p*1.3+e.yx)-vn(p*1.3-e.yx))*.9,sn*.85);gR=mix(gR,.7,sn);aE=vec3(.55,.7,.9)*step(.9975,h21(floor(p*46.)))*sn*(.5+.5*sin(uT*2.+p.x*9.));}
else if(uAct>1.5){col*=vec3(.46,.37,.34);float n1=fb(p*.19+5.),cr=abs(n1-.5),ms=smoothstep(.47,.6,fb(p*.06+60.)),lv=smoothstep(.030,.010,cr)*ms,fw=fb(p*1.5+vec2(uT*.11,uT*.07));float crust=smoothstep(.44,.56,fb(p*2.7+vec2(uT*.13,uT*.08)))*(.7+.3*vn(p*9.));col=mix(col,vec3(.02,.012,.01),smoothstep(.06,.02,cr)*ms);aE=mix(vec3(5.6,1.25,.09),vec3(.42,.035,.004),crust)*lv+vec3(.75,.085,.008)*smoothstep(.085,.015,cr)*ms*(.8+.2*sin(uT*1.7+p.x));float c2=abs(fb(p*.9+33.)-.5);aE+=vec3(1.5,.2,.01)*smoothstep(.009,.0,c2)*smoothstep(.58,.72,fb(p*.17+12.))*smoothstep(.3,.6,vn(p*.8))*(.6+.4*sin(uT*2.3+p.y*2.));gR=mix(gR,.9,lv);}
float bl=clamp(d.r*1.25*(.55+.6*(1.-g.h)),0.,1.);float be=smoothstep(.12,.45,bl);col=mix(col,mix(vec3(.046,.0025,.0018),vec3(.012,.0008,.0006),smoothstep(.4,1.,bl)),be*.93);gR=mix(gR,.3,be*.85);gN*=1.-be*.55;
float so=clamp(d.g,0.,1.);col*=1.-so*.86;gR=mix(gR,.95,so*.6);float ic=clamp(d.a,0.,1.);if(ic>.01){float k=smoothstep(.0,.5,ic*(0.5+fb(p*3.)));col=mix(col,vec3(.36,.56,.7),k*.72);gR=mix(gR,.12,k*.8);}
float ht=clamp(d.b,0.,1.);gE=vec3(6.5,1.15,.1)*pow(ht,1.6)*smoothstep(.75,.15,g.h+ (1.-ht)*.5)*(.8+.2*sin(uT*5.+p.x*3.))+vec3(1.1,.12,.01)*ht*ht*.5;
gE+=aE*(1.-be);if(wk>.01&&wk<.99)gE+=vec3(1.6,.4,.1)*smoothstep(.0,.5,wk)*smoothstep(1.,.5,wk)*wv.w;
diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.15,1.);').replace('#include <normal_fragment_maps>',`{vec3 wn=normalize(vec3(gN.x*1.25,1.,-gN.y*1.25));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')};m.customProgramCacheKey=()=>'gr';
 const g=new T.PlaneGeometry(110,110,1,1);g.rotateX(-Math.PI/2);const q=new T.Mesh(g,m);q.receiveShadow=true;q.frustumCulled=false;eng.scene.add(q);return q}
// ── 풀
export function grass(eng,N){const g=new T.InstancedBufferGeometry(),P=[],I=[],K=[];for(let b=0;b<7;b++){const a=b*.9+R(),rx=Math.cos(a),rz=Math.sin(a),ox=(R()-.5)*.34,oz=(R()-.5)*.34,h=.34+R()*.42,ln=.1+R()*.25,w=.018+R()*.014,s=P.length/3;for(let i=0;i<4;i++){const t=i/3,y=h*t*(1-.25*t*ln),f=ln*t*t,wd=w*(1-t*.96);for(const e of[-1,1]){P.push(ox+rx*f-rz*wd*e,y,oz+rz*f+rx*wd*e);K.push(t)}if(i<3)I.push(s+i*2,s+i*2+1,s+i*2+2,s+i*2+1,s+i*2+3,s+i*2+2)}}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('k',new T.Float32BufferAttribute(K,1));g.setIndex(I);const A=new Float32Array(N*4);for(let i=0;i<N;i++)A.set([R()*40,R()*40,R()*TAU,.5+R()],i*4);g.setAttribute('ia',new T.InstancedBufferAttribute(A,4));g.instanceCount=N;
 const m=new T.MeshStandardMaterial({roughness:.75,side:T.DoubleSide});const un={uC:{value:new T.Vector2()},uT:U.uT,tD:U.uBlood,uPush:U.uPush,uWind:U.uWind,uAct:U.uAct,uDen:{value:new T.Vector2(1,0)},...GU};m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute float k;attribute vec4 ia;uniform vec2 uC;uniform float uT,uWind,uAct;uniform sampler2D tD;uniform vec4 uPush[4];uniform vec2 uDen;uniform vec4 wv;uniform sampler2D r1;uniform vec4 o1;varying vec3 vG;varying vec2 vB;\n${NZ}${MASK}\nvec3 gp(){vec2 b=mod(ia.xy-uC+20.,40.)-20.+uC;float wk=step(length(b-wv.xy)-wv.z,0.);float dn=mix(uDen.x,uDen.y,wk)*(uAct>1.5?.4:uAct>.5?.55:1.);float ms=mk1(b);{vec2 a=(b-o1.xy)/o1.z;vec4 r=texture2D(r1,a)*step(max(abs(a.x-.5),abs(a.y-.5)),.499)*o1.w;dn*=1.-clamp(max(max(r.r,r.a),max(r.g,r.b))*1.5,0.,.96);}float e=1.-smoothstep(16.,19.5,max(abs(b.x-uC.x),abs(b.y-uC.y)));float q=ia.w*(.45+.9*vn(b*.45))*e*step(h21(ia.xy),dn*(.25+.75*(1.-ms*.8)))*(1.-.95*mk2(b));vec3 p=position*vec3(1.,q,1.)*1.;float c=cos(ia.z),n=sin(ia.z);p.xz=vec2(p.x*c-p.z*n,p.x*n+p.z*c)*step(.05,q);float w=sin(uT*1.9+b.x*.5+b.y*.35)+.5*sin(uT*4.3+b.x*1.7);p.xz+=vec2(.11,.05)*w*uWind*k*k*q;for(int i=0;i<4;i++){vec2 d=b-uPush[i].xy;float l=length(d),f=smoothstep(uPush[i].z,0.,l)*uPush[i].w;p.xz+=d/max(l,.05)*f*k*.5*q;p.y*=1.-f*.55;}vec4 dd=texture2D(tD,b/48.);p.y*=1.-clamp(dd.g*1.3,0.,.9);vB=vec2(smoothstep(.1,.5,dd.r),dd.a);vG=mix(vec3(.018,.024,.012),mix(vec3(.11,.125,.045),vec3(.17,.13,.06),vn(b*.7+5.)),k)*(.6+.8*h21(ia.zw));if(uAct>1.5)vG*=vec3(.42,.28,.22);else if(uAct>.5)vG=mix(vG*vec3(1.1,1.,.9),vec3(.24,.28,.34),k*.7);return p+vec3(b.x,0.,b.y);}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(position.x*.6,1.,position.z*.6));').replace('#include <begin_vertex>','vec3 transformed=gp();');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;varying vec2 vB;').replace('#include <map_fragment>','diffuseColor.rgb=mix(mix(vG,vec3(.13,.006,.004),vB.x*.85),vec3(.4,.6,.75),vB.y*.7);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>'gs';const q=new T.Mesh(g,m);q.frustumCulled=false;q.receiveShadow=true;q.un=un;eng.scene.add(q);return q}
// ── 후처리
const FV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{constructor(eng){this.e=eng;this.s=new T.Scene();this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);const M=(f,u)=>new T.ShaderMaterial({uniforms:u,vertexShader:FV,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending});
  this.dn=M(`uniform sampler2D t;uniform vec2 p;uniform float f;varying vec2 u;vec3 s(vec2 o){return texture2D(t,u+o*p).rgb;}void main(){vec3 a=s(vec2(-1.,-1.)),b=s(vec2(1.,-1.)),c=s(vec2(-1.,1.)),d=s(vec2(1.,1.)),m=s(vec2(0.));vec3 o=(a+b+c+d)*.125+m*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625+(s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)))*.03125;if(f>0.){float l=max(o.r,max(o.g,o.b));if(!(l>=0.&&l<1e5)){o=vec3(0.);l=0.;}o*=max(0.,l-f)/max(l,1e-4);o=min(o,vec3(18.));}gl_FragColor=vec4(o,1.);}`,{t:{value:null},p:{value:new T.Vector2()},f:{value:0}});
  this.up=M(`uniform sampler2D t;uniform vec2 p;uniform float a;varying vec2 u;void main(){vec3 o=texture2D(t,u).rgb*4.;for(int i=-1;i<2;i+=2){o+=(texture2D(t,u+vec2(float(i),0.)*p).rgb+texture2D(t,u+vec2(0.,float(i))*p).rgb)*2.;o+=texture2D(t,u+vec2(float(i),float(i))*p).rgb+texture2D(t,u+vec2(float(i),-float(i))*p).rgb;}gl_FragColor=vec4(o/16.*a,0.);}`,{t:{value:null},p:{value:new T.Vector2()},a:{value:1}});this.up.blending=T.CustomBlending;this.up.blendSrc=T.OneFactor;this.up.blendDst=T.OneFactor;this.up.transparent=true;
  this.fn=M(`uniform sampler2D t,b;uniform vec2 rs;uniform vec4 sw[4];uniform vec4 sc[4];uniform float tm,ca,fl,ex,hurt,sat,vm;uniform vec3 ft,tn;uniform vec2 hp;varying vec2 u;
vec3 ac(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=u;float as=rs.x/rs.y;for(int i=0;i<4;i++)if(sw[i].w>.001){vec2 d=(u-sw[i].xy)*vec2(as,1.25);float l=length(d),e=l-sw[i].z;float k=exp(-e*e*380.)*sw[i].w;q-=d/max(l,.001)*k*.016;}
vec2 d=q-.5;float r2=dot(d,d);vec2 o=d*(ca*(.35+r2*3.));vec3 c;if(ca>.0004)c=vec3(texture2D(t,q-o).r,texture2D(t,q).g,texture2D(t,q+o).b);else c=texture2D(t,q).rgb;vec3 bl=texture2D(b,q).rgb;c+=bl*.065;
vec2 hh=(q-hp)*vec2(as,1.3);float vg=smoothstep(.98,.1,length(hh)/max(1.,as*.62));c*=mix(vm,1.08,vg*vg*(1.6-.6*vg));c*=ex;c+=ft*fl;
{float m=max(c.r,max(c.g,c.b));if(m>2.2)c*=(2.2+(m-2.2)/(1.+(m-2.2)*.34))/m;}{float m=max(c.r,max(c.g,c.b));vec3 p=ac(c),q=c/max(m,1e-4)*ac(vec3(m)).r;c=mix(p,q,.72*smoothstep(.55,1.9,m));}float L=dot(c,vec3(.25,.65,.1));c=mix(vec3(L),c,mix(sat*.88,1.04,smoothstep(.3,.8,max(c.r,c.b))));c=mix(c*tn,c,smoothstep(.0,.55,L));c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.32);c.gb*=1.-hurt*smoothstep(.12,.42,r2)*.9;c.r+=hurt*smoothstep(.12,.5,r2)*.2;c+=(h(u*rs+tm)-.5)*.028;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},rs:{value:new T.Vector2()},sw:{value:[0,1,2,3].map(()=>new T.Vector4())},sc:{value:[0,1,2,3].map(()=>new T.Vector4())},tm:{value:0},ca:{value:0},fl:{value:0},ex:{value:1},hurt:{value:0},sat:{value:.9},vm:{value:.5},ft:{value:new T.Vector3(1,1,1)},tn:{value:new T.Vector3(.86,.95,1.12)},hp:{value:new T.Vector2(.5,.5)}})}
 size(w,h,ms){this.w=w;this.h=h;this.rt?.dispose();this.B?.forEach(b=>b.dispose());this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:ms});this.B=[];let a=w>>1,b=h>>1;for(let i=0;i<6&&a>7&&b>7;i++){this.B.push(new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false}));a>>=1;b>>=1}}
 pass(m,rt){this.q.material=m;const r=this.e.r;r.setRenderTarget(rt);r.render(this.s,this.c)}
 run(dt){const r=this.e.r,B=this.B;r.autoClear=false;let s=this.rt;for(let i=0;i<B.length;i++){this.dn.uniforms.t.value=s.texture;this.dn.uniforms.p.value.set(1/s.width,1/s.height);this.dn.uniforms.f.value=i?0:.9;this.pass(this.dn,B[i]);s=B[i]}for(let i=B.length-1;i>0;i--){this.up.uniforms.t.value=B[i].texture;this.up.uniforms.p.value.set(1/B[i].width,1/B[i].height);this.up.uniforms.a.value=1;this.pass(this.up,B[i-1])}const f=this.fn.uniforms;f.t.value=this.rt.texture;f.b.value=B[0].texture;f.rs.value.set(this.w,this.h);f.tm.value=(f.tm.value+dt)%10;this.pass(this.fn,null)}}
