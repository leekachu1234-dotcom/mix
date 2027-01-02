// 기술 숙련(규칙): 어느 기술이 얼마나 때리고 몇을 눕혔나를 세고, 별 하나마다 그 기술을 3%씩 자주 쓰게 한다. 화면은 모르는 계산이다
import {SK} from './cls.js';
// 한 밤에 이만큼 눕히면 별 하나, 둘, 셋. 여기 숫자만 고치면 된다
export const CUT=.03,BASE=[400,1000,2200];
// 처음부터 들고 나가 가장 많이 눕히는 넷은 1.5배, 봇이 한 밤에 적게 눕힌 열하나는 0.6배(봇 66판에서 잰 수로 정함)
const KW={fan:1.5,cleave:1.5,teeth:1.5,cry:1.5,orb:.6,whirl:.6,throw:.6,ring:.6,ice:.6,spear:.6,fire:.6,army:.6,plague:.6,armor:.6,stomp:.6};
export const need=(k,n)=>Math.round(BASE[n]*(KW[k]||1)/10)*10;
export const star=(S,k)=>Math.min(3,S.ms?.[k]||0),stars=S=>Object.values(S.ms||{}).reduce((a,n)=>a+n,0);
// 지금 나가는 기술의 이름표. 피해를 셈할 때(dm) 붙고, 날아가는 것·뒤에 터지는 것·타는 땅에도 따라간다
let cur='';export const ky=k=>{cur=k||''},kn=()=>cur,kd=(k,v)=>(cur=k,v);
class Tag extends Array{push(o){if(o.sk_===undefined)o.sk_=cur;return super.push(o)}}
const tag=(s,k)=>{if(!(s[k]instanceof Tag))s[k]=Object.setPrototypeOf(s[k],Tag.prototype)};
export const cds=(h,k)=>1-CUT*(h.st.mst?.[k]||0);
export function mast(Sim){const P=Sim.prototype,O={dm:P.dm,hurt:P.hurt,arrow:P.arrow,step:P.step,reset:P.reset};
 P.reset=function(h){O.reset.call(this,h);h.ts={}};
 P.step=function(dt){tag(this,'later');tag(this,'zones');cur='';O.step.call(this,dt);cur='';
  // 친구에게는 1초에 한 번 제 것만 보낸다
  if(this.mode=='run'&&(this.tsT=(this.tsT||0)-dt)<0){this.tsT=1;for(const h of this.heroes)if(h.remote&&h.ts)this.emit('ts',h.id,Object.entries(h.ts).map(([k,v])=>[k,Math.round(v[0]),v[1]]))}};
 P.dm=function(h,m,el,k){cur=k||'';return O.dm.call(this,h,m,el,k)};
 P.arrow=function(...a){O.arrow.apply(this,a);const p=this.pj[this.pj.length-1];p.sk_=cur};
 P.hurt=function(m,dm,h,el,dx,dy,dot){const a=m.hp,c=cur;O.hurt.call(this,m,dm,h,el,dx,dy,dot);cur=c;if(!(a>0)||!h?.ts)return;const T=h.ts,q=T[c]??=[0,0];q[0]+=a-Math.max(0,m.hp);if(m.hp<=0&&m.k!='grave'){q[1]++;
  // 제 손으로 때리지 않는 두 기술은 그 덕에 눕힌 수를 센다: 저주에 걸린 놈, 함성을 지른 5초 동안
  if(m.cu>0&&h.sk.curse&&c!='curse')(T.curse??=[0,0])[1]++;if(h.rq>0&&h.sk.cry&&c!='cry')(T.cry??=[0,0])[1]++}}}
// 이번 밤의 수로 별이 올랐으면 [기술, 별] 목록을 준다. 한 밤에 여러 개도 된다
export function up(S,T){const L=[];for(const k in T){if(!SK[k]||SK[k].c!=S.cls)continue;let n=star(S,k);while(n<3&&T[k][1]>=need(k,n)){S.ms??={};S.ms[k]=++n;L.push([k,n])}}return L}
// 다음 별에 가장 가까운 기술: [기술, 지금 수, 바라는 수]
export function near(S,T,own){let b=null;for(const k of own){const n=star(S,k);if(n>2)continue;const v=T[k]?.[1]||0,w=need(k,n),q=v/w;if(!b||q>b[3])b=[k,v,w,q]}return b}
