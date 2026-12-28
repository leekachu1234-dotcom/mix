// 직접 만드신 「믹스 키우기」 그림: 몬스터 149마리(mon.webp 10x15칸), 지형 소품(env.webp 8x5칸)
const MN='보송여우 들이받곰 번개갈기 달삼킨늑대 알껍용 뿔도롱 불비늘 폭풍용왕 콩새 회오리부리 칼깃매 태양봉황 통통버섯 해롱꽃 덩굴거인 천년숲지기 꼬마도깨비 그림자뿔 밤손님 심연군주 깡통이 태엽병정 강철골렘 천공병기 여명신룡 종말의_어금니 세계수_기신 꼬물이 뿔딱정 칼날사마귀 황금장수 말랑젤리 등불귀신 돌가면 별삼킨이 푸딩구리 마카롱거북 솜사탕양 소다고래 와플뿔소 아이스콘 초코기사 케이크드래곤 등불아귀 산호상어 가시해룡 도끼게 이빨문어왕 번개해파리 난파거북 파도대왕 세눈늑대 타락흑룡 사슬간수 해골지네 흑요석거인 낫사마귀 연기마녀 어둠황제 벼락늑대 천둥독수리 먹구름도깨비 피뢰코뿔소 번개전갈 회오리뱀용 뇌전거인 폭풍군주 서리늑대 빙벽곰 눈보라올빼미 고드름멧돼지 얼음송곳게 서리비늘용 빙하거인 빙하여제 황금갈기 금갑코뿔소 태양그리핀 금화룡 황금독침 보물거북 황금거상 황금제왕 루비황소 사파이어늑대 자수정박쥐 금강고슴도치 보석집게 보석눈뱀 원석골렘 수정여왕 용암늑대 흑요코뿔소 불꽃전갈 화산거북 불깃독수리 마그마뱀 화산골렘 용암제왕 날개사자 구름양 황금뿔사슴 태양매 하늘고래 빛의뱀 종지기거인 천상제왕 혼불늑대 뼈코뿔소 저승삼두견 비석거북 낫까마귀 혼불뼈뱀 저승기사 명부제왕 흑금제왕 흑수정여왕 천눈늑대 뒤틀린황소 가시전갈 가면거미 쌍두까마귀 촉수사자 부서진거인 파멸제왕 이끼맘모스 고대검치호 유적거북 세뿔고룡 유적익룡 뿌리구렁이 이끼거신 만물제왕 무지개늑대 수정뿔사슴 별무늬표범 별바다해파리 시계부엉이 고리별뱀 별든거인 무지개제왕 시간의_포식자 별을_낚는_자 차원의_여우 보물왕 달의_수호자 꿈의_지배자 천공요새 창조신'.split(' ').map(s=>s.replace(/_/g,' '));
const mk=i=>({i,n:MN[i],k:'pic',o:{c:'#c8a878'}});
const Z0=[[0,8,1],[31,12,33],[108,111,113],[14,3,15],[20,85,22],[79,126,78],[67,70,74],[43,46,50],[91,93,98],[53,57,58]];
const DOLLP={a1:35,a2:37,a3:36,b1:40,b2:38,b3:39,c1:41,c2:27,c3:48,d1:145,d2:42,e1:141,e2:143,f1:146},GOD=148;
const KING=[7,11,19,23,24,25,26,30,34,47,52,66,82,90,106,114,115,116,124,132,140,147,65,73,81,55,89,105];
const ZX=(()=>{const used=new Set([...Z0.flat(),...Object.values(DOLLP),GOD]),K=KING.filter(i=>!used.has(i)),M=MN.map((_,i)=>i).filter(i=>!used.has(i)&&!K.includes(i)),o=[];while(M.length>1){const a=M.shift(),b=M.shift();o.push([a,b,K.length?K.shift():M.length?M.pop():a])}return o})();
CH.forEach((c,i)=>{c.m=[mk(Z0[i][0]),mk(Z0[i][1])];c.b_=mk(Z0[i][2])});
genMob=(c,k)=>mk(ZX[(c-10)%ZX.length][k]);
const SPEC=mk(GOD);
const EP='round bush stump rocks urn moss vine mb bones xsku srock xthn xtre glow fern log jcry jrok xcry lamp cact palm cacb mr ictre icpil iccry icrok dshp drib dcor chest lvrok lvcry lvtre lvlam udtre udtom udlam udrok'.split(' ');
[['round','bush','stump','rocks'],['urn','moss','vine','mb'],['bones','xsku','srock','xthn'],['xtre','glow','fern','log'],['jcry','jrok','xcry','lamp'],['cact','palm','srock','cacb'],['ictre','icpil','iccry','icrok'],['dshp','drib','dcor','chest'],['lvrok','lvcry','lvtre','lvlam'],['udtre','udtom','udlam','udrok']].forEach((p,i)=>CH[i].prop=p);
[['#7fae58','#8dbb62'],['#6f8f98','#7c9ca4'],['#a99873','#b5a47e'],['#4f7a5a','#588663'],['#847488','#908095'],['#dcae6c','#e6bb7a'],['#a9c6dc','#b8d2e6'],['#5f8f9c','#6a9ba8'],['#7e4a48','#8b5450'],['#5f5480','#6a5f8c']].forEach(([a,b],i)=>{CH[i].a=a;CH[i].b=b});
const TALL={round:78,xtre:74,palm:76,ictre:78,lvtre:74,udtre:76,dshp:70,icpil:56,lamp:58,udlam:58,lvlam:58,cact:54,dcor:54,jcry:50,xcry:50,iccry:48,lvcry:50,udtom:46,glow:44,mb:42,drib:48,xthn:46},propH=n=>TALL[n]||34;
const PIC={};const loadPic=(k,u)=>new Promise(r=>{const m=new Image();m.onload=()=>{PIC[k]=m;r()};m.onerror=()=>r();m.src=u});
const PICS=Promise.race([Promise.all([loadPic('mon','mon.webp'),loadPic('env','env.webp'),...[0,1,2].map(c=>loadPic('h'+c,`hero${c}.webp`)),...['gold','hp','atk','spd','star','seal','shard','chest'].map(n=>loadPic('i_'+n,`i_${n}.webp`))]),new Promise(r=>setTimeout(r,12000))]);
for(let c=0;c<3;c++)for(let f=1;f<4;f++)PICS.then(()=>loadPic('h'+c+'f'+f,`hero${c}f${f}.webp`));
const cells={};function cell(i){if(cells[i])return cells[i];if(!PIC.mon)return null;const c=document.createElement('canvas');c.width=c.height=180;c.getContext('2d').drawImage(PIC.mon,i%10*180,Math.floor(i/10)*180,180,180,0,0,180,180);return cells[i]=c}
function cut(im,x,y,w,h,s=1){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x,y,w,h,0,0,w*s,h*s);return c.toDataURL()}
// 한 장짜리 그림을 살아 움직이게: 통통 걷기, 뒤로 젖혔다가 앞으로 덮치기, 맞으면 납작
function putMon(g,i,x,y,face,h,p){const s=cell(i);if(!s)return;let dx=0,dy=0,rot=0,sx=1,sy=1;
  if(p.at>0){const w=p.at>.24;if(w){const k=(p.at-.24)/.16;rot=-.16*(1-k);dx=-4*(1-k);sx=1.05;sy=.95}else{const k=Math.sin(p.at/.24*Math.PI);dx=h*.2*k;rot=.14*k;sx=1+.08*k;sy=1-.05*k}}
  else if(p.mv){const s1=Math.sin(p.f*1.5);dy=-Math.abs(s1)*h*.07;rot=s1*.055;sy=1+Math.abs(s1)*.05-.02;sx=1-(sy-1)}else{const b=Math.sin(p.f*.45);sy=1+b*.018;sx=1-b*.012}
  if(p.hit>0){sx+=p.hit*1.1;sy-=p.hit*1.1}
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x,y);g.scale(face,1);g.translate(dx,dy);g.rotate(rot);g.scale(sx,sy);g.drawImage(p.white?white(s):s,-h/2,-h*.965,h,h);g.restore()}
// 매끈한 바닥
floorSprite=ci=>{const id='F'+ci;if(cache[id])return cache[id];const q=zone(ci),K=3,c=document.createElement('canvas');c.width=256*K;c.height=128*K;const g=c.getContext('2d');g.scale(K,K);g.fillStyle=q.a;g.fillRect(0,0,256,128);const R=(n,j)=>hash(n,j,ci+31),all=f=>{for(const x of[-256,0,256])for(const y of[-128,0,128]){g.save();g.translate(x,y);f();g.restore()}},dk=mix(q.a,ramp5(q.a)[4],.3),lt=mix(q.b,'#fff4d0',.22);
  if(q.pave){for(let u=0;u<16;u++)for(let v=0;v<8;v++){const x=u*16+(v&1)*16-(u&1)*0,cx=(u*32+(v&1)*16)%256,cy=v*8;if(u>7)break;const t=hash(cx,cy,ci);all(()=>{g.beginPath();g.moveTo(cx+1.5,cy+8);g.quadraticCurveTo(cx+2,cy+7.4,cx+15,cy+.9);g.quadraticCurveTo(cx+16,cy+.6,cx+17,cy+.9);g.lineTo(cx+30.5,cy+8);g.lineTo(cx+17,cy+15.1);g.quadraticCurveTo(cx+16,cy+15.4,cx+15,cy+15.1);g.closePath();g.fillStyle=t<.4?q.b:t>.85?mix(q.a,dk,.35):mix(q.a,q.b,.5);g.fill()})}g.globalCompositeOperation='destination-over';g.fillStyle=dk;g.fillRect(0,0,256,128);g.globalCompositeOperation='source-over'}
  else{for(let i=0;i<9;i++){const x=R(i,1)*256,y=R(i,2)*128,r=22+R(i,3)*26;all(()=>{g.fillStyle=i%3?q.b:mix(q.a,dk,.25);g.globalAlpha=.55;g.beginPath();g.ellipse(x,y,r,r*.42,0,0,7);g.fill();g.globalAlpha=1})}
    g.lineCap='round';for(let i=0;i<34;i++){const x=R(i,4)*256,y=R(i,5)*128,t=R(i,6);all(()=>{if(t<.75){g.strokeStyle=t<.35?dk:lt;g.lineWidth=1.3;g.beginPath();for(const d of[-2.6,0,2.6]){g.moveTo(x+d*.4,y);g.quadraticCurveTo(x+d*.5,y-2.5,x+d,y-4+Math.abs(d)*.5)}g.stroke()}else{g.fillStyle=t<.9?lt:dk;g.beginPath();g.ellipse(x,y,2.4,1.5,0,0,7);g.fill()}})}}
  return cache[id]=c};
// 욕심 동굴: 하루 3번(6번까지 모임). 문 둘 중 하나를 고르고, 쓰러지면 그 판의 보물만 잃습니다
const CVD=[.04,.08,.12,.17,.22,.27,.32,.37,.42,.47],cvRisk=(d,k)=>CVD[d]*(k?1.35:.7),dayKey=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const cvDay=()=>{const k=dayKey();if(S.cv.day!==k){S.cv.n=Math.min(6,(S.cv.day?S.cv.n:0)+3);S.cv.day=k}},CVN={gold:'골드',ws:'무기 주문서',as:'갑옷 주문서',bp:'도면 조각',pouch:'인형 주머니',prot:'수호 부적',star:'별빛 주문서'};
const cvStart=()=>{cvDay();if(S.cv.run||S.cv.n<1)return;S.cv.n--;qadd('cave');S.cv.run={d:0,l:{}}};
function cvGo(k){const r=S.cv.run;if(!r)return null;if(rnd()<cvRisk(r.d,k)){S.cv.run=null;return{dead:1,d:r.d}}const m=k?2.2:1,add=(a,n)=>r.l[a]=(r.l[a]||0)+n;add('gold',mobGold(S.max)*ST.gold/(G.fire>0?1:1)*18*(r.d+2)*m);const x=rnd();if(x<.3)add('ws',1);else if(x<.6)add('as',1);else if(x<.78)add('bp',Math.ceil((2+r.d)*m));else if(x<.9)add('pouch',1);else if(x<.96)add('prot',1);else add('star',1);r.d++;if(r.d>=10){add('ws',2);return{end:1,...cvTake()}}return{ok:1}}
function cvTake(){const l=S.cv.run.l;S.cv.run=null;for(const k in l)S[k]+=l[k];return{l}}
// 첫 10분 확정 선물: 처음 깰 때 한 번
const gScroll=()=>{S.ws++;G.at?fall('#ff8a5a','scroll',4,()=>big('첫 무기 주문서!','희귀 검이 나올 때까지 아껴 두면 더 셉니다','#ff8a5a',icon('scroll','#ff8a5a'),3)):0};
const GIFT={1:['무기 주문서 1장',gScroll],3:['첫 변신 카드',()=>gainMask('0-0')],7:['인형 주머니 2개',()=>S.pouch+=2],12:['수호 부적 2개',()=>S.prot+=2],14:['희귀 투구',()=>gain(mkItem(1,2,'h'))]};
