import {RAIDS,MODS} from './raid.js';
import {START,SHOPONLY,SUPCOST,SUPLV,EVO,ownSup,U,SUP,GEMS,GG,RELICS,RUNES,TRAITS,runeVal} from './data.js';
import {LVC,RLC,BRK_RATE,brkStone,brkSilver,RUNE_LV,ACCXP,CLEAR,GIANT,SPEC,TRAIT} from './tables.js';
export {GEMS,SPEC};
Object.assign(TRAITS,{exp:['계정 경험치','+','%'],silver:['은화 보상','+','%']});for(const k in RELICS)RELICS[k].max=32;
/* 성장과 저장. 숫자의 근거는 GROWTH.md */
const KEY='danjjak1',NOLIB=['mole','jelly','hedge'],RK=Object.keys(RELICS),RN=Object.keys(RUNES),MODE=['normal','hard','hell','abyss','deepsea'];
const D=()=>({v:7,dia:1500,tickets:30,jelly:5,royal:0,lib:300,silver:1500,gstone:300,powder:0,best:{normal:0,hard:0,hell:0,abyss:0,deepsea:0},units:Object.fromEntries(Object.keys(U).map(i=>[i,{lv:1,cards:0}])),own:{},libs:Object.fromEntries(SUP.filter(i=>!NOLIB.includes(i)).map(i=>[i,0])),fail:{},rfail:{},ssPity:0,royPity:0,sssFail:0,gems:[],equip:{},uid:1,tut:0,set:{},runs:0,relics:Object.fromEntries(RK.map(k=>[k,1])),rcards:Object.fromEntries(RK.map(k=>[k,0])),rst:{c:0,x:0},runes:Object.fromEntries(RN.map(k=>[k,0])),traits:[null,null,null,null,null],acc:{lv:1,xp:0},daily:null,hist:[]});
export const M=D();
const god=id=>U[id].g>4;
/** 초마신과 마신은 마신석을 다 같이 나눠 써요. 화면은 예전처럼 units[id].cards 로 읽습니다 */
const wire=()=>{for(const id in M.units)if(U[id]&&god(id))Object.defineProperty(M.units[id],'cards',{configurable:true,enumerable:false,get:()=>own(id)?M.gstone:0,set:v=>{M.gstone=v}})};
/** 만난 적이 있는가: 뽑았거나, 전투에서 만났거나, 이미 키웠거나 */
export const own=id=>U[id].g==6?ownSup(M,id):!!(U[id].g<5||M.own[id]||M.units[id].lv>1||M.set.met?.[id]);
const num=(o,k,d=0)=>{if(!Number.isFinite(o[k])||o[k]<0)o[k]=d};
const isOwnR=k=>U[k]?.g>4,pool=k=>isOwnR(k)?'x':'c';
function migrate(s){const v=s.v||1;
 if(v<2){M.tickets+=30;M.silver+=500;M.lib+=300;M.gift=1}
 if(v<3){try{localStorage.setItem(KEY+'_old',JSON.stringify(s))}catch{}
  M.gstone=300;M.silver=M.silver*5+1500;M.xpOld=1;
  for(const id in U){const u=M.units[id],n=u.cards||0;if(god(id)){if(n||u.lv>1)M.own[id]=1;M.gstone+=n*30}else u.cards=n*10}
  for(const id in M.libs){const l=M.libs[id];if(l>0){M.own[id]=1;M.units[id].lv=Math.max(M.units[id].lv,l>10?16:11)}}
  for(const k of RK){const n=(M.rcards[k]||0)*3;if(M.relics[k]>=11){M.rst[pool(k)]+=n;M.rcards[k]=0}else M.rcards[k]=n}
  const o=80+M.acc.lv*40;M.acc.xp=Math.floor(Math.min(.99,(M.acc.xp||0)/o)*accNeed());delete M.xpOld}
 // v5: 초마신은 산 것만. 예전에 뽑았거나 키운 것은 레벨과 해방을 그대로 두고 잠근다
 if(v==5)M.own.peng=1;
 if(v<5){for(const id of SUP)delete M.own[id];M.dia=Math.max(3000,M.dia||0);M.set.diaNews=1}
 if(v<7&&(M.runs||M.tut)){M.own.fox=1;M.set.pick=1}
 M.v=7}
export const accNeed=()=>ACCXP[Math.min(ACCXP.length,M.acc.lv)-1];
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s=='object'){for(const k in s){const a=M[k],b=s[k];if(Array.isArray(a)){if(Array.isArray(b))M[k]=b}else if(a&&typeof a=='object'){if(b&&typeof b=='object')M[k]={...a,...b}}else M[k]=b}
 for(const id in U)M.units[id]={lv:1,cards:0,...M.units[id]};
 for(const k of['dia','tickets','jelly','royal','lib','silver','gstone','powder','ssPity','royPity','sssFail','runs'])num(M,k);num(M,'uid',Math.max(0,...M.gems.map(g=>g?.uid||0))+1);
 while(M.traits.length<5)M.traits.push(null);migrate(s)}}catch(e){try{console.error('저장을 읽지 못했어요',e)}catch{}}
wire();
let held=0;
/* 저장 옮기기: 다른 주소에서 하던 계정을 글자로 싸서 가져온다 */
export const saveOut=()=>'DJ1.'+btoa(unescape(encodeURIComponent(JSON.stringify(M))));
export const saveIn=t=>{try{t=String(t).replace(/\s+/g,'');if(!t.startsWith('DJ1.'))return false;const s=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));if(!s||typeof s!='object'||!s.units||!s.acc||!(s.v>=1))return false;localStorage.setItem(KEY+'_bak',JSON.stringify(M));localStorage.setItem(KEY,JSON.stringify(s));held=1;return true}catch{return false}};
export const save=()=>{if(held)return;try{localStorage.setItem(KEY,JSON.stringify(M))}catch{}};
export const reset=()=>{const d=D();for(const k in M)delete M[k];Object.assign(M,d);wire();save()};
export const CUR={dia:['다이아','새 초마신을 사요. 하나에 3,000개','한 판이 끝날 때마다, 처음 클리어, 하루 미션'],coin:['골드','판 안에서 친구를 소환하고 슬라임을 불러요','적 처치, 미션, 현상금, 웨이브 보너스'],stone:['마석','판 안에서 강화, 교체, 초월에 써요','채굴 슬라임, 미션, 보스, 현상금'],gstone:['마신석','마신과 초마신의 레벨을 올려요. 모두가 나눠 써요','한 판이 끝날 때마다, 이미 만난 마신을 또 뽑을 때 30개, 하루 미션'],ticket:['마신 뽑기권','친구를 뽑아요. 만난 마신이 또 나오면 마신석이 돼요','한 판이 끝날 때마다, 하루 미션, 처음 클리어'],lib:['해방석','레벨 11부터 초마신을 해방해 새 기술을 열어요','한 판이 끝날 때마다, 거인 처치, 하루 미션'],jelly:['보석 젤리','보석을 뽑아 해방한 초마신에게 끼워요','어려움부터 클리어, 하루 미션'],royal:['로열 젤리','A등급 이상 보석만 나와요','심해 클리어'],silver:['은화','레벨, 유물, 룬, 특성에 써요','한 판이 끝날 때마다, 하루 미션'],powder:['마법 가루','특성을 S등급 이상으로 다시 뽑아요','지옥부터 클리어, 하루 미션'],pearl:['진주','심해에서 힘이나 숨을 사요','심해 보스 처치']};
const w=a=>{let r=Math.random()*a.reduce((s,x)=>s+x[1],0);for(const x of a)if((r-=x[1])<0)return x[0];return a[0][0]},pick=a=>a[Math.random()*a.length|0];
/* 뽑기와 레벨 */
export const UNIT_RATE=[[1,40],[2,28],[3,16],[4,9],[5,4.5],[6,2.5]],BOX={1:35,2:20,3:12,4:8},DUP=30;            // 뽑기 확률(%), 한 번에 나오는 카드, 또 나온 마신의 마신석
export const GEM_RATE=[['C',60],['B',30],['A',9],['S',.9],['SS',.1]],ROYAL_RATE=[['A',90],['S',9],['SS',1]],MERGE_RATE={C:70,B:50,A:30,S:25,SS:20,SSS:100};
export const LIB_RATE=[50,40,30,20,15,15,10,10,5,5,100,40,30,20,15,15,10,10,5,5];
export const lvMax=id=>god(id)?21:25;
const lvc=id=>LVC[god(id)?5:U[id].g];
export const need=id=>lvc(id)[0][M.units[id].lv-1]??Infinity;
/** 레벨 한 칸에 드는 것 */
export const levelCost=id=>{const u=M.units[id],n=need(id);return{lv:u.lv,max:lvMax(id),need:n,have:u.cards,kind:god(id)?'gstone':'card',silver:lvc(id)[1][u.lv-1]??0,own:own(id)}};
/** 초마신 사기: 앞 마신이 레벨 3이면 다이아 3,000 */
export const buyInfo=id=>{const par=Object.keys(EVO).find(k=>EVO[k].includes(id));return{price:SUPCOST,parent:par,needLv:SUPLV,lock:M.units[par].lv<SUPLV,draw:!SHOPONLY.includes(id),ok:M.units[par].lv>=SUPLV&&M.dia>=SUPCOST}};
export const buySup=id=>{const b=buyInfo(id);if(U[id].g!=6||own(id))return{err:'이미 가진 친구예요'};if(b.lock)return{err:`${U[b.parent].name} 레벨 ${b.needLv}이 먼저예요`};if(M.dia<b.price)return{err:`다이아가 ${(b.price-M.dia).toLocaleString()}개 모자라요`};M.dia-=b.price;M.own[id]=1;track('grow');save();return{ok:true}};
export const canUp=id=>{const c=levelCost(id);return c.lv<c.max&&c.own&&c.have>=c.need&&M.silver>=c.silver};
export const levelUp=id=>{const u=M.units[id],c=levelCost(id);if(c.lv>=c.max)return{err:'최고 레벨이에요'};if(!c.own)return{err:'뽑기나 전투에서 먼저 만나야 해요'};if(c.have<c.need)return{err:c.kind=='card'?`카드가 ${c.need-c.have}장 더 있어야 해요`:`마신석이 ${(c.need-c.have).toLocaleString()}개 모자라요`};if(M.silver<c.silver)return{err:`은화가 ${(c.silver-M.silver).toLocaleString()}개 모자라요`};u.cards-=c.need;M.silver-=c.silver;u.lv++;track('grow');save();return{ok:true,lv:u.lv}};
/** 한꺼번에 올리기는 카드로 크는 친구만. 마신석은 누구에게 쓸지 직접 골라요 */
const low=()=>Object.keys(M.units).filter(i=>U[i]&&!god(i));
export const levelAll=()=>{let n=0;const ids=[];for(let go=1;go;){go=0;for(const id of low().sort((a,b)=>M.units[a].lv-M.units[b].lv))if(canUp(id)&&levelUp(id).ok){n++;go=1;ids.includes(id)||ids.push(id)}}return n?{ok:true,n,ids}:{err:'올릴 수 있는 친구가 없어요'}};
export const canLevel=()=>low().filter(canUp).length;
export const pullUnits=n=>{if(M.tickets<n)return{err:`뽑기권이 ${n-M.tickets}장 모자라요`};M.tickets-=n;const o=[];for(let i=0;i<n;i++){let g=w(UNIT_RATE);if(n>=10&&i==n-1&&!o.some(x=>U[x.id].g>4))g=5;
 const id=pick(Object.keys(U).filter(k=>U[k].g==g&&!SHOPONLY.includes(k)));if(g>4){const isNew=g==6?!own(id):!M.own[id]&&M.units[id].lv==1;M.own[id]=1;const c=isNew?0:DUP;M.gstone+=c;o.push({id,isNew,cards:c})}
 else{const u=M.units[id],isNew=u.lv==1&&!u.cards;u.cards+=BOX[g];o.push({id,isNew,cards:BOX[g]})}}track('pull',n);save();return o};
/* 보석 */
const gem=g=>{const k=pick(Object.keys(GEMS).filter(k=>GEMS[k].vals[g])),o={uid:M.uid++,k,g};M.gems.push(o);return o};
export const pullGems=n=>{if(M.jelly<n)return{err:`젤리가 ${n-M.jelly}개 모자라요`};M.jelly-=n;const o=[];for(let i=0;i<n;i++){let g=w(GEM_RATE);if(++M.ssPity>=100)g='SS';if(g=='SS')M.ssPity=0;o.push(gem(g))}save();return o};
export const pullRoyal=n=>{if(M.royal<n)return{err:`로열 젤리가 ${n-M.royal}개 모자라요`};M.royal-=n;const o=[];for(let i=0;i<n;i++){let g=w(ROYAL_RATE);if(++M.royPity>=100)g='SS';if(g=='SS')M.royPity=0;o.push(gem(g))}save();return o};
const fuse=(ids,g)=>{const sure=g=='SSS'||g=='SS'&&M.sssFail>=4,ok=sure||Math.random()*100<MERGE_RATE[g];if(g=='SS')M.sssFail=ok?0:M.sssFail+1;const I=new Set(ids);M.gems=M.gems.filter(x=>!I.has(x.uid));for(const s in M.equip)M.equip[s]=M.equip[s].map(x=>I.has(x)?null:x);return{ok,gem:gem(ok&&g!='SSS'?GG[GG.indexOf(g)+1]:g)}};
export const mergeGems=ids=>{const a=ids.map(i=>M.gems.find(g=>g.uid==i));if(a.length!=3||a.some(x=>!x)||new Set(ids).size<3)return{err:'보석 세 개를 골라 주세요'};const g=a[0].g;if(a.some(x=>x.g!=g))return{err:'같은 등급끼리만 합칠 수 있어요'};const r=fuse(ids,g);save();return r};
/** 끼우지 않은 보석을 정한 등급까지 모두 합치기. upto 등급은 재료로 쓰지 않아요 */
export const mergeAll=(upto='S')=>{const on=new Set(Object.values(M.equip).flat().filter(Boolean)),made={};let n=0;for(const g of GG.slice(0,Math.max(0,Math.min(5,GG.indexOf(upto)))))for(;;){const a=M.gems.filter(x=>x.g==g&&!on.has(x.uid));if(a.length<3)break;const r=fuse(a.slice(0,3).map(x=>x.uid),g);n++;if(r.ok)made[r.gem.g]=(made[r.gem.g]||0)+1}if(!n)return{err:'합칠 보석이 없어요'};save();return{ok:true,n,made}};
/** 확정 SSS 게이지: 네 칸이 차면 다음 SS 합치기는 꼭 성공 */
export const gemGauge=()=>({n:Math.min(4,M.sssFail),max:4,sure:M.sssFail>=4,rate:M.sssFail>=4?100:MERGE_RATE.SS,pity:100-M.ssPity,royalPity:100-M.royPity});
/* 해방: 레벨 11부터 10단계, 레벨 16부터 20단계 */
const libLock=id=>{const l=M.libs[id],lv=M.units[id].lv;return l>=20?'':l<10?lv<11?'레벨 11에 열려요':'':lv<16?'레벨 16에 열려요':''};
export const libInfo=id=>{const lv=M.libs[id];if(lv===undefined)return{err:'이 친구는 해방이 없어요'};const f=Math.min(5,M.fail[id]||0),b=LIB_RATE[lv],first=lv==0&&!M.fail['o_'+id];return{lv,max:20,rate:lv>=20?0:first?100:Math.min(100,b+f),bonus:f,cost:first?300:lv==10?500:lv>10?50:30,lock:libLock(id)}};
export const canLib=id=>{const i=libInfo(id);return!i.err&&i.lv<20&&!i.lock&&M.lib>=i.cost};
export const libTry=id=>{const i=libInfo(id);if(i.err)return i;if(i.lv>=20)return{err:'끝까지 해방했어요'};if(i.lock)return{err:i.lv<10?'레벨 11이 되면 해방할 수 있어요':'레벨 16이 되면 더 해방할 수 있어요'};if(M.lib<i.cost)return{err:`해방석이 ${i.cost-M.lib}개 모자라요`};M.lib-=i.cost;let ok;if(i.lv==0&&!M.fail['o_'+id]){M.fail['o_'+id]=1;ok=true}else ok=Math.random()*100<i.rate;if(ok){M.libs[id]++;M.fail[id]=0}else M.fail[id]=(M.fail[id]||0)+1;track('grow');save();return{ok,from:i.lv,to:M.libs[id],rate:i.rate}};
export const slotOpen=(id,s)=>(M.libs[id]||0)>=[3,20,10][s];
export const equip=(id,s,uid)=>{const e=M.equip[id]=M.equip[id]||[null,null,null];if(uid){if(!slotOpen(id,s))return{err:`해방 ${[3,20,10][s]}단계에 열려요`};const g=M.gems.find(x=>x.uid==uid);if(!g)return{err:'보석이 없어요'};if(!!GEMS[g.k].special!=(s==2))return{err:s==2?'특수 보석만 끼울 수 있어요':'일반 보석만 끼울 수 있어요'};if(e.some((x,i)=>i!=s&&M.gems.find(q=>q.uid==x)?.k==g.k))return{err:'같은 보석은 하나만 끼울 수 있어요'};for(const k in M.equip)M.equip[k]=M.equip[k].map(x=>x==uid?null:x);M.equip[id][s]=uid}else e[s]=null;save();return{ok:true}};
/* 유물: 은화로 조각을 뽑아 11단계까지, 그 뒤로는 돌파석으로 돌파 21번. 11단계가 된 유물의 조각은 돌파석이 됩니다 */
export const RELIC_PULL=100,RELIC_RATE=[['모두에게',50],['마신',25],['초마신',25]],PIECE=[[2,60],[3,30],[8,10]],RMAX=32;
export const relicInfo=id=>{const lv=M.relics[id]||1,R=RELICS[id],b=lv-11,f=Math.min(5,M.rfail[id]||0);return{id,lv,max:RMAX,name:R.name,own:R.own,desc:R.desc(lv),next:lv<RMAX?(lv<11?R.desc(lv+1):R.brk(lv+1)):null,brk:lv>11?R.brk(lv):null,brk0:R.brk(12),need:lv>=RMAX?Infinity:b<0?RLC[0][lv-1]:brkStone(b),cards:b<0?M.rcards[id]||0:M.rst[pool(id)],cost:lv>=RMAX?0:b<0?RLC[1][lv-1]:brkSilver(b),rate:b<0?100:lv>=RMAX?0:Math.min(100,BRK_RATE[b]+f),stone:b>=0}};
export const relicUp=id=>{const i=relicInfo(id);if(i.lv>=RMAX)return{err:'끝까지 돌파했어요'};if(i.cards<i.need)return{err:`${i.stone?'돌파석이':'조각이'} ${i.need-i.cards}개 더 있어야 해요`};if(M.silver<i.cost)return{err:`은화가 ${(i.cost-M.silver).toLocaleString()}개 모자라요`};M.silver-=i.cost;track('grow');
 if(i.stone){if(Math.random()*100>=i.rate){M.rfail[id]=(M.rfail[id]||0)+1;save();return{err:`돌파 실패! 돌파석은 그대로예요. 다음 확률 ${relicInfo(id).rate}%`,fail:true,rate:i.rate}}M.rst[pool(id)]-=i.need;M.rfail[id]=0}else{M.rcards[id]-=i.need;if(i.lv==10){M.rst[pool(id)]+=M.rcards[id];M.rcards[id]=0}}
 M.relics[id]=i.lv+1;save();return{ok:true,lv:i.lv+1,brk:i.lv==11}};
export const canRelic=()=>RK.filter(k=>{const i=relicInfo(k);return i.lv<RMAX&&i.cards>=i.need&&M.silver>=i.cost}).length;
const RT={c:RK.filter(k=>!isOwnR(k)),d:RK.filter(k=>U[k]?.g==5),s:RK.filter(k=>U[k]?.g==6)},addR=(id,n)=>{if((M.relics[id]||1)>=11)M.rst[pool(id)]+=n;else M.rcards[id]=(M.rcards[id]||0)+n};
export const pullRelics=n=>{const c=RELIC_PULL*n;if(M.silver<c)return{err:`은화가 ${(c-M.silver).toLocaleString()}개 모자라요`};M.silver-=c;const o=[];for(let i=0;i<n;i++){const id=pick(RT[w([['c',50],['d',25],['s',25]])]),cards=w(PIECE);addR(id,cards);o.push({id,cards})}track('relic',n);save();return o};
export const runeInfo=k=>{const lv=M.runes[k]||0,R=RUNES[k];return{lv,max:11,name:R[0],desc:R[1].replace('{0}',runeVal(k,Math.max(1,lv))),next:lv<11?R[1].replace('{0}',runeVal(k,lv+1)):null,cost:lv?1000*lv:500,lock:!lv&&M.acc.lv<RUNE_LV[k]?`계정 레벨 ${RUNE_LV[k]}에 열려요`:''}};
export const canRune=k=>{const i=runeInfo(k);return i.lv<11&&!i.lock&&M.silver>=i.cost};
export const runeUp=k=>{const i=runeInfo(k);if(i.lv>=11)return{err:'끝까지 새겼어요'};if(i.lock)return{err:i.lock};if(M.silver<i.cost)return{err:`은화가 ${(i.cost-M.silver).toLocaleString()}개 모자라요`};M.silver-=i.cost;M.runes[k]=i.lv+1;track('grow');save();return{ok:true,lv:i.lv+1}};
/* 특성: 다섯 칸, 돌릴 때마다 새로. 묶어 둔 칸은 그대로. 값은 등급 범위 안에서 무작위 */
export const TRAIT_RATE=[['C',50],['B',30],['A',15],['S',4],['SS',1]],TRAIT_ADV=[['S',90],['SS',10]],TRAIT_LV=[1,3,6,10,15],traitOpen=i=>M.acc.lv>=TRAIT_LV[i];
export const traitText=t=>t?`${TRAITS[t.k][0]} ${TRAITS[t.k][1]}${t.val}${TRAITS[t.k][2]}`:'비어 있어요';
const locks=()=>M.traits.filter(t=>t?.lock).length,free=()=>[0,1,2,3,4].filter(i=>traitOpen(i)&&!M.traits[i]?.lock);
export const traitCost=()=>500*2**locks(),traitPowder=()=>20*(1+locks());
export const traitLock=i=>{const t=M.traits[i];if(!t)return{err:'빈칸이에요'};if(!t.lock&&locks()>=4)return{err:'네 칸까지만 묶을 수 있어요'};t.lock=!t.lock;save();return{ok:true,lock:t.lock}};
const roll=(i,rate)=>{const grade=w(rate),has=M.traits.filter((t,j)=>t&&j!=i).map(t=>t.k),L=Object.keys(TRAITS).filter(k=>TRAIT[k]?.[grade]&&(TRAIT[k].C||!has.includes(k))),k=pick(L),[a,b]=TRAIT[k][grade],v=a+(Math.random()*(b-a+1)|0);M.traits[i]={k,grade,val:k=='start-stone'?v*10:v}};
export const traitRoll=()=>{const c=traitCost(),F=free();if(!F.length)return{err:'돌릴 칸이 없어요'};if(M.silver<c)return{err:`은화가 ${(c-M.silver).toLocaleString()}개 모자라요`};M.silver-=c;for(const i of F)M.traits[i]=null;for(const i of F)roll(i,TRAIT_RATE);track('grow');save();return{ok:true,slots:F}};
/** 고급 돌리기: 마법 가루로. 묶지 않은 칸 하나는 꼭 S등급 이상 */
export const traitRollAdv=()=>{const c=traitPowder(),F=free();if(!F.length)return{err:'돌릴 칸이 없어요'};if(M.powder<c)return{err:`마법 가루가 ${c-M.powder}개 모자라요`};M.powder-=c;for(const i of F)M.traits[i]=null;const s=pick(F);roll(s,TRAIT_ADV);for(const i of F)if(i!=s)roll(i,TRAIT_RATE);track('grow');save();return{ok:true,slots:F,sure:s}};
const trv=k=>M.traits.reduce((a,t)=>a+(t?.k==k?t.val:0),0);
/* 힘과 난이도 */
export const REC={normal:0,hard:460,hell:1250,abyss:2600,deepsea:4600};
export const power=id=>{if(id){const l=M.units[id]?.lv||1,L=M.libs[id]||0,R=M.relics[id]||0;return Math.round(U[id].g*U[id].g*(4+l*2)+L*28+R*4+(M.equip[id]||[]).reduce((a,x)=>{const q=M.gems.find(z=>z.uid==x);return a+(q?[10,18,30,48,75,110][GG.indexOf(q.g)]:0)},0))}
 let p=0;for(const k in M.units)if(U[k])p+=(M.units[k].lv-1)*[0,1,1.5,2,3,5,7][U[k].g];const best=Object.entries(M.libs).sort((a,b)=>b[1]-a[1]).slice(0,8);for(const[,l]of best)p+=l*9;for(const k in M.relics)p+=(M.relics[k]-1)*3;for(const k in M.runes)p+=M.runes[k]*6;for(const t of M.traits)if(t)p+=[5,10,18,30,45][GG.indexOf(t.grade)];for(const k in M.equip)for(const x of M.equip[k]){const q=M.gems.find(z=>z.uid==x);if(q)p+=[6,10,16,26,40,60][GG.indexOf(q.g)]}return Math.round(p)};
const PREV={hard:'normal',hell:'hard',abyss:'hell',deepsea:'abyss'},MN={normal:'보통',hard:'어려움',hell:'지옥',abyss:'심연',deepsea:'심해'};
export const modeOpen=m=>RP[m]?(M.best[RP[m][0]]||0)>=RP[m][1]:!PREV[m]||(M.best[PREV[m]]||0)>=60,modeLock=m=>modeOpen(m)?'':RP[m]?(m=='raid1'?'보통 40웨이브 달성':`${RN1[RP[m][0]]} 이기기`):`${MN[PREV[m]]} 60웨이브 달성`;
/** 난이도별 권장 성장 확인표. 막지는 않고 알려 주기만 해요 */
export const modeSpec=m=>{const s=SPEC[m]||{},R=[],S=Object.keys(U).filter(k=>U[k].g==6),gi=(id,g)=>(M.equip[id]||[]).filter(x=>{const q=M.gems.find(z=>z.uid==x);return q&&GG.indexOf(q.g)>=GG.indexOf(g)}).length,add=(name,have,n)=>R.push({name,have:Math.min(have,n),need:n,ok:have>=n});
 for(const[l,b,n]of s.sup||[])add(`레벨 ${l}${b?` · 해방 ${b}단계`:''} 초마신`,S.filter(k=>M.units[k].lv>=l&&(M.libs[k]||0)>=b).length,n);
 if(s.gem)add(`${s.gem[0]} 이상 보석 ${s.gem[1]}개를 낀 초마신`,S.filter(k=>gi(k,s.gem[0])>=s.gem[1]).length,s.gem[2]);if(s.sss)add('끼운 SSS 보석',S.reduce((a,k)=>a+gi(k,'SSS'),0),s.sss);
 if(s.low)add(`레벨 ${s.low[0]} 일반 친구`,Object.keys(U).filter(k=>U[k].g==1&&M.units[k].lv>=s.low[0]).length,s.low[1]);if(s.tr)add(`${s.tr[0]}등급 이상 특성`,M.traits.filter(t=>t&&GG.indexOf(t.grade)>=GG.indexOf(s.tr[0])).length,s.tr[1]);
 return{mode:m,power:REC[m],mine:power(),rows:R,ok:R.every(r=>r.ok)}};
/* 재화 넣기 */
const FIELD={dia:'dia',tickets:'tickets',god:'gstone',lib:'lib',silver:'silver',jelly:'jelly',royal:'royal',powder:'powder'},give=r=>{for(const k in FIELD)if(r[k])M[FIELD[k]]+=r[k]};
/** 재화 n개가 지금 난이도로 몇 판쯤인가 */
export const DIA=[250,350,500,700,900],perGame=(k,mode)=>k=='dia'?DIA[MODE.indexOf(mode)]:(CLEAR[mode]||{})[k=='gstone'?'god':k=='ticket'?'tickets':k]||0;
export const gamesFor=(k,n,mode)=>{const p=perGame(k,mode);return n>0&&p?Math.ceil(n/p):0};
/* 하루 미션 */
const DAILY=[['login','오늘도 만나서 반가워요',1,{dia:200,tickets:20,jelly:1,silver:1000}],['play3','전투 3판 하기',3,{dia:300,god:150,lib:30,silver:1000}],['play6','전투 6판 하기',6,{dia:400,god:200,lib:40,jelly:1,silver:1500}],['wave','모두 합쳐 200웨이브 막기',200,{dia:200,tickets:20,lib:20,powder:20}],['pull','친구 20번 뽑기',20,{god:100,silver:800}],['relic','유물 10번 뽑기',10,{lib:20,powder:20}],['grow','아무거나 5번 키우기',5,{tickets:10,silver:700}],['all','오늘 미션 모두 끝내기',7,{dia:500,god:200,lib:50,jelly:2,tickets:20}]];
const today=()=>{const d=new Date;return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const dayIn=()=>{const t=today(),d=M.daily;if(d&&d.day==t&&d.n)return d;let late=null;if(d?.n)for(const[id,,max,r]of DAILY)if((d.n[id]||0)>=max&&!d.got[id]){give(r);late=late||{};for(const k in r)late[k]=(late[k]||0)+r[k];if(id!='all')d.n.all=(d.n.all||0)}
 M.daily={day:t,n:{login:1,all:1},got:{},late};return M.daily};
function track(k,n=1){const d=dayIn(),keys=k=='play'?['play3','play6']:[k];for(const q of keys){const m=DAILY.find(x=>x[0]==q),was=d.n[q]||0;if(was>=m[2])continue;d.n[q]=Math.min(m[2],was+n);if(d.n[q]>=m[2])d.n.all++}}
/** {day, list:[{id,name,n,max,done,got,reward}], ready, late} late = 어제 안 받은 상을 오늘 자동으로 넣어 준 것 */
export const daily=()=>{const d=dayIn();const list=DAILY.map(([id,name,max,reward])=>{const n=Math.min(max,d.n[id]||0);return{id,name,n,max,done:n>=max,got:!!d.got[id],reward}});return{day:d.day,list,ready:list.filter(x=>x.done&&!x.got).length,late:d.late}};
/** id 하나, 또는 'every' 로 받을 수 있는 것 모두 */
export const dailyClaim=id=>{const d=dayIn(),L=daily().list.filter(x=>x.done&&!x.got&&(id=='every'||x.id==id));if(!L.length)return{err:'아직 받을 상이 없어요'};const r={};for(const x of L){d.got[x.id]=1;give(x.reward);for(const k in x.reward)r[k]=(r[k]||0)+x.reward[k]}save();return{ok:true,reward:r,ids:L.map(x=>x.id)}};
/* 보상 */
/* 보스 레이드와 변신석. 변신석은 레이드에서만 나오고 살 수 없다. 같은 것 셋을 모으면 한 등급 위가 된다 */
const RP={raid1:['normal',40],raid2:['raid1',99],raid3:['raid2',99]},RN1={normal:'보통',raid1:'레이드 1',raid2:'레이드 2'};
const addMod=(k,g)=>{const x={uid:M.uid++,k,g};(M.mods||(M.mods=[])).push(x);return x};
export const modOf=id=>(M.mods||[]).find(x=>x.uid==M.modOn?.[id]);
export const modEquip=(id,uid)=>{const o=M.modOn||(M.modOn={});if(uid){if(!(M.mods||[]).some(x=>x.uid==uid))return{err:'변신석이 없어요'};for(const k in o)if(o[k]==uid)delete o[k];o[id]=uid}else delete o[id];save();return{ok:true}};
export const modFuse=(k,g)=>{const on=new Set(Object.values(M.modOn||{})),L=(M.mods||[]).filter(x=>x.k==k&&x.g==g).sort((a,b)=>on.has(a.uid)-on.has(b.uid));if(g>1)return{err:'가장 높은 등급이에요'};if(L.length<3)return{err:`같은 변신석이 ${3-L.length}개 더 있어야 해요`};const cut=L.slice(0,3).map(x=>x.uid);M.mods=M.mods.filter(x=>!cut.includes(x.uid));const n=addMod(k,g+1);for(const q in M.modOn||{})if(cut.includes(M.modOn[q]))M.modOn[q]=n.uid;save();return{ok:true,mod:n}};
const raidReward=g=>{const key=g.raid.key,i=RAIDS.indexOf(key),win=g.over=='win',e=g.raid.boss,done=win?1:g.raid.t||e?Math.max(0,1-(e?e.hp/e.max:1)):0,r={mods:[]};
 if(win){const n=1+(g.life>=4?1:0);for(let j=0;j<n;j++){const q=Math.random(),gr=i==0?(q<.1?1:0):i==1?(q<.04?2:q<.4?1:0):q<.25?2:1;r.mods.push(addMod(pick(Object.keys(MODS)),gr))}}
 r.god=Math.round([50,130,300][i]*(win?1:done*.5));r.lib=Math.round([6,18,40][i]*(win?1:done*.4));r.silver=Math.round([350,1100,2400][i]*(win?1:done*.5));r.dia=win?[40,70,110][i]:0;
 if(win&&!M.best[key]){r.first=true;r.dia+=[300,600,1000][i];r.tickets=10}r.open=win?RAIDS.find(k=>RP[k][0]==key&&!M.best[key]):null;if(win)M.best[key]=99;r.xp=win?[500,1200,2200][i]:0;M.acc.xp+=r.xp;r.up=0;while(M.acc.xp>=accNeed()&&M.acc.lv<=ACCXP.length){M.acc.xp-=accNeed();M.acc.lv++;r.up++;M.tickets+=5}give(r);save();return r};
export const reward=g=>{if(g.raid)return raidReward(g);const win=g.over=='win',wv=Math.max(0,Math.min(g.maxWave,g.wave||0)),q=win?1:.8*wv/g.maxWave,i=MODE.indexOf(g.mode),C=CLEAR[g.mode],gp=g.giant?.phase||0,ph=win&&gp>5?5:Math.min(5,Math.max(0,gp-1)),B=GIANT[g.mode]||{},r={};
 const frac=x=>Math.floor(x)+(Math.random()<x%1?1:0);
 for(const k of['tickets','god','lib','silver'])r[k]=Math.round(C[k]*q+ph*(B[k]||0));if(wv)r.tickets=Math.max(3,r.tickets);r.silver=Math.round(r.silver*(1+trv('silver')/100));
 /* 안 쓰고 남긴 골드는 은화가 되어 로비로 온다. 난이도 기본 은화의 60%까지 */
 const left=Math.max(0,Math.floor(g.side[0].gold));r.left=left;r.keep=wv>9?Math.min(Math.round(C.silver*.6*q),Math.floor(left*.5*q)):0;r.silver+=r.keep;
 for(const k of['jelly','royal','powder'])r[k]=frac(C[k]*q*(win?1:.7)+ph*(B[k]||0));r.dia=wv?Math.max(20,Math.round(DIA[i]*q)):0;r.giant=ph;
 const old=M.best[g.mode]||0,first=win&&old<g.maxWave+1;if(first){r.dia+=1500;r.tickets+=30;r.jelly+=5;r.lib+=100*(i+1);r.silver+=2000*(i+1);r.god+=300*(i+1);r.first=true}
 r.rel=[];for(let k=0,n=Math.min(10,g.giant?.kills||0);k<n;k++){const id=pick(RT[w(i>2?[['c',50],['d',25],['s',25]]:[['c',67],['d',33]])]);addR(id,3);const e=r.rel.find(x=>x.id==id);e?e.cards+=3:r.rel.push({id,cards:3})}
 r.newBest=wv>old&&!win;r.xp=Math.round(C.xp*(win?1:wv/g.maxWave)*(1+trv('exp')/100));M.acc.xp+=r.xp;r.up=0;while(M.acc.xp>=accNeed()&&M.acc.lv<=ACCXP.length){M.acc.xp-=accNeed();M.acc.lv++;r.up++;M.tickets+=5}
 r.open=MODE.find(m=>PREV[m]==g.mode&&old<60&&wv>=60);M.best[g.mode]=Math.max(old,win?g.maxWave+1:wv);give(r);M.runs++;track('play');if(wv)track('wave',wv);save();return r};
