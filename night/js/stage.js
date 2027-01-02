// 단계: 난이도 셋 × 막 셋. di 0~8이 이야기, 9부터 공포. 여기 숫자가 곡선의 전부다
// 물건 레벨 il, 괴물 생명 hp, 피해 dm, 금화, 기술 칸 sl, 정예 성질 mod, 저항 깎임 rp, 속성 피해 몫 em, 처치 회복 lc, 얼림 cc, 정예 생명 몫 eh
export const TN=['보통','악몽','지옥'],END=9;
const C={il:[1,8,15,22,28,34,40,46,52],hp:[.8,8.5,18,58,92,118,390,480,460],dm:[.7,2.8,4.1,6.2,7.2,7.9,10.2,11.2,11.5],gold:[1,1.15,1.35,1.6,1.85,2.1,2.4,2.7,3],sl:[4,4,4,5,5,5,6,6,6],mod:[1,1,1,2,2,2,3,3,3],rp:[0,0,10,25,35,45,65,80,100],em:[1,1,.95,.85,.8,.75,.65,.6,.55],lc:[1,.95,.88,.8,.75,.7,.6,.55,.5],cc:[1,1,.95,.85,.8,.75,.7,.65,.6],eh:[1,1,.95,.88,.84,.8,.75,.7,.65]};
export const DIFF=C.il.map((_,i)=>{const o={n:`${TN[i/3|0]} ${i%3+1}막`};for(const k in C)o[k]=C[k][i];return o});
// 공포 n단계(di 8+n). 앞 여덟 단계는 벽이 가파르고, 그 뒤는 물건이 자라는 만큼만 오른다
export const TR={hp:900,dm:13.4,hk:[1.6,1.75,1.27],dk:[1.15,1.13,1.06],cut:[3,8]};
const pw=(k,n)=>{const m=n-1,a=Math.min(m,TR.cut[0]),b=Math.max(0,Math.min(m,TR.cut[1])-TR.cut[0]),c=Math.max(0,m-TR.cut[1]);return k[0]**a*k[1]**b*k[2]**c};
export const diff=i=>{if(i<END)return DIFF[Math.max(0,i)];const n=i-END+1;return{n:`공포 ${n}단계`,hp:TR.hp*pw(TR.hk,n)*[1.06,1,.84][i%3],dm:TR.dm*pw(TR.dk,n),il:56+n*4,gold:3+n*.4,sl:6,mod:3,rp:100,em:.55,lc:.5,cc:.6,eh:.65}};
export const terror=di=>Math.max(0,di-END+1),hard=di=>Math.min(2,di/3|0);
// 레벨이 오르는 빠르기: 마흔 판에 걸쳐 기술 나무가 한 줄씩 열리게
const XK=[.9,.9,1,1.3,1.6,1.9,2.3,2.7,3.1];export const xpK=di=>di<END?XK[di]:3.1+.12*terror(di);
// 그 단계에서 나올 수 있는 각인돌 가짓수와 높은 돌이 나오는 몫
export const stoneN=di=>Math.min(12,4+di),stoneK=di=>di<END?.62:Math.min(.8,.62+.016*terror(di));
// ── 옛 저장: 열린 난이도를 뜻이 같은 자리로. 0→0, 1(보통 깸)→1, 2(악몽 깸)→4, 3(지옥 깸)→9(공포 1단계), 그 위는 +6
export const unOf=u=>u<1?0:u<2?1:u<3?4:u+6;
export function mig9(S){if(S.v9)return S;const one=o=>{if(!o||o.un==null&&!o.q)return;const u=unOf(o.un||0),q0=o.q?.[0]||{};o.q={0:q0};o.qs={};o.qd=0;if(u>1){o.qd=Math.min(8,u);for(let a=0;a<Math.min(END,u);a++)Object.assign(o.q[a]??={},{first:'done',gurta:'done',osric:'done',last:'done'});o.sage=1}o.un=u;o.gs=-1};one(S);for(const c in S.chars||{})one(S.chars[c]);if(S.un>=END)S.fin=1;delete S.bn;delete S.fl;S.v9=1;return S}
// 지난 상처: 이야기에서 마지막 대장까지 가서 지면, 다음에는 그 대장의 생명이 6%씩 깎인 채 나온다(일곱 번까지). 공포에는 없다
export const scar=(S,di)=>di<END?Math.min(7,S.wd?.[di]||0)*.06:0;
export const scarUp=(S,di,win,met)=>{if(di>=END)return;S.wd??={};if(win)delete S.wd[di];else if(met)S.wd[di]=(S.wd[di]||0)+1};
