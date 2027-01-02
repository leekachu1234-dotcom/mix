/* 컴퓨터 상대. 사람처럼 단추 두 개만 누른다. 상대마다 버릇이 다르다.
   tempo 는 예고 동작의 길이(클수록 느려서 보고 막기 쉽다) */
export const FOES=[
 {id:'minion', name:'달그락',   sub:'저승 졸개',   hp:85,tempo:2.7,pow:0.9,wait:[34,70],w:{light:6,heavy:1,guard:1},chain:.45,smart:.2,parry:0,  read:0.1,punish:.5},
 {id:'rogue',  name:'샛바람',   sub:'길목 도적',   hp:100,tempo:2.0,pow:1,wait:[16,44],w:{light:8,heavy:1,guard:2},chain:.8, smart:.5,parry:.04,read:0.45,punish:.7},
 {id:'warrior',name:'쇠고집',   sub:'문지기 무사', hp:130,tempo:2.0,pow:1.35,wait:[24,52],w:{light:3,heavy:5,guard:6},chain:.6, smart:.4,parry:.06,read:0.8,punish:.8},
 {id:'mage',   name:'붉은 삿갓',sub:'저승 술사',   hp:120,tempo:1.65,pow:1.25,wait:[18,44],w:{light:5,heavy:3,guard:5},chain:.75,smart:.7,parry:.22,read:0.9,punish:.9},
 {id:'knight', name:'강철 나리',sub:'나루의 주인', hp:145,tempo:1.45,pow:1.4,wait:[12,36],w:{light:6,heavy:4,guard:5},chain:.9, smart:.8,parry:.16,read:1,punish:1}];
export const foeAt=n=>{const b=FOES[n%FOES.length],k=Math.floor(n/FOES.length);return k?{...b,sub:b.sub+' · '+(k+1)+'바퀴',hp:Math.round(b.hp*(1+.12*k)),tempo:Math.max(1.15,b.tempo*.86**k),pow:b.pow*(1+.08*k),parry:Math.min(.4,b.parry+.05*k)}:b};
export class Bot{
 constructor(p,rnd=Math.random){this.p=p;this.r=rnd;this.a=this.b=0;this.left=0;this.wait=40;this.seen=null;this.fear=0;this.turtle=0;this.habit=0}
 rr([a,b]){return a+Math.floor(this.r()*(b-a))}
 press(a,b,n){this.a=a;this.b=b;this.left=n}
 step(g,me,foe){
  const p=this.p,d=Math.abs(me.x-foe.x),out=()=>({a:this.a,b:this.b});
  if(foe.st=='blk'||foe.st=='bstun')this.turtle=Math.min(1,this.turtle+.006);else this.turtle*=.995;
  if(me.st=='hurt'&&me.t==1)this.fear=Math.min(1,this.fear+.3);this.fear*=.996;this.habit*=foe.st=='blk'||foe.st=='idle'?.992:.9985;
  // 상대 공격 하나마다 딱 한 번 받아치기를 노려 본다
  if(foe.st=='atk'&&foe.mv!='ct'&&this.seen!=foe.t-g.t){this.seen=foe.t-g.t;
   // 버릇 읽기: 먼저 때리기만 되풀이하면 점점 잘 막고 받아친다. 쉬거나 막기를 섞으면 잊는다
   if(foe.mv=='l1'){const k=p.read*this.habit,x=this.r();this.try=x<p.parry+k*.3?1:0;if(!this.try&&x<p.parry+k&&(me.st=='idle'||me.st=='blk')&&me.t>6){this.press(0,1,46);this.habit=Math.min(1,this.habit+.16);return out()}this.habit=Math.min(1,this.habit+.16)}
   else this.try=this.r()<p.parry?1:0}
  if(this.try&&foe.st=='atk'&&foe.s-foe.t<=3&&(me.st=='idle'||me.st=='blk')&&!me.b){this.try=0;this.press(0,1,10);return out()}
  if(this.left>0){this.left--;return out()}
  this.a=this.b=0;
  if(me.st=='parry'){if(me.t>10)this.press(1,0,3);return out()}
  if(me.st=='atk'){if(me.hit==1&&me.mv!='l3'&&me.t==me.s+3&&this.r()<p.chain)this.press(1,0,2);else if(me.hit==3&&me.mv=='l1'&&me.t==me.s+3&&this.r()<p.chain*.6)this.press(1,0,2);return out()}
  if(me.st=='chg'){if(foe.st=='blk'||me.t>30*me.tempo)return out();this.a=me.t<22*me.tempo?1:0;return out()}
  if(me.st!='idle'&&me.st!='blk')return out();
  if(d>2||foe.st=='down'||foe.st=='launch'||foe.st=='rise')return out();
  if(foe.st=='dizzy'&&this.r()<p.punish){this.press(1,0,2);return out()}
  if(foe.st=='chg'&&foe.t==12){if(this.r()<p.smart)this.press(1,0,2);else this.press(0,1,40);return out()}
  if(foe.st=='bstun'&&foe.stun>20&&foe.t==4&&this.r()<p.punish){this.press(1,0,2);return out()}
  if(me.inv==13&&this.r()<.2+p.read*(.3+.6*this.habit)){this.press(0,1,30+this.rr([0,20]));this.wait=4;return out()}
  if(this.wait-->0)return out();
  this.wait=this.rr(p.wait);
  const w={light:p.w.light,heavy:p.w.heavy+this.turtle*8,guard:p.w.guard*(1+2*this.fear)};let x=this.r()*(w.light+w.heavy+w.guard);
  if((x-=w.light)<0)this.press(1,0,2);else if((x-=w.heavy)<0)this.press(1,0,Math.round(20*me.tempo)+this.rr([0,14]));else{this.press(0,1,this.rr([24,60]));this.wait=this.rr([2,16])}
  return out()}
}
