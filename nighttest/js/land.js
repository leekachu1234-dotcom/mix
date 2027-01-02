// 찍어 만든 2D 바닥. 지역마다 그림 둘을 큰 얼룩으로 섞고, 되풀이가 안 보이게 어긋나게 겹친다
import {T,U,GU} from './eng.js';
// 난이도(막) × 지역 → [바탕, 섞을 것]. 3 마을, 4·5 굴
export const LT=[[['grass_a','grass_b'],['grave_a','grave_b'],['hall_a','hall_b'],['grave_a','grass_a'],['grave_b','grass_b'],['hall_b','grave_a']],[['snow_a','snow_b'],['ice_a','ice_b'],['frost_a','frost_b']],[['ash_a','ash_b'],['burn_a','burn_b'],['melt_a','melt_b']]];
// 아직 못 찍은 그림은 비슷한 것으로 대신한다(그림이 나오면 여기서 지운다)
const ALT={grass_b:'grass_a',grave_b:'grave_a',ash_a:'ash_b',burn_a:'ash_b',burn_b:'ash_b',melt_a:'ash_b',melt_b:'ash_b'};for(const a of LT)for(const z of a)z.forEach((n,i)=>{if(ALT[n])z[i]=ALT[n]});
const px=a=>{const t=new T.DataTexture(new Uint8Array(a),1,1);t.needsUpdate=true;return t},one=px([38,34,30,255]),on2=px([128,128,128,255]),C={};
export function tile(n,hi){if(C[n])return C[n];const q=C[n]={c:one,n:on2,ok:0};const L=async(u,s)=>{let b=await createImageBitmap(await(await fetch(u)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});if(!hi)b=await createImageBitmap(b,{resizeWidth:b.width*.75|0,resizeHeight:b.height*.75|0,resizeQuality:'high',premultiplyAlpha:'none'});const t=new T.Texture(b);t.flipY=false;t.premultiplyAlpha=false;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=hi?8:4;t.needsUpdate=true;return t};q.p=Promise.all([L(`g/l_${n}_c.webp`,1),L(`g/l_${n}_n.webp`,0)]).then(([c,m])=>{q.c=c;q.n=m;q.ok=1}).catch(()=>{});return q}
const LU={a0:{value:one},a1:{value:one},m0:{value:on2},m1:{value:on2},b0:{value:one},b1:{value:one},n0:{value:on2},n1:{value:on2}};let cur=null,snap=1;
// 지역 길 그림(world.js paint). 새 것과 앞 것을 두고 땅이 바뀌는 물결을 따라 넘어간다
const r0=px([0,0,0,0]);export const RG={r0:{value:r0},r1:{value:r0},o0:{value:new T.Vector4(0,0,1,0)},o1:{value:new T.Vector4(0,0,1,0)}};GU.r1=RG.r1;GU.o1=RG.o1;
// 지금 지역(새)과 앞 지역(옛)의 그림을 걸어 준다
export function setLand(act,z,now,hi){const[x,y]=LT[z<3?act:0][z]||LT[0][0],A=tile(x,hi),B=tile(y,hi);if(!now&&cur){const[o,p]=cur;LU.a0.value=o.c;LU.a1.value=p.c;LU.m0.value=o.n;LU.m1.value=p.n}cur=[A,B];snap=now}
export const warm=(act,z,hi)=>{for(const n of LT[act]?.[z]||[])tile(n,hi)};
// 그 막의 땅 여섯 장을 미리 받고, 다른 막 것은 기억 공간에서 비운다(마을·굴 것은 남긴다)
export function actLand(act,hi){const K=new Set([...LT[act].flat(),...LT[0].slice(3).flat()]);for(const n in C)if(!K.has(n)&&C[n].ok&&!(cur&&cur.includes(C[n]))){C[n].c.dispose();C[n].n.dispose();delete C[n]}const p=LT[act][0].map(n=>tile(n,hi).p);Promise.all(p).then(()=>{for(const z of[1,2])warm(act,z,hi)});return Promise.all(p)}
// 주인공 자리(x, z)와 안개 세기
export const HZ={value:new T.Vector3()};
export function landTick(){if(!cur)return;const[A,q]=cur,B=q.ok?q:A;LU.b0.value=A.c;LU.b1.value=B.c;LU.n0.value=A.n;LU.n1.value=B.n;if(snap){LU.a0.value=LU.b0.value;LU.a1.value=LU.b1.value;LU.m0.value=LU.n0.value;LU.m1.value=LU.n1.value}}
export function land(eng,NZ){const m=new T.MeshPhysicalMaterial({roughness:1,specularIntensity:.3});m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU,LU,RG,{uT:U.uT,tD:U.uBlood,uWet:U.uWet,uAct:U.uAct,uHz:HZ});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','vec3 transformed=position;vWp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWp;uniform sampler2D a0,a1,m0,m1,b0,b1,n0,n1,tD;uniform float uT,uWet,uAct;uniform vec4 wv;
${NZ}
uniform sampler2D r0,r1;uniform vec4 o0,o1;
// 깨진 조각의 틈: 0이면 틈 한가운데
float crk(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+vec2(h21(i+g),h21(i+g+57.))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
vec4 rgm(vec2 p){vec2 j=p+vec2(vn(p*.9)-.5,vn(p*.9+31.)-.5)*1.1,a=(j-o0.xy)/o0.z,b=(j-o1.xy)/o1.z;float k=smoothstep(1.2,-1.2,length(p-wv.xy)-wv.z);return mix(texture2D(r0,a)*step(max(abs(a.x-.5),abs(a.y-.5)),.499),texture2D(r1,b)*step(max(abs(b.x-.5),abs(b.y-.5)),.499),max(k,step(wv.w,.5)))*o1.w;}
struct G{vec3 c;vec3 n;float h;float e;};
G gs(sampler2D c,sampler2D m,vec2 p,float sd){vec2 u=p*.1,dx=dFdx(u),dy=dFdy(u);float k=vn(p*.085+sd)*7.,i=floor(k),f=fract(k);vec2 oa=sin(vec2(3.,7.)*(i+sd)),ob=sin(vec2(3.,7.)*(i+1.+sd));vec4 x=textureGrad(m,u+oa,dx,dy),y=textureGrad(m,u+ob,dx,dy);float w=clamp((f-.5)*4.+(y.b-x.b)*3.+.5,0.,1.);G g;g.c=mix(textureGrad(c,u+oa,dx,dy).rgb,textureGrad(c,u+ob,dx,dy).rgb,w);vec4 q=mix(x,y,w);g.n=vec3(q.xy*2.-1.,0.);g.h=q.b;g.e=1.-q.a;return g;}
G mxg(G a,G b,float w){G g;g.c=mix(a.c,b.c,w);g.n=mix(a.n,b.n,w);g.h=mix(a.h,b.h,w);g.e=mix(a.e,b.e,w);return g;}
G zn(sampler2D c0,sampler2D q0,sampler2D c1,sampler2D q1,vec2 p){float k=fb(p*.045+3.)+.12*(vn(p*.9)-.5);G a=gs(c0,q0,p,1.);float t=smoothstep(.44,.60,k);G b=gs(c1,q1,p,5.);return mxg(a,b,clamp((t-.5)*2.4+(b.h-a.h)*2.2*step(.01,t)*step(t,.99)+.5,0.,1.));}
vec3 gN;float gR;vec3 gE;uniform vec3 uHz;`).replace('#include <map_fragment>',`vec2 p=vWp.xz;float wd=length(p-wv.xy)-wv.z;float wk=smoothstep(.7,-.7,wd+(fb(p*.9)-.5)*2.6);G g=zn(b0,n0,b1,n1,p);if(wk<.99)g=mxg(zn(a0,m0,a1,m1,p),g,wk);
float mac=fb(p*.055+9.);vec3 col=g.c*(.56+mac*.46);vec4 d=texture2D(tD,p/48.);gN=vec3(g.n.xy*.55,0.);gR=mix(.9,.62,uWet*.8);col*=1.-uWet*.18;
vec4 rm=rgm(p);{float l=dot(g.c,vec3(.33));vec3 dirt=uAct>1.5?vec3(.050,.041,.037):uAct>.5?vec3(.16,.175,.20):vec3(.105,.078,.05);float gr=.55+.9*fb(p*2.3);float w=clamp(rm.r*1.25-(1.-g.h)*.25,0.,1.);col=mix(col,dirt*gr*(.45+.55*clamp(l*9.,0.,2.2))+col*.2,w*.78);gN.xy*=1.-w*.45;
vec2 tl=p*.62;tl.x+=.5*mod(floor(tl.y),2.);vec2 tf=fract(tl);float jn=smoothstep(.0,.06,min(min(tf.x,1.-tf.x),min(tf.y,1.-tf.y)));float pv=clamp(rm.a*1.5-vn(p*.7+9.)*.6,0.,1.);col=mix(col,(vec3(.10,.098,.094)*(.65+.5*h21(floor(tl)))*(.6+.6*fb(p*3.1))+l*.25)*(.35+.65*jn),pv*.85);
float ic2=smoothstep(.35,.6,rm.g);if(ic2>.01){vec3 wc;if(uAct>.5){vec2 w=p+vec2(vn(p*2.),vn(p*2.+9.))*.35;float ck=smoothstep(.05,.0,crk(w*.36))*.9+smoothstep(.035,.0,crk(w*.95+3.))*.4;float dp=fb(p*.5);wc=mix(vec3(.012,.032,.05),vec3(.055,.095,.13),dp)+ck*vec3(.10,.14,.17)+vec3(.05,.065,.075)*smoothstep(.55,.8,fb(p*1.4+20.));}else wc=vec3(.010,.016,.019)+vec3(.02,.03,.034)*smoothstep(.55,.7,vn(p*1.3+vec2(uT*.25,0.)));col=mix(col,wc,ic2);gN.xy*=1.-ic2*.9;gR=mix(gR,uAct>.5?.16:.1,ic2);}}
float lv2=clamp(rm.b*1.3,0.,1.);
float bl=clamp(d.r*1.25*(.6+.8*(1.-g.h)),0.,1.),be=smoothstep(.12,.45,bl);col=mix(col,mix(vec3(.050,.0025,.0018),vec3(.012,.0008,.0006),smoothstep(.4,1.,bl))*(.55+1.4*dot(g.c,vec3(2.))),be*.9);gR=mix(gR,.34,be*.8);
float so=clamp(d.g,0.,1.);col*=1.-so*.84;float ic=clamp(d.a,0.,1.);if(ic>.01){float k=smoothstep(.0,.5,ic*(.5+fb(p*3.)));col=mix(col,vec3(.20,.34,.44)*(.5+g.h),k*.72);gR=mix(gR,.2,k*.8);}
float ht=clamp(d.b,0.,1.);gE=vec3(6.5,1.15,.1)*pow(ht,1.6)*smoothstep(.75,.15,g.h+(1.-ht)*.5)*(.8+.2*sin(uT*5.+p.x*3.))+vec3(1.1,.12,.01)*ht*ht*.5;
float ee=g.e*g.e;gE+=g.c*ee*9.*(.75+.25*sin(uT*1.6+fb(p*.35)*12.))*(1.-be);
if(lv2>.01){vec2 q=p+vec2(vn(p*1.6),vn(p*1.6+5.))*.5;float c0=crk(q*.42),ck=smoothstep(.20,.0,c0)+smoothstep(.07,.0,crk(q*1.05+2.))*.45;float w=smoothstep(.25,.6,lv2);col=mix(col,vec3(.012,.008,.007),w*.8);gE+=(vec3(1.5,.20,.012)*ck*ck+vec3(.022,.0025,.0005))*w*(.8+.2*sin(uT*1.3+p.x*.6));}
if(uAct>.5&&uAct<1.5)gE+=vec3(.35,.5,.7)*step(.9985,h21(floor(p*50.)))*smoothstep(.12,.3,g.c.b)*(.5+.5*sin(uT*2.+p.x*9.));
if(wk>.01&&wk<.99)gE+=vec3(.85,.16,.03)*smoothstep(.2,.5,wk)*smoothstep(.8,.5,wk)*wv.w*g.h;
{// 재질: 무채색 돌은 번들, 흙과 풀은 거칠게. 눈은 차갑게 반짝, 마른 재는 거칠게
float mx=max(g.c.r,max(g.c.g,g.c.b)),sa=(mx-min(g.c.r,min(g.c.g,g.c.b)))/(mx+.01),st=smoothstep(.5,.2,sa)*smoothstep(.25,.6,g.h)*(uAct>.5?.45:1.);gR=min(gR,mix(gR,.34,st*(.55+.45*uWet)));
// 땅은 괴물보다 한 단계 어둡게: 패인 곳은 더 깊게
float dk=uAct>1.5?.95:uAct>.5?.56:.84;col*=dk*mix(.62,1.12,smoothstep(.15,.75,g.h));if(uAct>.5&&uAct<1.5)col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(1.,1.,1.),.6);
// 낮게 깔린 안개: 주인공에게서 먼 땅의 패인 곳부터
float fd=smoothstep(5.,15.,length(p-uHz.xy))*uHz.z;if(fd>.01){float fg=vn(p*.16+vec2(uT*.045,uT*.02))*.65+vn(p*.41-vec2(uT*.06,0.))*.35;fg=smoothstep(.38,.85,fg)*fd;gE+=(uAct>1.5?vec3(.050,.013,.005):uAct>.5?vec3(.030,.040,.052):vec3(.014,.019,.024))*fg;}}
diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.15,1.);').replace('#include <normal_fragment_maps>','{vec3 wn=normalize(vec3(gN.x,1.,gN.y));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')};m.customProgramCacheKey=()=>'land';
 const g=new T.PlaneGeometry(110,110,1,1);g.rotateX(-Math.PI/2);const q=new T.Mesh(g,m);q.receiveShadow=true;q.frustumCulled=false;eng.scene.add(q);return q}
