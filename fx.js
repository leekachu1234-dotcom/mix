// 타격 효과 전담: 터지는 별, 충격파, 연기, 베인 자국, 금화, 집중선. 한 번에 그려서 가볍다
// 규칙: 크게 확 나타나고, 가운데부터 뚫리며 사라진다. 손그림처럼 초당 24장으로 끊어 움직인다
import * as T from './three.module.min.js';
const N=140,R=Math.random,rn=(a,b)=>a+R()*(b-a);
export const init=({W,low=()=>0,tick=()=>{}})=>{
 const A=new Float32Array(N*4),B=new Float32Array(N*4),C=new Float32Array(N*3),P=Array.from({length:N},()=>({on:0})),tc=new T.Color(),q=new T.PlaneGeometry(2,2),g=new T.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const at=(n,a,k)=>{const t=new T.InstancedBufferAttribute(a,k);t.setUsage(T.DynamicDrawUsage);g.setAttribute(n,t);return t},aa=at('a',A,4),bb=at('b',B,4),cc=at('c',C,3);g.instanceCount=0;
 const coin=new T.TextureLoader().load('ui/i_gold.webp');coin.colorSpace=T.NoColorSpace;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,uniforms:{co:{value:coin}},vertexShader:`attribute vec4 a,b;attribute vec3 c;varying vec2 u;varying vec4 f;varying vec3 k;void main(){u=position.xy;f=b;k=c;vec2 p=u*a.w;if(b.x<.5||b.x>2.5&&b.x<3.5)p.x*=b.x<.5?1.25:2.3;if(b.x>.5&&b.x<1.5)p.y*=.42;if(b.x>5.5&&b.x<6.5)p.x*=.3;if(b.x>6.5&&b.x<7.5)p.y*=min(.6,.8/max(a.w,.2));if(b.x>3.5&&b.x<4.5)p.x*=max(.16,abs(cos(b.z)));else{float s=sin(b.z),d=cos(b.z);p=vec2(p.x*d-p.y*s,p.x*s+p.y*d);}vec4 q=viewMatrix*vec4(a.xyz,1.);q.xy+=p;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec2 u;varying vec4 f;varying vec3 k;uniform sampler2D co;
float h(float n){return fract(sin(n*91.7+f.w*17.3)*437.5);}
void main(){float t=f.y,v=-1.,r=length(u);vec3 ink=vec3(.13,.05,.13);
if(f.x>7.5){float w=.05*sin(atan(u.y,u.x)*7.+f.w+t*9.);v=.86+w-r;if(v<0.)discard;float g=length(u-vec2(-.25,.3));vec3 c=mix(k,vec3(1.),smoothstep(.75,.0,g));c=mix(c,k*.35,smoothstep(.55,1.15,g));c=mix(ink,c,smoothstep(.05,.1,v));gl_FragColor=vec4(c,1.);return;}
if(f.x>6.5){float q=(u.x*.5+.5)*7.,i=floor(q),x=fract(q),s=floor(t*5.),A=(h(i+s*13.)-.5)*1.1*step(.5,i),B=(h(i+1.+s*13.)-.5)*1.1*step(i,5.5);v=.3*(1.-t*.6)-abs(u.y-mix(A,B,x));if(v<0.)discard;float al=1.-smoothstep(.6,1.,t);vec3 c=mix(k,vec3(1.),smoothstep(.08,.2,v));c=mix(ink,c,smoothstep(.02,.06,v));gl_FragColor=vec4(c*al,al);return;}
if(f.x>5.5){float y=u.y*.5+.5,w=y<.16?sqrt(max(0.,1.-pow((.16-y)/.16,2.)))*.8:.8*pow(1.-(y-.16)/.84,1.3);v=w-abs(u.x);if(v<0.)discard;float al=1.-smoothstep(.35,1.,y);vec3 c=mix(k,vec3(1.),smoothstep(.12,.4,v));gl_FragColor=vec4(c*al,al);return;}
if(f.x>4.5){v=min(1.-r,length(u+vec2(.42,0.))-.9);if(v<0.)discard;float al=1.-smoothstep(.72,1.,t);vec3 c=mix(k,vec3(1.),smoothstep(.1,.24,v));c=mix(ink,c,smoothstep(.02,.05,v));gl_FragColor=vec4(c*al,al);return;}
if(f.x>3.5){vec4 z=texture2D(co,u*.5+.5);if(z.a<.05)discard;float al=z.a*(1.-smoothstep(.9,1.,t));gl_FragColor=vec4(z.rgb*al,al);return;}
if(f.x<.5){float an=atan(u.y,u.x),n=9.,q=an/6.2832*n+f.w,i=floor(q),x=abs(fract(q)-.5)*2.,L=.55+.45*h(i),g=1.-pow(1.-min(1.,t*2.6+.35),3.);
 float O=mix(.24,L,pow(x,2.2))*g,I=mix(.0,.95,smoothstep(.3,1.,t))*mix(.3,L*.95,pow(x,1.2));v=min(O-r,r-I);if(v<0.)discard;float e=smoothstep(.0,.05,O-r);vec3 c=mix(k,vec3(1.),smoothstep(.12,.26,O-r+.1*(1.-t)));c=mix(ink,c,smoothstep(.02,.05,v));gl_FragColor=vec4(c,1.);return;}
if(f.x<1.5){float g=1.-pow(1.-t,2.6),w=.2*(1.-t);v=w-abs(r-g*(1.-w));if(v<0.)discard;vec3 c=mix(k,vec3(1.),smoothstep(w*.25,w*.75,v));float al=(1.-t*t)*smoothstep(0.,.03,v);gl_FragColor=vec4(c*al,al);return;}
if(f.x<2.5){float d=9.;for(int i=0;i<4;i++){float n=float(i),q=n*1.57+f.w*6.;vec2 z=u-vec2(cos(q),sin(q))*(.2+.24*t);d=min(d,length(z)-(.44-.05*h(n))*(1.-t*t*.8));}if(d>0.||t>.82)discard;float o=smoothstep(-.11,-.07,d)*(1.-smoothstep(.45,.8,t));vec3 c=mix(k,k*.72+.02,smoothstep(.05,-.3,u.y));gl_FragColor=vec4(mix(c,ink,o),1.);return;}
{float w=.24*(1.-u.x*u.x)*(1.-smoothstep(.25,1.,t)),e=smoothstep(-1.,-1.+3.*min(1.,t*4.),-u.x+.001);v=w-abs(u.y+.10*(u.x*u.x-.4));if(v<0.||u.x>-1.+2.2*min(1.,t*5.+.4))discard;vec3 c=mix(k,vec3(1.),smoothstep(w*.22,w*.5,v));gl_FragColor=vec4(c,1.);}}`}));
 m.frustumCulled=false;m.renderOrder=16.5;W.add(m);
 let ix=0;const add=(ty,x,y,z,s,l,c,rot=0,o)=>{let i=-1;for(let k=0;k<N;k++){const j=(ix+k)%N;if(!P[j].on){i=j;break}}if(i<0){if(ty===4)return;i=ix}ix=(i+1)%N;const p=P[i];Object.assign(p,{on:1,ty,x,y,z,s,l,t:0,rot,vx:0,vy:0,vz:0,sd:R()*9},o);tc.set(c);C[i*3]=tc.r;C[i*3+1]=tc.g;C[i*3+2]=tc.b;return p};
 // 금화는 튀었다가 주인공에게 빨려 온다
 const stepC=(p,dt,H)=>{p.a+=dt;p.rot+=dt*p.w;if(p.a<.42+p.dl){p.vy-=26*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.18&&p.vy<0){p.y=.18;p.vy*=-.45;p.vx*=.6;p.vz*=.6}}else{const k=Math.min(1,(p.a-.42-p.dl)/.3),dx=H.x-p.x,dy=1.1-p.y,dz=H.z-p.z,f=Math.min(1,dt*(5+38*k*k));p.x+=dx*f;p.y+=dy*f+Math.sin(k*3.1)*dt*5;p.z+=dz*f;if(Math.hypot(dx,dy,dz)<.5||k>=1&&p.a>1.6){p.on=0;tick()}}p.t=Math.min(.89,p.a*.3)};
 // 바닥에 남는 자국: 0 그을음 1 베인 자국 2 갈라진 땅. 7초 뒤 사라진다
 const MN=36,mA=new Float32Array(MN*4),mB=new Float32Array(MN*4),mg=new T.InstancedBufferGeometry(),mq=new T.PlaneGeometry(2,2);mq.rotateX(-Math.PI/2);mg.index=mq.index;mg.setAttribute('position',mq.attributes.position);const ma=new T.InstancedBufferAttribute(mA,4),mb=new T.InstancedBufferAttribute(mB,4);ma.setUsage(T.DynamicDrawUsage);mb.setUsage(T.DynamicDrawUsage);mg.setAttribute('a',ma);mg.setAttribute('b',mb);mg.instanceCount=MN;const mm=new T.Mesh(mg,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,vertexShader:'attribute vec4 a,b;varying vec2 u;varying vec4 f;void main(){u=position.xz;f=b;vec2 p=u*a.z;if(b.x>.5&&b.x<1.5)p.y*=.16;float s=sin(a.w),c=cos(a.w);p=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);gl_Position=projectionMatrix*viewMatrix*vec4(a.x+p.x,.03,a.y+p.y,1.);}',fragmentShader:'varying vec2 u;varying vec4 f;float h(float n){return fract(sin(n*91.7+f.z*17.3)*437.5);}void main(){float r=length(u),k=0.;if(f.x<.5){float g=atan(u.y,u.x)/6.2832*9.+f.z,i=floor(g),x=fract(g);x=x*x*(3.-2.*x);float e=.62+.3*mix(h(i),h(mod(i+1.,9.)+floor(f.z)*0.),x);k=smoothstep(e,e-.4,r)*.34;}else if(f.x<1.5){float w=.75*(1.-u.x*u.x);k=smoothstep(w,w-.5,abs(u.y))*.5;}else{float g=(atan(u.y,u.x)/6.2832+.5)*11.,i=floor(g),x=abs(fract(g)-.5+.22*sin(r*13.+h(i)*6.))*r*.75,L=.5+.45*h(i);k=max(smoothstep(.045,.02,x)*step(r,L)*.62,smoothstep(.55,0.,r)*.3);}k*=f.y;if(k<.01)discard;gl_FragColor=vec4(.10,.05,.10,k);}'}));mm.frustumCulled=false;mm.renderOrder=-4.5;W.add(mm);const MK=Array.from({length:MN},()=>({l:0}));let mi=0;
 // 집중선
 const ln=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,uniforms:{a:{value:0},s:{value:0},c:{value:new T.Color()},r:{value:1}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float a,s,r;uniform vec3 c;float h(float n){return fract(sin(n*127.1+s*31.7)*43758.5);}void main(){vec2 p=vec2(u.x*r,u.y);float d=length(p),q=(atan(p.y,p.x)/6.2832+.5)*64.,i=floor(q),x=abs(fract(q)-.5)*2.,e=.62+.55*h(i);float v=step(.45,h(i+9.))*smoothstep(1.,.55,x+(e-d)*2.4)*step(e,d);float k=v*a*.8;if(k<.01)discard;gl_FragColor=vec4(mix(c,vec3(1.),.6)*k,k);}'}));ln.frustumCulled=false;ln.renderOrder=40;ln.visible=false;W.add(ln);let lt=0,ll=1;
 return{
  hit:(x,y,z,c,s=1,d=0)=>add(0,x,y,z,s,.17+.05*s,c,d),
  ring:(x,z,c,s=2,l=.32,y=.1)=>add(1,x,y,z,s,l,c),
  puff:(x,y,z,s=.6,c='#fff3e0',o)=>add(2,x,y,z,s,rn(.3,.42),c,0,{vx:rn(-1,1),vy:rn(.6,1.6),vz:rn(-.4,.4),...o}),
  cut:(x,y,z,c,s=1,d=0)=>add(3,x,y,z,s,.15,c,d),
  moon:(x,z,a,c,s,v,l)=>add(5,x,1,z,s,l,c,-a,{vx:Math.cos(a)*v,vz:Math.sin(a)*v}),
  fall:(x,z,c,s=2)=>add(6,x+2.2,8.4,z,s,.26,c,-.26,{vx:-2.2/.26,vy:-7/.26}),
  bolt:(x,y,z,L,a,c,l=.3)=>add(7,x,y,z,L,l,c,a),
  orb:(x,z,c,s=1.6,l=.42)=>add(8,x+3,9.5,z,s,l,c,0,{vx:-3/l,vy:-(9.5-s*.5)/l}),
  coins:(x,z,n,k=1)=>{let u=0;for(const p of P)if(p.on&&p.ty===4)u++;n=Math.min(low()?Math.ceil(n/2):n,44-u);for(let i=0;i<n;i++){const a=R()*6.28,v=rn(1.2,3.6)*k;add(4,x,.8,z,rn(.32,.42),9,'#fff',R()*6,{a:0,w:rn(9,16),dl:rn(0,.22),vx:Math.cos(a)*v,vy:rn(6,10),vz:Math.sin(a)*v*.7})}},
  // 쓰러질 때: 별 하나, 연기 셋, 바닥 고리
  die:(x,y,z,s,c)=>{add(0,x,y,z,.8+s*.75,.2,c,R()*6);const n=low()?2:3;for(let i=0;i<n;i++){const a=i/n*6.28+R();add(2,x+Math.cos(a)*.35*s,y*.6+Math.sin(a)*.25*s,z+.05,.42+.26*s,rn(.26,.38),'#fff6e6',0,{vx:Math.cos(a)*2.2,vy:Math.sin(a)*1.2+1,vz:0})}},
  mark:(ty,x,z,s,rot=R()*6.28)=>{const i=mi++%MN;MK[i].l=7;mA.set([x,z,s,rot],i*4);mB.set([ty,1,R()*9,0],i*4);ma.needsUpdate=true},
  lines:(c,a=1,l=.3)=>{const U=ln.material.uniforms;U.c.value.set(c);ln.a=a;lt=0;ll=l;ln.visible=true},
  step:(dt,H,ar)=>{let mv=0;for(let i=0;i<MN;i++){const q=MK[i];if(q.l>0){q.l-=dt;mv=1}mB[i*4+1]=q.l>0?Math.min(1,q.l/2.2):0}mm.visible=!!mv;if(mv)mb.needsUpdate=true;let hi=0;for(let i=0;i<N;i++){const p=P[i];if(!p.on){A[i*4+3]=0;continue}if(p.ty===4)stepC(p,dt,H);else{p.t+=dt/p.l;if(p.t>=1){p.on=0;A[i*4+3]=0;continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const f=p.ty>4?1:1-Math.min(1,dt*4);p.vx*=f;p.vy*=f}if(!p.on){A[i*4+3]=0;continue}hi=i+1;const j=i*4;A[j]=p.x;A[j+1]=p.y;A[j+2]=p.z;A[j+3]=p.s;B[j]=p.ty;B[j+1]=p.ty===4||p.ty===1?p.t:Math.min(.98,Math.floor(p.t*p.l*30+.5)/(p.l*30));B[j+2]=p.rot;B[j+3]=p.sd}
   g.instanceCount=hi;m.visible=hi>0;if(hi)for(const t of[aa,bb,cc])t.needsUpdate=true;
   if(ln.visible){lt+=dt/ll;if(lt>=1)ln.visible=false;else{const U=ln.material.uniforms;U.a.value=ln.a*(1-lt*lt);U.s.value=Math.floor(lt*ll*24);U.r.value=ar}}},
  n:()=>P.filter(p=>p.on).length}};
