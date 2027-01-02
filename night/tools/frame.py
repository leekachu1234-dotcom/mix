# 조각된 돌 테두리와 구슬 받침을 높이 지도로 만들어 빛을 비춘다
import numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(7)
def noise(h,w,s):
    a=rng.random((h//s+3,w//s+3));i=Image.fromarray((a*255).astype('uint8')).resize((w+2*s,h+2*s),Image.BICUBIC);return np.asarray(i)[:h,:w]/255
def light(H,base,gold,k=2.3):
    gy,gx=np.gradient(H);n=np.dstack([-gx*k,-gy*k,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True);L=np.array([-.55,-.62,.56]);L=L/np.linalg.norm(L);d=np.clip(n@L,0,1);h=np.clip(n@((L+[0,0,1])/np.linalg.norm(L+[0,0,1])),0,1)**26
    b=np.asarray(Image.fromarray((np.clip((H-H.min())/(np.ptp(H)),0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)))/255;ao=np.clip(.55+((H-H.min())/np.ptp(H)-b)*1.9,.25,1.15)
    c=np.array([.47,.44,.40])*base[...,None];c=c*(1-gold[...,None])+np.array([.62,.46,.25])*gold[...,None]*base[...,None];return np.clip(c*(d*1.55+.13)[...,None]*ao[...,None]+h[...,None]*.32,0,1)
C,P=88,192;N=C*2+P
def strip(x,y): # x는 길이, y는 두께 0~C
    w=2*np.pi*x/96;H=np.full_like(x,2.,dtype=float);g=np.zeros_like(H)
    for e0,e1,top in[(3,13,9),(C-15,C-4,9)]:
        m=(y>e0)&(y<e1);t=np.clip(1-np.abs((y-(e0+e1)/2)/((e1-e0)/2))**2.2,0,1);H=np.where(m,np.maximum(H,top*t+2),H);g=np.where(m,.75*t,g)
    for s,ph in((1,0),(-1,np.pi)):
        for amp,wd,hh in((17,6.2,8.5),):
            c=C/2+s*amp*np.sin(w);sl=1/np.sqrt(1+(amp*2*np.pi/96*np.cos(w))**2);d=np.abs(y-c)*sl;over=1.9*np.cos(w*1+ph+np.pi/2*0)*1.0;h=np.sqrt(np.clip(1-(d/wd)**2,0,1))*hh;gr=np.exp(-(d/1.2)**2)*2.2;H=np.where(h>0,np.maximum(H,2+h+over-gr),H)
    for x0 in(24,72): # 매듭 사이 구슬
        r=np.hypot((x%96)-x0,y-C/2);h=np.sqrt(np.clip(1-(r/7)**2,0,1))*9;H=np.maximum(H,2+h);g=np.maximum(g,(h>0)*.5)
    return H,g
yy,xx=np.mgrid[0:N,0:N].astype(float);H=np.zeros((N,N));G=np.zeros((N,N));A=np.zeros((N,N))
for m,x,y in[((yy<C),xx-C,yy),((yy>=N-C),xx-C,N-1-yy),((xx<C),yy-C,xx),((xx>=N-C),yy-C,N-1-xx)]:
    h,g=strip(x,y);H=np.where(m,h,H);G=np.where(m,g,G);A=np.where(m,1,A)
for cx in(C/2,N-C/2):
    for cy in(C/2,N-C/2):
        m=(np.abs(xx-cx)<C/2)&(np.abs(yy-cy)<C/2);r=np.hypot(xx-cx,yy-cy);a=np.arctan2(yy-cy,xx-cx);q=np.maximum(np.abs(xx-cx),np.abs(yy-cy));h=4+6*np.clip(1-np.abs(q-38)/6,0,1)**.6+7*np.clip(1-np.abs(r-28)/4.5,0,1)**.6;pet=17+8*np.abs(np.cos(a*4));h+=9*np.sqrt(np.clip(1-(r/pet)**2,0,1))*(.75+.25*np.cos(a*8));h=np.maximum(h,5+15*np.sqrt(np.clip(1-(r/8)**2,0,1)));H=np.where(m,h,H);G=np.where(m,np.clip(1-np.abs(r-28)/5,0,1)*.8+(r<8)*.9,G)
H+=noise(N,N,4)*1.1+noise(N,N,13)*1.4;base=.75+noise(N,N,9)*.35+noise(N,N,3)*.12
im=np.dstack([light(H,base,G)*255,A*255]).astype('uint8');Image.fromarray(im).save('a/frame.webp',quality=92)
S=420;yy,xx=np.mgrid[0:S,0:S].astype(float);r=np.hypot(xx-S/2,yy-S/2);a=np.arctan2(yy-S/2,xx-S/2);R0,R1=158,207;y=(r-R0)/(R1-R0)*C;h,g=strip(a/(2*np.pi)*96*12+9600,y);m=(r>R0)&(r<R1);h=np.where(m,h,0)
for k in range(4): # 네 발톱
    t=np.pi/4+k*np.pi/2;dx=xx-S/2-np.cos(t)*183;dy=yy-S/2-np.sin(t)*183;u=dx*np.cos(t)+dy*np.sin(t);v=-dx*np.sin(t)+dy*np.cos(t);c=np.sqrt(np.clip(1-(u/27)**2-(v/(15-u*.16))**2,0,1))*19;h=np.where(m|(c>0),np.maximum(h,c),h);m=m|(c>0);g=np.where(c>0,.35,g)
h+=noise(S,S,4)*1.1;al=np.clip(np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)))/255,0,1)
Image.fromarray(np.dstack([light(h,.8+noise(S,S,9)*.3,g)*255,al*255]).astype('uint8')).save('a/orb.webp',quality=92)
# 돌판 바탕
n=512;hh=noise(n,n,64)*20+noise(n,n,24)*5+noise(n,n,8)*1.6+noise(n,n,3)*.7;b=light(hh,.55+noise(n,n,40)*.25,np.zeros((n,n)),1.0)*.5;Image.fromarray((np.clip(b,0,1)*255).astype('uint8')).save('a/stone.webp',quality=86)
