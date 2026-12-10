"""Render original, local catalog illustrations. Requires Pillow only for regeneration."""
from math import cos, sin, tau
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

out=Path('public/catalog')
out.mkdir(parents=True,exist_ok=True)
models=[
 ('ridge-n4','M.2','RIDGE N4'),('line-s2','SATA','LINE S2'),('ridge-n3','M.2','RIDGE N3'),
 ('vault-d','HDD','VAULT D'),('vault-h','HDD','VAULT H'),('vault-p','portable','VAULT P'),
 ('vault-x','enclosure','VAULT X'),('vault-slim','enclosure','VAULT SLIM'),
 ('port-a','USB-A','PORT A'),('port-c','USB-C','PORT C'),('port-duo','USB-C','PORT DUO'),
 ('frame-sd','SD','FRAME SD'),('frame-micro','microSD','FRAME µ'),('frame-pro','microSD','FRAME PRO'),
 ('link-case','enclosure','LINK CASE'),('link-adapter','adapter','LINK ADAPTER')]
for slug,kind,title in models:
 w,d,h={'M.2':(440,122,17),'SATA':(310,215,24),'HDD':(325,224,45),'portable':(328,193,30),'enclosure':(300,150,26),'adapter':(262,120,12),'USB-A':(290,100,27),'USB-C':(285,94,28),'SD':(197,230,9),'microSD':(197,211,7)}[kind]
 unit=1.55
 def proj(x,z,y=0):
  return ((320+(x-w*.5)*.94+(z-d*.5)*.49)*unit,(178-(x-w*.5)*.22+(z-d*.5)*.63-y*.87)*unit)
 img=Image.new('RGBA',(int(640*unit),int(325*unit)))
 shadow=Image.new('RGBA',img.size);sh=ImageDraw.Draw(shadow)
 sh.polygon([proj(x,z,-12) for x,z in [(0,0),(w,0),(w,d),(0,d)]],fill=(16,40,65,95))
 img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(12*unit)))
 draw=ImageDraw.Draw(img)
 def face(xz,y,color):draw.polygon([proj(x,z,y) for x,z in xz],fill=color)
 def rect(x,z,ww,dd,y,col):face([(x,z),(x+ww,z),(x+ww,z+dd),(x,z+dd)],y,col)
 def block(x,z,ww,dd,base,hh,top,front='#253747',side='#13202b',cut=4):
  shape=[(x+cut,z),(x+ww-cut,z),(x+ww,z+cut),(x+ww,z+dd-cut),(x+ww-cut,z+dd),(x+cut,z+dd),(x,z+dd-cut),(x,z+cut)]
  face(shape,base,side)
  for i,a in enumerate(shape):
   b=shape[(i+1)%len(shape)]
   draw.polygon([proj(*a,base),proj(*b,base),proj(*b,base+hh),proj(*a,base+hh)],fill=front if i in (3,4,5) else side)
  face(shape,base+hh,top)
 def disk(x,z,r,y,col):face([(x+r*cos(i*tau/32),z+r*sin(i*tau/32)) for i in range(32)],y,col)
 def screw(x,z,y):disk(x,z,5,y,'#748598');disk(x,z,3.1,y+.4,'#293846');rect(x-2,z-.55,4,1.1,y+1,'#afbbca')
 def label(text,x,z,y,scale=1,color='#e1e9f0'):
  scale*=unit
  try:font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',int(21*scale))
  except OSError:font=ImageFont.load_default(size=round(21*scale))
  layer=Image.new('RGBA',(int(255*scale),int(32*scale)));ld=ImageDraw.Draw(layer);ld.text((0,0),text,font=font,fill=color);layer=layer.resize((layer.width,int(layer.height*.75)));layer=layer.rotate(13.2,Image.Resampling.BICUBIC,expand=True)
  xx,yy=proj(x,z,y);img.alpha_composite(layer,(int(xx),int(yy-layer.height+19*scale)))
 if kind in ('M.2','DIMM','SO-DIMM'):
  block(0,0,w,d,0,4,'#203f43','#68766f',cut=6)
  if kind=='M.2':
   for n in range(30):
    if n not in (21,22):rect(0,n*d/30,22,d/44,4.5,'#ccaa61')
   block(31,6,w-57,d-12,4,h,'#384858',cut=13)
   for i in range(12):
    x=w*.44+i*w*.037
    face([(x,d-13),(x+4,d-13),(x+40,14),(x+35,14)],h+5,'#7b8b96')
   rect(42,d-13,118,2,h+5,'#43bdff');label(title,50,d*.47,h+5,.75)
   for x,z in [(42,20),(w-42,d-20)]:screw(x,z,h+5)
   disk(w-7,d/2,7,4,'#d2ae59');disk(w-7,d/2,4,5,'#52606f')
  else:
   for i in range(66):
    if i!=34:rect(i*w/66,d-10,w/88,10,4.5,'#ccae64')
   for i in range(8 if kind=='DIMM' else 6):
    x=15+i*(w-20)/(8 if kind=='DIMM' else 6);block(x,26,36,53,4,5,'#202a34',cut=2)
   rect(w*.34,27,w*.30,40,11,'#cedbe8');label(title,w*.355,52,12,.50,'#293649')
 elif kind in ('SATA','portable','HDD'):
  color='#a4aeba' if kind=='HDD' else '#344456' if kind=='SATA' else '#324b67'
  block(0,0,w,d,0,h,color,'#394553','#26323d',13)
  if kind=='HDD':
   disk(w*.56,d*.49,d*.42,h+1,'#778791');disk(w*.56,d*.49,d*.385,h+2,'#bbc5cd');disk(w*.56,d*.49,d*.30,h+3,'#adb9c0');rect(26,23,w*.48,d*.48,h+4,'#e8ecf0');label(title,36,69,h+6,.8,'#203040')
  else:
   rect(16,16,w-32,2,h+1,'#748ea3');rect(14,d-33,w*.38,3,h+1,'#43b5fc');label(title,29,d*.56,h+2,1.20)
   for i in range(10):rect(w*.7+i*6,24,2,d-45,h+1,'#475b70')
  for x,z in [(12,12),(w-12,12),(12,d-12),(w-12,d-12)]:screw(x,z,h+1)
  if kind=='SATA':
   for a,ww in [(38,62),(107,34)]:
    block(a,d-1,ww,6,4,8,'#171e26',cut=0)
    for i in range(int(ww/5)):rect(a+3+i*5,d+2,2,3,12,'#c79b58')
 elif kind=='enclosure':
  block(0,0,w,d,0,h,'#33475e','#26384b','#182838',16)
  rect(w*.16,16,w*.56,d-32,h+1,'#22313f')
  rect(w*.28,26,w*.32,d-52,h+2,'#47617a')
  for i in range(9):rect(w*.30+i*w*.031,30,2,d-58,h+3,'#2b3d4f')
  rect(w-19,d*.42,3,d*.16,h+2,'#40bdff')
  label(title,w*.16,d*.82,h+2,.62)
  for x,z in [(10,10),(w-10,10),(10,d-10),(w-10,d-10)]:screw(x,z,h+1)
 elif kind=='adapter':
  block(0,0,w,d,0,h,'#1d2a38','#2b3b4c','#111c27',10)
  block(6,14,w*.34,d-28,0,h+3,'#c8d2d9','#87939e','#7a8995',4)
  for z in (30,d-38):rect(15,z,9,8,h+4,'#405268')
  rect(w*.52,d*.30,w*.32,d*.42,h+1,'#334b62')
  rect(w*.82,d*.44,w*.13,d*.13,h+2,'#40bdff')
  label(title,w*.14,d*.86,h+2,.52)
 elif kind.startswith('USB'):
  block(2,16,79,d-32,0,h-3,'#c8d2d9','#87939e','#7a8995',3 if kind=='USB-A' else 10)
  if kind=='USB-A':
   for z in (28,d-38):rect(21,z,14,9,h-2,'#405268')
  block(68,0,w-68,d,0,h,'#314b62','#273c50','#172936',13);rect(81,9,4,d-18,h+1,'#40bdff');label(title,97,d*.57,h+1,.92);disk(w-23,d/2,8,h+1,'#a2b3c2');disk(w-23,d/2,5,h+2,'#1a2c3b')
 else:
  block(0,0,w,d,0,h,'#222d39','#334354','#17222d',14)
  face([(12,16),(w-46,16),(w-12,52),(w-12,d-18),(12,d-18)],h+1,'#35516a')
  rect(12,d*.55,w-24,d*.30,h+2,'#17769f');label(title,21,d*.74,h+3,.90);label('SDXC',20,d*.40,h+3,1.05)
  for i in range(8):rect(20+i*19,7,11,14,h+2,'#ae9460')
 img.resize((800,406),Image.Resampling.LANCZOS).save(out/(slug+'.webp'),quality=92,method=6)
