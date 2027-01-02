// 장착 규칙: 밑물건 사다리(보통·특급·최상급), 필요 레벨·힘·민첩, 두 손 무기와 보조 손, 방어·막기, 허리띠 칸, 지역 레벨. 화면도 싸움도 모르는 순수 계산이다
import {BASE,WB,UNI,SETS,SLOT,QL,diff} from './data.js';import {CLS} from './cls.js';import {statOf} from './roll.js';import {N4,W4,O4,noun,rlIl} from './deep.js';
const R=Math.random,pk=a=>a[R()*a.length|0];
// ── 1. 지역 레벨. 난이도의 시작 레벨에 지역마다 5씩 오른다. 물건 레벨 = 지역 레벨 + 괴물 등급(정예 1~4, 이름난 적 4~6, 대장 5~8)
export const AL=(di,z=0)=>diff(di).il+Math.max(0,Math.min(2,z))*5;
export const dropIl=(di,z,ft,cv,add)=>AL(di,z)+Math.min(3,(ft%100)/34)+(cv?3:0)+Math.min(8,add||0);
export const BIL=18; // 대장이 지닌 물건은 그 난이도 시작 레벨보다 이만큼 높다
// ── 2. 밑물건. 줄마다 [이름, 그림, 모습, 나오기 시작하는 물건 레벨, 타고난 것, 피해 배수, 갈래, 단]
export const TN3=['보통','특급','최상급','밤쇠'],LV3=[0,20,40];
export const KN={light:'가벼운',mid:'가죽',chain:'사슬',heavy:'판금',bow:'활',one:'한 손 무기',two:'두 손 무기',quiver:'화살통',shield:'방패',skull:'해골 머리'};
const A=(k,i,l,off,n)=>n.map((x,t)=>[x,i,l,off+LV3[t],null,1,k,t]),S3=(i,off,im,n,k)=>n.map((x,t)=>[x,i,'',off+LV3[t],[im[0],im[1+t]],1,k,t]);
const ARM={
 head:[...A('light',136,'mage_hood_alt1',1,['천 두건','먹물 두건','밤비단 두건']),...A('mid',144,'leather_hood',5,['가죽 두건','징 박은 두건','송장가죽 두건']),...A('chain',152,'chain_coif',10,['사슬 두건','겹사슬 두건','용비늘 두건']),...A('heavy',160,'plate_helm',15,['철투구','뿔 투구','왕릉 투구'])],
 chest:[...A('light',145,'leather_chest',1,['사냥꾼 가죽옷','기름 먹인 가죽옷','그림자 가죽옷']),...A('mid',145,'leather_chest',5,['징 박은 갑옷','뼈 박은 갑옷','송장가죽 갑옷']),...A('chain',153,'chain_cuirass',10,['사슬 갑옷','겹사슬 갑옷','용비늘 갑옷']),...A('heavy',161,'plate_cuirass',15,['판금 갑옷','파수 갑옷','왕릉 갑옷'])],
 hands:[...A('light',130,'leather_gloves',1,['천 장갑','먹물 장갑','밤비단 장갑']),...A('mid',146,'leather_gloves',5,['가죽 장갑','징 박은 장갑','송장가죽 장갑']),...A('chain',154,'chain_gloves',10,['사슬 장갑','겹사슬 장갑','용비늘 장갑']),...A('heavy',162,'plate_gauntlets',15,['판금 장갑','파수 장갑','왕릉 장갑'])],
 legs:[...A('light',230,'leather_pants',1,['새끼 허리끈','먹물 허리끈','밤비단 허리끈']),...A('mid',231,'leather_pants',5,['가죽 허리띠','징 박은 허리띠','송장가죽 허리띠']),...A('chain',232,'chain_greaves',10,['사슬 허리띠','겹사슬 허리띠','용비늘 허리띠']),...A('heavy',233,'plate_greaves',15,['판금 허리띠','파수 허리띠','왕릉 허리띠'])],
 feet:[...A('light',148,'leather_boots',1,['낡은 장화','먹물 장화','밤비단 장화']),...A('mid',148,'leather_boots',5,['가죽 장화','징 박은 장화','송장가죽 장화']),...A('chain',156,'chain_boots',10,['사슬 장화','겹사슬 장화','용비늘 장화']),...A('heavy',164,'plate_boots',15,['판금 장화','파수 장화','왕릉 장화'])]};
const OFF={
 quiver:[...S3(234,1,['dmg',8,15,24],['마른 화살통','사냥꾼 화살통','밤깃 화살통'],'quiver'),...S3(235,6,['as',4,7,10],['깃털 화살통','매깃 화살통','뇌조 화살통'],'quiver'),...S3(236,12,['crit',3,5,8],['쇠촉 화살통','검은 촉 화살통','용뼈 화살통'],'quiver')],
 shield:[...S3(120,1,['life',12,30,60],['널빤지 방패','징 박은 방패','검은 나무 방패'],'shield'),...S3(121,7,['res',5,9,14],['둥근 방패','파수 방패','해골 무늬 방패'],'shield'),...S3(122,13,['red',2,4,6],['연 방패','깃발 방패','성문 방패'],'shield')],
 skull:[...S3(237,1,['mag',8,18,30],['마른 머리','소곤대는 머리','울부짖는 머리'],'skull'),...S3(238,7,['life',12,28,50],['꿰맨 머리','뿔 난 머리','왕의 머리'],'skull'),...S3(239,13,['area',5,8,12],['눈 뜬 머리','세 눈 머리','첫 사제의 머리'],'skull')]};
// 무기: 이름과 그림은 data.js의 것을 쓰고, 나오는 레벨과 손 수만 여기서 정한다
const WL=[1,4,9,20,25,30,40,45,50],TWO={shortbow:1,longbow:1,greatbow:1,axe2:1,staff:1},isBow=l=>/bow/.test(l||'');
const WPN={};for(const c in WB)WPN[c]=WB[c].map((b,i)=>[b[0],b[1],b[2],WL[i],b[4],b[5]*(TWO[b[2]]&&!isBow(b[2])?1.22:1),isBow(b[2])?'bow':TWO[b[2]]?'two':'one',i/3|0]);
// 넷째 단 「밤쇠」: 물건 레벨 81부터. 셋째 단의 그림을 그대로 쓰고 숫자만 오른다
for(const s in ARM)ARM[s].push(...ARM[s].filter(b=>b[7]==2).map(b=>[N4[b[6]]+' '+noun(b[0]),b[1],b[2],b[3]+40,null,1,b[6],3]));
for(const k in OFF)OFF[k].push(...OFF[k].filter(b=>b[7]==2).map((b,i)=>[O4[k][i],b[1],b[2],b[3]+40,[b[4][0],Math.round(b[4][1]*1.45)],1,k,3]));
for(const c in WPN)WPN[c].push(...WPN[c].slice(6,9).map((b,i)=>[W4[c][i],b[1],b[2],b[3]+40,[b[4][0],Math.round(b[4][1]*1.35)],b[5]*1.1,b[6],3]));
const ROW={};for(const s in ARM)for(const b of ARM[s])ROW[b[0]]=b;for(const k in OFF)for(const b of OFF[k])ROW[b[0]]=b;for(const c in WPN)for(const b of WPN[c])ROW[b[0]]=b;
// 보조 손에 붙을 수 있는 줄
const OK_={quiver:['dmg','flat','crit','cd','as','pr','fire','cold','light','mf'],shield:['life','red','res','hr','reg','mf','gf','cb'],skull:['mag','life','res','reg','leech','mf','area','cold','fire']};
export const offAff=(k,b)=>!!OK_[b]?.includes(k),offKind=c=>c=='hunter'?'quiver':c=='north'?'shield':R()<.7?'skull':'shield';
// 물건 레벨에 맞는 밑물건 하나. 바로 아래 몇 줄이 섞여 나오고 윗급은 드물다
export function pickB(s,il,q,c){const L=(s=='weapon'?WPN[c]:s=='off'?OFF[offKind(c)]:ARM[s]);if(!L)return[...BASE[s]].reverse().find(b=>b[3]<=il)||BASE[s][0];if(q=='normal0')return L[0];const lo=il<76?il-21:il<101?40:80,A=L.filter(b=>b[3]<=il&&b[3]>lo);if(!A.length)return L[0];let t=0;const W=A.map(b=>{const w=1/(1+Math.max(0,il-b[3])*.09);t+=w;return w});let r=R()*t;for(let i=0;i<A.length;i++)if((r-=W[i])<0)return A[i];return A[0]}
// ── 3. 필요 레벨·힘·민첩, 방어, 막기, 피해 범위를 물건에 적는다. rl이 없는 옛 물건은 아무 제한이 없다
const L0=m=>Math.max(1,Math.round(m/(m>80?3.8:3))),SF={head:.5,chest:1,hands:.35,legs:.3,feet:.35},KF={light:.7,mid:.9,chain:1.12,heavy:1.36},PF={shortbow:.22,longbow:.33,greatbow:.42,axe:.3,hammer:.24,axe2:.45,staff:.2,skull:.3};
const ST_={light:[0,0],mid:[10,.6],chain:[17,1.05],heavy:[24,1.7]},WS={shortbow:[0,0,20,.9],longbow:[16,.7,20,1],greatbow:[20,1.6,18,.7],axe:[22,1.2],hammer:[25,1.3],axe2:[27,1.6],staff:[9,1],skull:[0,0]},OS={quiver:[0,0,20,.8],shield:[14,.9],skull:[0,0]};
export const GF=['b','bk','bt','df','wr','bp','rs','rd','h2','im','rl','w'];
const RQ=(s,b,l)=>s=='weapon'?WS[l]||[0,0]:s=='off'?OS[b[6]].map((v,i)=>i==0&&b[6]=='shield'?v+(b[3]%20>6?4:0)+(b[3]%20>12?5:0):v):(ST_[b[6]]||[0,0]).map(v=>v*(s=='chest'?1:.86));
export const rlOf=(it,b)=>{const a=L0(b?b[3]:1),k={magic:.28,rare:.33,set:.3,unique:.29,word:.33}[it.g];return Math.max(a,k?Math.round(rlIl(it.il)*k):1,it.u&&QL[it.u]&&it.g=='unique'?Math.round(QL[it.u][0]/3):1)};
export function dress(it,c){if(!it||it.s=='charm')return it;const b=ROW[it.b]||(it.s=='weapon'||it.s=='off'||ARM[it.s]?baseLike(it,c):null);if(!b||!b[6]){it.rl=rlOf(it);if(!it.b){const q=BASE[it.s]&&([...BASE[it.s]].reverse().find(x=>x[3]<=it.il)||BASE[it.s][0]);if(q)it.b=q[0]}return it}
 it.b=b[0];it.bk=b[6];it.bt=b[7];it.rl=rlOf(it,b);const l=it.s=='weapon'?b[2]:'',q=RQ(it.s,b,l),L=L0(b[3]),f=.86+R()*.28,up=it.g=='unique'?1.25:it.g=='set'?1.15:1;const rs=Math.round(q[0]+q[1]*L),rd=q[2]?Math.round(q[2]+q[3]*L):0;if(rs>15)it.rs=rs;if(rd>25)it.rd=rd;
 if(it.s=='weapon'){if(b[6]!='one')it.h2=1;if(it.u||it.st)it.w=Math.round(it.w*(b[6]=='two'?1.15:1)*10)/10;const p=PF[l]||.25;it.wr=[Math.max(1,Math.round(it.w*(1-p))),Math.max(2,Math.round(it.w*(1+p)))]}
 else if(it.s=='off'){if(b[6]=='shield'){it.df=Math.round(.62*(4+b[3]*1.1)*f*up*(1+b[3]%20*.02));it.bp=[22,28,34][b[3]%20>12?2:b[3]%20>6?1:0]+b[7]*3}else if(b[6]=='skull')it.df=Math.round(.3*(4+b[3]*1.1)*f*up)}
 else it.df=Math.max(1,Math.round(SF[it.s]*KF[b[6]]*(4+b[3]*1.1)*f*up*2));return it}
// 고유와 세트: 모습이 같은 갈래에서 물건 레벨에 맞는 단을 고른다
function baseLike(it,c){const L=it.s=='weapon'?WPN[it.c||c]:it.s=='off'?OFF[offKind(c)]:ARM[it.s],k=it.s=='weapon'?L.filter(b=>b[2]==it.l):L.filter(b=>b[6]==(/plate/.test(it.l)?'heavy':/chain/.test(it.l)?'chain':/mage/.test(it.l)?'light':'mid'));const M=k.length?k:L;return[...M].reverse().find(b=>b[3]<=it.il)||M[0]}
// ── 4. 낄 수 있나. 모자란 것을 [무엇, 지금, 필요]로 돌려준다
export function lack(it,S){const o=[];if((it.rl||0)>S.lv)o.push(['레벨',S.lv,it.rl]);if((it.rs||0)>statOf(S,'str'))o.push(['힘',statOf(S,'str'),it.rs]);if((it.rd||0)>statOf(S,'dex'))o.push(['민첩',statOf(S,'dex'),it.rd]);return o}
export const reqOk=(it,S)=>!lack(it,S).length;
// 보조 손: 화살통은 활과 함께, 방패와 해골 머리는 한 손 무기와 함께
export const offOk=(o,w)=>!o||o.bk=='quiver'?isBow(w?.l):!w?.h2&&!isBow(w?.l)&&!(w&&w.h2==null&&TWO[w.l]&&w.rl);
// 실제로 힘이 나는 것만. 요구치가 모자라거나 손이 모자라면 낀 채로 쉰다. S.nr이면 요구치를 안 본다(견주어 볼 때)
export const active=S=>Object.entries(S.eq||{}).filter(([k,i])=>i&&!i.un&&(S.nr||reqOk(i,S))&&(k!='off'||offOk(i,S.eq.weapon))).map(x=>x[1]);
// ── 5. 막기 확률: 민첩이 높을수록, 레벨이 오를수록 더 많은 민첩이 든다(디아블로 2와 같은 꼴). 최고 75
export const blockP=(bp,S)=>bp?Math.max(0,Math.min(75,bp*(statOf(S,'dex')-15)/(Math.max(4,S.lv)*1.5))):0;
// 그냥 맞는 공격이 빗나갈 확률: 방어와 그 지역 레벨을 견준다. 최고 45%
export const missP=(df,al)=>df>0?Math.min(.45,.55*df/(df+22+al*6)):0;
// ── 6. 허리띠: 물약을 몇 병까지 지니나(없으면 넷)
export const beltN=i=>!i?4:i.bk?({light:5,mid:6,chain:7,heavy:8}[i.bk]||5):5;
// ── 7. 흰 물건: 바닥에 쌓인다. 스물에 하나는 홈 셋이라 말을 새길 밑감이 된다
export const white=(il,c,make)=>{const it=make(il,'normal',pk(['weapon','off','head','chest','hands','legs','feet','chest']),c);if(R()<.05&&it.s!='legs'){it.so=3}return it};
// ── 8. 옛 저장: 바지는 허리띠가 되고, 나머지는 그대로(요구치 없음) 쓴다
const PANTS={'누더기 바지':0,'가죽 바지':1,'사슬 바지':2,'판금 바지':3};
export function mig(S){const fix=i=>{if(!i||i.s!='legs'||i.i>=230)return;const k=PANTS[i.b]??(/plate/.test(i.l)?3:/chain/.test(i.l)?2:/mage/.test(i.l)?0:1),nb=ARM.legs[k*3][0];if(i.b)i.n=String(i.n).replace(i.b,nb);const u=i.u&&UNI.find(u=>u.id==i.u),z=i.st&&SETS.find(z=>z.id==i.st);if(u)i.n=u.n;if(z)i.n=z.p[i.sk]?.[1]||i.n;i.b=nb;i.i=u?.i||z?.p[i.sk]?.[2]||230+k;i.bk=['light','mid','chain','heavy'][k]};
 const one=o=>{if(!o)return;for(const i of[...Object.values(o.eq||{}),...(o.inv||[]),...Object.values(o.w2||{})])fix(i);o.w2??={}};one(S);for(const i of S.stash||[])fix(i);for(const c in S.chars||{})one(S.chars[c]);return S}
