// 다섯 밤의 길: 순간이동진 앞 표지판 셋. 고생 하나에 상 하나. 표지판을 고르고 이긴 밤만 센다
import {S,save,say,roadApi as A} from './main.js';import {SIGN} from './sites.js';import {make,stoneRoll} from './item.js';import {diff,MOB,LAST} from './data.js';
const R=Math.random,offer=old=>{const K=Object.keys(SIGN).filter(k=>k!=old).sort(()=>R()-.5),hard=K.find(k=>k=='dry'||k=='blood'),o=[hard];for(const k of K)if(o.length<3&&!o.includes(k))o.push(k);return o.sort(()=>R()-.5)};
const st=()=>{const r=S.rd;if(!r||!Array.isArray(r.o)||r.o.some(k=>!SIGN[k]))S.rd={n:0,o:offer(),c:''};return S.rd};
export const pick=()=>{if(!S.un&&(S.runs||0)<2)return'';const r=st();return r.o.includes(r.c)?r.c:''};
let now='';export const begin=s=>{now=SIGN[s]?s:'';if(now)setTimeout(()=>say(`${SIGN[now][0]}: ${SIGN[now][1]}`,'bad'),900)};
export const roadNow=()=>{const r=st();return`다섯 밤 가운데 <b>${r.n}밤</b>을 넘겼구나.`};
export function html(){if(!S.un&&(S.runs||0)<2)return'';const r=st(),l=r.n==4;return`<h3 class="g" style="margin:2px 0">다섯 밤의 길 <small class="dim">${'●'.repeat(r.n)}${'○'.repeat(5-r.n)} ${r.n+1}째 밤</small></h3><p class="dim" style="margin:0 0 6px">${l?`오늘이 다섯째 밤입니다. 이기면 막의 보스가 지닌 물건 하나를 반드시 얻습니다`:'표지판 하나를 고르면 고생과 상이 함께 옵니다. 고르고 이긴 밤만 셉니다'}</p><div class="sgn" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px;align-items:stretch">${r.o.map(k=>`<button class="row ${r.c==k?'sel':''}" data-sg="${k}"><div><b>${SIGN[k][0]}</b><small>${SIGN[k][1]}</small><small class="g">${SIGN[k][2]}</small></div></button>`).join('')}</div><p class="dim" style="margin:4px 0 8px">${r.c?`「${SIGN[r.c][0]}」을 골랐습니다. 한 번 더 누르면 그냥 걷습니다`:'고르지 않으면 그냥 걷습니다'}</p>`}
export function wire(p,again){p.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const r=st();r.c=r.c==b.dataset.sg?'':b.dataset.sg;save();again()})}
// 이겼을 때의 상
export function won(s,boss,x,y,di){if(!SIGN[s]||x==null)return;const r=st(),il=diff(di).il+24,p=(i)=>[x-120+i*80,y+120];
 if(s=='dry')A.bossU(boss,x,y);if(s=='blood')A.drop(make(il,'set',0,S.cls),...p(0));if(s=='deep')for(let i=0;i<3;i++)A.drop(make(il,'rare',0,S.cls),...p(i));if(s=='grave')for(let i=0;i<2;i++)A.stone(stoneRoll(di),...p(i));if(s=='moon'){const g=Math.round(A.gold()*.3);A.add(g);say(`붉은 달의 몫: 금화 ${g}`,'good')}
 if(++r.n>=5){r.n=0;A.bossU(boss,x,y+60,1);setTimeout(()=>say('다섯 밤을 모두 넘겼습니다. 보스가 지니던 것이 떨어졌습니다','good'),2600)}r.o=offer(s);r.c='';save()}
export const endLine=w=>{if(!now)return'';const r=st();return`<p class="g">${SIGN[now][0]}${w==1?` · 넘겼습니다 (다섯 밤 가운데 ${r.n||5}밤)`:' · 표지판은 그대로 서 있습니다'}</p>`};
// 밟아 본 장소
export const seen=n=>{(S.pl??={})[n]=1;save()};
