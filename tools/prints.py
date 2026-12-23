# prints the 12 designs on plain garments, signed with the A mark
from PIL import Image,ImageDraw
import numpy as np,sys
from scipy import ndimage as nd
S=2048
def img(p):return np.asarray(Image.open(p).convert('RGB').resize((S,S))).astype(np.float32)/255
def matte(p):return np.asarray(Image.open(p).convert('L').resize((S,S)))
def fill(a,mask,mt,gy=(.70,.86),gx=(.36,.64)):   # remove the existing print: smooth cloth from around it, then put real cloth grain back
    m=nd.binary_dilation(mask,iterations=10);w=((~m)&nd.binary_erosion(mt>250,iterations=14)).astype(np.float32);o=np.zeros_like(a)
    small=a[::8,::8]*w[::8,::8,None];ws=w[::8,::8]
    acc=np.zeros_like(small);k=np.zeros_like(ws)+1e-12
    for s,g in ((4,1),(9,.02),(20,.0004),(40,1e-5)):
        k+=g*nd.gaussian_filter(ws,s)
        for c in range(3):acc[...,c]+=g*nd.gaussian_filter(small[...,c],s)
    f=acc/k[...,None];f=np.stack([nd.zoom(f[...,c],8,order=1) for c in range(3)],-1)
    e=nd.gaussian_filter(m.astype(np.float32),5)[...,None]
    grain=a-np.stack([nd.gaussian_filter(a[...,c],3) for c in range(3)],-1)
    src=grain[int(S*gy[0]):int(S*gy[1]),int(S*gx[0]):int(S*gx[1])];gr=np.tile(np.vstack([np.hstack([src,src[:,::-1]]),np.hstack([src[::-1],src[::-1,::-1]])]),(40,9,1))[:S,:S]
    return a*(1-e)+(f+gr)*e
def region(x0,y0,x1,y1):
    m=np.zeros((S,S),bool);m[int(y0*S):int(y1*S),int(x0*S):int(x1*S)]=True;return m
def white(a,m):
    l=a@np.array([.3,.59,.11],np.float32);b=l[m>200];lo,hi=np.percentile(b,[1,99]);t=np.clip((l-lo)/(hi-lo),0,1);t=.62+.34*t**.6
    return np.stack([t*.985,t*.98,t*.965],-1)
AM=Image.open('/mnt/project-files/animal-clothing/logo/a-mark/a-sagittarius-light.png').convert('RGBA');AD=Image.open('/mnt/project-files/animal-clothing/logo/a-mark/a-sagittarius-dark.png').convert('RGBA')
def stamp(cv,im,cx,cy,w):
    i=im.resize((int(w*S),int(im.height*w*S/im.width)),3);cv.alpha_composite(i,(int(cx*S-i.width/2),int(cy*S-i.height/2)))
def art(n):
    a=np.asarray(Image.open(f'src/d/{n}.png').convert('RGB')).astype(np.float32)/255
    dark=n not in(3,4,5); x=a.max(-1) if dark else 1-a.min(-1); al=np.clip((x-.03)/.12,0,1)
    if dark: col=a/np.maximum(np.clip(x/.15,.2,1),.2)[...,None]*1.0; col=a
    else: col=a
    k=al>.7;lab,q=nd.label(k);z=nd.sum(k,lab,range(1,q+1));ys,xs=np.where(np.isin(lab,np.where(z>2500)[0]+1));b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    return Image.fromarray((np.dstack([col,al]).clip(0,1)*255).astype(np.uint8),'RGBA').crop(b)
def pr(base,layer):
    L=np.asarray(layer).astype(np.float32)/255;al=L[...,3:]*.96
    l=base@np.array([.3,.59,.11],np.float32);fold=l/np.maximum(nd.gaussian_filter(l,60),.02);fold=np.clip(.55+.45*fold,.7,1.18)[...,None]
    return base*(1-al)+L[...,:3]*fold*al
T=dict(back=(img('src/B5.png'),matte('cut/B5.png')))
t1=img('src/T1.png');l=t1.max(-1);tm=matte('cut/T1.png');r=np.clip((np.arange(S)/S-.67)/.17,0,1)[:,None,None].astype(np.float32);r=r*r*(3-2*r);T['front']=(fill(t1,region(.283,.23,.725,.84),tm)*(1-r)+fill(t1,region(.283,.23,.725,.68),tm)*r,tm)
h=img('src/H1.png');T['hback']=(fill(h,region(.285,.298,.70,.75),matte('cut/H1.png'),(.765,.825)),matte('cut/H1.png'));T['hfront']=(img('src/B4.png'),matte('cut/B4.png'))
out={}
def save(name,a,m):
    Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save(f'cut/p_{name}.png');Image.fromarray(m).save(f'cut/pm_{name}.png')
if __name__=='__main__':
    W={k:white(*T[k]) for k in('back','front')}
    # n: side, centre y, width
    P={1:('back',.44,.43),2:('hback',.53,.38),3:('back',.44,.42),4:('front',.36,.42),5:('back',.42,.36),6:('front',.35,.42),7:('front',.35,.36),8:('front',.38,.37),9:('back',.30,.42),10:('front',.42,.38),11:('front',.45,.33),12:('front',.38,.36)}
    J=set(sys.argv[1:])
    for n,(side,cy,w) in P.items():
        if str(n) not in J: continue
        wh=n in(3,4,5);b=(W if wh else {k:v[0] for k,v in T.items()})[side];i=art(n);hh=i.height/i.width*w
        cv=Image.new('RGBA',(S,S));stamp(cv,i,.5,cy,w);stamp(cv,AD if wh else AM,.5+w/2-.018,min(cy+hh/2+.04,.86),.042)
        save(f's{n}',pr(b,cv),T[side][1])
    HL=Image.open('cut/head-light.png');SL=Image.open('cut/slash-light.png')
    if 'x' in J:
        for nm,b,mm,k in(('back',T['back'][0],AM,'back'),('front',T['front'][0],AM,'front'),('wback',W['back'],AD,'back'),('wfront',W['front'],AD,'front')):
            cv=Image.new('RGBA',(S,S));stamp(cv,mm,.5 if k=='back' else .60,.17 if k=='back' else .27,.05 if k=='back' else .06);save('plain-'+nm,pr(b,cv),T[k][1])
    if 'y' in J:   # first series with the new logo set
        cv=Image.new('RGBA',(S,S));stamp(cv,HL,.5,.385,.30);stamp(cv,SL,.505,.655,.30);save('tee',pr(T['front'][0],cv),T['front'][1])
        cv=Image.new('RGBA',(S,S));stamp(cv,HL,.5,.535,.36);save('hoodie',pr(T['hback'][0],cv),T['hback'][1])
    if 'z' in J:
        for nm,p,m,r,c in(('hoodie-front','src/B4','cut/B4',(.535,.32,.70,.415),(.617,.366,.145)),('gorilla-front','src/G7','cut/G7',(.535,.31,.725,.41),(.632,.355,.155)),('leopard-front','src/B1','cut/B1',(.535,.31,.725,.41),(.632,.355,.155)),('lion-front','src/B2','cut/B2',(.535,.31,.725,.41),(.632,.355,.155)),('crane-front','src/B3','cut/B3',(.535,.31,.725,.41),(.632,.355,.155))):
            a=fill(img(p+'.png'),region(*r),matte(m+'.png'),(.46,.52) if 'hoodie' in nm else (.43,.48),(.54,.68));L=SL if nm!='crane-front' else Image.open('cut/slash-dark.png');cv=Image.new('RGBA',(S,S))
            sh=Image.new('RGBA',L.size,(0,0,0,0));sh.putalpha(L.getchannel('A').point(lambda v:int(v*.55)));stamp(cv,sh,c[0]+.0015,c[1]+.002,c[2]);stamp(cv,L,*c);save(nm,pr(a,cv),matte(m+'.png'))
