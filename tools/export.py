from PIL import Image,ImageFilter
import numpy as np,os
from scipy import ndimage as nd
O='site/site/img/';os.makedirs(O,exist_ok=True)
def sv(im,n,q=84,sizes=((2048,''),(1200,'-m'))):
    for w,s in sizes:
        i=im if im.width<=w else im.resize((w,round(im.height*w/im.width)),3);i.save(f'{O}{n}{s}.webp',quality=q,method=6)
def eye(k):
    if k=='C2':
        a=Image.open('src/E3.png').convert('RGB');z=.115/.1425;w,h=2576*z,1449*z;x,y=.5*2576,.5065*1449
        a=a.crop((int(x-w/2),int(y-h/2),int(x+w/2),int(y+h/2))).resize((2048,1152),3)
        yy,xx=np.mgrid[0:1152,0:2048];r=np.hypot((xx-1024)/1.2,yy-576);f=np.clip(1-.72*np.clip((r-300)/420,0,1)**.7,.25,1)[...,None]
        return Image.fromarray((np.asarray(a)*f).clip(0,255).astype(np.uint8))
    a=Image.open({'G1':'src/G2.png','L2':'src/E1.png','N2':'src/E2.png'}[k]).convert('RGB').resize((2048,1152),3)
    if k=='N2': a=a.transpose(0).point(lambda v:min(255,int(v*1.15)))
    if k=='L2':
        yy,xx=np.mgrid[0:1152,0:2048];r=np.hypot((xx-1012)/1.25,yy-577);f=np.clip(1.02-.62*np.clip((r-230)/620,0,1)**.8,.3,1)[...,None]
        a=Image.fromarray((np.asarray(a)*f).clip(0,255).astype(np.uint8)).transform((2048,1152),0,(1,0,-12,0,1,1))
    return a
import sys
if sys.argv[1]=='sets':
    for k,n in [('G4','ring'),('G5','rail'),('G6','rooftop')]:
        for a in('leopard','lion','crane'): sv(Image.open(f'cut/r_{k}_{a}.png').convert('RGB'),f'{n}-{a}',85,((2560,''),(1400,'-m')))
    sys.exit()
if sys.argv[1]=='scenes':
    N={'G1':'gorilla','L2':'leopard','N2':'lion','C2':'crane'}
    for k,n in N.items():
        a=Image.open(f'src/{k}.png').convert('RGB');sv(a,n)
        sv(Image.open(f'cut/{k}.png').convert('L').convert('RGB'),n+'-matte',80,((1024,''),))
        x,y={'G1':(1406,613),'L2':(1455,554),'N2':(1435,609),'C2':(1261,621)}[k]
    for k,n in N.items():
        e=eye(k)
        sv(e,n+'-eye',84); e.crop((1024-420,576-420,1024+420,576+420)).resize((240,240),3).save(f'{O}{n}-chip.webp',quality=85)
    for k,n in [('G4','ring'),('G5','rail'),('G6','rooftop')]: sv(Image.open(f'cut/r_{k}.png').convert('RGB'),n,86,((2560,''),(1400,'-m')))
    sv(Image.open('cut/G6.png').convert('L').convert('RGB'),'rooftop-matte',80,((1024,''),))
    for f,n in(('slash-light','slash'),('head-light','head')):
        i=Image.open(f'cut/{f}.png');i.thumbnail((1500,1500));i.save(f'{O}{n}.webp',quality=88,method=6);i.thumbnail((700,700));i.save(f'{O}{n}-m.webp',quality=88,method=6)
    i=Image.open('cut/slash-light.png');A=np.asarray(i.getchannel('A')).copy();lab,q=nd.label(A>90);z=nd.sum(A>90,lab,range(1,q+1));A[~nd.binary_dilation(np.isin(lab,np.where(z>2600)[0]+1),iterations=3)]=0;i.putalpha(Image.fromarray(A));i.resize((340,int(340*i.height/i.width)),3).save(f'{O}nav.webp',quality=92)
    for n in range(1,13): Image.open(f'src/d/{n}.png').resize((900,900),3).save(f'{O}art-{n}.webp',quality=82,method=6)
    b=Image.new('RGBA',(192,192),(11,11,13,255));k=Image.open('cut/head-light.png').crop((60,180,1330,1450)).resize((190,190),3);b.alpha_composite(k,(1,1));b.save(O+'icon.png')
    sys.exit()
import sys
P=lambda n:(f'cut/p_{n}',f'cut/pm_{n}')
G={'gorilla-back':('cut/r_G3','cut/G3'),'leopard-back':('src/L1','cut/L1'),'lion-back':('src/N1','cut/N1'),'crane-back':('src/C1','cut/C1'),'cap':('cut/r_K1','cut/K1'),
 **{n:P(n) for n in ['gorilla-front','leopard-front','lion-front','crane-front','tee','hoodie','hoodie-front',*[f's{k}' for k in range(1,13)]]},
 **{n:P('plain-'+n) for n in ['back','front','wback','wfront']}}
NEW=['fire','archer','gsweats','kid','mjog','lhood','slash','clawox','twotone','eye','coach','jeansice','jeans','joggers']
if 'new' in sys.argv: G={n:P(n) for x in NEW for n in(x,x+'-b')};G.update({n:P(n) for n in('hills','hills-b','centaur','orbit','mcap','plain-front','s6')});G['front']=G.pop('plain-front')
if 'colours' in sys.argv:   # every other colour; the 3D depth map is shared with the first colour, so none is written
    T3=[f'{n}-{c}' for n,cs in {'archer':'black moss blue','s6':'brown blue white','s9':'moss blue white','kid':'black white blue','slash':'black white blue','eye':'black white blue','claw5':'black blue','s3':'black blue ice','plainback':'blue brown','plainfront':'blue moss ice',
      'hoodfront':'black blue moss','fire':'black blue moss','lhood':'black blue moss','s2':'brown blue','claw':'moss oxblood ice','hills':'black oxblood ice','centaur':'black moss','orbit':'black moss oxblood','cap':'blue oxblood'}.items() for c in cs.split()]
    T3+=[f'{n}-{c}{b}' for n,cs in {'jog':'blue grey','gsweats':'black grey blue','twotone':'black grey blue','jeans':'blue','coach':'black blue'}.items() for c in cs.split() for b in('','-b')];G={n:P(n) for n in T3}
if len(sys.argv)>1: a,b=map(int,sys.argv[1].split('/'));G=dict(list(G.items())[a::b])
for n,(a,m) in G.items():
    c=np.asarray(Image.open(a+'.png').convert('RGB'));M=np.asarray(Image.open(m+'.png').convert('L').resize((2048,2048)))
    # pull the matte in a hair and bleed garment colour outwards so no grey fringe shows
    M=nd.grey_erosion(M,size=3);core=M>245
    idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
    c=c[idx[0],idx[1]]
    im=Image.fromarray(np.dstack([c,M]))
    for w,s in ((1400,''),(1000,'-m')): im.resize((w,w),3).save(f'{O}g-{n}{s}.webp',quality=86,method=5,exact=True)
    if 'colours' in sys.argv:continue
    s=np.asarray(Image.fromarray(M).resize((512,512)))>128
    d=nd.distance_transform_edt(s)/512;D=.13;t=np.clip(d/D,0,1);h=np.sqrt(np.clip(1-(1-t)**2,0,1));h=nd.gaussian_filter(h,5)*s
    Image.fromarray((h*255).astype(np.uint8)).resize((256,256)).save(f'{O}d-{n}.png')
