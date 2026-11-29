"""Export semantic item illustrations with transparent, consistently padded crops."""
from pathlib import Path
import subprocess,json,re,sys
ROOT=Path(__file__).resolve().parents[3]
SOURCE=ROOT/'doc/concepts/item-icons/semantic-transparent-2026-11-29.png'
OUT=Path(__file__).resolve().parent
NAMES=['warhammer','greatsword','mail','harness','furcoat','armingcap','coif','greathelm','hornedhelm','nasalhelm','chanfron','barding','saddle','saddlebags','quiver','boltcase','antler','dish','chalice','spicejar','mule','ram','elk','warg','camel','strider','griffin','drake','liquor','leathercoat']
COLS,ROWS,SHEET,DEST=5,6,8,'items-semantic.png'
LOOT='--loot' in sys.argv
if LOOT:
 SOURCE=ROOT/'doc/concepts/item-icons/loot-source-2026-11-29.png'
 NAMES=['jelly','venom','eel','salmon','tigerpelt','bearhide','deerhide','rabbitfur','trollhide','tusk','fangearring','tuskring','boneclub','silkvest','feathercloak','gauntlets','staff','wand','fangdagger','clawblade','wyrmspear','relic','pearlearrings','milk']
 COLS,ROWS,SHEET,DEST=6,4,10,'items-loot.png'
def magick(*args):return subprocess.check_output(['magick',*map(str,args)],text=True).strip()
w,h=map(int,magick('identify','-format','%w %h',SOURCE).split())
# Work outside the repository so standalone PNG intermediates do not become runtime assets.
import tempfile
with tempfile.TemporaryDirectory() as tmp:
 files=[]
 for i,name in enumerate(NAMES):
  col,row=i%COLS,i//COLS;x0,x1=round(col*w/COLS),round((col+1)*w/COLS);y0,y1=round(row*h/ROWS),round((row+1)*h/ROWS)
  file=Path(tmp)/(name+'.png')
  magick(SOURCE,'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage','-channel','A','-threshold','50%','+channel',f'PNG32:{file}')
  # Remove neighboring-cell fragments without changing the main illustration.
  report=magick(file,'-alpha','extract','-define','connected-components:verbose=true','-connected-components','8','null:')
  components=[]
  for line in report.splitlines():
   match=re.match(r'\s*(\d+):\s+\S+\s+\S+\s+(\d+)\s+srgb\(255,255,255\)',line)
   if match:components.append((int(match[2]),int(match[1])))
  if not components:raise RuntimeError('No foreground: '+name)
  largest=max(components);keep=[cid for area,cid in components if area>=largest[0]*.04] if LOOT else [largest[1]];quantum=magick('identify','-format','%[fx:quantumrange]',file);clean=Path(tmp)/(name+'-clean.png')
  mask=Path(tmp)/(name+'-mask.png')
  magick(file,'-alpha','extract','-connected-components','8','-fx','('+'||'.join(f'abs(u*{quantum}-{cid})<0.1' for cid in keep)+')?1:0',mask)
  magick(file,mask,'-alpha','off','-compose','CopyOpacity','-composite','-compose','Over','-trim','+repage','-background','none','-gravity','center','-extent','256x256',f'PNG32:{clean}');files.append(clean)

 magick('montage',*files,'-tile',f'{COLS}x{ROWS}','-geometry','256x256+0+0','-background','none',f'PNG32:{OUT/DEST}')
print(json.dumps({name:[i%COLS*256,i//COLS*256,256,256,SHEET] for i,name in enumerate(NAMES)}))
