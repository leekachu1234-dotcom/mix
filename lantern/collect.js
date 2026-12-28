// 변신 카드 · 태엽 인형 · 도감 · 도면 제작. 화면의 확률과 실제 뽑기는 모두 여기 숫자를 씁니다.
const SPEC_OLD={k:'human',n:'꺼지지 않는 자',o:{c:'#2f8a80',helm:'#bff8e8',skin:'#dffff4',eye:'#ff6a8a',w:'sword',wc:'#7bf3d2',cape:'#1f4a60',plume:'#7bf3d2'}};
const CARDS=[];CH.forEach((c,i)=>[...c.m,c.b_].forEach((m,k)=>CARDS.push({id:i+'-'+k,c:i,k,m,n:m.n,g:k===2?(i<4?2:i<8?3:4):(i<4?0:i<7?1:2)})));CARDS.push({id:'10-0',c:'S',k:0,m:SPEC,n:SPEC.n,g:5});
const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const CATK=[.16,.28,.36,.5,.7,1],CSPD=[.14,.28,.4,.55,.75,1],CCOL=[.02,.02,.05,.05,.08,.15];
const cardRate=(c,k)=>{const g=CARD[c%10+'-'+k].g;return k===2?[0,0,.012,.003,.001][g]:[.0016,.0008,.0003][g]};
// 인형: e는 효과 {gold,xp,drop,hp,atk,crit}
const D=(id,n,g,e,p)=>({id,n,g,e,p}),DOLLS=[
 D('a1','단추 쥐',0,{gold:.12},{c:'#a89a8c',ear:'round',tail:1}),D('a2','솜 토끼',0,{xp:.12},{c:'#f0dcd8',ear:'long'}),D('a3','깡통 병정',0,{atk:.05},{c:'#8fa4b4',ear:'hat'}),
 D('b1','종이 부엉이',1,{drop:.08},{c:'#c8a878',ear:'point',wing:1}),D('b2','찻잔 거북',1,{hp:.15},{c:'#7ab08c',ear:'none',shell:1}),D('b3','양초 고양이',1,{atk:.09},{c:'#e8c890',ear:'point',tail:1,flame:1}),
 D('c1','태엽 여우',2,{gold:.2,xp:.2},{c:'#d8793c',ear:'point',tail:1}),D('c2','방울 도마뱀',2,{crit:.05,atk:.08},{c:'#5aa890',ear:'none',spike:1,tail:1}),D('c3','유리 해파리',2,{hp:.28,xp:.1},{c:'#9ab8f0',ear:'none',legs:1}),
 D('d1','은실 사슴',3,{drop:.2,gold:.2},{c:'#c4ccdc',ear:'horn'}),D('d2','벼락 고슴도치',3,{atk:.2,crit:.05},{c:'#7a68b8',ear:'round',spike:1}),
 D('e1','별지도 고래',4,{gold:.45,xp:.45,drop:.25},{c:'#4a68b0',ear:'none',tail:1,star:1}),D('e2','잿불 아기새',4,{atk:.32,crit:.08},{c:'#d8543c',ear:'none',wing:1,flame:1}),
 D('f1','달빛 태엽공',5,{atk:.4,hp:.4,gold:.6,xp:.6,drop:.4},{c:'#f0e4b8',ear:'horn',wing:1,star:1})],DOLL=Object.fromEntries(DOLLS.map(d=>(d.i=DOLLP[d.id],d.n=MN[d.i],[d.id,d])));
const EN={gold:'골드',xp:'경험치',drop:'드랍',hp:'체력',atk:'공격',crit:'치명타'},effText=e=>Object.keys(e).map(k=>`${EN[k]} +${Math.round(e[k]*100)}%`).join(' '),DCOL=[.01,.02,.04,.06,.1,.2],DHIT=[.6,.9,1.4,2.2,3.2,5];
const POUCH=[.8,.17,.027,.0028,.0002],pouchCost=()=>Math.ceil(mobGold(S.max)*700);
// 합성: 여분 4장 → 윗등급. 실패하면 1장 돌려받고, 실패가 쌓이면 확정
const FUSE=[.35,.25,.13,.08,.05],PITY=[6,8,14,20,25];
const bagOf=t=>t==='card'?S.masks:S.dolls,listOf=t=>t==='card'?CARDS:DOLLS,spare=(t,g)=>listOf(t).reduce((a,c)=>a+(c.g===g?Math.max(0,(bagOf(t)[c.id]||0)-1):0),0);
const pick=a=>a[Math.floor(rnd()*a.length)];
function own(t,id){const b=bagOf(t);b[id]=(b[id]||0)+1;return b[id]===1}
function fuse(t,g){if(g>4||spare(t,g)<4)return null;qadd('fuse');const b=bagOf(t),used=[];for(let i=0;i<4;i++){const c=listOf(t).filter(c=>c.g===g).sort((x,y)=>(b[y.id]||0)-(b[x.id]||0))[0];b[c.id]--;used.push(c)}
  const f=S.fail[t],sure=f[g]>=PITY[g],ok=sure||rnd()<FUSE[g];if(ok)f[g]=0;else f[g]++;const c=ok?pick(listOf(t).filter(c=>c.g===g+1)):pick(used);return{ok,sure,c,isNew:own(t,c.id)}}
function openPouch(){if(S.pouch<1)return null;S.pouch--;const g=roll(POUCH),c=pick(DOLLS.filter(d=>d.g===g));return{c,isNew:own('doll',c.id)}}
// 도감: 장마다 일반·고급·희귀 여섯 부위. 줄을 채우면 영구 효과
const DEXB=[['체력 +3%','hp',.03],['공격 +3%','atk',.03],['공격 +6%','atk',.06]],dexKey=i=>i.c%10+'-'+i.g+'-'+i.s,dexRow=(c,g)=>Object.keys(SLOTS).filter(s=>S.dex[c+'-'+g+'-'+s]).length;
let DX={hp:0,atk:0};function dexCalc(){DX={hp:0,atk:0};for(let c=0;c<10;c++)for(let g=0;g<3;g++)if(dexRow(c,g)===6)DX[DEXB[g][1]]+=DEXB[g][2]}
function dexAdd(i){if(i.g>2||S.dex[dexKey(i)])return false;S.dex[dexKey(i)]=1;if(dexRow(i.c%10,i.g)===6){log(`도감 완성! ${CH[i.c%10].n} ${GR[i.g]} · ${DEXB[i.g][0]}`,'#7bf3d2');dexCalc()}return true}
const dexOk=i=>i.g<3&&i.e<5&&!S.dex[dexKey(i)]&&ip(i)<=ip(S.eq[i.s])&&!canMove(i);
function dexAll(){let n=0;S.bag=S.bag.filter(i=>{if(dexOk(i)&&dexAdd(i)){n++;return false}return true});calc();return n}
// 도면 제작: 유일은 만들 수 없습니다
const CRAFT=[[2,40],[3,300],[4,2500]],craftGold=g=>Math.ceil(mobGold(S.max)*[0,0,300,2000,12000][g]);
function craft(slot,g){const n=CRAFT.find(c=>c[0]===g)[1];if(S.bp<n||S.gold<craftGold(g)||S.bag.length>=80)return null;S.bp-=n;S.gold-=craftGold(g);const i=mkItem(Math.max(0,chOf(S.max)-(S.max%10?0:1)),g,slot);S.bag.push(i);return i}
// 인형 그림
const dollSprite=d=>cache['doll'+d.id]||(cache['doll'+d.id]=sprite(26,28,1,P=>{const p=d.p,c=p.c,k='#3a2030';
  if(p.wing){P.e(4,17,4,5,mix(c,'#ffffff',.3));P.e(22,17,4,5,mix(c,'#ffffff',.3))}if(p.tail)P.l(6,22,1,16,3,c);
  if(p.spike)for(let i=0;i<5;i++)P.t([[4+i*4,10],[5+i*4,2+(i%2)*2],[8+i*4,10]],mix(c,'#ffe28a',.45));
  if(p.ear==='round'){P.e(7,7,3.5,3.5,c);P.e(19,7,3.5,3.5,c)}if(p.ear==='long'){P.e(9,5,2.2,5.5,c);P.e(17,5,2.2,5.5,c)}if(p.ear==='point'){P.t([[5,11],[6,2],[12,8]],c);P.t([[14,8],[20,2],[21,11]],c)}
  if(p.ear==='horn'){P.l(9,8,5,1,2,'#e8d8a8');P.l(17,8,21,1,2,'#e8d8a8');P.l(7,4,3,4,1,'#e8d8a8');P.l(19,4,23,4,1,'#e8d8a8')}if(p.ear==='hat'){P.r(7,1,12,7,'#b8404a');P.r(5,7,16,2,'#7c2a34')}
  if(p.legs)for(let i=0;i<4;i++)P.l(7+i*4,20,6+i*4+(i%2)*2,26,2,mix(c,'#ffffff',.25));else{P.e(9,25,3,2,c);P.e(17,25,3,2,c)}
  P.e(13,20,7,6,p.shell?'#e8dcc8':c);P.e(13,13,9,7.5,c);if(p.shell)P.l(20,17,24,20,2,'#e8dcc8');
  P.e(9.5,13.5,1.8,1.8,k,1);P.e(17,13.5,1.8,1.8,k,1);P.r(9,12.5,1,1,'#fff');P.r(16.5,12.5,1,1,'#fff');P.r(12,16,2,1,k);P.r(6,16,2,1,'#f09a90');P.r(18,16,2,1,'#f09a90');P.l(13,18,13,24,1,mix(c,'#1c0f2a',.35));
  if(p.flame){P.e(13,3,2.5,3.5,'#7bf3d2');P.e(13,4,1.2,2,'#ffffff',1)}if(p.star){P.r(7,20,2,2,'#ffe28a');P.r(17,21,2,2,'#ffe28a');P.r(12,8,2,2,'#ffe28a')}
  P.r(21,20,3,1.5,'#d8b04c');P.r(23,18,2,5,'#d8b04c')}));
