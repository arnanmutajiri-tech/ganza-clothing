# builds eye close-ups for leopard, lion, crane in the same framing as G2, using G2's iris fibres
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
W,H=2048,1152
g=np.asarray(Image.open('src/G2.png').convert('RGB').resize((W,H),3)).astype(np.float32)/255
cx,cy,R=.5*W,.4978*H,.1425*W
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);dx,dy=xx-1024,yy-576;r=np.hypot(dx,dy);th=np.arctan2(dy,dx)
# fold the clean lower half of the macro iris round the full circle
a=np.pi/2+ (np.abs(((th+np.pi/2)%(2*np.pi))-np.pi)-np.pi/2)*.82   # stay within the unlidded lower part
a=np.clip(a,.12,np.pi-.12)
q=np.clip(r/R,0,1.02)*R
def samp(ch):return nd.map_coordinates(g[...,ch],[cy+np.sin(a)*q,cx+np.cos(a)*q],order=1)
f=np.stack([samp(i) for i in range(3)],-1);lum=f@np.array([.3,.59,.11],np.float32)
cfg={'L2':dict(c=(0,0),rx=1.0,ry=1.0,lo=(.09,.09,.05),mid=(.42,.41,.24),hi=(.80,.74,.50)),
 'N2':dict(lo=(.12,.05,.01),mid=(.66,.38,.09),hi=(1,.80,.40)),
 'C2':dict(lo=(.08,.10,.13),mid=(.50,.58,.66),hi=(.90,.95,1))}
import sys
for k,c in cfg.items():
    o=Image.open(f'up/{k}_4.png').resize((W,H),Image.LANCZOS)
    b=np.asarray(o.filter(ImageFilter.UnsharpMask(5,70,2))).astype(np.float32)/255
    if len(sys.argv)<2: Image.fromarray((b*255).clip(0,255).astype(np.uint8)).resize((1024,576)).save(f'up/{k}_v.png');continue
    lb=nd.gaussian_filter(np.asarray(o.convert('L')).astype(np.float32)/255,14)
    t=np.clip((lum-.02)/.42,0,1);t=t**.8
    lo,mid,hi=[np.array(c[n],np.float32) for n in('lo','mid','hi')]
    col=np.where(t[...,None]<.5,lo+(mid-lo)*(t[...,None]*2),mid+(hi-mid)*(t[...,None]*2-1))
    light=np.clip(.35+1.25*lb/np.percentile(lb[(r<R*.9)&(r>R*.45)],75),.0,1.5)
    # keep the animal's own lid shadow
    ref=np.median(lb[(r<R*.8)&(r>R*.45)&(dy>0)]);light=np.clip(lb/ref,.05,1.25)**.8
    col=col*light[...,None]
    pr=.30*R;pup=1/(1+np.exp((r-pr)/3.));col=col*(1-pup[...,None])+np.array([.012,.013,.018])*pup[...,None]
    limb=np.clip((r-R*.86)/(R*.14),0,1);col*=(1-.8*limb**1.5)[...,None]
    # catchlight from the macro
    cl=nd.gaussian_filter((np.hypot((dx+R*.36)/1.5,(dy+R*.46))<R*.12).astype(np.float32),5);col=col*(1-.8*cl[...,None])+np.array([.82,.88,.95])*.8*cl[...,None]
    top={'L2':-.93,'N2':-.97,'C2':-1.2}[k]*R
    m=1/(1+np.exp((r-R*.985)/4.))
    lid=1/(1+np.exp(-(dy-(top+ (dx/R)**2*R*.28))/7.)) if k!='C2' else 1
    m=(m*lid)[...,None]
    out=b*(1-m)+col*m
    vig=np.clip(1.12-.75*((dx/1150)**2+(dy/700)**2),.25,1)[...,None]
    n=np.random.default_rng(3).normal(0,.012,(H,W,1))
    Image.fromarray(((out*vig+n).clip(0,1)*255).astype(np.uint8)).save(f'cut/eye_{k}.png')
