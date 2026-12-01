"""Build matching weapon/off-hand inventory artwork with transparent padded crops."""
from pathlib import Path
from PIL import Image
import runpy,json
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[2]
# Share silhouette cleanup without rebuilding the equipment sheets on import.
helpers=runpy.run_path(str(OUT/'build-equipment-icons.py'));foreground=helpers['foreground'];crop_part=helpers['crop_part']
NAMES=['sword','spear','axe','bow','crossbow','staff','wand','dagger','greatsword','warhammer','shield','tome','torch','fangdagger','clawblade','trollclub','wyrmspear']
image=Image.open(ROOT/'doc/concepts/item-icons/weapon-styles-source-2026-12-01.png').convert('RGBA');groups={}
for group in foreground(image):
 col=min(5,int(sum(x for x,y in group)/len(group)*6/image.width));row=min(2,int(sum(y for x,y in group)/len(group)*3/image.height));cell=row*6+col
 if len(group)>len(groups.get(cell,[])):groups[cell]=group
atlas=Image.new('RGBA',(1536,768));registry={}
for i,name in enumerate(NAMES):
 group=groups.get(i,[]);assert len(group)>500,'Missing weapon illustration: '+name
 part=crop_part(image,group);col,row=i%6,i//6
 atlas.alpha_composite(part,(col*256+(256-part.width)//2,row*256+(256-part.height)//2))
 registry['weapon_'+name]=[col*256,row*256,256,256,13]
atlas.save(OUT/'equipment-weapons.png',optimize=True)
print('equipment-weapons.png: 17 transparent illustrations')
print(json.dumps(registry,separators=(',',':')))
