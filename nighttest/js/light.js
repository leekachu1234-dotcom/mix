// 굴을 치운 뒤의 빛과 성소 표시. 그리기만 한다(화면 창 코드를 부르지 않는다)
const R=Math.random,S0=44;let light=0,ck='';
// 굴지기를 눕힌 굴: 천장 틈으로 빛줄기가 들고 둘레가 밝아진다. view2의 caveDraw가 부른다
const hash=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function dawn(V,T,cx,cz,dt,CN,OX){const c=T.cave,k=c.seed+'/'+c.rooms;if(k!=ck){ck=k;light=0}if(!T.portal){light=0;return}light=Math.min(1,light+dt/2.2);const P=V.parts,O=OX/S0,x0=Math.floor((cx-O)/2),z0=Math.floor((cz-O)/2);let n=0;
 V.fl=Math.max(V.fl,.5*light); // 굴 전체의 밝기(번쩍임 값을 잔잔하게 붙잡아 둔다)
 for(let y=z0-8;y<z0+8&&n<9;y++)for(let x=x0-9;x<x0+10&&n<9;x++){if(x<1||y<1||x>=CN-1||y>=CN-1||!c.g[y*CN+x]||hash(x*7+c.seed%991,y*13)>.11)continue;n++;
  const X=O+x*2+1,Z=O+y*2+1,f=light*(.8+.2*Math.sin(V.t*.7+x*3+y)),w=.7+hash(y,x)*.7;
  P.im('streak',X+1.5,4.5,Z,w,2.5,2.35,1.9,.62*f,1,0,0,-.32,-1,0,9.4);P.im('glow',X,.08,Z,w*2,1.1,1.02,.82,.6*f,1,0,1);if(n<4)V.li(X,2.2,Z,.95,.92,.8,26*f,6);
  if(R()<dt*3)P.add({k:'glow',x:X+(R()-.5)*w*2,y:2.6+R()*2,z:Z+(R()-.5),vx:-.1,vy:-.25,vz:0,life:2.6,s0:.03,s1:.02,c:[1.6,1.5,1.2],a:.8*light,add:1})}}
// 성소의 힘이 남아 있는 동안 머리 위에 표시가 뜬다. 끝나기 3초 전부터 깜빡인다
export function crown(V,h,x,z,SC){let i=0;for(const k in h.bf||{}){const c=SC[k],l=h.bf[k];if(!c||!(l>0))continue;const b=l<3&&Math.sin(V.t*14)<0?.25:1,X=x+(i++)*.42;const Y=2.75+Math.sin(V.t*2.4)*.06;V.parts.im('glow',X,Y,z,.36,c[0]*.6,c[1]*.6,c[2]*.6,.6*b);V.parts.im('glow',X,Y,z,.11,c[0]*2+1.2,c[1]*2+1.2,c[2]*2+1.2,b)}}
