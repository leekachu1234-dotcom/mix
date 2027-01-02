# 구운 그림에 테두리를 두르고 큰 장에 모은다. fr, st 폴더가 있는 곳에서 python3 art/pack.py 인물...  인물 없이 부르면 효과와 바닥(KENNEY=Kenney 알갱이 그림 폴더)
import json,sys,os,glob,pathlib
from PIL import Image,ImageFilter,ImageEnhance
S='';O=str(pathlib.Path(__file__).parent.parent/'spr')+'/';kinds=sys.argv[1:]
PW=2048
import numpy as np
# 입체로 구운 그림을 손그림처럼: 명암을 몇 단으로 끊고, 안쪽 선과 굵은 바깥선을 긋는다
def paint(im):
    a=np.asarray(im).astype(float);al=a[...,3]
    s=np.asarray(im.convert('RGB').filter(ImageFilter.MedianFilter(3))).astype(float)
    L=s@np.array([.3,.59,.11]);n=5;q=L/255*n;f=np.floor(q);r=q-f;r=np.clip((r-.5)*3.2+.5,0,1);T=(f+r)/n*255
    k=(T/np.maximum(L,1))[...,None];k=np.clip(k,.6,1.5);c=s*(1+(k-1)*.75)
    t=np.clip(T/255,0,1)[...,None];c=c*(np.array([.86,.80,1.06])*(1-t)+np.array([1.06,1.03,.95])*t) # 그늘은 보랏빛, 밝은 곳은 따뜻하게
    g=c.mean(-1,keepdims=True);c=g+(c-g)*1.22
    b=Image.fromarray(s.astype('uint8'));hi=np.asarray(b.filter(ImageFilter.MaxFilter(3))).astype(float);lo=np.asarray(b.filter(ImageFilter.MinFilter(3))).astype(float)
    e=np.clip(((hi-lo).max(-1)-62)/95,0,1)*(al>200);ink=np.asarray(b.filter(ImageFilter.MinFilter(3))).astype(float)*.35+np.array([20,6,18])
    c=c*(1-e[...,None]*.62)+ink*e[...,None]*.62
    top=Image.fromarray(np.dstack([np.clip(c,0,255),al]).astype('uint8'),'RGBA')
    m=im.getchannel('A').point(lambda v:min(255,v*3//2));o=m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6));o=Image.fromarray(np.maximum(np.asarray(o),np.asarray(m.filter(ImageFilter.MaxFilter(3)))))
    out=Image.new('RGBA',im.size,(38,14,34,0));out.putalpha(o);out.alpha_composite(top);return out
def shelf(items,name,q=86):  # items: [(key,img)] -> {key:[page,x,y,w,h]}
    items=sorted(items,key=lambda k:-k[1].height);pages=[];x=y=rowh=0;cur=None;r={}
    for k,im in items:
        w,h=im.size
        if cur is None or x+w+2>PW:
            if cur is not None:x=0;y+=rowh+2;rowh=0
            if cur is None or y+h+2>PW:cur=Image.new('RGBA',(PW,PW));pages.append([cur,0]);x=y=0
        cur.paste(im,(x+1,y+1));r[k]=[len(pages)-1,x+1,y+1,w,h];x+=w+2;rowh=max(rowh,h);pages[-1][1]=max(pages[-1][1],y+h+2)
    for i,(p,h) in enumerate(pages):p.crop((0,0,PW,min(PW,(h+3)//4*4))).save(f'{O}{name}{i}.webp',quality=q,alpha_quality=90,method=4)
    return r,[min(PW,(h+3)//4*4) for _,h in pages]
import math
for k in kinds:
    an=json.load(open(f'{S}fr/{k}.json'));D=16 if k=='dokkaebi' else 8;dirs=lambda a:range(0,D//2+1,2 if D==16 and a not in('idle','run','walk','a1','a2','a3') else 1);ppu={'dokkaebi':60,'knight':54}.get(k,52);items=[];off={};miss=0
    for a,n in an.items():
        for i in range(n):
            for d in dirs(a):
                p=f'{S}fr/{k}_{a}_{i}_{d}.png'
                try:im=Image.open(p).convert('RGBA')
                except Exception:miss+=1;continue
                base=paint(im)
                bb=base.getbbox();c=base.crop(bb);key=f'{a}_{i}_{d}'
                items.append((key,c));W=im.size[0];off[key]=[bb[0]-W/2,bb[1]-(W/2+1.05*math.cos(math.radians(38))*ppu)]
    r,pg=shelf(items,k);out={a:[[r.get(f'{a}_{i}_{d}',[0,0,0,1,1])+[round(v,1) for v in off.get(f'{a}_{i}_{d}',[0,0])] for d in dirs(a)] for i in range(n)] for a,n in an.items()}
    json.dump({'ppu':ppu,'D':D,'pages':pg,'a':out},open(f'{O}{k}.json','w'),separators=(',',':'));print(k,'장',len(items),'빠짐',miss,'쪽',pg)
if not kinds:
    import numpy as np
    P=os.environ['KENNEY']+'/';it=[]
    for n in 'circle_02 circle_05 dirt_02 flame_01 flame_05 light_02 magic_05 muzzle_02 scorch_02 scratch_01 smoke_04 smoke_07 smoke_09 spark_02 star_04 star_07 star_08 star_09 twirl_03 trace_06 fire_01 light_03'.split():
        im=Image.open(glob.glob(f'{P}**/{n}.png',recursive=True)[0]).convert('RGBA');im=im.resize((256,256),Image.LANCZOS);it.append((n,im))
    # 칼자국: 바깥 날은 날카롭고 안쪽은 결이 진다. u 길이, v 반지름
    u,v=np.meshgrid(np.linspace(0,1,256),np.linspace(0,1,128));rg=np.random.default_rng(3);st=np.interp(v,np.linspace(0,1,40),rg.random(40)**1.3);a=np.clip((u**1.6),0,1)*np.clip((1-v)*9,0,1)*np.clip((v-.02)*40,0,1);core=np.exp(-((v-.1)/.07)**2)
    a=np.clip(u**1.5*(np.exp(-v*1.9)*(.3+1.0*st)+core)*np.clip(v*22,0,1)*np.clip((1-v)*3,0,1),0,1);im=Image.fromarray(np.dstack([np.full_like(a,255)]*3+[a*255]).astype('uint8'),'RGBA');it.append(('blade',im))
    a=np.clip(np.sin(np.pi*v)**2.2*np.sin(np.pi*np.clip(u,0,1)**2.2),0,1);it.append(('streak',Image.fromarray(np.dstack([np.full_like(a,255)]*3+[a*255]).astype('uint8'),'RGBA').resize((128,32))))
    for w in('rock','post','lamp','cherry','pine','tower'):it.append((w,paint(Image.open(f'{S}st/{w}.png').convert('RGBA'))))
    # 땅이 갈라진 금
    import random;from PIL import ImageDraw;random.seed(4);im=Image.new('L',(512,512),0);d=ImageDraw.Draw(im)
    def crack(x,y,a,l,w):
        while l>0 and w>1:
            s=random.uniform(14,30);X=x+math.cos(a)*s;Y=y+math.sin(a)*s;d.line([x,y,X,Y],fill=255,width=int(w));x,y=X,Y;l-=s;w*=.86;a+=random.uniform(-.55,.55)
            if random.random()<.3 and w>3:crack(x,y,a+random.choice((-1,1))*random.uniform(.5,1),l*.6,w*.7)
    for i in range(9):crack(256,256,i*math.tau/9+random.uniform(-.25,.25),random.uniform(130,235),15)
    c=Image.new('RGBA',(256,256),(255,255,255,0));c.putalpha(im.resize((256,256),Image.LANCZOS));it.append(('crack',c))
    im=Image.new('L',(64,64),0);d=ImageDraw.Draw(im);d.ellipse([14,4,50,60],fill=255);d.polygon([(32,0),(25,14),(39,14)],fill=0);c=Image.new('RGBA',(64,64),(255,255,255,0));c.putalpha(im);it.append(('petal',c))
    it.append(('white',Image.new('RGBA',(8,8),(255,255,255,255))));r,pg=shelf(it,'fx',90);json.dump(r,open(O+'fx.json','w'));g=Image.open(S+'st/ground.png').convert('RGB');ImageEnhance.Color(ImageEnhance.Brightness(g).enhance(.86)).enhance(1.05).save(O+'ground.webp',quality=86,method=5);print('fx',pg)
