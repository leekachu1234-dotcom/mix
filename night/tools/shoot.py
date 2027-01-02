import sys,time;sys.path.insert(0,'/home/claude/night/tools')
from r3d import *;from mons import M;from PIL import Image
from bpy_extras.object_utils import world_to_camera_view as wcv
from mathutils import Vector
# 이름: (크기, 방향수, {동작:(시작,끝,간격,ms)})
sk=dict(run=(5,12,.5,600),swing=(13,16,.5,420),hit=(21,22,1,130),die=(23,28,.5,620))
P={'zombie':(216,8,dict(run=(5,12,.5,900),swing=(13,16,.5,560),hit=(21,22,1,130),die=(23,28,.5,560),crit=(29,36,1,640),spawn=(37,44,1,900))),
'skeleton':(216,8,sk),'archer':(216,8,{**sk,'swing':(29,32,.5,520)}),'knight':(250,8,sk),'witch':(216,8,{**sk,'swing':(17,20,.5,600)}),
'imp':(216,8,dict(run=(5,12,.5,560),swing=(21,24,.5,380),hit=(31,32,1,130),die=(33,40,1,620))),
'beetle':(216,8,dict(run=(5,12,.5,520),swing=(13,16,.5,420),hit=(19,20,1,130),die=(19,24,.5,560),spawn=(33,38,1,600))),
'boss':(330,8,dict(run=('Run',1,9,.5,760),swing=('Attack',1,8,.5,900),stomp=('Stomp',1,8,.5,900),cast=('MagicCast',1,8,1,800),die=('Death',1,8,.5,1200))),
'grave':(230,1,dict(run=(1,8,1,1000),swing=(9,16,1,600),hit=(9,10,1,130),die=(17,24,1,900)))}
os.makedirs('/home/claude/night/raw',exist_ok=True)
for k in sys.argv[1:]:
    px,dirs,an=P[k];p,m=M[k];hide={'skeleton':('KingdomCrossbow','SpikeShield'),'knight':('KingdomCrossbow',),'boss':('ThrowingAxe',)}.get(k,())
    s=open_(p,m,px,hide=tuple(hide)+('Plane',));s.cycles.samples=14;s.cycles.use_denoising=False
    for o in bpy.data.objects:
        if o.name.startswith('Plane.001'):o.is_shadow_catcher=True
        if o.name.endswith('Shape'):o.hide_render=True
    bpy.context.view_layer.update();c=wcv(s,s.camera,Vector((0,0,0)));org=(round(c.x*px),round((1-c.y)*px));meta={'org':org,'dirs':dirs,'an':{}};t=time.time();n=0
    d0=f'/home/claude/night/raw/{k}';os.makedirs(d0,exist_ok=True)
    for a,v in an.items():
        if isinstance(v[0],str):
            r=bpy.data.objects['MinotaurRIG'];ad=r.animation_data or r.animation_data_create();ad.action=bpy.data.actions[v[0]]
            for tr in ad.nla_tracks:tr.mute=True
            try:ad.action_slot=ad.action_suitable_slots[0]
            except Exception as e:print(e)
            v=v[1:]
        fr=[];f=v[0]
        while f<=v[1]+1e-6:fr.append(f);f+=v[2]
        if k=='boss' and a=='run':fr=fr[:-1]
        meta['an'][a]={'n':len(fr),'ms':v[3]}
        for i,f in enumerate(fr):
            for d in range(dirs):
                q=f'{d0}/{a}_{i}_{d}.png'
                if not os.path.exists(q):shoot(s,q,f,d,8);n+=1
    json.dump(meta,open(d0+'/meta.json','w'));print('완료',k,n,round(time.time()-t),flush=True)
