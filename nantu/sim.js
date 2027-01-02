/* 싸움 규칙. 화면과 소리는 전혀 모른다. 1초에 60박자로 나아가고, 같은 입력이면 늘 같은 결과가 나온다.
   단추는 둘: a 때리기, b 막기.
   톡 = 연타, 길게 = 모아치기(막기를 깬다), 막기 = 버티기, 맞기 직전 막기 = 받아치기 */
export const TPS=60,EDGE=5.2,WEAK=.35,NEAR=1.45,HOLD=9,CHARGE=24;
// s 맞는 박자, r 그 뒤 굳는 박자, dmg 피해, push 밀림, stun 상대가 굳는 박자, far 멀리 날림
export const MOVES={
 l1:{s:9,r:16,dmg:4,push:.16,stun:22,next:'l2'},
 l2:{s:8,r:18,dmg:4,push:.16,stun:30,next:'l3'},
 l3:{s:14,r:26,dmg:7,push:.62,far:1},
 hv:{s:8,r:30,dmg:15,push:1.05,far:1,breaks:1},
 ct:{s:17,r:26,dmg:20,push:1.35,far:1,breaks:1}};
const SHRINK=[12,20,28,36].map(s=>s*TPS);
export const GUARD=95; // 이만큼 내리 막으면 팔이 풀린다
export const LAUNCH=24,DOWN=18,RISE=24;

export function makeFighter(side,o={}){return{side,x:side*1.9,px:side*1.9,v:0,hp:o.hp||100,max:o.hp||100,tempo:o.tempo||1,pow:o.pow||1,win:o.win||12,
 st:'idle',t:0,mv:'',s:0,hit:0,stun:0,a:0,b:0,buf:0,bAt:-99,pOk:0,clean:0,walk:0,combo:0,inv:0,g:0,tired:0,big:0,ah:0}}

export class Sim{
 constructor(p,e){this.f=[p,e];this.t=0;this.edge=EDGE;this.over=0;this.ev=[];this.step_=0;this.freeze=0}
 emit(k,o={}){this.ev.push({k,...o})}
 set(f,st,t=0){f.st=st;f.t=t}
 start(f,mv){const m=MOVES[mv];f.mv=mv;f.hit=0;f.buf=0;f.s=Math.round(m.s*(mv=='ct'?1:f.tempo));this.set(f,'atk');this.emit('swing',{who:f,mv})}
 step(ia,ib){
  const [A,B]=this.f;this.t++;
  for(const [f,i] of [[A,ia],[B,ib]]){f.px=f.x;f.t++;if(f.inv)f.inv--;
   if(i.a&&!f.a)f.buf=10;else if(f.buf)f.buf--;
   if(i.b&&!f.b){f.pOk=this.t-f.bAt>24;f.bAt=this.t}
   f.a=i.a?1:0;f.b=i.b?1:0;f.ah=f.a?f.ah+1:0;if(!f.b)f.tired=0;else if(f.tired)f.b=0;f.g=f.st=='blk'?f.g+1:Math.max(0,f.g-1.5)}
  for(const f of this.f)this.act(f,f==A?B:A);
  // 두 사람이 같은 박자에 맞히면 먼저 계산한 쪽이 이기지 않게, 때릴 사람을 모아 한꺼번에 푼다
  const hits=this.f.filter(f=>f.st=='atk'&&f.t==f.s&&!f.hit);
  if(hits.length==2||(hits.length==1&&this.close(hits[0]==A?B:A,hits[0])))this.clash();
  else if(hits.length)this.strike(hits[0],hits[0]==A?B:A);
  for(const f of this.f)this.move(f,f==A?B:A);
  this.body(A,B);this.floor();
 }
 close(o,f){return o.st=='atk'&&!o.hit&&o.s-o.t>0&&o.s-o.t<=2&&!MOVES[f.mv].breaks&&!MOVES[o.mv].breaks}
 act(f,o){
  const free=()=>{f.combo=0;if(this.over)return this.set(f,'idle');if(f.buf)this.start(f,'l1');else this.set(f,f.b?'blk':'idle')};
  switch(f.st){
   case'idle':case'blk':if(this.over){if(f.st=='blk')this.set(f,'idle');break}
    if(f.st=='blk'&&f.g>=GUARD){f.g=0;f.b=0;f.tired=1;f.stun=32;this.set(f,'bstun');this.emit('tire',{who:f});break}
    if(f.buf&&!f.b)this.start(f,'l1');else if(f.b&&f.st=='idle')this.set(f,'blk');else if(!f.b&&f.st=='blk')this.set(f,'idle');break;
   case'atk':{const m=MOVES[f.mv];
    if(f.mv=='l1'&&f.t==Math.min(HOLD,f.s)-1&&f.a&&f.ah>7){this.set(f,'chg');this.emit('charge',{who:f});break}
    if(f.hit&&m.next&&f.buf&&f.t>f.s+5){f.mv=m.next;this.start(f,m.next);break}
    if(f.hit==1&&!m.far&&f.b&&f.t>f.s+9){free();break}
    if(f.t>=f.s+m.r)free();break}
   case'chg':if(f.b&&f.t>4){this.set(f,'blk');this.emit('feint',{who:f});break}
    if(f.t==Math.round(CHARGE*f.tempo))this.emit('full',{who:f});
    if((!f.a&&f.t>=Math.round(CHARGE*f.tempo))||f.t>100)this.start(f,'hv');break;
   case'hurt':case'bstun':case'dizzy':if(f.t>=f.stun){if(f.st=='dizzy')this.emit('wake',{who:f});free()}break;
   case'parry':if(f.buf){this.start(f,'ct');break}if(f.t>58)free();break;
   case'launch':if(f.t>=LAUNCH){this.set(f,'down');this.emit('land',{who:f})}break;
   case'down':if(f.t>=DOWN)this.set(f,'rise');break;
   case'rise':if(f.t>=RISE){f.inv=14;free()}break}
 }
 clash(){const[A,B]=this.f;for(const f of this.f){f.hit=1;f.stun=16;f.v=f.side*.11;this.set(f,'bstun')}this.emit('clash',{x:(A.x+B.x)/2})}
 strike(f,o){
  const m=MOVES[f.mv],d=Math.abs(f.x-o.x),x=(f.x*.35+o.x*.65);f.hit=2;
  if(d>2.05||o.inv||['launch','down','rise','ko','fall'].includes(o.st))return this.emit('whiff',{who:f});
  if(o.st=='blk'&&f.mv!='ct'){
   if(o.pOk&&this.t-o.bAt<=o.win){o.v=0;f.v=f.side*.05;f.stun=64;this.set(f,'dizzy');this.set(o,'parry');o.buf=0;o.big=m.breaks?1.3:1;return this.emit('parry',{who:o,x,big:m.breaks})}
   if(!m.breaks){const k=m.far?2:1;f.hit=3;o.stun=8+4*k;if(m.far){f.stun=34;this.set(f,'bstun')}this.set(o,'bstun');o.v=o.side*.05*k;f.v=f.side*.02;return this.emit('block',{who:o,x,mv:f.mv})}
   this.hurt(f,o,x,m,.8);return this.emit('break',{who:o,x})}
  this.hurt(f,o,x,m,['chg','atk'].includes(o.st)?1.2:1);
 }
 hurt(f,o,x,m,k){
  f.hit=1;f.combo++;const dmg=Math.max(1,Math.round(m.dmg*k*f.pow*(1+.12*Math.max(0,this.t/TPS-45))));o.hp=Math.max(0,o.hp-dmg);
  const grow=1+1.1*(1-o.hp/o.max); // 많이 맞을수록 멀리 날아간다
  o.v=o.side*m.push*grow*.16*(f.mv=='ct'?f.big||1:1);o.buf=0;
  if(o.hp<=0){o.v=o.side*(f.mv=='ct'?.4:m.far?.3:.21);o.koMv=f.mv;this.set(o,'ko');this.finish(f,o)}
  else if(m.far)this.set(o,'launch');else{o.stun=m.stun;this.set(o,'hurt')}
  this.emit('hit',{who:f,to:o,x,mv:f.mv,dmg,ko:o.hp<=0});
 }
 finish(w,l){if(this.over)return;this.over=1;this.win=w;this.emit('over',{win:w,lose:l})}
 move(f,o){
  f.walk=0;const d=Math.abs(f.x-o.x),dir=-f.side;
  if(!this.over&&(f.st=='idle'||f.st=='blk'||f.st=='chg')&&d>NEAR+.05){const sp=(f.st=='idle'?.05:.018);f.walk=sp;f.x+=dir*Math.min(sp,d-NEAR)}
  if(f.st=='atk'&&f.t<=f.s&&d>1.25)f.x+=dir*Math.min((f.mv=='ct'?.14:.06),d-1.25);
  f.x+=f.v;f.v*=f.st=='ko'||f.st=='fall'?.995:.84;if(Math.abs(f.v)<.002)f.v=0;
 }
 body(A,B){const g=B.x-A.x;if(g<1.05&&A.st!='fall'&&B.st!='fall'&&A.st!='ko'&&B.st!='ko'){const k=(1.05-g)/2;A.x-=k;B.x+=k}}
 floor(){
  const n=SHRINK[this.step_];if(n){if(this.t==n-3*TPS)this.emit('warn');if(this.t==n&&!this.over){this.edge-=.8;this.step_++;this.emit('crumble',{edge:this.edge})}}
  for(const f of this.f){if(f.st=='fall'||f.st=='ko')continue;const over=Math.abs(f.x)-this.edge;if(over<=0)continue;
   if(f.st=='launch'&&!this.over&&f.hp<=f.max*WEAK){ // 힘이 남아 있으면 벼랑 끝에서 버틴다
    f.hp=0;f.v=Math.sign(f.x)*.12;this.set(f,'fall');this.emit('ringout',{who:f});this.finish(f==this.f[0]?this.f[1]:this.f[0],f)}
   else{if(f.v*f.x>0&&Math.abs(f.v)>.02)this.emit('teeter',{who:f});f.x=Math.sign(f.x)*this.edge;f.v=0}}
 }
}
