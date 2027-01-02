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
export function event(e,armed){
 if(e.k=='swing'){const big=e.mv=='hv'||e.mv=='ct'||e.mv=='l3';play(big?'slash1':pick(['swish','slash0']),big?.55:.38,big?.75:R(1,1.25));if(e.mv=='ct')play('slash0',.6,.6,.14)}
 if(e.k=='hit'){const big=['l3','hv','ct'].includes(e.mv),H=e.mv=='ct'||e.ko;
  play(pick(['punch0','punch1','punch2']),big?1:.95,big?.85:R(1,1.2));crack(big?.9:.5,big?1500:2400,big?.09:.045);if(armed(e.who))play(pick(['wood0','wood1']),big?.8:.5,big?.8:1.1);sub(big?52:78,big?1:.55,big?.34:.14);
  if(big){play(pick(['heavy0','heavy1']),1,.85);play(pick(['thud0','thud1']),.8,.8,.02);duck(H?.12:.35,H?.7:.22)}if(H){play('boom',.95,.8);play('rock1',.7,.8,.03);sub(38,1,.7)}
  buzz(e.who.side<0?(H?[45,25,110]:big?[35,15,40]:16):(big?[70,20,50]:35))}
 if(e.k=='block'){play(pick(['wood0','wood1']),.9,.8);play('metal0',.35,1.2);sub(95,.4,.1);buzz(12)}
 if(e.k=='tire'){play('plank',.7,1.3);play('low',.5,.8);buzz(25)}
 if(e.k=='break'){play('plank',1,.8);play('metalh',.7,.8);buzz([30,20,60])}
 if(e.k=='parry'){play('metalh',1,1.35);play('clink0',.9,1.1);play('bell',.55,1.5);crack(.7,5200,.05);duck(.15,.5);buzz([15,20,15])}
 if(e.k=='clash'){play('metalh',1,1);play('metal0',.9,.9);sub(70,.6,.2);buzz(30)}
 if(e.k=='charge')play('low',.35,1.5);if(e.k=='full')play('power',.4,1.5);
 if(e.k=='land'){play('thud0',.8,.8);sub(55,.6,.2)}
 if(e.k=='ringout'){play('rock1',.9,.9);play('slash1',.6,.5)}
 if(e.k=='warn'){for(let i=0;i<3;i++)play('bell',.3+.06*i,.7+.12*i,[0,1,1.7][i]);play('tap',.5,.8,2.3);play('tap',.6,.9,2.65)}
 if(e.k=='crumble'){play('rock0',1,.7);play('rock1',1,.6,.08);play('boom',.5,.6);sub(40,.8,.5);buzz(40)}
 if(e.k=='teeter')play('rock0',.4,1.4)}
