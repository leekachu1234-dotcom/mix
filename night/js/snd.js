// 소리: 같은 소리가 한꺼번에 겹치지 않게 막고, 멀면 작게
let A,mg,sg,mu,cur='',vol={s:.8,m:.5},B={},last={},live=0,pos=()=>[0,0];
export const wake=()=>{if(!A){try{A=new(window.AudioContext||webkitAudioContext)();sg=A.createGain();mg=A.createGain();const c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;sg.connect(c);mg.connect(c);c.connect(A.destination);setVol(vol.s,vol.m)}catch{}}A?.state=='suspended'&&A.resume()};
export const setVol=(s,m)=>{vol={s,m};if(A){sg.gain.value=s;mg.gain.value=m*.55}};
export const ears=f=>pos=f;
const load=async n=>{if(B[n])return B[n]===1?null:B[n];B[n]=1;try{const r=await fetch(`snd/${n}.mp3`);B[n]=await A.decodeAudioData(await r.arrayBuffer());return B[n]}catch{B[n]=0;return null}};
export const pre=l=>{if(A)l.forEach(load)};
export function play(n,x=0,y=0,v=.6,near=0){if(!A||A.state!='running')return;const t=A.currentTime,g=near?0:.055+(v<.4?.03:0);if(last[n]>t-g||live>22)return;last[n]=t;if(!near){const[a,b]=pos(),d=Math.hypot(x-a,y-b);v*=Math.max(0,1-d/1100);if(v<.03)return}
 const go=b=>{if(!b)return;const s=A.createBufferSource(),q=A.createGain();s.buffer=b;s.playbackRate.value=.93+Math.random()*.14;q.gain.value=v;s.connect(q);q.connect(sg);live++;s.onended=()=>live--;s.start()};const b=B[n];b&&b!==1?go(b):load(n).then(go)}
// 득템 소리는 등급마다 다른 맑은 종소리로 직접 만든다
export function chime(q){if(!A||A.state!='running')return;const t=A.currentTime,N={magic:[1318],rare:[1568,2093],unique:[784,1175,1568,2349],word:[659,988,1319,1976,2637]}[q]||[880];N.forEach((f,i)=>{for(const[m,v]of[[1,.2],[2.76,.07],[5.4,.03]]){const o=A.createOscillator(),g=A.createGain(),s=t+i*.085;o.frequency.value=f*m;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v*(q=='magic'?.4:1),s+.004);g.gain.exponentialRampToValueAtTime(.0005,s+(q=='magic'?.35:1.5)/m**.5);o.connect(g);g.connect(sg);o.start(s);o.stop(s+1.7)}})}
export function music(n){if(cur==n)return;cur=n;if(!mu){mu=new Audio();mu.loop=true}if(!A||!vol.m){return}try{if(!mu.src_){A.createMediaElementSource(mu).connect(mg);mu.src_=1}mu.src=`snd/m_${n}.mp3`;mu.play().catch(()=>{})}catch{}}
export const again=()=>{const c=cur;cur='';c&&music(c)};
