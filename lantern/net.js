// 깃허브 주소에서만 켜지는 친구 모임: 초대 링크(#g=24자)를 가진 사람끼리만 같은 칸을 읽고 씁니다. 가입은 없습니다
if(!window.claude&&(/github\.io$/.test(location.hostname)||window.LTEST))window.LNET=(()=>{
const K='AIzaSyBzLoyAn1rVVv7jFjWr2iU7gAJ-YBExlBw',DB=window.LTEST||'https://mix-levelup-default-rtdb.asia-southeast1.firebasedatabase.app',LS='lantern-net';
let A={};try{A=JSON.parse(localStorage.getItem(LS))||{}}catch(e){}const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(A))}catch(e){}};
const rid=n=>{const a='abcdefghijkmnpqrstuvwxyz23456789',b=crypto.getRandomValues(new Uint8Array(n));return[...b].map(x=>a[x%32]).join('')};
const m=/#g=([a-z0-9]{24})$/.exec(location.hash);if(m){A.g=m[1];history.replaceState(null,'',location.pathname)}if(!A.id)A.id='u'+rid(9);keep();
let tk='',tx=0;const J=async(u,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal}),j=await r.json().catch(()=>null);if(!r.ok){const e=Error(r.status);e.s=r.status;throw e}return j}finally{clearTimeout(t)}};
const tok=async()=>{if(window.LTEST)return'x';if(tk&&Date.now()<tx)return tk;if(A.rt)try{const j=await J('https://securetoken.googleapis.com/v1/token?key='+K,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(A.rt)});tk=j.id_token;tx=Date.now()+(+j.expires_in-120)*1e3;A.rt=j.refresh_token;keep();return tk}catch(e){if(e.s!==400)throw e}
 const j=await J('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+K,{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'});tk=j.idToken;tx=Date.now()+(+j.expiresIn-120)*1e3;A.rt=j.refreshToken;keep();return tk};
let cb=()=>{},bad=()=>{},busy=0;const url=async()=>`${DB}/v1/save/${A.g}.json?auth=${await tok()}`;
const read=async()=>{const r=await J(await url());let rows={};try{rows=JSON.parse(r.d).rows||{}}catch(e){}if(typeof rows!=='object'||Array.isArray(rows))rows={};return{s:r&&r.s,rows}};
const show=rows=>cb(Object.keys(rows).slice(0,30).filter(k=>rows[k]&&typeof rows[k]==='object').map(id=>({...rows[id],id})));
// 여러 명이 같이 써도 안 지워지게: 읽고, 내 줄만 바꾸고, 그 사이 남이 썼으면 다시
const write=async f=>{for(let i=0;i<5;i++){const c=await read();f(c.rows);const n=rid(12);try{await J(await url(),{method:'PUT',body:JSON.stringify({d:JSON.stringify({rows:c.rows}),s:n,p:c.s||'',i:'lantern',t:{'.sv':'timestamp'}})});show(c.rows);return}catch(e){if(e.s!==401&&e.s!==403)throw e;if(e.s===401&&i>2)tk='';await new Promise(r=>setTimeout(r,200+Math.random()*700))}}throw Error('busy')};
const look=async()=>{if(!A.g||busy||document.hidden)return;busy=1;try{show((await read()).rows)}catch(e){bad()}busy=0};setInterval(look,30000);document.addEventListener('visibilitychange',look);
return{id:A.id,group:()=>A.g,link:()=>location.origin+location.pathname+'#g='+A.g,make(){A.g=rid(24);keep()},leave(){A.g='';keep()},on(f,g){cb=f;bad=g;look()},look,set:r=>write(o=>{if(!o[A.id]&&Object.keys(o).length>=30)throw Error('full');o[A.id]=r}),del:()=>write(o=>{delete o[A.id]})}})();
