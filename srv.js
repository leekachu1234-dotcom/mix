// 새 주소에서만 쓰는 파일: 친구 기록 창고(Firebase)와 게임을 잇는다. 게임 코드는 room이라는 이름으로만 쓴다
const K='AIzaSyBzLoyAn1rVVv7jFjWr2iU7gAJ-YBExlBw',DB=window.MXDB||'https://mix-levelup-default-rtdb.asia-southeast1.firebasedatabase.app',AU=window.MXAU||'https://identitytoolkit.googleapis.com/v1/accounts:signUp',TK=window.MXTK||'https://securetoken.googleapis.com/v1/token',LS='mix-fb',GK='hanbang-mix-1';
window.MXL=location.origin+location.pathname;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// ── 옛 게임에서 넘어온 저장: 주소 뒤 #mv= 에 실려 온다. 서버로는 가지 않는다
const inflate=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
const hash=b=>{let h=2166136261;for(const x of b){h^=x;h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const bring=async()=>{const m=/#mv=HMS2\.(\d+)\.([a-z0-9]+)\.([A-Za-z0-9]+)\.END/.exec(location.hash);if(!location.hash.startsWith('#mv='))return;history.replaceState(null,'',location.pathname);if(!m||+m[1]!==m[3].length)return alert('옮길 저장이 중간에 잘렸어요. 옛 게임에서 「내 게임 옮기기」로 복사해 붙여 넣어 주세요.');
 try{const b=Uint8Array.from(atob(m[3].replace(/z[012]/g,x=>x==='z0'?'z':x==='z1'?'+':'/')),c=>c.charCodeAt(0));if(hash(b)!==m[2])throw 0;const z=await inflate(b);if(z.length>4e6)throw 0;const cl=v=>typeof v==='string'?v.replace(/[<>"'&`]/g,'').slice(0,200):Array.isArray(v)?v.map(cl):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k])=>/^[\w-]{1,40}$/.test(k)&&k!=='__proto__').map(([k,x])=>[k,cl(x)])):v,d=cl(JSON.parse(new TextDecoder().decode(z)));if(!Array.isArray(d.mons)||!d.mons.length)throw 0;
  const o=rd(GK);if(o?.mons?.length&&(o.kills||0)>20){if(!confirm('여기에 하던 게임이 이미 있어요. 옛 주소의 게임으로 바꿀까요? 지금 것은 따로 남겨 둬요.'))return;wr(GK+'-old',o)}
  wr(GK,d)}catch{alert('옮길 저장을 읽지 못했어요. 옛 게임은 그대로 있으니 걱정하지 마세요.')}};
// ── 가입 없이 들어가기
let A=rd(LS)||{},tk='',tx=0,off=0;const J=async(u,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal}),j=await r.json().catch(()=>null);if(!r.ok){const e=Error('http '+r.status);e.s=r.status;throw e}return j}finally{clearTimeout(t)}};
const tok=async()=>{if(tk&&Date.now()<tx)return tk;if(A.rt)try{const j=await J(TK+'?key='+K,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(A.rt)});tk=j.id_token;tx=Date.now()+(+j.expires_in-120)*1e3;A={u:j.user_id,rt:j.refresh_token};wr(LS,A);return tk}catch(e){if(e.s!==400)throw e}
 const j=await J(AU+'?key='+K,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});tk=j.idToken;tx=Date.now()+(+j.expiresIn-120)*1e3;A={u:j.localId,rt:j.refreshToken};wr(LS,A);return tk};
const cC=[],cP=[];let L=[],up=0,me='',sent='',at=0,busy=0,q=0;const fire=(l,...a)=>l.forEach(f=>{try{f(...a)}catch{}});
const put=async()=>{q=0;if(!me||busy||document.hidden)return;if(me===sent&&Date.now()-at<55e3)return;busy=1;const d=me;try{const t=await tok(),n=(rd(GK)?.nick||'믹스마스터').slice(0,12),r=await J(`${DB}/v1/me/${A.u}.json?auth=${t}`,{method:'PUT',body:JSON.stringify({n,d,t:{'.sv':'timestamp'}})});sent=d;at=Date.now();if(r?.t)off=r.t-at;if(!up){up=1;fire(cC,true)}}catch(e){if(e.s===401)tk='';if(up){up=0;fire(cC,false)}}busy=0};
const get=async()=>{if(document.hidden)return;try{const t=await tok(),j=await J(`${DB}/v1/me.json?orderBy=${encodeURIComponent('"$key"')}&limitToFirst=60&auth=${t}`)||{};const now=Date.now()+off;L=Object.entries(j).flatMap(([u,v])=>{let p;try{p=JSON.parse(v.d)}catch{return[]}return p&&typeof p==='object'&&now-v.t<14*864e5?[{kind:'viewer',sameTab:u===A.u,presence:p,on:now-v.t<15e4,t:v.t}]:[]}).sort((a,b)=>b.t-a.t);if(!up){up=1;fire(cC,true)}fire(cP)}catch(e){if(e.s===401)tk='';if(up){up=0;fire(cC,false)}}};
const room={presence:async p=>{const s=JSON.stringify(p);if(s.length>3900)return;me=s;if(!q)q=setTimeout(put,sent?4000:300)},peers:()=>L.filter(x=>x.on),all:()=>L,look:()=>get(),onConnection:f=>{cC.push(f);if(up)f(true)},onPeers:f=>{cP.push(f)}};
setInterval(put,6e4);setInterval(get,9e4);addEventListener('visibilitychange',()=>{if(!document.hidden){put();get()}});
window.claude={use:async k=>k==='room'?(setTimeout(get,1500),room):undefined};
await bring();await import('./game.js?v=a7f6d509');
