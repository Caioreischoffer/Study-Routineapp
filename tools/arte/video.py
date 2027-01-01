"""python3 video.py <frames dir> <out dir>: frames of each object -> looping WebM with transparency + still WebP."""
import glob,os,re,subprocess,sys
from PIL import Image
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
for name in sorted({re.sub(r"-\d{3}\.png$","",os.path.basename(f)) for f in glob.glob(src+"/*-???.png")}):
    fs=sorted(glob.glob(f"{src}/{name}-???.png"))
    if len(fs)!=61: print("skip",name,len(fs)); continue
    order=fs+fs[-2:0:-1]; lst=f"/tmp/{name}.txt"; open(lst,"w").write("".join(f"file '{f}'\nduration {1/30:.5f}\n" for f in order))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",lst,"-r","30","-c:v","libvpx-vp9","-pix_fmt","yuva420p","-crf","34","-b:v","0","-auto-alt-ref","0","-row-mt","1","-an",f"{out}/{name}.webm"],check=True)
    Image.open(fs[20]).save(f"{out}/{name}.webp",quality=82,method=6); print(name,os.path.getsize(f"{out}/{name}.webm")//1024,"KB",flush=True)
