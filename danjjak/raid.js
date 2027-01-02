/* 보스 레이드와 변신석.
   보스가 가만히 맞지 않고 재주를 부린다. 미리 보여 주고(빨간 칸·파란 칸·금 간 방패), 친구를 옮겨 막는다.
   판 하나는 준비 30초 + 결전. 웨이브 대신 10초짜리 '라운드'가 돌며 재료가 들어온다 */
import {DM as Math,mix} from './dm.js';import {TILES} from './core.js';
export const RAIDS=['raid1','raid2','raid3'];
/** base 규칙을 빌릴 난이도, hp 보스 체력, sh 보호막 비율, gap 재주 사이(초), red 빨간 칸 수, ko 잡히는 시간 */
export const RAID={
 raid1:{base:'normal',n:30,k:'c_storm',name:'천둥왕',hp:2.6e7,def:0,gap:13,warn:5,red:7,ko:9,T:240,gold:1100,stone:420,slime:12,add:900,fin:['slam','chain','adds']},
 raid2:{base:'hell',n:30,k:'c_kraken',name:'심해의 왕',hp:9e8,def:150,gap:11.5,warn:4.5,red:9,ko:11,T:240,gold:1400,stone:560,slime:16,add:2e4,fin:['slam','chain','guard','adds']},
 raid3:{base:'abyss',n:30,k:'gi_king',name:'거인 대왕',hp:1.6e11,def:400,gap:10,warn:4,red:11,ko:13,T:240,gold:1800,stone:760,slime:20,add:3e5,fin:['slam','chain','guard','adds']}};
/* ---------- 변신석 여섯 가지. n번째 공격마다, v 한 방 공격력 %  [일반, 희귀, 영웅] */
export const MODG=['일반','희귀','영웅'];
export const MODS={
 meteor:{name:'별똥별',ic:'flame',n:[12,11,10],v:[500,800,1300],sp:[-10,-10,-10],desc:(v,n)=>`${n}번째 공격마다 큰 별똥별이 떨어져 주위에 공격력 ${v}% 피해. 대신 공격 속도 -10%`},
 chain:{name:'번개',ic:'bolt',n:[10,9,8],v:[140,230,380],desc:(v,n)=>`${n}번째 공격마다 번개가 적 다섯을 타고 가며 공격력 ${v}% 피해`},
 frost:{name:'서리',ic:'snow',n:[14,12,10],v:[120,200,320],desc:(v,n)=>`${n}번째 공격마다 둘레를 1초 얼리고 공격력 ${v}% 피해`},
 lava:{name:'용암',ic:'flame',n:[14,13,12],v:[90,150,250],desc:(v,n)=>`${n}번째 공격마다 바닥이 끓어 네 번에 걸쳐 공격력 ${v}% 피해`},
 hunter:{name:'사냥꾼',ic:'skull',n:[8,8,7],v:[260,420,700],desc:(v,n)=>`${n}번째 공격마다 보스에게만 공격력 ${v}% 추가 피해`},
 echo:{name:'메아리',ic:'star',n:[16,13,10],v:[0,0,0],desc:(v,n)=>`${n}번째 공격 뒤에 세 번을 바로 더 공격해요`}};
export const MODV=(k,g)=>{const m=MODS[k];return m?{n:m.n[g],v:m.v[g],sp:m.sp?.[g]||0}:{n:1e9,v:0}};
export const modDesc=(k,g)=>MODS[k].desc(MODS[k].v[g],MODS[k].n[g]);
/* ---------- 판 */
const side=(S,t)=>[t[0],S.i?-t[1]:t[1]];
export const raidOn=(g,R,key)=>{g.life=g.maxLife=5;g.waveT=10;for(const S of g.side){S.bountyNext=0;S.gold+=R.gold;S.stone+=R.stone;S.slime=Math.min(S.slimeMax,R.slime);S.slimeCost=g.hire(S)}g.raid={key,R,p:null,t:0,ph:0,n:0,fail:0,ok:0,boss:null,prep:30,T:R.T,last:'',lab:'준비 30초. 친구를 모으세요',
 tick(g){g.wave++;g.waveT=10;g.waveL=10;const w=g.wave;for(const S of g.side){S.gold+=90+w*6;S.stone+=26+w*2}g.all();if(w==3&&!this.boss)this.enter(g)},
 hurry(g){if(!this.boss&&g.time>1){g.wave=2;g.waveT=.05}return true},
 enter(g){const e=g.spawn(0,R.k,R.hp,0,3,0,{def:R.def,K:'raid',name:R.name,raid:1,bg:0,bs:0,bw:3});this.boss=e;g.bossT=R.T;this.t=6;this.lab='보스가 왔어요';g.e({t:'boss',e,name:R.name,center:1,gim:'빨간 칸은 비우고, 파란 칸은 채우세요'})},
 step(g,dt){const e=this.boss;if(!e||e.dead)return;if(e.vulR>0&&(e.vulR-=dt)<=0){e.vul=0;this.lab=''}const f=e.hp/e.max,ph=f<.3?2:f<.65?1:0;if(ph>this.ph){this.ph=ph;this.t=Math.min(this.t,1.5);g.gim('phase',e,{n:ph})}
  const p=this.p;if(p){p.t-=dt;if(p.k=='guard'&&e.sh<=0){this.done(g,true);return}if(p.t<=0)this.done(g);return}
  if((this.t-=dt)>0)return;const L=R.fin.filter(k=>k!=this.last&&!(k=='adds'&&this.n<2));const k=L[g.r()*L.length|0];this.last=k;this.n++;this.cast(g,k)},
 cast(g,k){const e=this.boss,hard=this.ph;const T=R.warn-(hard>1?.6:0);if(k=='adds'){const n=4+hard*2;for(let i=0;i<n;i++)g.at(i*.5,()=>{for(const l of[0,1])g.spawn(l,g.hi>2?'x_abyss2':g.hi>1?'x_hell2':'e_kn',R.add*(1+this.ph*.5),0,0,1.15,{adds:1,s:.62})});this.t=R.gap-hard*2;this.lab='졸개가 몰려와요';g.gim('summonAdds',e);return}
  const p=this.p={k,t:T,T,tiles:[[],[]]};
  if(k=='slam'){for(const S of g.side){const M=mix(S.units.slice(),()=>g.r()),big=M.filter(u=>u.d.g>4),own=[...big.slice(0,2+(hard>0?1:0)),...M.filter(u=>u.d.g<5).slice(0,2)].map(u=>[u.x,u.z]),no=big.slice(2+(hard>0?1:0)),all=mix(TILES.map(t=>side(S,t)),()=>g.r());for(const t of all)if(own.length<R.red+hard*2&&!own.some(o=>o[0]==t[0]&&o[1]==t[1])&&!no.some(u=>u.x==t[0]&&u.z==t[1]))own.push(t);p.tiles[S.i]=own}this.lab='빨간 칸에서 친구를 빼세요!'}
  if(k=='chain'){for(const S of g.side){const fr=mix(TILES.map(t=>side(S,t)).filter(t=>!S.units.some(u=>u.x==t[0]&&u.z==t[1])),()=>g.r()),t=fr[0]||side(S,TILES[g.r()*TILES.length|0]);p.tiles[S.i]=[t]}p.t=p.T=T+2;this.lab='둘 다 파란 칸에 초마신을 세우세요!'}
  if(k=='guard'){e.shMax=e.sh=R.hp*.035*(1+hard*.25);e.layers=e.layersMax=1;p.t=p.T=9;this.lab='9초 안에 방패를 깨세요!'}
  g.e({t:'raid',k,T:p.T,tiles0:p.tiles[0],tiles1:p.tiles[1]})},
 done(g,win){const e=this.boss,p=this.p;this.p=null;this.t=R.gap-this.ph*2;let ok=!!win;
  const hit=(S,us,sec)=>{for(const u of us){u.ko=Math.max(u.ko,sec);u.koBy=0}},top=S=>S.units.filter(u=>u.d.g>4&&!(u.ko>0)).sort((a,b)=>b.dps-a.dps);
  if(p.k=='slam'){ok=true;for(const S of g.side){const us=S.units.filter(u=>p.tiles[S.i].some(t=>t[0]==u.x&&t[1]==u.z)),big=us.filter(u=>u.d.g>4);hit(S,us,R.ko);if(big.length)ok=false;g.e({t:'raidHit',side:S.i,tiles:p.tiles[S.i],n:us.length})}}
  if(p.k=='chain'){const on=g.side.map(S=>S.units.some(u=>u.d.g>4&&!(u.ko>0)&&p.tiles[S.i].some(t=>t[0]==u.x&&t[1]==u.z)));ok=on[0]&&on[1];if(ok){for(const S of g.side)for(const u of S.units)u.linkT=g.time+12}else for(const S of g.side)hit(S,top(S).slice(0,2),R.ko);g.e({t:'raidLink',ok,x:p.tiles[0][0][0],z:p.tiles[0][0][1],x2:p.tiles[1][0][0],z2:p.tiles[1][0][1]})}
  if(p.k=='guard'){if(!ok){e.sh=0;e.shMax=0;e.hp=Math.min(e.max,e.hp+e.max*.06);for(const S of g.side)hit(S,top(S).slice(0,3),R.ko*.7);g.gim('regen',e)}else e.shMax=0}
  if(ok){this.ok++;e.vul=p.k=='slam'?20:40;e.vulR=5;for(const S of g.side)S.stone+=30;this.lab=p.k=='slam'?'모두 피했어요! 5초 동안 피해 +20%':p.k=='chain'?'힘을 모았어요! 12초 동안 더 세져요':'방패를 깼어요! 5초 동안 피해 +40%'}else{this.fail++;g.life--;g.e({t:'leak',e});for(const S of g.side){S.gold+=Math.round(S.R('feather'));S.stone+=Math.round(S.B('feather'))}if(g.life<=0){g.life=0;g.lose('보스의 재주를 다섯 번 못 막았어요');return}this.lab=p.k=='guard'?'보스가 기운을 차렸어요':'친구가 붙잡혔어요'}
  g.dirty=1;g.e({t:'raidEnd',k:p.k,ok})},
 end(g){this.p=null;this.boss=null;for(const q of g.en)if(!q.boss)q.dead=1;g.at(.9,()=>g.finish())},
 /* 짝꿍: 빨간 칸에서 나오고 파란 칸으로 간다. 한 번에 한 명씩 */
 bot(g,s){const p=this.p,S=g.side[s];if(!p||p.T-p.t<.8)return;const on=(t,u)=>t[0]==u.x&&t[1]==u.z,us=S.units.filter(u=>u.d.g>4&&!(u.ko>0)).sort((a,b)=>b.dps-a.dps);
  if(p.k=='slam')for(let n=0;n<3;n++){const u=us.find(u=>p.tiles[s].some(t=>on(t,u)));if(!u)return;const safe=TILES.map(t=>side(S,t)).filter(t=>!p.tiles[s].some(q=>q[0]==t[0]&&q[1]==t[1])),d=t=>Math.hypot(t[0]-u.x,t[1]-u.z),f=safe.filter(t=>!S.units.some(o=>on(t,o)&&o.d.g>4)).sort((a,b)=>d(a)-d(b))[0];if(!f)return;g.move(s,u.uid,f[0],f[1]);us.splice(us.indexOf(u),1)}
  if(p.k=='chain'){const t=p.tiles[s][0];if(us.some(u=>on(t,u)))return;const u=us[us.length-1];if(u)g.move(s,u.uid,t[0],t[1])}}}};
