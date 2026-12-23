# takes the old artwork off the black bomber photos and embroiders new artwork in its place
from PIL import Image
import numpy as np,cv2
from scipy import ndimage as nd
from prints import fill,region
S=2048
L=lambda a:a@np.array([.3,.59,.11],np.float32)
im=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255
gray=lambda a:cv2.createCLAHE(3,(8,8)).apply((L(a)*255).astype(np.uint8))
def hull(a,box,t,mn):   # filled outline of the bright artwork inside a box (fractions of the frame)
    h,w=a.shape[:2];m=np.zeros((h,w),bool);x0,y0,x1,y1=[int(v) for v in(box[0]*w,box[1]*h,box[2]*w,box[3]*h)];m[y0:y1,x0:x1]=L(a)[y0:y1,x0:x1]>t
    lab,q=nd.label(m);z=nd.sum(m,lab,range(1,q+1));m=np.isin(lab,np.where(z>mn)[0]+1)
    return m
def warp(H,src,shape,interp=cv2.INTER_AREA):return cv2.warpPerspective(src,H,(shape[1],shape[0]),flags=cv2.INTER_LINEAR)
def align(a,b,box):    # b's jacket -> homography from a
    h,w=b.shape[:2];x0,y0,x1,y1=[int(v) for v in(box[0]*w,box[1]*h,box[2]*w,box[3]*h)];k=2048/(x1-x0)*.5
    bb=cv2.resize(b[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);aa=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA)
    s=cv2.SIFT_create(6000,contrastThreshold=.02);ka,da=s.detectAndCompute(gray(aa),None);kb,db=s.detectAndCompute(gray(bb),None)
    g=[m for m,n in cv2.BFMatcher().knnMatch(da,db,k=2) if m.distance<.78*n.distance]
    H,ok=cv2.findHomography(np.float32([ka[m.queryIdx].pt for m in g]),np.float32([kb[m.trainIdx].pt for m in g]),cv2.RANSAC,4)
    print('inliers',int(ok.sum()),len(g),flush=True)
    return np.array([[1/k,0,x0],[0,1/k,y0],[0,0,1]])@H@np.diag([.5,.5,1])
def clean():
    g=im('src/G3.png');mt=np.asarray(Image.open('cut/G3.png').convert('L'))
    lp=im('src/L1.png');ml=np.asarray(Image.open('cut/L1.png').convert('L'))
    # leopard jacket with its patch smoothed away, brought to the shape and the black of G3
    yy,xx=np.mgrid[0:S,0:S]/S
    patch=(((xx-.497)/.205)**2+((yy-.475)/.225)**2)<1;patch|=(((abs(xx-.497)-.145)/.055)**2+((yy-.315)/.06)**2)<1
    lp=fill(lp,patch,ml,(.205,.245),(.42,.57))
    def bb(m):y,x=np.where(m>200);return x.min(),x.max(),y.min(),y.max()
    a,b=bb(ml),bb(mt);sx=(b[1]-b[0])/(a[1]-a[0]);sy=(b[3]-b[2])/(a[3]-a[2]);M=np.float32([[sx,0,b[0]-a[0]*sx],[0,sy,b[2]-a[2]*sy]])
    lp=cv2.warpAffine(lp,M,(S,S));ll=L(lp);lg=L(g)
    ref=(mt>250)&(yy>.2)&(yy<.78)&(xx>.27)&(xx<.73);art=nd.binary_dilation(nd.binary_closing(hull(g,(.25,.22,.75,.74),.26,60),iterations=1),iterations=22)
    q=np.linspace(0,100,101);f=np.interp(ll,np.percentile(ll[ref],q)+np.arange(101)*1e-7,np.percentile(lg[ref&~art],q))
    tint=np.median(g[ref&~art],0);tint=tint/L(tint);o=f[...,None]*tint
    art=nd.binary_fill_holes(nd.binary_closing(np.pad(art,60),iterations=40))[60:-60,60:-60]
    # match the light at the seam
    w=(ref&~art).astype(np.float32);r=(lg-f)*w;off=nd.gaussian_filter(r[::8,::8],14)/(nd.gaussian_filter(w[::8,::8],14)+1e-3);off=cv2.resize(off.astype(np.float32),(S,S))
    o=np.clip(o+off[...,None]*.9,0,1)
    e=nd.gaussian_filter(nd.binary_dilation(art,iterations=8).astype(np.float32),9)[...,None]
    return g*(1-e)+o*e,art
def stitch(layer,ang=62,k=5.):   # turns flat artwork into satin-stitch embroidery: thread lines, a raised edge and a soft shadow
    a=np.asarray(layer).astype(np.float32)/255;al=a[...,3];h,w=al.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);t=np.deg2rad(ang)
    j=nd.gaussian_filter(np.random.default_rng(3).normal(size=(h,w)).astype(np.float32),(6,6))*18
    th=.5+.5*np.sin((xx*np.cos(t)+yy*np.sin(t)+j*.5)*2*np.pi/k)
    ht=nd.gaussian_filter(al,2.2);gy,gx=np.gradient(ht);lit=np.clip(-(gx*.5+gy*.85)*3.2,-.35,.3)
    c=a[...,:3]*(.80+.20*th+lit)[...,None]
    return c,al
def sew(base,layer):
    c,al=stitch(layer);sh=nd.shift(nd.gaussian_filter(al,5),(6,3));l=L(base);fold=np.clip(.72+.28*nd.gaussian_filter(l,5)/np.maximum(nd.gaussian_filter(l,70),.02),.74,1.22)
    o=base*(1-.55*sh*(1-al))[...,None];return o*(1-al[...,None])+c*fold[...,None]*al[...,None]
def art_layer(parts):
    cv=Image.new('RGBA',(S,S))
    for p,cx,cy,w in parts:
        i=Image.open(p).convert('RGBA');i=i.resize((int(w*S),int(i.height*w*S/i.width)),3);cv.alpha_composite(i,(int(cx*S-i.width/2),int(cy*S-i.height/2)))
    return cv
def out(a,p):Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save(p)
if __name__=='__main__':
    c,art=clean();out(c,'cut/r_plain.png');np.save('cut/r_art.npy',art)
    ly=art_layer([('cut/head-light.png',.5,.475,.40)]);out(sew(c,ly),'cut/r_G3.png')
