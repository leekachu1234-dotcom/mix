// 소리: 케니(kenney.nl, CC0) 효과음 + 직접 만든 합성음, 음악은 직접 작곡해 미리 구운 반복 곡
const F='tap drop ok err open close ask shine conf punch0 punch1 punch2 heavy0 heavy1 thud0 thud1 glass0 glass1 glassh clink0 clink1 metal0 metalh rock0 rock1 plate slash0 slash1 bell wood0 wood1 plank laser0 laser1 up power low boom pluck swish pop tin'.split(' ');
const LOOP={lobby:34.285714,battle:27.826087,boss:25.263158},PAD=.1;
const B={},M={},last={};let C,out,sfx,mus,noise,muted=false,want=null,cur=null,live=0,ready=0,vol={sfx:1,mus:1},loading;
const R=(a,b)=>a+Math.random()*(b-a),base=new URL('./sfx/',import.meta.url);
async function buf(n){const r=await fetch(new URL(n+'.mp3',base));const a=await r.arrayBuffer();return new Promise((ok,no)=>C.decodeAudioData(a,ok,no))}
function init(){if(C)return;const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;C=new A({latencyHint:'interactive'});
 const lim=C.createDynamicsCompressor();lim.threshold.value=-7;lim.ratio.value=16;lim.knee.value=5;lim.attack.value=.002;lim.release.value=.14;out=C.createGain();out.gain.value=muted?0:.92;out.connect(lim).connect(C.destination);
 const glue=C.createDynamicsCompressor();glue.threshold.value=-20;glue.ratio.value=3.5;glue.attack.value=.006;glue.release.value=.18;sfx=C.createGain();sfx.gain.value=vol.sfx;sfx.connect(glue).connect(out);mus=C.createGain();mus.gain.value=vol.mus;mus.connect(out);
 noise=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 loading=Promise.all(F.map(n=>buf(n).then(b=>{B[n]=b;ready++}).catch(()=>0)))}
// 소리 하나당 최소 간격(초)과 전체 동시 발음 수를 제한한다
const lim=(k,gap)=>{const t=C.currentTime;if(t-(last[k]??-9)<gap)return false;last[k]=t;return true};
const track=(n,d)=>{live++;setTimeout(()=>live--,d*1000+30)};
function s(n,g=1,r=1,o={}){const b=B[n];if(!b||live>26&&!o.top)return;const q=C.createBufferSource(),a=C.createGain(),t=C.currentTime+(o.at||0);q.buffer=b;q.playbackRate.value=r*R(.95,1.05);a.gain.value=g;let e=q;if(o.lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;q.connect(f);e=f}e.connect(a);if(o.pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,o.pan));a.connect(p).connect(sfx)}else a.connect(sfx);q.start(t);track(q,(o.at||0)+b.duration/r)}
function tone(f,d=.2,g=.2,o={}){if(live>30&&!o.top)return;const t=C.currentTime+(o.at||0),q=C.createOscillator(),a=C.createGain();q.type=o.w||'sine';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+(o.td||d));a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+(o.a||.004));a.gain.exponentialRampToValueAtTime(.0008,t+d);q.connect(a);let e=a;if(o.lp){const l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;a.connect(l);e=l}e.connect(sfx);q.start(t);q.stop(t+d+.02);track(q,(o.at||0)+d)}
function hiss(d,g,f0,f1,o={}){if(live>30&&!o.top)return;const t=C.currentTime+(o.at||0),q=C.createBufferSource(),f=C.createBiquadFilter(),a=C.createGain();q.buffer=noise;q.loop=true;f.type=o.t||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+(o.a||.005));a.gain.exponentialRampToValueAtTime(.0008,t+d);q.connect(f).connect(a).connect(sfx);q.start(t,Math.random()*.5);q.stop(t+d+.02);track(q,(o.at||0)+d)}
const bell=(f,at=0,g=.13,d=.7)=>{tone(f,d,g,{at,top:1});tone(f*2.76,d*.4,g*.35,{at,top:1});tone(f*5.4,d*.18,g*.16,{at,top:1})};
const arp=(a,st=.07,g=.13,d=.6,at=0)=>a.forEach((f,i)=>bell(f,at+i*st,g,d));
const horn=(fs,d,at=0,g=.07)=>fs.forEach(f=>{tone(f,d,g,{w:'sawtooth',lp:1900,at,a:.03,top:1});tone(f*1.005,d,g*.8,{w:'sawtooth',lp:1500,at,a:.03,top:1})});
const sub=(f,d,g,o={})=>tone(f,d,g,{to:f*.45,top:1,...o});
const thunder=(g=1)=>{hiss(.05,.6*g,6000,3000,{t:'highpass'});hiss(.7,.5*g,1600,160,{t:'lowpass',at:.02});sub(90,.5,.5*g,{at:.02});s('boom',.35*g,.7)};
const boom=(g=1,r=1)=>{s('boom',.5*g,.9*r,{lp:3800});s('thud0',.9*g,.8*r);sub(120*r,.38,.55*g);hiss(.35,.35*g,1400,200,{t:'lowpass'})};
const C5=523.25,sc=[0,2,4,7,9,12,14,16,19,21,24],nt=(k,b=C5)=>b*2**(k/12);
let coinN=0,coinT=0;
function coin(g=1){const t=C.currentTime;coinN=t-coinT<.5?Math.min(8,coinN+1):0;coinT=t;const f=nt(sc[coinN%8],1318);tone(f,.09,.07*g,{w:'square',lp:5200});tone(f*1.335,.24,.075*g,{w:'square',lp:5200,at:.055});s('clink0',.16*g,1.5)}
const SK={
 moon(){s('swish',.5,1.3);hiss(.32,.28,900,5200);tone(1250,.45,.07,{to:2500});s('slash0',.5,.8,{at:.06})},
 pouch(){coin(1);s('punch1',.5,1.2)},
 asuraWake(){boom(1.1,.7);horn([146.8,220,293.7],1.1,.05,.08);s('bell',.6,.55)},
 quake(){boom(1,.62);s('rock0',.8,.6);s('rock1',.6,.7,{at:.12});sub(55,.7,.6)},
 roar(){tone(170,.8,.2,{w:'sawtooth',to:70,lp:900,a:.06});tone(176,.8,.16,{w:'square',to:74,lp:700,a:.06});hiss(.7,.18,900,300)},
 lightning(){thunder(.85)},
 rain(){for(let i=0;i<4;i++){hiss(.12,.12,5200,1600,{at:i*.06});s('pluck',.25,1.3+i*.12,{at:i*.06})}bell(1568,0,.05,.4)},
 whisper(){tone(1760,.3,.045,{to:2349})},
 laser(){s('laser1',.16,1.25);tone(1500,.12,.05,{w:'sawtooth',to:700,lp:4000})},
 storm(){hiss(.9,.22,300,1700,{a:.2});arp([784,988,1175],.09,.05,.5)},
 awake(){tone(330,.28,.1,{w:'square',to:1320,lp:3000});s('up',.35,1.2)},
 bombBig(){boom(.95,1)},
 souls(){tone(620,.24,.045,{to:930,a:.05});tone(930,.24,.03,{to:620,a:.05})},
 pierce(){boom(.75,1.25);s('metalh',.5,.7);hiss(.3,.3,3800,500)},
 quantum(){tone(90,.6,.3,{to:900});boom(1.1,.7);for(let i=0;i<5;i++)s('thud1',.6,1.2-i*.08,{at:.3+i*.12})},
 freeze(){s('glass0',.7,1.3);s('glassh',.45,1.5,{at:.05});arp([2093,2637,3136],.045,.05,.5);hiss(.35,.12,6000,9000,{t:'highpass'})},
 iceField(){s('glass1',.3,1.1)},
 missile(){hiss(.3,.2,500,2600);s('thud1',.4,1.4,{at:.26})},
 rocket(){s('punch2',.4,.9);hiss(.16,.18,2400,500)},
 timebomb(){for(let i=0;i<3;i++)s('tap',.4,1.5,{at:i*.11});tone(980,.05,.08,{w:'square'})},
 wave(){hiss(.38,.32,3200,500);s('slash1',.55,.62);tone(420,.32,.1,{w:'sawtooth',to:105,lp:1700})},
 moonSword(){horn([293.7,440,587.3],.8,0,.06);hiss(.7,.35,600,6500);boom(.9,.8);arp([1175,1480,1760,2349],.05,.08,.8,.1)},
 coinCrit(){coin(.9)},
 dice(){for(let i=0;i<5;i++)s(i%2?'wood0':'wood1',.5,1.1+i*.08,{at:i*.07});coin(1)},
 soulHit(){tone(300,.34,.09,{to:90});tone(900,.2,.035,{to:1400})},
 lord(){tone(110,.7,.2,{w:'sawtooth',to:52,lp:600});s('low',.4,.7)},
 boulder(){s('swish',.35,.6);s('rock0',.9,.72,{at:.3});sub(95,.35,.6,{at:.3});s('thud0',.8,.8,{at:.3})},
 stun(){s('heavy0',.65,.9);s('bell',.22,1.7);sub(130,.2,.35)},
 overheat(){hiss(.3,.22,700,2600);tone(330,.18,.05,{w:'square',to:660,lp:1800})},
 reap(){hiss(.3,.3,5200,700);s('slash1',.5,.75);tone(660,.5,.08,{to:165})},
 charm(){arp([1568,1976,2349],.06,.045,.45)},
 cobraBlast(){s('pop',.6,.7);hiss(.3,.26,2600,420);sub(140,.22,.35)},
 forge(e){if(e.ok){s('metalh',.8,1.1);s('clink1',.6,1.3,{at:.02});arp([988,1319,1976],.07,.1,.5,.06)}else{s('metal0',.7,.7);tone(220,.25,.1,{w:'square',to:110,lp:900})}},
 egg(){s('pop',.8,1.2);arp([1047,1319,1568],.06,.08,.4)}};
const GAP={laser:.12,souls:.3,whisper:.25,missile:.09,coinCrit:.14,rocket:.1,freeze:.12,iceField:2,rain:.15,charm:.5,soulHit:.15,overheat:.2,lightning:.09,storm:.6};
/** 계열별 묵직한 저음 [Hz, 크기]. 얇은 소리(HIT)와 함께 난다. HV = 지금 울리는 타격음이 끝나는 시각(동시에 6개까지) */
const HV=[],LOW={melee:[104,.24],slash:[128,.16],rock:[86,.26],bomb:[72,.3],arrow:[150,.1],bullet:[140,.13],bolt:[165,.09],fire:[98,.12],laser:[190,.07],note:[170,.06]};
const HIT={melee:()=>s('punch'+(Math.random()*3|0),.3,R(.95,1.25)),arrow:()=>s('wood0',.2,1.7),bolt:()=>s('pop',.22,1.35),rock:()=>s('rock'+(Math.random()*2|0),.3,1.15),fire:()=>hiss(.12,.1,1500,500),bullet:()=>s('tin',.24,1.4),bomb:()=>s('thud1',.55,1.1),slash:()=>s('slash'+(Math.random()*2|0),.22,1.4),laser:()=>s('tin',.14,2),note:()=>tone(nt(sc[Math.random()*6|0],1047),.18,.045),soul:()=>tone(880,.1,.02,{to:440}),ice:()=>s('glass1',.12,1.9)};
const SHOT={arrow:()=>s('pluck',.16,.85),bolt:()=>tone(880,.09,.035,{to:1500,w:'triangle'}),bullet:()=>{s('plank',.24,1.6);hiss(.05,.1,3200,1200)},rock:()=>s('swish',.12,.8),fire:()=>hiss(.18,.08,600,1800),bomb:()=>s('swish',.18,.7),laser:()=>s('laser0',.09,1.5),slash:()=>hiss(.09,.07,2200,4800),note:()=>0,melee:()=>0};
function rise(g,k=0){// 등급이 오를수록 길고 화려하다. k: 이어 합칠수록 음이 올라간다
 const b=sc[Math.min(10,k)],nt=(q,f=C5)=>f*2**((q+b)/12);if(k){s('drop',.5,1+k*.09);tone(nt(12),.14,.09,{w:'triangle',top:1});if(k>3)s('shine',.25,1+k*.04)}s('pop',.55,1+g*.06);s('drop',.4,1.1);tone(240,.18,.16,{to:520+g*110});
 if(g<=2){arp([nt(0),nt(4),nt(7)],.055,.1,.35,.04)}else if(g==3){arp([0,4,7,12].map(k=>nt(k+2)),.06,.12,.5,.04);s('shine',.3,1.1,{at:.12})}
 else if(g==4){s('power',.35,1);arp([0,4,7,12,16].map(k=>nt(k+3)),.065,.14,.7,.05);s('shine',.5,1,{at:.2});sub(110,.4,.4)}
 else{horn([nt(0,261.6),nt(4,261.6),nt(7,261.6)],.55,0,.075);horn([nt(5,261.6),nt(9,261.6),nt(12,261.6)],.9,.4,.085);arp([0,4,7,12,16,19,24].map(k=>nt(k+5)),.06,.14,1,.35);boom(.8,.8);s('bell',.35,1.2,{at:.4})}}
function evolve(){hiss(.6,.3,300,6000,{a:.4});sub(70,.6,.4);const a=.45;horn([261.6,329.6,392],.32,a,.085);horn([293.7,370,440],.32,a+.3,.085);horn([329.6,415.3,493.9,659.3],1.5,a+.6,.09);arp([659,831,988,1319,1661,1976,2637],.07,.13,1.3,a+.6);boom(1,.75);setTimeout(()=>{boom(1.1,.7);s('bell',.5,.9);s('shine',.6,.9)},1050)}
const SIDE=(e)=>e.side===1||e.u?.side===1;
export const S={
 unlock(){init();if(!C)return;if(C.state!='running')C.resume?.().catch(()=>0);if(want)S.music(want,1)},
 get ready(){return ready},get ctx(){return C},get muted(){return muted},
 ev(e,g){if(!C||muted||C.state!='running')return;const q=SIDE(e)?.4:1;switch(e.t){
  case'atk':{const f=SHOT[e.kind];if(f&&!SIDE(e)&&lim('a'+e.kind,.085))f();break}
  case'hit':{const m=SIDE(e);if(m&&Math.random()<.6)break;if(!lim(e.crit?'hc':'h'+e.kind,e.crit?.07:.06)||!lim('h',.024))break;const T=C.currentTime;while(HV.length&&HV[0]<T)HV.shift();if(HV.length>=6)break;HV.push(T+.12);HV.sort((a,b)=>a-b);const p=R(.92,1.08),L=LOW[e.kind]||[118,.1];HIT[e.kind]?.();tone(L[0]*p,.085,L[1]*q*(e.crit?1.5:1),{to:L[0]*.42,a:.001});if(e.crit){s('heavy'+(Math.random()*2|0),.4*q,1.12*p);s('clink0',.1*q,1.45*p)}break}
  case'aoe':if(lim('aoe',.09))e.kind=='bomb'?boom(.6*q,1.2):s('thud0',.5*q,1.1);break;
  case'skill':{const f=SK[e.name];if(!f||SIDE(e)&&Math.random()<.5)break;if(lim('s'+e.name,GAP[e.name]||.18))f(e);break}
  case'kill':if(e.e.boss){boom(1.2,.7);s('glassh',.7,.8);arp([0,4,7,12,16,19].map(k=>nt(k)),.06,.13,.9,.12);for(let i=0;i<6;i++)setTimeout(()=>coin(1),250+i*70)}else if(lim('kill',.045)){s('pop',.42,R(.95,1.3));if(lim('kc',.13))tone(nt(sc[Math.random()*5|0],1318),.09,.035,{w:'square',lp:5000})}break;
  case'summon':if(e.side)break;s('pop',.8,.9);s('drop',.5,1.2);tone(300,.16,.2,{to:760});bell(1047,.07,.08,.35);bell(1568,.13,.07,.35);if(e.u.d?.g>3)rise(e.u.d.g);break;
  case'merge':if(e.side){if(e.g>4&&lim('pm',1))arp([784,988],.08,.06);break}e.u?rise(e.g,e.combo||0):(s('glassh',.8,.8),tone(330,.4,.12,{to:110}));break;
  case'swap':if(e.side)break;s('swish',.5,1.1);s('up',.25,1.3);bell(1319,.12,.08,.3);break;
  case'evolve':if(e.side){arp([659,831,988],.08,.07);break}evolve();break;
  case'chest':if(e.side)break;s('plank',.7,.8);rise(5);for(let i=0;i<7;i++)setTimeout(()=>coin(1),150+i*60);break;
  case'gold':if(!e.side&&lim('gold',.25)){coin(.9);if(e.n>40)setTimeout(()=>coin(.8),80)}break;
  case'stone':if(!e.side&&lim('stone',.3)){s('glass1',.28,1.9);bell(1976,0,.045,.35);bell(2637,.05,.035,.35)}break;
  case'leak':s('heavy1',.9,.75);sub(110,.4,.55);tone(392,.3,.13,{w:'square',to:196,lp:1500});break;
  case'wave':if(!e.boss&&lim('horn',1.5)){horn([164.8],.62,0,.1);horn([329.6,494],.55,.02,.035);horn([82.4],.6,0,.05)}break;
  case'boss':if(lim('hornb',2)){horn([98,146.8],.5,0,.09);horn([92.5,138.6],1.1,.5,.1);sub(58,.8,.7,{at:.5});s('thud0',.9,.6,{at:.5,top:1})}break;
  case'bounty':if(e.side)break;s('plank',.7,.9);tone(392,.14,.1,{w:'square',lp:1800});tone(330,.3,.1,{w:'square',lp:1800,at:.14});sub(90,.3,.4);break;
  case'mission':if(e.side||e.m?.hidden)break;s('conf',.4,1);arp([0,4,7,12,16].map(k=>nt(k+2)),.075,.13,.7);break;
  case'flameOpen':hiss(.7,.3,300,2600,{a:.2});arp([440,554,659,880],.09,.1,.8);break;
  case'flame':if(e.side)break;hiss(.6,.35,2600,300);boom(.6,1);arp([880,1109,1319],.07,.11,.7);break}},
 ui(k){if(!C||muted)return;switch(k){
  case'tap':s('tap',.3,1.05,{top:1});tone(720,.05,.05,{to:980,top:1});break;case'ok':s('drop',.55,1.1,{top:1});s('ok',.3,1,{top:1});break;case'err':s('err',.3,.9,{top:1});tone(196,.14,.09,{w:'square',lp:900,top:1});break;
  case'open':s('open',.5,1.1,{top:1});s('swish',.25,1.1,{top:1});break;case'close':s('close',.45,1.1,{top:1});break;case'coin':coin(1);break;
  case'pull':s('swish',.5,1);s('drop',.6,.9);tone(180,.3,.16,{to:420});break;
  case'flip':s('slash0',.35,1.3);s('pop',.5,1.15);bell(1175,.03,.08,.35);break;
  case'epic':s('pop',.6,1);s('shine',.5,1);arp([0,4,7,12].map(x=>nt(x+4)),.06,.13,.7);break;
  case'legend':boom(.7,.9);horn([349.2,440,523.3],.9,.05,.08);s('shine',.7,.95);arp([0,4,7,12,16,19].map(x=>nt(x+5)),.065,.15,1.1,.05);break;
  case'levelup':s('power',.45,1);arp([0,4,7,12].map(x=>nt(x)),.07,.13,.6);s('metal0',.4,1.2);break;
  case'fuse':tone(110,2.3,.16,{w:'sawtooth',to:700,lp:1300,a:1.6,top:1});hiss(2.3,.16,300,5200,{a:1.9,top:1});for(let i=0;i<14;i++)s('tap',.3+i*.02,.8+i*.06,{at:2.2*(1-(1-i/14)**1.8),top:1});break;
  case'suspense':{for(let i=0;i<9;i++){const at=2.85*(1-(1-i/9)**1.45);sub(72,.2,.5+i*.03,{at});sub(62,.16,.35,{at:at+.13})}tone(98,3,.1,{w:'sawtooth',to:392,lp:900,a:2.4,top:1});tone(147,3,.08,{w:'sawtooth',to:588,lp:900,a:2.4,top:1});hiss(3,.13,200,4200,{a:2.7,top:1});break}
  case'burst':boom(1.2,.75);s('shine',.8,.9);horn([392,493.9,587.3],.4,.05,.09);horn([523.3,659.3,784],1.4,.4,.09);arp([0,4,7,12,16,19,24].map(x=>nt(x)),.06,.15,1.2,.35);break;
  case'fail':s('glassh',.6,.7);tone(392,.3,.1,{to:330,w:'triangle'});tone(311,.55,.1,{to:262,w:'triangle',at:.26});break;
  case'gem':s('glass0',.6,1.5);arp([1568,2093,2637],.06,.11,.7);break;
  case'tick':bell(1568,0,.09,.3);bell(2093,.06,.08,.35);break;case'bub':s('pop',.35,1.35,{top:1});tone(660,.09,.06,{to:990,top:1});break;case'ask':s('ask',.4,1,{top:1});break;case'up':s('metal0',.32,1.25,{top:1});tone(523,.12,.09,{to:1046,w:'triangle',top:1});bell(1568,.05,.06,.25);break;
  case'near':[0,.13,.26].forEach((at,i)=>bell([988,1319,1976][i],at,.12,.5));s('shine',.3,1.2);break;
  case'hidden':{sub(70,.5,.5);horn([392,493.9,587.3],.16,0,.09);horn([392,493.9,587.3],.13,.19,.08);horn([440,554.4,659.3],.16,.36,.09);horn([523.3,659.3,784,1046.5],1.7,.56,.1);[0,2,4,7,9,12,16].forEach((k,i)=>bell(nt(k+12),.56+i*.07,.15,1));arp([19,24,28,31].map(k=>nt(k)),.09,.12,1.2,1.1);boom(1,.85);s('shine',.8,.95,{at:.56,top:1});for(let i=0;i<14;i++)setTimeout(()=>coin(.9),1500+i*70);break}
  case'tick3':s('wood0',.4,1.5,{top:1});tone(980,.05,.05,{w:'square',lp:2600,top:1});break;case'altar':sub(52,1.1,.6,{at:.1});s('thud0',.8,.6,{at:.65,top:1});[392,523.3,784].forEach(f=>bell(f,1.15,.07,1.1));horn([130.8,196],.9,2.1,.06);break;case'stars':for(let i=0;i<5;i++){s('metalh',.28,1.1+i*.12,{at:.44+i*.07});bell([784,880,988,1175,1568][i],.44+i*.07,.09,.4)}horn([392,523.3],.7,.85,.06);break;
  case'warn':for(let i=0;i<2;i++){tone(784,.13,.1,{w:'square',lp:2200,at:i*.3,top:1});tone(587,.15,.1,{w:'square',lp:2000,at:.13+i*.3,top:1})}break;
  case'giant':for(let i=0;i<4;i++){sub(58,.4,.7,{at:i*.42});s('thud0',.9,.55,{at:i*.42,top:1})}horn([98,146.8,196],1.7,.1,.1);break;
  case'g_shuffle':for(let i=0;i<5;i++)s('swish',.45,.8+i*.18,{at:i*.09,top:1});arp([784,659,880,587,988],.08,.09,.3);break;case'g_demote':[659,554,466,370].forEach((f,i)=>tone(f,.2,.12,{w:'square',lp:1500,at:i*.12,top:1}));s('glassh',.5,.8,{at:.45});break;
  case'g_gale':hiss(1.4,.4,300,2600,{a:.4,top:1});hiss(1.1,.2,900,4200,{a:.5,at:.2,top:1});break;case'g_dark':tone(220,1.4,.18,{w:'sawtooth',to:55,lp:500,top:1});s('bell',.5,.5,{top:1});break;case'g_ko':s('metalh',.7,.7);tone(330,.35,.12,{w:'square',to:120,lp:1000,top:1});break;case'g_tentacle':tone(120,.5,.2,{to:260,w:'triangle',top:1});hiss(.5,.25,500,1500);break;case'g_break':s('glassh',1,.75,{top:1});s('glass0',.8,.9);boom(.8,1);break;case'g_layer':if(lim('ly',.12))s('glass1',.3,1.4);break;case'g_summonAdds':horn([196,233,293.7],.5,0,.08);break;case'g_regen':if(lim('rg',1))arp([523,659,784],.07,.05,.4);break;
  case'win':horn([392,493.9,587.3],.22,0,.09);horn([392,493.9,587.3],.16,.26,.09);horn([523.3,659.3,784],.4,.46,.09);horn([587.3,740,880],.4,.86,.09);horn([659.3,784,1046.5],1.8,1.26,.1);arp([0,4,7,12,16,19,24].map(x=>nt(x)),.08,.15,1.4,1.26);boom(.8,.9);break;
  case'lose':[[392,0],[349,.3],[311,.6],[262,.95]].forEach(([f,at])=>{tone(f,.55,.12,{w:'triangle',at,top:1});tone(f/2,.6,.12,{at,top:1})});break}},
 async music(k,again){want=k;if(!C||C.state=='suspended'&&!again)return;if(cur?.k==k)return;const old=cur;cur={k};
  if(old?.a){old.a.gain.setTargetAtTime(0,C.currentTime,.25);old.q.stop(C.currentTime+1.4)}
  if(!k)return;try{M[k]||(M[k]=await buf('m_'+k))}catch{return}if(cur.k!=k||cur.q)return;const q=C.createBufferSource(),a=C.createGain();q.buffer=M[k];q.loop=true;q.loopStart=PAD;q.loopEnd=PAD+LOOP[k];a.gain.value=0;a.gain.setTargetAtTime(k=='lobby'?.5:.42,C.currentTime+.05,.35);q.connect(a).connect(mus);q.start(0,PAD);cur={k,q,a}},
 mute(b){muted=!!b;if(out)out.gain.setTargetAtTime(muted?0:.92,C.currentTime,.03)},
 pause(b){if(C)b?C.suspend():C.resume()}
};
