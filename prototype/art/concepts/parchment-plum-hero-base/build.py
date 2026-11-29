"""Partition the approved blank base without resampling; export a rest-pose skeleton."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, zipfile, base64

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
SOURCE = ROOT / 'doc/concepts/characters/hero-blank-base-2026-11-29.png'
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

def owner(x,y):
 if y < 721: return 'head'
 # Lines run along the shoulder/armpit; diagonal cuts follow each bent arm.
 if y < 937 and x < 562 - max(0,y-751)*.37:
  return 'armL' if y-x<329 else 'forearmL' if y-x<423 else 'handL'
 if y < 937 and x > 745 + max(0,y-751)*.23:
  return 'armR' if x+y<1628 else 'forearmR' if x+y<1725 else 'handR'
 if y < 882: return 'chest'
 if y < 941: return 'pelvis'
 side = 'L' if x<643 else 'R'
 return ('thigh' if y<977 else 'shin' if y<1008 else 'foot')+side

original=Image.open(SOURCE).convert('RGBA')
# Generated source contains near-invisible stray alpha far outside the silhouette.
# Preserve RGB and alpha of every visible pixel; remove alpha <= 8 only.
clean=original.copy();pixels=clean.load()
for y in range(clean.height):
 for x in range(clean.width):
  if pixels[x,y][3]<=8:pixels[x,y]=(0,0,0,0)
bounds=clean.getbbox();frame=(bounds[0]-4,bounds[1]-4,bounds[2]+4,bounds[3]+4)
image=clean.crop(frame);w,h=image.size
origin=frame[:2]
rest={id:(p[0]-origin[0],p[1]-origin[1]) for id,parent,p in BONES}
canvases={id:Image.new('RGBA',(w,h)) for id,_,_ in BONES}
count=0
for y in range(h):
 for x in range(w):
  color=image.getpixel((x,y))
  if color[3]:canvases[owner(x+origin[0],y+origin[1])].putpixel((x,y),color);count+=1
parts=[]
parts_dir=OUT/'parts';parts_dir.mkdir(exist_ok=True)
for id,parent,p in BONES:
 canvas=canvases[id];box=canvas.getbbox()
 if not box:raise AssertionError('Empty part: '+id)
 box=(box[0]-1,box[1]-1,box[2]+1,box[3]+1)
 crop=canvas.crop(box);crop.save(parts_dir/(id+'.png'))
 pivot=rest[id];pp=rest[parent] if parent else (0,0)
 parts.append(dict(id=id,parent=parent,file='parts/'+id+'.png',size=list(crop.size),offset=list(box[:2]),pivot=[pivot[0]-box[0],pivot[1]-box[1]],rest=list(pivot),local=[pivot[0]-pp[0],pivot[1]-pp[1]]))
assembled=Image.new('RGBA',(w,h))
for id in ORDER:assembled.alpha_composite(canvases[id])
assert assembled.tobytes()==image.tobytes(),'Neutral reconstruction differs'
assembled.save(OUT/'assembled.png')
sockets=[dict(id=id,parent=parent,local=[p[0]-origin[0]-rest[parent][0],p[1]-origin[1]-rest[parent][1]]) for id,parent,p in SOCKETS]
manifest=dict(format='ashmark-source-parts',version=1,name='Parchment and Plum blank hero',frame=dict(width=w,height=h,sourceOffset=list(origin),sourceSize=list(original.size)),coordinates='pixels; +x right; +y down; L/R are screen sides',order=ORDER,parts=parts,sockets=sockets,source=str(SOURCE.relative_to(ROOT)),cleanup='Only source alpha <= 8 removed; no resampling or silhouette redesign.',limitations='Source slices have no painted hidden joint surfaces. Extreme poses can expose seams; this is a source-resolution rig study, not a finished animation set.')
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
# Shared parent/local transform data, separate from the image export metadata.
(OUT/'skeleton.json').write_text(json.dumps(dict(format='ashmark-skeleton',version=1,units='source pixels',root='chest',bones=[dict(id=p['id'],parent=p['parent'],local=p['local'],rest=p['rest']) for p in parts],sockets=sockets),indent=2)+'\n')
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
# Checks are structural and pixel based, not snapshots of implementation details.
assert len(parts)==15 and len({p['id'] for p in parts})==15
assert sum(sum(1 for a in c.getchannel('A').tobytes() if a) for c in canvases.values())==count
for p in parts:
 if p['parent']:
  assert [rest[p['parent']][i]+p['local'][i] for i in range(2)]==p['rest']
 im=Image.open(OUT/p['file']);assert all(im.getpixel(pt)[3]==0 for pt in [(0,0),(im.width-1,0),(0,im.height-1),(im.width-1,im.height-1)])
assert all(s['parent'] in rest for s in sockets)
report=dict(parts=15,sockets=len(sockets),visiblePixels=count,neutralPixelMatch=True,nativeSourceSize=list(original.size),frameSize=[w,h],checks=['No missing or duplicated visible pixels','Exact neutral RGBA reconstruction after documented alpha cleanup','Nonempty cropped PNGs with transparent corners','Parent/local pivots reconstruct all rest joints','Every attachment socket has a valid parent'])
(OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n')
encoded={p['id']:base64.b64encode((OUT/p['file']).read_bytes()).decode() for p in parts}
viewer=(OUT/'viewer-template.html').read_text().replace('__MANIFEST__',json.dumps(manifest)).replace('__ASSETS__',json.dumps(encoded))
(OUT/'viewer.html').write_text(viewer)
with zipfile.ZipFile(OUT/'hero-base-parts.zip','w',zipfile.ZIP_DEFLATED) as z:
 for file in sorted(OUT.rglob('*')):
  if file.is_file() and file.name!='viewer-template.html' and file.suffix in ('.png','.json','.html','.md'):z.write(file,file.relative_to(OUT))
print(json.dumps(report))
