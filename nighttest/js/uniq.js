// 이름 있는 중간보스: 가는 길마다 하나씩. 성질은 디아블로1·2의 이름 있는 적에게서 배우고, 이름과 사연은 우리 것
// 규칙: 바닥이 빨갛게 물든 자리만 아프다. 부하가 솟는 자리는 빨갛게 그리지 않는다. 맞는 너비와 그려진 너비는 같다
import {P as HP} from './beh.js';
const R=Math.random,TAU=Math.PI*2,pk=a=>a[R()*a.length|0];
// 이름, 별명, 바탕 괴물, 난이도(막), 지역, 성질, 부하 [종류, 수], 기술 [제 기술, 둘째 기술], 간격(초), 생명 배, 나타날 때 하는 말, 도움말
export const UQ=[
 ['썩은 이장 무르','마을 첫 무덤의 주인','zombie',0,0,['fast'],['zombie',8],['hands','fog'],3.2,15,'내 마을이다… 다들… 일어나라…','땅에서 손이 올라옵니다. 멈추지 말고 방향을 바꾸며 걸으세요'],
 ['꼬마 대장 픽','불붙은 막대를 든 놈','imp',0,0,['fire'],['imp',14],['raise','toss'],4.2,20,'키킥! 또 일어나! 또!','쓰러진 꼬마를 다시 세웁니다. 대장부터 잡으세요'],
 ['갈고리 도살자 바르','고기 냄새를 따라온 자','bloat',0,0,['strong'],['stalker',4],['hook','charge'],4.2,17,'신선하군.','갈고리에 걸리면 끌려갑니다. 끌려갔다면 바로 뒤로 빠지세요'],
 ['까마귀 여왕 로웬','한때 사냥꾼들의 대장','archer',0,1,['multi'],['skeleton',8],['comb','bell'],4.8,20,'내 활잡이들아. 흙을 털고 서라.','화살은 줄지어 옵니다. 줄과 줄 사이에 서세요'],
 ['무덤지기 카락','번개에 세 번 맞은 기사','sknight',0,1,['light','fast'],['skeleton',6],['cross','storm'],4.2,9,'하늘이 나를 세 번 불렀다.','번개는 세 번 칩니다. 줄 사이로 한 걸음씩 옮기세요'],
 ['탑의 백작부인 이렌','피로 목욕하던 여주인','witch',0,1,['fire'],['stalker',5],['coffin','wall'],5,13,'젊은 피구나. 반갑기도 해라.','불이 빙 둘러섭니다. 터진 곳으로 빠져나가세요'],
 ['망치 잃은 대장장이 돈','제 손으로 제 눈을 지진 자','mummy',0,2,['strong','stone'],['sknight',4],['anvil','slam'],4.2,9,'쇠가… 식었다…','망치질이 한 걸음씩 다가옵니다. 옆으로 비키세요'],
 ['알을 밴 여왕 실카','천장에서 기다리는 것','beetle',0,2,['curse'],['beetle',7],['burrow','web'],4.6,19,'(다리 여덟 개가 한꺼번에 움직입니다)','땅속으로 사라지면 발밑에서 올라옵니다'],
 ['서리 사수 에일','얼어 죽은 정찰대의 우두머리','archer',1,0,['cold','multi'],['archer',5],['snipe','spiral'],4.6,20,'숨을 참아라. 하얗게 보인다.','겨눈 줄이 보이면 옆으로 비키세요'],
 ['굶주린 형제 그룸','눈 속에서 형을 먹은 동생','stalker',1,0,['fast','strong'],['stalker',7],['devour','charge'],3.8,16,'형은 따뜻했어.','시체를 먹고 살아납니다. 먹는 동안 세게 때리면 토합니다'],
 ['뼈를 세는 자 오숨','남의 뼈로 제 몸을 잇는 자','skeleton',1,1,['stone','cold'],['skeleton',10],['spear','raise'],4.2,20,'하나가 모자라다. 네 것으로 하지.','부하 뼈가 곁에 있을수록 단단합니다. 부하부터 치우세요'],
 ['달의 사냥개 바르그','왕의 사냥터를 지키던 개','wolf',1,1,['fast'],['wolf',5],['pack','leap'],3.6,12,'(목줄이 끊긴 채로 웃고 있습니다)','떼가 둘러싸고 함께 덮칩니다. 줄이 없는 쪽으로 빠지세요'],
 ['얼음 기도서 사제','기도를 거꾸로 외우는 자','witch',1,2,['cold','curse'],['knight',4],['halo','ring'],4.6,13,'네 이름을 얼음에 적어 주마.','얼음 고리 한가운데가 안전합니다. 그다음엔 나오세요'],
 ['독을 마신 순례자 하단','성배를 바꿔치기한 자','mummy',1,2,['tele'],['mummy',5],['decoy','fog'],3.4,9,'한 모금만… 더…','가짜를 세워 둡니다. 빨리 부수면 터지지 않습니다'],
 ['불씨 먹는 아이 잔','재 속에서 태어난 꼬마','imp',2,0,['fire','fast'],['imp',18],['blaze','toss'],4.2,26,'뜨거운 거 줘!','당신 둘레를 불로 그립니다. 다 그리기 전에 나오세요'],
 ['퍼뜨리는 자 말룸','병을 나르는 수레꾼','bloat',2,0,['multi'],['bloat',6],['swell','bomb'],4.4,18,'나눠 가지면… 덜 아프다…','부푼 놈을 먼저 잡으면 안 터집니다. 떼 속에서 터지면 떼도 다칩니다'],
 ['쇠사슬 형리 토르빈','용암에 담금질한 형리','sknight',2,1,['strong','fire'],['sknight',5],['gallows','slam'],4,10,'형을 집행한다.','네 줄 가운데 서 있다가, 가운데가 빨개지면 나오세요'],
 ['번개를 먹은 사제 셋','의회에서 마지막까지 살아남은 자','witch',2,1,['light','multi'],['wolf',5],['hydra','storm'],4.6,14,'세 머리가 모두 너를 본다.','머리 셋이 땅에서 솟습니다. 셋 사이에서 벗어나세요'],
 ['갑옷만 남은 대장 이즈','제 군대에 등을 찔린 장군','knight',2,2,['cold','strong'],['knight',4],['march','ring'],4,9,'부하를 믿지 마라.','칼바람이 줄지어 옵니다. 빈 칸으로 지나가세요'],
 ['문을 잠그는 자 세이스','용의 방 열쇠를 쥔 자','knight',2,2,['tele','curse'],['archer',7],['doors','bell'],4.4,10,'여기서부터는 아무도 못 지나간다.','문이 열리면 문과 문을 잇는 줄에서 비키세요']];
const live=(s,m,t,f)=>s.later.push({t,f:()=>{if(m.hp>0&&!s.over)f()}});
const tel=(s,k,x,y,d,a,w,hw)=>s.emit('tel',k,x|0,y|0,d,a,w,hw);
const C=Math.cos,N=Math.sin,at2=Math.atan2,hyp=Math.hypot;
// 둥근 자리: 예고하고 t초 뒤 친다
const cir=(s,m,x,y,r,t,k,el='',ev='boom',f)=>{tel(s,'c',x,y,r,0,t);live(s,m,t,()=>{s.emit(ev,x|0,y|0,r);s.blast(x,y,r,m.dm*k,el);f?.(x,y)})};
// 곧은 자리: 예고한 너비 그대로 친다
const lin=(s,m,x,y,a,L,hw,t,k,el='',ev='spikes')=>{tel(s,'l',x,y,L,a,t,hw);live(s,m,t,()=>{ev=='beam'?s.emit('beam',x|0,y|0,x+C(a)*L|0,y+N(a)*L|0,0):s.emit(ev,x|0,y|0,L,a);s.line({x,y},L,a,hw,m.dm*k,el)})};
// 제자리에 선다
const hold=(m,t)=>{m.stun=Math.max(m.stun,t)};
// 쏘기 전 몸짓: 제자리에 서서 둘레가 빨개진다
const cue=(s,m,t,f)=>{hold(m,t);tel(s,'c',m.x,m.y,70,0,t);live(s,m,t,()=>{s.blast(m.x,m.y,70,m.dm*.5);f()})};
// 앞으로 갈 자리
const ahead=(q,k)=>[q.x+(q.vx||0)*k,q.y+(q.vy||0)*k];
const rise=(s,x,y)=>s.emit('rise',x|0,y|0,1);
// 화살: 정해진 길이만 난다
const shot=(s,x,y,a,v,dm,el,t)=>{s.foe({x,y},a,v,dm,el);s.pj[s.pj.length-1].life=t};
export const AB={
 // ── 1막
 // 걸어가는 앞길에서 손이 올라온다
 hands(s,m){for(let i=0;i<3+(m.rg?2:0);i++)live(s,m,i*.5,()=>{const q=s.near(m.x,m.y);if(!q)return;const[x,y]=ahead(q,i%2?30:95);tel(s,'c',x,y,62,0,.85);live(s,m,.85,()=>{rise(s,x,y);for(const z of s.alive())if(hyp(z.x-x,z.y-y)<62){s.wound(z,m.dm*.9);z.fz=Math.max(z.fz,1.1)}if(s.mobs.length<140)s.add('zombie',x,y,{hp:.8,q:1,x:{st:0}})})})},
 // 지나간 자리마다 독 안개
 fog(s,m){for(let i=0;i<3+(m.rg?2:0);i++)live(s,m,i*.45,()=>s.pool(m.x,m.y,64,4,m.dm*.35,'hex'))},
 // 쓰러진 것들을 다시 세운다. 없으면 다른 기술
 raise(s,m,h){const L=s.corp.filter(c=>hyp(c.x-m.x,c.y-m.y)<430).slice(0,6);if(!L.length)return AB[m.ab.find(k=>k!='raise')||'toss'](s,m,h);s.emit('roar',m.id);for(const c of L){s.corp.splice(s.corp.indexOf(c),1);rise(s,c.x,c.y);live(s,m,.6,()=>s.add(c.k=='loot'?'imp':c.k,c.x,c.y,{hp:.8,q:1,x:{st:0,ld:m}}))}},
 // 불붙은 막대를 던진다
 toss(s,m){for(let i=0;i<4+(m.rg?2:0);i++)live(s,m,i*.28,()=>{const q=s.near(m.x,m.y);if(!q)return;const[a,b]=ahead(q,i?60:0),x=a+(i?(R()-.5)*190:0),y=b+(i?(R()-.5)*190:0);s.emit('meteor',x|0,y|0,.95,66);cir(s,m,x,y,66,.95,.9,'fire','boom',()=>s.pool(x,y,44,2,m.dm*.3,'fire'))})},
 // 갈고리: 걸리면 끌려가고, 곧바로 내려친다
 hook(s,m,h){const x=m.x,y=m.y,a=at2(h.y-y,h.x-x);hold(m,1);tel(s,'l',x,y,440,a,.85,30);live(s,m,.85,()=>{s.emit('spikes',x|0,y|0,440,a);for(const q of s.alive()){const u=q.x-x,v=q.y-y,f=u*C(a)+v*N(a);if(f<0||f>440||Math.abs(u*N(a)-v*C(a))>30||q.inv>0)continue;s.wound(q,m.dm*.8);q.fz=Math.max(q.fz,.5);hold(m,1.2);if(!q.remote&&!s.cv)for(let k=1;k<9;k++)live(s,m,k*.03,()=>{const d=hyp(m.x-q.x,m.y-q.y);if(d>100&&!q.dead){const e=Math.min(44,d-100)/d;q.x+=(m.x-q.x)*e;q.y+=(m.y-q.y)*e}});live(s,m,.3,()=>cir(s,m,m.x,m.y,135,.9,1.4,'','quake'))}})},
 // 거듭 내리 들이받는다
 charge(s,m){for(let i=0;i<2+(s.di%3>1||m.rg?1:0);i++)live(s,m,i*1.05,()=>{const q=s.near(m.x,m.y);if(!q)return;const x=m.x,y=m.y,a=at2(q.y-y,q.x-x);tel(s,'l',x,y,400,a,.68,46);hold(m,.68);live(s,m,.68,()=>{for(let k=1;k<=6;k++)live(s,m,k*.045,()=>{m.x=x+C(a)*380*k/6;m.y=y+N(a)*380*k/6;if(s.cv&&!s.free(m.x,m.y)){m.x=x;m.y=y}k%3||s.emit('quake',m.x|0,m.y|0,40)});s.line({x,y},400,a,46,m.dm*1.5)})})},
 // 화살이 빗살처럼 지나간다: 첫 빗살의 틈이 둘째 빗살의 길이 된다
 comb(s,m,h){const a=at2(h.y-m.y,h.x-m.x),cx=h.x,cy=h.y;hold(m,.8);for(let w=0;w<2+(m.rg?1:0);w++)live(s,m,w*.9,()=>{for(let i=-2;i<3;i++){const o=i*134+w%2*67,x=cx-C(a)*270-N(a)*o,y=cy-N(a)*270+C(a)*o;tel(s,'l',x,y,540,a,.95,30);live(s,m,.95,()=>shot(s,x,y,a,560,m.dm*.8,'arrow',.97))}})},
 // 둘레의 땅에서 떼가 솟는다
 bell(s,m,h){const n=s.mobs.length>130?4:9;s.emit('roar',m.id);for(let i=0;i<n;i++){const a=i*TAU/n,x=h.x+C(a)*240,y=h.y+N(a)*240;rise(s,x,y);live(s,m,.8,()=>s.add(s.zone?'skeleton':'zombie',x,y,{hp:.8,q:1,x:{st:0,ld:m}}))}},
 // 세 번 치는 번개: 여섯 갈래가 칠 때마다 돌아간다
 cross(s,m){const o=R()*TAU;for(let i=0;i<3+(m.rg?1:0);i++)live(s,m,i*.85,()=>{hold(m,.85);for(let k=0;k<6;k++)lin(s,m,m.x,m.y,o+i*TAU/12+k*TAU/6,460,32,.8,1,'light','beam');live(s,m,.8,()=>s.emit('sky',m.x|0,m.y|0,60))})},
 // 쫓아오는 벼락
 storm(s,m){for(let i=0;i<5+(s.di%3)*2;i++)live(s,m,i*.34,()=>{const q=s.near(m.x,m.y);if(!q)return;const[x,y]=ahead(q,50);cir(s,m,x,y,70,.72,1.1,'light','sky')})},
 // 불로 짠 관: 빙 둘러선 불에 터진 곳이 하나 있고, 가운데로 불덩이가 떨어진다
 coffin(s,m,h){const[x,y]=ahead(h,40),n=12,g=R()*n|0;for(let i=0;i<n;i++)if((i-g+n)%n>2){const a=i*TAU/n,X=x+C(a)*178,Y=y+N(a)*178;tel(s,'c',X,Y,46,0,.95);live(s,m,.95,()=>s.pool(X,Y,46,2.9,m.dm*.4,'fire'))}live(s,m,1.5,()=>{s.emit('meteor',x|0,y|0,1,118);cir(s,m,x,y,118,1,1.1,'fire')})},
 // 길을 막는 불벽
 wall(s,m,h){const a=at2(h.y-m.y,h.x-m.x)+TAU/4,[cx,cy]=ahead(h,90);for(let i=-4;i<=4;i++){const x=cx+C(a)*i*74,y=cy+N(a)*i*74;tel(s,'c',x,y,46,0,.85);live(s,m,.85,()=>s.pool(x,y,46,3.6,m.dm*.4,'fire'))}},
 // 한 걸음씩 다가오는 망치질
 anvil(s,m,h){const a=at2(h.y-m.y,h.x-m.x),x=m.x,y=m.y;hold(m,1.3);for(const b of m.rg?[-.55,0,.55]:[0])for(let i=0;i<4;i++)live(s,m,i*.24,()=>cir(s,m,x+C(a+b)*(70+i*118),y+N(a+b)*(70+i*118),72,.8,1.3,'','quake'))},
 // 땅을 내려쳐 갈라지는 줄기 다섯
 slam(s,m,h){const a=at2(h.y-m.y,h.x-m.x),x=m.x,y=m.y;hold(m,.95);for(let i=-2;i<=2;i++)lin(s,m,x,y,a+i*.62,430,34,.95,1.1);live(s,m,.95,()=>s.emit('quake',x|0,y|0,110))},
 // 땅속으로 숨었다가 발밑에서 솟는다
 burrow(s,m){rise(s,m.x,m.y);m.st=3;m.at=9;const n=m.rg?2:1;for(let i=0;i<n;i++)live(s,m,.6+i*1.2,()=>{const q=s.near(m.x,m.y);if(!q){m.st=0;return}const[x,y]=ahead(q,55);tel(s,'c',x,y,105,0,1);live(s,m,1,()=>{m.x=x;m.y=y;if(i==n-1){m.st=0;m.at=0;m.cd=.8;hold(m,.7)}s.emit('quake',x|0,y|0,105);s.blast(x,y,105,m.dm*1.3)})})},
 // 거미줄: 맞으면 느려지고, 알에서 새끼가 나온다
 web(s,m,h){cue(s,m,.55,()=>{const a=at2(h.y-m.y,h.x-m.x);for(let i=-3;i<=3;i++)if(i)s.foe(m,a+i*.2,240,m.dm*.35,'frost');for(let i=0;i<3;i++){const x=m.x+(R()-.5)*240,y=m.y+(R()-.5)*240;rise(s,x,y);live(s,m,1.1,()=>s.add('beetle',x,y,{hp:.5,sp:1.1,q:1,x:{st:0,at:0,ld:m}}))}})},
 // ── 2막
 // 겨누고 쏘기를 세 번
 snipe(s,m){for(let i=0;i<3+(m.rg?1:0);i++)live(s,m,i*.72,()=>{const q=s.near(m.x,m.y);if(!q)return;const[tx,ty]=ahead(q,i%2?75:0),a=at2(ty-m.y,tx-m.x),x=m.x,y=m.y;hold(m,.72);tel(s,'l',x,y,660,a,.72,24);live(s,m,.72,()=>shot(s,x,y,a,570,m.dm,'frost',1.2))})},
 // 빙글빙글 도는 화살 비
 spiral(s,m){cue(s,m,.6,()=>{const o=R()*TAU,el=m.mo.includes('cold')?'frost':'hex',w=R()<.5?-1:1,n=m.rg?3:2;for(let i=0;i<22;i++)live(s,m,i*.07,()=>{for(let k=0;k<n;k++)s.foe(m,o+w*i*.3+k*TAU/n,200,m.dm*.5,el)})})},
 // 시체를 먹고 살아난다. 먹는 동안 세게 맞으면 토하고 비틀거린다
 devour(s,m,h){const L=s.corp.filter(c=>hyp(c.x-m.x,c.y-m.y)<300).slice(0,5);if(!L.length)return AB.charge(s,m,h);const h0=m.hp;hold(m,1.5);for(const c of L)rise(s,c.x,c.y);live(s,m,1.45,()=>{if(h0-m.hp>m.mx*.05){hold(m,1.6);s.emit('say','먹던 것을 토했습니다. 지금 때리세요','good');return}for(const c of L){const i=s.corp.indexOf(c);if(i<0)continue;s.corp.splice(i,1);s.emit('soul',c.x|0,c.y|0,0);m.hp=Math.min(m.mx,m.hp+m.mx*.025)}AB.charge(s,m,h)})},
 // 뼈 창 세 줄
 spear(s,m){for(let i=0;i<3;i++)live(s,m,i*.55,()=>{const q=s.near(m.x,m.y);if(!q)return;const a=at2(q.y-m.y,q.x-m.x);hold(m,.78);for(const b of m.rg?[-.4,0,.4]:[0])lin(s,m,m.x,m.y,a+b,470,34,.78,1)})},
 // 떼가 둘러싸고 함께 덮친다
 pack(s,m,h){const L=s.mobs.filter(q=>q.ld===m&&q.hp>0&&q.st!=7&&hyp(q.x-h.x,q.y-h.y)<440).slice(0,4);if(L.length<2){s.emit('roar',m.id);for(let i=0;i<2;i++){const a=R()*TAU,x=h.x+C(a)*270,y=h.y+N(a)*270;rise(s,x,y);live(s,m,.6,()=>s.add('wolf',x,y,{hp:1.2,x:{st:0,el:1,ld:m,mo:[]}}))}}for(const q of L){const a=at2(h.y-q.y,h.x-q.x);q.st=7;q.at=q.aw=1.3;q.done=0;q.gx=C(a);q.gy=N(a);tel(s,'l',q.x,q.y,310,a,.8,40)}live(s,m,.9,()=>AB.leap(s,m,s.near(m.x,m.y)||h))},
 // 머리 위로 뛰어 덮친다
 leap(s,m,h){const[x,y]=ahead(h,40);hold(m,.72);tel(s,'c',x,y,95,0,.78);live(s,m,.78,()=>{s.emit('blink',m.x|0,m.y|0);m.x=x;m.y=y;if(s.cv&&!s.free(x,y)){m.x=h.x;m.y=h.y}s.emit('quake',m.x|0,m.y|0,95);s.blast(m.x,m.y,95,m.dm*1.4)})},
 // 얼음 고리: 한가운데가 안전하고, 그다음엔 한가운데가 얼어붙는다
 halo(s,m,h){const x=h.x,y=h.y,r0=92,r1=300;s.emit('tel','o',x|0,y|0,r1,0,1,r0);live(s,m,1,()=>{for(let i=0;i<6;i++){const a=i*TAU/6;s.emit('frost',x+C(a)*195|0,y+N(a)*195|0,88)}s.donut(x,y,r0,r1,m.dm*1.1,'cold');cir(s,m,x,y,r0+6,.85,1.2,'cold','frost')})},
 // 틈이 하나 있는 얼음 고리
 ring(s,m){const el=m.mo.includes('cold')?'frost':'bolt';cue(s,m,.6,()=>{for(let w=0;w<2+(s.di>2||m.rg?1:0);w++)live(s,m,w*.7,()=>{const g=R()*26|0;for(let i=0;i<26;i++)if((i-g+26)%26>3)s.foe(m,i*TAU/26,170,m.dm*.5,el)})})},
 // 가짜를 세우고 사라진다. 부수지 못하면 독으로 터진다
 decoy(s,m,h){const n=2+(m.rg?1:0),o=R()*TAU;s.emit('blink',m.x|0,m.y|0);for(let i=0;i<=n;i++){const a=o+i*TAU/(n+1),x=h.x+C(a)*210,y=h.y+N(a)*210;s.emit('blink',x|0,y|0);if(i==n){m.x=x;m.y=y;break}const q=s.add('mummy',x,y,{hp:1.6,x:{st:0,el:1,sc:1.6,mo:[],cd:9}});live(s,m,3.2,()=>{if(!s.mobs.includes(q))return;const X=q.x,Y=q.y;hold(q,2);tel(s,'c',X,Y,94,0,.9);live(s,m,.9,()=>{if(!s.mobs.includes(q))return;s.kill(q,null,'phys',1);s.emit('boom',X|0,Y|0,94);s.blast(X,Y,94,m.dm*1.2,'hex');s.pool(X,Y,64,3,m.dm*.35,'hex')})})}},
 // ── 3막
 // 사냥꾼 둘레를 달리며 불로 그린다
 blaze(s,m,h){const x=h.x,y=h.y,X=m.x,Y=m.y,o=at2(Y-y,X-x),w=R()<.5?-1:1,n=m.rg?12:10;for(let i=-2;i<n;i++)live(s,m,(i+2)*.15,()=>{const a=o+w*Math.max(0,i)*.47,tx=x+C(a)*205,ty=y+N(a)*205,k=Math.min(1,(i+3)/3);m.x=X+(tx-X)*k;m.y=Y+(ty-Y)*k;if(i>=0){m.x=tx;m.y=ty;s.pool(tx,ty,46,2.6,m.dm*.35,'fire')}hold(m,.2)})},
 // 떼를 부풀려 터뜨린다. 떼도 함께 다친다
 swell(s,m,h){const L=s.mobs.filter(q=>q.el<2&&!q.sw_&&q.hp>0&&q.st!=3&&q.k!='grave'&&q.k!='loot'&&hyp(q.x-h.x,q.y-h.y)<330).sort(()=>R()-.5).slice(0,4+(m.rg?2:0));if(L.length<2)return AB.bomb(s,m,h);for(const q of L){q.sw_=1;hold(q,1.3);const x=q.x,y=q.y;tel(s,'c',x,y,92,0,1.15);live(s,m,1.15,()=>{if(!s.mobs.includes(q))return;s.emit('boom',x|0,y|0,92);s.kill(q,null,'fire',1);s.blast(x,y,92,m.dm*1.2,'hex');for(const z of s.inR(x,y,92))if(z.el<2)s.hurt(z,z.mx*.6,h,'mag',(z.x-x)/92,(z.y-y)/92,1)})}},
 // 시체를 부풀려 터뜨린다
 bomb(s,m,h){const L=s.corp.filter(c=>hyp(c.x-h.x,c.y-h.y)<330).slice(0,7);for(const c of L){s.corp.splice(s.corp.indexOf(c),1);cir(s,m,c.x,c.y,84,1,1.2,'hex')}if(L.length<3)AB.fog(s,m,h)},
 // 형틀: 네 줄이 우물 정 자로 떨어지고, 다음은 한가운데
 gallows(s,m,h){const o=R()*TAU/4;for(let w=0;w<1+(m.rg?1:0);w++)live(s,m,w*1.9,()=>{const q=s.near(m.x,m.y)||h,x=q.x,y=q.y;for(let i=0;i<4;i++){const a=o+w*TAU/8+(i>1?TAU/4:0),e=i%2?78:-78;lin(s,m,x-C(a)*290-N(a)*e,y-N(a)*290+C(a)*e,a,580,32,.95,1.1)}live(s,m,.8,()=>cir(s,m,x,y,74,.95,1.3,'fire'))})},
 // 번개 뿜는 머리 셋을 땅에 심는다
 hydra(s,m,h){for(let i=0;i<3+(m.rg?1:0);i++){const a=i*TAU/3+R(),x=h.x+C(a)*250,y=h.y+N(a)*250;rise(s,x,y);for(let k=0;k<4;k++)live(s,m,1+k*.75,()=>{const q=s.near(x,y);if(!q)return;const b=at2(q.y-y,q.x-x);for(let j=-1;j<2;j++)s.foe({x,y},b+j*.24,230,m.dm*.45,'bolt')})}},
 // 줄지어 오는 칼바람: 빈 칸으로 지나간다
 march(s,m,h){cue(s,m,.6,()=>{const a=at2(h.y-m.y,h.x-m.x),x=m.x,y=m.y;let g=(R()*5|0)-2;for(let w=0;w<2+(m.rg?1:0);w++){const G=g;g=-g+(R()<.5?0:1);live(s,m,w*.95,()=>{for(let i=-6;i<7;i++)if(Math.abs(i-G)>1){const o=i*50;s.foe({x:x-N(a)*o,y:y+C(a)*o},a,165,m.dm*.6,'frost')}})}})},
 // 문 셋이 열리고, 문에서 건너편으로 화살길이 난다
 doors(s,m,h){const o=R()*TAU,n=3+(m.rg?2:0),x=h.x,y=h.y,D=[];for(let i=0;i<n;i++){const a=o+i*TAU/n,X=x+C(a)*250,Y=y+N(a)*250;D.push([X,Y]);s.emit('blink',X|0,Y|0);tel(s,'l',X,Y,500,a+Math.PI,1,28);for(let k=0;k<2;k++)live(s,m,1+k*.16,()=>shot(s,X,Y,a+Math.PI,560,m.dm*.8,'arrow',.9))}live(s,m,1.7,()=>{const[X,Y]=pk(D);s.emit('blink',m.x|0,m.y|0);if(!s.cv||s.free(X,Y)){m.x=X;m.y=Y}s.emit('blink',m.x|0,m.y|0)})}};
export const P={...HP,
 // 그 지역의 이름 있는 적 하나를 데려온다
 uniq(h){const A=this.di%3,L=UQ.map((u,i)=>i).filter(i=>UQ[i][3]==A&&UQ[i][4]==this.zone&&!(this.uqd??=[]).includes(i));if(!L.length)return 0;const i=pk(L),[nm,ti,k,,,mo,[mk,mn],ab,cd,hm,say,tip]=UQ[i];this.uqd.push(i);const an=R()*TAU,m=this.put(k,h,an),e=this.D.eh||1;
  Object.assign(m,{st:0,at:0,el:2,uq:i+1,mo:[...mo],hp:m.hp*hm*4.3*e,mx:m.mx*hm*4.3*e,dm:m.dm*(mo.includes('strong')?3:2.3),sp:m.sp*(mo.includes('fast')?1.45:1.12),sc:1.75,w:7,nm,tl:3,ab,ai:0,ac:2.5,acd:cd});if(this.di)m.au=pk(['drum','gore','rime']);
  for(let j=0;j<mn;j++){const q=this.add(mk,m.x+(R()-.5)*180,m.y+(R()-.5)*200,{hp:1.9,x:{el:1,st:0,ld:m}});q.mo=mo.filter(z=>z=='fast');q.sp=Math.max(q.sp,m.sp*.9)}this.calm=this.ft+14;this.emit('uq',m.id,nm,ti,say);live(this,m,4,()=>this.emit('say',tip,'good'));return 1},
 // 매 걸음: 기술 쓰기. 생명이 40% 아래면 한 번 성을 내고 더 자주, 더 크게 쓴다
 uqAct(m,h,d,dt){if(!m.uq||!m.ab)return;if(!m.rg&&m.hp<m.mx*.4){m.rg=1;m.sp*=1.12;m.ac=Math.max(m.ac,.9);hold(m,.8);this.emit('roar',m.id);this.emit('phase',m.id,1);return}
  if(d>620)return;if((m.ac-=dt)<0){const q=this.near(m.x,m.y)||h,a=m.ab[m.ai++%m.ab.length];m.ac=m.acd*(.9+R()*.25)*(m.rg?.78:1);AB[a](this,m,q);this.emit('uqa',m.id,a)}},
 // 다친 몫: 뼈를 세는 자는 곁의 부하 뼈가 갑옷이다
 uqCut(m,dm){if(m.uq!=11)return dm;let n=0;for(const q of this.mobs)if(q.ld===m&&hyp(q.x-m.x,q.y-m.y)<320)n++;return dm*Math.max(.45,1-.08*n)},
 // 쓰러질 때: 부하가 차례로 무너지고 둘레가 밀려나며, 좋은 것을 남긴다
 uqDown(m){this.emit('uqd',m.x|0,m.y|0,m.nm,m.uq);this.emit('quake',m.x|0,m.y|0,200);for(const q of this.mobs){const x=q.x-m.x,y=q.y-m.y,d=hyp(x,y)||1;if(q.ld===m)this.later.push({t:.25+Math.min(.9,d/500),f:()=>this.kill(q,null,'phys',0)});else if(d<360&&q.el<2&&q.k!='grave'){q.kx+=x/d*260/q.w;q.ky+=y/d*260/q.w;hold(q,.8)}}
  for(const q of this.heroes)if(!q.dead){this.drop(q,m,2.4,1,6,'rare');this.drop(q,m,2,2,4);this.emit('stone',q.id,m.x|0,m.y+30|0);for(let i=0;i<5;i++)this.emit('gold',q.id,m.x+(R()-.5)*150|0,m.y+(R()-.5)*150|0,Math.round((7+R()*8)*this.D.gold*(1+q.st.gf/100)))}}};
export const UQN=new Set(UQ.map(u=>u[0]));
