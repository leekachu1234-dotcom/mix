/* 소리. 한 번 때릴 때 가르는 소리, 맞는 소리, 낮은 울림을 겹친다. 큰 타격 때는 음악을 잠깐 낮춘다 */
const F=['punch0','punch1','punch2','heavy0','heavy1','thud0','thud1','metal0','metalh','clink0','clink1','slash0','slash1','swish','wood0','wood1','plank','rock0','rock1','boom','bell','power','low','tap','m_battle','m_boss','m_lobby'];
let C=null,B={},out,mus,musF,cur=null,want='',mute=false;const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const load=Promise.all(F.map(async n=>{try{B[n]=await(await fetch(new URL('sfx/'+n+'.mp3',import.meta.url))).arrayBuffer()}catch{}}));
export async function start(){if(C){C.resume();return}try{C=new(window.AudioContext||window.webkitAudioContext)()}catch{return}C.resume();
 const k=C.createDynamicsCompressor();k.threshold.value=-9;k.ratio.value=5;k.attack.value=.002;k.release.value=.12;out=C.createGain();out.gain.value=mute?0:.95;out.connect(k).connect(C.destination);mus=C.createGain();mus.gain.value=.34;musF=C.createBiquadFilter();musF.type='lowpass';musF.frequency.value=18000;mus.connect(musF).connect(out);
 await load;await Promise.all(F.map(async n=>{if(B[n] instanceof ArrayBuffer)try{B[n]=await C.decodeAudioData(B[n])}catch{B[n]=null}}));if(want)music(want)}
export function toggle(){mute=!mute;if(out)out.gain.value=mute?0:.95;return mute}
export function play(n,v=1,r=1,at=0){const b=B[n];if(!C||!b||b instanceof ArrayBuffer)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=r*R(.95,1.05);g.gain.value=v;s.connect(g).connect(out);s.start(C.currentTime+at)}
export function music(n){want=n;if(!C||!B[n]||B[n] instanceof ArrayBuffer||cur?.n==n)return;stop();const s=C.createBufferSource(),g=C.createGain();s.buffer=B[n];s.loop=true;g.gain.value=1;s.connect(g).connect(mus);s.start();cur={n,s,g}}
export function stop(){if(!cur)return;const c=cur;cur=null;c.g.gain.setTargetAtTime(0,C.currentTime,.15);c.s.stop(C.currentTime+.8)}
// 배 속을 치는 낮은 소리
function sub(f,v,l){if(!C)return;const t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(f*2.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);o.frequency.exponentialRampToValueAtTime(f*.6,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(out);o.start(t);o.stop(t+l)}
function crack(v,hz,l){if(!C)return;const n=C.sampleRate*l|0,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**6;const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=hz;f.Q.value=.7;g.gain.value=v;s.connect(f).connect(g).connect(out);s.start()}
function duck(d,l){if(!C)return;const t=C.currentTime;mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(.34*d,t);mus.gain.setTargetAtTime(.34,t+l,.25);musF.frequency.cancelScheduledValues(t);musF.frequency.setValueAtTime(700,t);musF.frequency.setTargetAtTime(18000,t+l,.2)}
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
/* v: 화면 가운데에서 멀수록 작게. me: 내가 낀 일이면 1 */
let run=0,rt=0;// 살이 찌그러지는 거친 소리
function crunch(v,hz,l){if(!C)return;const t=C.currentTime,o=C.createOscillator(),w=C.createWaveShaper(),f=C.createBiquadFilter(),g=C.createGain(),k=new Float32Array(256);for(let i=0;i<256;i++)k[i]=Math.tanh((i/128-1)*9);w.curve=k;o.type='triangle';o.frequency.setValueAtTime(hz*3,t);o.frequency.exponentialRampToValueAtTime(hz,t+.045);f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(260,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(w).connect(f).connect(g).connect(out);o.start(t);o.stop(t+l)}
export function event(e,v,me){if(v<.08)return;const q=me?1:.4*v;
 const P=(n,g,r,at)=>play(n,g*q,r,at);
 if(e.k=='swing'){const big=['a3','ct','da'].includes(e.mv);P(big?'slash1':pick(['swish','slash0']),big?.6:.4,big?.75:R(1,1.25));if(e.mv=='ct')P('slash0',.6,.6,.12)}
 if(e.k=='hit'){const big=e.big>0||e.ko,H=e.big>1||e.ko;const now=performance.now();run=now-rt<900?Math.min(6,run+1):0;rt=now;P(pick(['punch0','punch1','punch2']),1,big?.8:.98+.05*run);P('thud1',big?.9:.6,big?.8:1.15);P(pick(['wood0','wood1']),big?.8:.5,big?.8:1.1);if(me){crack(big?1:.7,big?1500:2400,big?.1:.055);crunch(big?.5:.3,big?58:92,big?.22:.1);sub(big?48:70,big?1:.8,big?.4:.18);if(!big)duck(.55,.06)}if(e.amb){P('slash0',.9,.6);P('bell',.5,.6)}
  if(e.tip)P('clink1',.55,1.5);if(big){P(pick(['heavy0','heavy1']),1,.85);P(pick(['thud0','thud1']),.8,.8,.02)}if(me&&H){duck(.12,.6);P('boom',1,.75);P('rock1',.8,.75,.03);P('heavy0',.8,.6,.05);sub(36,1,.8)}if(me)buzz(H?[55,25,130]:big?[45,15,50]:e.tip?32:20)}
 if(e.k=='parry'){P('metalh',1,1.35);P('clink0',.9,1.1);P('bell',.55,1.5);if(me){crack(.7,5200,.05);duck(.15,.4);buzz([15,20,15])}}
 if(e.k=='break'){P('plank',1,.8);P('metalh',.7,.8)}if(e.k=='reflect'){P('metalh',.9,1.6);P('bell',.4,2)}
 if(e.k=='guard')P('tap',.35,1.4);if(e.k=='cast')P('low',.35,1.6);if(e.k=='full')P('power',.45,1.5);
 if(e.k=='shoot'){P('slash1',.6,e.big?.55:1.3);if(e.big)P('boom',.4,1.4)}
 if(e.k=='burn'){P(pick(['punch0','punch1']),.9,.9);P('heavy0',.5,1.4);if(me){sub(70,.6,.18);buzz(30)}}
 if(e.k=='boom'){play('boom',.9*v,.8);play('rock1',.7*v,.8,.03);if(v>.4)sub(40,.9*v,.6);if(v>.6)buzz([30,15,60])}
 if(e.k=='wall'||e.k=='bowl'){P('rock0',.9,1.1);P(pick(['thud0','thud1']),.9,.9);if(me){sub(60,.7,.2);buzz(30)}}
 if(e.k=='bounce')P('thud0',.7,.85);if(e.k=='splash'){P('slash1',.9,.45);P('swish',.8,.5,.05);P('thud0',.6,.7);if(me){crack(.6,900,.3);buzz([40,20,40])}}
 if(e.k=='out'&&me)P('power',.4,1.9)
 if(e.k=='ping')P('clink0',.5,1.3);if(e.k=='pick'&&me){play('bell',.4,1.7);play('bell',.35,2.1,.07);buzz(10)}
 if(e.k=='ko'&&e.by&&me){play('bell',.5,.9);play('bell',.5,1.35,.09)}
 if(e.k=='warn')for(let i=0;i<4;i++)play('bell',.35+.05*i,.7+.1*i,i);
 if(e.k=='shrink'){play('power',.6,.6);play('low',.8,.6);sub(44,.7,1);buzz([60,30,60])}}
