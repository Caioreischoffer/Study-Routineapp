"""Water flask, hourglass and body for the home screen, rendered with Blender (bpy). python3 objetos.py <out> [frasco|ampulheta|corpo] [sample]"""
import bpy,sys,os,math
import numpy as np
OUT,WHAT,SAMPLE=sys.argv[1],sys.argv[2],len(sys.argv)>3
os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=72; S.cycles.use_denoising=True; S.cycles.max_bounces=14; S.cycles.transmission_bounces=14; S.cycles.transparent_max_bounces=14
S.render.film_transparent=True; S.cycles.film_transparent_glass=True; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.5,.48,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
def mat(n,c,rough=.4,metal=0,trans=0,ior=1.45,emit=None,es=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=(*c,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior
    if emit: I['Emission Color'].default_value=(*emit,1); I['Emission Strength'].default_value=es
    return m
def lathe(name,prof,m,seg=96,smooth=True):
    """prof: [(radius, z)] turned around z"""
    v=[];f=[];k=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg; v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof]
    for i in range(seg):
        j=(i+1)%seg; f+=[(i*k+q,j*k+q,j*k+q+1,i*k+q+1) for q in range(k-1)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.validate(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    if smooth: bpy.ops.object.shade_smooth()
    o.select_set(False); return o
def area(p,t,e,size,c=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=c; o=bpy.data.objects.new('l',l); o.location=p; S.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def cam(p,t,scale,w_,h_):
    from mathutils import Vector
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale; o=bpy.data.objects.new('c',c); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); S.camera=o
    S.render.resolution_x,S.render.resolution_y=w_,h_
def shoot(n): S.render.filepath=f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
arc=lambda r,cz,a0,a1,n=24:[(r*math.cos(a),cz+r*math.sin(a)) for a in np.linspace(a0,a1,n)]
def smooth(pts,n=60):
    p=np.array(pts,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import PchipInterpolator as P
    u=np.linspace(0,t[-1],n); return list(zip(np.maximum(P(t,p[:,0])(u),0),P(t,p[:,1])(u)))
if WHAT=='frasco':
    R=1.0; neck=.24
    a1=math.acos(neck/R)
    outer=[(0,-R)]+arc(R,0,-math.pi/2+.02,a1-.14,40)+[(neck+.045,R*math.sin(a1)+.07),(neck,R*math.sin(a1)+.25),(neck,1.72),(neck+.07,1.78),(neck+.07,1.86),(neck-.005,1.88)]
    th=.055; inner=[(neck-th,1.86),(neck-th,R*math.sin(a1)+.25)]+arc(R-th,0,a1-.1,-math.pi/2+.02,40)+[(0,-R+th)]
    lathe('vidro',outer+inner,mat('vidro',(.96,.98,1),.0,0,1,1.45))
    lathe('rolha',[(0,1.62),(neck-.06,1.62),(neck-.03,2.06),(neck-.05,2.1),(0,2.1)],mat('rolha',(.50,.29,.13),.85))
    water=mat('agua',(.10,.42,.95),.02,0,.55,1.33,(.02,.16,.62),.55)
    area((-3,-3,3),(0,0,0),260,1.6); area((3,-2,1),(0,0,0),110,1,(.8,.9,1)); area((0,3,2),(0,0,0),190,2.4,(1,.86,.7))
    cam((0,-8,1.2),(0,0,.52),3.45,420,500)
    for i in ([6] if SAMPLE else range(11)):
        for o in [o for o in bpy.data.objects if o.name.startswith('liq')]: bpy.data.objects.remove(o)
        if i:
            r=R-th-.004; top=-r+ (r*1.72)*(i/10)**.82; a=math.asin(max(-1,min(1,top/r)))
            lathe('liq',[(0,-r)]+arc(r,0,-math.pi/2+.02,a,40)+[(0,top)],water)
        shoot(f'frasco-{i}')
if WHAT=='ampulheta':
    glass=mat('vidro',(1,1,1),0,0,1,1.45); metal=mat('metal',(.10,.11,.13),.28,1); gold=mat('ouro',(.80,.52,.22),.25,1); sand=mat('areia',(.90,.58,.22),.9,emit=(.55,.30,.08),es=.25)
    bulb=smooth([(.065,0),(.10,.10),(.34,.34),(.60,.62),(.70,.92),(.66,1.20),(.52,1.38)],50)
    ins=[(max(r-.045,.03),z) for r,z in bulb]
    lathe('v1',bulb+ins[::-1],glass); lathe('v2',[(r,-z) for r,z in bulb+ins[::-1]],glass)
    for s in(1,-1):
        lathe('base',[(0,s*1.40),(.86,s*1.40),(.92,s*1.44),(.92,s*1.52),(.86,s*1.56),(0,s*1.56)],metal); lathe('fio',[(.90,s*1.46),(.945,s*1.48),(.90,s*1.50)],gold)
    for k in range(4):
        a=math.pi/4+k*math.pi/2; o=lathe('col',smooth([(.035,-1.42),(.055,-1.2),(.03,-.9),(.05,-.45),(.03,-.2),(.065,0),(.03,.2),(.05,.45),(.03,.9),(.055,1.2),(.035,1.42)],60),metal,20); o.location=(.80*math.cos(a),.80*math.sin(a),0)
    area((-3,-3.4,3),(0,0,0),300,1.6); area((3.2,-2,.5),(0,0,0),150,1,(.85,.92,1)); area((0,3,2),(0,0,0),230,2.4,(1,.82,.62))
    cam((0,-8,1.7),(0,0,0),3.5,360,500)
    rad=lambda z:float(np.interp(z,[q[1] for q in ins],[q[0] for q in ins]))-.006
    N=12; zs=np.linspace(.02,1.36,300); vol=np.cumsum([rad(z)**2 for z in zs]); full=np.interp(.86,zs,vol)
    for i in ([5] if SAMPLE else range(N+1)):
        for o in [o for o in bpy.data.objects if o.name.startswith('ar')]: bpy.data.objects.remove(o)
        f=i/N # part already fallen
        if f<1:
            h=float(np.interp(full*(1-f),vol,zs)); zz=np.linspace(.0,h,30); lathe('ar1',[(0,.0)]+[(rad(max(z,.02)),z) for z in zz]+[(0,max(h-.16*min(1,h*2)*(f>0),.01))],sand)
        if f>0:
            # bottom heap: fills from the floor up, with a cone on top
            tot=vol[-1]; lvl=float(np.interp(tot-full*f*.98,vol,zs)); zz=np.linspace(-1.36,-lvl,24); lathe('ar2',[(0,-1.37)]+[(rad(-z),z) for z in zz]+[(0,min(-lvl+.26*min(1,f*2.5),-.04))],sand)
        if 0<f<1: lathe('ar3',[(0,.02),(.014,.02),(.014,-1.1),(0,-1.1)],sand,12)
        shoot(f'ampulheta-{i}')
if WHAT=='corpo':
    sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../movimentos'))
    import engine as E
    from body import V,G
    P=dict(E.BASE)
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*.335,-.03,.93],'hdir_'+s:[g*.06,-.12,-1],'palm_'+s:[-g*1,.0,0],'elbow_'+s:[g*.7,1,0],'foot_'+s:[g*.125,-.019,.074],'toe_'+s:[g*.18,-1,0]})
    P['pos']=[0,0,.935]; v,R,X,_=E.skin(P); quads=G['body']; ids=sorted({i for f in quads for i in f}); mp={q:i for i,q in enumerate(ids)}; r=V[ids]
    def fine(name,pts):
        m0=bpy.data.meshes.new(name); m0.from_pydata([tuple(p) for p in pts],[],[[mp[i] for i in f] for f in quads]); m0.update(); q=bpy.data.objects.new(name,m0); S.collection.objects.link(q); q.modifiers.new('s','SUBSURF').levels=2
        dg=bpy.context.evaluated_depsgraph_get(); out=bpy.data.meshes.new_from_object(q.evaluated_get(dg)); bpy.data.objects.remove(q); return out
    me=fine('corpo',v[ids]); n0=fine('r',r); o=bpy.data.objects.new('corpo',me); S.collection.objects.link(o)
    r=np.array([q.co[:] for q in n0.vertices]); x,y,z=r.T; ax=np.abs(x); ny=np.array([q.normal.y for q in n0.vertices]); front=np.clip(-ny*3.2+.35,0,1); back=np.clip(ny*3.2+.35,0,1)
    st=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1)); band=lambda q,a,b,e=.018: st(a-e,a+e,q)*(1-st(b-e,b+e,q))
    A_,B_=E.H['upperarm_l'],E.H['lowerarm_l']; ua=np.clip(((np.c_[ax,y,z]-A_)@(B_-A_))/((B_-A_)@(B_-A_)),0,1); arm=st(.205,.235,ax)*(z>1.1)
    def el(cx,cz,rx,rz,side=front): # soft-edged oval, on both sides of the body
        d=np.sqrt(((ax-cx)/rx)**2+((z-cz)/rz)**2); return (1-st(.84,1.04,d))*np.clip(side*1.6,0,1)
    top=lambda *q: np.maximum.reduce(q); leg=lambda q: np.interp(q,[.07,.51,.94],[.197,.15,.11])
    M=dict(peito=el(.083,1.318,.080,.060), ombro=1-st(.84,1.06,np.sqrt(((ax-.212)/.058)**2+((z-1.395)/.066)**2)),
      triceps=arm*back*band(ua,.34,.90,.06), biceps=arm*front*band(ua,.36,.90,.06),
      costas=top(el(.098,1.225,.070,.125,back),el(.055,1.40,.062,.050,back),el(.040,1.10,.026,.065,back)),
      abdomen=top(*[el(.033,c,.028,.027) for c in(1.195,1.133,1.070)]),
      coxa=top(el(.098,.755,.040,.135),el(.158,.700,.030,.125),el(.100,.625,.032,.055)), posterior=top(el(.092,.715,.033,.110,back),el(.145,.705,.030,.110,back)),
      gluteo=el(.085,.915,.072,.062,back), panturrilha=top(el(.140,.375,.026,.080,back),el(.188,.380,.024,.075,back)))
    M['triceps0']=0*ax
    m=mat('corpo',(.5,.5,.5),.42); nt=m.node_tree; at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='cor'; nt.links.new(at.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m)
    col=me.color_attributes.new('cor','FLOAT_COLOR','POINT')
    for q in me.polygons: q.use_smooth=True
    area((-2.4,-3,3),(0,0,1),120,1.6); area((2.6,-2,1),(0,0,1),45,1.2,(.8,.88,1)); area((1.5,3,2.6),(0,0,1),230,1.6,(1,.78,.55)); area((-2,3,1.6),(0,0,1),120,1.4,(1,.78,.55))
    cam((0,-6,1.15),(0,0,.885),1.86,300,620); SETS=dict(push=('peito','ombro','triceps'),pernas=('coxa','abdomen'),pull=('costas','biceps','triceps0'),inferior=('posterior','gluteo','panturrilha'),superior=('peito','ombro','biceps'),descanso=(),muay=('ombro','abdomen','coxa'))
    BACK={'pull','inferior'}
    for k in (['push','inferior'] if SAMPLE else SETS):
        a=np.zeros(len(r))
        for g_ in SETS[k]: a=np.maximum(a,M.get(g_,0*a))
        c=np.array([.235,.205,.20])*(1-a[:,None])*(1-.72*((band(z,.60,1.0,.006)*(ax<.27)))[:,None])+np.array([.93,.22,.045])*a[:,None]; rgba=np.c_[c,np.ones(len(r))]
        col.data.foreach_set('color',rgba.astype(np.float32).ravel()); me.update(); o.rotation_euler[2]=math.radians(180-24 if k in BACK else 24); shoot(f'corpo-{k}')
