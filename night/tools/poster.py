import sys;sys.path.insert(0,'/home/claude/night/tools')
from r3d import *;from mons import M
from mathutils import Vector
W,H,SP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
p,m=M['boss'];s=open_(p,m,300,hide=('ThrowingAxe','ShadowPlane','Plane','Plane.001'))
for o in bpy.data.objects:
    if o.name.endswith('Shape') or o.name.startswith('Plane'):o.hide_render=True
    if o.type=='LIGHT':bpy.data.objects.remove(o)
r=bpy.data.objects['MinotaurRIG'];ad=r.animation_data;ad.action=bpy.data.actions['Idle']
for t in ad.nla_tracks:t.mute=True
try:ad.action_slot=ad.action_suitable_slots[0]
except Exception:pass
s.frame_set(3)
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
c=bpy.data.objects.new('C',bpy.data.cameras.new('C'));s.collection.objects.link(c);c.location=(1.3,-4.9,1.0) if H>W else (.9,-5.4,1.1);c.data.lens=46 if H>W else 40;aim(c,(0 if H>W else -1.15,0,2.15 if H>W else 2.2));s.camera=c
def area(loc,t,e,col,sz):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=col;l.size=sz;o=bpy.data.objects.new('a',l);s.collection.objects.link(o);o.location=loc;aim(o,t)
area((-.3,5.5,3.3),(0,0,2.5),900,(1,.15,.03),2.4);area((-4.6,.6,2.6),(0,0,2.6),420,(1,.2,.04),.9);area((3.6,1.4,4.4),(0,0,2.7),420,(1,.33,.08),.9);area((3.4,-3.6,4.6),(0,0,2.8),95,(.42,.56,1),1.4);area((-1.5,-3.2,.3),(0,0,2.3),26,(1,.28,.07),2)
for o in bpy.data.objects:
    if o.type=='LIGHT':o.data.shape='DISK'
    if o.name=='Minotaur' or o.name=='WarAxe':
        for f in o.data.polygons:f.use_smooth=True
        if o.name=='Minotaur':
            z=o.modifiers.new('sub','SUBSURF');z.levels=z.render_levels=2
s.world.node_tree.nodes['Background'].inputs[1].default_value=.008
# 안개 상자와 불빛 뒷배경
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,3,3));v=bpy.context.object;v.scale=(26,16,12);mt=bpy.data.materials.new('fog');mt.use_nodes=True;n=mt.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');q=n.nodes.new('ShaderNodeVolumePrincipled');q.inputs['Density'].default_value=.021;q.inputs['Anisotropy'].default_value=.45;n.links.new(q.outputs[0],o.inputs[1]);v.data.materials.append(mt)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,0));g=bpy.context.object;gm=bpy.data.materials.new('gr');mat(gm,(.01,.008,.007),(.05,.035,.03),rough=.4,scale=60,bump=.9);g.data.materials.append(gm)
e=M['boss'][1]['Black'];import random;random.seed(4)
em=bpy.data.materials.new('sp');mat(em,(1,.4,.05),(1,.5,.1),emit=((1,.35,.05),26))
for i in range(130):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.006,.022),location=(random.uniform(-4,4),random.uniform(-3.5,4),random.uniform(0,6)));bpy.context.object.data.materials.append(em)
s.render.film_transparent=False;s.render.resolution_x=W;s.render.resolution_y=H;s.cycles.samples=SP;s.cycles.max_bounces=4;s.cycles.use_denoising=True
try:s.cycles.denoiser='OPENIMAGEDENOISE'
except Exception as x:print(x)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [l.name for l in s.view_settings.bl_rna.properties['look'].enum_items] else 'None';s.view_settings.exposure=.35;s.render.filepath=OUT;bpy.ops.render.render(write_still=True)
