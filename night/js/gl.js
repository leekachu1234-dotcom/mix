// 작은 그림 엔진: 그림 여러 장을 한 번에 그리고, 빛 지도를 따로 그려 곱한다
const VS=`#version 300 es
in vec2 p;in vec2 u;in vec4 c;in vec4 k;uniform vec2 R;out vec2 vu;out vec4 vc;out vec4 vk;out vec2 vs;
void main(){vu=u;vc=c;vk=k;vec2 q=p/R;vs=vec2(q.x,1.-q.y);gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}`;
const FS=`#version 300 es
precision mediump float;in vec2 vu;in vec4 vc;in vec4 vk;in vec2 vs;uniform sampler2D T[8];uniform sampler2D L;out vec4 o;
void main(){int i=int(vk.x+.5);vec4 t;
if(i==0)t=texture(T[0],vu);else if(i==1)t=texture(T[1],vu);else if(i==2)t=texture(T[2],vu);else if(i==3)t=texture(T[3],vu);else if(i==4)t=texture(T[4],vu);else if(i==5)t=texture(T[5],vu);else if(i==6)t=texture(T[6],vu);else t=texture(T[7],vu);
if(t.a<.004&&vk.y<.5)discard;vec3 g=t.rgb*vc.rgb;g=mix(g,t.a*vc.rgb,vk.w);vec3 l=texture(L,vs).rgb*2.;g*=mix(vec3(1.),l,vk.z);o=vec4(g*vc.a,t.a*vc.a*(1.-vk.y));}`;
export class GL{
 constructor(cv){const g=this.g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!g)throw Error('webgl2');this.cv=cv;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const P=this.P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));['p','u','c','k'].forEach((n,i)=>g.bindAttribLocation(P,i,n));g.linkProgram(P);g.useProgram(P);
  this.uR=g.getUniformLocation(P,'R');g.uniform1iv(g.getUniformLocation(P,'T'),[0,1,2,3,4,5,6,7]);g.uniform1i(g.getUniformLocation(P,'L'),8);
  this.N=3000;this.a=new Float32Array(this.N*4*12);this.vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.vb);g.bufferData(g.ARRAY_BUFFER,this.a.byteLength,g.DYNAMIC_DRAW);
  [[2,0],[2,2],[4,4],[4,8]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,48,o*4)});
  const ix=new Uint16Array(this.N*6);for(let i=0,v=0;i<ix.length;i+=6,v+=4)ix.set([v,v+1,v+2,v,v+2,v+3],i);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);this.n=0;this.sl=[];this.draws=0;
  this.white=this.tex(new ImageData(new Uint8ClampedArray([128,128,128,255]),1,1));this.lt=g.createTexture();this.fb=g.createFramebuffer()}
 tex(src){const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE9);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return{t,w:src.width,h:src.height}}
 sub(T,x,y,cv){const g=this.g;g.activeTexture(g.TEXTURE9);g.bindTexture(g.TEXTURE_2D,T.t);g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,cv)}
 size(w,h){const g=this.g;this.cv.width=w;this.cv.height=h;this.lw=Math.max(2,w>>3);this.lh=Math.max(2,h>>3);g.activeTexture(g.TEXTURE9);g.bindTexture(g.TEXTURE_2D,this.lt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,this.lw,this.lh,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.lt,0);g.bindFramebuffer(g.FRAMEBUFFER,null)}
 begin(W,H,light,am){const g=this.g;this.draws=0;this.light=light;g.activeTexture(g.TEXTURE8);g.bindTexture(g.TEXTURE_2D,light?this.white.t:this.lt);g.bindFramebuffer(g.FRAMEBUFFER,light?this.fb:null);g.viewport(0,0,light?this.lw:this.cv.width,light?this.lh:this.cv.height);g.uniform2f(this.uR,W,H);const c=am||[0,0,0];g.clearColor(c[0],c[1],c[2],1);g.clear(g.COLOR_BUFFER_BIT)}
 slot(T){let i=this.sl.indexOf(T);if(i<0){if(this.sl.length==8)this.flush();i=this.sl.push(T)-1}return i}
 // 네모 한 장: 화면 x,y,w,h / 그림 x,y,w,h / 색 / 더하기빛 / 빛받기 / 번쩍
 q(T,x,y,w,h,sx,sy,sw,sh,r=1,g=1,b=1,a=1,add=0,lit=0,fl=0){if(!T||a<=0)return;if(this.n>=this.N-1)this.flush();const s=this.slot(T),A=this.a;let i=this.n++*48;const u0=sx/T.w,v0=sy/T.h,u1=(sx+sw)/T.w,v1=(sy+sh)/T.h;for(let k=0;k<4;k++){const R=k==1||k==2,D=k>1;A[i++]=R?x+w:x;A[i++]=D?y+h:y;A[i++]=R?u1:u0;A[i++]=D?v1:v0;A[i++]=r;A[i++]=g;A[i++]=b;A[i++]=a;A[i++]=s;A[i++]=add;A[i++]=lit;A[i++]=fl}}
 // 돌린 네모: 가운데 x,y, 축 벡터(ax,ay)=가로 반, (bx,by)=세로 반
 v(T,x,y,ax,ay,bx,by,sx,sy,sw,sh,r=1,g=1,b=1,a=1,add=0,lit=0,fl=0){if(!T||a<=0)return;if(this.n>=this.N-1)this.flush();const s=this.slot(T),A=this.a;let i=this.n++*48;const u0=sx/T.w,v0=sy/T.h,u1=(sx+sw)/T.w,v1=(sy+sh)/T.h;for(let k=0;k<4;k++){const R=k==1||k==2?1:-1,D=k>1?1:-1;A[i++]=x+ax*R+bx*D;A[i++]=y+ay*R+by*D;A[i++]=R>0?u1:u0;A[i++]=D>0?v1:v0;A[i++]=r;A[i++]=g;A[i++]=b;A[i++]=a;A[i++]=s;A[i++]=add;A[i++]=lit;A[i++]=fl}}
 flush(){if(!this.n){this.sl.length=0;return}const g=this.g;this.sl.forEach((T,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,T.t)});g.bufferSubData(g.ARRAY_BUFFER,0,this.a.subarray(0,this.n*48));g.drawElements(g.TRIANGLES,this.n*6,g.UNSIGNED_SHORT,0);this.draws++;this.n=0;this.sl.length=0}}
