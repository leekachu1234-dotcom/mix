import {DM as Math} from './dm.js';import {U,EVO,ownSup} from './data.js';

// 짝꿍과 시험용 봇의 판단. 사람과 같은 비용을 냅니다.
// 정석: 상자를 돌려 살림을 불리고 → 느려짐·공속 지원을 먼저 세우고 → 가장 잘 키운 공격수를 여러 마리 쌓습니다.
const NOA=new Set(['chest','eggby']);
/* 공격수의 원작 평가(무리와 보스를 함께). 키운 정도와 곱해서 고릅니다 */
const TIER={fox:3,owl:2.4,shadow:2,squirrel:1.6,cannon:1.5,asura:1.1,mask:1.2,rabbit:1.1,astro:1,pig:.8,hedge:.3,jelly:.9,mole:.4,raccoon:.2,heli:1,peng:.4,dragon:.5,shroom:.3};
export const plan=S=>S.plan||(S.plan=(()=>{const m=S.meta||{},val=id=>{const lv=m.units?.[id]?.lv||1,L=m.libs?.[id]||0,gem=(m.equip?.[id]||[]).reduce((a,x)=>{const q=m.gems?.find(z=>z.uid==x);return a+(q?[.1,.2,.4,.8,1.8,3.5]['C B A S SS SSS'.split(' ').indexOf(q.g)]:0)},0);return TIER[id]*Math.pow(1.12,lv-1)*(1+libGrow(id,L))*(1+gem)*(m.relics?.[id]>11?1.3:1)},to={};for(const g in EVO)to[g]=EVO[g].filter(i=>TIER[i]&&ownSup(m,i)).sort((a,b)=>val(b)-val(a));
 return{val,to,has:i=>ownSup(m,i)}})());
const libGrow=(id,L)=>L?.2+L*.08:0;
export function think(g,s){const S=g.side[s],w=g.wave,n=S.units.length,open=20-S.seals.length,c=id=>S.units.reduce((a,u)=>a+(u.id==id),0),both=id=>c(id)+g.side[1-s].units.reduce((a,u)=>a+(u.id==id),0),sup=S.units.reduce((a,u)=>a+(u.d.g==6&&u.id!='chest'),0),bossIn=g.bossT>0||g.en.some(e=>e.boss&&e.boss!=2),swc=g.swapCost(s,{d:{g:5}}),P=plan(S);
 if(S.blessOpts)g.pickBless(s,aiBless(S));if(S.flameOpts)g.pickFlame(s,g.aiFlame(S));
 // 심해 정석: 방어력 깎기를 먼저 채우고(−25%, 수압 +20), 수압은 바로 되돌린다(공격력 −500% 30초, 수압 −20). 보스 직전에는 벌칙을 안 산다
 if(g.mode=='deepsea'&&S.pearl){const p=g.pressure;if(g.giant.on)g.buy(s,28);else if(p>=20&&(w%10<8||p>74))g.buy(s,16);else if(p<=4&&g.defCut<100)g.buy(s,14);else if(p<=4&&S.pearl>5)g.buy(s,g.life<3?7:8)}
 if(S.bountyNext&&S.bountyCd<=0&&!bossIn&&w%10!=9&&w>=[0,1,8,16,26,38,50][S.bountyNext]){const h=g.W.want[S.bountyNext-1],dps=S.units.reduce((a,u)=>a+(NOA.has(u.id)?0:u.dps*.4+(u.bossD||0)*u.spd*.4),0);if(dps*16>(h[0]+h[1])*(1+h[5]*(1-g.defCut/100)/1000))g.bounty(s)}
 for(const u of S.units){if(u.id=='cannon'){const want=w>30&&bossIn;if(!u.fort&&want){g.toggle(s,u.uid);return}}
  if(u.id=='fox'&&u.lib&&u.mode!='focus'&&!S.units.some(o=>o.id=='fox'&&o.mode=='focus')){g.toggle(s,u.uid);return}
  if(u.id=='asura'&&g.canMerge(s,u.uid)){g.merge(s,u.uid);return}if(u.id=='asura'&&u.awake&&u.forge<5&&S.stone>g.forgeCost(u)+300){g.forge(s,u.uid);return}
  if(u.id=='pig'&&u.lib&&w>g.maxWave-2&&!u.spend&&bossIn){g.toggle(s,u.uid);return}}
 const late=w>g.maxWave-12,econ=c('chest')+c('gorilla'),want=late||!P.has('chest')?0:w<14?2:w<g.maxWave*.6?4:3,gods=S.units.filter(u=>u.d.g==5);
 // 지원 자리: 느려짐 하나, 공속은 팀이 커질수록, 모두의 공격력, 한 번 더 때리기
 const slow=!c('peng'),spd=both('shroom')<(sup<3?1:sup<6?2:sup<10?4:6)&&c('shroom')<4,roar=both('dragon')<(sup>5?2:sup>2?1:0)&&c('dragon')<1,hel=!c('heli')&&sup>6;
 const evo=(u,to)=>{if(S.stone>=S.evoCost){g.evolve(s,u.uid,to);return true}return false};
 const best=[...'fox owl shadow squirrel cannon asura mask rabbit astro'.split(' ')].filter(P.has).sort((a,b)=>P.val(b)-P.val(a)),carry=best[0],top=P.val(carry);
 const need=u=>{const id=u.id,o=P.to[id];if(id=='gorilla')return!late&&c('chest')<want?'chest':null;
  if(id=='firefly'){if(slow&&sup>0)return'peng';if(hel)return'heli';return'fox'}if(id=='octo')return spd?'shroom':P.val('astro')>top*.35?'astro':sup<14||late?'shroom':null;if(id=='rooster')return roar?'dragon':P.val('owl')>top*.12||sup<8?'owl':null;
  if(id=='deer')return o.find(i=>i!='pig')||'rabbit';if(id=='reaper')return P.val('cannon')<P.val('squirrel')&&c('cannon')<1&&g.hi>1?'cannon':o.find(i=>i!='jelly')||'cannon';return o.find(i=>i!='raccoon')||'mask'};
 for(const u of gods){let to=need(u);if(to&&!P.has(to))to=P.to[u.id].find(i=>i!='heli'&&(i!='peng'||slow))||null;const poor=!late&&econ<Math.min(want,1+sup/2|0);
  if(u.id!='gorilla'&&poor&&!(sup<1&&w>9)){if(S.stone>=swc){g.swap(s,u.uid);return}if(S.slime>5)continue}
  // 잘 키운 공격수가 따로 있으면, 약한 마신은 바꿔서 그쪽으로
  if(to&&!['chest','peng','shroom','dragon','heli'].includes(to)&&sup>4&&P.val(to)<top*.3&&S.stone>=S.evoCost+swc&&!late){g.swap(s,u.uid);return}
  if(!to){if(S.stone>=S.evoCost+swc){g.swap(s,u.uid);return}continue}if(evo(u,to))return}
 // 자리가 꽉 차면 가장 약한 초마신을 내보내고 새로 세움
 if(n>=open&&sup>=open-1&&S.stone>S.evoCost+300&&w<g.maxWave-6){const q=S.units.filter(u=>u.d.g==6&&!['peng','shroom','heli','dragon','chest'].includes(u.id)&&!u.lib&&P.val(u.id)<top*.3)[0];if(q){g.remove(s,q.uid);return}}
 const pair=S.units.filter(u=>u.d.g<5&&g.canMerge(s,u.uid)).sort((a,b)=>a.d.g-b.d.g),danger=g.en.some(e=>!e.boss&&e.lane==s&&e.pos>15),hid=w<20&&S.missions.find(m=>m.hidden&&!m.done&&m.id<17&&m.have>=m.total-2);
 if(n<4+Math.min(3,w)&&S.gold>=S.sumCost){g.summon(s);return}
 const tgt=Math.min(S.slimeMax,w<2?0:w<5?5:w<9?9:w<14?15:w<24?20:99);
 if(S.slime<tgt&&!(S.noHire>w)&&S.gold>=S.slimeCost&&!danger){g.slime(s);return}
 // 남는 골드는 마석으로
 if(S.slime>=S.slimeMax&&n>=open-1&&S.gold>=g.tradeCost(S)+150){g.trade(s);return}
 // 봉인: 15웨이브에 부서지는 것부터, 그다음 방해가 큰 것. 지옥은 자리가 모자랄 때
 const sq=S.seals.filter(q=>q.k!='dead');if(sq.length&&!danger&&w>1){const c=g.sealCost(s),late1=w<15&&sq.some(q=>q.k=='hades'||q.k=='spire'||w<10&&(q.k=='pose'||q.k=='crab')&&Math.abs(q.z)==1);if(S.gold>=c+(n<open-2&&!late1?150:n<8?60:0)){const R=q=>w<10&&(q.k=='pose'||q.k=='crab')&&Math.abs(q.z)==1?-1:'hades spire krak pose crab zeus athe shell levi ares siren herm lock'.split(' ').indexOf(q.k),q=sq.sort((a,b)=>R(a)-R(b))[0];g.unseal(s,q.x,q.z);return}}
 if(pair.length){const hi=pair.filter(u=>u.d.g>1).pop(),tr=pair.find(u=>g.mateN(u)>2);if(hi&&!(hid&&hid.id==14+hi.d.g)){g.merge(s,hi.uid);return}if(tr||!hid&&n>=9||n>=open-1||w>18){g.merge(s,(tr||pair[0]).uid);return}}
 const top2=sup>=3?2:w<14?0:1;
 if(S.stone>S.upCost[top2]+250&&S.up[top2]<S.upMax){g.upgrade(s,top2);return}
 if(S.gold>=S.sumCost&&n<open){g.summon(s);return}
 // 판이 꽉 찼는데 짝이 없고 골드가 남으면, 가장 낮은 친구를 보내고 새로 부른다
 if(n>=open&&!pair.length&&S.gold>300&&!(S.rmT>g.time)){S.rmT=g.time+2;const q=S.units.filter(u=>u.d.g<4).sort((a,b)=>a.d.g-b.d.g)[0];if(q){g.remove(s,q.uid);g.summon(s);return}}
 if(n>=open-1&&!pair.length){const low=S.units.filter(u=>u.d.g<5).sort((a,b)=>b.d.g-a.d.g),u=low.find(u=>low.some(o=>o!==u&&o.d.g==u.d.g))||low[0];if(u){if(S.stone>=g.swapCost(s,u)&&(S.gold>200||S.stone>90)){g.swap(s,u.uid);return}}}
 for(const u of S.units){if(u.id=='jelly'&&u.forge<3&&S.stone>150)return void g.forge(s,u.uid);if(u.id=='hedge'&&u.forge<20&&S.gold>300)return void g.forge(s,u.uid)}
 const i=sup>=3?2:w<13?0:sup?2:1,keep=w<8?0:S.evoCost+(i==2?20:0)+(S.gold>200&&n>=open-1?40:0);if(S.up[i]<S.upMax&&S.stone>=S.upCost[i]+keep)g.upgrade(s,i);else if(danger&&S.up[w<14?0:1]<S.upMax)g.upgrade(s,w<14?0:1);else if(S.stone>300&&S.up[1]<S.upMax)g.upgrade(s,1);
}
const BL='hirer grand kills units bond syn gods trade range mine invest hunter pact blue cold help money last'.split(' ');
export const aiBless=S=>{let b=0,bs=99;(S.blessOpts||[]).forEach((q,i)=>{const k=BL.indexOf(q.id);if(k<bs)bs=k,b=i});return b};
