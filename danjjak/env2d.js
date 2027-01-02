// 우리 배경 그림(dist/env)을 판 카메라에 맞춰 까는 층. 그림이 하나라도 없으면 ready()가 false → view.js가 예전 3D 배경을 쓴다.
// back(...) = 장면 + 길 + 땅 + 성·문·횃불대 (한 번 구움), front = 캐릭터 앞에 서는 수풀
import * as T from 'three';
import{PITCH,CASTLE}from'./layout.js';
const B=new URL('./env/',import.meta.url).href,IW=1170,IH=2532,BR=[20,355,1118,2127];// 장면 그림에서 판이 놓이는 자리
let J=null,P=null,TT=null,PT=null;const S={};
const tex=n=>new Promise(r=>new T.TextureLoader().load(B+n,t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;r(t)},undefined,()=>r(null)));
export async function loadEnv(){try{[J,P]=await Promise.all(['tiles.json','props.json'].map(f=>fetch(B+f).then(r=>r.ok?r.json():null)));[TT,PT]=await Promise.all([tex('tiles.webp'),tex('props.webp')])}catch(e){J=null}}
export async function loadScene(m){if(S[m])return S[m].p;const s=S[m]={};s.p=Promise.all([tex('scene_'+m+'.webp'),tex('front_'+m+'.webp')]).then(([a,b])=>{s.a=a;s.b=b});return s.p}
export const ready=m=>!!(J&&P&&TT&&PT&&J.themes[m]&&S[m]&&S[m].a);
const VS='attribute vec4 c;varying vec2 u;varying vec4 k;void main(){u=uv;k=c;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',FS='uniform sampler2D t;varying vec2 u;varying vec4 k;void main(){vec4 q=u.x<-5.?vec4(1.):texture2D(t,u);gl_FragColor=vec4(q.rgb*k.rgb,q.a*k.a);}';
const FV='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export const liveTex=(n,f)=>{tex(n).then(t=>{if(t){t.generateMipmaps=true;f(t)}});return 1};
export const fullMat=(map,extra='')=>new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:map},m:{value:new T.Vector4()},o:{value:new T.Vector4(0,0,1,1)},n:{value:new T.Color(1,1,1)},dk:{value:1}},vertexShader:FV,fragmentShader:'uniform sampler2D t;uniform vec4 m,o;uniform vec3 n;uniform float dk;varying vec2 u;void main(){vec2 p=(u*o.zw+o.xy)*m.zw+m.xy;vec4 q=texture2D(t,clamp(p,0.,1.));gl_FragColor=vec4(q.rgb*n*dk,q.a);}'});
/** 화면(css px, 여백 M 포함) → 장면 그림 uv. bd = 화면에서 판의 [x0,y0,x1,y1] */
export function mapping(W,H,M,bd){const bw=bd[2]-bd[0],bh=bd[3]-bd[1],cx=(bd[0]+bd[2])/2,cy=(bd[1]+bd[3])/2,ix=(BR[0]+BR[2])/2,iy=(BR[1]+BR[3])/2;
  const s=Math.max(bw/(BR[2]-BR[0]),bh/(BR[3]-BR[1]),(W+2*M)/IW,(cy+M)/iy,(H+M-cy)/(IH-iy));let ox=cx-ix*s,oy=cy-iy*s;ox=Math.min(-M,Math.max(W+M-IW*s,ox));oy=Math.min(-M,Math.max(H+M-IH*s,oy));
  const w=IW*s,h=IH*s;return[(-M-ox)/w,1-(H+M-oy)/h,(W+2*M)/w,(H+2*M)/h]}
/** 판 그림 한 덩어리 */
export function board(theme,TILES,isPath,HH){const th=J.themes[theme],V=[],U=[],C=[],I=[],SZ=J.size,UPY=Math.cos(PITCH),UPZ=Math.sin(PITCH),SB=HH-.27/Math.cos(PITCH);
  const quad=(p,uv,c)=>{const n=V.length/3;for(const q of p)V.push(...q);for(const q of uv)U.push(...q);for(let i=0;i<4;i++)C.push(...(c[0].length?c[i]:c));I.push(n,n+1,n+2,n,n+2,n+3)};
  const W1=[1,1,1,1],NO=[[-9,0],[-9,0],[-9,0],[-9,0]],INK=[.227,.122,.133,1],r=(q,a=0,b=1,c=0,d=1)=>{const x=v=>(q[0]+q[2]*v)/SZ[0],y=v=>1-(q[1]+q[3]*v)/SZ[1];return[[x(a),y(c)],[x(b),y(c)],[x(b),y(d)],[x(a),y(d)]]};
  const flat=(x0,z0,x1,z1,y,uv,c)=>quad([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],uv,c),cells=[];
  for(let x=-4;x<=7;x++)for(let z=-7;z<=7;z++)if(isPath(Math.min(x,4),z))cells.push([x,z]);
  for(const[x,z]of cells){const a=((x%2)+2)%2/2,b=((z%2)+2)%2/2;flat(x-.505,z-.505,x+.505,z+.505,.002,r(th.road,a,a+.5,b,b+.5),W1)}
  const A=[];for(const[x,z]of[...TILES,[3,1]]){A.push([x,z,1],[x,-z,0])}A.sort((p,q)=>p[1]-q[1]);const has=new Set(A.map(q=>q[0]+','+q[1]));
  for(const[x,z]of A)flat(x-.4,z-.2,x+.6,z+.79,.004,NO,[.2,.09,.08,.26]);
  const e=.035,front=A.filter(([x,z])=>!has.has(x+','+(z+1)));
  for(const[x,z]of A)flat(x-.5-e,z-.5-e,x+.5+e,z+.5+e,HH-.002,NO,INK);
  for(const[x,z]of front)quad([[x-.5-e,HH,z+.5],[x+.5+e,HH,z+.5],[x+.5+e,SB-.12,z+.5],[x-.5-e,SB-.12,z+.5]],NO,INK);
  for(const[x,z,my]of front){const a=((x%2)+2)%2/2;quad([[x-.5,HH,z+.505],[x+.5,HH,z+.505],[x+.5,SB,z+.505],[x-.5,SB,z+.505]],r(my?th.side_my:th.side_ally,a,a+.5),W1)}
  for(const[x,z,my]of A){const q=(my?th.my:th.ally)[(x+z)&1][(x*3+z*5)>>1&1];flat(x-.5,z-.5,x+.5,z+.5,HH,r(q),W1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('c',new T.Float32BufferAttribute(C,4));g.setIndex(I);
  const mk=(g,t)=>{const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:t}},vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;return m};
  const G=new T.Group(),a=mk(g,TT);a.renderOrder=1;G.add(a);V.length=U.length=C.length=I.length=0;
  const put=(n,x,y,z,h,flip)=>{const q=P.p[n];if(!q)return;const s=h/q[3],l=-q[4]*s,R=(q[2]-q[4])*s,t=q[5]*s,b=-(q[3]-q[5])*s,f=flip?-1:1,p=(a,u)=>[x+a*f,y+u*UPY,z-u*UPZ],X=v=>v/P.size[0],Y=v=>1-v/P.size[1];
    quad([p(l,t),p(R,t),p(R,b),p(l,b)],[[X(q[0]),Y(q[1])],[X(q[0]+q[2]),Y(q[1])],[X(q[0]+q[2]),Y(q[1]+q[3])],[X(q[0]),Y(q[1]+q[3])]],W1)};
  const gate=theme==='hell'?'gate_hell':theme==='deepsea'?'gate_sea':'gate',fire=theme==='abyss'||theme==='deepsea'?'torch_blue':'torch0';
  put(gate,3.36,.02,-1.72,1.12);put(fire,3.36,HH,-.82,.62);put('castle1',CASTLE[0],.05,.36,1.2);put(gate,3.36,.02,2.28,1.12);put(fire,3.36,HH,1.18,.62);
  const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(V,3));h.setAttribute('uv',new T.Float32BufferAttribute(U,2));h.setAttribute('c',new T.Float32BufferAttribute(C,4));h.setIndex(I);const b=mk(h,PT);b.renderOrder=2;G.add(b);
  G.torches=[[3.36,-.82],[3.36,1.18]].map(([x,z],i)=>({x,y:HH+.48*UPY,z:z-.48*UPZ,ph:i*2.3,c:fire==='torch0'?'#ff9a2a':'#4ab4ff'}));return G}
export const sceneTex=m=>S[m];

/** 등급 받침: props 의 pad0~5 를 캐릭터 발밑에 한 번에 그린다 */
export class Pads{
  constructor(scene,cap=80){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);this.b=new T.InstancedInterleavedBuffer(new Float32Array(cap*12),12);this.b.setUsage(T.DynamicDrawUsage);['a','r','k'].forEach((n,i)=>g.setAttribute(n,new T.InterleavedBufferAttribute(this.b,4,i*4)));this.g=g;this.cap=cap;this.n=0;
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,vertexShader:'attribute vec4 a,r,k;varying vec2 u;varying vec4 c,e;void main(){u=position.xy*1.12;c=r;e=k;vec4 m=viewMatrix*vec4(a.xyz,1.);m.xy+=u*vec2(a.w,a.w*k.w);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 u;varying vec4 c,e;void main(){float d=length(u),w=fwidth(d)*1.1;if(c.w>5.5)d/=1.+.07*sin(atan(u.y,u.x)*9.+e.z);float o=1.-smoothstep(1.-w,1.+w,d),f=1.-smoothstep(.86-w,.86+w,d),n=1.-smoothstep(.70-w,.70+w,d);vec3 k=mix(c.rgb*.16,mix(c.rgb,vec3(1.),.62),f);k=mix(k,c.rgb*(1.+e.y),n);gl_FragColor=vec4(k,o*e.x);}'}));this.m.frustumCulled=false;this.m.renderOrder=11;scene.add(this.m)}
  begin(){this.n=0}
  put(G,x,y,z,w,al,glow,c,ph){if(this.n>=this.cap)return false;const A=this.b.array,i=this.n++*12;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=w;A[i+4]=c[0];A[i+5]=c[1];A[i+6]=c[2];A[i+7]=G;A[i+8]=al;A[i+9]=glow;A[i+10]=ph;A[i+11]=.46;return true}
  end(){this.g.instanceCount=this.n;this.m.visible=this.n>0;this.b.needsUpdate=true}
}
