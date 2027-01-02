# 인물 그림을 여덟(도깨비는 열여섯) 방향으로 한 장씩 굽는다.
# 필요한 것: pip install bpy, KAYKIT=KayKit-Game-Assets 저장소를 받은 폴더
# python3 art/sheet.py 인물 나갈폴더 방향수 크기 몇번째 몇몫   예) python3 art/sheet.py minion fr 8 52 0 1  (도깨비 16 60, 강철 나리 8 54)
import bpy,math,sys,time,os,pathlib
from mathutils import Vector,Matrix
M=str(pathlib.Path(__file__).parent/'model')+'/';kind=sys.argv[1];out=sys.argv[2];DIRS=int(sys.argv[3]);PPU=float(sys.argv[4]);PART=int(sys.argv[5]);NP=int(sys.argv[6])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def imp(f):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=M+f);return [o for o in bpy.data.objects if o not in a]
K=os.environ['KAYKIT']+'/kaykit-character-pack-skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/Skeleton_Warrior.glb';M_=M;M='';A=imp(K);M=M_;ROOT=K.rsplit('/',1)[0];acts={a.name:a for a in bpy.data.actions};print(len(acts),list(acts)[:5])
for o in A:bpy.data.objects.remove(o)
C=imp(kind+'.glb');arm=next(o for o in C if o.type=='ARMATURE')
bpy.context.view_layer.update()
for o in C:
    if o.type=='MESH' and 'Sword' in o.name:o.scale=[v*1.35 for v in o.scale]
print('rest',arm.data.pose_position,arm.animation_data)
piv=bpy.data.objects.new('p',None);sc.collection.objects.link(piv)
skip={'warrior':'Helmet','mage':'Hat'}.get(kind,'zzz')
for o in C:
    if o.type!='MESH':continue
    if skip in o.name or 'Icosphere' in o.name:o.hide_render=True;continue
    b=o.modifiers.new('b','SUBSURF') if 0 else None
    for p in o.data.polygons:p.use_smooth=True
    w=o.modifiers.new('w','WELD');w.merge_threshold=.002
    bv=o.modifiers.new('bv','BEVEL');bv.width=.018;bv.segments=2;bv.limit_method='ANGLE';bv.angle_limit=.6
G=imp('gear.glb')
for o in G:
    if not o.name.startswith((kind+'__',)) and not(kind=='dokkaebi' and o.name.startswith('club')):o.hide_render=True;continue
    b=o.name.split('__')[1].split('.')[0];bn={'-':'handslot.r'}.get(b,b)
    mw=o.matrix_world.copy()
    if b=='-':pb=arm.data.bones[bn];mw=arm.matrix_world@pb.matrix_local@Matrix.Rotation(math.radians(-90),4,'X')@Matrix.Scale(1.22,4)@mw
    if kind=='mage' and b=='head':mw=Matrix.Translation((0,0,1.9))@Matrix.Scale(.84,4)@Matrix.Translation((0,0,-1.9))@mw
    o.parent=arm;o.matrix_parent_inverse=arm.matrix_world.inverted();o.matrix_world=mw;vg=o.vertex_groups.new(name=bn);vg.add(range(len(o.data.vertices)),1,'REPLACE');m=o.modifiers.new('a','ARMATURE');m.object=arm
def eye(col,p,s,em=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=14,radius=1);o=bpy.context.object;o.scale=s;o.location=(p[0],-p[2],p[1]);bpy.ops.object.shade_smooth();mt=bpy.data.materials.new('e');mt.use_nodes=True;n=mt.node_tree.nodes['Principled BSDF'];n.inputs['Base Color'].default_value=(*col,1);n.inputs['Roughness'].default_value=.3
    if em:n.inputs['Emission Color'].default_value=(*col,1);n.inputs['Emission Strength'].default_value=em
    o.data.materials.append(mt);o.parent=arm;vg=o.vertex_groups.new(name='head');vg.add(range(len(o.data.vertices)),1,'REPLACE');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);m=o.modifiers.new('a','ARMATURE');m.object=arm
if kind=='dokkaebi':
    for s in(-1,1):eye((.95,.95,.9),(s*.235,1.66,.5),(.155,.15,.1));eye((.02,.01,.03),(s*.2,1.655,.585),(.075,.09,.03));eye((1,1,1),(s*.225,1.69,.615),(.025,.028,.01),1)
WP={'rogue':'Skeleton_Blade','warrior':'Skeleton_Axe','mage':'Skeleton_Staff'}
def hold(o,mw):
    pb=arm.data.bones['handslot.r'];o.parent=arm;o.matrix_parent_inverse=arm.matrix_world.inverted();o.matrix_world=arm.matrix_world@pb.matrix_local@Matrix.Rotation(math.radians(-90),4,'X')@Matrix.Scale(1.4,4)@mw;o.hide_render=False
    vg=o.vertex_groups.new(name='handslot.r');vg.add(range(len(o.data.vertices)),1,'REPLACE');m=o.modifiers.new('a','ARMATURE');m.object=arm
if kind in WP:
    for o in imp('weapons.glb'):
        if o.type!='MESH':continue
        if o.name.startswith(WP[kind]):
            bpy.context.view_layer.update();hold(o,o.matrix_world.copy())
        else:o.hide_render=True
if kind=='minion':
    bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.055,radius2=.13,depth=1.35,location=(0,0,.55));o=bpy.context.object;bpy.ops.object.transform_apply(location=True);bpy.ops.object.shade_smooth();mt=bpy.data.materials.new('w');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.32,.13,.045,1);o.data.materials.append(mt);hold(o,Matrix())
for m in bpy.data.materials:
    if m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':n.inputs['Roughness'].default_value=.62;n.inputs['Metallic'].default_value=0
print([b.name for b in arm.data.bones][:40])
e=bpy.data.objects.new('tilt',None);sc.collection.objects.link(e);e.rotation_euler=(math.radians(-24),0,0)
c=arm.pose.bones['head'].constraints.new('COPY_ROTATION');c.target=e;c.mix_mode='OFFSET';c.target_space='LOCAL';c.owner_space='LOCAL'
def act(n):
    ad=arm.animation_data_create();ad.action=acts[n]
    for s in ad.action.slots:
        if s.target_id_type=='OBJECT':ad.action_slot=s
    for tr in ad.nla_tracks:tr.mute=True
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=4.2
el=math.radians(38);cam.location=(0,-20*math.cos(el),1.05+20*math.sin(el));cam.rotation_euler=(math.pi/2-el,0,0)
def sun(rot,e,c,ang=.25):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=ang;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;sc.collection.objects.link(o)
sun((math.radians(38),math.radians(-32),0),3.3,(1,.93,.8));sun((math.radians(-62),math.radians(28),0),3.2,(.55,.75,1),.1)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.58,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
sc.render.threads_mode='FIXED';sc.render.threads=1;sc.render.engine='CYCLES';sc.cycles.samples=7;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.film_transparent=True;sc.render.use_persistent_data=True;sc.view_settings.view_transform='Standard'
sc.render.resolution_x=sc.render.resolution_y=int(round(4.2*PPU));sc.render.image_settings.color_mode='RGBA'

A_={'idle':('Idle_Combat',[i*4.26/12 for i in range(12)]),'run':('Running_A',[i*.8/16 for i in range(16)]),'walk':('Walking_A',[i*1.066/10 for i in range(10)]),
'a1':('1H_Melee_Attack_Slice_Diagonal',[.14,.26,.33,.37,.40,.44,.52,.64,.8]),'a2':('1H_Melee_Attack_Slice_Horizontal',[.1,.17,.22,.255,.29,.36,.48,.62]),
'a3':('2H_Melee_Attack_Spin',[.38,.5,.58,.66,.74,.82,.9,.98,1.06,1.14,1.24,1.4,1.6]),'ct':('2H_Melee_Attack_Chop',[.3,.5,.6,.68,.73,.77,.81,.9,1.05,1.25]),'da':('1H_Melee_Attack_Jump_Chop',[.3,.42,.52,.6,.67,.72,.77,.85,1.0,1.2]),
'gd':('Blocking',[.3]),'gh':('Block_Hit',[.06,.14,.26,.42]),'cs':('Spellcast_Long',None),'sh':('Spellcast_Shoot',None),
'h1':('Hit_A',[.1,.17,.25,.36,.5]),'h2':('Hit_B',[.1,.18,.28,.4,.52]),'ko':('Death_A',[.1,.2,.3,.4,.5,.6,.72]),'up':('Lie_StandUp',[.9,1.1,1.3,1.5,1.7,1.9,2.1,2.25]),'win':('Cheer',[i*1.66/10 for i in range(10)])}
if kind!='dokkaebi':
    for k in('walk','win'):A_.pop(k)
    if kind in('minion',):[A_.pop(k) for k in('a3','ct','cs','sh')]
    A_['idle']=('Idle_Combat',[i*4.26/8 for i in range(8)]);A_['run']=('Running_A',[i*.8/12 for i in range(12)])
jobs=[]
for k,(n,ts) in A_.items():
    L=acts[n].frame_range[1]/24
    if k=='cs':ts=[L*.35+i*L*.3/6 for i in range(6)]
    if k=='sh':ts=[L*(.12+.76*i/7) for i in range(8)]
    for i,tt in enumerate(ts):
        for d in range(DIRS//2+1):jobs.append((k,i,n,tt,d))
import os,json
if PART==0:json.dump({k:len([1 for j in jobs if j[0]==k])//(DIRS//2+1) for k in A_},open(f'{out}/{kind}.json','w'))
print('jobs',len(jobs),{k:round(acts[A_[k][0]].frame_range[1]/24,2) for k in('cs','sh') if k in A_})
arm.parent=piv;q=None
for J,(k,i,n,tt,d) in enumerate(jobs):
    if J//(DIRS//2+1)%NP!=PART:continue
    p=f'{out}/{kind}_{k}_{i}_{d}.png'
    if os.path.exists(p):continue
    if q!=n:act(n);q=n
    f=tt*24;piv.rotation_euler=(0,0,math.radians(d*360/DIRS));sc.frame_set(int(f),subframe=f%1)
    sc.render.filepath=p;bpy.ops.render.render(write_still=True)
