// 굴림: 옵션 범위·등급·완벽, 끊기는 지점, 홈, 값, 구함. 화면도 싸움도 모르는 순수 계산이다
import {AFF,STONE,SLOT,UNI,WORD} from './data.js';import {CLS,SK,PS,TREE,ST} from './cls.js';import {stoneN} from './stage.js';
const R=Math.random;
// ── 1. 등급과 범위. 물건 레벨이 이 숫자에 닿아야 윗등급이 열린다(65와 66은 다른 물건이다)
export const TLV=[1,8,16,26,38,52,66,82,94,114,134,154,178]; // 94부터는 공포 5단계 위에서만 열린다
export const tmax=il=>TLV.filter(l=>l<=il).length;
const GM={magic:1,rare:1.05,set:1.18,unique:1.25,word:1.35};
export const CP={flat:.3,life:.4,mf:.45,res:.5,fire:.4,cold:.4,light:.4,mag:.4,crit:.35,dmg:.3,hr:.4};
export const SKIL=20,SKP=.15; // 기술 +1: 물건 레벨 20부터, 다른 옵션의 15%만큼만 나온다
// 그 등급에서 나올 수 있는 [최소, 최대]
export const isSk=k=>k=='sk'||k[1]=='_';
export function rg(k,t,m=1){if(k=='sk')return t>=6?[1,2]:[1,1];if(k[1]=='_')return[1,k[0]=='t'?1:t>=4?3:2];const b=AFF[k][3](TLV[t-1])*m,lo=Math.max(1,Math.round(b*1.05));return[lo,Math.max(lo,Math.round(b*1.55))]}
// 옵션 하나: [이름, 값, 등급]. 등급은 최고 40%·그 아래 35%·둘 아래 25%, 값은 범위 안 정수가 모두 같은 확률
export function one(k,il,m=1){const T=tmax(il),r=R(),t=Math.max(1,r<.4?T:r<.75?T-1:T-2),[lo,hi]=rg(k,t,m);return[k,k=='sk'&&hi>1?(R()<.2?2:1):k[1]=='_'?Math.min(hi,(r=>r<.14?3:r<.42?2:1)(R())):lo+Math.floor(R()*(hi-lo+1)),t]}
// 그 직업에 나올 만한 줄만: 제 기술에 하나도 없는 속성은 안 나온다(주술사의 번개)
export const ELC=Object.fromEntries(Object.keys(CLS).map(c=>{const o={};for(const k in SK)if(SK[k].c==c)o[SK[k].el]=(o[SK[k].el]||0)+1;return[c,o]}));
export const fitAff=(k,c)=>!/^(fire|cold|light)$/.test(k)||!!ELC[c][k];
// 기술 하나 +: 무기·투구·목걸이에 셋에 하나꼴(희귀), 여덟에 하나꼴(마법)
export const SKK={magic:.08,rare:.2};export const skOf=c=>{const L=Object.keys(SK).filter(k=>SK[k].c==c);return'k_'+L[R()*L.length|0]};
// 가진 기술이 그 속성을 얼마나 쓰나(0~1). 점수와 첫째·둘째 기술에 무게를 둔다
export const wOf=(S,k)=>1+(S.sp?.[k]||0)+((S.s1||CLS[S.cls]?.start)==k?4:0)+(S.s2==k?3:0);
export function share(S,f){let a=0,b=0;for(const k in SK){if(SK[k].c!=S.cls)continue;const w=wOf(S,k);b+=w;if(f(k))a+=w}return b?a/b:0}
// ── 잠든 힘: 몸 점수가 그만큼 되어야 깨어나는 줄. 하나만 모자라도 잠들어 있다
const SN_={str:['dmg','cb','flat'],dex:['as','crit','cd'],vit:['life','red','hr'],ene:['area','mf','reg']};
// 직업마다 타고난 힘·민첩·활력·정신. 찍은 점수는 그 위에 더해진다
export const B0={hunter:{str:20,dex:25,vit:20,ene:15},north:{str:30,dex:20,vit:25,ene:10},bone:{str:15,dex:25,vit:15,ene:25}};
export const statOf=(S,k)=>((B0[S.cls]||B0.hunter)[k]||0)+((S.stp||{})[k]||0);
export function latent(il){const s=['str','str','dex','dex','vit','vit','ene'][R()*7|0],k=SN_[s][R()*3|0],a=one(k,il,.75);return[s,Math.round(24+il*(.15+R()*.55)),a[0],a[1]]}
export const awake=(S,q)=>statOf(S,q[0])>=q[1];
export const mul=(it,k)=>it.s=='charm'&&it.g=='magic'?(CP[k]||.4)*(1+(it.sz||0)*.55):GM[it.g]||1;
// 옵션 한 줄 읽기. ★(best)는 그 물건 레벨의 최고 등급에서 최고 숫자가 나온 것만. 등급이 없는 옛 물건은 null(범위를 지어내지 않는다)
export function info(it,a){const[k,v,t]=a;if(!t||!AFF[k])return null;if(a[3])return{lo:v,hi:v+1,t,p:1,best:true,top:true,deep:1};const[lo,hi]=rg(k,t,mul(it,k));const top=t>1&&t>=tmax(it.il);return{lo,hi,t,p:hi>lo?Math.max(0,Math.min(1,(v-lo)/(hi-lo))):1,best:top&&hi-lo>1&&v>=hi,top}}
export function grade(it){const L=(it.a||[]).map(a=>info(it,a)).filter(x=>x&&x.hi>x.lo),n=L.filter(x=>x.best).length;return{n,of:L.length,all:L.length>1&&n==L.length,q:L.length?Math.round(L.reduce((s,x)=>s+x.p,0)/L.length*100):null}}
// ── 2. 끊기는 지점. 지점에 닿기 전까지는 아무 일도 없다
export const BP={as:{hunter:[0,7,14,22,32,48,68,99,140],north:[0,9,20,37,50,63,84,105,140],bone:[0,9,18,30,48,75,100,125]},
 hr:{hunter:[0,6,13,20,32,52,86],north:[0,7,15,27,48,86],bone:[0,5,10,16,26,39,56,86]}};
const BN={as:'공격 속도',hr:'타격 회복'},ASM=150;
export function step(k,c,v){const T=BP[k][c]||BP[k].hunter,f=Math.floor((v||0)+1e-6);let i=T.length-1;while(i>0&&T[i]>f)i--;return{i,now:f,at:T[i],next:T[i+1]??null,need:T[i+1]!=null?T[i+1]-f:0,max:T.length-1}}
// 그 단계의 실제 빠르기(%): 지점과 다음 지점의 가운데. 그래서 평균 세기는 이어진 숫자일 때와 같다
export function spd(c,v){const T=BP.as[c]||BP.as.hunter,{i}=step('as',c,v);return i?(T[i]+(T[i+1]??ASM))/2:0}
// 맞은 뒤 다시 맞기까지(초): .28에서 끝 단계 .48까지
export function hrT(c,v){const s=step('hr',c,v);return .28+.2*s.i/s.max}
export const bpRow=(k,c,v)=>{const s=step(k,c,v);return[`${BN[k]} ${s.i}단계`,s.next==null?`${s.now} 끝`:`${s.now} / ${s.next}`]};
export const resAt=(res,rp=0)=>Math.min(75,Math.floor(res||0)-rp);
export const resRow=(res,D)=>[D.rp?`저항 (${D.n} -${D.rp})`:'모든 저항',`${resAt(res,D.rp)} / 75`];
const sec=x=>x.toFixed(2)+'초';
function bpNote(k,c,a,b){const A=step(k,c,a),B=step(k,c,b);if(A.now==B.now)return'';const h=`${BN[k]} ${A.now} → ${B.now}`;
 if(A.i==B.i)return`<i class="bp${B.need==1?' n1':''}">${h}: 단계는 그대로${B.next==null?' (끝 단계)':B.need==1?' · 하나만 더 있으면 다음 단계!':` (다음까지 +${B.need})`}</i>`;
 const w=k=='as'?`기술이 ${Math.abs(Math.round(((1+spd(c,b)/100)/(1+spd(c,a)/100)-1)*100))}% ${B.i>A.i?'더 자주':'덜 자주'} 나감`:`맞은 뒤 안 다치는 시간 ${sec(hrT(c,a))} → ${sec(hrT(c,b))}`;return`<i class="bp ${B.i>A.i?'up':'dn'}">${h}: ${B.i}단계로 ${B.i>A.i?'오름':'내려감'} · ${w}</i>`}
// 숫자 하나하나가 얼마나 오르내리나. 0인 것은 빼고 보여 준다
const r1=x=>Math.round(x*10)/10,hit_=s=>(s.w+s.flat)*(1+s.dmg/100);// 피해 범위 글
export const hitTxt=s=>{const h=hit_(s),v=s.wv??.1;return`${Math.round(h*(1-v)).toLocaleString('ko-KR')} - ${Math.round(h*(1+v)).toLocaleString('ko-KR')}`};
const DF=[['피해',hit_],['방어',s=>s.df||0],['막기',s=>s.blk||0,'%'],['물약 칸',s=>s.pt||4],['생명',s=>s.life],['치명타',s=>s.crit,'%'],['치명 피해',s=>50+s.cd,'%'],['공격 속도',s=>s.as,'%'],['타격 회복',s=>s.hr,'%'],['불 피해',s=>s.fire,'%'],['얼음 피해',s=>s.cold,'%'],['번개 피해',s=>s.light,'%'],['뼈·독 피해',s=>s.mag,'%'],['기술 범위',s=>s.area,'%'],['강타',s=>Math.min(40,s.cb),'%'],['관통',s=>s.pr,'%'],['받는 피해',s=>-s.red,'%',-1],['모든 저항',s=>s.res,'%'],['걸음 속도',s=>s.ms,'%'],['생명 회복',s=>s.reg,'/초'],['처치 회복',s=>s.leech],['좋은 물건',s=>s.mf,'%'],['금화',s=>s.gf,'%']];
const pw_=u=>[...UNI,...WORD].find(x=>x.id==u);
export function diffHtml(a,b,nm=k=>k){if(!b)return'';const L=DF.map(([n,f,u='',g=1])=>{const x=r1(f(a)),y=r1(f(b)),d=r1(y-x);return d?`<span class="${d*g>0?'up':'dn'}"><u>${n}</u>${x}→${y}${u} <b>${d>0?'+':''}${d}</b></span>`:''});for(const k of new Set([...Object.keys(a.sp),...Object.keys(b.sp)])){const d=(b.sp[k]||0)-(a.sp[k]||0);if(d)L.push(`<span class="${d>0?'up':'dn'}"><u>${nm(k)}</u>${a.sp[k]||0}→${b.sp[k]||0}점 <b>${d>0?'+':''}${d}</b></span>`)}
 const ho=L.join(''),U=(x,y,c,t)=>Object.keys(x.u).filter(u=>!y.u[u]&&pw_(u)).map(u=>`<i class="bp ${c}">${t}: ${pw_(u).p}</i>`).join('');return(ho?`<div class="df">${ho}</div>`:'')+U(b,a,'up','얻는 힘')+U(a,b,'dn','잃는 힘')}
// 입었을 때 달라지는 것. a 지금, b 입은 뒤(total이 준 것), D 가장 깊은 난이도, nm 기술 이름
export function wearNote(c,a,b,D,nm=k=>k){if(!b)return'';let h=bpNote('as',c,a.as,b.as)+bpNote('hr',c,a.hr,b.hr);const x=resAt(a.res,D.rp),y=resAt(b.res,D.rp);if(x!=y)h+=`<i class="bp ${y>x?'up':'dn'}">${D.n} 저항 ${x} → ${y}%${y>=75?' (끝까지 참)':''}</i>`;
 const st=p=>p>=20?3:p>=10?2:1;for(const k of new Set([b.s1,b.s2]))if(k&&(a.sp[k]||b.sp[k])){const p=st(a.sp[k]||0),q=st(b.sp[k]||0);if(p!=q)h+=`<i class="bp ${q>p?'up':'dn'}">「${nm(k)}」 ${b.sp[k]||0}점: ${q}단계로 밤을 시작</i>`}return h}
// ── 3. 홈. 마법·희귀는 0~3, 각인은 빈 홈 셋이 꼭 있어야 한다
const HS=['weapon','off','head','chest','hands','feet'];
export const holes=(il,g,s)=>{if(!HS.includes(s)||g!='magic'&&g!='rare')return 0;const r=R();return il<8?r<.6?0:r<.85?1:2:r<.5?0:r<.74?1:r<.89?2:3};
export const hmax=it=>!HS.includes(it.s)?0:it.g=='magic'||it.g=='rare'||it.g=='normal'?3:it.g=='unique'||it.g=='set'?1:0;
export const hs=it=>it.so??(it.g=='magic'||it.g=='rare'?hmax(it):0); // 홈이 생기기 전 마법·희귀는 셋으로 쳐 준다
export const free=it=>hs(it)-(it.sx?.length||0);
export const wordOk=it=>hs(it)==3&&!it.sx?.length;
export const punch=it=>it.un||hs(it)>=hmax(it)?0:Math.round((it.g=='unique'||it.g=='set'?900:150*[1,2.5,6][hs(it)])*(1+it.il*.08)/10)*10; // 뚫는 값(0이면 못 뚫음)
// 돌을 홈에 박으면 늘 같은 숫자가 붙는다. 지점에 1~7 모자랄 때 메우는 쓸모
export const SB=[['life',15],['hr',5],['flat',4],['fire',8],['cold',8],['red',2],['light',8],['res',5],['mf',9],['leech',2],['as',7],['sk',1]];
export const sbTxt=n=>AFF[SB[n][0]][2](SB[n][1]);
// ── 4. 값. 끝으로 갈수록 급하게 오른다
const BV={magic:9,rare:38,unique:260,word:420,set:230};
export function worth(it){if(!it.a?.length)return 1;let s=it.rq?.4:0;for(const a of it.a){const x=info(it,a);if(!x){s+=1;continue}if(a[0][1]=='_'){s+=a[0][0]=='t'?9:[0,.8,1.8,5.5][a[1]]||1;continue}s+=(a[0]=='sk'?4*a[1]:.45+.5*x.p+(x.p>=.9?.4:0)+(x.best?1.6:0))*[1.45,1,.7][Math.min(2,Math.max(0,tmax(it.il)-x.t))]}return s/it.a.length/1.03*(grade(it).all?3:1)*(1+.1*Math.max(0,it.so||0))}
export const val=it=>Math.max(1,Math.round((BV[it.g]||4)*(1+it.il*.07)*(1+.25*(it.up||0))*(it.un?1:worth(it)))); // 감정 전에는 굴림이 값으로 새지 않는다
// ── 5. 물건 설명 줄. 강화한 물건은 실제로 들어가는 숫자를 보여 준다
const P3=['hr','crit','as','red','ms','mf','gf','area','res','cb','pr','eva'];
export const eff=(it,k,v)=>isSk(k)?v:r1(v*(P3.includes(k)?1+.03*(it.up||0):1+.07*(it.up||0)));
export function optHtml(it,S){const g=grade(it);let h=it.a.map(a=>{const x=info(it,a),t=AFF[a[0]][2](eff(it,a[0],a[1]))+(it.up&&!isSk(a[0])?` <u>강화 전 ${a[1]}</u>`:'')+(S&&AFF[a[0]][5]&&AFF[a[0]][5]!=S.cls?` <u>(${CLS[AFF[a[0]][5]].n})</u>`:'')+(S&&/^(fire|cold|light|mag)$/.test(a[0])&&share(S,k=>SK[k].el==a[0])<.13?' <u>지금 쓸 기술이 적음</u>':'');return x?`<i class="${x.deep?'dp':x.best?'pf':x.top?'tp':''}">${t}${x.deep?' ◆ 깊은 줄':x.hi>x.lo?` <u>[${x.lo}~${x.hi}]</u>`:''}${x.deep?'':x.best?' ★':x.p==1&&x.hi>x.lo&&!x.top?' <u>끝 · 윗등급 있음</u>':''}</i>`:`<i>${t}</i>`}).join('');
 if(it.rq){const[s,n,k,v]=it.rq,w=S?statOf(S,s):0,ok=S&&awake(S,it.rq);h+=`<i class="lt ${ok?'on':''}">${ok?'깨어난 힘':'잠든 힘'} · ${ST[s][0]} ${n}부터 ${AFF[k][2](v)}${ok||!S?'':` (지금 ${w} · ${n-w} 모자람)`}</i>`}
 if(hs(it))h+=`<i class="ho">홈 ${hs(it)}: ${[...(it.sx||[]).map(n=>`${STONE[n]}(${sbTxt(n)})`),...Array(Math.max(0,free(it))).fill('빈 홈')].join(' · ')}</i>`;
 if(g.q!=null)h+=`<i class="dim">${g.all?'★ 모든 굴림이 완벽합니다':`굴림 ${g.q}점${g.n?` · ★ 완벽 ${g.n}`:''}`}</i>`;return h}
// ── 6. 구함: 마을 상인이 찾는 물건 셋. 같은 번호면 늘 같은 목록
const mul32=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const WS=['재 너머 사냥꾼','북쪽 길잡이','종지기의 딸','눈먼 활장이','강가의 도굴꾼','떠돌이 기사','소금 장수','무덤 파는 형제'];
export function wants(id,di,il,cls){const r=mul32((id*31+di)>>>0),K=Object.keys(AFF).filter(k=>!isSk(k)&&fitAff(k,cls)&&(!AFF[k][5]||AFF[k][5]==cls)&&(AFF[k][4].length>1)),T=tmax(il),n=stoneN(di),L=[],G=38*(1+il*.07),W=[...WS].sort(()=>r()-.5);
 for(let i=0;i<3;i++){let k;do k=K[r()*K.length|0];while(L.some(w=>w.k==k));const t=Math.max(1,i?T:T-1),[lo,hi]=rg(k,t,1.05);
  L.push({i,who:W[i],k,n:lo+Math.ceil((hi-lo)*[.5,.6,.8][i]),gold:Math.round(G*[7,14,10][i]/10)*10,stone:i<1?null:i<2?Math.floor(n/2)+(r()*2|0):n-1-(r()*2|0)})}return L}
export const wantTxt=w=>`${AFF[w.k][2](w.n)} 이상`;
// 맞으면 0, 모자라면 모자란 만큼, 그 옵션이 없으면 null
export function gap(w,it){if(it.un)return null;let b=null;for(const a of it.a||[])if(a[0]==w.k){const g=Math.max(0,w.n-a[1]);if(b==null||g<b)b=g}return b}
// 정체 모를 고유·세트: 그 자리와 물건 레벨에서 나올 수 있는 것
export const maybe=(it,cls,QL,SETS)=>it.g=='unique'?UNI.filter(u=>u.s==it.s&&(!u.c||u.c==cls)&&u.no!=cls&&(QL[u.id]?.[0]||1)<=it.il).sort((a,b)=>(QL[a.id]?.[1]||9)-(QL[b.id]?.[1]||9)).map(u=>[u.n,QL[u.id]?.[1]||9]):it.g=='set'?SETS.filter(z=>(!z.c||z.c==cls)&&z.no!=cls).flatMap(z=>z.p.filter(p=>p[0]==it.s).map(p=>[p[1],9])):[];
export const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?a:b);export const josa=w=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?'이':'가');
export const slotsOf=k=>AFF[k][4].map(s=>SLOT[s]).join('·');
