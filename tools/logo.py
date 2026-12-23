from PIL import Image
import numpy as np
from scipy import ndimage as nd
def crop(col,al,pad=10):
    m=al>.6;lab,n=nd.label(m);sz=nd.sum(m,lab,range(1,n+1));k=np.isin(lab,np.where(sz>60)[0]+1);ys,xs=np.where(k)
    im=Image.fromarray((np.dstack([col,al]).clip(0,1)*255).astype(np.uint8),'RGBA');return im.crop((max(0,xs.min()-pad),max(0,ys.min()-pad),xs.max()+pad,ys.max()+pad))
a=np.asarray(Image.open('src/d/4.png').convert('L')).astype(np.float32)/255
al=np.clip((1-a-.06)/.86,0,1)
for n,c in(('light',(.925,.918,.902)),('dark',(.045,.045,.05))):
    crop(np.ones(a.shape+(3,),np.float32)*np.array(c,np.float32),al).save(f'cut/slash-{n}.png')
g=np.asarray(Image.open('src/d/5.png').convert('L')).astype(np.float32)/255
al5=np.clip((1-g-.04)/.9,0,1)
crop(np.ones(g.shape+(3,),np.float32)*.045,al5).save('cut/head-dark-ink.png')
# solid head: everything the outside white cannot reach
ink=nd.binary_closing(g<.55,iterations=9);solid=nd.binary_fill_holes(ink);lab,n=nd.label(solid);sz=nd.sum(solid,lab,range(1,n+1));H=lab==(np.argmax(sz)+1)
H=nd.binary_opening(H,iterations=14);Hs=nd.gaussian_filter(nd.binary_erosion(H,iterations=5).astype(np.float32),3)
rim=np.clip(nd.gaussian_filter(nd.binary_dilation(H,iterations=0).astype(np.float32),7)-Hs,0,1)
inside=np.clip((g-.10)/.82,0,1)*Hs
out=al5*(1-Hs)          # loose ink, splashes and stars turn light
light=np.clip(np.maximum(inside,out*(1-nd.gaussian_filter(H.astype(np.float32),2)*.0)),0,1)
np.save('/tmp/H.npy',H)
c=np.ones(g.shape+(3,),np.float32)*np.array((.925,.918,.902),np.float32)
crop(c,light).save('cut/head-light.png')
S=Image.new('RGB',(1800,900),(14,14,16))
for i,f in enumerate(['head-light','slash-light']):
    b=Image.open(f'cut/{f}.png');print(f,b.size);b.thumbnail((880,880));S.paste(b,(i*900+10,10),b)
b=Image.open('cut/slash-light.png');b.thumbnail((96,96));S.paste(b,(920,700),b);b=Image.open('cut/head-light.png');b.thumbnail((60,60));S.paste(b,(1100,700),b)
S.save('t.jpg')
