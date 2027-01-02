// 게임 규칙만 있는 곳. 그림도 소리도 모르고, 일어난 일은 ev 목록으로 내보낸다(방장 컴퓨터에서만 돈다)
import {SK,EV,MOB,MODS,RUN,diff} from './data.js';
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v;
export class Sim{
 constructor(){this.ev=[];this.heroes=[];this.town()}
 emit(...a){this.ev.push(a)}
 town(){Object.assign(this,{mode:'town',t:0,mobs:[],pj:[],zones:[],corp:[],later:[],portal:null,kills:0,lv:1,xp:0,nx:6,di:0,D:diff(0),pause:0,nid:1,boss:null,zone:0,over:0});
  this.heroes.forEach((h,i)=>{this.reset(h);h.x=-40+i*55;h.y=150+(i%2)*60})}
 reset(h){Object.assign(h,{sk:{},pa:{},ev:{},cds:{},hp:h.st.life,mx:h.st.life,dead:0,inv:0,pot:4,rage:0,rev:h.st.rev||0,hc:0,hist:[],dn:0,mist:0,heart:1,pick:0,still:0,stepT:0,stormT:0,kl:0,fz:0,first:0})}
 join(id,nm,st,look,vw=640,vh=1300){const h={id,nm,st,look,vw,vh,x:0,y:200,vx:0,vy:0,d:7,sh:0};this.reset(h);h.x=-40+this.heroes.length*55;h.y=170;this.heroes.push(h);return h}
 leave(id){this.heroes=this.heroes.filter(h=>h.id!=id);if(this.mode=='run'){const n=Math.max(1,this.heroes.length),k=(1+.5*(n-1))/(1+.5*(this.nP-1));this.nP=n;this.hpM*=k;for(const m of this.mobs){m.hp*=k;m.mx*=k}}}
 stats(h,st,look){const q=h.hp/h.mx;h.st=st;h.look=look;if(this.mode=='town'){h.hp=h.mx=st.life;h.rev=st.rev||0}else this.maxhp(h,q)}
 maxhp(h,q){h.mx=Math.round(h.st.life*(1+.12*(h.pa.regen||0)));h.hp=Math.min(h.mx,h.mx*q)}
 start(di){const hs=this.heroes;this.town();Object.assign(this,{mode:'run',di,D:diff(di),spT:.5,elT:55,evT:110,spawned:0});hs.forEach((h,i)=>{this.reset(h);h.x=i*50;h.y=i%2*50;h.sk.fan=1;h.inv=2});this.nP=hs.length;this.hpM=this.D.hp*(1+.5*(this.nP-1));this.emit('run',di)}
 alive(){return this.heroes.filter(h=>!h.dead)}
 near(x,y){let b=null,bd=1e9;for(const h of this.heroes){if(h.dead)continue;const d=(h.x-x)**2+(h.y-y)**2;if(d<bd){bd=d;b=h}}return b}
 // ── 한 걸음
 step(dt){this.t+=dt;for(const h of this.heroes)this.moveHero(h,dt);if(this.mode!='run')return;if(this.over){this.overT+=dt}
  const T=this.t;this.zone=T<100?0:T<200?1:2;
  for(let i=this.later.length;i--;){const l=this.later[i];if(!l)continue;if((l.t-=dt)<=0){this.later.splice(i,1);l.f()}}
  this.spawn(dt);this.grid();for(const h of this.heroes)if(!h.dead)this.fight(h,dt);this.mobsStep(dt);this.shots(dt);
  for(let i=this.zones.length;i--;){const z=this.zones[i];z.t-=dt;z.k-=dt;if(z.k<=0){z.k=.4;for(const m of this.inR(z.x,z.y,z.r))this.hurt(m,z.dm,z.h,'fire',0,0,1)}if(z.t<=0)this.zones.splice(i,1)}
  for(let i=this.corp.length;i--;)if((this.corp[i].t-=dt)<=0)this.corp.splice(i,1);
  if(this.nP>1&&!this.over)this.help(dt);if(this.portal&&!this.portal.used){const a=this.alive(),n=a.filter(h=>Math.hypot(h.x-this.portal.x,(h.y-this.portal.y))<70).length;this.portal.c=n&&n==a.length?this.portal.c+dt:0;if(this.portal.c>1){this.portal.used=1;this.emit('end',1)}}}
 moveHero(h,dt){if(h.dead)return;const l=Math.hypot(h.vx,h.vy);if(!h.remote){if(l>.05){const s=178*(1+h.st.ms/100+.05*(h.pa.speed||0))*(h.fz>0?.6:1)*Math.min(1,l)/l;h.x+=h.vx*s*dt;h.y+=h.vy*s*dt*1.25}}
  if(l>.05){h.d=dir(h.vx,h.vy);h.still=0;h.mov=1}else{h.still+=dt;h.mov=0}h.sh-=dt;h.fz-=dt;
  if(this.mode=='town'){const r=Math.hypot(h.x/430,(h.y)/620);if(r>1){h.x/=r;h.y/=r}return}
  h.inv-=dt;h.mist-=dt;h.hc-=dt;const rg=h.st.reg+.8*(h.pa.regen||0);h.hp=Math.min(h.mx,h.hp+rg*dt)}
 // ── 몬스터 내보내기
 spawn(dt){if(this.over)return;const t=this.t,a=this.alive();if(!a.length)return;
  if(this.boss){if(this.mobs.length<14+this.nP*4&&(this.spT-=dt)<0){this.spT=.9;this.put(this.kind(),pk(a))}return}
  if(t>=RUN){this.bossIn();return}
  const min=t/60,floor=Math.min(150,(t<12?8:[16,38,62,84,104,118][min|0]+([22,24,22,20,14,0][min|0])*(min%1))*(1+.22*(this.nP-1)))*(this.calm>t?.7:1);
  this.spT-=dt;if(this.spT<0&&this.mobs.length<floor){this.spT=.34;const h=pk(a),k=this.kind(),n=k=='imp'?6+(R()*5|0):k=='witch'||k=='knight'?1:k=='archer'?2+(R()*3|0):3+(R()*4|0)+(min*1.4|0),an=R()*TAU;for(let i=0;i<n;i++)this.put(k,h,an+(R()-.5)*.34)}
  if((this.elT-=dt)<0){this.elT=70;this.elite(pk(a))}
  if((this.evT-=dt)<0){this.evT=95;const h=pk(a),g=this.add('grave',h.x+(R()<.5?-1:1)*(130+R()*90),h.y-180-R()*120);g.spT=1;this.emit('say','저주받은 묘비가 솟았습니다. 부수면 상자가 나옵니다','bad')}}
 kind(){const t=this.t,r=R();if(t<100)return r<.55||t<14?'zombie':r<.9||t<60?'imp':'skeleton';if(t<200)return r<.4?'skeleton':r<.58?'zombie':r<.74?'imp':r<.9?'archer':r<.94?'witch':'beetle';return r<.34?'beetle':r<.6?'skeleton':r<.74?'archer':r<.84?'knight':r<.89?'witch':'imp'}
 put(k,h,an=R()*TAU){const c=Math.cos(an),s=Math.sin(an),w=h.vw/2+70,v=h.vh+120,q=Math.min(w/Math.max(.001,Math.abs(c)),v/Math.max(.001,Math.abs(s)));return this.add(k,h.x+c*q+(R()-.5)*120,h.y+s*q+(R()-.5)*160)}
 add(k,x,y,o={}){const b=MOB[k],g=1.2**(this.t/60),hp=b.hp*this.hpM*g*(o.hp||1);const m={id:this.nid++,k,x,y,d:0,st:k=='zombie'&&R()<.2&&!o.q||k=='beetle'?3:0,at:k=='beetle'?.6:.9,hp,mx:hp,dm:b.dm*this.D.dm*1.07**(this.t/60)*(o.dm||1),sp:b.sp*(.88+R()*.24)*(o.sp||1),r:b.r,cd:R(),stun:0,fz:0,kx:0,ky:0,el:0,w:b.w,sc:1,...o.x};if(m.st==3){const h=this.near(x,y);if(h&&k=='beetle'){m.x=h.x+(R()-.5)*420;m.y=h.y+(R()-.5)*620}}this.mobs.push(m);this.spawned++;return m}
 elite(h){const t=this.t,k=t<100?pk(['zombie','imp']):t<200?pk(['skeleton','zombie']):pk(['skeleton','beetle','knight']),ks=Object.keys(MODS),mo=[];while(mo.length<this.D.mod){const q=pk(ks);if(!mo.includes(q))mo.push(q)}
  const an=R()*TAU,l=this.put(k,h,an),hm=(k=='knight'?5:11)*(mo.includes('stone')?1.5:1);Object.assign(l,{st:0,el:2,mo,hp:l.hp*hm,mx:l.mx*hm,dm:l.dm*(mo.includes('strong')?1.9:1.35),sp:l.sp*(mo.includes('fast')?1.6:1.1),sc:1.35,w:4,nm:mo.map(q=>MODS[q]).join(' ')+' '+MOB[k].n,tl:3});
  for(let i=0;i<5;i++){const m=this.add(k,l.x+(R()-.5)*120,l.y+(R()-.5)*160,{hp:2.2,x:{el:1,st:0}});m.mo=mo.filter(q=>q=='fast');m.sp=l.sp}this.calm=t+12;this.emit('elite',l.id,l.nm)}
 bossIn(){const h=pk(this.alive());for(const m of this.mobs)if(m.k!='grave'&&R()<.6)this.kill(m,null,'phys',1);const b=this.add('boss',h.x,h.y-300,{x:{st:0,sc:1}});b.hp=b.mx=MOB.boss.hp*this.hpM*(this.nP>1?1+.1*this.nP:1);b.cd=2;b.ph=0;b.t0=this.t;b.nm=MOB.boss.n;b.el=3;this.boss=b;this.spT=3;this.emit('boss',b.id)}
 // ── 찾기
 grid(){const g=this.g=new Map();for(const m of this.mobs){const k=(m.x/80|0)*4096+(m.y/80|0);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(m)}}
 inR(x,y,r){const o=[];for(const m of this.mobs){const dx=m.x-x,dy=m.y-y;if(dx*dx+dy*dy<(r+m.r)**2&&m.hp>0&&m.st!=3)o.push(m)}return o}
 see(h,m){return Math.abs(m.x-h.x)<h.vw/2+20&&Math.abs(m.y-h.y)<h.vh+20}
 targets(h,n){const a=[];for(const m of this.mobs){if(m.hp<=0||m.st==3||!this.see(h,m))continue;a.push([(m.x-h.x)**2+((m.y-h.y)*.7)**2-(m.el>1?9e3:0),m])}a.sort((p,q)=>p[0]-q[0]);return a.slice(0,n).map(p=>p[1])}
 // ── 사냥꾼의 공격
 dm(h,m=1,el){const s=h.st;let hunt=0;if(s.u.hunt)hunt=Math.min(40,h.kl*.5);return(s.w+s.flat)*(1+(s.dmg+10*(h.pa.tip||0)+hunt+(s.u.pace&&h.still>.35?30:0)+(s[el]||0))/100)*m*(1+.05*(this.nP-1))}
 lvl(k,h,a){return a[(h.sk[k]||1)-1]}
 fight(h,dt){const as=1/(1+h.st.as/100)/(1+.06*(h.pa.haste||0))/(h.st.u.rush&&h.mov?1.2:1),ar=1+.1*(h.pa.area||0)+h.st.area/100,dawn=h.st.u.dawn?1.45:1;h.kl=Math.max(0,h.kl-dt*Math.max(2,h.kl*.1));
  const T=this.targets(h,16);if(h.st.u.step&&h.mov&&(h.stepT-=dt)<0){h.stepT=.42;this.strike(h,h.x-h.vx*40,h.y-h.vy*50,this.dm(h,1.3,'light'),55*ar)}
  if(!T.length)return;const cd=(k,c)=>{h.cds[k]=(h.cds[k]??.3)-dt;if(h.cds[k]>0)return 0;h.cds[k]=c*as;const a=T[0];h.ad=dir(a.x-h.x,a.y-h.y);if(!h.mov)h.d=h.ad;h.sh=.34;const e=h.st.u.echo&&R()<.22;if(e)this.later.push({t:.14,f:()=>!h.dead&&go[k]?.()});return 1};
  const a0=Math.atan2(T[0].y-h.y,T[0].x-h.x),pier=((h.pa.tip||0)+1)>>1,E=h.ev;
  const go={
   fan:()=>{const n=this.lvl('fan',h,[3,4,5,6,8]),sp=Math.min(1.25,.16*n);this.emit('snd','shoot',h.x,h.y);for(let i=0;i<n;i++)this.arrow(h,a0+(n>1?(i/(n-1)-.5)*sp:0),620,this.dm(h,.92),'arrow',pier,.95)},
   bolt:()=>{const n=(E.dragon?3:1)+(h.st.u.spine?1:0),L=E.dragon?1000:520+this.lvl('bolt',h,[0,40,80,130,180]);for(let i=0;i<n;i++)this.beam(h,a0+(i-(n-1)/2)*.34,L,this.dm(h,(E.dragon?3.1*dawn:this.lvl('bolt',h,[1.7,2,2.2,2.5,2.9])),'light'),this.lvl('bolt',h,[1,1,2,2,3])+(E.dragon?2:0)+(h.st.u.spine?2:0))},
   fire:()=>{const t=pk(T.slice(0,6));this.emit('snd','fireball',h.x,h.y);this.arrow(h,Math.atan2(t.y-h.y,t.x-h.x),480,this.dm(h,(E.meteor?2.9*dawn:this.lvl('fire',h,[1.5,1.75,2,2.3,2.7])),'fire'),'fire',0,1.1,{r:this.lvl('fire',h,[80,90,100,112,125])*ar*(E.meteor?1.3:1)})},
   ice:()=>{const t=pk(T.slice(0,8));this.emit('snd','freeze',h.x,h.y);this.arrow(h,Math.atan2(t.y-h.y,t.x-h.x),470,this.dm(h,(E.tomb?2.6*dawn:this.lvl('ice',h,[1,1.2,1.45,1.7,2])),'cold'),'ice',0,1.1,{r:this.lvl('ice',h,[85,95,105,115,128])*ar*(E.tomb?1.45:1),fz:E.tomb?1.8:this.lvl('ice',h,[.6,.7,.8,.9,1])})},
   sky:()=>{const n=(E.wrath?16:this.lvl('sky',h,[2,3,4,5,6]))+(h.st.u.fang?3:0);for(let i=0;i<n;i++)this.later.push({t:i*(E.wrath?.07:.06),f:()=>{const q=this.targets(h,30);if(!q.length||h.dead)return;const t=pk(q);this.strike(h,t.x,t.y,this.dm(h,(E.wrath?2.5*dawn:this.lvl('sky',h,[1.9,2.1,2.3,2.5,2.8])),'light'),62*ar)}})},
   seek:()=>{const n=this.lvl('seek',h,[2,3,3,4,5])+(h.st.u.crow?2:0);this.emit('snd','shoot',h.x,h.y);for(let i=0;i<n;i++)this.arrow(h,a0+(i-(n-1)/2)*.5,430,this.dm(h,E.ghost?1.9*dawn:this.lvl('seek',h,[1.5,1.6,1.85,2,2.2])),'seek',E.ghost?4:0,2.6,{tg:(T[i%T.length]).id})}};
  if(E.storm){h.stormT-=dt;if(h.stormT<0){h.stormT=.072*as;const t=T[R()*Math.min(10,T.length)|0];h.ad=dir(t.x-h.x,t.y-h.y);if(!h.mov)h.d=h.ad;h.sh=.3;if(R()<.3)this.emit('snd','shoot',h.x,h.y);this.arrow(h,Math.atan2(t.y-h.y,t.x-h.x)+(R()-.5)*.12,800,this.dm(h,.95*dawn),'white',pier+1,.8)}}
  else if(h.sk.fan&&cd('fan',this.lvl('fan',h,[.95,.9,.85,.8,.72])))go.fan();
  if((h.sk.bolt||E.dragon)&&cd('bolt',E.dragon?1.0:this.lvl('bolt',h,[1.7,1.6,1.5,1.35,1.2])))go.bolt();
  if((h.sk.fire||E.meteor)&&cd('fire',E.meteor?1.15:this.lvl('fire',h,[2,1.85,1.7,1.55,1.4])))go.fire();
  if((h.sk.ice||E.tomb)&&cd('ice',E.tomb?1.7:this.lvl('ice',h,[2.5,2.35,2.2,2.05,1.9])))go.ice();
  if((h.sk.sky||E.wrath)&&cd('sky',E.wrath?1.9:this.lvl('sky',h,[2.7,2.55,2.4,2.25,2.1])))go.sky();
  if((h.sk.seek||E.ghost)&&cd('seek',E.ghost?1.3:this.lvl('seek',h,[1.9,1.8,1.65,1.55,1.4])))go.seek()}
 arrow(h,a,sp,dm,k,pi,life,o){const p={id:this.nid++,h,x:h.x,y:h.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dm,k,pi,life,hit:[],...o};this.pj.push(p);if(this.pj.length>240)this.pj.shift();this.emit('pj',p.id,k,p.x|0,p.y|0,p.vx|0,p.vy|0,life,p.tg||0)}
 beam(h,a,L,dm,ch){const c=Math.cos(a),s=Math.sin(a);let far=L;const hit=[];for(const m of this.mobs){if(m.st==3)continue;const dx=m.x-h.x,dy=m.y-h.y,f=dx*c+dy*s;if(f<0||f>L)continue;if(Math.abs(dx*s-dy*c)<m.r+20)hit.push([f,m])}hit.sort((p,q)=>p[0]-q[0]);this.emit('beam',h.x|0,h.y|0,(h.x+c*L)|0,(h.y+s*L)|0,1);const seen=new Set(hit.map(p=>p[1]));
  for(const[,m]of hit)this.hurt(m,dm,h,'light',c,s);let from=hit.length?hit[Math.min(hit.length-1,1+(R()*3|0))][1]:null;for(let i=0;i<ch&&from;i++){let b=null,bd=230**2;for(const m of this.mobs){if(seen.has(m)||m.hp<=0||m.st==3)continue;const d=(m.x-from.x)**2+(m.y-from.y)**2;if(d<bd){bd=d;b=m}}if(!b)break;seen.add(b);this.emit('beam',from.x|0,from.y|0,b.x|0,b.y|0,0);this.hurt(b,dm*.7,h,'light',0,0);from=b}}
 strike(h,x,y,dm,r){this.emit('sky',x|0,y|0);for(const m of this.inR(x,y,r))this.hurt(m,dm,h,'light',0,0)}
 boom(h,p){const r=p.r;if(p.k=='fire'){this.emit('boom',p.x|0,p.y|0,r|0);for(const m of this.inR(p.x,p.y,r)){const d=Math.hypot(m.x-p.x,m.y-p.y)||1;this.hurt(m,p.dm,h,'fire',(m.x-p.x)/d*1.6,(m.y-p.y)/d*1.6)}if(h.ev.meteor||h.st.u.ash){const t=h.ev.meteor?4:2;this.zones.push({x:p.x,y:p.y,r:r*.8,t,k:.3,dm:p.dm*.22,h});if(this.zones.length>8)this.zones.shift();this.emit('burn',p.x|0,p.y|0,r*.8|0,t)}}
  else{this.emit('frost',p.x|0,p.y|0,r|0);for(const m of this.inR(p.x,p.y,r)){if(m.k!='boss')m.fz=Math.max(m.fz,p.fz*(m.el>1?.5:1));m.sl=2;this.hurt(m,p.dm,h,'cold',0,0)}}}
 shots(dt){const P=this.pj;for(let i=P.length;i--;){const p=P[i];p.life-=dt;if(p.k=='seek'){let t=this.mobs.find(m=>m.id==p.tg);if(!t||t.hp<=0||p.hit.includes(t.id)){let bd=520**2;t=null;for(const m of this.mobs){if(m.st==3||p.hit.includes(m.id))continue;const d=(m.x-p.x)**2+(m.y-p.y)**2;if(d<bd){bd=d;t=m}}p.tg=t?t.id:0;if(t)this.emit('tg',p.id,t.id)}if(t){const a=Math.atan2(p.vy,p.vx),b=Math.atan2(t.y-p.y,t.x-p.x);let q=((b-a+Math.PI*3)%TAU)-Math.PI;const n=a+cl(q,-7*dt,7*dt),s=430;p.vx=Math.cos(n)*s;p.vy=Math.sin(n)*s}}
   p.x+=p.vx*dt;p.y+=p.vy*dt;let end=p.life<=0;
   if(p.foe){for(const h of this.heroes)if(!h.dead&&Math.abs(h.x-p.x)<20&&Math.abs(h.y-p.y)<30){this.wound(h,p.dm,p.el);end=1;break}}
   else{const gx=p.x/80|0,gy=p.y/80|0;L:for(let x=gx-1;x<=gx+1;x++)for(let y=gy-1;y<=gy+1;y++){const a=this.g.get(x*4096+y);if(a)for(const m of a){if(m.hp<=0||m.st==3||p.hit.includes(m.id))continue;const dx=m.x-p.x,dy=m.y-p.y;if(dx*dx+dy*dy<(m.r+13)**2){if(p.r){end=1;break L}p.hit.push(m.id);const s=Math.hypot(p.vx,p.vy);this.hurt(m,p.dm,p.h,'phys',p.vx/s,p.vy/s);if(p.hit.length>p.pi){end=1;break L}}}}if(end&&p.r&&(p.life>-.1))this.boom(p.h,p)}
   if(end){P.splice(i,1);this.emit('px',p.id,p.x|0,p.y|0)}}}
 hurt(m,dm,h,el,dx,dy,dot){if(m.hp<=0||this.over)return;const s=h.st;let c=!dot&&(R()*100<s.crit+6*(h.pa.crit||0)||(s.u.eye&&m.fz>0));if(c)dm*=1.5+s.cd/100;dm*=.9+R()*.2;if(m.k=='boss'){const o=this.t-m.t0-80;if(o>0)dm*=1+(o/10|0)*.18}if(m.k=='knight'&&el=='cold')dm*=.5;m.hp-=dm;m.lh=h;
  const big=dm>m.mx/12;if(big&&!(m.nost>0)&&m.k!='boss'&&m.k!='grave'&&(m.el<2||dm>m.mx/6)){m.stun=.17;m.nost=.5;if(m.st==1)m.st=0}
  const kb=(dx||dy)?(c?190:120)/m.w*(m.el>1?.4:1):0;m.kx+=dx*kb;m.ky+=dy*kb;
  if(m.mo?.includes('light')&&!dot&&(m.lt||0)<this.t){m.lt=this.t+1.1;for(let i=0;i<5;i++)this.foe(m,i*TAU/5+R(),190,m.dm*.5,'bolt')}
  if(m.hp<=0)this.kill(m,h,el,0,dm);else this.emit('hit',m.id,c?1:0,el,dot?1:0,Math.round(dm))}
 kill(m,h,el,quiet,dm=0){const i=this.mobs.indexOf(m);if(i<0)return;this.mobs.splice(i,1);const ov=dm>m.mx*.55&&m.el<2;this.emit('die',m.id,m.k,m.x|0,m.y|0,m.d,m.fz>0?'ice':el,ov?1:0,m.el,cl(m.kx*3.2,-620,620)|0,cl(m.ky*3.2,-620,620)|0);if(quiet)return;this.kills++;const b=MOB[m.k];
  if(m.k!='grave'&&m.k!='beetle'&&!(m.fz>0)&&!ov)this.corp.push({x:m.x,y:m.y,k:m.k,t:9});
  if(h){h.rage=Math.min(100,h.rage+(m.el>1?12:.75));h.kl++;if(h.st.leech)h.hp=Math.min(h.mx,h.hp+h.st.leech);if(h.st.u.hand&&R()<.06){for(const k in h.cds)h.cds[k]=0;this.emit('ready',h.id)}
   if(h.ev.tomb&&m.fz>0){this.emit('shat',m.x|0,m.y|0);this.later.push({t:.05,f:()=>{for(const q of this.inR(m.x,m.y,85))this.hurt(q,this.dm(h,1.1,'cold'),h,'cold',0,0,1)}})}}
  for(const q of this.heroes)if(!q.dead){const mm=(1+.08*(this.nP-1));if((!q.first&&this.t>24)||R()<.0058*mm||m.el>1)this.drop(q,m,m.el>1?1.9:1,1,m.el>1?4:0);if(R()<(m.el>1?1:.05)){const g=Math.round((2+R()*4)*this.D.gold*(m.el>1?9:1)*(1+q.st.gf/100)*(q.st.u.greed?2:1)*(1+this.t/400));this.emit('gold',q.id,m.x+R()*40-20|0,m.y+R()*40-20|0,g)}if(R()<(m.el>1?.45:.0035))this.emit('pot',q.id,m.x+R()*50-25|0,m.y+R()*50-25|0)}
  if(m.k=='imp')for(const q of this.mobs)if(q.k=='imp'&&!q.el&&Math.abs(q.x-m.x)<170&&Math.abs(q.y-m.y)<200&&R()<.22)q.flee=1+R()*.6;
  if(m.mo&&m.el>1){if(m.mo.includes('fire')){this.emit('tel','c',m.x|0,m.y|0,130,0,.9);this.later.push({t:.9,f:()=>{this.emit('boom',m.x|0,m.y|0,130);this.blast(m.x,m.y,130,m.dm*1.6,'fire')}})}if(m.mo.includes('cold'))for(let i=0;i<14;i++)this.foe(m,i*TAU/14,170,m.dm*.5,'frost')}
  if(m.k!='boss'&&(m.el>1||m.k=='grave'))for(const q of this.heroes)this.emit('chest',q.id,m.x|0,m.y|0);
  if(m.k=='boss'){this.win(m);return}
  this.xp+=b.xp*(m.el>1?8:m.el?1.6:1);this.emit('soul',m.x|0,m.y|0,h?h.id:0);if(this.xp>=this.nx&&!this.boss){this.xp-=this.nx;this.lv++;this.nx=Math.round(8+this.lv*16+this.lv**2*9);this.levelUp()}}
 drop(q,m,boost,n,il,min=''){if(!q.first){q.first=1;if(this.di==0&&this.t<60)min='weapon'}for(let i=0;i<n;i++)this.emit('item',q.id,m.x+(R()-.5)*90|0,m.y+(R()-.5)*100|0,this.D.il+Math.min(18,this.t/20)+il,boost,min)}
 levelUp(){let any=0;for(const h of this.heroes)if(!h.dead){h.pick=1;any=1;this.emit('lvup',h.id,this.lv)}if(any)this.pause=14}
 open(h){if(h.sk){for(const k in SK){const q=SK[k];if(h.sk[k]>=5&&h.pa[q.need]&&!h.ev[q.ev]){h.ev[q.ev]=1;this.emit('evo',h.id,q.ev);return}}}h.pick=1;this.pause=14;this.emit('lvup',h.id,this.lv,1)}
 take(h,k){if(!h.pick)return;h.pick=0;if(SK[k])h.sk[k]=Math.min(5,(h.sk[k]||0)+1);else if(k=='heal')h.hp=h.mx;else if(k!='gold'&&k){const q=h.hp/h.mx;h.pa[k]=Math.min(5,(h.pa[k]||0)+1);if(k=='regen')this.maxhp(h,q)}if(!this.heroes.some(x=>x.pick))this.pause=0}
 cards(h){const sl=this.D.sl,a=[];const ns=Object.keys(h.sk).length,np=Object.keys(h.pa).length;for(const k in SK){const l=h.sk[k]||0;if(h.ev[SK[k].ev])continue;if(l?l<5:ns<sl)a.push([k,l?1.25:1])}for(const k in PA_K){const l=h.pa[k]||0;if(l?l<5:np<sl){let w=l?.8:.85;for(const s in SK)if(SK[s].need==k&&h.sk[s]&&!l)w=1.5;a.push([k,w])}}
  const o=[];const own=a.filter(x=>h.sk[x[0]]||h.pa[x[0]]);if(own.length){const q=pk(own);o.push(q[0]);a.splice(a.indexOf(q),1)}while(o.length<3&&a.length){let s=0;for(const x of a)s+=x[1];let r=R()*s,i=0;while((r-=a[i][1])>0&&i<a.length-1)i++;o.push(a[i][0]);a.splice(i,1)}while(o.length<3)o.push(o.includes('heal')?'gold':'heal');return o.sort(()=>R()-.5)}
 rage(h){if(h.rage<100||h.dead||this.mode!='run')return 0;h.rage=0;h.inv=Math.max(h.inv,1.2);this.emit('rage',h.id,h.x|0,h.y|0);const dm=this.dm(h,9);for(const m of this.inR(h.x,h.y,430)){const d=Math.hypot(m.x-h.x,m.y-h.y)||1;this.later.push({t:d/1500,f:()=>this.hurt(m,dm,h,'light',(m.x-h.x)/d*3,(m.y-h.y)/d*3)})}return 1}
 potion(h){if(h.pot<1||h.dead||h.hp>=h.mx||this.mode!='run')return 0;h.pot--;h.hp=Math.min(h.mx,h.hp+h.mx*.5);this.emit('drink',h.id);return 1}
 // ── 몬스터 생각
 foe(m,a,sp,dm,el){const p={id:this.nid++,foe:1,el,x:m.x,y:m.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dm,k:'f'+el,pi:0,life:2.6,hit:[]};this.pj.push(p);this.emit('pj',p.id,p.k,p.x|0,p.y|0,p.vx|0,p.vy|0,2.6,0)}
 blast(x,y,r,dm,el){for(const h of this.heroes)if(!h.dead&&Math.hypot(h.x-x,h.y-y)<r)this.wound(h,dm,el)}
 mobsStep(dt){const g=this.g;if(!this.alive().length)return;for(const m of[...this.mobs]){m.nost-=dt;m.cd-=dt;if(m.st==3){if((m.at-=dt)<=0)m.st=0;continue}
   m.x+=m.kx*dt*3;m.y+=m.ky*dt*3;const f=Math.exp(-9*dt);m.kx*=f;m.ky*=f;if(m.fz>0){m.fz-=dt;continue}if(m.stun>0){m.stun-=dt;continue}
   if(m.k=='grave'){if((m.spT-=dt)<0&&this.mobs.length<150){m.spT=1.5;m.st=1;m.at=.5;const q=this.add('skeleton',m.x+R()*80-40,m.y+50+R()*40,{q:1});q.st=0;this.emit('rise',q.x|0,q.y|0)}else if(m.st&&(m.at-=dt)<0)m.st=0;continue}
   const h=this.near(m.x,m.y);if(!h)break;let dx=h.x-m.x,dy=h.y-m.y,d=Math.hypot(dx,dy)||1;
   if(d>h.vw/2+h.vh+500&&m.el<2){const q=this.put('imp',h);m.x=q.x;m.y=q.y;this.mobs.splice(this.mobs.indexOf(q),1);continue}
   if(m.k=='boss'){this.bossAi(m,h,dx,dy,d,dt);continue}
   if(m.st==1){m.at-=dt;if(!m.done&&m.at<m.aw*.45){m.done=1;if(m.k=='archer')this.foe(m,Math.atan2(dy,dx),250,m.dm,'arrow');else if(m.k=='witch'){const c=this.corp.find(c=>Math.abs(c.x-m.x)<380&&Math.abs(c.y-m.y)<460);if(c){this.corp.splice(this.corp.indexOf(c),1);const q=this.add(c.k,c.x,c.y,{hp:.7,q:1});q.st=0;this.emit('rise',c.x,c.y,1)}else this.foe(m,Math.atan2(dy,dx),210,m.dm,'hex')}else if(d<MOB[m.k].rg*m.sc+26)this.wound(h,m.dm,m.mo?.includes('cold')||m.k=='knight'?'cold':'')}if(m.at<=0){m.st=0}continue}
   const rg=MOB[m.k].rg*m.sc;if(d<rg&&m.cd<=0){const aw={zombie:.56,imp:.38,skeleton:.42,archer:.6,witch:.7,knight:.5,beetle:.42}[m.k]||.5;m.st=1;m.at=m.aw=aw;m.done=0;m.cd=aw+(m.k=='archer'?2.2:m.k=='witch'?2.4:.75+R()*.4);m.d=dir(dx,dy);continue}
   if(m.mo?.includes('tele')&&m.el>1&&(m.tl-=dt)<0&&d<500){m.tl=4;const a=R()*TAU;this.emit('blink',m.x|0,m.y|0);m.x=h.x+Math.cos(a)*120;m.y=h.y+Math.sin(a)*150;this.emit('blink',m.x|0,m.y|0);continue}
   let s=m.sp*(m.sl>0?.55:1);if(m.sl>0)m.sl-=dt;if(m.flee>0){m.flee-=dt;dx=-dx;dy=-dy;s*=1.1}else if((m.k=='archer'||m.k=='witch')&&d<rg*.8){if(d<rg*.45){dx=-dx;dy=-dy;s*=.8}else s=0}else if(d<rg*.7)s=0;
   let px=0,py=0;const gx=m.x/80|0,gy=m.y/80|0;for(let x=gx-1;x<=gx+1;x++)for(let y=gy-1;y<=gy+1;y++){const a=g.get(x*4096+y);if(a)for(const o of a){if(o===m)continue;const ex=m.x-o.x,ey=m.y-o.y,q=ex*ex+ey*ey,w=(m.r+o.r)*1.28;if(q<w*w&&q>.01){const l=Math.sqrt(q),e=(w-l)/w*(o.w>m.w?1.6:1);px+=ex/l*e;py+=ey/l*e}}}
   m.x+=(dx/d*s+px*150)*dt;m.y+=(dy/d*s+py*150)*dt;if(s>0&&(m.dt=(m.dt||0)-dt)<0){m.dt=.12;m.d=dir(dx,dy)}m.mv=s>0}}
 bossAi(m,h,dx,dy,d,dt){const fr=m.hp/m.mx;if(m.ph<1&&fr<.66||m.ph<2&&fr<.33){m.ph++;m.st=4;m.at=1.1;m.act='sum';this.emit('roar',m.id);return}
  const fast=1-.13*m.ph;if(m.st){m.at-=dt;
   if(m.act=='dash'&&m.go){m.x+=m.gx*640*dt;m.y+=m.gy*640*dt;if(!m.done&&d<85){m.done=1;this.wound(h,m.dm*1.25);this.emit('snd','minotaur_phys',m.x,m.y)}}
   if(m.at<=0){if(m.act=='dash'&&!m.go){m.go=1;m.st=5;m.at=.62;m.done=0;return}
    if(m.act=='swing')for(const q of this.alive()){const a=Math.atan2(q.y-m.y,q.x-m.x),w=Math.abs(((a-m.ang+Math.PI*3)%TAU)-Math.PI);if(Math.hypot(q.x-m.x,q.y-m.y)<175&&w<1)this.wound(q,m.dm)}
    if(m.act=='stomp'){this.emit('quake',m.x|0,m.y|0,230);this.blast(m.x,m.y,230,m.dm*1.3);if(m.ph>0)for(let i=0;i<12;i++)this.foe(m,i*TAU/12,200,m.dm*.55,'fire')}
    if(m.act=='sum')for(let i=0;i<7;i++){const a=i*TAU/7;const q=this.add('imp',m.x+Math.cos(a)*130,m.y+Math.sin(a)*150,{q:1});this.emit('rise',q.x|0,q.y|0)}
    m.st=m.act=='swing'||m.act=='stomp'?6:0;m.at=.35;if(m.act=='rest'||m.st==0)m.st=0;m.act='rest';m.go=0;m.cd=(1+R()*.6)*fast}return}
  m.d=dir(dx,dy);if(m.cd<=0){const r=R();m.ang=Math.atan2(dy,dx);m.go=0;m.done=0;if(d<165&&r<.6){m.st=1;m.act='swing';m.at=.75*fast;this.emit('tel','f',m.x|0,m.y|0,175,m.ang,m.at)}else if(d<330&&r<.8){m.st=2;m.act='stomp';m.at=1*fast;this.emit('tel','c',m.x|0,m.y|0,230,0,m.at)}else{m.st=4;m.act='dash';m.at=.8*fast;m.gx=dx/d;m.gy=dy/d;this.emit('tel','l',m.x|0,m.y|0,440,m.ang,m.at)}return}
  if(d>95){m.x+=dx/d*m.sp*(1+.15*m.ph)*dt;m.y+=dy/d*m.sp*(1+.15*m.ph)*dt;m.mv=1}else m.mv=0}
 wound(h,dm,el){if(h.dead||h.inv>0||h.mist>0||this.over)return;const s=h.st;dm*=(1-s.red/100)*(.88+R()*.24);if(h.pick)dm*=.1;h.hp-=dm;h.inv=.28;if(el=='cold'||el=='frost')h.fz=1;this.emit('ouch',h.id,Math.round(dm));
  if(s.u.needle&&!(h.nd>this.t)){h.nd=this.t+.5;for(let i=0;i<12;i++)this.arrow(h,i*TAU/12,560,this.dm(h,1.2),'arrow',1,.7)}
  if(s.u.mist&&h.hp<h.mx*.3&&h.hp>0&&!(h.mc>this.t)){h.mc=this.t+40;h.mist=3;this.emit('mist',h.id)}
  if(h.hp<=0){if(s.u.heart&&h.heart){h.heart=0;h.hp=h.mx*.4;h.inv=2;this.emit('save',h.id);return}if(h.rev>0){h.rev--;h.hp=h.mx*.6;h.inv=2.5;this.emit('save',h.id);for(const m of this.inR(h.x,h.y,260)){const d=Math.hypot(m.x-h.x,m.y-h.y)||1;m.kx+=(m.x-h.x)/d*260/m.w;m.ky+=(m.y-h.y)/d*260/m.w;m.stun=.5}return}
   h.hp=0;h.dead=1;h.pick=0;h.rt=0;this.emit('fall',h.id);if(!this.heroes.some(x=>x.pick))this.pause=0;if(!this.alive().length){this.over=1;this.overT=0;this.later=[];this.emit('end',0)}}}
 help(dt){for(const h of this.heroes)if(h.dead){const n=this.alive().some(q=>Math.hypot(q.x-h.x,q.y-h.y)<90);h.rt=n?h.rt+dt:Math.max(0,h.rt-dt);if(h.rt>3){h.dead=0;h.hp=h.mx*.4;h.inv=2;h.rt=0;this.emit('save',h.id)}}}
 win(m){this.over=2;this.overT=0;this.pj=this.pj.filter(p=>!p.foe);this.boss=null;this.emit('win',m.x|0,m.y|0,this.di);for(const h of this.heroes){if(h.dead){h.dead=0;h.hp=h.mx*.4}this.drop(h,m,3.2,3,6);this.drop(h,m,3.2,1,8,'rare');for(let i=0;i<9;i++)this.emit('gold',h.id,m.x+(R()-.5)*240|0,m.y+(R()-.5)*260|0,Math.round((14+R()*16)*this.D.gold*(1+h.st.gf/100)))}
  const a=[...this.mobs];a.forEach(q=>this.later.push({t:Math.min(2,Math.hypot(q.x-m.x,q.y-m.y)/420),f:()=>this.kill(q,null,'fire',1)}));this.later.push({t:3.2,f:()=>{this.portal={x:m.x+10,y:m.y+300,c:0};this.emit('portal',this.portal.x|0,this.portal.y|0)}})}
}
const PA_K={tip:1,crit:1,area:1,regen:1,haste:1,speed:1};
// 그림 방향: 0 왼쪽부터 시계 방향(왼쪽, 왼쪽 위, 위, 오른쪽 위, 오른쪽, 오른쪽 아래, 아래, 왼쪽 아래)
export function dir(x,y){const a=Math.atan2(y*.6,x);return((Math.round((a-Math.PI)/(Math.PI/4))%8)+8)%8}
