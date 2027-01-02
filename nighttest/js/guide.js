// 등불지기 할멈: 이야기가 어떻고, 지금 어디쯤이고, 다음에 무엇을 하면 되는지 말해 주는 마을 사람
import {open_,act,S,G,save,X,fm} from './main.js';import {MOB,diff,LAST,zname,LORE} from './data.js';import {live,qs,map,tree} from './rpg.js';import {Q,WHO} from './quest.js';import {CLS} from './cls.js';import {UQ} from './uniq.js';import {REG,EVN} from './world.js';import {SIGN} from './sites.js';import {roadNow} from './road.js';
// 막마다: 이름, 땅, 줄거리, 마칠 때 하는 말
const ACT=[
 {n:'첫째 길 · 늦은 사람들',t:'해가 사라진 뒤 가장 먼저 쓰러진 건 마을을 지키던 사람들이야. 곳간지기 구르타, 이름을 지운 왕 오스릭. 들판을 지나 묘지로, 묘지를 지나 가라앉은 예배당으로 내려가면 그 둘을 차례로 만나게 돼. 길 끝에는 짐승들의 왕 가르둠이 있고.',e:'가르둠이 누웠구나. 숲이 조용해졌어. 그런데 북쪽 고개에서 불빛이 하나 보인단다.'},
 {n:'둘째 길 · 얼어붙은 나라',t:'해가 없으니 땅이 얼었어. 눈 속에서 타는 불은 딱 하나, 예배당 난로였던 볼크라야. 추운 사람들이 그 온기를 찾아가서 아무도 돌아오지 않았지. 눈길을 걸어 그 불을 꺼야 해. 꺼야만 죽은 사람들이 식을 수 있어.',e:'불이 꺼졌어. 재 속에서 금빛이 새더구나. 해는 죽은 게 아니야. 누가 삼킨 거야.'},
 {n:'셋째 길 · 해를 삼킨 것',t:'해를 지키던 용 아슈렐이 해를 삼켰어. 해는 그 배 속에서 아직 타고 있고, 그래서 땅이 녹아 흐르지. 용의 목에는 이름 없는 왕관이 걸려 있다더라. 누가 걸었는지는 나도 들은 이야기뿐이야. 용을 눕히면 해가 잠깐 나온단다. 딱 잠깐.',e:'봤니? 해가 떴었어. 나는 그걸 보려고 여기서 등불을 지켰단다.'},
 {n:'그다음 길 · 공포의 밤',t:'해가 다시 떨어지면 밤은 더 독해져. 이제부터는 셀 수 있는 데까지 세는 거야. 같은 얼굴들이 더 크게 일어나지만, 그만큼 좋은 것도 들고 있더구나.',e:''}];
const ASK=[
 ['밤길에서 어디로 가야 해?','등불이 놓인 길만 따라가렴. 길마다 이름 있는 곳이 셋 있어. 금빛 화살표가 가장 가까운 곳이고, M을 누르면 그 땅이 다 보여. 보랏빛은 굴이란다. 다 못 가도 괜찮아. 시간이 되면 보스는 제 발로 찾아와.'],
 ['그 장소들에는 뭐가 있어?','저주받은 궤는 열고 버티면 좋은 게 나오고, 갇힌 기사는 꺼내 주면 한동안 같이 싸워 줘. 금 간 탑은 밀면 괴물 많은 쪽으로 넘어가니 옆으로 비켜서. 제단 둘은 하나를 고르면 하나가 부서진단다.'],
 ['표지판은 뭐야?','순간이동진 앞에 셋이 서 있어. 고생 하나에 상 하나씩이야. 골라도 되고 그냥 가도 돼. 다섯 밤을 이기면 막의 보스가 가장 아끼던 걸 내놓는단다.'],
 ['왜 하필 천 마리야?','해가 마지막으로 뜬 날 종이 천 번 울렸거든. 그날 죽은 사람이 천 명이야. 밤은 셈이 정확해서, 천을 다시 눕히면 물러나. 천 번째가 누구인지 잘 봐 두렴. 그놈은 금빛으로 일어나니까.'],
 ['왜 죽은 사람이 일어나?','오스릭 왕이 백성 이름을 모두 지웠어. 죽음이 이름을 보고 찾아온다고 믿었거든. 그랬더니 죽음이 길을 잃은 거야. 데려갈 이름이 없으니 아무도 못 데려가지.'],
 ['보스는 어떻게 잡아?','바닥이 붉어지면 나와. 그다음이 네 차례야. 큰 공격을 하고 나면 숨을 고르거든. 머리 위에 별이 돌 때 가장 아프게 들어간단다.'],
 ['강해지려면 뭐부터 해?','기술을 다섯 단계까지 올리고, 아래에 적힌 짝 힘을 하나 가진 채 상자를 열어. 그러면 기술이 진화해. 물건은 감정부터 하고. 저항이 마이너스면 지옥에서는 못 버텨.'],
 ['굴에는 꼭 가야 해?','굴 끝 봉인된 궤에 좋은 게 들어 있어. 지키는 놈부터 눕혀야 열린단다. 마을 부탁 셋이 굴에 걸려 있기도 하고.'],
 ['할멈은 누구야?','등불지기지. 이 불이 꺼지면 너희가 돌아올 데가 없잖니. 이름은… 글쎄, 왕이 지워 버렸지 뭐야.']];
const u3=()=>Math.min(2,S.un),next=()=>{const L=[],sp=(S.lv-1)+(S.bsp||0)-Object.values(S.sp||{}).reduce((a,b)=>a+b,0);if(sp>0)L.push(`기술 점수가 <b>${sp}점</b> 남았어. 길을 나서기 전에 찍고 가렴.`);const un=S.inv.filter(i=>i.un).length;if(un)L.push(`감정 안 한 물건이 <b>${un}개</b> 있네. ${S.sage?'하룬에게 보여 주면 공짜야.':'두루마리로 감정해 봐.'}`);{const L0=REG[u3()][0];L.push(`${zname(0,u3())}에 들어서면 등불 길을 따라가렴. <b>${L0.map(q=>q[1]).join('</b>, <b>')}</b>이 차례로 있어. ${roadNow()}`)}for(const q of live().slice(0,2)){const d=(qs()[q.id]||0)>=q.go.n;L.push(d?`<b>${WHO[q.who]}</b>에게 가 봐. 「${q.n}」 보답을 준비해 뒀더라.`:`「${q.n}」: ${q.do}.`)}const u=Math.min(S.un,2);if(S.un<3)L.push(`길의 끝에는 <b>${MOB[LAST(S.un)].n}</b>이 있어. ${diff(S.un).n} 난이도로 가면 돼.`);else L.push(`이제 <b>${diff(S.un).n}</b>까지 갈 수 있어. 물건 레벨은 ${diff(S.un).il}부터야.`);return L};
export const gmark=()=>(S.gs??=-1)<Math.min(3,S.un)?'!':'';
export function guide(tab='road'){const u=Math.min(3,S.un),seen=S.gs??-1,nw=seen<u;S.gs=u;save();const A=ACT[u],pr=nw&&u>0?ACT[u-1].e:'';
 const body=tab=='who'?`<p class="sayq">길마다 이름 있는 것들이 버티고 있어. 눕히고 온 놈은 내가 사연까지 적어 두마.</p>${[0,1,2].map(a=>`<h3 class="g">${diff(a).n}</h3><div class="who">${UQ.map((q,i)=>[q,i+1]).filter(([q])=>q[3]==a).map(([q,i])=>{const k=S.uq?.[i];return`<div class="${k?'ok':''}"><b>${k?q[0]:'???'}</b><small>${k?`${q[1]} · ${k}번 눕힘`:zname(q[4],a)+'에서 봤다는 사람이 있어'}</small></div>`}).join('')}</div>`).join('')}`:tab=='ask'?`<div class="askl">${ASK.map((q,i)=>`<button class="row" data-q="${i}"><div>${q[0]}</div></button>`).join('')}</div><p class="sayq" id="ans">궁금한 걸 물어보렴. 등불 기름이 남아 있는 동안은 다 말해 줄게.</p>`
  :tab=='now'?`<p class="sayq">${CLS[S.cls].n}, 지금 네가 할 일은 이거야.</p><ol class="nxt">${next().map(t=>`<li>${t}</li>`).join('')}</ol>`
  :`${pr?`<p class="sayq">${pr}</p>`:''}<h3 class="g">${A.n}</h3><p class="sayq">${A.t}</p><div class="road">${[0,1,2].map(i=>`<div class="${i<S.un?'ok':i==S.un?'on':''}"><b>${diff(i).n}</b><small>${zname(0,i)} → ${zname(1,i)} → ${zname(2,i)}</small><i>${i<S.un?'눕힘':i==S.un?'지금 여기':''} ${i<=S.un?MOB[LAST(i)].n.split(' ').pop():'아직 모름'}</i></div>`).join('')}</div><p class="dim">기록 ${S.lo||0} / ${LORE.length}장 · 부탁 ${Q.filter(q=>qs()[q.id]=='done').length} / ${Q.length}</p>`;
 const p=open_('guide',`<div class="pn tk"><h2>등불지기 할멈</h2>${X}<div class="tabs">${[['road','이야기'],['now','다음 할 일'],['who','길 위의 이름'],['ask','물어보기']].map(([k,n])=>`<button class="b s ${k==tab?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>${body}<div class="ro"><button class="b s" data-a="qm">지도와 할 일</button><button class="b s" data-a="sk">기술 찍기</button></div></div>`);
 p.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>guide(b.dataset.t));p.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const a=p.querySelector('#ans');a.textContent=ASK[+b.dataset.q][1];a.scrollIntoView({block:'nearest'});p.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x==b))});act(p,{qm(){map()},sk(){tree()}})}
