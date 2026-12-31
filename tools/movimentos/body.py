"""Parametric human (MakeHuman base mesh and rig, CC0) with IK posing. Units: metres-ish, z up, facing -y, x = his left."""
import numpy as np, json, gzip
import os
D=os.environ.get('MPFB','/home/claude/mh/mpfb2/src/mpfb/data/')
V=[];G={};g=None;F=[]
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f':
        f=[int(x.split('/')[0])-1 for x in p[1:]]; G.setdefault(g,[]).append(f)
V=np.array(V)
def target(n,w):
    for l in gzip.open(D+'targets/macrodetails/'+n+'.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
target('universal-male-young-averagemuscle-averageweight',.55); target('universal-male-young-maxmuscle-averageweight',.45)
target('caucasian-male-young',1); target('proportions/male-young-averagemuscle-averageweight-idealproportions',.6)
def joint(cube):  # helper cubes mark the joints
    ids=sorted({i for f in G[cube] for i in f}); return V[ids].mean(0)
rig=json.load(open(D+'rigs/standard/rig.game_engine.json')); rig=rig.get('bones',rig)
J={k:(joint(b['head']['cube_name']) if b['head'].get('strategy')=='CUBE' else None, joint(b['tail']['cube_name']) if b['tail'].get('strategy')=='CUBE' else None, b['parent']) for k,b in rig.items()}
def conv(p): return np.stack([p[...,0],-p[...,2],p[...,1]],-1)*.1
floor=V[:13380,1].min(); V[:,1]-=floor; V=conv(V)
off=np.array([0,floor,0])
J={k:(None if h is None else conv(h-off), None if t is None else conv(t-off), p) for k,(h,t,p) in J.items()}
W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
names=[k for k in J if k!='Root']; idx={k:i for i,k in enumerate(names)}
WM=np.zeros((len(V),len(names)))
for k,l in W.items():
    if k in idx:
        for v,w in l: WM[v,idx[k]]=w
s=WM.sum(1,keepdims=True); s[s==0]=1; WM/=s
if __name__=='__main__':
    print('height',V[:13380,2].max()); print('missing weights tights',(WM[15328:18002].sum(1)==0).sum())
    for k in names:
        if not any(x in k for x in('index','middle','ring','pinky','thumb')): h,t,p=J[k]; print(k,p,None if h is None else h.round(3),None if t is None else t.round(3))
