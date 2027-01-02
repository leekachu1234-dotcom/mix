/* 싸움 규칙. 화면과 소리는 모른다. 1초 60박자, 같은 입력이면 같은 결과.
   거리 싸움이다: 미끄러지듯 움직이고, 무기 끝으로 때리고, 짧게 막고 되받아치고, 가만히 서야 회복한다.
   자기장 안에서는 피가 닳지만 안전지대 사람에게는 보이지 않는다 */
export const TPS=60,DT=1/60,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const turn=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
// 몸: 체력, 최고 속도, 가속, 회전, 힘, 무기 길이, 무게(무거울수록 덜 밀림), 박자(클수록 느림)
export const KIND={
 dokkaebi:{hp:130,spd:5.2,acc:9,rot:13,pow:1,reach:2.0,wt:1,tempo:1},
 minion:{hp:46,spd:4.3,acc:7,rot:9,pow:.8,reach:1.75,wt:.8,tempo:1.5},
 rogue:{hp:62,spd:5.7,acc:11,rot:13,pow:.8,reach:1.65,wt:.85,tempo:1.1},
 warrior:{hp:105,spd:3.7,acc:5,rot:6,pow:1.4,reach:2.05,wt:1.5,tempo:1.65},
 mage:{hp:58,spd:4.2,acc:7,rot:9,pow:.9,reach:1.9,wt:.9,tempo:1.4,cast:1},
 knight:{hp:150,spd:4.7,acc:8,rot:10,pow:1.45,reach:2.15,wt:1.35,tempo:1.2}};
// w 예비 박자, n 판정이 이어지는 박자, r 끝나는 박자, next 이어칠 수 있는 박자, arc 좌우 각도, kb 밀림 속도, up 떠오름
export const MV={
 a1:{w:6,n:3,r:22,next:12,arc:1.15,dmg:7,kb:6.8,fz:6,go:3.4,to:'a2'},
 a2:{w:5,n:3,r:22,next:12,arc:1.25,dmg:7,kb:7.4,fz:7,go:3.2,to:'a3'},
 a3:{w:11,n:8,r:38,arc:3.2,dmg:12,kb:15,up:5.6,fz:12,go:5.2,big:1},
 ct:{w:9,n:3,r:30,arc:1.3,dmg:22,kb:21,up:7.6,fz:16,go:7,big:2,inv:1},
 da:{w:8,n:4,r:34,arc:1.0,dmg:14,kb:18,up:5.8,fz:13,go:10,big:1,breaks:1}};
export const GUARD=18,CHARGE=42,STAGE=[24,46,66,84,100],LAND=13,ZONE=[27,9.5,6.8,4.8,3.2,.1],BURN=[.016,.022,.03,.045,.07,.14];
const wob=(x,y,s)=>{const a=Math.atan2(y,x*.8);return s*(1+.07*Math.sin(3*a+.6)+.045*Math.sin(5*a+1.3))-Math.hypot(x*.8,y*1.12)};
export class Sim{
 constructor(rnd=Math.random){this.r=rnd;this.t=0;this.f=[];this.b=[];this.orb=[];this.ev=[];this.zx=this.zy=0;this.size=ZONE[0];this.next=null;this.k=0;this.over=0;this.hot=0;
  this.rock=[[-5.4,-2.4,.78,'rock'],[5.3,-3.4,.5,'post'],[-5.2,3.6,.62,'lamp'],[6.2,2.6,.8,'rock'],[.2,-5.7,.62,'lamp'],[1,5.6,.5,'post'],[-9.6,-4.4,.5,'cherry'],[8.8,5.6,.5,'cherry'],[3.4,-8.6,.5,'cherry'],[-10.4,2.6,.45,'pine'],[11.2,-1.2,.45,'pine'],[-3.8,8.2,.45,'pine'],[-4.4,-8.2,.78,'tower'],[8.6,-6,.78,'rock']].map(([x,y,r,n],i)=>({x,y,r,n,i}))}
 emit(k,o={}){this.ev.push({k,...o})}
 add(kind,o={}){const K=KIND[kind],a=this.f.length,f={i:a,kind,K,x:0,y:0,vx:0,vy:0,z:0,vz:0,dir:0,hp:K.hp*(o.hp||1),max:K.hp*(o.hp||1),mp:60,bp:100,pow:K.pow*(o.pow||1),tempo:K.tempo*(o.tempo||1),st:'mv',t:0,mv:'',fz:0,pa:0,pb:0,pc:0,buf:0,still:0,run:0,boost:0,ctr:0,inv:0,got:new Set,ko:0,alive:1,fog:0,seen:0,hide:0,amb:0,hitT:99,who:null,sp:0,...o.set};this.f.push(f);return f}
 land(x,y){return wob(x,y,LAND)} // 물가까지 남은 거리
 edge(x,y){return wob(x-this.zx,y-this.zy,this.size)} // 안전지대 안이면 양수
 ahead(x,y){return this.hot?wob(x-this.next.x,y-this.next.y,this.next.s):this.edge(x,y)}
 // v의 눈에 o가 안 보이는가. 코앞이거나 방금 때리고 맞은 사람은 보인다
 hid(v,o){if(v==o||!o.fog||o.seen>0)return false;return Math.hypot(v.x-o.x,v.y-o.y)>(v.fog?4.6:1.3)}
 set(f,st){f.st=st;f.t=0}
 aim(f,lim,far){let b=null,bs=9;for(const o of this.f){if(o==f||!o.alive||o.inv>6||this.hid(f,o))continue;const dx=o.x-f.x,dy=o.y-f.y,d=Math.hypot(dx,dy);if(d>far)continue;const q=Math.abs(turn(f.dir,Math.atan2(dy,dx)));if(q>lim)continue;const s=q*1.3+d*.5;if(s<bs){bs=s;b=o}}return b}
 attack(f,mv){const m=MV[mv];f.mv=mv;f.buf=0;f.got.clear();f.hitAny=0;this.set(f,'atk');const o=this.aim(f,1.25,f.K.reach+1.9);if(o){const d=turn(f.dir,Math.atan2(o.y-f.y,o.x-f.x));f.dir+=cl(d,-.75,.75)}
  const close=o?Math.hypot(o.x-f.x,o.y-f.y)-f.K.reach*.86:1;f.go=m.go*cl(close/.9,0,1.5);f.tired=mv!='ct'&&f.bp<7;if(mv!='ct')f.bp=Math.max(0,f.bp-7);f.w=Math.round(m.w*(mv=='ct'?1:f.tempo))+(f.tired?7:0);if(f.tired)this.emit('tired',{who:f}); // 쉬지 않고 휘두르면 지친다
  this.emit('wind',{who:f,mv})}
 step(inp){
  this.t++;const live=this.f.filter(f=>f.alive);
  for(const f of live){const I=inp(f)||{};if(I.a&&!f.pa)f.buf=15;else if(f.buf)f.buf--;f.eb=I.b&&!f.pb;f.ec=I.c&&!f.pc;f.pa=I.a;f.pb=I.b;f.pc=I.c;f.mx=I.x||0;f.my=I.y||0;f.lazy=I.a||I.b||I.c||Math.hypot(f.mx,f.my)>.2?0:(f.lazy||0)+1;if(f.eb)f.bb=8;else if(f.bb)f.bb--;f.hitT++;if(f.fz>0){f.fz--;continue}f.t++;if(f.inv)f.inv--;if(f.ctr)f.ctr--;this.act(f);this.move(f)}
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++)this.push(live[i],live[j]);
  for(const f of live){this.ground(f);this.mist(f)}this.bolts();this.orbs();this.zone();
  const al=this.f.filter(f=>f.alive);if(!this.over&&al.length<=1){this.over=this.t;this.win=al[0];this.emit('over')}
 }
 ready(f){ // 다음 행동을 고른다. 쉬는 중이 아니면 언제나 여기로 돌아온다
  if(f.bb&&f.bp>=8){f.bb=0;f.bp-=8;this.set(f,'gd');const o=this.aim(f,TAU,3);if(o)f.dir=Math.atan2(o.y-f.y,o.x-f.x);this.emit('guard',{who:f});return}
  if(f.buf){this.attack(f,f.ctr?'ct':f.boost>6?'da':'a1');f.ctr=0;return}
  if(f.ec&&f.mp>=10){this.set(f,'cs');this.emit('cast',{who:f});return}
  if(f.st!='mv')this.set(f,'mv')}
 act(f){const m=MV[f.mv];
  switch(f.st){
   case'mv':this.ready(f);break;
   case'gd':if(f.t>GUARD)this.set(f,'gr');break;case'gr':if(f.t>11)this.ready(f);break;
   case'atk':{const T=f.t-f.w;if(f.t==f.w){this.emit('swing',{who:f,mv:f.mv});f.vx+=Math.cos(f.dir)*f.go;f.vy+=Math.sin(f.dir)*f.go}
    if(T>=0&&T<m.n)this.strike(f,m);
    if(m.to&&f.buf&&T>=m.next-m.w&&f.hitAny){this.attack(f,m.to);break}
    if(m.to&&f.bb&&T>6){this.ready(f);break}
    if(T>=(m.r-m.w)*(f.hitAny?.8:1))this.ready(f);break}
   case'cs':if(f.t==CHARGE&&f.mp>=40)this.emit('full',{who:f});if(f.eb){this.ready(f);break}if(!f.pc||f.t>150){const big=f.t>=CHARGE&&f.mp>=40;f.big=big;f.mp-=big?40:10;this.set(f,'sh')}break;
   case'sh':if(f.t==6){const o=this.aim(f,.7,12);if(o)f.dir+=cl(turn(f.dir,Math.atan2(o.y-f.y,o.x-f.x)),-.5,.5);this.shoot(f,f.big)}if(f.t>(f.big?26:17))this.ready(f);break;
   case'hurt':if(f.t>f.stun)this.ready(f);break;case'dizzy':if(f.t>f.stun)this.ready(f);break;
   case'down':if(f.t>16){if(f.hp<=0)this.die(f);else this.set(f,'up')}break;
   case'up':if(f.t>22){f.inv=16;this.ready(f)}break}}
 move(f){const K=f.K,l=Math.hypot(f.mx,f.my),on=l>.15,A=Math.atan2(f.my,f.mx);let want=0,rot=0,ac=K.acc;
  if(f.st=='mv'){rot=K.rot;if(on){want=K.spd*cl(l)}}else if(f.st=='atk'){rot=f.t<f.w+3?5.5:1.5;ac=5}else if(f.st=='cs'){rot=4.5;ac=8}else if(f.st=='gd'||f.st=='gr')ac=9;else ac=f.st=='dizzy'?5:f.st=='hurt'?6.5:4.2;
  if(on&&rot){const d=turn(f.dir,A),s=rot*DT;f.dir+=cl(d,-s,s)}
  // 곧장 달리면 힘이 붙는다: 이때 때리면 막기를 깨는 돌진
  if(f.st=='mv'&&l>.9&&Math.abs(turn(f.dir,A))<.5&&f.bp>0){if(++f.run>26){if(!f.boost)this.emit('boost',{who:f});f.boost++;f.bp=Math.max(0,f.bp-.42);want*=1.42}}else{f.run=0;if(f.st=='mv')f.boost=0}
  if(f.st=='air'){f.vz-=21*DT;f.z+=f.vz*DT}
  else{const wx=Math.cos(f.dir)*want,wy=Math.sin(f.dir)*want,k=1-Math.exp(-ac*DT);f.vx+=(wx-f.vx)*k;f.vy+=(wy-f.vy)*k}
  f.x+=f.vx*DT;f.y+=f.vy*DT;f.sp=Math.hypot(f.vx,f.vy);
  if(f.st=='mv'&&!on&&f.sp<.6){if(++f.still>22&&!f.fog){f.hp=Math.min(f.max,f.hp+f.max*(this.k>3?0:.03)*DT);f.mp=Math.min(100,f.mp+17*DT);f.bp=Math.min(100,f.bp+38*DT);if(f.still==23)this.emit('rest',{who:f})}}else{f.still=0;if(f.st=='mv'&&!f.boost)f.bp=Math.min(100,f.bp+7*DT)}
  for(const r of this.rock){if(r.gone)continue;const dx=f.x-r.x,dy=f.y-r.y,d=Math.hypot(dx,dy)||1,q=r.r+.38;if(d>=q)continue;const nx=dx/d,ny=dy/d,vn=f.vx*nx+f.vy*ny;f.x=r.x+nx*q;f.y=r.y+ny*q;if(vn<0){const hard=f.st=='air'&&-vn>5;f.vx-=nx*vn*(hard?1.75:1);f.vy-=ny*vn*(hard?1.75:1);if(hard){f.vz=Math.max(f.vz,3.6);f.fz=6;this.hurt(f,f.who,7);this.emit('wall',{who:f,x:r.x+nx*r.r,y:r.y+ny*r.r,rock:r})}}}}
 push(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;if(Math.abs(a.z-b.z)>1.4)return;
  // 날아가는 몸에 맞으면 같이 날아간다
  for(const[p,q]of[[a,b],[b,a]])if(p.st=='air'&&p.sp>5.5&&d<1.05&&q.st!='air'&&q.st!='down'&&!q.inv&&p.who!=q&&!p.got.has(q.i)){p.got.add(q.i);this.hurt(q,p.who,8);this.launch(q,p.vx*.72,p.vy*.72,4.4,p.who);p.vx*=.55;p.vy*=.55;p.fz=q.fz=7;this.emit('bowl',{who:p,to:q,x:(a.x+b.x)/2,y:(a.y+b.y)/2})}
  if(d>.82||a.st=='down'||b.st=='down'||a.st=='air'||b.st=='air')return;const k=(.82-d)/2/d,w=a.K.wt/(a.K.wt+b.K.wt)*2;a.x-=dx*k*(2-w);a.y-=dy*k*(2-w);b.x+=dx*k*w;b.y+=dy*k*w}
 strike(f,m){const R=f.K.reach+(m==MV.a3?.3:0);for(const o of this.f){if(o==f||!o.alive||f.got.has(o.i)||o.inv||o.st=='down'||o.st=='up'||o.z>1.9)continue;
   const dx=o.x-f.x,dy=o.y-f.y,d=Math.hypot(dx,dy);if(d>R+.34)continue;const A=Math.atan2(dy,dx);if(d>.7&&Math.abs(turn(f.dir,A))>m.arc)continue;
   f.got.add(o.i);const x=f.x+dx*.7,y=f.y+dy*.7;
   if(o.st=='gd'&&Math.abs(turn(o.dir,A+Math.PI))<1.9){if(!m.breaks&&m!=MV.ct){this.parry(o,f,A,x,y);return}this.emit('break',{who:o,x,y})}
   const amb=f.amb>0||(f.hide>45&&!o.fog);f.amb=f.hide=0;f.seen=o.seen=45;const tip=d>R*.74&&m!=MV.a3,dm=m.dmg*f.pow*(tip?1.4:1)*(amb?1.5:1)*(f.tired?.6:1)*(o.st=='cs'||o.st=='atk'?1.15:1),kb=m.kb*(tip?1.3:1)/o.K.wt**.5,fz=m.fz+(tip?3:0)+(amb?4:0);f.hitAny=1;f.fz=Math.max(f.fz,fz);
   this.hurt(o,f,dm);const ko=o.hp<=0,ca=Math.cos(A),sa=Math.sin(A);
   if(m.up||ko||amb||(tip&&o.K.wt<1&&this.r()<.3))this.launch(o,ca*Math.max(kb,ko?15:0),sa*Math.max(kb,ko?15:0),(m.up||4.4)*(ko?1.15:1),f);
   else{o.vx=ca*kb;o.vy=sa*kb;o.stun=f.mv=='a1'?19:23;o.hn=(o.hn||0)+1;this.set(o,'hurt');o.dir=tip?A:A+Math.PI} // 끝에 맞으면 등을 보인다
   o.fz=fz+1;f.mp=Math.min(100,f.mp+4);this.emit('hit',{who:f,to:o,x,y,A,mv:f.mv,tip,dmg:dm,ko,amb,big:amb?2:m.big||0})}}
 parry(o,f,A,x,y){o.ctr=55;o.bp=Math.min(100,o.bp+20);o.mp=Math.min(100,o.mp+10);this.set(o,'mv');o.inv=10;o.fz=8;f.fz=11;f.vx=-Math.cos(A)*5;f.vy=-Math.sin(A)*5;f.stun=46;this.set(f,'dizzy');this.emit('parry',{who:o,to:f,x,y,A})}
 launch(o,vx,vy,vz,by){o.vx=vx;o.vy=vy;o.vz=vz;o.z=Math.max(o.z,.05);o.who=by;o.got.clear();o.bn=0;o.dir=Math.atan2(-vy,-vx);o.boost=o.run=0;this.set(o,'air')}
 hurt(o,by,d){o.hp-=d;o.hitT=0;if(by&&by!=o)o.last=by;o.still=0;o.boost=o.run=0}
 die(f){if(!f.alive)return;f.alive=0;f.rank=this.f.filter(o=>o.alive).length+1;f.out=this.t;const k=f.last;if(k&&k.alive){k.ko++;k.hp=Math.min(k.max,k.hp+k.max*.16);k.mp=Math.min(100,k.mp+25);k.bp=Math.min(100,k.bp+35)}this.emit('ko',{who:f,by:k});
  if(this.r()<.55)this.orb.push({x:f.x,y:f.y,k:this.r()<.6?'hp':'mp',t:0,vx:0,vy:0})}
 ground(f){if(f.st=='air'&&f.z<=0){f.z=0;if(!f.bn&&f.vz<-3){f.bn=1;f.vz*=-.42;f.vx*=.55;f.vy*=.55;this.emit('bounce',{who:f})}else{f.vz=0;f.vx*=.5;f.vy*=.5;this.set(f,'down');this.emit('land',{who:f})}}
  if(f.z<=0&&f.alive&&this.land(f.x,f.y)<-.12){this.hurt(f,f.last,Math.max(10,f.max*.1));const A=Math.atan2(-f.y,-f.x);this.emit('splash',{who:f});if(f.hp<=0){this.die(f);return}this.launch(f,Math.cos(A)*6.5,Math.sin(A)*6.5,8.2,f.last);f.bn=f.hp<=0?0:1;f.fz=5}}
 mist(f){if(!f.alive)return;f.fog=this.edge(f.x,f.y)<0?1:0;if(f.seen)f.seen--;if(f.amb)f.amb--;if(f.hitT>300)f.last=null;
  if(!f.fog){if(f.hide>45){f.amb=150;this.emit('out',{who:f})}f.hide=0;return}
  f.hide=f.seen?0:f.hide+1;f.still=0;if(this.over)return;f.hp-=f.max*BURN[this.k]*DT;if(f.hp<=0&&f.z<=0&&f.st!='air')this.die(f)}
 shoot(f,big){f.seen=50;const c=Math.cos(f.dir),s=Math.sin(f.dir);this.b.push({x:f.x+c*.8,y:f.y+s*.8,vx:c*(big?8.5:11.5),vy:s*(big?8.5:11.5),by:f,own:f,big,t:0,dmg:(big?20:9)*f.pow,hit:0});this.emit('shoot',{who:f,big})}
 bolts(){for(const b of this.b){b.t++;b.x+=b.vx*DT;b.y+=b.vy*DT;if(b.t>(b.big?75:62)){b.dead=1;if(b.big)this.boom(b);continue}
   for(const r of this.rock){if(r.gone)continue;const dx=b.x-r.x,dy=b.y-r.y,d=Math.hypot(dx,dy);if(d<r.r+.2){const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny;if(v<0){if(b.big){b.dead=1;this.boom(b);break}b.vx-=2*v*nx;b.vy-=2*v*ny;b.own=null;this.emit('ping',{x:b.x,y:b.y})}}}
   if(b.dead)continue;for(const o of this.f){if(!o.alive||o==b.own||o.inv||o.st=='down'||o.st=='up'||o.z>1.6)continue;const d=Math.hypot(o.x-b.x,o.y-b.y);if(d>(b.big?.8:.62))continue;const A=Math.atan2(b.vy,b.vx);
     if(o.st=='gd'){b.vx*=-1.25;b.vy*=-1.25;const t=b.by;if(t.alive&&t!=o){const sp=Math.hypot(b.vx,b.vy),q=Math.atan2(t.y-b.y,t.x-b.x);b.vx=Math.cos(q)*sp;b.vy=Math.sin(q)*sp}b.by=b.own=o;b.t=0;b.dmg*=1.3;o.ctr=40;o.fz=5;this.emit('reflect',{who:o,x:b.x,y:b.y});break}
     b.dead=1;if(b.big){this.boom(b);break}this.hurt(o,b.by,b.dmg);o.fz=5;const ko=o.hp<=0;if(ko||o.st=='air')this.launch(o,Math.cos(A)*9,Math.sin(A)*9,4.2,b.by);else{o.vx=Math.cos(A)*5;o.vy=Math.sin(A)*5;o.stun=18;this.set(o,'hurt')}this.emit('burn',{who:b.by,to:o,x:b.x,y:b.y,dmg:b.dmg,ko});break}}
  this.b=this.b.filter(b=>!b.dead)}
 boom(b){this.emit('boom',{x:b.x,y:b.y,who:b.by});for(const o of this.f){if(!o.alive||o==b.by||o.inv||o.st=='down')continue;const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);if(d>2.3)continue;const A=Math.atan2(dy,dx);if(o.st=='gd'){o.ctr=40;this.emit('reflect',{who:o,x:o.x,y:o.y});continue}this.hurt(o,b.by,b.dmg*(1-.25*d));o.fz=8;this.launch(o,Math.cos(A)*13,Math.sin(A)*13,6.4,b.by);this.emit('burn',{who:b.by,to:o,x:o.x,y:o.y,dmg:b.dmg,ko:o.hp<=0,big:1})}}
 orbs(){if(this.t%330==200&&this.orb.length<4&&!this.over){const a=this.r()*TAU,d=Math.min(this.size,11)*.6*Math.sqrt(this.r());this.orb.push({x:this.zx+Math.cos(a)*d,y:this.zy+Math.sin(a)*d*.85,k:['hp','mp','bp'][this.r()*3|0],t:0,vx:0,vy:0})}
  for(const o of this.orb){o.t++;let n=null,nd=3;for(const f of this.f){if(!f.alive||f.st=='air'||f.st=='down')continue;const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<nd){nd=d;n=f}}
   if(n&&o.t>25){if(nd<.75){o.dead=1;if(o.k=='hp')n.hp=Math.min(n.max,n.hp+n.max*.22);else if(o.k=='mp')n.mp=Math.min(100,n.mp+50);else n.bp=100;this.emit('pick',{who:n,o});continue}const A=Math.atan2(o.y-n.y,o.x-n.x);o.vx+=(Math.cos(A)*3.1-o.vx)*.06;o.vy+=(Math.sin(A)*3.1-o.vy)*.06}else{o.vx*=.95;o.vy*=.95}
   if(this.land(o.x,o.y)<.7){o.vx-=o.x*.03;o.vy-=o.y*.03}o.x+=o.vx*DT;o.y+=o.vy*DT;if(o.t>1500)o.dead=1}this.orb=this.orb.filter(o=>!o.dead)}
 // 경고 → 다음 안전지대가 어디인지 보인다 → 자기장이 여섯 초에 걸쳐 밀려온다
 zone(){if(this.calm)return;const n=STAGE[this.k];if(n){if(this.t==(n-7)*TPS){const s=ZONE[this.k+1];let x=0,y=0;for(let i=0;i<30;i++){const a=this.r()*TAU,d=Math.max(0,Math.min(this.size,12)-s)*.75*this.r();x=this.zx+Math.cos(a)*d;y=this.zy+Math.sin(a)*d*.8;if(this.land(x,y)>Math.min(s,5)*.9)break;x=this.zx;y=this.zy}this.next={x,y,s};this.hot=1;this.emit('warn')}
   if(this.t==n*TPS){this.from={x:this.zx,y:this.zy,s:this.size};this.go=this.next;this.mv=0;this.hot=0;this.k++;this.emit('shrink')}}
  if(this.go&&this.mv<1){this.mv=Math.min(1,this.mv+DT/(this.k>4?12:6));const a=this.from,b=this.go,m=this.mv;this.zx=a.x+(b.x-a.x)*m;this.zy=a.y+(b.y-a.y)*m;this.size=a.s+(b.s-a.s)*m}}
}
