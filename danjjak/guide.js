import {GUIDE,BOSSN,U,EVO,ownSup} from './data.js';

export {GUIDE};
const BIG=['fox','owl','shadow','cannon','mask','squirrel','asura'];
/** 지금 싸우는 보스의 공략. 없으면 null */
export function bossGuide(e){if(!e)return null;const g=GUIDE[e.K]||(e.boss==5?GUIDE.gi_king:e.boss==4?GUIDE.giants:e.boss==2?GUIDE.bounty:null);return g?{key:e.K||e.k,name:e.name||BOSSN[e.K]?.[1]||'',...g}:null}
/** 다음 보스 웨이브와 공략 */
export function nextBoss(g){const w=Object.keys(g.W.boss).map(Number).find(w=>w>g.wave);if(!w)return null;const b=g.W.boss[w];return{wave:w,center:!!b[0].c,list:b.map(q=>({key:q.k,name:BOSSN[q.k]?.[1]||'대장',...GUIDE[q.k]}))}}
/** 지금 하면 가장 좋은 일 하나. {key 종류, text 한 줄, act 할 일 설명, go 화면 단추, uid 눌러 볼 친구} 또는 null */
export function tipNow(g,s=0){const S=g.side[s],w=g.wave,us=S.units,c=id=>us.reduce((a,u)=>a+(u.id==id),0),sup=us.filter(u=>u.d.g==6&&!['chest','eggby'].includes(u.id)),god=us.filter(u=>u.d.g==5),open=20-S.seals.length,full=us.length>=open,T=(key,text,act='',go=null,uid)=>({key,text,act,go,...(uid?{uid}:{})}),boss=g.en.find(e=>e.boss&&e.boss!=2&&!e.dead),nb=Object.keys(g.W.boss).map(Number).find(x=>x>=w)||0,near=nb-w<=2&&nb>w;
 if(g.over||w<1)return null;
 const ti=sup.length>2?2:w<14&&!god.length?0:sup.length||god.length?2:1,cost=S.upCost[ti],canUp=S.stone>=cost&&S.up[ti]<S.upMax,pair=us.find(u=>u.d.g<5&&g.canMerge(s,u.uid)),asura=us.find(u=>u.id=='asura'&&g.canMerge(s,u.uid));
 // 1. 위험할 때
 if(g.life<=2&&canUp)return T('life','목숨이 얼마 없어요. 강화!','마석을 강화에 모두 써요','upgr');
 if(g.mode=='deepsea'&&g.pressure>74&&S.pearl>0)return T('press','수압이 높아요. 진주로 낮추기','75부터 우리 피해가 절반이에요');
 if(boss&&boss.ccShield&&boss.sh>0&&!c('peng')&&!c('gorilla')&&!c('mole'))return T('cc','기절·얼리기만 통해요','서리 기사나 쿵쿵 고릴라를 세워요');
 // 2. 골드와 마석이 놀고 있을 때
 if(asura)return T('asura','장승 조각을 합쳐 보세요','네 조각이 모이면 깨어나요',null,asura.uid);
 const has=i=>ownSup(S.meta,i),EV=k=>EVO[k].filter(has),gq=god.find(u=>EV(u.id).length);
 if(!gq&&god.length&&S.stone>=g.swapCost(s,god[0])+S.evoCost)return T('godswap','이 마신은 아직 초월 못 해요. 교체!','초월할 수 있는 마신이 나올 때까지 바꿔 봐요',null,god[0].uid);
 if(gq&&S.stone>=S.evoCost){const u=gq,E=EV(u.id),id=!sup.length?E.find(i=>BIG.includes(i)||i=='chest')||E[0]:!c('peng')&&u.id=='firefly'?'peng':E[0];return T('evolve','마신을 초월할 수 있어요',`${U[u.id].name}를 눌러 보세요. 추천: ${U[id].name}`,null,u.uid)}
 if(near&&canUp)return T('bossup',`${nb-w}웨이브 뒤 보스! 강화하기`,'보스 전에 마석을 다 써요','upgr');
 if(S.stone>=cost+150&&canUp)return T('upgr','마석이 남아요. 강화하세요',ti==2?'마신 강화부터 올려요':'지금 많은 등급부터 올려요','upgr');
 if(pair&&(full||w>18||g.mateN(pair)>2))return T('merge','같은 친구를 합쳐 보세요','판이 비면 새 친구를 또 부를 수 있어요',full?'mergeall':null,pair.uid);
 if(g.hi>2&&S.seals){const q=S.seals.find(q=>w<10&&(q.k=='pose'||q.k=='crab')&&Math.abs(q.z)==1);if(q)return T('seal1','가운데 석상이 10웨이브 보스의 보호막을 채워요. 먼저 푸세요','');const h=S.seals.find(q=>w>4&&w<15&&(q.k=='hades'||q.k=='spire'));if(h)return T('seal2',`15웨이브에 칸이 부서져요. ${15-w}웨이브 남았어요`,'')}
 if(g.hi==2&&S.seals?.length&&full&&S.gold>=g.sealCost(s)*2)return T('seal3','칸이 모자라요. 잠긴 칸을 골드로 열어 보세요','');
 if(S.gold>=S.sumCost*2&&!full)return T('summon','골드가 남아요. 소환하세요','빈칸이 있으면 손해예요','summon');
 if(S.slime>=S.slimeMax&&S.gold>=g.tradeCost(S)*2)return T('trade','골드가 남아요. 마석으로 바꾸세요','슬라임이 가득 차면 채굴 창에서 살 수 있어요','minep');
 if(w<40&&S.gold>=S.slimeCost&&S.slime<Math.min(S.slimeMax,w<5?3:w<10?7:w<20?12:25)&&!(S.noHire>w))return T('slime','채굴 슬라임을 더 부르세요','마석이 있어야 초월도 강화도 해요','minep');
 const mis=S.missions.find(m=>m.hidden&&!m.done&&m.miss?.length==1);if(mis&&w<30)return T('mission',`${U[mis.miss[0]].name}만 있으면 미션 성공`,'합치기 전에 한 번 기다려 봐요','mis');
 if(full&&!pair&&S.gold>300)return T('clear','안 맞는 친구를 보내 보세요','빈칸을 만들고 새로 불러요');
 // 3. 조합의 빈 곳
 if(w>15&&has('chest')&&!c('chest')&&!c('gorilla')&&sup.length<6&&w<g.maxWave*.6)return T('chest','덥석 상자로 살림 불리기','쿵쿵 고릴라를 초월하면 나와요');
 if(sup.length>1&&!c('peng')&&has('peng'))return T('slow','적을 느리게 할 친구가 없어요','서리 기사 하나면 충분해요');
 if(sup.length>3&&has('shroom')&&!c('shroom'))return T('speed','공격 속도 지원이 없어요','바람 주술사는 여럿일수록 좋아요');
 if(w>25&&sup.length&&!sup.some(u=>BIG.includes(u.id)))return T('boss','보스를 잡을 친구가 없어요','연발 여우나 별궁수 부엉이가 좋아요');
 if(S.bountyNext&&S.bountyCd<=0&&!boss&&!(g.bossT>0)&&w%10!=9){const h=g.W.want[S.bountyNext-1],d=us.reduce((a,u)=>a+(u.id=='chest'||u.id=='eggby'?0:u.dps*.4+(u.bossD||0)*u.spd*.4),0);if(d*14>(h[0]+h[1])*(1+h[5]/1000))return T('bounty','현상금을 잡을 수 있어요','잡으면 골드나 마석을 받아요','bounty')}
 const f=us.find(u=>u.id=='fox'&&u.lib&&u.mode!='focus');if(f&&!us.some(u=>u.id=='fox'&&u.mode=='focus'))return T('focus','연발 여우를 조준으로 바꾸기','때릴수록 세져서 보스에게 좋아요',null,f.uid);
 const k=us.find(u=>u.id=='cannon'&&!u.fort);if(k&&near&&g.hi>1)return T('fort','꽃대포를 요새로 바꾸기','옆 친구들 자리도 지켜 줘요',null,k.uid);
 return null}
