'use strict';
/* Faces and portraits taken of the 3D models (gfx/busts.js Busts, BUSTS; doc/SPRITE_CAPTURE_DESIGN.md "Portraits"; the owner,
   2026-12-25: "Please use 3d model for faces or portrait (if any) for now. Use for all things"). Off in a test run unless a suite
   asks, and nothing made; the switch off, today's pictures unchanged; on, every picture of a face comes of the one entry
   (Busts.pic): a blank of its own first, the picture in its place once made, on the page too, in the same box; a picture is
   taken once and kept by its look; a larger box, a larger one; kept bounded, what is on the page last to go, one dropped begun
   again where the page still names it; the gear's preview and things with no model as ever; no WebGL, the renderer lost for
   good: today's pictures, on the page too. */
window.RUN=async()=>{const r=Kit.report(),ok=r.ok,t=T,G=t.G,P=t.P,W=t.W,Bs=t.Busts,Q=t.BUSTS,SB=t.SpriteBake,keep={...Q},
  until=async(f,ms=20000)=>{const t0=Date.now();while(!f()&&Date.now()-t0<ms){SB.step(50);await new Promise(z=>setTimeout(z,20))}return f()};
 const stage=document.createElement('div');stage.style.cssText='position:fixed;left:0;top:0;z-index:99999';document.body.appendChild(stage);
 const show=(src,w=48)=>{const i=document.createElement('img');i.style.cssText='width:'+w+'px;height:'+w+'px';i.setAttribute('src',src);stage.appendChild(i);return i},src=i=>i.getAttribute('src');
 try{
  Kit.begin('soldier',1);Kit.clear();Kit.world();
  const town=t.TOWNS.find(z=>!z.gone&&t.Givers.of(z).length),lord=W.lords.find(l=>!l.dead),comp=Object.keys(t.COMPS)[0],giver=t.Givers.of(town)[0];
  // (every way a face is shown: the name, and the call)
  const faces={
   'a soldier (portrait)':()=>t.portrait('hum_foot'),'your hero (portrait)':()=>t.portrait('hero',true),'a companion (portrait)':()=>t.portrait(comp),
   'a beast (portrait)':()=>t.portrait('wolf'),'a battle card (hudPic)':()=>t.hudPic('hum_knight'),'your hero\'s battle card':()=>t.hudPic('hero',true),
   'a townsperson by his look (personPic)':()=>t.personPic('innkeeper','human',1),'a worker (workerPic)':()=>t.workerPic('farmer','human',1),
   'a herd animal (critterPic)':()=>t.critterPic('deer'),'a lord (lordPic)':()=>t.lordPic(lord),'a lord of no realm (lordPic)':()=>t.lordPic({name:'Sir Nobody',fac:lord.fac}),
   'a character\'s figure (CharFigure.pic)':()=>t.CharFigure.pic(P),'a forebear (familyPic)':()=>t.familyPic({now:false,who:'Old Tam',n:1,r:'human',race:'human',g:'m'}),
   'a keeper\'s talk':()=>new t.KeeperSpeaker('trade',town).pic(),'a keeper over his page':()=>t.KeeperSpeaker.portrait('trade',town),
   'a quest giver\'s talk':()=>new t.GiverSpeaker(giver,town).pic(),'a lord\'s talk':()=>new t.LordSpeaker(lord).pic(),
   'a companion\'s talk':()=>new t.CompanionSpeaker(comp).pic(),'a guard\'s talk':()=>new t.PieceSpeaker({role:'guard',t:town,name:'A guard'}).pic(),
   'a quest\'s giver in the book':()=>t.Questbook.pic(Object.keys(t.QUESTBOOK)[0],town),
   // (the owner, 2027-01-01: "Recheck all portrait and fix to 3d models. If no models exist create new one for that")
   'a sergeant over his page':()=>t.KeeperSpeaker.portrait('recruit',town),'a man at the smithy (kitPicUrl)':()=>t.kitPicUrl('hum_levy',2,1,0),
   'a rider at the smithy':()=>t.kitPicUrl('hum_lancer',0,0,1),'a weapon at the smithy (weaponPicUrl)':()=>t.weaponPicUrl('hum_levy',2),
   'a past on New Game (originArt)':()=>/src="([^"]*)"/.exec(t.originArt('exile','human'))[1]
  };
  const call=f=>{try{return f()}catch(e){return 'ERR '+e.message}};

  // ======== a test run: off, today's pictures, nothing made
  ok(SB.testing&&!Bs.on(),'in a test run the portraits are today\'s: the suites read them');
  const today={};for(const k in faces)today[k]=call(faces[k]);
  {const bad=Object.keys(today).filter(k=>typeof today[k]!=='string'||/^ERR|^blob:/.test(today[k]));ok(!bad.length,'today\'s pictures: '+Object.keys(today).length+' ways a face is shown, none a model\'s'+(bad.length?' (BAD: '+bad.map(k=>k+' '+today[k]).join('; ')+')':''))}
  SB.idle();SB.step(50);ok(!Bs.all.size&&!SB.view&&!window.THREE,'off, nothing of it is made: no picture, no renderer, the library not fetched');
  const art=new t.KeeperSpeaker('trade',town).art(),lordArt=new t.LordSpeaker(lord).art();

  // ======== a suite asks: every face through the one entry
  Q.test=true;ok(Bs.on(),'a suite asks: on');
  Q.on=false;ok(!Bs.on(),'the switch off (BUSTS.on): off, whatever a suite asks');
  {const bad=Object.keys(faces).filter(k=>call(faces[k])!==today[k]);ok(!bad.length&&!Bs.all.size,'the switch off: every picture today\'s, the same as ever, nothing begun'+(bad.length?' (BAD: '+bad.join(', ')+')':''))}
  ok(new t.KeeperSpeaker('trade',town).art()===art&&new t.LordSpeaker(lord).art()===lordArt,'and the dialogue box\'s paintings as ever');
  Bs.asks=true;ok(Bs.on(),'the page\'s address says for a visit (?busts=1), whatever the table');Bs.asks=false;Q.on=true;ok(!Bs.on(),'and ?busts=0');Bs.asks=null;
  {const entry=Bs.pic;let n=0;const seen={};Bs.pic=function(){n++;return entry.apply(this,arguments)};
   try{for(const k in faces){const n0=n,u=call(faces[k]);seen[k]=[u,n-n0]}}finally{Bs.pic=entry}
   const bad=Object.keys(seen).filter(k=>!Bs.is(seen[k][0])||!seen[k][1]);
   ok(!bad.length,'on: every one of them asks the one entry (Busts.pic) and shows a model\'s picture'+(bad.length?' (BAD: '+bad.map(k=>k+' '+seen[k]).join('; ')+')':''));
   ok(new t.KeeperSpeaker('trade',town).art()===''&&new t.LordSpeaker(lord).art()==='','no painting in the dialogue box over it');
   ok(t.portrait('hero',true)===t.hudPic('hero',true)&&t.portrait('hero',true)===t.CharFigure.pic(P),'your hero one picture, however asked');
   ok(t.portrait(comp)===new t.CompanionSpeaker(comp).pic()&&t.lordPic(lord)===new t.LordSpeaker(lord).pic(),'a companion and a lord: their own figure\'s, in a card and in a talk');
   ok(t.portrait('hum_foot')!==t.portrait('hum_knight')&&t.portrait('hum_foot')!==t.portrait('orc_grunt'),'each look a picture of its own');
   ok(Bs.old(()=>t.portrait('hum_foot'))===today['a soldier (portrait)']&&Bs.on(),'asked as today\'s (Busts.old: a full figure\'s preview): today\'s, the switch as it was')}
  ok(Bs.pic(null,()=>'old.png')==='old.png'&&Bs.pic(()=>null,()=>'old.png')==='old.png'&&Bs.pic(document.createElement('canvas'),()=>'old.png')==='old.png','a thing with no model: today\'s picture');
  ok(Bs.pic(()=>{throw new Error('no look')},()=>'old.png')==='old.png','a look that cannot be told: today\'s picture');

  // ======== asked, then made: once
  const foot=()=>t.portrait('hum_foot'),blank=foot(),b=Bs.urls.get(blank),all0=Bs.all.size;
  ok(b&&!b.url&&blank===b.stand&&foot()===blank&&Bs.all.size===all0&&Bs.wait.has(b),'not made yet: a blank of its own, the same each time asked, its picture waiting');
  ok(!SB.view&&!Bs.stat.build,'asking makes and takes nothing: no model, no shot in a window\'s time');
  const img=show(blank,40),box0=img.getBoundingClientRect();
  {const first=await until(()=>!!b.url);
   if(!first){r.info('no WebGL 2 in this browser (dead: '+SB.dead+'): today\'s pictures stand');ok(SB.dead&&foot()===today['a soldier (portrait)'],'no renderer: today\'s picture');return}}
  await until(()=>!Bs.wait.size&&!Bs.outN&&[...Bs.all.values()].every(x=>!x.out));
  const url=b.url,box1=img.getBoundingClientRect(),size=Bs.sizeOf(40);
  ok(Bs.is(url)&&url!==blank&&foot()===url&&foot()===url,'made in the captures\' own time: the picture, the same every time asked');
  ok(src(img)===url,'the page\'s <img> that showed its blank shows the picture');
  ok(box1.width===box0.width&&box1.height===box0.height&&box1.left===box0.left,'in the same box ('+box1.width+' by '+box1.height+')');
  ok(!SB.units,'no figure\'s body or shader made for it: the camera and its sheet alone');
  {const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   const d=g.getImageData(0,0,c.width,c.height).data,set=new Set();let clear=0;for(let i=0;i<d.length;i+=4){set.add(d[i]>>3<<10|d[i+1]>>3<<5|d[i+2]>>3);if(d[i+3]<255)clear++}
   ok(im.width===size&&im.height===size&&b.px===size,'a square picture the size its box needs ('+im.width+' px for a box of 40 at '+devicePixelRatio+' px a page px)');
   ok(set.size>24&&!clear,'a picture of something, on its cloth: '+set.size+' colours, no hole in it')}
  {const S=Bs.stat,m=S.made,n=S.build,s=S.shots;for(let i=0;i<8;i++){foot();t.hudPic('hum_foot');SB.step(50)}await new Promise(z=>setTimeout(z,100));
   ok(S.made===m&&S.build===n&&S.shots===s&&!Bs.wait.size,'asked again and again: nothing taken twice ('+n+' models built for '+Bs.all.size+' looks)')}
  // (a person's head faces you, a little turned, his frame his head and shoulders: no table's number turns him away)
  {Bs.gear();const M=new t.BustModel(t.unitSprite('hum_foot',0,false,0).who,false),D=new t.BustModel(t.unitSprite('dw_hammer',0,false,0).who,false),Wf=new t.BustModel(t.beastLook('wolf',1,0),false);
   ok(M.faces>.85&&M.faces<.999&&D.faces>.85,'a person faces you, a little turned (a man '+M.faces.toFixed(2)+', a dwarf '+D.faces.toFixed(2)+' of full face)');
   ok(M.r>2.5&&M.r<4.6&&D.r>2.5&&D.r<4.6&&Wf.r>1,'his frame his head and shoulders (a man '+(2*M.r).toFixed(1)+' model px a side of his 16 tall, a dwarf '+(2*D.r).toFixed(1)+'; a wolf\'s head '+(2*Wf.r).toFixed(1)+')');M.free();D.free();Wf.free()}
  r.info(Bs.note());
  // ======== the other shots (the owner, 2027-01-01): all of a figure, a weapon alone, a past's scene, a bird
  {const made=async(u,w)=>{const i=show(u,w),x=Bs.urls.get(u);Bs.fresh=true;await until(()=>!!x.url,30000);const im=new Image();im.src=x.url;await im.decode();i.remove();
     const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data,set=new Set();let clear=0;
     for(let i=0;i<d.length;i+=4){if(d[i+3]<8)clear++;else set.add(d[i]>>3<<10|d[i+1]>>3<<5|d[i+2]>>3)}return{w:im.width,h:im.height,n:set.size,clear:clear/(d.length/4)}};
   const own=t.kitPicUrl('hum_levy',0,0,0),suit=t.kitPicUrl('hum_levy',4,0,0),ride=t.kitPicUrl('hum_lancer',0,0,0),arms=t.weaponPicUrl('hum_levy',0),fine=t.weaponPicUrl('hum_levy',6),
     past=/src="([^"]*)"/.exec(t.originArt('soldier','human'))[1],elf=/src="([^"]*)"/.exec(t.originArt('soldier','elf'))[1],bird=t.petArt('owl').pic;
   ok(new Set([own,suit,ride,arms,fine,past,elf,bird]).size===8&&[own,suit,ride,arms,fine,past,elf,bird].every(u=>Bs.is(u)),'each suit, temper, past, race and bird a picture of its own');
   ok(/class="ride"/.test(t.kitClass('hum_lancer'))&&!t.kitClass('hum_levy'),'a rider\'s picture marked, for its wider box');
   const F=await made(own,60),R=await made(ride,60),A=await made(arms,60),B=await made(bird,40);
   ok(F.h>F.w&&F.clear>.3&&F.n>16,'all of a man, upright, nothing behind him ('+F.w+' by '+F.h+', '+F.n+' colours, '+Math.round(F.clear*100)+'% clear)');
   ok(R.w>=R.h&&R.clear>.3&&R.n>16,'a rider with his mount, wider ('+R.w+' by '+R.h+')');ok(A.clear>.5&&A.n>3,'a weapon alone ('+Math.round(A.clear*100)+'% clear)');ok(B.n>16,'a bird ('+B.n+' colours)');
   const P0=[P.race,P.gear,t.Faces.R],Z=await made(past,300);ok(Z.w/Z.h>2.5&&Z.n>200&&!Z.clear,'a past: its whole scene, wide ('+Z.w+' by '+Z.h+', '+Z.n+' colours)');
   for(const k in t.BGS)for(const race in t.RACES)t.PastScene.of(k,race);ok(P.race===P0[0]&&P.gear===P0[1]&&t.Faces.R===P0[2],'your hero as he was, whoever a past showed');
   const bad=[];for(const k in t.BGS){const M=new t.PastScene(t.PastScene.of(k,'human'));let n=0;while(M.busy(0)&&n<999)n++;if(!n||n>=999)bad.push(k+' '+n);M.free()}
   ok(!bad.length,'every past of New Game has its scene, made over several times of the captures\''+(bad.length?' (BAD: '+bad.join(', ')+')':''))}
  // (a larger box: a larger picture, once; the smaller one's file let go)
  {const big=show(url,200),n=Bs.stat.build;Bs.fresh=true;await until(()=>b.px>size&&!b.out);
   ok(b.px===Bs.sizeOf(200)&&b.url!==url&&src(big)===b.url&&src(img)===b.url&&Bs.stat.build===n+1,'shown in a larger box: a larger picture taken, once ('+size+' to '+b.px+' px), on the page in both boxes');
   const one=b.url;Bs.fresh=true;for(let i=0;i<6;i++)SB.step(50);await new Promise(z=>setTimeout(z,100));ok(b.url===one&&Bs.stat.build===n+1,'and no more of it');big.remove()}

  // ======== the renderer lost: its shots asked again
  {const k=()=>t.portrait('dw_hammer'),u=k(),x=Bs.urls.get(u);for(let i=0;i<40&&!x.out;i++)SB.step(50);
   if(x.out&&!x.url){SB.drop();ok(Bs.wait.has(x)&&!Bs.outN&&!SB.view,'the renderer lost with a picture on its sheet: the picture waits again')}
   else r.info('the picture was made before the renderer could be lost');
   ok(await until(()=>!!x.url)&&k()===x.url,'made by the next renderer')}

  // ======== kept bounded
  {await until(()=>!Bs.wait.size&&!Bs.outN&&[...Bs.all.values()].every(x=>!x.out));
   const kinds=Object.keys(t.ST).filter(k=>!t.ST[k].beast&&k!=='hum_foot').slice(0,14),cap=6;Q.cap=cap;
   const seenUrl=b.url,firstK=kinds[0],u0=t.portrait(firstK),hid=show(u0,40);hid.remove();
   for(const k of kinds)t.portrait(k);
   await until(()=>!Bs.wait.size&&!Bs.outN&&[...Bs.all.values()].every(x=>!x.out),40000);
   ok(Bs.all.size<=cap&&Bs.stat.dropped>0,'more looks than BUSTS.cap ('+cap+'): '+Bs.all.size+' kept, '+Bs.stat.dropped+' dropped, the longest unseen first');
   ok(Bs.urls.get(seenUrl)===b&&src(img)===b.url&&foot()===b.url,'the one on the page is kept');
   const gone=[...Bs.gone.keys()][0];
   if(gone){const back=show(gone,40);Bs.fresh=true;Bs.due();const nb=Bs.urls.get(src(back));
    ok(!!nb&&src(back)!==gone&&Bs.is(src(back)),'a dropped picture a kept page still names: begun again, its blank in the box meanwhile');back.remove()}
   else ok(false,'a dropped picture is remembered');
   Q.cap=keep.cap}

  // ======== no WebGL, or lost for good: today's pictures, on the page too
  {const k=()=>t.portrait('elf_blade'),u=k(),wait=show(u,40);ok(Bs.is(u),'(a picture waiting, its blank on the page)');
   const dead=SB.dead;SB.dead=true;
   try{ok(!Bs.on()&&k()===Bs.old(k)&&!Bs.is(k()),'the renderer given up (no WebGL 2, no library, lost three times): today\'s picture');
    SB.idle();ok(!Bs.is(src(wait))&&src(wait)===k(),'and on the page where a blank stood');
    ok(!Bs.is(src(img))&&src(img)===today['a soldier (portrait)'],'and where a model\'s picture stood');
    ok(!Bs.all.size&&!Bs.wait.size&&!Bs.due(),'nothing kept, nothing waiting')}
   finally{SB.dead=dead}
   ok(Bs.is(k()),'(the renderer back: on again)')}
 }catch(e){r.exc(e)}
 finally{Object.assign(Q,keep);Bs.asks=null;Bs.fail();SB.drop();stage.remove();r.out()}
};
