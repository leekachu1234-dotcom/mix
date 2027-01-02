// 물건 설명 창: 가운데 맞춤, 이름 → 밑물건 → 피해·방어 → 필요한 것 → 파란 줄 → 세트 → 홈 → 파는 값. 지금 낀 것과 나란히 놓는다
import {UNI,WORD,SETS,STONE,GRADE,SLOT,AFF,QL,diff} from './data.js';import {CLS,SK} from './cls.js';import {optHtml,maybe,wearNote,diffHtml,statOf} from './roll.js';import {upm,val} from './item.js';import {lack,KN,TN3,beltN,offOk,missP,AL} from './gear.js';import {RV} from './itemart.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),fm=n=>Math.round(n).toLocaleString('ko-KR');
const col=it=>GRADE[it.g]?.[1]||'#d8d2c4';
// 몸통: S 저장, cls 지금 직업, sets 지금 모은 세트 수
export function body(it,S,sets={}){const un=it.un,u=it.u&&[...UNI,...WORD].find(u=>u.id==it.u),L=lack(it,S),bad=n=>L.find(l=>l[0]==n),h=[];
 h.push(un?`<b style="color:${col(it)}">${it.b||'정체 모를 '+(it.s=='weapon'?CLS[it.c||S.cls].w:SLOT[it.s])}</b>`:`<b style="color:${col(it)}">${esc(it.n)}${it.up?' +'+it.up:''}</b>`);
 if(!un&&it.b&&it.g!='magic'&&it.g!='normal')h.push(`<b class="bn" style="color:${col(it)}">${it.b}</b>`);
 h.push(`<i class="kd">${GRADE[it.g][0]} ${SLOT[it.s]}${it.bk?` · ${TN3[it.bt||0]} ${KN[it.bk]}`:''}${it.c&&it.c!=S.cls?` · <s>${CLS[it.c].n} 전용</s>`:''}${it.lk?' · 잠금':''}</i>`);
 if(it.wr)h.push(`<i class="wh">${it.h2?'두 손':'한 손'} 피해: <em>${Math.round(it.wr[0]*upm(it))} - ${Math.round(it.wr[1]*upm(it))}</em></i>`);else if(it.w)h.push(`<i class="wh">피해: <em>${(it.w*upm(it)).toFixed(1)}</em></i>`);
 if(it.df)h.push(`<i class="wh">방어: <em>${Math.round(it.df*upm(it))}</em></i>`);if(it.bp)h.push(`<i class="wh">막기 확률: <em>${it.bp}%</em></i>`);if(it.s=='legs'&&it.bk)h.push(`<i class="wh">물약 칸: <em>${beltN(it)}</em></i>`);
 for(const[n,v]of[['레벨',it.rl>1?it.rl:0],['힘',it.rs],['민첩',it.rd]])if(v)h.push(`<i class="wh ${bad(n)?'rd':''}">필요 ${n}: ${v}${bad(n)?` <u>(지금 ${bad(n)[1]})</u>`:''}</i>`);
 if(it.s=='off'&&!offOk(it,S.eq?.weapon))h.push(`<i class="wh rd">${it.bk=='quiver'?'활을 들어야 쓸 수 있습니다':'두 손 무기를 들고 있어 쓸 수 없습니다'}</i>`);
 if(it.im)h.push(`<i>${AFF[it.im[0]][2](it.im[1])}</i>`);
 if(un){h.push('<i class="rd">감정되지 않음</i>');return h.join('')+(Q=>Q.length?`<i class="mb">이 자리에서 나올 수 있는 것<br>${Q.map(([n,w])=>`<span class="${w<=2?'r2':w<=4?'r1':''}">${n}</span>`).join(' · ')}</i>`:'')(maybe(it,S.cls,QL,SETS))}
 h.push(optHtml(it,S));if(u){h.push(`<i class="pw">${u.p}</i>`);if(u.r)h.push(`<i class="dim">${u.r.map(q=>STONE[q]).join(' ')}</i>`)}
 if(it.st){const Z=SETS.find(z=>z.id==it.st),n=sets[it.st]||0;h.push(`<i class="st1">${Z.n} (${n}/3)</i>${Z.b.map((t,k)=>`<i class="${n>k+1?'st1':'st0'}">${t}</i>`).join('')}<i class="st0">${Z.p.map(p=>`<span class="${S.eq?.[p[0]]?.n==p[1]||S.eq?.ring2?.n==p[1]?'on':''}">${p[1]}</span>`).join(' · ')}</i>`)}
 return h.join('')}
// 바깥 틀. W: 입었을 때의 능력치(old는 지금 낀 것), cmp: 힘이 얼마나 오르나
export function view(it,bt,cmp,{S,st,W,want}){const rv=performance.now()-(RV.get(it)??-1e9)<2600?' rv':'',old=W?.old,foot=i=>`<i class="wh pr">파는 값: ${fm(val(i))} 금화</i>`,no=lack(it,S),off=it.s=='off'&&!offOk(it,S.eq.weapon),c0=!it.un&&cmp!=null&&it.s!='charm'&&(!it.c||it.c==S.cls);
 const c=!c0?'':no.length?`<span class="cmp dn">${no.map(l=>`${l[0]} ${l[2]-l[1]}`).join(', ')} 모자라 낄 수 없습니다</span>`:off?'':`<span class="cmp ${cmp>0?'up':cmp<0?'dn':''}">${cmp>0?'입으면 전투력이 '+fm(cmp)+' 오릅니다':cmp<0?'입으면 전투력이 '+fm(-cmp)+' 내려갑니다':'지금과 같습니다'}</span>`;
 const me=`<div class="tb${rv}">${body(it,S,st.sets)}${foot(it)}</div>`;
 return`<div class="tip tv">${old&&old!==it?`<div class="two"><div class="tb nw"><i class="kd hd">지금 낀 것</i>${body(old,S,st.sets)}${foot(old)}</div>${me.replace('">','"><i class="kd hd">고른 것</i>')}</div>`:me}${c}${want||''}<div class="ro">${bt}</div>${W&&c0?`<span class="dim vs">${no.length?'낄 수 있게 되면':old?`「${esc(old.n)}」 대신 입으면`:'빈자리에 입으면'}</span>`+wearNote(S.cls,st,W,diff(S.un),k=>SK[k].n)+diffHtml(st,W,k=>SK[k].n):''}</div>`}
