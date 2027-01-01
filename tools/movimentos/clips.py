"""One entry per stretch. World: metres, z up, the person faces -y when standing, +x is his left. The side being stretched is the LEFT one."""
import numpy as np
from engine import H,L,Rx,Ry,Rz,n,HIP0
A=lambda *v: np.array(v,float)
FLOOR=dict(size=[.95,2.3,.02],pos=[0,0,-.011],color='#c9b79c',noshadow=True)
def mat(y=0,x=0,l=2.1,w=.9): return dict(size=[w,l,.018],pos=[x,y,-.0105],color='#5c4a48',noshadow=True)
def arms(P,X,t=.985): # residuals: both arms (almost) straight
    return [np.linalg.norm(np.asarray(P['hand_'+s])-X['upperarm_'+s])/(L['ua'+s]+L['la'+s])-t for s in 'lr' if P['hf_'+s]=='world']
flat=lambda s,x,y: {'hand_'+s:[x,y,.045],'hdir_'+s:[0,-1,0],'palm_'+s:[0,0,-1],'elbow_'+s:[(.5 if s=='l' else -.5),1,.2],'curl_'+s:.05}
def kneel(s,x,y=0): return {'foot_'+s:[x,y+.44,.055],'toe_'+s:[0,1,-.05],'top_'+s:[0,0,-1],'kp_'+s:[x,y,.05]}
def foot(s,x,y,out=0): sg=1 if s=='l' else -1; return {'foot_'+s:[x,y,.074],'toe_'+s:[sg*np.sin(np.radians(out)),-np.cos(np.radians(out)),0],'top_'+s:[0,0,1],'knee_'+s:[sg*np.sin(np.radians(out)),-1,.2]}
quad={**flat('l',.2,-.47),**flat('r',-.2,-.47),**kneel('l',.12),**kneel('r',-.12),'pos':[0,0,.485],'pitch':86}
kneeres=lambda P,X:[2*(X['calf_l'][2]-.05),2*(X['calf_r'][2]-.05),2*X['calf_l'][1],2*X['calf_r'][1]]
CLIPS={
 'padrao':dict(dur=1,pose=[(0,{}),(1,{})],sheet=[0],cam=[1.5,-4.6,1.3],look=[0,0,.88],boxes=[]),
 'gato-camelo':dict(dur=8,cam=[4.1,-1.4,1.05],look=[0,-.06,.33],boxes=[mat(-.05)],sheet=[0,.25,.5,.75],
   pose=[(0,{**quad,'nf':-8,'hf':-6}),(.05,{}),(.32,{'pitch':50,'sf':[20,22,16],'nf':24,'hf':20}),(.42,{}),(.78,{'pitch':102,'sf':[-12,-12,-12],'nf':-22,'hf':-14}),(.88,{}),(1,{**quad,'sf':[0,0,0],'nf':-8,'hf':-6})],
   fit=dict(vars=[('pos',1),('pos',2),('pitch',None)],res=lambda P,R,X,t:np.array(arms(P,X)+kneeres(P,X)))),

}
def on(b,s,p,d,pal,el,curl=.3): return {'hf_'+s:b,'hand_'+s:p,'hdir_'+s:d,'palm_'+s:pal,'elbow_'+s:el,'curl_'+s:curl}
def hip(P,s): # hip joint in the world for a pose
    R=Rz(P['yaw'])@Rx(P['pitch'])@Ry(P['lean'])@Rz(P['tw']); return np.asarray(P['pos'],float)+R@(H['thigh_'+s]-HIP0),R
def leg(P,s,th,sh,local=True,toe=None): # leg by directions: thigh and shank, in the pelvis frame if local
    h,R=hip(P,s); R=R if local else np.eye(3); a=R@n(th); b=R@n(sh); k=h+a*L['th'+s]; P['foot_'+s]=k+b*L['sh'+s]; P['kp_'+s]=None
    pl=a-(a@n(a+b*1.03))*n(a+b*1.03); P['knee_'+s]=pl if np.linalg.norm(pl)>.03 else R@A(0,-1,0); P['lf_'+s]='world'
    f=n(P['knee_'+s]) if toe is None else R@n(toe); P['toe_'+s]=n(f-(f@b)*b+ .25*b); P['top_'+s]=-b; return P
def sweep(keys):
    """keys: [(t, {name: value})] for the free variables of a clip."""
    from engine import ease
    def f(t):
        full=[];c={}
        for k,d in keys: c={**c,**d}; full.append((k,c))
        for (a,x),(b,y) in zip(full,full[1:]):
            if a<=t<=b: w=ease((t-a)/(b-a+1e-9)); return {k:np.asarray(x[k],float)*(1-w)+np.asarray(y[k],float)*w for k in x}
        return full[-1][1]
    return f
from engine import BASE
def B(**k): return {**BASE,**k}
def two(a,b,up=.38,hold=.5): return sweep([(0,a),(.04,a),(up,b),(hold+.08,b),(.96,a),(1,a)])

# 2 thoracic rotation: left hand on the nape
def rot_t(t):
    a=two(dict(a=-34),dict(a=52))(t)['a']; P=B(**{**quad,'nf':-6,'hf':-4}); 
    P.update(on('head','l',[.105,.066,1.605],[-1,-.02,.38],[-.05,-1,0],[1,.25,-.25],.55)); P['hand_r']=[-.10,-.47,.045]
    P.update(st=[a*.12,a*.36,a*.42],nt=a*.12,ht=a*.10,tw=a*.06,pitch=86); return P
# 3 half kneeling hip flexor, left knee down
def flexor(t):
    v=two(dict(y=.03,p=2,s=0),dict(y=-.17,p=-9,s=3))(t); y=float(v['y']); P=B(**{**kneel('l',.11),**foot('r',-.12,-.50)})
    P.update(pos=[0,y,.05+np.sqrt(.432**2-y*y)-.0],pitch=float(v['p']),sf=[v['s']]*3)
    for s,g in(('l',1),('r',-1)): P.update(on('pelvis',s,[g*.215,.035,1.03],[-g*.25,-1,-.35],[-g,0,-.1],[g*1,.9,.15],.5))
    return P
# 4 world's greatest stretch, left foot in front
def mundo(t):
    v=sweep([(0,dict(a=0,e=0)),(.05,{}),(.22,dict(e=1)),(.29,{}),(.42,dict(e=0)),(.66,dict(a=1)),(.76,{}),(1,dict(a=0))])(t); a,e=float(v['a']),float(v['e'])
    P=B(**foot('l',.17,-.47,6)); P.update(pos=[0,.0,.40-.04*e],pitch=76+7*e,sf=[4+3*e,5+4*e,5+4*e],nf=-14+6*e,hf=-8)
    P.update({'foot_r':[-.12,.80,.155],'toe_r':[0,-.30,-1],'top_r':[0,-1,.30],'knee_r':[0,-.35,-1],'tb_r':62})
    P.update(flat('r',-.20,-.56)); 
    tw=62*a; P.update(st=[tw*.15,tw*.40,tw*.45],nt=tw*.25,ht=tw*.3)
    down=A(.02,-.52,.06); el=A(.03,-.36,.20)
    lo=down*(1-e)+el*e
    th=np.pi*.5*a # arc from the floor, out to the side, up to the ceiling
    R,X=__import__('engine').solve({**P,'hand_l':lo})[:2]; sh=X['upperarm_l']; 
    arc=sh+.60*A(np.sin(a*np.pi*.97)*.85+.05,-.10-.25*np.sin(a*np.pi),-np.cos(a*np.pi)); w=np.clip(a*2,0,1); w=w*w*(3-2*w)
    P['hand_l']=lo*(1-w)+arc*w; d=n(P['hand_l']-sh)
    P['hdir_l']=n(A(-.15,-1,-.05)*(1-w)+d*w); pal=A(0,0,-1)*(1-w)+n(A(a,1-.7*a,0))*w; P['palm_l']=pal; P['curl_l']=.1
    P['elbow_l']=n(A(.6,.7,-.1)*(1-w)+A(.3,.8,-.3)*w); return P
# 5 hip 90/90, left leg in front
def h90(t):
    v=two(dict(p=4,s=2),dict(p=38,s=7))(t); p=float(v['p']); P=B(pos=[0,.0,.115],pitch=p,yaw=14,sf=[v['s']]*3,nf=-p*.2,hf=-p*.12)
    kl,al=A(.40,-.30,.065),None; h,_=hip(P,'l'); d=n(kl-h); kl=h+d*L['thl']; sd=n(np.cross(A(0,0,1),A(d[0],d[1],0)))*-1; al=kl+n(sd*A(1,1,0)+A(0,0,-.04))*L['shl']; al[2]=.05
    P.update(foot_l=al,kp_l=kl,toe_l=n(A(d[0],d[1],0)*.8+n(al-kl)*.5),top_l=-n(al-kl))
    h,_=hip(P,'r'); d=n(A(-.52,-.06,.065)-h); kr=h+d*L['thr']; ar=kr+n(A(.10,1,-.03))*L['shr']; ar[2]=.055
    P.update(foot_r=ar,kp_r=kr,toe_r=n(A(-.6,.8,0)),top_r=n(A(-.1,-1,.0)))
    k=(p-4)/34
    P.update({**flat('l',.29+.06*k,-.34-.23*k),**flat('r',-.07+.03*k,-.37-.22*k)}); 
    for s in 'lr': P['hand_'+s][2]=.15-.09*k; P['hdir_'+s]=[0,-1,-.25*(1-k)]
    return P
# 6 ankle, left foot by the wall
WALL=-.735
def torn(t):
    v=two(dict(k=-.44),dict(k=WALL+.063),.36,.44)(t); P=B(**{**kneel('r',-.12,-.02),**foot('l',.12,-.45)}); P['kp_l']=None
    k=float(v['k']); kz=.074+np.sqrt(max(L['shl']**2-(k+.45)**2,0)); w=(k+.44)/(WALL+.063+.44)
    # hip: thigh length away from the front knee, on the circle around the kneeling knee
    b=None
    for y in np.linspace(.12,-.40,600):
        z=.05+np.sqrt(max(L['thr']**2-(y+.02)**2,0)); q=np.hypot(y-k,z-kz)-L['thl']
        if b is None or abs(q)<abs(b[0]): b=(q,y,z)
    P.update(pos=[0,b[1],b[2]],pitch=11+5*w,sf=[2,2,2],nf=-3,knee_l=[0,-1,.3])
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*.20,WALL+.03+.0,.96],'hdir_'+s:[0,-.03,1],'palm_'+s:[0,-1,0],'elbow_'+s:[g*.5,.2,-1],'curl_'+s:.05})
    return P
# 7 hamstring floss on the back, left leg
SUP=dict(pitch=-90,sf=[0,-2,-4],nf=-14,hf=9,pos=[0,0,.092])
def bent(P,s,x=.13,y=-.50,): P.update({'foot_'+s:[x if s=='l' else -x,y,.074],'toe_'+s:[0,-1,0],'top_'+s:[0,0,1],'knee_'+s:[0,-.3,1],'kp_'+s:None}); return P
def fio(t):
    k=float(two(dict(k=95),dict(k=17),.42,.46)(t)['k']); P=B(**SUP); bent(P,'r'); a=np.radians(k)
    leg(P,'l',[0,-1,-.02],[0,np.sin(a),np.cos(a)*-1+0],True) if False else leg(P,'l',[0,.30,1],[0,.30-np.sin(a),np.cos(a)],False,[0,1,0])
    P['knee_l']=[0,1,.4]; b=P['top_l']; P['toe_l']=n(A(0,-b[2],b[1])-.2*b) # toes towards the head side of the shin
    P.update(on('thigh_l','l',[.20,.075,.70],[-.75,.45,-.2],[-.5,-.9,0],[.8,.5,1],.7)); P.update(on('thigh_l','r',[.065,.075,.68],[.75,.45,-.2],[.5,-.9,0],[-.8,.5,1],.7)); return P
# 8 deep squat holding a post
def agacha(t):
    v=sweep([(0,dict(d=0,x=0)),(.04,{}),(.28,dict(d=1)),(.36,{}),(.48,dict(x=.075)),(.60,dict(x=-.075)),(.70,dict(x=0)),(.96,dict(d=0)),(1,{})])(t); d,x=float(v['d']),float(v['x'])
    P=B(**{**foot('l',.20,-.02,22),**foot('r',-.20,-.02,22)}); P.update(pos=[x,.02+.17*np.sin(d*np.pi*.62),.925-.64*d],pitch=12+20*d,sf=[3*d]*3,nf=-8*d,hf=-8*d,lean=0)
    for s,g in(('l',1),('r',-1)): P['knee_'+s]=[g*.55,-1,.25]; P.update({'hand_'+s:[g*.075,-.49,1.16-.42*d],'hdir_'+s:[-g*.25,-1,.15],'palm_'+s:[-g*1,-.25,0],'elbow_'+s:[g*.6,.1,-1],'curl_'+s:1.0})
    return P
# 9 wall slide, back to the wall at y=+WB
WB=.115
def desliza(t):
    k=float(two(dict(k=0),dict(k=1),.40,.48)(t)['k']); P=B(**{**foot('l',.12,-.16,8),**foot('r',-.12,-.16,8)}); P.update(pos=[0,.0,.915],pitch=0,sf=[-1,0,1],nf=2)
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*(.445-.12*k),WB-.035,1.49+.36*k],'hdir_'+s:[-g*.05*k,.0,1],'palm_'+s:[0,-1,0],'elbow_'+s:[g*1,.30,-1],'curl_'+s:.12})
    return P
# 10 glute bridge
def ponte(t):
    k=float(two(dict(k=0),dict(k=1),.34,.52)(t)['k']); P=B(**{**SUP,'nf':-14+27*k,'hf':9+5*k}); bent(P,'l',.13,-.42); bent(P,'r',.13,-.42)
    P.update(pos=[0,-.012*k,0.092+.235*k],pitch=-90-27*k,sf=[3*k,-2+5*k,-4+8*k]); 
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*.31,.03,.035],'hdir_'+s:[0,-1,0],'palm_'+s:[0,0,-1],'elbow_'+s:[g,.0,.35],'curl_'+s:.1})
    return P
# evening
def crianca(t):
    k=float(sweep([(0,dict(k=0)),(.04,{}),(.34,dict(k=1)),(.76,{}),(1,dict(k=0))])(t)['k']); br=np.sin((t-.34)/.42*2*np.pi*1.5)*.5+.5 if .34<t<.76 else 0
    w=min(1,max(0,(t-.34)/.05),max(0,(.76-t)/.05)) if .34<t<.76 else 0; br*=w
    P=B(**quad); 
    for s,g in(('l',1),('r',-1)): P.update({**kneel(s,g*(.20)),'foot_'+s:[g*.11,.43,.055]}); P.update(flat(s,g*.21,-.49-.12*k))
    th=np.radians(90-64*k); P.update(pos=[0,.42*np.cos(th),.05+.42*np.sin(th)],pitch=80+5*k,sf=[(5+2*br)*k,(6+2*br)*k,(5+1*br)*k],nf=-6+8*k,hf=-4+10*k)
    P['belly']=.5*br; return P
def fig4(t):
    k=float(two(dict(k=0),dict(k=1),.36,.56)(t)['k']); P=B(**SUP); a=np.radians(99+22*k)
    P.update(pitch=-90-5*k,sf=[1,0,-1]); leg(P,'r',[0,-np.cos(a),np.sin(a)],[0,-np.cos(a-1.62),np.sin(a-1.62)],False,[0,.3,1]) 
    P.update(lf_l='thigh_r',foot_l=[-.085,-.135,.60],knee_l=[1,0,0],kp_l=hip(P,'l')[0]+A(.36,-.05+.12*k,.22+.03*k),toe_l=[-.75,-.35,.1],top_l=[-.6,-.75,.1])
    P.update(on('thigh_r','r',[-.22,.075,.73],[.7,.45,-.2],[.5,-.9,0],[-.8,.5,1],.7)); P.update(on('thigh_r','l',[-.065,.075,.75],[-.7,.45,-.2],[-.5,-.9,0],[.8,.5,1],.7)); return P
def toalha(t):
    k=float(two(dict(k=22),dict(k=80),.40,.60)(t)['k']); P=B(**SUP); a=np.radians(k); d=A(0,-np.cos(a),np.sin(a)); 
    leg(P,'l',d,n(d+.05*A(0,-np.sin(a),-np.cos(a))),False,[0,np.sin(a),np.cos(a)]); P['knee_l']=[0,np.sin(a),np.cos(a)]; P['toe_l']=n(A(0,np.sin(a),np.cos(a))+.05*d); P['top_l']=-d
    h,_=hip(P,'r'); P.update(foot_r=[-.13,h[1]-.872,.065],toe_r=[-.25,-.25,1],top_r=[0,1,.2],knee_r=[-.2,0,1])
    f=P['foot_l']+.03*d+.10*n(P['toe_l']); sh=A(0,.46,.12)
    for s,g in(('l',1),('r',-1)):
        q=A(.11+g*.05,0,0)*1; tgt=sh+n(f-sh)*.44; tgt[0]=.06+g*.09; P.update({'hand_'+s:tgt,'hdir_'+s:n(n(f-sh)*.6+A(-g*.6,0,0)),'palm_'+s:n(A(-g*.4,.3,-.9)),'elbow_'+s:[g*1,.5,-.5],'curl_'+s:1.1})
    return P
def towel(R,X,E):
    f=X['foot_l']; toe=R['foot_l']@A(0,-1,0); sole=R['foot_l']@A(0,0,-1); m=f+toe*.105
    g={s:X['hand_'+s]+R['hand_'+s]@(E.HANDDIR[s][0]*.075+E.HANDDIR[s][1]*.03) for s in 'lr'}; up=n(g['l']+g['r']-2*m)
    a=lambda s,k: m+A(k*.058,0,0)+toe*.0
    out=lambda s: g[s]-n(m-g[s])*.10+A(0,0,-.05)
    return [out('r'),g['r'],a('r',-1)-sole*.02,m+A(-.045,0,0)+sole*.060,m+sole*.066,m+A(.045,0,0)+sole*.060,a('l',1)-sole*.02,g['l'],out('l')]
def torcao(t):
    k=float(sweep([(0,dict(k=0)),(.05,{}),(.36,dict(k=1)),(.68,{}),(.97,dict(k=0)),(1,{})])(t)['k']); a=74*k # pelvis rolls to his left
    P=B(**SUP); P.update(tw=a,pos=[-.035*k,0,.092+.055*k]); f=np.radians(55+30*k); kn=np.radians(112-12*k)
    for s,g in(('l',1),('r',-1)): leg(P,s,[.02*g+(.16*k if s=='r' else 0),-np.sin(f),-np.cos(f)],[0,-np.sin(f-kn),-np.cos(f-kn)],True)
    P.update(st=[-a*.30,-a*.36,-a*.32],nt=-a*.42,ht=-a*.40)
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*.66,.48,.045],'hdir_'+s:[g,.05,0],'palm_'+s:[0,0,1],'elbow_'+s:[0,-1,.0],'curl_'+s:.25})
    return P
def porta(t):
    k=float(two(dict(k=0),dict(k=1),.36,.60)(t)['k']); P=B(**{**foot('l',.09,-.19,4),**foot('r',-.12,.20,10)}); y=.13-.25*k
    P.update(pos=[0,y,.868-.045*k],pitch=3+3*k,foot_r=[-.12,.33,.074+.035*k],toe_r=[-.15,-1,-.28*k],top_r=[0,-.28*k,1],tb_r=18*k,sf=[0,-1,-1])
    for s,g in(('l',1),('r',-1)): P.update({'hand_'+s:[g*.465,.055,1.60],'hdir_'+s:[0,-.05,1],'palm_'+s:[0,-1,0],'elbow_'+s:[g*.75,.35,-1],'curl_'+s:.12})
    return P
def respira(t):
    b=float(sweep([(0,dict(b=0)),(.4,dict(b=1)),(1,dict(b=0))])(t)['b']); P=B(**SUP); bent(P,'l',.13,-.46); bent(P,'r',.13,-.46); P.update(belly=1.15*b,chest=.3*b)
    P.update(on('spine_01','l',[.115,-.165-.036*b,1.06],[-1,-.12,.10],[0,1,0],[1,.55,.3],.25)); P.update(on('spine_03','r',[-.10,-.165-.002*b,1.29],[1,-.10,.12],[0,1,0],[-1,.6,-.2],.25)); return P
side=lambda x=4.4,y=-1.4,z=1.25: [x,y,z]
CLIPS.update({
 'rotacao-toracica':dict(dur=8,pose=rot_t,cam=[2.9,-3.7,1.35],look=[0,-.10,.36],boxes=[mat(-.05)],fit=CLIPS['gato-camelo']['fit'] and dict(vars=[('pos',1),('pos',2),('pitch',None)],res=lambda P,R,X,t:np.array([np.linalg.norm(np.asarray(P['hand_r'],float)-X['upperarm_r'])/(L['uar']+L['lar'])-.985]+kneeres(P,X)))),
 'flexor-quadril':dict(dur=8,pose=flexor,cam=[4.7,-1.5,1.2],look=[0,-.12,.62],boxes=[mat(0)]),
 'maior-alongamento':dict(dur=16,pose=mundo,cam=[3.6,-3.4,1.4],look=[0,.05,.42],boxes=[mat(.15,l=2.3)],sheet=[0,.3,.5,.62,.77],fit=dict(vars=[('pos',1),('pos',2)],res=lambda P,R,X,t:np.array([np.linalg.norm(np.asarray(P['hand_r'],float)-X['upperarm_r'])/(L['uar']+L['lar'])-.97]))),
 'quadril-90-90':dict(dur=8,pose=h90,cam=[2.3,-4.0,1.7],look=[0,-.12,.33],boxes=[mat(-.05,w=1.4)]),
 'tornozelo-parede':dict(dur=7,pose=torn,cam=[4.7,1.0,1.15],look=[0,-.22,.58],boxes=[mat(.1,l=1.5),dict(size=[1.3,.08,3],pos=[0,WALL-.04,1.48],color='#5a4844')],key=[1.8,2.4,3.2]),
 'fio-dental':dict(dur=6,pose=fio,cam=[4.5,-1.9,1.3],look=[0,.05,.42],boxes=[mat(0)]),
 'agachamento-apoio':dict(dur=12,pose=agacha,cam=[3.4,-3.9,1.4],look=[0,-.1,.80],fov=26,boxes=[dict(size=[.05,.05,1.75],pos=[0,-.575,.865],color='#a5794f')],sheet=[0,.2,.32,.48,.6]),
 'deslizamento-parede':dict(dur=8,pose=desliza,cam=[1.5,-5.2,1.35],look=[0,0,1.02],fov=26,boxes=[dict(size=[9,.08,4],pos=[0,WB+.04,1.98],color='#6b5650')]),
 'ponte-gluteo':dict(dur=7,pose=ponte,cam=[4.5,-1.7,1.2],look=[0,.05,.30],boxes=[mat(0)],fit=dict(vars=[('pos',1),('pos',2)],range=.12,res=lambda P,R,X,t:np.array([X['neck_01'][1]-.55,X['neck_01'][2]-.092]))),
 'postura-crianca':dict(dur=12,pose=crianca,cam=[4.5,-1.7,1.25],look=[0,-.12,.30],boxes=[mat(-.1,l=2.2)],sheet=[0,.18,.34,.5]),
 'figura-4':dict(dur=8,pose=fig4,cam=[2.6,-3.6,2.3],look=[0,.02,.34],boxes=[mat(0)]),
 'posterior-toalha':dict(dur=9,pose=toalha,towel=towel,cam=[4.7,-1.3,1.25],look=[0,-.10,.48],boxes=[mat(-.05,l=2.3)]),
 'torcao-deitada':dict(dur=10,pose=torcao,cam=[2.0,-3.9,2.6],look=[0,.12,.15],boxes=[mat(.1,w=1.6)]),
 'peitoral-porta':dict(dur=8,pose=porta,cam=[2.7,4.2,1.6],look=[0,0,1.0],fov=27,key=[1.7,2.4,3.4],boxes=[dict(size=[.13,.10,2.2],pos=[g*.465,-.02,1.09],color='#b08a62') for g in(1,-1)]+[dict(size=[1.06,.10,.12],pos=[0,-.02,2.25],color='#b08a62')]),
 'respiracao':dict(dur=10,pose=respira,cam=[4.3,-1.9,1.2],look=[0,.12,.24],fov=21,boxes=[mat(0)],sheet=[0,.2,.4,.7]),
})
