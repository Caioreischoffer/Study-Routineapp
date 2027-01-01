"""Water flask, hourglass and body for the home screen, rendered with Blender (bpy). python3 objetos.py <out> <name> [sample|all] [body clips]"""
import bpy,sys,os,math
import numpy as np
OUT,WHAT,SAMPLE=sys.argv[1],sys.argv[2],len(sys.argv)>3 and sys.argv[3]=='sample'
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

# ---- moving objects: half of a back-and-forth loop is rendered, video.py mirrors it ----
HALF=60
def box(n_,size,loc,m,bevel=.03,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=5; bpy.ops.object.shade_smooth()
    if parent: o.parent=parent
    return o
def ball(r,loc,m,parent=None,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=28,location=loc); o=bpy.context.object; o.scale=scale; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if parent: o.parent=parent
    return o
def ring(R,r,loc,m,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=20,location=loc,rotation=rot); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if parent: o.parent=parent
    return o
def stage(scale=3.2,px=320,z=.9):
    area((-3,-3.4,3.4),(0,0,0),215,2); area((3.4,-2,.6),(0,0,0),95,1.4,(.82,.9,1)); area((0,3,2.4),(0,0,0),280,2.4,(1,.74,.5)); area((0,-2,5),(0,0,0),70,3)
    S.cycles.samples=32; S.cycles.use_denoising=False; S.cycles.max_bounces=4; S.render.use_persistent_data=True; cam((0,-8,z*2.2),(0,0,0),scale,px,px)
def play(move):
    for i in ([0,20,40,60] if SAMPLE else range(HALF+1)):
        move(math.cos(math.pi*i/HALF),math.sin(math.pi*i/HALF),i); shoot(f'{WHAT}-{i:03d}')
OBJ={}
def obj(f): OBJ[f.__name__]=f; return f
def hub(): e=bpy.data.objects.new('hub',None); S.collection.objects.link(e); return e
sway=lambda h,A=28,tilt=0,z=0: (lambda c,s,i: (setattr(h,'rotation_euler',(math.radians(tilt),0,math.radians(A*c))), setattr(h,'location',(0,0,z+.07*s))))
GOLD=lambda: mat('ouro',(.92,.58,.20),.22,1)
@obj
def livros():
    h=hub(); paper=mat('papel',(.90,.84,.72),.8); gold=GOLD(); z=-.82
    for w,d,t,c,r in((1.75,1.25,.40,(.10,.22,.42),6),(1.62,1.18,.34,(.62,.16,.08),-9),(1.45,1.05,.44,(.07,.30,.24),12)):
        e=hub(); e.parent=h; e.location=(0,0,z+t/2); e.rotation_euler[2]=math.radians(r); m=mat('capa',c,.45)
        box('p',(w-.10,d-.10,t-.09),(.02,0,0),paper,.01,e)
        for s in(1,-1): box('c',(w,d,.045),(0,0,s*(t/2-.022)),m,.02,e)
        box('l',(.05,d,t),(-w/2+.02,0,0),m,.022,e); box('l2',(.02,d*.5,.03),(-w/2-.008,0,0),gold,0,e)
        z+=t+.005
    box('fita',(.10,.02,.55),(.35,-.60,-.15),mat('fita',(.95,.30,.06),.6),.008,h,(0,.12,0))
    stage(3.0); play(sway(h,30,0,.06))
@obj
def halter():
    h=hub(); e=hub(); e.parent=h; e.rotation_euler=(0,math.radians(18),0); steel=mat('aco',(.62,.64,.68),.22,1); rub=mat('borracha',(.045,.045,.052),.42); acc=mat('anel',(.96,.34,.06),.3)
    def cyl(r,l,x,m,bv=.05): 
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=l,vertices=96,location=(x,0,0),rotation=(0,math.pi/2,0)); o=bpy.context.object; o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=bv; b.segments=5; b.limit_method='ANGLE'; bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else bpy.ops.object.shade_smooth(); o.parent=e
    cyl(.085,2.3,0,steel,.02)
    for s in(1,-1): cyl(.62,.24,s*.62,rub,.07); cyl(.50,.20,s*.86,rub,.06); cyl(.14,.10,s*1.03,steel,.02); ring(.44,.022,(s*.745,0,0),acc,e,(0,math.pi/2,0)); ring(.34,.018,(s*.965,0,0),acc,e,(0,math.pi/2,0))
    stage(2.95); play(sway(h,38))
@obj
def tigela():
    h=hub(); cer=mat('ceramica',(.10,.12,.15),.25); b=lathe('tigela',smooth([(.0,-.80),(.40,-.80),(.46,-.72),(.80,-.45),(1.10,-.02),(1.14,.06)],50)+[(1.10,.08)]+smooth([(1.05,.0),(.74,-.42),(.40,-.62),(0,-.66)],40),cer); b.parent=h; ring(1.12,.022,(0,0,.065),GOLD(),h)
    def fruit(c,loc,r=.38,sq=.92,ro=.3,stem=True):
        o=ball(r,loc,mat('f',c,ro),h,(1,1,sq)); 
        if stem: box('cabo',(.035,.035,.16),(loc[0],loc[1],loc[2]+r*sq+.03),mat('cabo',(.16,.09,.03),.8),.01,h,(0,.25,0))
    fruit((.72,.05,.04),(-.45,-.30,.16),.42); fruit((.95,.36,.03),(.42,-.38,.14),.39,1,.5,False); fruit((.36,.58,.07),(.10,.42,.22),.43); fruit((.72,.05,.04),(.0,-.05,.55),.38)
    g=mat('uva',(.22,.05,.30),.18); rng=np.random.default_rng(3)
    for k in range(15): a=k*2.4; ball(.125,(.74+.20*math.cos(a)*(k%3)/2,.02+.22*math.sin(a),.20+.07*(k%5)),g,h)
    box('folha',(.26,.12,.015),(.10,.0,1.0),mat('folha',(.10,.38,.08),.5),.005,h,(.3,-.5,.5))
    stage(2.95,320,1.25); play(sway(h,34,0,-.08))
@obj
def vela():
    h=hub(); st=[mat('pedra',c,.55) for c in((.16,.16,.18),(.30,.27,.25),(.12,.13,.15))]
    for (r,zz,sq,x),m in zip(((.95,-.92,.30,0),(.74,-.50,.30,.05),(.55,-.16,.30,-.03)),st): ball(r,(x,0,zz),m,h,(1,.86,sq))
    wax=mat('cera',(.95,.86,.70),.45,emit=(1,.55,.2),es=.06); c=lathe('vela',[(0,0),(.27,0),(.28,.04),(.28,.54),(.25,.58),(.14,.55),(0,.54)],wax); c.parent=h; c.location=(-.02,0,.0)
    box('pavio',(.018,.018,.12),(-.02,0,.60),mat('pavio',(.05,.04,.03),.9),0,h)
    fo=mat('chama',(1,.5,.1),.5,emit=(1,.30,.03),es=1.5); fi=mat('miolo',(1,.9,.5),.5,emit=(1,.72,.22),es=1.6)
    flame=lambda m,k: lathe('ch',[(0,0)]+[(k*.115*math.sin(math.pi*q)**.8*(1-q*.55),k*.50*q) for q in np.linspace(.04,.99,26)]+[(0,k*.5)],m)
    a,b=flame(fo,1),flame(fi,.55); l=bpy.data.lights.new('f','POINT'); l.color=(1,.5,.2); l.shadow_soft_size=.1; lo=bpy.data.objects.new('f',l); S.collection.objects.link(lo); lo.location=(0,-.25,.95)
    def mv(cc,s,i):
        u=math.pi*i/HALF; w=.5*math.sin(3*u)*math.sin(u)+.3*math.cos(5*u)
        for o in(a,b): o.location=(-.02,0,.60); o.scale=(1-.08*w,1-.08*w,1+.16*w); o.rotation_euler=(0,.13*math.sin(4*u)*math.sin(u)+.05*cc,0)
        l.energy=26+7*w; h.rotation_euler[2]=math.radians(10*cc)
    stage(2.85); play(mv)
@obj
def trofeu():
    h=hub(); g=GOLD(); c=lathe('taca',smooth([(.10,-.52),(.13,-.36),(.10,-.24),(.22,-.10),(.56,.18),(.72,.62),(.76,1.02)],60)+[(.70,1.02)]+smooth([(.66,.64),(.50,.24),(.16,.0),(0,-.04)],40),g); c.parent=h
    p=lathe('pe',[(0,-.62),(.42,-.62),(.42,-.56),(.16,-.50),(0,-.50)],g); p.parent=h; b=lathe('base',[(0,-1.14),(.56,-1.14),(.58,-1.10),(.54,-.66),(.50,-.62),(0,-.62)],mat('marmore',(.05,.05,.06),.18),96); b.parent=h
    for s in(1,-1): ring(.30,.05,(s*.76,0,.56),g,h,(math.pi/2,0,0))
    ring(.765,.03,(0,0,1.02),g,h); v=[(math.cos(math.pi/2+k*math.pi/5)*(.22 if k%2==0 else .095),math.sin(math.pi/2+k*math.pi/5)*(.22 if k%2==0 else .095)) for k in range(10)]
    me=bpy.data.meshes.new('e'); me.from_pydata([(x,0,y) for x,y in v]+[(x,.05,y) for x,y in v]+[(0,-.05,0)],[],[[20,k,(k+1)%10] for k in range(10)]+[[k,(k+1)%10,(k+1)%10+10,k+10] for k in range(10)]); o=bpy.data.objects.new('e',me); S.collection.objects.link(o); me.materials.append(mat('estrela',(.96,.34,.06),.3)); o.parent=h; o.location=(0,-.80,.60); o.rotation_euler=(math.radians(-14),0,0)
    stage(2.95); play(sway(h,32))
@obj
def sino():
    h=hub(); h.location=(0,0,1.05); g=GOLD(); b=lathe('sino',smooth([(.0,-.10),(.22,-.13),(.42,-.34),(.50,-.80),(.60,-1.25),(.86,-1.60)],60)+[(.86,-1.68),(.80,-1.68)]+smooth([(.54,-1.25),(.44,-.80),(.34,-.38),(0,-.2)],40),g); b.parent=h
    ring(.13,.045,(0,0,.02),g,h,(math.pi/2,0,0)); ring(.67,.02,(0,0,-1.34),mat('aro',(.96,.34,.06),.3),h)
    k=hub(); k.parent=h; box('haste',(.04,.04,1.2),(0,0,-1.1),g,0,k); ball(.17,(0,0,-1.72),g,k)
    def mv(c,s,i): h.rotation_euler=(0,math.radians(15*c),math.radians(14*c)); k.rotation_euler=(0,math.radians(-9*c),0)
    stage(2.95); play(mv)
@obj
def cartas():
    h=hub(); P=mat('carta',(.93,.90,.85),.5); cs=[]
    for k,c in enumerate(((.10,.30,.60),(.10,.42,.30),(.96,.34,.06))):
        e=hub(); e.parent=h; cs.append(e); box('c',(1.12,.045,1.52),(0,0,0),P,.02,e); box('f',(1.12,.02,.34),(0,-.018,.55),mat('f',c,.4),.008,e)
        for q,w in enumerate((.72,.72,.46)): box('t',(w,.012,.055),(-(.72-w)/2,-.027,.14-q*.19),mat('t',(.45,.42,.40),.7),.004,e)
        box('m',(.22,.012,.22),(.28,-.027,-.48),mat('m',c,.4),.01,e)
    def mv(c,s,i):
        for k,e in enumerate(cs): q=k-1; e.location=(q*(.40+.10*s),-q*.20,-.05*abs(q)+.06*math.sin(math.pi*i/HALF+k)); e.rotation_euler=(0,math.radians(q*(13+5*s)),math.radians(-4))
        h.rotation_euler[2]=math.radians(20*c)
    stage(2.9); play(mv)
@obj
def calendario():
    h=hub(); e=hub(); e.parent=h; e.rotation_euler=(math.radians(-10),0,0); W=mat('folha',(.94,.91,.86),.55); acc=mat('ac',(.96,.34,.06),.35); G_=mat('q',(.70,.66,.62),.6)
    box('b',(1.75,.30,1.70),(0,.06,-.05),mat('corpo',(.10,.11,.13),.35),.05,e); box('p',(1.62,.05,1.56),(0,-.12,-.07),W,.02,e); box('t',(1.62,.07,.36),(0,-.125,.55),acc,.02,e)
    for r in range(4):
        for c in range(6): box('d',(.17,.02,.17),(-.62+c*.248,-.15,.18-r*.235),acc if (r,c)==(1,2) else G_,.02,e)
    for x in(-.5,0,.5): ring(.11,.028,(x,-.02,.82),mat('m',(.7,.72,.76),.2,1),e,(0,math.pi/2,0))
    stage(2.85); play(sway(h,30,0,.02))
@obj
def engrenagem():
    h=hub(); N=10; pts=[]
    for k in range(N):
        for da,r in((-.5,.80),(-.27,.80),(-.19,1.06),(.19,1.06),(.27,.80)): a=(k+da)*2*math.pi/N; pts.append((r*math.cos(a),r*math.sin(a)))
    n_=len(pts); inn=[(.36*math.cos(math.atan2(y,x)),.36*math.sin(math.atan2(y,x))) for x,y in pts]; T=.17
    v=[(x,s*T,y) for s in(-1,1) for x,y in pts]+[(x,s*T,y) for s in(-1,1) for x,y in inn]; f=[]
    for k in range(n_): j=(k+1)%n_; f+=[(k,j,2*n_+j,2*n_+k),(n_+j,n_+k,3*n_+k,3*n_+j),(j,k,n_+k,n_+j),(2*n_+k,2*n_+j,3*n_+j,3*n_+k)]
    me=bpy.data.meshes.new('g'); me.from_pydata(v,[],f); me.validate(); o=bpy.data.objects.new('g',me); S.collection.objects.link(o); me.materials.append(mat('aco',(.60,.62,.66),.26,1)); bv=o.modifiers.new('b','BEVEL'); bv.width=.035; bv.segments=4; bv.limit_method='ANGLE'; o.parent=h
    ring(.58,.035,(0,-T,0),mat('aro',(.96,.34,.06),.3),h,(math.pi/2,0,0)); e=hub(); h.parent=e
    def mv(c,s,i): h.rotation_euler=(0,math.radians(36*c),0); e.rotation_euler[2]=math.radians(24+14*c)
    stage(2.75); play(mv)
if WHAT in OBJ: OBJ[WHAT]()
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
    for k in (['push','inferior'] if SAMPLE else [q for q in SETS if len(sys.argv)<=4 or q in sys.argv[4].split(',')]):
        a=np.zeros(len(r))
        for g_ in SETS[k]: a=np.maximum(a,M.get(g_,0*a))
        c=np.array([.235,.205,.20])*(1-a[:,None])*(1-.72*((band(z,.60,1.0,.006)*(ax<.27)))[:,None])+np.array([.93,.22,.045])*a[:,None]; rgba=np.c_[c,np.ones(len(r))]
        col.data.foreach_set('color',rgba.astype(np.float32).ravel()); me.update(); mid=180 if k in BACK else 0; S.cycles.samples=24; S.cycles.use_denoising=False; S.cycles.max_bounces=3; S.render.use_persistent_data=True
        for i in ([20] if SAMPLE else range(HALF+1)): o.rotation_euler[2]=math.radians(mid+42*math.cos(math.pi*i/HALF)); shoot(f'corpo-{k}-{i:03d}')
