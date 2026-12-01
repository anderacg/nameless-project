"""Build dedicated equipment-style atlases from the local illustrated masters."""
from pathlib import Path
from collections import deque
from PIL import Image
import re,json
ROOT=Path(__file__).resolve().parents[3]
OUT=Path(__file__).resolve().parent
SOURCE=ROOT/'doc/concepts/item-icons'
def foreground(image):
 alpha=image.getchannel('A').point(lambda p:255 if p>=180 else 0);pixels=alpha.load();seen=bytearray(image.width*image.height);groups=[]
 for y in range(image.height):
  for x in range(image.width):
   index=y*image.width+x
   if not pixels[x,y] or seen[index]:continue
   seen[index]=1;q=deque([(x,y)]);group=[]
   while q:
    px,py=q.popleft();group.append((px,py))
    for nx,ny in [(px-1,py),(px+1,py),(px,py-1),(px,py+1)]:
     if 0<=nx<image.width and 0<=ny<image.height:
      n=ny*image.width+nx
      if not seen[n] and pixels[nx,ny]:seen[n]=1;q.append((nx,ny))
   if len(group)>=100:groups.append(group)
 return groups
def crop_part(image,group):
 x0=min(x for x,y in group);y0=min(y for x,y in group);x1=max(x for x,y in group)+1;y1=max(y for x,y in group)+1
 mask=Image.new('L',(x1-x0,y1-y0));mp=mask.load()
 for x,y in group:mp[x-x0,y-y0]=255
 part=image.crop((x0,y0,x1,y1));part.putalpha(mask);part.thumbnail((224,224),Image.Resampling.LANCZOS);return part
def main():
 catalog=(ROOT/'prototype/js/data/gear.js').read_text()
 styles=catalog.split('const ARMOR_STYLES={body:[',1)[1].split(']};',1)[0]
 body,head=styles.split('],head:[',1);registry={}
 for source,table,rows,sheet,dest in [('armor-styles',body,3,11,'equipment-armor.png'),('helmet-styles',head,4,12,'equipment-helmets.png')]:
  names=re.findall(r"\['([^']+)','([^']+)'",table)
  assert len(names)==(17 if rows==3 else 22),'Update the illustrated master for the changed equipment catalog'
  image=Image.open(SOURCE/(source+'-source-2026-12-01.png')).convert('RGBA');groups={}
  # Assign whole illustrations by their center, preserving tips that cross a grid line.
  for group in foreground(image):
   col=min(5,int(sum(x for x,y in group)/len(group)*6/image.width));row=min(rows-1,int(sum(y for x,y in group)/len(group)*rows/image.height));cell=row*6+col
   if len(group)>len(groups.get(cell,[])):groups[cell]=group
  atlas=Image.new('RGBA',(1536,rows*256))
  for i,(id,name) in enumerate(names):
   group=groups.get(i,[]);assert len(group)>500,'Missing illustration: '+id
   part=crop_part(image,group)
   if id=='rivet-banded-helm':
    closed=Image.open(SOURCE/'rivet-banded-source-2026-12-01.png').convert('RGBA');part=crop_part(closed,max(foreground(closed),key=len))
   col,row=i%6,i//6;atlas.alpha_composite(part,(col*256+(256-part.width)//2,row*256+(256-part.height)//2))
   registry['equip_'+id.replace('-','_')]=[col*256,row*256,256,256,sheet]
  atlas.save(OUT/dest,optimize=True);print(dest+': '+str(len(names))+' transparent illustrations')
 print(json.dumps(registry,separators=(',',':')))

if __name__=='__main__':main()
