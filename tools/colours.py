# the other colours of each piece: the same blank cloth, dyed again, with the same flat design on top.
# usage: colours.py tee | hood | legs | bomber     (pictures land in cut/p_<piece>-<colour>.png)
from sets import *
import sys
C.update(blue=(.105,.20,.43),grey=(.50,.51,.53),white=None,denim=(.225,.305,.42))
def light(i):   # black ink turned bone white, so a design made for pale cloth also reads on dark cloth; colours stay
    a=np.asarray(i).astype(np.float32)/255;c=a[...,:3];mx=c.max(-1);sat=(mx-c.min(-1))/np.maximum(mx,.05);k=np.clip(1-(sat-.25)/.25,0,1)*np.clip(1.15-mx*1.1,0,1)
    k=np.maximum(k,(mx<.16).astype(np.float32))[...,None];a[...,:3]=c*(1-k)+np.array([.925,.91,.88])*k;return Image.fromarray((a*255).clip(0,255).astype(np.uint8),'RGBA')
def cloth(s,c):
    a,m=T[s]
    if c=='black':return a,m
    if c=='white':return white(a,m),m
    return np.array(C[c],np.float32)*(white(a,m)[...,:1]/.88)**1.5,m
PALE={'white','ice','sand'}
def shirt(n,c,i,side,cy,w):
    A=AD if c in PALE else AM;a,m=cloth(side,c);hh=i.height/i.width*w
    save(f'{n}-{c}',pr(a.clip(0,1),layer((i,.5,cy,w),(A,.5+w/2-.018,min(cy+hh/2+.04,.86),.042))),m)
def plain(c):
    for s in('back','front'):a,m=cloth(s,c);save(f'plain{s}-{c}',pr(a.clip(0,1),layer((AD if c in PALE else AM,.5 if s=='back' else .60,.17 if s=='back' else .27,.05))),m)
def sweat(n,c,i,cy,w):
    a,m=T['hback'];save(f'{n}-{c}',pr(dye(a,m,K[c],flat=.7),layer((i,.5,cy,w))),m)
def hfront(c):
    m=matte('cut/B4.png');a=fill(img('src/B4.png'),region(.535,.32,.70,.415),m,(.46,.52),(.54,.68));save(f'hoodfront-{c}',sew(dye(a,m,K[c]),layer((solid(SL),.617,.366,.145))),m)
K={**C,'black':(.095,.095,.10),'blue':(.078,.148,.32)}   # dyed black keeps its folds; fleece takes the dye brighter than jersey, so its blue starts darker
J=sys.argv[1:]
if 'tee' in J:
    for c in('blue','brown','moss','ice'):plain(c)
    for n,i,s,cy,w,cs in(('archer',full(1),'back',.44,.43,('black','moss','blue')),('s6',full(6),'front',.35,.42,('brown','blue','white')),('s9',full(9),'back',.30,.42,('moss','blue','white')),
      ('kid',full(11),'front',.45,.33,('black','white','blue'))):
        for c in cs:shirt(n,c,i,s,cy,w)
    for c in('black','white','blue'):shirt('slash',c,SD if c=='white' else SL,'front',.36,.42);shirt('eye',c,ink(art(7),(.07,.12,.20)) if c=='white' else light(ink(art(7),(.02,.02,.02))),'front',.35,.36)
    for c in('black','blue'):shirt('claw5',c,HL,'back',.42,.36);shirt('s3',c,light(art(3)),'back',.44,.42)
    shirt('s3','ice',art(3),'back',.44,.42)
if 'hood' in J:
    for c in('black','blue','moss'):hfront(c)
    for c in('black','blue','moss'):sweat('fire',c,full(10),.53,.36)
    for c in('black','blue','moss'):sweat('lhood',c,SL,.53,.42)
    for c in('brown','blue'):sweat('s2',c,full(2),.53,.38)
if 'legs' in J:
    for c in('blue','grey'):
        d=c=='grey';s,h=(SD,HD) if d else (SL,HL)
        bot(f'jog-{c}',4,6,K[c],layer((solid(s),.60,.27,.125)),layer((h,.613,.250,.078)),(sew,sew))
    for c in('black','grey','blue'):
        d=c=='grey';s,h=(SD,HD) if d else (SL,HL)
        bot(f'gsweats-{c}',2,9,K[c],layer((h,.612,.52,.165)),layer((solid(s),.613,.252,.088)))
        bot(f'twotone-{c}',1,10,K[c],layer((s,.415,.55,.20,-90)),layer((h,.613,.245,.078)))
    bot('jeans-blue',7,3,C['denim'],layer((HL,.385,.60,.165)),layer((solid(SL),.608,.268,.088)),g=.75)
    for c in('black','blue'):bot(f'coach-{c}',8,5,K[c],layer((solid(SL),.622,.30,.13)),layer((SL,.5,.42,.37)),(sew,pr),.85)
if 'bomber' in J:
    m=np.asarray(Image.open('cut/G3.png').convert('L'))
    for c,f in(('black','r_plain'),('moss','r_plain_leopard'),('oxblood','r_plain_lion'),('ice','r_plain_crane')):
        a=im(f'cut/{f}.png');p=c=='ice'
        for n,own,l in(('claw','black',layer((HD if p else HL,.5,.475,.40))),('hills','moss',lead_layer('leopard')),('centaur','oxblood',lead_layer('lion')),
          ('orbit','ice',layer((light(ink(art(8),(.02,.02,.02))),.5,.44,.43)))):
            if c!=own and (n,c)!=('centaur','ice'):save(f'{n}-{c}',sew(a,l),m)
    a=im('cut/r_K1plain.png');b=im('cut/r_K1.png');m=np.asarray(Image.open('cut/K1.png').convert('L'));amber=np.clip((a[...,0]/(a[...,2]+.02)-1.6)/.5,0,1)[...,None]
    al=nd.gaussian_filter(np.clip((L(b)-.24)/.2,0,1)*(abs(L(b)-L(a))>.02),.6)[...,None]
    for c in('blue','oxblood'):save(f'cap-{c}',(dye(a,m,np.array(C[c])*.68)*(1-amber)+a*amber)*(1-al)+b*al,m)
