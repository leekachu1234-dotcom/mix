// 보통 괴물의 버릇: 무리마다 피하는 법이 다르게. 예고 없는 것은 넣지 않는다
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0],hyp=Math.hypot;
// 한꺼번에 쏟아지지 않게 하는 사이(초): 보통 악몽 지옥
const GAP=[1.5,1.1,.85];
export const P={
 // 참이면 이번 걸음은 버릇을 쓰느라 지나간다
 habit(m,h,dx,dy,d,dt){if(m.uq||h.al)return 0;const t=this.t;
  switch(m.k){
   // 붕대 순례자: 반쯤 풀리면 걸음이 빨라진다
   case'mummy':if(!m.loo&&m.hp<m.mx*.5){m.loo=1;m.sp*=1.75;this.emit('poof',m.x|0,m.y|0)}return 0;
   // 되살리는 자: 붙으면 한 번 물러난다
   case'witch':if(d<120&&!this.cv&&!((m.bk_||0)>t)){m.bk_=t+8;this.emit('blink',m.x|0,m.y|0);const a=Math.atan2(-dy,-dx)+(R()-.5)*1.2;m.x+=Math.cos(a)*240;m.y+=Math.sin(a)*240;this.emit('blink',m.x|0,m.y|0);m.cd=Math.max(m.cd,1);return 1}return 0;
   // 왕의 기사: 방패를 세우고 곧게 밀고 온다
   case'sknight':if(d<130||d>300||!this.turn_(m,6,9))return 0;m.st=7;m.at=m.aw=1.25;m.done=0;m.gx=dx/d;m.gy=dy/d;this.emit('tel','l',m.x|0,m.y|0,310,Math.atan2(dy,dx),.75,42);return 1;
   // 서리칼 기사: 칼끝으로 발밑을 얼린다
   case'knight':{if(d<80||d>290||!this.turn_(m,6,9))return 0;const x=h.x+(h.vx||0)*45,y=h.y+(h.vy||0)*45;m.stun=Math.max(m.stun,.6);this.emit('tel','c',x|0,y|0,66,0,.9);this.later.push({t:.9,f:()=>{if(!(m.hp>0)||this.over)return;this.emit('frost',x|0,y|0,66);this.blast(x,y,66,m.dm*.8,'cold')}});return 1}}
  return 0},
 // 차례 기다리기: 저마다 쉬는 시간이 있고, 떼 전체로도 사이를 둔다
 turn_(m,a,b){const t=this.t;if(m.hb==null)m.hb=t+1+R()*b;if(m.hb>t||(this.hbT||0)>t)return 0;m.hb=t+a+R()*(b-a);this.hbT=t+(GAP[this.di]??.7);return 1},
 // 부푼 자가 터질 때: 둘레의 떼도 함께 다친다. 부푼 자끼리는 이어서 터진다
 burst(m){const h=m.lh;if(h&&!h.al)for(const q of this.inR(m.x,m.y,76))if(q.el<2&&q.k!='grave'&&q.k!='loot')this.hurt(q,q.mx*(q.k=='bloat'?1:.45),h,'mag',(q.x-m.x)/76,(q.y-m.y)/76,1)}};
// 짝지어 나오는 무리: [종류, 수]. 뒤쪽 것은 악몽부터
export const PAIR=[[['witch',1],['imp',8]],[['sknight',2],['archer',4]],[['mummy',3],['stalker',4]],[['zombie',5],['wolf',2]],[['bloat',3],['imp',7]],[['mummy',3],['archer',3]],[['wolf',4]],[['knight',1],['bloat',2],['skeleton',4]]];
