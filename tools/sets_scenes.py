# ring, rail and rooftop photos in each animal's colours: python sets_scenes.py G5 leopard
from sets import *
from retouch import align,warp
import sys
TO=dict(leopard=(.27,.285,.135),lion=(.36,.065,.08),crane=(.46,.59,.69));DIM=dict(G4=.95,G5=.9,G6=.72)
BOX=dict(G4=(.43,.06,.57,.34),G5=(.36,.2,.64,.79),G6=(.35,.25,.65,.83))
def body6(sh,b,W):   # worn jacket: follow the man, not the hanger
    m=np.asarray(Image.open('cut/G6.png').convert('L').resize((sh[1],sh[0])))>128;return m
def run(n,k):
    b=im(f'cut/r_{n}.png');src=im(f'src/{n}.png');sh=b.shape;H=align(im('src/G3.png'),src,BOX[n]);sc=np.sqrt(abs(np.linalg.det(H[:2,:2])))
    s=lambda a:cv2.GaussianBlur(a,(0,0),max(.01,.42/sc-.3))
    # clean cloth again: the claw print is still on r_n, so rebuild the plain back under it
    lay_=lambda k:(lambda a:np.dstack([a[...,:3]*a[...,3:],a[...,3]]))(np.asarray(lead_layer(k)).astype(np.float32)/255)
    old=warp(H,s(lay_('gorilla')),sh)[...,3];P=warp(H,s(im('cut/r_plain.png')),sh);R=warp(H,s(ribs()),sh)
    M=nd.binary_dilation(nd.binary_closing(nd.binary_dilation(old>.04,iterations=int(14*sc)+1),iterations=int(30*sc)+1),iterations=2)
    near=nd.binary_dilation(M,iterations=int(110*sc))&(R>.98)&~M
    P=np.stack([np.polyval(np.polyfit(P[...,c][near],b[...,c][near],1),P[...,c]) for c in range(3)],-1);w=near.astype(np.float32);den=nd.gaussian_filter(w,45*sc)+1e-3
    P=P+np.stack([nd.gaussian_filter((b[...,c]-P[...,c])*w,45*sc)/den for c in range(3)],-1);e=nd.gaussian_filter(M.astype(np.float32),max(1,5*sc))[...,None];o=b*(1-e)+P*e
    ref=(R>.98)&nd.binary_dilation(M,iterations=int(90*sc));l=L(o)
    if n=='G6':
        m=body6(sh,b,None);yy,xx=np.mgrid[0:sh[0],0:sh[1]];inv=cv2.warpPerspective(np.dstack([np.mgrid[0:S,0:S][1],np.mgrid[0:S,0:S][0]]).astype(np.float32),H,(sh[1],sh[0]))
        X=cv2.perspectiveTransform(np.dstack([xx,yy]).astype(np.float32).reshape(-1,1,2),np.linalg.inv(H)).reshape(sh[0],sh[1],2)/S;x,y=X[...,0],X[...,1]
        g=m&(y>.155+.0*x)&~((abs(x-.5)<.125)&(y<.150+.06*np.clip(abs(x-.5)-.09,0,.05)))&~((x>.258)&(x<.742)&(y>.795+.012*(1-((x-.5)/.24)**2)))&(y<.845)
        R=nd.gaussian_filter(nd.binary_opening(g,iterations=3).astype(np.float32),1.2)
    c=satin(LEAD[k][0],l,ref,DIM[n]*{'leopard':1.35}.get(k,1.05));o=o*(1-R[...,None])+c*R[...,None]
    # the coloured clothes around it
    if n in('G4','G5'):
        sm=cv2.GaussianBlur(b,(0,0),1.5);rt=sm[...,0]/(sm[...,2]+.012);hsvm=np.clip((sm[...,0]/(sm[...,2]+.012)-1.75)/.45,0,1)*np.clip((sm[...,0]-.05)/.05,0,1);hsvm=np.maximum(hsvm,np.clip((rt-1.15)/.25,0,1)*np.clip((sm[...,0]-.42)/.1,0,1));yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32);xx/=sh[1];yy/=sh[0]
        if n=='G5':z=((xx<.215)|(xx>.80))&(yy>.24)&(yy<.80)&~((yy>.72)&(abs(xx-.93)>.09)&(xx>.80))
        else:r=np.hypot((xx-.5)*sh[1]/sh[0],yy-.5);z=(r<.44)&(r>.165)
        q=nd.gaussian_filter((hsvm*(z&(R<.5))).astype(np.float32),.8)[...,None];t=np.array(TO[k],np.float32);v=L(o)/.36
        col=np.clip(t*v[...,None]**.95,0,1);hi=np.clip(v-1.5,0,2)[...,None]*.12;o=o*(1-q)+(col+hi)*q
    Y=warp(H,s(lay_(k)),sh);al=Y[...,3:].clip(0,1);col=Y[...,:3]/np.maximum(al,.02);l=L(o);fold=np.clip(.72+.28*nd.gaussian_filter(l,5*sc+.5)/np.maximum(nd.gaussian_filter(l,70*sc),.01),.74,1.22)[...,None]
    sd=nd.shift(nd.gaussian_filter(al[...,0],5*sc),(5*sc,3*sc))[...,None];o=o*(1-.4*sd*(1-al));o=o*(1-al)+col*{'G6':.84,'G5':.88,'G4':.9}[n]*fold*al
    out(o,f'cut/r_{n}_{k}.png')
if sys.argv[0].endswith('sets_scenes.py'):run(*sys.argv[1:])
