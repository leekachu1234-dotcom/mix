// 어젯밤의 나(규칙): 지난 판에 쓰러진 내 몸이 다음 밤 그 자리에 누워 있다.
// 밟으면 내 기술을 쓰며 일어나고, 눕히면 그때의 가장 센 기술과 좋은 물건을 돌려준다.
// 그림도 소리도 모른다. sim.js 끝에서 hook(Sim) 한 줄로 붙는다.
import {MOB} from './data.js';import {SK,CLS} from './cls.js';import {AB} from './uniq.js';
const R=Math.random,TAU=Math.PI*2;
// 직업마다 몸 하나. me가 있으면 사냥꾼 그림으로 그린다
const B={n:'어젯밤의 몸',xp:12,snd:'ghost',r:17,w:5};
Object.assign(MOB,{meh:{...B,hp:20,sp:96,dm:14,rg:60,me:'hunter'},men:{...B,hp:20,sp:112,dm:16,rg:72,me:'north'},meb:{...B,hp:19,sp:88,dm:14,rg:58,me:'bone'}});
export const GK={hunter:'meh',north:'men',bone:'meb'},NTH=['','하룻밤째','이틀째','사흘째'],HPK=[11,19]; // HPK: 생명 배수 [보통, 그 위]. 늦게 깨울수록 더 질기다(40초마다 한 배)
// ── 남이 준 값은 모두 검사한다(링크와 친구 기기에서 온다)
const N=(v,a,b,d)=>typeof v=='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):d;
export function clean(g){if(!g||typeof g!='object'||!CLS[g.c])return null;const id=String(g.id||'');if(!/^[a-z0-9]{4,12}$/.test(id))return null;
 const sk=(Array.isArray(g.sk)?g.sk:[]).filter(q=>Array.isArray(q)&&Object.hasOwn(SK,q[0])&&SK[q[0]].c==g.c).slice(0,4).map(q=>[q[0],N(q[1],1,5,1)|0]);if(!sk.length)sk.push([CLS[g.c].start,1]);
 const nm=[...String(g.nm||'').replace(/[^\p{L}\p{N} ]/gu,'').trim()].slice(0,8).join('')||CLS[g.c].n.slice(0,8);
 return{id,nm,c:g.c,sk,di:N(g.di,0,99,0)|0,t:N(g.t,0,3600,0)|0,k:N(g.k,0,1e6,0)|0,lv:N(g.lv,1,999,1)|0,n:N(g.n,1,3,1)|0,fr:g.fr?1:0}}
export const list=a=>(Array.isArray(a)?a:[]).slice(0,2).map(clean).filter(Boolean);
// ── 기술마다 하는 짓. 모두 예고가 먼저 보인다
const live=(s,m,t,f)=>s.later.push({t,f:()=>{if(m.hp>0&&!s.over)f()}});
const as=(k,el)=>(s,m,h)=>{const o=m.mo;m.mo=el?[el]:[];AB[k](s,m,h);m.mo=o}; // 이름 있는 적의 기술을 빌려 쓴다
const volley=n=>(s,m)=>{for(let w=0;w<2;w++)live(s,m,.25+w*.4,()=>{const q=s.near(m.x,m.y);if(!q)return;const a=Math.atan2(q.y-m.y,q.x-m.x);for(let i=0;i<n;i++)s.foe(m,a+(i-(n-1)/2)*.2,270,m.dm*.55,'arrow')})};
const thrust=fx=>(s,m,h)=>{const a=Math.atan2(h.y-m.y,h.x-m.x),L=480;m.stun=Math.max(m.stun,.7);s.emit('tel','l',m.x|0,m.y|0,L,a,.7);live(s,m,.68,()=>{if(fx=='beam')s.emit('beam',m.x|0,m.y|0,m.x+Math.cos(a)*L|0,m.y+Math.sin(a)*L|0,1);else s.emit('spikes',m.x|0,m.y|0,L,a);s.line(m,L,a,42,m.dm*1.25,fx=='beam'?'light':'')})};
const rain=el=>(s,m)=>{for(let i=0;i<4;i++)live(s,m,i*.22,()=>{const q=s.near(m.x,m.y);if(!q)return;const x=q.x+(i?(R()-.5)*240:0),y=q.y+(i?(R()-.5)*240:0);s.emit('tel','c',x|0,y|0,78,0,.8);live(s,m,.8,()=>{s.emit('boom',x|0,y|0,78);s.blast(x,y,78,m.dm*1.1,el)})})};
const raise=(s,m)=>{s.emit('roar',m.id);for(let i=0;i<5;i++){const a=i*TAU/5,x=m.x+Math.cos(a)*85,y=m.y+Math.sin(a)*85;s.emit('rise',x|0,y|0,1);live(s,m,.5,()=>{s.add('skeleton',x,y,{hp:.8,x:{st:0}})})}};
export const ACT={fan:volley(5),seek:volley(4),throw:volley(3),bolt:thrust('beam'),spear:thrust('beam'),teeth:thrust(),bspear:thrust(),slam:as('slam'),fire:rain('fire'),sky:as('storm'),hammer:as('storm'),corpse:rain('fire'),ring:as('spiral'),orb:as('spiral','cold'),wisp:as('spiral'),ice:as('ring','cold'),stomp:as('ring','cold'),armor:as('ring'),cleave:as('leap'),whirl:as('charge'),cry:as('bell'),plague:as('fog'),curse:as('fog'),army:raise};
export const P={
 // 판이 시작될 때 사람마다 제 몸을 눕혀 둔다. 첫 화면에 바로 보이는 거리
 fallPlant(){this.falls=[];let i=0;for(const h of this.heroes)for(const g of list(h.st?.gh||h.gh)){const a=-.62-i*.85,f={id:this.nid++,x:h.x+Math.cos(a)*330|0,y:h.y+Math.sin(a)*290|0,own:h.id,g,c:0};i++;this.falls.push(f);this.emit('fallp',f.id,f.x,f.y,f.own,g.nm,g.c,g.n,g.fr)}},
 fallWake(f){this.falls=this.falls.filter(q=>q!==f);const g=f.g,k=GK[g.c],e=HPK[this.di>2?1:0]*(1+this.ft/40)*(this.D.eh||1)*(1+.3*(g.n-1))*(g.id=='firstnight'?1.5:1),m=this.add(k,f.x,f.y,{x:{st:0,at:0,el:2,mo:[],w:6,sc:1.1,gh:g,own:f.own,ac:1.1,ai:0}});m.hp*=e;m.mx*=e;m.dm*=(1+.1*(g.n-1))*(g.id=='firstnight'?.55:1);m.nm=`${g.nm} · ${NTH[g.n]} ${MOB[k].n}`;this.calm=this.ft+10;this.emit('fallw',f.id,m.id,g.nm,g.n,f.own,g.fr);return m},
 fallStep(dt){if(this.mode!='run'||this.over||this.pause>0)return;if(!this.cv&&this.falls?.length)for(const f of[...this.falls]){const n=this.alive().some(h=>Math.hypot(h.x-f.x,h.y-f.y)<52);f.c=n?f.c+dt:0;if(f.c>.35)this.fallWake(f)}
  for(const m of this.mobs){if(!m.gh||m.hp<=0||m.stun>0||m.fz>0||m.st==1)continue;const h=this.near(m.x,m.y);if(!h||Math.hypot(h.x-m.x,h.y-m.y)>600)continue;if((m.ac-=dt)>0)continue;const[k]=m.gh.sk[m.ai++%m.gh.sk.length];m.ac=2.7*(m.hp<m.mx*.4?.72:1);this.emit('fallc',m.id,k);ACT[k]?.(this,m,h)}},
 // 눕혔다: 물건은 모두에게, 기술은 주인에게
 fallDown(m){const g=m.gh;for(const q of this.heroes)if(!q.dead){this.drop(q,m,2.4,1,6,'rare');if(g.n>1)this.drop(q,m,1.8,g.n-1,3);if(g.n>1)this.emit('stone',q.id,m.x|0,m.y+30|0);for(let i=0;i<4;i++)this.emit('gold',q.id,m.x+(R()-.5)*130|0,m.y+(R()-.5)*130|0,Math.round((6+R()*7)*this.D.gold*(1+(q.st.gf||0)/100)))}
  const o=this.heroes.find(h=>h.id==m.own),[k]=g.sk[0];let l=0;if(o&&!o.dead&&g.c==o.cls&&!o.ev[SK[k].ev]){const a=o.sk[k]||0;if(a?a<5:Object.keys(o.sk).length<this.D.sl)l=o.sk[k]=Math.min(5,a?a+1:g.n)}
  if(!l&&o&&!o.dead)this.emit('chest',o.id,m.x|0,m.y|0);this.emit('fallb',m.own,g.id,l?k:'',l,m.x|0,m.y|0,g.nm,g.fr)}};
// 있는 함수를 감싸기만 한다. 다른 담당이 sim.js 안을 고쳐도 겹치지 않는다
export function hook(Sim){const p=Sim.prototype;if(p.fallStep)return;Object.assign(p,P);const{start,step,kill,town}=p;
 p.town=function(){this.falls=[];return town.call(this)};
 p.start=function(...a){const r=start.apply(this,a);this.fallPlant();return r};
 p.step=function(dt){const r=step.call(this,dt);this.fallStep(dt);return r};
 // 보스가 나올 때 떼를 조용히 치우는데, 어젯밤의 몸은 남긴다. 밤이 끝나면 함께 사라진다
 p.kill=function(m,h,el,quiet,dm){if(!m.gh)return kill.call(this,m,h,el,quiet,dm);if(quiet&&!this.over||!this.mobs.includes(m))return;const r=kill.call(this,m,h,el,quiet,dm);if(!quiet)this.fallDown(m);return r}}
