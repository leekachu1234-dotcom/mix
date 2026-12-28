// 안내 퀘스트: 한 번에 하나, 할 일 / 까닭 / 보상 / 가는 단추
const QC=k=>S.qc[k]||0,qadd=(k,n=1)=>S.qc[k]=(S.qc[k]||0)+n;
const goTo=(t,f)=>()=>{f&&f();setTab(t)},toStage=s=>()=>{S.wall=0;goStage(Math.min(s,S.max),true);setTab('hero')};
const RN={gold:'골드',pot:'물약',ws:'무기 주문서',as:'갑옷 주문서',star:'별빛 주문서',prot:'수호 부적',pouch:'인형 주머니',shard:'파편',bp:'도면 조각'};
const boss=(c,why,r)=>({n:()=>`${c+1}-10 보스 ${zone(c).b_.n} 잡기`,why,v:()=>[Math.min(10,Math.max(0,S.max-c*10)),10],r,go:toStage(c*10+9)});
const QUEST=[
{n:'몬스터 10마리 잡기',why:'사냥은 저절로 합니다. 잡을수록 골드와 경험치가 쌓여요.',v:()=>[S.kills,10],r:{gold:60},go:goTo('hero')},
{n:'공격 수련 5단계',why:'골드로 공격과 체력을 올려야 다음 칸으로 갑니다.',v:()=>[S.tr.atk,5],r:{pot:20},go:goTo('hero')},
{n:'1-3 도착하기',why:'칸마다 정해진 수를 잡으면 저절로 다음 칸으로 갑니다. 끝 칸에는 보스가 있어요.',v:()=>[S.max+1,3],r:{armor:1},go:toStage(2)},
{n:'갑옷 입기',why:'장비는 주워도 입어야 힘이 됩니다. 장비 칸에서 가장 좋은 것을 입으세요.',v:()=>[S.eq.a?1:0,1],r:{as:1},go:goTo('gear')},
{n:'갑옷 한 번 지르기',why:'갑옷은 +4까지, 무기는 +6까지 안전합니다. 그 위부터는 실패하면 사라질 수 있어요.',v:()=>[QC('fa'),1],r:{pouch:1},go:goTo('forge',()=>{fsub='forge';fs='a'})},
{n:'인형 데리고 다니기',why:'인형은 골드나 경험치를 더 줍니다. 수집 칸에서 주머니를 열고 하나를 고르세요.',v:()=>[S.doll?1:0,1],r:{pot:30},go:goTo('mask',()=>{sub='doll'})},
{n:'변신해 보기',why:'변신하면 그 모습이 되고 공격이 빨라집니다. 첫 카드는 1-4에서 꼭 나와요.',v:()=>[S.mask?1:0,1],r:{pouch:1},go:goTo('mask',()=>{sub='card'})},
boss(0,'보스는 45초 안에 잡아야 합니다. 붉은 원이 보이면 구르기를 누르세요.',{shard:5}),
{n:()=>`${zone(1).m[1].n} 잡으러 가기`,why:'주문서는 정해진 몬스터만 줍니다. 사냥 목표에서 무엇이 어디서 나오는지 볼 수 있어요.',v:()=>[QC('hunt'),1],r:{ws:1},go:goTo('map',()=>{msub='hunt'})},
boss(1,'막히면 뒤 칸에서 힘을 모아도 됩니다. 강해지면 저절로 다시 도전해요.',{as:1}),
{n:'욕심 동굴 들어가기',why:'깊이 갈수록 보물도 위험도 커집니다. 쓰러져도 그 판의 보물만 잃어요.',v:()=>[QC('cave'),1],r:{pouch:1},go:goTo('map',()=>{msub='cave'})},
{n:'등불의 탑 5층까지',why:'한 층에 보스 하나씩 오르는 탑입니다. 오른 만큼 영원히 강해져요.',v:()=>[S.tw,5],r:{ws:1},go:goTo('map',()=>{msub='cave'})},
{n:'주문서 한 장 사기',why:'골드를 모아 살 수도 있습니다. 무기 주문서는 갑옷보다 두 배 비싸요.',v:()=>[QC('buy'),1],r:{prot:1},go:goTo('forge',()=>{fsub='forge'})},
boss(2,'여기서 첫 희귀 무기가 나옵니다. 무기 주문서는 이 검에 쓰세요.',{ws:1}),
{n:'희귀 무기 들기',why:'강화 효과는 희귀 +13%, 영웅 +16.5%로 등급이 높을수록 큽니다.',v:()=>[S.eq.w&&S.eq.w.g>1?1:0,1],r:{ws:1},go:goTo('gear')},
{n:'희귀 무기를 +3까지',why:'+6까지는 실패가 없습니다. 있는 주문서를 마음 놓고 쓰세요.',v:()=>[S.eq.w&&S.eq.w.g>1?S.eq.w.e:0,3],r:{prot:1},go:goTo('forge',()=>{fsub='forge';fs='w'})},
{n:'기술 책 한 권 얻기',why:'정해진 몬스터가 책을 줍니다. 수집 칸의 기술 책에서 어디로 갈지 볼 수 있어요.',v:()=>[Object.keys(S.bk).length,1],r:{as:1,pouch:1},go:goTo('mask',()=>{sub='book'})},
boss(3,'깊은 곳일수록 주문서가 잘 나옵니다.',{pouch:1,shard:10}),
{n:'떠돌이 보스 잡기',why:'켜 두면 25분쯤마다 찾아옵니다. 1분 안에 잡으면 두 주문서와 장비를 줘요.',v:()=>[QC('wb'),1],r:{ws:1,as:1},go:goTo('map',()=>{msub='hunt'})},
boss(4,'이제부터 장비 강화가 필요합니다. 지도에 권장 장비가 적혀 있어요.',{shard:15}),
{n:'52레벨 변신',why:'누구나 받는 큰 변신입니다. 공격 +36%, 속도 +40%예요.',v:()=>[S.lv,52],r:{star:1},go:goTo('hero')},
{n:'희귀 무기를 +6까지',why:'여기가 안전한 끝입니다. 다음부터는 진짜 승부예요.',v:()=>[S.eq.w&&S.eq.w.g>1?S.eq.w.e:0,6],r:{prot:1},go:goTo('forge',()=>{fsub='forge';fs='w'})},
boss(5,'막히면 사냥 목표에서 주문서부터 모으세요.',{ws:2}),
{n:'안전선 넘겨 한 번 지르기',why:'실패하면 사라질 수 있습니다. 수호 부적을 쓰면 사라지지 않고 강화만 내려가요.',v:()=>[QC('risk'),1],r:{prot:2},go:goTo('forge',()=>{fsub='forge'})},
{n:'카드나 인형 합성하기',why:'같은 등급 여분 네 개로 한 단계 위를 노립니다. 정해진 횟수만큼 실패하면 다음은 꼭 성공해요.',v:()=>[QC('fuse'),1],r:{pouch:2},go:goTo('mask',()=>{sub='card'})},
boss(6,'5번 칸은 장비 2배, 9번 칸은 이름난 검 3배입니다.',{star:1}),boss(7,'이름난 검은 정해진 몬스터에게서만 나옵니다.',{ws:2,prot:1}),boss(8,'희귀 +10이나 영웅 +4쯤 필요한 곳입니다.',{ws:2,star:1}),boss(9,'마지막 장입니다. 깨면 더 강한 땅이 이어져요.',{ws:3,star:2})];
// 안내가 끝나면 사냥과 보스 퀘스트가 번갈아 나옵니다
function quest(){const i=S.q;if(i<QUEST.length)return QUEST[i];if((i-QUEST.length)%2)return boss(chOf(S.qb??S.max),'더 깊은 땅으로 갑니다.',{ws:1,shard:10});return{n:'몬스터 1,500마리 잡기',why:'좋아하는 사냥터에서 천천히 모으세요.',v:()=>[S.kills-(S.qk??S.kills),1500],r:{ws:1,as:1},go:goTo('map',()=>{msub='hunt'})}}
const qn=k=>typeof k.n==='function'?k.n():k.n,qr=k=>Object.keys(k.r).map(x=>x==='armor'?'고급 갑옷':`${RN[x]} ${x==='gold'?fmt(k.r[x]):k.r[x]}`).join(' · ');
function claim(){const k=quest(),[a,b]=k.v();if(a<b)return 0;for(const x in k.r)if(x==='armor')S.bag.push(mkItem(0,1,'a'));else S[x]+=k.r[x];S.q++;S.qk=S.kills;S.qb=S.max;return k}
// 칸마다 받는 보상: 다섯째 칸을 처음 깨면 상자
const chestAt=s=>s%10===4?[['as',1],['pouch',1],['bp',8]][chOf(s)%3]:null;
// 떠돌이 보스: 켜 둔 25분마다. 못 잡으면 10분 뒤에 다시
const WB=1500,wbIn=()=>Math.max(0,S.wb-S.pt);
function wander(){if(S.pt<S.wb||S.max<12||isBoss(S.stage)||G.mobs.some(m=>m.big)||G.h.dead>0)return;const s=S.stage,z=zone((chOf(s)+4)%10),H=clamp(ST.dps*32,mobHp(s)*10,mobHp(s)*30);S.wb=S.pt+60;
  G.mobs=G.mobs.slice(0,8);G.mobs.push({x:G.h.x+150,y:G.h.y-30,k:2,d:z.b_,c:chOf(s),hp:H,mx:H,atk:mobAtk(s)*1.4,f:0,at:0,cd:1,face:-1,big:1,ag:1,r:22,v:34,hit:0,left:60});G.shake=.3;log('떠돌이 보스 '+z.b_.n+' 등장! 1분 안에 잡으세요','#ffb35a');tune([196,165,131])}
function wbDie(m){S.wb=S.pt+WB;qadd('wb');const c=m.c,g=[.45,.42,.12,.01][0]>rnd()?1:rnd()<.8?2:3,l=['무기 주문서 1','갑옷 주문서 1'];S.ws++;S.as++;const i=mkItem(c,g);S.bag.push(i);l.push(itemName(i));if(rnd()<.05){S.star++;l.push('별빛 주문서 1')}G.shake=.5;G.slow=.6;big('떠돌이 보스 격파!',l.join(' · '),'#ffb35a',portrait('wb'+m.d.i,m.d),4)}
function wbStep(dt){wander();for(const m of G.mobs)if(m.big&&(m.left-=dt)<=0){m.hp=0;S.wb=S.pt+600;log(m.d.n+' 이(가) 떠났어요. 10분 뒤에 다시 옵니다','#c0adb8')}if(G.mobs.some(m=>m.big&&m.left<=0))G.mobs=G.mobs.filter(m=>!(m.big&&m.left<=0))}
// 죽으면 경험치 5%. 하루 안에 등불지기에게 골드를 내고 되찾기
function xpLoss(){if(S.lv<10)return;const x=Math.min(S.xp,need(S.lv)*.05);if(x<=0)return;S.xp-=x;const now=Date.now();S.lost={x:(S.lost&&now-S.lost.t<864e5?S.lost.x:0)+x,t:now};log('경험치 '+(x/need(S.lv)*100).toFixed(1)+'%를 잃었어요. 수련 칸에서 되찾을 수 있어요','#ff8a78')}
const lostOk=()=>S.lost&&Date.now()-S.lost.t<864e5,lostCost=()=>Math.ceil(mobGold(S.max)*Math.min(400,S.lost.x/need(S.lv)*1200));
function regain(){if(!lostOk())return false;const c=lostCost();if(S.gold<c)return false;S.gold-=c;const x=S.lost.x;S.lost=null;addXp(x);return true}
// 가진 물건 설명: 이름, 짧은 쓰임, 긴 설명, 가는 곳
const ITEM={ws:['무기 주문서','무기를 +1 합니다','무기에 쓰면 +1이 됩니다. +6까지는 실패가 없고, 그 위로는 무기가 사라질 수 있어요. 희귀 이상 무기에 쓰는 걸 추천해요.','forge'],as:['갑옷 주문서','방어구를 +1 합니다','투구, 갑옷, 장갑, 장화, 목걸이에 씁니다. +4까지는 실패가 없어요.','forge'],star:['별빛 주문서','한 번에 +1~+3','아무 장비에나 쓸 수 있는 귀한 주문서입니다. 낮은 강화에서는 한 번에 최대 +3까지 올라요.','forge'],prot:['수호 부적','강화 실패 때 장비를 지킵니다','벼림에서 부적 쓰기를 켜면, 실패해도 장비가 사라지지 않고 강화만 내려갑니다.','forge'],pouch:['인형 주머니','열면 인형이 나옵니다','수집 칸의 인형에서 엽니다. 인형은 골드나 경험치 같은 도움을 줘요.','mask'],bp:['도면 조각','모아서 장비를 만듭니다','벼림 칸의 도면 제작에서 원하는 부위의 장비를 만듭니다.','craft'],shard:['파편','주문서로 바꿉니다','장비가 사라지면 남습니다. 벼림 칸에서 주문서나 부적으로 바꿔요.','forge'],pot:['물약','저절로 마십니다','체력이 절반 아래로 떨어지면 저절로 마십니다. 떨어지면 골드로 저절로 사요.','hero']};
