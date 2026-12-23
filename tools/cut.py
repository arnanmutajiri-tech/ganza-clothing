import sys
from rembg import remove,new_session
from PIL import Image
s=new_session(sys.argv[1])
for n in sys.argv[2:]:
    im=Image.open(f'/home/user/g/src/{n}.png')
    m=remove(im,session=s,only_mask=True); m.save(f'/home/user/g/cut/{n}.png'); print(n,flush=True)
