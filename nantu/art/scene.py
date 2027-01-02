# 싸움터 바닥과 장승, 바위, 석등. mkdir st; python3 art/scene.py ground|rock|post|lamp
import bpy,math,random,sys
from mathutils import Vector,Matrix,noise
what=sys.argv[1];random.seed(5);R=random.uniform;pi=math.pi;T=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def hx(h):
    f=lambda c:(c/255/12.92) if c/255<=.04045 else ((c/255+.055)/1.055)**2.4
    return tuple(f(h>>s&255) for s in(16,8,0))
def mx(a,b,t):t=min(1,max(0,t));return tuple(x+(y-x)*t for x,y in zip(hx(a),hx(b)))
V=[];F=[];C=[]
def add(vs,fs,cs):
    n=len(V);V.extend(vs);F.extend([[i+n for i in f] for f in fs]);C.extend(cs if isinstance(cs,list) else [cs]*len(vs))
def slab(poly,z0,z1,col,bev=.05):
    n=len(poly);c=Vector((sum(p[0] for p in poly)/n,sum(p[1] for p in poly)/n));vs=[];rs=[(0,z0),(0,z1-bev),(bev*.35,z1-bev*.3),(bev,z1)]
    for s,z in rs:
        for p in poly:d=c-Vector(p);L=d.length;q=Vector(p)+d/L*s;vs.append((q.x,q.y,z+R(-.006,.006)))
    fs=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(3) for j in range(n)]+[[3*n+j for j in range(n)]];add(vs,fs,[col]*(3*n)+[tuple(x*1.06 for x in col)]*n)
def lathe(pr,col,at=(0,0,0),n=18,sx=1,sy=1):
    vs=[];fs=[];cs=[]
    for i,(r,z) in enumerate(pr):
        for j in range(n):a=T*j/n;vs.append((at[0]+math.sin(a)*r*sx,at[1]-math.cos(a)*r*sy,at[2]+z));cs.append(col(i,a,z) if callable(col) else hx(col))
    for i in range(len(pr)-1):
        for j in range(n):fs.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    fs.append([(len(pr)-1)*n+j for j in range(n)]);add(vs,fs,cs)
def blob(at,r,col,s=(1,1,1),k=.25,n=14,m=9):
    vs=[];fs=[];cs=[];o=Vector((R(0,99),R(0,99),0))
    for i in range(m+1):
        for j in range(n):
            a=T*j/n;b=pi*i/m;d=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b)));q=r*(1+k*noise.noise(d*1.7+o)*1.6);p=Vector((d.x*q*s[0]+at[0],d.y*q*s[1]+at[1],d.z*q*s[2]+at[2]));vs.append(tuple(p));cs.append(col(d,p) if callable(col) else hx(col))
    for i in range(m):
        for j in range(n):fs.append([i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n])
    add(vs,fs,cs)
def tuft(x,y,s,c0,c1):
    for k in range(random.randint(4,7)):
        a=R(0,T);l=s*R(.7,1.3);w=s*.13;dx=math.cos(a)*l*.45;dy=math.sin(a)*l*.45;px=-math.sin(a)*w;py=math.cos(a)*w;h=l*.85
        add([(x+px,y+py,0),(x-px,y-py,0),(x+dx*.5-px*.8,y+dy*.5-py*.8,h*.65),(x+dx*.5+px*.8,y+dy*.5+py*.8,h*.65),(x+dx,y+dy,h)],[[0,1,2,3],[3,2,4]],[hx(c0)]*2+[mx(c0,c1,.6)]*2+[hx(c1)])
def size(x,y):a=math.atan2(-y,x*.8);return (1+.07*math.sin(3*a+.6)+.045*math.sin(5*a+1.3))*11-math.hypot(x*.8,y*1.12)
if what=='ground':
    N=150;W,H=17,12.5;vs=[];cs=[]
    for i in range(N+1):
        for j in range(N+1):
            x=-W+2*W*i/N;y=-H+2*H*j/N;p=Vector((x,y,0));n=noise.noise(p*.35)+.5*noise.noise(p*.9+Vector((9,3,0)));r=math.hypot(x,y)
            c=mx(0x6fae3e,0x8fca4c,.5+n*.9);path=abs(noise.noise(p*.16+Vector((4,1,0))))*3+.25*noise.noise(p*1.5);c=tuple(a+(b-a)*min(1,max(0,(.42-path)*5)) for a,b in zip(c,hx(0xd9b06c)))
            e=size(x,y);c=tuple(a+(b-a)*min(1,max(0,(1.1+.5*n-e)*1.2)) for a,b in zip(c,hx(0xa9744a)));vs.append((x,y,.07*n if r>5.6 else -.09));cs.append(c if r>5.2 else mx(0x7c5a40,0x94704c,.5+n))
    add(vs,[[i*(N+1)+j,(i+1)*(N+1)+j,(i+1)*(N+1)+j+1,i*(N+1)+j+1] for i in range(N) for j in range(N)],cs)
    PAL=[0xd8c7a4,0xcbb48c,0xe3d6b8,0xc4aa86]
    def ring(r0,r1,n,off,pal,z=.07,gap=.045):
        for j in range(n):
            if r1>5.2 and random.random()<.1:continue
            a0=T*(j+off)/n+gap/r1/2;a1=T*(j+1+off)/n-gap/r1/2;P=[]
            for k in range(5):a=a0+(a1-a0)*k/4;P.append((math.cos(a)*(r1-gap/2),math.sin(a)*(r1-gap/2)))
            for k in range(4,-1,-1):a=a0+(a1-a0)*k/4;P.append((math.cos(a)*(r0+gap/2),math.sin(a)*(r0+gap/2)))
            c=hx(random.choice(pal));q=R(.88,1.08);slab(P,-.2,z+R(-.025,.03),tuple(x*q for x in c),.06)
    # 가운데 삼태극
    for k,c in enumerate((0xd8402a,0x2f6fb4,0xf0b62e)):
        P=[];b=T*k/3
        for i in range(13):a=b+T/3*i/12;P.append((math.cos(a)*1.5,math.sin(a)*1.5))
        def sw(b0):return [(.75*math.cos(b0)+.75*math.cos(b0+pi*(1-i/10)*-1+pi*0)*1,.75*math.sin(b0)+.75*math.sin(b0+pi*(1-i/10)*-1)) for i in range(11)]
        e=b+T/3;q=[(.75*math.cos(e)+.75*math.cos(e-pi*i/10),.75*math.sin(e)+.75*math.sin(e-pi*i/10)) for i in range(1,11)];w=[(.75*math.cos(b)+.75*math.cos(b-pi*(10-i)/10),.75*math.sin(b)+.75*math.sin(b-pi*(10-i)/10)) for i in range(1,10)];P+=q+w
        n=len(P);add([(x,y,.1) for x,y in P],[list(range(n))],[hx(c)]*n)
    ring(1.52,1.85,24,0,[0x4a3440,0x573c48],.13);ring(1.88,2.75,14,.3,PAL);ring(2.78,3.65,19,.1,PAL)
    ring(3.68,3.98,40,0,[0xc8503a,0xb7452f,0x3c7f8c],.1);ring(4.0,4.85,25,.5,PAL);ring(4.88,5.55,30,.2,PAL+[0xb0a07c]);
    for i in range(2600):
        x=R(-15.6,15.6);y=R(-11.4,11.4);r=math.hypot(x,y)
        if size(x,y)<.35 or r<5.45+R(0,.5):continue
        if abs(noise.noise(Vector((x,y,0))*.16+Vector((4,1,0))))*3<.4:
            if random.random()<.25:blob((x,y,.03),R(.05,.13),random.choice([0xcbbba0,0xa9967e,0xe0d2b6]),(1,1,.6),.3,7,5)
            continue
        if noise.noise(Vector((x,y,5))*.7)>-.15:tuft(x,y,R(.16,.3),0x4f8f34,random.choice([0xa4d95a,0xb9e36a,0x8ecb4e]))
    for i in range(70):
        x=R(-14,14);y=R(-10,10)
        if size(x,y)<.8 or math.hypot(x,y)<6:continue
        c=random.choice([0xffffff,0xffd54a,0xff8fa8])
        for k in range(R(2,5).__int__()):
            X=x+R(-.3,.3);Y=y+R(-.3,.3)
            for q in range(5):a=q*T/5;blob((X+math.cos(a)*.055,Y+math.sin(a)*.055,.17),.04,c,(1,1,.5),0,6,4)
            blob((X,Y,.19),.03,0xffb01e,(1,1,.6),0,6,4)
elif what=='rock':
    def rc(d,p):return mx(0x5e5a72,0xb9b2c4,.35+.6*d.z+.25*noise.noise(p*3)) if d.z<.62+.25*noise.noise(p*2.2) else mx(0x5f9a3a,0xa5d858,.5+noise.noise(p*4))
    blob((0,0,.42),.66,rc,(1,.95,1.05),.3,26,16);blob((.52,-.3,.18),.3,rc,(1,1,.9),.3,18,11);blob((-.5,-.32,.13),.22,rc,(1,1,.9),.3,16,10)
    for i in range(16):a=R(0,T);tuft(math.cos(a)*.75,math.sin(a)*.6,.24,0x4f8f34,0xa4d95a)
elif what=='post': # 장승
    wd=lambda i,a,z:mx(0x7a4526,0xb8763e,.5+.45*math.sin(a*7+z*3)+.2*math.sin(z*17))
    lathe([(.3,0),(.33,.1),(.31,.5),(.34,.9),(.38,1.2),(.4,1.6),(.37,1.95),(.3,2.1)],wd,sy=.85,n=28)
    lathe([(.44,2.02),(.47,2.06),(.45,2.13),(.28,2.18),(.27,2.42),(.22,2.5)],0x3a2a38,n=22)
    for s in(-1,1):
        blob((s*.15,-.3,1.66),.12,0xfff4dc,(1,.6,1),0);blob((s*.145,-.375,1.65),.06,0x1c0a12,(1,.5,1),0);lathe([(.03,0),(.05,.05),(.02,.1)],0xfff4dc,(s*.1,-.35,1.14),8)
        for k in range(5):blob((s*(.06+k*.055),-.33+.012*k,1.83+.02*k),.05,0x2a1a22,(1.1,.7,.7),0,8,6)
    blob((0,-.38,1.47),.11,0xb55a34,(.9,.9,1.3),0);blob((0,-.3,1.2),.19,0x8a1f1a,(1.15,.55,.45),0)
    for z,c in((.28,0xd8402a),(.36,0x2f6fb4),(.44,0xf0b62e)):lathe([(.33,z),(.355,z+.015),(.355,z+.05),(.33,z+.065)],c,sy=.87,n=24)
    for i in range(10):a=R(0,T);tuft(math.cos(a)*.45,math.sin(a)*.4,.24,0x4f8f34,0xa4d95a)
elif what=='lamp': # 석등
    st=lambda i,a,z:mx(0x7d7888,0xcfc8d2,.45+.12*math.sin(a*5+z*9)+.1*z)
    lathe([(.55,0),(.57,.12),(.45,.2),(.25,.28),(.2,.4),(.19,.95),(.28,1.05),(.45,1.14),(.46,1.24)],st,n=8)
    lathe([(.27,1.24),(.27,1.66)],lambda i,a,z:(3.2,1.7,.5),n=8)
    for k in range(8):a=T*(k)/8;lathe([(.05,1.22),(.05,1.7)],st,(math.sin(a)*.28,-math.cos(a)*.28,0),6)
    lathe([(.62,1.64),(.64,1.7),(.4,1.86),(.16,2.0),(.1,2.06),(.15,2.14),(.1,2.25),(.01,2.33)],st,n=8)
    for i in range(10):a=R(0,T);tuft(math.cos(a)*.62,math.sin(a)*.55,.22,0x4f8f34,0xa4d95a)
me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);me.update();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=.7)
ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');ca.data.foreach_set('color',[q for c in C for q in(*c[:3],1)])
mt=bpy.data.materials.new('g');mt.use_nodes=True;nt=mt.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Color';b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.75;nt.links.new(at.outputs[0],b.inputs['Base Color'])
if what=='lamp':nt.links.new(at.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.12
me.materials.append(mt);sc.collection.objects.link(bpy.data.objects.new('m',me))
g=what=='ground';PPU=64 if g else 60;RES=(31*64,15*64) if g else (200,240);ORT=max(RES)/PPU;CZ=0 if g else 1.0
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=ORT
el=math.radians(38);cam.location=(0,-20*math.cos(el),CZ+20*math.sin(el));cam.rotation_euler=(math.pi/2-el,0,0)
def sun(rot,e,c,ang=.25):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=ang;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;sc.collection.objects.link(o)
sun((math.radians(38),math.radians(-32),0),3.3,(1,.93,.8));sun((math.radians(-62),math.radians(28),0),3.2,(.55,.75,1),.1)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.58,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
sc.render.threads_mode='FIXED';sc.render.threads=2;sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.film_transparent=True;sc.render.use_persistent_data=True;sc.view_settings.view_transform='Standard'
sc.render.resolution_x,sc.render.resolution_y=RES;sc.render.image_settings.color_mode='RGBA'


sc.render.filepath=f'st/{what}.png';bpy.ops.render.render(write_still=True)
