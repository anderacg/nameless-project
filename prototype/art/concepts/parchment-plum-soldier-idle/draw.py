"""Native 32px soldier; all shapes use integer coordinates, no art resampling."""
from pathlib import Path
from PIL import Image, ImageDraw
import json

HERE=Path(__file__).resolve().parent
P={'o':'#332d40','sd':'#505771','sm':'#7d91a7','sl':'#becbd0','white':'#f5efd6',
   'skinD':'#bf804e','skin':'#edb779','skinL':'#ffdb9a','hair':'#795039',
   'blueD':'#293e67','blue':'#426cab','blueL':'#739acf',
   'goldD':'#a5753d','gold':'#d6ad5b','goldL':'#f4d68c',
   'bootD':'#654334','boot':'#95643f'}

def frame(drop):
 im=Image.new('RGBA',(32,32)); d=ImageDraw.Draw(im)
 def box(b,c): d.rectangle(b,fill=P[c])
 def poly(p,c): d.polygon(p,fill=P[c])
 # Feet stay on the same ground line throughout the breathing loop.
 poly([(12,25),(16,25),(16,29),(17,30),(11,30),(11,28)],'o')
 poly([(19,25),(22,25),(22,28),(24,29),(24,30),(18,30),(18,28)],'o')
 box((13,26,15,27),'sd'); box((19,26,21,27),'sm')
 box((12,28,15,29),'boot'); box((19,28,22,29),'boot')
 box((12,29,15,29),'bootD'); box((19,29,23,29),'bootD')
 # Equipment and upper body are authored on another native 32px plane.
 upper=Image.new('RGBA',(32,32)); d=ImageDraw.Draw(upper)
 poly([(13,15),(20,15),(23,18),(24,22),(22,26),(12,26),(10,22),(10,18)],'o')
 poly([(13,17),(19,17),(21,19),(21,24),(19,26),(16,25),(13,26),(12,23)],'blueD')
 poly([(14,18),(19,18),(20,22),(18,24),(14,24)],'blue')
 box((15,19,16,22),'blueL')
 poly([(12,16),(15,16),(16,18),(13,20),(10,19)],'sd')
 poly([(12,16),(14,16),(14,17),(11,18)],'sl')
 poly([(19,16),(21,16),(23,18),(22,20),(20,19)],'sd')
 poly([(19,16),(21,17),(22,18),(20,18)],'sl')
 # Collar and small breastplate leave the blue cloth readable.
 poly([(14,16),(18,16),(19,18),(17,20),(15,19)],'sl')
 box((15,17,17,17),'white')
 box((14,23,21,24),'bootD'); box((15,23,20,23),'boot')
 box((17,23,18,24),'gold'); box((18,23,18,23),'goldD')
 # Diagonal sword is deliberately three pixels thick at its core.
 poly([(22,20),(23,17),(28,10),(30,9),(30,12),(25,19),(24,21)],'o')
 poly([(24,17),(29,11),(29,12),(25,18),(24,19),(23,19)],'sl')
 poly([(24,17),(29,11),(28,13),(24,18)],'white')
 poly([(21,19),(22,18),(26,21),(26,22),(24,22)],'goldD')
 poly([(22,19),(25,21),(24,21),(21,19)],'goldL')
 poly([(21,21),(23,21),(24,22),(23,24),(21,24),(20,23)],'o')
 box((21,21,22,22),'skin'); box((21,21,21,21),'skinL')
 # Gold-rimmed kite shield, plum silhouette and ivory cross.
 poly([(8,17),(12,18),(14,20),(13,25),(11,28),(9,29),(6,27),(4,24),(4,20),(5,18)],'o')
 poly([(8,18),(12,19),(13,20),(12,25),(10,27),(9,28),(6,25),(5,23),(5,20)],'gold')
 poly([(8,18),(11,19),(11,20),(7,20),(6,23),(5,22),(5,20)],'goldL')
 poly([(8,20),(11,20),(12,21),(11,25),(9,27),(7,24),(6,21)],'blueD')
 poly([(8,20),(10,20),(11,21),(10,25),(9,26),(7,23),(7,21)],'blue')
 box((8,21,8,22),'blueL')
 box((9,21,9,24),'white'); box((8,22,10,22),'white')
 # Rounded helmet, face opening and a single clean rim.
 poly([(13,2),(17,2),(20,3),(22,5),(23,8),(23,11),(21,12),(21,14),(19,16),(14,16),(12,15),(10,14),(8,14),(9,11),(9,7),(10,5)],'o')
 poly([(13,3),(17,3),(20,4),(21,6),(22,9),(11,10),(10,12),(9,12),(10,7),(11,5)],'sd')
 poly([(13,3),(16,3),(19,4),(20,6),(21,8),(12,9),(11,10),(10,10),(11,6)],'sm')
 poly([(13,4),(16,4),(17,5),(14,5),(12,7),(11,8),(11,6)],'sl')
 box((14,4,14,4),'white')
 poly([(18,4),(19,5),(20,8),(18,8),(18,6)],'sl')
 poly([(12,9),(22,9),(22,10),(12,11),(10,13),(9,13),(10,11)],'sl')
 box((13,9,20,9),'white')
 # Clean face: two eyes only, no moustache or excessive subpixel detail.
 poly([(13,11),(21,11),(21,14),(19,15),(15,15),(13,14)],'skinD')
 poly([(14,11),(20,11),(20,14),(18,15),(15,14),(14,13)],'skin')
 box((15,11,18,11),'skinL')
 box((15,11,15,12),'o'); box((19,11,19,12),'o')
 box((18,13,18,13),'skinL'); box((19,14,19,14),'skinD')
 box((12,11,12,13),'hair')
 im.alpha_composite(upper,(0,drop))
 return im

frames=[frame(n) for n in (0,1,1,0)]
frames[0].save(HERE/'idle.png')
sheet=Image.new('RGBA',(128,32))
for i,f in enumerate(frames): sheet.paste(f,(i*32,0))
sheet.save(HERE/'idle-sheet.png')
frames[0].resize((384,384),Image.Resampling.NEAREST).save(HERE/'preview.png')
# A preview only; PNG sheet is the runtime asset with full alpha.
previews=[f.resize((256,256),Image.Resampling.NEAREST) for f in frames]
previews[0].save(HERE/'idle-preview.webp',save_all=True,append_images=previews[1:],duration=[350,150,350,150],loop=0,lossless=True)
(HERE/'asset.json').write_text(json.dumps({'name':'Parchment and Plum blue swordsman idle','image':'idle-sheet.png','frameWidth':32,'frameHeight':32,'frameCount':4,'frameDurationMs':[350,150,350,150],'loop':True,'groundAnchor':[17,31],'facing':'three-quarter right','layers':'baked sprite','status':'review; not integrated','authoring':'integer-coordinate native drawing; draw.py'},indent=2)+'\n')
