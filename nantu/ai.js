/* 컴퓨터 상대. 사람처럼 늦게 반응하고, 한꺼번에 몰려들지 않는다 */
import {turn,TAU,CHARGE} from './sim.js';
// lv 0~1: 반응, 막기, 되받아치기가 늘어난다
export class Bot{
 constructor(f,lv,r=Math.random){Object.assign(this,{f,lv,r,tg:null,wait:20+r()*50,think:0,ht:0,hb:0,hc:0,ax:0,ay:0,side:r()<.5?-1:1,bold:.5+r()*.6,seen:null,hab:{},lurk:0,lost:0})}
 pick(g,me){const f=this.f;let b=null,bs=1e9;const on=g.f.filter(o=>o.alive&&o.bot&&o.bot!=this&&o.bot.tg==me).length;
  for(const o of g.f){if(o==f||!o.alive||g.hid(f,o))continue;let s=Math.hypot(o.x-f.x,o.y-f.y)+(o==this.tg?-1.2:0)+(o.hp/o.max)*1.5+this.r();if(o.lazy>240)s-=8;else if(o==me)s+=on>=(1.5+this.lv*2.5)&&g.k<3?7:-.6; // 가만히 쉬는 사람은 표적이 된다
if(o.bot?.tg==f)s-=1;if(s<bs){bs=s;b=o}}this.tg=b}
 step(g,me){const f=this.f,r=this.r,L=this.lv,out={x:0,y:0,a:0,b:0,c:0};if(!f.alive||g.over)return out;
  if(this.ht>0){this.ht--;out.a=1}if(this.hb>0){this.hb--;out.b=1}if(this.hc>0){this.hc--;out.c=1}
  if(g.t%90==0)for(const k in this.hab)this.hab[k]*=.8; // 같은 사람이 계속 때리기만 하면 점점 잘 막는다
  if(--this.think<=0||!this.tg?.alive){this.think=70+r()*110;this.pick(g,me);if(r()<.4)this.side*=-1}
  if(this.tg&&g.hid(f,this.tg)){if(++this.lost>25){this.tg=null;this.think=Math.min(this.think,20)}}else this.lost=0; // 자기장 속으로 사라지면 놓친다
  // 피가 넉넉하면 가끔 자기장에 숨어 있다가 덮친다
  const E0=g.edge(f.x,f.y);if(this.lurk>0){this.lurk--;if(f.hp<f.max*.45)this.lurk=0}else if(g.k>0&&g.k<5&&!g.hot&&E0<2&&f.hp>f.max*.7&&r()<.003+.004*L)this.lurk=420;
  const o=this.tg;if(!o&&!this.lurk){const gx=g.zx-f.x,gy=g.zy-f.y,l=Math.hypot(gx,gy)||1;if(l>1.5){out.x=gx/l*.7;out.y=gy/l*.7}return out}
  if(this.lurk&&f.st=='mv'){const near=o&&!o.fog&&Math.hypot(o.x-f.x,o.y-f.y)<3.4;if(f.hide>60&&near){this.lurk=0;this.wait=0}else{const X=f.x-g.zx,Y=f.y-g.zy,l=Math.hypot(X,Y)||1,e=E0+.9,k=Math.max(-1,Math.min(1,e))*.8;if(g.land(f.x,f.y)<1){this.lurk=0;return out}out.x=X/l*k-Y/l*this.side*.3;out.y=Y/l*k+X/l*this.side*.3;return out}}
  if(!o)return out;if(this.wait>0)this.wait--;
  const dx=o.x-f.x,dy=o.y-f.y,d=Math.hypot(dx,dy)||1,A=Math.atan2(dy,dx),R=f.K.reach;let gx=0,gy=0;
  // 나를 노리는 공격이 오면 막는다. 못 막을 때도 있다
  for(const q of g.f){if(q==f||!q.alive||q.st!='atk'||q.mv=='ct'||g.hid(f,q))continue;const w=q.w-q.t;if(w<0||w>7)continue;const e=Math.hypot(q.x-f.x,q.y-f.y);if(e>q.K.reach+.8||Math.abs(turn(q.dir,Math.atan2(f.y-q.y,f.x-q.x)))>1.1)continue;const k=q.i*1e6+g.t-q.t;if(this.seen==k)continue;this.seen=k;const h=this.hab[q.i]=Math.min(8,(this.hab[q.i]||0)+1);if(r()<.05+L*.34+Math.max(0,h-2)*(.02+L*.09)&&(f.st=='mv'||f.st=='gr')){this.hb=3;this.ht=0}}
  for(const b of g.b){if(b.by==f)continue;const e=Math.hypot(b.x-f.x,b.y-f.y);if(e<2.2&&e>1&&b.seen!=f.i&&(f.x-b.x)*b.vx+(f.y-b.y)*b.vy>0){b.seen=f.i;if(r()<.08+L*.3)this.hb=3;else if(r()<.5){gx+=-b.vy*.1;gy+=b.vx*.1}}}
  const low=f.hp<f.max*.35&&d>2.4&&r()<.9,dz=o.st=='dizzy';
  if(f.st=='cs'){out.x=dx/d;out.y=dy/d;if(f.t<CHARGE+4&&f.mp>=40&&this.big)out.c=1;return out}
  if(f.ctr&&d<R+1.6&&!this.ht&&r()<.12+L*.25){this.ht=3}
  if(f.st=='atk'&&f.hitAny&&!this.ht&&r()<(.05+.13*L)*this.bold)this.ht=2;
  if(this.wait<=0&&(f.st=='mv')&&!this.ht&&!this.hb){
   if(f.K.cast&&d>2.8&&d<9&&f.mp>=10&&r()<.5){this.big=f.mp>=40&&r()<.35+L*.3;this.hc=this.big?CHARGE+5:3;out.c=1;this.wait=60+r()*80*(1.4-L)}
   else if(f.mp>75&&d>4&&d<8&&r()<.01+.02*L){this.big=0;this.hc=3;this.wait=50}
   else if(d<R*(dz?1.3:1.14)&&!(['down','up','air'].includes(o.st)||o.inv)){this.ht=3;this.wait=(26+r()*64)*(1.55-L*.95)/this.bold*(g.k>2||o.lazy>240?.3:1)}}
  // 무기 끝 거리를 지키며 옆으로 돈다. 때릴 차례면 파고든다
  const keep=f.K.cast?5.2:this.wait>14?R+1.0+.5*(1-this.bold):R*.86,e=d-keep,s=Math.abs(e)<.12?0:Math.max(-1,Math.min(1,e*1.3));
  if(low){gx-=dx/d*(d<5?1:0);gy-=dy/d*(d<5?1:0)}else{gx+=dx/d*s;gy+=dy/d*s;if(this.wait>10&&d<keep+1.5){gx+=-dy/d*.55*this.side;gy+=dx/d*.55*this.side}}
  if((low||f.mp<15)&&g.orb.length){const q=g.orb.find(q=>Math.hypot(q.x-f.x,q.y-f.y)<5);if(q){gx=q.x-f.x;gy=q.y-f.y}}
  // 물과 자기장과 바위를 피한다
  const W=g.land(f.x,f.y);if(W<1.5){const k=(1.5-W)*1.3,l=Math.hypot(f.x,f.y)||1;gx-=f.x/l*k;gy-=f.y/l*k}
  const E=Math.min(E0,g.ahead(f.x,f.y)),z=g.hot?g.next:{x:g.zx,y:g.zy},sf=Math.min(.9,g.size*.1);if(E<sf&&g.size>.5){const k=Math.min(2.2,(sf-E)*1.2),l=Math.hypot(f.x-z.x,f.y-z.y)||1;gx-=(f.x-z.x)/l*k;gy-=(f.y-z.y)/l*k}
  for(const q of g.rock){if(q.gone)continue;const X=f.x-q.x,Y=f.y-q.y,l=Math.hypot(X,Y);if(l<q.r+1.1){gx+=(X/l*.7-Y/l*this.side*.8);gy+=(Y/l*.7+X/l*this.side*.8)}}
  let l=Math.hypot(gx,gy);if(l>1){gx/=l;gy/=l}else if(l<.15){gx=gy=0}
  if(l<.3&&d<R+2.2){gx=dx/d*.16;gy=dy/d*.16} // 상대를 바라본다
  this.ax+=(gx-this.ax)*.18;this.ay+=(gy-this.ay)*.18;out.x=this.ax;out.y=this.ay;return out}
}
/* 판마다 나오는 사람들. n: 지금까지 이긴 판 */
export const NAME={dokkaebi:'도깨비',minion:'달그락',rogue:'샛바람',warrior:'쇠고집',mage:'붉은 삿갓',knight:'강철 나리'};
export function cast(n){const list=['minion','minion','minion','rogue','minion','warrior','minion','mage','rogue','minion','warrior'];
 if(n>0)list[4]='rogue';if(n>1)list[10]='knight';if(n>2)list[6]='mage';if(n>3)list[9]='warrior';if(n>5)list[0]='knight';
 return{list,lv:Math.min(1,.12+n*.085),hp:1+Math.min(.8,n*.04),pow:Math.min(1.25,.62+n*.05)}}
