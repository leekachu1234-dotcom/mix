/* 로그인 없이 링크로 친구와 잇기. 두 폰을 PeerJS로 바로 연결하고, net.js가 쓰는 방 모양(칸 하나씩 적어 두고 서로 보기)을 흉내 낸다.
   받은 것은 모두 남이 보낸 값이다. 내용은 net.js가 거른다 */
const AB='abcdefghjkmnpqrstuvwxyz23456789',rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>AB[x%AB.length]).join(''),PRE='mawangdan-',now=()=>performance.now();
export const codeIn=()=>{const c=new URLSearchParams(location.search).get('r')||'';return /^[a-z0-9]{6,12}$/.test(c)?c:''};
export async function open(){if(!globalThis.RTCPeerConnection)return null;
 if(!globalThis.Peer)await new Promise((o,x)=>{const s=document.createElement('script');s.src=new URL('./peer.js',import.meta.url).href;s.onload=o;s.onerror=x;document.head.append(s)});
 const OPT=globalThis.__PEER||{},id='p'+rnd(10),P=new Map(),hs=new Set(),cs=new Set();let me={},snap=[],ch=1,dirty=0,sent=0,peer=null,conn=null,code='',host=false,on=false,tryT=-1e9,miss=0,who='',gone=0;
 const rec=(p,d)=>Object.freeze({peer:p,by:null,isMe:p==id,sameTab:p==id,kind:'viewer',guest:false,presence:Object.freeze(d),updatedAt:Date.now()});
 const flag=b=>{if(b!=on){on=b;cs.forEach(f=>f(b))}};
 const drop=c=>{miss=1;if(c===conn){conn=null;gone=now();flag(false)}};
 const wire=c=>{c.on('open',()=>{if(host&&conn&&conn!==c&&conn.open&&now()-conn.at<4000&&c.metadata?.p!==who){c.send('{"full":1}');setTimeout(()=>c.close(),400);return}if(conn&&conn!==c)try{conn.close()}catch{}conn=c;c.at=now();dirty=1;flag(true)});
  c.on('data',s=>{if(typeof s!='string'||s.length>9000)return;let m;try{m=JSON.parse(s)}catch{return}if(!m)return;if(m.full&&!host){room.full=1;ch=1;return}if(c!==conn)return;c.at=now();if(!/^p[a-z0-9]{10}$/.test(m.p)||m.p==id||!m.d||typeof m.d!='object')return;room.full=0;if(who&&who!=m.p)P.delete(who);who=m.p;gone=0;P.set(m.p,rec(m.p,m.d));ch=1});
  c.on('close',()=>drop(c));c.on('error',()=>drop(c))};
 const call=()=>{if(!peer||peer.destroyed||host||conn?.open||now()-tryT<(peer.disconnected?3000:miss?3500:11000))return;if(peer.disconnected){tryT=now();try{peer.reconnect()}catch{}return}if(!peer.open)return;tryT=now();miss=0;wire(peer.connect(PRE+code,{serialization:'raw',reliable:true,metadata:{p:id}}))};
 const make=pid=>new Promise((o,x)=>{const p=new globalThis.Peer(pid,OPT);let ok=0;p.on('open',()=>{ok=1;room.err='';o(p)});p.on('error',e=>{room.err=e.type||'x';if(e.type=='peer-unavailable')miss=1;ch=1;if(!ok&&e.type!='peer-unavailable'){p.destroy();x(e)}});p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500));p.on('connection',c=>wire(c))});
 setInterval(()=>{const t=now();if(conn?.open&&(dirty||t-sent>2000)){dirty=0;sent=t;try{conn.send(JSON.stringify({p:id,d:me}))}catch{}}},33);
 setInterval(()=>{const t=now();if(conn&&t-conn.at>9000){const c=conn;drop(c);try{c.close()}catch{}}if(!conn&&who&&gone&&t-gone>6000){P.delete(who);who='';ch=1}if(code)call()},500);
 setInterval(()=>{if(ch){ch=0;snap=Object.freeze([...P.values()]);hs.forEach(h=>h({peers:snap,joined:[],left:[],updated:[]}))}},8);
 P.set(id,rec(id,{}));
 const room={web:1,drop(){const c=conn;if(c){drop(c);c.close()}},err:'',full:0,get code(){return code},get link(){const u=new URL(location.href);u.search='?r='+code;u.hash='';return u.href},
  presence:async p=>{for(const k in p)if(p[k]===null)delete me[k];else me[k]=p[k];P.set(id,rec(id,{...me}));dirty=1;ch=1},peers:()=>snap,onPeers:h=>{hs.add(h);ch=1;return()=>hs.delete(h)},onConnection:h=>{cs.add(h);setTimeout(()=>h(on));return()=>cs.delete(h)},connected:()=>on,
  async hostRoom(){if(host&&peer&&!peer.destroyed)return true;room.close();for(let i=0;i<3;i++){const c=rnd(8);try{peer=await make(PRE+c);host=true;code=c;ch=1;return true}catch(e){if(e.type!='unavailable-id')break}}ch=1;return false},
  async joinRoom(c){room.close();code=c;try{peer=await make();call();return true}catch{code='';ch=1;return false}},
  close(){try{peer?.destroy()}catch{}peer=null;conn=null;code='';host=false;if(who){P.delete(who);who=''}ch=1;flag(false)}};
 return room}
