# Flare 원본 그림을 게임용으로 줄이고 다시 묶는다
from PIL import Image
import re,json,os
F='/home/claude/flare-game/mods/fantasycore/';OUT='/home/claude/night/a/'
S=.6
DM=lambda d:7-d
def parse(p):
    A={};imgs={};cur=None
    for l in open(p):
        l=l.strip()
        if l.startswith('image='):
            v=l[6:].split(',');imgs[v[1] if len(v)>1 else '']=v[0]
        elif l.startswith('['):cur=l[1:-1];A[cur]={'f':{}}
        elif cur and l.startswith('frame='):
            v=l[6:].split(',');n=list(map(int,v[:8]));A[cur]['f'][(n[0],n[1])]=(n[2:],v[8] if len(v)>8 else '')
        elif cur and l.startswith('frames='):A[cur]['n']=int(l[7:])
        elif cur and l.startswith('duration='):A[cur]['ms']=int(re.sub(r'\D','',l))
    return A,imgs
def shelf(items,W=2040):
    items.sort(key=lambda t:-t[1].height);x=y=rh=0;pos={}
    for k,i in items:
        if x+i.width+2>W:x=0;y+=rh+2;rh=0
        pos[k]=(x+1,y+1);x+=i.width+2;rh=max(rh,i.height)
    return pos,y+rh+2
def pack(name,defp,anims,s=S,dirs=8,q=86):
    A,imgs=parse(defp);src={k:Image.open(F+v).convert('RGBA') for k,v in imgs.items()};items=[];meta={}
    for a in anims:
        out=a.split('>')[-1];a=a.split('>')[0]
        if a not in A:print('없음',name,a);continue
        R=A[a];meta[out]={'n':R['n'],'ms':R['ms'],'f':[[0]*dirs for _ in range(R['n'])]}
        for fr in range(R['n']):
            for d in range(dirs):
                (x,y,w,h,ox,oy),im=R['f'][(fr,d)]
                i=src[im].crop((x,y,x+w,y+h));W,H=max(1,round(w*s)),max(1,round(h*s))
                i=i.resize((W,H),Image.LANCZOS);items.append(((out,fr,d),i));meta[out]['f'][fr][d]=[0,0,W,H,round(ox*s),round(oy*s)]
    pos,H=shelf(items);P=Image.new('RGBA',(2040,H))
    for k,i in items:
        P.paste(i,pos[k]);m=meta[k[0]]['f'][k[1]][k[2]];m[0],m[1]=pos[k]
    b=P.getbbox();P=P.crop((0,0,max(64,b[2]+2),H));P.save(OUT+name+'.webp',quality=q,method=5)
    print(name,P.size,os.path.getsize(OUT+name+'.webp')//1024,'KB');return meta
at={}
import numpy as np,glob
RW='/home/claude/night/raw/'
for k in 'zombie imp skeleton archer beetle witch knight grave boss'.split():
    if not os.path.exists(RW+k+'/meta.json'):print('아직',k);continue
    M=json.load(open(RW+k+'/meta.json'));ox,oy=M['org'];D=M['dirs'];items=[];meta={}
    for an,v in M['an'].items():
        meta[an]={'n':v['n'],'ms':v['ms'],'f':[[0]*D for _ in range(v['n'])]}
        for fr in range(v['n']):
            for d in range(D):
                A=np.array(Image.open(f'{RW}{k}/{an}_{fr}_{d}.png').convert('RGBA')).astype(float)
                rgb=A[...,:3].max(-1);al=A[...,3];sh=rgb<14;al=np.where(sh&(al<150),np.maximum(0,al-26)*.85,al);A[...,3]=al # 옅은 그림자 가장자리를 잘라 그림을 작게
                c=A[...,:3]/255;c=np.clip((c**.92)*({'zombie':.88,'boss':.74,'imp':.95}.get(k,1.06)),0,1)
                if k=='boss':c=c*np.array([1.06,.93,.84]);A[...,:3]=c*255
                i=Image.fromarray(A.astype('uint8'));m=Image.fromarray((al>7).astype('uint8')*255).getbbox() or (ox,oy,ox+1,oy+1)
                i=i.crop(m);nd=DM(d) if D==8 else 0;items.append(((an,fr,nd),i));meta[an]['f'][fr][nd]=[0,0,i.width,i.height,ox-m[0],oy-m[1]]
    G={'':items} if k!='boss' else {'_'+a:[t for t in items if t[0][0]==a] for a in meta} # 보스는 동작마다 그림 한 장(폰은 큰 그림을 못 읽는다)
    for g,its in G.items():
        pos,Hh=shelf(its);P=Image.new('RGBA',(2040,Hh))
        for q,i in its:P.paste(i,pos[q]);m=meta[q[0]]['f'][q[1]][q[2]];m[0],m[1]=pos[q]
        if g:meta[g[1:]]['im']='e_'+k+g
        P.save(OUT+'e_'+k+g+'.webp',quality=86,method=5);print('e_'+k+g,P.size,os.path.getsize(OUT+'e_'+k+g+'.webp')//1024,'KB');assert Hh<=4096
    at['e_'+k]=meta
H=F+'animations/avatar/female/'
for n in 'head_long default_chest default_hands default_legs default_feet cloth_shirt cloth_gloves cloth_pants cloth_sandals leather_hood leather_chest leather_gloves leather_pants leather_boots chain_coif chain_cuirass chain_gloves chain_greaves chain_boots plate_helm plate_cuirass plate_gauntlets plate_greaves plate_boots mage_hood_alt1 mage_vest_alt1 mage_sleeves_alt1 mage_skirt_alt1 mage_boots_alt1 mage_hood_alt2 mage_vest_alt2 mage_sleeves_alt2 mage_skirt_alt2 mage_boots_alt2 slingshot shortbow longbow greatbow'.split():
    at['h_'+n]=pack('h_'+n,H+n+'.txt',['stance','run','shoot','die'],q=84)
N=F+'animations/npcs/'
# 사람·이펙트·땅은 한 장씩
def pack1(name,lst,q=88):
    items=[];meta={}
    for key,im,box,off,s in lst:
        i=Image.open(F+im).convert('RGBA').crop((box[0],box[1],box[0]+box[2],box[1]+box[3]));W,Hh=max(1,round(box[2]*s)),max(1,round(box[3]*s));i=i.resize((W,Hh),Image.LANCZOS)
        items.append((key,i));meta[key]=[0,0,W,Hh,round(off[0]*s),round(off[1]*s)]
    pos,Hh=shelf(items);P=Image.new('RGBA',(2040,Hh))
    for k,i in items:P.paste(i,pos[k]);meta[k][0],meta[k][1]=pos[k]
    P.save(OUT+name+'.webp',quality=q,method=5);print(name,P.size,os.path.getsize(OUT+name+'.webp')//1024,'KB');return meta
def tiles(ts,ids,pre):
    L={};an={}
    for l in open(F+f'tilesetdefs/tileset_{ts}.txt'):
        if l.startswith('tile='):v=list(map(int,l[5:].split(',')));L[v[0]]=v[1:]
        if l.startswith('animation='):
            v=l[10:].strip().strip(';').split(';');an[int(v[0])]=[list(map(int,z.split(',')[:2])) for z in v[1:]]
    r=[]
    for i in ids:
        x,y,w,h,ox,oy=L[i]
        fr=an.get(i,[[x,y]]) if i in(167,265) else [[x,y]]
        for k,(ax,ay) in enumerate(fr):r.append((f'{pre}{i}'+(f'_{k}' if len(fr)>1 else ''),f'images/tilesets/tileset_{ts}.png',(ax,ay,w,h),(ox,oy),S))
    return r
g=tiles('grassland',[*range(16,48),72,73,74,75,76,77,96,98,99,100,101,102,103,104,105,106,107,108,109,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,240,241,244,245,246,247,248,249,250,252,253,254,264,265,296],'g')
g+=tiles('dungeon',[*range(16,20),*range(32,48),51,52,56,57,58,59,60,61,62,63,110,111,128,129,130,131,134,135,146,147,162,151,167,176,177,178,179,180,181,182,183,288,289],'d')
at['tiles']=pack1('tiles',g)
TL=Image.open(F+'images/tilesets/tileset_dungeon.png').convert('RGBA');its=[];fm={}
Lb=[l[10:].strip().strip(';').split(';') for l in open(F+'tilesetdefs/tileset_dungeon.txt') if l.startswith('animation=167')][0][1:];T7=[list(map(int,l[5:].split(',')))[1:] for l in open(F+'tilesetdefs/tileset_dungeon.txt') if l.startswith('tile=167')][0]
for n,z in enumerate(Lb):
    ax,ay=map(int,z.split(',')[:2]);im=np.array(TL.crop((ax,ay,ax+T7[2],ay+T7[3]))).astype(float);r_,g_,b_,a_=[im[...,j] for j in range(4)]
    warm=np.clip((r_-95)/70,0,1)*np.clip((r_-b_*.9)/40,0,1)+np.clip((g_-190)/40,0,1);a2=a_*np.clip(warm,0,1);im[...,3]=a2;q=Image.fromarray(im.astype('uint8'));bb=Image.fromarray((a2>30).astype('uint8')*255).getbbox();q=q.crop(bb);qa=np.array(q).astype(float);hh=qa.shape[0];qa[...,3]*=np.clip((hh-np.arange(hh))/(hh*.32),0,1)[:,None]**.8;q=Image.fromarray(qa.astype('uint8'));q=q.resize((int(q.width*1.3),int(q.height*1.3)),Image.LANCZOS);its.append((f'flame{n}',q));fm[f'flame{n}']=[0,0,q.width,q.height,q.width//2,int(q.height*.84)]
at['_fl']=(its,fm)
fx=[]
for key,file,im,an in [('blast','blast','blast','power'),('thunder','thunderstrike','thunderstrike','power'),('freeze','freeze','freeze','power'),('spark','lightning','lightning','power'),('quake','quake','quake','power'),('sparkle','sparkle','sparkle','power')]:
    A,_=parse(F+'animations/powers/'+file+'.txt');A=A.get(an) or list(A.values())[0]
    for fr in range(A['n']):
        b=A['f'][(fr,0)][0];fx.append((f'{key}{fr}',f'images/powers/{im}.png',b[:4],b[4:],.7))
for file in['fireball','icicle','arrows']:
    A,_=parse(F+'animations/powers/'+file+'.txt');A=A.get('power') or list(A.values())[0]
    # 오른쪽(4)으로 날아가는 그림만 쓰고 게임에서 돌린다
    for fr in range(A['n']):
        b=A['f'][(fr,4)][0];fx.append((f'{file}{fr}',f'images/powers/{file}.png',b[:4],[b[2]//2,b[3]//2],.7))
for l in ['coins5','coins25','coins100','hp_potion','leather_armor','steel_armor','clothes','boots','ring','longbow','shortbow','greatbow','slingshot','gem']:
    A,_=parse(F+f'animations/loot/{l}.txt');A=list(A.values())[0];b=A['f'][(A['n']-1,0)][0];fx.append((l,f'images/loot/{l}.png',b[:4],b[4:],S))
at['fx']=pack1('fx',fx,90)
its,fm=at.pop('_fl');pos,Hh=shelf(its);O=Image.open(OUT+'fx.webp').convert('RGBA');P=Image.new('RGBA',(2040,O.height+Hh));P.paste(O,(0,0))
for k_,i_ in its:P.paste(i_,(pos[k_][0],pos[k_][1]+O.height));fm[k_][0],fm[k_][1]=pos[k_][0],pos[k_][1]+O.height
at['fx'].update(fm);P.save(OUT+'fx.webp',quality=90,method=5)
at['npcm']={}
for n,f in [('trader','wandering_trader'),('smith','guild_man'),('knight','knight')]:
    at['n_'+n]=pack('n_'+n,N+f+'.txt',['stance'])
I=Image.open(F+'images/icons/icons.png').convert('RGBA');
from PIL import ImageDraw,ImageFilter
for n in range(64,256): # 아이템 그림의 검은 바탕을 지워 등급 색이 비치게
    x,y=n%8*64,n//8*64;c=I.crop((x,y,x+64,y+64))
    if not c.getbbox():continue
    g=c.convert('RGB');M_=Image.new('L',(66,66),0);a=np.array(g).max(-1);b=Image.fromarray(((a<16)*255).astype('uint8'));M_.paste(255,(0,0,66,66));M_.paste(b,(1,1));ImageDraw.floodfill(M_,(0,0),128);m=(np.array(M_)[1:65,1:65]==128)|((a<20) if 198<=n<216 or n in(113,114,115) else False)
    al=Image.fromarray(((~m)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7));c.putalpha(Image.fromarray(np.minimum(np.array(al),np.array(c)[...,3])));I.paste(c,(x,y))
I.save(OUT+'icons.webp',quality=90)
json.dump(at,open(OUT+'atlas.json','w'),separators=(',',':'))
print(os.path.getsize(OUT+'atlas.json')//1024,'KB json')
