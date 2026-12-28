// 5명 소식: 이름을 적은 사람만 올라갑니다. 한 사람이 자기 칸 하나만 씁니다(feed/내 번호)
const FD={db:null,id:null,list:[],st:'wait',seen:{},busy:0,last:'',next:0};
const eh=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NC={up:'#7bf3d2',boom:'#ff8a78',item:'#ffb35a',card:'#c9a0ff',boss:'#ffe28a'};
// 큰일만 소식이 됩니다: +7 이상 성공과 증발, 영웅 이상 장비, 영웅 이상 카드, 장 정복, 레벨 변신
function news(k,x){S.news=[{t:Date.now(),k,x:String(x).slice(0,40)},...(S.news||[])].slice(0,6)}
const myRow=()=>({n:S.nick,c:S.cls,l:S.lv,m:S.max,p:Math.round(ST.pow),w:S.eq.w?itemName(S.eq.w):'',g:S.eq.w?S.eq.w.g:0,e:S.news||[],h:(S.hey||[]).slice(-12)});
function feedShow(list){const first=FD.st!=='ok';FD.st='ok';FD.list=list.filter(r=>r&&typeof r.n==='string'&&r.n);
    for(const r of FD.list)if(r.id!==FD.id)for(const e of Array.isArray(r.e)?r.e:[]){if(!e)continue;const k=r.id+e.t;if(!FD.seen[k]){FD.seen[k]=1;if(!first&&Date.now()-e.t<6e5&&S.cls>=0)log(String(r.n).slice(0,8)+'님: '+String(e.x).slice(0,40),NC[e.k]||'#fff')}}
    if(tab==='map'&&msub==='news')dirty=1}
async function feedOn(){if(window.LNET){FD.id=LNET.id;FD.set=LNET.set;FD.del=LNET.del;FD.st=LNET.group()?'wait':'nogroup';LNET.on(feedShow,()=>{if(FD.st!=='ok')FD.st='err';dirty=1});return}
  try{const c=window.claude;if(!c||!c.use){FD.st='none';return}const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user){FD.st='none';dirty=1;return}
  FD.id=await user.id();if(!FD.id){FD.st='none';dirty=1;return}const me=db.doc('feed/'+FD.id);FD.set=r=>me.set(r);FD.del=()=>me.delete();
  db.collection('feed').onSnapshot(s=>feedShow(s.docs.map(d=>({...d.data(),id:d.id}))),()=>{FD.st='err';dirty=1})}catch(e){FD.st='err'}}
async function feedPush(){if(!FD.set||!FD.id||window.LNET&&!LNET.group()||!S.nick||S.cls<0||FD.busy||Date.now()<FD.next)return;const r=myRow(),big_=JSON.stringify([r.n,r.c,r.l,r.m,r.w,r.e,r.h]);if(big_===FD.last)return;FD.busy=1;FD.next=Date.now()+2e4;
  try{await FD.set(r);FD.last=big_;FD.no=0}catch(e){FD.no=1;FD.next=Date.now()+12e4;dirty=1}FD.busy=0}
const ago=t=>{const m=Math.max(0,Math.floor((Date.now()-t)/6e4));return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
function newsView(){const nick=S.nick?`<div class="row wrap"><span class="dim grow">내 이름 <b>${eh(S.nick)}</b></span>${q('sub','소식에서 나가기','data-a="unnick"')}</div>`:`<div class="row"><input id="nick" maxlength="8" placeholder="게임에서 쓸 이름 (8자)" aria-label="게임에서 쓸 이름">${q('main','참여','data-a="nick"')}</div><p class="dim">이름을 적으면 레벨, 장비, 강화 소식이 ${window.LNET?'초대 링크를 가진 친구':'이 게임을 함께 보는 사람'}에게 보입니다. 적지 않아도 게임은 똑같이 할 수 있어요.</p>`;
  if(FD.st==='nogroup')return`<p class="dim">친구가 준 초대 링크로 열면 함께하는 사람의 소식이 여기에 보여요. 처음이라면 모임을 만들고 링크를 보내세요.</p>${q('main','모임 만들기','data-a="mkgroup"')}`;const inv=window.LNET?`<div class="row wrap">${q('main','초대 링크 복사','data-a="invite"')}</div>`:'';
  if(FD.st!=='ok')return nick+inv+`<p class="dim">${FD.st==='wait'?'소식을 불러오는 중이에요.':FD.st==='none'?'지금은 소식을 함께 볼 수 없는 화면이에요. 클로드에 로그인한 뒤 초대받은 링크로 열어 주세요.':'소식을 불러오지 못했어요. 게임을 다시 열어 보세요.'}</p>`+(S.news||[]).map(e=>`<div class="row item"><b style="color:${NC[e.k]}">${eh(e.x)}</b><span class="dim">${ago(e.t)}</span></div>`).join('');
  const all=[];for(const r of FD.list)for(const e of Array.isArray(r.e)?r.e:[])all.push({r,e});all.sort((a,b)=>b.e.t-a.e.t);const cnt={};for(const r of FD.list)for(const k of Array.isArray(r.h)?r.h:[])cnt[k]=(cnt[k]||0)+1;
  const me=[...FD.list].sort((a,b)=>(+b.m||0)-(+a.m||0)||(+b.l||0)-(+a.l||0));
  return nick+inv+(FD.no?`<p class="warn">내 소식을 올리지 못했어요. ${window.LNET?'인터넷이 이어지면 다시 올릴게요.':'이 게임을 만든 분에게 편집 권한으로 초대받아야 올릴 수 있어요.'}</p>`:'')+`<h2>함께하는 사람</h2>${me.length?me.map(r=>`<div class="row item"><img class="mimg" src="hero${[0,1,2].includes(r.c)?r.c:0}-pick.webp" alt=""><div class="grow"><b>${eh(String(r.n).slice(0,8))}</b> <span class="dim">레벨 ${+r.l||1} · ${stName(clamp(+r.m||0,0,999))}</span><div style="color:${mix(GC[clamp(+r.g||0,0,5)],'#ffffff',.25)}">${eh(String(r.w||'빈손').slice(0,30))}</div></div></div>`).join(''):'<p class="dim">아직 아무도 없어요. 첫 번째로 이름을 적어 보세요.</p>'}<h2>소식</h2>${all.slice(0,20).map(({r,e})=>{const k=r.id+'_'+(+e.t),mine=r.id===FD.id,did=(S.hey||[]).includes(k);return`<div class="row item"><div class="grow"><b>${eh(String(r.n).slice(0,8))}</b> <span class="dim">${ago(+e.t)}</span><div style="color:${NC[e.k]||'#fff'}">${eh(String(e.x).slice(0,40))}</div></div>${mine||!S.nick?`<span class="dim">${cnt[k]?(e.k==='boom'?'위로 ':'축하 ')+cnt[k]:''}</span>`:q('sub'+(did?' on':''),(e.k==='boom'?'위로':'축하')+(cnt[k]?' '+cnt[k]:''),`data-a="hey" data-v="${eh(k)}"`,did?'disabled':'')}</div>`}).join('')||'<p class="dim">+7 이상 강화, 영웅 장비, 보스 정복 같은 큰일이 여기에 올라옵니다.</p>'}`}
// 줍는 맛: 보석은 힘이 아니라 골드가 됩니다
const GEM=[['작은 석영','#d8e0ea',2,.62],['루비','#ff6a7a',5,.25],['사파이어','#6aa8ff',12,.1],['큰 다이아','#e8fbff',40,.03]],GEMP=1/35;
function gemDrop(s,mult,quiet){if(rnd()>=GEMP*mult)return;let r=rnd(),i=0;while(i<3&&r>=GEM[i][3]){r-=GEM[i][3];i++}const[n,c,v]=GEM[i],g=Math.ceil(mobGold(s)*v*ST.gold);S.gold+=g;S.gems=(S.gems||0)+1;if(!quiet)fall(c,'shard',i,()=>{got(icon('shard'),n,'팔아서 골드 +'+fmt(g),c);snd(700+i*140,.07,'sine')})}
