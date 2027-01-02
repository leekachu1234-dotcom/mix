// 떼: 몇 마리를, 얼마나 빨리, 어떤 모양으로 내보내는가. 그리고 수백 마리를 빨리 찾는 칸 나누기와 함께하기용 줄여 보내기
// 숫자는 모두 맨 위에 모아 둔다
import {los} from './cave.js';
const OX=1e5,R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0];
export const H={
 want:[14,40,72,105,135,145],     // 0·1·2·3·4·5분에 살아 있을 마릿수. 땅에 까는 것이 아니라 흘러들어와 쓸린다
 rate:[9,19,29,38,44,46],        // 그때 1초에 몰려올 수 있는 마릿수
 cap:230,phone:.62,party:.1,     // 상한, 휴대폰 몫, 사람 하나마다 더하는 몫
 beat:[17,8,1.3,.3],             // 몰아침 몇 초, 숨 돌림 몇 초, 그때의 세기
 named:[16,7],                   // 이름난 놈이 다가오는 사이(초)와 들쭉날쭉
 hp:.55,dm:.8,                   // 잡몹 생명과 피해의 몫(정예·이름 있는 적·대장은 그만큼 되돌려 준다)
 drop:.34,xp:.36,rage:.42,leech:.4, // 한 마리 몫: 물건·금화, 경험, 푸른 구슬, 처치 회복
 wave:[11,22,24]};               // 첫 물결, 둘째 물결까지, 그 뒤 사이(초)
const at=(A,m)=>{const i=Math.min(A.length-2,m|0);return A[i]+(A[i+1]-A[i])*Math.min(1,m-i)};
// 한꺼번에 너무 많으면 재미없는 것: 쏘는 놈, 되살리는 놈, 뛰어드는 놈
const LIM={archer:16,witch:7,knight:26,sknight:22,stalker:42,wolf:30,bloat:22};
const FAST=[['imp','imp','zombie'],['skeleton','imp','stalker'],['skeleton','beetle','mummy','imp']];
const NM=['피 묻은','굶주린','뼈를 씹는','눈먼','저주받은','불에 그은','맨 먼저 일어난','목 잘린','썩은 왕의','종소리에 미친','무덤을 판','쇠사슬 찬'],NM2=['모로크','순찰자 갈','사냥개 우르','거인 톨','까마귀 네브','형리 바쉬','문지기 오드','누이 실마','백정 그룸','기수 할베르','굴쥐 픽','종복 에단'];
// 대장이 장비를 잰다: soft는 1초에 깎일 수 있는 생명의 몫(넘친 피해는 over만큼만 먹힌다), rage는 이 시간이 지나면 점점 미친다
export const BO={soft:.034,softMid:.07,over:.18,rage:75,rageMid:55,up:1.22};
export const P={
 // 대장이 받는 피해: 아무리 세도 몇 초 만에 녹지는 않는다
 soft(m,dm){m.rw=(m.rw||0)+dm;const t=this.t,c=m.mx*(m.mid?BO.softMid:BO.soft);m.sq=Math.min(c*3,(m.sq??c*3)+c*(t-(m.s0??t)));m.s0=t;if(dm<=m.sq){m.sq-=dm;return dm}const o=m.sq+(dm-m.sq)*BO.over;m.sq=0;return o},
 // 오래 끌면 대장이 6초마다 세진다: 장비가 모자라면 여기서 막힌다
 mad(m){const o=this.t-m.t0-(m.mid?BO.rageMid:BO.rage),n=o>0?1+(o/6|0):0;if(n>(m.en||0)){if(!m.en)this.emit('say','대장이 날뛰기 시작합니다. 더 센 장비가 필요합니다','bad');m.en=n;m.dm*=BO.up;m.sp*=1.05;this.emit('roar',m.id)}},
 hcap(){return H.cap*(this.heroes.some(h=>h.vw<700)?H.phone:1)|0},
 // 지금 있어야 할 마릿수
 hwant(){const t=this.ft/60,ph=this.heroes.some(h=>h.vw<700)?H.phone:1;return Math.min(H.cap*ph,at(H.want,t)*ph*(1+H.party*(this.nP-1)))*(this.calm>this.ft?.8:1)*(this.boss?.65:1)|0},
 hk(k){const l=LIM[k];if(!l)return k;let n=0;for(const m of this.mobs)if(m.k==k)n++;return n<l?k:this.zone>1?'beetle':this.zone?'skeleton':'zombie'},
 // 한 무리를 화면 밖에서 뭉쳐 달려들게 한다
 rush(k,h,an,n){const o=[],b=this.put(k,h,an),rr=26+n*7;b.ru=1;b.st=0;o.push(b);for(let i=1;i<n;i++){const u=R()*TAU,d=Math.sqrt(R())*rr,m=this.add(k,b.x+Math.cos(u)*d*1.3,b.y+Math.sin(u)*d,{q:1});m.st=0;m.ru=1;o.push(m)}return o},
 horde(dt){const t=this.ft,a=this.alive(),L=this.mobs,cap=this.hcap(),ph=cap/H.cap;
  // 1. 몰려온다: 서너 방향의 길목에서 같은 무리끼리 뭉쳐 달려든다. 몰아치는 때와 숨 돌리는 때가 번갈아 온다
  const[bu,bl,hi,lo]=H.beat,cy=t%(bu+bl),bt=cy<bu?hi:lo,rt=at(H.rate,t/60)*ph*bt;this.hb=Math.min(rt*1.3+12,(this.hb||0)+rt*dt);
  const M=this.hmo||=[];for(const q of M)q.t-=dt;for(let i=M.length;i--;)if(M[i].t<=0)M.splice(i,1);while(M.length<(t<40?2:3)){let an,n=0;do an=R()*TAU;while(n++<8&&M.some(q=>Math.cos(q.a-an)>.35));M.push({a:an,t:4+R()*4,k:null})}
  if((this.spT-=dt)<0){this.spT=.16+R()*.2;if(t>=3&&L.length<this.hwant()&&this.hb>=3){const h=pk(a),q=R()<.22?{a:R()*TAU}:pk(M),k=this.hk(q.k&&R()<.55?q.k:q.k=this.kind()),n=Math.min(this.hb|0,k=='witch'||k=='knight'?1:k=='wolf'||k=='sknight'?2+(R()*2|0):k=='archer'?3:5+(R()*(4+t/60)|0));this.hb-=n;this.rush(k,h,q.a+(R()-.5)*.35,n)}}
  // 이름난 놈이 제 무리를 끌고 다가온다
  if(t>18&&!this.boss&&(this.hnm=(this.hnm??4)-dt)<0){this.hnm=H.named[0]+R()*H.named[1];const k=this.hk(pk(t<100?['zombie','stalker','imp']:t<200?['skeleton','sknight','wolf']:['mummy','knight','skeleton'])),h=pk(a),G=this.rush(k,h,R()*TAU,k=='knight'||k=='wolf'||k=='sknight'?3:7),l=G[0];if(l){const nm=pk(NM)+' '+pk(NM2);Object.assign(l,{el:1,nm,hp:l.hp*(7/H.hp),mx:l.mx*(7/H.hp),dm:l.dm*1.3/H.dm,sc:1.22,mo:[]});this.emit('say',nm+' 다가옵니다','bad')}}
  // 2. 첫 무리: 10초 안에 눈앞에서 일어난다
  if(t>1.2&&!this.hw0){this.hw0=1;const h=a[0],s=R()*TAU;for(let i=0;i<16*Math.max(.7,ph)+4;i++){const an=s+(R()-.5)*1.5,d=250+R()*170,x=h.x+Math.cos(an)*d,y=h.y+Math.sin(an)*d*.75;this.emit('rise',x|0,y|0,1);this.add('zombie',x,y,{q:1,x:{st:0}})}}
  // 3. 물결: 에워싸기 → 벽 → 대이동
  if((this.hwT=(this.hwT??H.wave[0])-dt)<0&&!this.boss){const i=this.hwn=(this.hwn||0)+1;this.hwT=i==1?H.wave[1]-H.wave[0]:H.wave[2]+R()*6;const h=pk(a),z=FAST[this.zone],k=pk(z),room=cap-L.length,min=t/60;
   if(i%3==1){const n=Math.min(room,(16+min*8)*ph)|0,o=R()*TAU;for(let j=0;j<n;j++){const m=this.put(k,h,o+j*TAU/n);m.st=0;m.ru=1}if(n>8)this.emit('say','사방에서 떼가 조여 옵니다','bad')}
   else if(i%3==2){const n=Math.min(room,(18+min*7)*ph)|0,o=R()*TAU,c=Math.cos(o),s=Math.sin(o),b=this.put(k,h,o),per=Math.ceil(n/3),x0=b.x,y0=b.y;for(let j=0;j<n-1;j++){const w=((j%per)-per/2)*58,d=(j/per|0)*66,m=this.add(k,x0+c*d-s*w,y0+s*d+c*w,{q:1,x:{st:0}});m.ru=1}}
   else{this.hmg={a:R()*TAU,t:20,k:z};this.emit('say','땅이 울립니다. 큰 떼가 지나갑니다','bad')}}
  const g=this.hmg;if(g){if((g.t-=dt)<=0||this.boss)this.hmg=null;else if((g.s=(g.s||0)-dt)<0){g.s=.35;const h=pk(a),n=Math.min(cap-L.length,(2.6+t/80)*ph+R())|0;for(let j=0;j<n;j++){const m=this.put(pk(g.k),h,g.a+(R()-.5)*.55);m.st=0;m.ru=1}}}
  if(this.corp.length>150)this.corp.splice(0,this.corp.length-150)},
 // ── 칸 나누기: 80칸짜리 네모로 나눠 가까운 것만 본다
 grid(){const g=this.g=new Map();for(const m of this.mobs){const k=(m.x/80|0)*4096+(m.y/80|0),a=g.get(k);if(a)a.push(m);else g.set(k,[m])}this.gt=this.t},
 inR(x,y,r){const o=[],g=this.g;if(!g||this.gt!=this.t||r>330){for(const m of this.mobs){const dx=m.x-x,dy=m.y-y;if(dx*dx+dy*dy<(r+m.r)**2&&m.hp>0&&m.st!=3)o.push(m)}return o}
  const q=r+70,x0=(x-q)/80|0,x1=(x+q)/80|0,y0=(y-q)/80|0,y1=(y+q)/80|0;for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const a=g.get(i*4096+j);if(a)for(const m of a){if(!(m.hp>0)||m.st==3)continue;const dx=m.x-x,dy=m.y-y;if(dx*dx+dy*dy<(r+m.r)**2)o.push(m)}}return o},
 // 가까운 적 n마리(정예·보물은 조금 앞당긴다). 전부 줄 세우지 않고 앞쪽만 고른다
 near_(h,n){const A=[],D=[];for(const m of this.mobs){if(m.hp<=0||m.st==3||!this.see(h,m))continue;const d=(m.x-h.x)**2+((m.y-h.y)*.7)**2-(m.el>1?9e3:m.k=='loot'?6e4:0);let i=D.length;if(i>=n&&d>=D[i-1])continue;if(i<n){D.push(d);A.push(m)}else i--;while(i>0&&D[i-1]>d){D[i]=D[i-1];A[i]=A[i-1];i--}D[i]=d;A[i]=m}return A},
 targets(h,n){if(!this.cv)return this.near_(h,n);const o=[];for(const m of this.near_(h,26)){if(o.length>=n)break;if(los(this.cv.g,h.x-OX,h.y-OX,m.x-OX,m.y-OX))o.push(m)}return o}};
// ── 함께하기: 괴물 한 마리를 글자 열하나로 줄여 보낸다(예전에는 숫자 여덟, 서른 글자쯤)
const B=92,S0=35,C=i=>{const c=S0+i;return String.fromCharCode(c>=92?c+1:c)},D1=(s,i)=>{const c=s.charCodeAt(i);return(c>92?c-1:c)-S0},W=(v,n)=>{let s='';v=v<0?0:v|0;for(let i=0;i<n;i++){s+=C(v%B);v=v/B|0}return s},Q=(s,i,n)=>{let v=0;for(let j=n;j--;)v=v*B+D1(s,i+j);return v};
const X=v=>Math.max(0,Math.min(8463,Math.round(v)+4232));
export function pack(L,KS,ox,oy){let s='';for(const m of L)s+=W(m.id,3)+W(X(m.x-ox),2)+W(X(m.y-oy),2)+W(((KS.indexOf(m.k)+1)*8+(m.d&7))*9+Math.min(8,m.st|0),2)+W(((m.fz>0?1:0)|(m.sl>0?2:0)|(m.stun>0?4:0)|(m.mv===false||m.mv===0?8:0)|(m.el&3)<<4|(m.al?64:0)|(m.cu>0?128:0)|(m.po?.t>0?256:0))*16+Math.max(0,Math.min(15,Math.ceil(m.hp/m.mx*15))),2);return s}
// 받은 글을 예전과 같은 숫자 줄로 되돌린다. 틀린 글자나 너무 긴 글은 버린다
export function unpack(s,ox,oy){const o=[];if(typeof s!='string')return o;for(let i=0;i+11<=s.length&&i<11*420;i+=11){const k=Q(s,i+7,2),f=Q(s,i+9,2),x=Q(s,i+3,2),y=Q(s,i+5,2);if(!(k>=0&&f>=0&&x>=0&&y>=0))continue;const u=k/9|0;o.push(Q(s,i,3),(u>>3)-1,ox+x-4232,oy+y-4232,u&7,k%9,f>>4,Math.round((f&15)/15*100))}return o}
