import {BASE,AFF,UNI,WORD,SLOT,SETS} from './data.js';
const R=Math.random,pk=a=>a[R()*a.length|0];
let uid=Date.now()%1e9;
export function quality(mf,boost=1,min=''){ // 높은 등급부터 굴린다. 득템 보너스는 높은 등급일수록 덜 먹힌다
 const d=k=>1+(mf*k/(mf+k))/100,r=R();let w=.002*boost*d(250),u=w+.0062*boost*d(250),z=u+.0052*boost*d(350),y=z+.12*Math.min(3,boost)*d(600);
 return r<w?'word':r<u?'unique':r<z?'set':r<y||min=='rare'?'rare':'magic'}
export function make(il,q,slot){il=Math.max(1,Math.round(il));
 if(q=='unique'||q=='word'){const L=(q=='unique'?UNI:WORD).filter(u=>!slot||u.s==slot);if(!L.length)q='rare';else{const u=pk(L);
  return{id:++uid,s:u.s,g:q,il,n:u.n,i:u.i,l:u.l,u:u.id,up:0,w:u.s=='weapon'?wd(il)*1.12|0:0,a:roll(u.a,il,1.25)}}}
 if(q=='set'){const L=SETS.flatMap(S=>S.p.map((p,k)=>[S,p,k])).filter(x=>!slot||x[1][0]==slot);if(!L.length)q='rare';else{const[S,p,k]=pk(L);return{id:++uid,s:p[0],g:'set',il,n:p[1],i:p[2],l:p[3],st:S.id,sk:k,up:0,w:p[0]=='weapon'?wd(il)*1.08|0:0,a:roll(p[4],il,1.18)}}}
 const s=slot||pk(['weapon','weapon','head','chest','hands','legs','feet','ring','ring','neck']),b=[...BASE[s]].reverse().find(b=>b[3]<=il)||BASE[s][0];
 const pool=Object.keys(AFF).filter(k=>AFF[k][4].includes(s)),n=q=='rare'?3+(R()*3|0):q=='magic'?1+(R()<.55):0,ks=[];while(ks.length<Math.min(n,pool.length)){const k=pk(pool);if(!ks.includes(k))ks.push(k)}
 const nm=q=='rare'?pk(['피의','까마귀','무덤','폭풍','검은','짐승','재의','해골','밤의','쇠'])+' '+pk({weapon:['노래','깃','송곳'],ring:['고리','매듭'],neck:['부적','눈물'],head:['이마','관'],chest:['껍질','가죽'],hands:['손아귀','발톱'],legs:['걸음','그늘'],feet:['자국','발굽']}[s]):(ks[0]?AFF[ks[0]][0].trim()+' ':'')+(ks[1]?AFF[ks[1]][1].trim()+' ':'')+b[0];
 return{id:++uid,s,g:q,il,n:nm,b:b[0],i:b[1],l:b[2],up:0,w:s=='weapon'?wd(il):0,a:roll(ks,il,q=='rare'?1.05:1)}}
const wd=il=>Math.round((9+il*.5)*1.03**il*(.93+R()*.14)*10)/10;
const roll=(ks,il,m)=>ks.map(k=>{const v=AFF[k][3](il)*m*(.72+R()*.5);return[k,Math.max(1,Math.round(v))]});
export const upm=it=>1+.07*(it.up||0);
export const val=it=>Math.round(({magic:9,rare:38,unique:260,word:420,set:230}[it.g]||4)*(1+it.il*.07)*(1+.25*(it.up||0)));
export function total(S){ // 입은 것 → 전투 숫자
 const o={w:6,dmg:0,flat:0,crit:5,cd:50,as:0,life:0,red:0,ms:0,reg:0,leech:0,mf:0,gf:0,fire:0,cold:0,light:0,area:0,u:{}},sc={};
 for(const it of Object.values(S.eq)){if(!it)continue;if(it.w)o.w=it.w*upm(it);if(it.u)o.u[it.u]=1;if(it.st)(sc[it.st]??=new Set).add(it.sk);for(const[k,v]of it.a)o[k]+=v*(['crit','as','red','ms','mf','gf','area'].includes(k)?1+.03*(it.up||0):upm(it))}
 {const c=sc.crow?.size||0,m=sc.mon?.size||0,h=sc.thor?.size||0;if(c>1)o.crit+=12;if(c>2)o.u.crow3=1;if(m>1)o.cold+=45;if(m>2)o.u.mon3=1;if(h>1)o.light+=45;if(h>2)o.u.thor3=1;o.sets={crow:c,mon:m,thor:h};if(o.u.angel)o.reg*=3}
 const r=S.rank;o.dmg+=r.atk*4+(S.lv-1)*1.5;o.lifeM=1+r.life*.05;o.gf+=r.gold*8;o.mf+=r.mf*6;o.life=Math.round((100+(S.lv-1)*3+o.life)*o.lifeM);o.red=Math.min(50,o.red);o.as=Math.min(120,o.as);o.crit=Math.min(75,o.crit);
 o.rev=r.rev;o.power=Math.round((o.w+o.flat)*(1+o.dmg/100)*(1+o.as/100)*(1+o.crit/100*(o.cd/100+.5))*10+o.life*.6/(1-o.red/100));return o}
export const look=S=>{const g=s=>S.eq[s]?.l;return{main:g('weapon')||'shortbow',feet:g('feet')||'cloth_sandals',legs:g('legs')||'cloth_pants',hands:g('hands')||'cloth_gloves',chest:g('chest')||'cloth_shirt',head:g('head')||'head_long'}};
