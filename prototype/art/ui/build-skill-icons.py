"""Build transparent painted skill artwork, retaining meaningful action components."""
from pathlib import Path
from PIL import Image
import runpy,json
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[2]
helpers=runpy.run_path(str(OUT/'build-equipment-icons.py'));foreground=helpers['foreground'];crop_part=helpers['crop_part']
PROFS=['oneh','twoh','block','archery','spell','fist','athl','lead','tact','med','eng','pers','scout','ride','wood','hunt','surv','trade','stew']
SETS=[('proficiencies',[*['prof_'+k for k in PROFS],'power','vitality','guard','precision','haste'],4,14),('abilities',['whirl','leap','quake','dash','volley','fireball','nova','heal','cry','banner','combo','dodge','shove','bash','mana','recovery','riposte','impact'],3,15)]
registry={}
for source,names,rows,sheet in SETS:
 image=Image.open(ROOT/('doc/concepts/skill-icons/'+source+'-source-2026-12-01.png')).convert('RGBA');groups={}
 for group in foreground(image):
  col=min(5,int(sum(x for x,y in group)/len(group)*6/image.width));row=min(rows-1,int(sum(y for x,y in group)/len(group)*rows/image.height))
  groups.setdefault(row*6+col,[]).append(group)
 atlas=Image.new('RGBA',(1536,rows*256))
 for i,name in enumerate(names):
  pieces=groups.get(i,[]);assert pieces,'Missing skill illustration: '+name
  largest=max(map(len,pieces));group=[p for piece in pieces if len(piece)>=largest*.025 for p in piece]
  part=crop_part(image,group);col,row=i%6,i//6
  atlas.alpha_composite(part,(col*256+(256-part.width)//2,row*256+(256-part.height)//2))
  registry['skill_'+name]=[col*256,row*256,256,256,sheet]
 atlas.save(OUT/('skills-'+source+'.png'),optimize=True)
 print(source+': '+str(len(names))+' transparent illustrations')
print(json.dumps(registry,separators=(',',':')))
