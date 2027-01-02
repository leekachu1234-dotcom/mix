import {BASE,WB,AFF,UNI,WORD,SETS,QL,STONE,diff} from './data.js';import {CLS,PS,SYN,SK,TREE,ppow} from './cls.js';import {one,holes,CP,SKIL,SKP,SB,spd,hrT,grade,val,SKK,skOf,fitAff,share,wOf,latent,awake,mul} from './roll.js';
import {cxB} from './farm.js';import {deepen} from './deep.js';import {stoneK,stoneN} from './stage.js';import {rg,tmax} from './roll.js';import {pickB,dress,offAff,active,blockP,beltN,GF,offKind} from './gear.js';const R=Math.random,pk=a=>a[R()*a.length|0];
const wp=(L,f)=>{let r=R()*L.reduce((a,x)=>a+f(x),0);for(const x of L)if((r-=f(x))<0)return x;return L[0]};
let uid=Date.now()%1e9;const KC=Object.keys(CLS);
// 높은 등급부터 차례로 굴린다. 득템 보너스는 높은 등급일수록 덜 먹힌다
const QR=[['unique',120,250],['set',110,500],['rare',8,600]];
export function quality(mf,boost=1,min=''){for(const[q,n,k]of QR)if(R()<Math.min(.5,(q=='rare'?Math.min(3,boost):boost)/n*(1+mf*k/(mf+k)/100)))return q;return min=='rare'?'rare':'magic'}
export const stoneRoll=di=>{const n=stoneN(di),K=stoneK(di);let s=0;for(let i=0;i<n;i++)s+=K**i;let r=R()*s;for(let i=0;i<n;i++)if((r-=K**i)<0)return i;return 0};
// 옵션 등급과 범위는 roll.js에 있다
const roll=(ks,il,m)=>ks.map(k=>one(k,il,m));
export const top=it=>grade(it).n;export{val};
const wd=il=>Math.round((9+il*.5)*1.03**il*(.93+R()*.14)*10)/10;
const looks={north:['axe2','hammer'],bone:['skull','staff']};
// 물건 만들기. cls는 줍는 사람의 직업(열에 하나는 다른 직업 무기)
export const make=(il,q,slot,cls='hunter')=>deepen(dress(make0(il,q,slot,cls),cls),rg,mul,tmax);
function make0(il,q,slot,cls){il=Math.max(1,Math.round(il));const un=q!='normal'?{un:1}:{},ok=u=>(!u.c||u.c==cls)&&u.no!=cls;
 if(slot=='charm'||!slot&&q=='magic'&&R()<.09)return charm(il,cls);
 if(q=='unique'){const L=UNI.filter(u=>ok(u)&&(!slot||u.s==slot||u.id==slot)&&(QL[u.id]?.[0]||1)<=il);if(!L.length)q='rare';else{const u=wp(L,u=>QL[u.id]?.[1]||10);
  return{id:++uid,s:u.s,g:q,il,...(u.s=='charm'?{sz:0}:{}),n:u.n,i:u.i,l:u.l,u:u.id,up:0,w:u.s=='weapon'?wd(il)*1.12|0:0,a:roll(u.a,il,1.25),...(u.s=='weapon'?{c:cls}:{}),...un}}}
 if(q=='set'){const L=SETS.filter(ok).flatMap(S=>S.p.map((p,k)=>[S,p,k])).filter(x=>!slot||x[1][0]==slot);if(!L.length)q='rare';else{const[S,p,k]=pk(L);return{id:++uid,s:p[0],g:'set',il,n:p[1],i:p[2],l:p[3],st:S.id,sk:k,up:0,w:p[0]=='weapon'?wd(il)*1.08|0:0,a:roll(p[4],il,1.18),...(p[0]=='weapon'?{c:cls}:{}),...un}}}
 const s=slot||pk(['weapon','weapon','off','head','chest','hands','legs','feet','ring','ring','neck']),wc=s=='weapon'&&!slot&&R()<.1?pk(KC):cls;let b;
 b=pickB(s,il,q,wc);
 const pool=Object.keys(AFF).filter(k=>(s=='off'?offAff(k,b[6]):AFF[k][4].includes(s))&&(!AFF[k][5]||AFF[k][5]==wc)&&(k!='sk'||il>=SKIL)&&k[1]!='_'&&fitAff(k,wc)),n=q=='rare'?3+(R()*3|0):q=='magic'?1+(R()<.55):0,ks=[];while(ks.length<Math.min(n,pool.length)){const k=pk(pool);if(!ks.includes(k)&&(k!='sk'||R()<SKP))ks.push(k)}if(il>=8&&(s=='weapon'||s=='head'||s=='neck'||b[6]=='skull')&&R()<SKK[q]*(b[6]=='skull'?2:1))ks[ks.length-1]=skOf(wc);
 const nm=q=='rare'?pk(['피의','까마귀','무덤','폭풍','검은','짐승','재의','해골','밤의','쇠'])+' '+pk({weapon:wc=='north'?['송곳니','울음','이빨']:wc=='bone'?['속삭임','마디','그늘']:['노래','깃','송곳'],ring:['고리','매듭'],neck:['부적','눈물'],head:['이마','관'],chest:['껍질','가죽'],hands:['손아귀','발톱'],legs:['매듭','똬리'],off:b[6]=='quiver'?['둥지','깃']:b[6]=='skull'?['눈','혀']:['벽','문'],feet:['자국','발굽']}[s]):(ks[0]?AFF[ks[0]][0].trim()+' ':'')+(ks[1]?AFF[ks[1]][1].trim()+' ':'')+b[0];
 return{id:++uid,s,g:q,il,n:nm,b:b[0],i:b[1],l:b[2],up:0,w:s=='weapon'?Math.round(wd(il)*b[5]*10)/10:0,a:roll(ks,il,q=='rare'?1.05:1),so:holes(il,q,s),...(q=='rare'&&il>=8&&R()<.3?{rq:latent(il)}:{}),...(s=='weapon'||b[6]=='quiver'||b[6]=='skull'?{c:b[6]=='quiver'?'hunter':b[6]=='skull'?'bone':wc}:{}),...(b[4]?{im:b[4]}:{}),...un}}
// 부적: 가방에 두기만 하면 힘이 난다. 클수록 세고 자리를 더 먹는다
function charm(il,cls='hunter'){const L=BASE.charm.filter(b=>b[3]<=il),b=pk(L),z=BASE.charm.indexOf(b),ks=[],P=Object.keys(CP);while(ks.length<1+(R()<.4))(k=>ks.includes(k)||fitAff(k,cls)&&ks.push(k))(pk(P));if(z==2&&R()<.16)ks[0]=`t_${R()<.15?pk(KC):cls}${R()*3|0}`;return{id:++uid,s:'charm',g:'magic',il,n:(ks[1]?AFF[ks[1]][1].trim()+' ':'')+AFF[ks[0]][0].trim()+' '+b[0],b:b[0],i:b[1],l:'',sz:z,up:0,w:0,a:ks.map(k=>one(k,il,(CP[k]||1)*(1+z*.55))),un:1}}
// 다시 굴리기 1: 물건 레벨과 부위만 남기고 줄을 통째로 새로(마법·희귀·부적). 강화와 홈은 남는다
export function reroll(it,cls){const c=it.s=='charm'?charm(it.il,cls):make(it.il,it.g,it.s,it.c||cls);delete c.un;if(it.s=='charm'){let n=c;for(let i=0;i<60&&(n.sz||0)!=(it.sz||0);i++){n=charm(it.il,cls);delete n.un}return n}
 if(c.b&&it.b)c.n=c.n.replace(c.b,it.b);for(const k of[...GF,'i','l','c'])if(it[k]!=null)c[k]=it[k];else delete c[k];c.up=it.up||0;c.so=Math.max(it.so||0,c.so||0);if(it.sx)c.sx=it.sx;return c}
// 다시 굴리기 2: 줄은 그대로 두고 숫자만 새로(등급도 다시 정해진다)
export function renum(it){it.a=it.a.map(a=>a[3]||a[0][0]=='t'&&a[0][1]=='_'?a:one(a[0],it.il,mul(it,a[0])));return it}
export const charms=S=>{const u={};return S.inv.filter(i=>i.s=='charm'&&!i.un&&(!i.u||!u[i.u]&&(u[i.u]=1))).slice(0,8)}; // 이름 있는 부적은 같은 것 하나만
// 각인: 마법이나 희귀 물건 하나에 돌 셋을 새긴다
export function inscribe(it,w,cls){const o={};for(const k of GF)if(it[k]!=null&&k!='w')o[k]=it[k];if(o.wr)o.wr=o.wr.map(v=>Math.round(v*1.12));return{...o,id:++uid,s:it.s,g:'word',il:it.il,n:w.n,b:it.b,i:it.s=='weapon'?it.i:w.i,l:it.s=='weapon'?it.l:w.l,u:w.id,up:it.up||0,w:it.w?Math.round(it.w*1.12*10)/10:0,a:roll(w.a,it.il,1.35),...(it.c?{c:it.c,im:it.im}:{})}}
// 희귀 셋을 녹여 새 희귀 하나
export const melt=(L,cls)=>{const il=L.reduce((a,i)=>a+i.il,0)/L.length+2;for(let k=0;k<30;k++){const it=make(il,'rare',L[0].s,cls);if(it.a.length>=4||k==29){delete it.un;return it}}};
export const upm=it=>1+.07*(it.up||0);
export const canWear=(it,cls)=>!it.un&&it.s!='charm'&&(!it.c||it.c==cls);
const PC=['hr','crit','as','red','ms','mf','gf','area','res','cb','pr','eva'];
export function total(S){ // 입은 것 + 찍은 점수 → 전투 숫자
 const C=CLS[S.cls]||CLS.hunter,o={w:6,dmg:0,flat:0,crit:5,cd:50,as:0,life:0,red:C.red,ms:0,reg:0,leech:0,mf:0,gf:0,fire:0,cold:0,light:0,mag:0,area:0,res:0,cb:0,pr:0,eva:0,mn:0,rg:0,hr:0,sk:0,df:0,bp:0,blk:0,wv:.1,pt:beltN(S.eq?.legs),u:{}},sc={},kk={};
 for(const it of[...active(S),...charms({inv:S.inv||[]})]){if(!it||it.un)continue;if(it.w){o.w=it.w*upm(it);if(it.wr)o.wv=Math.min(.5,(it.wr[1]-it.wr[0])/(it.wr[1]+it.wr[0]))}if(it.df)o.df+=it.df*upm(it);if(it.bp)o.bp=it.bp;if(it.u)o.u[it.u]=1;if(it.st)(sc[it.st]??=new Set).add(it.sk);if(it.im&&it.im[0]in o)o[it.im[0]]+=it.im[1];for(const[k,v]of it.a)if(k in o)o[k]+=k=='sk'?v:v*(PC.includes(k)?1+.03*(it.up||0):upm(it));for(const n of it.sx||[])if(SB[n])o[SB[n][0]]+=SB[n][1];if(it.rq&&awake(S,it.rq)&&it.rq[2]in o)o[it.rq[2]]+=it.rq[3];for(const[k,v]of it.a)if(k[1]=='_')kk[k]=(kk[k]||0)+v}
 // sb: 모두 +, tb: 갈래 +(배운 것만), kk의 k_: 그 기술만 +(안 배웠어도)
 const sp=S.sp||{},t=S.stp||{},sb=(o.u.bell0?1:0)+o.sk,TN=TREE[S.cls]?.n||[],tb=k=>{const n=TN.find(n=>n[0]==k);return n&&kk[`t_${S.cls}${n[1]}`]||0};for(const k in PS)if(sp[k])for(const a in PS[k].s)o[a]+=PS[k].s[a]*(sp[k]+sb+tb(k));
 o.dmg+=(t.str||0)*.7;o.crit+=(t.dex||0)*.12;o.as+=(t.dex||0)*.15;o.area+=(t.ene||0)*.15;o.rg=(t.ene||0)*.5;
 const c=sc.crow?.size||0,m=sc.mon?.size||0,h=sc.thor?.size||0,b=sc.bear?.size||0,w=sc.warden?.size||0;if(c>1)o.crit+=12;if(c>2)o.u.crow3=1;if(m>1)o.cold+=45;if(m>2)o.u.mon3=1;if(h>1)o.light+=45;if(h>2)o.u.thor3=1;if(b>2)o.u.bear3=1;if(w>1)o.mag+=45;if(w>2)o.u.warden3=1;o.sets={crow:c,mon:m,thor:h,bear:b,warden:w};if(o.u.angel)o.reg*=3;
 const r=S.rank;o.dmg+=r.atk*4+(S.lv-1)*1.5;const X=cxB(S);o.lifeM=(1+r.life*.05)*(b>1?1.18:1)*(1+X.life);o.gf+=r.gold*8+X.gf;o.mf+=r.mf*6+X.mf;o.life=Math.round((C.life+(S.lv-1)*C.lpl+(t.vit||0)*C.vit+o.life)*o.lifeM);o.red=Math.min(55,o.red);o.as=Math.min(150,o.as);o.crit=Math.min(75,o.crit);o.eva=Math.min(40,o.eva);o.df=Math.round(o.df);o.blk=blockP(o.bp,S);
 o.rev=r.rev;o.mst=S.ms||{};o.sp={...sp};for(const k in o.sp)if(o.sp[k]>0)o.sp[k]+=sb+tb(k);for(const k in kk)if(k[0]=='k'&&SK[k.slice(2)]?.c==S.cls)o.sp[k.slice(2)]=(o.sp[k.slice(2)]||0)+kk[k];o.s1=S.s1||C.start;o.s2=S.lv>=6?S.s2||'':'';// 힘: 속성 피해는 그 속성 기술을 쓰는 몫만큼만, 기술 점수는 무게를 둔 평균으로 셈한다
 let el=0;for(const e of['fire','cold','light','mag'])if(o[e])el+=o[e]*share(S,k=>SK[k].el==e);let p0=0,p1=0;for(const k in SK)if(SK[k].c==S.cls){const w=wOf(S,k);p0+=w*ppow(sp,k);p1+=w*ppow(o.sp,k)}const sg=x=>x>=20?2:x>=10?1:0;let sm=p0?p1/p0:1;for(const k of[o.s1,o.s2])if(k)sm*=1+.06*(sg(o.sp[k]||0)-sg(sp[k]||0));
 const ps=o.pr?Math.min(200,o.pr)/100*share(S,k=>k=='fan'||k=='seek')*.55:0;o.power=Math.round((o.w+o.flat)*(1+(o.dmg+el)/100)*(1+ps)*(1+spd(S.cls,o.as)/100)*sm*(1+o.crit/100*(o.cd/100+.5))*(1+o.area/250+o.cb/150)*10+(o.life+o.reg*6+o.leech*5)*.6*(1+o.ms/400)*(1+.45*o.df/(o.df+40+S.lv*18)+o.blk/300+(o.pt-4)*.02)/(1-o.red/100)/(1-o.eva/100)*(1+Math.min(75+(diff(S.un||0).rp||0),o.res)/300)*(.5+.5*hrT(S.cls,o.hr)/.28));return o}
export const look=S=>{const g=s=>S.eq[s]?.l;return{cls:S.cls||'hunter',main:g('weapon')||'shortbow',feet:g('feet')||'cloth_sandals',legs:g('legs')||'cloth_pants',hands:g('hands')||'cloth_gloves',chest:g('chest')||'cloth_shirt',head:g('head')||'head_long'}};
