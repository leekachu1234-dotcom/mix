// 디아블로식 2D 캐릭터: 미리 찍은 그림을 3D 땅 위에 세우고, 게임 속 빛을 받게 한다
import {T,U} from './eng.js';import {kt,up} from './kt.js';import {SHD} from './lumi.js';
const C55=Math.cos(.96),S55=Math.sin(.96),TAU=Math.PI*2,NL=6;
export const CAP={max:4096,hi:1,a2c:0};
const tex=async(u,srgb)=>{const z=srgb&&await kt(u,1,CAP.max);if(z)return up(z);const bl=await(await fetch(u)).blob(),op={premultiplyAlpha:'none',colorSpaceConversion:'none'};let b=await createImageBitmap(bl,op);const lim=Math.min(CAP.max,CAP.hi?8192:3072),k=Math.min(CAP.hi?1:.72,lim/Math.max(b.width,b.height));if(k<1){const w=b.width*k|0,h=b.height*k|0;b.close();b=await createImageBitmap(bl,{...op,resizeWidth:w,resizeHeight:h,resizeQuality:'high'})}const t=new T.Texture(b);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return up(t)};
export class Spr{
 constructor(eng,nm){this.e=eng;this.nm=nm;this.ok=0;this.pool=[];this.n=0}
 load(){return this.ld||=this.load1().catch(e=>{this.ld=0;throw e})}
 async load1(){const j=this.j=await(await fetch(`g/s_${this.nm}.json`)).json();const[c,n]=await Promise.all([tex(`g/s_${this.nm}_c.webp`,1),tex(`g/s_${this.nm}_n.webp`,0)]);this.c=c;this.t=n;this.ok=1}
 mk(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(12),2));g.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);
  const un={tC:{value:this.c},tN:{value:this.t},uB:{value:new T.Vector3(1,1,1)},uP:{value:Array.from({length:NL},()=>new T.Vector4())},uK:{value:Array.from({length:NL},()=>new T.Vector3())},uF:{value:new T.Vector4()},uG:{value:new T.Vector4()},uO:{value:1},uT:U.uT};
  const vs='varying vec2 v;varying vec3 w;void main(){v=uv;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
  const m=new T.ShaderMaterial({uniforms:un,side:T.DoubleSide,transparent:true,depthWrite:true,vertexShader:vs,fragmentShader:`uniform sampler2D tC,tN;uniform vec3 uB;uniform vec4 uP[${NL}];uniform vec3 uK[${NL}];uniform vec4 uF,uG;uniform float uO,uT;varying vec2 v;varying vec3 w;
vec3 unT(vec3 y){y=min(y,vec3(.96));vec3 a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return max(vec3(0.),(-b-sqrt(max(vec3(0.),b*b-4.*a*c)))/(2.*a))*.72;}
void main(){vec4 c=texture2D(tC,v,-.9);if(c.a<.06)discard;c.rgb=unT(c.rgb);vec4 n4=texture2D(tN,v);vec3 N=normalize(n4.xyz*2.-1.);float em=1.-n4.a;const vec3 EV=vec3(0.,${S55.toFixed(3)},${C55.toFixed(3)}),MD=vec3(-.43,.82,-.37),MH=vec3(-.235,.892,.386);float mxc=max(c.r,max(c.g,c.b)),sa=(mxc-min(c.r,min(c.g,c.b)))/(mxc+.02),mt=smoothstep(.45,.15,sa)*smoothstep(.035,.17,mxc)*(1.-em),sh=mix(7.,42.,mt),sk=mix(.10,1.1,mt)*(.35+2.2*mxc),rf=pow(max(0.,1.-max(0.,dot(N,EV))),2.2);vec3 sc=mix(vec3(.10)+c.rgb*.5,c.rgb*2.2+.05,mt);
vec3 k=c.rgb*uB*(1.15+.7*max(0.,dot(N,MD)))+sc*sk*uB*vec3(.6,.75,1.)*pow(max(0.,dot(N,MH)),sh)*.6+(c.rgb*.9+.035)*uB*vec3(.6,.78,1.15)*rf*smoothstep(-.25,.6,dot(N,MD))*1.5;for(int i=0;i<${NL};i++){vec3 L=uP[i].xyz-w;float d=length(L);L/=d;float a=max(0.,1.-d/max(.01,uP[i].w));a=a*a/(1.+d*d*.16);if(a<.002)continue;float nl=dot(N,L);k+=uK[i]*a*(c.rgb*max(0.,nl*.9+.35)*1.9+sc*sk*pow(max(0.,dot(N,normalize(L+EV))),sh)*1.3+(c.rgb+.02)*rf*max(0.,nl)*1.2);}
k+=c.rgb*em*1.6*(.85+.25*sin(uT*5.+w.x*3.+w.y*4.));k=mix(k,vec3(.10,.34,.62)*(.35+dot(c.rgb,vec3(.5))*2.2),uF.y*.8);float rim=pow(1.-max(0.,dot(N,vec3(0.,${S55.toFixed(3)},${C55.toFixed(3)}))),2.4);k+=uG.rgb*uG.a*(rim*1.6+.05);k+=(c.rgb*2.2+vec3(.16,.035,.02)+vec3(.9,.45,.25)*rim)*min(1.,uF.x);gl_FragColor=vec4(k,c.a*uO);}`});
  const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=3;const xm=new T.ShaderMaterial({uniforms:{tC:un.tC,tN:un.tN},transparent:true,depthWrite:false,depthFunc:T.GreaterDepth,side:T.DoubleSide,vertexShader:vs,fragmentShader:'uniform sampler2D tC,tN;varying vec2 v;varying vec3 w;void main(){vec4 c=texture2D(tC,v,-.5);if(c.a<.3)discard;vec3 N=normalize(texture2D(tN,v).xyz*2.-1.);float r=pow(1.-max(0.,dot(N,vec3(0.,.819,.574))),2.)+smoothstep(.95,.5,texture2D(tC,v,2.5).a);gl_FragColor=vec4(c.rgb*c.rgb*4.+c.rgb*1.5+vec3(.02)+vec3(.36,.23,.11)*min(1.,r*r),.95*c.a);}'});const x=new T.Mesh(g,xm);x.frustumCulled=false;x.renderOrder=4;
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));sg.setAttribute('uv',new T.BufferAttribute(new Float32Array(8),2));sg.setIndex([0,1,2,1,3,2]);const sm=new T.ShaderMaterial({uniforms:{tC:un.tC,uO:{value:.55}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:vs,fragmentShader:'uniform sampler2D tC;uniform float uO;varying vec2 v;varying vec3 w;void main(){float a=texture2D(tC,v,2.2).a;gl_FragColor=vec4(0.,0.,0.,a*uO);}'});const s=new T.Mesh(sg,sm);s.frustumCulled=false;s.renderOrder=1;this.e.scene.add(s,x,q);return{q,x,s,g,sg,un,sm}}
 // 한 사람 그리기. 이름, 몇 번째 장(0~1), 몸 방향, 자리, 크기
 put(clip,u,yaw,x,y,z,sc,o={}){if(!this.ok)return;const[nf,nd]=this.j.clips[clip],f=Math.max(0,Math.min(nf-1,u*nf|0)),d=((Math.round(yaw/TAU*nd)%nd)+nd)%nd,F=this.j.f[clip][f*nd+d],P=this.pool[this.n]||=this.mk();this.n++;const p=sc/this.j.ppm,W=this.j.W,H=this.j.H,[X,Y,w,h,ox,oy]=F,x0=x+ox*p,x1=x+(ox+w)*p,t=-oy*p,b=-(oy+h)*p,k=t/(t-b),A=P.g.attributes.position.array,B=P.g.attributes.uv.array;
  const set=(i,px,py,pz,uu,vv)=>{A[i*3]=px;A[i*3+1]=py;A[i*3+2]=pz;B[i*2]=uu/W;B[i*2+1]=vv/H};const top=t/C55,low=Math.max(0,-b)/S55,mid=Math.min(1,Math.max(0,k));
  set(0,x0,y+top+.04,z,X,Y);set(1,x1,y+top+.04,z,X+w,Y);set(2,x0,y+.04,z,X,Y+h*mid);set(3,x1,y+.04,z,X+w,Y+h*mid);set(4,x0,y+.05,z+low,X,Y+h);set(5,x1,y+.05,z+low,X+w,Y+h);P.g.attributes.position.needsUpdate=P.g.attributes.uv.needsUpdate=true;
  // 그림자: 같은 그림을 해 반대쪽 땅에 눕힌다
  const a2=P.sg.attributes.position.array,b2=P.sg.attributes.uv.array,st=(i,px,hh,uu,vv)=>{a2[i*3]=px+hh*.5+(y>0?y*.5:0);a2[i*3+1]=.035;a2[i*3+2]=z+hh*.34+(y>0?y*.34:0);b2[i*2]=uu/W;b2[i*2+1]=vv/H};st(0,x0,top*.8,X,Y);st(1,x1,top*.8,X+w,Y);st(2,x0,-low*.6,X,Y+h);st(3,x1,-low*.6,X+w,Y+h);P.sg.attributes.position.needsUpdate=P.sg.attributes.uv.needsUpdate=true;P.sm.uniforms.uO.value=.5*(o.al??1)/(1+y*.6);
  const n=P.un;n.uF.value.set(o.fl||0,o.fz||0,0,0);n.uG.value.set(...(o.G||[0,0,0,0]));n.uO.value=o.al??1;P.pos=[x,y+1,z];P.on=1;return P}
 // 다 그린 뒤: 가까운 빛을 나눠 준다
 end(Ls,base){for(let i=0;i<this.pool.length;i++){const P=this.pool[i],on=i<this.n;P.q.visible=P.x.visible=P.s.visible=on;if(!on)continue;P.un.uB.value.set(...base);const[x,y,z]=P.pos,L=Ls.map(l=>[l,l[6]/(1+(l[0]-x)**2+(l[2]-z)**2)]).filter(q=>!q[0][9]).sort((a,b)=>b[1]-a[1]);for(let k=0;k<NL;k++){const l=L[k]?.[0];if(l){P.un.uP.value[k].set(l[0],l[1],l[2],l[7]*1.3);P.un.uK.value[k].set(l[3]*l[6]*.05,l[4]*l[6]*.05,l[5]*l[6]*.05)}else{P.un.uP.value[k].set(0,-99,0,.01);P.un.uK.value[k].set(0,0,0)}}}this.n=0}}

// 2D 그림이 준비된 직업
export const SPR=['north','hunter','bone'],BIG=1.2;
export const V3={
 sprOf(c){if(!SPR.includes(c))return null;const L=this.sprs??={};if(!L[c])L[c]=new Spr(this.eng,c);if(!L[c].ok)L[c].load().catch(()=>{});return L[c].ok?L[c]:null},
 hero2(sp,h,v,x,y,z,cls,o){const C=sp.j.clips,at=v.ut<.42&&!o.dead;let c,u,yw=v.yaw;if(o.dead){c='die';u=Math.min(.999,v.t/1.15)}else if(o.WH){c='atk';u=.5;yw=v.yaw}else if(at){c=o.mv?'ratk':'atk';u=Math.min(.999,cls=='north'?v.ut<.07?.17+v.ut*4.8:.505+(v.ut-.07)*1.65:v.ut*2.35);yw=v.ty}else if(o.mv){c='run';u=((v.ph%1)+1)%1;yw=Math.atan2(h.vx||v.vx||0,h.vy||v.vy||1)}else{c='idle';u=(v.t/2.6)%1}
  // 방향이 갑자기 튀지 않게 조금씩 돌린다(회오리는 그대로)
  v.y2??=yw;let d=((yw-v.y2+Math.PI)%TAU+TAU)%TAU-Math.PI;v.y2+=o.WH?d:d*.45;sp.put(c,u,v.y2,x,y,z,BIG,{fl:o.hurt,fz:h.fz>0?.8:0,al:o.mist?.55:1,G:o.G})},
 sprEnd(b){for(const k in this.sprs){const q=this.sprs[k];if(q.ok)q.end(this.Ls,b)}}
};
// ── 괴물 2D 그림: 수백 마리를 한 번에. 3D 모델(Model)과 쓰는 법이 같다
const I1=[1,1,1];
// 2D 그림이 준비된 괴물
export const SPM=new Set(['zombie','skeleton','imp','stalker','bloat','archer','wolf','sknight','witch','spider','mummy','knight','brute','king','boss','lava','dragon']),PROP2=1,NP2=1;
const MS=24,LEN={idle:1.6,walk:.9,run:.62,atk:.62,atk2:.62,hit:.4,die:1.05,cast:1,talk:2.4};
export const LU={p:{value:Array.from({length:10},()=>new T.Vector4(0,-99,0,.01))},k:{value:Array.from({length:10},()=>new T.Vector3())},b:{value:new T.Vector3(1,1,1)},s:{value:Array.from({length:6},()=>new T.Vector4(0,-99,.01,.01))},m:{value:new T.Vector3(.3,.4,.6)}};
const MV=`attribute vec4 iP,iR,iO,iC,iG,iE;uniform vec2 uS;uniform float ppm;uniform vec4 uLP[10];uniform vec3 uLK[10];
varying vec2 v;varying vec3 w;varying vec4 vC,vG,vE;varying vec3 vL,vD;varying vec2 vF;
vec3 pos(out vec2 t){float sc=iP.w/ppm,top=-iO.y,bot=-(iO.y+iR.w),y=position.y<.5?top:position.y<1.5?clamp(0.,bot,top):bot;t=vec2(position.x,(top-y)/iR.w);float x=iO.x+position.x*iR.z;
if(abs(iO.w)>.01){float m=(top+bot)*.5,c=cos(iO.w),s=sin(iO.w);vec2 q=vec2(x,y-m);x=q.x*c+q.y*s;y=m-q.x*s+q.y*c;}
return vec3(x*sc,y*sc,0.);}`;
export class SprModel{
 constructor(eng,nm){this.e=eng;this.nm=nm;this.ok=0;this.n=0}
 async load(cap=160,o={}){const f=o.as||this.nm,j=this.j=await(await fetch(`g/s_${f}.json`)).json();const[c,n]=await Promise.all([tex(`g/s_${f}_c.webp`,1),tex(`g/s_${f}_n.webp`,0)]);this.H=j.h;const cl={};let r=0;this.T=[];for(const k in j.clips){const[nf]=j.clips[k];cl[k]=[r,nf,(o.len?.[k]||LEN[k]||1)];for(let i=0;i<nf;i++)this.T.push([k,i]);r+=nf}if(!cl.hit&&cl.cast)cl.hit=[cl.cast[0],1,.4];this.h={clips:cl,lo:0,hi:j.h,piv:[0,1,2,3,4,5].map(p=>[(p%2?.2:-.2)*j.h*.5,j.h*(.83-(p/2|0)*.33),0,p]),frames:0,joints:0};
  this.build(j,c,n,cap,j.ppm)}
 build(j,c,n,cap,ppm,fade){
  this.cap=cap;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0,0,2,0,1,2,0]),3));g.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);this.d=new Float32Array(cap*MS);this.ib=new T.InstancedInterleavedBuffer(this.d,MS,1);this.ib.setUsage(T.DynamicDrawUsage);['iP','iR','iO','iC','iG','iE'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(this.ib,4,i*4)));
  const un=this.un={tC:{value:c},tN:{value:n},uS:{value:new T.Vector2(j.W,j.H)},ppm:{value:ppm},uHs:U.uHs,uFd:{value:fade?1:0},uPr:{value:this.pr?1:0},uSh:LU.s,uMo:LU.m,uLP:LU.p,uLK:LU.k,uB:LU.b,uT:U.uT};
  const m=new T.ShaderMaterial({uniforms:un,side:T.DoubleSide,defines:CAP.hi?{HI:1}:{},vertexShader:MV+`varying float vBz;varying vec3 vQ;varying vec2 vH;uniform vec4 uSh[6];void main(){vBz=-(viewMatrix*vec4(iP.x,iP.y+1.,iP.z,1.)).z;vec2 t;vec3 o=pos(t);vec3 q=iP.xyz;q.x+=o.x+iE.w*max(o.y,0.)*.5;if(o.y>=0.)q.y+=o.y/${C55.toFixed(4)}+.04;else{q.y+=.05;q.z+=-o.y/${S55.toFixed(4)};}w=q;v=vec2(mix(t.x,1.-t.x,iO.z),t.y);vQ=vec3(v,step(iE.x,-.5));v=(iR.xy+v*iR.zw)/uS;vC=iC;vG=iG;vE=iE;if(iE.x<-.5)vE.x=-iE.x-1.;vF=vec2(iO.z>.5?-1.:1.,o.y);vH=vec2(1.-t.y*(iR.w>1.?1.:1.),1.);{float tp=max(-iO.y,1.),bt=-(iO.y+iR.w);vH.x=clamp((mix(tp,bt,t.y)-min(0.,bt)*.6)/tp,0.,1.);}for(int i=0;i<6;i++){vec2 d=iP.xz-uSh[i].xy;float u=dot(d,vec2(.837,.547)),q=dot(d,vec2(-.547,.837));vH.y-=.55*smoothstep(0.,.5,u)*smoothstep(uSh[i].w*.66,uSh[i].w*.35,u)*smoothstep(uSh[i].z,uSh[i].z*.4,abs(q));}vH.y=max(vH.y,.35);
vec3 c=iP.xyz+vec3(0.,1.,0.);vL=vec3(0.);vec3 D=vec3(0.);for(int i=0;i<10;i++){vec3 L=uLP[i].xyz-c;float d=length(L);float a=max(0.,1.-d/max(.01,uLP[i].w));a=a*a/(1.+d*d*.14);vec3 k=uLK[i]*a;vL+=k;D+=L/max(d,.1)*(k.r+k.g+k.b);}vD=D/max(length(D),1e-4);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform sampler2D tC,tN;uniform vec3 uB;uniform vec3 uMo;uniform float uT,uPr;varying vec2 vH;varying vec2 v;varying vec3 w;varying vec4 vC,vG,vE;varying vec3 vL,vD;varying vec2 vF;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 unT(vec3 y){y=min(y,vec3(.96));vec3 a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return max(vec3(0.),(-b-sqrt(max(vec3(0.),b*b-4.*a*c)))/(2.*a))*.72;}
varying float vBz;uniform vec4 uHs;uniform float uFd;
varying vec3 vQ;void main(){float li=clamp(dot(vL,vec3(.5)),0.,1.);vec4 c=texture2D(tC,v,mix(.25,-.6,li));float al=clamp((c.a-.5)/max(fwidth(c.a),.08)+.5,0.,1.);if(vQ.z>.5){vec2 e2=min(vQ.xy,1.-vQ.xy);al*=smoothstep(0.,.05,min(e2.x,e2.y)-.02-.24*vn(vQ.xy*6.+vC.xy*40.));}if(al<.1)discard;if(uFd>.5&&vBz<uHs.w-.25){vec2 q=(gl_FragCoord.xy-uHs.xy)/uHs.z;al*=mix(.2,1.,smoothstep(.3,1.,length(q)));}vec4 n4=texture2D(tN,v);vec3 N=normalize(n4.xyz*2.-1.);N.x*=vF.x;float em=1.-n4.a,nz=vE.x>.001||vE.y>.01?vn(w.xy*7.+w.z*5.):1.;if(vE.x>.001&&nz<vE.x*1.1-.05)discard;
vec3 b=unT(c.rgb);float dk=step(max(c.r,max(c.g,c.b)),.10);b*=vC.rgb;float l=dot(b,vec3(.3,.6,.1));
if(vE.z>.01)b=mix(b,vec3(l)*.22+vec3(.006),vE.z);else if(vE.z<-.01)b=mix(b,vec3(l)*.7,-vE.z);if(vE.y>.01)b=mix(b,vec3(.05,.20,.36)*(.3+l*9.)+vec3(.01,.03,.05),min(1.,vE.y)*.85);
// 재질을 색에서 어림한다: 회색이고 밝으면 쇠, 누렇고 밝으면 뼈, 나머지는 가죽·살
vec4 c2=c;
#ifdef HI
c2=texture2D(tC,v,2.6);b=mix(b,unT(c2.rgb)*vC.rgb,.22*(1.-uPr)*step(.3,c2.a));
#endif
float mxc=max(c2.r,max(c2.g,c2.b)),sa=(mxc-min(c2.r,min(c2.g,c2.b)))/(mxc+.02),mt=smoothstep(.45,.15,sa)*smoothstep(.04,.16,mxc)*(1.-em),bn=smoothstep(.2,.38,sa)*smoothstep(.8,.55,sa)*smoothstep(.12,.32,mxc);
const vec3 EV=vec3(0.,${S55.toFixed(3)},${C55.toFixed(3)}),MD=vec3(-.43,.82,-.37),MH=vec3(-.235,.892,.386);
float sh=mix(7.,38.,mt),sk=mix(.07+.22*bn,.95,mt)*(.25+2.2*max(c.r,c.g)),hg=mix(mix(.34,.72,uPr),1.1,smoothstep(.02,.72,vH.x)),ed=1.;
#ifdef HI
ed=mix(mix(.5,.8,uPr),1.,smoothstep(.4,.95,c2.a));
#endif
vec3 sc=mix(vec3(.10)+b*.5,b*2.2+.05,mt),mo=uMo*vH.y;
float df=max(0.,dot(N,vD)*.85+.24);
vec3 k=b*(uB*mix(1.,.72,uPr)*vH.y*(.55+.5*max(0.,dot(N,MD)))+vL*df*1.25);
k+=sc*sk*(vL*pow(max(0.,dot(N,normalize(vD+EV))),sh)*1.5+mo*pow(max(0.,dot(N,MH)),sh)*.9);k*=hg*ed;if(uPr<.5&&uHs.z>1.){float hq=length((gl_FragCoord.xy-uHs.xy)/uHs.z*vec2(1.25,1.));k*=mix(.27,1.,smoothstep(.28,.85,hq));}k+=c.rgb*c.rgb*em*(2.6+.5*sin(uT*5.+w.x*3.))*(1.-clamp(vE.z,0.,1.));
float rm=pow(1.-max(0.,dot(N,vec3(0.,${S55.toFixed(3)},${C55.toFixed(3)}))),2.2);k+=((b*.9+vec3(.016))*mo*smoothstep(-.25,.6,dot(N,MD))*3.2+(b+.02)*vL*max(0.,dot(N,vD))*1.1)*rm*smoothstep(.0,.5,vH.x);k+=vG.rgb*vG.a*(rm*1.5+.06)*(1.-dk*.5);if(vE.y>.01)k+=vec3(.3,1.,2.)*smoothstep(.72,.9,nz)*min(1.,vE.y)*.5;if(vE.x>.001)k+=(vG.a>.001?vG.rgb:vec3(.3,.02,.005))*smoothstep(.12,.0,nz-vE.x*1.1+.05);
k=mix(k,vec3(3.,2.4,1.9)*(.35+.65*rm),min(1.,vC.a)*.6*(1.-dk*.4));gl_FragColor=vec4(k,al);}`});this.mt=m;
  this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=3;const sm=new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:MV+`void main(){vec2 t;vec3 o=pos(t);vec3 q=iP.xyz;float h=max(0.,iP.y);vec3 sd=vec3(.55,.36,1.)*.55;for(int i=0;i<10;i++){vec3 D=vec3(iP.x,.9,iP.z)-uLP[i].xyz;float d=length(D),a=max(0.,1.-d/max(.01,uLP[i].w));a=a*a/(1.+d*d*.14)*dot(uLK[i],vec3(.4));sd+=vec3(D.xz/max(.9,-D.y+.5)*.62,1.)*a;}vec2 sv=sd.xy/sd.z;float sl=length(sv);sv*=min(1.,1.05/max(sl,.01));q.x+=o.x+max(o.y,0.)*sv.x+h*.5;q.y=.035;q.z+=o.y>0.?o.y*sv.y+h*.34:-o.y*.9;w=q;v=vec2(mix(t.x,1.-t.x,iO.z),t.y);v=(iR.xy+v*iR.zw)/uS;vE=iE;vF=vec2(1./(1.+h*.6)*step(-.2,iP.y),clamp(o.y/1.9,0.,1.));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:'uniform sampler2D tC;varying vec2 v;varying vec3 w;varying vec4 vE;varying vec2 vF;void main(){float a=texture2D(tC,v,1.2+vF.y*2.2).a;gl_FragColor=vec4(0.,0.,0.,a*mix(.74,.34,vF.y)*vF.x*(1.-vE.x));}'});this.s=new T.Mesh(g,sm);this.s.frustumCulled=false;this.s.renderOrder=1;this.e.scene.add(this.s,this.m);this.ok=1}
 put(x,y,z,s,qx,qy,qz,qw,fa,fb,mx,part,r,g,b,fl,dis,frz,ml,tw,gr=0,gg=0,gb=0,ga=0,bx=0,bz=0,ch=0,sd=.3){if(!this.ok||this.n>=this.cap)return;const j=this.j,nd=j.nd,[k,f]=this.T[Math.max(0,Math.min(this.T.length-1,fa|0))],fx=2*(qx*qz+qw*qy),fz=1-2*(qx*qx+qy*qy),ux=2*(qx*qy-qw*qz),uy=1-2*(qx*qx+qz*qz);let d=((Math.round(Math.atan2(fx,fz)/TAU*nd)%nd)+nd)%nd,fp=0;if(d>nd/2){d=nd-d;fp=1}let F=j.f[k][f*(nd/2+1)+d];const D=this.d;if(part>5){const b=F[3]/2;F=[F[0],F[1]+(part-6)*b,F[2],b,F[4],-b];y-=b/2/j.ppm*s}else if(part>=0){const a=F[2]/2,b=F[3]/3;F=[F[0]+(part%2)*a,F[1]+(part/2|0)*b,a,b,-a/2,-b];y-=b/2/j.ppm*s}let i=this.n++*MS;const tl=part>=0?Math.atan2(ux,uy):Math.hypot(ux,2*(qy*qz+qw*qx))>.06?Math.atan2(ux,Math.max(.15,uy)):0;
  D[i++]=x;D[i++]=y;D[i++]=z;D[i++]=s;D[i++]=F[0];D[i++]=F[1];D[i++]=F[2];D[i++]=F[3];D[i++]=fp?-(F[4]+F[2]):F[4];D[i++]=F[5];D[i++]=fp;D[i++]=tl;const n=this.nc||I1;D[i++]=1+(r*n[0]-1)*.42;D[i++]=1+(g*n[1]-1)*.42;D[i++]=1+(b*n[2]-1)*.42;D[i++]=fl;D[i++]=gr;D[i++]=gg;D[i++]=gb;D[i++]=ga*.5;D[i++]=part>=0?-1-(dis>0?dis:0):dis;D[i++]=frz;D[i++]=ch;D[i++]=bx}
 raw(x,y,z,s,F,fp,tl,r,g,b,fl,gr,gg,gb,ga,dis,frz,ch,bx){if(this.n>=this.cap)return;const D=this.d;let i=this.n++*MS;for(const v of[x,y,z,s,F[0],F[1],F[2],F[3],F[4],F[5],fp,tl,r,g,b,fl,gr,gg,gb,ga,dis,frz,ch,bx])D[i++]=v}
 low(...a){this.put(...a)}
 // 가장자리를 매끈하게: 좋은 그래픽카드는 네 점 섞기(A2C), 나머지는 뒤에서 앞으로 차례를 맞춰 섞는다
 end(){if(!this.ok)return;this.m.visible=this.s.visible=this.n>0;this.g.instanceCount=this.n;if(this.n){const m=this.mt,a=!!CAP.a2c;if(m.alphaToCoverage!==a||m.transparent===a){m.alphaToCoverage=a;m.transparent=!a;m.needsUpdate=true}
  if(!a&&this.n>1){const D=this.d,n=this.n,C=this.cp&&this.cp.length>=n*MS?this.cp:this.cp=new Float32Array(this.cap*MS),ix=this.ix||(this.ix=[]);ix.length=n;let bad=0;for(let i=0;i<n;i++){ix[i]=i;if(i&&D[i*MS+2]<D[i*MS-MS+2])bad=1}if(bad){ix.sort((p,q)=>D[p*MS+2]-D[q*MS+2]);C.set(D.subarray(0,n*MS));for(let i=0;i<n;i++)D.set(C.subarray(ix[i]*MS,ix[i]*MS+MS),i*MS)}}this.ib.clearUpdateRanges();this.ib.addUpdateRange(0,this.n*MS);this.ib.needsUpdate=true}this.n=0}
 row(c,u,loop){const q=this.h.clips[c]||c=='run'&&this.h.clips.walk||this.h.clips.idle;if(!q)return 0;u=loop?u-Math.floor(u):u<0?0:u>.999?.999:u;return q[0]+Math.min(q[1]-1,u*q[1]|0)}
 bone(r,j,o){return o.fill(0)}
 len(c){return(this.h?.clips[c]||c=='run'&&this.h?.clips.walk||this.h?.clips.idle||[0,1,1])[2]}
}
// 이번 장의 빛을 괴물 그림들에 나눠 준다
export function litAll(Ls,base,mo,cx=0,cz=0){LU.b.value.set(...base);if(mo)LU.m.value.set(...mo);SHD.sort((a,b)=>(a[0]-cx)**2+(a[1]-cz)**2-(b[0]-cx)**2-(b[1]-cz)**2);for(let i=0;i<6;i++){const q=SHD[i];if(q)LU.s.value[i].set(...q);else LU.s.value[i].set(0,-99,.01,.01)}SHD.length=0;for(let i=0;i<10;i++){const l=Ls[i];if(l){LU.p.value[i].set(l[0],l[1],l[2],l[7]*1.25);LU.k.value[i].set(l[3]*l[6]*.06,l[4]*l[6]*.06,l[5]*l[6]*.06)}else{LU.p.value[i].set(0,-99,0,.01);LU.k.value[i].set(0,0,0)}}}

// ── 소품 2D: 나무·비석·기둥. 3D 모델과 쓰는 법이 같고, 난이도마다 벌(평소·눈·그을음)을 바꿔 쓴다
class PropSet{constructor(eng){this.e=eng}
 get(){return this.p||=(async()=>{const j=this.j=await(await fetch('g/s_props.json')).json();const[c,n]=await Promise.all([tex('g/s_props_c.webp',1),tex('g/s_props_n.webp',0)]);this.c=c;this.n=n})()}}
let PS=null;
// 괴물 위로 그늘을 드리울 만큼 큰 것과 그 반폭
const q0=n=>/tree/.test(n)?1.1:/tower|mausoleum|gable/.test(n)?1.9:/arch|wall/.test(n)?1.6:/column|obelisk|cross/.test(n)?.55:0;
export class PropSpr{constructor(eng,nm){this.nm=nm.slice(2);this.e=eng;this.ok=0;this.n=0}
 async load(cap=60,o={}){PS||=new PropSet(this.e);await PS.get();const q=PS.j.m[this.nm];if(!q)throw Error('소품 없음 '+this.nm);this.q=q;this.H=q.h;this.F=PS.j.f[this.nm];this.h={clips:{},lo:0,hi:q.h,piv:[],frames:0,joints:0};this.cap=cap;this.fade=o.fade;
  const s=new SprModel(this.e,this.nm);s.pr=1;s.build(PS.j,PS.c,PS.n,cap,q.ppm,o.fade);this.s=s;this.ok=1}
 put(x,y,z,s,qx,qy,qz,qw,fa,fb,mx,part,r=1,g=1,b=1,fl=0,dis=0,frz=0,ml=0,tw=0,gr=0,gg=0,gb=0,ga=0){if(!this.ok)return;const a=2*Math.atan2(qy,qw),A=this.q.an,wr=t=>Math.abs(((t+Math.PI)%TAU+TAU)%TAU-Math.PI);let k=0,bd=9;for(let i=0;i<A.length;i++){const d=wr(a-A[i]);if(d<bd){bd=d;k=i}}const v=this.q.nv>1?Math.min(2,U.uAct.value|0):0,F=this.F[v*A.length+k],l=Math.min(1.35,1/Math.max(.3,Math.max(r,g,b)));if(y<.3&&q0(this.nm))SHD.push([x,z,q0(this.nm)*s,this.H*s]);this.s.raw(x,y,z,s,F,0,0,Math.min(1.3,r*l),Math.min(1.3,g*l),Math.min(1.3,b*l),fl,gr,gg,gb,ga,dis,frz,0,0)}
 low(...a){this.put(...a)}end(){if(this.ok)this.s.end()}row(){return 0}len(){return 1}bone(r,j,o){return o.fill(0)}}
