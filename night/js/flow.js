// 흐름과 분위기: 마을 사람이 방금 일을 말풍선으로 꺼내고, 대화는 위쪽 띠로 열리고, 굴을 치우면 빛이 든다
import {S,G,me,view,say,save,pane,SN} from './main.js';import {MOB,diff} from './data.js';import {spLeft} from './rpg.js';
const R=Math.random,pick=a=>a[R()*a.length|0],S0=44;
// 대화 창은 화면을 덮지 않는다(마을과 주인공이 그대로 보인다). 탭이 있는 할멈 창은 그대로
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#panel:has(.pn.tk):not(:has(.tabs)){background:linear-gradient(#000a,#0000 62%);place-items:start center}
#panel:has(.pn.tk):not(:has(.tabs)) .pn{width:min(680px,100%);margin-top:max(0px,2vh)}
.bub{position:fixed;left:0;top:0;z-index:2;max-width:min(270px,62vw);pointer-events:none;background:#0a0807e6;border:1px solid #6b5636;color:#e6d9bb;padding:7px 11px;font-size:15px;line-height:1.5;text-align:center;opacity:0;transition:opacity .35s}
.bub.on{opacity:1}.fd{color:#d9a08a;margin:4px 0}`}));
// 방금 있었던 일마다 누가 무슨 말을 하는가
const NEWS={
 die:[['knight','넘어져서 온 사람은 많네. 다시 나간 사람이 적지.'],['smith','찌그러진 데부터 보세. 쇠도 사람도 식기 전에 펴야 해.'],['trader','물건은 다 챙겨 왔구려. 그거면 장사는 계속되오.'],['guide','등불이 켜져 있잖니. 몇 번이고 돌아오면 돼.']],
 win:[['knight','방금 동쪽이 훤했네. 자네가 한 일인가.'],['guide','봤단다. 해가 잠깐 나왔어. 밥 짓는 냄새가 나더구나.'],['trader','오늘은 반값에… 아니, 제값에 팔겠소. 그래도 기분은 좋소.']],
 brute:[['trader','구르타가 누웠다고? 그 사람 외상 줄은 내가 지우리다.'],['knight','곳간 문이 이제야 닫히겠군. 고맙네.']],
 king:[['sage','오스릭이 누웠다지. 내 책에 적을 이름이 하나 늘었소.'],['knight','왕이라고 불러 본 지도 오래됐네. 이제 쉬시겠지.']],
 cave:[['trader','굴 쪽에서 빛이 올라오던데, 댁이 한 거요?'],['guide','땅 밑이 조용해졌구나. 오늘은 아이들이 잠을 자겠어.']],
 uq:[['trader','그 금빛은 뭐요? 팔 생각이 들거든 나부터 부르시오.'],['smith','좋은 물건이군. 함부로 녹이지 말게.']],
 leave:[['guide','일찍 왔구나. 모닥불은 그대로야.']],
 trip:[['guide','밤은 기다려 준단다. 볼일부터 보렴.'],['trader','짐을 비우고 가시오. 빈 가방이 돈이오.']]};
const HAVE=k=>k!='sage'||S.sage;let q=[],cur=null,el=null,t0=0,was='',hint=0,off=0;
const put=(k,t)=>{if(HAVE(k)&&t&&!q.some(x=>x[0]==k))q.push([k,t])};
// 마을에 들어설 때 할 말을 고른다: 방금 일 하나, 쓸모 있는 말 하나
function arrive(){q=[];const n=S.news||'';if(!S.runs){put('guide','북쪽에 푸른 빛 보이니? 그 위에 서면 들판으로 간단다.')}
 const L=(NEWS[n]||[]).filter(x=>HAVE(x[0]));if(L.length)put(...pick(L));if(S.news){S.news='';save()}
 const un=S.inv.filter(i=>i.un).length,sp=spLeft();if(un&&S.sage)put('sage',`모르는 물건이 ${un}개 있구려. 이리 주시오. 공짜요.`);else if(un&&S.idn<1)put('trader','모르는 물건을 들고 다니는구려. 두루마리 하나면 알 수 있소.');
 if(sp>0)put('guide',`찍을 기술 점수가 ${sp}점 남았구나. 나가기 전에 찍고 가렴.`);t0=.9}
// 죽은 자리 곁에 있던 이름 있는 것. 누가 마지막에 때렸는지는 규칙이 알려 주지 않으므로 「곁에 있던 것」이라고만 한다
let last='';
const near=()=>{let b=null,bd=260;for(const m of G.mobs){if(m.al)continue;const d=Math.hypot(m.x-me.x,m.y-me.y)-(m.el>1?200:0);if(d<bd){bd=d;b=m}}return b?b.nm||MOB[b.k]?.n||'':''};
export const fell=w=>w||!last?'':`<p class="fd">쓰러질 때 곁에 있던 것: <b>${String(last).replace(/[<>&"]/g,'')}</b></p>`;
export function on(e){const[k,a,b,c]=e;if(k=='run'){last='';S.news='leave'}else if(k=='fall'&&a===me?.id)last=near();else if(k=='end')S.news=a==2?S.news:a?'win':'die';else if(k=='mid')S.news=c=='king'?'king':'brute';else if(k=='cavewin'){S.news='cave';SN.play('save',0,0,.8,1);setTimeout(()=>SN.play('bell',0,0,.35,1),500);setTimeout(()=>say('굴이 조용해졌습니다. 천장에서 빛이 듭니다','good'),1500)}else if(k=='trip'&&a&&(!S.news||S.news=='leave'))S.news='trip'}
export const found=()=>{S.news='uq'};
export function tick(dt,npc){const town=G.mode=='town',m=town?'town':'run';if(m!=was){was=m;if(town)setTimeout(()=>G.mode=='town'&&arrive(),80);else{q=[];cur=null}}
 if(!el){el=document.createElement('div');el.className='bub';document.body.append(el)}
 if(!town||pane){el.classList.remove('on');return}
 // 첫 판 전에 길을 못 찾으면 다시 알려 준다
 if(!S.runs&&S.ch0&&(hint+=dt)>9){hint=-7;say('푸른 순간이동진 위에 서면 떠납니다','good')}
 if((t0-=dt)<=0){if(cur){cur=null;t0=.6}else if(q.length){cur=q.shift();el.textContent=cur[1];t0=3+cur[1].length*.09}}
 const n=cur&&npc.find(x=>x.k==cur[0]);if(!n){el.classList.remove('on');return}
 const[x,y]=view.P(n.x/S0,2.5,n.y/S0),W=innerWidth,w=el.offsetWidth,h=el.offsetHeight;if(x<20||x>W-20||y<40||y>innerHeight-120){el.classList.remove('on');t0+=dt;if((off+=dt)>1.5){off=0;if(q.length){q.push(cur);cur=null;t0=0}}return}off=0;el.style.transform=`translate(${Math.round(Math.max(8,Math.min(W-w-72,x-w/2)))}px,${Math.round(Math.max(x+w/2>W-230?96:8,Math.min(innerHeight-h-130,y-h-(n.mk?74:24))))}px)`;el.classList.add('on')}
