// 조명 담당: 빛줄기, 떠다니는 먼지, 낮게 깔린 안개, 불빛 일렁임, 소품 그늘 목록. 그리기만 한다
const R=Math.random,hash=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// 횃불 일렁임: 서로 어긋난 물결 셋에 가끔 훅 꺼질 듯한 숨. 1 둘레에서 ±8%
export const flick=(t,s=0)=>1+Math.sin(t*7.3+s)*.025+Math.sin(t*12.7+s*3)*.022+Math.sin(t*23.1+s*7)*.014-.06*Math.max(0,Math.sin(t*1.9+s)*Math.sin(t*3.1+s*2)-.72)*3;
// 큰 소품(나무·비석·기둥)이 달빛을 가리는 자리. spr.js가 채우고 괴물 그림이 읽는다
export const SHD=[];
// 막마다 안개와 빛줄기 색: 달밤 푸름 / 눈 차가움 / 지옥 붉음
const AIR=[[.055,.07,.085],[.10,.125,.155],[.13,.045,.018]],SHAFT=[[.55,.72,1],[.7,.86,1.1],[1.25,.42,.14]];
// 굴과 예배당(보통 막 셋째 지역)의 빛줄기와 먼지, 들판의 낮은 안개
export function atmos(V,S,dt,cx,cz,z){const P=V.parts,hi=V.hi,A=S.mode=='town'?0:S.act||0,t=V.t,cave=!!S.cave,c=SHAFT[A];
 if(hi&&(cave||z==2&&A==0)){const G=cave?5:6.5;let n=0;for(let a=Math.round((cx-13)/G);a<=Math.round((cx+13)/G)&&n<7;a++)for(let b=Math.round((cz-9)/G);b<=Math.round((cz+9)/G)&&n<7;b++){if(hash(a*5+3,b*11+1)>.30)continue;const x=(a+hash(b,a)*.7)*G,y=(b+hash(a+4,b+9)*.7)*G;if(cave&&S.cave.g){const N=48,O=1e5/44,i=Math.floor((x-O)/2),j=Math.floor((y-O)/2);if(i<0||j<0||i>=N||j>=N||!S.cave.g[j*N+i])continue}n++;
  const f=.62+.38*Math.sin(t*.33+a*2.1+b),w=.45+hash(b+2,a)*.55;P.im('streak',x+1.5,4.4,y,w,c[0],c[1],c[2],.17*f,1,0,0,-.32,-1,0,9.4);P.im('glow',x,.07,y,w*1.9,c[0]*.5,c[1]*.5,c[2]*.5,.26*f,1,0,1);
  if(R()<dt*2.2)P.add({k:'glow',x:x+(R()-.4)*w*2,y:.6+R()*3.4,z:y+(R()-.5)*.8,vx:-.06,vy:-.12+R()*.1,vz:0,life:3.2,s0:.022,s1:.018,c:c.map(q=>q*1.5),a:.75,add:1,fin:.3})}}
 // 주인공 불빛 속에 떠다니는 먼지
 if(hi&&R()<dt*(cave?9:4)){const a=R()*6.28,d=1+R()*4.5;P.add({k:'glow',x:V.hx+Math.cos(a)*d,y:.4+R()*2,z:V.hz+Math.sin(a)*d,vx:(R()-.5)*.3,vy:.05+R()*.12,vz:(R()-.5)*.2,life:2.6,s0:.018,s1:.014,c:[1.5,1.05,.6],a:.6,add:1,fin:.35,w:.5})}
 // 땅에 붙어 흐르는 안개 몇 장(넓고 아주 옅게, 주인공 둘레는 비워 둔다)
 const f=AIR[A];for(let i=0;i<(hi?7:2);i++){const L=34,x=((hash(i,3)*L+t*(.25+i*.05)-cx)%L+L)%L-L/2,y=((hash(i,8)*L-cz)%L+L)%L-L/2,d=Math.hypot(x,y),e=Math.min(1,Math.max(0,(d-3)/5))*Math.min(1,(17-Math.max(Math.abs(x),Math.abs(y)))/4);if(e>0)P.im('smoke2',cx+x,.25,cz+y,3.6+hash(i,5)*2,f[0],f[1],f[2],.20*e,.25,i+t*.03)}}
