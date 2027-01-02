/* 진행: 첫 화면 → (처음이면) 연습 → 상대 소개 → 싸움 → 결과 */
import {Sim,makeFighter,TPS,GUARD} from './sim.js';import {Bot,foeAt,FOES} from './ai.js';import {View} from './view.js';import * as S from './sound.js';
const $=i=>document.getElementById(i);
let D={n:0,best:0,coach:0,grip:2};try{D={...D,...JSON.parse(localStorage.getItem('nantu1')||'{}')}}catch{}const save=()=>{try{localStorage.setItem('nantu1',JSON.stringify(D))}catch{}};
const view=new View($('cv'));let sim=null,bot=null,foe=null,mode='load',acc=0,last=0,freeze=0,slow=1,slowT=0,inA=0,inB=0,coach=null,st,intro=0,endT=0,paused=0,combo=0,shown=[1,1];
/* ---------- 단추 ---------- */
const ptr=new Map,press=()=>{inA=0;inB=0;for(const v of ptr.values())v=='a'?inA=1:inB=1;if(key.a)inA=1;if(key.b)inB=1;$('ba').classList.toggle('on',!!inA);$('bb').classList.toggle('on',!!inB);if(inA)tapA=1;if(inB)tapB=1},key={a:0,b:0};let tapA=0,tapB=0;
/* 손에 맞춘 단추: 어디를 눌러도 가까운 단추가 눌린다. 단추는 실제로 누른 엄지 자리로 조금씩 옮겨 오고 그 자리를 기억한다.
   쥐는 법 셋: 2 두 손, 1 오른손만, -1 왼손만. 한 손이면 두 단추를 엄지가 그리는 둥근 길 위에 나란히 둔다 */
const at={a:[0,0],b:[0,0]};
function base(k){const W=innerWidth,H=innerHeight,u=Math.min(1,W/390),wide=W>H;if(D.grip==2){const m=Math.min(W*.255,wide?110:150);return[k=='a'?W-m:m,H-(wide?92:H*.215)]}const x=(k=='a'?100:238)*u,y=(wide?[150,80]:[Math.min(250,H*.34),Math.min(150,H*.2)])[k=='a'?0:1];return[D.grip==1?W-x:x,H-y]}
function place(){for(const k of['a','b']){const b=base(k),o=D.off?.[D.grip]?.[k]||[0,0],e=$('b'+k),r=e.offsetWidth/2||70;at[k]=[Math.min(innerWidth-r-6,Math.max(r+6,b[0]+o[0])),Math.min(innerHeight-r-30,Math.max(innerHeight*.5,b[1]+o[1]))];e.style.left=at[k][0]+'px';e.style.top=at[k][1]+'px'}}
function learn(k,x,y){const L=(D.off??={}),g=(L[D.grip]??={}),o=(g[k]??=[0,0]),b=base(k),c=(v,m)=>Math.max(-m,Math.min(m,v)),q=D.grip==2?[60,110]:[34,60];o[0]=c(o[0]+(x-at[k][0])*.22,q[0]);o[1]=c(o[1]+(y-at[k][1])*.22,q[1]);place()}
const near=(x,y)=>D.grip==2?(x<innerWidth/2?'b':'a'):Math.hypot(x-at.a[0],y-at.a[1])<=Math.hypot(x-at.b[0],y-at.b[1])?'a':'b';
addEventListener('resize',()=>place());
$('pad').addEventListener('pointerdown',e=>{e.preventDefault();const k=near(e.clientX,e.clientY);ptr.set(e.pointerId,k);press();if(e.clientY>innerHeight*.45)learn(k,e.clientX,e.clientY)});
$('pad').addEventListener('pointermove',e=>{if(D.grip==2||!ptr.has(e.pointerId))return;const k=near(e.clientX,e.clientY);if(k!=ptr.get(e.pointerId)&&Math.hypot(e.clientX-at[k][0],e.clientY-at[k][1])<$('b'+k).offsetWidth*.42){ptr.set(e.pointerId,k);press()}}); // 한 손은 떼지 않고 밀어서 넘어간다
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(ptr.delete(e.pointerId))press()});addEventListener('blur',()=>{ptr.clear();key.a=key.b=0;press()});
const KA=['KeyJ','KeyL','ArrowRight','Space'],KB=['KeyF','KeyA','ArrowLeft'];for(const[t,v]of[['keydown',1],['keyup',0]])addEventListener(t,e=>{if(e.repeat)return;const k=KA.includes(e.code)?'a':KB.includes(e.code)?'b':0;if(k&&mode=='fight'){e.preventDefault();key[k]=v;press()}else if(k&&!v&&key[k]){key[k]=0;press()}});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- 한 판 ---------- */
function begin(n,withCoach){foe=foeAt(n);const p=makeFighter(-1,{hp:100}),e=makeFighter(1,{hp:foe.hp,tempo:foe.tempo,pow:foe.pow,win:7});sim=new Sim(p,e);bot=new Bot(foe);view.fighters(foe.id);st={start:0,block:0,parry:0,best:0,dmg:0};combo=0;shown=[1,1];acc=freeze=0;slow=1;slowT=0;endT=0;
 $('fn').textContent=foe.name;$('fs').textContent=foe.sub;$('num').textContent=(n+1)+'번째 상대';show('');$('hud').classList.add('on');grip();S.music(n%FOES.length==4?'m_boss':'m_battle');
 coach=withCoach?{i:0,c:0,wait:60}:null;if(coach){p.win=16;tell()}else{$('tip').hidden=true;$('skip').hidden=true}
 mode='fight';intro=withCoach?.6:1.5;if(!withCoach){$('vn').textContent=foe.name;$('vs').classList.remove('go');void $('vs').offsetWidth;$('vs').classList.add('go')}bars()}
const STEP=[['때리기를 톡 톡 톡 누르세요','세 번 이어지면 날아갑니다',1],['막기를 꾹 누르면 막습니다','상대가 때릴 때까지 누르고 계세요',2],['흰 고리가 닫히는 순간 막으세요','번쩍이면 바로 때리기! 그게 반격입니다',1],['막고 있는 상대는 때리기를 꾹','모았다가 떼면 막기를 깹니다',1]];
function tell(){const s=STEP[coach.i];$('tip').hidden=false;$('skip').hidden=false;$('t1').textContent=s[0];$('t2').textContent=s[1]+(s[2]>1?` (${coach.c}/${s[2]})`:'')}
function coachStep(){const[p,e]=sim.f,c=coach;p.g=e.g=0;e.hp=e.max;p.hp=p.max;sim.t=Math.min(sim.t,600);if(c.i==0)return{a:0,b:0};if(c.i==3)return{a:0,b:['idle','blk','bstun'].includes(e.st)?1:0};
 if(e.st!='idle'||p.st=='down'||p.st=='rise'||p.st=='launch'||p.st=='parry'||p.st=='atk')c.wait=c.i==1?50:60;e.tempo=c.i==1?3.2:4;return{a:--c.wait<0&&Math.abs(p.x-e.x)<2?1:0,b:0}}
function coachOn(e){const c=coach,ok=[e.k=='hit'&&e.who==sim.f[0]&&e.mv=='l3',(e.k=='block'||e.k=='parry')&&e.who==sim.f[0],e.k=='hit'&&e.mv=='ct',e.k=='break'&&e.who==sim.f[1]][c.i];if(!ok)return;c.c++;S.play('bell',.5,1.6);if(c.c>=STEP[c.i][2]){c.i++;c.c=0;c.wait=70;if(c.i>=STEP.length){D.coach=1;save();c.done=1;$('t1').textContent='다 배웠습니다!';$('t2').textContent='이제 진짜 싸움입니다';$('skip').hidden=true;setTimeout(()=>mode=='fight'&&coach&&begin(D.n),1700);c.i=0;return}}tell()}
function bars(){const f=sim.f;for(const i of[0,1]){const k=f[i].hp/f[i].max,b=$('h'+i);b.style.setProperty('--v',k);b.classList.toggle('low',k<=.35)}}
/* 사건 → 그림, 소리, 멈춤 */
function on(e){view.event(e,sim);S.event(e,f=>f==sim.f[0]||foe.id!='minion');const me=sim.f[0];
 if(e.k=='hit'){const big=['l3','hv','ct'].includes(e.mv);freeze=e.ko?.26:e.mv=='ct'?.2:e.mv=='hv'?.15:big?.115:.052;if(e.ko||e.mv=='ct'){slow=e.ko?.2:.4;slowT=e.ko?1.15:.3}
  if(e.who==me){combo++;st.best=Math.max(st.best,combo);st.dmg+=e.dmg;$('cb').textContent=combo;const c=$('combo');c.hidden=combo<2;c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}else{combo=0;$('combo').hidden=true;const h=$('hurt');h.style.setProperty('--p',big?1:.55);h.classList.remove('go');void h.offsetWidth;h.classList.add('go')}bars()}
 if(e.k=='parry'){freeze=.13;slow=.3;slowT=.75;if(e.who==me){st.parry++;$('ba').classList.add('now')}}if(e.k=='block'){freeze=.045;if(e.who==me)st.block++}if(e.k=='clash')freeze=.09;if(e.k=='break')freeze=Math.max(freeze,.16);
 if(e.k=='tire')note(e.who==me?'너무 오래 막았다!':'지금 때려!');if(e.k=='ringout'){slow=.28;slowT=.9;bars()}if(e.k=='swing'&&e.who==me){$('ba').classList.remove('now');if(e.mv=='l1')st.start++;if(e.mv=='ct')slowT=.01}
 if(e.k=='warn')note('가장자리가 무너진다!');if(e.k=='over'){endT=2.5;S.stop()}if(coach&&!coach.done)coachOn(e)}
let nt=0;function note(t){$('note').textContent=t;$('note').classList.add('on');clearTimeout(nt);nt=setTimeout(()=>$('note').classList.remove('on'),1900)}
/* ---------- 결과 ---------- */
function result(){const win=sim.win==sim.f[0];mode='end';$('hud').classList.remove('on');S.music('m_lobby');const was=D.n;if(win){D.n++;D.best=Math.max(D.best,D.n)}save();
 $('rt').textContent=win?'이겼다!':'졌다';const nx=foeAt(D.n);
 $('rl').textContent=win?`다음은 ${nx.sub} ${nx.name}`:sim.f[0].koMv==null&&sim.f[0].st=='fall'?`빨간 체력에서 멀리 밀려 떨어졌습니다. 가운데에서 버텨 보세요.`:st.parry==0&&st.start>5?`먼저 때린 것이 ${st.start}번, 받아치기는 0번. ${foe.name}에게 버릇을 읽혔습니다.`:st.start>st.block*3?`먼저 때린 것이 ${st.start}번, 막기는 ${st.block}번. 한 번 막고 때려 보세요.`:`${foe.name}의 체력을 ${Math.round((1-sim.f[1].hp/sim.f[1].max)*100)}% 깎았습니다.`;
 $('rs').innerHTML=[['최대 연타',st.best],['받아치기',st.parry],['걸린 시간',Math.round(sim.ot/TPS||sim.t/TPS)+'초']].map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('');$('ag').textContent=win?'다음 상대':'다시 붙기';show('end');view.winK=win}
function show(n){for(const k of['title','end'])$(k).hidden=k!=n}
const GR={2:'두 손으로 쥐기',1:'오른손만 쓰기','-1':'왼손만 쓰기'};function grip(){document.body.classList.toggle('one',D.grip!=2);$('gr').textContent='조작: '+GR[D.grip];place()}
$('gr').onclick=()=>{D.grip=D.grip==2?1:D.grip==1?-1:2;save();grip()};
function title(){mode='title';$('hud').classList.remove('on');$('go').textContent=D.n?`${D.n+1}번째 상대와 붙기`:'싸우러 가기';$('re').hidden=!D.coach;$('bs').textContent=D.best?`지금까지 이긴 상대 ${D.best}명`:'';show('title')}
$('go').onclick=()=>{S.start();begin(D.n,!D.coach)};$('re').onclick=()=>{S.start();begin(0,true)};$('ag').onclick=()=>begin(D.n);$('hm').onclick=title;$('skip').onclick=()=>{D.coach=1;save();begin(D.n)};
$('mu').onclick=()=>{const m=S.toggle();$('mu').textContent=m?'소리 켜기':'소리 끄기'};
/* ---------- 시간 ---------- */
function tick(now){requestAnimationFrame(tick);const r=Math.min(.05,(now-last)/1000||0);last=now;if(!sim||paused)return;run(r)}
function run(r){
 if(mode=='title'||mode=='end'){view.frame(r,r,0,sim);return}
 let dt=0;if(slowT>0&&(slowT-=r)<=0)slow=1;if(freeze>0)freeze-=r;else dt=r*slow;
 if(intro>0){intro-=r;tapA=tapB=0;view.frame(r,dt,0,sim);return}
 acc+=dt*TPS;let n=0;while(acc>=1&&freeze<=0&&n++<6){acc--;const a={a:inA||tapA,b:inB||tapB};tapA=tapB=0;sim.step(a,coach&&!coach.done?coachStep():coach?{a:0,b:0}:bot.step(sim,sim.f[1],sim.f[0]));const ev=sim.ev;sim.ev=[];for(const e of ev)on(e);if(sim.f[0].st!='parry')$('ba').classList.remove('now');if(freeze>0)acc=0;if(sim.f[1].st=='idle'&&combo&&sim.f[1].t>20){combo=0;$('combo').hidden=true}}
 view.frame(r,dt,freeze>0?0:Math.min(1,acc),sim);
 $('bb').style.setProperty('--g',sim.f[0].g/GUARD);if(endT>0&&mode=='fight'&&(endT-=r)<=0)result()}
window.__g={get sim(){return sim},get mode(){return mode},begin,run,view,D,hold:(a,b)=>{inA=a;inB=b},stop:()=>{paused=1}};
(async()=>{try{await Promise.all([view.load(k=>$('bar').style.setProperty('--v',k)),document.fonts.load('40px Bhs','퍽')])}catch(e){$('ld').firstChild.textContent='불러오지 못했습니다. 새로 고쳐 주세요.';console.error(e);return}
 foe=foeAt(D.n);sim=new Sim(makeFighter(-1),makeFighter(1));view.fighters(foe.id);$('ld').hidden=true;title();grip();last=performance.now();requestAnimationFrame(tick)})();
