"""Split the saved generated sheet into transparent PNGs without resampling."""
from pathlib import Path
import json
import subprocess

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[3] / 'doc/concepts/parchment-plum-ui-source-2026-11-28.png'
NAMES = [
    'panel-company','panel-parchment','frame-minimap','bar-toolbar',
    'button-normal','button-hover','button-selected','button-pressed',
    'icon-camp','icon-army','icon-skills','icon-bag',
    'icon-journal','icon-settings','icon-hourglass','icon-company',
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
    # A threshold clears generation fringes. Keep the source pixels at 1:1.
    args=[SOURCE,'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage',
          '-channel','A','-threshold','50%','+channel','-trim','+repage']
    if name.startswith('button-'):
        args += ['-background','none','-gravity','center','-extent','232x228']
    magick(*args,f'PNG32:{dest}')
    aw,ah=map(int,magick('identify','-format','%w %h',dest).split())
    records.append({'id':name,'file':f'assets/{name}.png','width':aw,'height':ah,
                    'sourceRect':[x0,y0,x1-x0,y1-y0]})
manifest={'name':'Parchment and Plum UI study','status':'review artwork; not integrated',
          'source':str(SOURCE.relative_to(HERE.parents[3])),
          'sampling':'source pixels preserved at 1:1; trimmed gutters; binary alpha',
          'assets':records}
(HERE/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
magick('montage',*[HERE/'assets'/f'{n}.png' for n in NAMES],
       '-tile','4x4','-geometry','+24+32','-background','#302733',HERE/'preview.png')
