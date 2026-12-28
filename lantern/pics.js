// 직접 만드신 「믹스 키우기」 그림: 몬스터 149마리(mon.webp 10x15칸), 지형 소품(env.webp 8x5칸)
const MN='보송여우 들이받곰 번개갈기 달삼킨늑대 알껍용 뿔도롱 불비늘 폭풍용왕 콩새 회오리부리 칼깃매 태양봉황 통통버섯 해롱꽃 덩굴거인 천년숲지기 꼬마도깨비 그림자뿔 밤손님 심연군주 깡통이 태엽병정 강철골렘 천공병기 여명신룡 종말의_어금니 세계수_기신 꼬물이 뿔딱정 칼날사마귀 황금장수 말랑젤리 등불귀신 돌가면 별삼킨이 푸딩구리 마카롱거북 솜사탕양 소다고래 와플뿔소 아이스콘 초코기사 케이크드래곤 등불아귀 산호상어 가시해룡 도끼게 이빨문어왕 번개해파리 난파거북 파도대왕 세눈늑대 타락흑룡 사슬간수 해골지네 흑요석거인 낫사마귀 연기마녀 어둠황제 벼락늑대 천둥독수리 먹구름도깨비 피뢰코뿔소 번개전갈 회오리뱀용 뇌전거인 폭풍군주 서리늑대 빙벽곰 눈보라올빼미 고드름멧돼지 얼음송곳게 서리비늘용 빙하거인 빙하여제 황금갈기 금갑코뿔소 태양그리핀 금화룡 황금독침 보물거북 황금거상 황금제왕 루비황소 사파이어늑대 자수정박쥐 금강고슴도치 보석집게 보석눈뱀 원석골렘 수정여왕 용암늑대 흑요코뿔소 불꽃전갈 화산거북 불깃독수리 마그마뱀 화산골렘 용암제왕 날개사자 구름양 황금뿔사슴 태양매 하늘고래 빛의뱀 종지기거인 천상제왕 혼불늑대 뼈코뿔소 저승삼두견 비석거북 낫까마귀 혼불뼈뱀 저승기사 명부제왕 흑금제왕 흑수정여왕 천눈늑대 뒤틀린황소 가시전갈 가면거미 쌍두까마귀 촉수사자 부서진거인 파멸제왕 이끼맘모스 고대검치호 유적거북 세뿔고룡 유적익룡 뿌리구렁이 이끼거신 만물제왕 무지개늑대 수정뿔사슴 별무늬표범 별바다해파리 시계부엉이 고리별뱀 별든거인 무지개제왕 시간의_포식자 별을_낚는_자 차원의_여우 보물왕 달의_수호자 꿈의_지배자 천공요새 창조신'.split(' ').map(s=>s.replace(/_/g,' '));
const mk=i=>({i,n:MN[i],k:'pic',o:{c:'#c8a878'}});
const Z0=[[0,8,1],[31,12,33],[108,111,113],[14,3,15],[20,85,22],[79,126,78],[67,70,74],[43,46,50],[91,93,98],[53,57,58]];
const DOLLP={a1:35,a2:37,a3:36,b1:40,b2:38,b3:39,c1:41,c2:27,c3:48,d1:145,d2:42,e1:141,e2:143,f1:146},GOD=148;
const KING=[7,11,19,23,24,25,26,30,34,47,52,66,82,90,106,114,115,116,124,132,140,147,65,73,81,55,89,105];
const ZX=(()=>{const used=new Set([...Z0.flat(),...Object.values(DOLLP),GOD]),K=KING.filter(i=>!used.has(i)),M=MN.map((_,i)=>i).filter(i=>!used.has(i)&&!K.includes(i)),o=[];while(M.length>1){const a=M.shift(),b=M.shift();o.push([a,b,K.length?K.shift():M.length?M.pop():a])}return o})();
CH.forEach((c,i)=>{c.m=[mk(Z0[i][0]),mk(Z0[i][1])];c.b_=mk(Z0[i][2])});
// 새로 그린 몬스터(mob2.webp). [이름, 장, 자리(0 첫째 1 둘째 2 보스), 골반 높이, 두 다리 사이]
// 동작: b 두 발, q 네 발(다리 사이 자리들), f 날기, w 여러 다리, s 뱀, g 긴 옷
const NEW=[['고블린',0,1,'b',.8,.49],['해골 병사',2,0,'b',.79,.46],['구울',2,1,'b',.79,.5],['하피',3,1,'b',.8,.52,1],['버그베어',0,2,'b',.83,.5],['싸이클롭스',4,2,'b',.8,.46],
['들개',0,0,'q',.78,[.2,.4,.62]],['동굴 박쥐',1,0,'f',.75,.47],['거대 거미',1,1,'w',.62,.5],['늑대인간',3,0,'b',.76,.47],['우물 큰뱀',1,2,'s',.62,.5],['해골 대장군',2,2,'b',.86,.46],
['코볼트',4,0,'b',.85,.45],['가고일',4,1,'q',.8,[.23,.45,.63]],['큰 전갈',5,0,'w',.68,.5],['미라',5,1,'b',.76,.42],['고목 거인',3,2,'b',.82,.46],['스핑크스',5,2,'q',.8,[.28,.43,.65]],
['눈늑대',6,0,'q',.78,[.2,.42,.62]],['예티',6,1,'b',.86,.5],['물고기 병사',7,0,'b',.8,.42],['유령 선원',7,1,'b',.88,.45],['서리 여왕',6,2,'g',.75,.5],['크라켄',7,2,'w',.55,.5],
['지옥개',8,0,'q',.78,[.19,.42,.62]],['불도마뱀',8,1,'b',.84,.52],['어둠 기사',9,0,'b',.88,.45],['리치',9,1,'g',.78,.45],['화룡',8,2,'q',.82,[.3,.62]],['마왕',9,2,'b',.9,.5]],RIG={};
NEW.forEach(([n,c,k,...R],j)=>{const o={i:200+j,n,k:'pic',o:{c:'#c8a878'}};RIG[200+j]=R;if(k===2)CH[c].b_=o;else CH[c].m[k]=o});
genMob=(c,k)=>mk(ZX[(c-10)%ZX.length][k]);
const SPEC=mk(GOD);
const EP='round bush stump rocks urn moss vine mb bones xsku srock xthn xtre glow fern log jcry jrok xcry lamp cact palm cacb mr ictre icpil iccry icrok dshp drib dcor chest lvrok lvcry lvtre lvlam udtre udtom udlam udrok'.split(' ');
[['round','bush','stump','rocks'],['urn','moss','vine','mb'],['bones','xsku','srock','xthn'],['xtre','glow','fern','log'],['jcry','jrok','xcry','lamp'],['cact','palm','srock','cacb'],['ictre','icpil','iccry','icrok'],['dshp','drib','dcor','chest'],['lvrok','lvcry','lvtre','lvlam'],['udtre','udtom','udlam','udrok']].forEach((p,i)=>CH[i].prop=p);
[['#7fae58','#8dbb62'],['#6f8f98','#7c9ca4'],['#a99873','#b5a47e'],['#4f7a5a','#588663'],['#847488','#908095'],['#dcae6c','#e6bb7a'],['#a9c6dc','#b8d2e6'],['#5f8f9c','#6a9ba8'],['#7e4a48','#8b5450'],['#5f5480','#6a5f8c']].forEach(([a,b],i)=>{CH[i].a=a;CH[i].b=b});
const TALL={round:78,xtre:74,palm:76,ictre:78,lvtre:74,udtre:76,dshp:70,icpil:56,lamp:58,udlam:58,lvlam:58,cact:54,dcor:54,jcry:50,xcry:50,iccry:48,lvcry:50,udtom:46,glow:44,mb:42,drib:48,xthn:46},propH=n=>TALL[n]||34;
const PIC={};const loadPic=(k,u)=>new Promise(r=>{const m=new Image();m.onload=()=>{PIC[k]=m;r()};m.onerror=()=>r();m.src=u});
const PICS=Promise.race([Promise.all([loadPic('mon','mon.webp'),loadPic('env','env.webp'),loadPic('mob2','mob2.webp'),...[0,1,2].map(c=>loadPic('h'+c,`hero${c}.webp`)),...['gold','hp','atk','spd','star','seal','shard','chest'].map(n=>loadPic('i_'+n,`i_${n}.webp`))]),new Promise(r=>setTimeout(r,12000))]);
for(let c=0;c<3;c++)for(let f=1;f<4;f++)PICS.then(()=>loadPic('h'+c+'f'+f,`hero${c}f${f}.webp`));
const cells={};function cell(i){if(cells[i])return cells[i];if(i>=200?!PIC.mob2:!PIC.mon)return null;const c=document.createElement('canvas');if(i>=200){const j=i-200;c.width=c.height=240;c.getContext('2d').drawImage(PIC.mob2,j%5*240,Math.floor(j/5)*240,240,240,0,0,240,240);return cells[i]=c}c.width=c.height=180;c.getContext('2d').drawImage(PIC.mon,i%10*180,Math.floor(i/10)*180,180,180,0,0,180,180);return cells[i]=c}
function cut(im,x,y,w,h,s=1){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,x,y,w,h,0,0,w*s,h*s);return c.toDataURL()}
// 한 장짜리 그림을 살아 움직이게: 통통 걷기, 뒤로 젖혔다가 앞으로 덮치기, 맞으면 납작
// 한 장 그림을 휘어서 만든 동작 장면. 몬스터마다 처음 나올 때 한 번만 만듭니다(걷기 8, 숨쉬기 4, 젖히기 2, 내리치기 3)
const RF={},RQ=[],rigTick=()=>{const f=RQ.shift();if(f)f()};
function warp(s,D){const W=s.width,c=document.createElement('canvas');c.width=c.height=W+72;const g=c.getContext('2d'),a=s.getContext('2d').getImageData(0,0,W,W).data,o=g.createImageData(W+72,W+72),d=o.data,N=W+72,R=[0,0];
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){const X=(u-36)/W,Y=(v-30)/W;D(X,Y,R);D(X-R[0],Y-R[1],R);const x=(X-R[0])*W,y=(Y-R[1])*W,x0=Math.floor(x),y0=Math.floor(y);if(x0<0||y0<0||x0>=W-1||y0>=W-1)continue;const fx=x-x0,fy=y-y0,q=(y0*W+x0)*4,w=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],k=[q,q+4,q+W*4,q+W*4+4];let A=0,r=0,G=0,b=0;for(let n=0;n<4;n++){const al=a[k[n]+3]*w[n];A+=al;r+=a[k[n]]*al;G+=a[k[n]+1]*al;b+=a[k[n]+2]*al}if(A<1)continue;const t=(v*N+u)*4;d[t]=r/A;d[t+1]=G/A;d[t+2]=b/A;d[t+3]=A}
  g.putImageData(o,0,0);return c}
function rig(i){if(RF[i])return RF[i];const s=cell(i);if(!s)return null;const[ty,h,m0,w0]=RIG[i],wing=ty==='f'?1.5:w0,spl=ty==='q'?m0:null,m=spl?.5:m0,F=.972,rb=ty==='q'?.3:ty==='w'?.25:ty==='s'?.8:ty==='f'?.5:.9,sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
  const mk=(st,bend,lean,bob,br,ph)=>(x,y,R)=>{const b=Math.max(0,h-y),e=x-m,a=Math.abs(e);bend*=1;let k=sm(h-.03,F,y),dx=0,dy=0;const be=bend*rb;
    if(ty==='b'||ty==='q'){let sd,far=1;if(spl){let v=-1,s=1;for(const q of spl){v+=s*2*sm(q-.025,q+.025,x);s=-s}sd=v}else{sd=sm(-.03,.03,e)*2-1;far=1-(wing?1:.75)*sm(wing?.17:.27,wing?.24:.42,a)}
      dx=-sd*(st<0&&!spl?st*.35:st*(spl?.5:1))*.085*k*far;dy=-Math.max(0,-sd*Math.cos(ph))*Math.abs(br)*(spl?.05:.075)*k*far}
    else if(ty==='w'){const q=sm(h-.1,F,y);dx=Math.sin(ph+x*19)*.03*q*(br?1:.35);dy=-Math.max(0,Math.sin(ph+x*19+1.2))*.045*q*Math.abs(br)}
    else if(ty==='s'){k=sm(h-.05,h+.25,y);dx=Math.sin(ph+y*5)*.022*(1-k)*(br?1.6:1);dy=Math.sin(ph+x*8)*.008}
    else if(ty==='g'){k=sm(h-.1,F,y);dx=Math.sin(ph+y*7+x*3)*.028*k*(br?1:.5)}
    else k=0;
    R[0]=dx+be*b+lean*b*b;R[1]=dy-bob*(1-k)+be*e*(1-k);
    if(wing){const q=Math.max(0,a-(ty==='f'?.1:.15))*sm(.1,.3,a);R[1]-=q*wing*Math.sin(ph)*.5}};
  const Q=[],J=(n,f)=>[...Array(n)].map((_,k)=>{const o={c:s,plain:1};Q.push(()=>{o.c=f(k);o.plain=0});return o});const walk=J(8,n=>{const f=n/8*Math.PI*2;return warp(s,mk(Math.sin(f),.05+Math.sin(f*2)*.02,Math.sin(f*2-.9)*.05,Math.abs(Math.cos(f))*.028,1,f))});
  const idle=J(4,n=>{const f=n/4*Math.PI*2;return warp(s,mk(0,Math.sin(f)*.012,Math.sin(f-.8)*.02,(1+Math.sin(f))*.007,0,f))});
  const back=J(2,n=>{const q=[.5,1][n];return warp(s,mk(-.35*q,-.2*q,-.12*q,-.012*q,0,wing?-1.4*q:0))}),hit=J(3,n=>{const q=[.55,1,.5][n];return warp(s,mk(.6*q,.3*q,.1*q,-.015*q,0,wing?1.5*q:0))});RQ.push(...Q);
  return RF[i]={walk,idle,back,hit}}
function putRig(g,i,x,y,face,h,p){const r=rig(i);if(!r)return;let c,dx=0,sx=1,sy=1;if(p.at>0){if(p.at>.24){c=r.back[p.at>.32?0:1];dx=-h*.04}else{const q=p.at/.24;c=r.hit[q>.75?0:q>.3?1:2];dx=h*.17*Math.sin(q*Math.PI)}}else if(p.mv)c=r.walk[Math.floor(p.f*1.9)%8];else c=RIG[i][0]==='f'?r.walk[Math.floor(p.f*1.5)%8]:r.idle[Math.floor(p.f*.35)%4];if(RIG[i][0]==='f')y-=h*(.24+Math.sin(p.f*.5)*.04);
  if(p.hit>0){sx+=p.hit*.7;sy-=p.hit*.9}const pl=c.plain,o=c.c,W=pl?o.width:o.width-72,k=h/W;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(x+dx*face,y);g.scale(face*k*sx,k*sy);const w=p.white?white(o):o;pl?g.drawImage(w,-W/2,-W*.972):g.drawImage(w,-W/2-36,-W*.972-30);g.restore()}
function putMon(g,i,x,y,face,h,p){const s=cell(i);if(!s)return;if(RIG[i])return putRig(g,i,x,y,face,h*1.08,p);let dx=0,dy=0,rot=0,sx=1,sy=1;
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
