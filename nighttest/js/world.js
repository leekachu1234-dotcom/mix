// 바깥 지역 한 장: 씨앗 하나로 길, 눈에 띄는 장소 셋, 굴 자리, 막는 벽을 만든다. 그림도 규칙도 여기서 같은 것을 본다
import {rng} from './cave.js';
const TAU=Math.PI*2,hy=Math.hypot;
// 장소 [모양, 이름, 사건, 한마디]. 사건: curse 저주받은 궤 / cage 갇힌 사람 / tow 무너지는 탑 / alt 제단 둘 가운데 하나
export const REG=[
 [[['village','불 꺼진 마을','cage','문마다 안쪽에서 못을 박아 두었다'],['gallows','교수대 언덕','curse','매달린 것들이 아직 흔들린다'],['tower','금 간 망루','tow','한 번만 밀면 넘어갈 것 같다']],
  [['tomb','이름 지운 왕릉','alt','비문을 끌로 모두 파냈다'],['rows','갈아엎은 묘역','curse','흙이 안에서 밖으로 밀려 나와 있다'],['bridge','무너진 다리','cage','건너던 사람들이 아직 건너고 있다']],
  [['nave','천장 없는 본당','alt','기도하던 자리마다 무릎 자국이 있다'],['bell','무너진 종탑','tow','종은 떨어졌는데 줄은 아직 흔들린다'],['altar','피 마른 제단','curse','누가 매일 밤 닦아 놓는다']]],
 [[['lake','얼어붙은 호수','curse','얼음 밑에서 누가 두드린다'],['camp','얼어 죽은 야영지','cage','불씨를 둘러싼 채로 모두 얼었다'],['tower','고개 망루','tow','봉화에 눈이 쌓였다']],
  [['ring','얼음 비석 둘레','alt','돌 여섯이 서로 등을 돌리고 섰다'],['bridge','언 개울 다리','curse','물이 흐르던 모양 그대로 얼었다'],['rows','선 채로 언 묘역','cage','땅이 얼어 묻지 못했다']],
  [['nave','서리 본당','alt','촛불이 얼음 속에 켜져 있다'],['altar','얼음 제단','curse','제물이 얼음 속에서 눈을 뜬다'],['bell','갈라진 종탑','tow','종소리까지 얼어붙었다']]],
 [[['lava','용암 골짜기','curse','땅이 벌어져 숨을 쉰다'],['village','불탄 마을','cage','아직 부엌이 따뜻하다'],['ring','그을린 선돌','alt','돌에서 기름이 흐른다']],
  [['pyre','화장터','curse','태워도 태워도 다시 일어났다'],['tomb','갈라진 왕릉','alt','왕은 나가고 문만 남았다'],['bridge','불 위의 다리','cage','다리 밑으로 해가 흐른다']],
  [['nave','녹아내린 본당','alt','종이 녹아 바닥을 덮었다'],['altar','해를 먹은 제단','curse','돌 위에 이빨 자국이 있다'],['bell','녹은 종탑','tow','천 번째 종이 여기 걸려 있었다']]]];
export const CAVEN=[['짐승이 판 굴','이름 없는 납골당'],['얼음이 삼킨 굴','얼어붙은 납골당'],['불이 새는 굴','재가 된 납골당']];
// 길 밖 땅에 흩어진 작은 것들. 큰 건물은 장소에만 선다 → 큰 것이 보이면 갈 까닭이 있다
export const ZL=[
 [['tree','tree','tree','stump','rocks','boulder','wcross','stone2','tree','rocks','tree','stump'],['stone1','stone2','cross','stone1','stone2','wcross','cross','tree','stone1','sarco','fence','stone2'],['column','rocks','column','stone2','sarco','brazier','stone2','rubble','column','boulder','rocks','stone1']],
 [['tree','boulder','rocks','tree','boulder','rocks','stump','tree','boulder','wcross'],['cross','wcross','stone1','crystal','obelisk','wcross','cross','rocks','tree'],['column','crystal','rocks','column','candel','sarco','rubble','crystal','stone2','boulder','rocks']],
 [['stump','boulder','rocks','stump','boulder','tree','rocks','boulder','stump','rubble'],['stone1','brazier','cross','boulder','sarco','stump','stone2','stone1','cross','rubble'],['obelisk','column','boulder','brazier','rocks','obelisk','rocks','column','rubble','boulder']]];
// 막는 것: [반 길이, 두께]
const BK={wall:[135,20],gable:[112,26],tower:[0,112],mausoleum:[34,68],obelisk:[0,20],column:[0,18],dpil:[0,18],sarco:[44,22],fence:[60,8],boulder:[0,34]};
const X2=(a,k,y,r,s)=>[[k,-a,y,r,s],[k,a,y,-r,s]];
// 장소 모양: [소품, 옆, 앞뒤, 돌린 각, 크기]. 가운데 반지름 150은 싸울 자리로 비운다
const MK={
 village:a=>[['gable',-250,-190,.3,.72],['wall',215,-235,-.2,.72],['gable',330,40,-.3,.6],['wall',-340,120,.3,.6],['rubble',180,150,1,.5],['fence',-165,255,0,.9],['fence',110,262,0,.9],['brazier',70,-190,0,.95],['coffin',-95,-150,.2,1],['cauldron',-190,20,0,.9],['stump',240,235,1,.9],['lantern',-60,200,0,1]],
 gallows:()=>[['tree',-215,-150,1.2,1.25],['tree',0,-250,3.7,1.45],['tree',225,-140,5,1.25],['coffin',-120,-120,-.2,1.05],['coffin',110,-130,.2,1.05],['wcross',-250,60,.2,1.2],['wcross',260,80,-.2,1.2],['wcross',-170,190,0,1.1],['candel',-55,-170,0,1],['candel',60,-175,.6,1],['stump',185,205,2,.9]],
 tower:()=>[['tower',0,-215,0,.8],['rubble',-235,-60,1,.5],['boulder',230,-120,1,1],['brazier',-130,-100,0,.95],['brazier',130,-100,0,.95],['fence',-230,180,.3,.9],['rocks',250,130,2,.9],['stump',-90,235,1,.8]],
 tomb:()=>[['mausoleum',0,-265,0,1],...X2(175,'obelisk',-120,0,.95),...X2(215,'obelisk',90,0,.85),...X2(85,'brazier',-150,0,.95),['sarco',-300,-60,.3,.85],['sarco',300,-30,-.3,.85],['fence',-150,245,0,.95],['fence',150,245,0,.95],['stone2',-60,225,0,1]],
 rows:()=>[...[-260,-130,0,130,260].flatMap((x,i)=>[[i%2?'stone1':'cross',x,-215,0,1.1],[i%2?'wcross':'stone2',x+20,215,0,1.05]]),['sarco',-285,-20,.3,.8],['obelisk',285,-20,0,.9],['fence',-200,-280,0,1],['fence',0,-284,0,1],['fence',200,-280,0,1],['lantern',-90,-150,0,1]],
 bridge:()=>[['arch',-270,-60,0,.8],['arch',270,-60,0,.8],['wall',-250,150,.1,.5],['wall',260,150,-.1,.5],['rubble',-150,-190,1,.5],['rubble',170,210,2,.45],['column',-130,-130,0,.8],['column',130,-130,0,.8],['lantern',-120,150,0,1],['lantern',120,150,0,1]],
 nave:()=>[['gable',0,-345,0,.85],...X2(195,'column',-215,0,1),...X2(195,'column',-40,0,1),...X2(195,'column',135,0,.95),['sarco',0,-225,.3,.9],...X2(95,'candel',-230,0,1.1),...X2(285,'brazier',40,0,.95),['rubble',-290,210,1,.45]],
 bell:()=>[['tower',0,-220,1.57,.78],['arch',-310,40,.3,.72],['rubble',240,-60,2,.55],['column',210,120,1.1,.8],['brazier',-130,-90,0,.95],['candel',125,-105,0,1],['rubble',-180,215,1,.4]],
 altar:()=>[...X2(170,'obelisk',-170,0,1.05),...X2(215,'obelisk',110,0,.95),['sarco',0,-190,.3,1],...X2(80,'candel',-165,0,1.1),['cauldron',-235,-30,0,1],['cauldron',235,-30,0,1],['rubble',0,255,1,.4],['wall',-310,-180,.3,.5],['wall',310,-180,-.3,.5]],
 lake:()=>[...[0,1,2,3,4,5,6].map(i=>[['crystal','boulder','rocks','crystal','tree','crystal','boulder'][i],Math.cos(i*.9+.3)*335,Math.sin(i*.9+.3)*290,i,1]),['coffin',-70,-150,.2,1],['wcross',90,-165,0,1.1]],
 camp:()=>[...[0,1,2,3,4].map(i=>['stump',Math.cos(i*1.26+.4)*165,Math.sin(i*1.26+.4)*150,i,.8]),['cauldron',-20,-190,0,1.1],['wcross',-270,-120,.2,1.15],['wcross',-230,20,0,1.1],['coffin',230,-120,-.2,1],['boulder',290,60,2,1.1],['tree',-100,-290,2.5,1.2],['lantern',150,-190,0,1]],
 ring:()=>[...[0,1,2,3,4,5].map(i=>['obelisk',Math.cos(i*TAU/6+.52)*240,Math.sin(i*TAU/6+.52)*215,0,i%2?1:.85]),['brazier',0,-260,0,1],['crystal',-300,-60,1,1.1],['rocks',300,80,1,.9],['stone2',0,285,0,1]],
 lava:()=>[['boulder',-300,-120,0,1.2],['boulder',290,-150,1.57,1.1],['boulder',-250,190,3,1.1],['rocks',300,150,2,1.1],['obelisk',-150,-215,0,1],['obelisk',150,-215,0,1],['stump',-30,-300,1,1],['rubble',60,290,1,.45],['brazier',0,-230,0,1]],
 pyre:()=>[['coffin',-200,-130,.2,1.1],['coffin',-130,-175,-.2,1.1],['coffin',140,-170,.2,1.1],['coffin',205,-120,-.2,1.1],['brazier',-165,-60,0,1.1],['brazier',170,-55,0,1.1],['brazier',0,-235,0,1.15],['stump',-260,110,1,1],['stump',250,140,2,1],['candel',-60,-200,0,1],['candel',60,-200,0,1],['rubble',0,265,1,.45]]};
const F=(r,a=0,b=1)=>a+(b-a)*(r()/4294967296);
const sd=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1)));return hy(px-a[0]-dx*t,py-a[1]-dy*t)};
// 꾸불꾸불한 길: 두 점 사이를 조금씩 비껴 잇는다
const wind=(r,a,b,w=70)=>{const n=Math.max(2,Math.round(hy(b[0]-a[0],b[1]-a[1])/260)),o=[a],l=hy(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(let i=1;i<n;i++){const t=i/n,k=F(r,-w,w);o.push([a[0]+(b[0]-a[0])*t+nx*k|0,a[1]+(b[1]-a[1])*t+ny*k|0])}o.push(b);return o};
export function region(seed,act,z,x0,y0){const r=rng(seed|0),th=F(r,0,TAU),T=[...REG[act][z]],at=(a,d)=>[x0+Math.cos(a)*d|0,y0+Math.sin(a)*d|0];for(let i=2;i>0;i--){const j=r()%(i+1);[T[i],T[j]]=[T[j],T[i]]}
 const g={id:[seed|0,act,z,x0|0,y0|0],act,z,x0,y0,P:[],W:[],O:[],B:[],L:[],cave:null,done:0,seen:0};let pts,s=r()%2?1:-1;
 if(z==0){ // 들판: 한 줄로 이어진 길, 굴은 첫 갈림길에
  const d=[880,1640,2400],wob=[F(r,-.25,.25),F(r,-.3,.3),F(r,-.25,.25)];pts=d.map((q,i)=>at(th+wob[i],q));const c=at(th+s*.95,720);g.cave=c;const A=[x0,y0],mid=at(th,330);g.W.push([38,wind(r,at(th+Math.PI,520),A,50)],[40,[A,mid]],[40,wind(r,mid,pts[0])],[40,wind(r,pts[0],pts[1],110)],[40,wind(r,pts[1],pts[2],110)],[30,wind(r,mid,c,50)])}
 else if(z==1){ // 묘지: 가운데 갈림길에서 셋으로 갈라지고 바깥을 한 바퀴 도는 길
  pts=[0,1,2].map(i=>at(th+i*TAU/3+F(r,-.18,.18),980+F(r,-60,90)));g.cave=at(th+TAU/6,650);const A=[x0,y0];for(const p of pts)g.W.push([34,wind(r,A,p,45)]);g.W.push([30,wind(r,A,g.cave,30)]);for(let i=0;i<3;i++){const p=pts[i],q=pts[(i+1)%3],m=at(th+(i+.5)*TAU/3,1120);if(i!=1)g.W.push([30,[...wind(r,p,m,50),...wind(r,m,q,50).slice(1)]])}}
 else{ // 예배당: 십자로 깔린 돌길
  const a=Math.round(th/(TAU/4))*(TAU/4)+F(r,-.06,.06);pts=[at(a,1020),at(a+TAU/4,900),at(a-TAU/4,900)];g.cave=at(a+Math.PI,700);const A=[x0,y0];for(const p of[...pts,g.cave])g.W.push([62,[A,p],1])}
 T.forEach(([k,n,ev,say],i)=>{const[x,y]=pts[i];g.P.push({i,k,n,ev,say,x,y})});
 // 장소 소품과 막는 벽
 const put=(k,x,y,a,s,p=-1)=>{g.O.push([k,x|0,y|0,a,s,p]);const b=BK[k];if(b&&s>.3){const h=b[0]*s,c=Math.cos(a)*h,q=-Math.sin(a)*h;g.B.push({x0:x-c,y0:y-q,x1:x+c,y1:y+q,x,y,h:h+b[1]*s,r:b[1]*s,p,k})}};
 for(const p of g.P){const fl=r()%2?-1:1;for(const[k,dx,dy,a,s]of MK[p.k](act)){let X=p.x+dx*fl,Y=p.y+dy;
   // 길 위에 선 큰 것은 옆으로 비킨다(길이 막히지 않게)
   if(BK[k]&&BK[k][0]+BK[k][1]>30||BK[k]&&k!='column')for(let n=0;n<4;n++){let hit=0;for(const[w,L]of g.W)for(let i=1;i<L.length;i++)if(sd(X,Y,L[i-1],L[i])<w+(BK[k][0]+BK[k][1])*s*.8)hit=1;if(!hit)break;X+=(dx*fl<0?-1:1)*55;if(n==3)Y=null}
   if(Y!==null)put(k,X,Y,a*fl,s*F(r,.94,1.06),p.i)}}
 // 굴 둘레
 const[qx,qy]=g.cave;for(const[k,dx,dy,s]of[['boulder',-210,-60,1],['rocks',190,-90,1],[z?'stone2':'stump',-150,120,1],['lantern',120,70,1]])g.O.push([k,qx+dx,qy+dy,dx,s,-1]);
 // 길가: 등불과 울타리(묘지), 기둥(예배당), 이정표
 const far=(x,y,d)=>g.P.every(p=>hy(p.x-x,p.y-y)>d)&&hy(qx-x,qy-y)>230&&hy(x0-x,y0-y)>130;
 for(const[w,L]of g.W){let acc=120,sd_=1;for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],l=hy(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(;acc<l;acc+=z==2?300:410){const t=acc/l,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;sd_=-sd_;if(!far(x,y,380))continue;
    if(z==2){for(const q of[-1,1])g.O.push([(r()%4)?(act==2&&r()%2?'obelisk':'column'):'rubble',x+nx*q*(w+62)|0,y+ny*q*(w+62)|0,0,(r()%4)?.85:.4,-1]);if(r()%2)g.O.push(['candel',x+nx*sd_*(w+20)|0,y+ny*sd_*(w+20)|0,0,1,-1])}
    else{g.O.push(['lantern',x+nx*sd_*(w+34)|0,y+ny*sd_*(w+34)|0,0,1,-1]);if(Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])*1.4&&r()%3){const fx=x-nx*sd_*(w+52),fy=y-ny*sd_*(w+52),e=Math.max(-.32,Math.min(.32,-Math.atan2(b[1]-a[1],Math.abs(b[0]-a[0]))*Math.sign(b[0]-a[0])));g.O.push([z==1||act==0?'fence':'rocks',fx|0,fy|0,z==1||act==0?e:x,z==1||act==0?1:.7,-1])}}}acc-=l}}
 // 땅에 칠할 것: 물줄기(다리), 호수, 용암, 그을음
 for(const p of g.P){if(p.k=='lake')g.L.push(['lake',p.x,p.y,300]);if(p.k=='lava')g.L.push(['lava',p.x,p.y,280]);if(act==2&&/village|pyre|altar/.test(p.k))g.L.push(['lava',p.x,p.y,150]);if(p.k=='bridge')g.L.push(['river',p.x,p.y,70]);if(/nave|tomb|altar|bell/.test(p.k))g.L.push(['pave',p.x,p.y,/nave/.test(p.k)?235:190])}
 const xs=[x0,g.cave[0],...pts.map(p=>p[0])],ys=[y0,g.cave[1],...pts.map(p=>p[1])];g.cx=(Math.min(...xs)+Math.max(...xs))/2|0;g.cy=(Math.min(...ys)+Math.max(...ys))/2|0;g.D=5600;
 return g}
// 이 자리가 길이나 장소 위인가(흩어진 소품을 비우는 데 쓴다)
export function onWay(g,x,y){if(!g)return 0;for(const p of g.P)if(hy(p.x-x,(p.y-y)*1.1)<(p.k=='lake'||p.k=='lava'?390:350))return 1;if(hy(g.cave[0]-x,g.cave[1]-y)<250||hy(g.x0-x,g.y0-y)<120)return 1;for(const[w,L]of g.W)for(let i=1;i<L.length;i++)if(sd(x,y,L[i-1],L[i])<w+60)return 1;return 0}
// 벽에서 밀어내고, 사람 쪽으로 가려던 괴물은 가까운 끝으로 비껴가게 한다
export function blk(g,m,r,tx,ty,s){if(!g)return 0;if(m.bt>0)m.bt--;let hit=0;for(const b of g.B){const ax=m.x-b.x,ay=m.y-b.y,w=b.h+r+4;if(ax>w||ax<-w||ay>w||ay<-w)continue;if(b.k=='tower'&&g.done>>b.p&1)continue;const ex=b.x1-b.x0,ey=b.y1-b.y0,L=ex*ex+ey*ey,t=L?Math.max(0,Math.min(1,((m.x-b.x0)*ex+(m.y-b.y0)*ey)/L)):0,qx=b.x0+ex*t,qy=b.y0+ey*t;let nx=m.x-qx,ny=m.y-qy,d=hy(nx,ny),R=b.r+r;if(d>=R+2)continue;if(d<.01){nx=.3;ny=1;d=hy(nx,ny)}nx/=d;ny/=d;if(d<R){m.x=qx+nx*R;m.y=qy+ny*R}hit=1;
   if(s&&nx*tx+ny*ty<-.15*hy(tx,ty)){let ux=-ny,uy=nx;if(m.bt>0){m.bt=45;if(++m.bn%140==139&&m.id&1)m.bs=-m.bs}else{m.bt=45;m.bn=0;let k;if(L>1&&t>.02&&t<.98){const gx=m.x+tx,gy=m.y+ty,A=hy(m.x-b.x0,m.y-b.y0)+hy(gx-b.x0,gy-b.y0),Z=hy(m.x-b.x1,m.y-b.y1)+hy(gx-b.x1,gy-b.y1);k=((Z<A?ex:-ex)*ux+(Z<A?ey:-ey)*uy)>0?1:-1}else{const q=ux*tx+uy*ty;k=Math.abs(q)<1e-3?(m.id%2?1:-1):q>0?1:-1}m.bs=k}m.x+=ux*m.bs*s*1.3;m.y+=uy*m.bs*s*1.3}}
 return hit}
// 땅 그림에 겹칠 지도 한 장: 빨강 길, 초록 물·얼음, 파랑 용암, 알파 돌바닥
export function*paint(g,N=256){const a=new Uint8Array(N*N*4),K=g.D/N,ox=g.cx-g.D/2,oy=g.cy-g.D/2,put=(x0,y0,x1,y1,c,f)=>{const i0=Math.max(1,(x0-ox)/K|0),i1=Math.min(N-2,(x1-ox)/K+1|0),j0=Math.max(1,(y0-oy)/K|0),j1=Math.min(N-2,(y1-oy)/K+1|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=f(ox+(i+.5)*K,oy+(j+.5)*K);if(v>0){const k=(j*N+i)*4+c;a[k]=Math.max(a[k],Math.min(255,v*255))}}},
  seg=(w,A,B,c,e=34)=>put(Math.min(A[0],B[0])-w-e,Math.min(A[1],B[1])-w-e,Math.max(A[0],B[0])+w+e,Math.max(A[1],B[1])+w+e,c,(x,y)=>1-(sd(x,y,A,B)-w+e)/(2*e));
 for(const[w,L,pv]of g.W)for(let i=1;i<L.length;i++){seg(w,L[i-1],L[i],pv?3:0);yield 0}put(g.x0-120,g.y0-120,g.x0+120,g.y0+120,g.z==2?3:0,(x,y)=>1.4-hy(x-g.x0,y-g.y0)/90);put(g.cave[0]-170,g.cave[1]-170,g.cave[0]+170,g.cave[1]+170,0,(x,y)=>1.5-hy(x-g.cave[0],y-g.cave[1])/110);
 for(const p of g.P)put(p.x-230,p.y-230,p.x+230,p.y+230,0,(x,y)=>(1.7-hy(x-p.x,y-p.y)/135)*.75);yield 0;
 for(const[k,x,y,r]of g.L){if(k=='river'){const c=g.act==2?2:1;for(let i=-9;i<9;i++){const f=q=>y-20+Math.sin(q*.55+x)*55,A=[x+i*64,f(i)],B=[x+(i+1)*64,f(i+1)];seg(Math.max(8,r*(1-Math.abs(i+.5)/10)),A,B,c,26);yield 0}}else{put(x-r*1.4,y-r*1.4,x+r*1.4,y+r*1.4,k=='lake'?1:k=='lava'?2:3,(X,Y)=>{const an=Math.atan2(Y-y,X-x),q=r*(1+.12*Math.sin(an*3+x)+.08*Math.sin(an*7+y));return k=='pave'?(1-(Math.max(Math.abs(X-x),Math.abs(Y-y))-r+20)/40):1-(hy(X-x,(Y-y)*1.15)-q+30)/60});yield 0}}
 return a}
// 지금 가 볼 만한 곳: 안 끝난 장소 가운데 가까운 것
export const nextP=(g,x,y)=>g?g.P.filter(p=>!(g.done>>p.i&1)).sort((a,b)=>hy(a.x-x,a.y-y)-hy(b.x-x,b.y-y))[0]:null;
export const EVN={curse:'저주받은 궤',cage:'갇힌 사람',tow:'무너지는 탑',alt:'제단 둘'};
// 흩어진 소품의 빽빽함(지역마다). 길과 장소에 소품이 늘어난 만큼 줄였다
export const FD=[.28,.42,.33];
