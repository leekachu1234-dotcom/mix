// 기술 숙련(화면), 판 끝의 기술 표, 다른 직업의 물건, 차오르는 소리
import {S,G,me,net,SN,I,fm,say,save,restat,lay,el} from './main.js';
import {SK,EV,CLS} from './cls.js';import {need,star,up,near} from './mast.js';import {make} from './item.js';import {lack} from './gear.js';import {diff,GRADE,SLOT} from './data.js';
const $=s=>document.querySelector(s),R=Math.random;document.head.append(Object.assign(document.createElement('style'),{textContent:`
.msr{color:#d9b36a;letter-spacing:.06em}.msr u{text-decoration:none;color:#84734f}
.cd .ms1{display:block;font-size:13px;color:#a99d86;margin-top:2px}
#sk span i.mb{position:absolute;left:2px;right:2px;bottom:-3px;height:3px;background:#0008}#sk span i.mb::after{content:'';position:absolute;left:0;top:0;bottom:0;width:var(--w,0%);background:#c99a45}#sk span.m3 i.mb{display:none}
#qs .mst{color:#c9b78f}#qs .mst::before{color:#c99a45}#qs .mst.cl{color:#ffe08a}
.dtb{margin:12px 0 4px;border:1px solid #3b3225;background:#0a0807cc;padding:8px 10px;text-align:left}.dtb h3{margin:0 0 6px;font-weight:600;font-size:16px;color:#cdb681}
.dtb div{display:grid;grid-template-columns:26px minmax(0,8.5em) minmax(0,1fr) 3.2em 5.6em;gap:8px;align-items:center;font-size:14px;line-height:1.3;padding:2px 0}.dtb canvas{width:26px;height:26px}.dtb u{display:block;height:8px;background:#1a1410;text-decoration:none}.dtb u i{display:block;height:100%;background:linear-gradient(#a3301c,#5e120a)}.dtb em{font-style:normal;text-align:right;color:#cbbd9f}.dtb p{margin:6px 0 0;font-size:14px}
.gft{display:flex;gap:10px;align-items:center;border:1px solid #6b5230;background:#120d08cc;padding:8px 10px;margin:8px 0;text-align:left}.gft canvas{width:42px;height:42px;flex:none}.gft small{display:block;color:#a89a7e;line-height:1.45}
/* 「바로 다시」가 늘 보이게 끝 창 아래에 붙인다 */
.endb{position:sticky;bottom:-13px;z-index:3;margin:14px -10px 0!important;padding:8px 0 10px;background:linear-gradient(#0000,#0c0a08f2 22%)}
@media(max-width:480px){.dtb div{grid-template-columns:24px minmax(0,6.6em) minmax(0,1fr) 2.8em 4.6em;gap:6px;font-size:13px}}`}));
let TS={},sh=0,gf=null,xs=0,got={};
const T=()=>net.role=='guest'?TS:me?.ts||{},own=()=>Object.keys(me?.sk||{}).filter(k=>SK[k]);
export const pip=k=>{const n=star(S,k);return`<span class="msr">${'★'.repeat(n)}<u>${'☆'.repeat(3-n)}</u></span>`};
// 친구 쪽: 방장이 세어 보낸 내 몫
export function on(e){if(e[0]=='run'){TS={};sh=0;gf=null;xs=0;got={}}else if(e[0]=='ts'&&e[1]==me?.id&&net.role=='guest'&&Array.isArray(e[2])){const o={};for(const q of e[2].slice(0,20))if(Array.isArray(q)&&(q[0]===''||SK[q[0]]))o[q[0]]=[+q[1]||0,Math.min(1e5,q[2]|0)];TS=o}}
// 0.4초마다: 별이 올랐나, 기술 그림 아래 금빛 줄, 할 일 아래 한 줄
export function tick(){const t=performance.now();if(t-sh<400)return;sh=t;const h=$('#qs');if(G.mode!='run'||!me){ml=null;h?.querySelector('.mst')?.remove();return}const A=T(),L=up(S,A);
 if(L.length){const q={};for(const[k,n]of L)got[k]=q[k]=n;for(const k in q)say(`「${SK[k].n}」 숙련 ${'★'.repeat(q[k])} · 이제 ${q[k]*3}% 더 자주 나갑니다`,'good');SN.play('save',0,0,.6,1);restat();save()}
 const O=own(),sp=$('#sk').children;O.length&&Object.keys(SK).filter(k=>me.sk[k]).forEach((k,i)=>{const s=sp[i];if(!s)return;const n=star(S,k);s.classList.toggle('m3',n>2);let b=s.querySelector('.mb');if(!b)s.append(b=el('<i class="mb"></i>'));b.style.setProperty('--w',n>2?'0%':Math.min(100,(A[k]?.[1]||0)/need(k,n)*100)+'%')});
 const b=near(S,A,O);ml=b&&b[1]>0?ml||el('<span class="mst"></span>'):null;if(!ml)h?.querySelector('.mst')?.remove();else{const x=`${SK[b[0]].n} 숙련 ${fm(b[1])}/${fm(b[2])}`;if(ml.textContent!=x)ml.textContent=x;ml.classList.toggle('cl',b[3]>.8);line(h)}}
// 할 일 목록은 처치마다 새로 그려지므로, 그릴 때마다 같은 줄을 다시 붙인다(깜빡이지 않게)
let ml=null;export const line=h=>{if(h&&ml&&G.mode=='run'&&ml.parentNode!==h)h.append(ml)};
// 기술 카드에 붙는 줄
export const card=k=>{const n=star(S,k);return`<span class="ms1">숙련 ${pip(k)} ${n>2?'다 채움':`· 오늘 밤 ${fm(T()[k]?.[1]||0)}/${fm(need(k,n))}마리`}</span>`};
export const det=k=>{const n=star(S,k);return`<i>숙련 ${pip(k)} <small class="dim">${n>2?'9% 더 자주 나갑니다':`한 밤에 이 기술로 ${fm(need(k,n))}마리를 눕히면 별 하나, 별마다 3% 더 자주`}</small></i>`};
// 판 끝: 기술마다 준 피해와 눕힌 수
export function table(){const A=T(),L=Object.entries(A).filter(([,v])=>v[0]>0||v[1]>0).sort((a,b)=>b[1][0]-a[1][0]),sum=L.reduce((a,[,v])=>a+v[0],0);if(!sum)return'';const mx=L[0][1][0],O=own(),b=near(S,A,O);
 return`<div class="dtb"><h3>오늘 밤의 기술</h3>${L.slice(0,6).map(([k,[d,n]])=>{const e=k&&me?.ev?.[SK[k].ev],q=e?EV[SK[k].ev]:SK[k];return`<div>${I(q?q.i:88)}<span>${q?q.n:'큰 기술과 물건'}</span><u><i style="width:${Math.max(1,d/mx*100).toFixed(0)}%"></i></u><em>${d?(d/sum*100<1?'1% 아래':Math.round(d/sum*100)+'%'):'-'}</em><em>${fm(n)}마리</em></div>`}).join('')}${Object.keys(got).length?`<p class="g">새로 얻은 숙련: ${Object.entries(got).map(([k,n])=>`${SK[k].n} ${'★'.repeat(n)}`).join(', ')}</p>`:''}${b&&b[3]>.5?`<p class="g">「${SK[b[0]].n}」 숙련 별까지 ${fm(b[2]-b[1])}마리 모자랐습니다</p>`:''}</div>`}
// 다른 직업의 물건: 이긴 밤마다 넷에 하나, 빈손이면 조금씩 오른다. 그 직업이 지금 레벨에 바로 낄 수 있는 것만 보관함에 넣는다
export const GP=[.25,.12];
export function gift(win){gf=null;for(const[k,n]of up(S,T()))got[k]=n;if(!win)return;if(R()>=GP[0]+GP[1]*(S.og||0)){S.og=(S.og||0)+1;return}const C=Object.keys(CLS).filter(c=>c!=S.cls),c=C[R()*C.length|0],o=S.chars?.[c],q={cls:c,lv:o?.lv||1,stp:o?.stp||{},eq:o?.eq||{},inv:[]},il=diff(o?.un||0).il+10;
 for(let i=0;i<90;i++){const it=make(Math.max(1,il-(i>>2)),i<60?'unique':'rare',R()<.7?'weapon':undefined,c);if(it.c!=c||it.s=='charm'||lack(it,q).length)continue;delete it.un;if(!lay([...S.stash,it],14))return;S.stash.push(it);S.og=0;gf={it,c,nw:!o};return}}
export const giftHtml=()=>gf?`<div class="gft">${I(gf.it.i)}<div><b style="color:${GRADE[gf.it.g][1]}">${gf.it.n}</b><small>${CLS[gf.c].n}에게 맞는 ${SLOT[gf.it.s]}입니다. 보관함에 넣어 두었습니다.${gf.nw?' 아직 걸어 보지 않은 직업입니다.':''}</small></div></div>`:'';
// 단계 막대가 차오르는 만큼 한 음씩 올라간다(한 단계에 열두 음)
export function rise(){if(G.mode!='run')return;const q=Math.floor((G.xq||0)*12);if(q>xs&&q<12)SN.blip?.(q);xs=q}
