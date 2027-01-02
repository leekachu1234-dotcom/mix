# 캐릭터에 붙이는 옷과 도구, 틈새 그늘을 Blender로 만든다.  실행: pip install bpy; python3 nantu/art/make.py
# 좌표는 게임과 같다: x 옆, y 위, z 앞(얼굴 쪽). 조각 이름은 "인물__뼈"
import bpy,math,random,struct,json,pathlib
from mathutils import Vector,Matrix,Quaternion,noise
from mathutils.bvhtree import BVHTree
M=pathlib.Path(__file__).parent.parent/'model';random.seed(7);R=random.uniform;pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
def hx(h):
    f=lambda c:(c/255/12.92) if c/255<=.04045 else ((c/255+.055)/1.055)**2.4
    return tuple(f(h>>s&255) for s in(16,8,0))
def W(p):return Vector((p[0],-p[2],p[1]))
class Part:
    def __init__(s):s.v=[];s.f=[];s.c=[]
    def add(s,vs,fs,col):
        n=len(s.v);s.v+=vs;s.f+=[[i+n for i in f] for f in fs];s.c+=[col(Vector(v)) if callable(col) else hx(col) for v in vs]
cur=None
def on(k,b):
    global cur;cur=parts.setdefault(k+'__'+b,Part())
# 단면을 길을 따라 이어 붙인 관: 뿔, 머리카락, 끈, 고리가 모두 이것이다
def tube(pts,rad,col,n=8,flat=1,closed=False,cap=True,twist=0):
    pts=[Vector(p) for p in pts];vs=[];fs=[];N=len(pts);up=None
    for i,p in enumerate(pts):
        a=pts[i-1] if i or closed else p;b=pts[(i+1)%N] if i<N-1 or closed else p;t=(b-a).normalized()
        if up is None:up=t.orthogonal().normalized()
        up=(up-t*up.dot(t)).normalized();s=t.cross(up);r=rad(i/(N-1)) if callable(rad) else rad
        for j in range(n):
            q=2*pi*j/n+twist;vs.append(tuple(p+up*math.cos(q)*r+s*math.sin(q)*r*flat))
    for i in range(N if closed else N-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;c=(i+1)%N*n;fs.append([a,b,c+(j+1)%n,c+j])
    if cap and not closed:fs+=[list(range(n))[::-1],[(N-1)*n+j for j in range(n)]]
    cur.add(vs,fs,col)
def lathe(prof,col,n=20,at=(0,0,0),sz=1,wob=None,rot=None):  # (반지름,높이) 윤곽을 돌려 깎는다
    vs=[];fs=[]
    for i,(r,y) in enumerate(prof):
        for j in range(n):
            a=2*pi*j/n;q=Vector((math.sin(a)*r,y,math.cos(a)*r*sz))
            if wob:q=Vector(wob(q,i,a))
            if rot:q=rot@q
            vs.append(tuple(q+Vector(at)))
    for i in range(len(prof)-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;fs.append([a,b,b+n,a+n])
    if prof[0][0]>1e-4:fs.append(list(range(n))[::-1])
    if prof[-1][0]>1e-4:fs.append([(len(prof)-1)*n+j for j in range(n)])
    cur.add(vs,fs,col)
def ball(at,r,col,s=(1,1,1),n=12,m=8):lathe([(math.sin(pi*i/m)*r+.0002,-math.cos(pi*i/m)*r) for i in range(m+1)],col,n,at,1,lambda q,i,a:(q.x*s[0],q.y*s[1],q.z*s[2]))
def look(d):return Vector((0,1,0)).rotation_difference(Vector(d).normalized()).to_matrix()
def stud(at,d,r,col):lathe([(r,0),(r*.9,r*.5),(r*.45,r*.85),(.0002,r)],col,8,at,1,None,look(d))
def box(at,s,col,rot=None,bev=.02):
    a,b,c=s;prof=[];vs=[];fs=[]
    for y,k in((-b,1),(-b+bev,0),(b-bev,0),(b,1)):
        for X,Z in((-1,-1),(1,-1),(1,1),(-1,1)):
            for q in((X*(a-bev*k),y,Z*(c-bev*k-bev)),(X*(a-bev*k-bev),y,Z*(c-bev*k))) if X*Z>0 else ((X*(a-bev*k-bev),y,Z*(c-bev*k)),(X*(a-bev*k),y,Z*(c-bev*k-bev))):
                q=Vector(q);q=rot@q if rot else q;vs.append(tuple(q+Vector(at)))
    n=8
    for i in range(3):
        for j in range(n):a_=i*n+j;b_=i*n+(j+1)%n;fs.append([a_,b_,b_+n,a_+n])
    fs+=[list(range(n))[::-1],[3*n+j for j in range(n)]];cur.add(vs,fs,col)
def arc(c,rx,rz,a0,a1,n,y=lambda t:0):return [(c[0]+math.sin(mixf(a0,a1,i/n))*rx,c[1]+y(i/n),c[2]+math.cos(mixf(a0,a1,i/n))*rz) for i in range(n+1)]
def mixf(a,b,t):return a+(b-a)*t
def mixc(a,b,t):return tuple(mixf(x,y,min(1,max(0,t))) for x,y in zip(hx(a),hx(b)))
def horn(at,path,r,c0,c1,rings=7,n=10):  # 마디가 있는 뿔
    P=[Vector(at)+Vector(p) for p in path];L=[]
    for i in range(37):
        t=i/36*(len(P)-1);k=min(int(t),len(P)-2);u=t-k;a=P[max(k-1,0)];b=P[k];c=P[k+1];d=P[min(k+2,len(P)-1)]
        L.append(tuple(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)))
    o=Vector(at);far=(P[-1]-o).length;tube(L,lambda t:r*(1-t)**.75*(1+.13*max(0,math.sin(t*rings*2*pi))*(1-t))+.006,lambda v:mixc(c0,c1,(v-o).length/far),n)
def lock(root,tip,bend,r,c0,c1,n=6):  # 머리카락 한 뭉치
    a,b=Vector(root),Vector(tip);m=(a+b)/2+Vector(bend);L=[tuple(a*(1-t)**2+m*2*t*(1-t)+b*t*t) for t in[i/8 for i in range(9)]]
    tube(L,lambda t:r*(math.sin(min(1,t*2.2+.35)*pi/2)*(1-t**1.7))+.003,lambda v:mixc(c0,c1,(Vector(v)-a).length/(b-a).length),n,.55)

def flap(a0,a1,y0,y1,r,c,sz=.95,nail=1):
    vs=[];fs=[]
    for iy in range(6):
        for ix in range(9):a=mixf(a0,a1,ix/8);t=iy/5;q=r+.11*t;vs.append((math.sin(a)*q,mixf(y0,y1,t)+.05*t*abs(ix/8-.5),math.cos(a)*q*sz))
    for iy in range(5):
        for ix in range(8):q=iy*9+ix;fs.append([q,q+9,q+10,q+1])
    m=len(vs);k=len(fs);vs+=[(x*.93,y,z*.93) for x,y,z in vs];fs+=[[i+m for i in f][::-1] for f in fs[:k]]
    rim=[*range(9),*[9*i+8 for i in range(1,6)],*[45+i for i in range(7,-1,-1)],*[9*i for i in range(4,0,-1)]]
    for i in range(len(rim)):a,b=rim[i],rim[(i+1)%len(rim)];fs.append([a,b,b+m,a+m])
    cur.add(vs,fs,c)
    for iy in(1,2.6,4.2) if nail else():
        for ix in(1.3,4,6.7):a=mixf(a0,a1,ix/8);t=iy/5;q=r+.11*t+.005;stud((math.sin(a)*q,mixf(y0,y1,t),math.cos(a)*q*sz),(math.sin(a),0,math.cos(a)),.032,0xffc93a)
# ---------- 도깨비 ----------
on('dokkaebi','head')
for s in(-1,1):
    horn((s*.25,2.02,.12),[(0,0,0),(s*.13,.2,.05),(s*.19,.42,.0),(s*.1,.66,-.1)],.135,0xa8683a,0xfff3cf)
    lathe([(.17,-.05),(.19,0),(.17,.05),(.13,.06)],0xd9541e,12,(s*.25,2.03,.12),1,None,look((s*.4,1,.1)))
    for i in range(6):lock((s*(.07+i*.055),1.735+.02*math.sin(i*1.1),.55-.018*i),(s*(.17+i*.085),1.83+.03*i,.63-.05*i),(0,.03,.03),.07,0xc23c10,0xff8a2e)   # 눈썹
    tube([(s*.17,1.39,.57),(s*.185,1.46,.62),(s*.18,1.55,.62)],lambda t:.05*(1-t)**.7+.004,0xfff6dc,8)   # 송곳니
    tube([(s*(.56+.0*math.cos(a)),1.42+.1*math.cos(a),.02+.1*math.sin(a)) for a in[2*pi*i/14 for i in range(14)]],.024,0xffc93a,6,1,True)  # 귀고리
    ball((s*.075,1.56,.63),.06,0x1a9482,(1,.8,1))
ball((0,1.6,.63),.115,0x25ad9a,(1.05,.9,1))
for i in range(30):  # 불꽃 같은 머리
    a=i/30*2*pi;q=i%3;y=1.98+.07*q
    if math.cos(a)>.72:continue
    lock((math.sin(a)*.43,y-.12,math.cos(a)*.38-.03),(math.sin(a)*(.66+.07*q)+R(-.05,.05),y+R(.12,.34),math.cos(a)*.6-.24),(math.sin(a)*.12,.05,math.cos(a)*.1),.125,0xb9330e,0xffa733)
for i in range(7):lock((R(-.1,.1),2.1,.12-i*.085),(R(-.12,.12),2.55-.03*i,-.02-i*.13),(0,.06,.08),.12,0xd04512,0xffc04a)
for i in range(11):  # 수염 결
    x=(i-5)/5;lock((x*.4,1.33-.02*abs(x),.53-.2*x*x),(x*.44,1.05+.12*abs(x),.6-.24*x*x),(0,-.02,.07),.085,0xc23c10,0xff9a3a)
on('dokkaebi','chest')
for i in range(15):  # 굵은 염주
    a=i/15*2*pi;ball((math.sin(a)*.34,1.16-.12*math.cos(a)-.02,math.cos(a)*.33+.08),.062,0x8c2a1a if i%5 else 0xffc93a,n=10,m=6)
def tiger(v):
    s=math.sin(v.y*26+4*math.sin(math.atan2(v.x,v.z)*5)+noise.noise(Vector(v)*7)*3.4);return hx(0x3a1a14) if s>.5 else mixc(0xf7e2b0,0xf2992c,(v.y-.25)*4)
on('dokkaebi','hips')
n=11
for j in range(n):  # 호피 치마 자락
    a0=(j-.1)/n*2*pi;a1=(j+1.1)/n*2*pi;vs=[];fs=[];tip=.26+R(-.04,.05)
    for iy in range(23):
        t=iy/22
        for ix in range(13):
            u=ix/12;a=mixf(a0,a1,u);w=.43+.16*t+.014*(j%2);e=(1-abs(u-.5)*2);y=.62-(.62-tip)*t*(.66+.34*e**.7);vs.append((math.sin(a)*w,y,math.cos(a)*w*.9))
    for iy in range(22):
        for ix in range(12):q=iy*13+ix;fs+=[[q,q+13,q+14,q+1]]
    m=len(vs);vs+=[(x*.95,y,z*.95) for x,y,z in vs];fs+=[[i+m for i in f][::-1] for f in fs[:264]];cur.add(vs,fs,tiger)
tube([(math.sin(a)*.475,.64,math.cos(a)*.43) for a in[2*pi*i/24 for i in range(24)]],.055,0xf4ead2,8,.8,True)
for s in(-1,1):lock((s*.03,.64,.45),(s*.17,.36,.6),(s*.08,.08,.08),.07,0xfff6dc,0xd8c7a0)
ball((0,.64,.47),.075,0xfff6dc)
# 방망이(손 뼈 기준이 아니라 자루가 +y인 제자리 좌표)
on('club','-');wood=lambda v:mixc(0x6b3418,0xb8702f,.5+.5*math.sin(v[1]*5+noise.noise(Vector((v[0]*9,v[1]*1.6,v[2]*9)))*7))
lathe([(.0002,-.3),(.07,-.29),(.085,-.24),(.06,-.19),(.065,.14),(.085,.2),(.13,.5),(.185,.85),(.215,1.08),(.2,1.22),(.13,1.31),(.0002,1.34)],wood,14,wob=lambda q,i,a:(q.x*(1+.06*math.sin(a*3+i)),q.y,q.z*(1+.06*math.cos(a*2+i))))
for y in range(7):tube([(math.sin(a)*.078,-.15+y*.045+.01*math.sin(a),math.cos(a)*.078) for a in[2*pi*i/10 for i in range(10)]],.022,0xc8342a,5,1,True)
for y,r in((.24,.115),(.58,.16)):lathe([(r,y),(r+.022,y+.01),(r+.022,y+.06),(r,y+.07)],0xffc93a,14)
for k in range(20):
    a=k*2.4;y=.74+(k%5)*.115;r=.17+.05*min(1,(y-.74)*2.4);lathe([(.05,0),(.04,.03),(.0002,.13)],0xffd34d,6,(math.sin(a)*r,y,math.cos(a)*r),1,None,look((math.sin(a),.1,math.cos(a))))
# ---------- 달그락: 흰 머리띠, 새끼줄, 해진 베옷 ----------
on('minion','head')
band=[(math.sin(a)*.535,1.83+.05*math.cos(a),math.cos(a)*.515+.0) for a in[2*pi*i/26 for i in range(26)]]
tube(band,.06,0xf3ead6,8,.45,True);
for s in(-1,1):lock((s*.03,1.8,-.52),(s*.3,1.55-.1*s,-.86),(s*.05,.2,-.1),.11,0xf3ead6,0xc9b48c)
ball((0,1.8,-.54),.085,0xe6dabf)
on('minion','hips')
for k in(0,pi):tube([(math.sin(a)*.4+.02*math.cos(a*14+k),.63+.024*math.sin(a*14+k),math.cos(a)*.37) for a in[2*pi*i/56 for i in range(56)]],.03,0xd9ac5c,5,1,True)
for j in range(7):a=(j-3)*.42;flap(a-.24,a+.24,.63,.33+R(-.07,.07),.39,lambda v:mixc(0x9c7f55,0xeadcbc,(v[1]-.25)*3),.92,0)
# ---------- 샛바람: 긴 목도리, 까마귀 깃, 표창 ----------
on('rogue','chest')
for k in range(3):tube([(math.sin(a)*(.35+.03*k),1.1+.055*k+.03*math.sin(a*3+k),math.cos(a)*(.33+.03*k)+.03) for a in[2*pi*i/22 for i in range(22)]],.068,[0xe8402a,0xc92a1c,0xf0563a][k],7,.9,True)
for s,l in((-1,1.2),(1,.9)):lock((s*.1,1.17,-.33),(s*.34,1.17-l*.42,-.5-l*.55),(0,.22,-.16),.16,0xe8402a,0x7d120f)
for i in range(3):
    c=Vector((-.2+.17*i,.86-.06*i,.43));box(c,(.028,.1,.014),0xd7dde2,bev=.01);box(c-Vector((0,.1,0)),(.05,.018,.022),0xffc93a,bev=.006)
on('rogue','head')
for i in range(5):lock((.36,1.95-.04*i,-.12-.06*i),(.62+.04*i,2.42-.2*i,-.3-.12*i),(.1,.05,0),.085,0x241522,0x6a4358)
# ---------- 쇠고집: 조선 투구 ----------
on('warrior','head');iron=lambda v:mixc(0x33363f,0x757c88,(v[1]-1.7)*1.5)
lathe([(.6,1.76),(.625,1.8),(.6,1.86),(.585,2.0),(.5,2.2),(.33,2.36),(.12,2.45),(.0002,2.47)],iron,20,sz=.97)
tube([(math.sin(a)*.615,1.82,math.cos(a)*.6) for a in[2*pi*i/24 for i in range(24)]],.038,0xffc23c,6,1,True)
for k in range(4):a=k*pi/2+pi/4;tube([(math.sin(a)*r,y,math.cos(a)*r) for r,y in((.61,1.86),(.53,2.2),(.35,2.375),(.1,2.475))],.032,0xffc23c,6)
box((0,1.8,.68),(.26,.022,.14),0x2c2f37);lathe([(.1,2.44),(.13,2.5),(.05,2.56),(.035,2.72),(.07,2.75),(.035,2.79)],0xffc23c,10)
for s in(-1,0,1):tube([(0,2.78,0),(s*.11,2.84,0),(s*.12,2.98+.07*(s==0),0)],lambda t:.03*(1-t)+.006,0xffe08a,6)
for i in range(16):a=i/16*2*pi;lock((math.sin(a)*.05,2.66,math.cos(a)*.05),(math.sin(a)*.26,2.38,math.cos(a)*.26),(math.sin(a)*.12,.2,math.cos(a)*.12),.05,0xd8281c,0x8a100e)
for s in(-1,1):flap(s*.85,s*1.9,1.76,1.27,.585,0x9c1f1c)
flap(2.25,2*pi-2.25,1.76,1.2,.585,0x9c1f1c)
on('warrior','chest')
for s in(-1,1):
    for k in range(3):
        c=(s*(.47+.055*k),1.14-.085*k,0);lathe([(.19-.0*k,-.03),(.235,0),(.2,.055),(.1,.1),(.0002,.115)],[0x757c88,0x5a606c,0x454a55][k],12,c,1.15,None,look((s*.75,1,0)));stud((c[0]+s*.1,c[1]+.09,0),(s*.7,1,0),.04,0xffc93a)
on('warrior','hips')
for j in range(6):a=j/6*2*pi+pi/6;flap(a-.44,a+.44,.62,.3,.43,0x9c1f1c,.9)
# ---------- 붉은 삿갓 ----------
on('mage','head');weave=lambda v:mixc(0x7d1216,0xe0402a,.5+.5*math.sin(math.hypot(v[0],v[2])*52)*math.cos(math.atan2(v[0],v[2])*24))
lathe([(.0002,2.52),(.1,2.49),(.34,2.32),(.66,2.08),(.98,1.84),(1.0,1.8),(.95,1.8),(.62,2.0),(.3,2.2),(.0002,2.36)][::-1],weave,40)
tube([(math.sin(a)*.995,1.82,math.cos(a)*.995) for a in[2*pi*i/40 for i in range(40)]],.026,0xffc23c,6,1,True)
for k in range(12):a=k/12*2*pi;tube([(math.sin(a)*r,y,math.cos(a)*r) for r,y in((.08,2.51),(.35,2.33),(.66,2.1),(.98,1.845))],.013,0x6a0f12,5)
ball((0,2.55,0),.075,0xffc93a)
for k,a in enumerate((-1.25,-.72,.78,1.3,2.3,3.5,4.2)):  # 부적
    c=Vector((math.sin(a)*.93,1.58-.03*(k%2),math.cos(a)*.93));rot=Matrix.Rotation(a,3,'Y');box(c,(.095,.2,.008),0xffd45a,rot,.004)
    for y in(.11,.02,-.08):box(c+rot@Vector((0,y,.012)),(.055-.02*(y==.02),.018,.004),0xc4201a,rot,.002)
    box(c+rot@Vector((0,0,.012)),(.014,.15,.004),0xc4201a,rot,.002)
for s in(-1,1):
    for i in range(9):ball((s*(.5-.03*i),1.8-.085*i,.3+.035*i),.036,0x3b1a2c if i%3 else 0xffc93a,n=8,m=5)
# ---------- 강철 나리: 귀면 탈과 사슴뿔 ----------
on('knight','head');steel=lambda v:mixc(0x22252e,0x5b6372,(v[1]-1.15)*1.1)
def mask(q,i,a):
    z=q.z
    return (q.x,q.y,.5+z)
vs=[];fs=[];nx,ny=18,18
for iy in range(ny+1):
    for ix in range(nx+1):
        u=ix/nx*2-1;v=iy/ny*2-1;x=u*.6*(1-.3*max(0,-v)**2);y=1.62+v*.46;z=.74-.62*abs(u)**3-.06*v*v
        z+=.2*math.exp(-((u/.2)**2+((v+.02)/.25)**2))                                   # 코
        for s in(-1,1):z+=.14*math.exp(-(((u-s*.42)/.3)**2+((v-.52-.22*abs(u))/.13)**2))-.2*math.exp(-(((u-s*.4)/.19)**2+((v-.2)/.13)**2))+.1*math.exp(-(((u-s*.55)/.2)**2+((v+.2)/.2)**2))
        z-=.16*math.exp(-((u/.45)**4+((v+.55)/.14)**2));z+=.05*math.exp(-((u/.5)**2+((v+.86)/.12)**2));vs.append((x,y,z))
for iy in range(ny):
    for ix in range(nx):q=iy*(nx+1)+ix;fs.append([q,q+1,q+nx+2,q+nx+1])
cur.add(vs,fs,steel)
for s in(-1,1):
    ball((s*.2,1.705,.565),.075,0xff3a1c,(1.15,.75,.6));ball((s*.2,1.705,.605),.03,0xfff0a0,(1,1,.6))
    tube([(s*.17,1.36,.64),(s*.2,1.45,.72),(s*.2,1.56,.72)],lambda t:.042*(1-t)**.7+.004,0xffd76a,8);tube([(s*.08,1.44,.7),(s*.08,1.36,.73)],lambda t:.03*(1-t)+.004,0xffd76a,6)
    tube([(s*.04,1.84,.7),(s*.2,1.87,.73),(s*.36,1.95,.62),(s*.46,2.07,.5)],lambda t:.045*(1-t)+.01,0xffc23c,7)
    horn((s*.3,2.1,.15),[(0,0,0),(s*.2,.22,.02),(s*.32,.5,-.06),(s*.24,.86,-.1)],.09,0x7a4a22,0xffe2a0,9)
    for p,d in(((s*.5,2.32,.17),(s*.22,.16,.14)),((s*.61,2.58,.09),(s*.2,.22,.06)),((s*.6,2.74,.07),(-s*.16,.2,.1))):horn(p,[(0,0,0),tuple(x*.5 for x in d),d],.05,0xa8703a,0xffe9b8,3,7)
lathe([(.0002,-.02),(.1,0),(.085,.045),(.0002,.07)],0xe0361c,10,(0,1.98,.63),1,None,look((0,.3,1)))
on('knight','chest')
for s in(-1,1):
    lathe([(.25,-.05),(.28,0),(.24,.09),(.12,.16),(.0002,.18)],0x3a3f4b,14,(s*.5,1.13,0),1.1,None,look((s*.8,1,0)))
    tube([(s*.5+math.sin(a)*.27*.7,1.13-s*math.sin(a)*.27*.6*1,math.cos(a)*.3) for a in[2*pi*i/18 for i in range(18)]],.026,0xffc23c,6,1,True)
    for d in(-.14,0,.14):lathe([(.04,0),(.0002,.17)],0xffd76a,7,(s*.6,1.25,d),1,None,look((s*.8,1,d*2)))
on('knight','hips')
for j in range(6):a=j/6*2*pi+pi/6;flap(a-.44,a+.44,.62,.3,.46,0x2c3140,.92)

# ---------- 틈새 그늘 ----------
DIR=[]  # 반구로 쏘아 얼마나 막혔는지 잰다
for i in range(56):z=1-(i+.5)/56;r=math.sqrt(1-z*z);a=i*2.39996;DIR.append(Vector((r*math.cos(a),r*math.sin(a),z)))
def ao(trees,p,nm,far=.55):
    q=Vector((0,0,1)).rotation_difference(nm);hit=0;tot=0
    for d in DIR:
        tot+=d.z;w=q@d
        for t in trees:
            h=t.ray_cast(p+nm*.012,w,far)
            if h[0]:hit+=d.z*(1-h[3]/far)**.6;break
    return 1-hit/tot
def clear():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
blob=bytearray();idx={};made=[]
for kind in('dokkaebi','minion','rogue','warrior','mage','knight','club'):
    clear();trees=[];body=[]
    if kind!='club':
        bpy.ops.import_scene.gltf(filepath=str(M/f'{kind}.glb'));bpy.context.view_layer.update()
        skip={'warrior':'Helmet','mage':'Hat'}.get(kind,'zzz')
        for o in bpy.context.scene.objects:
            if o.type!='MESH' or 'Icosphere' in o.name or 'Sword' in o.name:continue
            mw=o.matrix_world;vs=[mw@v.co for v in o.data.vertices];
            if skip in o.name:continue
            t=BVHTree.FromPolygons(vs,[tuple(p.vertices) for p in o.data.polygons]);trees.append(t);body.append((o,vs))
    mine=[]
    for name,p in parts.items():
        k,b=name.split('__')
        if k==kind:vs=[W(v) for v in p.v];mine.append((name,p,vs));trees.append(BVHTree.FromPolygons(vs,p.f))
    for o,vs in body:
        nm=o.matrix_world.to_3x3();a=bytes(int(255*ao(trees,v,(nm@o.data.vertices[i].normal).normalized())) for i,v in enumerate(vs));idx[f'{kind}/{o.name.split(".")[0]}']=[len(blob),len(a)];blob+=a
    for name,p,vs in mine:
        me=bpy.data.meshes.new(name);me.from_pydata(vs,[],p.f);me.update();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=.75)
        ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT')
        for i,v in enumerate(vs):s=ao(trees,v,me.vertices[i].normal);s=.3+.7*s;c=p.c[i];ca.data[i].color=(c[0]*s,c[1]*s*(.9+.1*s),c[2]*s*(.95+.05*s),1)
        made.append(me)
clear()
mat=bpy.data.materials.new('gear');mat.use_nodes=True;nt=mat.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Color';bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');nt.links.new(at.outputs[0],bs.inputs['Base Color'])
for me in made:me.materials.append(mat);bpy.context.scene.collection.objects.link(bpy.data.objects.new(me.name,me));print(me.name,len(me.polygons))
bpy.ops.export_scene.gltf(filepath=str(M/'gear.glb'),export_format='GLB',export_yup=True,export_animations=False)
h=json.dumps(idx,separators=(',',':')).encode();(M/'ao.bin').write_bytes(struct.pack('<I',len(h))+h+blob);print('ao',len(blob))
