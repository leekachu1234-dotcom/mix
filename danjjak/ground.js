// 땅에 남는 것: 1) 얼음판(시간에 따라 번지고 녹는 한 장, 여럿이면 저절로 이어짐) 2) 자국(불탄 땅·웅덩이·갈라진 틈 …)
// 둘 다 캐릭터와 받침보다 아래 층. 얼음판 1번, 자국 1번만 그린다. 그림: art2d/fx2.py → env/fx2.ice.webp, env/fx2.ground.webp
import * as T from 'three';
import{TILES,PITCH}from'./layout.js';
const H=.35,COT=1/Math.tan(PITCH),UP=H*COT,FACE=.27/Math.sin(PITCH),NS=10,R=Math.random;
export const STAMP={burn:0,crater:1,fissure:2,poison:3,volt:4,gash:5,swirl:6,petals:7,coins:8,starburn:9,void:10,claws:11,dent:12,frost:13,beam:14,goo:15};
/* 칸 지도: 화면에서 바닥으로 본 자리 g 가 칸 윗면(1)·칸 앞면(2)·길(0) 중 무엇인지 */
const CELL=`uniform sampler2D uCell;float cel(vec2 p){return texture2D(uCell,(floor(p+.5)+8.5)/16.).r;}
/** x: 0 길 1 윗면 2 앞면 · y: 앞면이면 윗모서리에서 내려온 거리 · zw: 그 면의 실제 자리 */
vec4 where(vec2 g){vec2 t=vec2(g.x,g.y+${UP.toFixed(4)});if(cel(t)>.5)return vec4(1.,0.,t);vec2 b=t-vec2(0.,${FACE.toFixed(4)});if(cel(b)>.5)return vec4(2.,t.y-(floor(b.y+.5)+.5),t);return vec4(0.,0.,g);}`;
const END='\n#include <colorspace_fragment>\n';
const ICEV='attribute vec2 q;uniform vec4 uBox;varying vec2 g;void main(){g=mix(uBox.xy,uBox.zw,q);gl_Position=projectionMatrix*viewMatrix*vec4(g.x,.003,g.y,1.);}';
const ICEF=`precision highp float;uniform sampler2D uIce;uniform vec4 uS[${NS}],uB;uniform float uT;uniform vec3 uNight;uniform int uN;varying vec2 g;${CELL}
float sd(vec2 p,vec4 s){vec2 q=abs(p-s.xy)-vec2(s.z-.5);return .5-(length(max(q,0.))+min(max(q.x,q.y),0.));}
float path(vec2 p){float a=0.;a+=1.;return a;}
/** 얼음 깊이: 0보다 크면 언 곳. 여러 장은 매끈하게 합친다 */
float field(vec2 p,float k){float d=-9.;for(int i=0;i<${NS};i++){if(i>=uN)break;vec4 s=uS[i];float e=sd(p,s)-s.w*1.15;float h=clamp(.5+.5*(e-d)/.35,0.,1.);d=mix(d,e,h)+.35*h*(1.-h);}
if(uB.w>0.&&k<.5){float e=min(uB.z-length(p-uB.xy),uB.w*1.7-.75);d=max(d,e);}return d;}
void main(){vec4 w=where(g);float face=step(1.5,w.x),top=step(.5,w.x)*(1.-face);vec2 p=w.zw;if(face>.5)p.y-=w.y;
vec2 uv=p*.27;vec2 dx=dFdx(g)*.27,dy=dFdy(g)*.27;vec4 t=textureGrad(uIce,uv,dx,dy);float F=(textureGrad(uIce,p*.61+.3,dx*2.2,dy*2.2).a*2.-1.)*.55+(t.a*2.-1.)*.45;
float d0=field(p,w.x),d=d0+(F-.55)*.42;float px=fwidth(g.x);
vec3 c=vec3(0.);float a=0.;
if(face>.5){ // 칸 앞면: 고드름
 float x=p.x*7.+sin(p.x*3.1)*.8,i=floor(x),f=abs(fract(x)-.5)*2.;float l=(.05+.2*fract(sin(i*91.7)*43.7))*smoothstep(-.02,.35,d),e=l*(1.-f*f)-w.y+.012;
 a=smoothstep(-px,px,e+.018);c=mix(vec3(.09,.2,.42),mix(vec3(.3,.66,.98),vec3(.93,.99,1.),smoothstep(.35,.1,abs(fract(x)-.36))+smoothstep(.05,.0,w.y)),smoothstep(0.,px*1.5,e));
}else{
 float on=smoothstep(-px,px,d);
 // 두께: 조금 위(먼 쪽)가 얼었는데 여기는 안 얼었으면 옆면
 vec2 pb=p-vec2(0.,.085);float db=field(pb,w.x)+((textureGrad(uIce,pb*.61+.3,dx*2.2,dy*2.2).a*2.-1.)*.55+(textureGrad(uIce,pb*.27,dx,dy).a*2.-1.)*.45-.55)*.42;float side=smoothstep(-px,px,db)*(1.-on);
 float EE=1.,cr=smoothstep(.30,.02,d);              // 가장자리의 흰 서리
 vec3 ice=t.rgb*t.rgb;ice=mix(ice,ice*vec3(.62,.82,.97),(1.-top)*.7);ice=mix(ice,vec3(.62,.86,.98),top*.22);
 // 반사 줄무늬: 넓은 빛 한 줄이 천천히 지나간다
 float s=fract((p.x-p.y*.7)*.23-uT*.055),gl=smoothstep(.0,.02,s)*smoothstep(.13,.11,s)+.7*smoothstep(.155,.165,s)*smoothstep(.195,.185,s);
 ice+=gl*vec3(.20,.17,.1)*(.5+.5*t.g);
 // 반짝임
 vec2 q=floor(p*7.);float h=fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);vec2 z=fract(p*7.)-.5;float tw=step(.93,h)*pow(max(0.,sin(uT*2.2+h*90.)),12.);ice+=tw*smoothstep(.36,.0,abs(z.x)+abs(z.y))*1.2;
 ice=mix(ice,vec3(.88,.97,1.),cr*(.55+.45*smoothstep(.35,.6,F)));
 // 칸 모서리는 얼음 아래로 비친다
 if(top>.5){vec2 e=abs(fract(p+.5)-.5);vec2 n=sign(fract(p+.5)-.5);float ex=cel(p+vec2(n.x*.5*2.,0.))<.5?.5-e.x:1.,ez=cel(p+vec2(0.,n.y))<.5?.5-e.y:1.;EE=min(ex,ez);ice=mix(ice,vec3(.03,.09,.24),smoothstep(.05,.036,min(ex,ez))*.92);float ck=mod(floor(p.x+.5)+floor(p.y+.5),2.);ice*=1.-.09*ck;}
 vec3 rim=vec3(.05,.2,.46);float ln=smoothstep(px*2.6,px*1.2,d);
 c=mix(ice,rim,ln*.9);a=on*mix(.95,mix(.62,.84,max(cr,max(ln,smoothstep(.05,.036,EE)))),top);
 c=mix(c,mix(vec3(.13,.42,.82),rim,smoothstep(.02,.0,db)),side);a=max(a,side*.95);
 // 칸 앞면 바로 아래 그늘
 if(top<.5&&cel(vec2(g.x,g.y+${UP.toFixed(4)}-${(FACE+.12).toFixed(4)}))>.5)c*=.8;
}
// 바닥에 깔려 흐르는 찬 김: 얼음 밖으로 조금 넘친다
float m=smoothstep(-.42,.1,d0)*smoothstep(1.25,.1,d0);if(m>0.&&face<.5){float n=texture2D(uIce,g*.13+vec2(uT*.018,uT*.007)).a+texture2D(uIce,g*.19+vec2(-uT*.013,uT*.011)+.4).a;float f=smoothstep(1.42,1.72,n)*m*.55;c=mix(c,vec3(.93,.98,1.),f/max(f+a*(1.-f),.001));a=f+a*(1.-f);}
if(a<.004)discard;c*=uNight;gl_FragColor=vec4(c,1.);${END}gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`;
/* a0 x y z 태어남 · a1 반크기 수명 그림 각도 · a2 색 식음 · a3 세로비 번지는시간 씨앗 진하기 */
const DECV=`attribute vec4 a0,a1,a2,a3;uniform float uT;varying vec2 v,g;varying vec4 vC,vK;varying float vS,vY,vG;
void main(){float t=uT-a0.w,L=a1.y;if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}float k=clamp(t/a3.y,0.,1.);k=1.-(1.-k)*(1.-k);float cs=cos(a1.w),sn=sin(a1.w);vec2 q=position.xy*vec2(1.,a3.x)*a1.x;q=mat2(cs,sn,-sn,cs)*q;vec3 p=vec3(a0.x+q.x,a0.y,a0.z-q.y);
v=position.xy;vS=a1.z;vC=a2;vK=vec4(k,t,L,a3.z);vG=a3.w;vY=a0.y;g=vec2(p.x,p.z-a0.y*${COT.toFixed(4)});gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const DECF=`precision highp float;uniform sampler2D uSt,uIce;uniform vec3 uNight;varying vec2 v,g;varying vec4 vC,vK;varying float vS,vY,vG;${CELL}
void main(){vec4 w=where(g);if(w.x>1.5)discard;float S0=floor(vS+.5);vec2 u=(vec2(mod(S0,4.),floor(S0/4.+.01))+vec2(v.x*.5+.5,.5-v.y*.5))/4.;u.y=1.-u.y;vec4 q=texture2D(uSt,u);
float n=texture2D(uIce,g*.33+vK.w).a*2.-1.,k=vK.x,t=vK.y,L=vK.z;int s=int(vS+.5);
// 번지기: 가운데(긴 자국은 왼쪽)부터 차례로
float o=s==2||s==5||s==11||s==14?v.x*.5+.5:length(v)*.78;float a=q.a*smoothstep(o-.06,o+.02,k*1.12+(n-.5)*.12);
// 사라지기: 얼룩지며 스러진다
float r=smoothstep(L*.62,L,t);a*=1.-smoothstep(n*.8,n*.8+.25,r*1.25);
if(a<.01)discard;vec3 c=q.rgb;float mx=max(c.r,max(c.g,c.b));
if(vC.a>0.){float hot=smoothstep(.22,.55,mx)*step(c.b,c.r*.75+.2*step(s==4?0.:9.,0.));if(s==4)hot=smoothstep(.2,.5,mx);float cool=clamp(t/(L*vC.a)-n*.35,0.,1.);float fl=s==4?.6+.4*step(.35,fract(sin(floor(t*22.)*7.3+vK.w)*91.7)):.88+.12*sin(t*9.+n*20.);c=mix(c*(1.+.35*(1.-cool))*mix(1.,fl,hot),vec3(.028,.012,.016),hot*cool*.92);}
else if(s==3||s==15){ // 부글거리는 거품
 vec2 z=v*3.2+vK.w,i=floor(z);float h=fract(sin(dot(i,vec2(41.3,17.7)))*4375.5),ph=fract(t*.9+h*3.);vec2 d=fract(z)-.5-vec2(h-.5,fract(h*7.)-.5)*.4;float b=length(d),e=.09+.2*ph;float in9=smoothstep(.55,.4,length(v))*step(.35,h)*step(.4,q.a);float rg=smoothstep(.05,.02,abs(b-e))*(1.-step(.9,ph));c=mix(c,c*1.6+.12,in9*max(rg,step(b,e)*.35*(1.-step(.9,ph))));}
a*=smoothstep(4.,3.5,abs(g.x))*smoothstep(6.3,5.8,abs(g.y));c*=vC.rgb;gl_FragColor=vec4(c*uNight,1.);${END}a*=vG;gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`;
export class Ground{
  constructor(){this.now=0;this.g=new T.Group();const d=new Uint8Array(1024),c=(x,z)=>{d[((z+8)*16+x+8)*4]=255};for(const[x,z]of[...TILES,[3,1]]){c(x,z);c(x,-z)}const ct=new T.DataTexture(d,16,16);ct.magFilter=ct.minFilter=T.NearestFilter;ct.needsUpdate=true;
    const e=new T.DataTexture(new Uint8Array([200,230,255,190]),1,1);e.needsUpdate=true;const S=Array.from({length:NS},()=>new T.Vector4()),U=this.u={uCell:{value:ct},uIce:{value:e},uSt:{value:e},uT:{value:0},uNight:{value:new T.Color(1,1,1)},uS:{value:S},uB:{value:new T.Vector4(0,0,0,0)},uN:{value:0},uBox:{value:new T.Vector4()}};
    const M=(v,f)=>new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));q.setAttribute('q',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3]);this.ice=new T.Mesh(q,M(ICEV,ICEF));this.ice.renderOrder=4;
    const N=this.cap=72;this.a=new Float32Array(N*16);const b=this.b=new T.InstancedInterleavedBuffer(this.a,16,1);b.setUsage(T.DynamicDrawUsage);const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(let i=0;i<4;i++)g.setAttribute('a'+i,new T.InterleavedBufferAttribute(b,4,i*4));g.instanceCount=N;this.dec=new T.Mesh(g,M(DECV,DECF));this.dec.renderOrder=6;
    for(const m of[this.ice,this.dec]){m.frustumCulled=false;m.visible=false;this.g.add(m)}this.L=[];for(let i=0;i<NS;i++)this.L.push({id:-1,x:0,z:0,r:0,p:0,m:0,see:0});this.fr=0;this.i=0;this.end=-1;this.bt=-9;this.bl=0;this.clear()}
  async init(base){const l=new T.TextureLoader(),[a,b]=await Promise.all(['ice','ground'].map(n=>l.loadAsync(new URL('./env/fx2.'+n+'.webp',base).href)));a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=2;for(const t of[a,b]){t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true}this.u.uIce.value=a;this.u.uSt.value=b}
  clear(){for(let i=0;i<this.cap;i++){this.a[i*16+3]=-1e6;this.a[i*16+5]=1}this.b.needsUpdate=true;this.end=-1;for(const s of this.L)s.id=-1;this.bt=-9;this.bl=0;this.dec.visible=this.ice.visible=false}
  /** 얼음판이 여기 있다고 매 프레임 알린다. 부르지 않으면 녹는다 */
  freeze(id,x,z,r){let s=null,f=null;for(const q of this.L){if(q.id===id&&Math.abs(q.x-x)+Math.abs(q.z-z)<.2){s=q;break}if(q.id<0&&!f)f=q}if(!s){if(!f)return;s=f;s.id=id;s.x=x;s.z=z;s.p=0;s.m=0}s.r=r;s.see=this.fr}
  /** 눈보라: 길 전체가 (x,z)부터 얼어 나가 life 초 뒤 녹는다 */
  freezeAll(x,z,life){this.bx=x;this.bz=z;this.bt=this.now;this.bl=life}
  /** 자국 하나. s 반크기, life 초, o:{rot,c:[r,g,b],cool:식는 때(수명의 비율),y,sx 세로비,grow,al,dl} */
  put(n,x,z,s,life,o){const y=o&&o.y||.004,b=this.now+(o&&o.dl||0),k=STAMP[n],A=this.a;for(let j=0;j<this.cap;j++){const q=j*16;if(A[q+6]===k&&b-A[q+3]<.35&&b-A[q+3]>-.35&&Math.abs(A[q]-x)+Math.abs(A[q+2]-z)<s*.55&&!(o&&o.keep))return}
    const i=this.i*16;this.i=(this.i+1)%this.cap;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=b;A[i+4]=s;A[i+5]=life;A[i+6]=k;A[i+7]=o&&o.rot!=null?o.rot:R()*6.28;const c=o&&o.c;A[i+8]=c?c[0]:1;A[i+9]=c?c[1]:1;A[i+10]=c?c[2]:1;A[i+11]=o&&o.cool||0;A[i+12]=o&&o.sx||1;A[i+13]=o&&o.grow||.16;A[i+14]=R()*9;A[i+15]=o&&o.al||1;if(b+life>this.end)this.end=b+life;this.b.needsUpdate=true}
  frame(now,dt){this.now=now;this.fr++;const U=this.u;U.uT.value=now;this.dec.visible=this.end>now;let n=0,x0=99,z0=99,x1=-99,z1=-99;
    for(const s of this.L){if(s.id<0)continue;if(s.see<this.fr-2){s.m+=dt/1.4;if(s.m>=1){s.id=-1;continue}}else if(s.p<1)s.p=Math.min(1,s.p+dt/.95);const e=1-Math.pow(1-s.p,2.2),r=s.r*(.12+.88*e);U.uS.value[n++].set(s.x,s.z,r,s.m*s.m);x0=Math.min(x0,s.x-r-.6);x1=Math.max(x1,s.x+r+.6);z0=Math.min(z0,s.z-r-.6);z1=Math.max(z1,s.z+r+.6)}
    U.uN.value=n;const a=now-this.bt;if(this.bl>0&&a<this.bl+1.3){U.uB.value.set(this.bx,this.bz,a*13,a<this.bl?1:1-(a-this.bl)/1.3);x0=-4.4;x1=4.4;z0=-6.6;z1=6.6;n++}else{this.bl=0;U.uB.value.w=0}
    this.ice.visible=n>0;if(n)U.uBox.value.set(Math.max(-5,x0),Math.max(-7,z0),Math.min(5,x1),Math.min(7,z1))}
}
