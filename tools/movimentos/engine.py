"""Poses the body: forward kinematics for the trunk, IK for limbs, twist-aware dual-quaternion skinning."""
import numpy as np
from body import V,G,J,WM,names,idx
rad=np.radians
def n(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-12)
def Rx(a): c,s=np.cos(rad(a)),np.sin(rad(a)); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a): c,s=np.cos(rad(a)),np.sin(rad(a)); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a): c,s=np.cos(rad(a)),np.sin(rad(a)); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def axis(u,a): # a in radians
    u=n(u); K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def swing(a,b):
    a,b=n(a),n(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-9 else axis(c,np.arctan2(s,a@b))
def frame(d,h): d=n(d); h=n(h-(np.dot(h,d))*d); return np.stack([d,h,np.cross(d,h)],1)
H={k:(np.zeros(3) if J[k][0] is None else J[k][0]) for k in names}; PAR={k:J[k][2] for k in names}
HIP0=(H['thigh_l']+H['thigh_r'])/2
HANDDIR={};FOOT={}
for s in 'lr':
    f=n(H['middle_01_'+s]-H['hand_'+s]); a=H['index_01_'+s]-H['pinky_01_'+s]; a=n(a-(a@f)*f)
    pal=np.cross(f,a)*(1 if s=='l' else -1)
    # palm faces the thigh at rest (towards the midline)
    if pal[0]*(1 if s=='l' else -1)>0: pal=-pal
    HANDDIR[s]=(f,pal); FOOT[s]=(np.array([0,-1.,0]),np.array([0,0,1.]))
L={}
for s in 'lr':
    L['ua'+s]=np.linalg.norm(H['lowerarm_'+s]-H['upperarm_'+s]); L['la'+s]=np.linalg.norm(H['hand_'+s]-H['lowerarm_'+s])
    L['th'+s]=np.linalg.norm(H['calf_'+s]-H['thigh_'+s]); L['sh'+s]=np.linalg.norm(H['foot_'+s]-H['calf_'+s])
def ik(p,t,l1,l2,pole):
    d=t-p; D=np.linalg.norm(d); D2=min(D,(l1+l2)*.9995); D2=max(D2,abs(l1-l2)+.02); u=d/D
    a=(l1*l1-l2*l2+D2*D2)/(2*D2); h=np.sqrt(max(l1*l1-a*a,0)); q=pole-(pole@u)*u; q=n(q)
    return p+u*a+q*h, p+u*D2, D-D2
BASE=dict(pos=[0,0,HIP0[2]],pitch=0,yaw=0,lean=0,tw=0, sf=[0,0,0],ss=[0,0,0],st=[0,0,0], nf=0,nt=0,ns=0,hf=0,ht=0, belly=0,chest=0, clav_l=0,clav_r=0,
  curl_l=.35,curl_r=.35)
for s,x in(('l',1),('r',-1)):
    BASE['hand_'+s]=H['hand_'+s]; BASE['hdir_'+s]=HANDDIR[s][0]; BASE['palm_'+s]=HANDDIR[s][1]; BASE['elbow_'+s]=[x*.6,1,0]
    BASE['foot_'+s]=H['foot_'+s]; BASE['toe_'+s]=[0,-1,0]; BASE['top_'+s]=[0,0,1]; BASE['knee_'+s]=[0,-1,0]; BASE['tb_'+s]=0
    BASE['hf_'+s]='world'; BASE['kp_'+s]=None; BASE['lf_'+s]='world'
def lerp(a,b,w):
    if isinstance(a,str) or a is None: return a
    return np.asarray(a,float)*(1-w)+np.asarray(b,float)*w
def ease(w): return w*w*w*(w*(w*6-15)+10)*.55+(3*w*w-2*w**3)*.45
def at(keys,t):
    """keys: [(time, dict)]; loops. Values a key omits carry over from the previous one."""
    full=[];cur=dict(BASE)
    for k,d in keys: cur={**cur,**d}; full.append((k,cur))
    T=[k for k,_ in full]
    for i in range(len(full)-1):
        if T[i]<=t<=T[i+1]:
            w=ease((t-T[i])/(T[i+1]-T[i]+1e-9)); a,b=full[i][1],full[i+1][1]; return {k:lerp(a[k],b[k],w) for k in a}
    return full[-1][1]
def solve(P):
    R={};X={}
    R['pelvis']=Rz(P['yaw'])@Rx(P['pitch'])@Ry(P['lean'])@Rz(P['tw'])
    X['pelvis']=np.asarray(P['pos'],float)+R['pelvis']@(H['pelvis']-HIP0)
    def child(k,Rl):
        q=PAR[k]; X[k]=X[q]+R[q]@(H[k]-H[q]); R[k]=R[q]@Rl
    for i in range(3): child('spine_0%d'%(i+1),Rz(P['st'][i])@Rx(P['sf'][i])@Ry(P['ss'][i]))
    child('neck_01',Rz(P['nt'])@Rx(P['nf'])@Ry(P['ns'])); child('head',Rz(P['ht'])@Rx(P['hf']))
    TW={};miss={}
    def fr(b,p): return p if b=='world' else X[b]+R[b]@(p-H[b])
    def dr(b,p): return p if b=='world' else R[b]@p
    def limb(up,lo,end,tgt,pole,Rend_f,l1,l2,rest_hinge,parentR):
        mid,e,m=ik(X[up],tgt,l1,l2,n(pole)); d1=n(mid-X[up]); d2=n(e-mid)
        # normal of the plane of the bend: stays defined when the limb is straight or points along the pole
        u=n(tgt-X[up]); q=n(pole); hp=n(np.cross(q-(q@u)*u,u))
        r1=n(H[lo]-H[up]); r2=n(H[end]-H[lo])
        R[up]=frame(d1,hp)@frame(r1,rest_hinge).T; R[lo]=frame(d2,hp)@frame(r2,rest_hinge).T
        X[lo]=mid; X[end]=e; miss[end]=m
        sw=swing(parentR@r1,d1)@parentR; rel=R[up]@sw.T; TW[up]=(d1,np.arctan2(rel[:,:]@perp(d1)@np.cross(d1,perp(d1)),(rel@perp(d1))@perp(d1)))
        return d2,r2
    def perp(d): a=np.array([1.,0,0]) if abs(d[0])<.8 else np.array([0,1.,0]); return n(np.cross(d,a))
    for s in 'lr': X['thigh_'+s]=X['pelvis']+R['pelvis']@(H['thigh_'+s]-H['pelvis'])
    for s in sorted('lr',key=lambda s:P['lf_'+s]!='world'):
        tgt=fr(P['lf_'+s],np.asarray(P['foot_'+s],float)); 
        pole=dr(P['lf_'+s],np.asarray(P['knee_'+s],float)) if P['kp_'+s] is None else np.asarray(P['kp_'+s],float)-(X['thigh_'+s]+tgt)/2
        d2,r2=limb('thigh_'+s,'calf_'+s,'foot_'+s,tgt,pole,None,L['th'+s],L['sh'+s],np.array([1.,0,0]),R['pelvis'])
        toe=dr(P['lf_'+s],np.asarray(P['toe_'+s],float)); top=dr(P['lf_'+s],np.asarray(P['top_'+s],float))
        R['foot_'+s]=frame(toe,top)@frame(*FOOT[s]).T; X['ball_'+s]=X['foot_'+s]+R['foot_'+s]@(H['ball_'+s]-H['foot_'+s]); R['ball_'+s]=R['foot_'+s]@Rx(-P['tb_'+s])
    for s,sg in(('l',1),('r',-1)):
        c='clavicle_'+s; X[c]=X['spine_03']+R['spine_03']@(H[c]-H['spine_03'])
        b=P['hf_'+s]; tgt=fr(b,np.asarray(P['hand_'+s],float)); sh0=X[c]+R['spine_03']@(H['upperarm_'+s]-H[c])
        dl=R['spine_03'].T@n(tgt-sh0); el=np.degrees(np.arcsin(np.clip(dl[2],-1,1))); w=np.clip((el+30)/110,0,1)
        up=17*w*w*(3-2*w)+P['clav_'+s]; R[c]=R['spine_03']@Ry(-sg*up)@Rz(-sg*7*max(0,-dl[1]))
        X['upperarm_'+s]=X[c]+R[c]@(H['upperarm_'+s]-H[c])
        u0=n(H['lowerarm_'+s]-H['upperarm_'+s]);v0=n(H['hand_'+s]-H['lowerarm_'+s]); hinge0=n(np.cross(u0,v0))
        d2,r2=limb('upperarm_'+s,'lowerarm_'+s,'hand_'+s,tgt,dr(b,np.asarray(P['elbow_'+s],float)),None,L['ua'+s],L['la'+s],hinge0,R[c])
        f=dr(b,np.asarray(P['hdir_'+s],float)); p=dr(b,np.asarray(P['palm_'+s],float))
        R['hand_'+s]=frame(f,p)@frame(*HANDDIR[s]).T
        # share the hand's roll along the forearm
        rel=R['hand_'+s]@R['lowerarm_'+s].T; q=swing(R['lowerarm_'+s]@r2,R['hand_'+s]@r2); tw=q.T@rel; e=perp(d2); TW['lowerarm_'+s]=(d2,-np.arctan2((tw@e)@np.cross(d2,e),(tw@e)@e),'end')
        cu=float(P['curl_'+s])
        for fi in('index','middle','ring','pinky','thumb'):
            for j in(1,2,3):
                k=f'{fi}_0{j}_{s}'; q=PAR[k]; X[k]=X[q]+R[q]@(H[k]-H[q])
                if fi=='thumb': a=0 if j==1 else 25*cu
                else: a=[55,70,45][j-1]*(cu-.35)
                ax=np.cross(HANDDIR[s][0],HANDDIR[s][1]); R[k]=R[q]@axis(ax,rad(a))
    return R,X,TW,miss
def quat(R):
    m=R; t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2; q=[s/4,(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s]
    else:
        i=int(np.argmax(np.diag(m))); j,k=(i+1)%3,(i+2)%3; s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2; q=[0]*4; q[0]=(m[k,j]-m[j,k])/s; q[1+i]=s/4; q[1+j]=(m[j,i]+m[i,j])/s; q[1+k]=(m[k,i]+m[i,k])/s
    return np.array(q)
def qm(a,b):
    w,x,y,z=np.moveaxis(a,-1,0); W,Xx,Y,Z=np.moveaxis(b,-1,0)
    return np.stack([w*W-x*Xx-y*Y-z*Z, w*Xx+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*Xx, w*Z+x*Y-y*Xx+z*W],-1)
def rot(q,v): u=q[...,1:]; w=q[...,:1]; t=2*np.cross(u,v); return v+w*t+np.cross(u,t)
def depth(k): return 0 if PAR[k] not in PAR else 1+depth(PAR[k])
used=sorted((k for k in names if WM[:,idx[k]].any()),key=depth) # parents first
SPAN={}
for s in 'lr':
    for up,lo in(('upperarm_','lowerarm_'),('lowerarm_','hand_'),('thigh_','calf_')):
        a,b=H[up+s],H[lo+s]; SPAN[up+s]=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1)
def bump(c,r): d=(V-np.array(c))/np.array(r); return np.exp(-(d**2).sum(1))
front=np.clip(-V[:,1]*12,0,1)
BELLY=bump([0,-.10,1.04],[.13,.13,.11])*front; CHEST=bump([0,-.10,1.28],[.16,.13,.09])*front
last={}
def skin(P,clip=None):
    R,X,TW,miss=solve(P); base=V.copy(); base[:,1]-=.034*P['belly']*BELLY+.008*P['chest']*CHEST
    signed.clear(); qr=np.zeros((len(V),4)); tr=np.zeros((len(V),4)); ref=quat(R['spine_02'])
    for k in used:
        w=WM[:,idx[k]]; m=np.nonzero(w)[0]; q=quat(R[k]); 
        if k in TW:
            d,phi=TW[k][:2]; key=k
            if key in last: phi+=2*np.pi*np.round((last[key]-phi)/(2*np.pi))
            last[key]=phi; s=SPAN[k][m]; a=(-(1-s) if len(TW[k])==2 else -s)*phi/2
            tq=np.concatenate([np.cos(a)[:,None],np.sin(a)[:,None]*n(d)],1); Q=qm(tq,np.broadcast_to(q,(len(m),4)))
        else: Q=np.broadcast_to(q,(len(m),4)).copy()
        t=X[k]-rot(Q,np.broadcast_to(H[k],(len(m),3))); 
        D=.5*qm(np.concatenate([np.zeros((len(m),1)),t],1),Q)
        # same hemisphere as the parent, so blends take the short way
        pq=quat(R[PAR[k]]) if PAR[k] in R else ref
        sg=np.sign((Q*signed.get(PAR[k],pq)).sum(1)); sg[sg==0]=1
        if k not in TW: signed[k]=Q[0]*sg[0]
        else: signed[k]=q*np.sign((q*signed.get(PAR[k],pq)).sum() or 1)
        ww=(w[m]*sg)[:,None]; qr[m]+=ww*Q; tr[m]+=ww*D
    l=np.linalg.norm(qr,axis=1,keepdims=True); qr/=l; tr/=l
    c=qr*[1,-1,-1,-1]; tt=2*qm(tr,c)[:,1:]
    return rot(qr,base)+tt,R,X,miss
signed={}
