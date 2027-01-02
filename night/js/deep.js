// 깬 뒤의 사다리: 깊은 줄, 밤쇠 밑물건, 공포 단계마다 새로 나오는 것, 종탑의 층, 기록. 화면도 싸움도 모르는 순수 계산이다
// 이야기(보통·악몽·지옥)에서는 나오지 않는다
import {terror} from './stage.js';export{terror};const R=Math.random;
// ── 1. 깊은 줄: 공포에서 떨어진 물건에만, 줄마다 아주 가끔. 그 물건 레벨에서 나올 수 있는 끝보다 3할이 높다
export const DP={il:74,k:1.3,max:.05,step:.001},deepP=il=>il<DP.il?0:Math.min(DP.max,.01+(il-DP.il)*DP.step);
export const canDeep=k=>k!='sk'&&k[1]!='_';
// rg와 mul은 roll.js의 것을 받는다(서로 부르지 않게)
export function deepen(it,rg,mul,tmax,p=deepP(it.il)){if(!it||it.g=='normal'||!p||!it.a)return it;for(const a of it.a)if(!a[3]&&a[2]&&canDeep(a[0])&&R()<p)dig(it,a,rg,mul,tmax);return it}
export function dig(it,a,rg,mul,tmax){const t=tmax(it.il),hi=rg(a[0],t,mul(it,a[0]))[1];a[1]=Math.max(hi+1,Math.round(hi*DP.k));a[2]=t;a[3]=1}
export const deepN=it=>(it.a||[]).filter(a=>a[3]).length;
// ── 2. 깊이 두드리기: 물건 하나에 세 번까지. 열에 셋은 줄 하나가 깊어지고, 나머지는 돌만 사라진다
export const HAM={n:3,p:.3,cost:[10,11,2]},hamLeft=it=>it.il>=DP.il&&!it.un&&(it.a||[]).some(a=>!a[3]&&a[2]&&canDeep(a[0]))?HAM.n-(it.hm||0):0;
export function hammer(it,rg,mul,tmax){it.hm=(it.hm||0)+1;if(R()>=HAM.p)return 0;const L=it.a.filter(a=>!a[3]&&a[2]&&canDeep(a[0]));if(!L.length)return 0;dig(it,L[R()*L.length|0],rg,mul,tmax);return 1}
// ── 3. 밤쇠: 넷째 단 밑물건(물건 레벨 71부터). 이름만 새로 짓고 그림은 셋째 단 것을 쓴다
export const LV4=70,N4={light:'밤실',mid:'밤가죽',chain:'밤사슬',heavy:'밤쇠'};
export const noun=n=>n.split(' ').pop();
export const W4={hunter:['해그늘 짧은활','첫별 긴 활','용힘줄 큰 활'],north:['밤쇠 도끼','종을 깬 망치','해를 벤 도끼'],bone:['타 버린 가지','용의 두개골','별이 죽은 지팡이']};
export const O4={quiver:['해그늘 화살통','용깃 화살통','첫별 화살통'],shield:['밤쇠 방패','종루 방패','왕릉 문짝'],skull:['웃는 머리','용의 머리','이름 잃은 머리']};
// 높은 단계 물건의 필요 레벨은 천천히 오른다(레벨이 따라갈 수 있게)
export const rlIl=il=>il<=60?il:60+(il-60)*.35;
// ── 4. 공포 n단계를 넘으면 다음부터 새로 나오는 것. 물건 레벨 = 60 + 4n, 대장은 +18
export const NEW={0:'깊은 줄 ◆ · 그 물건의 끝보다 3할 높은 숫자',1:'밤쇠 밑물건 · 고유 「갚지 못한 밤」',3:'고유 「삼켜진 해의 껍질」',4:'한 단계 윗등급의 줄',5:'고유 「열리지 않는 주머니」',7:'고유 「종소리를 삼킨 목걸이」',9:'고유 「밤보다 먼저 간 발」 · 또 한 단계 윗등급의 줄',11:'아주 드문 부적 「첫 새벽의 재」',14:'또 한 단계 윗등급의 줄',19:'또 한 단계 윗등급의 줄',25:'가장 높은 등급의 줄'};
// 다음에 새것이 열리는 단계
export const nextNew=n=>{const k=Object.keys(NEW).map(Number).sort((a,b)=>a-b).find(k=>k>=n);return k==null?null:[k+1,NEW[k]]};
// ── 5. 종탑의 층: 이길 때마다 한 층 위. 종지기가 질겨지고 전리품의 물건 레벨이 두 칸씩 오른다
export const floor=S=>(S.bt||0)+1,FL={hp:1.13,dm:1.05,il:2};
// ── 6. 기록
export function record(S,o){const r=S.rec??={t:0,d:0,f:{}},n=[];if(!o.win)return n;const t=terror(o.di);if(o.di>=9&&t>(r.t||0)){r.t=t;n.push(`가장 깊은 밤: 공포 ${t}단계`)}if(!o.w&&o.t>60&&(!r.f[o.di]||o.t<r.f[o.di])){if(r.f[o.di])n.push(`가장 빠른 밤: ${o.t/60|0}분 ${o.t%60}초`);r.f[o.di]=o.t}return n}
export const recTxt=S=>{const r=S.rec;if(!r)return'';const d=Math.max(-1,...Object.keys(r.f||{}).map(Number)),f=r.f?.[d];return[r.t?`공포 ${r.t}단계`:'',f?`가장 빠른 밤 ${f/60|0}분 ${f%60}초`:'',S.bt?`종탑 ${S.bt}층`:''].filter(Boolean).join(' · ')};
