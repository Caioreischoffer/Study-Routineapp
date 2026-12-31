"""python3 make.py [--sheet] [clip…]: writes public/movimentos/<clip>.mp4 + .webp, or a contact sheet to /tmp for checking."""
import sys,os,json,base64,io,subprocess,threading,http.server,functools
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, engine as E
from body import V,G,WM,names,idx
from clips import CLIPS
OUT='/tmp/mov'; os.makedirs(OUT+'/data',exist_ok=True)
FPS=30
quads=[f for f in G['body'] ]+G['helper-l-eye']+G['helper-r-eye']
vs=sorted({i for f in quads for i in f}); mp={v:i for i,v in enumerate(vs)}; vs=np.array(vs)
tri=np.array([[mp[f[0]],mp[f[1]],mp[f[2]]] for f in quads]+[[mp[f[0]],mp[f[2]],mp[f[3]]] for f in quads if len(f)==4],np.uint32)
def normals(P): # P full
    N=np.zeros((len(vs),3)); p=P; a,b,c=p[tri[:,0]],p[tri[:,1]],p[tri[:,2]]; f=np.cross(b-a,c-a)
    for i in range(3): np.add.at(N,tri[:,i],f)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
rest=V[vs]; x,y,z=rest.T; ax=np.abs(x); eye=np.isin(vs,[i for f in G['helper-l-eye']+G['helper-r-eye'] for i in f])
W=lambda *k: sum(WM[vs][:,idx[a]] for a in k)
arm=W('upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'); handw=ax>.40
ua=np.maximum(E.SPAN['upperarm_l'],E.SPAN['upperarm_r'])[vs]*(ax>.2)
sst=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
# cloth fields: 0.5 is the hem
neck=np.sqrt((x/.085)**2+((y+.015)/.085)**2+((z-1.485)/.055)**2)
shirt=np.minimum.reduce([.5+(z-.965)*9,.5+(neck-1)*.6,np.where(ax>.2,.5+(.56-ua)*2.2,9),np.where(ax>.42,-1,9),np.where(z>1.5,-1,9)])
shorts=np.minimum.reduce([.5+(z-.60)*9,.5+(1.0-z)*9,np.where(ax>.30,-1,9)]); shirt=np.where((ax>.3)&(z<1.15),np.minimum(shirt,-1),shirt)
hl=1.665+.035*np.clip((-y-.09)/.06,0,1)+0*x
hair=.5+np.minimum(np.where(y<-.075,(z-(1.672+.02*(ax<.05)))*14,np.where(y<-.02,(z-1.655+(y+.075)*.6)*14,(z-(1.60-.02*np.clip((y+.02)/.05,0,1)))*14)),1)
ear=(ax>.076)&(z<1.665)&(z>1.57)&(y>-.06)&(y<.01); hair=np.where(ear|(z<1.52),-1,hair)
lips=np.exp(-((x/.022)**2+((z-1.558)/.007)**2)**2)*(y<-.13)
for a in (shirt,shorts,hair,lips): a[eye]=0
part=np.stack([np.clip(shirt,-1,2),np.clip(shorts,-1,2),np.clip(hair,-1,2),np.where(eye,-1,lips)],1).astype(np.float32)
puff=.0075*sst(.42,.62,shirt)+.0085*sst(.42,.62,shorts)*(shirt<.5)+.013*sst(.4,.95,hair)
eyec=[float(np.abs(rest[eye,0]).mean()),0,float(rest[eye,2].mean())]
def solve_fit(f,t,spec):
    from scipy.optimize import least_squares
    P=f(t)
    fit=spec.get('fit')
    if fit:
        var=fit['vars']; x0=np.array([P[k][i] if i is not None else P[k] for k,i in var],float)
        def put(x):
            Q=dict(P)
            for (k,i),v in zip(var,x):
                if i is None: Q[k]=v
                else: a=np.array(Q[k],float); a[i]=v; Q[k]=a
            return Q
        rg=np.array([.16 if i is not None else 14 for _,i in var]); s=least_squares(lambda u:np.concatenate([fit['res'](put(x0+u*rg),*E.solve(put(x0+u*rg))[:2],t),u*.003]),0*x0,bounds=(-1,1),diff_step=1e-4); s.x=x0+s.x*rg; P=put(s.x)
    if spec.get('post'): P=spec['post'](P,t)
    return P
def build(name,ts):
    spec=CLIPS[name]; E.last.clear(); E.signed.clear(); fr=[];towel=[];rep=[]
    f=spec['pose'] if callable(spec['pose']) else (lambda t:E.at(spec['pose'],t))
    Ps=[solve_fit(f,t,spec) for t in ts]
    if spec.get('fit') and len(ts)>20: # smooth what the solver chose, around the loop
        w=np.exp(-.5*(np.arange(-12,13)/len(ts)/.015)**2); w/=w.sum()
        for k,i in spec['fit']['vars']:
            x=np.array([P[k] if i is None else P[k][i] for P in Ps],float); y=sum(a*np.roll(x,j) for a,j in zip(w,range(-12,13)))
            for P,b in zip(Ps,y):
                if i is None: P[k]=b
                else: P[k]=np.array(P[k],float); P[k][i]=b
    for t,P in zip(ts,Ps):
        v,R,X,miss=E.skin(P); v=v[vs]; nr=normals(v); v=v+nr*puff[:,None]
        rep.append((min(miss.values()),max(miss.values()),max(miss,key=miss.get),v[:,2].min()))
        if spec.get('ground',True): z=v[:,2]; v[:,2]=np.where(z<.004,.004+.0*z,z)
        fr.append(v.astype(np.float32))
        if spec.get('towel'): towel.append([[float(a) for a in p] for p in spec['towel'](R,X,E)])
    open(f'{OUT}/data/{name}.bin','wb').write(np.concatenate(fr).tobytes())
    # frame the whole movement tightly
    c=np.array(spec['cam'],float); lk=np.array(spec['look'],float); pts=np.concatenate([q[::9] for q in fr]); asp=720/540
    for _ in range(6):
        d=E.n(lk-c); r=E.n(np.cross(d,[0,0,1])); u=np.cross(r,d); q=pts-c; dep=q@d; X_,Y_=(q@r)/dep,(q@u)/dep
        lk=c+(d+r*(X_.max()+X_.min())/2+u*(Y_.max()+Y_.min())/2)*np.linalg.norm(lk-c)
    spec={**spec,'look':[float(a) for a in lk],'fov':float(np.degrees(2*np.arctan(max(np.ptp(Y_)/2,np.ptp(X_)/2/asp)*1.16)))}
    json.dump(dict(n=len(ts),cam=spec['cam'],look=spec['look'],fov=spec.get('fov',24),boxes=spec.get('boxes',[]),key=spec.get('key'),towel=towel or None),open(f'{OUT}/data/{name}.json','w'))
    w=max(rep,key=lambda r:r[1]); print(f"{name}: out of reach {w[1]*100:.1f} cm ({w[2]}), deepest {min(r[3] for r in rep)*100:.1f} cm",flush=True)
def serve():
    here=os.path.dirname(os.path.abspath(__file__)); three=os.environ.get('THREE','/home/claude/mh/node_modules/three/build')
    class Q(http.server.SimpleHTTPRequestHandler):
        def translate_path(s,p):
            p=p.split('?')[0]
            return OUT+p if p.startswith('/data') else (here+'/view.html' if p=='/' else three+p)
        def log_message(s,*a): pass
    h=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=h.serve_forever,daemon=True).start(); return h.server_port
if __name__=='__main__':
    a=sys.argv[1:]; sheet='--sheet' in a; pick=[k for k in a if k[0]!='-'] or list(CLIPS)
    rest.astype(np.float32).tofile(OUT+'/data/rest.bin'); tri.tofile(OUT+'/data/index.bin'); part.tofile(OUT+'/data/part.bin'); json.dump(dict(eye=eyec),open(OUT+'/data/meta.json','w'))
    from playwright.sync_api import sync_playwright
    from PIL import Image
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']); pg=b.new_page(); pg.on('console',lambda m:print('console',m.text) if m.type=='error' else 0); pg.on('pageerror',lambda e:print('ERR',e))
        pg.goto(f'http://127.0.0.1:{serve()}/'); pg.wait_for_function('window.ready',timeout=60000)
        img=lambda: base64.b64decode(pg.evaluate('shot()').split(',')[1])
        rows=[]
        for k in pick:
            sp=CLIPS[k]; ts=sp.get('sheet',[0,.17,.33,.5]) if sheet else np.arange(int(sp['dur']*FPS))/(sp['dur']*FPS)
            build(k,ts); pg.evaluate(f'load("{k}")')
            if sheet:
                ims=[]
                for i in range(len(ts)): pg.evaluate(f'frame({i})'); ims.append(Image.open(io.BytesIO(img())).resize((480,360)))
                r=Image.new('RGB',(480*len(ims),360)); [r.paste(m,(480*i,0)) for i,m in enumerate(ims)]; rows.append(r)
            else:
                out=os.environ.get('DEST',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/movimentos')); os.makedirs(out,exist_ok=True)
                ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{out}/{k}.mp4'],stdin=subprocess.PIPE)
                poster=int(sp.get('poster',.0)*len(ts))
                for i in range(len(ts)):
                    pg.evaluate(f'frame({i})'); d=img(); ff.stdin.write(d)
                    if i==poster: Image.open(io.BytesIO(d)).save(f'{out}/{k}.webp',quality=72)
                ff.stdin.close(); ff.wait(); print(k,os.path.getsize(f'{out}/{k}.mp4')//1024,'KB',flush=True); os.remove(f'{OUT}/data/{k}.bin')
        if sheet:
            o=Image.new('RGB',(max(r.width for r in rows),360*len(rows))); [o.paste(r,(0,360*i)) for i,r in enumerate(rows)]; o.save('/tmp/sheet.png')
