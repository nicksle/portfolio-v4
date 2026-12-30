import json,glob,os
from PIL import Image
O='/home/claude/render/out/'; D='/home/claude/portfolio-v4/src/assets/showcase/render/'; os.makedirs(D,exist_ok=True)
C={}
def coef(src,dst):
    # PIL wants the map from output (dst) to input (src)
    A=[]
    for (x,y),(u,v) in zip(dst,src): A+= [[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]]
    n=8
    for i in range(n):
        p=max(range(i,n),key=lambda r:abs(A[r][i])); A[i],A[p]=A[p],A[i]; A[i]=[a/A[i][i] for a in A[i]]
        for r in range(n):
            if r!=i: f=A[r][i]; A[r]=[a-f*b for a,b in zip(A[r],A[i])]
    return [r[8] for r in A]
for n in ('summers','homes','hardreset','mise','parasol'):
    Image.open(O+n+'.png').convert('RGB').save(D+n+'.webp',quality=86,method=6)
    b=O+n+'-black.png'
    i=Image.open(b if os.path.exists(b) else O+n+'.png'); 
    if i.mode=='RGBA': k=Image.new('RGBA',i.size,(0,0,0,255)); k.alpha_composite(i); i=k
    q=[(x*2,y*2) for x,y in json.load(open(O+n+'.json'))]
    i.convert('RGB').transform((390,844),Image.PERSPECTIVE,coef(q,[(0,0),(390,0),(390,844),(0,844)]),Image.BICUBIC).save(D+n+'-glass.webp',quality=80,method=6) if os.path.exists(b) else Image.new('RGB',(64,54)).save(D+n+'-glass.webp')
    C[n]=json.load(open(O+n+'.json'))
    p=O+'plate-'+n+'.png'
    if n!='mise': (Image.open(p) if os.path.exists(p) else Image.new('RGB',(64,36),'#888')).convert('RGB').save(D+'plate-'+n+'.webp',quality=86,method=6)
json.dump(C,open(D+'corners.json','w'))
