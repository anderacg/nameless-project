/* Regression checks for pixel binding, hierarchy, authored parts and clip data. */
(async function(){
 const R=SpriteRig,E=SpriteStudio,lines=[],ok=(v,name)=>{if(!v)throw Error(name);lines.push('PASS '+name);},pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data,equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 try{
  ok(E.defaults.eyes===false,'new characters retain the original faceless style');
  for(const race of Object.keys(PX.DOLL.RACES)){const config=E.normalize({...E.defaults,race,eyes:false}),asset=R.normalize({config}),m=R.model(config),r=R.render(asset),c=document.createElement('canvas');c.width=17;c.height=19;const temp=document.createElement('canvas');temp.width=temp.height=r.image.width;for(const [id,layer]of Object.entries(r.layers))if(!id.includes(':'))temp.getContext('2d').drawImage(layer,0,0);c.getContext('2d').drawImage(temp,-Math.round(r.origin[0]),-Math.round(r.origin[1]));const raw=PX.dollPaint(m.B,k=>E.ramp(config,k));if(!equal(pixels(c),pixels(raw)))throw Error('Neutral rig changes source pixels: '+race);}
  ok(true,'zero pose preserves the original body pixels for every current race');
  const asset=R.fromEngine(E.defaults),model=R.model(asset.config),neutral=R.solve(model),turned=R.solve(model,{armR:{angle:90}}),a=neutral.handR,b=turned.handR,pivot=turned.armR;ok(Math.abs(Math.hypot(a.x-neutral.armR.x,a.y-neutral.armR.y)-Math.hypot(b.x-pivot.x,b.y-pivot.y))<1e-8&&Math.hypot(a.x-b.x,a.y-b.y)>1,'rotating an arm moves its hand through the parent chain without changing its length');
  const image0=R.render(asset),image1=R.render(asset,{armR:{angle:45}});ok(image0.image.toDataURL()!==image1.image.toDataURL(),'joint edits deform actual sprite pixels');
  const held=image1.gear.find(g=>g.slot==='weapon'),joint=image1.joints.handR;ok(held&&Math.abs(held.at[0]+image1.origin[0]-joint.x)<1e-8&&Math.abs(held.angle-joint.angle)<1e-8,'weapon attachment follows the animated hand and its rotation');
  for(const weapon of E.weapons){const a=R.normalize({config:{...E.defaults,weapon}}),r=R.render(a,{armR:{angle:30}});if(!r.gear.some(g=>g.slot==='weapon'))throw Error('Missing rig weapon '+weapon);}
  ok(true,'all selectable engine and game weapons are attached to the rig');
  const p=R.part({id:'test',bone:'head',material:'team'});p.pixels[8*16+8]=0;const custom=R.normalize({...asset,parts:[p]}),customImage=R.render(custom);ok(Object.hasOwn(customImage.layers,'part:test')&&customImage.image.toDataURL()!==image0.image.toDataURL(),'painted grayscale parts render at their bone pivot');
  const moved=R.render(custom,{head:{x:3}}),layer=customImage.layers['part:test'],layerMoved=moved.layers['part:test'];ok(layer.toDataURL()!==layerMoved.toDataURL(),'authored parts follow their bone independently of the original body');
  const hidden=R.render({...asset,hidden:['head']});ok(!hidden.layers.head,'source bone pixels can be hidden to replace them with authored parts');
  const q=R.pose({armR:{angle:999,x:999,y:-999},alien:{x:1}});ok(q.armR.angle===150&&q.armR.x===4&&q.armR.y===-4&&!q.alien,'invalid and excessive bone transforms are bounded');
  const clip=R.clip({loop:false,interpolate:true,frames:[{duration:100,pose:{armR:{angle:0}}},{duration:100,pose:{armR:{angle:90}}}]}),sample=R.sample(clip,50);ok(sample.index===0&&Math.abs(sample.pose.armR.angle-45)<.01&&R.sample(clip,999).index===1,'clip timing, interpolation and non-looping completion are deterministic');
  const mirrored=R.mirrored({armR:{angle:45,x:2,y:1}});ok(mirrored.armL.angle===-45&&mirrored.armL.x===-2&&mirrored.armL.y===1,'mirrored poses swap limbs and reflect local motion');
  for(const facing of ['right','left']){const left=facing==='left',rig=R.render(asset,{}, {facing}),base=E.base(asset.config,{left}),sheet=R.sheet(asset,0,{facing});ok((rig.joints.handR.x-rig.joints.handL.x)*(base.anchors.hand[0]-base.anchors.off[0])>0&&sheet.manifest.left===left&&sheet.manifest.facing===facing,'explicit '+facing+' facing matches the character and exported sheet metadata');}
  const before=R.render(custom),after=R.render(custom,{}, {left:true}),width=before.image.width;for(const [id,j]of Object.entries(before.joints))if(after.joints[id].x!==width-1-j.x)throw Error('Mirror skeleton mismatch '+id);ok(true,'mirrored sprite and skeleton use the same coordinates');const gear=before.gear.find(g=>g.slot==='weapon'),mirrorGear=after.gear.find(g=>g.slot==='weapon');ok(gear&&mirrorGear.frameAt[0]===width-1-gear.frameAt[0],'mirrored equipment metadata matches its reflected attachment');
  for(const race of Object.keys(PX.DOLL.RACES)){const r=R.render(R.normalize({config:{...E.defaults,race}})),guide=R.headGuide(r),top=Math.min(...r.model.groups.head.map(c=>c.y))-.5+r.origin[1];if(Math.abs(guide.to[1]-top)>1e-8||guide.length<2.5)throw Error('Head guide misses skull crown: '+race);}
  ok(true,'head guide spans from its pivot to the skull crown for every race');
  const headPose={chest:{angle:15},head:{angle:45,x:1}},headFrame=R.render(asset,headPose),headMirror=R.render(asset,headPose,{left:true}),guide=R.headGuide(headFrame),mirrorGuide=R.headGuide(headMirror);ok(Math.abs(guide.length-Math.hypot(guide.to[0]-guide.from[0],guide.to[1]-guide.from[1]))<1e-8&&Math.abs(mirrorGuide.to[0]-(headFrame.image.width-1-guide.to[0]))<1e-8&&Math.abs(mirrorGuide.to[1]-guide.to[1])<1e-8,'extended head guide follows rotated and mirrored poses');
  const gapAsset=R.normalize({config:{...E.presets[0].config,weapon:null,shield:null}}),gapPose={forearmR:{angle:40,x:-4,y:-2},handR:{y:4}},connected=R.render(gapAsset,gapPose),separate=R.render({...gapAsset,separate:['forearmR']},gapPose),split=R.render({...gapAsset,separate:R.bones.map(b=>b.id)},gapPose),count=c=>pixels(c).filter((v,i)=>i%4===3&&v).length;
  ok(count(connected.image)>count(separate.image)&&equal(pixels(separate.image),pixels(split.image)),'a separate segment suppresses parent and child gap fillers in both directions');
  ok(JSON.stringify(connected.joints)===JSON.stringify(separate.joints)&&JSON.stringify(connected.anchors)===JSON.stringify(separate.anchors),'visual separation preserves the skeleton transforms and attachment anchors');
  const separatedAsset=R.normalize({...gapAsset,separate:['forearmR','forearmR','unknown']});ok(separatedAsset.separate.length===1&&R.read(JSON.parse(JSON.stringify(separatedAsset))).separate[0]==='forearmR'&&R.normalize({config:gapAsset.config}).separate.length===0,'connection choices normalize and round-trip while older projects default to connected');
  const original=R.skin(asset),cell=original.skin[0],edited=R.normalize({...asset,pixelEdits:[{x:cell.x,y:cell.y,erase:true},{x:0,y:0,bone:'head',material:'gold',tone:0}]}),editSkin=R.skin(edited);
  ok(!editSkin.skin.some(p=>p.x===cell.x&&p.y===cell.y)&&editSkin.skin.some(p=>p.x===0&&p.y===0&&p.bone==='head'&&p.channel==='gold'),'sprite pixel edits erase generated pixels and bind new material pixels to a bone');
  const editedFrame=R.render(edited),editedMoved=R.render(edited,{head:{x:3}}),ex=Math.round(editedFrame.origin[0]),ey=Math.round(editedFrame.origin[1]);
  ok(editedFrame.layers.head.getContext('2d').getImageData(ex,ey,1,1).data[3]===255&&editedMoved.layers.head.getContext('2d').getImageData(ex+3,ey,1,1).data[3]===255,'painted source pixels follow bone motion in actual rendered layers');
  const cleaned=R.pixelEdits([{x:0,y:0,erase:true},{x:0,y:0,bone:'head',material:'gold',tone:0},{x:-1,y:0},{x:999,y:0},{x:1.5,y:2},null]);ok(cleaned.length===1&&!cleaned[0].erase&&cleaned[0].bone==='head','pixel overrides deduplicate and reject out-of-grid source coordinates');
  ok(JSON.stringify(edited)===JSON.stringify(R.read(JSON.parse(JSON.stringify(edited))))&&R.normalize({config:asset.config}).pixelEdits.length===0,'painted source data round-trips and older projects default to no pixel edits');
  const registry={},code=R.source(edited,'custom\"\n</script>');new Function('globalThis',code)(registry);ok(JSON.stringify(registry.AshmarkSpriteAssets['custom\"\n</script>'])===JSON.stringify(edited)&&!code.includes('</script>'),'generated JavaScript safely registers the complete current project');
  const editedSheet=R.sheet(edited,0,{facing:'right'});ok(editedSheet.manifest.project.pixelEdits.length===2&&editedSheet.image.toDataURL()!==R.sheet(asset,0,{facing:'right'}).image.toDataURL(),'sprite sheets and source metadata include the actual pixel edits');
  const saved=JSON.parse(JSON.stringify(custom));ok(JSON.stringify(saved)===JSON.stringify(R.read(saved)),'project JSON preserves source recipe, parts, hidden pixels and clips');
  let rejected=false;try{R.read({});}catch(e){rejected=true;}ok(rejected,'unrelated JSON is rejected rather than resetting a project');
  const walk=asset.clips.findIndex(c=>c.id==='walk'),sheet=R.sheet(asset,walk);ok(sheet.manifest.frames.length===PX.DOLL.POSES.walk.length&&sheet.manifest.frames.every(f=>f.duration===150&&f.anchors.hand&&f.joints.handR),'clip sheet includes source pose, frame timing, bones and attachment metadata');
  for(let i=0;i<sheet.manifest.frames.length;i++){const cell=sheet.manifest.frames[i],frame=R.render(asset,asset.clips[walk].frames[i].pose),cv=document.createElement('canvas');cv.width=cv.height=cell.width;cv.getContext('2d').drawImage(frame.image,(cell.width-frame.image.width)/2,(cell.height-frame.image.height)/2);const actual=sheet.image.getContext('2d').getImageData(cell.x,cell.y,cell.width,cell.height).data;if(!equal(pixels(cv),actual))throw Error('Clip sheet pixels differ from a rendered keyframe.');}
  ok(true,'clip PNG cells match independently rendered keyframes exactly');
  const gray=R.render(custom,{armR:{angle:30}},{grayscale:true}),data=pixels(gray.image);ok(data.every((v,i)=>i%4!==0||v===data[i+1]&&v===data[i+2])&&data.every((v,i)=>i%4!==3||v===0||v===255),'animated skin and authored parts retain grayscale and binary alpha');
  await SpriteRigBases.ready();
  const design=R.normalize(SpriteRigBases.project()),designModel=R.skin(design),designFrame=R.render(design,{}, {facing:'right'}),source=SpriteRigBases.sourceImage(),designCanvas=document.createElement('canvas');designCanvas.width=source.width;designCanvas.height=source.height;designCanvas.getContext('2d').drawImage(designFrame.image,-Math.round(designFrame.origin[0]),-Math.round(designFrame.origin[1]));
  ok(source.width===220&&source.height===218&&equal(pixels(designCanvas),pixels(source)),'design base retains every original soldier pixel without resizing');
  ok(R.dimensions(design).width===220&&R.dimensions(design).height===218,'design source keeps its rectangular dimensions');
  ok(designModel.rest.head[1]<designModel.rest.chest[1]&&designModel.rest.chest[1]<designModel.rest.pelvis[1]&&designModel.rest.forearmR[0]>designModel.rest.armR[0],'chibi skeleton has anatomical head, torso, hip and elbow placement');
  const turnedDesign=R.render(design,{armR:{angle:25}}),neutralWeapon=designFrame.joints.weapon,turnedWeapon=turnedDesign.joints.weapon;
  ok(Math.hypot(turnedWeapon.x-neutralWeapon.x,turnedWeapon.y-neutralWeapon.y)>2&&turnedDesign.layers.weapon&&designFrame.layers.shield,'weapon and shield use independent child sockets and visible source segments');
  const designLeft=R.render(design,{}, {facing:'left'}),mirror=document.createElement('canvas');mirror.width=mirror.height=designFrame.image.width;const mg=mirror.getContext('2d');mg.translate(mirror.width,0);mg.scale(-1,1);mg.drawImage(designFrame.image,0,0);
  ok(equal(pixels(mirror),pixels(designLeft.image))&&designLeft.joints.weapon.x===mirror.width-1-neutralWeapon.x,'design facing mirrors artwork and sockets together');
  const rp=R.normalize({...design,joints:{head:[102,110]}}),rpf=R.render(rp,{}, {facing:'right'});
  ok(equal(pixels(rpf.image),pixels(designFrame.image))&&rpf.joints.head.x===102+rpf.origin[0],'rest pivot edits preserve neutral artwork');
  ok(R.render(rp,{head:{angle:15}}).image.toDataURL()!==R.render(design,{head:{angle:15}}).image.toDataURL(),'custom rest pivots change the actual rotation center');
  const bound=designModel.skin.find(p=>p.bone==='head'),rebound=R.normalize({...design,pixelEdits:[{x:bound.x,y:bound.y,bind:true,bone:'handR'}]}),reboundPixel=R.skin(rebound).skin.find(p=>p.x===bound.x&&p.y===bound.y);
  ok(reboundPixel.bone==='handR'&&reboundPixel.color===bound.color,'rebinding source pixels preserves original artwork colors');
  const outside=R.normalize({...design,pixelEdits:[{x:180,y:150,bone:'chest',material:'gold',tone:0},{x:220,y:0},{x:0,y:218}]});
  ok(outside.pixelEdits.length===1&&R.skin(outside).skin.some(p=>p.x===180&&p.y===150&&p.channel==='gold'),'painting and bounds validation use the selected source dimensions');
  for(const resolution of SpriteRigBases.sizes){const mannequin=R.normalize(SpriteRigBases.project('mannequin',resolution)),mr=R.render(mannequin);if(R.dimensions(mannequin).width!==resolution||!R.skin(mannequin).skin.length||!Number.isFinite(R.headGuide(mr).length))throw Error('Invalid mannequin '+resolution);}
  ok(true,'mannequin bases work at all seven authoring resolutions');
  const blank=R.normalize(SpriteRigBases.project('blank',128));ok(!R.skin(blank).skin.length&&Number.isFinite(R.headGuide(R.render(blank)).length),'blank larger canvases retain a valid skeleton and head guide');
  const part64=R.part({width:64,height:32,bone:'handR'});part64.pixels[16*64+32]=0;const largePart=R.render({...design,parts:[part64]});
  ok(part64.pixels.length===2048&&largePart.layers['part:'+part64.id].getContext('2d').getImageData(Math.round(largePart.joints.handR.x),Math.round(largePart.joints.handR.y),1,1).data[3]===255,'rectangular custom parts render at their bone pivots');
  const part256=R.part({width:256,height:256});ok(part256.pixels.length===65536,'custom part sources support 256 by 256 pixels');
  const center=R.part({});center.pixels[8*16+8]=0;const grown=R.resizePart(center,64,32),shrunk=R.resizePart(grown,16,16);
  ok(grown.pixels[16*64+32]===0&&equal(shrunk.pixels,center.pixels),'part resizing preserves centered pixels and crops reversibly when no marks are outside');
  const motion=R.normalize({...design,clips:[{id:'motion',frames:[{pose:{handR:{x:20}}}]}]});
  ok(R.sample(motion.clips[0]).pose.handR.x===20&&R.sheet(motion).manifest.frames[0].pose.handR.x===20,'large-rig translations survive playback and sheet export');
  ok(JSON.stringify(R.read(JSON.parse(JSON.stringify({...rp,parts:[part64]}))))===JSON.stringify(R.normalize({...rp,parts:[part64]})),'design pixels, rest pivots and variable parts round-trip in editable projects');
  const designSheet=R.sheet(design,0,{facing:'right'});ok(designSheet.manifest.mirrored===false&&designSheet.manifest.frames[0].joints.weapon&&designSheet.manifest.project.base==='parchment-soldier','design sheet metadata retains native facing, sockets and the model recipe');
  const dg=pixels(R.render(design,{}, {grayscale:true}).image);ok(dg.every((v,i)=>i%4!==0||v===dg[i+1]&&v===dg[i+2]),'original-color design artwork supports grayscale preview');
  const components=SpriteRigComponents,partSources=components.sources(design),entryIds=partSources.entries.map(p=>p.id);
  ok(components.equipment.every(id=>entryIds.includes(id)),'helmet, armor, collar, belt, trousers, boots, sword and shield have separate populated PNG layers');
  ok(components.body.every(id=>entryIds.includes(id)),'every anatomical body segment has independent source artwork under equipment');
  const rebuilt=document.createElement('canvas');rebuilt.width=partSources.image.width;rebuilt.height=partSources.image.height;for(const entry of partSources.entries)rebuilt.getContext('2d').drawImage(entry.image,...entry.offset);
  ok(equal(pixels(rebuilt),pixels(partSources.image)),'cropped part PNGs reassemble exactly using their exported layer order and offsets');
  ok(partSources.entries.every(p=>p.image.width>2&&p.image.height>2&&p.pivot.every(Number.isFinite)&&p.offset.every(Number.isFinite)),'independent part exports retain native pixels, pivots and transparent padding');
  const helmetTurn=R.render(design,{helmet:{angle:20}},{facing:'right'});
  ok(helmetTurn.layers.helmet.toDataURL()!==designFrame.layers.helmet.toDataURL()&&equal(pixels(helmetTurn.layers.head),pixels(designFrame.layers.head)),'helmet rotation is independent of the face and head artwork');
  const armorHidden=R.render({...design,hidden:components.equipment},{},{facing:'right'});
  ok(!armorHidden.layers.helmet&&!armorHidden.layers.armor&&armorHidden.layers.chest&&armorHidden.layers.armL&&armorHidden.layers.handL,'equipment can be removed while body and hidden-side limbs remain available');
  ok(pixels(armorHidden.image).filter((v,i)=>i%4===3&&v).length>0&&armorHidden.image.toDataURL()!==designFrame.image.toDataURL(),'body-only view reveals actual underpainting instead of an empty silhouette');
  const hiddenParts=components.sources({...design,hidden:['helmet','weapon']});
  ok(hiddenParts.entries.find(p=>p.id==='helmet').visible===false&&hiddenParts.entries.find(p=>p.id==='weapon').visible===false,'part bundles include hidden equipment and record its visibility');
  const covered=designModel.underlay.find(p=>p.bone==='chest'&&designModel.skin.some(q=>q.x===p.x&&q.y===p.y&&q.bone==='armor'));
  const bodyPaint=R.normalize({...design,pixelEdits:[{x:covered.x,y:covered.y,layer:'chest',bone:'chest',material:'gold',tone:0}]});
  ok(equal(pixels(R.render(bodyPaint,{}, {facing:'right'}).image),pixels(designFrame.image)),'painting the covered body does not repaint or remove its armor');
  const bodyEdit=R.skin(bodyPaint);ok(bodyEdit.skin.some(p=>p.x===covered.x&&p.y===covered.y&&p.bone==='armor')&&bodyEdit.skin.some(p=>p.x===covered.x&&p.y===covered.y&&p.bone==='chest'&&p.channel==='gold'),'different parts can retain separate pixels at the same source coordinate');
  const bodyErase=R.normalize({...design,pixelEdits:[{x:covered.x,y:covered.y,layer:'chest',erase:true}]});
  ok(equal(pixels(R.render(bodyErase,{}, {facing:'right'}).image),pixels(designFrame.image))&&!R.skin(bodyErase).underlay.some(p=>p.x===covered.x&&p.y===covered.y&&p.bone==='chest'),'erasing the hidden body removes only that anatomical layer');
  const faceParts=components.sources(design),faceIds=components.facial;
  ok(faceIds.length===7&&faceIds.every(id=>faceParts.entries.some(p=>p.id===id&&p.category==='face')),'eyes, brows, nose, mouth and hair export as seven populated facial layers');
  const movedEye=R.render(design,{eyeL:{x:3}},{facing:'right'});
  ok(movedEye.layers.eyeL.toDataURL()!==designFrame.layers.eyeL.toDataURL()&&equal(pixels(movedEye.layers.eyeR),pixels(designFrame.layers.eyeR))&&equal(pixels(movedEye.layers.head),pixels(designFrame.layers.head)),'moving one eye preserves the other eye and blank face');
  const nakedFace=R.render({...design,hidden:faceIds},{},{facing:'right'}),faceCenter=[Math.round(nakedFace.origin[0]+90),Math.round(nakedFace.origin[1]+82)],basePixel=nakedFace.layers.head.getContext('2d').getImageData(...faceCenter,1,1).data;
  ok(faceIds.every(id=>!nakedFace.layers[id])&&basePixel[3]===255&&basePixel[0]>135,'hiding facial features reveals filled skin instead of eye holes');
  const sourceHead=faceParts.entries.find(p=>p.id==='head'),headPixel=sourceHead.image.getContext('2d').getImageData(90-sourceHead.sourceOffset[0],82-sourceHead.sourceOffset[1],1,1).data;
  ok(headPixel[3]===255&&headPixel[0]>135,'head PNG is a blank face base underneath its independent eyes');
  const faceTurn=R.render(design,{head:{angle:15}},{facing:'right'});
  ok(faceIds.every(id=>faceTurn.joints[id].parent==='head'&&Math.abs(faceTurn.joints[id].angle-faceTurn.joints.head.angle)<1e-8),'all facial parts inherit the head transform');
  ok(faceParts.entries.find(p=>p.id==='nose').pivot.every(Number.isFinite)&&faceParts.manifest.parts.filter(p=>p.category==='face').length===7,'facial PNG exports include native dimensions, local pivots and assembly offsets');
  lines.push('DONE '+lines.length+' checks');
 }catch(e){lines.push('FAIL '+e.message);console.error(e);}
 document.getElementById('out').textContent=lines.join('\n');window.rigCheckResults=lines;
})();
