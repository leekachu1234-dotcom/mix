// 숫자와 이름은 모두 여기서 고친다
export const SK={ // 기술: 레벨 1~5, 진화는 ev
 fan:{n:'부채 사격',i:8,el:'phys',ev:'storm',need:'tip',d:l=>`화살 ${[3,4,5,6,8][l-1]}발을 부채꼴로 쏩니다`},
 bolt:{n:'번개 화살',i:7,el:'light',ev:'dragon',need:'crit',d:l=>`한 줄을 꿰뚫는 번개, ${[1,1,2,2,3][l-1]}마리에게 더 튑니다`},
 fire:{n:'폭발 화살',i:34,el:'fire',ev:'meteor',need:'area',d:l=>`맞은 자리가 터집니다 (넓이 ${[80,90,100,112,125][l-1]})`},
 ice:{n:'서리 화살',i:24,el:'cold',ev:'tomb',need:'regen',d:l=>`둘레를 얼려 ${[.6,.7,.8,.9,1][l-1]}초 멈추게 합니다`},
 sky:{n:'벼락',i:36,el:'light',ev:'wrath',need:'haste',d:l=>`하늘에서 벼락 ${[2,3,4,5,6][l-1]}줄기가 떨어집니다`},
 seek:{n:'쫓는 화살',i:23,el:'phys',ev:'ghost',need:'speed',d:l=>`알아서 적을 쫓는 화살 ${[2,3,3,4,5][l-1]}발`}};
export const EV={
 storm:{n:'폭풍 사격',i:8,t:'1초에 열네 발, 멈추지 않고 쏟아집니다'},
 dragon:{n:'세 갈래 뇌룡',i:7,t:'번개가 세 줄기로 갈라져 화면 끝까지 꿰뚫습니다'},
 meteor:{n:'불바다',i:37,t:'터진 자리가 4초 동안 불탑니다'},
 tomb:{n:'얼음 무덤',i:40,t:'크게 얼리고, 언 적이 죽으면 깨지며 옆까지 벱니다'},
 wrath:{n:'천벌',i:39,t:'벼락 열여섯 줄기가 연달아 내리꽂힙니다'},
 ghost:{n:'망령 화살',i:45,t:'적을 뚫고 지나가 네 번 더 쫓아갑니다'}};
export const PA={
 tip:{n:'날카로운 촉',i:41,d:l=>`피해 +${l*10}%, 화살 관통 +${(l+1)>>1}`},
 crit:{n:'급소 보기',i:16,d:l=>`치명타 확률 +${l*6}%`},
 area:{n:'화약 주머니',i:45,d:l=>`모든 범위 +${l*10}%`},
 regen:{n:'강인함',i:11,d:l=>`생명 +${l*12}%, 1초에 생명 ${(l*.8).toFixed(1)} 회복`},
 haste:{n:'날랜 손',i:31,d:l=>`기술이 ${l*6}% 더 자주 나갑니다`},
 speed:{n:'바람걸음',i:9,d:l=>`걸음 +${l*5}%, 줍는 거리 +${l*25}%`}};
export const MOB={ // hp, 걸음, 피해, 닿는 거리, 반지름, 무게, 경험
 zombie:{n:'썩은 자',hp:15,sp:58,dm:9,rg:44,r:17,w:1,xp:1,snd:'zombie',bl:1},
 imp:{n:'불눈 꼬마',hp:8,sp:132,dm:5,rg:42,r:13,w:.6,xp:1,snd:'goblin',bl:1},
 skeleton:{n:'묘지 해골',hp:17,sp:86,dm:9,rg:48,r:15,w:.9,xp:1.3,snd:'skeleton'},
 archer:{n:'해골 사수',hp:13,sp:72,dm:8,rg:330,r:15,w:.9,xp:1.6,snd:'skeleton'},
 beetle:{n:'무덤벌레',hp:22,sp:112,dm:8,rg:52,r:20,w:1.1,xp:1.5,snd:'antlion'},
 witch:{n:'되살리는 자',hp:30,sp:60,dm:10,rg:360,r:15,w:1,xp:3,snd:'skeleton'},
 knight:{n:'서리칼 기사',hp:62,sp:76,dm:16,rg:62,r:18,w:2,xp:4,snd:'skeleton'},
 grave:{n:'저주받은 묘비',hp:220,sp:0,dm:0,rg:0,r:26,w:99,xp:14,snd:'grave'},
 boss:{n:'뿔왕 가르둠',hp:3400,sp:92,dm:30,rg:120,r:48,w:99,xp:60,snd:'minotaur',bl:1}};
export const MODS={fast:'날쌘',strong:'힘센',fire:'불꽃 두른',cold:'서리 두른',light:'번개 두른',stone:'돌가죽',tele:'나타났다 사라지는'};
export const DIFF=[{n:'보통',hp:1,dm:.74,il:1,gold:1,sl:4,mod:1},{n:'악몽',hp:6.8,dm:2.15,il:22,gold:1.8,sl:5,mod:2},{n:'지옥',hp:46,dm:4.3,il:44,gold:3,sl:6,mod:3}];
export const diff=i=>i<3?DIFF[i]:{n:'공포 '+(i-2)+'단계',hp:46*1.85**(i-2),dm:4.3*1.19**(i-2),il:58+(i-2)*3,gold:3+(i-2)*.4,sl:6,mod:3};
export const ZONES=['핏기 없는 들','이름 지운 묘지','묻힌 예배당'];
export const RUN=300; // 떼사냥 시간(초)
export const GRADE={normal:['보통','#d8d2c4'],magic:['마법','#7d8cff'],rare:['희귀','#ffe45c'],unique:['고유','#c9a063'],word:['룬어','#ff9a3d']};
export const SLOT={weapon:'활',head:'투구',chest:'갑옷',hands:'장갑',legs:'바지',feet:'신발',ring:'반지',neck:'목걸이'};
// 바탕 아이템: [이름, 그림 번호, 입은 모습, 나오는 최소 레벨]
export const BASE={
 weapon:[['낡은 활',113,'shortbow',1],['긴 활',114,'longbow',14],['거대한 활',115,'greatbow',36]],
 head:[['천 두건',136,'mage_hood_alt1',1],['가죽 두건',144,'leather_hood',6],['사슬 두건',152,'chain_coif',20],['철투구',160,'plate_helm',42]],
 chest:[['사냥꾼 가죽옷',145,'leather_chest',1],['징 박은 갑옷',145,'leather_chest',6],['사슬 갑옷',153,'chain_cuirass',20],['판금 갑옷',161,'plate_cuirass',42]],
 hands:[['천 장갑',130,'leather_gloves',1],['가죽 장갑',146,'leather_gloves',6],['사슬 장갑',154,'chain_gloves',20],['판금 장갑',162,'plate_gauntlets',42]],
 legs:[['누더기 바지',139,'mage_skirt_alt2',1],['가죽 바지',147,'leather_pants',6],['사슬 바지',155,'chain_greaves',20],['판금 바지',163,'plate_greaves',42]],
 feet:[['낡은 장화',148,'leather_boots',1],['가죽 장화',148,'leather_boots',6],['사슬 장화',156,'chain_boots',20],['판금 장화',164,'plate_boots',42]],
 ring:[['은반지',198,'',1],['금반지',199,'',10],['새김 반지',202,'',25],['보석 반지',206,'',45]],
 neck:[['초록 목걸이',212,'',1],['붉은 목걸이',213,'',10],['푸른 목걸이',214,'',25],['흰 목걸이',215,'',45]]};
// 옵션: 앞말/뒷말, 값(레벨 비례), 표시, 붙는 부위
const W=['weapon'],ALL=Object.keys(SLOT),AR=['head','chest','hands','legs','feet'],JW=['ring','neck'];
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
 area:['퍼지는','물결의',v=>`범위 +${v}%`,(l)=>4+l*.12,['neck','head']]};
// 고유·룬어: 부위, 이름, 그림, 모습, 고정 옵션, 특별한 힘(p)
export const UNI=[
 {id:'spine',s:'weapon',n:'폭풍의 등뼈',i:115,l:'greatbow',a:['dmg','as','light'],p:'번개 화살이 한 줄기 더 나가고 두 번 더 튑니다'},
 {id:'crow',s:'weapon',n:'까마귀 사냥꾼',i:114,l:'longbow',a:['dmg','crit','cd'],p:'쫓는 화살 +2발'},
 {id:'ash',s:'weapon',n:'재의 노래',i:113,l:'shortbow',a:['dmg','flat','fire'],p:'폭발한 자리가 2초 동안 불탑니다'},
 {id:'eye',s:'head',n:'서리 어미의 눈',i:184,l:'mage_hood_alt1',a:['life','cold','crit'],p:'언 적에게는 늘 치명타가 터집니다'},
 {id:'needle',s:'chest',n:'천 개의 바늘',i:193,l:'mage_vest_alt2',a:['life','red','reg'],p:'맞으면 사방으로 화살 열두 발이 튀어 나갑니다'},
 {id:'hand',s:'hands',n:'쉬지 않는 손',i:194,l:'mage_sleeves_alt2',a:['as','dmg','crit'],p:'처치할 때 6% 확률로 모든 기술이 바로 준비됩니다'},
 {id:'pace',s:'legs',n:'무덤지기의 보폭',i:195,l:'mage_skirt_alt2',a:['life','red','reg'],p:'가만히 서 있으면 피해 +30%'},
 {id:'step',s:'feet',n:'번개 발자국',i:188,l:'mage_boots_alt1',a:['ms','life','light'],p:'달리면 뒤로 번개가 떨어집니다'},
 {id:'heart',s:'ring',n:'두 번째 심장',i:207,l:'',a:['life','leech','dmg'],p:'죽을 피해를 한 판에 한 번 막아 줍니다'},
 {id:'greed',s:'ring',n:'끝없는 탐욕',i:203,l:'',a:['mf','gf','life'],p:'금화가 떨어질 때 두 배로 떨어집니다'},
 {id:'fang',s:'neck',n:'뇌제의 송곳니',i:214,l:'',a:['light','crit','as'],p:'벼락이 세 줄기 더 떨어집니다'},
 {id:'hunt',s:'neck',n:'사냥의 밤',i:213,l:'',a:['dmg','mf','area'],p:'10초 안에 많이 잡을수록 피해가 최대 +40%까지 오릅니다'}];
export const WORD=[
 {id:'echo',s:'weapon',n:'메아리',r:'울·람·베',i:107,l:'greatbow',a:['dmg','flat','as','cd','leech'],p:'모든 기술이 22% 확률로 한 번 더 나갑니다'},
 {id:'mist',s:'chest',n:'안개 걸음',r:'하·솔·문',i:185,l:'mage_vest_alt1',a:['life','red','reg','dmg'],p:'생명이 30% 아래로 떨어지면 안개가 되어 3초 동안 맞지 않습니다 (40초마다)'},
 {id:'dawn',s:'head',n:'첫 새벽',r:'랄·오름·티',i:192,l:'mage_hood_alt2',a:['life','crit','area','mf'],p:'진화한 기술의 피해 +45%'},
 {id:'rush',s:'feet',n:'멈추지 않는 길',r:'샤·엘·조',i:196,l:'mage_boots_alt2',a:['ms','ms','life','as'],p:'달리는 동안 기술이 20% 더 자주 나갑니다'}];
export const RANK={atk:['무기 단련','피해 +4%',10],life:['몸 단련','생명 +5%',10],gold:['장사 눈','금화 +8%',10],mf:['보물 냄새','좋은 물건 +6%',10],roll:['두 번째 생각','다시 뽑기 +1',3],rev:['질긴 목숨','쓰러져도 일어나기 +1',2]};
export const rankCost=(k,r)=>Math.round((k=='rev'?900:k=='roll'?350:90)*1.42**r/10)*10;
export const UPC=[100,100,100,80,65,50,40,30,22,15]; // 강화 성공 확률(실패해도 그대로)
