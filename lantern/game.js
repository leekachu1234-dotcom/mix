const $=id=>document.getElementById(id),rnd=Math.random,clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const fmt=n=>{n=Math.floor(n);if(n<1e4)return n.toLocaleString();if(n<1e8)return(n/1e4).toFixed(n<1e6?1:0)+'만';if(n<1e12)return(n/1e8).toFixed(n<1e10?1:0)+'억';let u=0;n/=1e12;while(n>=1e4&&u<25){n/=1e4;u++}return(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+(u?'ABCDEFGHIJKLMNOPQRSUVWXYZ'[u-1]:'T')};
const pct=p=>p>=1?'100%':p>=.01?+(p*100).toFixed(1)+'%':p>=.0001?+(p*100).toFixed(3)+'%':+(p*100).toFixed(4)+'%';
const CLS=[{n:'등불 기사',d:'튼튼하고 둘을 한꺼번에 벱니다',w:'검',p:'치명타가 터지면 적이 잠깐 기절합니다',hp:1.5,atk:1,spd:1,range:30,sk:['회전 베기','등불 함성','내려찍기']},
 {n:'꽃잎 요정',d:'멀리서 빠르게 쏩니다',w:'활',hp:1,atk:.92,p:'다섯 번째 공격마다 화살이 두 발 더 나갑니다',spd:1.3,range:92,sk:['세 갈래 화살','바람 걸음','꽃비 화살']},
 {n:'잠꾸러기 마법사',d:'느리지만 주변까지 터집니다',w:'지팡이',p:'맞은 적의 걸음이 느려집니다',hp:.9,atk:1.25,spd:.8,range:80,sk:['불씨 폭발','졸린 주문','별똥별']}];
const SLOTS={w:'무기',h:'투구',a:'갑옷',g:'장갑',b:'장화',n:'목걸이'},GR=['일반','고급','희귀','영웅','전설','유일'],GC=['#c4bcc4','#58b868','#4f94e8','#b468ec','#f0b03c','#e8483e'],GP=[1,1.3,1.75,2.6,3.5,4.9];
const LOC=['들판','우물','뼈','고목','광산','사막','서리','항구','용암','어둠'];
const FAMED=['첫새벽','깊은 달','마지막 증인','천 번째 가을','잠들지 않는 별','붉은 지평선','녹지 않는 약속','돌아온 파도','꺼지지 않는 화로','밤을 끝내는 자'];
// 확률표: 화면에 보이는 숫자와 실제 뽑기가 이 한 곳을 같이 씁니다.
const DROP={item:.012,bossItem:.35,grade:[.7511,.2,.045,.0035,.0004],bossGrade:[.45,.42,.1185,.0105,.001],uniq:.000004,bossUniq:.0003,pouch:.0012,bossPouch:.05,star:.00012,prot:.0002,bossScroll:.06,bossStar:.006,bossProt:.008,shiny:.006};
// 벼림: 성공 / 그대로 / 증발. 무기는 +6, 나머지는 +4까지 안전
const safeOf=s=>s==='w'?6:4,RISK=[.4,.36,.3,.12,.08,.05,.035,.025,.015],KEEP=[0,0,.1,.35,.4,.42,.45,.45,.45];
const rateOf=(e,s)=>{const n=e-safeOf(s);return n<0?1:RISK[Math.min(n,8)]},keepOf=(e,s)=>{const n=e-safeOf(s);return n<0?0:KEEP[Math.min(n,8)]};
// 칸마다 잘 나오는 것이 다릅니다 (10번째 칸은 보스)
// 주문서는 정해진 몬스터만 줍니다: 짝수 장의 둘째 몬스터는 무기, 홀수 장의 둘째 몬스터는 갑옷. 7장부터는 첫째 몬스터도 조금 줍니다
const scKey=c=>c%2?'ws':'as',scRate=(c,k)=>k===1?.0008+Math.min(9,c)*.00022:c>=6?.0003+Math.min(9,c-6)*.0001:0,scCol={ws:'#ff8a5a',as:'#6ab0ff'},scName={ws:'무기 주문서',as:'갑옷 주문서'};
const CHLV=[1,18,28,38,47,56,66,77,92,106];
const TRAIT=[['골드 2배','gold',2],['경험치 2배','xp',2],['주문서 2.5배','sc',2.5],['골드 2.5배','gold',2.5],['장비 2배','item',2],['인형 주머니 3배','pouch',3],['변신 카드 2배','mask',2],['별빛·부적 2배','star',2],['유일 3배','famed',3]],trait=(s,k)=>{const t=TRAIT[s%10];return t&&t[1]===k?t[2]:1};
const chOf=s=>Math.floor(s/10),stName=s=>`${chOf(s)>=10?Math.floor(s/100)+1+'회차 ':''}${chOf(s)%10+1}-${s%10+1}`,isBoss=s=>s%10===9;
const fresh=()=>({v:1,cls:-1,lv:1,xp:0,gold:60,stage:0,max:0,auto:true,tr:{atk:0,hp:0,crit:0,spd:0},pot:60,autoPot:true,eq:{},bag:[],ws:0,as:0,star:0,prot:0,shard:0,masks:{},mask:'',sell:0,snd:true,id:1,t:Date.now(),kps:0,wall:0,kills:0,best:0,seen:0,calm:false,perf:{},dolls:{},doll:'',pouch:1,bp:0,dex:{},fail:{card:[0,0,0,0,0],doll:[0,0,0,0,0]},hunt:-1,gv:2,art:false,wide:false,cv:{day:0,n:0,run:null},mc:{ws:0,as:0},pt:0,tl:{},q:0,qc:{},wb:900,lost:null,nick:'',news:[],hey:[],aw:false,gems:0,bk:{},tw:0,qv:2});
let S=fresh();const KEY='lantern-idle-v1';
const save=()=>{S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=o=>{const b=fresh();S=Object.assign(b,o,{tr:Object.assign(b.tr,o.tr),eq:o.eq||{},bag:o.bag||[],masks:o.masks||{},perf:o.perf||{},dolls:o.dolls||{},dex:o.dex||{},cv:o.cv||b.cv,mc:o.mc||b.mc,pt:o.pt||0,tl:o.tl||{},q:(o.q||0)+(o.qv?0:((o.q||0)>=11?1:0)+((o.q||0)>=15?1:0)),qc:o.qc||{},wb:o.wb||(o.pt||0)+900,lost:o.lost||null,nick:o.nick||'',news:o.news||[],hey:o.hey||[],aw:!!o.aw,bk:o.bk||{},tw:o.tw||0,qv:2,gems:o.gems||0,fail:o.fail||b.fail});if(o.gv!==2){for(const i of[...S.bag,...Object.values(S.eq)])if(i.g===4)i.g=5;S.gv=2}dexCalc()};

// ---- 능력치 ----
const EG=[.05,.08,.13,.165,.19,.22],ePow=(e,g)=>1+EG[g]*(e+(e>5?.75*(e-5)*(e-4)/2:0));
const ip=i=>i?Math.pow(1.42,i.c)*GP[i.g]*ePow(i.e,i.g):0;
const itemName=i=>{const w=i.s==='w'?CLS[Math.max(0,S.cls)].w:SLOTS[i.s];return(i.e?'+'+i.e+' ':'')+(i.g===5?`「${FAMED[i.c%10]}」 ${w}`:`${GR[i.g]} ${LOC[i.c%10]} ${w}`)};
const FORMS=[[52,'밤불','밤불 기사단장|달그늘 궁수|별무덤 술사',.36,.4],[90,'은빛','은날개 기사|은날개 궁수|은날개 술사',.45,.5],[130,'새벽','새벽 파수꾼|새벽 명사수|새벽 대마법사',.6,.65]].map(([lv,t,n,atk,spd],i)=>({lv,t,n:n.split('|'),atk,spd,fm:i+1}));
const maskInfo=id=>{if(id[0]==='L'){const f=FORMS[id[1]-1];return{...f,form:f.fm,n:f.n[Math.max(0,S.cls)],l:1,g:2+f.fm-1}}const c=CARD[id];return{...c,l:S.masks[id]||0,atk:CATK[c.g],spd:CSPD[c.g]}};
let ST={};
function fall(c,k,g,cb){if(!G.at)return cb();G.drops.push({x:G.at.x,y:G.at.y,c,k,g,t:g>=3?2:1.2,m:g>=3?2:1.2,cb});if(g>=3){G.slow=.9;snd(1175,.5,'sine');setTimeout(()=>snd(1568,.7,'sine'),160)}}
function calc(){const c=CLS[Math.max(0,S.cls)],e=S.eq,m=S.mask?maskInfo(S.mask):{atk:0,spd:0};let col=0;for(const k in S.masks)if(S.masks[k])col+=CCOL[CARD[k].g];const d=S.doll?DOLL[S.doll].e:{};let dg=0;for(const k in S.dolls)if(S.dolls[k])dg+=DCOL[DOLL[k].g];col+=DX.atk+(d.atk||0);
  const buff=G.buff>0?1.4:1;
  ST={atk:(10+S.lv*1.6)*Math.pow(1.045,S.tr.atk)*(1+.62*ip(e.w)+.2*ip(e.g))*(1+m.atk+col)*c.atk*buff,
    hp:(110+S.lv*12)*Math.pow(1.045,S.tr.hp)*(1+.3*ip(e.a)+.22*ip(e.h)+.16*ip(e.b))*c.hp*(1+DX.hp+(d.hp||0)),
    crit:Math.min(.75,.05+S.tr.crit*.005+(d.crit||0)),cd:1.8+.12*Math.log2(1+ip(e.n))*2,gold:(1+.1*Math.log2(1+ip(e.n)))*(1+dg+(d.gold||0)),xp:1+(d.xp||0),drop:1+(d.drop||0),spd:c.spd*(1+S.tr.spd*.012)*(1+m.spd)*(G.buff>0&&S.cls===1?1.3:1)*(G.fire>0?2:1)};
  {const b=bkL,t=twAdd();ST.atk*=(1+b('atk')*.03)*t;ST.hp*=t;ST.cd+=b('cd')*.12;ST.gold*=1+b('gold')*.06;ST.spd*=1+b('spd')*.03;ST.def=1-b('def')*.04;ST.twin=b('twin')?.05+b('twin')*.03:0;ST.vb=1+b('boss')*.07;ST.heal=b('heal')*.006;ST.boom=b('boom')?.1+b('boom')*.05:0}
  ST.dps=(1+ST.twin)*ST.atk*ST.spd/(G.fire>0?2:1)*(1+ST.crit*(ST.cd-1))/buff;ST.pow=ST.dps*2+ST.hp*.4;return ST}
const cost={atk:n=>12*Math.pow(1.1,n),hp:n=>10*Math.pow(1.1,n),crit:n=>90*Math.pow(1.14,n),spd:n=>140*Math.pow(1.17,n)},TMAX={atk:1e9,hp:1e9,crit:110,spd:50};
const need=l=>22*Math.pow(1.135,l),mobHp=s=>30*Math.pow(1.18,s)*(1+.7*clamp((s-50)/25,0,1)),mobAtk=s=>4.2*Math.pow(1.156,s),quota=s=>Math.min(60,20+chOf(s)*5),BOSSWAIT=40,mobGold=s=>5*Math.pow(1.118,s),mobXp=s=>4*Math.pow(1.105,s),potCost=s=>Math.ceil(.6*Math.pow(1.11,s));

// ---- 싸움 ----
const G={h:{x:0,y:0,hp:1,f:0,at:0,cd:0,face:1,dead:0,roll:0,mv:null},mobs:[],fx:[],drops:[],fev:0,fire:0,full:0,num:[],shots:[],log:[],kill:0,sk:[2,6,10],buff:0,pot:0,rollcd:0,bossT:0,time:0,shake:0,spawn:0,warn:null,big:null,flash:0};
const log=(t,c)=>{G.log.push({t,c,a:7});if(G.log.length>4)G.log.shift()};
const num=(x,y,t,c,b)=>{if(G.num.length<34)G.num.push({x:x+(rnd()-.5)*12,y,t,c,b,a:.8})};
function goStage(s,auto){G.tw=null;S.stage=clamp(s,0,S.max);S.auto=auto;G.mobs=[];G.kill=0;G.shots=[];G.warn=null;G.spawn=0;G.h.hp=ST.hp;G.bossT=isBoss(S.stage)?45:0;G.title=2.2;dirty=1}
function spawn(){const s=S.stage,q=zone(chOf(s)),a=rnd()*6.283,boss=isBoss(s);
  if(boss){G.mobs.push({x:G.h.x+95,y:G.h.y-20,k:2,d:q.b_,c:chOf(s),hp:mobHp(s)*15,mx:mobHp(s)*15,atk:mobAtk(s)*2.1,f:0,at:0,cd:1,face:-1,boss:1,r:26,slam:4,v:26,hit:0});return}
  const k=pickK(),sh=rnd()<DROP.shiny,H=mobHp(s)*(sh?5:1),r=190+rnd()*140;
  G.mobs.push({x:G.h.x+Math.cos(a)*r,y:G.h.y+Math.sin(a)*r*.7,k,d:q.m[k],c:chOf(s),hp:H,mx:H,atk:mobAtk(s),f:rnd()*4,at:0,cd:rnd(),face:1,r:13,sh,v:20+rnd()*12,hit:0});if(sh)log('반짝이는 '+q.m[k].n+' 등장! 골드·드랍 10배','#ffe28a')}
function hurt(m,d,crit){if(m.hp<=0||!G.mobs.includes(m))return;if(m.boss||m.big)d*=ST.vb;m.hp-=d;m.hit=.13;const kx=m.x>=G.h.x?1:-1;m.kv=(m.kv||0)+kx*(m.boss?14:crit?130:70);if(!(G.stopcd>0)){G.stop=crit?.075:.035;G.stopcd=.13}if(crit)G.shake=Math.max(G.shake,.13);G.kick=kx*(crit?3:1);G.fx.push({t:'hit',x:m.x-kx*5,y:m.y-(m.boss?30:15),a:.14,m:.14,r:crit?17:10,c:crit?'#ffe28a':'#ffffff'});thud(crit);if(S.cls===0&&crit)m.stun=m.boss?.25:.9;if(S.cls===2)m.slow=2;num(m.x,m.y-(m.boss?62:32),fmt(d),crit?'#ffd45a':'#ffffff',crit);if(m.hp<=0)die(m)}
const hitDmg=(mul=1)=>{const c=rnd()<ST.crit;if(rnd()<ST.twin){mul*=2;num(G.h.x,G.h.y-58,'두 번!','#ffd45a')}return[ST.atk*mul*(c?ST.cd:1)*(.92+rnd()*.16),c]};
function roll(t){let r=rnd(),i=t.length-1;for(;i>0;i--){if(r<t[i])return i;r-=t[i]}return 0}
function mkItem(c,g,sl){const k=Object.keys(SLOTS);return{id:S.id++,s:sl||k[Math.floor(rnd()*6)],c,g,e:0}}
const value=i=>Math.ceil(mobGold(i.c*10+4)*[4,9,30,160,900,4000][i.g]);
// 무엇을 주웠는지 화면 왼쪽에 카드로 보여 줍니다
function got(ic,n,d,c){const e=$('loot');if(!e||S.cls<0)return;const b=document.createElement('div');b.style.setProperty('--c',c);b.innerHTML=`<img src="${ic}" alt=""><span><b></b><small></small></span>`;b.querySelector('b').textContent=n;b.querySelector('small').textContent=d;e.prepend(b);while(e.children.length>3)e.lastChild.remove();setTimeout(()=>b.remove(),4200)}
function gain(i,quiet){if(i.g<S.sell&&i.g<3&&ip(i)<=ip(S.eq[i.s])&&!canMove(i)){if(!dexAdd(i)){S.gold+=value(i);if(!quiet)got(icon(i.s,GC[i.g],i.c%10),itemName(i),'바로 팔아 골드 +'+fmt(value(i)),GC[i.g])}else if(!quiet)got(icon(i.s,GC[i.g],i.c%10),itemName(i),'장비 도감에 새로 등록',GC[i.g]);return}
  if(S.bag.length>=80){const j=S.bag.findIndex(b=>b.g<2);if(j<0){if(i.g<3){S.gold+=value(i);return}}else S.gold+=value(S.bag.splice(j,1)[0])}
  i.nw=1;S.bag.push(i);if(!quiet){const o=ip(S.eq[i.s]),u=ip(i)/Math.max(.01,o);got(icon(i.s,GC[i.g],i.c%10),itemName(i),!o?'빈칸에 입을 수 있어요':u>1.001?'지금 것보다 '+(u>9?'훨씬':Math.round((u-1)*100)+'%')+' 셈':'가방에 넣었어요',GC[i.g])}if(!quiet&&i.g>=2)fall(GC[i.g],i.s,i.g,()=>{log(itemName(i)+' 획득',GC[i.g]);if(i.g>=3)news('item',itemName(i)+' 획득!');if(i.g>=3)big(itemName(i),i.g===5?'유일! 이 땅에 하나뿐인 이름':i.g===4?'전설 장비 획득!':'영웅 장비 획득',GC[i.g],icon(i.s,GC[i.g],i.c%10),i.g)})}
function gainMask(id,quiet){const nw=own('card',id),m=CARD[id];if(nw&&m.g>=3)news('card',GR[m.g]+' '+m.n+' 카드 획득!');if(!quiet)fall(GC[m.g],'prot',nw?Math.max(3,m.g):1,()=>nw?big(m.n+' 카드',GR[m.g]+' 변신 카드 첫 획득!',GC[m.g],portrait(m.c+''+m.k,m.m,m.k===2),Math.max(3,m.g)):log(m.n+' 카드 +1',GC[m.g]))}
const SK=[['w','h','g'],['a','b','n']],pickK=()=>{const h=S.hunt;return h<0?(rnd()<.5?0:1):rnd()<.8?h:1-h};
function loot(c,k,mult,quiet,st=S.stage){const B=k===2,T=x=>B?1:trait(st,x);if(!B)mult*=ST.drop;const add=(key,p,n,col)=>{if(rnd()<p){S[key]++;if(!quiet)got(icon(key==='star'?'star':key==='prot'?'prot':'pouch'),n+' +1',ITEM[key]?ITEM[key][1]:'',col)}};
  if(rnd()<(B?DROP.bossItem:DROP.item*mult*T('item')))gain(mkItem(c,roll(B?DROP.bossGrade:DROP.grade),B?null:pick(SK[k])),quiet);
  for(const key of B?['ws','as']:[scKey(c)]){const p=B?DROP.bossScroll:scRate(c,k)*mult*T('sc');if(!p)continue;S.mc[key]+=p;if(rnd()>=p&&S.mc[key]<3)continue;S.mc[key]=0;S[key]++;if(!quiet)fall(scCol[key],'scroll',key==='ws'?4:3,()=>big(scName[key]+'!',key==='ws'?'검을 지를 한 장이 생겼어요':'갑옷을 지를 한 장이 생겼어요',scCol[key],icon('scroll',scCol[key]),3))}
  if(rnd()<(B?DROP.bossStar:DROP.star*mult*T('star'))){S.star++;if(!quiet)fall('#ffe28a','scroll',2,()=>big('별빛 주문서','한 번에 최대 +3','#ffe28a',icon('scroll'),2))}
  if(!B)bookDrop(c,k,mult*T('mask'),quiet);
  add('prot',B?DROP.bossProt:DROP.prot*mult*T('star'),'수호 부적','#7bf3d2');
  if(rnd()<(B?DROP.bossUniq:k===0?DROP.uniq*mult*T('famed'):0))gain(mkItem(c,5,'w'),quiet);add('pouch',B?DROP.bossPouch:DROP.pouch*mult*T('pouch'),'인형 주머니','#f5a8c4');if(B)S.bp+=1;
  if(rnd()<cardRate(c,k)*(B?1:mult*T('mask')))gainMask(c%10+'-'+k,quiet)}
function addXp(x){S.xp+=x;let up=0;while(S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;up++}if(up){for(const f of FORMS)if(S.lv>=f.lv&&S.lv-up<f.lv){if(!S.mask||maskInfo(S.mask).atk<f.atk)S.mask='L'+f.fm;calc();news('card','레벨 '+f.lv+' 변신: '+maskInfo('L'+f.fm).n);big(maskInfo('L'+f.fm).n,`레벨 ${f.lv} 변신! 공격 +${Math.round(f.atk*100)}% 속도 +${Math.round(f.spd*100)}%`,FORM[f.fm].a,formPic(f.fm),4)}calc();G.h.hp=ST.hp;G.fx.push({t:'up',x:G.h.x,y:G.h.y,a:1,m:1});log('레벨 '+S.lv+'!','#7bf3d2');dirty=1}}
function die(m){if(m.tow){G.mobs=[];G.stop=.14;twWin();return}if(ST.heal)G.h.hp=Math.min(ST.hp,G.h.hp+ST.hp*ST.heal);if(ST.boom&&!G.bm&&rnd()<ST.boom){G.bm=1;G.fx.push({t:'boom',x:m.x,y:m.y-8,a:.35,m:.35,r:44,c:'#ff9a3a'});for(const o of[...G.mobs])if(o!==m&&o.hp>0&&dist(o,m)<48)hurt(o,ST.atk*1.5,0);G.bm=0}const s=S.stage,c=chOf(s),mu=m.sh?10:1,g=mobGold(s)*(m.boss?18:m.big?60:mu)*ST.gold*(G.fire>0?2:1)*trait(s,'gold');G.at={x:m.x,y:m.y};if(G.fire<=0)G.fev=Math.min(60,G.fev+1);S.gold+=g;S.kills++;num(m.x,m.y-14,'+'+fmt(g),'#f0cf6a');addXp(ST.xp*mobXp(s)*trait(s,'xp')*(m.boss?14:m.big?40:m.sh?5:1));if(!m.big)loot(c,m.boss?2:m.k,mu);if(!m.boss&&!m.big)gemDrop(s,mu);
  for(let i=0;i<(m.boss?26:8);i++)G.fx.push({t:'p',x:m.x,y:m.y-10,vx:(rnd()-.5)*90,vy:-rnd()*80,a:.6,m:.6,c:rnd()<.5?m.d.o.c:'#f0cf6a'});snd(m.boss?90:170,.09,'triangle');
  G.kill++;G.recent=(G.recent||0)+1;
  if(rnd()<1/30000){const j=mobGold(s)*ST.gold*700;S.gold+=j;big('황금 대박!','골드 +'+fmt(j)+' (사냥 약 30분치)','#f0cf6a','i_gold.webp',4)}
  if(m.boss){G.shake=.5;G.stop=.16;G.slow=.6;G.warn=null}else if(m.sh)G.stop=.09
  if(m.big){wbDie(m);dirty=1;return}
  if(m.boss||G.kill>=quota(s)&&!G.mobs.some(x=>x.big)){if(s>=S.max){S.tl[s]=[Math.round(S.pt),S.lv,S.eq.w?S.eq.w.g:0,S.eq.w?S.eq.w.e:0];S.max=s+1;S.best=s+1;log(stName(s)+' 돌파!','#7bf3d2');if(m.boss){S.ws++;S.as++;S.prot++;if(c%5===4)S.star++;S.pouch++;S.bp+=10;const i=mkItem(c,c<2?1:2,'w');S.bag.push(i);if(c>0)news('boss',zone(c).n+' 정복! ('+zone(c).b_.n+')');big(zone(c).n+' 정복!',(c%5===4?'별빛 1 · ':'')+'무기·갑옷 주문서 1 · '+itemName(i),'#7bf3d2',icon('w',GC[2],c%10),3)}const ca=chestAt(s);if(ca){S[ca[0]]+=ca[1];log(stName(s)+' 상자: '+RN[ca[0]]+' '+ca[1],'#ffe28a')}const gf=GIFT[s];if(gf){gf[1]();log('선물: '+gf[0],'#ffe28a')}}
    if(m.boss&&G.bossT>=30&&!S.perf[c]){S.perf[c]=1;S.shard+=15;log('완벽 격파! 파편 +15','#ffe28a')}
    if(S.auto)goStage(s+1,true);else{const h=G.h.hp;G.kill=0;if(m.boss){G.bossT=45;G.spawn=BOSSWAIT;log('보스는 '+BOSSWAIT+'초 뒤에 다시 나옵니다')}G.h.hp=h}dirty=1}}
// 권장 전투력: 일반은 두 번에 한 마리, 보스는 30초 안에 잡는 힘
const REC=s=>isBoss(s)?{d:mobHp(s)*15/30,h:mobAtk(s)*2.1*16}:{d:mobHp(s)/1.6,h:mobAtk(s)*26},recPow=s=>{const n=REC(s);return n.d*2+n.h*.4};
function fail(why){const s=S.stage;S.wall=ST.dps*Math.sqrt(ST.hp);S.max=Math.max(S.max,s);log(why,'#ff8a78');goStage(Math.max(0,s-1-(isBoss(s-1)?1:0)),false);
  G.tip=ST.hp<mobAtk(s)*60?'체력 수련이나 갑옷 강화가 먼저예요':'무기 강화나 공격 수련이 먼저예요'}
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.5);
function blaze(auto){if(G.fev<60||S.cls<0)return;G.fev=0;G.full=0;G.fire=auto?8:14;calc();G.shake=.3;G.fx.push({t:'boom',x:G.h.x,y:G.h.y-8,a:.6,m:.6,r:110,c:'#7bf3d2'});for(const m of[...G.mobs])if(dist(m,G.h)<120)hurt(m,ST.atk*4,true);tune([392,523,659,784])}
function dodge(){if(G.rollcd>0||G.h.dead>0)return;G.rollcd=4;G.h.roll=.45;snd(420,.08,'sine')}
function step(dt){if(S.cls<0)return;S.pt+=dt;const h=G.h;G.time+=dt;if(G.fev>=60&&(G.full+=dt)>15)blaze(true);for(const k of['stopcd','fire','buff','pot','rollcd','shake','title','flash'])G[k]=Math.max(0,(G[k]||0)-dt);
  G.ct=(G.ct||0)-dt;if(G.ct<=0){G.ct=.4;calc();if(S.aw&&(G.awt=(G.awt||0)+1)%20===0){const n=wearBest();if(n)log('더 좋은 장비 '+n+'개로 갈아입었어요','#7bf3d2')}}
  G.rt=(G.rt||0)+dt;if(G.rt>=20){S.kps=S.kps?S.kps*.6+.4*G.recent/G.rt:(G.recent||0)/G.rt;G.rt=0;G.recent=0}
  for(const n of G.num){n.a-=dt;n.y-=26*dt}G.num=G.num.filter(n=>n.a>0);for(const l of G.log)l.a-=dt;G.log=G.log.filter(l=>l.a>0);
  for(const d of G.drops){d.t-=dt;if(d.t<.35){d.x+=(h.x-d.x)*dt*9;d.y+=(h.y-d.y)*dt*9}if(d.t<=0)d.cb()}G.drops=G.drops.filter(d=>d.t>0);
  for(const p of G.fx){p.a-=dt;if(p.t==='p'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt}}G.fx=G.fx.filter(p=>p.a>0);
  if(h.dead>0){h.dead-=dt;if(h.dead<=0){if(G.tw){twEnd('탑에서 쓰러졌어요. 더 강해져서 다시 올라요');return}xpLoss();fail('쓰러졌어요. 한 칸 뒤에서 힘을 모읍니다')}return}
  if(!G.tw&&!S.auto&&S.wall&&S.stage<S.max&&ST.dps*Math.sqrt(ST.hp)>S.wall*1.22&&G.kill>=3){S.wall=0;log('강해졌으니 다시 도전!','#7bf3d2');goStage(S.stage+1,true)}
  h.hp=Math.min(ST.hp,h.hp+ST.hp*.006*dt);
  if(h.hp<ST.hp*.45&&G.pot<=0){if(S.pot<1&&S.autoPot){const n=Math.min(50,Math.floor(S.gold/potCost(S.stage)));S.pot+=n;S.gold-=n*potCost(S.stage)}if(S.pot>0){S.pot--;G.pot=2.6;h.hp=Math.min(ST.hp,h.hp+ST.hp*.3);num(h.x,h.y-44,'물약','#ff9a8a');snd(520,.05,'sine')}}
  if(G.tw)twStep(dt);else wbStep(dt);G.spawn-=dt;const B=!G.tw&&isBoss(S.stage);if(!G.tw&&G.spawn<=0&&G.mobs.length<(B?1:18)){spawn();G.spawn=B?1.5:.45}
  if(B&&G.mobs.length){G.bossT-=dt;if(G.bossT<=0){fail('시간이 다 됐어요. 더 강해져서 다시!');return}}
  let tg=null,best=1e9;for(const m of G.mobs){const d=dist(m,h);if(d<best){best=d;tg=m}}
  const c=CLS[S.cls],reach=c.range+(tg&&tg.boss?14:0);h.at=Math.max(0,h.at-dt);h.cd-=dt;h.roll=Math.max(0,h.roll-dt);h.moving=0;
  const go=(x,y,v)=>{const a=x-h.x,b=y-h.y,d=Math.hypot(a,b)||1;if(d<3)return 1;h.x+=a/d*Math.min(d,v*dt);h.y+=b/d*Math.min(d,v*dt)*.8;if(Math.abs(a)>2)h.face=a>0?1:-1;h.moving=1};
  if(h.roll>0){h.x+=h.face*-150*dt;h.moving=1}else if(h.mv){if(go(h.mv.x,h.mv.y,95)||(h.mv.t-=dt)<0)h.mv=null}
  else if(tg&&best>reach){if(h.at<=0)go(tg.x,tg.y,112)}
  if(tg&&best<=reach&&h.cd<=0&&h.roll<=0&&!h.mv){h.cd=1/ST.spd;h.at=Math.min(.34,.8/ST.spd);h.atm=h.at;h.face=tg.x>h.x?1:-1;
    if(S.cls===0){const l=G.mobs.filter(m=>dist(m,h)<reach+8).slice(0,2);G.pend={t:h.at*.5,l}}else{G.shots.push({x:h.x+h.face*14,y:h.y-13,tg,cls:S.cls,d:h.at*.5});if(S.cls===1&&(G.nth=(G.nth||0)+1)%5===0)for(const m of G.mobs.filter(m=>m!==tg&&dist(m,h)<reach+20).slice(0,2).concat(tg).slice(0,2))G.shots.push({x:h.x+h.face*14,y:h.y-22,tg:m,cls:1,d:h.at*.7})}}
  if(G.pend){G.pend.t-=dt;if(G.pend.t<=0){for(const m of G.pend.l){const[d,k]=hitDmg();hurt(m,d,k)}G.pend=null;snd(240,.03,'square')}}
  for(const s of G.shots){if(s.d>0){s.d-=dt;continue}const a=s.tg.x-s.x,b=s.tg.y-16-s.y,d=Math.hypot(a,b)||1,v=(s.cls===1?330:230)*dt;s.an=Math.atan2(b,a);if(d<=v){s.x=1e9;const[q,k]=hitDmg();hurt(s.tg,q,k);if(s.cls===2){G.fx.push({t:'boom',x:s.tg.x,y:s.tg.y-10,a:.25,m:.25,r:20,c:'#ffb35a'});for(const m of G.mobs)if(m!==s.tg&&dist(m,s.tg)<34)hurt(m,q*.55,0)}}else{s.x+=a/d*v;s.y+=b/d*v}}G.shots=G.shots.filter(s=>s.x<1e8);
  // 기술 3개
  [[4,6],[15,20],[30,14]].forEach(([lv,cd],i)=>{G.sk[i]-=dt;if(S.lv<lv||G.sk[i]>0||!tg||best>reach+30)return;G.sk[i]=cd;num(h.x,h.y-50,c.sk[i],'#7bf3d2',1);snd(330+i*110,.12,'sawtooth');
    if(i===1){G.buff=8;calc();G.fx.push({t:'up',x:h.x,y:h.y,a:.7,m:.7})}
    else{const p=S.cls===0?h:tg,R=i?64:46;G.fx.push({t:'boom',x:p.x,y:p.y-8,a:.45,m:.45,r:R,c:['#ffe28a','#f5a8c4','#a894ff'][S.cls]});if(i)G.shake=.18;for(const m of[...G.mobs])if(dist(m,p)<R){const[d,k]=hitDmg(i?6:2.4);hurt(m,d,k)}}});
  for(const m of G.mobs){if(m.hp<=0)continue;m.hit=Math.max(0,m.hit-dt);m.f+=dt*7;if(m.kv){m.x+=m.kv*dt;m.kv*=Math.max(0,1-9*dt)}m.slow=Math.max(0,(m.slow||0)-dt);if((m.stun=Math.max(0,(m.stun||0)-dt))>0)continue;m.at=Math.max(0,m.at-dt);m.cd-=dt;const d=dist(m,h);m.face=h.x>m.x?1:-1;
    if(d>m.r+14&&!m.boss&&!m.ag){if(d<125||m.hp<m.mx)m.ag=1;m.wt=(m.wt||0)-dt;if(m.wt<=0){m.wt=1.5+rnd()*2.5;const a=rnd()*6.283;m.wx=rnd()<.45?0:Math.cos(a);m.wy=Math.sin(a)}m.mv=m.wx?1:0;if(m.wx){m.x+=m.wx*13*dt;m.y+=m.wy*9*dt;m.face=m.wx>0?1:-1}else m.face=m.lf||1;m.lf=m.face}else if(d>m.r+14){if(m.at<=0){m.x+=(h.x-m.x)/d*m.v*(m.slow?.55:1)*dt;m.y+=(h.y-m.y)/d*m.v*(m.slow?.55:1)*dt;m.mv=1}}else{m.mv=0;if(m.cd<=0){m.cd=m.boss?1.5:1.7;m.at=.4;if(h.roll<=0){h.hp-=m.atk*(.85+rnd()*.3)*ST.def;h.ht=.12}}}
    if(m.boss&&(m.slam-=dt)<=0){m.slam=6.5;G.warn={x:h.x,y:h.y,t:1.2,atk:m.atk*4.5,auto:rnd()<.35}}}
  for(let i=0;i<G.mobs.length;i++)for(let j=i+1;j<G.mobs.length;j++){const a=G.mobs[i],b=G.mobs[j],d=dist(a,b);if(d<17){const s=(17-d)*2*dt,x=a.x>=b.x?1:-1,y=a.y>=b.y?1:-1;a.x+=x*s;b.x-=x*s;a.y+=y*s;b.y-=y*s}}
  G.mobs=G.mobs.filter(m=>m.hp>0&&dist(m,h)<560);h.ht=Math.max(0,(h.ht||0)-dt);
  if(S.doll){const d=G.dl||(G.dl={x:h.x-20,y:h.y,cd:2}),gx=h.x-h.face*22,gy=h.y+5;d.x+=(gx-d.x)*Math.min(1,dt*4);d.y+=(gy-d.y)*Math.min(1,dt*4);d.cd-=dt;if(d.cd<=0&&tg&&tg.hp>0&&best<130){d.cd=3;d.hop=.3;G.fx.push({t:'zap',x:d.x,y:d.y-16,x2:tg.x,y2:tg.y-14,a:.22,m:.22,c:GC[DOLL[S.doll].g]});hurt(tg,ST.atk*DHIT[DOLL[S.doll].g],false)}d.hop=Math.max(0,(d.hop||0)-dt)}
  if(G.warn){G.warn.t-=dt;if(G.warn.auto&&G.warn.t<.3)dodge();if(G.warn.t<=0){const w=G.warn;G.warn=null;G.shake=.3;G.fx.push({t:'boom',x:w.x,y:w.y,a:.35,m:.35,r:32,c:'#ff6a4a'});snd(70,.2,'square');if(dist(w,h)<34&&h.roll<=0){h.hp-=w.atk*ST.def;num(h.x,h.y-40,'-'+fmt(w.atk),'#ff6a5a',1)}else num(h.x,h.y-44,'피했다!','#7bf3d2',1)}}
  if(h.hp<=0){h.hp=0;h.dead=2;G.mobs.forEach(m=>m.at=0);snd(110,.4,'sawtooth')}
}
// ---- 자리 비운 동안 ----
function offline(sec){sec=Math.min(sec,43200);const s=isBoss(S.stage)?Math.max(0,S.stage-1):S.stage,n=Math.floor(sec*Math.min(2,S.kps||.4)*.6),b={ws:S.ws,as:S.as,star:S.star,prot:S.prot,pouch:S.pouch,g:S.gold,lv:S.lv,bag:S.bag.length};if(n<5)return null;
  const got=[],mk={...S.masks},id0=S.id;S.gold+=mobGold(s)*n*ST.gold*trait(s,'gold');for(let i=0;i<n;i++)loot(chOf(s),pickK(),1,true,s);let x=ST.xp*mobXp(s)*n*trait(s,'xp');S.xp+=x;while(S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++}
  got.push(['골드',fmt(S.gold-b.g)],['잡은 몬스터',fmt(n)+'마리']);if(S.lv>b.lv)got.push(['레벨','+'+(S.lv-b.lv)]);for(const[k,t]of[['ws','무기 벼림 주문서'],['as','갑옷 벼림 주문서'],['star','별빛 주문서'],['prot','수호 부적'],['pouch','인형 주머니']])if(S[k]>b[k])got.push([t,'+'+(S[k]-b[k])]);
  S.bag.filter(i=>i.id>=id0&&i.g>=2).sort((a,b)=>b.g-a.g).slice(0,5).forEach(i=>got.push([itemName(i),'획득']));for(const k in S.masks)if(S.masks[k]>(mk[k]||0))got.push([CARD[k].n+' 카드','+'+(S.masks[k]-(mk[k]||0))]);calc();return{sec,got}}
// ---- 벼림 ----
function forge(slot,kind,prot){const i=S.eq[slot],key=kind==='star'?'star':slot==='w'?'ws':'as';if(!i||S[key]<1)return null;const p=rateOf(i.e,slot);prot=prot&&S.prot>0&&p<1;S[key]--;qadd(slot==='w'?'fw':'fa');if(p<1)qadd('risk');if(prot)S.prot--;
  if(rnd()<p){const z=safeOf(slot),up=kind==='star'?(i.e<z-3?1+Math.floor(rnd()*3):i.e<z?1+Math.floor(rnd()*2):1):1;i.e+=up;if(i.e>=7)news('up',itemName(i)+' 성공!');return{ok:1,up,i}}
  if(rnd()<keepOf(i.e,slot)/(1-p)){if(prot)S.prot++;return{ok:0,same:1,i}}if(prot)return{ok:0,kept:1,i};delete S.eq[slot];if(i.e>=6)news('boom',itemName(i)+' 증발…');const sh=Math.max(3,Math.round((i.e-2)*(1+i.g)*1.5));S.shard+=sh;return{ok:0,i,sh}}
// 주문서 상점: 값은 가장 높이 간 칸의 사냥 수입을 따라갑니다
const SCROLL={ws:300,as:150},scrollCost=k=>Math.ceil(mobGold(S.max)*SCROLL[k]),killsMin=()=>Math.max(8,(S.kps||.4)*60);
function buyScroll(k){const c=scrollCost(k);if(S.gold<c)return false;S.gold-=c;S[k]++;qadd('buy');return true}
// 강화 옮기기: 새 장비가 헌 장비의 강화를 한 단계 낮춰 이어받고, 헌 장비는 사라집니다
const moveE=i=>{const o=S.eq[i.s];return o?Math.max(i.e,o.e-1):i.e},moveCost=i=>Math.ceil(mobGold(S.max)*60*Math.max(1,moveE(i))),canMove=i=>S.eq[i.s]&&S.eq[i.s].g<5&&moveE(i)>i.e&&ip({...i,e:moveE(i)})>ip(S.eq[i.s])*1.0001;
function moveWear(id){const k=S.bag.findIndex(i=>i.id==id),i=S.bag[k];if(!i||!canMove(i)||S.gold<moveCost(i))return false;S.gold-=moveCost(i);i.e=moveE(i);S.bag.splice(k,1);S.eq[i.s]=i;calc();return true}
function wearBest(){let ch=0;for(const s in SLOTS){let b=S.eq[s],bi=-1;S.bag.forEach((i,k)=>{if(i.s===s&&ip(i)>ip(b)*1.0001){b=i;bi=k}});if(bi>=0){const o=S.eq[s];S.eq[s]=b;S.bag.splice(bi,1);if(o)S.bag.push(o);ch++}}calc();return ch}
function train(k,n){let c=0;while(c<n&&S.tr[k]<TMAX[k]){const p=cost[k](S.tr[k]);if(S.gold<p)break;S.gold-=p;S.tr[k]++;c++}if(c)calc();return c}
// ---- 소리 ----
let ac;function snd(f,d,t){if(!S.snd||!ac||ac.state!=='running'||document.hidden)return;const o=ac.createOscillator(),g=ac.createGain();o.type=t||'square';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*.6,ac.currentTime+d);g.gain.setValueAtTime(.035,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0005,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
let nb;function thud(c){if(!S.snd||!ac||ac.state!=='running'||document.hidden)return;if(!nb){nb=ac.createBuffer(1,4000,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<4000;i++)d[i]=(rnd()*2-1)*(1-i/4000)**2}const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();b.buffer=nb;b.playbackRate.value=.8+rnd()*.4;f.type='lowpass';f.frequency.value=c?2600:1300;g.gain.value=c?.16:.08;b.connect(f).connect(g).connect(ac.destination);b.start();snd((c?150:110)*(.9+rnd()*.2),c?.14:.08,'sine')}
const tune=a=>a.forEach((f,i)=>setTimeout(()=>snd(f,.22,'triangle'),i*110));
let dirty=1;
function big(n,sub,c,ic,g){G.big=1;const e=$('big');if(!e)return;e.style.setProperty('--c',c);e.innerHTML=`<i></i>${ic?`<img src="${ic}" alt="">`:''}<b></b><span></span>`;e.querySelector('b').textContent=n;e.querySelector('span').textContent=sub;if(g>=4){for(let n=0;n<44;n++){const p=document.createElement('u');p.style.cssText=`left:${rnd()*100}%;--d:${rnd()*1.4}s;--r:${rnd()*720-360}deg;background:${['#f0cf6a','#7bf3d2','#ffffff','#f08ab0'][n%4]}`;e.append(p)}setTimeout(()=>tune([523,659,784,1047,1319,1568,2093]),520)}e.className=g>=4?'on huge':'on';tune(g>=3?[523,659,784,1047]:[523,784]);clearTimeout(big.t);big.t=setTimeout(()=>e.className='',g>=4?5200:2300)}
