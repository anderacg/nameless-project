"""Bundle the complete front/three-quarter hero parts locally for the live and offline studio."""
from pathlib import Path
from PIL import Image,ImageFilter
import json,base64,io,math
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent
PACK=ROOT/'prototype/art/concepts/parchment-plum-hero-base'
# Reuse the source-isolation helper without running the pack exporter.
code=(PACK/'build.py').read_text();scope={};exec('from collections import deque\nfrom PIL import Image\n'+code[code.index('def isolate('):code.index('for id,parent,point in BONES:')],scope);isolate=scope['isolate']
front=json.loads((PACK/'manifest.json').read_text())
def encode(im):
 b=io.BytesIO();im.save(b,format='PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
front['images']={p['id']:encode(Image.open(PACK/p['file'])) for p in front['parts']}
side=json.loads(json.dumps(front));side['source']='doc/concepts/characters/hero-three-quarter-parts-2026-11-29.png'
source=Image.open(ROOT/side['source']).convert('RGBA')
crops={'head':(20,5,410,385),'chest':(410,75,720,375),'pelvis':(745,130,1070,355),'armL':(1110,90,1310,355),'armR':(1380,100,1570,355),'forearmL':(90,415,275,655),'forearmR':(420,420,580,650),'handL':(720,435,925,645),'handR':(1070,445,1250,645),'thighL':(1355,385,1580,680),'thighR':(80,695,270,950),'shinL':(400,690,595,950),'shinR':(720,695,900,950),'footL':(1005,705,1270,955),'footR':(1340,730,1580,940)}
rest={'chest':[300,625],'pelvis':[302,755],'head':[304,548],'armL':[236,610],'forearmL':[202,680],'handL':[174,741],'armR':[379,615],'forearmR':[409,677],'handR':[434,728],'thighL':[261,792],'shinL':[250,844],'footL':[244,891],'thighR':[350,790],'shinR':[356,839],'footR':[360,879]}
children={'armL':'forearmL','armR':'forearmR','forearmL':'handL','forearmR':'handR','thighL':'shinL','thighR':'shinR','shinL':'footL','shinR':'footR'}
order=['footR','shinR','thighR','armR','forearmR','handR','footL','shinL','thighL','pelvis','chest','armL','forearmL','handL','head'];side['order']=order;side['images']={}
for p in side['parts']:
 id=p['id'];im=isolate(source.crop(crops[id]));angle=0
 if id in children:
  target=rest[children[id]];dx,dy=target[0]-rest[id][0],target[1]-rest[id][1];width={'armL':82,'armR':66,'forearmL':74,'forearmR':62,'thighL':104,'thighR':85,'shinL':92,'shinR':78}[id];cap=width*.43;tw,th=width,round(math.hypot(dx,dy)+cap*2);px,py=width/2,round(cap);angle=math.degrees(math.atan2(-dx,dy))
 else:
  tw,th,px,py={'head':(528,535,264,510),'chest':(235,245,115,104),'pelvis':(245,115,122,50),'handL':(94,96,47,28),'handR':(74,85,37,25),'footL':(133,82,51,25),'footR':(108,69,43,21)}[id]
 im=im.resize((tw,th),Image.Resampling.NEAREST);pad=10;c=Image.new('RGBA',(tw+20,th+20));c.alpha_composite(im,(10,10));stroke=c.getchannel('A').filter(ImageFilter.MaxFilter(13));outlined=Image.new('RGBA',c.size,(65,34,53,255));outlined.putalpha(stroke);outlined.alpha_composite(c);side['images'][id]=encode(outlined);p.update(size=list(outlined.size),pivot=[px+pad,py+pad],rest=rest[id],bindAngle=angle,layer=order.index(id))
# Only bind-space rest positions and source art are needed by the studio; its
# existing pelvis-rooted skeleton supplies hierarchical poses for both views.
for view in [front,side]:
 for p in view['parts']:
  for key in ['local','localAngle','offset','file']:p.pop(key,None)
# The saved "side" key now identifies the gentler turned view, preserving projects.
side['name']='Gentle three-quarter blank hero'
side['socketRest']={'eyeL':[260,300],'eyeR':[398,295],'browL':[260,270],'browR':[398,265],'nose':[359,340],'mouth':[342,385],'hair':[300,114],'earL':[66,315],'earR':[541,320],'helmet':[300,102],'armor':rest['chest'],'belt':[302,735],'weapon':rest['handR'],'shield':rest['handL'],'bootL':rest['footL'],'bootR':rest['footR']}
parents={p['id']:p for p in front['parts']};front['socketRest']={}
for s in front['sockets']:
 p=parents[s['parent']];a=math.radians(p['bindAngle']);x,y=s['local'];front['socketRest'][s['id']]=[p['rest'][0]+math.cos(a)*x-math.sin(a)*y,p['rest'][1]+math.sin(a)*x+math.cos(a)*y]
for v in [front,side]:v.pop('sockets',None)
# Female variants use their own art and bind positions on the same 15-bone rig.
female_source=ROOT/'doc/concepts/characters/hero-female-parts-2026-11-30.png'
female_sheet=Image.open(female_source).convert('RGBA')
part_order=['head','chest','pelvis','armL','armR','forearmL','forearmR','handL','handR','thighL','thighR','shinL','shinR','footL','footR']
xs=[0,270,495,720,945,1145];ys=[0,270,480,690,940,1150,1374]
female={}
for view_name,template,row_offset in [('front',front,0),('side',side,3)]:
 data=json.loads(json.dumps(template));data['source']=str(female_source.relative_to(ROOT));data['images']={};data['name']='Female blank hero — '+view_name
 positions={p['id']:list(p['rest']) for p in data['parts']}
 if view_name=='front':positions.update(armL=[223,598],forearmL=[190,667],handL=[167,717],armR=[388,598],forearmR=[420,667],handR=[445,717])
 else:positions.update(armL=[242,610],forearmL=[206,680],handL=[178,741],armR=[372,615],forearmR=[402,677],handR=[428,728])
 for p in data['parts']:
  id=p['id'];index=part_order.index(id);col,row=index%5,index//5+row_offset
  im=isolate(female_sheet.crop((xs[col],ys[row],xs[col+1],ys[row+1])));angle=0
  if id in children:
   q=positions[children[id]];dx,dy=q[0]-positions[id][0],q[1]-positions[id][1];width={'armL':76,'armR':62,'forearmL':68,'forearmR':58,'thighL':102,'thighR':85,'shinL':86,'shinR':74}[id]
   if view_name=='front' and id.endswith('R'):width={'armR':76,'forearmR':68,'thighR':102,'shinR':86}[id]
   cap=width*.43;tw,th=width,round(math.hypot(dx,dy)+cap*2);px,py=width/2,round(cap);angle=math.degrees(math.atan2(-dx,dy))
  else:
   sizes={'head':(518,535,259,510),'chest':(220,245,108,104),'pelvis':(255,121,127,50),'handL':(87,92,43,27),'handR':(70,82,35,24),'footL':(126,78,48,24),'footR':(105,66,42,20)}
   if view_name=='front':sizes.update(chest=(225,260,112,110),pelvis=(280,126,140,50),handR=sizes['handL'],footR=sizes['footL'])
   tw,th,px,py=sizes[id]
  im=im.resize((tw,th),Image.Resampling.NEAREST);c=Image.new('RGBA',(tw+20,th+20));c.alpha_composite(im,(10,10));alpha=c.getchannel('A');stroke=alpha.filter(ImageFilter.MaxFilter(13));outlined=Image.new('RGBA',c.size,(65,34,53,255));outlined.putalpha(stroke)
  # Seal the source edge as well as the exterior stroke to remove tiny bright fringes.
  inner=alpha.filter(ImageFilter.MinFilter(3));c.putalpha(inner);outlined.alpha_composite(c)
  data['images'][id]=encode(outlined);p.update(size=list(outlined.size),pivot=[px+10,py+10],rest=positions[id],bindAngle=angle)
 data['socketRest'].update(armor=positions['chest'],weapon=positions['handR'],shield=positions['handL'],bootL=positions['footL'],bootR=positions['footR'])
 female['female-'+view_name]=data
all_views={'front':front,'side':side,**female}
# Refined female face ovals retain the head joint at the rounded chin.
head_source=ROOT/'doc/concepts/characters/hero-female-oval-heads-2026-11-30.png'
heads=Image.open(head_source).convert('RGBA')
for key,index,pivot_x in [('female-front',0,227),('female-side',1,189)]:
 data=all_views[key];head=next(p for p in data['parts'] if p['id']=='head')
 im=isolate(heads.crop((index*heads.width//2,0,(index+1)*heads.width//2,heads.height))).resize((455,535),Image.Resampling.NEAREST)
 c=Image.new('RGBA',(475,555));c.alpha_composite(im,(10,10));alpha=c.getchannel('A');stroke=alpha.filter(ImageFilter.MaxFilter(13));outlined=Image.new('RGBA',c.size,(65,34,53,255));outlined.putalpha(stroke);c.putalpha(alpha.filter(ImageFilter.MinFilter(3)));outlined.alpha_composite(c)
 if key=='female-side':data['socketRest'].update(earL=[118,315],earR=[562,320],hair=[338,114],helmet=[338,102])
 data['images']['head']=encode(outlined);data['partSources']={'head':str(head_source.relative_to(ROOT))};head.update(size=list(outlined.size),pivot=[pivot_x+10,520])
(OUT/'rig-hero-data.js').write_text('/* Generated by build-hero-art.py; local complete outlined body artwork. */\nglobalThis.SpriteRigHeroData='+json.dumps(all_views,separators=(',',':'))+';\n')
print('Bundled 60 complete hero parts: male/female, front/gentle three-quarter')
