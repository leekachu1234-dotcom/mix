// 기술 책: 정해진 몬스터만 줍니다. 같은 책을 모으면 단계가 오릅니다(1, 3, 6, 10, 15권)
const BOOKN=[1,3,6,10,15],BOOK=[
['atk','불씨의 손',0,1,.002,l=>`공격력 +${l*3}%`,'공격력이 오릅니다'],
['heal','피 되찾기',2,1,.0008,l=>`잡을 때마다 체력 ${(l*.6).toFixed(1)}% 회복`,'몬스터를 잡으면 체력이 찹니다'],
['twin','연속 공격',3,0,.0007,l=>`${5+l*3}% 확률로 두 번 때림`,'가끔 한 번에 두 번 때립니다'],
['cd','급소 보기',3,1,.0007,l=>`치명타 피해 +${l*12}%`,'치명타가 더 아파집니다'],
['gold','황금 눈',4,0,.0007,l=>`골드 +${l*6}%`,'골드를 더 줍니다'],
['def','단단한 몸',4,1,.0007,l=>`받는 피해 -${l*4}%`,'덜 아프게 맞습니다'],
['spd','빠른 손',7,1,.0007,l=>`공격 속도 +${l*3}%`,'공격이 빨라집니다'],
['boom','불꽃 터뜨리기',8,0,.0007,l=>`잡을 때 ${10+l*5}% 확률로 폭발`,'죽은 몬스터가 터져 둘레를 때립니다'],
['boss','영혼 가르기',9,1,.0007,l=>`보스에게 주는 피해 +${l*7}%`,'보스를 더 세게 때립니다']].map(([id,n,c,k,p,f,s])=>({id,n,c,k,p,f,s})),BKC=['#ff8a5a','#ff6a7a','#ffd45a','#f5a8c4','#f0cf6a','#a8b8c8','#7bd8ff','#ff9a3a','#c08aff'];
const bkL=id=>{const n=S.bk[id]||0;let l=0;while(l<5&&n>=BOOKN[l])l++;return l},bkIcon=j=>icon('book',BKC[j]);
function bookDrop(c,k,mult,quiet){if(c>=10)c%=10;const j=BOOK.findIndex(b=>b.c===c&&b.k===k);if(j<0)return;const b=BOOK[j],n=S.bk[b.id]||0;if(n>=15)return;const p=b.p*mult;S.mc[b.id]=(S.mc[b.id]||0)+p;if(rnd()>=p&&S.mc[b.id]<3)return;S.mc[b.id]=0;const l0=bkL(b.id);S.bk[b.id]=n+1;const l=bkL(b.id);calc();if(l>l0&&l>=3)news('card',`기술 책 「${b.n}」 ${l}단계!`);if(quiet)return;
  fall(BKC[j],'book',l>l0?4:2,()=>l>l0?big(`「${b.n}」 ${l}단계`,b.f(l),BKC[j],bkIcon(j),l0?3:4):got(bkIcon(j),`「${b.n}」 책 +1`,`${n+1}/${BOOKN[l]}권이면 다음 단계`,BKC[j]))}
// 등불의 탑: 한 층에 보스 하나. 이기면 저절로 다음 층. 깬 층마다 공격과 체력이 영원히 0.5%씩
const TWT=30,twS=f=>f+2,twMob=f=>{const z=zone(Math.floor((f-1)/3)%10);return f%5===0?z.b_:z.m[f%2]},twAdd=()=>1+S.tw*.005,twPow=f=>{const s=twS(f);return mobHp(s)*(f%5===0?13:9)/22*2+mobAtk(s)*2*14*.4};
const twGift=f=>f%20===0?{star:1,pouch:2,ws:1}:f%10===0?{ws:1,pouch:2}:f%5===0?{as:1,shard:5}:f%2?{gold:1}:{gold:1,bp:2};
const twGold=f=>Math.ceil(mobGold(twS(f))*90),twText=f=>{const g=twGift(f);return Object.keys(g).map(k=>k==='gold'?'골드 '+fmt(twGold(f)):`${RN[k]} ${g[k]}`).join(' · ')};
function twStart(){if(S.max<10||S.cls<0)return;const b={s:S.stage,a:S.auto};goStage(S.stage,S.auto);G.tw={f:S.tw+1,t:TWT,b,w:.7,run:0};G.h.hp=ST.hp;setTab('hero')}
function twStep(dt){const t=G.tw;if(!t)return;if(t.w>0){t.w-=dt;if(t.w<=0){const s=twS(t.f),B=t.f%5===0,H=mobHp(s)*(B?13:9);t.t=TWT;G.mobs=[{x:G.h.x+110,y:G.h.y-10,k:2,d:twMob(t.f),c:Math.floor((t.f-1)/3)%10,hp:H,mx:H,atk:mobAtk(s)*(B?2:1.7),f:0,at:0,cd:1,face:-1,boss:1,tow:1,r:22,slam:B?3.5:6,v:40,hit:0}];G.title=1.4}return}
  t.t-=dt;if(t.t<=0)twEnd('시간이 다 됐어요. 다음에 이어서 도전해요')}
function twWin(){const t=G.tw,f=t.f,g=twGift(f);S.tw=f;t.run++;for(const k in g)S[k]+=k==='gold'?twGold(f):g[k];calc();G.h.hp=Math.min(ST.hp,G.h.hp+ST.hp*.35);G.shake=.35;G.slow=.4;log(`탑 ${f}층 돌파! ${twText(f)}`,'#ffe28a');tune([523,659,784]);if(f%10===0){news('boss',`등불의 탑 ${f}층 돌파!`);big(`등불의 탑 ${f}층!`,twText(f),'#ffe28a',icon('scroll','#ffe28a'),4)}t.f++;t.w=1.1;dirty=1}
function twEnd(why){const t=G.tw;if(!t)return;G.tw=null;goStage(t.b.s,t.b.a);log(why,'#ffb35a');if(t.run)modal(`<h2>탑에서 내려왔어요</h2><p>이번에 ${t.run}층을 올라 지금 ${S.tw}층입니다.<br>공격과 체력 +${(S.tw*.5).toFixed(1)}%</p>${q('main','확인','data-a="close"')}`)}
function twView(){const f=S.tw+1,m=twMob(f);if(S.max<10)return head('등불의 탑','1장 보스를 잡으면 열립니다. 한 층에 보스 하나씩, 끝없이 올라가는 탑이에요.');
  return`<h2>등불의 탑 <span class="val">${S.tw}층</span></h2><p class="dim">한 층에 보스 하나, ${TWT}초 안에 잡으면 저절로 다음 층으로 갑니다. 깬 층마다 공격과 체력이 0.5%씩 영원히 올라요. 져도 잃는 것은 없습니다.</p><div class="tower"><img src="${portrait('t'+m.i,m)}" alt=""><div><b>${f}층 ${m.n}</b><span>보상 ${twText(f)}</span><span class="dim">권장 전투력 <b style="color:${ST.pow>=twPow(f)?'#7bf3d2':'#ff9a88'}">${fmt(twPow(f))}</b> · 나 ${fmt(ST.pow)}</span><span class="dim">지금까지 공격과 체력 +${(S.tw*.5).toFixed(1)}%</span></div></div>${q('main full',G.tw?'오르는 중':'탑 오르기','data-a="tower"',G.tw?'disabled':'')}<div class="floors">${[...Array(5)].map((_,i)=>{const n=Math.ceil(f/5)*5+i*5;return`<div><b>${n}층</b><span>${twText(n)}</span></div>`}).join('')}</div>`}
function bookView(){const t=BOOK.reduce((a,b)=>a+bkL(b.id),0);return head(`기술 책 ${t}/${BOOK.length*5}단계`,'책은 정해진 몬스터만 줍니다. 얻는 순간부터 늘 켜져 있고, 같은 책을 모으면 더 세져요. 운이 나빠도 평균의 세 배를 잡기 전에는 꼭 나옵니다.')+BOOK.map((b,j)=>{const l=bkL(b.id),n=S.bk[b.id]||0,z=zone(b.c),m=z.m[b.k],s=b.c*10+(S.max>b.c*10+6?6:0),ok=S.max>=b.c*10;return`<div class="row item bk ${ok||n?'':'off'}">${img('book',BKC[j])}<div class="grow"><b style="color:${mix(BKC[j],'#ffffff',.3)}">「${b.n}」 ${l?l+'단계':''}</b><div class="${l?'val':'dim'}">${l?b.f(l):b.s}</div><div class="dim">${n>=15?'다 모았어요':`${n}/${BOOKN[l]}권 · ${m.n} (${b.c+1}장) ${pct(b.p)}`}</div></div>${n>=15?'':q(S.stage===s&&S.hunt===b.k?'sub on':'sub',S.stage===s&&S.hunt===b.k?'사냥 중':ok?'잡으러 가기':'잠김',`data-a="hunt4" data-v="${b.k}:${s}"`,ok?'':'disabled')}</div>`}).join('')}
