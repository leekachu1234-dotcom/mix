// 계단처럼 몰려오는 떼: 한 판 안에서 일곱 계단, 단계(di)가 오를수록 전체가 커진다. horde.js의 것을 덮어쓴다
// 숫자는 여기 표 하나다. F = 1초에 밀려오는 마릿수(장비가 맞으면 그만큼 쓸린다)
import {H} from './horde.js';const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?a:b);
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0];
export const ST=[0,40,96,140,196,240,280];            // 계단이 바뀌는 때(초). 구르타 88, 오스릭 188 뒤에 한 칸씩
const A=[2.1,2.9,5,7,8.6,10.4,12],Z=[15,19,23,27,30,33,35], // 보통 1막과 지옥 3막
 U=[0,.08,.17,.3,.4,.5,.68,.84,1];                     // 그 사이 어디쯤인가. 공포는 1에서 조금씩 더
export const uOf=di=>di<9?U[di]:Math.min(1.12,1+(di-8)*.012),stepOf=t=>{let i=6;while(i&&ST[i]>t)i--;return i};
export const flowAt=(di,t)=>{const i=stepOf(t),u=uOf(di);return A[i]+(Z[i]-A[i])*u};
// 한 판에 오는 마릿수가 달라도 얻는 것의 총량은 같게: 적게 오는 단계는 한 마리 몫이 크다
const tot=di=>{let s=0;for(let t=0;t<300;t+=5)s+=flowAt(di,t)*5;return s*1.25};export const gain=di=>+(6000/tot(di)).toFixed(3);
// 막마다 주로 오는 것 [막][지역]: [[종류,몫]...]. 막 1은 송장과 꼬마, 막 2는 짐승과 뼈, 막 3은 불 꼬마와 벌레
const K=[[[['zombie',.45],['imp',.32],['stalker',.12],['skeleton',.06],['bloat',.05]],[['skeleton',.4],['zombie',.14],['stalker',.12],['archer',.12],['imp',.1],['witch',.035],['sknight',.05],['wolf',.035]],[['beetle',.3],['mummy',.2],['bloat',.05],['skeleton',.15],['archer',.1],['knight',.07],['witch',.04],['stalker',.09]]],
 [[['skeleton',.4],['stalker',.28],['wolf',.2],['zombie',.12]],[['skeleton',.42],['sknight',.14],['wolf',.14],['archer',.14],['stalker',.12],['witch',.04]],[['skeleton',.34],['mummy',.2],['knight',.14],['sknight',.08],['archer',.12],['wolf',.08],['witch',.04]]],
 [[['imp',.52],['zombie',.2],['beetle',.18],['bloat',.1]],[['imp',.32],['beetle',.26],['skeleton',.17],['mummy',.12],['bloat',.08],['witch',.05]],[['beetle',.36],['imp',.2],['mummy',.2],['bloat',.08],['knight',.08],['witch',.04],['archer',.04]]]];
const FIRST=['zombie','skeleton','imp'],FB=[['zombie','skeleton','beetle'],['skeleton','skeleton','mummy'],['imp','imp','beetle']],RUSH=[[['imp','zombie'],['skeleton','imp','stalker'],['skeleton','beetle','mummy']],[['skeleton','stalker'],['skeleton','skeleton','stalker'],['skeleton','mummy']],[['imp','imp','beetle'],['imp','beetle'],['beetle','beetle','imp']]];
// 계단마다 더해지는 모양. 막마다 차례가 다르다: wall 벽, ring 에워싸기, move 대이동
const ORD=[['wall','ring','move'],['ring','wall','move'],['move','ring','wall']],SAY={two:'양쪽에서 몰려옵니다',wall:'벽처럼 늘어서서 옵니다',ring:'사방에서 떼가 조여 옵니다',move:'땅이 울립니다. 큰 떼가 지나갑니다',lead:'이름난 놈이 떼를 이끌고 옵니다'};
const NM=['피 묻은','굶주린','뼈를 씹는','눈먼','저주받은','불에 그은','맨 먼저 일어난','목 잘린','썩은 왕의','종소리에 미친','무덤을 판','쇠사슬 찬'],N2=['모로크','순찰자 갈','사냥개 우르','거인 톨','까마귀 네브','형리 바쉬','문지기 오드','누이 실마','백정 그룸','기수 할베르','굴쥐 픽','종복 에단'];
export const P={
 flow(){return flowAt(this.di,this.ft)*(1+H.party*(this.nP-1))},
 hwant(){const ph=this.hcap()/H.cap;return Math.min(H.cap*ph,(12+this.flow()*5.5)*ph)*(this.calm>this.ft?.8:1)*(this.boss?.65:1)|0},
 kind(){if(this.sg=='moon'&&R()<.35)return'imp';const t=this.cv?(this.cv.kind?150:60):this.ft,a=this.di%3,z=t<100?0:t<200?1:2;if(t<14)return FIRST[a];const L=K[a][z];let r=R();for(const[k,w]of L)if((r-=w)<0)return k;return L[0][0]},
 hk(k){const l=LIM[k];if(!l)return k;let n=0;for(const m of this.mobs)if(m.k==k)n++;return n<l*(.4+.6*Math.min(1,uOf(this.di)))?k:FB[this.di%3][this.zone]},
 // 벽·에워싸기·대이동
 shape_(w,h,n,say){const k=this.hk(pk(RUSH[this.di%3][this.zone]));if(n<5)return;if(say!==0)this.emit('say',SAY[w],'bad');
  if(w=='ring'){const o=R()*TAU;for(let j=0;j<n;j++){const m=this.put(k,h,o+j*TAU/n);m.st=0;m.ru=1}}
  else if(w=='wall'){const o=R()*TAU,c=Math.cos(o),s=Math.sin(o),b=this.put(k,h,o),per=Math.max(4,Math.ceil(n/3)),x0=b.x,y0=b.y;for(let j=0;j<n-1;j++){const q=((j%per)-per/2)*58,d=(j/per|0)*66,m=this.add(k,x0+c*d-s*q,y0+s*d+c*q,{q:1,x:{st:0}});m.ru=1}}
  else this.hmg={a:R()*TAU,t:14,n}},
 horde(dt){const t=this.ft,a=this.alive(),L=this.mobs,cap=this.hcap(),ph=cap/H.cap,i=stepOf(t),F=this.flow()*ph,ord=ORD[this.di%3],end=ST[i+1]??1e9;this.hg=gain(this.di);
  // 계단이 바뀌기 앞 6초는 숨 돌림. 바뀌는 순간 새 모양이 하나 더해진다
  const rest=end-t<6,w0=rest?.3:1.12;if(this.hst!==i){const up=this.hst!=null&&i>this.hst;this.hst=i;this.hwT=up?1.2:9;this.hfr=up}
  this.hb=Math.min(F*1.6+8,(this.hb||0)+F*w0*.72*dt);
  // 1. 길목: 첫 계단은 한쪽, 둘째부터 양쪽, 넷째부터 셋
  const M=this.hmo||=[],nl=i<1?1:i<3?2:3;for(const q of M)q.t-=dt;for(let j=M.length;j--;)if(M[j].t<=0)M.splice(j,1);while(M.length>nl)M.pop();while(M.length<nl){let an,n=0;do an=R()*TAU;while(n++<8&&M.some(q=>Math.cos(q.a-an)>(nl==2?-.5:.35)));M.push({a:an,t:5+R()*5,k:null})}
  if((this.spT-=dt)<0){this.spT=F<8?.45+R()*.5:.16+R()*.2;const big=F<5?4:F<12?6:8;if(t>=2&&L.length<this.hwant()&&this.hb>=Math.min(3,big)){const h=pk(a),q=i>1&&R()<.2?{a:R()*TAU}:pk(M),k=this.hk(q.k&&R()<.55?q.k:q.k=this.kind()),n=Math.min(this.hb|0,k=='witch'||k=='knight'?1:k=='wolf'||k=='sknight'?2+(R()*2|0):k=='archer'?2+(R()*2|0):big-1+(R()*(3+i*.7)|0));this.hb-=n;this.rush(k,h,q.a+(R()-.5)*.35,n)}}
  // 2. 이름난 놈: 다섯째 계단부터는 큰 떼를 이끈다
  const ny=i<1?26:i<4?17:12;if(t>24&&!this.boss&&!rest&&(this.hnm=(this.hnm??6)-dt)<0){this.hnm=ny+R()*6;const z=K[this.di%3][this.zone],k=this.hk(pk(z.slice(0,3))[0]),G=this.rush(k,pk(a),R()*TAU,(i<4?4:8)+Math.min(6,F/5|0)),l=G[0];if(l){const nm=pk(NM)+' '+pk(N2);Object.assign(l,{el:1,nm,hp:l.hp*(7/H.hp),mx:l.mx*(7/H.hp),dm:l.dm*1.3/H.dm,sc:1.22,mo:[]});this.emit('say',(i<4?nm+' 다가옵니다':jo(nm,'이','가')+' 떼를 이끌고 옵니다'),'bad')}}
  // 3. 눈앞에서 한꺼번에 일어나는 첫 무리: 쓸어 보는 맛. 보통에서는 몸을 푼 뒤 15초쯤, 그 위는 바로
  const q9=this.hw9||0;if(this.di<3&&q9<2&&t>(q9?6.5:.9)&&!this.boss){this.hw9=q9+1;const h=a[0],a9=q9?R()*TAU:2.5;for(let j=0;j<11;j++){const an=a9+(R()-.5)*1.5,d=235+R()*120,x=h.x+Math.cos(an)*d,y=h.y-Math.sin(an)*d*.6+(R()-.5)*60;this.emit('rise',x|0,y|0,1);this.add(FIRST[this.di%3],x,y,{q:1,x:{st:0}})}}const t1=this.di<3?13-this.di*3:1.2;if(t>t1&&!this.hw0&&!this.boss){this.hw0=1;const h=a[0],s=R()*TAU,n=(12+14*Math.min(1,uOf(this.di)))*Math.max(.75,ph)|0;for(let j=0;j<n;j++){const an=s+(R()-.5)*1.1,d=250+R()*130,x=h.x+Math.cos(an)*d,y=h.y+Math.sin(an)*d*.75;this.emit('rise',x|0,y|0,1);this.add(FIRST[this.di%3],x,y,{q:1,x:{st:0}})}}
  // 4. 모양: 계단이 오를 때마다 새것이 먼저 오고, 그 뒤로는 지금까지 나온 것이 섞인다
  if((this.hwT=(this.hwT??9)-dt)<0&&!this.boss&&!rest){const h=pk(a),room=cap-L.length,n=Math.min(room,8+F*1.35)|0,have=ord.slice(0,Math.max(0,Math.min(3,i-1)));this.hwT=i<2?30:17+R()*5;
   if(i==1&&this.hfr){this.emit('say',SAY.two,'bad');const o=R()*TAU;for(const d of[0,Math.PI])this.rush(this.hk(this.kind()),h,o+d,Math.max(5,n/2|0))}
   else if(have.length){const w=this.hfr&&i<5?have[have.length-1]:pk(have);this.shape_(w,h,n);if(i>5)this.shape_(pk(ord),h,Math.min(cap-L.length,n*.6)|0,0)}this.hfr=0}
  const g=this.hmg;if(g){if((g.t-=dt)<=0||this.boss)this.hmg=null;else if((g.s=(g.s||0)-dt)<0){g.s=.35;const h=pk(a),n=Math.min(cap-L.length,Math.max(1,g.n/30+R()))|0;for(let j=0;j<n;j++){const m=this.put(pk(RUSH[this.di%3][this.zone]),h,g.a+(R()-.5)*.55);m.st=0;m.ru=1}}}
  if(this.corp.length>150)this.corp.splice(0,this.corp.length-150)}};
const LIM={archer:16,witch:7,knight:26,sknight:22,stalker:42,wolf:30,bloat:22};
