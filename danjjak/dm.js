/* 어느 폰, 어느 브라우저에서도 마지막 자리까지 똑같이 나오는 계산기.
   사칙연산과 제곱근만 쓴다(이 둘은 표준으로 결과가 정해져 있다). 친구와 둘이 할 때 두 화면이 어긋나지 않게 한다 */
const M=globalThis.Math,H=1.57079632673412561417,L=6.07710050650619224932e-11,fl=M.floor;
const ks=x=>{const z=x*x;return x+x*z*(-1.66666666666666324348e-1+z*(8.33333333332248946124e-3+z*(-1.98412698298579493134e-4+z*(2.75573137070700676789e-6+z*(-2.50507602534068634195e-8+z*1.58969099521155010221e-10)))))};
const kc=x=>{const z=x*x;return 1-z/2+z*z*(4.16666666666666019037e-2+z*(-1.38888888888741095749e-3+z*(2.48015872894767294178e-5+z*(-2.75573143513906633035e-7+z*(2.08757232129817482790e-9+z*-1.13596475577881948265e-11)))))};
const red=x=>{const n=fl(x*.6366197723675814+.5);return[((n%4)+4)%4,x-n*H-n*L]};
export const sin=x=>{const[q,r]=red(x);return q==0?ks(r):q==1?kc(r):q==2?-ks(r):-kc(r)};
export const cos=x=>{const[q,r]=red(x);return q==0?kc(r):q==1?-ks(r):q==2?-kc(r):ks(r)};
const AT=[3.33333333333329318027e-1,-1.99999999998764832476e-1,1.42857142725034663711e-1,-1.11111104054623557880e-1,9.09088713343650656196e-2,-7.69187620504482999495e-2,6.66107313738753120669e-2,-5.83357013379057348645e-2,4.97687799461593236017e-2,-3.65315727442169155270e-2,1.62858201153657823623e-2];
const atan=x=>{if(x<0)return-atan(-x);if(x>1)return 1.5707963267948966-atan(1/x);let b=0;if(x>.4142135623730951){x=(x-1)/(x+1);b=.7853981633974483}const z=x*x;let s=0;for(let i=10;i>=0;i--)s=s*z+AT[i];return b+(x-x*z*s)};
export const atan2=(y,x)=>x>0?atan(y/x):x<0?(y>=0?atan(y/x)+M.PI:atan(y/x)-M.PI):y>0?M.PI/2:y<0?-M.PI/2:0;
const ln=x=>{let k=0;while(x>1.4142135623730951){x/=2;k++}while(x<.7071067811865476){x*=2;k--}const s=(x-1)/(x+1),z=s*s;let t=0;for(let i=23;i>0;i-=2)t=t*z+1/i;return 2*s*t+k*.6931471805599453};
const exp=x=>{const k=fl(x/.6931471805599453+.5),r=x-k*.6931471805599453;let t=1;for(let i=14;i>0;i--)t=1+t*r/i;let p=1;for(let i=M.abs(k);i--;)p*=2;return k<0?t/p:t*p};
export const pow=(a,b)=>{if(b===fl(b)&&M.abs(b)<4096){let n=M.abs(b),r=1,q=a;while(n){if(n&1)r*=q;q*=q;n=n>>1}return b<0?1/r:r}return a<=0?0:exp(b*ln(a))};
export const hypot=(a,b)=>M.sqrt(a*a+b*b);
export const DM={sin,cos,atan2,pow,hypot,PI:M.PI,abs:M.abs,min:M.min,max:M.max,floor:M.floor,ceil:M.ceil,round:M.round,imul:M.imul,sqrt:M.sqrt,random:M.random,sign:M.sign};
/* 섞기. sort에 무작위를 넣으면 브라우저마다 결과가 달라서 직접 섞는다 */
export const mix=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a};
