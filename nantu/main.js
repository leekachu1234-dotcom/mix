/* 진행: 첫 화면 → (처음이면) 연습 → 열두 명 난투 → 결과 */
import {Sim,TPS,TAU,STAGE} from './sim.js';import {Bot,cast,NAME} from './ai.js';import {View} from './view.js';import * as S from './sound.js';
const $=i=>document.getElementById(i),pop=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
let D={n:0,play:0,ko:0,rank:0,coach:0,left:0};try{D={...D,...JSON.parse(localStorage.getItem('nantu2')||'{}')}}catch{}const save=()=>{try{localStorage.setItem('nantu2',JSON.stringify(D))}catch{}};
let view,sim=null,me=null,mode='load',acc=0,last=0,slow=1,slowT=0,coach=null,intro=0,endT=0,paused=0,combo=0,comboT=0,st={};
/* ---------- 손 ----------
   왼손 엄지가 닿은 곳이 곧 막대의 가운데다. 오른손 단추는 가까운 것이 눌리고, 실제로 누른 자리로 조금씩 옮겨 온다 */
const ptr=new Map,inp={x:0,y:0,a:0,b:0,c:0},tap={a:0,b:0,c:0},key={},at={},sp={id:null,x:0,y:0};const LEN=46;
const base=k=>{const W=innerWidth,H=innerHeight,w=W>H,u=Math.min(1.1,Math.max(.88,W/390)),p=w?{a:[104,96],b:[226,66],c:[190,178]}:{a:[92*u,H*.16+44],b:[206*u,H*.16-12],c:[170*u,H*.16+142]},[x,y]=p[k];return[D.left?x:W-x,H-y]};
const home=()=>{const W=innerWidth,H=innerHeight,w=W>H;return[D.left?W-(w?120:86):w?120:86,H-(w?100:H*.16+40)]};
function stick(x,y,on){const s=$('st');s.style.left=x+'px';s.style.top=y+'px';s.classList.toggle('on',on)}
function place(){for(const k of'abc'){const b=base(k),o=D.off?.[k]||[0,0],e=$('b'+k),r=(e.offsetWidth||90)/2;at[k]=[Math.min(innerWidth-r-4,Math.max(r+4,b[0]+o[0])),Math.min(innerHeight-r-12,b[1]+o[1])];e.style.left=at[k][0]+'px';e.style.top=at[k][1]+'px'}if(sp.id==null)stick(...home(),false)}
function learn(k,x,y){const o=D.off??={a:[0,0],b:[0,0],c:[0,0]},c=(v,m)=>Math.max(-m,Math.min(m,v));const dx=(x-at[k][0])*.14,dy=(y-at[k][1])*.14;for(const q of'abc'){o[q][0]=c(o[q][0]+dx,26);o[q][1]=c(o[q][1]+dy,44)}place()} // 셋이 함께 움직여 간격은 그대로
const near=(x,y)=>'abc'.split('').sort((p,q)=>Math.hypot(x-at[p][0],y-at[p][1])-$('b'+p).offsetWidth*.3-Math.hypot(x-at[q][0],y-at[q][1])+$('b'+q).offsetWidth*.3)[0];
function press(){for(const k of'abc'){let v=key[k]?1:0;for(const q of ptr.values())if(q==k)v=1;if(v&&!inp[k])tap[k]=1;inp[k]=v;$('b'+k).classList.toggle('on',!!v)}}
function lean(x,y){let dx=x-sp.x,dy=y-sp.y,l=Math.hypot(dx,dy);if(l>LEN*1.35){sp.x+=dx*(1-LEN*1.35/l);sp.y+=dy*(1-LEN*1.35/l);stick(sp.x,sp.y,true);dx=x-sp.x;dy=y-sp.y;l=Math.hypot(dx,dy)}const k=l<7?0:Math.min(1,l/LEN)/l;inp.x=dx*k;inp.y=dy*k;$('st').firstChild.style.transform=`translate(${dx*Math.min(1,LEN/(l||1))}px,${dy*Math.min(1,LEN/(l||1))}px)`}
$('pad').addEventListener('pointerdown',e=>{e.preventDefault();const q=near(e.clientX,e.clientY),onB=Math.hypot(e.clientX-at[q][0],e.clientY-at[q][1])<$('b'+q).offsetWidth*.62,L=!onB&&(e.clientX<innerWidth*.48)!=!!D.left;if(L){if(sp.id!=null)return;sp.id=e.pointerId;const h=home(),d=Math.hypot(e.clientX-h[0],e.clientY-h[1]);[sp.x,sp.y]=d<50?h:[e.clientX,e.clientY];stick(sp.x,sp.y,true);lean(e.clientX,e.clientY)}else{const k=near(e.clientX,e.clientY);ptr.set(e.pointerId,k);press();if(Math.hypot(e.clientX-at[k][0],e.clientY-at[k][1])<90)learn(k,e.clientX,e.clientY)}});
addEventListener('pointermove',e=>{if(e.pointerId==sp.id)lean(e.clientX,e.clientY)});
const up=e=>{if(e.pointerId==sp.id){sp.id=null;inp.x=inp.y=0;$('st').firstChild.style.transform='';stick(...home(),false)}if(ptr.delete(e.pointerId))press()};for(const k of['pointerup','pointercancel'])addEventListener(k,up);
const clear=()=>{ptr.clear();for(const k in key)key[k]=0;sp.id=null;inp.x=inp.y=0;tap.a=tap.b=tap.c=0;$('st').firstChild.style.transform='';press();place()};addEventListener('blur',clear);addEventListener('resize',place);document.addEventListener('contextmenu',e=>e.preventDefault());
const KM={KeyJ:'a',Space:'a',KeyK:'b',KeyL:'c',KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
for(const[t,v]of[['keydown',1],['keyup',0]])addEventListener(t,e=>{const k=KM[e.code];if(!k||e.repeat||mode!='fight')return;e.preventDefault();key[k]=v;const x=(key.r||0)-(key.l||0),y=(key.d||0)-(key.u||0),l=Math.hypot(x,y)||1;inp.x=x/l;inp.y=y/l;press()});
/* ---------- 한 판 ---------- */
function begin(practice){sim=new Sim;sim.calm=practice;me=sim.add('dokkaebi',{set:{x:0,y:3.2,dir:-1.57}});const c=cast(D.n);
 if(practice){const q=sim.add('minion',{hp:6,pow:.3,tempo:2,set:{x:0,y:-1.5,dir:1.57}});q.bot=null;q.dummy=1}else{c.list.forEach(k=>sim.add(view.K[k]?k:'warrior',{hp:c.hp,pow:c.pow}));const o=Math.random()*TAU;sim.f.forEach((f,i)=>{const a=o+i/sim.f.length*TAU;f.x=Math.cos(a)*9.6;f.y=Math.sin(a)*7.6;f.dir=a+Math.PI;if(i)f.bot=new Bot(f,c.lv)})}
 st={parry:0,tip:0,amb:0,best:0,start:0,by:null};combo=0;acc=0;slow=1;slowT=0;endT=0;me.left=D.left;view.start(sim,me);for(const f of sim.f)view.a[f.i].hp=1;clear();$('combo').hidden=true;show('');$('hud').classList.add('on');place();mode='fight';intro=practice?.3:1.1;view.cam.z=practice?1:.72;coach=practice?{i:0,c:0,w:0}:null;$('tip').hidden=$('skip').hidden=!practice;if(practice)tell();else{$('vs').textContent='한 명만 남는다!';pop($('vs'),'go')}S.music(D.n%4==3?'m_boss':'m_battle');hud(1)}
const STEP=[['왼쪽을 밀어서 움직이세요','곧게 오래 달리면 몸이 빛납니다',1],['때리기를 톡톡 누르세요','방망이 끝에 맞으면 더 아픕니다',5],['맞기 직전에 막기를 누르세요','막은 뒤 바로 때리기! 반격이 나갑니다',2],['마법을 꾹 눌렀다 떼세요','파란 힘이 흰 금을 넘으면 크게 터집니다',1],['보랏빛 자기장에 숨으세요','피는 닳지만 안 보입니다. 1초 뒤 나와서 때리면 기습!',1],['가만히 서 있으면 회복합니다','이제 진짜 싸움입니다',0]];
function tell(){const s=STEP[coach.i];$('t1').textContent=s[0];$('t2').textContent=s[1]+(s[2]>1?` (${coach.c}/${s[2]})`:'')}
function dummy(f){const c=coach,d=Math.hypot(me.x-f.x,me.y-f.y),o={x:0,y:0,a:0,b:0,c:0};f.hp=f.max;me.hp=Math.max(me.hp,40);if(c.i==3)me.mp=100;if(c.i==4){me.hp=Math.max(me.hp,90);if(me.fog&&!me.seen)return o}if(c.i<1||f.st!='mv')return o;const k=d>1.7?.55:.16;if(c.i==2||d>3.5){o.x=(me.x-f.x)/d*k;o.y=(me.y-f.y)/d*k}if(c.i==2&&d<2&&++c.w>75){o.a=1;if(c.w>78)c.w=0}return o}
function coachOn(e){const c=coach;if(c.i==0?e.k=='boost'&&e.who==me:c.i==1?e.k=='hit'&&e.who==me:c.i==2?e.k=='parry'&&e.who==me:c.i==3?e.k=='boom'&&e.who==me:c.i==4?e.k=='hit'&&e.who==me&&e.amb:0){S.play('bell',.5,1.6);if(++c.c>=STEP[c.i][2]){c.i++;c.c=0;c.w=0;if(c.i==4){sim.zx=me.x*.3;sim.zy=me.y*.3;sim.size=4.6}if(c.i==5){D.coach=1;save();setTimeout(()=>coach==c&&mode=='fight'&&begin(),2200)}}tell()}}
/* 사건 → 그림, 소리, 느려짐 */
function on(e){view.event(e);const ghost=e.who?.kind&&!view.seen(e.who);const mine=e.who==me||e.to==me||e.by==me,p=e.who&&e.who.x!=null?e.who:e.rock||e;S.event(e,p.x==null?1:Math.max(0,1.2-Math.hypot(p.x-view.cam.x,p.y-view.cam.y)/9)*(ghost?.35:1),mine);
 if(e.k=='hit'){if(e.who==me){combo++;comboT=1.3;st.best=Math.max(st.best,combo);if(e.tip)st.tip++;if(e.amb)st.amb++;$('cb').textContent=combo;$('combo').hidden=combo<2;pop($('combo'),'hop');if(e.ko||e.mv=='ct'||e.amb){slow=e.ko?.2:.35;slowT=e.ko?.5:.26}}if(e.to==me)ouch(e.big?1:.6)}
 if((e.k=='burn'&&e.to==me)||(e.k=='splash'&&e.who==me))ouch(.8);if(e.k=='parry'&&e.who==me){st.parry++;slow=.35;slowT=.32}
 if(e.k=='ko'){if(e.by==me){st.ko=me.ko;note(`${NAME[e.who.kind]} 쓰러뜨림!`,1)}if(e.who==me&&!coach){st.by=e.by;endT=1.5;slow=.35;slowT=1;view.cam.foc=e.by||null}}
 if(e.k=='tired'&&e.who==me&&sim.t-(st.td||-999)>300){st.td=sim.t;note('지쳤다! 잠깐 서서 숨 고르기')}
 if(e.k=='warn')note('자기장이 좁아진다! 흰 선 안으로!');if(e.k=='over'&&!coach&&sim.win==me){endT=2.4;slow=.25;slowT=1;view.cam.foc=me;S.stop()}if(coach)coachOn(e)}
function ouch(p){combo=0;$('combo').hidden=true;$('hurt').style.setProperty('--p',p);pop($('hurt'),'go')}
let nt=0;function note(t,g){const n=$('note');n.textContent=t;n.style.webkitTextStrokeColor=g?'#1c0a12':'';n.classList.remove('on');void n.offsetWidth;n.classList.add('on');clearTimeout(nt);nt=setTimeout(()=>n.classList.remove('on'),g?1100:2400)}
let hc=0;function hud(f){if(!f&&++hc%3)return;const v=(k,x)=>$(k).style.setProperty('--v',Math.max(0,x).toFixed(3));v('hp',me.hp/me.max);v('mp',me.mp/100);v('bp',me.bp/100);$('hp').classList.toggle('low',me.hp<me.max*.3);$('bc').classList.toggle('no',me.mp<10);$('bb').classList.toggle('no',me.bp<8);$('ba').classList.toggle('now',me.ctr>0);$('st').classList.toggle('run',me.boost>0);
 {const g=$('fog');g.hidden=!me.fog||!me.alive;g.classList.toggle('lo',!!coach);if(me.fog)g.lastChild.textContent=me.seen?'들켰다! 잠깐 기다리세요':me.hide<46?'숨는 중…':'안 보인다! 나가면서 때리면 기습'}
 $('left').hidden=!!coach;$('nl').textContent=sim.f.filter(f=>f.alive).length;const s=STAGE[sim.k];$('tm').textContent=s?`자기장까지 ${Math.max(0,Math.ceil(s-sim.t/TPS))}초`:'';$('ko').textContent=me.ko?`처치 ${me.ko}`:''}
/* ---------- 결과 ---------- */
function result(){const win=sim.win==me,rank=win?1:me.rank;mode='end';$('hud').classList.remove('on');S.music('m_lobby');D.play++;D.ko+=me.ko;if(win)D.n++;const rec=!D.rank||rank<D.rank;if(rec)D.rank=rank;save();
 $('rt').textContent=win?'이겼다!':rank+'등';const who=st.by?NAME[st.by.kind]:'자기장';
 $('rl').textContent=win?'혼자 남았습니다. 다음 판은 상대가 더 세집니다.':!st.by?'자기장에서 피가 다 닳았습니다. 숨는 것은 잠깐만 하세요.':st.parry==0?`${who}에게 쓰러졌습니다. 맞기 직전에 막으면 상대가 비틀거립니다.`:me.bp<8?`${who}에게 쓰러졌습니다. 노란 힘이 바닥나 막지 못했습니다.`:`${who}에게 쓰러졌습니다. 체력이 적을 때는 물러나 서서 회복하세요.`;
 $('rs').innerHTML=[['처치',me.ko],['받아치기',st.parry],['기습',st.amb]].map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('');$('ag').textContent=win?'다음 판':'바로 다시';show('end')}
function show(n){for(const k of['title','end'])$(k).hidden=k!=n}
function title(){mode='title';$('hud').classList.remove('on');$('go').textContent=D.n?`${D.n+1}번째 난투`:'싸우러 가기';$('re').hidden=!D.coach;$('bs').textContent=D.play?`1등 ${D.n}번 · 쓰러뜨린 상대 ${D.ko}명`:'열두 명이 싸워 한 명만 남습니다';show('title');demo()}
function demo(){sim=new Sim;me=sim.add('dokkaebi');cast(3).list.slice(0,7).forEach(k=>sim.add(k));sim.f.forEach((f,i)=>{const a=i/8*TAU;f.x=Math.cos(a)*3.6;f.y=Math.sin(a)*3.4;f.dir=a+3.14;f.bot=new Bot(f,.7)});view.start(sim,me);coach=null}
const hand=()=>{$('gr').textContent=D.left?'조작: 왼손잡이':'조작: 오른손잡이'};$('gr').onclick=()=>{D.left=D.left?0:1;D.off=null;save();hand()};
$('go').onclick=()=>{S.start();begin(!D.coach)};$('re').onclick=()=>{S.start();begin(true)};$('ag').onclick=()=>begin();$('hm').onclick=title;$('skip').onclick=()=>{D.coach=1;save();begin()};$('mu').onclick=()=>{$('mu').textContent=S.toggle()?'소리 켜기':'소리 끄기'};
/* ---------- 시간 ---------- */
function tick(now){requestAnimationFrame(tick);const r=Math.min(.05,(now-last)/1000||0);last=now;if(sim&&!paused)run(r)}
function run(r){
 const play=mode=='fight';if(intro>0&&play){intro-=r;tap.a=tap.b=tap.c=0;view.frame(r,r*.4,1);return}
 if(slowT>0&&(slowT-=r)<=0)slow=1;const dt=r*(play?slow:1);acc+=dt*TPS;let n=0;
 while(acc>=1&&n++<6){acc--;view.snap();const mi={...inp,a:inp.a||tap.a,b:inp.b||tap.b,c:inp.c||tap.c};if(play)tap.a=tap.b=tap.c=0;sim.step(f=>f==me&&play?mi:f.dummy?dummy(f):f.bot?f.bot.step(sim,me):{});const ev=sim.ev;sim.ev=[];for(const e of ev)play?on(e):view.event(e)}
 if(acc>1)acc=0;view.frame(r,dt,Math.min(1,acc));
 if(mode=='title'&&sim.over&&sim.t-sim.over>150)demo();
 if(play){hud();if(comboT>0&&(comboT-=dt)<=0){combo=0;$('combo').hidden=true}if(endT>0&&(endT-=r)<=0)result()}}
window.__g={get sim(){return sim},get me(){return me},get mode(){return mode},get view(){return view},begin,run,D,inp,tap,stop:()=>{paused=1}};
(async()=>{try{view=new View($('cv'));const f=document.fonts.load('40px Bhs','퍽').catch(()=>{});await f;await view.load(['dokkaebi','minion','rogue','warrior','mage'],k=>$('bar').style.setProperty('--v',k))}catch(e){$('ld').firstChild.textContent='불러오지 못했습니다. 새로 고쳐 주세요.';console.error(e);return}
 view.kind('knight').catch(()=>{}); // 셋째 판부터 나오니 뒤에서 받는다
 $('ld').hidden=true;hand();title();last=performance.now();requestAnimationFrame(tick)})();
