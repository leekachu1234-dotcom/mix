// 장소에서 벌어지는 일: 저주받은 궤, 갇힌 사람, 무너지는 탑, 둘 가운데 하나인 제단, 굴의 숨은 방
import {region} from './world.js';import {C as CC,N as CN} from './cave.js';
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0],hy=Math.hypot,OX=1e5;
// 막마다 잘 나오는 제단이 다르다
const ALT=[['pow','fast','hard','exp','well','gold','wis'],['hard','well','chill','chill','call','wis','pow'],['pow','fire','fire','call','rage','wis','fast']];
const GRD=[['zombie','stalker','skeleton'],['skeleton','sknight','skeleton'],['mummy','skeleton','knight']];
export const SIGN={dry:['마른 밤','치유 물약이 떨어지지 않습니다','보스의 정해진 물건을 얻을 확률이 두 배',84],blood:['피의 밤','받는 피해가 25% 늘어납니다','이기면 세트 물건 하나',12],deep:['깊은 밤','굴 괴물이 30% 질깁니다. 지옥 전에는 방도 셋 늘어납니다','이기면 희귀 물건 셋',21],grave:['묘비의 밤','저주받은 묘비가 두 배로 솟습니다','이기면 각인돌 둘',27],moon:['붉은 달','불눈 꼬마 떼가 크게 늘어납니다','이기면 그 밤 금화의 30%를 더',88],hound:['사냥개의 밤','정예가 거의 두 배로 나타납니다','정예마다 힘의 상자가 나옵니다',29]};
export const P={
 // 지역이 바뀌면 새 땅을 편다. 들어선 자리에서 길이 시작된다
 rgStep(dt){const a=this.alive();if(!a.length)return;if(!this.reg||this.reg.z!=this.zone){const h=a[0];this.reg=region(1+(R()*1e9|0),this.di%3,this.zone,Math.round(h.x),Math.round(h.y));this.props=this.props.filter(p=>p.si==null||p===this.ce?.p);this.siT=0;this.emit('land',this.reg.z)}
  const g=this.reg;if((this.siT=(this.siT||0)-dt)<0){this.siT=.2;for(const p of g.P){let d=1e9;for(const h of a)d=Math.min(d,hy(h.x-p.x,h.y-p.y));if(!p.up&&d<760)this.siteUp(p);if(!(g.seen>>p.i&1)&&d<330){g.seen|=1<<p.i;this.emit('site',p.i,p.n,p.say);for(const h of this.heroes)if(!h.dead)for(let i=0;i<3;i++)this.emit('gold',h.id,p.x+(R()-.5)*160|0,p.y+60+R()*60|0,Math.round((5+R()*5)*this.D.gold))}}}
  if(this.ce)this.curseStep(dt)},
 done(i){if(i!=null&&this.reg)this.reg.done|=1<<i},
 // 가까이 가면 장소에 있을 것을 세운다
 siteUp(p){p.up=1;const z=this.zone,k=k=>this.prop(k,p.x,p.y,{si:p.i}),grd=(n,o)=>{for(let i=0;i<n;i++){const a=i*TAU/n+R()*.4,m=this.add(pk(GRD[z]),p.x+Math.cos(a)*130,p.y+Math.sin(a)*115,{hp:1.8,q:1,x:{el:1,st:0,...o}});m.mo=[]}};
  if(p.ev=='curse')k('curse');
  if(p.ev=='cage'){const c=k('cage');c.on=0;grd(6+2*(this.nP-1),{gd_:c.id})}
  if(p.ev=='tow')this.prop('tow',p.x,p.y-60,{si:p.i});
  if(p.ev=='alt'){const L=[...ALT[this.di%3]].sort(()=>R()-.5);let b=L.find(x=>x!=L[0]);const id=this.nid++;this.prop('shrine',p.x-115,p.y,{s:L[0],si:p.i,pr:id});this.prop('shrine',p.x+115,p.y,{s:b,si:p.i,pr:id})}
  for(let i=0;i<4;i++){const a=.5+i*1.5;this.prop('urn',p.x+Math.cos(a)*215,p.y+Math.sin(a)*175)}},
 // 밟은 것이 장소의 것이면 여기서 처리한다. 1이면 끝
 site(p,h){if(p.si!=null&&p.k=='shrine'){this.done(p.si);const i=this.props.findIndex(q=>q.pr==p.pr);if(i>=0){const q=this.props[i];this.props.splice(i,1);this.emit('open','urn',q.x|0,q.y|0,'')}}
  if(p.k=='shrine'){for(const q of this.alive())if(hy(q.x-p.x,q.y-p.y)<500)this.altar(p.s,q);return 0}
  if(p.k=='curse'){if(this.ce){this.props.push(p);p.c=0;return 1}const N=18+this.zone*6+(this.nP-1)*8;this.ce={p,t:22,n:0,N,sp:0,w:0,z:this.zone};p.s='r22'+N;p.on=0;this.props.push(p);this.emit('curse0',p.x|0,p.y|0,N);return 1}
  if(p.k=='cage'){this.done(p.si);this.emit('freed',p.x|0,p.y|0);const q=this.raise(h,'sknight',2.2,60);q.x=p.x;q.y=p.y+30;q.mx=q.hp=q.hp*2;for(const o of this.alive()){this.emit('pot',o.id,p.x+40|0,p.y+50|0);this.drop(o,p,1.5,1,2);if(R()<.35)this.emit('stone',o.id,p.x-40|0,p.y+50|0);for(let j=0;j<4;j++)this.emit('gold',o.id,p.x+(R()-.5)*130|0,p.y+40+R()*60|0,Math.round((6+R()*8)*this.D.gold*(1+o.st.gf/100)))}return 1}
  if(p.k=='tow'){this.fell(p,h);return 1}
  if(p.k=='crack'){this.emit('sec',p.x|0,p.y|0);this.secret();return 1}return 0},
 // 새 제단 다섯. 나머지 여덟은 원래 것 그대로
 altar(s,q){if(s=='gold')for(let i=0;i<9;i++)this.emit('gold',q.id,q.x+(R()-.5)*260|0,q.y+(R()-.5)*220|0,Math.round((6+R()*7)*this.D.gold*(1+q.st.gf/100)));
  if(s=='chill'){this.emit('frost',q.x|0,q.y|0,430);for(const m of this.inR(q.x,q.y,430))if(m.el!=3)m.fz=Math.max(m.fz,m.el>1?1:3)}
  if(s=='fire')for(let i=0;i<8;i++){const a=i*TAU/8;this.burnAt(q.x+Math.cos(a)*190,q.y+Math.sin(a)*170,66,7,this.dm(q,.55,'fire'),q)}
  if(s=='call')for(let i=0;i<4;i++)this.raise(q,'skeleton',1.5,22)},
 // 저주받은 궤: 둘레 430 안에서 22초 동안 정해진 수를 눕힌다
 curseStep(dt){const c=this.ce,p=c.p,a=this.alive();c.t-=dt;p.s='r'+String(Math.max(0,Math.ceil(c.t))).padStart(2,'0')+Math.max(0,c.N-c.n);c.w=a.some(h=>hy(h.x-p.x,h.y-p.y)<520)?0:c.w+dt;if((c.sp-=dt)<0&&this.mobs.length<165){c.sp=1.15;const n=4+c.z;for(let i=0;i<n;i++){const q=R()*TAU,x=p.x+Math.cos(q)*340,y=p.y+Math.sin(q)*300;this.emit('rise',x|0,y|0,1);this.add(pk(['zombie','skeleton','mummy','stalker'].slice(c.z>1?1:0,c.z?3:2).concat('imp')),x,y,{q:1,x:{st:0}})}}
  const win=c.n>=c.N;if(!win&&c.t>0&&c.w<3)return;this.ce=null;const i=this.props.indexOf(p);if(i>=0)this.props.splice(i,1);if(this.reg&&p.si!=null&&this.reg.P[p.si]?.x==p.x)this.done(p.si);if(!win){this.emit('curse2',p.x|0,p.y|0);return}
  this.emit('curse1',p.x|0,p.y|0);this.emit('open','sealed2',p.x|0,p.y|0,'');for(const q of a){this.drop(q,p,1.9,2,4);this.emit('chest',q.id,p.x+60|0,p.y+20|0);if(R()<.4)this.emit('stone',q.id,p.x-60|0,p.y+40|0);for(let j=0;j<6;j++)this.emit('gold',q.id,p.x+(R()-.5)*170|0,p.y+50+R()*70|0,Math.round((7+R()*8)*this.D.gold*(1+q.st.gf/100)))}},
 // 탑: 괴물이 가장 많은 쪽으로 1.2초 뒤 넘어간다. 사람도 맞으면 아프다
 fell(p,h){const g=this.reg,P=g?.P[p.si];let best=0,ba=TAU/4;for(let i=0;i<12;i++){const a=i*TAU/12+.1;let n=0;for(const m of this.mobs){const dx=m.x-p.x,dy=m.y-p.y,f=dx*Math.cos(a)+dy*Math.sin(a);if(f>0&&f<560&&Math.abs(dx*Math.sin(a)-dy*Math.cos(a))<105)n+=m.el>1?4:1}if(n>best){best=n;ba=a}}
  const a=ba,L=560,W=105;this.emit('tel','l',p.x|0,p.y|0,L,a,1.2);this.emit('tel','l',p.x-Math.sin(a)*60|0,p.y+Math.cos(a)*60|0,L,a,1.2);this.emit('tel','l',p.x+Math.sin(a)*60|0,p.y-Math.cos(a)*60|0,L,a,1.2);this.emit('crack',p.x|0,p.y|0);
  this.later.push({t:1.2,f:()=>{if(this.reg===g)this.done(p.si);for(let i=0;i<5;i++)this.emit('quake',p.x+Math.cos(a)*L*(i+.4)/5|0,p.y+Math.sin(a)*L*(i+.4)/5|0,W,1);const in_=q=>{const dx=q.x-p.x,dy=q.y-p.y,f=dx*Math.cos(a)+dy*Math.sin(a);return f>-60&&f<L&&Math.abs(dx*Math.sin(a)-dy*Math.cos(a))<W+(q.r||10)};let n=0;for(const m of[...this.mobs])if(in_(m)){n++;this.hurt(m,m.el==3?m.mx*.05:m.el>1?m.mx*.35:m.mx*2,h,'phys',0,0,1)}for(const q of this.alive())if(in_(q))this.wound(q,q.mx*.3);this.emit('fell',n);this.prop('chest',p.x+Math.cos(a)*L*.55,p.y+Math.sin(a)*L*.55);this.prop('chest',p.x,p.y-70)}})},
 // 굴의 숨은 방: 금 간 벽을 건드리면 열린다
 secret(){const c=this.cv,s=c?.sec;if(!s||c.so)return;c.so=1;for(const k of s.L)c.g[k]=1;const P=k=>[OX+(k%CN+.5)*CC,OX+((k/CN|0)+.5)*CC],[x,y]=P(s.c);this.prop('chest',x-50,y);this.prop('chest',x+60,y);this.prop('shrine',x,y-70,{s:pk(ALT[this.di%3])});for(let i=0;i<4;i++)this.prop('urn',x-110+i*70,y+80)},
 // 저주받은 궤 둘레에서 눕힌 수를 센다, 지키던 놈이 다 쓰러지면 우리가 풀린다
 siKill(m){const c=this.ce;if(c&&hy(m.x-c.p.x,m.y-c.p.y)<470)c.n++;if(m.gd_&&!this.mobs.some(o=>o.gd_==m.gd_)){const p=this.props.find(p=>p.id==m.gd_);if(p){p.on=1;this.emit('say','지키던 놈들이 쓰러졌습니다. 우리에 다가가 풀어 주세요','good')}}}};
