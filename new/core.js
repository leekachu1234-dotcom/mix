// 규칙만 있는 파일. 화면을 모른다. node에서도 돈다
export const GR=['','D','C','B','A','S','유일'],GC=['','#c9c3d6','#6fd07a','#55b4ff','#c07bff','#ffb52e','#ff5f8a'],CAP=[0,10,20,30,40,50,60],GM=[0,1,3,9,27,81,300];
export const EL=['불','풀','물'],EC=['#ff6a3d','#58b83c','#3a9bf0'];
export const SK={smash:['강타','네 배로 세게 때려요'],rush:['연타','다섯 번 빠르게 때려요'],guard:['지키기','모두에게 보호막을 씌워요'],heal:['돌보기','모두의 체력을 채워요']};
// 번호: [이름, 등급, 속성, 기술, 재료1, 재료2]
export const M={0:['보송여우',1,0,'smash'],4:['알껍용',1,1,'smash'],8:['콩새',1,0,'heal'],12:['통통버섯',1,1,'guard'],16:['꼬마도깨비',1,0,'rush'],20:['깡통이',1,2,'guard'],27:['꼬물이',1,1,'rush'],31:['말랑젤리',1,2,'heal'],
1:['들이받곰',2,0,'smash',0,12],5:['뿔도롱',2,1,'smash',4,16],9:['회오리부리',2,2,'heal',8,20],13:['해롱꽃',2,1,'guard',12,27],17:['그림자뿔',2,2,'rush',16,31],21:['태엽병정',2,0,'guard',20,0],28:['뿔딱정',2,0,'rush',27,4],32:['등불귀신',2,2,'heal',31,8],
2:['번개갈기',3,0,'smash',1,21],6:['불비늘',3,0,'smash',5,28],10:['칼깃매',3,2,'heal',9,32],14:['덩굴거인',3,1,'guard',13,1],18:['밤손님',3,2,'rush',17,5],22:['강철골렘',3,2,'guard',21,9],29:['칼날사마귀',3,1,'rush',28,13],33:['돌가면',3,1,'guard',32,17],
3:['달삼킨늑대',4,2,'smash',2,10],7:['폭풍용왕',4,2,'smash',6,14],11:['태양봉황',4,0,'heal',10,18],15:['천년숲지기',4,1,'guard',14,22],19:['심연군주',4,0,'rush',18,29],23:['천공병기',4,0,'guard',22,33],30:['황금장수',4,0,'rush',29,2],34:['별삼킨이',4,2,'heal',33,6],
24:['여명신룡',5,2,'smash',7,11],25:['종말의 어금니',5,0,'rush',3,19],26:['세계수 기신',5,1,'guard',15,23],50:['파도대왕',5,2,'heal'],
149:['폭풍의 눈',6,2,'rush'],150:['황금 폭군',6,0,'smash'],151:['잿불 불사조',6,0,'heal'],152:['사냥꾼의 왕',6,1,'rush'],153:['쌍둥이 왕',6,0,'guard'],154:['시간의 주인',6,2,'guard'],155:['거인 사냥꾼',6,1,'smash'],156:['왕들의 왕',6,1,'heal'],157:['종말',6,0,'smash']};
export const nm=i=>M[i][0],gr=i=>M[i][1],el=i=>M[i][2],sk=i=>M[i][3],rc=i=>M[i][4]!=null?[M[i][4],M[i][5]]:null,posed=i=>i<149;
export const jo=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xac00)%28?a:b);
// 지역: 이름, 보스, 추천, 사냥터 셋[흔한 둘, 대박], 힘 기준 셋, 보스 힘
export const R=[{n:'햇살 숲',b:29,g:1,z:[[0,12,1],[4,27,28],[20,8,9]],p:[1,1.45,2.1],bp:4.9},
{n:'버섯 마을',b:10,g:14,z:[[16,31,17],[28,9,2],[5,32,33]],p:[4,6,8.5],bp:25},
{n:'불의 산',b:11,g:3,z:[[10,2,3],[6,33,23],[18,29,11]],p:[20,30,42],bp:150},
{n:'깊은 바다',b:50,g:15,z:[[22,14,15],[10,7,30],[18,34,19]],p:[105,150,215],bp:460},
{n:'별의 정원',b:25,g:24,z:[[19,23,24],[3,30,26],[15,11,50]],p:[400,560,800],bp:1650},
{n:'유일의 문',z:[[149],[150],[151],[152],[153],[154],[155],[156],[157]],p:Array(9).fill(1500)}];
export const C={beat:.72,wind:.26,dash:.18,foeEvery:4.4,pack:[3,3,4,4,4],uqS:26,pay:.45,in_:1.8,out:1.25,sk:11,cast:12,castW:1.7,L:1.08,hp0:100,at0:10,killS:2.5,bossS:38,
 drop:[0,.13,.055,.014,.0024,.0006,1/600],fin:.35,hc:1.2,ha:3,hd:.6,rareIn:[.014,.01,.007,.0055,.0028],rareDrop:[.3,.2,.07,.05,.05],mix:[0,1,.7,.45,.25],need:[0,1.2,8,45,200,1000,4e3]};
// 다음 사냥터까지 잡을 수
export const need=(r,z)=>r?20:[8,12,15][z];
export const rng=(s)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const newS=()=>({v:2,own:{0:{n:1,lv:7}},seen:{0:1},party:[0],gold:0,r:0,z:0,k:[[0,0,0]],boss:0,best:{},miss:{},mf:{},goal:null,mix:0,at:Date.now(),t:0,snd:1,tip:0});
const G0=(r,z)=>R[r].p[Math.min(z,R[r].p.length-1)];
export const goldAt=(r,z)=>5*Math.pow(G0(r,z),.82);
const sumG=n=>(Math.pow(1.12,n-1)-1)/.12;
export const lvCost=(i,lv)=>{const g=gr(i),ref=Math.min(5,g-1),k=C.need[g]*8.5*goldAt(ref,1)/sumG(CAP[g]);return Math.ceil(k*Math.pow(1.12,lv-1))};
export const pow1=(i,lv)=>GM[gr(i)]*Math.pow(C.L,lv-1);
export const elx=(a,b)=>(b-a+3)%3===1?1.5:(a-b+3)%3===1?.7:1;   // 불>풀>물>불
export class Game{
 constructor(s,rand=Math.random,on=()=>{}){this.s=s;this.R=rand;this.on=on;this.q=[];this.clk=0;this.boss=false;this.start()}
 get region(){return R[this.s.r]}
 lv(i){return this.s.own[i]?.lv||1} n(i){return this.s.own[i]?.n||0} full(i){return this.lv(i)>=CAP[gr(i)]}
 at(ms,f){this.q.push([this.clk+ms,f,this.fid])}
 // ── 싸움 시작. 사냥터는 무리가 끊임없이 채워지고, 보스는 혼자 나온다
 get foe(){return this.foes.find(f=>f.boss)||this.tg()}
 live(){return this.foes.filter(f=>f.hp>0)}
 tg(){const L=this.foes.filter(f=>f.hp>0&&f.en<=0);if(this._t&&this._t.hp>0&&this._t.en<=0)return this._t;return this._t=L.sort((a,b)=>(b.uq?0:1)-(a.uq?0:1)||a.k-b.k)[0]||null}
 start(){const s=this.s;this.fid=(this.fid||0)+1;this.q=[];const old=this.al||[];
  this.al=s.party.map((i,k)=>{const mx=C.hp0*pow1(i,this.lv(i)),o=old.find(a=>a.i===i);return{i,k,mx,hp:mx,sh:0,ko:0,ch:this.boss?C.sk*.55:o?.ch||0}});
  this.foes=[];this._t=null;this.ph='on';this.tn=0;this.bt=.1;this.hc=0;this.ha=1.4;this.rf=0;this.el=0;this.on('party');
  if(this.boss){const p=this.region.bp;this.mk(this.region.b,0,{p,secs:C.bossS,at:15*p,boss:true,cast:7.5})}else this.fill1(true)}
 mk(i,k,o){const hp=(o.boss?19.5:22)*o.p*o.secs,f={i,k,rare:!!o.rare,boss:!!o.boss,uq:!!o.uq,min:!!o.min,mx:hp,hp,at:o.at,cd:C.foeEvery*(.45+k*.27),cast:o.cast||1e9,casting:0,stun:0,en:C.in_+(o.w||0),w:o.w||0};this.foes.push(f);this.on('spawn',f);return f}
 // 빈자리를 채운다: 한 무리씩, 조금씩 어긋나게 걸어 나온다
 fill1(first){const s=this.s,rg=this.region,z=rg.z[s.z],p=G0(s.r,s.z),uq=s.r===5,used=new Set(this.live().map(f=>f.k)),tk=s.r||s.z||s.seen[1]?99:s.k[0]?.[0]||0,N=uq?3:tk<3?1:tk<9?2:C.pack[s.r];let n=0;
  for(let k=0;k<N;k++){if(used.has(k))continue;const w=n++*.22;if(uq){if(k===0)this.mk(z[0],0,{p,secs:C.uqS,at:7*p,uq:true,cast:9,w});else this.mk([19,23,30,34][Math.floor(this.R()*4)],k,{p,secs:C.killS,at:2*p,min:true,w});continue}
   const rare=s.t>90&&!this.live().some(f=>f.rare)&&this.R()<C.rareIn[s.r];let i=rare?z[2]:z[this.R()<.5?0:1];if(!s.g1&&s.r===0&&s.z===0&&!rare)i=12;this.mk(i,k,{p,secs:C.killS*(rare?3:1),at:(rare?4.5:[3.4,3,3,2.5,2.5][s.r])*p,rare,w})}}
 alive(){return this.al.filter(a=>a.hp>0)}
 step(dt){this.clk+=dt;this.s.t+=dt;for(let k=0;k<this.q.length;)if(this.q[k][0]<=this.clk){const[,f,id]=this.q.splice(k,1)[0];if(id===this.fid)f()}else k++;
  if(this.ph!=='on'){if((this.pt-=dt)<=0)this.start();return}
  this.hc-=dt;if((this.ha-=dt)<=0){this.ha=C.ha;this.strike(this.tg(),1)}
  this.el+=dt;for(const a of this.al)if(a.hp>0)a.ch=Math.min(C.sk,a.ch+dt);else if(!this.boss&&(a.ko-=dt)<=0){a.hp=a.mx*.5;this.on('rev',a)}
  for(const f of this.foes)if(f.en>0)f.en-=dt;
  const L=this.live();if(!this.boss){if(L.length<=(this.s.r===5?1:C.pack[this.s.r]>3?1:0)||this.s.r===5&&!L.some(f=>f.uq)){if((this.rf+=dt)>.9){this.rf=0;this.foes=L;this.fill1()}}else this.rf=0}
  const f=this.tg();if(f&&(this.bt-=dt)<=0){this.bt+=C.beat;if(this.bt<0)this.bt=0;const a=this.al[this.tn++%3];if(a&&a.hp>0){a.w=a.ch>=C.sk?(a.w||0)+C.beat*3:0;if(a.ch>=C.sk&&(!f.boss||a.w>6))this.skill(a.k,true);else this.hit(a)}}
  // 적: 큰 기술을 모으거나, 저마다의 박자로 때린다
  for(const f of L){if(f.en>0)continue;if(f.stun>0){f.stun-=dt;continue}
   if(f.casting>0){if((f.casting-=dt)<=0){f.casting=0;f.cast=C.cast;this.on('cast2',f);for(const a of this.alive())this.hurt(a,f.at*2.3,true)}continue}
   if((f.cast-=dt)<=0){f.casting=C.castW;this.on('cast',f);continue}
   if((f.cd-=dt)<=0){f.cd=f.boss||f.uq?C.foeEvery*.76:C.foeEvery;const a=this.alive()[0];if(a){this.on('foeAtk',{f,a});this.at(C.wind+C.dash,()=>{if(f.hp>0&&a.hp>0)this.hurt(a,f.at*(.9+this.R()*.2)*elx(el(f.i),el(a.i)))})}}}}
 // 주인공: 혼자서도 가끔 때린다. 눌러 주면 바로 달려가고, 체력이 35% 아래면 마무리한다(코어 확률 두 배)
 fin(f){return f.hp>0&&f.en<=0&&!f.boss&&!f.uq&&f.hp/f.mx<=C.fin}
 strike(f,auto){if(!f||f.hp<=0||f.en>0||this.ph!=='on')return 0;if(!auto){if(this.hc>0)return 0;this.hc=C.hc;this.ha=C.ha;this._t=f}const fin=!auto&&this.fin(f);if(fin)f.fin=1;this.on('hatk',{f,fin});
  this.at(.24,()=>{if(f.hp<=0)return;const b=C.at0*Math.max(...this.s.party.map(i=>pow1(i,this.lv(i))));let d=Math.max(1,Math.round(fin?Math.max(f.hp,b*C.hd):b*C.hd*(f.stun>0?1.5:1)));f.hp-=d;this.on('dmg',{a:null,f,d,x:1,cr:0,kind:'hero',fin});if(f.hp<=0)this.win(f)});return fin?2:1}
 hit(a){const f=this.tg();if(!f)return;this.on('atk',{a,f});this.at(C.wind+C.dash,()=>this.deal(a,f.hp>0?f:this.tg(),1,'hit'))}
 deal(a,f,m,kind){if(!f||f.hp<=0||a.hp<=0)return;const x=elx(el(a.i),el(f.i)),cr=kind!=='splash'&&this.R()<.12;let d=C.at0*pow1(a.i,this.lv(a.i))*m*x*(cr?1.8:1)*(.92+this.R()*.16)*(f.stun>0?1.5:1);d=Math.max(1,Math.round(d));f.hp-=d;this.on('dmg',{a,f,d,x,cr,kind});if(f.hp<=0)this.win(f)}
 hurt(a,d,big){const g=Math.min(a.sh,d);a.sh-=g;d-=g;a.hp-=d;this.on('hurt',{a,d,big,g});if(a.hp<=0){a.hp=0;a.ko=9;this.on('ko',a);if(!this.alive().length)this.lose()}}
 // 기술. 힘을 모으는 적이 있을 때 누르면 끊는다
 skill(k,auto){const a=this.al[k],f=this.tg();if(!a||a.hp<=0||a.ch<C.sk||this.ph!=='on'||!f)return false;a.ch=0;a.w=0;const K=sk(a.i),c=this.live().find(f=>f.casting>0);let brk=false;if(c&&!auto){c.casting=0;c.cast=C.cast;c.stun=2.2;brk=true;this.on('break',c)}
  this.on('skill',{a,f,K,brk});if(K==='smash')this.at(.42,()=>{const t=f.hp>0?f:this.tg(),o=this.live().filter(x=>x!==t&&x.en<=0);this.deal(a,t,4,'smash');for(const x of o)this.deal(a,x,1.3,'splash')});
  else if(K==='rush')for(let i=0;i<5;i++)this.at(.3+i*.11,()=>{const o=this.live().filter(x=>x.en<=0);this.deal(a,o[i%o.length],.95,'rush')});
  else if(K==='guard')this.at(.3,()=>{for(const b of this.alive())b.sh=Math.max(b.sh,.35*Math.min(a.mx,b.mx*1.5));this.on('guard',a)});else this.at(.3,()=>{for(const b of this.alive())b.hp=Math.min(b.mx,b.hp+.4*Math.min(a.mx,b.mx*1.5));this.on('heal',a)});return true}
 win(f){const s=this.s,g=Math.ceil(goldAt(s.r,s.z)*(f.boss?60:f.rare?6:f.uq?5:1)*C.pay*(s.r?1.3:s.seen[1]?1:1.6)*(.9+this.R()*.2));s.gold+=g;this.on('win',{f,g});
  if(f.boss){this.ph='out';this.pt=2.4;this.boss=false;if(s.boss===s.r){s.boss++;s.goal=null;if(s.r<5){s.k[s.r+1]=[0,0,0];s.r++;s.z=0}}this.on('clear',s.boss);return}
  for(const a of this.alive())a.hp=Math.min(a.mx,a.hp+a.mx*.05);if(f.min)return;
  const k=s.k[s.r]??=[0,0,0];k[s.z]=(k[s.z]||0)+1;if(k[s.z]===need(s.r,s.z)&&s.r<5)this.on('open',s.z);
  const[p,lim]=this.rate(f.i,f.rare),m=s.miss[f.i]=(s.miss[f.i]||0)+(f.fin?2:1);let got=this.R()<p*(f.fin?2:1)||m>=lim;if(!s.g1&&f.i===12){got=!!f.fin||k[0]>=3;if(got)s.g1=1}if(got){s.miss[f.i]=0;this.gain(f.i,f)}}
 rate(i,rare){const g=gr(i),s=this.s;let p=rare?C.rareDrop[s.r]:C.drop[g];if(!rare&&this.need_().has(i))p*=2;return[p,Math.ceil(3/p)]}
 gain(i,f){const o=this.s.own[i]??={n:0,lv:1},first=!this.s.seen[i];if(first&&i===12&&!this.s.seen[1])o.lv=7;const lu=o.n>0&&o.lv<CAP[gr(i)];o.n++;this.s.seen[i]=1;if(lu){o.lv++;const a=this.al.find(a=>a.i===i);if(a){const x=a.hp/a.mx;a.mx=C.hp0*pow1(i,o.lv);a.hp=a.mx*x}}const top=Math.max(...Object.keys(this.s.own).filter(k=>+k!==i&&this.n(k)>0).map(k=>gr(k)),0);if(f){this.on('drop',{i,f,first,rare:f.rare||f.uq,up:gr(i)>top,lu})}if(this.s.party.length<3&&!this.s.party.includes(i)&&this.s.party.length<3){this.s.party.push(i);if(f){const mx=C.hp0*pow1(i,this.lv(i)),a={i,k:this.al.length,mx,hp:mx,sh:0,ko:0,ch:0};this.al.push(a);this.on('join',a)}}}
 lose(){const f=this.foe||{hp:1,mx:1},s=this.s;const pc=Math.min(99,Math.floor((1-f.hp/f.mx)*100));this.on('lose',{boss:f.boss,pc});if(f.boss){s.best[s.r]=Math.max(s.best[s.r]||0,pc);this.boss=false;s.lost=s.r;s.lp=this.pw()}this.ph='rest';this.pt=f.boss?2.6:3.5;this.fid++}
 // ── 고르는 일
 go(r,z,boss){const s=this.s;s.r=r;s.z=z;this.boss=!!boss;this.start()}
 openZ(r,z){const s=this.s;if(r===5)return s.boss>=5;if(r>s.boss)return false;if(r<s.boss)return true;return z===0||(s.k[r]?.[z-1]||0)>=need(r,z-1)}
 openB(r){const s=this.s;return r<5&&(r<s.boss||r===s.boss&&(s.k[r]?.[2]||0)>=need(r,2))}
 up(i){const o=this.s.own[i];if(!o||this.full(i))return false;const c=lvCost(i,o.lv);if(this.s.gold<c)return false;this.s.gold-=c;o.lv++;const a=this.al.find(a=>a.i===i);if(a){const x=a.hp/a.mx;a.mx=C.hp0*pow1(i,o.lv);a.hp=a.mx*x}return true}
 can(i){const x=rc(i);return!!x&&this.n(x[0])>0&&this.n(x[1])>0&&this.full(x[0])&&this.full(x[1])}
 mixP(i){const g=gr(i)-1;return Math.min(1,C.mix[g]+.15*(this.s.mf[g]||0))}
 mix(i){if(!this.can(i))return null;const[a,b]=rc(i),s=this.s,g=gr(i)-1,ok=this.R()<this.mixP(i);const eat=x=>{const o=s.own[x];o.n--;o.lv=1;if(!o.n){const k=s.party.indexOf(x);if(k>=0){s.party.splice(k,1);return k}}return-1};
  s.mix++;if(ok){s.mf[g]=0;const k=Math.max(eat(a),eat(b)),first=!s.seen[i];this.gain(i);if(k>=0&&!s.party.includes(i))s.party.splice(k,0,i);this.fill();return{ok,a,b,i,first}}
  s.mf[g]=(s.mf[g]||0)+1;const o=s.own[b];o.n--;if(!o.n){s.party=s.party.filter(x=>x!==b);o.lv=1}this.fill();return{ok,a,b,i}}
 fill(){const s=this.s;s.party=s.party.filter(i=>this.n(i)>0);const L=Object.keys(s.own).map(Number).filter(i=>this.n(i)>0&&!s.party.includes(i)).sort((a,b)=>pow1(b,this.lv(b))-pow1(a,this.lv(a)));while(s.party.length<3&&L.length)s.party.push(L.shift())}
 put(i,k){const s=this.s,j=s.party.indexOf(i);if(j>=0){[s.party[j],s.party[k]]=[s.party[k],s.party[j]]}else if(k>=s.party.length)s.party.push(i);else s.party[k]=i;s.party=s.party.filter(x=>x!=null)}
 // ── 목표: 무엇이 모자란가
 goal(){const s=this.s;if(s.goal!=null)return s.goal;if(s.boss<5)return R[s.boss].g;const S3=[24,26,25];return S3.find(i=>!this.n(i))??null}
 plan(i,pool){pool??=Object.fromEntries(Object.keys(this.s.own).map(k=>[k,this.n(k)]));const go=(q,top)=>{if(pool[q]>0){pool[q]--;return{i:q,ok:1,lv:this.lv(q),full:this.full(q)}}const x=rc(q);if(!x)return{i:q,ok:0};const k=[go(x[0]),go(x[1])];return{i:q,ok:0,k,can:k.every(c=>c.ok&&c.full)}};return go(i)}
 need_(){if(this._nt===this.clk)return this._n;const o=new Set,g=this.goal();if(g!=null){const f=n=>{if(n.ok)return;if(n.i!==g||!rc(g))o.add(n.i);n.k?.forEach(f)};f(this.plan(g))}this._nt=this.clk;return this._n=o}
 where(i){const s=this.s,o=[];for(let r=0;r<R.length;r++)R[r].z.forEach((z,k)=>{const j=z.indexOf(i);if(j>=0&&this.openZ(r,k))o.push([r,k,j===2])});return o.sort((a,b)=>a[2]-b[2]||b[0]-a[0])}
 // 다음에 할 일 하나
 next(){const s=this.s,b=s.boss;if(b>=5){const g=this.goal();if(g!=null&&!this.n(g)){if(!rc(g)){const w=this.where(g)[0];return w[0]===s.r&&w[1]===s.z?{k:'wait',i:g}:{k:'go',i:g,w}}return this.chase(g)}const L=s.party.find(i=>!this.full(i));if(L!=null)return this.lvUp(L);return s.r===5?{k:'uq'}:{k:'door'}}
  if(b===0&&!s.seen[1])return this.chase(1);
  if(!this.openB(b)){const z=[0,1,2].find(z=>(s.k[b]?.[z]||0)<need(b,z));if(s.r===b&&s.z===z){const L=s.party.find(i=>!this.full(i)&&s.gold>=lvCost(i,this.lv(i)));return{k:'clear',z,c:s.k[b]?.[z]||0,lv:L}}return{k:'move',r:b,z}}
  {const w=s.party.map(i=>pow1(i,this.lv(i))).sort((a,b)=>a-b)[0],u=Object.keys(s.own).map(Number).filter(i=>this.n(i)>0&&!s.party.includes(i)&&pow1(i,this.lv(i))>w*1.2).sort((a,b)=>pow1(b,this.lv(b))-pow1(a,this.lv(a)))[0];if(u!=null&&s.party.length===3&&!(this.goal()!=null&&s.party.some(i=>i===this.goal()&&pow1(i,this.lv(i))===w)))return{k:'put',i:u,up:1}}
  const g=this.goal();if(s.best[b]==null&&!s.party.some(i=>gr(i)>=gr(R[b].g)))return{k:'try',b};
  if(!this.n(g))return this.chase(g);
  if(!s.party.includes(g))return{k:'put',i:g};const L=s.party.filter(i=>!this.full(i)).sort((a,b)=>lvCost(a,this.lv(a))-lvCost(b,this.lv(b)))[0];if(L!=null&&s.gold>=lvCost(L,this.lv(L)))return{k:'lv',i:L,b};if(s.lost===b&&L!=null&&1){const x=this.lvUp(L);if(this.pw()<(s.lp||0)*Math.min(1.35,Math.max(1.1,(90/Math.max(9,s.best[b]||0))**.5)))return x}return{k:'try',b,g}}
 pw(){return this.s.party.reduce((a,i)=>a+pow1(i,this.lv(i))*(this.s.boss<5?elx(el(i),el(R[this.s.boss].b)):1),0)}
 chase(g){const s=this.s,P=this.plan(g),f=n=>{if(n.ok)return n.full?null:{k:'lv',i:n.i};if(n.can)return{k:'mix',i:n.i};if(!n.k)return{k:'get',i:n.i};const a=f(n.k[0]),b=f(n.k[1]);if(!a)return b;if(!b)return a;const w={mix:0,lv:1,get:2};if(a.k==='lv'&&s.gold<lvCost(a.i,this.lv(a.i))&&b.k==='get')return b;return w[a.k]<=w[b.k]?a:b},x=f(P);if(x.k==='get'){const w=this.where(x.i)[0];return w&&w[0]===s.r&&w[1]===s.z?{k:'wait',i:x.i,g}:{k:'go',i:x.i,w,g}}return x.k==='lv'?{...this.lvUp(x.i),g}:{...x,g}}
 kt(r,z){const p=G0(r,z);return 18.2*p*(r===5?C.uqS*1.4:C.killS)/this.s.party.reduce((a,i)=>a+C.at0*pow1(i,this.lv(i))/(C.beat*3),0)}
 bestZ(){let b=[0,0],v=0;for(let r=0;r<5;r++)for(let z=0;z<3;z++)if(this.openZ(r,z)){const t=this.kt(r,z);if(t>4.2)continue;const x=goldAt(r,z)/(t+.5);if(x>v){v=x;b=[r,z]}}return b}
 lvUp(i){const s=this.s,c=lvCost(i,this.lv(i));if(s.gold>=c)return{k:'lv',i};const w=this.bestZ();return w[0]===s.r&&w[1]===s.z?{k:'save',i,c}:{k:'gold',i,w,c}}
 // 꺼 둔 동안: 절반 속도, 최대 10시간
 away(sec){sec=Math.min(sec,28800);if(sec<120)return null;const s=this.s,rg=this.region,z=rg.z[s.z],p=G0(s.r,s.z);const dps=s.party.reduce((a,i)=>a+C.at0*pow1(i,this.lv(i))/(C.beat*3),0);let kt=18.2*p*(s.r===5?C.uqS*1.4:C.killS)/dps;kt=Math.max(kt,1.3)+.5;if(kt>90)return{sec,k:0,g:0,l:{}};const k=Math.floor(sec*.3/kt),g=Math.round(k*goldAt(s.r,s.z)*C.pay*(s.r===5?5:1)),l={};s.gold+=g;
  for(let x=0;x<k;x++){let i,rare=false;if(z.length>1){if(this.R()<C.rareIn[s.r]){i=z[2];rare=true}else i=z[this.R()<.5?0:1]}else i=z[0];const[pr,lim]=this.rate(i,rare),m=s.miss[i]=(s.miss[i]||0)+1;if(this.R()<pr||m>=lim){s.miss[i]=0;this.gain(i);l[i]=(l[i]||0)+1}}
  if(s.r<5)s.k[s.r][s.z]+=k;this._nt=-1;return{sec,k,g,l}}
}
