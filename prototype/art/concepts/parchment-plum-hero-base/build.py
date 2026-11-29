"""Export complete outlined body parts and their overlapping skeletal rest pose."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from collections import deque
import json, zipfile, base64, math
OUT=Path(__file__).resolve().parent
ROOT=OUT.parents[3]
SOURCE=ROOT/'doc/concepts/characters/hero-outlined-parts-2026-11-29.png'
# Coordinates are in the original image. L/R mean screen-left/screen-right.
BONES = [
 ('chest',None,(650,785)), ('pelvis','chest',(646,915)), ('head','chest',(648,708)),
 ('armL','chest',(549,758)), ('forearmL','armL',(490,819)), ('handL','forearmL',(454,877)),
 ('armR','chest',(762,758)), ('forearmR','armR',(815,813)), ('handR','forearmR',(848,877)),
 ('thighL','pelvis',(558,941)), ('shinL','thighL',(546,977)), ('footL','shinL',(536,1018)),
 ('thighR','pelvis',(727,941)), ('shinR','thighR',(735,977)), ('footR','shinR',(746,1018)),
]
ORDER = ['footL','shinL','thighL','armL','forearmL','handL','footR','shinR','thighR','armR','forearmR','handR','pelvis','chest','head']
SOCKETS = [
 ('eyeL','head',(612,508)),('eyeR','head',(768,508)),
 ('browL','head',(612,475)),('browR','head',(768,475)),
 ('nose','head',(710,550)),('mouth','head',(688,602)),
 ('earL','head',(411,503)),('earR','head',(890,503)),
 ('hair','head',(650,303)),('helmet','head',(650,290)),
 ('armor','chest',(650,785)),('belt','pelvis',(646,897)),
 ('weapon','handR',(848,877)),('shield','handL',(454,877)),
 ('bootL','footL',(536,1018)),('bootR','footR',(746,1018)),
]

# Whole pieces from the redrawn source sheet, not cuts from the assembled body.
CROPS={
 'head':(20,10,410,382),'chest':(425,20,710,372),'pelvis':(725,140,1045,345),
 'armL':(1090,65,1290,350),'armR':(1370,65,1575,350),
 'forearmL':(110,408,275,650),'forearmR':(425,408,590,650),
 'handL':(725,420,935,650),'handR':(1015,420,1230,650),
 'thighL':(1330,370,1560,665),'thighR':(80,665,300,960),
 'shinL':(420,690,590,960),'shinR':(730,690,910,960),
 'footL':(985,730,1250,940),'footR':(1320,730,1580,940)}
# Width, height, proximal pivot; rounded caps continue behind neighboring layers.
SIZES={'head':(548,535,274,510),'chest':(250,260,125,110),'pelvis':(270,122,135,50),
 'handL':(100,100,50,29),'handR':(100,100,50,29),
 'footL':(140,78,70,23),'footR':(140,78,70,23)}
CHILDREN={'armL':'forearmL','forearmL':'handL','armR':'forearmR','forearmR':'handR',
 'thighL':'shinL','shinL':'footL','thighR':'shinR','shinR':'footR'}
WIDTHS={'armL':84,'armR':84,'forearmL':76,'forearmR':76,'thighL':112,'thighR':112,'shinL':96,'shinR':96}
frame=(350,160,960,1100);origin=frame[:2];w,h=frame[2]-frame[0],frame[3]-frame[1]
rest={id:(p[0]-origin[0],p[1]-origin[1]) for id,parent,p in BONES}
original=Image.open(SOURCE).convert('RGBA');parts=[];canvases={};fullparts={};parts_dir=OUT/'parts';parts_dir.mkdir(exist_ok=True)
OUTLINE=(65,34,53,255)

def isolate(im):
 # Keep the whole largest opaque component, discarding faint generation specks.
 alpha=im.getchannel('A').point(lambda a:255 if a>=96 else 0);mask=bytearray(alpha.tobytes());iw,ih=im.size;largest=[]
 for start in range(len(mask)):
  if not mask[start]:continue
  todo=deque([start]);mask[start]=0;component=[]
  while todo:
   n=todo.popleft();component.append(n);x=n%iw;y=n//iw
   for q in ([n-1] if x else [])+([n+1] if x+1<iw else [])+([n-iw] if y else [])+([n+iw] if y+1<ih else []):
    if mask[q]:mask[q]=0;todo.append(q)
  if len(component)>len(largest):largest=component
 keep=bytearray(iw*ih)
 for n in largest:keep[n]=255
 alpha=Image.frombytes('L',(iw,ih),bytes(keep));im.putalpha(alpha)
 return im.crop(alpha.getbbox())

for id,parent,point in BONES:
 im=isolate(original.crop(CROPS[id]));angle=0
 if id in CHILDREN:
  q=rest[CHILDREN[id]];dx=q[0]-rest[id][0];dy=q[1]-rest[id][1];length=math.hypot(dx,dy);width=WIDTHS[id];cap=width*.43
  tw,th=width,round(length+cap*2);px,py=width/2,round(cap);angle=math.atan2(-dx,dy)
 else:tw,th,px,py=SIZES[id]
 # Fitting each complete illustration to its intended skeletal segment is explicit.
 im=im.resize((tw,th),Image.Resampling.NEAREST)
 pad=10;expanded=Image.new('RGBA',(tw+pad*2,th+pad*2));expanded.alpha_composite(im,(pad,pad));a=expanded.getchannel('A');stroke=a.filter(ImageFilter.MaxFilter(13));paint=Image.new('RGBA',expanded.size,OUTLINE);paint.putalpha(stroke);paint.alpha_composite(expanded)
 im=paint;px+=pad;py+=pad;im.save(parts_dir/(id+'.png'));fullparts[id]=im
 c,s=math.cos(angle),math.sin(angle);rx,ry=rest[id]
 # Map an upright limb into its rest pose; parent transforms in the viewer use
 # the same bind angle and inverse-parent local translation.
 coeff=(c,s,px-c*rx-s*ry,-s,c,py+s*rx-c*ry)
 canvas=im.transform((w,h),Image.Transform.AFFINE,coeff,Image.Resampling.NEAREST);canvases[id]=canvas
 parent_angle=next((p['bindAngle'] for p in parts if p['id']==parent),0);pa=math.radians(parent_angle)
 pp=rest[parent] if parent else (0,0);dx,dy=rx-pp[0],ry-pp[1];local=[math.cos(pa)*dx+math.sin(pa)*dy,-math.sin(pa)*dx+math.cos(pa)*dy]
 degrees=math.degrees(angle)
 parts.append(dict(id=id,parent=parent,file='parts/'+id+'.png',size=list(im.size),pivot=[px,py],rest=list(rest[id]),local=local,bindAngle=degrees,localAngle=degrees-parent_angle,layer=ORDER.index(id),offset=[rx-px,ry-py]))
assembled=Image.new('RGBA',(w,h))
for id in ORDER:assembled.alpha_composite(canvases[id])
assembled.save(OUT/'assembled.png')
sockets=[]
for id,parent,p in SOCKETS:
 part=next(v for v in parts if v['id']==parent);pa=math.radians(part['bindAngle']);dx=p[0]-origin[0]-rest[parent][0];dy=p[1]-origin[1]-rest[parent][1]
 sockets.append(dict(id=id,parent=parent,local=[math.cos(pa)*dx+math.sin(pa)*dy,-math.sin(pa)*dx+math.cos(pa)*dy]))
manifest=dict(format='ashmark-layered-parts',version=2,name='Parchment and Plum outlined blank hero',frame=dict(width=w,height=h,sourceOffset=list(origin),sourceSize=list(original.size)),coordinates='pixels; +x right; +y down; L/R are screen sides',order=ORDER,parts=parts,sockets=sockets,source=str(SOURCE.relative_to(ROOT)),cleanup='Whole illustrated parts isolated, fitted with nearest-neighbor sampling and given a continuous plum contour.',limitations='A layered rest rig with joint overlap; finished directional animation frames remain to be authored.')
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
(OUT/'skeleton.json').write_text(json.dumps(dict(format='ashmark-skeleton',version=2,units='rig pixels',root='chest',bones=[{k:p[k] for k in ['id','parent','local','rest','localAngle','bindAngle','layer']} for p in parts],sockets=sockets),indent=2)+'\n')
# Inspectable review sheet: native PNGs above are unchanged; previews only are reduced.
scale=.55;tilew,tileh=250,310
sheet=Image.new('RGB',(tilew*5,tileh*3),'#302733');d=ImageDraw.Draw(sheet)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
for i,p in enumerate(parts):
 im=Image.open(OUT/p['file']);ratio=min(1,210/im.width,250/im.height);im=im.resize((round(im.width*ratio),round(im.height*ratio)),Image.Resampling.NEAREST)
 ox=(i%5)*tilew+(tilew-im.width)//2;oy=(i//5)*tileh+25+(250-im.height)//2
 sheet.paste(im,(ox,oy),im);px=ox+p['pivot'][0]*ratio;py=oy+p['pivot'][1]*ratio
 d.ellipse((px-4,py-4,px+4,py+4),fill='#f4cf72');d.text(((i%5)*tilew+12,(i//5)*tileh+283),p['id'],font=font,fill='#f4e7cc')
sheet.save(OUT/'parts-preview.png')
preview=Image.new('RGBA',(w,h),'#302733');preview.alpha_composite(assembled);d=ImageDraw.Draw(preview)
for id,parent,p in BONES:
 if parent:d.line((*rest[parent],*rest[id]),fill='#7dbfc9',width=3)
for id,point in rest.items():
 x,y=point;d.ellipse((x-5,y-5,x+5,y+5),fill='#f4cf72');d.text((x+8,y-8),id,font=font,fill='#fff4da',stroke_width=2,stroke_fill='#302733')
preview.convert('RGB').save(OUT/'skeleton-preview.png')
# All opaque boundaries must be outlined, including the hidden joint caps.
for p in parts:
 im=fullparts[p['id']];a=im.getchannel('A');eroded=a.filter(ImageFilter.MinFilter(3));boundary=bytes(x-y for x,y in zip(a.tobytes(),eroded.tobytes()))
 colors=list(zip(*[im.getchannel(c).tobytes() for c in 'RGBA']))
 assert all(colors[i][:3]==OUTLINE[:3] for i,v in enumerate(boundary) if v),'Open outline: '+p['id']
 assert all(im.getpixel(q)[3]==0 for q in [(0,0),(im.width-1,0),(0,im.height-1),(im.width-1,im.height-1)])
 # The proximal pivot is inside its complete rounded end.
 assert im.getpixel(tuple(map(round,p['pivot'])))[3]==255
 if p['parent']:
  pa=math.radians(next(x['bindAngle'] for x in parts if x['id']==p['parent']));parent=rest[p['parent']]
  assert math.dist((parent[0]+math.cos(pa)*p['local'][0]-math.sin(pa)*p['local'][1],parent[1]+math.sin(pa)*p['local'][0]+math.cos(pa)*p['local'][1]),p['rest'])<.001
  assert canvases[p['parent']].getpixel(tuple(map(round,p['rest'])))[3]>0,'Missing joint overlap: '+p['id']
assert len(parts)==15 and len(set(ORDER))==15
report=dict(parts=15,sockets=len(sockets),frameSize=[w,h],allOutlinesClosed=True,allPivotsCovered=True,parentJointOverlaps=True,checks=['Every visible silhouette boundary uses the continuous plum contour','Every part is complete, nonempty and separately outlined','All attachment pivots are inside the part','Each child overlaps its parent at the joint','Local transforms reproduce all rest joints','Explicit back-to-front layer order'])
(OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n')
encoded={p['id']:base64.b64encode((OUT/p['file']).read_bytes()).decode() for p in parts}
viewer=(OUT/'viewer-template.html').read_text().replace('__MANIFEST__',json.dumps(manifest)).replace('__ASSETS__',json.dumps(encoded))
(OUT/'viewer.html').write_text(viewer)
with zipfile.ZipFile(OUT/'hero-base-parts.zip','w',zipfile.ZIP_DEFLATED) as z:
 for file in sorted(OUT.rglob('*')):
  if file.is_file() and file.name!='viewer-template.html' and file.suffix in ('.png','.json','.html','.md'):z.write(file,file.relative_to(OUT))
print(json.dumps(report))
