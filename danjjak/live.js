// 살아 있는 전투 화면: 1 live 움직이는 배경 · 2 light 색 번지는 빛 · 3 depth 구름 그림자·안개 · 4 bloom · 5 grade 색보정·비네트
// 모두 배경 한 장을 그리는 셰이더 안에서 끝난다(그림을 한 번 더 읽지 않음). bloom 만 1/3 크기 그림을 따로 쓴다.
import * as T from 'three';
export const NL=8,LU={uLp:{value:Array.from({length:NL},()=>new T.Vector4(0,0,1,0))},uLc:{value:Array.from({length:NL},()=>new T.Vector3())},uPR:{value:1}};
export const TH={normal:0,hard:1,hell:2,abyss:3,deepsea:4};
/** 빛 여러 개가 그 자리에 더하는 색. p = css px */
export const LGLSL=`uniform vec4 uLp[${NL}];uniform vec3 uLc[${NL}];vec3 lit(vec2 p){vec3 s=vec3(0.);for(int i=0;i<${NL};i++){vec2 d=(p-uLp[i].xy)*vec2(1.,1.15)/uLp[i].z;float f=max(0.,1.-dot(d,d));s+=uLc[i]*f*f;}return s;}`;
export const bgU=()=>({t:{value:null},o:{value:new T.Vector4()},m:{value:new T.Vector4(0,0,1,1)},uTh:{value:-1},uT:{value:0},uOn:{value:new T.Vector4(0,0,0,0)},uVPx:{value:new T.Vector2(1,1)},uFl:{value:0},...LU});
export const BGV='uniform vec4 o;uniform vec2 uVPx;varying vec2 u,s;void main(){s=(position.xy*.5+.5)*uVPx;u=(position.xy*.5+.5)*o.zw+o.xy;gl_Position=vec4(position.xy,0.,1.);}';
export const BGF=`uniform sampler2D t;uniform vec3 n;uniform vec4 m,uOn;uniform float uT,uFl;uniform int uTh;uniform vec2 uVPx;varying vec2 u,s;
${LGLSL}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.6+vn(p*2.1+7.)*.4;}
vec2 K;vec3 B(vec2 d){return texture2D(t,u+d*K).rgb;}
float box(vec2 p,vec2 a,vec2 b,float e){vec2 q=smoothstep(a-e,a+e,p)*(1.-smoothstep(b-e,b+e,p));return q.x*q.y;}
float hot(vec3 c){return smoothstep(.5,.72,c.r)*smoothstep(.12,.34,c.r-c.b)*smoothstep(.62,.35,c.b);}
void main(){vec2 p=u*m.zw+m.xy,q=vec2(p.x*1170.,(1.-p.y)*2532.);K=vec2(1./1170.,-1./2532.)/m.zw;vec3 c=texture2D(t,u).rgb;
if(uTh>=0&&uOn.x>.5&&(q.y<356.||q.y>2130.)){
 float lo=smoothstep(2150.,2300.,q.y);
 if(uTh<2){
  if(q.y>2130.)c=B(vec2(sin(uT*1.1+q.y*.008+q.x*.005)*3.4*lo,0.));
  else{float k=smoothstep(.52,.6,fb(vec2(q.x*.0035+uT*.03,q.y*.02)))*(1.-smoothstep(90.,170.,q.y));c=mix(c,c*1.1+.05,k*.6);}
 }else if(uTh==2){
  float a=hot(c)*box(q,vec2(740.,170.),vec2(960.,356.),6.);if(a>0.)c+=a*vec3(.3,.18,.03)*smoothstep(.5,.6,vn(vec2(q.x*.04,q.y*.03-uT*1.3)));
  if(q.y>2130.){float g=smoothstep(.1,.24,c.r-c.b)*lo;c+=g*vec3(.34,.12,.02)*smoothstep(.45,.75,fb(vec2(q.x*.007+uT*.06,q.y*.013-uT*.08)));}
 }else if(uTh==3){
  if(q.y>2130.){float z=mix(4.,18.,lo),x=uT*.16,f0=fract(x),f1=fract(x+.5);vec3 b=mix(B(vec2((f0-.5)*z*6.,0.)),B(vec2((f1-.5)*z*6.,0.)),abs(f0*2.-1.));c=mix(c,b,lo);}
  else if(uFl>0.)c+=vec3(.5,.55,.8)*uFl*smoothstep(330.,120.,q.y)*.4;
 }else{
  float a=q.y>2130.?lo:smoothstep(170.,250.,q.y)*(1.-smoothstep(330.,354.,q.y))*(1.-box(q,vec2(500.,60.),vec2(1080.,260.),10.));c=mix(c,B(vec2(sin(uT*1.25+q.y*.011+q.x*.006)*(q.y>2130.?5.:3.)*a,0.)),step(.01,a));
  vec2 g=vec2(90.,170.),z=vec2(q.x,q.y+uT*46.),i=floor(z/g);float k=h(i+3.);if(k>.6){vec2 d=mod(z,g)-g*.5-vec2((k-.8)*120.+sin(uT*1.8+k*40.)*7.,(h(i+9.)-.5)*90.);float r=5.+k*7.,l=length(d);c=mix(c,vec3(.82,1.,1.),(smoothstep(r,r-1.5,l)*smoothstep(r-4.,r-2.,l)*.6+smoothstep(2.6,1.4,length(d+r*.35))*.8));}
 }}
if(uTh>=0&&uOn.z>.5){float k=smoothstep(.5,.6,fb(q*vec2(.0021,.0034)+vec2(uT*.028,uT*.012)));c*=1.-k*(uTh==2?.08:.12)*smoothstep(355.,470.,q.y)*(uTh==3?1.-smoothstep(2080.,2130.,q.y):1.);
 vec3 z=uTh==0?vec3(.78,.92,1.):uTh==1?vec3(1.,.74,.55):uTh==2?vec3(.62,.2,.16):uTh==3?vec3(.86,.88,1.):vec3(.35,.75,.85);c=mix(c,z,.14*(1.-smoothstep(150.,352.,q.y)));}
if(uOn.w>.5&&uTh>=0){float l=dot(c,vec3(.3,.59,.11));vec3 lo=uTh==0?vec3(.96,1.,1.07):uTh==1?vec3(1.06,.95,1.06):uTh==2?vec3(1.06,.93,1.08):uTh==3?vec3(.95,.98,1.08):vec3(.92,1.03,1.07),hi=uTh==0?vec3(1.05,1.02,.94):uTh==1?vec3(1.07,1.01,.92):uTh==2?vec3(1.1,.99,.9):uTh==3?vec3(1.04,1.01,.98):vec3(1.,1.03,1.01);c*=mix(lo,hi,smoothstep(.15,.75,l));c=mix(vec3(l),c,1.04);vec2 v=(s/uVPx-.5)*vec2(1.5,1.25);c*=1.-.17*smoothstep(.5,1.2,dot(v,v)*1.7);}
if(uOn.y>.5){vec3 g=lit(s);c+=c*g+g*.05;}
gl_FragColor=vec4(c*n,1.);}`;
/** 빛나는 이펙트만 작은 그림에 그려 흐린 뒤, 캐릭터보다 뒤에 더한다 → 얼굴과 글씨는 번지지 않는다 */
export class Bloom{
  constructor(scene){this.k=0;const q=new T.PlaneGeometry(2,2),V='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',M=(f,U,o={})=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,vertexShader:V,fragmentShader:f,...o});
    this.bm=M('uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 u;vec3 g(vec2 p){vec4 q=texture2D(t,p);vec3 c=q.rgb;if(th>.5){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));c*=smoothstep(.25,.7,a)*mix(.12,1.,smoothstep(.12,.5,(a-b)/max(a,.001)))*q.a;}return c;}void main(){vec3 s=g(u)*.227;s+=(g(u+d*1.385)+g(u-d*1.385))*.316;s+=(g(u+d*3.231)+g(u-d*3.231))*.0703;gl_FragColor=vec4(s,1.);}',{t:{value:null},d:{value:new T.Vector2()},th:{value:0}});
    this.s=new T.Scene();const m=new T.Mesh(q,this.bm);m.frustumCulled=false;this.s.add(m);this.c=new T.Camera();
    this.out=new T.Mesh(q,M('uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(sqrt(texture2D(t,u).rgb)*.62,1.);}',{t:{value:null}},{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor}));this.out.frustumCulled=false;this.out.renderOrder=19;this.out.visible=false;scene.add(this.out)}
  size(w,h){w=Math.max(8,w|0);h=Math.max(8,h|0);if(this.w===w&&this.h===h)return;this.w=w;this.h=h;for(const k of['a','b']){this[k]?.dispose();this[k]=new T.WebGLRenderTarget(w,h,{depthBuffer:k==='a',generateMipmaps:false})}}
  run(r,scene,cam,fx,W,H){this.size(W*.34,H*.34);const st=scene.children.map(o=>o.visible),G=fx.g.children,sg=G.map(o=>o.visible),keep=this.kp||(this.kp=new Set([fx.pt.mesh,fx.fb.mesh,fx.bm.mesh]));scene.children.forEach(o=>{if(o!==fx.g)o.visible=false});G.forEach(o=>{if(!keep.has(o))o.visible=false});r.setRenderTarget(this.a);r.clear();r.render(scene,cam);scene.children.forEach((o,i)=>o.visible=st[i]);G.forEach((o,i)=>o.visible=sg[i]);
    const U=this.bm.uniforms;const pass=(s,d,x,y,t)=>{U.t.value=s.texture;U.d.value.set(x/this.w,y/this.h);U.th.value=t;r.setRenderTarget(d);r.render(this.s,this.c)};pass(this.a,this.b,2,0,1);pass(this.b,this.a,0,2,0);r.setRenderTarget(null);this.out.material.uniforms.t.value=this.a.texture;this.out.visible=true}
}
