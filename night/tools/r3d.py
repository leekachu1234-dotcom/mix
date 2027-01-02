# 3D 원본에 새 재질을 입혀 8/16방향으로 찍는다 (디아블로2와 같은 제작 방식)
import bpy,sys,math,os,json
A='/home/claude/flare-game/art_src/characters/'
def mat(m,c1,c2,rough=.8,metal=0,scale=6,bump=.35,wet=None,emit=None):
    m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    o=N('ShaderNodeOutputMaterial');b=N('ShaderNodeBsdfPrincipled');L(b.outputs[0],o.inputs[0])
    tc=N('ShaderNodeTexCoord');n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.68;L(tc.outputs['Generated'],n.inputs['Vector'])
    r=N('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.64
    r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1);L(n.outputs['Fac'],r.inputs[0]);col=r.outputs[0]
    if wet:
        n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=wet[1];n2.inputs['Detail'].default_value=6;L(tc.outputs['Generated'],n2.inputs['Vector'])
        r2=N('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=wet[2];r2.color_ramp.elements[1].position=wet[2]+.06;L(n2.outputs['Fac'],r2.inputs[0])
        mx=N('ShaderNodeMix');mx.data_type='RGBA';L(r2.outputs[0],mx.inputs[0]);L(col,mx.inputs[6]);mx.inputs[7].default_value=(*wet[0],1);col=mx.outputs[2]
        rr=N('ShaderNodeMapRange');rr.inputs['To Min'].default_value=rough;rr.inputs['To Max'].default_value=.22;L(r2.outputs[0],rr.inputs[0]);L(rr.outputs[0],b.inputs['Roughness'])
    else:b.inputs['Roughness'].default_value=rough
    L(col,b.inputs['Base Color']);b.inputs['Metallic'].default_value=metal
    bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.05;L(n.outputs['Fac'],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
    if emit:b.inputs['Emission Color'].default_value=(*emit[0],1);b.inputs['Emission Strength'].default_value=emit[1]
def open_(p,mats,px,shadow=True,hide=()):
    bpy.ops.wm.open_mainfile(filepath=A+p,use_scripts=False);s=bpy.context.scene
    print('재질',[m.name for m in bpy.data.materials])
    for m in bpy.data.materials:
        for k,v in mats.items():
            if m.name.split('.')[0].lower()==k.lower() or m.name==k:mat(m,*v[0],**v[1]);break
    for o in list(bpy.data.objects):
        if o.type=='LIGHT':bpy.data.objects.remove(o)
        elif o.name in hide:o.hide_render=True
    def sun(rot,e,c,ang):
        l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=ang
        if e<3:
            try:l.use_shadow=False
            except Exception:pass
            try:l.cycles.cast_shadow=False
            except Exception:pass
        o=bpy.data.objects.new('s',l);s.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot];rp=bpy.data.objects.get('RenderPlatform');o.parent=rp if s.camera.parent else None;return o
    # 화면 왼쪽 위 따뜻한 주광, 오른쪽 뒤 차가운 테두리빛
    sun((31,0,-25),6.2,(1,.9,.76),.07);sun((65,0,160),2.9,(.5,.66,1),.3)
    w=s.world or bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND']
    bg=bg[0] if bg else w.node_tree.nodes.new('ShaderNodeBackground')
    ow=[n for n in w.node_tree.nodes if n.type=='OUTPUT_WORLD'] or [w.node_tree.nodes.new('ShaderNodeOutputWorld')];w.node_tree.links.new(bg.outputs[0],ow[0].inputs[0])
    bg.inputs[0].default_value=(.5,.56,.7,1);bg.inputs[1].default_value=.72
    sp=bpy.data.objects.get('ShadowPlane')
    if sp:sp.is_shadow_catcher=True;sp.hide_render=not shadow
    rp=bpy.data.objects.get('RenderPlatform')
    if rp and rp.type=='MESH':rp.hide_render=True
    s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=20;s.cycles.use_denoising=False;s.cycles.max_bounces=3
    s.render.film_transparent=True;s.render.use_persistent_data=True;s.render.resolution_x=s.render.resolution_y=px;s.render.resolution_percentage=100;s.render.use_border=False
    s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.render.use_sequencer=False;s.use_nodes=False if hasattr(s,'use_nodes') else None
    return s
def shoot(s,out,frame,d,dirs=8):
    rp=bpy.data.objects['RenderPlatform'];rp.rotation_euler[2]=math.radians(-360/dirs*d);s.frame_set(int(frame),subframe=frame%1);s.render.filepath=out;bpy.ops.render.render(write_still=True)
