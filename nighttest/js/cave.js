// 굴 지도: 씨앗 숫자 하나면 모든 기기에서 똑같이 나온다
// 숨은 방: 방 옆 두꺼운 벽 속에 4×3칸을 판다. 지도와 따로 둔 난수라 원래 굴은 그대로다
export function secret(c){const g=c.g,r=rng((c.seed^0x5bd1)|0),wl=(x0,y0,x1,y1)=>{if(x0<1||y0<1||x1>N-2||y1>N-2)return 0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(g[y*N+x])return 0;return 1};
 const R=c.R.filter(q=>q!==c.boss&&q!==c.start);for(let t=0;t<60&&R.length;t++){const q=R[r()%R.length],up=r()%2,w=4,h=3,x=q.x+2+r()%Math.max(1,q.w-5),y=up?q.y-2-h:q.y+q.h+1;const dx=x+1,dy=up?q.y-1:q.y+q.h;if(!g[(up?dy+1:dy-1)*N+dx]||!wl(x-1,up?y-1:y-1,x+w,up?y+h:y+h)||g[dy*N+dx])continue;const L=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)L.push((y+j)*N+x+i);for(let j=Math.min(dy,up?y+h:dy);j<=Math.max(dy,up?y+h:y);j++)L.push(j*N+dx,j*N+dx+1);return{L,c:(y+1)*N+x+2-1,d:(up?dy+1:dy-1)*N+dx}}return null}
export const C=88,SL=12,GW=4,N=48;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)>>>0}; // 정수만
export function cave(seed,rooms=8,kind=0){const r=rng(seed|0),ri=(a,b)=>a+r()%(b-a+1),g=new Uint8Array(N*N),S=new Map(),E=[];
 const at=(x,y)=>x>=0&&y>=0&&x<GW&&y<GW,D=[[1,0],[0,1],[-1,0],[0,-1]];
 const mk=(sx,sy,p)=>{const w=ri(7,10),h=ri(7,10),q={i:S.size,sx,sy,w,h,x:sx*SL+ri(1,SL-1-w),y:sy*SL+ri(1,SL-1-h),p,d:p?p.d+1:0,deg:0};S.set(sy*GW+sx,q);if(p){E.push([p,q]);p.deg++;q.deg++}return q};
 mk(ri(0,3),ri(0,1)*3,null);
 while(S.size<rooms){const L=[...S.values()],a=L[r()%4?L.length-1-r()%Math.min(2,L.length):r()%L.length],[dx,dy]=D[r()%4],x=a.sx+dx,y=a.sy+dy;if(at(x,y)&&!S.has(y*GW+x))mk(x,y,a)}
 const R=[...S.values()];let boss=R[0];for(const q of R)if(q.d>boss.d)boss=q;
 // 고리: 이웃인데 안 이어진 방을 25%로 잇는다(보스 방은 빼서 들어가는 길을 하나로)
 for(const a of R)for(const[dx,dy]of[[1,0],[0,1]]){if(!at(a.sx+dx,a.sy+dy))continue;const b=S.get((a.sy+dy)*GW+a.sx+dx);if(b&&a!==boss&&b!==boss&&a.p!==b&&b.p!==a&&r()%4==0){E.push([a,b]);a.deg++;b.deg++}}
 const fill=(x0,y0,x1,y1)=>{for(let y=Math.max(1,y0);y<=Math.min(N-2,y1);y++)for(let x=Math.max(1,x0);x<=Math.min(N-2,x1);x++)g[y*N+x]=1};
 for(const q of R){q.cx=q.x+(q.w>>1);q.cy=q.y+(q.h>>1);fill(q.x,q.y,q.x+q.w-1,q.y+q.h-1);
  if(kind==0)for(const[ex,ey,ix,iy]of[[q.x,q.y,1,1],[q.x+q.w-1,q.y,-1,1],[q.x,q.y+q.h-1,1,-1],[q.x+q.w-1,q.y+q.h-1,-1,-1]]){const n=ri(1,2);for(let a=0;a<n;a++)for(let b=0;b<n-a;b++)g[(ey+iy*b)*N+ex+ix*a]=0} // 굴: 모서리 깎기
  else if(q.w>=9&&q.h>=9)for(const[a,b]of[[2,2],[q.w-3,2],[2,q.h-3],[q.w-3,q.h-3]])g[(q.y+b)*N+q.x+a]=0} // 지하 묘지: 기둥 넷
 for(const[a,b]of E){if(a.sy==b.sy){const[l,m]=a.cx<b.cx?[a,b]:[b,a],mx=Math.max(l.sx,m.sx)*SL;fill(l.cx,l.cy-1,mx+1,l.cy+1);fill(mx-1,Math.min(l.cy,m.cy)-1,mx+1,Math.max(l.cy,m.cy)+1);fill(mx-1,m.cy-1,m.cx,m.cy+1)}
  else{const[l,m]=a.cy<b.cy?[a,b]:[b,a],my=Math.max(l.sy,m.sy)*SL;fill(l.cx-1,l.cy,l.cx+1,my+1);fill(Math.min(l.cx,m.cx)-1,my-1,Math.max(l.cx,m.cx)+1,my+1);fill(m.cx-1,my-1,m.cx+1,m.cy)}}
 const ends=R.filter(q=>q.deg==1&&q!==boss&&q!==R[0]);if(!ends.length)ends.push(R.filter(q=>q!==boss&&q!==R[0]).sort((a,b)=>b.d-a.d||a.i-b.i)[0]);let hs=2166136261;for(let i=0;i<g.length;i++)hs=Math.imul(hs^g[i],16777619);
 return{seed,g,R,start:R[0],boss,ends,hash:hs>>>0}}
const Q=new Int16Array(N*N);
export function flow(g,src,d){d.fill(-1);let a=0,b=0;for(const s of src)if(g[s]&&d[s]<0){d[s]=0;Q[b++]=s}while(a<b){const i=Q[a++],v=d[i]+1;for(const k of[1,-1,N,-N]){const j=i+k;if(g[j]&&d[j]<0){d[j]=v;Q[b++]=j}}}return d}
const wall=(g,x,y)=>x<0||y<0||x>=N||y>=N||!g[y*N+x];
export function steer(g,d,px,py,o){const x=px/C|0,y=py/C|0,i=y*N+x;let b=d[i]<0?1e9:d[i],bx=x,by=y;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy||wall(g,x+dx,y+dy)||dx&&dy&&(wall(g,x+dx,y)||wall(g,x,y+dy)))continue;const v=d[(y+dy)*N+x+dx];if(v>=0&&v<b){b=v;bx=x+dx;by=y+dy}}o.x=(bx+.5)*C-px;o.y=(by+.5)*C-py;return o}
export function push(g,m,r){{let x=m.x/C|0,y=m.y/C|0;if(wall(g,x,y)){let b=1e9,k=-1;for(let j=y-3;j<=y+3;j++)for(let i=x-3;i<=x+3;i++)if(!wall(g,i,j)){const q=((i+.5)*C-m.x)**2+((j+.5)*C-m.y)**2;if(q<b){b=q;k=j*N+i}}if(k<0)return 0;m.x=(k%N+.5)*C;m.y=((k/N|0)+.5)*C}}for(let n=0;n<2;n++){const x=m.x/C|0,y=m.y/C|0;let hit=0;for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){if(!wall(g,i,j))continue;const nx=Math.max(i*C,Math.min(m.x,i*C+C)),ny=Math.max(j*C,Math.min(m.y,j*C+C));let dx=m.x-nx,dy=m.y-ny,q=dx*dx+dy*dy;if(q>=r*r||q<1e-6)continue;q=Math.sqrt(q);m.x+=dx/q*(r-q);m.y+=dy/q*(r-q);hit=1}if(!hit)break}}
// 한 걸음이 길면 쪼개서(넉백·돌진·순간이동이 벽을 뚫지 못하게)
export function move(g,m,dx,dy,r){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/30));for(let i=0;i<n;i++){const ox=m.x,oy=m.y;m.x+=dx/n;m.y+=dy/n;push(g,m,r);if(wall(g,m.x/C|0,m.y/C|0)){m.x=ox;m.y=oy;break}}}
export function los(g,x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/40);for(let i=1;i<n;i++){const t=i/n;if(wall(g,(x0+(x1-x0)*t)/C|0,(y0+(y1-y0)*t)/C|0))return 0}return 1}
