# puts the clean, newly embroidered bomber into the ring, rail and rooftop photos, and re-stitches the cap
from retouch import *
g3=im('src/G3.png');plain=im('cut/r_plain.png');art=np.load('cut/r_art.npy').astype(np.float32)
ly=np.asarray(art_layer([('cut/head-light.png',.5,.475,.40)])).astype(np.float32)/255;ly=np.dstack([ly[...,:3]*ly[...,3:],ly[...,3]])
def scene(n,box,spots=()):
    b=im(f'src/{n}.png');sh=b.shape;H=align(g3,b,box);A=np.eye(3)
    sc=np.sqrt(abs(np.linalg.det(H[:2,:2])));s=lambda a:cv2.GaussianBlur(a,(0,0),max(.01,.42/sc-.3))   # soften before shrinking
    P=warp(H,s(plain),sh);O=warp(H,s(g3),sh);M=nd.binary_dilation(warp(H,art,sh)>.4,iterations=max(2,int(8*sc)));Y=warp(H,s(ly),sh)
    near=nd.binary_dilation(M,iterations=int(120*sc))&(warp(H,np.asarray(Image.open('cut/G3.png').convert('L')).astype(np.float32)/255,sh)>.98)&~M
    lp,lo=L(P),L(b);k=np.polyfit(lp[near],lo[near],1);print(n,'scale',round(sc,3),'light',k,flush=True)
    P=np.stack([np.polyval(np.polyfit(P[...,c][near],b[...,c][near],1),P[...,c]) for c in range(3)],-1)
    w=near.astype(np.float32);sg=45*sc;den=nd.gaussian_filter(w,sg)+1e-3
    P=P+np.stack([nd.gaussian_filter((b[...,c]-P[...,c])*w,sg)/den for c in range(3)],-1)
    e=nd.gaussian_filter(M.astype(np.float32),max(1,5*sc))[...,None];o=b*(1-e)+P*e
    for x0,y0,x1,y1 in spots:
        X0,Y0,X1,Y1=[int(v) for v in(x0*sh[1],y0*sh[0],x1*sh[1],y1*sh[0])];c=(o[Y0-30:Y1+30,X0-30:X1+30].clip(0,1)*255).astype(np.uint8);l=c.max(-1).astype(np.float32);bg=nd.percentile_filter(l,35,41);T=14 if n=='G5' else 22
        m=np.zeros(l.shape,bool);m[30:-30,30:-30]=(l-bg>T)[30:-30,30:-30];m=nd.binary_dilation(nd.binary_closing(m,iterations=2),iterations=2)
        r=cv2.inpaint(c,m.astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32)/255;r=np.where(m[...,None],r+np.random.default_rng(1).normal(0,.008,(*m.shape,1)),r);o[Y0-30:Y1+30,X0-30:X1+30]=r
    al=Y[...,3:].clip(0,1);col=Y[...,:3]/np.maximum(al,.02);l=L(o);fold=np.clip(.72+.28*nd.gaussian_filter(l,5*sc+.5)/np.maximum(nd.gaussian_filter(l,70*sc),.01),.74,1.22)[...,None]
    sd=nd.shift(nd.gaussian_filter(al[...,0],5*sc),(5*sc,3*sc))[...,None]
    old=nd.binary_erosion(M,iterations=2);lev=np.percentile(L(b)[old],97)   # as bright as the old thread was in this light
    print('thread',lev);o=o*(1-.5*sd*(1-al));o=o*(1-al)+(col/.93*min(lev*1.04,.92))*fold*al;out(o,f'cut/r_{n}.png')
def cap():
    a=im('src/K1.png');mt=np.asarray(Image.open('cut/K1.png').convert('L'));m=hull(a,(.25,.36,.70,.55),.30,150)&nd.binary_erosion(mt>250,iterations=30)
    c=fill(a,nd.binary_dilation(m,iterations=6),mt,(.30,.36),(.45,.60))
    i=Image.open('cut/slash-light.png').convert('RGBA');A=np.asarray(i.getchannel('A')).copy();lab,q=nd.label(A>90);z=nd.sum(A>90,lab,range(1,q+1));A[~nd.binary_dilation(np.isin(lab,np.where(z>2600)[0]+1),iterations=3)]=0;i.putalpha(Image.fromarray(A))
    s=np.asarray(i).astype(np.float32)/255;s=np.dstack([s[...,:3]*s[...,3:],s[...,3]]);h,w=s.shape[:2]
    # the crown curves away to the left: narrower there, and the line drops to the right
    x0,x1,cy=.268,.672,.452;W=(x1-x0)*S;hh=W*h/w
    yy,xx=np.mgrid[0:S,0:S].astype(np.float32);u=(xx/S-x0)/(x1-x0);v=u+.10*u*(1-u)*-1;base=cy*S+(u-.5)*W*.13-np.sin(np.pi*np.clip(u,0,1))*W*.03+W*.015
    s=cv2.GaussianBlur(s,(0,0),max(.01,.4*w/W-.3));Y=cv2.remap(s,(v*w).astype(np.float32),((yy-base)/(hh)*h+h/2).astype(np.float32),cv2.INTER_LINEAR,borderValue=0)
    al=Y[...,3];lay=np.dstack([np.where(al[...,None]>.01,Y[...,:3]/np.maximum(al[...,None],.01),.9),al]).clip(0,1)*255
    o=sew(c,lay.astype(np.uint8));out(o,'cut/r_K1.png');out(c,'cut/r_K1plain.png')
import sys
j=sys.argv[1:]
if 'cap' in j:cap()
if 'G5' in j:scene('G5',(.36,.2,.64,.79),((.262,.378,.276,.455),(.744,.378,.760,.455)))
if 'G6' in j:scene('G6',(.35,.25,.65,.83))
if 'G4' in j:scene('G4',(.43,.06,.57,.34),((.5515,.165,.5605,.207),))
