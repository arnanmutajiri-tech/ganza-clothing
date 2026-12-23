# the four colour sets, one for each animal's eye: recoloured garments with Arnan's flat designs
from retouch import *
from prints import art,pr,white,T,AM,AD,img,matte,stamp
import sys
C=dict(brown=(.30,.20,.145),moss=(.235,.262,.17),oxblood=(.335,.075,.095),sand=(.80,.70,.55),ice=(.66,.79,.88),pale=(.72,.75,.78))
HL=Image.open('cut/head-light.png').convert('RGBA');SL=Image.open('cut/slash-light.png').convert('RGBA');HD=Image.open('cut/head-dark-ink.png').convert('RGBA');SD=Image.open('cut/slash-dark.png').convert('RGBA')
def solid(i):   # small stitching: no ink specks, thread can't hold them
    i=i.copy();A=np.asarray(i.getchannel('A')).copy();lab,q=nd.label(A>90);z=nd.sum(A>90,lab,range(1,q+1));A[~nd.binary_dilation(np.isin(lab,np.where(z>2600)[0]+1),iterations=3)]=0;i.putalpha(Image.fromarray(A));return i
def dye(a,m,col,g=.95,hi=2.1,flat=0):   # new cloth colour, same folds
    l=L(a);w=(m>200).astype(np.float32);b=nd.zoom(nd.gaussian_filter((l*w)[::8,::8],11)/(nd.gaussian_filter(w[::8,::8],11)+1e-3),8,order=1);l=l/(b/np.median(b[m>200])).clip(.4,2.5)**flat;n=np.clip(l/np.median(l[nd.binary_erosion(m>250,iterations=20)]),0,hi)**g;return (np.array(col,np.float32)*n[...,None]).clip(0,1)
def full(n):   # artwork with its own black kept inside the outline, for coloured cloth
    a=np.asarray(Image.open(f'src/d/{n}.png').convert('RGB')).astype(np.float32)/255;x=a.max(-1);al=np.clip((x-.03)/.12,0,1)
    line=nd.binary_closing(np.pad(al>.45,20),iterations=6)[20:-20,20:-20];body=nd.binary_fill_holes(line)
    hole=nd.binary_opening((nd.maximum_filter(x,7)<.035),iterations=6);lab,q=nd.label(hole);z=nd.sum(hole,lab,range(1,q+1));hole=np.isin(lab,np.where(z>HOLE.get(n,1e9))[0]+1);hole=nd.binary_dilation(hole,iterations=6)
    b=nd.gaussian_filter((nd.binary_opening(body,iterations=3)&~hole).astype(np.float32),1.2);al=np.maximum(al,b)
    k=al>.7;lab,q=nd.label(k);z=nd.sum(k,lab,range(1,q+1));ys,xs=np.where(np.isin(lab,np.where(z>2500)[0]+1))
    return Image.fromarray((np.dstack([a,al]).clip(0,1)*255).astype(np.uint8),'RGBA').crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
HOLE={1:9000,2:1500}
def ink(i,c):
    a=np.asarray(i).copy();v=a[...,:3].max(-1).astype(np.float32)/255;a[...,3]=(a[...,3]*np.clip(v*1.15,0,1)).astype(np.uint8);a[...,:3]=np.array(c)*255;return Image.fromarray(a)
def layer(*ps):
    cv=Image.new('RGBA',(S,S))
    for i,cx,cy,w,*r in ps:
        if r:i=i.rotate(r[0],expand=True,resample=3)
        stamp(cv,i,cx,cy,w)
    return cv
def save(n,a,m):out(a,f'cut/p_{n}.png');Image.fromarray(m).save(f'cut/pm_{n}.png')
jm=lambda b:np.asarray(Image.open(f'cut/b{b}.png').convert('L'));bi=lambda b:im(f'src/b{b}.jpg')
def tee(n,col,art_,side,cy,w,dark=False):
    A=AD if dark else AM;hh=art_.height/art_.width*w
    for s in('back','front'):
        a,m=T[s];b=a if col is None else np.array(col,np.float32)*(white(a,m)[...,:1]/.88)**1.5
        l=layer((art_,.5,cy,w),(A,.5+w/2-.018,min(cy+hh/2+.04,.86),.042)) if s==side else layer((A,.5 if s=='back' else .60,.17 if s=='back' else .27,.05))
        save(n if s==side else n+'-b',pr(b.clip(0,1),l),m)
def hood(n,col,art_,cy,w):
    a,m=T['hback'];save(n,pr(dye(a,m,col,flat=.7),layer((art_,.5,cy,w))),m)
    m=matte('cut/B4.png');a=fill(img('src/B4.png'),region(.535,.32,.70,.415),m,(.46,.52),(.54,.68));save(n+'-b',sew(dye(a,m,col),layer((solid(SL),.617,.366,.145))),m)
def bot(n,f,b,col,lf,lb,how=(pr,sew),g=.95):
    for k,i,l,h in((n,f,lf,how[0]),(n+'-b',b,lb,how[1])):
        m=jm(i);a=bi(i);save(k,h(a if col is None else dye(a,m,col,g),l),m)
# black satin -> the satin of the leopard, lion and crane jackets, by matching light to light
def satin(k,l,ref,dim=1.):
    s=im(f'src/{k}1.png');m=np.asarray(Image.open(f'cut/{k}1.png').convert('L'));yy,xx=np.mgrid[0:S,0:S]/S
    w=(m>250)&(yy>.2)&(yy<.78)&((xx<.31)|(xx>.69)|(yy>.72));sl=L(s)[w];o=np.argsort(sl);c=s[w][o];q=np.linspace(0,1,65);idx=(q*(len(o)-1)).astype(int)
    c=nd.uniform_filter1d(c,max(3,len(o)//60),axis=0)[idx];x=np.percentile(l[ref],q*100)+np.arange(65)*1e-6
    return np.stack([np.interp(l,x,c[:,j]) for j in range(3)],-1).astype(np.float32)*dim
def ribs():   # body satin only: the knitted collar, cuffs and hem stay black
    m=np.asarray(Image.open('cut/G3.png').convert('L'))>128;yy,xx=np.mgrid[0:S,0:S]/S
    b=m&~((yy<.150+.06*np.clip(abs(xx-.5)-.09,0,.05))&(abs(xx-.5)<.115))
    b&=~((xx>.262)&(xx<.738)&(yy>.800+.012*(1-((xx-.5)/.24)**2)))
    b&=~((yy>.846)&((xx<.262)|(xx>.738)))
    return nd.gaussian_filter(b.astype(np.float32),2.)
LEAD={'leopard':('L','hills'),'lion':('N','centaur'),'crane':('C','orbit')}
def lead_layer(k):
    return {'gorilla':lambda:layer((HL,.5,.475,.40)),'leopard':lambda:layer((full(12),.5,.44,.40)),'lion':lambda:layer((full(2),.5,.48,.40)),'crane':lambda:layer((ink(art(8),(.07,.12,.20)),.5,.44,.43))}[k]()
def bomber(k):
    a=im('cut/r_plain.png');l=L(a);r=ribs();yy,xx=np.mgrid[0:S,0:S]/S;ref=(r>.99)&(yy>.2)&(yy<.78)
    c=satin(LEAD[k][0],l,ref,{'leopard':1.45}.get(k,1.12));o=a*(1-r[...,None])+c*r[...,None];out(o,f'cut/r_plain_{k}.png');save(LEAD[k][1],sew(o,lead_layer(k)),np.asarray(Image.open('cut/G3.png').convert('L')))
J=sys.argv[1:] if sys.argv[0].endswith('sets.py') else []
if 'a' in J:
    hood('fire',C['brown'],full(10),.53,.36);tee('archer',C['brown'],full(1),'back',.44,.43)
    bot('gsweats',2,9,C['brown'],layer((HL,.612,.52,.165)),layer((solid(SL),.613,.252,.088)))
if 'b' in J:
    tee('kid',C['moss'],full(11),'front',.45,.33);bot('mjog',4,6,C['moss'],layer((solid(SL),.60,.27,.125)),layer((HL,.613,.250,.078)),(sew,sew))
    hood('lhood',C['oxblood'],SL,.53,.42);tee('slash',C['sand'],SD,'front',.36,.42,True)
if 'c' in J:
    tee('clawox',C['oxblood'],HL,'back',.42,.36);bot('twotone',1,10,C['oxblood'],layer((SL,.415,.55,.20,-90)),layer((HL,.613,.245,.078)))
    tee('eye',C['ice'],ink(art(7),(.07,.12,.20)),'front',.35,.36,True)
if 'd' in J:
    bot('coach',8,5,C['pale'],layer((solid(SD),.622,.30,.13)),layer((SD,.5,.42,.37)),(sew,pr),.8);save('x',im('cut/p_coach.png'),jm(8))
    bot('jeansice',7,3,(.60,.70,.78),layer((HD,.385,.60,.165)),layer((solid(SD),.608,.268,.088)),g=.62)
    bot('jeans',7,3,None,layer((HL,.385,.60,.165)),layer((solid(SL),.608,.268,.088)));bot('joggers',4,6,None,layer((solid(SL),.60,.27,.125)),layer((HL,.613,.250,.078)),(sew,sew))
if 'cap' in J:   # the moss cap: same stitching, new cotton
    a=im('cut/r_K1plain.png');b=im('cut/r_K1.png');m=np.asarray(Image.open('cut/K1.png').convert('L'));amber=np.clip((a[...,0]/(a[...,2]+.02)-1.6)/.5,0,1)[...,None]
    al=nd.gaussian_filter(np.clip((L(b)-.24)/.2,0,1)*(abs(L(b)-L(a))>.02),.6)[...,None];save('mcap',(dye(a,m,C['moss'])*(1-amber)+a*amber)*(1-al)+b*al,m)
if 'front' in J:   # leopard bomber front, lifted to the same moss as its back
    a=im('cut/p_leopard-front.png');m=matte('cut/pm_leopard-front.png');t=L(im('cut/p_hills.png'))[900:1500,560:640];u=L(a)[900:1500,560:640];g=np.median(t)/np.median(u);print('gain',g);l=L(a)[...,None];c=np.clip((a.max(-1)-a.min(-1))/.02,0,1)[...,None];save('hills-b',a*(1+(np.clip(g,.8,1.8)-1)*(l<.45)*c),m)
for k in LEAD:
    if k in J:bomber(k)
