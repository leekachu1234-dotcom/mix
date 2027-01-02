// 타격감: 무엇이 보이느냐가 아니라 언제·얼마나·어떤 차례로 일어나느냐를 맡는다.
// 규칙(sim)은 그대로 두고, View의 함수 몇 개를 감싸서 화면에 나오는 때만 바꾼다
import {MOB} from './data.js';import {T} from './eng.js';
const S0=44,R=Math.random,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,wr=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
// 설정: st 멈칫, fl 번쩍임 세기(0.35~1), vb 진동. 흔들림은 view.shk(0, 0.5, 1)
export const FX={st:1,fl:1,vb:1};
// 여기 숫자만 고치면 느낌이 바뀐다
export const N={hold:.028,holdBig:.05,holdEl:.11, // 죽기 전 굳는 시간(초): 보통, 한 방에 크게, 정예
 wave:25,cap:.2,capBig:.3, // 물결 빠르기(미터/초), 가장 늦게 쓰러지는 놈의 늦음
 sweep:.1, // 휘두르기: 한쪽 끝에서 반대쪽 끝까지
 tier:[[6,.04,1.8],[14,.055,3],[28,.075,5]], // 0.25초에 몇 마리: 멈칫(초), 흔들림
 rest:.9, // 작은 멈칫 사이에 꼭 쉬는 시간
 corp:[150,54],life:[13,20]}; // 시체 수(좋은 기기, 휴대폰), 남는 시간
// ── 시계: 멈칫한 만큼 뒤이어 조금 빨리 돌려서 판 시간은 늦어지지 않는다
export const clock=(V,dt,lone,run=1)=>{const f=V.fe;f.cool-=dt;f.vb-=dt;if(run)f.tick(dt);if(V.stop>0){V.stop=Math.min(.4,V.stop)-dt;if(!lone||!FX.st)return dt;f.debt=Math.min(.1,f.debt+dt*.88);return dt*.12}
 if(f.debt>0&&lone){const g=Math.min(f.debt,dt*.3);f.debt-=g;return dt+g}return dt};
export const buzz=(V,p,force)=>{if(!FX.vb||!V.fe||V.fe.vb>0&&!force)return;V.fe.vb=.28;try{navigator.vibrate?.(p)}catch{}};
export function feel(View,SN,MD){const P=View.prototype,O={on:P.on,die:P.die,shake:P.shake,clear:P.clear,corpses:P.corpses,draw:P.draw,over:P.over,wave:P.wave};
 Object.defineProperty(P,'fe',{get(){return this.fe_||=init(this)}});const NM=new Map(),fe=V=>V.fe,yq=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),q8=new T.Quaternion(),UP=new T.Vector3(0,1,0);
 const init=V=>{const f={cool:0,debt:0,vb:0,q:[],held:[],src:null,n:0,nt:0,tr:0,cx:0,cz:0,k:0,kt:0,kp:0,dim:0,dv:5,ox:0,oz:0,vx:0,vz:0,ms:0,tick(dt){if(this.nt>0&&(this.nt-=dt)<=0)this.n=this.tr=0;if(this.k&&(this.kt-=dt)<=0){this.k=0;SN.mood?.(0,0)}}};
  // 밝기에 어둠을 한 겹 곱한다(큰 기술 앞뒤의 숨)
  const u=V.post?.fn?.uniforms?.ex;if(u){let b=u.value;Object.defineProperty(u,'value',{get:()=>b*(1-f.dim*.55),set:x=>b=x,configurable:true})}return f};
 // 작은 멈칫은 드문드문, 큰 것은 그대로
 P.hitch=function(s,big){const f=fe(this);if(!big){if(f.cool>0)return;f.cool=N.rest}this.stop=Math.max(this.stop,s)};
 // 흔들림: 잔 것은 아무리 겹쳐도 6까지만 쌓인다
 P.shake=function(p){if(!this.shk)return;const c=this.cam;if(p<6){if(c.s<6)c.s+=p*this.shk*(1-c.s/6.5)}else c.s=Math.min(15*this.shk,c.s+p*this.shk)};
 // 카메라를 친 쪽으로 툭 민다(떨림이 아니라 한 번 갔다 온다)
 P.nudge=function(dx,dz,p){if(!this.shk)return;const f=fe(this);f.vx=cl(f.vx+dx*p*this.shk,-5,5);f.vz=cl(f.vz+dz*p*this.shk,-5,5)};
 // 땅 울림의 일그러짐이 주인공 몸 위에서 시작하지 않게 한다
 P.wave=function(x,z,p=1,sp=1.4,life=.5){const n=this.sw.length;O.wave.call(this,x,z,Math.min(p,1.1)*.65,sp,Math.min(life,.5));const w=this.sw[n];if(w)w.t=w.life*.24};
 P.clear=function(...a){const f=fe(this);f.q.length=f.held.length=0;f.src=null;f.n=f.tr=f.k=0;f.dim=0;f.ox=f.oz=f.vx=f.vz=0;SN.mood?.(0,0);return O.clear.apply(this,a)};
 // 무엇이 때렸나: 뒤따르는 맞음·죽음은 이 자리에서 번져 나간다 [종류, x, z, 넓이(미터), 방향, 반쪽각]
 const SRC={cl:e=>['a',e[2],e[3],e[4],e[5],Math.min(Math.PI,e[6])],boom:e=>['r',e[1],e[2],e[3]],cexp:e=>['r',e[1],e[2],e[3]],frost:e=>['r',e[1],e[2],e[3]],nova:e=>['r',e[1],e[2],e[3]],cry:e=>['r',e[2],e[3],e[4]],quake:e=>['r',e[1],e[2],e[3]],sky:e=>e[3]?['r',e[1],e[2],300]:['r',e[1],e[2],70],rage:e=>e[4]=='bone'?['r',e[2],e[3],440]:null,beam:e=>e[5]?['l',e[1],e[2],Math.hypot(e[3]-e[1],e[4]-e[2]),Math.atan2(e[4]-e[2],e[3]-e[1])]:null};
 const late=(s,x,y)=>{if(!s)return 0;const dx=x-s[1],dy=y-s[2],d=Math.hypot(dx,dy);if(d>s[3]+40)return 0;if(s[0]=='a'){const h=s[5],q=cl((wr(Math.atan2(dy,dx)-s[4])+h)/(2*h),0,1);return(s[6]?1-q:q)*N.sweep*(h>3?1.5:1)}if(s[0]=='l')return d/S0/110;return Math.min(s[3]>250?N.capBig:N.cap,d/S0/N.wave)};
 P.on=function(e,me,snd,heroes,mobs){const f=fe(this),k=e[0];
  if(k=='hit'){const m=mobs.get(e[1]);if(!m||e[4]||m.el==3)return this.hit1(e,m,me,snd,heroes,mobs);const t=late(f.src,m.x,m.y);if(t<.02||f.q.length>160)return this.hit1(e,m,me,snd,heroes,mobs);f.q.push({t,e,m,me,snd,heroes});return}
  if(k=='die')return this.die(e,snd,me);
  // 얼음이 깨지는 빛도 물결을 따라, 절반만
  if(k=='shat'){if(R()<.5&&f.q.length<160)f.q.push({t:late(f.src,e[1],e[2])+.05,e,me,snd,heroes});return}
  const mk=SRC[k];if(mk){f.src=mk(e);if(f.src&&k=='cl'){f.sw=!f.sw;f.src[6]=f.sw?1:0;const h=heroes.find(h=>h.id==e[1]);if(h?.v3&&h.v3.ut>.11&&h.v3.ut<.5)h.v3.ut=.06;f.clN=0;f.clA=e[5];f.clM=e[1]===me.id}}
  if(k=='cexp')this.eat(e[1]/S0,e[2]/S0);const p0=this.parts.L.length;O.on.call(this,e,me,snd,heroes,mobs);
  // 넓은 기술의 첫 번쩍임이 화면을 통째로 덮지 않게: 큰 빛덩이는 작고 짧게
  for(let i=p0;i<this.parts.L.length;i++){const q=this.parts.L[i];if(q.k=='glow'&&q.s0>2.6){q.s0=2.6+(q.s0-2.6)*.35;q.s1=Math.min(q.s1,q.s0*.6);q.life=Math.min(q.life,.1);q.a*=.4+.4*FX.fl}else if(q.k=='ring'&&q.s1>6)q.a*=.45}
  if(k=='quake'){f.dim=0;this.fl=Math.max(this.fl,.5);this.hitch(.085,1);buzz(this,[35,25,60],1);SN.sub?.(1)}
  else if(k=='leap'){if(e[1]===me.id){f.dim=.75;f.dv=.6}}
  else if(k=='rage'&&e[1]===me.id){if(e[4]!='north'){f.dim=.8;f.dv=1.5;this.fl=Math.min(this.fl,.3)}buzz(this,[25,30,25,30,70],1);SN.sub?.(1)}
  else if(k=='boom'&&e[3]>130)SN.sub?.(.5)};
 // 맞음: 맞은 놈만 하얗게 뜨고 잠깐 굳는다
 P.hit1=function(e,m,me,snd,heroes,mobs){O.on.call(this,e,me,snd,heroes,mobs);if(!m||e[4])return;const v=this.vis.get(m.id);if(!v)return;const c=e[2];if(m.el!=3){v.fl=Math.max(v.fl,(c?1.55:1.05)*FX.fl);v.hs=Math.max(v.hs,c?.075:.04)}else v.fl=Math.min(v.fl,FX.fl)};
 // ── 죽음: 물결 차례를 기다렸다가, 하얗게 굳고, 그다음 터지거나 날아간다
 P.die=function(e,snd,me){const f=fe(this),[,id,k,X,Y,,el,ov,lv]=e,v=this.vis.get(id),D=MOB[k];for(let i=f.q.length;i--;)if(f.q[i].e[1]==id)f.q.splice(i,1);
  if(!v||k=='grave'||lv>2||D.hp>=500||f.held.length>90||Math.abs(X-this.cam.x)>760||Math.abs(Y-this.cam.y)>840){f.ax=0;return this.fell(e,snd,me)}this.vis.delete(id);const w=late(f.src,X,Y)+R()*.014;
  f.held.push({e,v,snd,me,w,h:lv>1?N.holdEl:ov?N.holdBig:N.hold,a:f.src?.[0]=='a',dx:0,dz:0})};
 P.fell=function(e,snd,me){const f=fe(this),[,id,k,X,Y,,el,ov,lv,kx,ky,qt]=e,keep=this.corp,hi=this.hi&&this.q==1,s0=this.stop,x=X/S0,z=Y/S0;
  // 옛 연속 처치 셈은 끄고 아래 tally가 맡는다. 시체 수 한도도 여기서 본다
  const p0=this.parts.L.length;this.kc=-1e9;this.kt=this.t;this.corp=[];
  // 도끼로 크게 베면 절반 가까이는 산산조각 대신 허리가 갈린다
  const sl=f.ax&&el=='phys'&&ov&&!lv&&R()<.45;O.die.call(this,sl?e.map((q,i)=>i==7?0:q):e,snd,me);f.sl=sl;
  // 떼로 죽을 때는 한 놈마다 터지던 빛을 셋에 하나만 남긴다(화면이 하얗게 덮이지 않게)
  if(f.n>7&&R()<.67){const L=this.parts.L;let w=p0;for(let i=p0;i<L.length;i++){const q=L[i];if(q.add==1&&(q.k=='star'||q.k=='glow')&&q.s0>.4)continue;L[w++]=q}L.length=w}
  const nw=this.corp;this.corp=keep;const big=MOB[k].hp>=500;if(!big&&k!='grave'&&this.stop>s0){const w=this.stop;this.stop=s0;this.hitch(w,lv>1)}
  for(const c of nw){if(!big&&!c.ice){if(el=='light'){c.vy=2.6+R()*2.4;c.sp=(R()-.5)*3}else if(el!='fire'){c.life=N.life[0]+R()*(N.life[1]-N.life[0]);if(this.cut(c,e,f))continue}}keep.push(c)}
  const cap=N.corp[hi?0:1];if(keep.length>cap){let n=keep.length-cap;for(const c of keep){if(n<=0)break;if(c.life<30&&c.life>c.t+.5)c.life=c.t+.5;n--}}
  if(big)buzz(this,[60,40,120],1);else if(lv>1)buzz(this,40,1);if(!qt)this.tally(x,z,snd,1)};
 // 도끼에 베인 몸은 허리에서 둘로 나뉜다
 P.cut=function(c,e,f){if(e[6]!='phys'||!f.ax||c.k=='beetle'||c.k=='knight'||c.D.big||!f.sl&&R()>.5||this.gib.length>(this.hi?80:30))return 0;const M=this.M[c.v.md];if(!M?.raw)return 0;const H=c.D.h*c.v.sz,sd=R()<.5?1:-1;
  for(const p of[6,7]){const up=p==6;this.gib.push({md:c.v.md,p,row:c.v.row||0,x:c.x,y:H*(up?.72:.26),z:c.z,vx:c.vx*(up?.9:.35),vy:up?3.2+R()*2:1.4,vz:c.vz*(up?.9:.35),q:yq(c.v.yaw),ax:new T.Vector3(0,0,1),w:(up?10:6)*sd,s:c.s,t:0,life:7+R()*6,c:c.c,el:'phys',bl:MOB[c.k].bl,sd:c.v.sd})}return 1};
 // ── 한꺼번에 쓰러질수록 커지는 울림, 끊기지 않을수록 오르는 소리
 P.tally=function(x,z,snd,n){const f=fe(this);f.n+=n;f.cx+=(x-f.cx)/f.n;f.cz+=(z-f.cz)/f.n;if(f.nt<=0){f.n=n;f.cx=x;f.cz=z;f.tr=0}f.nt=.25;f.k+=n;f.kt=1.7;f.kp=1;SN.mood?.(Math.min(1,f.k/120),Math.min(1,f.n/24));
  const T=N.tier[f.tr];if(T&&f.n>=T[0]){f.tr++;this.hitch(T[1]);this.shake(T[2]);const l=f.tr;if(l>1){const C=[1,.62,.3];this.fxLight(f.cx,1.6,f.cz,C,l>2?110:55,l>2?16:11,.3);snd('quake',f.cx*S0,f.cz*S0,l>2?.8:.35);SN.sub?.(l>2?1:.6);const q=this.hi?(l>2?22:12):5;for(let i=0;i<q;i++){const a=i/q*TAU+R()*.3,r=.8+R()*1.4;this.parts.add({k:'dust',x:f.cx+Math.cos(a)*r,y:.15,z:f.cz+Math.sin(a)*r,vx:Math.cos(a)*(5+l*2),vy:.9+R(),vz:Math.sin(a)*(5+l*2),drag:2.8,life:.7+R()*.4,s0:.4,s1:1.7,c:[.12,.1,.08],a:.5,add:0,rot:R()*7})}}if(l>2){this.fl=Math.max(this.fl,.3*FX.fl);this.kick=Math.max(this.kick||0,.03);buzz(this,[30,20,50])}else if(l>1)buzz(this,25)}
  // 50, 100, 200…: 한 번 더 민다
  const M=f.k==50||f.k==100||f.k%200==0;if(M){f.ms=1;SN.sub?.(.8);snd('nova',x*S0,z*S0,.35);this.parts.add({k:'ring',x:f.cx,y:.08,z:f.cz,vx:0,vy:0,vz:0,life:.6,s0:.5,s1:7,ez:1,c:[2.2,1,.3],a:.6,add:1,flat:1})}};
 // 시체 폭발: 그 자리의 시체가 진짜로 없어지고 살과 뼈가 튄다
 P.eat=function(x,z){let b=null,bd=1;for(const c of this.corp){if(c.D.big||c.ice||c.life-c.t<.3)continue;const d=(c.x-x)**2+(c.z-z)**2;if(d<bd){bd=d;b=c}}if(b)this.corp.splice(this.corp.indexOf(b),1)};
 P.corpses=function(dt){const f=fe(this);
  for(let i=0;i<f.q.length;){const q=f.q[i];if((q.t-=dt)<=0){f.q.splice(i,1);q.m?this.hit1(q.e,q.m,q.me,q.snd,q.heroes,{get:()=>q.m}):O.on.call(this,q.e,q.me,q.snd,q.heroes,NM)}else i++}
  for(let i=0;i<f.held.length;){const o=f.held[i],{e,v}=o,k=e[2],D=MOB[k];if(o.w>0){o.w-=dt;if(o.w<=0)this.touch(o)}else o.h-=dt;if(o.w<=0&&o.h<=0){f.held.splice(i,1);this.vis.set(e[1],v);f.ax=o.a;this.fell(e,o.snd,o.me);continue}this.stand1(o);i++}
  O.corpses.call(this,dt)};
 // 닿는 순간
 P.touch=function(o){const f=fe(this),e=o.e,x=e[3]/S0,z=e[4]/S0;let dx=+e[9]||0,dz=+e[10]||0;const l=Math.hypot(dx,dz);if(l>20){dx/=l;dz/=l}else{dx=e[3]-o.me.x;dz=e[4]-o.me.y;const q=Math.hypot(dx,dz)||1;dx/=q;dz/=q}o.dx=dx;o.dz=dz;o.snd(MOB[e[2]].snd+'_hit',e[3],e[4],e[7]?.5:.36);if(o.a){if(f.clM&&++f.clN==3){this.nudge(Math.cos(f.clA),Math.sin(f.clA),3);this.hitch(.035);SN.sub?.(.45);buzz(this,18)}}
  if(this.hi||R()<.4)this.sparks(x+dx*.1,1,z+dz*.1,e[7]?5:2,[5,3.2,1.5],6,dx,dz,.2)};
 // 굳어 선 몸 한 장
 P.stand1=function(o){const{e,v}=o,D=MD[e[2]]||MD.zombie,M=this.M[v.md]?.ok?this.M[v.md]:this.M.zombie;if(!M?.ok)return;const lv=e[8],s=D.h/M.H*v.sz*(lv==2?1.35:lv?1.1:1),on=o.w<=0,j=on?.07:0,c=v.c||D.c,q=q8.setFromAxisAngle(UP,v.yaw);M.low(e[3]/S0+(R()-.5)*j+(on?o.dx*.12:0),v.hy||0,e[4]/S0+(R()-.5)*j+(on?o.dz*.12:0),s,q.x,q.y,q.z,q.w,v.row||0,0,0,-1,c[0],c[1],c[2],on?1.5*FX.fl*.6:0,0,e[6]=='ice'?1:0,0,on?.25*(v.cw>0?1:-1):0,0,0,0,0,on?o.dx*.28:0,on?o.dz*.28:0,0,v.sd)};
 P.draw=function(dt,S){const f=fe(this);this.fl=Math.min(this.fl,.6*FX.fl);if(f.dim){const s=f.dim<0?-1:1;f.dim-=s*f.dv*dt*Math.abs(f.dim)**.5;if(f.dim*s<.02)f.dim=0}f.src=null;
  // 툭 밀림: 세게 갔다가 빨리 돌아온다
  f.vx+=(-260*f.ox-22*f.vx)*dt;f.vz+=(-260*f.oz-22*f.vz)*dt;f.ox=cl(f.ox+f.vx*dt,-.16,.16);f.oz=cl(f.oz+f.vz*dt,-.16,.16);const ax=f.ox*S0,az=f.oz*S0;this.cam.x+=ax;this.cam.y+=az;O.draw.call(this,dt,S);this.cam.x-=ax;this.cam.y-=az;f.kp=Math.max(0,f.kp-dt*7);f.ms=Math.max(0,f.ms-dt*1.1)};
 // 연속 처치 글씨
 P.over=function(dt,S){O.over.call(this,dt,S);const f=fe(this);if(f.k<25||S.mode!='run')return;const g=this.g2,W=this.W,H=this.H,b=Math.min(1.2,Math.max(.9,H/820)),a=Math.min(1,f.kt*1.6)*Math.min(1,(f.k-20)/20),s=(1+f.kp*.07+f.ms*.45)*b,x=W<700?W/2:W-118*b,y=W<700?H*.235:H*.5;g.save();g.globalAlpha=a*.92;g.translate(x,y);g.scale(s,s);g.textAlign='center';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='rgba(8,4,2,.9)';const h=Math.min(1,f.k/250);g.font='700 32px "Song Myung",serif';g.strokeText(f.k,0,0);g.fillStyle=`rgb(255,${226-h*110|0},${170-h*130|0})`;g.fillText(f.k,0,0);g.font='600 13px "Gowun Batang",serif';g.lineWidth=3.5;g.strokeText('연속 처치',0,24);g.fillStyle='#cbb58c';g.fillText('연속 처치',0,24);g.restore()}}
