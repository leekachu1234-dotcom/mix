/* 화면. 세상 좌표(x 오른쪽, y 아래, z 높이)를 38도로 내려다본 그림으로 옮긴다 */
import {Batch} from './gl.js';import {MV,CHARGE,STAGE,LAND} from './sim.js';
const KY=.6157,KZ=.788,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const FLOOR=`precision highp float;uniform vec2 res,cam;uniform float S,t,size,hot;uniform vec3 nxt;uniform sampler2D g;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float e(vec2 p,float s){float a=atan(p.y,p.x*.8);return s*(1.+.07*sin(3.*a+.6)+.045*sin(5.*a+1.3))-length(vec2(p.x*.8,p.y*1.12))+(n(p*2.3)-.5)*.34;}
void main(){vec2 q=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-res*.5;vec2 w=cam+q/S/vec2(1.,${KY});float d=e(w,size);vec3 c;vec2 W0=w;
if(d>0.){c=texture2D(g,vec2(w.x/38.+.5,w.y*${KY}/16.6667+.5)).rgb;float r=smoothstep(.35,.0,d);c=mix(c,vec3(.97,.87,.62),r*.55);float cs=n(w*.16+vec2(t*.06,t*.025));c*=mix(1.,.8,smoothstep(.5,.66,cs));
 if(hot>0.){float k=e(w-nxt.xy,nxt.z);if(k<0.){float s=step(.5,fract((w.x+w.y)*.8-t*.9));c=mix(c,vec3(.55,.16,.95),(.3+.16*s)*(.8+.2*sin(t*7.)));}float l=smoothstep(.13,.0,abs(k));c=mix(c,vec3(1.,.95,1.),l*(.7+.3*sin(t*9.)));}}
else{float cl=0.;for(int i=1;i<=7;i++){float z=float(i)*.17;if(e(w-vec2(0.,z/${KY}*.788),size)>0.){cl=z;break;}}
 if(cl>0.){float b=n(vec2(w.x*5.,cl*6.));c=mix(vec3(.62,.42,.30),vec3(.26,.20,.30),cl/1.1);c=mix(c,vec3(.36,.62,.24),step(cl,.18+.12*b));c*=.75+.5*step(.45,fract(w.x*1.1+floor(cl*3.2)*.37+b*.2))*.35+b*.25;c=mix(c,vec3(.55,.9,.95),smoothstep(.95,1.2,cl)*.6);}
 else{float f=e(w-vec2(0.,1.5),size);vec2 p=w*.55+vec2(t*.05,t*.03);float a=n(p+n(p*1.7-t*.12)*1.3);float k=smoothstep(0.,-4.5,f);c=mix(vec3(.22,.76,.80),vec3(.07,.36,.62),k);
  float v=abs(a-.5);c=mix(c,vec3(.72,.97,1.),smoothstep(.05,.0,v)*mix(.55,.16,k));c*=.93+.14*n(w*.3-t*.04);
  float w1=.5+.5*sin(t*1.3+n(w*.5)*5.);float fo=smoothstep(-.32-.2*w1,-.1,f)+.55*smoothstep(.09,.0,abs(f+.95+.25*w1))*step(.35,n(w*2.4+t*.1));c=mix(c,vec3(.96,1.,1.),clamp(fo,0.,1.)*.9);}}
gl_FragColor=vec4(c,1.);}`;
// 자기장: 안전지대에서 보면 짙은 보랏빛 벽, 안에 들어가면 옅은 막. inn 0 밖 1 안
const FOG=`precision highp float;uniform vec2 res,cam;uniform float S,t,inn;uniform vec3 z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-res*.5;vec2 w=cam+q/S/vec2(1.,${KY}),p=w-z.xy;float a=atan(p.y,p.x*.8);float d=z.z*(1.+.07*sin(3.*a+.6)+.045*sin(5.*a+1.3))-length(vec2(p.x*.8,p.y*1.12));
if(d>1.2){gl_FragColor=vec4(0.);return;}vec2 u=w*vec2(.5,.72);float n1=n(u+vec2(t*.16,-t*.07)),n2=n(u*2.1-vec2(t*.2,t*.1)+n1*2.2),n3=n(u*4.3+n2*1.6+t*.12);float v=n1*.5+n2*.33+n3*.17;v=mix(v,floor(v*9.+.5)/9.,.75);d+=(v-.5)*.95;
float m=smoothstep(.1,-.55,d);vec3 c=mix(vec3(.20,.10,.42),vec3(.66,.46,.95),smoothstep(.3,.72,v));c=mix(c,vec3(.15,.08,.34),smoothstep(-.8,-6.,d)*.5);
float r=smoothstep(.2,.0,abs(d+.06));c+=vec3(.55,.35,.95)*smoothstep(-.9,-.1,d)*.38;
float al=m*mix(1.,.34,inn);vec3 o=c*al+vec3(.85,.62,1.)*r*(.55+.3*sin(t*3.));gl_FragColor=vec4(o,al);}`;
// 공격 동작에서 무기가 닿는 장
const HIT={a1:4,a2:3,a3:3,ct:5,da:6};
export class View{
 constructor(cv){this.b=new Batch(cv);this.cv=cv;this.fl=this.b.prog('attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FLOOR);this.fo=this.b.prog('attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FOG);const g=this.b.g;this.fb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.fb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);this.K={};this.time=0;this.pr=Math.min(2,devicePixelRatio||1);this.ms=16;this.size();addEventListener('resize',()=>this.size())}
 size(){this.w=innerWidth;this.h=innerHeight;this.cv.width=this.w*this.pr|0;this.cv.height=this.h*this.pr|0;const por=this.h>this.w;this.S0=por?this.w/12.8:Math.min(this.w/19,this.h/10.6);this.oy=por?-.07:.02}
 async img(u){const i=new Image;i.src=new URL('spr/'+u,import.meta.url).href;await i.decode();return i}
 async kind(k){if(this.K[k])return this.K[k];const j=await(await fetch(new URL(`spr/${k}.json`,import.meta.url))).json();j.tx=await Promise.all(j.pages.map(async(_,i)=>this.b.tex(await this.img(k+i+'.webp'))));return this.K[k]=j}
 async load(kinds,cb=()=>{}){let n=0,N=kinds.length+2;const up=p=>p.then(x=>(cb(++n/N),x));const[fx,gr]=await Promise.all([up((async()=>{const j=await(await fetch(new URL('spr/fx.json',import.meta.url))).json();this.X=j;return this.b.tex(await this.img('fx0.webp'))})()),up(this.img('ground.webp')),...kinds.map(k=>up(this.kind(k)))]);this.fx=fx;this.gr=this.b.tex(gr);this.words()}
 words(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');this.T={};x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';let X=0,Y=0;const put=(w,W,H,f)=>{if(X+W>1024){X=0;Y+=H}x.save();x.translate(X+W/2,Y+H/2);x.font=f+'px Bhs,"Black Han Sans",sans-serif';const s=Math.min(1,(W-22)/x.measureText(w).width);x.scale(s,s);x.lineWidth=f*.3;x.strokeStyle='#220e1e';x.strokeText(w,0,f*.05);x.fillStyle='#fff';x.fillText(w,0,0);x.restore();this.T[w]=[X/1024,Y/1024,(X+W)/1024,(Y+H)/1024,W/H];X+=W};
  for(const d of'0123456789')put(d,64,80,66);X=0;Y+=80;for(const w of['끝에 맞음!','받아쳤다!','반격!','막기 깨짐!','튕겼다!','풍덩!','기습!','도미노!','쾅!','퍽!','빡!','되돌렸다!','!'])put(w,256,110,76);this.tt=this.b.tex(c)}
 start(sim,me){this.sim=sim;this.me=me;this.P=[];this.D=[];this.W=[];this.G=[];this.Z=[];this.a=sim.f.map(()=>({ph:R(0,1),fl:0,sq:0,sv:0,lean:0,fr:null,fs:0,d:0,x:0,y:0,z:0,hp:1}));for(const f of sim.f){f.px=f.x;f.py=f.y;f.pz=0}this.inn=0;this.imp=null;this.cam={x:me.x,y:me.y,kx:0,ky:0,vx:0,vy:0,tr:0,z:1,zk:0,dark:0,foc:null}}
 snap(){for(const f of this.sim.f){f.px=f.x;f.py=f.y;f.pz=f.z}}
 sx(x){return this.w/2+(x-this.cx)*this.S}sy(y,z=0){return this.h*(.5+this.oy)+((y-this.cy)*KY-z*KZ)*this.S}
 /* 그리기 도구 */
 spr(n,x,y,w,h,rot,c,a,add=1,sk=0){const r=this.X[n],t=this.fx,q=this.b.q,co=Math.cos(rot),s=Math.sin(rot),X=w/2,Y=h/2;let i=0;for(const[u,v]of[[-X,-Y],[X,-Y],[-X,Y],[X,Y]]){q[i++]=x+u*co-v*s;q[i++]=y+(u*s+v*co)*(sk||1)}this.b.quad(t,q,(r[1]+.5)/t.w,(r[2]+.5)/t.h,(r[1]+r[3]-.5)/t.w,(r[2]+r[4]-.5)/t.h,c[0]*a,c[1]*a,c[2]*a,add?0:a)}
 // 바닥에 누운 그림(고리, 자국)
 flat(n,x,y,r,rot,c,a,add=1){this.spr(n,this.sx(x),this.sy(y),r*2*this.S,r*2*this.S,rot,c,a,add,KY)}
 text(w,x,y,h,c,a,rot=0){const t=this.T[w];if(!t)return;const q=this.b.q,X=h*t[4]/2,Y=h/2,co=Math.cos(rot),s=Math.sin(rot);let i=0;for(const[u,v]of[[-X,-Y],[X,-Y],[-X,Y],[X,Y]]){q[i++]=x+u*co-v*s;q[i++]=y+u*s+v*co}this.b.quad(this.tt,q,t[0],t[1],t[2],t[3],c[0]*a,c[1]*a,c[2]*a,a)}
 num(n,x,y,h,c,a){const s=String(n),w=h*.56;[...s].forEach((d,i)=>this.text(d,x+(i-(s.length-1)/2)*w,y,h,c,a))}
 // 무기가 지나간 자리: 바닥과 나란한 부채꼴
 blade(z){const k=z.t/z.l,B=this.b,r=this.X.blade,t=this.fx,n=14,hd=cl(k*2.2),tl=cl(k*1.9-.55),A0=z.A-z.w*z.s,sp=2*z.w*z.s,al=(1-k)**.6,q=B.q,f=z.f,x=f?f.vx0:z.x,y=f?f.vy0:z.y,Ro=z.r*(1+.06*k),Ri=z.r*mix(.42,.7,k);
  const P=(a,R)=>{const c=Math.cos(a),s=Math.sin(a);return[this.sx(x+c*R),this.sy(y+s*R,z.h+(z.tilt||0)*c*R*.3)]};
  for(let i=0;i<n;i++){const u0=mix(tl,hd,i/n),u1=mix(tl,hd,(i+1)/n),a=P(A0+sp*u0,Ro),b=P(A0+sp*u1,Ro),c=P(A0+sp*u0,Ri),d=P(A0+sp*u1,Ri);q.set([...a,...b,...c,...d]);for(const[cc,g,ad]of[[z.c,.9,.25],[[1,1,1],.65,0]])B.quad(t,q,(r[1]+r[3]*(i/n)+.5)/t.w,(r[2]+.5)/t.h,(r[1]+r[3]*((i+1)/n)-.5)/t.w,(r[2]+r[4]-.5)/t.h,cc[0]*al*g,cc[1]*al*g,cc[2]*al*g,al*ad)}}
 body(f,A,o={}){const K=this.K[f.kind],an=K.a,[n,i]=A.fr,F=an[n]||an.a1,D=(F[0].length-1)*2,st=TAU/D;let u=Math.round((Math.PI/2-f.dir)/st)%D;if(u<0)u+=D;const fl=u>D/2;if(fl)u=D-u;const r=F[Math.min(F.length-1,Math.max(0,i|0))][u],t=K.tx[r[0]];if(r[3]<2)return;
  const s=this.S/K.ppu*(o.s||1),sy=s*(1+A.sq),sx=s*(1-A.sq*.7),x=this.sx(f.vx0)+(o.x||0),y=this.sy(f.vy0,f.vz0)+(o.y||0),q=this.b.q,m=fl?-1:1,L=(r[5])*m*sx,Rr=(r[5]+r[3])*m*sx,Tp=r[6]*sy,Bt=(r[6]+r[4])*sy,le=A.lean*.9;
  if(o.sh){const k=.5,X=this.sx(f.vx0),Y=this.sy(f.vy0);q.set([X+L-Tp*.55,Y+Tp*-.0+Tp*k*-.0-(-Tp)*.34,X+Rr-Tp*.55,Y-(-Tp)*.34,X+L-Bt*.55,Y+Bt*.34,X+Rr-Bt*.55,Y+Bt*.34]);if(f.vz0>0){const dz=f.vz0*this.S;for(let j=0;j<8;j+=2){q[j]+=dz*.45;q[j+1]-=dz*.0}}this.b.quad(t,q,r[1]/t.w,r[2]/t.h,(r[1]+r[3])/t.w,(r[2]+r[4])/t.h,0,0,0,.3*(o.a??1),0,0,0,0);return}
  const c=o.c||[1,1,1],a=o.a??1;if(A.rot&&!o.s){const co=Math.cos(A.rot),si=Math.sin(A.rot),cy=-.9*this.S;let j=0;for(const[u0,v0]of[[L,Tp],[Rr,Tp],[L,Bt],[Rr,Bt]]){const v=v0-cy;q[j++]=x+u0*co-v*si;q[j++]=y+cy+u0*si+v*co}}else q.set([x+L-Tp*le,y+Tp,x+Rr-Tp*le,y+Tp,x+L-Bt*le,y+Bt,x+Rr-Bt*le,y+Bt]);
  const fc=o.f||[1,1,1,A.fl];this.b.quad(t,q,(r[1]+.2)/t.w,(r[2]+.2)/t.h,(r[1]+r[3]-.2)/t.w,(r[2]+r[4]-.2)/t.h,c[0]*a,c[1]*a,c[2]*a,o.add?0:a,fc[0],fc[1],fc[2],fc[3])}
 frame_(f,A,dt){const an=this.K[f.kind].a,T=f.t,len=n=>(an[n]||an.a1).length;
  if(this.sim.over&&this.sim.win==f&&an.win&&f.st=='mv'&&f.sp<1){A.ph+=dt*.6;return['win',(A.ph%1)*10]}
  switch(f.st){
   case'atk':{let n=f.mv,m=MV[n],h=HIT[n];if(!an[n]){n=n=='da'?'da':n=='a3'||n=='ct'?'a2':n;h=HIT[n]}const L=len(n);if(T<f.w){const k=T/f.w;return[n,h*(k<.7?k/.7*.72:.72+(k-.7)/.3*.28)]}const k=cl((T-f.w)/(m.r-m.w));if(n=='a3'){const q=(T-f.w)/m.n;return[n,q<1?h+q*6:h+6+k*(L-h-6)]}return[n,h+(1-(1-k)**1.7)*(L-h)]}
   case'gd':case'gr':return['gd',0];case'cs':A.ph+=dt*1.3;return['cs',(A.ph%1)*len('cs')];case'sh':return['sh',T/(f.big?26:17)*len('sh')];
   case'hurt':return[f.hn%2?'h1':'h2',T/f.stun*5];case'dizzy':return['h2',2+1.4*Math.sin(T*.16)];
   case'air':return['ko',cl(T/24)*4.4];case'down':return['ko',4.5+cl(T/10)*2];case'up':return['up',T/22*8]}
  if(f.sp<.45){A.ph+=dt/4.26;return['idle',(A.ph%1)*len('idle')]}
  if(an.walk&&f.sp<2.3){A.ph+=f.sp*dt/1.5;return['walk',(A.ph%1)*len('walk')]}A.ph+=f.sp*dt/3.1;return['run',(A.ph%1)*len('run')]}
 /* 알갱이 */
 p(o){if(this.P.length<420)this.P.push({t:0,l:.4,z:0,vx:0,vy:0,vz:0,g:0,d:0,s:.3,e:0,rot:0,vr:0,c:[1,1,1],a:1,add:1,n:'star_04',...o})}
 w_(w,x,y,z,h,c,l=.7,o={}){const q=w=='끝에 맞음!'?1.2:.16,L=this.wl??={};if(this.wt-(L[w]??-9)<q||(q>1&&this.wt-(L.z??-9)<.3))return;L[w]=L.z=this.wt; // 같은 말이 겹쳐 쌓이지 않게
  this.W.push({w,x,y,z,h,c,l,t:0,vz:1.1,rot:R(-.12,.12),...o})}
 dust(x,y,n,s=1,v=2){for(let i=0;i<n;i++){const a=R(0,TAU),k=R(.3,1)*v;this.p({n:pick(['smoke_07','smoke_04']),x:x+Math.cos(a)*.15,y:y+Math.sin(a)*.15,z:.1,vx:Math.cos(a)*k,vy:Math.sin(a)*k,vz:R(.2,1),d:4,s:R(.45,.8)*s,e:R(.8,1.3)*s,l:R(.3,.55),rot:R(0,6),vr:R(-1,1),c:[.93,.84,.68],a:.5,add:0})}}
 sparks(x,y,z,A,n,sp,cols,sprd=.7,g=10){for(let i=0;i<n;i++){const a=A+R(-1,1)*sprd,v=sp*R(.35,1.1);this.p({n:'streak',x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:R(-1,5),g,d:3.2,s:R(.07,.13),str:R(.045,.075),l:R(.16,.38),c:pick(cols)})}}
 chips(x,y,n,col){for(let i=0;i<n;i++)this.p({n:'white',x,y,z:.3,vx:R(-4,4),vy:R(-4,4),vz:R(3,8),g:20,d:.6,s:R(.07,.17),e:.02,l:R(.5,.9),rot:R(0,6),vr:R(-9,9),c:col,add:0,bo:1})}
 kick(A,k,tr,z=0){if(calm)return;const c=this.cam;c.vx+=Math.cos(A)*k*30;c.vy+=Math.sin(A)*k*30;c.tr=Math.min(1,Math.max(c.tr,tr));c.zk=Math.max(c.zk,z)}
 near(o){return cl(1.25-Math.hypot(o.x-this.cam.x,(o.y-this.cam.y)*1.2)/9)}
 // 내 눈에 안 보이는 사람이 벌인 일은 그리지 않는다
 seen(o){return o==this.me||!this.me.alive||!this.sim.hid(this.me,o)}
 event(e){const sim=this.sim,me=this.me;if(e.who?.kind&&e.to!=me&&!this.seen(e.who)&&!(e.to&&this.seen(e.to)&&e.k!='swing'))return;const GO=[[1,.95,.7],[1,.74,.2],[1,.45,.12]],BL=[[.8,1,1],[.35,.9,1],[.3,.55,1]],mine=e.who==me||e.to==me,A=e.A||0;
  const ca=Math.cos(A),sa=Math.sin(A),col=f=>f==me?[.45,1,.86]:f?.kind=='knight'?[1,.3,.2]:f?.kind=='mage'?[1,.5,.8]:[1,.78,.45];
  if(e.k=='swing'){const f=e.who,m=MV[e.mv],big=m.big;this.Z.push({f,A:f.dir,w:e.mv=='a3'?3.1:e.mv=='ct'?1.5:e.mv=='da'?1:1.25,s:e.mv=='a2'?1:-1,r:f.K.reach+.32,h:.75,tilt:e.mv=='a1'?.8:e.mv=='a2'?-.5:0,l:e.mv=='a3'?.34:big?.28:.2,t:0,c:col(f)});this.a[f.i].sv+=big?5:3.2;if(big)this.dust(f.x,f.y,4,.8,2.5)}
  if(e.k=='hit'){const b=this.a[e.to.i],big=e.big||(e.ko?1:0),x=e.x,y=e.y,z=.95,C=e.who==me?GO:[[1,.9,.85],[1,.5,.35],[1,.25,.2]],q=mine?1:.55;b.fl=1;b.sv-=big?9:6;b.hx=ca;b.hy=sa*KY;b.hk=big?.34:.22;if(mine&&big&&!calm)this.imp={t:0,l:e.ko||e.big>1?.085:.05,who:e.who,to:e.to,A};{const an=this.K[e.who.kind].a,n=an[e.mv]?e.mv:'a2';this.a[e.who.i].fr=[n,HIT[n]];b.fr=e.to.st=='air'?['ko',1.2]:[e.to.hn%2?'h1':'h2',1.2]}
   this.p({n:'star_08',x,y,z,s:(big?3.4:1.9)*q+.3,e:(big?1.4:.7),l:big?.15:.1,rot:R(0,6),c:[1,1,.9]});this.p({n:'star_07',x,y,z,s:(big?4.4:2.3)*q,e:.5,l:big?.2:.13,rot:A,c:C[1]});this.p({n:'circle_02',x,y,z,s:.5,e:big?3.8:1.9,l:big?.26:.17,c:C[1],a:.8});
   this.p({n:'streak',x:x-ca*.2,y:y-sa*.2,z,s:big?.55:.3,len:big?5.2:3,rot2:A+R(-.35,.35)+1.57,l:big?.16:.1,c:[1,1,1]});
   this.sparks(x,y,z,A,mine?(big?26:12):6,big?15:10,C);if(big){this.dust(e.to.x,e.to.y,7,1.1,3.5);this.chips(x,y,mine?9:3,[.72,.62,.5]);this.D.push({n:'scorch_02',x:e.to.x,y:e.to.y,r:R(.7,1),rot:R(0,6),t:0,l:7,a:.4,c:[.12,.06,.08]});if(mine)this.D.push({n:'crack',x:e.to.x,y:e.to.y,r:e.big>1||e.ko?1.9:1.3,rot:R(0,6),t:0,l:5,a:.75,c:[.16,.07,.1]})}
   if(mine){this.W.push({w:String(Math.round(e.dmg)),num:1,x:e.to.x+ca*1.1,y:e.to.y,z:2.3,h:e.tip||big?.95:.62,c:e.to==me?[1,.4,.36]:e.tip||e.mv=='ct'?[1,.82,.25]:[1,1,1],l:.7,t:0,vz:2.4,vx:ca*1.3,rot:0});
    if(e.amb)this.w_('기습!',x,y,3.7,1.5,e.who==me?[.85,.6,1]:[1,.4,.4],.9);else if(e.who==me){if(e.mv=='ct')this.w_('반격!',x,y,3.6,1.35,[1,.5,.2],.8);else if(e.ko)this.w_('쾅!',x,y,3.6,1.3,[1,.55,.2],.8);else if(e.tip)this.w_('끝에 맞음!',x,y,3.5,.8,[1,.85,.35],.6);else if(big)this.w_('빡!',x,y,3.5,1,[1,.75,.3],.6)}
    this.kick(A,(e.who==me?.2:.24)*(big?2.1:e.tip?1.4:.95),big?.8:e.tip?.45:.28,big==2||e.ko?.2:big?.12:.045);if(big==2||(e.ko&&e.who==me))this.cam.dark=.5}}
  if(e.k=='parry'){const q=mine?1:.6;this.a[e.who.i].fl=.9;for(const[s,l]of[[3.6,.3],[2.2,.22]])this.p({n:'circle_02',x:e.x,y:e.y,z:.95,s:.3,e:s*q,l,c:[.6,1,1]});this.p({n:'star_09',x:e.x,y:e.y,z:.95,s:3.6*q,e:1,l:.24,rot:.4,c:[.85,1,1]});this.sparks(e.x,e.y,.95,A+3.1,mine?30:10,14,BL,1.5,4);if(mine){this.w_('받아쳤다!',e.who.x,e.who.y,2.9,1.15,e.who==me?[.45,1,.9]:[1,.45,.4],.8);this.kick(A,.14,.4,.1);if(e.who==me)this.cam.dark=.45}}
  if(e.k=='break'&&mine)this.w_('막기 깨짐!',e.x,e.y,3.3,1,[1,.4,.3],.8);
  if(e.k=='reflect'){this.p({n:'star_09',x:e.x,y:e.y,z:.9,s:2.8,e:.8,l:.2,c:[.7,1,1]});this.sparks(e.x,e.y,.9,0,14,12,BL,3.1,4);if(e.who==me)this.w_('되돌렸다!',e.x,e.y,2.9,1,[.45,1,.9])}
  if(e.k=='shoot'){const f=e.who;this.p({n:'muzzle_02',x:f.x+Math.cos(f.dir),y:f.y+Math.sin(f.dir),z:.9,s:e.big?2.6:1.4,e:.6,l:.14,c:f==me?[.4,.9,1]:[1,.5,.3]});if(f==me)this.kick(f.dir+3.14,.06,.1)}
  if(e.k=='burn'){this.a[e.to.i].fl=1;this.a[e.to.i].sv-=4;const c=e.who==me?BL:GO;this.p({n:'light_02',x:e.x,y:e.y,z:.9,s:1,e:2.4,l:.25,c:c[1]});this.p({n:'star_07',x:e.x,y:e.y,z:.9,s:2.2,e:.6,l:.14,rot:R(0,6),c:[1,1,1]});this.sparks(e.x,e.y,.9,0,10,9,c,3.1);if(mine){this.W.push({w:String(Math.round(e.dmg)),num:1,x:e.to.x,y:e.to.y,z:2.1,h:.75,c:e.to==me?[1,.4,.36]:[.7,.95,1],l:.7,t:0,vz:2.4,rot:0});this.kick(R(0,6),.15,.3)}}
  if(e.k=='boom'){const c=e.who==me?BL:GO,n=this.near(e);this.p({n:'light_02',x:e.x,y:e.y,z:.7,s:2,e:6.5,l:.3,c:c[1]});this.p({n:'star_08',x:e.x,y:e.y,z:.8,s:5.5,e:2,l:.2,rot:R(0,6),c:[1,1,1]});for(let i=0;i<14;i++){const a=i/14*TAU,v=R(3,7);this.p({n:pick(['flame_05','fire_01','smoke_09']),x:e.x,y:e.y,z:.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:R(0,3),d:3.5,s:R(1,1.6),e:.4,l:R(.3,.6),rot:R(0,6),vr:R(-2,2),c:pick(c)})}this.G.push({x:e.x,y:e.y,r0:.4,r1:3.2,t:0,l:.4,c:c[1]});this.D.push({n:'scorch_02',x:e.x,y:e.y,r:2.1,rot:R(0,6),t:0,l:9,a:.75,c:[.08,.04,.09]});this.dust(e.x,e.y,8,1.5,5);this.chips(e.x,e.y,10,[.5,.42,.36]);this.kick(R(0,6),.2*n,.8*n,.1*n)}
  if(e.k=='wall'){this.chips(e.x,e.y,12,[.7,.68,.74]);this.dust(e.x,e.y,6,1,3);this.p({n:'star_08',x:e.x,y:e.y,z:.9,s:3,e:1,l:.15,rot:R(0,6),c:[1,1,1]});e.rock.sh=1;if(this.near(e.who)>.4)this.w_('쾅!',e.x,e.y,2.7,1,[1,.9,.5],.6);this.kick(0,.1,.5*this.near(e.who))}
  if(e.k=='bowl'){this.p({n:'star_08',x:e.x,y:e.y,z:.9,s:3,e:1,l:.15,rot:R(0,6),c:[1,1,.8]});this.a[e.to.i].fl=1;this.sparks(e.x,e.y,.9,0,12,11,GO,3.1);if(this.near(e.who)>.35)this.w_('도미노!',e.x,e.y,4.3,.8,[1,.8,.3],.7);this.kick(0,.1,.45*this.near(e.who))}
  if(e.k=='bounce'||e.k=='land'){const n=e.k=='bounce';this.dust(e.who.x,e.who.y,n?8:5,n?1.1:.8,n?4:2);this.a[e.who.i].sv-=n?8:4;if(n){this.G.push({x:e.who.x,y:e.who.y,r0:.3,r1:1.5,t:0,l:.25,c:[.9,.8,.6]});this.kick(1.57,.08*this.near(e.who),.25*this.near(e.who))}}
  if(e.k=='splash'){const f=e.who;for(let i=0;i<16;i++)this.p({n:pick(['circle_05','smoke_04']),x:f.x+R(-.3,.3),y:f.y+R(-.2,.2),z:0,vx:R(-3,3),vy:R(-2,2),vz:R(5,11),g:22,s:R(.3,.7),e:.1,l:R(.4,.8),rot:R(0,6),add:0,c:pick([[.9,1,1],[.55,.9,1],[.8,.97,1]])});this.G.push({x:f.x,y:f.y,r0:.3,r1:1.8,t:0,l:.45,c:[.8,1,1]});if(f==me||this.near(f)>.5)this.w_('풍덩!',f.x,f.y,2.5,.9,[.6,.95,1],.8);if(f==me)this.kick(1.57,.2,.5)}
  if(e.k=='ko'){const f=e.who;for(let i=0;i<12;i++)this.p({n:'flame_05',x:f.x+R(-.5,.5),y:f.y+R(-.3,.3),z:.1,vz:R(1.5,4),vx:R(-.6,.6),d:1,s:R(.6,1.1),e:.1,l:R(.5,1),c:pick(BL)});this.p({n:'light_03',x:f.x,y:f.y,z:.5,s:1,e:3.6,l:.5,c:[.5,.8,1]});this.a[f.i].out=.001}
  if(e.k=='pick'){const c=ORB[e.o.k];for(let i=0;i<10;i++)this.p({n:'star_04',x:e.who.x+R(-.5,.5),y:e.who.y+R(-.3,.3),z:R(0,1),vz:R(1.5,4),s:R(.3,.6),e:0,l:R(.4,.8),c})}
  if(e.k=='boost'&&mine){this.dust(e.who.x,e.who.y,5,.9,3)}
  if(e.k=='full'){this.p({n:'star_09',x:e.who.x,y:e.who.y,z:1.1,s:3,e:.5,l:.25,c:[.7,.95,1]});this.a[e.who.i].fl=.7}
  if(e.k=='shrink')this.kick(1.57,.12,.5);
  if(e.k=='out'){for(let i=0;i<14;i++)this.p({n:pick(['smoke_07','smoke_04']),x:e.who.x+R(-.5,.5),y:e.who.y+R(-.3,.3),z:R(0,1.4),vx:e.who.vx*R(.1,.5),vy:e.who.vy*R(.1,.5),vz:R(0,1.5),d:3,s:R(.6,1.1),e:1.5,l:R(.35,.7),rot:R(0,6),vr:R(-2,2),c:[.6,.4,.95],a:.7,add:0})}}
 frame(rdt,dt,al){const sim=this.sim,me=this.me,B=this.b,g=B.g,c=this.cam;this.time+=rdt;this.wt=(this.wt||0)+rdt;this.ms=mix(this.ms,rdt*1000,.03);if(this.time>5&&this.ms>23&&this.pr>1){this.pr=Math.max(1,this.pr-.34);this.ms=16;this.time=0;this.size()}
  for(const f of sim.f){f.vx0=mix(f.px,f.x,al);f.vy0=mix(f.py,f.y,al);f.vz0=mix(f.pz,f.z,al)}
  // 카메라: 나와 가까운 상대 사이를 본다
  const F=c.foc||me;let tx=F.vx0,ty=F.vy0,wt=1;if(!c.foc)for(const f of sim.f){if(f==me||!f.alive)continue;const d=Math.hypot(f.vx0-me.vx0,f.vy0-me.vy0);if(d<5.5){const k=.28*(1-d/5.5);tx+=f.vx0*k;ty+=f.vy0*k;wt+=k}}tx/=wt;ty/=wt;tx+=F.vx*.1;ty+=F.vy*.1;{const por=this.h>this.w,k=c.foc?0:por?.2:.05;tx*=1-k;ty*=1-k*1.3;if(!por&&!c.foc)tx+=(this.me.left?-1:1)*.9}
  const q=1-Math.exp(-rdt*5.5);c.x=mix(c.x,tx,q);c.y=mix(c.y,ty,q);const h=Math.min(rdt,.03);for(const[k,v]of[['kx','vx'],['ky','vy']]){c[v]+=(-300*c[k]-19*c[v])*h;c[k]+=c[v]*h}c.tr=Math.max(0,c.tr-rdt*2.6);c.zk*=Math.exp(-rdt*7);c.z=mix(c.z,c.foc?1.3:1,1-Math.exp(-rdt*3));c.dark*=Math.exp(-rdt*3.2);const tt=this.time*50,ss=c.tr*c.tr*.2;
  this.S=this.S0*c.z*(1+c.zk);this.cx=c.x+c.kx+Math.sin(tt*1.3)*ss;this.cy=c.y+c.ky+Math.sin(tt*1.7+1)*ss;
  // 바닥
  g.viewport(0,0,this.cv.width,this.cv.height);B.begin(this.w,this.h);const P=this.fl;g.useProgram(P.p);g.disable(g.BLEND);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.gr.t);g.uniform1i(P.u.g,0);g.uniform2f(P.u.res,this.cv.width,this.cv.height);const pr=this.cv.width/this.w;g.uniform2f(P.u.cam,this.cx,this.cy-this.oy*this.h/this.S/KY);g.uniform1f(P.u.S,this.S*pr);g.uniform1f(P.u.t,this.time%500);g.uniform1f(P.u.size,LAND);{const n=sim.next||{x:0,y:0,s:1};g.uniform3f(P.u.nxt,n.x,n.y,n.s)}g.uniform1f(P.u.hot,sim.hot);g.bindBuffer(g.ARRAY_BUFFER,this.fb);for(let i=1;i<4;i++)g.disableVertexAttribArray(i);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,3);
  const live=(A,k)=>{let j=0;for(const o of A){o.t+=k;if(o.t<o.l)A[j++]=o}A.length=j};live(this.D,dt);live(this.G,rdt);live(this.W,rdt);live(this.P,dt+rdt*.1);live(this.Z,dt+rdt*.08);
  for(const d of this.D)this.flat(d.n,d.x,d.y,d.r,d.rot,d.c,d.a*Math.min(1,(d.l-d.t)*.7),0);
  // 그림자와 발밑
  for(const r of sim.rock){this.flat('circle_05',r.x+.15,r.y,r.r*1.7,0,[0,0,0],.5,0);this.prop(r,1)}
  const vis=[];for(const f of sim.f){const A=this.a[f.i];if(A.out){A.out+=rdt;if(A.out>.7)continue}const X=this.sx(f.vx0),Y=this.sy(f.vy0);if(f.fz<=0||sim.over)A.fr=this.frame_(f,A,dt);A.fr??=['idle',0];A.sv+=(-380*A.sq-22*A.sv)*h;A.sq=cl(A.sq+A.sv*h,-.3,.25);A.fl=Math.max(0,A.fl-rdt*(f.fz>0?4:11));A.vis=mix(A.vis??1,this.seen(f)?1:0,1-Math.exp(-rdt*14));if(A.vis<.03)continue;if(X<-160||X>this.w+160||Y<-160||Y>this.h+260)continue;
   const acc=(f.vx-(A.lv||0));A.lv=f.vx;A.lean=mix(A.lean,f.st=='mv'?f.vx*.022:0,1-Math.exp(-rdt*9));A.rot=f.st=='air'?cl(f.vx*.022,-.5,.5)*cl(f.z):0;vis.push(f);const k=1/(1+f.vz0*.5);this.flat('circle_05',f.vx0,f.vy0,.72*k,0,[0,0,0],.62*k,0);this.body(f,A,{sh:1,a:A.out?0:k*A.vis})}
  {const f=me;if(f.alive){const k=.5+.5*Math.sin(this.time*4);this.flat('circle_02',f.vx0,f.vy0,.95,0,[.25,1,.8],.55+.2*k);const a=f.dir;this.flat('star_04',f.vx0+Math.cos(a)*1.05,f.vy0+Math.sin(a)*1.05,.4,0,[.4,1,.85],.9);if(f.ctr)this.flat('circle_02',f.vx0,f.vy0,1.3+.2*k,0,[1,.85,.2],1)}}
  for(const f of vis){if(f.st=='cs'){const k=cl(f.t/CHARGE),cc=f==me?[.3,.8,1]:[1,.4,.3];this.flat('magic_05',f.vx0,f.vy0,1.1+k*.6,this.time*3,cc,.5+.5*k);this.flat('circle_05',f.vx0,f.vy0,1.9,0,cc,.55*k,0);this.flat('circle_02',f.vx0,f.vy0,mix(2.4,1.25,k),0,cc,.4+.6*k)}if(f.still>22&&f.hp<f.max&&Math.random()<rdt*9)this.p({n:'star_04',x:f.x+R(-.5,.5),y:f.y+R(-.2,.3),z:0,vz:R(1,2),s:.35,e:0,l:.7,c:[.5,1,.5]})}
  for(const r of this.G){const k=r.t/r.l;this.flat('circle_02',r.x,r.y,mix(r.r0,r.r1,1-(1-k)**2.5),0,r.c,(1-k))}
  // 세로 순서대로
  this.ambient(rdt);const L=[];for(const f of vis)L.push([f.vy0,0,f]);for(const r of sim.rock){r.sh=(r.sh||0)*Math.exp(-rdt*8);if(!r.gone)L.push([r.y,1,r])}for(const b of sim.b)L.push([b.y,2,b]);for(const o of sim.orb)L.push([o.y,3,o]);L.sort((a,b)=>a[0]-b[0]);
  for(const[,k,o]of L){if(k==0){const A=this.a[o.i];let x=0,y=0;if(o.fz>0&&(o.st=='hurt'||o.st=='air'||o.st=='dizzy')){const s=Math.min(1,o.fz/7)*.19*this.S*(o.fz%2?1:-1);o.st=='air'?y=s:x=s}if(A.hk>.01){A.hk*=Math.exp(-rdt*(o.fz>0?3:13));x+=A.hx*A.hk*this.S;y+=A.hy*A.hk*this.S}
    if(o.boost>6||o.mv=='ct'&&o.st=='atk'||o.st=='air'&&o.sp>9){A.gh=(A.gh||0)+dt;if(A.gh>.045){A.gh=0;(A.gl??=[]).push({f:{...o},fr:A.fr,t:0})}}if(A.gl){for(const q of A.gl){q.t+=dt;this.body(q.f,{...A,fr:q.fr},{a:.4*(1-q.t/.24),f:o==me?[.2,1,.85,1]:[1,.35,.2,1],add:1})}A.gl=A.gl.filter(q=>q.t<.22)}
    const op={x,y,a:A.vis*(o==me&&o.hide>45?.72:1)};if(o.amb>0&&!A.out)op.f=[.7,.35,1,.3+.2*Math.sin(this.time*20)];if(A.out){op.a=1-A.out/.7;op.f=[.5,.85,1,cl(A.out*2.4)];y-=0}else if(o.inv>0&&o.st=='mv'&&(sim.t>>2&1))op.a=.55;if(A.burn>0){A.burn-=dt;op.f=[1,.35,.05,cl(A.burn)*.7]}
    const w=o.st=='atk'&&o.t<o.w&&MV[o.mv].big;if(w&&!A.fl)op.f=[1,.2,.1,.35*o.t/o.w];A.sq+=o.st=='mv'&&o.sp<.4?Math.sin(this.time*3.2+o.i)*.0016:0;this.body(o,A,op);
    if(o.st=='gd'){const X=this.sx(o.vx0+Math.cos(o.dir)*.5),Y=this.sy(o.vy0+Math.sin(o.dir)*.5,.95),z=this.S*(2.1+.5*(1-cl(o.t/5)));this.spr('circle_02',X,Y,z*.8,z,0,o==me?[.35,1,1]:[1,.6,.4],.95);this.spr('light_02',X,Y,z*.7,z*.9,0,o==me?[.2,.7,.8]:[.7,.35,.2],.6)}
    // 나를 때리려는 상대 머리 위에 느낌표
    if(o!=me&&A.vis>.5&&me.alive&&o.st=='atk'&&o.t<o.w&&Math.hypot(o.x-me.x,o.y-me.y)<o.K.reach+1.1&&Math.cos(Math.atan2(me.y-o.y,me.x-o.x)-o.dir)>.35)this.text('!',this.sx(o.vx0),this.sy(o.vy0,3),this.S*(1.1+.5*o.t/o.w),[1,.25,.15],1);
    if(o.st=='dizzy')for(let i=0;i<3;i++){const a=this.time*5+i*2.1;this.spr('star_04',this.sx(o.vx0+Math.cos(a)*.5),this.sy(o.vy0+Math.sin(a)*.3,2.3),this.S*.6,this.S*.6,a,[1,.9,.3],1)}}
   else if(k==1){const big=o.n=='cherry'||o.n=='pine',hid=vis.some(f=>Math.abs(o.x-f.vx0)<(big?1.5:.9)&&o.y>f.vy0&&o.y-f.vy0<(big?4.4:2.4)&&(f==me||o.y-f.vy0>.3));o.al=mix(o.al??1,hid?.4:1,1-Math.exp(-rdt*9));this.prop(o)}
   else if(k==2){const c=o.by==me?[.3,.85,1]:[1,.45,.15],s=this.S*(o.big?2.1:1.15),A=Math.atan2(o.vy*KY,o.vx),X=this.sx(o.x),Y=this.sy(o.y,.85);this.spr('circle_05',X,this.sy(o.y),s*1.4,s*.8,0,c,.35);this.spr('flame_05',X-Math.cos(A)*s*.35,Y-Math.sin(A)*s*.35,s,s*1.7,A-1.57+3.14,c,1);this.spr('circle_05',X,Y,s*1.5,s*1.5,0,c,.95,0);this.spr('light_02',X,Y,s*1.1,s*1.1,0,c,.9);this.spr('circle_05',X,Y,s*.55,s*.55,0,[1,1,1],1);if(Math.random()<dt*50)this.p({n:'flame_05',x:o.x,y:o.y,z:.85,vx:R(-1,1),vy:R(-1,1),vz:R(0,1.5),s:o.big?.9:.5,e:.05,l:.35,rot:R(0,6),c})}
   else{const c=ORB[o.k],X=this.sx(o.x),z=.55+.12*Math.sin(this.time*5+o.x),Y=this.sy(o.y,z),s=this.S;this.spr('circle_05',X,this.sy(o.y),s*.9,s*.5,0,[0,0,0],.45,0);this.spr('light_02',X,Y,s*1.7,s*1.7,0,c,.7);this.spr('flame_05',X,Y-s*.16,s*(1.05+.08*Math.sin(this.time*17)),s*1.5,0,c,1);this.spr('circle_05',X,Y+s*.1,s*.75,s*.7,0,c,1,0);for(const q of[-1,1])this.spr('circle_05',X+q*s*.11,Y+s*.06,s*.17,s*.24,0,[.1,.03,.12],1,0)}}
  this.mist(rdt);
  if(c.dark>.02)this.spr('white',this.w/2,this.h/2,this.w*1.2,this.h*1.2,0,[.1,.02,.14],c.dark*.55,0);
  for(const z of this.Z)this.blade(z);
  for(const p of this.P){const D=dt+rdt*.1,k=Math.exp(-p.d*D);p.vx*=k;p.vy*=k;p.vz=p.vz*k-p.g*D;p.x+=p.vx*D;p.y+=p.vy*D;p.z+=p.vz*D;if(p.bo&&p.z<0){p.z=0;p.vz*=-.4;p.vx*=.6;p.vy*=.6}p.rot+=p.vr*D;const f=p.t/p.l,s=mix(p.s,p.e,1-(1-f)**2.4)*this.S,X=this.sx(p.x),Y=this.sy(p.y,p.z);
   if(p.len)this.spr(p.n,X,Y,p.len*this.S*(1-f*.3),p.s*this.S*(1-f),p.rot2,p.c,1);else if(p.str){const vx=p.vx,vy=p.vy*KY-p.vz*KZ;this.spr(p.n,X,Y,Math.max(.14,Math.hypot(vx,vy)*p.str)*this.S*1.5,p.s*this.S*2*(1-f),Math.atan2(vy,vx),p.c,1)}else this.spr(p.n,X,Y,s,s,p.rot,p.c,p.a*(1-f*f),p.add)}
  // 큰 타격의 첫 순간: 둘레를 어둡게 지우고 때린 쪽은 희게, 맞은 쪽은 붉게
  if(this.imp){const I=this.imp;if((I.t+=rdt)>I.l)this.imp=null;else{this.spr('white',this.w/2,this.h/2,this.w*1.3,this.h*1.3,0,[.07,.02,.11],.9,0);const X=this.sx((I.who.vx0+I.to.vx0)/2),Y=this.sy((I.who.vy0+I.to.vy0)/2,.9);for(let i=0;i<22;i++){const a=i/22*TAU+R(-.1,.1),q=R(3.2,4.6)*this.S,l=R(4,9)*this.S;this.spr('streak',X+Math.cos(a)*(q+l/2),Y+Math.sin(a)*(q+l/2),l,R(.1,.34)*this.S,a,I.who==me?[1,.93,.6]:[1,.35,.3],.95)}
    for(const[f,cc]of[[I.to,[1,.16,.2,1]],[I.who,[1,1,1,1]]])if(this.a[f.i].fr)this.body(f,this.a[f.i],{f:cc})}}
  // 머리 위 체력
  if(!this.imp)for(const f of vis){if(!f.alive||this.a[f.i].vis<.5)continue;const A=this.a[f.i],v=cl(f.hp/f.max);A.hp=mix(A.hp,v,1-Math.exp(-rdt*4));if(f==me)continue;const X=this.sx(f.vx0),Y=this.sy(f.vy0,f.vz0+2.45),w=this.S*1.25,H=Math.max(4,this.S*.13);this.spr('white',X,Y,w+3,H+3,0,[.13,.05,.1],.85,0);this.spr('white',X-w/2*(1-A.hp),Y,w*A.hp,H,0,[1,1,1],.9,0);this.spr('white',X-w/2*(1-v),Y,w*v,H,0,v<.35?[1,.7,.1]:[.95,.25,.18],1,0)}
  for(const w of this.W){const k=w.t/w.l,p=k<.14?mix(1.9,.92,k/.14):k<.24?mix(.92,1,(k-.14)/.1):1,a=cl((1-k)*4);w.z+=w.vz*rdt*(1-k);w.x+=(w.vx||0)*rdt*(1-k);const X=cl(this.sx(w.x),60,this.w-60),Y=this.sy(w.y,w.z),H=w.h*p*Math.max(34,this.S);w.num?this.num(w.w,X,Y,H,w.c,a):this.text(w.w,X,Y,H,w.c,a,w.rot)}
  B.flush()}
 // 나무, 바위, 장승: 발밑 기준으로 세운다
 prop(o,shade){const r=this.X[o.n],s=this.S/60,big=o.n=='cherry'||o.n=='pine',cz=big?2:1,w=r[3]*s,h=r[4]*s,X=this.sx(o.x)+Math.sin(this.time*60)*(o.sh||0)*4,Y=this.sy(o.y),top=-(r[4]/2+cz*KZ*60)*s,t=this.fx,q=this.b.q,sway=big?Math.sin(this.time*1.1+o.x)*.018*h:0;
  const u0=(r[1]+.5)/t.w,v0=(r[2]+.5)/t.h,u1=(r[1]+r[3]-.5)/t.w,v1=(r[2]+r[4]-.5)/t.h,bt=top+h;
  if(shade){q.set([X-w/2-top*.5,Y+top*.34,X+w/2-top*.5,Y+top*.34,X-w/2-bt*.5,Y+bt*.34,X+w/2-bt*.5,Y+bt*.34]);this.b.quad(t,q,u0,v0,u1,v1,0,0,0,.3);return}
  q.set([X-w/2+sway,Y+top,X+w/2+sway,Y+top,X-w/2,Y+bt,X+w/2,Y+bt]);const a=o.al??1;this.b.quad(t,q,u0,v0,u1,v1,a,a,a,a);if(o.n=='lamp')this.spr('light_02',X,Y-1.15*this.S,this.S*(2+.1*Math.sin(this.time*9)),this.S*2,0,[1,.6,.2],.5*a)}
 // 벚꽃잎과 나비 같은 빛
 ambient(dt){if(calm)return;if(Math.random()<dt*7){const t=pick(this.sim.rock.filter(r=>r.n=='cherry'));if(t)this.p({n:'petal',x:t.x+R(-1.2,1.2),y:t.y+R(-.6,.6),z:R(2,3.4),vx:R(.5,1.5),vy:R(-.1,.6),vz:-.55,d:0,g:0,s:R(.14,.24),e:.14,l:R(3,5),rot:R(0,6),vr:R(-3,3),c:pick([[1,.75,.86],[1,.88,.94],[1,.62,.78]]),add:0})}}
 // 자기장 벽. 내가 안에 들어가면 막이 옅어져 안팎이 다 보인다
 mist(dt){const sim=this.sim,me=this.me,B=this.b,g=B.g,P=this.fo;this.inn=mix(this.inn,(me.alive&&me.fog)||this.cam.foc?.fog||!me.alive?1:0,1-Math.exp(-dt*7));B.flush();B.cur=null;g.useProgram(P.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);const pr=this.cv.width/this.w;g.uniform2f(P.u.res,this.cv.width,this.cv.height);g.uniform2f(P.u.cam,this.cx,this.cy-this.oy*this.h/this.S/KY);g.uniform1f(P.u.S,this.S*pr);g.uniform1f(P.u.t,this.time%500);g.uniform1f(P.u.inn,this.inn);g.uniform3f(P.u.z,sim.zx,sim.zy,sim.size);g.bindBuffer(g.ARRAY_BUFFER,this.fb);for(let i=1;i<4;i++)g.disableVertexAttribArray(i);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,3);
  // 가장자리에서 뭉게뭉게 일어나는 덩어리
  const n=Math.round(sim.size*5),al=.85*(1-.72*this.inn);for(let i=0;i<n;i++){const a=i/n*TAU+Math.sin(i*7.3)*.05,s=sim.size*(1+.07*Math.sin(3*a+.6)+.045*Math.sin(5*a+1.3)),q=s+.35+.25*Math.sin(this.time*.9+i*2.1),x=sim.zx+Math.cos(a)*q/.8,y=sim.zy+Math.sin(a)*q/1.12,X=this.sx(x),Y=this.sy(y,.35+.2*Math.sin(this.time*1.3+i));if(X<-90||X>this.w+90||Y<-90||Y>this.h+90)continue;const z=this.S*(2.3+.6*Math.sin(i*3.7+this.time*.7));this.spr(i&1?'smoke_07':'smoke_04',X,Y,z,z*.85,i+this.time*(i&1?.16:-.13),i%3?[.62,.42,.93]:[.84,.7,1],al,0)}
  // 숨은 사람이 가장자리에서 움직이면 안개가 일렁인다
  if(!me.fog&&me.alive)for(const f of sim.f)if(f!=me&&f.alive&&f.fog&&f.sp>1.5&&sim.edge(f.x,f.y)>-1.8&&Math.random()<dt*9)this.p({n:'smoke_04',x:f.x+R(-.4,.4),y:f.y+R(-.3,.3),z:R(.3,1.2),vz:.8,s:.7,e:1.5,l:.7,rot:R(0,6),vr:1,c:[.9,.8,1],a:.45,add:0})}
}
export const ORB={hp:[1,.32,.36],mp:[.3,.65,1],bp:[1,.85,.2]};
