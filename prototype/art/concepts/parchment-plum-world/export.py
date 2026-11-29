"""Export isolated world artwork at source resolution, without downsampling."""
from pathlib import Path
import json
import subprocess

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
SOURCE=ROOT/'doc/concepts/parchment-plum-world-source-2026-11-28.png'
NAMES=[
 'unit-swordsman','unit-spearman','unit-archer','unit-healer',
 'unit-bandit','animal-wolf','animal-deer','animal-sheep',
 'building-castle','building-cottage','building-windmill','building-bridge',
 'nature-oak','nature-pine','nature-rocks','nature-wheat',
]
def magick(*args):
 return subprocess.check_output(['magick',*map(str,args)],text=True).strip()
w,h=map(int,magick('identify','-format','%w %h',SOURCE).split())
records=[]
for i,name in enumerate(NAMES):
 col,row=i%4,i//4
 x0,x1=round(col*w/4),round((col+1)*w/4)
 y0,y1=round(row*h/4),round((row+1)*h/4)
 dest=HERE/'assets'/f'{name}.png'
 magick(SOURCE,'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage',
        '-channel','A','-threshold','50%','+channel','-trim','+repage',
        '-bordercolor','none','-border','1',f'PNG32:{dest}')
 aw,ah=map(int,magick('identify','-format','%w %h',dest).split())
 records.append({'id':name,'file':f'assets/{name}.png','width':aw,'height':ah,
                 'sourceRect':[x0,y0,x1-x0,y1-y0],
                 'category':name.split('-')[0],'frames':1})
manifest={'name':'Parchment and Plum world artwork','status':'review; not integrated',
          'source':str(SOURCE.relative_to(ROOT)),
          'sampling':'source resolution; no downsampling; binary alpha; one-pixel transparent border',
          'scale':'independent source illustrations; not normalized to game world scale',
          'assets':records}
(HERE/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
magick('montage',*[HERE/'assets'/f'{n}.png' for n in NAMES],
       '-tile','4x4','-geometry','+24+32','-background','#302733',HERE/'preview.png')
