// 직업 셋: 기술, 진화, 기술 나무, 추천 찍기. 숫자는 여기서 고친다
export const CLS={
 hunter:{n:'밤사냥꾼',t:'멀리서 쏘고, 맞기 전에 비킨다',w:'활',life:100,lpl:3,vit:3,red:0,start:'fan',hard:'쉬움',d:'화살 비와 번개로 먼 곳부터 쓸어버립니다. 몸은 약하지만 가장 넓은 곳을 맡습니다.'},
 north:{n:'북방의 광전사',t:'무리 한가운데가 제자리다',w:'도끼·망치',life:165,lpl:5,vit:4.5,red:14,start:'cleave',hard:'보통',d:'도끼를 휘둘러 둘레를 통째로 벱니다. 맞으면서 싸우는 직업이라 몸이 가장 튼튼합니다.'},
 bone:{n:'뼈의 주술사',t:'죽은 것은 모두 내 편이다',w:'지팡이·낫',life:92,lpl:2.5,vit:2.5,red:0,start:'teeth',hard:'어려움',d:'해골을 일으켜 앞에 세우고, 시체를 터뜨리고, 저주를 겁니다. 시체가 쌓일수록 강해집니다.'}};
const a=(l,L)=>L[l-1];
export const SK={ // c 직업, 레벨 1~5, 진화는 ev
 fan:{c:'hunter',n:'부채 사격',i:8,el:'phys',ev:'storm',need:'tip',d:l=>`화살 ${a(l,[5,6,7,9,11])}발을 부채꼴로 쏩니다`},
 bolt:{c:'hunter',n:'번개 화살',i:7,el:'light',ev:'dragon',need:'crit',d:l=>`한 줄을 꿰뚫는 번개, ${a(l,[3,4,5,7,9])}마리에게 더 튑니다`},
 fire:{c:'hunter',n:'폭발 화살',i:34,el:'fire',ev:'meteor',need:'area',d:l=>`맞은 자리가 터집니다 (넓이 ${a(l,[112,126,140,156,174])})`},
 ice:{c:'hunter',n:'서리 화살',i:24,el:'cold',ev:'tomb',need:'regen',d:l=>`둘레를 얼려 ${a(l,[.6,.7,.8,.9,1])}초 멈추게 합니다`},
 sky:{c:'hunter',n:'벼락',i:36,el:'light',ev:'wrath',need:'haste',d:l=>`하늘에서 벼락 ${a(l,[3,4,5,7,8])}줄기가 떨어집니다`},
 seek:{c:'hunter',n:'쫓는 화살',i:23,el:'phys',ev:'ghost',need:'speed',d:l=>`알아서 적을 쫓는 화살 ${a(l,[2,3,3,4,5])}발`},
 orb:{c:'hunter',n:'얼음 구슬',i:42,el:'cold',ev:'blizz',need:'soul',d:l=>`천천히 굴러가며 얼음 조각을 1초에 ${a(l,[8,9,10,11,12])}개씩 흩뿌립니다`},
 spear:{c:'hunter',n:'번개 창',i:35,el:'light',ev:'fury',need:'luck',d:l=>`맞은 자리에서 번개 ${a(l,[7,9,11,14,18])}줄기가 둘레로 튑니다`},
 cleave:{c:'north',n:'휩쓸기',i:32,el:'phys',ev:'reap',need:'tip',d:l=>`앞을 크게 벱니다. 한 번에 ${a(l,[1,1,2,2,3])}번`},
 whirl:{c:'north',n:'회오리 도끼',i:46,el:'phys',ev:'tempest',need:'speed',d:l=>`${a(l,[1.4,1.6,1.8,2.1,2.4])}초 동안 돌며 닿는 것을 모두 벱니다`},
 throw:{c:'north',n:'도끼 던지기',i:33,el:'phys',ev:'axes',need:'haste',d:l=>`꿰뚫고 돌아오는 도끼 ${a(l,[1,2,2,3,4])}자루`},
 slam:{c:'north',n:'땅 가르기',i:39,el:'fire',ev:'chasm',need:'area',d:l=>`땅이 ${a(l,[1,1,2,2,3])}줄로 갈라지며 불이 솟습니다`},
 cry:{c:'north',n:'전투 함성',i:10,el:'phys',ev:'terror',need:'regen',d:l=>`둘레를 ${a(l,[.7,.8,.9,1,1.2])}초 굳히고, 5초 동안 내 피해 +${a(l,[12,15,18,21,25])}%`},
 stomp:{c:'north',n:'서리 발구름',i:14,el:'cold',ev:'glacier',need:'soul',d:l=>`발밑부터 얼어붙습니다 (넓이 ${a(l,[165,182,200,220,245])})`},
 ring:{c:'north',n:'불의 고리',i:18,el:'fire',ev:'volcano',need:'luck',d:l=>`불덩이 ${a(l,[7,8,10,12,14])}개가 둥글게 퍼집니다`},
 hammer:{c:'north',n:'조상의 망치',i:31,el:'light',ev:'judge',need:'crit',d:l=>`소용돌이치며 멀어지는 망치 ${a(l,[1,2,2,3,4])}개`},
 teeth:{c:'bone',n:'뼈 이빨',i:40,el:'mag',ev:'maw',need:'tip',d:l=>`바닥을 물어뜯는 이빨 ${a(l,[6,7,9,11,14])}개`},
 bspear:{c:'bone',n:'뼈 창',i:41,el:'mag',ev:'spine',need:'crit',d:l=>`모두 꿰뚫는 창 ${a(l,[1,1,2,2,3])}자루`},
 corpse:{c:'bone',n:'시체 폭발',i:45,el:'fire',ev:'chain',need:'area',d:l=>`시체 ${a(l,[2,3,3,4,5])}구가 터집니다. 센 놈의 시체일수록 셉니다`},
 army:{c:'bone',n:'해골 병사',i:12,el:'phys',ev:'guard',need:'regen',d:l=>`곁에서 싸우는 해골 ${a(l,[3,4,5,6,7])}명`},
 plague:{c:'bone',n:'독 고리',i:38,el:'mag',ev:'black',need:'soul',d:l=>`독이 둥글게 퍼져 ${a(l,[3,3.3,3.6,4,4.5])}초 동안 썩게 합니다`},
 curse:{c:'bone',n:'약해지는 저주',i:6,el:'mag',ev:'doom',need:'luck',d:l=>`저주받은 적은 피해를 ${a(l,[22,27,32,37,45])}% 더 받습니다`},
 armor:{c:'bone',n:'뼈 갑옷',i:4,el:'mag',ev:'prison',need:'haste',d:l=>`도는 뼈가 생명의 ${a(l,[11,13,15,18,21])}%만큼 대신 맞고, 닿는 적을 벱니다`},
 wisp:{c:'bone',n:'원혼',i:29,el:'cold',ev:'horde',need:'speed',d:l=>`적을 쫓는 푸른 원혼 ${a(l,[1,2,2,3,4])}마리`}};
export const EV={
 storm:{n:'폭풍 사격',i:8,t:'1초에 열네 발, 멈추지 않고 쏟아집니다'},dragon:{n:'세 갈래 뇌룡',i:7,t:'번개가 세 줄기로 갈라져 화면 끝까지 꿰뚫습니다'},meteor:{n:'별똥별',i:37,t:'하늘에서 불덩이 셋이 떨어지고, 그 자리가 불탑니다'},tomb:{n:'얼음 무덤',i:40,t:'크게 얼리고, 언 적이 죽으면 깨지며 옆까지 벱니다'},wrath:{n:'천벌',i:39,t:'벼락 열여섯 줄기가 연달아 내리꽂힙니다'},ghost:{n:'망령 화살',i:45,t:'적을 뚫고 지나가 네 번 더 쫓아갑니다'},blizz:{n:'눈보라 심장',i:18,t:'구슬 두 개가 함께 구르고, 끝날 때 크게 터지며 얼립니다'},fury:{n:'폭풍을 부르는 창',i:3,t:'번개가 튄 곳에서 번개가 또 튑니다'},
 reap:{n:'피바람',i:32,t:'온 둘레를 쉬지 않고 베고, 벨 때마다 생명을 빨아들입니다'},tempest:{n:'멈추지 않는 폭풍',i:26,t:'회오리가 끝나지 않고, 둘레의 적을 빨아들입니다'},axes:{n:'도끼 폭풍',i:44,t:'도끼 여섯 자루가 사방으로 날아갔다 돌아옵니다'},chasm:{n:'갈라진 세상',i:39,t:'땅이 여섯 갈래로 갈라지고, 갈라진 자리가 불탑니다'},terror:{n:'왕의 포효',i:29,t:'포효가 적을 밀쳐 내며 피해까지 줍니다'},glacier:{n:'빙하의 걸음',i:24,t:'화면 가득 얼어붙고, 언 적이 죽으면 깨집니다'},volcano:{n:'화산의 심장',i:37,t:'불덩이가 두 겹으로 퍼지고 하늘에서도 떨어집니다'},judge:{n:'조상들의 심판',i:15,t:'망치 여섯 개가 소용돌이치며 쉴 새 없이 돕니다'},
 maw:{n:'땅 밑의 입',i:35,t:'사방으로 이빨 스물네 개가 솟아오릅니다'},spine:{n:'용의 등뼈',i:41,t:'굵은 창 다섯 자루가 화면 끝까지 꿰뚫습니다'},chain:{n:'이어지는 죽음',i:27,t:'터진 시체에 죽은 적이 절반 확률로 또 터집니다'},guard:{n:'죽은 왕의 근위대',i:12,t:'해골이 갑옷 입은 기사로 바뀝니다. 더 크고 훨씬 셉니다'},black:{n:'검은 역병',i:38,t:'독이 훨씬 세지고, 독에 죽은 적 둘 중 하나가 독을 다시 퍼뜨립니다'},doom:{n:'늙음의 저주',i:6,t:'저주받은 적이 느려지고, 잡을 때마다 생명을 돌려줍니다'},prison:{n:'뼈 폭풍',i:26,t:'뼈가 넓게 휘몰아치며 둘레를 갈아 버립니다'},horde:{n:'원혼의 무리',i:29,t:'원혼 일곱이 적을 뚫고 다니며 계속 쫓습니다'}};
const T=(l,c)=>c=='north'?`피해 +${l*10}%, 밀치는 힘 +${l*12}%`:`피해 +${l*10}%, 관통 +${(l+1)>>1}`;
export const PA={
 tip:{n:'날카로운 날',i:5,d:T},crit:{n:'급소 보기',i:16,d:l=>`치명타 확률 +${l*6}%`},area:{n:'화약 주머니',i:45,d:l=>`모든 범위 +${l*10}%`},regen:{n:'강인함',i:11,d:l=>`생명 +${l*12}%, 1초에 생명 ${(l*.8).toFixed(1)} 회복`},haste:{n:'날랜 손',i:17,d:l=>`기술이 ${l*6}% 더 자주 나갑니다`},speed:{n:'바람걸음',i:9,d:l=>`걸음 +${l*5}%, 줍는 거리 +${l*25}%`},soul:{n:'영혼 사슬',i:43,d:l=>`힘의 구슬이 ${l*14}% 빨리 차고, 처치할 때 생명 +${(l*.3).toFixed(1)}`},luck:{n:'까마귀의 눈',i:20,d:l=>`좋은 물건 찾을 확률 +${l*14}%, 치명타 피해 +${l*10}%`}};
// 기술 나무: [기술, 줄(0~2), 칸(0~4), 배우는 레벨, 먼저 찍을 것]. 줄마다 위에서 아래로 깊어진다
export const TL=[1,6,12,18,24];
export const TREE={
 hunter:{tabs:['활','번개와 얼음','몸과 눈'],n:[['fan',0,0],['fire',0,1,'fan'],['seek',0,2,'fan'],['rapid',0,4,'seek'],['bolt',1,0],['ice',1,1],['spear',1,2,'bolt'],['orb',1,3,'ice'],['sky',1,4,'spear'],['aim',2,0],['dodge',2,1],['pierce',2,3,'aim']]},
 north:{tabs:['무기','땅과 불','함성과 몸'],n:[['cleave',0,0],['throw',0,1,'cleave'],['whirl',0,2,'cleave'],['hammer',0,4,'whirl'],['stomp',1,0],['slam',1,1],['ring',1,3,'slam'],['cry',2,0],['iron',2,1,'cry'],['wmast',2,2],['blood',2,3,'iron'],['stride',2,4]]},
 bone:{tabs:['뼈와 독','일으키기','저주와 영혼'],n:[['teeth',0,0],['corpse',0,1],['bspear',0,2,'teeth'],['plague',0,3,'corpse'],['army',1,0],['armor',1,1],['smast',1,2,'army'],['bmast',1,4,'smast'],['curse',2,0],['wisp',2,2,'curse'],['drain',2,1],['focus',2,4,'wisp']]}};
// 몸에 배는 기술(점수만큼 늘 켜져 있다). s: 어느 능력치에 얼마씩
export const PS={
 rapid:{n:'빠른 시위',i:8,s:{as:2},d:l=>`공격 속도 +${l*2}%`},aim:{n:'급소 노리기',i:16,s:{crit:1.5,cd:3},d:l=>`치명타 확률 +${l*1.5}%, 치명타 피해 +${l*3}%`},dodge:{n:'몸 비틀기',i:9,s:{eva:1.6},d:l=>`${(l*1.6).toFixed(1)}% 확률로 아예 맞지 않습니다`},pierce:{n:'꿰뚫는 촉',i:23,s:{pr:4},d:l=>`부채·폭풍·쫓는 화살이 ${l*4}% 확률로 하나 더 꿰뚫습니다`},
 iron:{n:'무쇠 살갗',i:4,s:{red:1,res:2},d:l=>`받는 피해 -${l}%, 모든 저항 +${l*2}%`},wmast:{n:'무기 숙련',i:1,s:{dmg:4,crit:.8},d:l=>`피해 +${l*4}%, 치명타 확률 +${(l*.8).toFixed(1)}%`},blood:{n:'피 마시기',i:25,s:{leech:.5,life:6},d:l=>`처치하면 생명 +${l*.5}, 생명 +${l*6}`},stride:{n:'전장의 걸음',i:9,s:{ms:1.5,reg:.3},d:l=>`걸음 +${l*1.5}%, 1초마다 생명 +${(l*.3).toFixed(1)}`},
 smast:{n:'해골 길들이기',i:12,s:{mn:8},d:l=>`해골의 피해와 생명 +${l*8}%`},bmast:{n:'뼈의 지혜',i:28,s:{mag:5},d:l=>`뼈와 독 피해 +${l*5}%`},drain:{n:'영혼 들이켜기',i:25,s:{leech:.4,life:3},d:l=>`처치하면 생명 +${(l*.4).toFixed(1)}, 생명 +${l*3}`},focus:{n:'깊은 집중',i:15,s:{as:1.6,area:1},d:l=>`기술 ${(l*1.6).toFixed(1)}% 더 자주, 범위 +${l}%`}};
// 서로 돕는 기술: 저쪽에 찍은 점수도 2%씩 보탠다
export const SYN={fan:['seek','fire'],fire:['fan','ice'],seek:['fan'],bolt:['spear','sky'],spear:['bolt','sky'],sky:['bolt','spear'],ice:['orb','fire'],orb:['ice'],cleave:['whirl','throw'],throw:['cleave','hammer'],whirl:['cleave','throw'],hammer:['whirl','stomp'],stomp:['slam','hammer'],slam:['ring','stomp'],ring:['slam'],cry:['stomp'],teeth:['bspear','corpse'],bspear:['teeth','wisp'],corpse:['plague','teeth'],plague:['corpse','curse'],army:['armor','curse'],armor:['army'],curse:['plague'],wisp:['bspear','curse']};
export const PMAX=20,per=.06,syn=.02;
export const ppow=(sp,k)=>1+per*(sp?.[k]||0)+syn*(SYN[k]||[]).reduce((s,q)=>s+(sp?.[q]||0),0);
// 레벨마다 무엇을 찍으면 좋은지(추천 빌드). 차례대로 [기술, 몇 점까지]
export const PLAN={hunter:[{n:'번개 사수',t:'번개 창과 번개 화살로 무리를 통째로 태웁니다',o:[['fan',1],['bolt',4],['aim',3],['spear',8],['dodge',4],['bolt',12],['spear',20],['sky',10],['pierce',5],['sky',20]]},{n:'폭풍 사수',t:'화살 수로 밀어붙입니다',o:[['fan',5],['aim',4],['seek',5],['fan',15],['rapid',6],['pierce',6],['seek',20],['fan',20]]}],
 north:[{n:'회오리 도끼',t:'무리 속으로 걸어 들어가 돕니다',o:[['cleave',4],['cry',2],['throw',2],['iron',4],['whirl',10],['wmast',5],['blood',5],['whirl',20],['hammer',10],['cleave',20]]},{n:'땅의 분노',t:'땅을 갈라 멀리까지 태웁니다',o:[['stomp',3],['slam',10],['iron',4],['ring',8],['slam',20],['stride',4],['ring',20]]}],
 bone:[{n:'뼈 대왕',t:'뼈 창과 시체 폭발로 화면을 비웁니다',o:[['teeth',4],['armor',3],['corpse',8],['bspear',10],['drain',4],['corpse',14],['bspear',20],['bmast',10],['teeth',20]]},{n:'해골 군단장',t:'해골 뒤에서 저주를 겁니다',o:[['army',5],['curse',3],['smast',8],['army',14],['curse',10],['smast',20],['army',20],['focus',6]]}]};
// 몸 점수: 레벨마다 다섯
export const ST={str:['힘','피해 +0.7%. 무거운 무기와 갑옷을 들게 합니다',31],dex:['민첩','치명타 확률 +0.12%, 공격 속도 +0.15%. 활을 들게 하고 방패로 더 잘 막습니다',9],vit:['활력','생명 +',11],ene:['정신','기술 범위 +0.15%, 구슬이 0.5% 빨리 참',15]};
export const RAGE={hunter:['전장의 번개','둘레 전체에 번개가 터집니다'],north:['하늘 강타','뛰어올라 내리찍습니다. 둘레가 통째로 무너집니다'],bone:['죽은 자의 부름','시체가 모두 터지고 해골 여덟이 일어섭니다']};
