// 숫자와 이름은 모두 여기서 고친다
export{SK,EV,PA}from'./cls.js';import{SK as SK0,CLS as CL0,TREE as TR0}from'./cls.js';
export const MOB={ // hp, 걸음, 피해, 닿는 거리, 반지름, 무게, 경험
 zombie:{n:'썩은 자',hp:15,sp:58,dm:9,rg:44,r:17,w:1,xp:1,snd:'zombie',bl:1},
 imp:{n:'불눈 꼬마',hp:8,sp:132,dm:5,rg:42,r:13,w:.6,xp:1,snd:'goblin',bl:1},
 skeleton:{n:'묘지 해골',hp:17,sp:86,dm:9,rg:48,r:15,w:.9,xp:1.3,snd:'skeleton'},
 archer:{n:'해골 사수',hp:13,sp:72,dm:8,rg:330,r:15,w:.9,xp:1.6,snd:'skeleton'},
 beetle:{n:'무덤거미',hp:22,sp:112,dm:8,rg:52,r:24,w:1.1,xp:1.5,snd:'antlion'},
 witch:{n:'되살리는 자',hp:30,sp:60,dm:10,rg:360,r:15,w:1,xp:3,snd:'skeleton'},
 knight:{n:'서리칼 기사',hp:62,sp:76,dm:16,rg:62,r:18,w:2,xp:4,snd:'ghost'},
 stalker:{n:'굶주린 자',hp:20,sp:118,dm:10,rg:46,r:16,w:1,xp:1.8,snd:'stalker',bl:1,lp:1},
 wolf:{n:'달에 미친 짐승',hp:46,sp:138,dm:13,rg:54,r:20,w:1.6,xp:3.2,snd:'beast',bl:1,lp:1},
 mummy:{n:'붕대 감은 순례자',hp:40,sp:62,dm:13,rg:50,r:17,w:1.7,xp:2,snd:'mummy'},
 sknight:{n:'왕의 기사',hp:58,sp:80,dm:15,rg:60,r:18,w:2,xp:3.5,snd:'plate'},
 brute:{n:'들판의 대식가 구르타',t:'천 명을 먹고도 배고픈 자',hp:1500,sp:66,dm:15,rg:110,r:40,w:99,xp:30,snd:'brute',bl:1,say:'배가… 고프다… 너도… 삼킨다…'},
 king:{n:'이름 없는 왕 오스릭',t:'제 이름을 묘비에서 지운 왕',hp:9500,sp:72,dm:23,rg:120,r:42,w:99,xp:45,snd:'king',say:'무릎을 꿇어라. 죽은 백성도 내 백성이다.'},
 lava:{n:'재의 심장 볼크라',t:'예배당을 태우고도 꺼지지 않은 불',hp:128000,sp:78,dm:54,rg:130,r:50,w:99,xp:60,snd:'lava',say:'태워라. 재만이 죽지 않는다.'},
 dragon:{n:'밤을 낳은 뼈 용 아슈렐',t:'첫 번째 밤에 해를 삼킨 것',hp:135000,sp:96,dm:56,rg:150,r:56,w:99,xp:70,snd:'dragon',say:'해는… 아직 내 배 속에 있다.'},
 grave:{n:'저주받은 묘비',hp:220,sp:0,dm:0,rg:0,r:26,w:99,xp:14,snd:'grave'},
 boss:{n:'뿔왕 가르둠',t:'뿔 달린 짐승의 왕',say:'천 마리째는 네 차례다!',hp:80000,sp:92,dm:46,rg:120,r:48,w:99,xp:60,snd:'boss',bl:1},
 bloat:{n:'부푼 자',hp:30,sp:48,dm:10,rg:48,r:20,w:1.6,xp:2,snd:'zombie',bl:1},
 loot:{n:'보물을 진 놈',hp:280,sp:150,dm:0,rg:0,r:20,w:1.4,xp:6,snd:'goblin',bl:1}};
export const MODS={fast:'날쌘',strong:'힘센',fire:'불꽃 두른',cold:'서리 두른',light:'번개 두른',stone:'돌가죽',tele:'나타났다 사라지는',curse:'저주 거는',multi:'여러 발 쏘는'};
// 보스마다 잘 나오는 물건
export const BU={brute:['greed','drink','thirst','pact','heart'],king:['crown','hand','needle','qk','legionst'],boss:['volc','hunt','howl','hamr','spine','gravh','eye'],lava:['lshell','ash','ember','jugg','quakeh','plagueh','storm'],dragon:['angel','moon','wake','toothn','soulr','split','spine2','fang','bell0']};
export{DIFF,diff}from'./stage.js'; // 난이도 셋 × 막 셋, 그 뒤 공포
export const ZONES=['핏기 없는 들','이름 지운 묘지','묻힌 예배당'];
export const ZSAY=['죽은 것들이 풀을 눕히며 걸어온다','왕이 제 이름을 지우자, 백성의 이름도 모두 지워졌다','땅 밑으로 가라앉은 예배당. 기도는 아직 끝나지 않았다'];
// 난이도마다 다른 땅 이름과 첫마디
const ZA=[[ZONES,ZSAY],[['눈에 묻힌 고개','얼어붙은 묘지','서리 앉은 예배당'],['눈이 발자국을 지운다. 누가 먼저 지나갔는지 아무도 모른다','땅이 얼어 묻지 못한 이들이 서서 죽었다','촛불까지 얼어붙었다. 그래도 누군가 기도를 외운다']],[['재가 내리는 들','불타는 묘지','녹아내린 예배당'],['해가 진 자리가 아직 타고 있다','죽은 자는 재가 되어서도 일어난다','종이 녹아 흘렀다. 이제 천 번째 종은 아무도 칠 수 없다']]];
export const zname=(z,di)=>ZA[di%3][0][z],zsay=(z,di)=>ZA[di%3][1][z];
export const MID=['brute','king'],LAST=i=>['boss','lava','dragon'][i%3];
// 지난 밤의 기록: 지역을 넘거나 보스를 눕힐 때마다 한 장씩 열린다
export const LORE=[['첫 장 · 종소리','해가 마지막으로 뜬 날, 하스렌 왕국의 종이 천 번 울렸다. 그날부터 밤마다 죽은 것이 천 마리씩 일어난다. 천 마리를 다시 눕히면 밤은 물러선다. 딱 하루만.'],['둘째 장 · 사냥꾼','칼을 든 기사들이 먼저 죽었다. 남은 건 들짐승이나 잡던 활잡이들이었다. 우리는 밤마다 천을 세었다.'],['셋째 장 · 대식가','구르타는 흉년에 마을 곳간을 지키던 사람이다. 마지막까지 지켰다. 곳간이 빈 뒤에는 마을 사람을 먹었다.'],['넷째 장 · 지워진 이름','오스릭 왕은 죽음이 이름을 보고 찾아온다고 믿었다. 그래서 제 이름을 지웠다. 그다음엔 온 백성의 이름을 지웠다. 죽음은 그래도 왔다. 다만 누구를 데려갈지 몰라 아무도 데려가지 못했다.'],['다섯째 장 · 가라앉은 예배당','사제들은 해를 돌려 달라고 빌었다. 바닥이 갈라졌고, 예배당은 기도하는 사람들을 태운 채 내려갔다. 지금도 밑에서 노래가 들린다.'],['여섯째 장 · 뿔왕','가르둠은 짐승들의 왕이었다. 사람의 밤이 짐승의 숲까지 삼키자, 그는 밤과 싸우는 대신 밤의 대장이 되었다.'],['일곱째 장 · 상인','떠돌이 상인은 죽은 자의 물건만 판다. 어디서 났느냐고 물으면 웃는다. 그의 발자국은 늘 들판 쪽에서 온다.'],['여덟째 장 · 재의 심장','볼크라는 예배당의 난로였다. 사제들이 마지막 땔감으로 성서를 넣은 밤, 난로가 일어섰다.'],['아홉째 장 · 대장장이','대장장이는 활촉마다 작은 금을 하나씩 새긴다. 천 개를 새기면 지우고 다시 센다. 왜 세느냐고 묻자, 누가 세지 않으면 밤이 거짓말을 한다고 했다.'],['열째 장 · 뼈 용','아슈렐은 해를 지키던 용이다. 첫 번째 밤, 누군가 그 목에 이름 없는 왕관을 걸었다. 용은 해를 삼켰고, 살이 모두 탔고, 뼈만 남았다.'],['열한째 장 · 문지기','문지기는 갑옷을 벗지 않는다. 한번은 투구 안이 비어 있는 걸 보았다. 그는 아직 죽은 줄 모르는 첫 사냥꾼이다.'],['마지막 장 · 천 번째 밤','내가 이 글을 쓰는 지금이 구백아흔아홉 번째 밤이다. 천 번째 밤을 넘기면 해가 뜬다고 한다. 아니면 천 번째로 일어나는 것이 나일지도 모른다.']];
export const RUN=300; // 떼사냥 시간(초)
export const GRADE={normal:['보통','#d8d2c4'],magic:['마법','#7d8cff'],rare:['희귀','#ffe45c'],unique:['고유','#c9a063'],word:['각인','#ff9a3d'],set:['세트','#6fdc6a']};
export const SLOT={weapon:'무기',head:'투구',chest:'갑옷',hands:'장갑',legs:'허리띠',feet:'장화',off:'보조 손',ring:'반지',neck:'목걸이',charm:'부적'};
// 바탕 아이템: [이름, 그림 번호, 입은 모습, 나오는 최소 레벨]
export const BASE={
 head:[['천 두건',136,'mage_hood_alt1',1],['가죽 두건',144,'leather_hood',6],['사슬 두건',152,'chain_coif',20],['철투구',160,'plate_helm',42]],
 chest:[['사냥꾼 가죽옷',145,'leather_chest',1],['징 박은 갑옷',145,'leather_chest',6],['사슬 갑옷',153,'chain_cuirass',20],['판금 갑옷',161,'plate_cuirass',42]],
 hands:[['천 장갑',130,'leather_gloves',1],['가죽 장갑',146,'leather_gloves',6],['사슬 장갑',154,'chain_gloves',20],['판금 장갑',162,'plate_gauntlets',42]],
 legs:[['누더기 바지',139,'mage_skirt_alt2',1],['가죽 바지',147,'leather_pants',6],['사슬 바지',155,'chain_greaves',20],['판금 바지',163,'plate_greaves',42]],
 feet:[['낡은 장화',148,'leather_boots',1],['가죽 장화',148,'leather_boots',6],['사슬 장화',156,'chain_boots',20],['판금 장화',164,'plate_boots',42]],
 ring:[['은반지',198,'',1],['금반지',199,'',10],['새김 반지',202,'',25],['보석 반지',206,'',45]],
 charm:[['작은 부적',216,'',1],['긴 부적',217,'',12],['큰 부적',219,'',26]],
 neck:[['초록 목걸이',212,'',1],['붉은 목걸이',213,'',10],['푸른 목걸이',214,'',25],['흰 목걸이',215,'',45]]};
// 옵션: 앞말/뒷말, 값(레벨 비례), 표시, 붙는 부위
// 직업마다 드는 무기: [이름, 그림, 모습, 최소 레벨, 타고난 옵션, 피해 배수]
export const WB={
 hunter:[['낡은 짧은활',113,'shortbow',1,['as',10],1],['긴 활',114,'longbow',1,['crit',5],1],['큰 활',115,'greatbow',6,['dmg',15],1],['사냥꾼 짧은활',113,'shortbow',22,['as',14],1.1],['뿔 긴활',114,'longbow',22,['crit',7],1.1],['쇠심 큰활',115,'greatbow',22,['dmg',24],1.1],['그림자 짧은활',113,'shortbow',44,['as',18],1.2],['달빛 긴활',114,'longbow',44,['crit',9],1.2],['거인 큰활',115,'greatbow',44,['dmg',34],1.2]],
 north:[['낡은 도끼',117,'axe',1,['as',8],1],['쇠망치',101,'hammer',1,['cb',6],1.05],['양날 도끼',119,'axe2',6,['dmg',15],1],['북방 도끼',118,'axe',22,['as',12],1.1],['전쟁 망치',102,'hammer',22,['cb',9],1.15],['참수 도끼',119,'axe2',22,['dmg',24],1.1],['서리 도끼',118,'axe',44,['as',16],1.2],['산을 부수는 망치',103,'hammer',44,['cb',12],1.26],['왕을 벤 도끼',119,'axe2',44,['dmg',34],1.2]],
 bone:[['마른 나뭇가지',104,'staff',1,['as',8],1],['해골 지팡이',105,'skull',1,['mag',14],1],['푸른 촉 지팡이',107,'staff',6,['area',8],1],['무덤지기 지팡이',104,'staff',22,['as',12],1.1],['붉은 눈 해골',105,'skull',22,['mag',24],1.1],['깊은 물 지팡이',107,'staff',22,['area',11],1.1],['검은 가지',106,'staff',44,['as',16],1.2],['왕의 두개골',105,'skull',44,['mag',36],1.2],['별을 가둔 지팡이',107,'staff',44,['area',14],1.2]]};
const W=['weapon'],ALL=Object.keys(SLOT).filter(k=>k!='charm'),AR=['head','chest','hands','legs','feet'],JW=['ring','neck'];
export const AFF={
 dmg:['날선',' 살육의',v=>`피해 +${v}%`,(l)=>8+l*.55,[...W,'hands',...JW]],
 flat:['묵직한','일격의',v=>`추가 피해 +${v}`,(l)=>2+l*.33,[...W,'ring']],
 crit:['매서운','급소의',v=>`치명타 확률 +${v}%`,(l)=>3+l*.09,[...W,'hands',...JW]],
 cd:['난폭한','광란의',v=>`치명타 피해 +${v}%`,(l)=>12+l*.6,[...W,...JW]],
 as:['재빠른','서두름의',v=>`공격 속도 +${v}%`,(l)=>4+l*.13,[...W,'hands','neck']],
 life:['두꺼운','곰의',v=>`생명 +${v}`,(l)=>9+l*1.25,[...AR,...JW]],
 red:['단단한','거북의',v=>`받는 피해 -${v}%`,(l)=>2+l*.06,AR],
 ms:['가벼운','바람의',v=>`걸음 속도 +${v}%`,(l)=>4+l*.09,['feet']],
 reg:['싱그러운','회복의',v=>`1초마다 생명 +${v}`,(l)=>1+l*.07,[...AR,'neck']],
 leech:['굶주린','흡혈의',v=>`처치하면 생명 +${v}`,(l)=>1+l*.05,[...W,'ring']],
 mf:['반짝이는','행운의',v=>`좋은 물건 찾을 확률 +${v}%`,(l)=>7+l*.28,['head','feet',...JW]],
 gf:['탐욕스러운','황금의',v=>`금화 +${v}%`,(l)=>14+l*.6,['hands','feet',...JW]],
 fire:['불타는','불씨의',v=>`불 피해 +${v}%`,(l)=>9+l*.5,[...W,'head','neck']],
 cold:['얼어붙은','서리의',v=>`얼음 피해 +${v}%`,(l)=>9+l*.5,[...W,'head','neck']],
 light:['번쩍이는','천둥의',v=>`번개 피해 +${v}%`,(l)=>9+l*.5,[...W,'head','neck']],
 mag:['썩어가는','무덤의',v=>`뼈·독 피해 +${v}%`,(l)=>9+l*.5,[...W,'head','neck'],'bone'],
 res:['무지갯빛','수호의',v=>`모든 저항 +${v}%`,(l)=>5+l*.28,[...AR,...JW]],
 cb:['깨부수는','강타의',v=>`강타 확률 +${v}%`,(l)=>3+l*.1,[...W,'hands']],
 pr:['꿰뚫는','송곳의',v=>`관통 확률 +${v}%`,(l)=>10+l*.5,[...W,'hands'],'hunter'],
 area:['퍼지는','물결의',v=>`범위 +${v}%`,(l)=>4+l*.12,['neck','head']],
 hr:['굳센','버팀의',v=>`타격 회복 +${v}%`,(l)=>5+l*.17,['head','chest','legs','feet']],
 sk:['깨달은','스승의',v=>`모든 기술 +${v}`,()=>1,[...W,'head','neck']]};
// 직업마다 탐나는 줄: 기술 하나(k_), 기술 갈래 하나(t_, 큰 부적에만). 다섯째 칸은 그 직업
for(const k in SK0)AFF['k_'+k]=[SK0[k].n,SK0[k].n+'의',v=>`「${SK0[k].n}」 +${v}`,()=>1,[...W,'head','neck'],SK0[k].c];
for(const c in TR0)TR0[c].tabs.forEach((n,i)=>AFF[`t_${c}${i}`]=[n,n,v=>`${CL0[c].n} 「${n}」에서 배운 기술 모두 +${v}`,()=>1,[],c]);
// 고유·룬어: 부위, 이름, 그림, 모습, 고정 옵션, 특별한 힘(p)
export const UNI=[
 {id:'bell0',s:'charm',n:'천 번째 종의 조각',i:219,l:'',a:['dmg','life','res'],p:'가방에 두면 배운 기술과 몸에 밴 기술이 모두 1점씩 높아집니다'},
 {id:'d_debt',s:'ring',n:'갚지 못한 밤',i:202,l:'',a:['dmg','life','leech'],p:'공포 한 단계마다 피해 +3% (열다섯 단계까지)'},
 {id:'d_sun',s:'chest',n:'삼켜진 해의 껍질',i:161,l:'plate_cuirass',a:['life','red','res'],p:'큰 기술을 쓰면 5초 동안 피해 +60%, 기술이 40% 빨라집니다'},
 {id:'d_box',s:'legs',n:'열리지 않는 주머니',i:187,l:'mage_skirt_alt1',a:['life','red','res'],p:'힘의 상자를 열 때마다 그 판 동안 피해 +3% (열두 번까지)'},
 {id:'d_bell',s:'neck',n:'종소리를 삼킨 목걸이',i:213,l:'',a:['dmg','crit','area'],p:'정예를 눕히면 6초 동안 모든 기술이 한 단계 셉니다'},
 {id:'d_step',s:'feet',n:'밤보다 먼저 간 발',i:196,l:'mage_boots_alt2',a:['ms','life','res'],p:'물약을 마시면 2초 동안 아무것도 맞지 않습니다'},
 {id:'d_dawn',s:'charm',n:'첫 새벽의 재',i:217,l:'',a:['sk','res','life','dmg','crit'],p:'아주 드뭅니다. 가방에 하나만 힘을 냅니다'},
 {id:'lamp',s:'charm',n:'천한 번째 종의 불씨',i:218,l:'',a:['sk','res','life','dmg','mf'],p:'종탑의 종지기만 지니고 있습니다. 가방에 하나만 힘을 냅니다'},
 {id:'wake',s:'neck',n:'어젯밤의 기억',i:214,l:'',a:['life','as','reg'],p:'첫 기술이 한 단계 높고, 기술 하나를 더 익힌 채 밤을 시작합니다'},
 {id:'spine',c:'hunter',s:'weapon',n:'폭풍의 등뼈',i:115,l:'greatbow',a:['dmg','as','light'],p:'번개 화살이 한 줄기 더 나가고 두 번 더 튑니다'},
 {id:'crow',c:'hunter',s:'weapon',n:'까마귀 사냥꾼',i:114,l:'longbow',a:['dmg','crit','cd'],p:'쫓는 화살 +2발'},
 {id:'ash',c:'hunter',s:'weapon',n:'재의 노래',i:113,l:'shortbow',a:['dmg','flat','fire'],p:'폭발한 자리가 2초 동안 불탑니다'},
 {id:'eye',no:'bone',s:'head',n:'서리 어미의 눈',i:184,l:'mage_hood_alt1',a:['life','cold','crit'],p:'언 적에게는 늘 치명타가 터집니다'},
 {id:'needle',s:'chest',n:'천 개의 바늘',i:193,l:'mage_vest_alt2',a:['life','red','reg'],p:'맞으면 사방으로 화살 열두 발이 튀어 나갑니다'},
 {id:'hand',s:'hands',n:'쉬지 않는 손',i:194,l:'mage_sleeves_alt2',a:['as','dmg','crit'],p:'처치할 때 6% 확률로 모든 기술이 바로 준비됩니다'},
 {id:'pace',s:'legs',n:'무덤지기의 허리끈',i:230,l:'mage_skirt_alt2',a:['life','red','reg'],p:'가만히 서 있으면 피해 +30%'},
 {id:'step',s:'feet',n:'번개 발자국',i:188,l:'mage_boots_alt1',a:['ms','life','light'],p:'달리면 뒤로 번개가 떨어집니다'},
 {id:'heart',s:'ring',n:'두 번째 심장',i:207,l:'',a:['life','leech','dmg'],p:'죽을 피해를 한 판에 한 번 막아 줍니다'},
 {id:'greed',s:'ring',n:'끝없는 탐욕',i:203,l:'',a:['mf','gf','life'],p:'괴물이 떨어뜨리는 금화가 두 배가 됩니다'},
 {id:'fang',c:'hunter',s:'neck',n:'뇌제의 송곳니',i:214,l:'',a:['light','crit','as'],p:'벼락이 세 줄기 더 떨어집니다'},
 {id:'hunt',s:'neck',n:'사냥의 밤',i:213,l:'',a:['dmg','mf','area'],p:'10초 안에 많이 잡을수록 피해가 최대 +40%까지 오릅니다'},
 {id:'rain',c:'hunter',s:'weapon',n:'별비 사수',i:115,l:'greatbow',a:['dmg','as','crit'],p:'부채 사격과 폭풍 사격의 화살이 세 발 늘어납니다'},
 {id:'volc',c:'hunter',s:'weapon',n:'화산의 입',i:114,l:'longbow',a:['dmg','fire','flat'],p:'폭발 화살이 두 발씩 나가고 폭발이 25% 넓어집니다'},
 {id:'fbow',c:'hunter',s:'weapon',n:'겨울의 손가락',i:113,l:'shortbow',a:['dmg','cold','as'],p:'화살에 맞은 적이 16% 확률로 얼어붙습니다'},
 {id:'crown',s:'head',n:'이름 없는 왕관',i:160,l:'plate_helm',a:['life','red','dmg'].slice(0,2).concat('crit'),p:'처치할 때 9% 확률로 시체가 터져 둘레를 쓸어버립니다'},
 {id:'lshell',s:'chest',n:'재의 심장 껍질',i:161,l:'plate_cuirass',a:['life','red','fire'],p:'걷는 자리마다 불길이 남습니다'},
 {id:'angel',s:'chest',n:'마지막 기도',i:185,l:'mage_vest_alt1',a:['life','reg','reg'],p:'생명 회복이 세 배가 됩니다'},
 {id:'twin',c:'hunter',s:'hands',n:'쌍둥이의 손',i:186,l:'mage_sleeves_alt1',a:['as','crit','dmg'],p:'얼음 구슬·번개 창·쫓는 화살이 하나씩 더 나갑니다'},
 {id:'dance',s:'legs',n:'칼날 위의 춤',i:231,l:'mage_skirt_alt1',a:['life','red'],p:'달리는 동안 받는 피해가 25% 줄어듭니다'},
 {id:'qk',s:'feet',n:'무덤을 깨우는 걸음',i:164,l:'plate_boots',a:['ms','life','red'],p:'3.5초마다 땅이 울려 둘레 적을 밀쳐 냅니다'},
 {id:'storm',s:'ring',n:'폭풍의 눈',i:204,l:'',a:['light','crit','as'].slice(0,2).concat('life'),p:'큰 기술을 쓰는 푸른 구슬이 1.5배 빨리 찹니다'},
 {id:'pact',s:'ring',n:'피의 계약',i:201,l:'',a:['leech','dmg','cd'],p:'생명이 절반 아래일 때 피해 +35%'},
 {id:'moon',no:'bone',s:'neck',n:'검은 달',i:215,l:'',a:['cold','area','life'],p:'얼음 기술이 30% 넓어지고 얼리는 시간이 길어집니다'},
 {id:'ember',s:'neck',n:'꺼지지 않는 불씨',i:212,l:'',a:['fire','dmg','mf'],p:'불에 죽은 적이 14% 확률로 다시 터집니다'},
 {id:'split',c:'north',s:'weapon',n:'두개골을 쪼개는 것',i:119,l:'axe2',a:['dmg','as','cb'],p:'휩쓸기가 앞이 아니라 온 둘레를 벱니다'},
 {id:'quakeh',c:'north',s:'weapon',n:'산의 무덤',i:103,l:'hammer',a:['dmg','fire','area'].slice(0,2).concat('cb'),p:'땅이 두 줄 더 갈라집니다'},
 {id:'drink',c:'north',s:'weapon',n:'목마른 도끼',i:118,l:'axe',a:['dmg','crit','leech'],p:'휩쓸 때 벤 수만큼 생명을 빨아들입니다'},
 {id:'jugg',c:'north',s:'hands',n:'도끼 일곱 자루',i:194,l:'mage_sleeves_alt2',a:['as','dmg','crit'],p:'던지는 도끼가 두 자루 늘어납니다'},
 {id:'howl',c:'north',s:'neck',n:'늑대의 목청',i:213,l:'',a:['dmg','life','area'],p:'함성을 지르면 피해가 25% 더 오릅니다'},
 {id:'hamr',c:'north',s:'ring',n:'할아버지의 매듭',i:202,l:'',a:['light','life','dmg'].slice(1),p:'조상의 망치가 두 개 늘어납니다'},
 {id:'spine2',c:'bone',s:'weapon',n:'거인의 척추',i:104,l:'staff',a:['dmg','mag','crit'],p:'뼈 창이 한 자루 더 나갑니다'},
 {id:'plagueh',c:'bone',s:'weapon',n:'마을을 지운 것',i:106,l:'staff',a:['dmg','mag','area'].slice(0,2).concat('as'),p:'독이 1.6배 오래가고 30% 세집니다'},
 {id:'legionst',c:'bone',s:'weapon',n:'무덤의 왕홀',i:105,l:'skull',a:['dmg','mag','life'].slice(0,2).concat('leech'),p:'해골 병사를 셋 더 거느립니다'},
 {id:'toothn',c:'bone',s:'neck',n:'젖니 목걸이',i:215,l:'',a:['mag','crit','as'],p:'뼈 이빨이 세 개 늘어납니다'},
 {id:'gravh',c:'bone',s:'hands',n:'무덤을 파던 손',i:186,l:'mage_sleeves_alt1',a:['as','dmg','crit'],p:'시체가 두 구 더 터지고 25% 넓어집니다'},
 {id:'soulr',c:'bone',s:'ring',n:'이름 셋이 새겨진 반지',i:204,l:'',a:['life','leech','mf'],p:'원혼이 둘 늘어납니다'}];
// 나오는 최소 물건 레벨과 드문 정도(작을수록 드물다)
export const QL={d_debt:[82,6],d_sun:[90,5],d_box:[98,4],d_bell:[106,3],d_step:[114,3],d_dawn:[122,.3],lamp:[999,1],bell0:[46,2],wake:[12,6],ash:[1,12],needle:[1,12],pace:[1,12],angel:[6,10],ember:[8,8],fbow:[8,10],greed:[10,8],dance:[10,10],crow:[12,8],hunt:[14,8],qk:[16,8],step:[18,6],pact:[18,6],fang:[20,6],eye:[22,6],volc:[22,6],storm:[22,6],lshell:[24,6],heart:[28,4],spine:[30,4],crown:[34,3],hand:[36,3],moon:[40,2],rain:[44,2],twin:[48,1],drink:[1,12],split:[8,10],howl:[14,8],quakeh:[22,6],hamr:[30,4],jugg:[48,1],plagueh:[1,12],toothn:[8,10],spine2:[22,6],soulr:[20,6],gravh:[34,3],legionst:[44,2]};
// 각인돌: 낱개로 모아 대장장이에게 가져가면 무기나 갑옷에 말을 새긴다
export const STONE=['이슬','모래','가시','잿불','여울','모루','우레','서리','달무리','핏빛','검은해','첫별'];
export const fuse=i=>i<6?3:2;
export const WORD=[
 {id:'echo',s:'weapon',n:'메아리',r:[6,8,10],i:114,l:'greatbow',a:['dmg','flat','as','cd','leech'],p:'기술이 22% 확률로 한 번 더 나갑니다 (이어서 쓰는 기술은 빼고)'},
 {id:'mist',s:'chest',n:'안개 걸음',r:[4,6,7],i:185,l:'mage_vest_alt1',a:['life','red','reg','dmg'],p:'생명이 30% 아래로 떨어지면 안개가 되어 3초 동안 맞지 않습니다 (40초마다)'},
 {id:'dawn',s:'head',n:'첫 새벽',r:[3,4,5],i:192,l:'mage_hood_alt2',a:['life','crit','area','mf'],p:'진화한 기술의 피해 +45%'},
 {id:'rush',s:'feet',n:'멈추지 않는 길',r:[2,3,4],i:196,l:'mage_boots_alt2',a:['ms','ms','life','as'],p:'달리는 동안 기술이 20% 더 자주 나갑니다'},
 {id:'legion',s:'weapon',n:'천 명의 사수',r:[7,9,11],i:115,l:'greatbow',a:['dmg','as','crit','cd'],p:'모든 기술이 한 단계 높은 힘으로 나갑니다. 피해도 8% 오릅니다'},
 {id:'oath',s:'chest',n:'밤의 맹세',r:[5,7,8],i:193,l:'mage_vest_alt2',a:['life','red','reg','area'].slice(0,3),p:'정예와 보스에게 주는 피해 +35%'},
 {id:'thirst',s:'hands',n:'마르지 않는 잔',r:[2,4,5],i:194,l:'mage_sleeves_alt2',a:['as','dmg','gf'],p:'60마리를 잡을 때마다 물약이 하나 생깁니다'}];
// 세트: 둘, 셋을 모으면 힘이 깨어난다
export const SETS=[
 {id:'crow',c:'hunter',n:'까마귀 여단',b:['둘: 치명타 확률 +12%','셋: 부채·폭풍·쫓는 화살 관통 +2'],p:[['weapon','여단장의 활',115,'greatbow',['dmg','crit','as']],['head','여단의 두건',192,'mage_hood_alt2',['life','crit','mf']],['hands','여단의 장갑',186,'mage_sleeves_alt1',['as','dmg']]]},
 {id:'mon',no:'bone',n:'서리 수도회',b:['둘: 얼음 피해 +45%','셋: 언 적이 죽으면 깨지며 옆까지 벱니다'],p:[['chest','수도사의 겉옷',185,'mage_vest_alt1',['life','red','cold'].slice(0,2)],['ring','얼어붙은 서약',204,'',['life','leech','dmg']],['neck','흰 묵주',215,'',['cold','crit','life']]]},
 {id:'thor',c:'hunter',n:'뇌신의 사도',b:['둘: 번개 피해 +45%','셋: 번개 화살과 번개 창이 두 번 더 튑니다'],p:[['legs','사도의 허리끈',230,'mage_skirt_alt2',['life','red']],['feet','사도의 걸음',196,'mage_boots_alt2',['ms','life']],['neck','벼락 맞은 나무 조각',213,'',['light','dmg','crit']]]},
 {id:'bear',c:'north',n:'곰의 씨족',b:['둘: 생명 +18%','셋: 휩쓸기와 회오리가 25% 넓어집니다'],p:[['weapon','족장의 도끼',119,'axe2',['dmg','crit','as']],['head','곰 머리 투구',160,'plate_helm',['life','red']],['chest','곰 가죽',153,'chain_cuirass',['life','red','reg']]]},
 {id:'warden',c:'bone',n:'무덤 파수꾼',b:['둘: 뼈와 독 피해 +45%','셋: 해골 병사 +2'],p:[['weapon','파수꾼의 지팡이',107,'staff',['dmg','mag','as']],['head','파수꾼의 두건',192,'mage_hood_alt2',['life','mag']],['legs','파수꾼의 허리끈',230,'mage_skirt_alt2',['life','reg']]]}];
export const RANK={atk:['무기 단련','피해 +4%',10],life:['몸 단련','생명 +5%',10],gold:['장사 눈','금화 +8%',10],mf:['보물 냄새','좋은 물건 +6%',10],roll:['두 번째 생각','다시 뽑기 +1',3],rev:['질긴 목숨','쓰러져도 일어나기 +1',2]};
export const rankCost=(k,r)=>Math.round((k=='rev'?900:k=='roll'?350:90)*1.7**r/10)*10;
export const UPC=[100,100,100,80,65,50,40,30,22,15]; // 강화 성공 확률(실패해도 그대로)
