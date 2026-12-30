import bpy, bmesh, math, json, sys, os, random
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view
TEX='/home/claude/render/tex/'; OUT='/home/claude/render/out/'
SRC='/home/claude/portfolio-v4/src/assets/showcase/phone/'

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=16; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.cycles.sample_clamp_indirect=6
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(col,st):
    bg=bpy.context.scene.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(*col,1); bg.inputs[1].default_value=st
def lin(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,coat=0,ior=1.5,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.03; b.inputs['Specular IOR Level'].default_value=spec
    return m,m.node_tree,b
def link(o): bpy.context.scene.collection.objects.link(o); return o

def outline(w,h,r,n=2.5,seg=18):
    P=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(seg+1):
            t=math.radians(90*i/seg); x=r*abs(math.cos(t))**(2/n); y=r*abs(math.sin(t))**(2/n)
            a=math.radians(a0); P.append((cx+x*math.cos(a)-y*math.sin(a), cy+x*math.sin(a)+y*math.cos(a)))
    return P
def lofted(name,w,h,r,prof,m,cap0=True,cap1=True,uv=False):
    """prof: list of (inset, z)"""
    bm=bmesh.new(); loops=[]
    for ins,z in prof: loops.append([bm.verts.new((x,y,z)) for x,y in outline(w-2*ins,h-2*ins,max(r-ins,.05))])
    n=len(loops[0])
    for a,b in zip(loops,loops[1:]):
        for i in range(n):
            f=bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])); f.smooth=True
    if cap0: bm.faces.new(list(reversed(loops[0])))
    if cap1: bm.faces.new(loops[-1])
    if uv:
        l=bm.loops.layers.uv.new('UV')
        for f in bm.faces:
            for q in f.loops: q[l].uv=(q.vert.co.x/w+.5, q.vert.co.y/h+.5)
    bm.normal_update(); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    return link(bpy.data.objects.new(name,me))
def arc(ins0,z0,ins1,z1,k=6):
    """quarter round from side to face"""
    return [(ins0+(ins1-ins0)*(1-math.cos(math.radians(90*i/k))), z0+(z1-z0)*math.sin(math.radians(90*i/k))) for i in range(k+1)]

W,H,T=7.19,15.0,.875        # cm
DW,DH=6.76,14.63            # display, 390 x 844
def phone(frame='#8d8a86',screen=None,black=False):
    root=link(bpy.data.objects.new('phone',None))
    fm,_,fb=mat('frame',lin(frame),.27,1)
    nt=fm.node_tree; ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=260; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.035; nt.links.new(ns.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],fb.inputs['Normal'])
    e=.17
    prof=[(e+.25,0)]+[(e*(1-math.sin(math.radians(90*i/6))),e*(1-math.cos(math.radians(90*i/6)))) for i in range(7)]
    prof+=[(e*(1-math.cos(math.radians(90*i/6))),T-e+e*math.sin(math.radians(90*i/6))) for i in range(7)]+[(e+.03,T-.004)]
    P=[lofted('body',W,H,1.24,prof,fm)]
    gm,_,_=mat('bezel',(.0015,.0015,.002),.06,0,1)
    P.append(lofted('glass',W-.30,H-.30,1.09,[(0,T-.02),(0,T+.012),(.012,T+.026),(.035,T+.032)],gm))
    dm,nt,b=mat('display',(0,0,0),.05,0,1)
    if screen and not black:
        im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(screen); nt.links.new(im.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.15
    P.append(lofted('display',DW,DH,.95,[(0,T+.033),(0,T+.0345)],dm,uv=True))
    im_,_,_=mat('island',(.0006,.0006,.0006),.25,0,0,spec=.1)
    isl=lofted('island',2.11,.61,.304,[(0,T+.035),(0,T+.037)],im_); isl.location=(0,DH/2-.52,0); P.append(isl)
    lm,_,_=mat('lens',(.004,.006,.02),.02,0,1); ln=lofted('lens',.24,.24,.119,[(0,T+.037),(.02,T+.0385)],lm); ln.location=(.74,DH/2-.52,0); P.append(ln)
    # buttons: action, volume x2 on the left, side button on the right
    for x,y,l in ((-1,4.0,.62),(-1,2.75,1.12),(-1,1.35,1.12),(1,2.35,1.75)):
        o=lofted('btn',.29,l,.144,[(0,-.05),(0,.018),(.012,.032),(.035,.04)],fm); o.rotation_euler=(0,math.radians(90*x),0); o.location=(x*W/2,y,T/2); P.append(o)
    bm_,_,_=mat('band',tuple(c*.55 for c in lin(frame)),.5,.2)
    for x,y in ((-1,6.05),(1,6.05),(-1,-6.05),(1,-6.05)):
        o=lofted('band',.62,.055,.01,[(0,0),(0,.0025)],bm_); o.rotation_euler=(0,math.radians(90*x),0); o.location=(x*W/2,y,T/2); P.append(o)
    # port and speaker holes at the foot
    hm,_,_=mat('hole',(.002,.002,.002),.6)
    o=lofted('port',.84,.26,.129,[(0,0),(0,.003)],hm); o.rotation_euler=(math.radians(90),0,0); o.location=(0,-H/2,T/2); P.append(o)
    for sx in (-1,1):
        for i in range(5):
            o=lofted('spk',.13,.13,.064,[(0,0),(0,.003)],hm); o.rotation_euler=(math.radians(90),0,0); o.location=(sx*(1.0+i*.24),-H/2,T/2); P.append(o)
    for o in P: o.parent=root
    return root
def corners():
    return [Vector((x*DW/2,y*DH/2,T+.0345)) for x,y in ((-1,1),(1,1),(1,-1),(-1,-1))]

def plane(m,size=120,z=0,rot=0):
    bm=bmesh.new(); s=size/2; v=[bm.verts.new((x*s,y*s,z)) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))]; f=bm.faces.new(v)
    l=bm.loops.layers.uv.new('UV')
    for q in f.loops: q[l].uv=(q.vert.co.x/size+.5,q.vert.co.y/size+.5)
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); me.materials.append(m); o=link(bpy.data.objects.new('p',me)); o.rotation_euler[2]=rot; return o
def poly(pts,z,m,name='poly'):
    bm=bmesh.new(); bm.faces.new([bm.verts.new((x,y,z)) for x,y in pts]); me=bpy.data.meshes.new(name); bm.to_mesh(me); me.materials.append(m); return link(bpy.data.objects.new(name,me))
def sun(rot,st,col,ang=1.0):
    l=bpy.data.lights.new('sun','SUN'); l.energy=st; l.color=col; l.angle=math.radians(ang); o=link(bpy.data.objects.new('sun',l)); o.rotation_euler=[math.radians(a) for a in rot]; return o
def area(loc,look,size,st,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('area','AREA'); l.energy=st; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('area',l)); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,look,lens,res,roll=0,fstop=None,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=link(bpy.data.objects.new('c',c)); o.location=loc
    q=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler()
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or look)-Vector(loc)).length
    s=bpy.context.scene; s.camera=o; s.render.resolution_x,s.render.resolution_y=res; return o
N=lambda nt,t:nt.nodes.new('ShaderNode'+t)
def coords(nt,kind='Object',scale=(1,1,1),rot=0):
    c=N(nt,'TexCoord'); m=N(nt,'Mapping'); m.inputs['Scale'].default_value=scale; m.inputs['Rotation'].default_value=(0,0,rot); nt.links.new(c.outputs[kind],m.inputs[0]); return m
def ramp(nt,src,stops,interp='LINEAR'):
    r=N(nt,'ValToRGB'); r.color_ramp.interpolation=interp; e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(p,c) in zip(e,stops): q.position=p; q.color=(*c,1)
    nt.links.new(src,r.inputs[0]); return r
def bump(nt,src,b,st,dist=.05):
    n=N(nt,'Bump'); n.inputs['Strength'].default_value=st; n.inputs['Distance'].default_value=dist; nt.links.new(src,n.inputs['Height']); nt.links.new(n.outputs[0],b.inputs['Normal'])

def gobo(objs,rot=None,aim=(0,0)):
    for o in objs:
        o.visible_camera=o.visible_glossy=o.visible_diffuse=o.visible_transmission=False
        if rot:
            d=Euler([math.radians(a) for a in rot]).to_matrix()@Vector((0,0,-1)); z=max(v.co.z for v in o.data.vertices); t=z/-d.z
            o.location.x+=-d.x*t+aim[0]; o.location.y+=-d.y*t+aim[1]
def tube(a,b,rad,col,st):
    a,b=Vector(a),Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=rad,depth=(b-a).length,location=(a+b)/2,vertices=32); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    m,nt,p=mat('neon',(0,0,0)); p.inputs['Emission Color'].default_value=(*col,1); p.inputs['Emission Strength'].default_value=st; o.data.materials.append(m); return o
# ---------- sets: surface + light, each from the project's own world ----------
def set_pool():
    m,nt,b=mat('tile',rough=.12,coat=.6)
    c=coords(nt); br=N(nt,'TexBrick'); br.offset=0; br.squash=1
    for k,v in dict(Scale=1,**{'Mortar Size':.045,'Mortar Smooth':.25,'Brick Width':2.3,'Row Height':2.3}).items(): br.inputs[k].default_value=v
    br.inputs['Color1'].default_value=(*lin('#0b9fd6'),1); br.inputs['Color2'].default_value=(*lin('#17b2e6'),1); br.inputs['Mortar'].default_value=(*lin('#d8f3fb'),1)
    nt.links.new(c.outputs[0],br.inputs[0]); nt.links.new(br.outputs[0],b.inputs['Base Color'])
    inv=N(nt,'Math'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; nt.links.new(br.outputs[1],inv.inputs[1]); bump(nt,inv.outputs[0],b,.8,.06)
    plane(m,rot=math.radians(9))
    # water light: a sheet that lets the sun through in a caustic pattern
    g=bpy.data.materials.new('caustic'); g.use_nodes=True; nt=g.node_tree; nt.nodes.clear(); o=N(nt,'OutputMaterial'); t=N(nt,'BsdfTransparent'); nt.links.new(t.outputs[0],o.inputs[0])
    c=coords(nt,scale=(.085,.085,.085)); ns=N(nt,'TexNoise'); ns.inputs['Scale'].default_value=1.6; nt.links.new(c.outputs[0],ns.inputs[0])
    mx=N(nt,'Mix'); mx.data_type='RGBA'; mx.blend_type='LINEAR_LIGHT'; mx.inputs[0].default_value=.34; nt.links.new(c.outputs[0],mx.inputs[6]); nt.links.new(ns.outputs[1],mx.inputs[7])
    v=N(nt,'TexVoronoi'); v.feature='DISTANCE_TO_EDGE'; nt.links.new(mx.outputs[2],v.inputs['Vector'])
    r=ramp(nt,v.outputs['Distance'],[(0,(2.3,2.3,2.2)),(.03,(1.5,1.55,1.55)),(.1,(.72,.78,.8)),(.5,(.55,.62,.66))]); nt.links.new(r.outputs[0],t.inputs[0])
    gobo([plane(g,z=16)])
    sun((28,-22,0),3.6,(1,.95,.86),.5); world(lin('#bfe9ff'),.6)
def set_plaster():
    m,nt,b=mat('plaster',lin('#e8d8c6'),.9)
    c=coords(nt); a=N(nt,'TexNoise'); a.inputs['Scale'].default_value=.55; a.inputs['Detail'].default_value=9; nt.links.new(c.outputs[0],a.inputs[0])
    r=ramp(nt,a.outputs[0],[(.3,lin('#dcc6ae')),(.7,lin('#efe2d3'))]); nt.links.new(r.outputs[0],b.inputs['Base Color']); 
    f=N(nt,'TexNoise'); f.inputs['Scale'].default_value=3.2; f.inputs['Detail'].default_value=12; f.inputs['Roughness'].default_value=.62; nt.links.new(c.outputs[0],f.inputs[0]); bump(nt,f.outputs[0],b,.38,.16)
    plane(m)
    k,_,_=mat('k',(.1,.1,.1),1)
    # a window: bars between the sun and the wall, and a branch
    z=34; G=[]
    for x in (-23,-7.8,7.8,23): G.append(poly([(x-1,-60),(x+1,-60),(x+1,60),(x-1,60)],z,k))
    for y in (-33,-11,11,33): G.append(poly([(-60,y-1),(60,y-1),(60,y+1),(-60,y+1)],z,k))
    for (x0,y0,x1,y1) in ((-90,-90,-23,90),(23,-90,90,90),(-90,33,90,90),(-90,-90,90,-33)): G.append(poly([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z+.1,k))
    random.seed(8)
    for s in range(5):
        x,y=11-s*2.6,-24+s*2.2; an=math.radians(100+s*13)
        for i in range(11):
            x+=math.cos(an)*1.7; y+=math.sin(an)*1.7; an+=random.uniform(-.1,.12)
            for sd in (-1,1):
                a=an+sd*random.uniform(.7,1.1); L=random.uniform(2.6,4.2); w=L*.2
                G.append(poly([(x+math.cos(a)*L*t-math.sin(a)*w*math.sin(math.pi*t)*q,y+math.sin(a)*L*t+math.cos(a)*w*math.sin(math.pi*t)*q) for t,q in [(j/8,1) for j in range(9)]+[(j/8,-1) for j in range(7,0,-1)]],24+random.uniform(-2,2),k))
    gobo(G,(38,24,0),(3.5,2)); sun((38,24,0),6.2,(1,.83,.62),.75); world(lin('#c9d8ec'),.62)
def set_wet():
    m,nt,b=mat('wet',(.012,.011,.016),.1,0,.5)
    c=coords(nt); a=N(nt,'TexNoise'); a.inputs['Scale'].default_value=.42; a.inputs['Detail'].default_value=6; nt.links.new(c.outputs[0],a.inputs[0])
    r=ramp(nt,a.outputs[0],[(.4,(.06,)*3),(.62,(.38,)*3)]); nt.links.new(r.outputs[0],b.inputs['Roughness'])
    f=N(nt,'TexNoise'); f.inputs['Scale'].default_value=7; f.inputs['Detail'].default_value=8; nt.links.new(c.outputs[0],f.inputs[0]); bump(nt,f.outputs[0],b,.25,.05)
    plane(m)
    tube((-15,-9,1.1),(-4.5,17,1.1),.32,(1,.01,.42),42); tube((13,-12,1.1),(6.5,17,1.1),.32,(.02,1,.25),30)
    for o in (area((0,30,26),(0,0,0),22,1500,(.45,.3,1)),area((-10,-24,20),(0,0,0),10,350,(1,.5,.8))): o.visible_glossy=False
    world((.03,.02,.07),.6)
def set_steel():
    m,nt,b=mat('steel',lin('#c9ccd0'),.3,1)
    c=coords(nt,scale=(.12,26,1)); a=N(nt,'TexNoise'); a.inputs['Scale'].default_value=1.5; a.inputs['Detail'].default_value=8; nt.links.new(c.outputs[0],a.inputs[0])
    r=ramp(nt,a.outputs[0],[(.3,(.24,)*3),(.7,(.42,)*3)]); nt.links.new(r.outputs[0],b.inputs['Roughness']); bump(nt,a.outputs[0],b,.1,.02)
    b.inputs['Anisotropic'].default_value=.7
    plane(m,rot=math.radians(-6))
    for i,(x,y,ro) in enumerate(((-9.9,3.0,13),(9.9,-3.4,-9),(8.9,11,17))):
        t,tn,tb=mat('ticket%d'%i,rough=.85); im=N(tn,'TexImage'); im.image=bpy.data.images.load(TEX+f'ticket{i}.png'); tn.links.new(im.outputs[0],tb.inputs['Base Color'])
        bm=bmesh.new(); l=bm.loops.layers.uv.new('UV'); n=24; w,h=7.6,14
        rows=[[bm.verts.new((sx*w/2,-h/2+h*j/n,.03+1.5*max(0,j/n-.72)**1.6*4+.25*max(0,.16-j/n)*4)) for sx in (-1,1)] for j in range(n+1)]
        for j in range(n):
            f=bm.faces.new((rows[j][0],rows[j][1],rows[j+1][1],rows[j+1][0])); f.smooth=True
            for q,(u,vv) in zip(f.loops,((0,j/n),(1,j/n),(1,(j+1)/n),(0,(j+1)/n))): q[l].uv=(u,vv)
        me=bpy.data.meshes.new('t'); bm.to_mesh(me); me.materials.append(t); o=link(bpy.data.objects.new('t',me)); o.location=(x,y,0); o.rotation_euler[2]=math.radians(ro)
    area((-17,15,22),(-4,0,0),9,3800,(1,.66,.36)); area((24,-10,20),(0,0,0),18,2300,(.8,.89,1)); world((.55,.62,.75),.35)
def set_parasol():
    m,nt,b=mat('cloth',lin('#0f4a3a'),.85); b.inputs['Sheen Weight'].default_value=.04
    c=coords(nt); 
    wv=N(nt,'TexWave'); wv.bands_direction='X'; wv.inputs['Scale'].default_value=6; wv.inputs['Distortion'].default_value=.5; w2=N(nt,'TexWave'); w2.bands_direction='Y'; w2.inputs['Scale'].default_value=6; w2.inputs['Distortion'].default_value=.5
    for w in (wv,w2): nt.links.new(c.outputs[0],w.inputs[0])
    ad=N(nt,'Math'); nt.links.new(wv.outputs[1],ad.inputs[0]); nt.links.new(w2.outputs[1],ad.inputs[1]); bump(nt,ad.outputs[0],b,.7,.06)
    a=N(nt,'TexNoise'); a.inputs['Scale'].default_value=.12; a.inputs['Detail'].default_value=3; nt.links.new(c.outputs[0],a.inputs[0]); r=ramp(nt,a.outputs[0],[(.3,lin('#0c3a2e')),(.7,lin('#125243'))]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    plane(m,rot=math.radians(20))
    # the parasol overhead: a scalloped, fringed edge between sun and table
    k,_,_=mat('k',(.1,.1,.1),1); cx,cy,R,nsc,z=(-27,24,31.5,22,30); G=[]; pts=[]
    for i in range(nsc*14):
        th=2*math.pi*i/(nsc*14); pts.append((cx+(R+1.7*abs(math.sin(th*nsc/2)))*math.cos(th),cy+(R+1.7*abs(math.sin(th*nsc/2)))*math.sin(th)))
    G.append(poly(pts,z,k))
    for i in range(nsc*16):
        th=2*math.pi*(i+.5)/(nsc*16); r0=R+1.7*abs(math.sin(th*nsc/2))-.1; L=2.3; w=.11; d=(math.cos(th),math.sin(th)); n=(-d[1],d[0])
        G.append(poly([(cx+d[0]*r+n[0]*s*w,cy+d[1]*r+n[1]*s*w) for r,s in ((r0,-1),(r0+L,-1),(r0+L,1),(r0,1))],z,k))
    gobo(G,(30,20,0)); sun((30,20,0),7.2,(1,.9,.7),.42); world(lin('#a8c8d8'),.55)

SETS=dict(pool=set_pool,plaster=set_plaster,wet=set_wet,steel=set_steel,parasol=set_parasol)
# phone pose (loc, rot deg), camera (loc, look, lens, roll)
SHOTS={
 'summers':dict(set='pool',frame='#d9d9d6',screen='summers.webp',loc=(0,0,.02),rot=(0,0,-14),cam=((0,-12.5,25),(0,-.6,0),50,0)),
 'homes':dict(set='plaster',frame='#c9b79c',screen='homes.webp',loc=(0,0,2.6),rot=(0,0,8),cam=((0,-1.6,34.5),(0,0,0),58,0)),
 'hardreset':dict(set='wet',frame='#2b2b2e',screen='hr-logo.webp',loc=(0,0,.02),rot=(0,0,16),cam=((1.2,-17.5,20),(0,-.8,0),50,0)),
 'mise':dict(set='steel',frame='#5b6472',screen='mise.png',loc=(0,0,.02),rot=(0,0,-9),cam=((0,-11,26.5),(0,-.4,0),50,0)),
 'parasol':dict(set='parasol',frame='#cdb98f',screen='parasol-doors.webp',loc=(0,0,.02),rot=(0,0,12),cam=((0,-10,26.5),(0,-.4,0),50,0)),
}
def run(name,mode,scale,samples):
    s=reset(); plate=name.startswith('plate-'); S=SHOTS[name[6:] if plate else name]
    SETS[S['set']]()
    if not plate:
        scr=S['screen']; scr=(TEX if scr.endswith('.png') else SRC)+scr
        r=phone(S['frame'],scr,black=(mode=='black')); r.location=S['loc']; r.rotation_euler=[math.radians(a) for a in S['rot']]
        res=(1280,1088)
        key=area((-14,10,30),(0,0,0),12,420); key.visible_glossy=S['set']!='wet'   # a soft key so the glass and metal edges have something to reflect
    else: res=(1280,720)
    cam,look,lens,roll=S['cam']
    if plate: cam=(0,-2,46); look=(0,0,0); lens=46
    c=camera(cam,look,lens,res,roll); s.render.resolution_percentage=int(scale*100); s.cycles.samples=samples
    bpy.context.view_layer.update()
    if not plate:
        q=[world_to_camera_view(s,c,r.matrix_world@v) for v in corners()]
        json.dump([[round(p.x*640,2),round((1-p.y)*544,2)] for p in q],open(OUT+name+'.json','w'))
        if mode=='black':
            xs=[p.x for p in q]; ys=[p.y for p in q]; s.render.use_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=min(xs),max(xs),min(ys),max(ys)
    s.render.image_settings.file_format='PNG'; s.render.filepath=OUT+name+('-black' if mode=='black' else '')+'.png'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    a=sys.argv[1:]; run(a[0],a[1],float(a[2]),int(a[3]))
