// 화면 창의 겉면: 돌, 녹슨 쇠, 가죽, 구슬 테, 지도 테를 그 자리에서 깎아 만든다(그림 파일 없음).
// 한 장씩 쉬어 가며 만들어 여는 화면이 멈추지 않는다.
// 높낮이를 먼저 만들고 왼쪽 위에서 오는 빛으로 명암을 준다. 결과는 CSS 변수 --stone, --iron … 에 걸린다
const PM=new Float32Array(65536);{let s=11;for(let i=0;i<65536;i++){s=s*16807%2147483647;PM[i]=s/2147483647}}
const H=(x,y)=>PM[(x&255)+((y&255)<<8)],sm=f=>f*f*(3-2*f),ss=(a,b,x)=>{x=(x-a)/(b-a);return sm(x<0?0:x>1?1:x)},mix=(a,b,k)=>a+(b-a)*k,mx=Math.max,mn=Math.min;
// 이어 붙는 결. p칸마다 되풀이
const vn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j),w=a=>((a%p)+p)%p,a=w(i),b=w(i+1),c=w(j),d=w(j+1);return mix(mix(H(a,c),H(b,c),u),mix(H(a,d),H(b,d),u),v)};
const fb=(x,y,p,n=5)=>{let a=0,s=.5;for(let o=0;o<n;o++){a+=vn(x+o*17,y+o*31,p)*s;x*=2;y*=2;p*=2;s*=.5}return a};
// 높이 h(x,y)와 색 c(x,y,h)→[r,g,b,a,반들거림]로 한 장을 깎는다
function carve(W,Hh,h,c,k=1){const cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const g=cv.getContext('2d'),im=g.createImageData(W,Hh),D=im.data,Z=new Float32Array((W+2)*(Hh+2));for(let y=-1;y<=Hh;y++)for(let x=-1;x<=W;x++)Z[(y+1)*(W+2)+x+1]=h(x,y);
 for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const q=(y+1)*(W+2)+x+1,nx=(Z[q-1]-Z[q+1])*k,ny=(Z[q-W-2]-Z[q+W+2])*k,l=1/Math.hypot(nx,ny,1),df=mx(0,(-nx*.42-ny*.66+.62)*l),sp=Math.pow(mx(0,(-nx*.24-ny*.38+.9)*l),26),[r,G,b,a=1,s=0]=c(x,y,Z[q]),e=.16+df*1.15,i=(y*W+x)*4;D[i]=r*e+sp*s*255;D[i+1]=G*e+sp*s*240;D[i+2]=b*e+sp*s*215;D[i+3]=a*255}
 g.putImageData(im,0,0);return cv}
// 쇠 색: 검은 쇠에 녹과 긁힘
const iron=(x,y,d=1)=>{const r=ss(.5,.72,fb(x*.045+3,y*.045+9,64,4)),n=fb(x*.2,y*.2,64,3),v=(.72+n*.6)*d;return[mix(74,86,r)*v,mix(72,52,r)*v,mix(70,34,r)*v]},rough=(x,y)=>fb(x*.16,y*.16,64,3)*1.15+fb(x*.5+9,y*.5,64,2)*.35;
const set=(n,c)=>document.documentElement.style.setProperty('--'+n,`url(${c.toDataURL()})`);
// 가장자리까지 거리
const edge=(x,y,W,Hh)=>mn(x,y,W-1-x,Hh-1-y),bump=(d,a,b,r=1.5)=>ss(a-r,a+r,d)-ss(b-r,b+r,d);
const rest=()=>new Promise(r=>setTimeout(r));
export async function skin(){
 // 돌판: 짙은 슬레이트, 얼룩과 실금
 set('stone',carve(256,256,(x,y)=>{const u=x/32,v=y/32,n=fb(u,v,8,5),c=Math.abs(fb(u*.5+5,v*.5+2,4,4)-.47);return n*9-ss(.016,0,c)*1.5},(x,y)=>{const u=x/32,v=y/32,n=fb(u*.5+3,v*.5+7,4,4),c=Math.abs(fb(u*.5+5,v*.5+2,4,4)-.47),k=(.55+n*.9)*(1-ss(.016,0,c)*.5);return[61*k,59*k,57*k,1,0]},.55));
 // 창 테: 이중 쇠테, 귀퉁이에 덧댄 판과 못
 await rest();{const S=120,Q=40;set('iron',carve(S,S,(x,y)=>{const d=edge(x,y,S,S),cx=mn(x,S-1-x),cy=mn(y,S-1-y),pl=cx<Q-3&&cy<Q-3?ss(Q-3,Q-6,mx(cx,cy))*(1-ss(30,33,d))*(mx(cx,cy)<Q-3?1:0):0;let z=bump(d,2,13)*3.4+bump(d,16,27,2)*2.6+bump(d,20,23,1)*-1.4+rough(x,y);if(pl)z=mx(z,3.2+pl*2+rough(x,y));const n=Math.hypot(cx-16,cy-16);if(n<7)z+=Math.sqrt(49-n*n)*.75;else if(n<9)z-=1.6;return z},(x,y)=>{const d=edge(x,y,S,S);if(d>29)return[0,0,0,0];const c=iron(x,y,d>13&&d<16?.25:1);return[...c,d>27?(29-d)/2*.8+.2:1,.13]},.62))}
 // 얇은 테(카드, 보스 막대, 작은 판)
 await rest();{const S=60;set('rim',carve(S,S,(x,y)=>{const d=edge(x,y,S,S),cx=mn(x,S-1-x),cy=mn(y,S-1-y),n=Math.hypot(cx-7,cy-7);return bump(d,1.5,10)*3+bump(d,4.5,7,.8)*-1.5+rough(x,y)*.8+(n<4.5?Math.sqrt(20-n*n)*.9:0)},(x,y)=>{const d=edge(x,y,S,S);return d>11?[0,0,0,0]:[...iron(x+50,y+20,d<1?.3:1),d>10?.5:1,.12]},.6))}
 // 칸: 안으로 파인 검은 자리, 가는 놋쇠 모서리
 await rest();{const S=48;set('slot',carve(S,S,(x,y)=>{const d=edge(x,y,S,S);return bump(d,.8,4.6,1)*2.2-ss(4,8,d)*3+rough(x,y)*.5},(x,y)=>{const d=edge(x,y,S,S),n=.7+rough(x,y)*.35;if(d<5)return[78*n,66*n,48*n,1,.1];const k=(.5+ss(5,16,d)*.5)*n;return[19*k,17*k,15.5*k,1,0]},.7))}
 // 단추: 가죽을 두른 쇠판
 await rest();{const W=96,S=56,lt=(x,y)=>Math.abs(fb(x*.11,y*.11,64,3)-.44)*9;set('btn',carve(W,S,(x,y)=>{const d=edge(x,y,W,S),cx=mn(x,W-1-x),cy=mn(y,S-1-y),n=Math.hypot(cx-8,cy-8);return bump(d,1,6,1.2)*3+ss(6,16,d)*2.4+(d>7?mn(1.4,lt(x,y)):rough(x,y)*.6)+(n<4?Math.sqrt(16-n*n):0)},(x,y)=>{const d=edge(x,y,W,S);if(d<7)return[...iron(x,y,d<1?.25:1.05),1,.12];const k=.62+fb(x*.06,y*.06,64,4)*.75;return[47*k,29*k,20*k,1,.02]},.6))}
 // 구슬 테: 쇠고리에 물린 발톱 여섯
 await rest();{const S=300,c=150,CL=[-2.35,-1.57,-.79,.6,1.57,2.54];const f=(x,y)=>{const X=x-c+.5,Y=y-c+.5,r=Math.hypot(X,Y),a=Math.atan2(Y,X);let z=bump(r,114,141,5)*7+bump(r,123,132,2)*-2.6;const tk=Math.abs(((a/Math.PI*18)%1+1)%1-.5);if(r>124&&r<131)z+=ss(.34,.2,tk)*2.4;let cl=0;for(const q of CL){let d=Math.atan2(Math.sin(a-q),Math.cos(a-q)),w=ss(88,126,r)*.17+.004;if(r>86&&r<148){const b=(d+.09*ss(120,88,r))/w;if(Math.abs(b)<1)cl=mx(cl,Math.sqrt(1-b*b)*(4+ss(88,118,r)*9))}}return[z,cl,r]};
  set('ring',carve(S,S,(x,y)=>{const[z,l]=f(x,y);return mx(z,l?l+2:0)+rough(x,y)*.9},(x,y)=>{const[,l,r]=f(x,y),on=l>0||r>112&&r<143;const a=on?l>0?mn(1,l*.5):ss(112,114.5,r)*ss(143,140.5,r):0,sh=!on&&r<=113?ss(94,113,r)*.75:r>=142&&r<150?ss(150,142,r)*.6:0;return a>.02?[...iron(x,y,1.02),a,.2]:[0,0,0,sh]},.5))}
 // 지도 테: 가는 쇠고리
 await rest();{const S=220,f=(x,y)=>{const X=x-S/2+.5,Y=y-S/2+.5,r=Math.hypot(X,Y),q=Math.PI/4,a=Math.atan2(Y,X),d=Math.abs(((a/q+.5)%1+1)%1-.5)*q*r;return[r,Math.hypot(r-102,d)]};set('hoop',carve(S,S,(x,y)=>{const[r,n]=f(x,y);return bump(r,96,108,2)*4+bump(r,100,104,1)*-1.6+(n<6?Math.sqrt(36-n*n)*.8:0)+rough(x,y)*.6},(x,y)=>{const[r,n]=f(x,y),a=mx(ss(94.5,96,r)*ss(109.5,108,r),n<6?1:0);return a>.02?[...iron(x,y,1),a,.16]:[0,0,0,r<95?ss(82,95,r)*.6:0]},.55))}
 // 구슬 속 액체: 어둡게 뭉친 흐름
 await rest();set('liq',(()=>{const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const w=fb(x/40+3,y/40,4,4)*2,n=fb(x/40+w,y/40+w*.7,4,4),k=255*mn(1,.2+ss(.22,.72,n)*.95),i=(y*S+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255}g.putImageData(im,0,0);return c})());
 document.documentElement.classList.add('sk')}
// 기술 그림: 흰 기호를 낡은 은·놋쇠를 두드려 만든 것처럼 바꾼다(앞 여덟 줄만)
export function forge(im){try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const W=im.width,N=512,d=g.getImageData(0,0,W,N),D=d.data,L=new Float32Array(W*N);for(let i=0;i<L.length;i++)L[i]=ss(.5,.92,(D[i*4]*.3+D[i*4+1]*.6+D[i*4+2]*.1)/255)*(D[i*4+3]/255);
 // 번진 높이로 둥근 모서리를 만든다
 const B=new Float32Array(L.length);for(let y=0;y<N;y++)for(let x=0;x<W;x++){const X=x&63,Y=y&63;let s=0,w=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)if(X+i>=0&&X+i<64&&Y+j>=0&&Y+j<64){s+=L[(y+j)*W+x+i];w++}B[y*W+x]=s/w}
 for(let y=0;y<N;y++)for(let x=0;x<W;x++){const X=x&63,Y=y&63,i=y*W+x,e=mn(X,Y,63-X,63-Y),a=L[i],nx=(X>1?B[i-2]:0)-(X<62?B[i+2]:0),ny=(Y>1?B[i-2*W]:0)-(Y<62?B[i+2*W]:0),n=fb(x*.14,y*.14,64,4),li=mx(0,.66-nx*.55-ny*1.05),m=(.42+n*.7)*(1.12-Y/64*.5),bk=(.5+n*.75)*(.35+.65*ss(44,8,Math.hypot(X-32,Y-28)))*ss(-1,7,e),sh=1-.65*(Y>2&&X>1?L[i-3*W-2]:0)*(1-a),k=i*4;
  D[k]=mix(42*bk*sh,mn(255,330*li*m),a);D[k+1]=mix(32*bk*sh,mn(244,300*li*m),a);D[k+2]=mix(25*bk*sh,mn(215,246*li*m),a);D[k+3]=255}
 g.putImageData(d,0,0);return c}catch(e){return im}}
skin().catch(e=>console.warn(e));
