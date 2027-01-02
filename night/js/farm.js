// 파밍의 흐름: 표적 떨어짐, 나쁜 운 막이, 오늘 밤 붉은 땅, 열쇠와 종탑, 도감 별, 도전 목록. 화면도 소리도 모르는 순수 계산이다
import {UNI,BU,QL,SETS,WORD,MOB,LAST,SLOT,STONE,diff,zname} from './data.js';import {make,quality} from './item.js';import {one,info} from './roll.js';import {UQ} from './uniq.js';import {stars as mStars} from './mast.js';import {deepen,deepN,FL} from './deep.js';import {rg,mul,tmax} from './roll.js';
const R=Math.random,pw=(L,f)=>{let r=R()*L.reduce((a,x)=>a+f(x),0);for(const x of L)if((r-=f(x))<0)return x;return L[L.length-1]};
export const MIDS=['brute','king'],isLast=k=>!MIDS.includes(k),sn=k=>MOB[k].n.split(' ').pop();
// ── 1. 표적: 모든 고유 물건에는 주인이 하나 있다. 보스 표(BU)에 빠진 것은 여기서 채운다
const MORE={pace:'brute',fbow:'brute',dance:'king',step:'king',crow:'boss',rain:'lava',twin:'dragon',d_debt:'brute',d_box:'king',d_bell:'boss',d_sun:'lava',d_step:'dragon',d_dawn:'dragon'},KS=['brute','king','boss','lava','dragon'];
export const owner=id=>id=='lamp'?'bell':KS.find(k=>BU[k]?.includes(id))||MORE[id]||KS[[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%5];
const fit=(u,c)=>(!u.c||u.c==c)&&u.no!=c,lvOf=id=>QL[id]?.[0]||1;
export const table=(k,c)=>UNI.filter(u=>u.id!='lamp'&&fit(u,c)&&owner(u.id)==k);
// 이름난 적은 세트를 지닌다: 번개를 쓰는 놈, 서리를 쓰는 놈, 나머지. 그 직업이 입을 수 있는 세트로 이어진다
export function setOf(i,c){const m=UQ[i]?.[5]||[],ok=id=>{const z=SETS.find(z=>z.id==id);return z&&fit(z,c)};if(m.includes('light')&&ok('thor'))return'thor';if((m.includes('cold')||m.includes('curse'))&&ok('mon'))return'mon';const own=SETS.filter(z=>z.c==c&&z.id!='thor');return own[0]?.id||SETS.find(z=>fit(z,c)).id}
// 확률은 모두 화면에 그대로 적는다. dry: 그 보스를 눕히고도 못 얻은 횟수
const mfK=mf=>1+Math.min(1,(mf||0)/400);
export const bossP=(S,k,mf)=>Math.min(.85,(isLast(k)?.26:.12)*mfK(mf)+(S.dr?.[k]||0)*(isLast(k)?.05:.03));
export const nameP=S=>Math.min(.8,.14+(S.dr?.name||0)*.03);
export const aimW=S=>2+.5*(S.an||0);
const has=(S,k)=>S.cod?.[k];
export function bossDrop(S,ctx,k,st,c){const il=diff(ctx.di).il+18,L=table(k,c).filter(u=>lvOf(u.id)<=il);S.dr??={};if(!L.length)return[];const aim=L.find(u=>u.id==S.aim);
 if(R()>=bossP(S,k,st.mf)){S.dr[k]=(S.dr[k]||0)+1;if(aim)S.an=(S.an||0)+1;return[]}
 S.dr[k]=0;const u=pw(L,u=>Math.sqrt(QL[u.id]?.[1]||10)*(u.id==S.aim?aimW(S):has(S,u.id)?1:1.5));if(aim)S.an=u==aim?0:(S.an||0)+1;return[make(il,'unique',u.id,c)]}
export function nameDrop(S,ctx,i,c){S.dr??={};if(R()>=nameP(S)){S.dr.name=(S.dr.name||0)+1;return[]}S.dr.name=0;const z=SETS.find(z=>z.id==setOf(i-1,c)),k=pw([0,1,2],k=>has(S,z.id+k)?1:2.5);let it;for(let n=0;n<40;n++){it=make(diff(ctx.di).il+13,'set',z.p[k][0],c);if(it.st==z.id)break}return it?.st==z.id?[it]:[]}
// ── 2. 오늘 밤 붉은 땅: 판마다, 난이도마다 지역 하나가 붉어진다. 새로고침해도 안 바뀐다(판을 마쳐야 바뀐다)
export const RT={w:['쇠 비가 내린 땅','무기',['weapon','weapon','off']],a:['갑옷이 묻힌 땅','투구와 갑옷',['head','chest']],g:['손발이 묻힌 땅','장갑·허리띠·장화',['hands','legs','feet']],j:['보석이 드러난 땅','반지와 목걸이',['ring','ring','neck']],c:['부적이 걸린 땅','부적',['charm']],s:['돌이 우는 땅','각인돌',null],k:['열쇠가 떨어진 땅','열쇠',null]};
const mul32=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function red(S,di){S.rn??=1+(R()*1e9|0);const r=mul32((S.rn+di*7919)>>>0);r();const K=Object.keys(RT).filter(k=>k!='k'||di>2);return{z:r()*3|0,t:K[r()*K.length|0]}}
export const redTxt=(d,di)=>`${zname(d.z,di)} · ${RT[d.t][1]}`;
export const RED={il:4,hi:1.5,hp:1.15,dm:1.1,el:.62,slot:.6,bh:2.2,bd:1.35,bn:'종지기 홀름'};
// ── 3. 떨어진 물건 하나. 아무 데서나 나오는 고유와 세트는 줄이고, 그 몫을 표적과 붉은 땅으로 옮겼다
export const HI=.42;
export const begin=(S,di)=>({di,red:red(S,di)});
export function rollDrop(S,ctx,st,il,boost,min,hint,c,lk=0){if(min=='weapon')return make(il,'magic','weapon',c);const q=quality((st.mf||0)+lk,(boost||1)*HI,min||''),L=RT[hint]?.[2],sl=L&&R()<RED.slot?L[R()*L.length|0]:undefined;const it=make(il,q,sl=='charm'&&q!='magic'?undefined:sl,c);return hint?deepen(it,rg,mul,tmax):it} // 붉은 땅에서는 깊은 줄을 한 번 더 굴린다
// ── 4. 열쇠 셋과 종탑
export const KEY=[['곳간 열쇠','brute'],['왕의 열쇠','king'],['종탑 열쇠','last']];
const ki=k=>k=='brute'?0:k=='king'?1:2;
export const keyP=(S,k,rd)=>Math.min(.9,(.18+(S.kd?.[ki(k)]||0)*.05)*(rd?.t=='k'?2:1));
export function keyDrop(S,di,k,rd=red(S,di)){if(di<3)return 0;const i=ki(k);S.ks??=[0,0,0];S.kd??=[0,0,0];if(R()<keyP(S,k,rd)){S.ks[i]++;S.kd[i]=0;return 1+i}S.kd[i]++;return 0}
export const keyReady=S=>!!S.ks&&S.ks.every(n=>n>0);
export const keyUse=S=>{S.ks=S.ks.map(n=>Math.max(0,n-1))};
export const LAMP=['sk','res','life','dmg','mf'];
export function lamp(il,c){il=Math.max(52,il);const it=make(il,'unique','bell0',c),u=UNI.find(u=>u.id=='lamp');return Object.assign(it,{n:u.n,i:u.i,u:'lamp',a:LAMP.map(k=>one(k,il,1.25))})}
export function keyLoot(S,di,st,c){const il=diff(di).il+20+FL.il*(S.bt||0),L=UNI.filter(u=>u.id!='lamp'&&fit(u,c)&&lvOf(u.id)<=il),u=pw(L,u=>u.id==S.aim?8:has(S,u.id)?1:3);if(u.id==S.aim)S.an=0;S.bw=(S.bw||0)+1;S.bt=(S.bt||0)+1;return[deepen(lamp(il,c),rg,mul,tmax,.12),deepen(make(il,'unique',u.id,c),rg,mul,tmax,.12)]}
// ── 5. 도감 별: 처음 얻으면 하나, 굴림이 좋으면 둘, 거의 완벽하면 셋. 별이 쌓이면 작은 힘이 늘 붙는다
export const cKey=it=>it.u||it.st+it.sk;
// 그 물건 레벨에서 나올 수 있는 가장 좋은 숫자에 얼마나 가까운가(0~100). 등급이 낮으면 점수도 깎인다
export function score(it){const L=(it.a||[]).map(a=>{const x=info(it,a);return x?x.p*(x.top?1:.62):null}).filter(x=>x!=null);return L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length*100):0}
export const starOf=s=>s>=75?3:s>=50?2:1;
export const stars=S=>{let n=0;for(const k in S.cod||{})n+=starOf(S.cs?.[k]||0);return n};
export const MS=[5,12,20,30,42,55,70,85,100,115];
export const cxLv=S=>{const n=stars(S);return MS.filter(m=>n>=m).length};
export const cxB=S=>{const l=cxLv(S);return{l,mf:l*4,gf:l*4,life:l*.01}};
// 새로 올랐으면 {first, star, up}
export function codUp(S,it){if(it.un||!/unique|set|word/.test(it.g))return null;S.cod??={};S.cs??={};const k=cKey(it),first=!S.cod[k],a=first?0:starOf(S.cs[k]||0),l0=cxLv(S),s=score(it);if(first)S.cod[k]=S.runs||1;if(s>(S.cs[k]??-1))S.cs[k]=s;const star=starOf(S.cs[k]);if(!first&&star<=a)return null;return{k,first,star,up:cxLv(S)>l0?cxLv(S):0}}
// ── 6. 도전 목록: 한 번씩만. 시간 제한도 날짜도 없다
const ct=S=>S.ct??={win:0,cave:0,red:0,b:{}},nb=(S,k)=>ct(S).b[k]||0,uqN=S=>Object.keys(S.uq||{}).length,setN=S=>SETS.filter(z=>[0,1,2].every(k=>S.cod?.[z.id+k])).length,wdN=S=>WORD.filter(w=>S.cod?.[w.id]).length,upM=S=>Math.max(0,...Object.values(S.eq||{}).map(i=>i.up||0));
const G=(id,n,v,need,rw)=>({id,n,v,need,rw});
export const GOAL=[
 ...[[3,{g:1}],[10,{s:4}],[24,{k:1}],[48,{s:12}],[72,{k:3}]].map(([n,r],i)=>G('m'+i,`기술 숙련 별 ${n}개 모으기`,mStars,n,r)),
 ...[[2,{s:4}],[5,{k:1}],[8,{s:8}],[12,{k:1}],[16,{s:12}],[20,{s:12}]].map(([n,r],i)=>G('t'+i,`공포 ${n}단계를 넘기기`,S=>S.rec?.t||0,n,r)),
 ...[[1,{g:2}],[6,{s:6}],[15,{k:1}],[30,{s:12}]].map(([n,r],i)=>G('d'+i,`낀 물건에 깊은 줄 ${n}개`,S=>Object.values(S.eq||{}).reduce((a,i)=>a+(i?deepN(i):0),0),n,r)),
 ...[[5e3,{g:1}],[3e4,{s:3}],[1e5,{g:4}],[2.5e5,{k:1}],[6e5,{s:12}]].map(([n,r],i)=>G('k'+i,`모두 합쳐 ${n.toLocaleString('ko-KR')}마리 눕히기`,S=>S.kills||0,n,r)),
 ...[[3,{g:1}],[12,{s:3}],[30,{k:1}],[60,{s:9}],[100,{g:10}]].map(([n,r],i)=>G('w'+i,`밤을 ${n}번 넘기기`,S=>ct(S).win,n,r)),
 ...['brute','king','boss','lava','dragon'].flatMap((k,i)=>[[i<2?8:4,{g:1}],[i<2?30:12,{s:4}],[i<2?80:30,{k:1}]].map(([n,r],j)=>G(k+j,`${sn(k)} ${n}번 눕히기`,S=>nb(S,k),n,r))),
 ...[[5,{g:1}],[12,{s:3}],[20,{s:12}]].map(([n,r],i)=>G('u'+i,`이름난 적 ${n}가지 눕히기`,uqN,n,r)),
 ...[[6,{g:1}],[25,{s:4}],[70,{k:1}]].map(([n,r],i)=>G('r'+i,`붉은 땅을 살아서 ${n}번 지나기`,S=>ct(S).red,n,r)),
 ...[[10,{g:1}],[40,{s:5}]].map(([n,r],i)=>G('c'+i,`굴지기·납골당지기 ${n}번 눕히기`,S=>ct(S).cave,n,r)),
 ...[[1,{s:3}],[2,{g:3}],[3,{k:1}]].map(([n,r],i)=>G('s'+i,`세트 ${n}벌 다 모으기`,setN,n,r)),
 ...[[1,{s:2}],[4,{s:4}],[7,{s:10}]].map(([n,r],i)=>G('e'+i,`말 ${n}가지 새기기`,wdN,n,r)),
 ...[[7,{g:2}],[10,{s:8}]].map(([n,r],i)=>G('p'+i,`장비 하나를 +${n}까지 올리기`,upM,n,r)),
 ...[[1,{g:3}],[5,{s:8}],[15,{s:12}]].map(([n,r],i)=>G('b'+i,`종탑에서 종지기 ${n}번 눕히기`,S=>S.bw||0,n,r)),
 ...[['q0','물약을 안 마시고 밤을 넘기기','nopot',{g:2}],['q1','5분 50초 안에 밤을 넘기기','fast',{s:3}],['q2','한 밤에 4,500마리 눕히기','many',{s:3}],['q3','서른 번 안으로 맞고 밤을 넘기기','clean',{k:1}]].map(([id,n,f,r])=>G(id,n,S=>ct(S)[f]?1:0,1,r))];
export const rwTxt=(r,S)=>r.g?`금화 ${(r.g*gU(S)).toLocaleString('ko-KR')}`:r.s?`각인돌 ${r.s}개`:`열쇠 ${r.k}개`;
const gU=S=>Math.round(500*diff(Math.min(12,S.un||0)).gold/100)*100;
// 판이 끝났을 때 센다. o: win, di, t, k, pot(마신 물약), hit(맞은 횟수), red(붉은 땅 지남)
export function tally(S,o){const c=ct(S);if(o.win){c.win++;if(o.pot===0)c.nopot=1;if(o.t<350&&!o.w)c.fast=1;if(o.hit!=null&&o.hit<30)c.clean=1}if(o.red)c.red++;if(o.k>=4500)c.many=1}
export const bossUp=(S,k)=>{const b=ct(S).b;b[k]=(b[k]||0)+1},caveUp=S=>ct(S).cave++;
// 새로 이룬 것에 보답을 주고 돌려준다. 돌은 낮은 것부터 고르게
export function claim(S){S.gl??={};const L=[];for(const g of GOAL)if(!S.gl[g.id]&&g.v(S)>=g.need){S.gl[g.id]=S.runs||1;const r=g.rw,o={g};if(r.g){o.gold=r.g*gU(S);S.gold+=o.gold}if(r.s){S.rs??=Array(12).fill(0);for(let i=0;i<r.s;i++)S.rs[Math.min(11,2+(R()*(r.s>7?8:5)|0))]++}if(r.k){S.ks??=[0,0,0];const m=S.ks.indexOf(Math.min(...S.ks));S.ks[m]+=r.k}L.push(o)}return L}
// 거의 다 된 도전 몇 개(끝 화면에서 다음 판의 까닭으로 보인다)
export const nearG=(S,n=3)=>GOAL.filter(g=>!S.gl?.[g.id]&&g.need>1).map(g=>[g,Math.min(1,g.v(S)/g.need)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,n);
// 모의에서 쓰는 이음매
export const goalCheck=(S,o)=>{tally(S,o);return claim(S)},finish=S=>{S.rn=1+(R()*1e9|0)};
