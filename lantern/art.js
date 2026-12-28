// 모든 그림은 코드로 그린 오리지널 도트입니다.
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
// 명암 5단계: 밝은 쪽은 노랑, 어두운 쪽은 보라로 색을 옮깁니다 (hue shifting)
const hsl=c=>{let[r,g,b]=hex(c).map(v=>v/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]};
const toHex=(h,s,l)=>{h=(h%360+360)%360;s=Math.min(1,Math.max(0,s));l=Math.min(.97,Math.max(.03,l));const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const toward=(h,t,a)=>{const d=((t-h+540)%360)-180;return h+Math.max(-a,Math.min(a,d))};
const R5={};const ramp5=c=>{if(R5[c])return R5[c];const[h,s,l]=hsl(c),k=s<.06?.10:0;return R5[c]=[toHex(toward(h,52,26),s*.92+k,l+(1-l)*.52),toHex(toward(h,52,14),s*1.02+k*.6,l+(1-l)*.24),c,toHex(toward(h,268,16),s*.98+k,l*.72),toHex(toward(h,268,34),s*.92+k*1.6,l*.47)]};
const ramp=c=>{const q=ramp5(c);return[q[1],c,q[3]]};
function pen(g,k){ // k: 크기 배율
  const R=Math.round;
  const p={
    r(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x*k),R(y*k),Math.max(1,R(w*k)),Math.max(1,R(h*k)))},
    e(cx,cy,rx,ry,c,flat){cx*=k;cy*=k;rx*=k;ry*=k;const q=ramp5(c),sm=Math.min(rx,ry)<3.2;
      // 타원을 입체로 보고 왼쪽 위에서 오는 빛의 세기를 구해 다섯 색으로 나눕니다
      for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
        const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,d=a*a+b*b;if(d>1)continue;
        let n=2;if(!flat){const z=Math.sqrt(1-d),s=-a*.5-b*.68+z*.54;n=sm?(s>.62?1:s<.05?3:2):s>.955?0:s>.74?1:s>.3?2:s>-.12?3:4;if(n===4&&a>.55&&b<.62&&d>.8)n=3}
        g.fillStyle=q[n];g.fillRect(x,y,1,1)}},
    l(x0,y0,x1,y1,w,c){x0*=k;y0*=k;x1*=k;y1*=k;w=Math.max(1,R(w*k));const n=Math.ceil(Math.hypot(x1-x0,y1-y0))||1;g.fillStyle=w>2?ramp5(c)[3]:c;
      for(let i=0;i<=n;i++)g.fillRect(R(x0+(x1-x0)*i/n-w/2),R(y0+(y1-y0)*i/n-w/2),w,w);if(w>2){g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(R(x0+(x1-x0)*i/n-w/2),R(y0+(y1-y0)*i/n-w/2),w-1,w-1);g.fillStyle=ramp5(c)[1];for(let i=1;i<n;i++)g.fillRect(R(x0+(x1-x0)*i/n-w/2),R(y0+(y1-y0)*i/n-w/2),1,1)}},
    t(pts,c){const ys=pts.map(a=>a[1]*k),q=ramp5(c);const lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
      for(let y=lo;y<hi;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],y0=a[1]*k,y1=b[1]*k,Y=y+.5;
        if((y0<=Y)!==(y1<=Y))xs.push(a[0]*k+(Y-y0)/(y1-y0)*(b[0]-a[0])*k)}
        xs.sort((a,b)=>a-b);const v=(y-lo)/(hi-lo);
        for(let i=0;i+1<xs.length;i+=2){const X=R(xs[i]),w=Math.max(1,R(xs[i+1]-xs[i])),e=Math.round(w*(.3+v*.25));g.fillStyle=q[v<.2?1:v>.82?3:2];g.fillRect(X,y,w,1);if(w>4){g.fillStyle=q[v>.7?4:3];g.fillRect(X+w-e+((y*7)%3===0?1:0),y,e-((y*7)%3===0?1:0),1);g.fillStyle=q[v<.45?0:1];if(v<.75)g.fillRect(X+1,y,1,1)}}}}
  };return p}
function sprite(w,h,k,draw,line='#160c1c'){
  const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
  const g=c.getContext('2d',{willReadFrequently:true});draw(pen(g,k),g);
  const W=c.width,H=c.height,d=g.getImageData(0,0,W,H).data,a=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>200;
  if(line){ // 상황별 외곽선: 바로 옆 색을 어둡게, 빛 받는 쪽은 덜 어둡게
    const at=(x,y)=>{const i=(y*W+x)*4;return'#'+[0,1,2].map(n=>d[i+n].toString(16).padStart(2,'0')).join('')},K={};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!a(x,y)){const n=a(x,y+1)?[x,y+1,0]:a(x+1,y)?[x+1,y,1]:a(x-1,y)?[x-1,y,2]:a(x,y-1)?[x,y-1,3]:null;if(!n)continue;
      const c=at(n[0],n[1]),key=c+n[2];if(!K[key]){const[h,s,l]=hsl(c);K[key]=toHex(toward(h,275,30),Math.min(.6,s*.9+.08),Math.min(.24,l*[.42,.36,.24,.18][n[2]])+.03)}g.fillStyle=K[key];g.fillRect(x,y,1,1)}}
  return c}
/* 동작 f: 0~3 걷기, 4 준비, 5 타격 */
const swing=f=>f===4?[17,16,8,5]:f===5?[34,27,46,33]:[31,27+(f&1),36,14+(f&1)];
function weapon(P,kind,f,c,glow){
  const [hx,hy,tx,ty]=swing(f),q=ramp(c);
  if(kind==='bow'){const x=f>=4?35:32,s=f===4?6:0;
    P.l(x,15,x+4,21,2,c);P.l(x+4,21,x+4,29,2,q[0]);P.l(x+4,29,x,35,2,c);P.l(x,15,x-s,25,1,'#e9dfc6');P.l(x-s,25,x,35,1,'#e9dfc6');
    if(f===4)P.l(x-s,25,x+8,25,1,'#f7efd8');return}
  if(kind==='staff'){P.l(hx-(tx-hx)*.4,hy-(ty-hy)*.4,tx,ty,2,'#7a5236');P.e(tx,ty,3.2,3.2,c);if(f===5)P.e(tx,ty,1.6,1.6,'#ffffff',1);return}
  if(kind==='axe'){P.l(hx,hy,tx,ty,2,'#7a5236');P.e(tx,ty,5,4,c);return}
  if(kind==='sword'){P.l(hx,hy,tx,ty,3,c);P.l(hx,hy,tx,ty,1,glow||q[0]);P.l(hx-2,hy-2,hx+2,hy+2,2,'#8a6a3c');}
}
const BODY={
  human(P,f,o){const leg=f<4?[0,4,0,-4][f]:f===5?5:2,b=f<4?f&1:0,x=f===5?2:f===4?-1:0,d=mix(o.c,'#1c0f2a',.55);
    if(o.cape)P.t([[17+x,17+b],[26+x,17+b],[24+x-leg*.2,38],[9+x-leg*.5,37]],o.cape);
    P.l(21+x,31,21-leg*.8,41,4,d);P.l(26+x,31,26+leg*.8,41,4,d);
    P.r(19-leg*.8,40,6,3,o.boot||'#3b2a2e');P.r(24+leg*.8,40,6,3,o.boot||'#3b2a2e');
    P.l(19+x,22+b,14+x,29+b,3,d);
    if(o.lamp){P.r(12+x,29+b,1,3,'#8a6a3c');P.r(10+x,31+b,6,7,'#4b3a30');P.r(11+x,32+b,4,5,'#7bf3d2');P.r(12+x,33+b,2,3,'#f2fff9')}
    P.e(23.5+x,26+b,7,8,o.c);P.r(18+x,30+b,12,2,o.belt||'#6b4a30');P.r(23+x,30+b,3,2,'#d9c27a');
    P.e(18+x,21+b,3.6,3.2,o.pad||o.c);P.e(29+x,21+b,3.6,3.2,o.pad||o.c);
    if(o.hood){P.e(23+x,13+b,8,8,o.hood);P.t([[15+x,12+b],[20+x,5+b],[13+x,18+b]],o.hood);P.e(26+x,14+b,4.8,5,'#2a1822',1);P.e(26.5+x,15+b,4,4,o.skin);P.r(25+x,14+b,1,2,'#160c1c');P.r(29+x,14+b,1,2,'#160c1c')}
    else if(o.skull){P.e(24+x,12+b,6.5,6.5,o.skin);P.r(22+x,17+b,7,3,o.skin);P.r(22+x,12+b,3,3,'#1c0f1c');P.r(27+x,12+b,3,3,'#1c0f1c');P.r(23+x,13+b,1,1,o.eye);P.r(28+x,13+b,1,1,o.eye);P.r(24+x,18+b,1,2,'#1c0f1c');P.r(27+x,18+b,1,2,'#1c0f1c')}
    else{P.e(24+x,12+b,7,7.5,o.helm);P.r(22+x,12+b,9,2,'#140a14');P.r(24+x,12+b,2,2,o.eye);P.r(28+x,12+b,2,2,o.eye);P.r(26+x,14+b,1,5,'#140a14');if(o.plume)P.t([[22+x,5+b],[14+x,2+b],[17+x,12+b]],o.plume)}
    const [hx,hy]=swing(f);if(o.w!=='bow')weapon(P,o.w,f,o.wc,o.glow);P.l(29+x,22+b,o.w==='bow'?33:hx,o.w==='bow'?25:hy,3,o.c);if(o.w==='bow')weapon(P,'bow',f,o.wc);
    P.e(o.w==='bow'?35:hx,o.w==='bow'?25:hy,2,2,o.skin);
  },
  quad(P,f,o){const s=f<4?[0,4,0,-4][f]:0,x=f===5?5:f===4?-3:0,b=f&1,d=ramp(o.c)[2];
    P.l(11+x,28+b,3+x,o.tail==='up'?17:31,o.thick?4:2,o.c);
    [[14,-s,d],[31,s,d],[17,s,o.c],[34,-s,o.c]].forEach(([a,m,c])=>{P.l(a+x,33,a+m+x*.4,41,3,c);P.r(a+m-1+x*.4,40,5,3,c)});
    P.e(24+x,29+b,14,7.5,o.c);if(o.belly)P.e(25+x,33+b,10,3,o.belly);
    if(o.spike)for(let i=0;i<5;i++)P.t([[12+i*5+x,24+b],[15+i*5+x,17+b],[18+i*5+x,24+b]],o.spike);
    P.t([[33+x,18+b],[35+x,10+b],[38+x,18+b]],o.c);P.e(37+x,23+b,7,6,o.c);P.e(43+x,25+b,4,3,o.c);P.t([[37+x,19+b],[41+x,11+b],[42+x,20+b]],o.ear||o.c);
    P.r(40+x,21+b,2,2,o.eye);P.r(45+x,23+b,2,2,'#160c1c');P.r(41+x,27+b,5,f===5?3:1,'#4a1420');P.r(42+x,27+b,1,2,'#fff4dc');P.r(45+x,27+b,1,2,'#fff4dc')},
  blob(P,f,o){const q=[0,2,0,-1,4,-5][f],x=f===5?4:0;P.e(24+x,33+q*.6,15-q*.5+(f===5?2:0),10-q*.8,o.c);P.e(24+x,27+q,10,7,o.c);P.e(18+x,25+q,3,2,'#ffffff',1);
    P.r(23+x,27+q,3,4,'#1a0f1c');P.r(31+x,27+q,3,4,'#1a0f1c');P.r(23+x,27+q,1,2,o.eye);P.r(31+x,27+q,1,2,o.eye);P.r(26+x,33+q,6,f>=4?4:2,'#3a1230');P.e(14+x,37,2,2,o.c);P.e(35+x,38,3,2,o.c)},
  spider(P,f,o){const x=f===5?4:0,m=f<4?[0,2,0,-2][f]:0;
    for(let i=0;i<4;i++){const a=i%2?m:-m,sx=17+i*4+x;P.l(sx,30,sx-10+i*2,20+a,2,o.c);P.l(sx-10+i*2,20+a,sx-14+i*2,40+a*.5,2,ramp(o.c)[2]);P.l(sx+2,30,sx+9+i*2,21-a,2,o.c);P.l(sx+9+i*2,21-a,Math.min(46,sx+12+i*2),40-a*.5,2,ramp(o.c)[0])}
    P.e(19+x,28,10,8,o.c);if(o.mark){P.e(17+x,26,3,3,o.mark);P.e(23+x,24,2,2,o.mark)}P.e(31+x,31,6,5,o.c);
    if(o.sting){P.l(11+x,27,6+x,17,3,o.c);P.l(6+x,17,12+x,8,3,o.c);P.l(12+x,8,f===5?30:20+x,f===5?14:10,3,o.sting)}
    if(o.claw){P.l(34+x,33,41,28,2,o.c);P.e(41,f===5?24:26,5,4,o.claw);P.r(41,f===5?20:23,5,2,'#160c1c')}
    for(const [a,b] of[[32,29],[35,29],[33,32],[36,32]])P.r(a+x,b,1.5,1.5,o.eye);P.r(34+x,35,1,3,'#fff4dc');P.r(37+x,35,1,3,'#fff4dc')},
  bat(P,f,o){const w=[-9,-1,7,-1,-11,9][f],y=[0,1,2,1,-2,5][f],x=f===5?4:0;
    P.t([[21+x,20+y],[10+x,16+y+w],[1+x,22+y+w],[7+x,25+y+w*.5],[11+x,24+y+w*.4],[15+x,29+y],[21+x,28+y]],o.wing||o.c);
    P.t([[27+x,20+y],[37+x,16+y+w],[47,22+y+w],[41+x,25+y+w*.5],[37+x,24+y+w*.4],[33+x,29+y],[27+x,28+y]],o.wing||o.c);
    P.e(24+x,24+y,6,7,o.c);P.t([[18+x,18+y],[18+x,9+y],[23+x,16+y]],o.c);P.t([[25+x,16+y],[30+x,9+y],[30+x,18+y]],o.c);
    if(o.beak)P.t([[25+x,22+y],[34+x,25+y],[25+x,27+y]],o.beak);
    P.r(21+x,21+y,2,2,o.eye);P.r(26+x,21+y,2,2,o.eye);if(!o.beak){P.r(22+x,26+y,1,2,'#fff4dc');P.r(26+x,26+y,1,2,'#fff4dc')}},
  tree(P,f,o){const s=f<4?[0,1,0,-1][f]:f===5?5:-3,q=ramp(o.c);
    P.l(20,34,14-s*.4,42,4,o.c);P.l(28,34,34+s*.4,42,4,o.c);P.t([[17+s*.3,14],[31+s*.3,14],[32,38],[16,38]],o.c);P.l(20,18,20,35,1,q[2]);P.l(28,20,29,36,1,q[2]);
    P.l(17,22,7+s,14,3,o.c);P.l(7+s,14,3+s,f===5?22:7,2,o.c);P.l(31,22,41+s,f===5?25:14,3,o.c);P.l(41+s*.8,f===5?25:14,45,f===5?33:7,2,o.c);
    P.e(16+s,10,8,6,o.leaf);P.e(31+s,9,9,6,o.leaf);P.e(24+s,6,9,5,o.leaf);
    P.r(19,20,4,3,'#160a14');P.r(26,20,4,3,'#160a14');P.r(21,21,2,2,o.eye);P.r(26,21,2,2,o.eye);P.t([[19,27],[30,27],[25,33]],'#2a1020')},
  golem(P,f,o){const s=f<4?[0,2,0,-2][f]:0,x=f===5?3:0,b=f&1;
    P.e(17-s*.5,38,5,5,o.c);P.e(31+s*.5,38,5,5,o.c);P.e(24+x,25+b,12,11,o.c);P.e(25+x,12+b,7,6,o.c);
    P.e(11+x,20+b,6,6,o.c);P.e(8+x-s,30+b,5,5,o.c);P.e(37+x,20+b,6,6,o.c);
    f===4?P.e(38,8,6,6,o.c):f===5?P.e(43,33,6,6,o.c):P.e(40+x+s,30+b,5,5,o.c);
    P.l(20+x,20+b,24+x,26+b,1,o.vein);P.l(24+x,26+b,21+x,32+b,1,o.vein);P.l(24+x,26+b,30+x,28+b,1,o.vein);P.r(24+x,11+b,2,2,o.eye);P.r(29+x,11+b,2,2,o.eye)},
  ghost(P,f,o){const y=[0,-1,-2,-1,-3,2][f],x=f===5?5:0;
    P.e(24+x,18+y,10,11,o.c);P.t([[14+x,18+y],[34+x,18+y],[36+x-y,40],[31+x,35],[27+x,42],[22+x,36],[17+x,42],[13+x-y,36]],o.c);
    P.l(33+x,24+y,f===5?45:40+x,f===5?22:28+y,3,o.c);P.l(15+x,24+y,9+x,30+y,3,o.c);
    P.r(21+x,15+y,3,5,'#1a0f24');P.r(28+x,15+y,3,5,'#1a0f24');P.r(22+x,17+y,1,2,o.eye);P.r(29+x,17+y,1,2,o.eye);P.e(26+x,25+y,2,f>=4?4:2,'#1a0f24',1);if(o.hat){P.r(13+x,9+y,22,2,o.hat);P.t([[17+x,9+y],[19+x,2+y],[30+x,2+y],[32+x,9+y]],o.hat)}},
  eye(P,f,o){const y=[0,1,2,1,-2,1][f],x=f===5?4:0,m=[0,2,0,-2,0,3][f];
    for(let i=0;i<5;i++)P.l(14+i*5+x,28+y,11+i*6+x+(i%2?m:-m),41+(i%2),2.5,ramp(o.c)[i%2+1]);
    P.e(24+x,21+y,14,13,o.c);P.e(27+x,21+y,9,9,'#efe6d2');P.e(29+x,21+y,5,f>=4?7:5.5,o.eye);P.e(30+x,21+y,2,4,'#140a14',1);P.r(27+x,17+y,2,2,'#ffffff');
    for(let i=0;i<4;i++)P.t([[12+i*6+x,11+y],[13+i*6+x,3+y],[16+i*6+x,10+y]],o.c)}
};
Object.assign(BODY,{
 mush(P,f,o){const q=[0,-2,0,-1,3,-4][f],x=f===5?5:0,s=f<4?[0,2,0,-2][f]:0;P.e(18+x-s,41,4,2.5,ramp(o.c)[2]);P.e(30+x+s,41,4,2.5,ramp(o.c)[2]);P.e(24+x,33+q*.4,8.5,8.5,o.belly||'#ecdcc0');P.t([[8+x,24+q],[14+x,13+q],[24+x,8+q],[34+x,13+q],[41+x,24+q],[33+x,28+q],[15+x,28+q]],o.c);P.e(17+x,18+q,3.4,3,o.mark||'#f4e8d0');P.e(28+x,15+q,3,2.6,o.mark||'#f4e8d0');P.e(34+x,22+q,2.4,2,o.mark||'#f4e8d0');P.r(21+x,31+q*.5,2.5,4,'#2a1424');P.r(29+x,31+q*.5,2.5,4,'#2a1424');P.r(21+x,31+q*.5,1,1.5,o.eye);P.r(29+x,31+q*.5,1,1.5,o.eye);P.r(25+x,36+q*.5,3,f>=4?3:1,'#8a3a4a')},
 snake(P,f,o){const s=f<4?[0,2,0,-2][f]:0,x=f===5?8:f===4?-4:0;P.e(20,39,13,4,o.c);P.e(24+s,34,10,4,o.c);P.e(20-s*.5,30,7,3.6,o.c);P.l(20,29,25+x*.5,20,6,o.c);P.l(25+x*.5,20,27+x,16,6,o.c);if(o.belly)P.l(23,29,28+x*.5,19,2,o.belly);P.e(30+x,14,8,6,o.c);if(o.hoodc){P.e(24+x,17,4,7,o.hoodc)}P.r(32+x,11,2.5,3,o.eye);P.r(33+x,12,1,2,'#1a0c18');P.r(33+x,17,5,f>=4?3:1,'#6a1c30');if(f>=4){P.r(34+x,17,1,2,'#fff4dc');P.r(37+x,17,1,2,'#fff4dc')}else P.l(38+x,17,42+x,16+(f&1),1,'#e8506a');P.l(8,39,4,35-s*.5,2.5,o.c)},
 fish(P,f,o){const y=[0,-2,-3,-1,-4,2][f],x=f===5?6:0,s=f&1?3:-1;P.t([[12+x,24+y],[2+x,15+y+s],[5+x,24+y],[2+x,34+y-s]],o.fin||o.c);P.t([[17+x,16+y],[25+x,5+y],[33+x,16+y]],o.fin||o.c);P.e(25+x,24+y,14,10,o.c);if(o.belly)P.e(27+x,29+y,10,5,o.belly);P.t([[22+x,27+y],[15+x,34+y+s],[26+x,32+y]],o.fin||o.c);P.e(33+x,21+y,3.6,3.6,'#fff8e8');P.r(33+x,20+y,2.5,3,'#1a0c18');P.r(33+x,20+y,1,1,o.eye);P.r(35+x,27+y,5,f>=4?4:1.4,'#5a1830');for(let i=0;i<3;i++)P.r(18+i*4+x,22+y+(i&1)*3,2,1,ramp(o.c)[0])},
 mimic(P,f,o){const op=[1,3,1,2,9,3][f],x=f===5?6:0,y=f===4?2:f===5?-3:0;P.r(12+x,39,5,4,'#4a2c2c');P.r(31+x,39,5,4,'#4a2c2c');P.r(9+x,27+y,30,13,o.c);P.r(9+x,27+y,30,1.5,ramp5(o.c)[1]);P.r(9+x,37+y,30,3,ramp5(o.c)[3]);P.r(10+x,25+y-op,28,op+3,'#2a0e20');P.e(24+x,29+y-op*.4,8,2+op*.35,'#d8506a');for(let i=0;i<6;i++){P.t([[11+i*4.6+x,25+y-op],[13+i*4.6+x,29+y-op],[15+i*4.6+x,25+y-op]],'#fff4dc')}P.t([[9+x,25+y-op],[11+x,15+y-op],[37+x,15+y-op],[39+x,25+y-op]],o.c);for(const a of[12,34])P.r(a+x,16+y-op,2.5,9,o.trim||'#e0b04c'),P.r(a+x,29+y,2.5,10,o.trim||'#e0b04c');P.r(21+x,30+y,6,5,o.trim||'#e0b04c');P.r(17+x,18+y-op,4,4,'#1a0c18');P.r(27+x,18+y-op,4,4,'#1a0c18');P.r(18+x,19+y-op,2,2,o.eye);P.r(28+x,19+y-op,2,2,o.eye)},
 pot(P,f,o){const s=f<4?[0,2,0,-2][f]:0,x=f===5?5:0,y=f===4?2:0;P.e(18+x-s,41,4,2.4,ramp(o.c)[2]);P.e(30+x+s,41,4,2.4,ramp(o.c)[2]);P.e(24+x,31+y,12,10,o.c);P.r(17+x,17+y,14,6,o.c);P.r(15+x,15+y,18,3.5,ramp5(o.c)[1]);P.e(24+x,13+y-(f&1),6,f===5?8:5.5,o.fire||'#7bf3d2');P.e(24+x,14+y,3,3,'#ffffff',1);P.l(12+x,27+y,6+x,31+s*.5+y,3,o.c);P.l(36+x,27+y,f===5?45:41+x,f===5?22:31-s*.5+y,3,o.c);P.r(19+x,28+y,3.5,4,'#1c0c1a');P.r(28+x,28+y,3.5,4,'#1c0c1a');P.r(20+x,29+y,2,2,o.eye);P.r(29+x,29+y,2,2,o.eye);P.t([[21+x,35+y],[31+x,35+y],[26+x,f>=4?40+y:38+y]],'#1c0c1a');if(o.mark)for(let i=0;i<4;i++)P.r(15+i*5+x,24+y,3,1.5,o.mark)},
 bird(P,f,o){const s=f<4?[0,3,0,-3][f]:0,x=f===5?5:f===4?-3:0,b=f&1;P.l(22+x,36,22-s*.8,42,1.6,o.beak);P.l(27+x,36,27+s*.8,42,1.6,o.beak);P.r(21-s*.8,42,5,1.4,o.beak);P.r(26+s*.8,42,5,1.4,o.beak);P.t([[14+x,28+b],[3+x,20+b],[6+x,30+b],[14+x,33+b]],o.wing||o.c);P.e(23+x,29+b,11,9.5,o.c);if(o.belly)P.e(27+x,32+b,6.5,6,o.belly);P.e(28+x,16+b,8,7.5,o.c);P.t([[23+x,11+b],[20+x,2+b],[26+x,8+b],[29+x,1+b],[31+x,10+b]],o.wing||o.c);P.t([[34+x,14+b],[f===5?46:43+x,18+b],[34+x,21+b]],o.beak);P.e(31+x,15+b,2.8,2.8,'#fff8e8');P.r(31+x,14+b,2,2.5,'#1a0c18');P.r(31+x,14+b,1,1,o.eye);P.e(18+x,29+b-(f>=4?4:0),7,5,o.wing||o.c)},
 plant(P,f,o){const s=f<4?[0,1.5,0,-1.5][f]:f===5?9:-5,y=f===4?-2:f===5?3:0;P.e(16,40,8,3,'#4f8a4c');P.e(32,40,8,3,'#5a9a54');P.t([[24,40],[10,33],[4,38]],'#5a9a54');P.t([[24,40],[38,32],[45,37]],'#6aae5c');P.l(24,40,22+s*.4,29,4,'#5a9a54');P.l(22+s*.4,29,24+s,20+y,4,'#6aae5c');for(let i=0;i<8;i++){const a=i*.785+.3;P.e(25+s+Math.cos(a)*10,16+y+Math.sin(a)*9,4.6,4.4,o.c)}P.e(25+s,16+y,8.5,7.5,o.belly||'#f0c868');P.r(21+s,13+y,2.4,3.6,'#2a1424');P.r(28+s,13+y,2.4,3.6,'#2a1424');P.r(21+s,13+y,1,1.4,o.eye);P.r(28+s,13+y,1,1.4,o.eye);P.t([[20+s,19+y],[31+s,19+y],[26+s,f>=4?25+y:22+y]],'#7a2038');P.r(22+s,19+y,1.4,2,'#fff');P.r(28+s,19+y,1.4,2,'#fff')}
});
// 머리 장식: 몸 위에 얹어 종류를 가릅니다
const DECO={leaf(P,x,y){P.l(x,y,x,y-4,1,'#4f8a4c');P.e(x-3,y-5,3.4,2,'#6aae5c');P.e(x+3,y-6,3.4,2,'#7cc068')},horn(P,x,y){P.t([[x-6,y+1],[x-11,y-7],[x-3,y-1]],'#e4d4a8');P.t([[x+3,y-1],[x+10,y-8],[x+6,y+1]],'#e4d4a8')},candle(P,x,y){P.r(x-2,y-6,4,7,'#f0e4c8');P.e(x,y-9,2,3,'#ffb04a');P.r(x-.5,y-9,1,2,'#fff4c0')},crystal(P,x,y){P.t([[x-5,y+1],[x-6,y-6],[x-2,y]],'#6ad0d8');P.t([[x-2,y+1],[x,y-10],[x+3,y+1]],'#8ae0e8');P.t([[x+3,y],[x+7,y-5],[x+6,y+1]],'#58b0d8')},ribbon(P,x,y){P.t([[x,y-2],[x-7,y-6],[x-7,y+2]],'#e8587a');P.t([[x,y-2],[x+7,y-6],[x+7,y+2]],'#e8587a');P.e(x,y-2,2,2,'#f890a8')},cap(P,x,y){P.t([[x-8,y+1],[x-2,y-9],[x+8,y+1]],'#7a4a8c');P.r(x-9,y,18,2,'#e0b04c');P.e(x-3,y-9,2,2,'#f0d070')},mushr(P,x,y){P.r(x-1.5,y-4,3,5,'#ecdcc0');P.e(x,y-6,5,3.4,'#d8505a');P.r(x-2,y-7,1.4,1.4,'#fff');P.r(x+1,y-6,1.4,1.4,'#fff')},halo(P,x,y){P.l(x-6,y-7,x+6,y-7,1.6,'#ffe28a');P.l(x-7,y-8,x-7,y-9,1,'#ffe28a');P.l(x-6,y-10,x+6,y-10,1,'#fff2c0');P.l(x+7,y-8,x+7,y-9,1,'#ffe28a')},feather(P,x,y){P.t([[x-1,y+1],[x-7,y-10],[x+3,y-3]],'#5ab0a0');P.t([[x+1,y+1],[x+1,y-9],[x+5,y-1]],'#e0a04a')}};
const CROWN={human:[24,5],quad:[37,16],blob:[24,20],spider:[31,26],bat:[24,17],tree:[25,3],golem:[25,6],ghost:[24,8],eye:[24,9],mush:[24,9],snake:[30,9],fish:[25,8],mimic:[24,14],pot:[31,17],bird:[28,8],plant:[25,8]};
const cache={};
function bodySprite(key,kind,o,f,boss){const id=key+f;if(cache[id])return cache[id];
  return cache[id]=sprite(48,46,boss?1.9:1,P=>{
    if(boss){const [a,b]=CROWN[kind];P.t([[a-5,b+2],[a-13,b-6],[a-8,b+4]],'#d8c9a2');P.t([[a+5,b+2],[a+12,b-7],[a+8,b+4]],'#d8c9a2')}
    BODY[kind](P,f,o);if(o.deco){const[dx,dy]=CROWN[kind];DECO[o.deco](P,dx+(f===5?5:0),dy+1+(f&1))}},1)}

// 장(지역) 10곳: 바닥 두 색, 소품, 몬스터 둘, 보스
const K=(n,k,o)=>({n,k,o});
const CH=[
 {n:'안개 들판',a:'#4c6b45',b:'#5a7a4b',prop:['grass','stone','bush'],m:[K('이끼쥐','quad',{c:'#7d8a5a',belly:'#c7bd8a',eye:'#ffdf5a'}),K('들불이','ghost',{c:'#8fd4c0',eye:'#fff3a8'})],b_:K('뿔쥐 대장','quad',{c:'#5f7048',belly:'#d2c38c',eye:'#ff6a3c',spike:'#b7a46c',thick:1})},
 {n:'버려진 우물',a:'#4a5a66',b:'#566874',pave:1,prop:['pillar','stone','shroom'],m:[K('물컹이','blob',{c:'#5fae8e',eye:'#ffffff'}),K('우물거미','spider',{c:'#6b5470',mark:'#c95f6a',eye:'#ff6a5a'})],b_:K('우물 어미','spider',{c:'#4d3658',mark:'#e4566a',eye:'#ffe14a'})},
 {n:'뼈 언덕',a:'#766a5a',b:'#837666',prop:['bone','stone','dead'],m:[K('뼈병사','human',{c:'#9a917c',skin:'#e4dac0',skull:1,eye:'#ff5a3c',w:'sword',wc:'#a89a84'}),K('썩은 까마귀','bat',{c:'#3c3646',wing:'#4e465c',eye:'#ff7a4a',beak:'#d9a441'})],b_:K('무덤지기','human',{c:'#5a4a5e',skin:'#e8dcc0',skull:1,eye:'#6affd0',w:'axe',wc:'#8c94a0',cape:'#6e2434'})},
 {n:'검은 숲',a:'#36503f',b:'#3e5b45',prop:['dead','bush','shroom'],m:[K('나무귀','tree',{c:'#6d4f3c',leaf:'#4d7a4a',eye:'#ffc84a'}),K('그늘늑대','quad',{c:'#575668',eye:'#8affea',tail:'up',thick:1})],b_:K('천년 고목','tree',{c:'#53393a',leaf:'#8a3a48',eye:'#ff5038'})},
 {n:'잠긴 광산',a:'#5d4d46',b:'#6a584e',pave:1,prop:['crystal','stone','barrel'],m:[K('돌덩이','golem',{c:'#8b8078',vein:'#62e0c0',eye:'#8affe0'}),K('굴박쥐','bat',{c:'#6e4654',wing:'#8a5462',eye:'#ffe14a'})],b_:K('광맥 거인','golem',{c:'#5f6c7c',vein:'#ffb23e',eye:'#ffcf4a'})},
 {n:'붉은 사막',a:'#a8714a',b:'#b57d52',prop:['bone','cactus','stone'],m:[K('독침이','spider',{c:'#b8583a',sting:'#ffd45a',eye:'#1a0f1c'}),K('모래 약탈자','human',{c:'#c49a5c',helm:'#7c4a3a',skin:'#a8714a',eye:'#ffe88a',w:'axe',wc:'#c7ccd0',cape:'#7c2f36'})],b_:K('사막의 여왕 독침','spider',{c:'#7c2436',sting:'#ffe14a',claw:'#a8344a',eye:'#ffe88a'})},
 {n:'얼음 성벽',a:'#8199ad',b:'#90a9bc',pave:1,prop:['crystal','pillar','stone'],m:[K('서리늑대','quad',{c:'#c4d8e4',eye:'#3aa8ff',tail:'up',spike:'#8ec6e8'}),K('얼어붙은 보초','human',{c:'#5f86a8',helm:'#8fb4cc',skin:'#8fb4cc',eye:'#e4ffff',w:'sword',wc:'#cdeeff'})],b_:K('성벽의 주인','human',{c:'#3f5f8c',helm:'#b8d8ec',skin:'#b8d8ec',eye:'#ff5a5a',w:'axe',wc:'#d8f4ff',cape:'#284070',plume:'#f0f8ff'})},
 {n:'유령 항구',a:'#3f5560',b:'#48616c',pave:1,prop:['barrel','pillar','bone'],m:[K('빠진 선원','ghost',{c:'#9fb8c4',hat:'#3c3040',eye:'#ffd45a'}),K('집게귀신','spider',{c:'#a84a44',claw:'#d8644e',eye:'#fff4dc'})],b_:K('가라앉은 선장','ghost',{c:'#6fa8a0',hat:'#5c1f34',eye:'#ff5a3c'})},
 {n:'용암 굴',a:'#5b2f33',b:'#69373a',prop:['lava','stone','crystal'],m:[K('불도마뱀','quad',{c:'#d0552f',belly:'#ffc05a',spike:'#ffd45a',eye:'#fff4a8',thick:1}),K('용암이','golem',{c:'#4a3438',vein:'#ff7a2a',eye:'#ffc84a'})],b_:K('끓는 거인','golem',{c:'#7c2a24',vein:'#ffe14a',eye:'#ffffff'})},
 {n:'등불 없는 탑',a:'#3d3150',b:'#483a5e',pave:1,prop:['pillar','crystal','dead'],m:[K('그림자 병사','human',{c:'#33294a',helm:'#241c38',skin:'#5c4a80',eye:'#ff4a8a',w:'sword',wc:'#9a7ad0',cape:'#1f1730'}),K('감시눈','eye',{c:'#6a3f74',eye:'#e0486a'})],b_:K('빛을 삼킨 눈','eye',{c:'#3a1f52',eye:'#62f0c8'})}
];
const RND=[null,{a:'젖은',t:'#4a78b0'},{a:'녹슨',t:'#b0653a'},{a:'노래하는',t:'#c06aa8'},{a:'가시 돋친',t:'#5a9a4c'},{a:'얼룩진',t:'#a89a5a'},{a:'잠 못 드는',t:'#6a5ab8'},{a:'서리 내린',t:'#8ac0dc'},{a:'타오르는',t:'#d8522c'},{a:'달을 삼킨',t:'#38305c'}];
const KN={quad:['들쥐','송곳개','멧괭이','발톱이'],ghost:['넋두리','흐느낌','안개옷','헛것'],blob:['꿀렁이','젤리뭉치','방울괴','끈적이'],spider:['여덟발','실잣기','덫거미','갈퀴벌레'],human:['떠돌이','파수꾼','칼잡이','망치꾼'],bat:['밤날개','귀청이','펄럭이','어둠나비'],tree:['그루터기','옹이귀신','뿌리발','마른가지'],golem:['바위어깨','벽돌이','자갈왕','돌심장'],eye:['외눈이','살핌이','눈망울','노려보기'],mush:['갓쟁이','포자둥이','버섯발','독우산'],snake:['또아리','긴혀','비늘끈','몰래뱀'],fish:['공중어','뻐끔이','지느러미귀','가시고기'],mimic:['거짓상자','이빨궤짝','보물흉내','덜컹이'],pot:['불단지','항아리귀','끓는솥','재받이'],bird:['꽥꽥이','부리꾼','볏머리','뒤뚱새'],plant:['덥석꽃','이빨꽃','꽃아귀','넝쿨이']};
const KK=Object.keys(KN),DK=Object.keys(DECO),EY=['#ffe05a','#ff6a5a','#8affea','#ffffff','#ffb03e','#ff8ac8'];
const gens={};let genMob=(c,k)=>{const id=c+'-'+k;if(gens[id])return gens[id];const r=Math.floor(c/10)%10,ch=c%10,b0=(ch*3+k+r*7)%16,kind=KK[b0],T=RND[r],bs=CH[ch],h=n=>hash(c*3+k,n,77);
  // 색: 지역 색 + 회차 색 + 고유 색상
  const own=toHex(h(1)*360,.34+h(2)*.3,.42+h(3)*.2),c1=mix(own,T.t,.42),[H1,S1,L1]=hsl(c1),alt=toHex(H1+(h(4)<.5?150:40)+h(5)*40,Math.min(.75,S1+.15),Math.min(.72,L1+.12)),o={c:toHex(H1,Math.max(.22,S1),Math.min(.66,Math.max(.36,L1))),eye:EY[Math.floor(h(6)*6)],belly:mix(alt,'#fff0d8',.55),mark:mix(alt,'#fff4dc',.35),wing:alt,fin:alt,leaf:alt,vein:alt,beak:'#eab04a',trim:mix(alt,'#e8c060',.5),fire:alt,hoodc:h(7)<.5?alt:0};
  if(h(8)<.72||k===2)o.deco=k===2?0:DK[(r*4+ch*2+k*5)%9];if(kind==='quad'){if(h(9)<.5)o.spike=alt;o.thick=h(10)<.5;o.tail=h(11)<.5?'up':''}
  if(kind==='human'){o.w=h(9)<.5?'sword':'axe';o.wc='#c8d0dc';o.skin=mix(alt,'#f0d8c0',.4);o.cape=h(10)<.6?alt:0;h(12)<.4?o.skull=1:(o.helm=mix(o.c,'#ffffff',.25),o.plume=h(13)<.5?alt:0)}if(kind==='spider'){h(9)<.35?o.sting=alt:h(9)<.65&&(o.claw=alt)}if(kind==='ghost'&&h(9)<.4)o.hat=alt;if(kind!=='bat')delete o.leafx;
  const nm=T.a+' '+KN[kind][(ch+r+k)%4]+(k===2?' 왕':'');return gens[id]={k:kind,n:nm,o}}
const zones={};function zone(c){if(c<10)return CH[c];if(zones[c])return zones[c];const b=CH[c%10],T=RND[Math.floor(c/10)%10]||RND[9];return zones[c]={...b,n:T.a+' '+b.n,a:mix(b.a,T.t,.3),b:mix(b.b,T.t,.3),m:[genMob(c,0),genMob(c,1)],b_:genMob(c,2)}}
const PROP={
 grass(P){for(let i=0;i<7;i++)P.l(8+i*2.4,30,5+i*3.2,20+(i*5)%6,1,i%2?'#7d9a58':'#5f8048')},
 bush(P){P.e(12,25,7,6,'#48704a');P.e(21,24,7,7,'#557f50');P.e(16,20,6,5,'#628e58')},
 stone(P){P.e(15,26,9,6,'#7c7674');P.e(22,28,5,4,'#69636a')},
 pillar(P){P.r(7,27,18,4,'#736c74');P.r(10,3,12,25,'#8a828a');P.r(10,3,3,25,'#a39aa0');P.r(19,3,3,25,'#5c5562');P.r(15,3,1,25,'#746c78');P.t([[9,8],[9,1],[15,4],[18,0],[23,3],[23,8]],'#968e94')},
 shroom(P){P.r(10,23,3,8,'#d8ccb0');P.e(11,22,6,4,'#b0485a');P.r(9,20,2,1,'#f4e4d0');P.r(20,26,2,5,'#d8ccb0');P.e(21,25,4,3,'#b0485a')},
 bone(P){P.e(12,26,5,5,'#d8ccb0');P.r(9,25,2,2,'#2a1a20');P.r(13,25,2,2,'#2a1a20');P.l(17,30,27,26,2,'#cfc2a4');P.e(27,25,2,2,'#d8ccb0')},
 dead(P){P.l(16,31,16,12,4,'#5a4540');P.l(16,18,7,9,2,'#5a4540');P.l(16,15,25,6,2,'#6a5248');P.l(22,9,28,10,1,'#6a5248');P.l(9,11,5,13,1,'#5a4540')},
 crystal(P){P.t([[10,31],[8,20],[12,11],[16,20],[15,31]],'#59c4c0');P.t([[16,31],[17,23],[21,17],[25,24],[23,31]],'#7a9ad8')},
 barrel(P){P.e(16,21,8,10,'#8a5c3a');P.r(8,17,16,2,'#4c4048');P.r(8,25,16,2,'#4c4048');P.e(16,13,6,2,'#5c3c2a',1)},
 cactus(P){P.l(16,31,16,10,5,'#5c8a50');P.l(16,22,8,20,3,'#5c8a50');P.l(8,20,8,14,3,'#6a9a5a');P.l(16,18,24,17,3,'#5c8a50');P.l(24,17,24,11,3,'#6a9a5a')},
 lava(P){P.e(16,28,13,4,'#3a1a1e',1);P.e(16,28,11,3,'#ff6a2a',1);P.e(14,27,6,1.5,'#ffd45a',1)}
};
const propSprite=n=>cache['p'+n]||(cache['p'+n]=sprite(32,33,1,PROP[n]));
const hash=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
let floorSprite=ci=>{const id='f'+ci;if(cache[id])return cache[id];const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),q=zone(ci),A=ramp5(q.a),dk=mix(q.a,A[4],.62),lt=mix(q.b,ramp5(q.b)[1],.4);
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){const u=x/32+y/16,v=y/16-x/32,U=Math.floor(u),V=Math.floor(v),tx=((U-V)*16+256)%256,ty=((U+V)*8+128)%128,h=hash(tx,ty,ci),n=hash(x,y,ci+9),e=Math.min(u-U,v-V);
    const big=(Math.sin((x+y*2)*Math.PI/64)+Math.sin((x-y*2)*Math.PI/128+ci)+Math.sin(x*Math.PI/64+y*Math.PI/32))/3; // 넓은 얼룩이 256x128마다 이어짐
    let col=q.pave?(h<.5?q.a:q.b):big>.3?q.b:big<-.38?mix(q.a,A[3],.35):q.a;if(q.pave){if(h>.88)col=mix(col,A[3],.35);if(e<.05)col=dk;else if(Math.min(u-U,v-V)<.1)col=lt;else if(Math.max(u-U,v-V)>.94)col=mix(col,A[3],.5);else if(n>.985)col=dk}
    g.fillStyle=col;g.fillRect(x,y,1,1)}
  // 풀포기와 자갈은 덩어리로 찍습니다 (흩뿌린 점은 지저분해 보임)
  for(let i=0;i<(q.pave?26:64);i++){const x=Math.floor(hash(i,1,ci)*250)+2,y=Math.floor(hash(i,2,ci)*120)+4,t=hash(i,3,ci);if(q.pave){g.fillStyle=dk;for(let j=0;j<5;j++)g.fillRect(x+j,y+Math.round(Math.sin(j*1.3+t*6)),1,1);continue}
    if(t<.7){g.fillStyle=mix(q.a,A[3],.8);g.fillRect(x-1,y+1,6,1);g.fillStyle=lt;g.fillRect(x,y-2,1,3);g.fillRect(x+2,y-3,1,4);g.fillRect(x+4,y-1,1,2)}else{g.fillStyle=dk;g.fillRect(x,y+1,4,1);g.fillStyle=lt;g.fillRect(x,y-1,3,2)}}
  return cache[id]=c}
const TIER=['#8d8a92','#6f9a78','#b0a48c','#5b7a5a','#c08a4c','#c25a40','#6fb0d4','#4c8c8c','#e0642c','#8a5cc0'];
const ICON={
 w(P,c,v){const L=[13,14,12,15,13,14,15,12,14,16][v],w=[3,2.4,4,3,3.6,2.4,3,4.4,3.4,4][v],g=TIER[v],x=3+L*.95,y=17-L*.95;P.l(5,15,x,y,w,c);P.l(6,13.6,x-.6,y-.2,1,ramp5(c)[0]);if(v%3===1)P.t([[x-4,y+1],[x+2,y-2],[x-1,y+5]],c);if(v%3===2){P.r(9,8,2,2,g);P.r(12,5,2,2,g)}if(v>=7)P.l(8,9.6,13,14.6,1.4,ramp5(c)[1]);P.l(3,12,8,17,2.4,g);P.e(3.4,16.8,1.8,1.8,mix(g,'#ffe28a',.5));if(v===9||v===4)P.e(10,10,1.6,1.6,'#7bf3d2')},
 w1(P,c,v){const b=[14,15,16,14,17,15,16,14,17,17][v],g=TIER[v];P.l(6,2,b-1,5,2.4,c);P.l(b-1,5,b,10,3,c);P.l(b,10,b-1,15,3,c);P.l(b-1,15,6,18,2.4,c);P.l(6,2,6,18,1,'#fff4d8');P.r(b-1.5,8.5,3,3,g);if(v%3===1){P.t([[b,6],[19,3],[b,9]],g);P.t([[b,11],[19,17],[b,14]],g)}if(v%3===2){P.e(6,2.6,1.8,1.8,g);P.e(6,17.4,1.8,1.8,g)}if(v>4)P.l(3,10,16,10,1,'#fff4d8')},
 w2(P,c,v){const g=TIER[v];P.l(4,18,12,7,2,'#94603c');if(v%4===0)P.e(14,6,4.6,4.6,c);if(v%4===1){P.t([[14,0],[19,6],[14,12],[9,6]],c)}if(v%4===2){P.e(14,5.5,5,5,g);P.e(14,5.5,3,3,c)}if(v%4===3){P.t([[9,8],[8,1],[12,6]],g);P.t([[14,10],[19,8],[16,4]],g);P.e(13.5,5.5,3.2,3.2,c)}P.r(12,3.6,1.6,1.6,'#ffffff');if(v>5)P.e(8,12,1.8,1.8,g)},
 h(P,c,v){const g=TIER[v];if(v%5===1){P.t([[4,9],[1,2],[8,6]],'#e4d4a8');P.t([[12,6],[19,2],[16,9]],'#e4d4a8')}if(v%5===2)P.e(10,3,4,3,'#d8505a');if(v%5===3)P.t([[8,5],[10,0],[13,5]],g);if(v%5===4){P.t([[3,9],[0,4],[7,7]],g);P.t([[13,7],[19,4],[17,9]],g)}P.e(10,10.5,7,7,c);P.r(4,11,13,2.4,'#180c1c');P.r(9.4,12,1.6,5,'#180c1c');P.r(4,8.6,12,1.4,g)},
 a(P,c,v){const g=TIER[v];P.t([[2,4],[18,4],[15,17],[5,17]],c);P.r(8,3,4,3,'#180c1c');P.e(4,6,3,2.6,v%2?g:c);P.e(16,6,3,2.6,v%2?g:c);if(v%5===0)P.r(9,9,2,7,g);if(v%5===1)P.e(10,10.5,2.6,2.6,g);if(v%5===2)P.t([[6,8],[14,8],[10,14]],g);if(v%5===3){P.r(5,10,10,1.6,g);P.r(6,13,8,1.6,g)}if(v%5===4)P.t([[10,7],[13,10.5],[10,14],[7,10.5]],g);P.r(5,15.4,10,1.8,'#6a4430')},
 g(P,c,v){const g=TIER[v];P.e(10,12,5.4,5,c);P.r(5.4,4,2.2,7,c);P.r(8.6,3,2.2,8,c);P.r(11.8,4,2.2,7,c);P.l(15,11,17,8,2.2,c);P.r(5,15,10,3,g);if(v%3===1)P.e(10,11.5,2,2,g);if(v%3===2){P.r(6,8,2,1.6,g);P.r(9,7,2,1.6,g);P.r(12,8,2,1.6,g)}},
 b(P,c,v){const g=TIER[v];P.r(6,2.6,6.4,11,c);P.e(11,14.6,7,3.4,c);P.r(5,2.4,8.4,2.6,g);P.r(5,16.4,13,1.6,'#4a3030');if(v%3===1)P.t([[6,8],[1,4],[6,12]],g);if(v%3===2)P.r(6,9,6.4,1.6,g)},
 n(P,c,v){const g=TIER[v];P.l(4,2,10,11,1.2,'#e4c468');P.l(16,2,10,11,1.2,'#e4c468');if(v%4===0)P.e(10,13,4.4,4.4,c);if(v%4===1)P.t([[10,7],[15,13],[10,19],[5,13]],c);if(v%4===2){P.e(10,13,5,4.4,g);P.e(10,13,3,2.6,c)}if(v%4===3){P.e(10,12,3,3,c);P.e(6.4,14.6,2,2,g);P.e(13.6,14.6,2,2,g)}P.r(8.6,11,1.4,1.4,'#ffffff')},
 book(P,c){P.t([[3,4],[14,2],[17,15],[6,18]],c);P.t([[6,18],[17,15],[17,17],[7,20]],'#ecdfb8');P.l(5,5,8,17,1.4,'#f0cf6a');P.e(11.5,9,3,3.2,'#f0cf6a');P.e(11.5,9,1.5,1.7,'#fff4dc')},
 scroll(P,c){P.r(5,4,10,13,'#ecdfb8');P.r(4,3,12,2.4,'#c09a5a');P.r(4,16,12,2.4,'#c09a5a');P.e(10,10,2.8,3.4,c==='#aaaaaa'?'#f0b03c':c);P.r(13,6,1.4,9,'#cdb888')},prot(P){P.t([[3,3],[17,3],[15,12],[10,18],[5,12]],'#4fc4a4');P.r(9,6,2,7,'#f2fff9');P.r(7,8,6,2,'#f2fff9')},pot(P){P.r(8,1.6,4,4,'#a8794a');P.e(10,12.4,6.2,6,'#d8483e');P.r(7,9,2,3,'#ffd0c0')},shard(P){P.t([[6,16],[4,8],[9,3],[11,12]],'#9aa4b8');P.t([[11,17],[13,8],[17,12]],'#c4cede')},gold(P){P.e(10,12.6,7,5,'#c8963a');P.e(10,10,7,5.4,'#ecc254');P.e(10,9.6,3.6,2.4,'#fbe9a0',1)}};
const icons={};const icon=(k,c='#aaaaaa',v=0)=>{if(k==='gold')return'i_gold.webp';if(k==='pot')return'i_hp.webp';if(k==='shard')return'i_shard.webp';if(k==='star')return'i_star.webp';if(k==='prot')return'i_seal.webp';if(k==='pouch')return'i_chest.webp';if(k==='bp'){k='scroll';c='#5aa0ff'}if(k==='w'&&S.cls>0)k+=S.cls;return icons[k+c+v]||(icons[k+c+v]=sprite(22,22,3,(P,g)=>{g.translate(3,3);ICON[k](P,c,v)}).toDataURL())};
/* 주인공 셋: 냄비투구 기사, 꽃봉오리 요정, 잠꾸러기 마법사 (머리 큰 2등신) */
const FORM=[null,{t:'#3c4a78',c:'#2f9a88',a:'#7bf3d2',s:'#f6cfa8'},{t:'#d8dcec',c:'#7a3c9c',a:'#f0c050',s:'#f6cfa8'},{t:'#e0a83c',c:'#c8443c',a:'#fff0b0',s:'#f8dcc0'}];
BODY.hero=(P,f,o)=>{const F=FORM[o.fm||0],fm=o.fm||0;const L=f<4?[0,3,0,-3][f]:f===5?4:1,b=f<4?f&1:0,x=f===5?3:f===4?-2:0,t=F?F.t:o.tier,sk='#f6cfa8',H=o.cls,Q=c=>F?F.c:c,Z=c=>F?F.a:c;
  if(fm>=2){const w=f&1?3:0;for(const s of[-1,1]){P.t([[24+x+s*4,28+b],[24+x+s*20,14+b-w],[24+x+s*22,24+b-w],[24+x+s*17,32+b]],fm===3?'#ffe9a0':'#b8a4e8');P.t([[24+x+s*4,31+b],[24+x+s*15,34+b-w*.5],[24+x+s*12,40+b]],fm===3?'#ffd45a':'#8a74c8')}}
  const face=()=>{P.e(25+x,20.4+b,8.7,7.2,'#e6a982',1);P.e(24.7+x,19.6+b,8.2,6.6,sk,1);P.e(22+x,17+b,3.4,1.6,'#ffe6c8',1);P.r(22+x,19+b,2.4,4,'#3a2030');P.r(29+x,19+b,2.4,4,'#3a2030');P.r(22+x,19+b,1,1.4,'#ffffff');P.r(29+x,19+b,1,1.4,'#ffffff');P.r(19+x,23+b,3,1.4,'#f09a90');P.r(31+x,23+b,2.6,1.4,'#f09a90');P.r(26+x,24+b,f>=4?3:2,f>=4?2:1,'#a8483f')};
  const lamp=()=>{P.r(10+x,30+b,1,3,'#8a6a3c');P.r(8+x,33+b,6,6,'#5a4030');P.r(9+x,34+b,4,4,'#7bf3d2');P.r(10+x,35+b,2,2,'#f2fff9')};
  if(H===1){const w=f&1?3:0;P.e(12+x,25+b-w*.5,8,6-w*.5,'#a8f0dc');P.e(13+x,34+b,5,4,'#7fd8c4');P.e(37+x,26+b-w*.5,5,5-w*.5,'#a8f0dc')}
  if(H===0)P.t([[18+x,28+b],[27+x,28+b],[22+x-L*.4,41],[11+x-L*.6,40]],Q('#b8404a'));
  P.r(19-L*.7,39,5,4,'#6b4438');P.r(26+L*.7,39,5,4,'#6b4438');P.l(19+x,31+b,14+x,32+b,3,H===2?'#5a4a9a':t);lamp();
  if(H===2)P.t([[20+x,27+b],[30+x,27+b],[33+x+L*.3,40],[16+x-L*.3,40]],Q('#6a58b0'));
  else if(H===1)P.t([[20+x,27+b],[30+x,27+b],[34+x,38],[29+x,36],[25+x,39],[20+x,36],[16+x,38]],Q('#78b05a'));
  else P.e(25+x,33+b,7,6,t);
  P.r(20+x,34+b,10,1.6,H===0?'#7a4a30':t);P.r(24+x,33+b,3,3,'#f0cf6a');
  if(H===0){P.e(24+x,16+b,11.5,11,t);P.e(26+x,20+b,8.6,7,'#4a3038',1);face();P.t([[13+x,17+b],[36+x,17+b],[35+x,12+b],[29+x,8+b],[19+x,8+b],[14+x,12+b]],t);P.r(13+x,16+b,23,2,ramp(t)[2]);P.r(24+x,8+b,2,9,ramp(t)[0]);P.e(20+x,5+b,5,3.5,Z('#e0525a'));P.e(16+x,7+b,3,3,Z('#e0525a'))}
  if(H===1){P.e(24+x,18+b,11,10,'#e88a5a');face();P.t([[15+x,17+b],[24+x,12+b],[35+x,16+b],[31+x,9+b],[19+x,9+b]],'#e88a5a');P.e(24+x,8+b,9,4.5,Q('#f08ab0'));P.t([[17+x,8+b],[24+x,0+b],[31+x,8+b]],Q('#f5a8c4'));P.l(24+x,1+b,20+x,-2+b,2,Q('#78b05a'));P.e(34+x,13+b,2.5,2.5,Z('#fff0a8'))}
  if(H===2){P.e(24+x,19+b,10.5,9,'#e6dcf0');face();P.e(24+x,12+b,14.5,3.4,Q('#4c3c8c'));P.t([[14+x,12+b],[35+x,12+b],[29+x,3+b],[17+x,0+b],[9+x,6+b],[13+x,7+b],[18+x,5+b]],Q('#5c4aa4'));P.r(15+x,10+b,19,2,t);P.e(9+x,7+b,2.6,2.6,Z('#ffe28a'))}
  if(fm){const y=H===0?6:H===1?3:1;P.t([[15+x,y+9+b],[7+x,y-2+b],[19+x,y+4+b]],F.a);P.t([[31+x,y+4+b],[42+x,y-2+b],[35+x,y+9+b]],F.a);P.e(17+x,29+b,3.4,2.8,F.a);P.e(32+x,29+b,3.4,2.8,F.a)}
  const [hx,hy,tx,ty]=swing(f),y=5,q=ramp(o.wc);
  if(H===1){const X=35+x,s=f===4?7:0;P.l(X,22,X+4,28,2,o.wc);P.l(X+4,28,X+4,34,2,q[0]);P.l(X+4,34,X,40,2,o.wc);P.l(X,22,X-s,31,1,'#fff4d8');P.l(X-s,31,X,40,1,'#fff4d8');if(f===4)P.l(X-s,31,X+8,31,1,'#fff4d8');P.e(X+2,31,2,2,sk)}
  else if(H===2){P.l(hx-(tx-hx)*.6,hy+y-(ty-hy)*.6,tx,ty+y,2,'#94603c');P.e(tx,ty+y,4,4,o.wc);P.e(tx-1,ty+y-1,1.5,1.5,'#ffffff',1);P.e(hx,hy+y,2,2,sk)}
  else{P.l(hx,hy+y,tx,ty+y,4,o.wc);P.l(hx,hy+y,tx,ty+y,1.5,'#ffffff');P.l(hx-2,hy+y-2,hx+2,hy+y+2,2.4,'#d8a848');P.e(hx,hy+y,2.2,2.2,sk)}
};
