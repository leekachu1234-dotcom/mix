// 어젯밤의 나(화면·저장·링크): 쓰러진 순간을 적어 두고, 누운 몸과 일어난 몸을 내 모습으로 그리고, 친구에게 보낼 링크를 만든다
import {View,MD} from './view.js';import {MOB} from './data.js';import {SK,EV,CLS} from './cls.js';import {clean,NTH} from './fall.js';import {S,G,me,view,SN,say,save,toast,esc,el,act,restat} from './main.js';
const TAU=Math.PI*2,S0=44,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v;
let F=[],W=new Map(),C=new Map(),pend=null,last=null,kept=0; // 누운 몸, 일어난 몸, 지금 쓰는 기술, 방금 쓰러진 기록
// ── 기록
const AB='abcdefghjkmnpqrstuvwxyz23456789',rid=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>AB[x%AB.length]).join('');
const rec=()=>{const L=[];for(const k in me.sk||{})L.push([k,me.sk[k]+(me.ev?.[SK[k].ev]?9:0)]);L.sort((a,b)=>b[1]-a[1]);return clean({id:rid(),nm:S.nm||'',c:S.cls,sk:L.slice(0,4).map(([k,l])=>[k,Math.min(5,l)]),di:G.di,t:G.t,k:G.kills,lv:S.lv,n:Math.min(3,(S.fl?.n||0)+1)})};
const FK={hunter:[['seek',2],['fan',1]],north:[['throw',2],['cleave',1]],bone:[['bspear',2],['teeth',1]]};
export const mine=()=>[S.fl,S.ff||(S.runs||S.fl?null:{id:'firstnight',nm:'앞서 온 이',c:S.cls,sk:FK[S.cls],di:0,t:95,k:100,lv:1,n:1,fr:1})].map(clean).filter(Boolean);
// ── 링크: 이름과 기술만 담는다. # 뒤라서 서버로는 가지 않는다
const enc=g=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([g.id,g.nm,g.c,g.sk,g.di,g.t,g.k,g.lv,g.n])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function dec(s){try{if(!/^[\w-]{10,600}$/.test(s))return null;const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return Array.isArray(a)?clean({id:a[0],nm:a[1],c:a[2],sk:a[3],di:a[4],t:a[5],k:a[6],lv:a[7],n:a[8],fr:1}):null}catch{return null}}
export const link=g=>location.origin+location.pathname+'#g='+enc(g);
const josa=(n,a,b)=>{const c=n.charCodeAt(n.length-1)-0xac00;return n+(c>=0&&c<11172&&c%28?a:b)};
// 여는 순간: 친구가 보낸 몸이 있으면 첫 화면부터 알린다
export function boot(){const g=dec((location.hash.match(/^#g=([\w-]+)/)||[])[1]||'');if(!g)return;try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 if(S.fl?.id===g.id)return toast('내가 남긴 몸입니다. 이 링크는 친구에게 보내세요');if((S.fd||[]).includes(g.id))return toast('이미 눕혀 준 몸입니다');S.ff=g;restat();
 document.querySelector('#ld')?.after(el(`<p id="fl0"><b>${esc(g.nm)}</b>의 몸이 어젯밤 그 자리에 서 있습니다.<br>${g.t/60|0}분 ${g.t%60}초, ${g.k.toLocaleString('ko-KR')}마리째에서 쓰러졌습니다. 대신 눕혀 주세요.</p>`))}
// ── 사건. 참을 돌려주면 다른 곳에서는 다루지 않는다
export function on(e){const[k,a,b,c,d,f,g,h,i]=e,my=a===me?.id;switch(k){
 case'run':F=[];W.clear();C.clear();pend=null;kept=0;return 0;
 case'fall':if(my)pend=rec();return 0;case'save':if(my)pend=null;return 0;
 case'end':last=null;if(a===0&&G.t>=60){S.fl=last=pend||rec();restat();save()}/* 1분은 버텨야 몸이 남는다: 일부러 바로 쓰러져 물건을 버는 것을 막는다 */pend=null;return 0;
 case'fallp':F.push({id:a,x:+b||0,y:+c||0,own:d,nm:String(f).slice(0,8),c:CLS[g]?g:'hunter',n:cl(h|0,1,3),fr:i?1:0,hv:{dead:1}});if(d===me?.id)setTimeout(()=>F.some(q=>q.id==a)&&say(i?`${josa(String(f).slice(0,8),'이','가')} 쓰러진 자리입니다. 밟으면 일어납니다`:'어젯밤 내가 쓰러진 자리입니다. 밟으면 일어납니다','bad'),3300);return 1;
 case'fallw':{const q=F.find(q=>q.id==a);F=F.filter(q=>q.id!=a);W.set(b,{nm:String(c).slice(0,8),hv:{}});if(q&&view){const x=q.x/S0,z=q.y/S0;view.wave(x,z,.9,1.6,.8);view.shake(6);view.flash?.(x,1,z,[2,4,9],3,.5);view.fl=.5}SN.play('ghost_hit',0,0,.9,1);SN.play('boss_in',0,0,.35,1);say(f===me?.id&&!g?`${NTH[cl(d|0,1,3)]} 못 누운 내 몸이 일어섭니다`:`${josa(String(c).slice(0,8),'의 몸이','의 몸이')} 일어섭니다`,'bad');return 1}
 case'fallc':if(W.has(a)&&SK[b])C.set(a,{t:performance.now(),n:SK[b].n});return 1;
 case'fallb':{const x=f,y=g,nm=String(h).slice(0,8),l=cl(+d||1,1,5);view.wave(x/S0,y/S0,1,1.9,.8);view.fl=.8;view.stop=.16;view.shake(7);SN.play('bell',0,0,.55,1);SN.play('shatter',x,y,.7);if(my){if(i){S.fd=[...(S.fd||[]),b].slice(-40);if(S.ff?.id===b)S.ff=null}else if(S.fl?.id===b)S.fl=null;S.fg=(S.fg||0)+1;kept=1;restat();save();if(SK[c])banner(i?nm+'의 기술':'내 기술이 돌아왔습니다',`${SK[c].n} ${l}단계`);else banner(i?josa(nm,'이','가')+' 이제 누웠습니다':'이제 누웠습니다','어젯밤의 몸이 힘의 상자를 남겼습니다')}else say(josa(nm,'이','가')+' 이제 누웠습니다','good');return 1}
 // 일어난 몸은 시체 대신 흩어진다
 case'die':if(MOB[b]?.me){W.delete(a);C.delete(a);view.vis.delete(a);SN.play('teleport',c,d,.4);for(let i=0;i<34;i++){const q=R()*TAU;view.parts.add({k:'glow',x:c/S0+Math.cos(q)*.4,y:.3+R()*1.6,z:d/S0+Math.sin(q)*.3,vx:Math.cos(q)*(.5+R()*2),vy:1.5+R()*3,vz:Math.sin(q)*(.5+R()*2),drag:1.2,life:1.1+R()*.8,s0:.09,s1:.01,c:[1.6,3.6,9],a:1,add:1})}return 1}return 0}return 0}
function banner(a,b){document.querySelector('.intro')?.remove();const d=el('<div class="intro"><h3></h3><p></p></div>');d.children[0].textContent=a;d.children[1].textContent=b;document.body.append(d);setTimeout(()=>d.remove(),3000)}
// ── 판이 끝난 창과 순간이동진에 넣는 글
const sks=g=>g.sk.slice(0,3).map(([k])=>SK[k].n).join(', ');
export function panel(w){const g=last;if(w!==0||!g)return kept&&w?`<p class="g">어젯밤의 몸을 눕혔습니다. 지금까지 ${S.fg}번</p>`:'';setTimeout(()=>{const p=document.querySelector('#panel');p?.querySelector('[data-fl]')?.addEventListener('click',()=>share(p))},0);
 return`<div class="tip flb"><b style="color:#a8d8ff">내 몸이 그 자리에 남았습니다${g.n>1?` · ${NTH[g.n]}`:''}</b><i>${sks(g)}</i><span class="dim">다음 밤, 밟으면 이 기술을 쓰며 일어납니다. 눕히면 「${SK[g.sk[0][0]].n}」 기술과 좋은 물건 ${1+g.n}개를 돌려줍니다.${g.n<3?' 못 눕히면 더 세지고, 더 많이 줍니다.':''}</span><div class="ro"><button class="b s" data-fl="1">친구에게 대신 눕혀 달라고 하기</button></div></div>`}
function share(p){const u=link(last),b=p.querySelector('.flb .ro');if(!b)return;b.innerHTML='<input readonly style="width:100%">';const i=b.firstChild;i.value=u;i.onclick=()=>i.select();navigator.clipboard?.writeText(u).then(()=>toast('링크를 복사했습니다. 친구가 열면 첫 밤에 내 몸이 서 있습니다'),()=>i.select())}
export const gate=()=>mine().map(g=>`<p style="color:#a8d8ff">${g.fr?esc(josa(g.nm,'이','가')):'어젯밤의 내가'} 누워서 기다립니다 · ${sks(g)}${g.n>1?' · '+NTH[g.n]:''}</p>`).join('');
// ── 그리기: 내 모습 그대로, 푸르게 비친다
Object.assign(MD,{meh:{...MD.sknight},men:{...MD.sknight},meb:{...MD.sknight}});
const vp=View.prototype,mob0=vp.mob,over0=vp.over,prop0=vp.things,ok=(V,c)=>{const M={hunter:'hero',north:'viking',bone:'warlock'}[c];return V.sprOf(c)||V.M[M]?.ok};
const glow=(V,x,z,dt,n)=>{const P=V.parts,t=V.t;P.im('rune',x,.06,z,1.25,.25,.9,2.2,.75,1,-t*.5,1);V.li(x,1.5,z+.3,.3,.6,1,34+n*8,8);if(dt&&R()<dt*(8+n*5))P.add({k:'glow',x:x+(R()-.5)*1.3,y:.1,z:z+(R()-.5),vx:0,vy:1.1+R()*1.3,vz:0,life:1.2,s0:.06,s1:.01,c:[1,3.2,9],a:1,add:1})};
vp.mob=function(m,dt,S_,me_){const c=MOB[m.k]?.me;if(!c||!ok(this,c))return mob0.call(this,m,dt,S_,me_);const v=this.v(m),x=m.x/S0,z=m.y/S0;if(Math.abs(x-this.cam.x/S0)>17||Math.abs(z-this.cam.y/S0)>19)return;let q=W.get(m.id),h=(q||=(W.set(m.id,{nm:'',hv:{}}),W.get(m.id))).hv,dx=me_.x-m.x,dy=me_.y-m.y,l=Math.hypot(dx,dy)||1;v.fl=Math.max(0,(v.fl||0)-dt*9);
 const sh=m.st==1||performance.now()-(C.get(m.id)?.t||-1e9)<340;Object.assign(h,{id:'g'+m.id,cls:c,x:m.x,y:m.y,mov:m.mv&&!sh&&!(m.fz>0)?1:0,vx:dx/l,vy:dy/l,dead:0,ad:m.d,ax:dx,ay:dy,d:m.d,sh:sh?Math.max(.05,(h.sh>0?h.sh:.36)-dt):0,mist:1,rage:0,fz:m.fz?1:0,ou:v.fl>.25?.05:0,inv:0,wt:0});
 // 주인공 둘레의 고리는 그리지 않도록 마을 모드로 넘긴다
 this.hero(h,dt,{mode:'ghost',me:me_,heroes:S_.heroes,mobs:S_.mobs});glow(this,x,z,dt,1)};
vp.things=function(S_,cx,cz,dt){prop0.call(this,S_,cx,cz,dt);if(S_.mode!='run'||S_.cave)return;for(const f of F){const x=f.x/S0,z=f.y/S0;if(Math.abs(x-cx)>17||Math.abs(z-cz)>19)continue;if(ok(this,f.c)){Object.assign(f.hv,{id:'f'+f.id,cls:f.c,x:f.x,y:f.y,vx:0,vy:0,mov:0,dead:1,d:6,sh:0,mist:1,rage:0,fz:0,inv:0,wt:0,rt:0});this.hero(f.hv,dt,{mode:'ghost',me:S_.me,heroes:S_.heroes,mobs:S_.mobs})}glow(this,x,z,dt,f.n);this.parts.im('streak',x,2.6,z-.2,.28,.5,1.6,4.6,.7,1,0,0,0,-1,0,2.7)}};
vp.over=function(dt,S_){over0.call(this,dt,S_);if(S_.mode!='run')return;const g=this.g2,W_=this.W,H=this.H,big=cl(H/820,.95,1.25),tx=(s,x,y,c,z=14)=>{g.font=`600 ${z*big}px "Gowun Batang",serif`;g.lineWidth=3.5;g.strokeStyle='#000';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
 for(const m of S_.mobs)if(MOB[m.k]?.me){const[x,y]=this.P(m.x/S0,2.9,m.y/S0),q=C.get(m.id);if(q&&performance.now()-q.t<1100)tx(q.n,x,y-34*big,'#ffb08a',17)}
 if(S_.cave)return;for(const f of F){const[x,y]=this.P(f.x/S0,1.2,f.y/S0),own=f.own===S_.me.id&&!f.fr;if(x>10&&x<W_-10&&y>60&&y<H-130){tx(own?'어젯밤의 나':f.nm+'의 몸',x,y-30*big,'#a8d8ff',15);if(f.n>1)tx(NTH[f.n],x,y-12*big,'#7fb2dd',12)}else{const a=Math.atan2(y-H/2,x-W_/2),q=Math.min((W_/2-34)/Math.max(.01,Math.abs(Math.cos(a))),(H/2-140)/Math.max(.01,Math.abs(Math.sin(a))));g.save();g.translate(W_/2+Math.cos(a)*q,H/2+Math.sin(a)*q);g.rotate(a);g.fillStyle=g.shadowColor='#a8d8ff';g.shadowBlur=12;g.beginPath();g.moveTo(15,0);g.lineTo(-8,-9);g.lineTo(-3,0);g.lineTo(-8,9);g.fill();g.restore()}}};
