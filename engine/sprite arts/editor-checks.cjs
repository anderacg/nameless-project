/* Two-page browser regression runner. Serve the repository and install Playwright first. */
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const origin=process.argv[2]||'http://127.0.0.1:8765',artifacts=process.env.SPRITE_CHECK_ARTIFACTS||'/tmp/ashmark-sprite-checks';
fs.mkdirSync(artifacts,{recursive:true});
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true}),tests=await context.newPage(),app=await context.newPage(),errors=[],results=[];
 for(const page of [tests,app])page.on('pageerror',e=>errors.push(e.message));
 const url=name=>origin+'/engine/sprite%20arts/'+name;
 const ok=(value,name)=>{if(!value)throw Error(name);results.push('PASS '+name);console.log(results.at(-1));};
 try{
  for(const [pageName,key]of [['rig-tests.html','rigCheckResults'],['tests.html','spriteCheckResults'],['asset-tests.html','assetCheckResults']]){
   await tests.goto(url(pageName));await tests.waitForFunction(key=>Array.isArray(window[key]),key);const lines=await tests.evaluate(key=>window[key],key);ok(!lines.some(s=>s.startsWith('FAIL')),pageName+': '+lines.at(-1));
  }
  await app.goto(url('sprite-workshop.html'));await app.waitForFunction(()=>window.spritePixelEditor);
  await app.selectOption('#rig-base-model','parchment-soldier');await app.click('#rig-load-base');await app.waitForFunction(()=>spriteRigEditor.state.asset.base==='parchment-soldier');
  ok(await app.evaluate(()=>spriteRigEditor.state.view===256),'original-resolution soldier loads and fits without clipping');
  await app.evaluate(()=>spriteStudioUI.show('pose'));
  await app.locator('.rig-rest-controls summary').click();await app.fill('#rig-rest-x','102');await app.locator('#rig-rest-x').dispatchEvent('change');
  ok(await app.evaluate(()=>SpriteRig.skin(spriteRigEditor.state.asset).rest.chest[0]===102),'rest-pivot inspector updates the actual skeleton');
  // Pointer coordinates use the same panned viewport as painting and joint picking.
  const sourcePoint=async(x,y)=>{const box=await app.locator('#rig-canvas').boundingBox();return app.evaluate(({x,y,box})=>{const G=spriteRigEditor,s=G.state,r=SpriteRig.render(s.asset,{}, {facing:s.left?'left':'right'}),v=G.viewport(r.image),fx=r.left?r.image.width-1-(x+Math.round(r.origin[0])):x+Math.round(r.origin[0]);return{x:box.x+(fx-v.x+.5)/s.view*box.width,y:box.y+(y+Math.round(r.origin[1])-v.y+.5)/s.view*box.height};},{x,y,box});};
  await app.check('#rig-edit-rest');const joint=await app.evaluate(()=>SpriteRig.skin(spriteRigEditor.state.asset).rest.chest),jointPoint=await sourcePoint(...joint);
  await app.mouse.move(jointPoint.x,jointPoint.y);await app.mouse.down();await app.mouse.move(jointPoint.x+10,jointPoint.y+4,{steps:3});await app.mouse.up();
  ok(await app.evaluate(()=>SpriteRig.skin(spriteRigEditor.state.asset).rest.chest[0]>102),'dragging a rest joint changes its source pivot');await app.uncheck('#rig-edit-rest');
  await app.evaluate(()=>spriteStudioUI.show('parts'));await app.check('#sprite-paint-enabled');await app.selectOption('#sprite-paint-material','gold');
  const paintedPoint=await sourcePoint(200,180);await app.mouse.click(paintedPoint.x,paintedPoint.y);
  ok(await app.evaluate(()=>spriteRigEditor.state.asset.pixelEdits.some(p=>p.x===200&&p.y===180&&p.material==='gold')),'pointer painting works outside the old 17 by 19 source grid');
  await app.click('[data-scene-id="bone:head"]');await app.click('[data-pixel-tool=bind]');await app.mouse.click(paintedPoint.x,paintedPoint.y);
  ok(await app.evaluate(()=>spriteRigEditor.state.asset.pixelEdits.some(p=>p.x===200&&p.y===180&&p.material==='gold'&&p.bone==='head')),'binding a painted pixel preserves its paint color');
  await app.uncheck('#sprite-paint-enabled');await app.selectOption('#rig-new-part-size','64');await app.click('#rig-add-part');
  await app.fill('#rig-part-height','32');await app.locator('#rig-part-height').dispatchEvent('change');
  ok(await app.evaluate(()=>{const p=spriteRigEditor.state.asset.parts[0],c=document.getElementById('rig-part-canvas');return p.width===64&&p.height===32&&c.width/c.height===2;}),'rectangular part grids preserve square pixel proportions');
  await app.locator('#rig-part-canvas').scrollIntoViewIfNeeded();const partBox=await app.locator('#rig-part-canvas').boundingBox();await app.mouse.click(partBox.x+partBox.width*40.5/64,partBox.y+partBox.height*20.5/32);
  ok(await app.evaluate(()=>spriteRigEditor.state.asset.parts[0].pixels[20*64+40]>=0),'part painting reaches pixels beyond the old 16px canvas');
  await app.click('#rig-undo');ok(await app.evaluate(()=>spriteRigEditor.state.asset.parts[0].pixels[20*64+40]===-1),'part stroke undo restores transparent pixels');
  await app.click('#rig-redo');ok(await app.evaluate(()=>spriteRigEditor.state.asset.parts[0].pixels[20*64+40]>=0),'part stroke redo restores painted pixels');
  const snapshot=await app.evaluate(()=>spriteRigEditor.snapshot());fs.writeFileSync(path.join(artifacts,'soldier-example.rig.json'),JSON.stringify(snapshot,null,2));
  await app.evaluate(data=>spriteRigEditor.load(data),snapshot);ok(await app.evaluate(()=>spriteRigEditor.state.asset.parts[0].width===64&&spriteRigEditor.state.asset.joints.chest),'project reopen preserves source model, pivots and larger parts');
  await app.evaluate(()=>spriteStudioUI.show('pose'));const box=await app.locator('#rig-canvas').boundingBox(),panBefore=await app.evaluate(()=>spriteRigEditor.state.panX);
  await app.keyboard.down('Shift');await app.mouse.move(box.x+30,box.y+30);await app.mouse.down();await app.mouse.move(box.x+55,box.y+40);await app.mouse.up();await app.keyboard.up('Shift');
  ok(await app.evaluate(before=>spriteRigEditor.state.panX!==before,panBefore),'shift-drag pans the high-resolution rig canvas');
  await app.reload();await app.waitForFunction(()=>window.spritePixelEditor&&spriteRigEditor.state.asset.base==='parchment-soldier');
  ok(await app.evaluate(()=>spriteRigEditor.state.asset.parts[0].height===32),'browser reload restores a larger artwork-based project');
  await app.evaluate(()=>spriteRigEditor.useBase('mannequin',128));ok(await app.evaluate(()=>SpriteRig.dimensions(spriteRigEditor.state.asset).width===128),'128px mannequin loads through the editor');
  await app.click('#rig-undo');ok(await app.evaluate(()=>spriteRigEditor.state.asset.base==='parchment-soldier'&&spriteRigEditor.state.view===256),'base changes can be undone without clipping the restored model');
  await app.evaluate(()=>spriteRigEditor.useBase('parchment-soldier',64));await app.evaluate(()=>spriteStudioUI.show('pose'));
  await app.click('#rig-body-only');ok(await app.evaluate(()=>SpriteRigComponents.equipment.every(id=>spriteRigEditor.state.asset.hidden.includes(id))),'body-only toggle hides armor and weapons together');
  await app.screenshot({path:path.join(artifacts,'sprite-editor-body-only.png')});
  await app.click('#rig-equip-all');ok(await app.evaluate(()=>!spriteRigEditor.state.asset.hidden.some(id=>SpriteRigComponents.equipment.includes(id))),'equipment toggle restores independent layers');
  await app.click('#rig-blank-face');ok(await app.evaluate(()=>SpriteRigComponents.facial.every(id=>spriteRigEditor.state.asset.hidden.includes(id))),'blank-face toggle hides facial layers independently of equipment');
  await app.click('#rig-body-only');await app.screenshot({path:path.join(artifacts,'sprite-editor-blank-face.png')});await app.click('#rig-show-face');await app.click('#rig-equip-all');
  ok(await app.evaluate(()=>SpriteRigComponents.facial.every(id=>!spriteRigEditor.state.asset.hidden.includes(id))),'facial features can be restored independently');
  await app.evaluate(()=>spriteStudioUI.show('export'));
  const downloadPromise=app.waitForEvent('download');await app.click('#rig-export-parts');const download=await downloadPromise;await download.saveAs(path.join(artifacts,'soldier-separated-parts.zip'));
  ok(await app.locator('#rig-parts-export-status').innerText().then(t=>t.includes('32 independent PNG parts')),'separated-parts ZIP downloads with body, armor and weapon PNGs');
  await app.selectOption('#rig-source-part','helmet');const singlePromise=app.waitForEvent('download');await app.click('#rig-export-source-part');const single=await singlePromise;await single.saveAs(path.join(artifacts,'helmet.png'));ok(single.suggestedFilename()==='helmet.png','selected equipment exports independently as a PNG');
  await app.selectOption('#rig-source-part','eyeL');const eyePromise=app.waitForEvent('download');await app.click('#rig-export-source-part');const eyeDownload=await eyePromise;await eyeDownload.saveAs(path.join(artifacts,'eyeL.png'));ok(eyeDownload.suggestedFilename()==='eyeL.png','individual eye PNG can be exported from the editor');
  await app.evaluate(()=>spriteStudioUI.show('pose'));
  await app.screenshot({path:path.join(artifacts,'sprite-editor-desktop.png')});
  for(const size of [{width:390,height:844},{width:844,height:390}]){await app.setViewportSize(size);await app.waitForTimeout(150);ok(await app.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow at '+size.width+' by '+size.height);await app.screenshot({path:path.join(artifacts,'sprite-editor-'+size.width+'.png'),fullPage:true});}
  await app.setViewportSize({width:1440,height:1000});await app.goto(url('index.html'));await app.waitForFunction(()=>window.studioLiveReady);await app.waitForFunction(()=>spriteRigEditor.state.asset.base==='parchment-soldier');
  ok(await app.evaluate(()=>!window.studioLoadError&&SpriteRigBases.sourceImage()?.width===220),'live source loading restores the same soldier base');
  await Promise.all([app.waitForNavigation(),app.click('#studio-refresh')]);await app.waitForFunction(()=>window.studioLiveReady&&document.getElementById('studio-status').textContent.startsWith('Loaded current game scripts'));ok(await app.evaluate(()=>spriteRigEditor.state.asset.base==='parchment-soldier'),'live refresh retains the design base and restores its bundled artwork');
  ok(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(artifacts,'editor-check-results.json'),JSON.stringify({results,errors},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
