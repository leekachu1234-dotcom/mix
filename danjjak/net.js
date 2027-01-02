/* 친구와 둘이 하기.
   두 폰이 같은 씨앗으로 같은 판을 각자 계산하고, "몇 번째 박자에 무엇을 눌렀다"만 주고받는다.
   상대가 "여기까지는 더 누를 것이 없다"고 알려 준 박자까지만 나아가므로 두 화면이 늘 같다.
   받은 것은 모두 남이 보낸 값이라 여기서 하나하나 걸러서 쓴다 */
import {Game,MODES,TILES} from './core.js';import {U,SUP,RELICS,RUNES,TRAITS} from './data.js';import {GEMV} from './tables.js';import {RAIDS,MODS} from './raid.js';
export const VER='c2';
const GR=['C','B','A','S','SS','SSS'],ID=Object.keys(U).filter(k=>U[k].g),num=(x,a,b,d=a)=>typeof x=='number'&&isFinite(x)?Math.min(b,Math.max(a,x)):d,int=(x,a,b,d=a)=>Math.round(num(x,a,b,d)),obj=x=>x&&typeof x=='object'?x:{},arr=x=>Array.isArray(x)?x:[];
/* ---------- 계정: 싸움에 쓰이는 것만 작게 싸서 보낸다 */
export const pack=M=>{const u={},l={},e={},r={},n={};for(const k in M.units)if(M.units[k].lv>1)u[k]=M.units[k].lv;for(const k in M.libs)if(M.libs[k])l[k]=M.libs[k];for(const k in M.equip){const a=(M.equip[k]||[]).map(x=>{const g=x&&M.gems.find(q=>q.uid==x);return g?[g.k,GR.indexOf(g.g)]:0});if(a.some(Boolean))e[k]=a}for(const k in M.relics)if(M.relics[k]>1)r[k]=M.relics[k];for(const k in M.runes)if(M.runes[k])n[k]=M.runes[k];
 const d={};for(const k in M.modOn||{}){const x=(M.mods||[]).find(q=>q.uid==M.modOn[k]);if(x)d[k]=[x.k,x.g]}return{u,l,e,r,n,d,o:Object.keys(M.own||{}).filter(k=>M.own[k]),t:(M.traits||[]).filter(Boolean).map(t=>[t.k,t.val])}};
export const unpack=p=>{p=obj(p);const m={units:{},libs:{},own:{},equip:{},gems:[],relics:{},runes:{},traits:[]};let id=1;for(const k of ID){m.units[k]={lv:int(obj(p.u)[k],1,25)};if(U[k].g==6)m.libs[k]=int(obj(p.l)[k],0,20)}for(const k of arr(p.o))if(SUP.includes(k))m.own[k]=1;
 for(const k of SUP){const a=arr(obj(p.e)[k]).slice(0,3);if(a.length)m.equip[k]=a.map(g=>{g=arr(g);if(!Object.hasOwn(GEMV,String(g[0]))||!GR[g[1]]||!GEMV[g[0]][GR[g[1]]])return null;m.gems.push({uid:id,k:g[0],g:GR[g[1]]});return id++})}
 m.mods=[];m.modOn={};for(const k of SUP){const x=arr(obj(p.d)[k]);if(Object.hasOwn(MODS,String(x[0]))&&[0,1,2].includes(x[1])){m.mods.push({uid:id,k:x[0],g:x[1]});m.modOn[k]=id++}}for(const k in RELICS)m.relics[k]=int(obj(p.r)[k],1,32);for(const k in RUNES)m.runes[k]=int(obj(p.n)[k],0,11);for(const t of arr(p.t).slice(0,5))if(Object.hasOwn(TRAITS,String(arr(t)[0])))m.traits.push({k:t[0],val:num(t[1],0,500)});return m};
export const clean=s=>String(s??'').replace(/[\u0000-\u001f<>&"'`\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,8);
/* ---------- 거울: 화면은 판을 직접 만지지 않고 이 사본을 본다. 손님 쪽은 위아래를 뒤집어 늘 내 자리가 아래에 온다 */
class Mirror{
constructor(sim,me){this.sim=sim;this.me=me;this.map=new WeakMap();this.g=Object.create(Game.prototype);this.g.ev=[];this.sync()}
o(x){if(!x||typeof x!='object')return x;let s=this.map.get(x);if(!s){s={};this.map.set(x,s)}Object.assign(s,x);if(this.me){if(typeof s.z=='number')s.z=-s.z;if(typeof s.fz=='number')s.fz=-s.fz;if(s.uid){if(s.side!==undefined)s.side=1-s.side;if(s.lane!==undefined)s.lane=1-s.lane;if(s.boss==2&&s.own!==undefined)s.own=1-s.own;if(typeof s.aim=='number')s.aim=Math.PI-s.aim;if(typeof s.dir=='number')s.dir=Math.PI-s.dir}}return s}
deep(x){const s=this.o(x);if(!s)return s;if(x.u?.uid)s.u=this.o(x.u);if(x.tgt?.uid)s.tgt=this.o(x.tgt);if(x.lockE?.uid)s.lockE=this.o(x.lockE);return s}
S(S,i){const s=this.o(S);s.i=i;s.units=S.units.map(u=>this.deep(u));for(const k of['seals','tiles'])s[k]=S[k].map(q=>this.o(q));for(const k of['windTile','critTile','contract'])s[k]=this.o(S[k]);return s}
sync(){const a=this.sim,g=this.g,ev=g.ev;for(const k in a)if(!this.own?.has(k))g[k]=a[k];g.ev=ev;if(a.raid){const R=a.raid,p=R.p,fl=L=>L.map(t=>[t[0],-t[1]]);g.raid={...R,boss:this.o(R.boss),p:p&&(this.me?{...p,tiles:[fl(p.tiles[1]),fl(p.tiles[0])]}:p)}}g.en=a.en.map(e=>this.deep(e));g.zones=a.zones.map(z=>this.deep(z));g.fogs=(a.fogs||[]).map(z=>this.deep(z));g.side=this.me?[this.S(a.side[1],0),this.S(a.side[0],1)]:[this.S(a.side[0],0),this.S(a.side[1],1)]}
ev(e){const s={...e};for(const k of['u','e','host'])if(s[k]?.uid)s[k]=this.o(s[k]);if(this.me){for(const k of['z','z2'])if(typeof s[k]=='number')s[k]=-s[k];if(typeof s.side=='number')s.side=1-s.side;for(const k of['from','tiles'])if(Array.isArray(s[k]))s[k]=s[k].map(p=>[p[0],-p[1]])}return s}}
/* ---------- 명령. 판에 넣기 전에 모양을 확인한다 */
const MAP={summon:'t?',merge:'n',mergeAll:'',swap:'n',evolve:'nk',move:'nt',contract:'t',remove:'n',toggle:'n',forge:'n',upgrade:'i',slime:'',trade:'',unseal:'t',bounty:'',buy:'n',pickFlame:'i',pickBless:'i',reroll:''},NAMES=Object.keys(MAP);
const good=(k,a)=>{const f=MAP[k];if(f===undefined)return false;const N=x=>Number.isInteger(x)&&Math.abs(x)<1e9,T=(x,z)=>N(x)&&N(z)&&TILES.some(t=>t[0]==x&&t[1]==Math.abs(z));switch(f){case't?':return a.length==0||a.length==2&&T(a[0],a[1]);case'':return a.length==0;case'n':return a.length==1&&N(a[0]);case'i':return a.length==1&&N(a[0])&&a[0]>=0&&a[0]<3;case't':return a.length==2&&T(a[0],a[1]);case'nk':return a.length==2&&N(a[0])&&SUP.includes(a[1]);case'nt':return a.length==3&&N(a[0])&&T(a[1],a[2])}};
const HZ=30,now=()=>performance.now();
/* ---------- 한 판 */
export class Match{
/** me 0 방장, 1 손님. send(x) 내 칸에 적기, cb 화면에 알리기 */
constructor({mode,seed,me,metas,sp=1,send,cb}){Object.assign(this,{me,send,cb:cb||{},sp,cur:0,want:0,my:12,peer:0,q:[],q0:0,got:0,in:[],mine:[],lastS:-1e9,rtt:160,hs:new Map(),margin:0,pm:0,rate:1,stall:0,solo:false,pe:0,bad:0,over:false,stats:{stall:0,n:0}});
 this.sim=new Game({mode,meta:metas[0],pmeta:metas[1],seed,ai:0,uid0:seed%900*1e5+1e5});this.mi=new Mirror(this.sim,me);const g=this.g=this.mi.g;this.hold={gold:0,stone:0,t:new Set(),u:new Set()};this.mi.own=new Set(['skip','go','step','speed','net']);g.speed=sp;g.net=this;
 for(const k of NAMES)this.mi.own.add(k),g[k]=(s,...a)=>this.cmd(k,a);g.skip=()=>this.cmd('skip',[]);g.go=()=>this.cmd('go',[]);g.step=()=>{};this.flush()}
get lag(){return Math.round(this.rtt/2)}
/* 내가 누른 것 */
cmd(k,a){if(this.over)return{err:'게임이 끝났어요'};const pre=this.check(k,a);if(pre&&(pre.err||pre.no))return pre.no?false:pre;if(this.q.length>=40)return{err:'친구를 기다리고 있어요'};const flip=this.me&&MAP[k]?.includes('t')&&a.length,b=a.filter(x=>x!==undefined).slice();if(flip)b[b.length-1]=-b[b.length-1];
 const c={k,a:b,c:pre||{},f:null},h=this.hold;h.gold+=c.c.gold||0;h.stone+=c.c.stone||0;if(c.c.t)h.t.add(c.c.t);for(const u of c.c.u||[])h.u.add(u);const r={pend:1,ok:true,on:f=>{c.f=f}};
 if(this.solo){this.solos=(this.solos||[]);this.solos.push(c);return r}c.t=this.my;this.mine.push(c);this.q.push([c.t,k,...b]);this.fresh=1;return r}
/* 눌렀을 때 바로 알 수 있는 것은 바로 알려 준다. 아직 처리 중인 값도 셈에 넣는다 */
check(k,a){const g=this.g,S=g.side[0],h=this.hold,G=S.gold-h.gold,M=S.stone-h.stone,P=Game.prototype,find=id=>S.units.find(u=>u.uid==id),E=err=>({err});switch(k){
 case'summon':{if(G<S.sumCost)return E('골드가 모자라요');const key=a.length&&a[0]!==undefined?a[0]+','+a[1]:'';if(key?h.t.has(key)||!P.free.call(g,0,a[0],a[1]):S.units.length+h.t.size>=20-S.seals.length)return key&&h.t.has(key)?{no:1}:E('빈칸이 없어요. 흰 테두리 친구를 눌러 합쳐 보세요');return{gold:S.sumCost,t:key||'r'+Math.random()}}
 case'merge':{if(h.u.has(a[0]))return{no:1};const u=find(a[0]);if(!u)return E('없는 친구예요');if(u.d.g>4&&u.id!='asura')return E('마신은 초월로 키워요');const o=P.mateOf.call(g,0,a[0]);if(!o)return E(u.id=='asura'?'합칠 장승 조각이 하나 더 있어야 해요':'같은 친구가 하나 더 있어야 해요');if(h.u.has(o.uid))return{no:1};return{u:[a[0],o.uid]}}
 case'mergeAll':return S.units.some(u=>u.d.g<5&&P.canMerge.call(g,0,u.uid))?{}:E('합칠 수 있는 짝이 없어요');
 case'swap':{if(h.u.has(a[0]))return{no:1};const u=find(a[0]);if(!u||u.d.g>5)return E('초마신은 바꿀 수 없어요');const c=P.swapCost.call(g,0,u);return M<c?E(`마석이 ${c}개 있어야 해요`):{stone:c,u:[a[0]]}}
 case'evolve':{if(h.u.has(a[0]))return{no:1};if(!find(a[0]))return E('없는 친구예요');if(M<S.evoCost)return E(`마석이 ${S.evoCost}개 있어야 해요`);if(a[1]=='heli'&&S.units.some(o=>o.id=='heli'))return E('비행정은 한 대만 둘 수 있어요');return{stone:S.evoCost,u:[a[0]]}}
 case'move':{const u=find(a[0]);if(!u)return E('없는 친구예요');if(u.g?.focus)return E('집중의 보석을 낀 친구는 옮길 수 없어요');return P.ok.call(g,0,a[1],a[2])?{}:E('내 칸으로만 옮길 수 있어요')}
 case'contract':return P.ok.call(g,0,a[0],a[1])?{}:E('내 칸을 골라 주세요');
 case'remove':case'toggle':return find(a[0])?{}:E('없는 친구예요');
 case'forge':{const u=find(a[0]);if(!u)return E('없는 친구예요');const c=P.forgeCost.call(g,u),b=u.id=='hedge';if(u.forge>=(u.id=='asura'?5:20))return E('끝까지 강화했어요');if(u.forgeT>g.time)return E(`${Math.ceil(u.forgeT-g.time)}초 뒤에 다시 키울 수 있어요`);return(b?G:M)<c?E(b?`골드가 ${c} 있어야 해요`:`마석이 ${c}개 있어야 해요`):b?{gold:c}:{stone:c}}
 case'upgrade':{const c=S.upCost[a[0]];return S.up[a[0]]>=S.upMax?E('끝까지 강화했어요'):M<c?E('마석이 모자라요'):{stone:c}}
 case'slime':return S.noHire>g.wave?E('지금은 슬라임을 부를 수 없어요'):S.slime>=S.slimeMax?E('슬라임이 가득 찼어요'):G<S.slimeCost?E('골드가 모자라요'):{gold:S.slimeCost};
 case'trade':{const c=P.tradeCost.call(g,S);return S.slime<S.slimeMax?E('슬라임을 먼저 가득 채워야 해요'):G<c?E(`골드가 ${c} 있어야 해요`):{gold:c}}
 case'unseal':{const key=a[0]+','+a[1],q=S.seals.find(q=>q.x==a[0]&&q.z==a[1]);if(!q||h.t.has(key))return{no:1};if(q.k=='dead')return E('부서진 칸은 되살릴 수 없어요');const c=P.sealCost.call(g,0);return G<c?E(`골드가 ${c} 있어야 해요`):{gold:c,t:key}}
 case'bounty':return!S.bountyNext?E('현상금을 모두 잡았어요'):S.bountyCd>0?E(`${Math.ceil(S.bountyCd)}초 뒤에 부를 수 있어요`):g.bossT>0?E('가운데 보스가 있을 때는 못 불러요'):{};
 case'pickFlame':case'reroll':return S.flameOpts?k=='reroll'&&!(S.reroll>0)?E('더는 바꿀 수 없어요'):{}:E('고를 불꽃이 없어요');case'pickBless':return S.blessOpts?{}:E('고를 축복이 없어요');
 case'skip':return P.canSkip.call(g)?{}:E('적을 모두 쓰러뜨리면 바로 부를 수 있어요')}return{}}
run(side,k,a,c){let r;const s=this.sim;if(k=='skip')r=s.skip();else if(k=='go')r=s.go();else if(k=='sp'){const n=a[0];if([1,2,3].includes(n)){this.sp=this.g.speed=n;this.cb.speed?.(n,side==this.me)}r=true}else r=s[k](side,...a);
 if(c){const h=this.hold,p=c.c;h.gold=Math.max(0,h.gold-(p.gold||0));h.stone=Math.max(0,h.stone-(p.stone||0));if(p.t)h.t.delete(p.t);for(const u of p.u||[])h.u.delete(u);if(c.f)(this.after=this.after||[]).push([c.f,r])}}
speed(n){if(this.solo){this.run(this.me,'sp',[n]);return}this.mine.push({t:this.my,k:'sp',a:[n],c:{}});this.q.push([this.my,'sp',n]);this.fresh=1}
/* 상대 칸에서 온 것 */
recv(p){if(this.solo||!p)return;const q=arr(p.q).slice(0,64),q0=int(p.i,0,1e7);let gap=q0>this.got;for(let i=0;i<q.length&&!gap;i++){if(q0+i!=this.got)continue;const c=arr(q[i]),t=c[0],k=c[1],a=c.slice(2);this.got++;if(!Number.isInteger(t))continue;if(t<this.peer){this.bad++;continue}if(k=='sp'||k=='skip'||k=='go'||good(k,a)&&a.every((x,j)=>!MAP[k].includes('t')||j<a.length-1||(this.me?x>0:x<0)))this.in.push({t,k,a})}
 if(!gap&&Number.isInteger(p.h)&&p.h>this.peer&&p.h<this.cur+5400)this.peer=p.h;const a=int(p.a,0,this.q0+this.q.length);if(a>this.q0){this.q.splice(0,a-this.q0);this.q0=a;this.fresh=1}
 if(Array.isArray(p.e)&&p.e.length==2){const r=now()-num(p.e[0],0,1e12)-num(p.e[1],0,1e5);if(r>0&&r<5000&&p.e[0]!==this.le){this.le=p.e[0];this.rtt+=(r-this.rtt)*.15}}if(typeof p.t=='number'&&p.t!==this.pt){this.pt=p.t;this.ptAt=now()}
 const mg=this.peer-this.cur;this.margin+=(mg-this.margin)*.2;this.pm+=(num(p.g,-999,999,0)-this.pm)*.3;this.rate=1+Math.max(-.08,Math.min(.08,(this.margin-this.pm)*.006));
 const H=arr(p.s);if(Number.isInteger(H[0])){const m=this.hs.get(H[0]);if(m!==undefined&&m!==H[1]){this.cb.desync?.(H[0]);this.alone('어긋남')}}}
hash(){const g=this.sim;let h=2166136261;const F=new Float64Array(1),B=new Uint32Array(F.buffer),n=x=>{F[0]=x;h=Math.imul(h^B[0],16777619);h=Math.imul(h^B[1],16777619)};n(g.rs);n(g.time);n(g.life);n(g.wave);for(const S of g.side){n(S.gold);n(S.stone);for(const u of S.units){n(u.uid);n(u.x);n(u.z);n(u.cd)}}for(const e of g.en){n(e.hp);n(e.sh);n(e.pos)}return h>>>0}
/* 매 화면 */
frame(dt,pause){const s=this.sim,tn=now();if(!this.solo&&this.fT)dt=Math.min(.6,(tn-this.fT)/1000);this.fT=tn;if(s.over&&!this.over){this.over=true}let k=0;
 if(this.solo){for(const c of this.solos||[])this.run(this.me,c.k,c.a,c);this.solos=[];if(!pause&&!s.over)s.step(dt*this.sp)}
 else if(!s.over){const H=Math.min(this.my,this.peer);if(!pause)this.want=Math.min(this.want+dt*this.sp*HZ*this.rate,this.sp*18);while(this.want>=1&&this.cur<Math.min(this.my,this.peer)&&!s.over){for(const sd of[0,1]){const L=sd==this.me?this.mine:this.in;while(L.length&&L[0].t<=this.cur){const c=L.shift();this.run(sd,c.k,c.a,c.c?c:null)}}s.fix(1/HZ);this.cur++;this.want--;k++;if(this.cur%60==0){const h=this.hash();this.hs.set(this.cur,h);this.hk=[this.cur,h];if(this.hs.size>40)this.hs.delete(this.hs.keys().next().value)}}
  if(k||pause)this.stall=0;else if(this.cur>=this.peer){this.stall+=dt;if(this.want>=1)this.stats.stall+=dt}this.stats.n+=dt;const D=Math.ceil(Math.min(.6,Math.max(.1,(this.rtt*.6+70)/1000))*this.sp*HZ);this.my=Math.max(this.my,this.cur+D);this.flush()}
 this.mi.sync();const g=this.g;for(const e of s.ev)g.ev.push(this.mi.ev(e));s.ev.length=0;if(this.after){const a=this.after;this.after=null;for(const[f,r]of a)f(r)}if(s.over)this.flush()}
flush(force){if(this.solo)return;const n=now();if(n-this.lastS<(this.fresh?34:62)&&!force)return;this.lastS=n;this.fresh=0;this.send({h:this.my,i:this.q0,q:this.q.slice(0,40),a:this.got,g:Math.round(this.peer-this.cur),t:Math.round(n),e:this.pt?[this.pt,Math.round(n-this.ptAt)]:0,s:this.hk||0})}
/* 친구가 나가면 그 자리는 짝꿍이 이어받는다 */
alone(why){if(this.solo)return;this.solo=true;this.stall=0;for(const c of this.mine)(this.solos=this.solos||[]).push(c);this.mine=[];const s=this.sim,i=1-this.me;s.ai=1;s.bot=i;s.acc=0;this.cb.alone?.(why)}}
/* ---------- 대기실 */
export class Lobby{
constructor(on){this.on=on;this.room=null;this.st='off';this.peers=[];this.me={};this.m=null}
async open(){if(this.room)return true;if(this.opening)return this.opening;return this.opening=(async()=>{this.st='wait';this.on();let r=null;try{r=globalThis.claude?await(globalThis.claude.use?.('room')??null):await(await import('./rtc.js')).open()}catch{}this.opening=null;if(!r){this.st='none';this.on();return false}this.room=r;this.st='on';const er=()=>{this.st='none';this.room=null;this.on()};r.onPeers(c=>{this.peers=c.peers;this.see();this.on()},er);r.onConnection?.(b=>{this.conn=b;this.on()},er);this.say();this.on();return true})()}
say(){if(!this.room)return;const P={v:VER,n:this.nick||'친구',f:this.fav||'fox',st:this.me.st||'in',id:this.me.id||0,w:this.me.w||null,rd:this.me.rd?1:0,mode:this.me.mode||null,seed:this.me.seed||0,sp:this.me.sp||1,m:this.me.st&&this.me.st!='play'?this.me.pk:null,g:this.me.g||null,x:this.me.x||null};this.room.presence(P).catch?.(()=>{})}
set(o){Object.assign(this.me,o);this.say();this.on()}
info(p){const q=obj(p?.presence);return{peer:p.peer,ok:q.v===VER,old:!!q.v&&q.v!==VER,n:clean(q.n)||'친구',f:Object.hasOwn(U,String(q.f))&&U[q.f].g?q.f:'fox',st:q.st,id:int(q.id,0,2e9),w:q.w,rd:!!q.rd,mode:MODES.includes(q.mode)||RAIDS.includes(q.mode)?q.mode:'normal',seed:int(q.seed,0,2e9),sp:int(q.sp,1,3),m:q.m,g:q.g,x:q.x}}
list(){return this.peers.filter(p=>!p.sameTab&&p.kind!='agent').map(p=>this.info(p)).filter(p=>p.st)}
peer(id){const p=this.peers.find(p=>p.peer===id&&!p.sameTab);return p?this.info(p):null}
get self(){return this.peers.find(p=>p.sameTab)?.peer}
host(mode,pk,sp){this.mate=null;this.set({st:'host',id:1+(Math.random()*2e9|0),w:null,mode,pk,sp,rd:0,seed:0,g:null})}
join(p,pk){this.mate=p.peer;this.hm=p.m;this.set({st:'join',id:p.id,w:p.peer,pk,rd:0,g:null})}
leave(){if(this.me.st=='host')setTimeout(()=>this.me.st=='in'&&this.room?.close&&!this.me.w&&this.room.close(),300);this.mate=null;this.again=null;this.set({st:'in',id:0,w:null,rd:0,pk:null,seed:0,g:null,x:null})}
/* 방 안의 상대 */
see(){const m=this.me;if(m.st=='host'){const c=this.list().filter(p=>p.ok&&p.st=='join'&&p.id==m.id&&p.w===this.self&&p.m);if(!c.some(p=>p.peer===m.w)){const n=c[0]?.peer||null;if(n!==m.w){this.mate=n;m.w=n;this.say()}}}
 else if(m.st=='join'){const p=this.peer(m.w);if(p?.m)this.hm=p.m;if(!p||p.id!=m.id||!['host','play'].includes(p.st)||p.w&&p.w!==this.self){const why=p&&p.w&&p.w!==this.self?'다른 친구가 먼저 들어갔어요':'방이 닫혔어요';this.leave();this.cbs?.closed?.(why);return}if(p.st=='play'&&p.w===this.self&&p.seed&&this.hm)this.start(p)}
 else if(m.st=='play'&&this.match&&!(this.match.over&&this.peer(this.mate)?.id!=m.id)){const p=this.peer(this.mate);if(p&&p.id==m.id&&p.st=='play'){this.match.recv(obj(p.g));const x=arr(p.x);if(x.length&&x[0]!==this.lx){this.lx=x[0];if(Number.isInteger(x[1]))this.cbs?.emote?.(x[1])}}else if(p&&p.id!=m.id||p&&!['join','play'].includes(p.st))this.match.alone('나감')}
 else if(m.st=='in'&&this.again){const p=this.peer(this.again.peer);if(p?.ok&&p.st=='host'&&p.id!=this.again.id&&!p.w&&p.m){const k=this.again.pk;this.again=null;this.join(p,k);this.set({rd:1})}}}
here(){return!!this.peer(this.mate)}
go(){const p=this.peer(this.me.w);if(!p||!p.rd||!p.m)return false;const seed=1+(Math.random()*2e9|0),m=this.me;this.start({peer:p.peer,mode:m.mode,seed,sp:m.sp},p);return true}
start(h,guest){const host=!!guest,m=this.me,a=unpack(host?m.pk:this.hm),b=unpack(host?guest.m:m.pk),p=host?guest:h;this.who={n:p.n,f:p.f};this.mate=p.peer;this.lx=null;m.st='play';m.seed=h.seed;m.mode=h.mode;m.w=p.peer;m.x=null;m.g=null;
 const mt=this.match=new Match({mode:h.mode,seed:h.seed,me:host?0:1,metas:[a,b],sp:h.sp,send:g=>{m.g=g;this.room?.presence({g}).catch?.(()=>{})},cb:this.cbs?.match});mt.lob=this;this.say();this.cbs?.begin?.(mt,h.mode,host);this.see()}
emote(i){this.me.x=[(this.me.x?.[0]||0)+1,i];this.room?.presence({x:this.me.x}).catch?.(()=>{})}
/** 판이 끝났다. 방장은 곧 새 방을 열고, 손님은 그 방을 기다렸다 들어간다 */
end(){const m=this.me,w={peer:this.mate,id:m.id,pk:m.pk,host:this.match?.me==0,mode:m.mode};this.match=null;this.mate=null;this.set({st:'in',id:0,w:null,rd:0,seed:0,g:null,x:null});return w}}
