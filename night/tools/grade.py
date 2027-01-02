from PIL import Image,ImageFilter,ImageChops
import numpy as np
def grade(p,o,w,h,foot):
    im=Image.open(p).convert('RGB');a=np.asarray(im).astype(float)/255
    a=np.clip((a-.07)*1.28,0,1)**1.45;a=a*np.array([1.18,.82,.66]);H,W=a.shape[:2];y,x=np.mgrid[0:H,0:W];cx,cy=(W*.52,H*.47) if H>W else (W*.68,H*.45);d=np.sqrt(((x-cx)/(W*.72))**2+((y-cy)/(H*.72))**2);a*=np.clip(1.25-d*.85,.05,1.15)[...,None]
    if foot:a*=np.clip(1-(y/H-.66)/.34*.8,.16,1)[...,None]
    i=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));g=i.filter(ImageFilter.GaussianBlur(14));i=ImageChops.screen(i,Image.eval(g,lambda v:int(v*.28)));i.resize((w,h),Image.LANCZOS).save(o,quality=88)
grade('/tmp/P1.png','title.jpg',864,1536,1);grade('/tmp/P2.png','titlew.jpg',1600,900,0)
Image.open('titlew.jpg').resize((1200,675)).crop((0,22,1200,652)).save('og.jpg',quality=86)
i=Image.open('title.jpg');i.crop((150,560,690,1100)).resize((512,512)).save('icon.png')
