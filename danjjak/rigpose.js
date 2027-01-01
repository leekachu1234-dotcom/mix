// 2D 뼈대 움직임 (Spine 방식). 순수 계산만: 부품 목록 + 시간 → 부품마다 [a,b,c,d,tx,ty,bend,alpha]
// 그림 좌표: x 오른쪽, y 아래, 발 = (0,0). 각도는 도(+ = 시계 방향 = 오른쪽/앞으로 숙임). 모든 캐릭터는 오른쪽을 본다.
const S=Math.sin,P=Math.PI,D=P/180,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
/** 때리는 순간이 a=0. 준비(-.16~0) → 타격 → 지나침 → 되돌아옴 */
export function beat(a){if(a<-.16||a>.62)return 0;if(a<0){const k=(a+.16)/.16;return-(1-(1-k)*(1-k)*(1-k))}if(a<.055){const k=.35+.65*a/.055;return-1+2.12*k*k*(3-2*k)}if(a<.145)return 1.12-.04*S((a-.055)/.09*P);const k=(a-.145)/.475;return 1.12*Math.exp(-k*4.8)*Math.cos(k*4.6)}
/** 무기 든 팔: 준비각 A 에서 타격각 B 로 곧장 휘두르고 되돌아온다 */
const sw=(a,v,A,Bv)=>a<0?A*Math.max(0,-v):a<.07?A+(Bv-A)*cl((v+1)/2.12):Bv*v/1.12;
const B={};// 분류별 자세: v=beat, w=준비(0~1), f=타격(0~1.1), n=몇 번째 공격
B.slash=(o,v,w,f,n,a,q)=>{o.body.r=-12*w+17*f;o.body.x=-9*w+28*f;o.body.sy=1+.05*w-.05*f;o.body.sx=1-.04*w+.05*f;o.head.r=7*w-9*f;o.armL.r=sw(a,v,q[0],q[1]);o.armL.x=26*f;o.armL.y=-6*w+18*f;o.armR.r=-20*w+34*f};
B.stab=(o,v,w,f)=>{o.body.r=-8*w+10*f;o.body.x=-12*w+30*f;o.armL.r=22*w-24*f;o.armL.x=-16*w+34*f;o.armR.r=-14*w+20*f;o.head.r=5*w-6*f};
B.smash=(o,v,w,f,n,a,q)=>{o.body.r=-14*w+20*f;o.body.y=-16*w+6*f;o.body.sy=1+.09*w-.12*f;o.body.sx=1-.05*w+.1*f;o.head.r=8*w-10*f;o.armL.r=sw(a,v,q[0],q[1]);o.armL.x=48*f;o.armL.y=22*f;o.head.x=-10*f;o.armR.r=-46*w+30*f};
B.punch=(o,v,w,f,n)=>{const A=n&1?o.armR:o.armL,Q=n&1?o.armL:o.armR,s=n&1?1:-1;o.body.r=-6*w+9*f;o.body.x=-6*w+15*f;o.body.sx=1+.05*f;o.body.sy=1-.07*w-.03*f;A.r=s*10*w-s*6*f;A.x=-18*w+64*f;A.y=-8*w-10*f;A.sx=A.sy=1+.18*f;Q.x=8*w-10*f;o.head.r=-4*w+5*f};
B.shoot=(o,v,w,f)=>{o.body.r=4*w-10*f;o.body.x=3*w-13*f;o.armL.r=-3*w-9*f;o.armL.x=2*w-14*f;o.armR.r=16*w-26*f;o.armR.x=-12*w+6*f;o.head.r=-3*w+6*f;o.body.sy=1-.03*w-.02*f};
B.gun=(o,v,w,f)=>{o.body.r=2*w-8*f;o.body.x=-9*f;o.armL.r=4*w-13*f;o.armL.x=-15*f;o.armR.r=-4*w-11*f;o.armR.x=-9*f;o.head.r=4*f};
B.cast=(o,v,w,f,n,a,q,own)=>{o.body.y=8*w-20*f;o.body.sy=1-.1*w+.1*f;o.body.sx=1+.08*w-.06*f;o.body.r=-6*w+10*f;o.body.x=-5*w+10*f;o.head.r=7*w-9*f;o.armL.r=own?sw(a,v,own[0],own[1]):10*w-26*f;o.armL.y=6*w-16*f;o.armR.r=-20*w+66*f*-1;o.armR.y=-6*f};
B.throw=(o,v,w,f)=>{o.body.r=-16*w+18*f;o.body.x=-8*w+14*f;o.body.y=-6*w;o.armL.r=48*w-66*f;o.armR.r=-48*w+66*f;o.armL.y=o.armR.y=-10*w+4*f;o.head.r=7*w-8*f};
B.bite=(o,v,w,f)=>{o.body.r=-13*w+15*f;o.body.x=-8*w+24*f;o.body.sx=1+.08*w+.06*f;o.body.sy=1-.12*w+.06*f;o.head.r=-19*w+13*f;o.head.x=-6*w+12*f;o.jaw.r=32*w-6*f};
B.hop=(o,v,w,f)=>{o.body.y=6*w-24*f;o.body.x=-6*w+28*f;o.body.r=-9*w+16*f;o.body.sy=1-.16*w+.12*f;o.body.sx=1+.13*w-.08*f};
B.flap=(o,v,w,f)=>{o.body.y=-13*w+6*f;o.body.r=-12*w+16*f;o.body.x=-6*w+17*f;o.wingL.r=-32*w+42*f;o.wingR.r=32*w-42*f;o.head.r=-12*w+12*f;o.jaw.r=5*w+24*f};
B.spin=(o,v,w,f,n,a)=>{o.body.r=-6*w+7*f;o.body.sx=1+.04*w+.08*f;for(const k in o)if(/^arm/.test(k))o[k].r=(/L/.test(k)?1:-1)*(34*w-78*f)*(1+.25*(+k.slice(4)||0)*(-1)**(+k.slice(4)||0));o.head.r=4*w-6*f};
B.cannon=(o,v,w,f)=>{o.body.x=3*w-20*f;o.body.r=2*w-7*f;o.body.sx=1-.07*w+.07*f;o.body.sy=1+.05*w-.06*f;o.head.x=-15*f;o.head.sx=1+.13*w+.05*f;o.head.sy=1+.08*w};
const SW=[95,205],SK={};// 스킬 자세: k = 0..1 진행
const up=(o,k,h=34)=>{const j=S(cl(k*1.25)*P);o.body.y-=h*j;o.body.sy*=1+.1*j;o.body.sx*=1-.05*j;return j};
SK.slash=(o,k,q)=>{const j=up(o,k,40);o.body.rr=k<.62?360*(1-Math.pow(1-k/.62,2)):360;o.armL.r=q[1]*.75;o.armR.r=40};
SK.stab=(o,k)=>{const q=Math.abs(S(k*P*4));o.body.x=10+26*q;o.body.r=12;o.armL.x=36*q;o.armL.r=-14};
SK.smash=(o,k,q)=>{const a=cl(k/.42),b=cl((k-.42)/.12);o.body.y=-58*S(cl(k/.54)*P*.5)*(1-b);o.body.r=-16*a+34*b;o.armL.r=q[0]*1.15*a+(q[1]-q[0]*1.15)*b;o.armR.r=-60*a+80*b;o.body.sy=1+.12*a*(1-b)-.2*b*(1-cl((k-.6)/.3));o.body.sx=1+.16*b*(1-cl((k-.6)/.3))};
SK.punch=(o,k)=>{const q=S(k*P*7);o.body.y=-6*Math.abs(q);o.armL.x=22*q+8;o.armR.x=-22*q+8;o.armL.r=-12;o.armR.r=12;o.head.r=-12;o.body.sx=1.07;o.body.sy=1.05};
SK.shoot=(o,k)=>{up(o,k,30);o.body.r=-12;o.armL.r=-34;o.armR.r=-34+10*S(k*60);o.head.r=-8};SK.gun=(o,k)=>{const q=S(k*110);o.body.r=-6+1.5*q;o.body.x=-6+3*q;o.armL.r=-6+5*q;o.armR.r=-6-5*q};
SK.cast=(o,k,q,own)=>{up(o,k,30);o.armL.r=own?own[1]:-60;o.armR.r=-95;o.head.r=-12;o.body.r=2*S(k*40)};SK.throw=(o,k)=>{up(o,k,36);o.armL.r=60;o.armR.r=-60;o.head.r=-10};
SK.bite=(o,k)=>{up(o,k,26);o.head.r=-22;o.jaw.r=36+5*S(k*50);o.body.sx=1.1;o.body.sy=1.08};SK.hop=(o,k)=>{up(o,k,52);o.body.rr=360*cl(k*1.5)};SK.flap=(o,k)=>{up(o,k,44);const q=S(k*46);o.wingL.r=-14+34*q;o.wingR.r=14-34*q;o.head.r=-20;o.jaw.r=30};
SK.spin=(o,k)=>{up(o,k,18);for(const n in o)if(/^arm/.test(n))o[n].r=(/L/.test(n)?-1:1)*(40+26*S(k*50+(+n.slice(4)||0)));o.head.r=-8;o.body.r=5*S(k*50)};SK.cannon=(o,k)=>{o.body.sy=1+.07*S(k*50);o.body.sx=1.08;o.head.sx=o.head.sy=1.18+.06*S(k*60);o.body.x=-6};
const Z=()=>({r:0,rr:0,x:0,y:0,sx:1,sy:1});
const Q2=[0,0],MELEE={slash:1,stab:1,smash:1,punch:1,bite:1,hop:1,spin:1},AIMS={gun:1,shoot:1,stab:1,throw:1,cannon:1};
/** e: {cls,h,p:[{n,q(부모 번호, -1),x,y,k,amp,lag,show}]}  show: blink|atk=hit(타격 v>.12 와 스킬 때만)|skill|idle(atk 의 반대)|loaded(쏜 뒤 0≤atk<.5 동안만 숨김: 메긴 화살)|flash(0≤atk<.09 에만 보임: 총구 불꽃)  c: {atk,n,skill(0..1|0),moving,walk,dance,hurt,asleep,ph,still,big}
 *  c.aim: 적이 있는 방향(도, 오른쪽을 볼 때 0 = 앞, 90 = 아래). e.wa: 무기가 평소 가리키는 각(재생기가 그림에서 재서 넣음). 둘 다 없으면 정해진 각으로 움직인다
 *  out: Float32Array(8*parts). 반환 = 몸 전체 {x,y,r} */
export function rigPose(e,t,c,out){const L=e.p,O=e._o||(e._o=(()=>{const o={body:Z(),head:Z(),armL:Z(),armR:Z(),legL:Z(),legR:Z(),wingL:Z(),wingR:Z(),jaw:Z()};for(const p of L)o[p.n]??=Z();return o})());
  for(const k in O){const o=O[k];o.r=o.rr=o.x=o.y=0;o.sx=o.sy=1}
  const cls=B[e.cls]?e.cls:'slash',a=c.atk??9,v0=beat(a),v=a>=.07?Math.max(0,v0):v0,w=v<0?-v:0,f=v>0?v:0,ph=c.ph||0,T=t+ph,H=(e.h||300)/300,br=S(T*2.5),b2=S(T*2.5-.8),calm=1-cl(Math.abs(v)*2);
  if(!c.still){O.body.sy=1+.022*br;O.body.sx=1-.014*br;O.head.y=1.6*b2;const fd=Math.pow(Math.max(0,S(T*.63)),14);O.head.r=3.1*S(T*1.25-.5)+7*fd;O.armL.r=3.6*S(T*2.5-1.1)-6*fd;O.armR.r=-3.6*S(T*2.1-1.3)+8*fd;O.body.r=1.1*S(T*1.25)}
  const wf=T*(e.wf||9);O.wingL.r=16*S(wf);O.wingR.r=-16*S(wf);if(e.fly)O.body.y=-9+5*S(T*2.1);
  if(c.moving){const s=S(c.walk*11.5),q=Math.abs(Math.cos(c.walk*11.5));O.body.y-=9*q;O.body.r+=5*s+3;O.body.sy*=.95+.07*q;O.body.sx*=1.03-.04*q;O.legL.r=34*s;O.legR.r=-34*s;O.legL.y=-7*Math.max(0,Math.cos(c.walk*11.5));O.legR.y=-7*Math.max(0,-Math.cos(c.walk*11.5));for(const n in O)if(n.length>3&&n.startsWith('leg')&&n!=='legL'&&n!=='legR'){const g=(parseInt(n.slice(3).replace(/\D/g,''))||0)&1?-1:1;O[n].r=34*s*g;O[n].y=-7*Math.max(0,g*Math.cos(c.walk*11.5))}O.armL.r-=17*s;O.armR.r+=20*s;O.head.r-=4*S(c.walk*11.5-.7)}
  if(c.dance){const s=T*7.4,q=Math.abs(S(s*.5));O.body.y-=26*q;O.body.sy*=.9+.17*q;O.body.sx*=1.06-.1*q;O.body.r=8*S(s*.5);O.armL.r=-50-28*S(s);O.armR.r=50+28*S(s);O.wingL.r=-20*S(s*2);O.wingR.r=20*S(s*2);O.head.r=-7*S(s*.5-.5)}
  if(v!==0){const o=O;let q=e.sw||SW;const am=c.aim;
    if(am!=null&&(cls==='slash'||cls==='smash')&&e.wa!=null){let b=am-e.wa-(cls==='smash'?20:13)*1.12;while(b<q[0]+45)b+=360;while(b>q[0]+405)b-=360;if(b-q[0]>265)b=q[0]+265;Q2[0]=q[0];Q2[1]=b;q=Q2}
    B[cls](o,v,w,f,c.n|0,a,q,e.sw);
    if(am!=null){const g=am*D;if(MELEE[cls]){const l=O.body.x*(1+.9*f);O.body.x=l*Math.cos(g);O.body.y+=l*S(g)*.75}else if(AIMS[cls]){const t0=e.wa!=null&&Math.abs(e.wa)<70?am-e.wa:am,k=cl(t0,-65,65)*Math.max(f,w*.8);O.armL.r+=k*.9;if(cls==='gun')O.armR.r+=k*.9;O.body.r+=k*.08;O.head.r+=cl(am,-30,30)*.3*Math.max(f,w)}}}
  else if(c.hold>0&&c.aim!=null&&AIMS[cls]){const t0=e.wa!=null&&Math.abs(e.wa)<70?c.aim-e.wa:c.aim,k=cl(t0,-65,65)*c.hold*.8;O.armL.r+=k;if(cls==='gun')O.armR.r+=k}
  if(c.skill>0){for(const n of['body','head','armL','armR','jaw']){const o=O[n];o.r=o.x=o.y=0;o.sx=o.sy=1}(SK[cls]||SK.slash)(O,cl(c.skill),e.sw||SW,e.sw)}
  if(c.hurt){O.body.r=-13;O.body.x=-7;O.head.r=-12;O.armL.r=34;O.armR.r=-34;O.body.sx*=1.06;O.body.sy*=.93}
  if(c.asleep){O.head.r=9+2*S(T*1.1);O.head.y=5;O.armL.r=O.armR.r=0;O.body.sy=.97+.02*S(T*1.1)}
  // 끌려오는 천·머리카락: 몸보다 조금 전 순간의 자세를 따라간다
  const lagv=l=>beat(a-l)-v0,by=O.body.y*H;
  const M=e._m||(e._m=new Float32Array(L.length*6)),blink=((T*.31+ph*7.3)%1)<.035&&!c.still,att=v>.05||c.skill>0;
  for(let i=0;i<L.length;i++){const p=L[i],o=O[p.n],q=p.q,m=i*6;let r=o.r+(o.rr||0),x=o.x*H,y=o.y*H,sx=o.sx,sy=o.sy,bend=0,al=1;
    if(p.k==='sway'){const A=p.amp??14,l=p.lag??.07,z=p.x*.013+i*1.7;bend=A*(.55*S(T*2.1-z)+.28*S(T*3.7-z*1.9))+A*1.9*lagv(l)*(p.d??1)-(c.moving?A*.8*(1+.5*S(c.walk*23-z)):0)+(c.dance?A*S(T*7.4-z):0)-O.body.x*.35-(c.skill>0?A*1.4*S(c.skill*14-z):0);bend=cl(bend,-70,70);r+=bend*.28}
    else if(p.k==='float'){y+=(p.amp??7)*S(T*2.2+i*1.9)*H;x+=(p.amp??7)*.4*S(T*1.4+i)*H;r+=4*S(T*1.7+i)}
    else if(p.k==='spin')r+=T*360*(p.amp??1)+(att?90*f:0);
    else if(p.k==='orbit'){const g=T*1.5+i*2.1,R=p.amp??30;x+=R*Math.cos(g)*H;y+=R*.4*S(g)*H}
    else if(p.k==='pulse'){const u=1+.035*S(T*3+i)+.12*f+(c.skill>0?.15:0);sx*=u;sy*=u}
    if(p.show==='blink')al=(blink||c.asleep)&&!att?1:0;else if(p.show==='atk'||p.show==='hit')al=v>.12||c.skill>0?1:0;else if(p.show==='skill')al=c.skill>0?1:0;else if(p.show==='idle')al=v>.12||c.skill>0?0:1;else if(p.show==='loaded')al=a>=0&&a<.5?0:1;else if(p.show==='flash')al=a>=0&&a<.09?1:0;
    if(o.rr){const g=o.rr*D,C=Math.cos(g),s=S(g),u=0,z=p.y+(e.h||300)*.5;x+=C*u-s*z-u;y+=s*u+C*z-z}r*=D;const C=Math.cos(r),s=S(r),a0=C*sx,b0=s*sx,c0=-s*sy,d0=C*sy;let px=p.x,py=p.y;
    if(q<0){M[m]=a0;M[m+1]=b0;M[m+2]=c0;M[m+3]=d0;M[m+4]=px+x;M[m+5]=py+y}
    else{const Q=q*6,u=px-L[q].x+x,z=py-L[q].y+y;M[m]=M[Q]*a0+M[Q+2]*b0;M[m+1]=M[Q+1]*a0+M[Q+3]*b0;M[m+2]=M[Q]*c0+M[Q+2]*d0;M[m+3]=M[Q+1]*c0+M[Q+3]*d0;M[m+4]=M[Q]*u+M[Q+2]*z+M[Q+4];M[m+5]=M[Q+1]*u+M[Q+3]*z+M[Q+5];if(L[q]._al!==undefined)al*=L[q]._al}
    p._al=al;const k=i*8;out[k]=M[m];out[k+1]=M[m+1];out[k+2]=M[m+2];out[k+3]=M[m+3];out[k+4]=M[m+4];out[k+5]=M[m+5];out[k+6]=bend*D;out[k+7]=al}
  return O.body}
export const CLS=Object.keys(B);
