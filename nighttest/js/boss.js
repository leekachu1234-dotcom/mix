// 보스: 순서가 정해진 기술, 단계, 약점. 보스마다 안전한 자리가 다르다
//  구르타: 등 뒤와 먼 곳 / 오스릭: 금을 밟고 서서 건너편으로 / 가르둠: 빈 길 / 볼크라: 불줄기 사이 / 아슈렐: 배 밑, 그다음 바깥
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0],C=Math.cos,N=Math.sin,hyp=Math.hypot;
export const WEAK={brute:{fire:1.4,cold:.8},king:{fire:1.25,cold:.6},boss:{light:1.3,cold:.5},lava:{cold:1.4,fire:.3},dragon:{fire:1.25,phys:.8,cold:.6}};
export const KIT={
 brute:[['vomit','swing','dash'],['inhale','vomit','swing','eat','stomp'],['dash','inhale','vomit','dash','eat']],
 king:[['lines','guard','swing'],['cage','judge','guard','lines'],['judge','cage','lines','judge','swing']],
 boss:[['dash','swing','stomp'],['howl','dash','dash','dash','daze','stampede'],['stampede','dash','dash','dash','dash','daze','stomp']],
 lava:[['pools','swing','nova'],['whip','crawl','nova'],['crawl','whip','nova','pools','stomp']],
 dragon:[['breath','swing','tail'],['rays','clone','breath','fall'],['dive','eclipse','breath','rays','dive','clone']]};
// 마지막 보스와 함께 나오는 떼
const MOBS={boss:['wolf','imp','imp','stalker'],lava:['imp','imp','zombie','knight'],dragon:['skeleton','skeleton','archer','sknight']};
const RC={dragon:235,brute:150},EL={brute:'hex',king:'hex',boss:'fire',lava:'fire',dragon:'fire'};
const tel=(s,m,k,d,a=m.ang,w=m.at,x=m.x,y=m.y,hw)=>s.emit('tel',k,x|0,y|0,d,a,w,hw);
const live=(s,m,t,f)=>s.later.push({t,f:()=>{if(m.hp>0&&!s.over)f()}});
const rise=(s,x,y)=>s.emit('rise',x|0,y|0,1);
// 곧은 자리: 예고한 너비 그대로 친다
const lane=(s,m,x,y,a,L,hw,t,k,el)=>{tel(s,m,'l',L,a,t,x,y,hw);live(s,m,t,()=>{s.emit('spikes',x|0,y|0,L,a);s.line({x,y},L,a,hw,m.dm*k,el)})};
// 떨어지는 불덩이
const rain=(s,m,n,r,k,sp,f)=>{for(let i=0;i<n;i++){const q=pk(s.alive()),x=q.x+(i?(R()-.5)*sp:0),y=q.y+(i?(R()-.5)*sp:0),w=.95+i*.12;tel(s,m,'c',r,0,w,x,y);s.emit('meteor',x|0,y|0,w,r);live(s,m,w,()=>{s.emit('boom',x|0,y|0,r);s.blast(x,y,r,m.dm*k,'fire');f?.(x,y)})}};
// 이어지는 박자가 끝날 때까지 그대로 선다
const keep=(m,t)=>{m.act='held';m.st=2;m.at=t;return 1};
// 이름: [그림 상태, 예고 초, 끝난 뒤 쉬는 초, 예고할 때, 터질 때]
export const ACT={
 swing:[1,.8,.9,(s,m)=>tel(s,m,'f',RC[m.k]||185),(s,m)=>{const r=RC[m.k]||185;s.emit('sweep',m.x|0,m.y|0,r,m.ang);s.fan(m,r,m.ang,m.dm)}],
 tail:[1,.8,.9,(s,m)=>{m.ang+=Math.PI;tel(s,m,'f',260)},(s,m)=>{s.emit('sweep',m.x|0,m.y|0,260,m.ang);s.fan(m,260,m.ang,m.dm*1.1)}],
 stomp:[2,1.1,1,(s,m)=>tel(s,m,'c',225),(s,m)=>{s.emit('quake',m.x|0,m.y|0,225);s.blast(m.x,m.y,225,m.dm*1.3);if(m.ph)s.ring(m,12,190,m.dm*.5,EL[m.k])}],
 dash:[4,.85,.3,(s,m,h)=>{const d=hyp(h.x-m.x,h.y-m.y)||1;m.gx=(h.x-m.x)/d;m.gy=(h.y-m.y)/d;m.gs=640;tel(s,m,'l',460,m.ang,m.at,m.x,m.y,66)},0],
 dive:[4,1.05,.6,(s,m,h)=>{const a=R()*TAU;s.emit('blink',m.x|0,m.y|0);m.x=h.x+C(a)*430;m.y=h.y+N(a)*430;m.gx=-C(a);m.gy=-N(a);m.gs=1150;m.ang=Math.atan2(m.gy,m.gx);tel(s,m,'l',770,m.ang,m.at,m.x,m.y,66)},0],
 lines:[2,1,.9,(s,m)=>{const n=3+Math.min(2,m.ph);m.ls=Array.from({length:n},(_,i)=>m.ang+(i-(n-1)/2)*.46);for(const a of m.ls)tel(s,m,'l',560,a,m.at,m.x,m.y,42)},(s,m)=>{for(const a of m.ls){s.emit('spikes',m.x|0,m.y|0,560,a);s.line(m,560,a,42,m.dm*1.1)}}],
 // 좁은 숨결: 그려진 만큼만 쏜다(약 34도씩 양쪽)
 breath:[2,1,1,(s,m)=>tel(s,m,'f',430,m.ang,m.at,m.x,m.y,190),(s,m)=>{const a=m.ang;for(let i=0;i<5+m.ph;i++)live(s,m,i*.13,()=>{for(let j=-2;j<3;j++)s.foe(m,a+j*.22+(i%2?.1:-.1),270,m.dm*.5,'fire')})}],
 vomit:[2,1.05,.8,(s,m)=>tel(s,m,'f',290),(s,m)=>{s.fan(m,290,m.ang,m.dm*.8,'hex');for(let i=0;i<3+m.ph;i++){const a=m.ang+(R()-.5)*1.7,r=110+R()*170;s.pool(m.x+C(a)*r,m.y+N(a)*r,62,4,m.dm*.35,'hex')}}],
 eat:[2,1.6,.6,(s,m)=>{m.h0=m.hp;m.food=s.corp.filter(c=>hyp(c.x-m.x,c.y-m.y)<340).slice(0,5);for(const c of m.food)rise(s,c.x,c.y)},(s,m)=>{if(m.h0-m.hp>m.mx*.06){m.act='daze';m.st=7;m.at=1.6;return 1}for(const c of m.food){const i=s.corp.indexOf(c);if(i<0)continue;s.corp.splice(i,1);m.hp=Math.min(m.mx*[1,.66,.33][m.ph],m.hp+m.mx*.02)}}],
 // 들이마시기: 사람도 떼도 끌려간다. 부푼 자를 삼키면 체해서 비틀거린다
 inhale:[2,2,.7,(s,m)=>{m.sick=m.ate=0;s.emit('roar',m.id);tel(s,m,'c',165,0,m.at);if(!s.mobs.some(q=>q.k=='bloat'&&hyp(q.x-m.x,q.y-m.y)<380))for(let i=0;i<2;i++){const a=R()*TAU,x=m.x+C(a)*290,y=m.y+N(a)*290;rise(s,x,y);s.add('bloat',x,y,{q:1,x:{st:0}})}
   for(let t=.3;t<m.at;t+=.05)live(s,m,t,()=>{if(m.act!='inhale'||!m.st)return;for(const q of s.alive()){const x=m.x-q.x,y=m.y-q.y,d=hyp(x,y)||1;if(d<430&&d>60&&!q.remote){q.x+=x/d*4.6;q.y+=y/d*4.6}}for(const q of[...s.mobs]){if(q===m||q.el>1||q.k=='grave'||q.k=='loot'||q.st==3)continue;const x=m.x-q.x,y=m.y-q.y,d=hyp(x,y)||1;if(d<380){q.x+=x/d*13;q.y+=y/d*13;if(d<62){if(q.k=='bloat')m.sick=1;m.ate++;s.kill(q,null,'phys',1)}}}})},
  (s,m)=>{if(m.sick){m.act='daze';m.st=7;m.at=2.6;s.emit('roar',m.id);s.pool(m.x,m.y+40,70,2.4,m.dm*.3,'hex');s.emit('say','구르타가 부푼 자를 삼키고 체했습니다. 지금 때리세요','good');return 1}s.emit('quake',m.x|0,m.y|0,165);s.blast(m.x,m.y,165,m.dm*1.4);if(m.ate)s.ring(m,8+Math.min(10,m.ate),180,m.dm*.5,'hex',R())}],
 guard:[2,.9,.7,0,(s,m)=>{m.gd=(m.gd||[]).filter(q=>q.hp>0);for(let i=m.gd.length;i<2+m.ph;i++){const a=i*TAU/3+R(),q=s.add('sknight',m.x+C(a)*120,m.y+N(a)*130,{q:1,hp:1.6,x:{el:1}});m.gd.push(q);rise(s,q.x,q.y)}}],
 cage:[2,.6,1.3,0,(s,m)=>{const h=s.near(m.x,m.y);if(!h)return;const x=h.x,y=h.y,g=R()*22|0;for(let i=0;i<22;i++)if((i-g+22)%22>3){const a=i*TAU/22,q={x:x+C(a)*270,y:y+N(a)*270};if(i%3==0)s.emit('rise',q.x|0,q.y|0);live(s,m,.55,()=>s.foe(q,a+Math.PI,150,m.dm*.55,'hex'))}}],
 // 왕의 심판: 땅을 반으로 갈라 한쪽씩 친다. 금 곁에 있다가 건너간다
 judge:[2,1.1,1,(s,m,h)=>{const a=R()*Math.PI,x=h.x,y=h.y,w=R()<.5?-1:1,H=170,n=m.ph>1?3:2;s.emit('roar',m.id);for(let i=0;i<n;i++){const b=i==2?a+TAU/4:a,o=(i%2?-w:w)*H,t=m.at+i*1.1,X=x-C(b)*330-N(b)*o,Y=y-N(b)*330+C(b)*o;live(s,m,i?t-1.05:0,()=>{tel(s,m,'l',660,b,i?1.05:t,X,Y,H)});live(s,m,t,()=>{for(const e of[-90,0,90])s.emit('spikes',X-N(b)*e|0,Y+C(b)*e|0,660,b);s.line({x:X,y:Y},660,b,H,m.dm*1.2)})}},(s,m)=>keep(m,m.ph>1?2.2:1.1)],
 howl:[2,1,.5,(s,m)=>tel(s,m,'c',260),(s,m)=>{s.emit('roar',m.id);for(const q of s.alive())if(hyp(q.x-m.x,q.y-m.y)<260)q.fz=1.6;for(let i=0;i<5;i++){const a=i*TAU/5,q=s.add('imp',m.x+C(a)*150,m.y+N(a)*150,{q:1});rise(s,q.x,q.y)}}],
 // 짐승 떼가 길마다 달려온다. 비어 있는 길 둘을 찾는다
 stampede:[2,1.15,1,(s,m,h)=>{s.emit('roar',m.id);const x=h.x,y=h.y;for(let w=0;w<1+(m.ph>1);w++)live(s,m,w*1.15,()=>{const q=s.near(m.x,m.y)||h,X=w?q.x:x,Y=w?q.y:y,a=w?m.ang+TAU/4:m.ang,g=(R()*3|0)-2;for(let i=-3;i<4;i++)if(i!=g&&i!=g+2){const o=i*88,bx=X-C(a)*330-N(a)*o,by=Y-N(a)*330+C(a)*o;lane(s,m,bx,by,a,660,40,1.15,1.1);if(i%2&&s.mobs.length<60)live(s,m,1.15,()=>{const z=s.add('wolf',bx,by,{hp:.7,q:1});Object.assign(z,{st:7,at:.5,aw:.5,done:0,gx:C(a),gy:N(a)})})}})},(s,m)=>m.ph>1?keep(m,1.15):0],
 daze:[7,1.8,.3,0,0],
 pools:[4,.95,.9,(s,m)=>rain(s,m,3+m.ph,86,1.05,400,(x,y)=>s.pool(x,y,66,3.5,m.dm*.3,'fire')),0],
 // 기어가는 불줄기: 구불거리며 뻗는다. 줄기 사이에 선다
 crawl:[2,.9,1.3,(s,m)=>tel(s,m,'c',95),(s,m)=>{s.emit('boom',m.x|0,m.y|0,95);s.blast(m.x,m.y,95,m.dm);const n=2+m.ph,x0=m.x,y0=m.y,o=m.ang;for(let j=0;j<n;j++){let x=x0,y=y0;const a=o+(j-(n-1)/2)*TAU/(n+1),f=R()*6;for(let k=1;k<7;k++)live(s,m,k*.2,()=>{const b=a+Math.sin(f+k*1.1)*.5;x+=C(b)*66;y+=N(b)*66;s.pool(x,y,42,1.2,m.dm*.5,'fire')})}}],
 fall:[4,.95,.9,(s,m)=>rain(s,m,4+m.ph,90,1.1,430),0],
 nova:[2,.85,1,(s,m)=>tel(s,m,'c',120),(s,m)=>{s.emit('boom',m.x|0,m.y|0,120);s.blast(m.x,m.y,120,m.dm);for(let w=0;w<=(m.ph>1?1:0);w++)live(s,m,w*.7+.01,()=>s.ring(m,18,180,m.dm*.5,'fire',w*TAU/36))}],
 whip:[2,1,1.9,(s,m)=>{m.ws=R()<.5?-1:1;tel(s,m,'l',560,m.ang-m.ws*.95,m.at,m.x,m.y,30)},(s,m)=>{const a=m.ang,w=m.ws;for(let i=0;i<20;i++)live(s,m,i*.08,()=>s.foe(m,a-w*.95+w*i*.1,360,m.dm*.5,'fire'))}],
 // 뼈 날개: 여섯 갈래가 칠 때마다 반 칸씩 돌아간다
 rays:[2,1,1.1,(s,m)=>{const o=m.ang+(R()-.5)*.5,x=m.x,y=m.y,T=m.at;for(let w=0;w<2+(m.ph>1);w++)live(s,m,w?T+(w-1)*.85:0,()=>{for(let i=0;i<6;i++)lane(s,m,x,y,o+w*TAU/12+i*TAU/6,540,40,w?.85:T,1.1)})},(s,m)=>keep(m,(1+(m.ph>1))*.85)],
 // 해를 삼킨다: 배 밑만 안전하고, 그다음엔 배 밑이 무너진다
 eclipse:[2,1.5,.9,(s,m,h)=>{const d=hyp(h.x-m.x,h.y-m.y)||1;if(d>210){s.emit('blink',m.x|0,m.y|0);m.x=h.x+(m.x-h.x)/d*200;m.y=h.y+(m.y-h.y)/d*200;s.emit('blink',m.x|0,m.y|0)}s.emit('roar',m.id);s.emit('tel','o',m.x|0,m.y|0,560,0,m.at,160)},(s,m)=>{s.emit('nova',m.x|0,m.y|0,560);for(let i=0;i<6;i++){const a=i*TAU/6;s.emit('boom',m.x+C(a)*330|0,m.y+N(a)*330|0,110)}s.donut(m.x,m.y,160,560,m.dm*1.5,'fire');tel(s,m,'c',170,0,1);live(s,m,1,()=>{s.emit('quake',m.x|0,m.y|0,170);s.blast(m.x,m.y,170,m.dm*1.3)});return keep(m,1.1)}],
 held:[2,.1,1,0,0],
 clone:[2,.9,.8,0,(s,m)=>{const n=s.mobs.filter(q=>q.fk).length;for(let i=n;i<1+(m.ph>1);i++){const a=R()*TAU,q=s.add('dragon',m.x+C(a)*260,m.y+N(a)*260,{hp:.06,dm:.45,sp:.9,x:{el:1,sc:.62,fk:1,w:6}});s.emit('blink',q.x|0,q.y|0)}}]};
export const P={
 fan(m,r,an,dm,el){for(const q of this.alive()){const a=Math.atan2(q.y-m.y,q.x-m.x),w=Math.abs(((a-an+Math.PI*5)%TAU)-Math.PI);if(hyp(q.x-m.x,q.y-m.y)<r&&w<1)this.wound(q,dm,el)}},
 line(m,L,a,hw,dm,el){for(const q of this.alive()){const x=q.x-m.x,y=q.y-m.y,f=x*C(a)+y*N(a);if(f>0&&f<L&&Math.abs(x*N(a)-y*C(a))<hw)this.wound(q,dm,el)}},
 // 고리 모양: 안쪽 r0은 안전하다
 donut(x,y,r0,r1,dm,el){for(const q of this.alive()){const d=hyp(q.x-x,q.y-y);if(d>r0&&d<r1)this.wound(q,dm,el)}},
 ring(m,n,sp,dm,el,o=0){for(let i=0;i<n;i++)this.foe(m,o+i*TAU/n,sp,dm,el)},
 pool(x,y,r,t,dm,el){(this.haz??=[]).push({x,y,r,t,k:.5,dm,el});this.emit(el=='fire'?'burn':'pool',x|0,y|0,r,t)},
 hazStep(dt){const Z=this.haz||[];for(let i=Z.length;i--;){const z=Z[i];z.t-=dt;if((z.k-=dt)<=0){z.k=.5;this.blast(z.x,z.y,z.r,z.dm,z.el)}if(z.t<=0)Z.splice(i,1)}},
 bossAi(m,h,dx,dy,d,dt){const near=m.k=='dragon'?150:m.k=='king'&&m.ph?210:95,hold=m.mid?2.5:4,fast=(1-.13*m.ph)*(m.fury?.75:1);if(m.pt==null){m.pt=this.t;m.rt=MOBS[m.k]}
  // 단계가 바뀔 때: 날아오던 것이 사라지고 떼가 밀려나 숨 돌릴 틈이 난다
  if(!m.st&&m.ph<2&&m.hp<=m.mx*[.66,.33][m.ph]&&this.t-m.pt>=hold){m.ph++;m.pt=this.t;m.i=0;m.act='turn';m.st=4;m.at=1.1;for(const p of this.pj)if(p.foe)p.life=0;for(const q of this.mobs){const x=q.x-m.x,y=q.y-m.y,l=hyp(x,y)||1;if(q!==m&&l<380&&q.k!='grave'){q.kx+=x/l*300/q.w;q.ky+=y/l*300/q.w;q.stun=Math.max(q.stun,.7)}}this.emit('roar',m.id);this.emit('phase',m.id,m.ph);return}
  if(!m.fury&&m.ph>1&&m.hp<m.mx*.12){m.fury=1;this.emit('roar',m.id);this.emit('say',LASTSAY[m.k],'bad')}
  if(m.st){m.at-=dt;
   if(m.st==5){m.x+=m.gx*m.gs*dt;m.y+=m.gy*m.gs*dt;for(const q of this.alive())if(!m.done&&hyp(q.x-m.x,q.y-m.y)<66){m.done=1;this.wound(q,m.dm*1.25)}}
   if(m.at<=0){if(m.act=='turn'){m.st=0;m.cd=.4;return}const A=ACT[m.act];if(m.gs&&m.st==4&&(m.act=='dash'||m.act=='dive')){m.st=5;m.at=.62;m.done=0;return}
    if(m.st!=5&&m.st!=6&&A[4]&&A[4](this,m))return;
    if(m.act=='swing'&&m.st==1){m.st=6;m.at=.35;return}m.st=0;m.cd=A[2]*fast}return}
  const D=Math.atan2(dy*.6,dx);m.d=((Math.round((D-Math.PI)/(Math.PI/4))%8)+8)%8;
  if(m.cd<=0){const L=KIT[m.k][m.ph];let a=L[(m.i||0)%L.length];m.i=(m.i||0)+1;if((a=='swing'||a=='tail')&&d>(RC[m.k]||185)*.95)a=m.k=='king'?'lines':m.k=='lava'?'pools':m.k=='dragon'?'breath':'dash';if(a=='eat'&&!this.corp.some(c=>hyp(c.x-m.x,c.y-m.y)<340))a='vomit';
   // 쉬는 틈은 짧아져도 예고는 거의 줄이지 않는다
   const A=ACT[a];m.act=a;m.ang=Math.atan2(dy,dx);m.done=0;m.st=A[0];m.at=A[1]*(a=='daze'?1:1-.04*m.ph);A[3]&&A[3](this,m,h);return}
  if(d>near){const v=m.sp*(1+.15*m.ph);m.x+=dx/d*v*dt;m.y+=dy/d*v*dt;m.mv=1}else m.mv=0}};
const LASTSAY={brute:'구르타가 미친 듯이 날뜁니다. 거의 다 왔습니다',king:'왕관에 금이 갔습니다. 거의 다 왔습니다',boss:'가르둠의 뿔이 부러졌습니다. 거의 다 왔습니다',lava:'재의 심장이 터질 듯 뜁니다. 거의 다 왔습니다',dragon:'배 속의 해가 새어 나옵니다. 거의 다 왔습니다'};
// hurt 안에서 쓰는 몫: 약점, 호위, 비틀거림, 단계 문턱
export const cut=(m,dm,el)=>{dm*=WEAK[m.k]?.[el]||1;if(m.gd?.some(q=>q.hp>0))dm*=.35;if(m.st&&m.act=='daze')dm*=1.5;if(m.act=='turn'&&m.st)return 0;if(m.ph<2)dm=Math.min(dm,Math.max(0,m.hp-m.mx*[.655,.325][m.ph]));return dm};
