/* 눈에 보이는 것 전부. 규칙(sim.js)이 알려 준 상태와 사건을 그림으로 옮긴다.
   공격 동작은 박자에 맞춰 시간을 직접 지정하므로, 규칙이 "맞았다"고 한 바로 그 박자에 주먹이 닿는다 */
import * as T from 'three';import {GLTFLoader} from './vendor/GLTFLoader.js';
import {MOVES,LAUNCH,DOWN,RISE,CHARGE,EDGE,NEAR} from './sim.js';
const V3=T.Vector3,Q=T.Quaternion,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 동작표: [이름, 시작, 힘 모은 자세, 닿는 순간, 끝]. 숫자는 원본 동작을 30분의 1초씩 재서 얻었다
const ARMED={l1:['1H_Melee_Attack_Slice_Diagonal',.06,.3,.39,.85],l2:['1H_Melee_Attack_Slice_Horizontal',.06,.18,.26,.7],l3:['1H_Melee_Attack_Jump_Chop',.3,.56,.74,1.25],hv:['2H_Melee_Attack_Chop',.56,.6,.78,1.35],ct:['2H_Melee_Attack_Spin',.5,.58,1.13,1.9]};
const BARE={...ARMED,l1:['Unarmed_Melee_Attack_Punch_A',.05,.34,.47,1.1],l2:['Unarmed_Melee_Attack_Punch_B',.1,.34,.46,1.1],l3:['Unarmed_Melee_Attack_Kick',0,.17,.38,.8]};
const SKIN={dokkaebi:{w:'club',s:1,rim:0x9ffff0},minion:{w:'',s:.95,rim:0xffb070},rogue:{w:'Skeleton_Blade',s:1,rim:0xff8a70},warrior:{w:'Skeleton_Axe',s:1.08,rim:0xffb070},mage:{w:'Skeleton_Staff',s:1.02,rim:0xff7a90},knight:{w:'own',s:1.12,rim:0xffd0a0}};
const INK={value:new T.Vector4(0,0,0,0)},INK2={value:new T.Vector4(0,0,0,0)};
const grad=new T.DataTexture(new Uint8Array([110,110,110,255,190,190,190,255,255,255,255,255]),3,1);grad.needsUpdate=true;grad.minFilter=grad.magFilter=T.NearestFilter;
function toon(p,u,ink=INK){const m=new T.MeshToonMaterial({gradientMap:grad,...p});m.onBeforeCompile=s=>{s.uniforms.uFl=u.fl;s.uniforms.uRim=u.rim;s.uniforms.uInk=ink;s.uniforms.uPr=PR;s.fragmentShader='uniform vec4 uFl,uInk;uniform vec3 uRim;uniform float uPr;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float rm=pow(1.-max(dot(normalize(vViewPosition),normal),0.),2.6);float sd=1.-smoothstep(.2,.75,dot(reflectedLight.directDiffuse,vec3(.33))/(dot(diffuseColor.rgb,vec3(.33))+.02));float ht=smoothstep(.1,.35,abs(fract((gl_FragCoord.x-gl_FragCoord.y)/(5.5*uPr))-.5)-.14);outgoingLight*=mix(vec3(1.),vec3(.7,.5,.62),sd*(1.-ht)*.8);outgoingLight+=uRim*rm*.55;outgoingLight=mix(outgoingLight,uFl.rgb,uFl.a);outgoingLight=mix(outgoingLight,uInk.rgb,uInk.a);\n#include <opaque_fragment>`)};return m}
const PR={value:2};
const hull=()=>{const m=new T.MeshBasicMaterial({color:0x1c0a12,side:T.BackSide});m.onBeforeCompile=s=>{s.uniforms.uInk=INK2;s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_SKINNING\nvec3 tn=-transformedNormal;\n#else\nvec3 tn=normalMatrix*normal;\n#endif\nvec2 hn=normalize((projectionMatrix*vec4(tn,0.)).xy+1e-5);gl_Position.xy+=hn*viewportA*gl_Position.w;').replace('void main','uniform vec2 viewportA;\nvoid main');s.uniforms.viewportA=ASPECT;s.fragmentShader='uniform vec4 uInk;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,uInk.rgb,uInk.a);\n#include <opaque_fragment>')};return m},ASPECT={value:new T.Vector2};
// 모서리마다 갈라진 법선을 하나로 모아야 외곽선이 안 찢어진다
function fat(g){if(g.userData.fat)return g.userData.fat;const o=new T.BufferGeometry,p=g.attributes.position,n=g.attributes.normal,M=new Map,K=[],q=new Float32Array(p.count*3);for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);K.push(k);const v=M.get(k)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);M.set(k,v)}for(let i=0;i<p.count;i++)q.set(M.get(K[i]),i*3);o.setAttribute('normal',new T.BufferAttribute(q,3));return g.userData.fat=o}
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};

/* ---------- 몸 ---------- */
class Body{
 constructor(v,kind,side){
  const s=SKIN[kind];this.v=v;this.kind=kind;this.side=side;this.skin=s;this.u={fl:{value:new T.Vector4(1,1,1,0)},rim:{value:new T.Color(s.rim)}};
  this.root=new T.Group;this.tilt=new T.Group;this.root.add(this.tilt);this.tilt.position.y=.9;const m=this.model=v.gl[kind].scene;m.position.y=-.9;m.rotation.y=side<0?1.32:-1.32;m.scale.setScalar(s.s);this.tilt.add(m);
  if(!m.userData.ready){m.userData.ready=1;v.dress(kind,m);const list=[];if(s.w&&s.w!='own')m.getObjectByName('handslotr').add(s.w=='club'?v.club():v.gl.weapons.scene.getObjectByName(s.w).clone());m.traverse(o=>o.isMesh&&o.visible&&list.push(o));for(const o of list){o.frustumCulled=false;o.castShadow=true;o.userData.src=o.material;if(!/Eyes/.test(o.name)){const h=o.isSkinnedMesh?new T.SkinnedMesh(fat(o.geometry),v.hull):new T.Mesh(fat(o.geometry),v.hull);if(o.isSkinnedMesh)h.bind(o.skeleton,o.bindMatrix);h.frustumCulled=false;h.userData.hull=1;o.parent.add(h);h.position.copy(o.position);h.quaternion.copy(o.quaternion);h.scale.copy(o.scale)}}
  }
  m.traverse(o=>{if(!o.isMesh||o.userData.hull)return;const a=o.userData.src||(o.userData.src=o.material);o.castShadow=true;o.material=/Glow/.test(a.name)?new T.MeshBasicMaterial({color:0xfff07a}):toon({map:a.map||null,color:a.color,vertexColors:!!o.geometry.attributes.color,side:a.side},this.u)});
  this.face=v.shock(m.getObjectByName('head'));this.face.position.z=kind=='knight'?.24:0;
  this.b={};for(const n of['head','chest','spine','hips','handslotr','handslotl','footr'])this.b[n]=m.getObjectByName(n);
  this.mx=new T.AnimationMixer(m);this.ac={};this.cur='';this.loop=R(0,1);this.hitN=0;
  this.sp={lean:[0,0],head:[0,0],sq:[0,0]};this.vib=0;this.spin=0;this.y=0;this.vy=0;this.x=side*1.9;this.tr=[];this.trail=v.trail(kind=='dokkaebi'?0xfff2b0:0xffc8a0)
 }
 act(n){let a=this.ac[n];if(!a){a=this.ac[n]=this.mx.clipAction(this.v.clips[n]);a.play();a.setEffectiveWeight(0);a.timeScale=0;a.w=0}return a}
 spring(k,dt,f=190,d=15){const s=this.sp[k];s[1]+=(-f*s[0]-d*s[1])*dt;s[0]+=s[1]*dt}
 pose(f,a,sim){
  const M=this.skin.w?ARMED:BARE,t=f.t+a;
  switch(f.st){
   case'atk':{const[n,s0,w,c,e]=M[f.mv],m=MOVES[f.mv],snap=Math.min(6,f.s-1);let q;if(f.mv=='ct')q=t<f.s?mix(s0,c,(t/f.s)**1.25):0;else if(t<f.s-snap)q=mix(s0,w,1-(1-t/(f.s-snap))**3);else if(t<f.s)q=mix(w,c,((t-f.s+snap)/snap)**1.6);if(t>=f.s)q=mix(c,e,1-(1-cl((t-f.s)/m.r))**1.6);return[n,q,f.mv=='l1'?.05:.06]}
   case'chg':return['2H_Melee_Attack_Chop',mix(.1,.58,1-(1-cl(t/16))**2),.08];
   case'hurt':return[this.hitN%2?'Hit_A':'Hit_B',mix(.1,this.hitN%2?.55:.6,cl(t/f.stun)),.035];
   case'bstun':return['Block_Hit',mix(.06,.6,cl(t/f.stun)),.04];
   case'dizzy':return['Hit_B',.3+.13*Math.sin(t*.13),.07];
   case'parry':return['Block_Attack',mix(.1,.27,cl(t/12)),.04];
   case'launch':return['Death_A',mix(.1,.5,cl(t/LAUNCH)),.05];
   case'down':return['Death_A',mix(.5,.75,cl(t/DOWN)),.05];
   case'rise':return['Lie_StandUp',mix(.9,2.25,cl(t/RISE)),.1];
   case'ko':case'fall':return['Hit_B',.27,.05];
   case'blk':return['Blocking',this.loop%1.06,.05]}
  if(sim.over&&sim.win==f&&sim.t-sim.ot>34)return['Cheer',this.loop%1.66,.15];
  if(f.walk>.02)return['Walking_A',(this.loop*1.7)%1.06,.12];
  return this.skin.w?['Idle_Combat',(this.loop*1.6)%4.26,.12]:['Unarmed_Idle',(this.loop*1.2)%1.06,.12]}
 update(dt,rdt,f,a,sim){
  this.loop+=dt;const[n,t,fade]=this.pose(f,a,sim),A=this.act(n);A.time=t;if(n!=this.cur)this.cur=n;
  const k=1-Math.exp(-rdt*2.6/fade);let sum=0;for(const q in this.ac){const c=this.ac[q];c.w=mix(c.w,q==n?1:0,k);if(c.w<.004&&q!=n)c.w=0;sum+=c.w}for(const q in this.ac)this.ac[q].setEffectiveWeight(this.ac[q].w/sum);this.mx.update(0);
  for(const s of['lean','head','sq'])this.spring(s,Math.min(dt||rdt*.15,.033),s=='sq'?420:190,s=='sq'?20:13);
  const S=-this.side;this.x=mix(f.px,f.x,a);this.vib*=Math.exp(-rdt*13);let y=0,rot=0,shiver=0;
  if(f.st=='launch'){const q=cl((f.t+a)/LAUNCH);y=Math.sin(q*Math.PI)*.95;rot=0}
  if(f.st=='ko'||f.st=='fall'){if(!this.fly){this.fly=1;this.vy=f.st=='ko'?this.koV:3.2;this.y=f.st=='ko'?.1:.3}this.vy-=dt*13;this.y+=this.vy*dt;if(f.st=='ko'&&this.y<0&&Math.abs(this.x)<sim.edge){this.y=0;this.vy=Math.abs(this.vy)*.45;this.v.dust(this.x,0,8)}y=this.y;this.spin+=dt*(f.st=='ko'?8.5:5);rot=this.spin}
  if(f.st=='blk'&&f.g>55)shiver=.05*(f.g-55)/40;this.yaw=mix(this.yaw??.9,f.st=='atk'||f.st=='launch'?1.3:f.st=='chg'||f.st=='blk'?1.1:.85,1-Math.exp(-rdt*14));this.model.rotation.y=-this.side*this.yaw;if(f.st=='chg')shiver=.012+.02*cl(f.t/(CHARGE*f.tempo));
  const vx=(this.vib*(Math.random()-.5)*.34)+(Math.random()-.5)*shiver;
  this.root.position.set(this.x+vx,y,0);this.tilt.rotation.z=S*(rot+this.sp.lean[0]*.35);
  const q=this.sp.sq[0];this.tilt.scale.set(1+q*.5,1-q,1+q*.5);
  this.root.updateMatrixWorld(true);this.bend('spine',S*this.sp.lean[0]*.5);this.bend('chest',S*this.sp.lean[0]*.5);this.bend('head',S*this.sp.head[0]);
  this.u.fl.value.w=Math.max(0,this.u.fl.value.w-rdt*9);if(f.st=='parry'){this.u.fl.value.set(1,.95,.6,.16+.1*Math.sin(this.loop*30))}
  const sh=f.st=='launch'||f.st=='ko'||f.st=='fall'||(f.st=='hurt'&&f.t<7),F=this.face;this.fs=mix(this.fs||0,sh?1:0,1-Math.exp(-rdt*(sh?30:12)));F.visible=this.fs>.15;F.scale.set(1,1,.3+this.fs*.9);
  this.ribbon(f,a)}
 bend(n,z){const b=this.b[n];if(!b||Math.abs(z)<.002)return;b.parent.getWorldQuaternion(Body.q).invert();Body.ax.set(0,0,1).applyQuaternion(Body.q);b.quaternion.premultiply(Body.q2.setFromAxisAngle(Body.ax,z));b.updateMatrixWorld(true)}
 hitBy(mv,ko){const m=MOVES[mv],p=m.far?1:.55;this.hitN++;this.sp.lean[1]+=p*13;this.sp.head[1]+=p*19;this.sp.sq[1]+=p*6;this.vib=m.far?1:.55;this.u.fl.value.set(1,1,1,.95);this.v.flat(this.u.fl.value);this.koV=mv=='ct'?9.4:m.far?7.4:5;this.fly=0;this.spin=0}
 tip(o,base){const b=this.b[this.skin.w?'handslotr':this.footy?'footr':this.leftP?'handslotl':'handslotr'];return b.localToWorld(o.set(0,base?(this.skin.w?.25:0):(this.skin.w=='Skeleton_Staff'?1.1:this.skin.w?1.15:.28),0))}
 ribbon(f,a){const on=f.st=='atk'&&f.t>f.s-(f.mv=='ct'?13:7)&&f.t<f.s+5;this.footy=!this.skin.w&&f.mv=='l3';this.leftP=!this.skin.w&&f.mv=='l2';
  if(on)this.tr.push([this.tip(new V3),this.tip(new V3,1)]);else if(this.tr.length)this.tr.splice(0,2);if(this.tr.length>18)this.tr.shift();this.v.ribbon(this.trail,this.tr,f.mv=='ct'||f.mv=='hv'?1:.6)}
}
Body.q=new Q;Body.q2=new Q;Body.ax=new V3;

/* ---------- 화면 ---------- */
export class View{
 constructor(cv){
  this.r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;this.pr=Math.min(2,devicePixelRatio||1);
  const s=this.s=new T.Scene;this.c=new T.PerspectiveCamera(34,1,.1,120);s.add(this.c);this.hull=hull();this.gl={};this.clips={};this.time=0;this.cam={x:0,z:12,k:[0,0],kv:[0,0],tr:0,fov:0,roll:0,cine:0};this.low=0;this.ms=16;
  s.add(new T.HemisphereLight(0xffe2b8,0x7a3348,1.9));const d=this.sun=new T.DirectionalLight(0xfff0d0,2.5);d.position.set(-4,8,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-6.5,right:6.5,top:5,bottom:-3,near:1,far:22});d.shadow.bias=-.0012;d.shadow.normalBias=.03;s.add(d);
  this.lamp=new T.PointLight(0xffd890,0,7,1.6);s.add(this.lamp);this.veil=new T.Mesh(new T.PlaneGeometry(60,30),new T.MeshBasicMaterial({color:0x1c0410,transparent:true,opacity:0,depthWrite:false}));this.veil.position.z=-1.3;this.veil.renderOrder=-5;this.veil.visible=false;s.add(this.veil);this.sky();this.stage();this.pools();addEventListener('resize',()=>this.size());this.size()}
 size(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(this.pr);this.r.setSize(w,h,false);this.c.aspect=w/h;PR.value=this.pr;ASPECT.value.set(4.4/w,4.4/h);this.c.updateProjectionMatrix()}
 async load(cb){const L=new GLTFLoader,N=['anims','weapons','dokkaebi','minion','rogue','warrior','mage','knight','gear'];let n=0;const ab=fetch(new URL('model/ao.bin',import.meta.url)).then(r=>r.arrayBuffer());await Promise.all(N.map(async k=>{this.gl[k]=await L.loadAsync(new URL('model/'+k+'.glb',import.meta.url).href);cb(++n/N.length)}));const b=await ab,h=new DataView(b).getUint32(0,true);this.ao=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));this.aoB=new Uint8Array(b,4+h);for(const a of this.gl.anims.animations)this.clips[a.name]=a}
 part(n){const o=this.gl.gear.scene.getObjectByName(n);return new T.Mesh(o.geometry,o.material).copy(o)}
 // 옷과 도구를 뼈에 매달고, 미리 구운 틈새 그늘을 입힌다
 dress(kind,m){const keep=m.matrix.clone(),P=m.parent;m.removeFromParent();const q=m.quaternion.clone(),s=m.scale.clone(),p=m.position.clone();m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);m.updateMatrixWorld(true);
  for(const b of['head','chest','hips']){if(!this.gl.gear.scene.getObjectByName(kind+'__'+b))continue;const g=new T.Group,bone=m.getObjectByName(b);g.matrixAutoUpdate=false;g.matrix.copy(bone.matrixWorld).invert();g.add(this.part(kind+'__'+b));bone.add(g)}
  m.traverse(o=>{if(!o.isMesh)return;if((kind=='warrior'&&/Helmet/.test(o.name))||(kind=='mage'&&/Hat/.test(o.name)))o.visible=false;const i=this.ao[kind+'/'+o.name],n=o.geometry.attributes.position.count;if(!i)return;if(i[1]!=n){console.warn('ao',o.name,i[1],n);return}const c=new Uint8Array(n*3);for(let k=0;k<n;k++){const a=this.aoB[i[0]+k]/255;c[k*3]=255*(.34+.66*a);c[k*3+1]=255*(.22+.78*a);c[k*3+2]=255*(.3+.7*a)}o.geometry.setAttribute('color',new T.BufferAttribute(c,3,true))});
  m.position.copy(p);m.quaternion.copy(q);m.scale.copy(s);P.add(m)}
 club(){const g=new T.Group;g.add(this.part('club__-'));return g}
 shock(head){if(head.userData.sh)return head.userData.sh;const g=head.userData.sh=new T.Group,W=new T.MeshBasicMaterial({color:0xffffff}),K=new T.MeshBasicMaterial({color:0x1c0a12}),P=new T.MeshBasicMaterial({color:0xe0483a}),add=(r,m,x,y,z,a=1,b=1,c=1)=>{const q=new T.Mesh(new T.SphereGeometry(r,14,10),m);q.userData.hull=1;q.position.set(x,y,z);q.scale.set(a,b,c);g.add(q);return q};
  for(const s of[-1,1]){add(.205,K,s*.2,.47,.5);add(.18,W,s*.2,.47,.56);add(.05,K,s*.2,.47,.73)}add(.19,K,0,.1,.47,1,1.25,.6);add(.11,P,0,.0,.55,1.1,.7,.5);g.visible=false;head.add(g);return g}
 flat(f){const now=this.time;if(now-(this.fT||-1)<.3){f.w=Math.min(f.w,.5)}else this.fT=now}
 crack(x,s){const c=this.cracks||(this.cracks={n:0,l:[],t:canvas(256,256,c=>{c.translate(128,128);c.strokeStyle='#1c0a12';c.lineCap='round';for(let i=0;i<11;i++){let a=i*.57+R(-.2,.2),r=8,w=11;c.beginPath();c.moveTo(0,0);while(r<R(85,125)){a+=R(-.3,.3);r+=R(14,26);c.lineWidth=w*=.7;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke()}}})});let m=c.l[c.n%10];if(!m){m=c.l[c.n%10]=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:c.t,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.rotation.x=-Math.PI/2;this.s.add(m)}c.n++;if(Math.abs(x)>this.edge-.3)return;m.visible=true;m.px=x;m.position.set(x,.022+c.n%10*.0006,R(-.1,.3));m.rotation.z=R(0,6);m.scale.set(s,s,1)}
 sky(){const m=this.skyM=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{t:{value:0},x:{value:0},a:{value:1},ink:INK2},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 u;uniform float t,x,a;uniform vec4 ink;
float h(float n){return fract(sin(n*127.1)*43758.5);}float n(float p){float i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}float m(float p){return n(p)*.55+n(p*2.3)*.28+n(p*5.1)*.12+n(p*11.)*.05;}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i.x+i.y*57.),h(i.x+1.+i.y*57.),f.x),mix(h(i.x+i.y*57.+57.),h(i.x+i.y*57.+58.),f.x),f.y);}
void main(){vec2 p=vec2((u.x-.5)*a*1.5,u.y);vec3 c=mix(vec3(1.,.78,.42),vec3(.93,.36,.18),smoothstep(.42,.72,u.y));c=mix(c,vec3(.55,.1,.15),smoothstep(.68,1.02,u.y));
float d=length(vec2((u.x-.5)*a,u.y)-vec2(-.01-x*.003,.735));c=mix(c,vec3(1.,.93,.72),smoothstep(.137,.1355,d));c+=vec3(1.,.5,.2)*.35*exp(-max(d-.136,0.)*7.);
float w=n2(vec2(p.x*2.-t*.02,p.y*16.));c=mix(c,vec3(1.,.72,.45),smoothstep(.55,.8,w)*.35*smoothstep(.55,.7,u.y));
for(int i=0;i<4;i++){float k=float(i);float y=.56-k*.07+(m(p.x*(1.6+k*.5)+k*9.3+x*(.006+.012*k))-.5)*(.24-.02*k);vec3 q=mix(vec3(.86,.34,.22),vec3(.27,.07,.14),k/3.);q=mix(vec3(1.,.66,.4),q,smoothstep(y-.22,y,u.y)*.75+.25);c=mix(c,q,smoothstep(.0025,-.0025,u.y-y));}
float f=n2(vec2(p.x*3.+t*.05+x*.06,u.y*9.-t*.03))*.6+n2(vec2(p.x*7.-t*.07,u.y*18.))*.4;c=mix(c,vec3(1.,.72,.5),smoothstep(.42,.02,u.y+f*.16)*.92);c=mix(c,vec3(.42,.1,.15),smoothstep(.22,-.05,u.y)*.75);
c=mix(c,ink.rgb,ink.a);gl_FragColor=vec4(pow(c,vec3(1.9)),1.);
#include <colorspace_fragment>
}`});const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=-10;this.s.add(q)}
 stage(){const g=this.st=new T.Group;this.s.add(g);this.cols=[];const u=()=>({fl:{value:new T.Vector4(1,.12,.05,0)},rim:{value:new T.Color(0xff9a60)}});
  const top=canvas(256,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,256,256);for(let i=0;i<260;i++){c.fillStyle=`rgba(90,50,50,${R(.03,.12)})`;c.fillRect(R(0,256),R(0,256),R(2,30),R(1,5))}c.strokeStyle='rgba(60,25,30,.55)';c.lineWidth=7;c.strokeRect(3,3,250,250);c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();let x=R(20,236),y=R(20,236);c.moveTo(x,y);for(let j=0;j<5;j++)c.lineTo(x+=R(-34,34),y+=R(-34,34));c.stroke()}});
  const bx=new T.BoxGeometry(.785,1,1);
  for(let i=0;i<13;i++){const x=(i-6)*.8,G=new T.Group,U=u(),P=[];G.position.x=x;for(let z=0;z<3;z++){const h=R(.5,.75),m=new T.Mesh(bx,toon({map:top,color:new T.Color().setHSL(.03+R(-.01,.015),.22,R(.52,.62))},U));m.scale.set(1,h,.94);m.position.set(0,-h/2+R(-.012,.012),(z-1)*.95);m.receiveShadow=true;G.add(m);P.push(m)}
   for(let k=0;k<2;k++){const h=R(.5,1.3)+Math.max(0,1.6-Math.abs(x)*.5),m=new T.Mesh(bx,toon({map:top,color:new T.Color().setHSL(.01,.25,R(.3,.38))},U));m.scale.set(R(.7,.98),h,R(1.1,1.9));m.position.set(R(-.05,.05),-.6-h/2-k*.5,R(-.3,.3));G.add(m)}
   g.add(G);this.cols.push({g:G,x,u:U,v:0,on:1})}
  const U=u(),red=toon({color:0xb3261f},U),wd=toon({color:0x4a1a1c},U);for(const s of[-1,1]){const p=new T.Group,add=(a,m,y,z=0)=>{const q=new T.Mesh(a,m);q.position.set(0,y,z);q.castShadow=true;p.add(q);return q};add(new T.CylinderGeometry(.1,.13,3.6,8),red,1.2);add(new T.BoxGeometry(.5,.12,.5),wd,-.05);const l=add(new T.SphereGeometry(.3,12,9),new T.MeshBasicMaterial({color:0xffe39a}),2.35,.34);l.scale.y=1.15;l.castShadow=false;add(new T.CylinderGeometry(.2,.2,.07,10),wd,2.72,.34);add(new T.CylinderGeometry(.2,.2,.07,10),wd,1.99,.34);p.position.set(s*1.75,-.1,-1.75);g.add(p)}
  for(const y of[2.78,3.3]){const b=new T.Mesh(new T.BoxGeometry(3.9,.11,.13),red);b.position.set(0,y,-1.75);g.add(b)}
  for(let i=-7;i<=7;i++){const h=i?1.05:1.5,q=new T.Mesh(new T.CylinderGeometry(.028,.028,h,6),red),c=new T.Mesh(new T.ConeGeometry(.06,.2,6),wd);q.position.set(i*.23,2.62+h/2,-1.75);c.position.set(i*.23,2.68+h,-1.75);g.add(q,c)}
  const tg=canvas(128,128,c=>{c.translate(64,64);c.rotate(-.5);c.fillStyle='#d8321f';c.beginPath();c.arc(0,0,60,0,7);c.fill();c.fillStyle='#1d5fa8';c.beginPath();c.arc(0,0,60,0,Math.PI);c.arc(-30,0,30,Math.PI,0,true);c.fill();c.fillStyle='#1d5fa8';c.beginPath();c.arc(30,0,30,0,7);c.fill();c.fillStyle='#d8321f';c.beginPath();c.arc(-30,0,30,0,7);c.fill();c.strokeStyle='#1c0a12';c.lineWidth=7;c.beginPath();c.arc(0,0,60,0,7);c.stroke()});const td=new T.Mesh(new T.CircleGeometry(.3,24),new T.MeshBasicMaterial({map:tg,transparent:true}));td.position.set(0,3.06,-1.62);g.add(td);
  const wall=canvas(8,128,c=>{const q=c.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(255,40,20,0)');q.addColorStop(.75,'rgba(255,50,25,.55)');q.addColorStop(1,'rgba(255,190,90,.95)');c.fillStyle=q;c.fillRect(0,0,8,128)});
  this.walls=[-1,1].map(s=>{const m=new T.Mesh(new T.PlaneGeometry(3,1.5),new T.MeshBasicMaterial({map:wall,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(s*EDGE,.75,0);g.add(m);return m});this.edge=this.wallX=EDGE;this.warn=0}
 pools(){
  const streak=canvas(64,16,c=>{const q=c.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.7,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.beginPath();c.ellipse(32,8,32,6,0,0,7);c.fill()});
  const mk=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color(1,1,1));m.count=0;this.s.add(m);return{m,n,p:[]}};
  this.sparkT=streak;this.sparks=mk(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:streak,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}),260);this.puffs=mk(new T.IcosahedronGeometry(1,1),toon({color:0xffffff},{fl:{value:new T.Vector4(0,0,0,0)},rim:{value:new T.Color(0xffc890)}}),90);this.rocks=mk(new T.DodecahedronGeometry(1,0),toon({color:0xffffff},{fl:{value:new T.Vector4(0,0,0,0)},rim:{value:new T.Color(0xff9a60)}}),110);
  const star=canvas(256,256,c=>{c.translate(128,128);const q=(n,a,b,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?b:a*(i%4?0.68:1),t=i*Math.PI/n;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.fill()};q(8,126,34,'#ffb52e');q(8,104,28,'#fff2b8');q(8,70,26,'#fff')});
  const ringT=canvas(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.arc(64,64,56,0,7);c.stroke()});this.ringT=ringT;this.starT=star;
  this.fl=[];for(let i=0;i<22;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false}));m.visible=false;m.renderOrder=20;this.s.add(m);this.fl.push({m,t:9,l:1})}
  this.txt={};const tl=this.tell={m:new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:ringT,transparent:true,depthWrite:false,depthTest:false}))};tl.m.visible=false;tl.m.renderOrder=21;this.s.add(tl.m);
  this.stars=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(.3,.3),new T.MeshBasicMaterial({map:star,transparent:true,depthWrite:false}));m.visible=false;this.s.add(m);return m});this.M=new T.Matrix4;this.co=new T.Color}
 word(w,c){const k=w+c;return this.txt[k]||(this.txt[k]=canvas(512,256,x=>{x.font='150px Bhs,"Black Han Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.translate(256,128);const s=Math.min(1,470/x.measureText(w).width);x.scale(s,s);x.lineWidth=38;x.strokeStyle='#1c0a12';x.strokeText(w,0,8);x.lineWidth=18;x.strokeStyle='#fff';x.strokeText(w,0,0);x.fillStyle=c;x.fillText(w,0,0)}))}
 flash(map,x,y,z,s0,s1,l,o={}){const f=this.fl.reduce((a,b)=>b.t/b.l>a.t/a.l?b:a);Object.assign(f,{t:0,l,s0,s1,x,y,z,vx:o.vx||0,vy:o.vy||0,a:o.a??1,ease:o.ease||3,asp:o.asp||1,pop:o.pop||0});f.m.material.map=map;f.m.material.color.set(o.c??0xffffff);f.m.material.blending=o.add?T.AdditiveBlending:T.NormalBlending;f.m.material.needsUpdate=true;f.rot=o.rot??0;f.m.visible=true;return f}
 spark(x,y,z,n,dir,sp,cols,o={}){for(let i=0;i<n;i++){const a=R(-1,1)*(o.cone??1.1)+(dir>0?0:Math.PI),v=sp*R(.35,1.1);this.add(this.sparks,{x,y,z:z+R(-.2,.3),vx:Math.cos(a)*v,vy:Math.sin(a)*v*(o.up??1)+R(0,2),vz:R(-2,2),g:o.g??9,d:3.4,s:R(.05,.11)*(o.s||1),len:R(.03,.055),l:R(.16,.42)*(o.l||1),c:pick(cols)})}}
 dust(x,dir,n=6,s=1){for(let i=0;i<n;i++)this.add(this.puffs,{x:x+R(-.2,.2),y:.08,z:R(-.5,.6),vx:dir*R(.5,2.6)+R(-.9,.9),vy:R(.3,1.5),vz:R(-.5,.7),g:-.6,d:3,s:R(.1,.21)*s,l:R(.3,.65),c:pick([0xffdcb0,0xffc890,0xf7b888])})}
 rock(x,n,p=1){for(let i=0;i<n;i++)this.add(this.rocks,{x:x+R(-.4,.4),y:.1,z:R(-1,1),vx:R(-2.4,2.4)*p,vy:R(2,6)*p,vz:R(-1,2),g:15,d:.3,s:R(.04,.12),l:R(.6,1.2),c:pick([0x9a6a62,0x7a4a4a,0xb58a78]),rot:R(0,6)})}
 add(P,p){p.t=0;if(P.p.length>=P.n)P.p.shift();P.p.push(p)}
 step(P,dt,f){P.p=P.p.filter(p=>(p.t+=dt)<p.l);let i=0;for(const p of P.p){const k=Math.exp(-p.d*dt);p.vx*=k;p.vy=p.vy*k-p.g*dt;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;f(p,1-p.t/p.l,this.M);P.m.setMatrixAt(i,this.M);P.m.setColorAt(i++,this.co.set(p.c))}P.m.count=i;P.m.instanceMatrix.needsUpdate=true;P.m.instanceColor.needsUpdate=true}
 trail(c){const g=new T.BufferGeometry,n=72;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*6),3));const ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=12;m.c=new T.Color(c);this.s.add(m);return m}
 ribbon(m,tr,pw){const n=tr.length;m.visible=n>2;if(n<3)return;const p=m.geometry.attributes.position,c=m.geometry.attributes.color,N=72,cr=new V3;
  for(let e=0;e<2;e++){const cv=(m['q'+e]??=new T.CatmullRomCurve3([],false,'centripetal'));cv.points=tr.map(t=>t[e]);for(let i=0;i<N;i++){const k=i/(N-1);cv.getPoint(k,cr);p.setXYZ(i*2+e,cr.x,cr.y,cr.z);const b=k*k*pw*(e?.15:1);c.setXYZ(i*2+e,m.c.r*b,m.c.g*b,m.c.b*b)}}p.needsUpdate=c.needsUpdate=true}
 fighters(kind){for(const b of this.bodies||[]){this.s.remove(b.root);this.s.remove(b.trail);b.mx.stopAllAction();b.mx.uncacheRoot(b.model)}this.bodies=[new Body(this,'dokkaebi',-1),new Body(this,kind,1)];for(const b of this.bodies)this.s.add(b.root);
  for(const c of this.cols){c.on=1;c.v=0;c.g.visible=true;c.g.position.set(c.x,0,0);c.g.rotation.set(0,0,0);c.u.fl.value.w=0}this.edge=this.wallX=EDGE;this.warn=0;this.cam.cine=0;for(const m of this.cracks?.l||[])m.visible=false;INK.value.w=INK2.value.w=0}
 kick(x,y,tr,fov){if(calm)return;const c=this.cam;c.kv[0]+=x*22;c.kv[1]+=y*22;c.tr=Math.min(1,Math.max(c.tr,tr));c.fov=Math.min(c.fov,-fov)}
 ink(t){if(calm)return;this.inkT=t;INK.value.set(.02,.0,.03,1);INK2.value.set(1,.93,.8,1)}
 // 사건 하나 = 그림 여러 겹
 hush(){for(const f of this.fl)if(f.pop&&f.y>2&&f.m.visible){f.m.visible=false;f.t=9;f.l=1}}
 event(e,sim){if(e.k=='ringout'||e.k=='break'||e.k=='parry'||(e.k=='hit'&&MOVES[e.mv].far&&!this.skipH))this.hush();this.skipH=0;const B=f=>this.bodies[sim.f.indexOf(f)],c=this.cam;
  if(e.k=='hit'){const b=B(e.to),m=MOVES[e.mv],d=-e.who.side,y=e.mv=='l3'||e.mv=='hv'?1.35:1.2,big=m.far,x=e.to.x-d*.28;b.hitBy(e.mv,e.ko);
   const H=e.mv=='ct'||e.ko;this.flash(this.starT,x,y,.9,big?1:.6,big?(H?3.9:2.6):1.35,big?.17:.11,{rot:R(0,6)});this.flash(this.ringT,x,y,.8,.4,big?3.4:1.5,big?.26:.15,{a:big?.55:.5,c:0xfff0c0,add:1});
   this.spark(x,y,.6,big?(H?60:38):15,d,big?(H?24:19):12,[0xfff6c8,0xffc23c,0xff7a2a,0xffffff],{s:big?1.5:1});this.dust(e.to.x,d,big?12:3,big?1.3:.8);if(big)this.rock(e.to.x,H?16:7,H?1.2:.8);
   const w=e.mv=='ct'?'반격!':e.ko?'쾅!':e.mv=='hv'?'쾅':e.mv=='l3'?'빠악':pick(['퍽','툭','팍']);this.flash(this.word(w,e.who.side<0?(big?'#ff4a22':'#ffb01e'):'#c9304a'),c.x+cl(x+d*R(.2,.6)-c.x,-.6,.6),big?2.95:2.45+R(-.1,.15),1,1,big?(H?2:1.65):.95,big?.75:.42,{rot:R(-.2,.2),asp:2,vy:.4,pop:1});
   this.flash(this.word(String(e.dmg),e.who.side<0?'#ffffff':'#ff8a7a'),e.to.x+d*.45,y-.15,1,.5,big?.95:.7,.7,{asp:2,vy:2,vx:d*.7,pop:1});
   this.kick(d*(big?(H?.5:.34):.13),big?-.16:-.02,big?(H?.95:.6):.2,big?(H?7:4.5):1.3);this.lamp.position.set(x,y+.3,1.6);this.lamp.intensity=big?60:26;if(big){this.crack(e.to.x-d*.5,H?2.6:1.7)}if(H)this.ink(.07);if(H)c.cine=1;if(e.ko){c.dark=.66;this.flash(this.sparkT,x,y,.85,7,15,.34,{asp:5,rot:R(-.35,.35),add:1,c:0xfff0c0})}}
  if(e.k=='block'){const b=B(e.who),d=e.who.side;b.sp.lean[1]+=3.5;b.vib=.3;this.flash(this.ringT,e.x,1.15,.9,.5,1.5,.16,{a:.7,c:0xcfe9ff,add:1});this.spark(e.x,1.15,.6,12,d,10,[0xffffff,0xbfe6ff,0xffe08a],{cone:1.5,l:.7});this.dust(e.who.x,d,4,.8);this.flash(this.word('턱','#dfeaf2'),e.x,2,1,.6,.95,.4,{asp:2,pop:1});this.kick(d*.1,0,.16,.8)}
  if(e.k=='tire'){B(e.who).sp.lean[1]-=5;this.flash(this.word('팔 풀림!',e.who.side<0?'#ffd23a':'#1fb8a6'),c.x+cl(e.who.x-c.x,-.5,.5),2.75,1,1.2,1.7,.8,{asp:2,pop:1});this.dust(e.who.x,e.who.side,3,.7)}
  if(e.k=='break'){this.flash(this.word('막기 깨짐!','#ff4a22'),c.x,2.8,1,1.6,1.75,.8,{asp:2,pop:1});this.spark(e.x,1.2,.6,30,e.who.side,17,[0xffffff,0x9fd8ff])}
  if(e.k=='parry'){const b=B(e.who);b.u.fl.value.set(1,1,.8,.9);this.flash(this.starT,e.x-e.who.side*.35,1.35,1,.8,2.5,.2,{a:.9,rot:R(0,6)});for(const k of[2.4,4])this.flash(this.ringT,e.x,1.35,.9,.3,k,.34,{a:.6,c:0xfff3a0,add:1});c.dark=.45;this.crack(e.who.x,1.1);this.spark(e.x,1.35,.7,46,e.who.side,17,[0xffffff,0xfff3a0,0x8ff5e6],{cone:3.1,g:2,l:1.5});this.flash(this.word('받아쳤다!',e.who.side<0?'#1fb8a6':'#c9304a'),c.x,2.8,1,1.4,1.75,.8,{asp:2,pop:1});this.kick(-e.who.side*.14,.06,.4,5);this.ink(.045)}
  if(e.k=='clash'){this.flash(this.starT,e.x,1.3,1,.8,2.8,.18,{rot:1});this.spark(e.x,1.3,.7,40,1,16,[0xffffff,0xffd25a],{cone:3.1});this.flash(this.word('챙!','#ffd23a'),e.x,2.5,1,1.3,2.1,.6,{asp:2,pop:1});this.kick(0,-.1,.5,3)}
  if(e.k=='full'){const b=B(e.who);b.u.fl.value.set(1,.55,.2,.8);this.flash(this.ringT,e.who.x,1.3,.9,2.6,.3,.22,{c:0xffb040,add:1})}
  if(e.k=='land'){this.dust(e.who.x,e.who.side,9,1.2);this.kick(0,-.12,.22,.6);B(e.who).sp.sq[1]+=4}
  if(e.k=='teeter')this.rock(e.who.x,4,.5);
  if(e.k=='ringout'){this.flash(this.word('떨어진다!','#ff4a22'),c.x,2.9,1,1.4,1.9,.9,{asp:2,pop:1});c.cine=1;const b=B(e.who);b.fly=0;this.rock(e.who.x,10)}
  if(e.k=='warn')this.warn=1;
  if(e.k=='crumble'){this.edge=e.edge;this.warn=0;this.kick(0,-.15,.55,1);for(const q of this.cols)if(q.on&&Math.abs(q.x)>e.edge){q.on=0;q.v=0;q.w=R(-1.4,1.4);this.rock(q.x,8);this.dust(q.x,0,6,1.4)}}
 }
 frame(rdt,dt,a,sim){
  this.time+=rdt;this.ms=mix(this.ms,rdt*1000,.03);if(this.time>4&&this.ms>24&&this.pr>1){this.pr=Math.max(1,this.pr-.35);this.ms=16;this.time=0;this.size()}
  const[A,B]=sim.f;if(sim.over&&!sim.ot)sim.ot=sim.t;this.bodies[0].update(dt,rdt,A,a,sim);this.bodies[1].update(dt,rdt,B,a,sim);
  if(this.inkT>0&&(this.inkT-=rdt)<=0)INK.value.w=INK2.value.w=0;
  const c=this.cam,C=this.c,fx=(rdt*60|0)||1;
  // 카메라: 둘 사이를 보다가, 큰 순간엔 맞은 사람에게 다가간다
  let x0=this.bodies[0].x,x1=this.bodies[1].x,mid,span;const L=sim.over?(sim.win==A?1:0):-1;if(c.cine&&L>=0){const lx=cl(this.bodies[L].x,-6.5,6.5),wx=this.bodies[1-L].x,late=sim.t-sim.ot>60;mid=late?wx:mix(wx,lx,.55);span=late?2.9:Math.min(4.6,Math.abs(lx-wx)+2.2)}else{mid=(x0+x1)/2;span=Math.max(3.4,Math.abs(x1-x0)+2.25)}
  const para=sim.f.some(f=>f.st=='parry');if(para){span=3.0}
  const asp=C.aspect,hf=Math.tan(C.fov*Math.PI/360),z=Math.max(span/2/(hf*asp),asp>1?7.2:8.2);c.x=mix(c.x,mid,1-Math.exp(-rdt*7));c.z=mix(c.z,z,1-Math.exp(-rdt*(c.cine||para?9:4.5)));
  for(let i=0;i<2;i++){c.kv[i]+=(-330*c.k[i]-20*c.kv[i])*Math.min(rdt,.03);c.k[i]+=c.kv[i]*Math.min(rdt,.03)}c.tr=Math.max(0,c.tr-rdt*2.3);c.fov*=Math.exp(-rdt*8);const s=c.tr*c.tr,tt=this.time*47,sx=Math.sin(tt*1.3)*.16*s,sy=Math.sin(tt*1.7+2)*.16*s;
  const ty=asp>1?1.25:.55;C.position.set(c.x+c.k[0]*.5+sx+.5,ty+1.05+c.k[1]*.6+sy,c.z);C.lookAt(c.x+c.k[0]+sx,ty+c.k[1]+sy,0);C.rotation.z+=Math.sin(tt)*.018*s+(para?-.035:0);const F=34+c.fov;if(Math.abs(C.fov-F)>.01){C.fov=F;C.updateProjectionMatrix()}
  this.lamp.intensity*=Math.exp(-rdt*16);c.dark=(c.dark||0)*Math.exp(-rdt*(para?.8:2.6));this.veil.visible=c.dark>.02;this.veil.material.opacity=c.dark;for(const m of this.cracks?.l||[])if(Math.abs(m.px)>this.edge)m.visible=false;
  this.skyM.uniforms.t.value=this.time;this.skyM.uniforms.x.value=c.x;this.skyM.uniforms.a.value=asp;
  // 무너지는 바닥과 붉은 벽(자기장)
  const pulse=.5+.5*Math.sin(this.time*11);for(const q of this.cols){if(!q.on){q.v+=dt*9;q.g.position.y-=q.v*dt;q.g.rotation.z+=q.w*dt;if(q.g.position.y<-14)q.g.visible=false;q.u.fl.value.w=Math.max(0,q.u.fl.value.w-dt)}else q.u.fl.value.w=this.warn&&Math.abs(q.x)>this.edge-.81?.3+.35*pulse:0;if(q.on&&this.warn&&Math.abs(q.x)>this.edge-.81)q.g.position.y=-Math.random()*.03}
  this.wallX=mix(this.wallX,this.edge,1-Math.exp(-rdt*5));this.walls.forEach((w,i)=>{w.position.x=(i?1:-1)*this.wallX;w.material.opacity=(this.warn?.75+.25*pulse:.42)});
  // 알갱이
  const cd=Body.ax2||(Body.ax2=new V3),right=new V3,up=new V3;C.getWorldDirection(cd);
  this.step(this.sparks,dt+rdt*.12,(p,k,M)=>{right.set(p.vx,p.vy,p.vz);const v=right.length()||1;right.multiplyScalar(1/v);up.crossVectors(cd,right).normalize();const l=Math.max(.12,v*p.len),w=p.s*k;M.set(right.x*l,up.x*w,0,p.x,right.y*l,up.y*w,0,p.y,right.z*l,up.z*w,1,p.z,0,0,0,1)});
  this.step(this.puffs,dt+rdt*.05,(p,k,M)=>{const s=p.s*Math.sin(Math.min(1,(1-k)*3+.25)*1.57)*Math.sqrt(k);M.makeScale(s,s,s).setPosition(p.x,Math.max(s*.5,p.y),p.z)});
  this.step(this.rocks,dt,(p,k,M)=>{if(p.y<p.s&&p.vy<0&&Math.abs(p.x)<this.edge&&Math.abs(p.z)<1.4){p.y=p.s;p.vy*=-.4}M.makeRotationY(p.rot+p.t*6);const s=p.s*Math.min(1,k*3);M.scale(up.set(s,s,s)).setPosition(p.x,p.y,p.z)});
  for(const f of this.fl){if(!f.m.visible)continue;f.t+=rdt;const k=f.t/f.l;if(k>=1){f.m.visible=false;f.t=9;f.l=1;continue}let s=mix(f.s0,f.s1,1-(1-k)**f.ease);if(f.pop)s=f.s1*(k<.12?mix(1.9,.9,k/.12):k<.2?mix(.9,1,(k-.12)/.08):1);f.x+=f.vx*rdt;f.y+=f.vy*rdt;f.m.position.set(f.x,f.y,f.z);f.m.quaternion.copy(C.quaternion);f.m.rotateZ(f.rot);f.m.scale.set(s*f.asp/(f.asp>1?1.35:1),s/(f.asp>1?1.35:1),1);f.m.material.opacity=f.a*(f.pop?cl((1-k)*4):1-k*k)}
  // 상대 공격 예고: 고리가 닫히는 순간이 맞는 순간
  const tl=this.tell.m;tl.visible=false;if(!sim.over&&B.st=='atk'&&B.t<B.s&&B.s>11&&B.mv!='ct'){const k=(B.t+a)/B.s,p=this.bodies[1].tip(up);tl.visible=true;tl.position.set(p.x,cl(p.y,.6,2.6),1);tl.quaternion.copy(C.quaternion);tl.scale.setScalar(mix(2.5,.35,k));tl.material.opacity=.35+.65*k;tl.material.color.set(MOVES[B.mv].breaks?0xff3020:0xffffff)}
  for(const[i,f]of sim.f.entries())if(f.st=='chg'){const b=this.bodies[i],p=b.tip(up),q=cl(f.t/(CHARGE*f.tempo));b.u.fl.value.set(1,i?.1:.6,i?.05:.2,Math.max(b.u.fl.value.w,q*(.18+.22*pulse)));if(Math.random()<rdt*60*.8){const r=R(0,6.28),d=R(.6,1.3);this.add(this.sparks,{x:p.x+Math.cos(r)*d,y:p.y+Math.sin(r)*d,z:.5,vx:-Math.cos(r)*d*5,vy:-Math.sin(r)*d*5,vz:0,g:0,d:0,s:.08,len:.09,l:.19,c:i?0xff4020:0xffc040})}}
  const dz=sim.f.findIndex(f=>f.st=='dizzy');this.stars.forEach((m,i)=>{m.visible=dz>=0;if(dz<0)return;const r=this.time*4+i*1.57,h=this.bodies[dz].b.head.getWorldPosition(up);m.position.set(h.x+Math.cos(r)*.62,h.y+1.12,Math.sin(r)*.5);m.quaternion.copy(C.quaternion)});
  for(const b of this.bodies){const f=sim.f[this.bodies.indexOf(b)];if(Math.abs(f.v)>.035&&f.st!='ko'&&f.st!='fall'&&f.st!='launch'&&Math.random()<dt*40)this.dust(b.x,Math.sign(f.v),1,.8)}
  this.r.render(this.s,C)}
}
