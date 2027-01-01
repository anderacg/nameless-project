'use strict';
// The world map in 3D (gfx/world3d.js; the owner, 2026-12-13: "Now I want this to apply into the real game can you create just a small
// map with all features available?"): off unless the page asks for it (?view=3d), and then the map drawn as ever; the tape that takes
// a map entry's drawing down (Tape: its box about its foot, its calls drawn again onto a sheet, a call put in a call's place kept off
// the sheet); a building's faces coloured as its picture paints them (PX.faceTexel); a building's entry naming its lot; a mark over
// a head stood over its man (layUp); a fight off the map by its field's parts (Field3D); a cut corner one model for its strips; a
// broken one its own; a cave's rock stood up; rings on the walls; the pace (Pace3D: steps down when frames are slow, and up again when they are even); the grass, the
// crops and the dressing stood up (Grass3D, Stand3D); what falls all over the view left on the screen (layStill); the camera's
// buttons (ViewPad); drawn only as far as the camera sees (drapeRows, the veil read unflipped); the land as it stands (relief, Ground3D.laid); drawn by your sight (a figure's fade
// kept off its picture, nothing standing on land never seen: Known3D; the flat sheet's life uploaded only round your sight); the edge of what
// is drawn the fog's dark, the minimap's colours under land not painted yet (View3D.dark, Under3D); no line round what stands in a
// field (thingPic); the map's marks one about its foot, the screen's edge and a tap by the turned view (layAt, wuiSeen, pickAt's aim); a hall's flag
// on its model's roof, once (Lots3D spot).
Kit.suite(({ok,info})=>{const t=T,P=t.P;
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 const W=t.World3D;
 ok(W.state==='off'&&!W.live()&&W.frame()===false,'off without ?view=3d: the map drawn in 2D as ever ('+W.state+')');
 const p={x:40,y:30},a=t.MapCam.at(p);ok(a&&Number.isFinite(a.x)&&Number.isFinite(a.y),'the map\'s point under the pointer as ever while it is off');
 // the tape: a picture drawn about an entry's foot comes back in a box about it
 const tp=new t.Tape(),g=tp.ctx,img=document.createElement('canvas');img.width=8;img.height=12;img.getContext('2d').fillStyle='#f00';img.getContext('2d').fillRect(0,0,8,12);
 tp.begin(100,50);g.save();g.translate(100,50);g.drawImage(img,-4,-12);g.restore();
 const b=tp.box;ok(b&&b[0]===-4&&b[1]===-12&&b[2]===4&&b[3]===0,'a picture on its foot: its box about the foot ['+b+']');
 ok(tp.sh.canvas.width===1&&tp.sh.canvas.height===1&&tp.ctx.measureText('abc').width>0&&/tilt:e\.st\|\|!cast\?null:groundTilt/.test(String(W.figures)),'the tape\'s own context a px (cleared for every entry of every frame, nothing drawn on it); the ground\'s lean under a mover read only while shadows are laid');
 tp.begin(0,0);g.save();g.translate(10,10);g.scale(2,2);g.fillRect(0,0,3,4);g.restore();
 ok(tp.box&&tp.box[0]===10&&tp.box[3]===18,'scaled and moved: the box as drawn ['+tp.box+']');
 tp.begin(0,0);g.beginPath();g.arc(5,5,3,0,7);g.fill();ok(tp.box&&tp.box[0]<=2&&tp.box[2]>=8,'a path filled: its box holds it ['+tp.box.map(v=>v.toFixed(1))+']');
 // a call put in a call's place (render.js reduced, depth.js dbImage): kept on the tape, never replayed onto a sheet
 tp.begin(0,0);const d0=g.drawImage;let seen=0;g.drawImage=function(...q){seen++;return d0.apply(this,q)};g.drawImage(img,0,0);g.drawImage=d0;
 ok(seen===1&&tp.ops.length===1&&tp.ops[0][0]==='drawImage'&&!tp.ops.some(o=>o[0]==='='),'a drawImage put in drawImage\'s place: called, and only its drawing kept ('+tp.ops.map(o=>o[0]).join(',')+')');
 tp.begin(0,0);g.drawImage=()=>{};delete g.drawImage;ok(g.drawImage===d0,'taken away again: the tape\'s own back');
 tp.begin(100,50);g.drawImage(img,96,38);const sheet=document.createElement('canvas');sheet.width=sheet.height=40;const sg=sheet.getContext('2d');
 t.Tape.play(sg,tp.ops,20,30,2);const px=(x,y)=>sg.getImageData(x,y,1,1).data;
 ok(px(14,8)[0]===255&&px(26,28)[0]===255&&px(10,8)[3]===0&&px(14,32)[3]===0,'drawn again onto a sheet: at the foot, twice the size');
 tp.begin(0,0);g.scale(.5,.5);const Mx=g.getTransform();ok(Math.abs(Mx.a-.5*t.WORLD3D.fine)<1e-9,'asked its scale, it answers as the sheet will draw it ('+Mx.a+'), so a figure picks its full picture, not a shrunk one');
 g.setTransform(Mx);g.drawImage(img,0,0);ok(Math.abs(tp.ops[0][2][0]-.5)<1e-9,'that scale set back whole: the same drawing ('+tp.ops[0][2][0]+')');
 tp.begin(30,40);g.translate(5,6);const Ms=g.getTransform();ok(Math.abs(Ms.e-5*t.WORLD3D.fine)<1e-9&&Math.abs(Ms.f-6*t.WORLD3D.fine)<1e-9,'its transform the screen\'s, from the view\'s corner, not the foot ('+Ms.e+','+Ms.f+')');
 const an=t.Tape.anchor;ok(String(an('fillText',['a',5,6]))==='5,6'&&String(an('fillRect',[0,0,10,4]))==='5,2'&&String(an('drawImage',[img,10,10]))==='14,16'&&an('fill',[])===null,'a call\'s point: a letter\'s anchor, a box\'s and a picture\'s middle; none for a fill');
 // a building's faces as its picture paints them; its entry names its lot
 const town=t.TOWNS.find(z=>z.lots&&z.lots.some(l=>l.st!=='building')),lot=town.lots.find(l=>l.st!=='building');
 const m=t.lotModel(town,lot,2),F=m.px.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);let good=0;
 for(const f of F.slice(0,40)){const c=t.PX.faceTexel(m,f,.5,.5);if(c&&c.length>=3&&c.slice(0,3).every(v=>v>=0&&v<=255))good++}
 ok(F.length&&good===Math.min(40,F.length),'a building\'s faces coloured as painted: '+good+' of '+Math.min(40,F.length)+' ('+lot.k+')');
 const ents=[],cam={x:(lot.x+lot.n/2)*t.TILE-t.VW/2,y:(lot.y+lot.n/2)*t.TILE-t.VH/2};P.x=town.x;P.y=town.y;t.holdingEnts(town,ents,cam,600);
 ok(ents.some(e=>e.lot===lot&&e.town===town),'its entry on the map\'s list names its lot and holding');
 // a holding's flag (the owner, 2026-12-15: "Can you fix flags like this? It seems weird not correct scale"): in the 3D view an entry of
 // its own on its model's roof (Lots3D spot), none on its building's card, none a second time over the figures (WorldFlags)
 {const tw=t.TOWNS.find(z=>z.lots&&z.lots.some(l=>l.k==='centre'&&l.st==='built'&&t.lotSprite(z,l).flag)),c=tw&&tw.lots.find(l=>l.k==='centre');
  if(!tw)info('no built hall with a flag');else{const s=t.lotSprite(tw,c),W3=t.World3D,sv={live:W3.live,lots:W3.lots,V:W3.V,x:P.x,y:P.y},WF=t.WorldFlags,N=c.n*t.TILE,[bx,by,bn,k]=t.lotDrawBox(c,c.x*t.TILE,(c.y+c.n)*t.TILE,N);
   const cam2={x:Math.round((c.x+c.n/2)*t.TILE-t.VW/2),y:Math.round((c.y+c.n/2)*t.TILE-t.VH/2)},flags=e=>{WF.begin(cam2);try{e.f()}finally{WF.collect=false}return WF.list.slice()};
   try{P.x=tw.x;P.y=tw.y;t.reveal();let E=[];t.holdingEnts(tw,E,cam2,600);const e2=E.find(e=>e.lot===c),n2=E.length,f2=flags(e2);
    ok(f2.length===1&&Math.abs(f2[0].x+1-(bx+s.flag[0]*k))<=1,'a hall\'s flag in 2D: drawn by its building\'s entry, at its picture\'s mark');
    W3.live=()=>true;W3.V={rise:.8};W3.lots={spot:(l,px,py,n)=>l===c&&px===s.flag[0]&&py===s.flag[1]&&n===s.width?[1000,2000,30]:null};E=[];t.holdingEnts(tw,E,cam2,600);
    const e3=E.find(e=>e.lot===c),fe=E.find(e=>!e.lot&&e.x===1000&&e.y===2000),f3=fe?flags(fe):[];
    ok(E.length===n2+1&&fe&&fe.lx===e3.x&&fe.ly===e3.y&&!flags(e3).length,'in the 3D view, its building laid: its flag an entry of its own on its hall\'s ground, none drawn by its building\'s');
    ok(f3.length===1&&f3[0].x===1000-1&&f3[0].y===2000-24-(t.HOLD_FLAG.pole+1),'drawn with its pole\'s foot at its roof\'s point, 30 high: 24 px over the ground under it where the tilt shows a height .8 px a px (World3D high)');
    // (smaller than the banner on a pole elsewhere, the owner, 2026-12-16: "Yes make it smaller"; its device whole on its cloth)
    {const H=t.HOLD_FLAG,b={k:'banner',col:'#3050a0',dev:'tower'},big=t.flagFine(b,0),sm=t.flagFine(b,0,H),bare=t.flagFine({...b,dev:null},0,H),z=sm.z,px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     const A=px(sm),B=px(bare);let n=0;for(let i=0;i<A.length;i+=4)if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]||A[i+3]!==B[i+3])n++;
     const dots=t.BANNER_DEV.tower.join('').replace(/\./g,'').length;
     ok(sm!==big&&sm.width<big.width&&sm.height<big.height&&sm.ay===H.pole+1&&H.pole<t.FLAG_POLE&&f3[0].s.width===t.flagFine(t.holdingFlag(tw,t.facCol(tw)),0,H).width,'a hall\'s flag smaller than a pole banner: '+sm.width/z+'x'+sm.height/z+' game px, not '+big.width/z+'x'+big.height/z+', its pole '+H.pole+' px');
     ok(n===dots*z*z,'its device whole on its smaller cloth: '+n+' px of '+dots*z*z)}
    W3.lots={spot:()=>null};E=[];t.holdingEnts(tw,E,cam2,600);ok(E.length===n2&&flags(E.find(e=>e.lot===c)).length===1,'its building not laid yet: its flag with its picture, as in 2D')}
   finally{W3.live=sv.live;W3.lots=sv.lots;W3.V=sv.V;P.x=sv.x;P.y=sv.y}
  }}
 // what drawBattle draws over a fight put down where its points are: a call moved by its point's
 // move (World3D lay, unlay: the canvas given back)
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X+5,Y+2]);ok(was===sg&&t.ctx!==sg,'laid: the canvas taken, a tape in its place');t.ctx.fillStyle='#f00';t.ctx.fillRect(10,10,2,2);W.unlay(was);
   const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];ok(t.ctx===sg&&at(15,12)===255&&at(10,10)===0,'put back, each call where its point is now: the box moved by (5, 2)')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // a fight on the map's figures: each with its foot on the map and how high it is drawn, for the 3D view to stand it there
 ok(typeof t.fightEnts==='function'&&typeof t.drawFieldEnt==='function','the fight\'s figures listed once for the 2D overdraw and the 3D view (render.js fightEnts)');
 // the setting (Settings, Graphics): the same stored key as ?view=3d
 ok(t.SETTINGS_SECTIONS.find(x=>x.id==='graphics').keys.includes('view3d')&&t.PREFS.view3d.v===t.WORLD3D.on,'Settings → Graphics → 3D view, read as the page found it ('+t.PREFS.view3d.v+')');
 // a mark over a head (layUp): stood its height over where its foot shows, so it stays over the man when the view turns
 {const tq=new t.Tape(),gq=tq.ctx;tq.begin(0,0);t.layUp(7,()=>gq.fillRect(0,0,2,2));gq.fillRect(0,0,2,2);ok(tq.ops[0][3].u===7&&tq.ops[1].length===3,'a call under layUp keeps its height over the foot (7), the next none');
  tq.begin(0,0);gq.fillRect(0,-20,4,20);t.layUp(18,()=>{gq.fillRect(0,-20,4,2);gq.fillRect(1,-18,3,2)});gq.fillRect(9,9,1,1);const mk=tq.marks;tq.begin(0,0);
  ok(mk.length===1&&mk[0].join()==='0,-20,4,-16'&&tq.marks.length===0,'and the tape keeps each mark\'s own box ('+mk[0]+'), what is drawn outside one in none; a new picture starts with none')}
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X,Y/2]);t.layUp(4,()=>{t.ctx.fillStyle='#f00';t.ctx.fillRect(10,20,2,2)});W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(10,8)>0&&at(10,10)===0,'its foot 4 under it (24) shown at 12, the mark 4 over that (at 8), not where its own point falls (10)')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // a height given in the units it is drawn in (a ring under the field's zoom): kept in the tape's
 {const tq=new t.Tape(),gq=tq.ctx,c0=t.ctx0;tq.begin(0,0);gq.scale(2,2);window.__w3d=gq;window.eval('ctx=window.__w3d');
  try{t.layUp(5,()=>gq.fillRect(0,0,1,1))}finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}ok(tq.ops[0][3].u===10,'5 up drawn at twice the size: 10 on the tape ('+tq.ops[0][3].u+')')}
 // a missile's picture turned to its flight as the 3D view shows it (World3D heading): facing north as in 2D; the ground turned a
 // quarter, a flight east shows going down the screen, one straight up still up (the owner, 2026-12-14: "Can you also check for projectiles?")
 {const sc=document.createElement('canvas'),c0=t.ctx0,fp=W.fightP,deg=v=>Math.round(v*180/Math.PI);window.__w3d=sc.getContext('2d');window.eval('ctx=window.__w3d');
  try{const was=W.lay();W.fightP=()=>(X,Y)=>[X,Y];const a=W.heading(10,20,5,3,-1,2);W.fightP=()=>(X,Y)=>[-Y,X];const e=W.heading(10,20,5,1,0,0),u=W.heading(10,20,5,0,0,1);W.fightP=fp;W.unlay(was);
   ok(deg(a)===deg(Math.atan2(-1-2,3))&&deg(e)===90&&deg(u)===-90&&W.heading(0,0,0,1,0,0)===null,'its angle as the 2D one facing north ('+deg(a)+'), turned with the ground ('+deg(e)+'), up still up ('+deg(u)+'); none in 2D')}
  finally{W.fightP=fp;window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // a mark of many calls (a bar, an icon) moved whole by its first point's move: it faces the screen as the HUD does, not squashed or
 // turned with the ground (the owner, 2026-12-14: "make them face to camera the same as hud")
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X,Y/2]);t.layUp(5,()=>{t.ctx.fillStyle='#f00';t.ctx.fillRect(10,20,2,2);t.ctx.fillRect(10,30,2,2)});W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(10,8)>0&&at(10,18)>0&&at(10,13)===0,'its two parts 10 apart still, as drawn (at 7 and 17), not squeezed to 5 as the ground is')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // a mark given its own point over its foot (layUp's x, y): moved by that point's foot, not its first call's (health squares, the
 // first one to the left: the owner, 2026-12-15: "HP bar in world map still rotate with character sprites and not fixed to camera")
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X/2,Y]);t.layUp(5,()=>{t.ctx.fillStyle='#f00';t.ctx.fillRect(10,20,2,2);t.ctx.fillRect(20,20,2,2)},16,20);W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(2,20)>0&&at(12,20)>0&&at(7,20)===0,'its point (16) shown at 8: both squares 8 to the left, as far apart as drawn')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // the map's marks in the turned view (the owner, 2026-12-15: "The ui navigator such as path quest encounter etc. is a bit off when in
 // 3d"): what is drawn over a point of the map one mark about its foot (layAt), what is at the screen's edge left there (layStill)
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X/2,Y]);t.ctx.fillStyle='#f00';t.layAt(16,30,()=>{t.ctx.fillRect(10,10,2,2);t.ctx.fillRect(20,10,2,2)});t.layStill(()=>t.ctx.fillRect(30,4,2,2));W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(2,10)>0&&at(12,10)>0&&at(7,10)===0&&at(10,10)===0,'two squares 20 over a foot at 16, shown at 8: both 8 to the left with it, as far apart as drawn');
   ok(at(30,4)>0&&at(15,4)===0,'a mark at the screen\'s edge stays where it is drawn')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // (a view of its own in the real one's place: the ground a quarter turn about a point, what stands still upright)
 {const sv={layAt:window.layAt,layStill:window.layStill,scr:W.scr,turned:window.wuiTurned},at=[],still=[],cam0={x:0,y:0},U=t.WUI,w0={way:U.way,s:U.s,tgt:U.tgt};
  ok(t.wuiSeen(30,40,{x:5,y:6}).join()==='30,40'&&!t.wuiTurned(),'in 2D a point of the screen is where it is drawn');
  window.layAt=(x,y,fn)=>{at.push([x,y]);fn()};window.layStill=fn=>{still.push(1);fn()};
  const F=[{on:true,done:true,goal(){return{x:50,y:40}},homeMark(){return null}}],q0=P.quests,as=t.Quest.as,on=t.QuestTrack.on;P.quests=F;t.Quest.as=r=>r;t.QuestTrack.on=r=>r.on;
  try{W.scr=(x,y)=>({x:100-(y-100),y:100+(x-100)});
   // (a badge over a building: as high over its foot as the tilt shows the model, World3D.high)
   {const V0=W.V;try{W.V={rise:1};const flat=t.wuiSeen(30,40,cam0,10).join();W.V={rise:.8};const tilt=t.wuiSeen(30,40,cam0,10).join(),foot=t.wuiSeen(30,40,cam0).join();
     ok(flat==='150,20'&&tilt==='150,22'&&foot==='160,30','a point 10 over its foot: where the view has its foot, and as high over it as the tilt shows 10 (10 px seen level, 8 at a rise of .8: '+tilt+')')}finally{W.V=V0}}
   W.scr=(x,y)=>({x,y});t.drawQuestMarks(cam0);const fy=Math.round(t.liftY(50,40));
   ok(at.length===1&&at[0].join()===[50,fy].join()&&!still.length,'a quest\'s goal on the screen: its brackets and its arrow one mark over its foot ('+at.join('|')+')');
   W.scr=()=>({x:-500,y:20});at.length=0;t.drawQuestMarks(cam0);ok(!at.length&&still.length===1,'the view has it off the screen: the arrow at the screen\'s edge, left where it is drawn');
   // the footprints: turned the way their stretch runs on the screen, none where the view has them off it
   const Lw=Math.min(160,t.VW-40),cam={x:Math.round(P.x)-20,y:Math.round(t.liftY(P.x,P.y))-Math.round(t.VH/2)},dirs=()=>{const o=[];for(let i=0;i<U.feet.length;i+=2)o.push(U.feet[i]);return o};
   U.way={n:2,X:[P.x,P.x+Lw],Y:[P.y,P.y],S:[0,Lw],t0:performance.now()-1e6};U.s=0;U.tgt=null;
   window.layAt=sv.layAt;window.layStill=sv.layStill;t.reveal();t.wuiTrail(cam,performance.now(),true);const d0=dirs();
   window.wuiTurned=()=>true;W.scr=(x,y)=>({x:t.VW/2-(y-cam.y-t.VH/2)/8,y:4+(x-cam.x)/8});t.wuiTrail(cam,performance.now(),true);const d1=dirs();
   W.scr=()=>({x:-999,y:-999});t.wuiTrail(cam,performance.now(),true);const d2=dirs();
   ok(d0.length>2&&d0.every(d=>d===0)&&d1.length===d0.length&&d1.every(d=>d===t.WUI_FOOT.dirs/4)&&!d2.length,'a way east ('+Lw+' px, the screen '+t.VW+' by '+t.VH+'): '+d0.length+' prints heading east; the view a quarter turn on: each turned a quarter with it ('+d1[0]+' of '+t.WUI_FOOT.dirs+'); off the view\'s screen: none');
   // a tap: what stands is hit where it shows, as far from its foot on the screen as its picture has it
   window.wuiTurned=sv.turned;W.scr=sv.scr;const o=t.worldObjects().find(o=>o&&o.x!=null&&t.pickAt(o.x,o.y-9)===o&&t.pickAt(o.x-9,o.y)!==o);
   if(o){const oy=t.liftY(o.x,o.y);window.wuiTurned=()=>true;W.scr=(x,y)=>({x:200-(y-oy),y:100+(x-o.x)});const hit=t.pickAt(o.x-9,o.y);// (a holding's building with a badge answers as its badge: holding.js pickBadged)
    ok(hit===o||hit?.mapKind==='holdspot'&&hit.t===o,'the view a quarter turn on, a tap 9 over the feet of '+(o.name||o.constructor.name)+' (the ground 9 to its west under it): it is picked, where the ground\'s point alone missed it')}
   else info('no one to tap near the hero: the turned tap not tried')}
  finally{window.layAt=sv.layAt;window.layStill=sv.layStill;W.scr=sv.scr;window.wuiTurned=sv.turned;P.quests=q0;t.Quest.as=as;t.QuestTrack.on=on;Object.assign(U,w0)}}
 // the map's marks over heads stood over their feet: a man's health squares (IndividualHealth over), a band's stars, a "!", a bubble
 // (EnemyDifficulty over): each its height over the foot, its own point given
 {const sv=window.layUp,hs=[],IH=t.IndividualHealth,D=t.EnemyDifficulty,paint=IH.paint,c=t.UNIT_HEALTH.clear;window.layUp=(h,fn,x,y)=>{hs.push([h,x,y]);fn()};IH.paint=()=>{};
  try{IH.over({x:50,y:40,up:12},{x:10,y:5},1,2,1);D.over({x:5,top:20,up:9},3,()=>{});
   ok(hs[0].join()===[12+c,40,35-c].join(),'health squares '+(12+c)+' over the feet, at their own point ('+hs[0]+')');ok(hs[1].join()==='12,5,17','a band\'s stars 3 over its top, 12 over its feet ('+hs[1]+')')}
  finally{window.layUp=sv;IH.paint=paint}}
 // a mark over one the 3D view stands off his 2D place (on raised ground, on a bridge's deck, wading): anchored where he stands
 {const IH=t.IndividualHealth,S3=t.STOOD3,u={},keep=IH.anchors.get(u);
  try{IH.anchor(u,30,20,7);const a0=IH.anchors.get(u);S3[0]=1;S3[1]=9;S3[2]=6;IH.anchor(u,30,20,7);const a1=IH.anchors.get(u);S3[1]=-3;S3[2]=-3;S3[0]=0;IH.anchor(u,30,20,7);const a2=IH.anchors.get(u);
   ok(a1.x-a0.x===1&&a1.y-a0.y===-9&&a1.up===13&&a0.up===7,'a man 3 px up his ground and 6 on a deck, 1 px east: his squares '+(a0.y-a1.y)+' higher, '+a1.up+' over the ground under him');
   ok(a2.x===a0.x&&a2.y-a0.y===3&&a2.up===4,'one wading 3 px down: his squares 3 lower, 4 over the bed')}
  finally{S3[0]=S3[1]=S3[2]=0;IH.anchors.delete(u)}
  ok(t.STOOD3.join()==='0,0,0','nothing stood off outside an entry\'s drawing: the 2D map\'s marks as they were')}
 // what falls all over the view (snow, fireflies) left where it is on the screen (layStill), not moved as ground
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X,Y/2]);t.layStill(()=>{t.ctx.fillStyle='#f00';t.ctx.fillRect(10,20,2,2)});W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(10,20)>0&&at(10,10)===0,'a flake left at 20 on the screen, not moved to 10 as the ground is')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // the grass stood up (Grass3D, the owner, 2026-12-14: "Ok fix them"): a clump's card on the ground row its foot shows, round its
 // foot as its picture lies round it, its picture the atlas's row and lean
 {const got=[],me={tex:1,put:(...a)=>got.push(a)},FL=t.PX.flora,n=FL.lean,Gr={n:1,X:[30],Y:[50]},d=t.depAt(15,25),a=(t.Grass3D.prototype.add.call(me,Gr,0,2,3,1),got[0]),near=(u,v)=>Math.abs(u-v)<1e-3;
  ok(near(a[0],15)&&near(a[1],d-25)&&near(a[2],d)&&a[3]===-2.5&&a[4]===(FL.GW-5)/2&&a[6]===4.5&&near(a[7],(1+n)/(2*n+1))&&near(a[10],1-3/(FL.GRASS_KINDS.length*4)),
   'a clump at fine px (30, 50) stood at (15, 25), its ground row\'s ('+d+'), 2.5 left of its foot and 4.5 up, its lean\'s column ['+a.map(v=>+v.toFixed(3)).join(',')+']');
  ok(Gr.A3&&near(Gr.A3[0],15),'its foot kept with the clump')}
 {const TG=t.TGRASS,r=t.sceneRes();if(r<=1)info('the scene at one fine px: no grass to stand');else{const c={n:0,begin(){},add(){c.n++}},cam={x:P.x-t.VW/2,y:P.y-t.VH/2},
   px=()=>{let k=0;const U=TG.buf.u;for(let i=0;i<U.length;i++)if(U[i])k++;return k},run=s=>{TG.skip=1e9;TG.stand=s;try{t.terrainEnts([],cam)}finally{TG.stand=null}return px()};
  const flat=run(null),stood=run(c);if(!c.n)info('no grass in view');else ok(stood<flat,'in the 3D view its '+c.n+' clumps stood, not laid: '+stood+' px laid flat, not '+flat)}}
 // what stands in the fields and by the houses (Stand3D): a part of a picture a card on its foot
 {const got=[],me={at:{cv:{width:100,height:50}},card:(...a)=>got.push(a)};t.Stand3D.prototype.part.call(me,{x:10,y:20},2,4,8,6,6,10,100,200,2);const a=got[0],near=(u,v)=>Math.abs(u-v)<1e-9;
  ok(a[0]===103&&a[1]===205&&a[2]===-2&&a[3]===2&&a[4]===0&&a[5]===3&&near(a[6],.12)&&near(a[7],.2)&&near(a[8],1-30/50)&&near(a[9],1-24/50),'a part on its foot, its place on the sheet ['+a.map(v=>+v.toFixed(3)).join(',')+']')}
 {const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(9,3,1,1);g.globalAlpha=.3;g.fillRect(1,12,1,1);
  ok(t.standCells(c,8).join()==='8,0','its cells with anything standing in them: one ('+t.standCells(c,8).join()+'), a faint shadow none')}
 // what stands in a field, no line round it (the owner, 2026-12-15: "check bush or vegetable sprite that has outer line? It should
 // not have that"): its picture's own px, its rim (the engine's 2) left out; it was drawn in ink
 {const PXe=window.eval('PX'),bad=[];let n=0,rim=0;for(const [k,v] of [['fruit',0],['fruit',1],['fruit',2],['fruit',3],['haystack',0],['stook',0],['stook',1],['palm',0],['palm',1]]){const S=PXe.worldCropThingFine(k,v);delete S.cv3;
    const c=t.thingPic(S),N=S.width,D=c.getContext('2d').getImageData(0,0,N,N).data;n++;
    for(let i=0;i<N*N;i++){const a=S.a[i],o=i*4;if(a===2)rim++;if(a===1?!(D[o+3]===255&&D[o]===S.rgb[i*3]&&D[o+1]===S.rgb[i*3+1]&&D[o+2]===S.rgb[i*3+2]):D[o+3]!==0){bad.push(k+' '+v);break}}}
  ok(n===9&&rim>200&&!bad.length,'what stands in a field (fruit trees, a haystack, stooks, palms) stood up as its own px, no line round it ('+rim+' rim px of '+n+' pictures left out)'+(bad.length?': '+bad.join(', '):''))}
 // a dressing drawn as ever, and apart for the 3D view: what lies (soil, shadows), what stands
 {const cv=t.dressTwo(8,8,(f,sh,lie)=>{lie(()=>f('#ff0000',0,0,8,8));f('#00ff00',2,2,1,1);sh(5,5,1,1)}),q=(c,x,y)=>c.getContext('2d').getImageData(x,y,1,1).data;
  ok(q(cv,2,2)[1]===255&&q(cv,0,0)[0]===255&&q(cv.lie,2,2)[0]===255&&q(cv.lie,5,5)[0]<255&&q(cv.up,2,2)[1]===255&&q(cv.up,0,0)[3]===0&&q(cv.up,5,5)[3]===0,'the picture whole; its soil and shadow lie, its plant stands')}
 {const tw=t.TOWNS.find(x=>t.bldLv(x,'farm')>0);if(!tw)info('no farm');else{const lv=t.bldLv(tw,'farm'),g=t.estateGround(tw,'farm',lv),g3=t.estateGround(tw,'farm',lv,true);
  ok(g3&&g3!==g&&t.estateGround(tw,'farm',lv,true)===g3&&t.estateGround(tw,'farm',lv)===g&&Array.isArray(g3.things)&&!g.things.length,tw.name+'\'s fields for the 3D view kept apart, what stands in them listed ('+g3.things.length+')')}}
 ok(W.shown(10,20,4)===null&&t.iconShown({x:3,y:4,up:2}).x===3,'out of a 3D fight: no 3D point, an icon hit where it is drawn');
 // a fight off the map (arena, own field, lair) in 3D (Field3D): its field drawn whole once for the ground, the rest by the view (camera.js CAM_WIDE)
 ok(['fieldBase','fieldEdges','fieldFlat','fieldGroundLayer'].every(k=>typeof t[k]==='function')&&typeof t.Field3D==='function'&&W.field({},1)===false,'the field\'s ground, edges and flat marks drawn by parts, a Field3D for them; none while the 3D view is off');
 {window.eval('CAM_WIDE={x:1,y:2,w:30,h:40}');try{const c=t.camView();ok(c.x===1&&c.w===30,'the camera\'s view widened while the 3D field draws ('+c.w+')')}finally{window.eval('CAM_WIDE=null')}}
 // the lists' arena as it stands (Arena3D): its picture without what stands in it, its crowd apart; its stands in steps, each point
 // reading the px the 2D paints there; its crowd a card a seat on the steps, the end stands the far stands turned
 {const f0=t.BFIELD&&t.BFIELD.key;t.fieldSet('tourney');try{const A=new t.TourneyArena({culture:'vale',climate:'grass',col:t.FACS.karn.col,dev:'karn',seed:5}),it=A.paintSteps();while(!it.next().done);
   const px=(c,x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data),[MX,MY]=t.TOURNEY_ARENA.margin,BW=t.BW,BH=t.BH,was=px(A.cv,MX+100,MY+A.top-30).join(),S=A.stood(),far=A.seats.find(q=>q.f>0&&q.y<A.top-25&&q.x>20&&q.x<BW-20);
   ok(S===A.stood()&&S.bare.width===A.cv.width&&S.bare.height>A.cv.height&&S.folk.height===A.cv.height&&px(A.cv,MX+100,MY+A.top-30).join()===was,'the arena as it stands made once, beside its 2D picture: bare '+S.bare.width+'x'+S.bare.height+' (the pavilion under it), its crowd '+S.folk.width+'x'+S.folk.height);
   ok(px(S.folk,MX+far.x+2,MY+far.y+4)[3]===255&&px(S.folk,MX+BW/2,MY+(A.top+A.bot)/2)[3]===0&&px(S.bare,MX+far.x+2,MY+far.y+4).join()!==px(A.cv,MX+far.x+2,MY+far.y+4).join()&&px(S.bare,MX+BW/2,MY+BH+MY+10)[3]===255,'its crowd on a clear sheet, the bare picture its bench where one sits, the pavilion\'s awning painted under it');
   const K=t.ARENA3D,d=K.tread,n=t.Arena3D.tiers(A),h=t.Arena3D.rise,W=BW+2*MX,Hs=S.bare.height,{pos,uv,col,idx}=t.Arena3D.solid(A,Hs,S.dy),zf=A.top-6,N=pos.length/3;
   const at=(x,u,z)=>{for(let i=0;i<N;i++)if(pos[i*3]===x&&pos[i*3+1]===u&&pos[i*3+2]===z)return i;return -1},byRule=i=>Math.abs(uv[i*2]-(pos[i*3]+MX)/W)<1e-9&&Math.abs(1-uv[i*2+1]-(pos[i*3+2]-pos[i*3+1]+MY)/Hs)<1e-9;
   let steps=0,rows=0;for(let k=0;k<n;k++){const i=at(-d*k,h(k),zf-d*k);if(i>=0&&byRule(i))steps++;if(zf-d*k-h(k)===A.top-18-t.TOURNEY_ARENA.tier*k)rows++}
   ok(n===13&&steps===n&&rows===n&&h(-1)===K.wall&&h(1)-h(0)===t.TOURNEY_ARENA.tier-d&&idx.length===N/4*6&&col.length===pos.length&&col[0]===1&&col[at(-d*2,h(2),zf-d*2)*3]===K.shade,n+' steps of '+d+' px by '+(h(1)-h(0))+', each at its painted row (step k '+(A.top-18)+' - 10k), its px by the rule; '+N/4+' faces');
   let hi=0,x0=1e9,x1=-1e9;for(let i=0;i<N;i++){hi=Math.max(hi,pos[i*3+1]);x0=Math.min(x0,pos[i*3]);x1=Math.max(x1,pos[i*3])}
   const tn=A.tent,wr=at(-d*2,h(2),A.bot+12);
   ok(hi===h(2)+tn.post+3&&h(n-1)<hi&&x0===-d*n&&x1===BW+d*n&&wr>=0&&Math.abs(uv[wr*2]-1/W)<1e-9&&Math.abs(1-uv[wr*2+1]-(zf-d*2-h(2)+MY)/Hs)<1e-9,'the stands '+h(n-1)+' px high at the back, the pavilion\'s finial over them ('+hi+'); the west stand the far stand\'s own px, turned (its south end the picture\'s west edge)');
   const C=t.Arena3D.crowd(A),on=C.filter(c=>c[1]>0&&c[0]>0&&c[0]<BW),west=C.filter(c=>c[0]<0&&c[1]>0&&c[2]>zf),east=C.filter(c=>c[0]>BW&&c[1]>0&&c[2]>zf),near=C.filter(c=>c[1]===0);
   ok(on.length>200&&on.every(c=>c[2]-c[1]===c[3].y+6&&c[3].f>0)&&near.length>100&&near.every(c=>c[3].f<0&&c[2]===c[3].y+7&&c[2]>A.bot+15)&&west.length>50&&east.length>50&&west.every(c=>(-c[0]-1)%d===0&&c[2]<=A.bot+12),
     'its crowd '+C.length+' cards: the far rows on their steps a px behind the edge ('+on.length+' over the ring), the end stands\' '+west.length+' and '+east.length+', the near rows on the sand ('+near.length+')');
   ok(typeof t.Arena3D.prototype.make==='function'&&typeof t.Arena3D.prototype.tick==='function'&&typeof t.Arena3D.prototype.flags==='function'&&typeof t.Cards3D==='function','an Arena3D makes it, moves its crowd\'s arms and stands its flags')}
  finally{t.fieldSet(f0||null)}}
 {const D=t.DefenceArt,K=t.WORLD3D,on=K.on,r=t.Defences.styled('vale','wall','stone'),c=7,C=c*t.TILE;
  const check=([sx,sy],k)=>{
    const make=()=>D.aslant(r,{sx,sy,k,c},'desert','stone','stone',null);
    K.on=false;const flat=make();K.on=true;const model=make();
    const row=(name,start,depth)=>{
      const tops=model.I.F.filter(f=>f.part===name&&f.cls==='top');
      return tops.length>1&&tops.every(f=>{
        const [a,b,h,j]=f.P.map(([x,y])=>[sx*x,sy*y]),sum=p=>p[0]+p[1];
        return sum(a)===start&&sum(b)===start&&sum(h)===start+depth&&sum(j)===start+depth&&
          b[0]>a[0]&&h[0]-b[0]===h[1]-b[1]&&j[0]-a[0]===j[1]-a[1]
      })
    };
    K.on=false;
    return flat!==model&&make()===flat&&row('dm',C-2*t.TILE,D.across(r))&&row('dl',C-2,2)
  };
  try{ok([[1,1],[-1,1],[-1,-1],[1,-1]].every(check),'all four corners have diagonal blocks flush with both wall edges and keep their separate 2D pictures')}
  finally{K.on=on}}
 // a cut corner's strips: one model of its corner laid for all of them (Walls3D make: by its first strip, at their mean lift)
 {const X=t.TOWN_WALL,on0=X.on;let A=null,hold='';X.on=true;try{for(const z of t.TOWNS){const r=t.TownWall.of(z);if(!r)continue;const a=t.TownWall.art(z,r);if(a.some(q=>q.mod&&q.mod.band)){A=a;hold=z.name;break}}}finally{X.on=on0}
  if(!A)info('no holding with a whole cut corner in this world');else{const st=A.filter(q=>q.mod&&q.mod.band&&!q.crest&&!q.room),nb=new Set(st.map(q=>q.mod.band)).size,th=window.THREE;if(!th)window.THREE={Matrix4:function(){}};let o;try{o=t.Walls3D.prototype.make.call({mod:()=>null,V:{}},A)}finally{if(!th)delete window.THREE}
   const all=[...o.bands.values()].reduce((s,L)=>s+L.length,0),[q0,L0]=[...o.bands][0],up=t.Walls3D.up(o.bands,q0);
   ok(o.bands.size===nb&&all===st.length&&st.every(q=>q.mod.R===q0.mod.R||q.mod.band!==q0.mod.band),hold+': '+nb+' cut corners, each one model for its '+all+' strips');
   ok(up===Math.round(L0.reduce((s,p)=>s+p.up,0)/L0.length),'laid at its strips\' mean lift ('+up+')')}}
 // a cut corner with a part fallen (DefenceArt strips' own): a model of its own for its band, not shared with a whole one of its look
 {const th=window.THREE,calls=[],own1=()=>true,own2=()=>false,b1={},b2={},b3={},S=(R,band,own,up)=>({x:0,y:0,up,mod:{R,dx:0,dy:0,band,own}});
  const A=[S('r',b1,own1,2),S('r',b1,own1,4),S('r',b2,null,0),S('r',b3,own2,0),S('p',null,undefined,0)];if(!th)window.THREE={Matrix4:function(){}};
  try{
    const walls=new t.Walls3D({});
    walls.mod=(R,a,o)=>{calls.push([R,a,o]);return null};
    walls.place(walls.make(A),()=>true)
  }finally{if(!th)delete window.THREE}
  ok(calls.length===4&&calls[0][2]===own1&&calls[0][1]&&!calls[1][2]&&calls[2][2]===own2&&calls[3][0]==='p'&&!calls[3][1],'a broken corner its own model, each by its band; whole corners and pieces by their look ('+calls.map(c=>c[0]+(c[1]?'/':'')+(c[2]?'*':'')).join(',')+')')}
 // a cave's rock as it stands (Field3D rock, relief): its top the cave's height over the floor, a face down each side that meets the
 // floor or the field's edge; the cells its cutaway reads; its pictures in the rock's own shades (InteriorArt rockPics)
 {const K=t.WORLD3D.cave,s=t.WORLD3D.caveStep,BW=window.eval('BW'),BH=window.eval('BH'),R=t.Field3D.rock({d:(x,y)=>x<40?1:0}),ny=Math.ceil(BH/s),nx=Math.ceil(BW/s),TP=R.top.pos,FP=R.face.pos,FU=R.face.uv;
  ok(R.nx===nx&&R.ny===ny&&R.cut[0]===1&&R.cut[9]===1&&R.cut[10]===0&&TP.length===ny*12&&TP[1]===K.high&&TP[0]===0&&TP[3]===40&&R.top.idx.length===ny*6,'rock where InteriorLayout says so, a cell '+s+' px: its top '+K.high+' px over the floor, a row\'s run of it one face ('+ny+' for '+ny+' rows)');
  let east=0,low=1e9,hi=-1e9;for(let q=0;q<FP.length/12;q++){const o=q*12;if(FP[o]===40&&FP[o+3]===40)east++;for(let k=1;k<12;k+=3){low=Math.min(low,FP[o+k]);hi=Math.max(hi,FP[o+k])}}
  ok(east===ny&&FP.length/12===2*ny+20&&low===0&&hi===K.high&&FU[1]===1&&FU[5]===0&&Math.abs(FU[0]-(FP[0]+FP[2])/K.tile)<1e-9,'a face down each side of it that meets the floor ('+east+') or the field\'s edge, floor to top, its strip\'s px by its place along the wall');
  const A=new t.InteriorArt({seed:5,X:{look:{rock:[[18,17,16],[30,28,26],[48,45,41],[74,69,62],[102,95,84]]}}}),P=A.rockPics(K.high,K.tile),row=(c,y)=>{const d=c.getContext('2d').getImageData(0,y,c.width,1).data;let v=0;for(let i=0;i<d.length;i+=4)v+=d[i];return v/c.width};
  ok(P.top.width===K.tile&&P.top.height===K.tile&&P.face.width===K.tile&&P.face.height===K.high&&row(P.face,0)>row(P.face,K.high-1)+20&&row(P.top,3)<row(P.face,K.high-1),'its pictures: a square of its top, darker than any face; a face '+K.high+' px tall, lit at its lip ('+Math.round(row(P.face,0))+') and dark at its foot ('+Math.round(row(P.face,K.high-1))+')');
  ok(t.InteriorArt.shade([[0,0,0],[100,100,100]],.5)[0]===50&&typeof t.Field3D.prototype.relief==='function','the rock\'s shades one ramp for the 2D picture and these')}
 // what stands on a cave's floor kept for the 3D view (InteriorArt stand): the floor under it as it was, it alone, the picture painted as before;
 // stood by Field3D things, a card on its foot; a chest (a model) among them in the order painted, with no picture
 {const IA=t.InteriorArt,[MX,MY]=t.INTERIOR.margin,cs=t.mkcv(60+2*MX,40+2*MY),g=cs.getContext('2d'),px=(c,x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data);g.fillStyle='#102030';g.fillRect(0,0,cs.width,cs.height);g.translate(MX,MY);
  const A=new IA({},false),same=t.mkcv(cs.width,cs.height),sg=same.getContext('2d');sg.drawImage(cs,0,0);sg.translate(MX,MY);A.stone(sg,30,20,.2);A.stand(g,30,20,27,10,7,12,q=>A.stone(q,30,20,.2));A.chestAt(g,10,10);
  const S=A.stood[0],eq=(()=>{const a=sg.getImageData(MX+20,MY,20,30).data,b=g.getImageData(MX+20,MY,20,30).data;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true})();
  ok(A.stood.length===2&&S.x===30&&S.y===20&&S.x0===27&&S.y0===10&&S.under.width===7&&S.under.height===12&&px(S.under,3,9).join()==='16,32,48,255'&&eq,'a stalagmite painted as it ever was, the floor under it kept ('+px(S.under,3,9)+')');
  ok(px(S.pic,3,9)[3]===255&&px(S.pic,0,0)[3]===0&&px(S.pic,3,9).join()===px(cs,MX+30,MY+19).join(),'and it alone on a clear sheet, its own px');
  ok(A.stood[1].pic===null&&A.stood[1].x0===3&&A.stood[1].under===A.chests[0].under,'a chest among them in the order painted, no picture of it (a model)');
  const adds=[],tp=new t.Tape(),was=t.ctx;t.Field3D.prototype.things.call({art:A,men:{add:o=>adds.push(o)}},tp);
  ok(adds.length===1&&adds[0].x===30&&adds[0].y===20&&adds[0].lift===0&&adds[0].ops.length>0&&Math.abs(adds[0].box[0]+3)<1e-6&&Math.abs(adds[0].box[3]-2)<1e-6&&t.ctx===was,'stood on its foot in the fight: one card, its box about its foot ('+adds[0].box.map(v=>+v.toFixed(1))+')');
  t.Field3D.prototype.things.call({art:null,men:{add:o=>adds.push(o)}},tp);ok(adds.length===1,'nothing stood outside a cave')}
 // rings on the walls (battlehud.js drawSelection): those up on a wall stood their height over their foot; 'flat' and 'up' each its own
 {const B0=window.eval('B'),sv={layUp:window.layUp},hs=[],us=[{x:10,y:20,s:{},grp:'g',hp:1},{x:30,y:40,s:{},lifted:true,z:6,grp:'g',hp:1}];
  window.__b={sel:'g',hov:null,groups:{g:{player:true}},units:us};window.eval('B=window.__b');window.layUp=(h,fn)=>{hs.push(h)};
  try{const run=o=>{hs.length=0;t.drawSelection(o);return hs.join(',')};ok(run('flat')==='0,0'&&run('up')==='6,6'&&run()==='0,0,6,6','a ring under each: on the ground flat (0), on the wall stood 6 over his foot ('+run()+')')}
  finally{Object.assign(window,sv);window.__b=B0;window.eval('B=window.__b');delete window.__b}}
 // the pace (Pace3D): frames long over its budget for its hold, a step down (the canvas's px, how often the flat sheet is drawn, the
 // shadows' maps coarser: never the shadows themselves, the owner, 2026-12-17: "Why building dont have shadows");
 // none in its first grace ms, nor when frames are quick
 // (its budget is the rate asked's, WORLD3D.pace.at: these at 30 asked, as it was at any rate; then by the rate)
 const fps0=t.RENDER.fps;try{t.RENDER.fps=t.WORLD3D.pace.at;
 {const P=t.WORLD3D.pace,run=ms=>{const pc=new t.Pace3D();for(let n=1000;n<1000+P.grace+P.hold*(P.steps.length+2)*ms/40;n+=ms)pc.tick(n);return pc},q=run(16),sl=run(100),g=new t.Pace3D();
  for(let n=1000;n<1000+P.grace;n+=100)g.tick(n);
  ok(q.lv===0&&g.lv===0&&sl.lv===P.steps.length,'quick frames none, slow ones every step ('+sl.lv+'), none in the grace');
  {const pc=new t.Pace3D();let n=1000;for(;!pc.last&&n<1000+P.grace+P.hold*3;n+=100)pc.tick(n,'in a town');ok(!q.last&&pc.last&&pc.last.where==='in a town'&&pc.last.ms>P.budget&&pc.last.at===n-100,'a step down remembered: when, where and the ms a frame then ('+JSON.stringify(pc.last)+')')}
  // and up again (rise; the owner, 2026-12-17: "Restore quality gradually when performance stabilizes"): even frames for calm, a step
  // up on trial; a trial that makes the frames worse steps down again and the next waits longer; the grace again on a scene entered
  {const R=P.rise,mk=()=>{const pc=new t.Pace3D();let n=1000;const run=(ms,dur)=>{for(const end=n+dur;n<end;n+=ms)pc.tick(n,'here');return pc.lv},skip=ms=>{n+=ms};return {pc,run,skip}};
   const a=mk();a.run(100,P.grace+P.hold*(P.steps.length+1));const low=a.pc.lv,soon=a.run(33,R.calm),up=a.run(33,2500),L=a.pc.last;
   ok(low===P.steps.length&&soon===low&&up===low-1&&L.up&&L.where==='here'&&a.pc.due()>0&&a.pc.due()<=R.calm,'frames even again for '+R.calm/1000+' s: a step up, not before (step '+low+' to '+up+')');
   ok(a.run(33,R.calm*P.steps.length)===0&&a.pc.due()===null,'and on up, a step at a time, to the first');
   const b=mk();b.run(100,P.grace+P.hold*(P.steps.length+1));b.run(20,R.calm+2500);const tried=b.pc.lv,back=b.run(30,P.hold+2000),wait=b.pc.wait;
   ok(tried===low-1&&back===low&&!b.pc.last.up&&wait===R.calm*R.grow,'a step up that makes the frames worse (20 ms to 30, under the budget still): down again, the next after '+wait/1000+' s');
   ok(b.run(20,R.calm+2500)===low&&b.run(20,wait)===low-1,'which it waits out, then tries again');
   const c=mk();c.run(16,500);c.skip(P.away+1000);const held=c.run(100,P.grace-300);
   ok(held===0&&c.run(100,P.hold+600)===1,'not drawn for '+P.away/1000+' s (the scene entered, a save loaded): its grace again, then counted')}
  {const W=t.World3D,F=t.FRAMEPROF,FP=t.FrameProf,on=F.on,calls=[],gl={texSubImage2D(a,b){calls.push([this===gl,a,b]);return 5},texImage2D(){return 6}};
   try{F.on=false;FP.sys.clear();const off=W.timed('a part',()=>7),none=!FP.sys.has('3D a part');F.on=true;const got=W.timed('a part',()=>8);
    W.meter(gl);const sent=gl.texSubImage2D(1,2);F.on=false;gl.texImage2D();
    ok(off===7&&none&&got===8&&FP.sys.get('3D a part').length===1&&sent===5&&calls[0].join()==='true,1,2'&&FP.sys.get('3D pictures sent').length===1,'the frame timings on: the 3D frame\'s parts timed, and each picture sent to the graphics chip; off, nothing timed')}
   finally{F.on=on;FP.sys.clear()}}
  {const W=t.World3D,X=t.Time,at=W.where,h=X.hold,p=W.paces.fight,l=p.last;
   try{W.paced('town');const own=W.pace===W.paces.town&&W.paces.town!==W.paces.map&&W.paces.map!==W.paces.fight;
    X.hold=30;p.tick=()=>{p.last={at:0,ms:50,where:'x',up:false};return true};W.paced('fight');
    ok(own&&W.pace===p&&X.hold===0,'a pace to each scene (map, town, fight), the one drawn the one read; a step down, and 60 frames a second tried again')}
   finally{delete p.tick;p.last=l;W.where=at;X.hold=h}}
  ok(q.get('scale')===1&&sl.get('scale')===.5&&sl.get('life')===120&&q.get('lamps')===t.WORLD3D.light.lamps.n&&sl.get('lamps')<q.get('lamps')&&q.get('shade')===P.base.shade&&sl.get('shade')<q.get('shade'),'its settings at each: '+['life','scale','lamps','shade','men'].map(k=>k+' '+sl.get(k)).join(', '));
  ok(sl.get('shade')>0&&sl.get('men')===0&&!('shadows' in P.base)&&!P.steps.some(s=>'shadows' in s),'its last step keeps the sun\'s map ('+sl.get('shade')+' px: the buildings\' shadows stay) and lays the people\'s flat; no step takes the shadows away');
  // (the shadows are the setting's: Settings → Graphics "Shadows", the owner, 2026-12-17: "add ability to disable shadow in settings")
  {const W3=t.World3D,on0=t.prefGet('shadows3d'),s0=t.WORLD3D.shade.on;
   try{t.prefSet('shadows3d',true);const on=W3.shadows();t.prefSet('shadows3d',false);const off=W3.shadows();t.prefSet('shadows3d',true);t.WORLD3D.shade.on=false;const none=W3.shadows();
    ok(on0===true&&on===true&&off===false&&none===false&&t.PREFS.shadows3d.def===true,'shadows on as the game starts; off by the setting, or by the table (shade.on)')}
   finally{t.WORLD3D.shade.on=s0;t.prefSet('shadows3d',on0)}}}
 // the budget by the rate asked (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?": 42 ms whatever was asked,
 // so a phone asked for 60 and giving 35 was never over it and climbed back to the whole picture): half as long at 60 asked, the
 // 30's on Adaptive (RENDER.hold), whether the loop holds 30 or a step down's Time.retry has lifted it
 {const P=t.WORLD3D.pace,R=P.rise,X=t.Time,h=X.hold,hd=t.RENDER.hold,pc=new t.Pace3D(),at=f=>{t.RENDER.fps=f;return pc.budget()};let b30,b60,held,freed;
  try{X.hold=0;t.RENDER.hold=false;b30=at(30);b60=at(60);X.hold=30;t.RENDER.hold=true;held=pc.budget();X.retry();freed=pc.budget();X.hold=0;t.RENDER.hold=false;
  const walk=(f,ms)=>{t.RENDER.fps=f;const q=new t.Pace3D();let n=1000;for(;n<1000+P.grace+P.hold*(P.steps.length+2);n+=ms)q.tick(n);const low=q.lv;for(const end=n+R.calm*2;n<end;n+=ms)q.tick(n);return[low,q.lv].join()},L=P.steps.length;
  ok(P.at===30&&b30===P.budget&&b60===P.budget/2&&held===P.budget&&freed===P.budget,'the pace\'s budget '+b30+' ms at 30 asked, '+b60+' at 60, and 30\'s on Adaptive, held at 30 or freed by a step down ('+held+', '+freed+')');
  ok(walk(60,28)===L+','+L&&walk(30,28)==='0,0'&&walk(60,16)==='0,0'&&walk(30,33)==='0,0'&&walk(30,50)===L+','+L,'35 frames a second given of the 60 asked: every step down, and none back up while it gives no more ('+walk(60,28)+'); asked for 30, or given the 60, none ('+walk(30,28)+')');
  const q=new t.Pace3D();t.RENDER.fps=60;let n=1000;for(;n<1000+P.grace+P.hold*(L+2);n+=28)q.tick(n);for(const end=n+R.calm+2500;n<end;n+=16)q.tick(n);
  ok(q.lv===L-1&&q.last.up,'the 60 given again for '+R.calm/1000+' s: a step back up');
  // (Adaptive, held at 30, a phone slow on its graphics chip: 45 ms a frame on the whole picture, 33 a step down, each step down lifting
  //  the hold as World3D.paced does)
  t.RENDER.hold=true;t.RENDER.fps=60;X.hold=30;const a=new t.Pace3D(),gap=[45,33,26,22];let most=0;n=1000;
  for(const end=n+P.grace+R.calm*3;n<end;n+=gap[a.lv]){if(a.tick(n)&&!a.last.up)X.retry();most=Math.max(most,a.lv)}
  ok(most===1&&a.budget()===P.budget,'on Adaptive a step down\'s own retry of 60 does not halve the budget: one step down and no further ('+most+', '+a.budget()+' ms)')}
  finally{X.hold=h;t.RENDER.hold=hd}}
 }finally{t.RENDER.fps=fps0}
 // the 3D resolution (the owner, 2026-12-16: "Can we pixelated the 3d? By reducing resolution?", "add that graphic options so I can
 // test"): Settings → Graphics, the picture's px a px of the screen's canvas: Full 1, Half 1/2, Pixel art the sheets' own (fine px a
 // game px at any zoom, never more than the screen's); the pace's if that is lower; its line in the frame timings
 {const W=t.World3D,R=t.WORLD3D,keep={v:t.prefGet('res3d'),lv:W.pace.lv,V:W.V,state:W.state},art=Math.min(1,R.fine/t.VS);
  try{W.pace.lv=0;ok(t.PREFS.res3d.def==='full'&&t.SETTINGS_SECTIONS.find(x=>x.id==='graphics').keys.includes('res3d'),'Settings → Graphics → 3D resolution, Full unless chosen');
   const at=k=>{t.prefSet('res3d',k);return W.scale()};ok(at('full')===1&&at('half')===.5&&Math.abs(at('pixel')-art)<1e-9&&art<=1,'Full 1, Half 1/2, Pixel art the sheets\' px ('+R.fine+' a game px of '+t.VS+': '+art.toFixed(3)+')');
   t.prefSet('res3d','nonsense');ok(t.prefGet('res3d')==='full','anything else read as Full');
   W.pace.lv=R.pace.steps.length;ok(at('full')===.5&&at('pixel')===Math.min(.5,art),'the pace\'s if lower (its last step: '+at('full')+')');W.pace.lv=0;
   const h=t.settingsPage();t.prefSet('res3d','pixel');
   ok(/data-act="res3d" data-arg="half"/.test(h)&&/data-act="res3d" data-arg="pixel"/.test(h),'its row in the Settings window (its press: tests/render.js)');
   W.state='off';const none=W.note();W.state='ready';W.V={cv:{width:260,height:508}};const note=W.note();
   W.V.r={info:{render:{calls:31,triangles:876},memory:{textures:8}}};
   ok(W.note().includes('31 draws, 876 triangles, 8 textures loaded'),'frame timings include the main view workload');
   {const L=W.pace.last;try{W.pace.last={at:performance.now()-240000,ms:48,where:'in a town'};ok(/pace step 0 of 3 \(down 4 min ago in a town, 48 ms a frame\), shadows on/.test(W.note()),'and the pace\'s last step down, told there');W.pace.lv=2;W.pace.last.up=true;ok(/pace step 2 of 3 \(up 4 min ago in a town, 48 ms a frame; up after 30 s of even frames\)/.test(W.note()),'a step up too, and how long till the next')}finally{W.pace.last=L;W.pace.lv=0}}
   ok(none===null&&/^3D 260 x 508 px \(pixel, \d+%\), pace step 0 of 3, shadows on$/.test(note),'its line in the frame timings, none while the 3D view is off ("'+note+'")');
  }finally{W.V=keep.V;W.state=keep.state;W.pace.lv=keep.lv;t.prefSet('res3d',keep.v)}}
 // the hour's light from its sources (the owner, 2026-12-16: "build the lighting and day and night using lightsources"; view3d.js
 // skyAt): the sun from the east round by the south to the west, highest at noon, far px off, its light in after dawn and out before
 // dusk, warm near the horizon; by night the moon the same way, by the darkness, under a dim sky
 {const L=t.WORLD3D.light,NA=t.NIGHT_AT,at=u=>t.skyAt(u*NA,0),m=at(.1),n=at(.5),e=at(.9),d0=at(0),d1=at(.999),h=at(L.edge/2),nt=t.skyAt(NA+(1-NA)*.5,1),nd=t.skyAt(NA+(1-NA)*.5,.5),len=k=>Math.hypot(...k.way);
  ok(m.day&&m.way[0]>0&&e.way[0]<0&&Math.abs(n.way[0])<1e-6&&n.way[2]>0&&m.way[2]>0&&e.way[2]>0,'the sun in the east in the morning (x '+m.way[0].toFixed(0)+'), in the south at noon, in the west at evening (x '+e.way[0].toFixed(0)+')');
  ok(n.up>m.up&&n.up>e.up&&Math.abs(n.up-Math.sin(L.el[1]))<1e-9&&Math.abs(d0.up-Math.sin(L.el[0]))<1e-9&&[m,n,e,nt].every(k=>Math.abs(len(k)-L.far)<1e-6),'highest at noon ('+n.up.toFixed(2)+' up), never under '+Math.sin(L.el[0]).toFixed(2)+' (no shadow without end), '+L.far+' px off');
  ok(d0.I===0&&d1.I<.01*L.hour.sun&&n.I===L.hour.sun&&m.I===L.hour.sun&&h.I>0&&h.I<L.hour.sun&&n.hemi===L.hour.hemi&&L.hour.sun>L.sunI&&L.hour.hemi<L.hemi,'its light in after dawn and out before dusk (none at the day\'s ends, '+h.I.toFixed(2)+' at half its edge, then '+L.hour.sun+'); more of the hour\'s light the sun\'s than the fixed one\'s, so what is out of it is darker');
  ok(n.col[2]===1&&m.col[2]<1&&m.col[0]===L.low&&m.col[1]===L.sun,'warm near the horizon ('+m.col[2].toFixed(2)+' of the day\'s colour in the morning), the day\'s own at noon');
  ok(!nt.day&&nt.I===L.moonI&&nd.I===L.moonI*.5&&Math.abs(nt.hemi-L.hour.hemi*L.night.k)<1e-9&&nt.col[0]===L.moon&&Math.abs(nt.up-Math.sin(L.el[1]))<1e-9,'by night the moon the same way, by the darkness ('+nd.I.toFixed(2)+' at half, '+nt.I+' at full), the sky '+L.night.k+' of the day\'s')}
 // a structure's windows as lamps (buildings3d.js windowsOf): each window of a face at its middle, out before its wall, shining out
 // and down; a wall's windows near each other one lamp; a wall on the other side its own, the other way
 {const Wn=t.WORLD3D.light.win,at=([X,gs,zz])=>[X,zz,gs],face=(gs,wins)=>{const g=new Uint8Array(96);for(const [x0,y0] of wins)for(let y=y0;y<y0+3;y++)for(let x=x0;x<x0+2;x++)g[y*12+x]=1;
    return{f:{P:[[0,gs,0],[12,gs,0],[12,gs,8],[0,gs,8]],O:[0,gs,8],eu:[1,0,0],ev:[0,0,-1],su:1,uo:0},u0:0,v0:0,w:12,h:8,g}},
   pos=[];for(const x of [0,12])for(const y of [0,8])for(const z of [0,10])pos.push(x,y,z);
  const L=t.windowsOf([face(10,[[2,2],[8,2]]),face(0,[[5,2]])],at,pos),s=L[0],n=L[1],dl=Math.hypot(1,Wn.dip);
  ok(L.length===2&&Math.abs(s.x-6)<1e-9&&Math.abs(s.y-4.5)<1e-9&&Math.abs(s.z-(10+Wn.out))<1e-9&&Math.abs(s.s-Math.min(1,Math.sqrt(12/Wn.full)))<1e-9,'a wall\'s two windows '+Wn.join+' px apart or less one lamp: between them, '+Wn.out+' px before the wall, as strong as its glass ('+s.s.toFixed(2)+')');
  ok(Math.abs(s.d[2]-1/dl)<1e-9&&Math.abs(s.d[1]+Wn.dip/dl)<1e-9&&s.d[0]===0&&n.d[2]<0&&Math.abs(n.z+Wn.out)<1e-9&&Math.abs(n.x-6)<1e-9,'its way out from its wall and down; the far wall\'s window its own lamp, shining the other way');
  const many=[];for(let i=0;i<Wn.most+3;i++){const r=face(10,[[5,2]]);r.f.P=r.f.P.map(P=>[P[0]+i*40,P[1],P[2]]);r.f.O=[i*40,10,8];many.push(r)}
  ok(t.windowsOf(many,at,pos).length===Wn.most&&t.windowsOf([{f:face(10,[]).f,u0:0,v0:0,w:12,h:8}],at,pos).length===0,'a building\'s '+Wn.most+' largest at most; none where no texel is a window\'s')}
 // (with the real lights the night pass lays no dark over the 3D view's veil (render.js night); without, the light map as before)
 {const M=t.NIGHT_SKY.map,on=M.on,dr=t.NightMap.draw,ck=t.G.clock,fl=t.FLAMES.on;let n=0;
  try{M.on=true;t.FLAMES.on=true;t.G.clock=t.DAY*.75;t.NightMap.draw=()=>{n++};const run=real=>{n=0;t.WorldFrame.prototype.night.call({cam:{x:0,y:0},real});return n};
   ok(t.darkness()===1&&run(true)===0&&run(false)===1,'the real lights on: no light map laid over the veil; off, the light map as before')}
  finally{M.on=on;t.NightMap.draw=dr;t.G.clock=ck;t.FLAMES.on=fl}}
 // (the frame's lights as lamps where they stand (world3d.js lamps): over the ground under each, as far-reaching as the light map
 //  has it, a lit building's smaller; none by day)
 {const Q=t.WORLD3D.light.lamps,M=t.NIGHT_SKY.map,LQ=t.LIGHTQ,keep=LQ.splice(0),got=[],lotA={},me={V:{veilU:null,stops:()=>0,setLamps:(U,l)=>{got.length=0;for(const o of l)got.push(Object.assign({},o));return l.length}},lots:{lit:l=>l===lotA,lamps:(o,n)=>{o[n]={x:1,y:2,z:3,r:9,s:.5,c:null,d:[0,0,1]};return n+1}},stood:{lamps:(o,n)=>n}},F={cam:{x:t.P.x-40,y:t.P.y-30}};
  try{LQ.push({x:40,y:30,r:24,g:3,k:.5,p:.1,id:1},{x:60,y:30,r:20,k:.5,p:.1,w:1,id:2},{x:80,y:30,r:20,k:.5,p:.1,w:1,lot:lotA,id:3});const won=t.WORLD3D.light.win.on,n3=W.lamps.call(me,F,1),win=got[2];t.WORLD3D.light.win.on=false;let n,a,b;try{n=W.lamps.call(me,F,1);a=got[0];b=got[1]}finally{t.WORLD3D.light.win.on=won}const all=got.length,d=t.depAt(t.P.x,t.P.y+3),n0=W.lamps.call(me,F,0);
   ok(n===3&&a.x===t.P.x&&a.z===d&&Math.abs(a.y-(d-t.P.y))<1e-9&&Math.abs(a.r-24*Q.reach)<1e-9&&a.s===Math.min(1,M.lift),'a fire a lamp where it stands: over its ground ('+a.y.toFixed(1)+' px up), reaching '+a.r.toFixed(0)+' px ('+Q.reach+' of its light\'s)');
   ok(Math.abs(b.r-20*Q.reach*M.room.pool/M.pool)<1e-9&&Math.abs(b.y-(t.depAt(t.P.x+20,t.P.y+Q.up)-t.P.y))<1e-9&&n0===0,'a lit building\'s pool smaller ('+b.r.toFixed(0)+' px), '+Q.up+' px up where it does not say; none by day');
   ok(n3===3&&all===3&&win.d&&win.d[2]===1&&win.r===9&&a.d===null,'a building laid as a model lit from its windows (the owner, 2026-12-16: "make light source from structure windows as well"): its windows\' lamps, not its one light before its door; with them off, that light as before')}
  finally{LQ.length=0;for(const q of keep)LQ.push(q)}}
 // A late library response respects the last setting. Turning back on reuses the loaded library.
 {const state=W.state,on=t.WORLD3D.on;
  try{
   W.state='loading';W.set(false);W.loaded();
   ok(W.state==='off'&&!W.live()&&!W.V,'switching off while Three.js loads leaves the renderer off')
  }finally{W.state=state;t.WORLD3D.on=on}}
 // Dragging in a rotated view follows the screen. Only the camera receives a middle drag.
 {const G=t.G,state=W.state,was=W.V,mode=G.mode,modal=G.modal,cv=t.cv,move=window.worldMove;
  const fire=(name,x,id=42)=>cv.dispatchEvent(new PointerEvent(name,{button:1,clientX:x,clientY:60,pointerId:id,pointerType:'mouse',bubbles:true,cancelable:true}));
  try{
   let orders=0;window.worldMove=()=>orders++;G.mode='world';G.modal=null;
   W.state='ready';W.V=Object.assign(Object.create(t.View3D.prototype),{yaw:.35,pitch:.62,at:p=>p});W.keys();
   const used=!fire('pointerdown',60);fire('pointermove',80);fire('pointercancel',80);fire('pointermove',100);
   ok(used&&!orders&&Math.abs(W.V.yaw-.23)<1e-6,'middle drag rotates, cancels cleanly and sends no travel order');
   // (two fingers: slid down together they tilt, and that is all they do; apart or twisted they zoom, pan and turn, and tilt nothing: the
   //  owner, 2026-12-25: "Revisit zooming in battle and camera panning")
   {const c=document.querySelector('canvas'),yaw=W.V.yaw,pitch=W.V.pitch,two=(type,L)=>{const T=L.map(([x,y],i)=>new Touch({identifier:i,target:c,clientX:x,clientY:y}));c.dispatchEvent(new TouchEvent(type,{touches:T,targetTouches:T,changedTouches:T,bubbles:true,cancelable:true}))};
    two('touchstart',[[100,200],[200,200]]);const h0=W.hands();two('touchmove',[[100,170],[200,170]]);const h1=W.hands(),p1=W.V.pitch,y1=W.V.yaw;two('touchmove',[[100,170],[200,230]]);const y2=W.V.yaw;two('touchend',[]);
    W.V.pitch=pitch;W.V.yaw=yaw;two('touchstart',[[100,200],[200,200]]);two('touchmove',[[90,180],[230,240]]);const h2=W.hands(),p2=W.V.pitch,y3=W.V.yaw;two('touchend',[]);
    ok(h0==='wait'&&h1==='tilt'&&p1<pitch&&y1===yaw&&y2===yaw,'two fingers slid up together tilt the view and do not turn it');ok(h2==='move'&&p2===pitch&&y3!==yaw&&W.hands()==='','twisted apart they turn it and do not tilt it');W.V.pitch=pitch;W.V.yaw=yaw}
   const cam=new t.WorldCamera();cam.live=()=>true;cam.s=Math.max(4,t.MAPZOOM.far);cam.free=true;cam.cx=cam.cy=1000;
   const cos=Math.cos(W.V.yaw),sin=Math.sin(W.V.yaw),px=cam.px,deep=Math.tan(W.V.pitch);// (a row of the ground, px of the screen at this tilt)
   cam.pan(38,-14);
   const dx=(1000-cam.cx)*px,dy=(1000-cam.cy)*px;
   ok(Math.hypot(dx*cos-dy*sin-38,(dx*sin+dy*cos)*deep+14)<1e-6,'rotated touch pan follows the finger on both axes');
   const o={x:32,y:-41},a=cam.mapAt(o);cam.zoomTo(cam.s*1.5,o,a);const b=cam.mapAt(o);
   ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-6,'zoom keeps its anchor on the turned map');
   const battle=t.B;
   try{
    G.mode='battle';let delta;
    window.__camBattle={cam:{},world:{pan:(x,y)=>{delta={x,y}}}};window.eval('B=window.__camBattle');
    t.camPan(18,0);const v=t.bview(),anchor=t.camAnchor(v.w/2+18,v.h/2);
    ok(Math.hypot(delta.x-18*cos,delta.y+18*sin)<1e-6&&Math.hypot(anchor.x-v.w/2-delta.x,anchor.y-v.h/2-delta.y)<1e-6,'battle drag and pinch share the rotated axes')
   }finally{window.__camBattle=battle;window.eval('B=window.__camBattle');delete window.__camBattle;G.mode='world'}
   W.state='idle';const flat=W.groundDelta(18,-9);
   ok(flat.x===18&&flat.y===-9,'2D camera ignores a saved turn')
  }finally{window.worldMove=move;G.mode=mode;G.modal=modal;W.state=state;W.V=was}}
 // the camera's buttons (ui/hud.js ViewPad; the owner, 2026-12-14: "Add camera control buttons section to the bottom left panel along
 // side other buttons"; behind the dock's Camera since 2027-01-01): on the map while the 3D view is on, a step a tap, north again; hidden in 2D
 {const pad=document.getElementById('viewPad'),s0=W.state,V0=W.V,K=t.WORLD3D,scr=document.getElementById('screen'),m0=scr.dataset.mode,G=t.G,gm=G.mode,md=G.modal;
  try{scr.dataset.mode='world';W.state='ready';W.V={yaw:0,pitch:K.tilt[1]};G.mode='world';G.modal=null;window.mobileWorldHud.sync();t.updateHUD(true);if(document.getElementById('worldCamChoices').hidden)document.getElementById('camToggle').click();t.updateHUD(true);const r=pad.getBoundingClientRect(),bs=[...pad.querySelectorAll('[data-cam]')].filter(b=>b.getClientRects().length);
   const cb=document.getElementById('camToggle').getBoundingClientRect();
   ok(!pad.hidden&&r.width>0&&r.bottom<=cb.top&&cb.top-r.bottom<20&&Math.abs(r.left+r.width/2-cb.left-cb.width/2)<2&&bs.map(b=>b.dataset.cam).join()==='left,right,up,down,north','on the map in 3D: turn, turn, higher, lower, north over the dock\'s Camera, no fold of their own ('+[Math.round(r.left),Math.round(innerHeight-r.bottom)]+')');
   const tap=k=>{const b=pad.querySelector('[data-cam="'+k+'"]');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}));b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))};
   tap('left');const y1=W.V.yaw;tap('down');const p1=W.V.pitch;for(let i=0;i<4;i++)tap('down');const p0=W.V.pitch;for(let i=0;i<6;i++)tap('up');const p2=W.V.pitch;for(let i=0;i<40;i++)tap('right');const y2=W.V.yaw,round=Math.round(2*Math.PI/K.key);for(let i=0;i<round;i++)tap('right');const y3=W.V.yaw;
   ok(Math.abs(y1+K.key)<1e-9&&Math.abs(p1-Math.max(K.tilt[0],K.tilt[1]-K.key*K.tiltKey))<1e-9&&p0===K.tilt[0]&&p2===K.tilt[1],'a tap a step ('+y1.toFixed(3)+'), a tilt\'s a smaller one ('+p1.toFixed(3)+'), no lower than '+p0+' and no higher than '+p2);
   // (the owner, 2026-12-17: "Limit it to not let too much top down to keep ratio": the pictures keep their px and the models do not, so the higher the view the taller a man beside a door)
   ok(K.tilt[1]<K.pitch&&K.start.pitch<=K.tilt[1]&&1/Math.cos(K.tilt[1])<1.27,'no higher than the view opens at: a man '+(1/Math.cos(K.tilt[1])).toFixed(2)+' times as tall beside a model as it has him at most (it was '+(1/Math.cos(K.pitch)).toFixed(2)+' at the own pitch)');
   // (the owner, 2026-12-14: "Let the camera turn 360 angle except underground")
   ok(Math.abs(y2-(39*K.key-2*Math.PI))<1e-9&&Math.abs(y3-y2)<1e-9&&K.tilt[0]>0&&K.tilt[1]<Math.PI/2,'it turns all the way round: past the south and on ('+y2.toFixed(3)+'), '+round+' steps the same view again; tilted, never to the ground or under it');
   tap('north');ok(W.V.yaw===0&&W.V.pitch===K.tilt[1],'North: north again at the highest tilt');
   const L=document.getElementById('log').getBoundingClientRect();ok(!L.height,'the messages step aside while it is open');window.mobileWorldHud.close();
   W.state='idle';t.updateHUD(true);ok(pad.hidden,'hidden in 2D')}
  finally{W.state=s0;W.V=V0;scr.dataset.mode=m0;G.mode=gm;G.modal=md;window.mobileWorldHud.sync();t.updateHUD(true)}}
 // the view opens facing north (the owner, 2026-12-17: "Set the default camera to North. Make a compass at mini map ring as well");
 // which way it looks on the land, for the minimap's compass (looks: rad clockwise from north; its pointer: tests/campaignhud.js)
 {const K=t.WORLD3D,G=t.G,s0=W.state,V0=W.V,m0=G.mode,md=G.modal;
  try{ok(K.start.yaw===0&&K.start.pitch===K.tilt[1],'the view opens facing north, at the highest tilt');
   G.mode='world';G.modal=null;W.state='ready';const V=W.V=Object.assign(Object.create(t.View3D.prototype),{yaw:0,pitch:K.start.pitch}),at=y=>{V.yaw=y;return W.looks()},
    n=at(0),e=at(-Math.PI/2),w=at(Math.PI/2),lo=(V.pitch=K.tilt[0],at(-.7));W.state='idle';const flat=W.looks();
   ok(Math.abs(n)<1e-9&&Math.abs(e-Math.PI/2)<1e-9&&Math.abs(w+Math.PI/2)<1e-9&&Math.abs(lo-.7)<1e-9&&flat===0,'it looks north as it opens, east turned a quarter one way, west the other, the same at any tilt; the 2D view north always ('+[n,e,w,lo].map(x=>x.toFixed(2))+')')}
  finally{W.state=s0;W.V=V0;G.mode=m0;G.modal=md}}
 // (the owner, 2026-12-14, of the buttons in fights: "yes"): they turn a fight on the map, a fight off it drawn in 3D; not one off
 // the map drawn in 2D
 {const G=t.G,s={mode:G.mode,F3:W.F3,st:W.state},B0=t.B,setB=b=>{window.__b=b;window.eval('B=window.__b')};
  try{W.state='ready';G.mode='battle';setB({world:{}});const c=W.turns();setB({});W.F3={on:true};const d=W.turns();W.F3={on:false};const e=W.turns();
   ok(c&&d&&!e,'a fight on the map '+c+', off it in 3D '+d+', in 2D '+e)}
  finally{G.mode=s.mode;W.F3=s.F3;W.state=s.st;setB(B0);delete window.__b}}
 // drawn only as far as the camera sees (WORLD3D.seen; the owner, 2026-12-14: "Can you check drawing distance to optimize the game?"):
 // Ground clipping retains the original triangles, including the diagonals along a bank.
 {const S=t.WORLD3D.seen,full=Uint16Array.from({length:4*3*6},(_,i)=>i),index={array:full.slice(),clearUpdateRanges(){},addUpdateRange(start,count){this.upload=count}},
   g={userData:{rows:{X:512,Y:1024,w:16,step:4,nx:4,ny:3}},index,setDrawRange(a,n){this.r=[a,n]}};
  const draw=(dx,dy,w,h)=>{
    t.drapeRows(g,{x:512+dx,y:1024+dy,w,h});
    const [a,n]=g.r;return index.array.slice(a,a+n).join()
  };
  const part=draw(5,4,6,8),upload=index.upload;index.needsUpdate=false;
  const row=draw(5,0,6,3),off=draw(16,0,6,3),same=!index.needsUpdate;
  const other=draw(-2,0,6,4),whole=draw(0,0,16,12);
  ok(part===[...full.slice(30,42),...full.slice(54,66)].join()&&upload===36&&row===full.slice(6,18).join()&&!off&&same&&
    other===full.slice(0,6).join()&&whole===full.join(),'partial terrain rows keep their indices, scroll vertically without uploads and restore the full chunk');
  ok(S.pad>0&&S.snap>0&&S.flat>0&&S.flat<=t.WORLD3D.reach/t.WORLD3D.fine,'its reach: grown '+S.pad+' px, snapped to '+S.snap+', flat things up to '+S.flat+' px')}
 {const th=window.THREE;window.THREE={Texture:function(c){this.image=c},LinearFilter:1,NoColorSpace:''};
  try{const x=t.View3D.prototype.raw.call({},{});ok(x.flipY===false,'the veil\'s sheet not flipped: the fog and the night where they are, not mirrored about the view\'s middle')}
  finally{if(th)window.THREE=th;else delete window.THREE}}
 // drawn by your sight (the owner, 2026-12-14: "Can you optimize the render object on the screen? Like fading the draw objects based on
 // visions etc."): one coming into your sight (SeenFade) drawn whole onto the figures' tape and his share kept with it, faded there
 // (dithered); drawn as ever on the 2D map
 {const tp=new t.Tape();tp.fades=true;tp.begin(0,0);const was=t.ctx,img=document.createElement('canvas');img.width=img.height=4;window.__c=tp.ctx;window.eval('ctx=window.__c');
  try{t.SeenFade.draw(.4,()=>t.ctx.drawImage(img,0,0));t.SeenFade.draw(.5,()=>{})}finally{window.__c=was;window.eval('ctx=window.__c');delete window.__c}
  ok(Math.abs(tp.fade-.2)<1e-9&&tp.ops.length===1&&!tp.ops.some(o=>o[0]==='='),'on the tape: drawn whole, his share kept ('+tp.fade+')');
  const c=document.createElement('canvas').getContext('2d');let a=0;window.__c=c;window.eval('ctx=window.__c');
  try{t.SeenFade.draw(.4,()=>{a=c.globalAlpha})}finally{window.__c=was;window.eval('ctx=window.__c');delete window.__c}
  ok(Math.abs(a-.4)<1e-6&&c.globalAlpha===1,'on the 2D map at his share ('+a.toFixed(2)+')')}
 // the pictures' material: a sheet's fade and the land's unknown read where each stands, the map's only (a town or a field has no fog)
 {const th=window.THREE;window.THREE={ShaderMaterial:function(o){Object.assign(this,o)},DoubleSide:2};
  try{const V={r:{capabilities:{vertexTextures:true}},veilU:{known:{},knownR:{}},light:{},lamp0:{}},sm=t.View3D.prototype.standMat,a=sm.call(V,null,V.veilU,V.light,true),b=sm.call(V,null,{veilA:{}},V.light);
   ok('FADE' in a.defines&&'KNOWN' in a.defines&&/attribute float fade/.test(a.vertexShader)&&/dith\(gl_FragCoord/.test(a.fragmentShader),'the map\'s sheets: fade and unknown, dithered');
   ok(!('FADE' in b.defines)&&!('KNOWN' in b.defines),'a picture in a town of its own: neither')}
  finally{if(th)window.THREE=th;else delete window.THREE}}
 // the fog's dark under what stands (Known3D): none in your sight, the unknown's past it, as the veil lays it (wfogDark)
 ok(t.wfogDark(-50,1,12)===0&&t.wfogDark(5,.7,12)===.7&&Math.abs(t.wfogDark(-6,1,12)-.5)<1e-9,'the unknown\'s dark: none deep in your sight, kept to its last tenth, all of it out of it');
 {const th=window.THREE;window.THREE={DataTexture:function(d,w,h){this.image={data:d,width:w,height:h};this.dispose=()=>{}},LinearFilter:1};
  const V={veilU:{known:{value:null},knownR:{value:{set(...a){this.v=a}}}}},k=new t.Known3D(V),F={V:t.vis()};
  try{t.reveal();t.wfogBuild();t.wfogStep({x:P.x-t.VW/2,y:P.y-t.VH/2},F.V);const S=t.seenArr();let far=null;
   for(let r=8;r<40&&!far;r++)for(let a=0;a<16&&!far;a++){const x=P.x+Math.cos(a*Math.PI/8)*r*t.TILE,y=P.y+Math.sin(a*Math.PI/8)*r*t.TILE,tx=Math.floor(x/t.TILE),ty=Math.floor(y/t.TILE);
     let all=true;for(let j=-3;j<=3&&all;j++)for(let i=-3;i<=3;i++)if(S[(ty+j)*t.MW+tx+i])all=false;if(all)far={x,y}}
   const bx=Math.min(P.x,far.x)-40,by=Math.min(P.y,far.y)-40;k.sync(F,{x:bx,y:by,w:Math.abs(far.x-P.x)+80,h:Math.abs(far.y-P.y)+80});
   const R=V.veilU.knownR.value.v,at=(x,y)=>k.d[(Math.floor((y-R[1])/8)*k.C+Math.floor((x-R[0])/8))*4];
   ok(V.veilU.known.value===k.tex&&at(P.x,P.y)===0&&at(far.x,far.y)>200,'nothing dark under you ('+at(P.x,P.y)+'), the unknown dark '+Math.round(far.x-P.x)+', '+Math.round(far.y-P.y)+' px off ('+at(far.x,far.y)+')');
   const key=k.key;k.d[0]=77;k.sync(F,{x:bx,y:by,w:Math.abs(far.x-P.x)+80,h:Math.abs(far.y-P.y)+80});ok(key&&k.d[0]===77,'made again only when something changed');
   t.CHEAT.noFog=true;k.sync(F,{x:bx,y:by,w:Math.abs(far.x-P.x)+80,h:Math.abs(far.y-P.y)+80});ok(k.d.every(v=>v===0),'no fog: all of it known')}
  finally{t.CHEAT.noFog=false;if(th)window.THREE=th;else delete window.THREE}}
 // what is not sent to the graphics chip again (the owner's phone, 2026-12-18): the ground's life counted as it paints, the veil kept
 {const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d'),Z=new t.PaintCount(),x=Z.on(g);x.save();x.translate(1,1);x.beginPath();x.rect(0,0,2,2);x.getTransform();x.restore();x.fillStyle='#f00';
  const n0=Z.n,fs=g.fillStyle;x.fillRect(0,0,2,2);x.drawImage(c,4,4);const n1=Z.n;Z.on(g);
  ok(n0===0&&fs==='#ff0000'&&n1===2&&Z.n===0&&g.getImageData(0,0,1,1).data[0]===255&&x.canvas===c,'a counted context draws as its own does: what only sets, asks or lays a path not counted ('+n0+'), a fill and a picture counted ('+n1+')')}
 // (where it painted, the canvas's px: a rectangle and a picture through the transform, a px wider; a path all of it)
 {const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),Z=new t.PaintCount(),x=Z.on(g);x.setTransform(2,0,0,2,10,0);x.fillRect(1,1,2,2);x.drawImage(c,0,0,1,1,3,3,1,1);
  const B1=Z.box.join();x.beginPath();x.rect(0,0,1,1);x.fill();g.setTransform(1,0,0,1,0,0);
  ok(B1===[11,1,19,9].join()&&Z.box[0]===-Infinity&&Z.box[2]===Infinity,'where it painted: ['+B1+'] for a rectangle and a picture scaled 2 from x 10; a path all of it')}
 {const mk=()=>({version:0,set needsUpdate(v){if(v)this.version++},dispose(){}}),V={raw:mk,veilU:{veilA:{},veilG:{},veilR:{value:{set(...a){this.v=a}}}}},v=new t.Veil3D(V),Q=t.WORLD3D.veil,pc=t.World3D.pace,
    F={V:t.vis(),cam:{x:P.x-100,y:P.y-100}},B=(dx=0)=>({x:P.x-120+dx,y:P.y-120,w:240,h:240});let life=1e9;
  try{pc.get=()=>life;v.sync(F,B());const n1=v.ta.version;v.sync(F,B(Q.move-1));const n2=v.ta.version;v.sync(F,B(Q.move+1));const n3=v.ta.version;v.sync(F,B(Q.move+1),true);const n4=v.ta.version;life=0;v.sync(F,B(Q.move+1),true);
   ok(n1===1&&n2===1&&n3===2&&n4===3&&v.ta.version===4&&v.tg.version===4&&V.veilU.veilR.value.v[0]===B(Q.move+1).x,
     'the veil kept while the ground\'s life is: not made again for a view '+(Q.move-1)+' px on ('+n2+'), made again '+(Q.move+1)+' px on, for the night\'s real light, and when the pace says')}
  finally{delete pc.get}}
 // the flat sheet between its makings: only the part round your sight drawn and uploaded (whole game px; flipped: its rows from the foot),
 // on the sheet itself when that is most of it; of what was drawn only where the ground's life painted, now and the last time, and
 // where the kept part changed, on a sheet of its own when that is under half of it (the owner's phone, 2026-12-18, "Go with all
 // three"; 2026-12-19, "Can you make movement smooth and not look lagging?": over most of the sheet it was sent whole each time,
 // painted on or not)
 {const th=window.THREE,got=[];window.THREE={Texture:function(c){this.image=c},Vector2:function(){this.set=function(x,y){this.x=x;this.y=y;return this}}};
  const f={cv:document.createElement('canvas'),tex:{version:0,set needsUpdate(v){if(v)this.version++}},V:{r:{copyTextureToTexture:(p,s,d)=>got.push([p.x,p.y,s.image.width,s.image.height])}}};f.cv.width=800;f.cv.height=600;
  try{const S={x0:500,y0:400,x1:520,y1:410,rm:50},F=t.Flat3D.prototype,a=F.part.call(f,S,{x:300,y:200},2,800,600),L=t.WORLD3D.flat.live,p=L.pad,box=[a.x0,a.y0,a.w,a.h].join();
   ok(!a.all&&box===[(150-p)*2,(150-p)*2,(120+2*p)*2,(110+2*p)*2].join()&&a.cv.width===a.w&&a.cv.height===a.h,'your sight\'s part ['+box+'], on a sheet of its own');
   const was=F.part.call(f,S,{x:300,y:200},2,800,600,[100,160,120,170]);
   ok(was.x0===100*2&&was.w===(170+p)*2&&was.y0===(150-p)*2&&was.h===(110+2*p)*2,'and where the kept part changed, a box of the sheet ('+was.x0+', '+was.w+' px)');
   F.send.call(f,a,600,[[300,300,310,320],null]);F.send.call(f,a,600,[[0,0,800,600],null]);F.send.call(f,a,600,[null,null,null]);F.send.call(f,a,600,[[300,300,310,320],null,[400,330,420,340]]);
   ok(got.length===3&&got[0].join()===[300,280,10,20].join()&&got[1].join()===[a.x0,600-a.y0-a.h,a.w,a.h].join()&&got[2].join()===[300,260,120,40].join()&&f.tex.version===0,
     'sent only where the life painted ['+got[0]+'], all of the part when that is most of it ['+got[1]+'], nothing when nothing did, and the boxes\' own box ['+got[2]+'] ('+got.length+' sent)');
   const b=F.part.call(f,{x0:400,y0:300,x1:600,y1:500,rm:200},{x:300,y:200},2,800,600),asked=F.part.call(f,S,{x:300,y:200},2,800,600,null,true);got.length=0;
   F.send.call(f,b,600,[null,null,null]);const none=f.tex.version+got.length;F.send.call(f,b,600,[[10,10,30,20],null]);const cut=f.tex.version+','+got.join();F.send.call(f,b,600,[[0,0,700,500],null]);
   ok(b.all&&b.cv===f.cv&&b.w===800&&b.h===600&&b.x0===0&&asked.all&&none===0&&cut==='0,'+[10,580,20,10].join()&&f.tex.version===1&&got.length===1,
     'your sight over most of the sheet, or the sheet asked whole: drawn on the sheet itself, and sent as a part is: nothing while nothing was painted ('+none+'), a small box on its own ['+cut+'], the sheet whole only when most of it was')}
  finally{if(th)window.THREE=th;else delete window.THREE}}
 // (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?") a frame makes the kept part or draws the sheet,
 // not both: the making's frame lays nothing, the next lays what changed; nothing changed, nothing laid for it; a new box the frame
 // after too, while the sheet as it lies holds all the camera sees, and at once when the view has left it
 {const F=t.Flat3D,FL=t.WORLD3D.flat,pad=t.WORLD3D.seen.pad,pc=t.World3D.pace,log=[],PN=performance.now,box=x=>({x,y:0,w:256,h:512});let now=1000,next='all',life=120;
  const f={kb:null,lb:null,todo:null,at:null,t:0,lt:0,make(Fr,k,n){log.push('make');this.kb=k;this.at={x:Fr.cam.x,y:Fr.cam.y};this.t=n;return next},
     lay(Fr,n){log.push(this.todo==='all'?'whole':this.todo?'part':'life');this.todo=null;this.lt=n;this.lb=this.kb}},
    run=(B,ms=16,x=0)=>{now+=ms;log.length=0;F.prototype.sync.call(f,{cam:{x,y:0}},B);return log.join()};
  try{performance.now=()=>now;pc.get=()=>life;const B0=box(0),first=run(B0),idle=run(B0),lives=run(B0,life);next=null;const same=run(B0,FL.ms),after=run(B0);
   ok(first==='make,whole'&&idle===''&&lives==='life'&&same==='make'&&after==='life','the sheet first made and laid at once; then its life as the pace says; its kept part made again after '+FL.ms+' ms on a frame of its own ('+same+'), nothing of it changed, and the life goes on the frame after ('+after+')');
   life=1e9;next=[10,10,20,20];const made=run(B0,FL.ms),laid=run(B0),rest=run(B0),walked=run(B0,16,FL.move);
   ok(made==='make'&&laid==='part'&&rest===''&&walked==='make','changed: laid the frame after ('+laid+'), only what changed; made again too when the view has moved '+FL.move+' px');
   next='all';run(B0);const B1=box(pad),step=run(B1),then=run(B1),B2=box(4000),jump=run(B2),B3=box(4000+pad),ahead=run(B3),gone=run(box(9000));
   ok(F.holds(B0,B1,pad)&&!F.holds(B0,B1,0)&&step==='make'&&then==='whole'&&jump==='make,whole'&&ahead==='make'&&gone==='make,whole',
     'a new box a snap on: made, then laid whole the frame after ('+step+' / '+then+'): the sheet as it lay still held the view; the view jumped: both at once ('+jump+'), and again when it jumps before the last was laid ('+gone+')');
   const a=new Uint32Array(12),b=a.slice();b[5]=1;b[10]=7;ok(F.changed(a,a.slice(),4)===null&&F.changed(a,b,4).join()==='1,1,3,3','what of the kept part changed: the box of its px that differ ['+F.changed(a,b,4)+'], none: nothing')}
  finally{performance.now=PN;delete pc.get}}
 // the camera itself turned and tilted (the owner, 2026-12-14: "the buildings and structures are not attach to the ground. They move
 // with camera", then "B: real 3D"): one space seen from the view's yaw and pitch, at its true scale (the owner, 2026-12-15, of the
 // ground turned: "Why some textures look stretch", then "Go"): a unit a px across, deep and high, so a step of the screen is View3D
 // ground's step of the ground, a row of it tan pitch px deep, as long turned as not, and what stands stands straight up at its own
 // px at any tilt; the point under the screen found again; north at the own pitch the 2D map's picture, a point (x, up, z) at
 // (x, z - up) (three.js loaded here when not yet)
 {const th=window.THREE;if(!th){const x=new XMLHttpRequest();x.open('GET',t.WORLD3D.lib,false);x.send();(0,eval)(x.responseText)}
  try{const T3=window.THREE,K=t.WORLD3D,V=Object.create(t.View3D.prototype),C=new T3.OrthographicCamera(-1,1,1,-1,1,6000),sc=(X,h,Y)=>{const v=new T3.Vector3(X,h,Y).project(C);return[100*(v.x+1),50*(1-v.y)]};
   V.yaw=.35;V.pitch=.62;const o=V.aim(C,1000,800,(x,y)=>y,1,200,100),m=o.P(1000,800),a=o.P(1010,800),b=o.P(1000,810),u=sc(1000,10,800),ax=[a[0]-m[0],a[1]-m[1]],bx=[b[0]-m[0],b[1]-m[1]],ga=V.ground(...ax),gb=V.ground(...bx);
   ok(Math.abs(m[0]-100)<1e-6&&Math.abs(m[1]-50)<1e-6&&Math.hypot(ga.x-10,ga.y)<1e-6&&Math.hypot(gb.x,gb.y-10)<1e-6,'turned and tilted, the screen\'s step is the ground\'s own: 10 px east ('+ax.map(v=>v.toFixed(2))+') and 10 px south ('+bx.map(v=>v.toFixed(2))+') found again');
   // what lies under the land (Under3D; the owner, 2026-12-15: "make the render edge black so it blend with the fog"): the fog's own
   // dark behind all; a sheet in the minimap's colours under what the camera sees, each point of it its own tile's px; the ground
   // itself that the camera sees (seen, rows false: the land to have made), no further than its corners' rays reach
   {const F=t.WFOG,dk=t.View3D.dark(),MW=window.eval('MW'),MH=window.eval('MH'),TILE=window.eval('TILE');
    ok(dk===(Math.round(F.col[0]*F.deep)<<16|Math.round(F.col[1]*F.deep)<<8|Math.round(F.col[2]*F.deep))&&dk!==0x1b2416,'where nothing is drawn, the fog\'s own dark (#'+dk.toString(16).padStart(6,'0')+'), not a field\'s green');
    const added=[],U=new t.Under3D({scene:{add:m=>added.push(m)},veiled:m=>m}),pad=K.under.pad,B={x:640,y:480,w:320,h:256};U.sync(B);
    const m=U.mesh,gp=m.geometry.attributes.position.array,gu=m.geometry.attributes.uv.array,tx=U.tex;let worst=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let k=0;k<4;k++){const x=gp[k*3]*m.scale.x+m.position.x,z=gp[k*3+2]*m.scale.z+m.position.z,u=tx.offset.x+tx.repeat.x*gu[k*2],v=tx.offset.y+tx.repeat.y*gu[k*2+1];
      worst=Math.max(worst,Math.abs(u*MW-x/TILE),Math.abs((1-v)*MH-z/TILE));x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
    // (the owner, 2026-12-17, of a ground px drawn three times over: "Ok just make sure it does not make a weird behavior": the sheet
    //  as far as the camera sees and drawn last of what is not see-through, so only where no land was drawn)
    const us={vertexShader:'#include <project_vertex>\n#include <fog_vertex>'};m.material.onBeforeCompile(us);
    ok(added.length===1&&m.visible&&m.renderOrder===K.under.last&&K.under.last>3&&m.material.depthTest&&!m.material.depthWrite&&!m.material.transparent&&/<fog_vertex>\ngl_Position\.z=gl_Position\.w;$/.test(us.vertexShader)&&T3.ShaderLib.basic.vertexShader.includes('#include <fog_vertex>')&&m.material.customProgramCacheKey()==='veil-under'&&tx.image===t.WorldArt.mini(1),
      'a sheet under the land, behind all (as far as the camera sees) and drawn last of what is not see-through: only where nothing was, in the minimap\'s colours');
    ok(Math.abs(x0-(B.x-pad))<1e-6&&Math.abs(x1-(B.x+B.w+pad))<1e-6&&Math.abs(z0-(B.y-pad))<1e-6&&Math.abs(z1-(B.y+B.h+pad))<1e-6&&worst<1e-6,'under all the camera sees and '+pad+' px round it, each point of it its own tile\'s px (off by '+worst.toExponential(1)+' of a tile at most)');
    U.sync({x:-500,y:-400,w:300,h:200});const off=m.visible;U.sync({x:-100,y:-100,w:300,h:300});
    ok(!off&&m.visible&&Math.abs(m.position.x-m.scale.x/2)<1e-6&&Math.abs(m.position.z-m.scale.z/2)<1e-6,'none off the map, cut at the map\'s edge');
    V.cam=C;V.yaw=Math.PI;V.aim(C,1000,800,(x,y)=>y,1,200,100);const s0=V.seen(96,false),s1=V.seen(96);
    ok(!!s0&&!!s1&&s0.x===s1.x&&s0.w===s1.w&&s0.y+s0.h===s1.y+s1.h&&s0.y-s1.y>=64&&s0.y-s1.y<=128,'the ground itself the camera sees, turned south: '+(s0&&s1?s0.y-s1.y:'?')+' px less far north than where land 96 px high is drawn');
    // (one size wherever the view stands: the owner, 2026-12-19, "Can you make movement smooth and not look lagging?": two sizes a
    //  side by where it stood, and every sheet over it made anew at each change)
    {const sizes=new Set(),xs=new Set(),S=K.seen;let held=true;for(let i=0;i<64;i++){V.aim(C,1000+i*1.7,800+i*2.3,(x,y)=>y,1,200,100);const s=V.seen(96),q=new T3.Vector3();sizes.add(s.w+'x'+s.h);xs.add(s.x+','+s.y);
       for(const u of [-1,1])for(const v of [-1,1]){V.ray.setFromCamera(new T3.Vector2(u,v),C);if(!V.ray.ray.intersectPlane(new T3.Plane(new T3.Vector3(0,1,0),0),q))continue;if(q.x-S.pad<s.x-1e-3||q.x+S.pad>s.x+s.w+1e-3||q.z-S.pad<s.y-1e-3||q.z+S.pad>s.y+s.h+1e-3)held=false}}
     ok(sizes.size===1&&xs.size>4&&held,'what the camera sees one size wherever the view stands ('+[...sizes]+' px at '+xs.size+' places), the ground under the screen\'s corners and its pad in it')}
    V.yaw=.35;V.aim(C,1000,800,(x,y)=>y,1,200,100)}
   // a field of its own's hills as they stand (FieldHills): a terrace's level hill.up px, its rise outside the painted edge; the
   // ground's grid and what lies flat on one shape (Field3D rise); a point of a hill shown and found again at its height
   {const FH=t.FieldHills,HK=K.hill,BW=window.eval('BW'),BH=window.eval('BH'),cs=16,TC=Math.ceil(BW/cs),TR=Math.ceil(BH/cs),lvl=new Uint8Array(TC*TR),T={cs,C:TC,R:TR,lvl};
    ok(FH.of(null)===null&&FH.of(T)===null,'no hills on a flat field, none without a terrain');
    for(let j=4;j<12;j++)for(let i=4;i<12;i++)lvl[j*TC+i]=i>5&&i<10&&j>5&&j<10?2:1;const H=FH.of(T),mid=(c)=>c*cs+cs/2;
    ok(H&&FH.over(T,mid(7),mid(7))===2*HK.up&&FH.over(T,mid(4)+4,mid(8))===HK.up&&FH.over(T,mid(1),mid(1))===0,'a terrace one level '+HK.up+' px up, two twice that, the open field none');
    ok(Math.abs(FH.over(T,mid(3)+cs/2,mid(8))-HK.up)<1e-6&&Math.abs(FH.over(T,mid(3)+cs/4,mid(8))-HK.up/2)<1e-6&&FH.over(T,mid(3),mid(8))===0,'its rise outside the painted edge (half a level between two cells\' middles): whole at the edge, half way '+FH.over(T,mid(3)+cs/4,mid(8)).toFixed(1));
    ok(H.nx===Math.ceil(BW/HK.step)+1&&H.ny===Math.ceil(BH/HK.step)+1&&Math.abs(H.at(mid(7),mid(7))-2*HK.up)<1e-6&&Math.abs(H.at(mid(3)+cs/4,mid(8))-HK.up/2)<1e-6&&H.at(-5,-5)===0,'kept on a grid of '+HK.step+' px ('+H.nx+' by '+H.ny+'), read between its points');
    const g=H.geometry(),gp=g.attributes.position.array,gu=g.attributes.uv.array,iv=(mid(7)/HK.step|0)*H.nx+(mid(7)/HK.step|0),last=H.nx*H.ny-1;
    ok(gp.length===H.nx*H.ny*3&&g.index.count===(H.nx-1)*(H.ny-1)*6&&gp[iv*3+1]===2*HK.up&&gp[last*3]===BW&&gp[last*3+2]===BH&&gu[last*2]===1&&gu[last*2+1]===0&&gu[1]===1,'the ground one mesh of its grid: each point at its height, the field\'s picture by its place');
    const g0=new T3.BufferGeometry(),F={ground:{geometry:g0},plane:g0,hills:null};
    t.Field3D.prototype.rise.call(F,H);const hg=F.ground.geometry;let gone=0;hg.addEventListener('dispose',()=>gone++);
    ok(hg!==g0&&F.ground.castShadow===true&&F.hills===H&&t.Field3D.prototype.up.call(F,mid(7),mid(7))===2*HK.up,'a hilly field: the ground its grid (what lies flat read by its own material: no second shape over it)');
    t.Field3D.prototype.rise.call(F,null);ok(F.ground.geometry===g0&&F.ground.castShadow===false&&gone===1&&t.Field3D.prototype.up.call(F,mid(7),mid(7))===0,'a flat field after it: the plane again, the grid let go');
    F.hills=H;F.cam=C;F.up=t.Field3D.prototype.up;const bv=t.bview(),q=o.P(mid(7),mid(7)),hs=sc(mid(7),2*HK.up,mid(7));
    ok(Math.hypot(q[0]+2*HK.up*o.up[0]-hs[0],q[1]+2*HK.up*o.up[1]-hs[1])<1e-6,'a point of the hill shown its height up the screen ('+o.up.map(v=>v.toFixed(2))+' a px)');
    const back=t.Field3D.prototype.at.call(F,{x:hs[0]/200*bv.w,y:hs[1]/100*bv.h});ok(back&&Math.hypot(back.x-mid(7),back.y-mid(7))<.01,'and the tap on it finds its ground again ('+(back?back.x.toFixed(2)+','+back.y.toFixed(2):back)+')');
    const fl=t.Field3D.prototype.at.call({cam:C,hills:null},{x:m[0]/200*bv.w,y:m[1]/100*bv.h});ok(fl&&Math.hypot(fl.x-1000,fl.y-800)<.01,'a flat field\'s tap as before')}
   // a cliff sheer (the owner, 2026-12-15: "enhance still rough things"): beside an edge no one steps over the rise is within a
   // step of the grid, and that face in rock of its own; a bank with no wall the slope it was; an open field's veil read at the
   // ground under each point, a cave's up its picture
   {const FH=t.FieldHills,HK=K.hill,BW=window.eval('BW'),cs=16,TC=Math.ceil(BW/cs),TR=Math.ceil(window.eval('BH')/cs),lvl=new Uint8Array(TC*TR),wall=new Uint8Array(TC*TR),T={cs,C:TC,R:TR,lvl,wall},mid=c=>c*cs+cs/2;
    for(let j=4;j<12;j++)for(let i=4;i<12;i++)lvl[j*TC+i]=1;for(let j=4;j<12;j++){wall[j*TC+4]|=4;wall[j*TC+3]|=1}/* (its west edge a cliff, the rest banks) */
    const xw=mid(3)+cs/2,ye=mid(8),xe=mid(11)+cs/2;
    ok(FH.sheer(T,xw-2,ye)&&FH.sheer(T,xw+2,ye)&&!FH.sheer(T,xe,ye)&&!FH.sheer({cs,C:TC,R:TR,lvl},xw,ye),'beside a cliff: a point read across an edge with a wall on either side of it');
    ok(FH.over(T,xw,ye)===HK.up&&FH.over(T,xw-2,ye)===0&&Math.abs(FH.over(T,xe+cs/4,ye)-HK.up/2)<1e-6,'a cliff\'s rise within '+(HK.sheer*cs).toFixed(1)+' px of its edge (2 px out: '+FH.over(T,xw-2,ye)+'), a bank\'s as it was');
    const H=new FH(T),cg=H.cliffs(),cp=cg&&cg.attributes.position.array,cu=cg&&cg.attributes.uv.array;let x0=1e9,x1=-1e9,up=0,lo=1e9;for(let i=0;cp&&i<cp.length;i+=3){x0=Math.min(x0,cp[i]);x1=Math.max(x1,cp[i]);up=Math.max(up,cp[i+1]);lo=Math.min(lo,cp[i+1])}
    ok(cg&&cp.length%9===0&&cu.length/2===cp.length/3&&x0>=xw-HK.step&&x1<=xw+cs&&up===HK.up&&lo===0&&H.S&&new FH({cs,C:TC,R:TR,lvl}).cliffs()===null,'its face in rock of its own: the grid\'s squares that drop there ('+(cp?cp.length/9:0)+' triangles, x '+x0+' to '+x1+': its edge, and round its ends), none on a field with no cliff');
    const rk=t.cliffRock('grass'),rg=rk.getContext('2d').getImageData(0,0,rk.width,rk.height).data;ok(rk.width===HK.rock[0]&&rk.height===HK.rock[1]&&rg[3]===255&&rg[0]>rg[(rk.height-1)*rk.width*4],'the rock a level a row of its picture, a bright rim over a dark foot');
    const th=window.THREE,sh=[];window.THREE=Object.assign({},th,{ShaderMaterial:function(o){Object.assign(this,o)}});
    try{const V1={r:{capabilities:{vertexTextures:false}},veilU:{},light:{},flip:{value:1},lamp0:{}},own={veilUp:{value:0}},a=t.View3D.prototype.standMat.call(V1,null,V1.veilU,V1.light),b=t.View3D.prototype.standMat.call(V1,null,own,V1.light),mm={};
      t.View3D.prototype.veiled.call(V1,mm,own);const S={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <colorspace_fragment>'};mm.onBeforeCompile(S);
      ok(a.uniforms.veilUp.value===1&&b.uniforms.veilUp===own.veilUp&&/anchor\.z-veilUp\*anchor\.y/.test(a.vertexShader)&&S.uniforms.veilUp===own.veilUp&&/vw3\.z-veilUp\*vw3\.y/.test(S.vertexShader),'a veil read up its picture by a point\'s height (the map\'s: '+a.uniforms.veilUp.value+'), or at the ground under it where a scene says so')}
    finally{window.THREE=th}}
   // the hour's light on a scene (View3D sky) and its lamps (setLamps: LAMP_GLSL on every material, the cards' by their feet)
   {const L=K.light,Q=L.lamps,NA=t.NIGHT_AT,VV=Object.create(t.View3D.prototype),o={sun:new T3.DirectionalLight(),hemi:new T3.HemisphereLight(),light:new T3.Color()};
    VV.sky(o,NA*.5,0);const noon=o.light.clone(),nI=o.sun.intensity;VV.sky(o,NA*.1,0);const morn=o.light.clone(),mw=o.sun.userData.way;VV.sky(o,NA+(1-NA)*.5,1);const dark=o.light;
    ok(nI===L.hour.sun&&noon.r>.9&&noon.r<=L.top&&morn.r<noon.r&&mw[0]>0&&dark.r<.25&&dark.b>dark.r&&o.sun.intensity===L.moonI&&o.hemi.intensity<L.hemi*.2,'the hour\'s light on a picture standing: '+noon.r.toFixed(2)+' of its own at noon (at most '+L.top+'), '+morn.r.toFixed(2)+' in the morning, '+dark.r.toFixed(2)+' and blue under the moon');
    const U=t.lampU(new T3.Color()),set=l=>VV.setLamps(U,l,0,0),one=set([{x:0,y:6,z:0,r:30,s:.6},{x:Q.merge/2,y:6,z:0,r:40,s:.6},{x:200,y:6,z:0,r:30,s:1}]),p0=U.lampP.value,c0=U.lampC.value,blank=t.lampU(new T3.Color()).lampP.value;
    ok(p0 instanceof Float32Array&&p0.length===Q.n*4&&c0 instanceof Float32Array&&c0.length===Q.n*3&&U.lampD.value.length===Q.n*3&&blank[0]===0&&blank[3]===1&&blank[Q.n*4-1]===1,'the lamps\' numbers in flat arrays, sent as they are ('+Q.n+' lamps: '+p0.length+', '+c0.length+', '+U.lampD.value.length+'), none lit a reach of 1');
    ok(one===2&&U.lampN.value===2&&p0[3]===40&&p0[0]===Q.merge/4&&Math.abs(c0[0]-Math.min(Q.most,1.2)*Q.gain*Q.col[0])<1e-6&&c0[0]>c0[2],'lights within '+Q.merge+' px one lamp: between them, the farther reach, their strengths together (at most '+Q.most+'), warm');
    const many=[];for(let i=0;i<Q.n*3;i++)many.push({x:i*100,y:6,z:0,r:30,s:1});const kept=set(many),far=Math.max(...Array.from({length:kept},(_,i)=>U.lampP.value[4*i])),lv=W.pace.lv;
    ok(kept===Q.n&&far===(Q.n-1)*100,'more than '+Q.n+': the nearest the view\'s middle kept');
    try{W.pace.lv=K.pace.steps.length;const slow=set(many);ok(slow===W.pace.get('lamps')&&slow<Q.n,'frames slow: '+slow+' lamps lit')}finally{W.pace.lv=lv}
    ok(set([])===0&&U.lampN.value===0,'no light, no lamp');
    {const U2=t.lampU(new T3.Color()),put=l=>VV.setLamps(U2,l,0,0),lamp={x:0,y:6,z:0,r:30,s:.6};put([{...lamp,f:1}]);const full=U2.lampC.value[0],at=Array.from(U2.lampP.value.slice(0,4));
     put([{...lamp,f:.5}]);const half=U2.lampC.value[0],at2=Array.from(U2.lampP.value.slice(0,4));put([lamp,{x:300,y:6,z:0,r:30,s:.6}]);const fresh=U2.lampC.value[3];
     ok(full>0&&Math.abs(half-full/2)<1e-6&&at.every((v,i)=>v===at2[i])&&fresh>=0&&fresh<U2.lampC.value[0]/2,'a light\'s flicker is its strength alone: where it stands and how far it reaches the same (what stops it not worked out again each night frame); the first lit at once, one newly lit comes up over '+Q.fade.in+' s')}
    {const U2=t.lampU(new T3.Color()),put=l=>VV.setLamps(U2,l,0,0),torch=x=>({x,y:6,z:3,r:30,s:.6,f:1}),post={x:200,y:6,z:0,r:30,s:.6,f:1};put([torch(0),post]);const full=U2.lampC.value[0];let least=1e9;
     for(let x=1;x<=40;x++){put([torch(x),post]);least=Math.min(least,U2.lampC.value[0],U2.lampC.value[3])}put([torch(40+Q.fade.near*3),post]);
     ok(full>0&&Math.abs(least-full)<1e-6&&U2.lampC.value[0]<full/2,'a torch carried along stays lit all the way, known by where it was the frame before (the owner, 2027-01-01: "I saw torch light of hero keep flickering on/off"); one that turns up elsewhere comes up as a new lamp')}
    {const sheet={q:2,an:{array:new Float32Array(24)},uv:{array:new Float32Array(16)},fade:{array:new Float32Array(8)},tex:{version:1}},sig=()=>t.View3D.menSig(sheet,512,40,{id:3,version:1},null),a=sig(),b=sig();
     sheet.an.array[12]=5;const moved=sig();sheet.an.array[12]=0;sheet.tex.version=2;const drawn=sig();sheet.tex.version=1;
     ok(a===b&&moved!==a&&drawn!==a&&t.View3D.menSig(sheet,512,41,{id:3,version:1},null)!==a,'the people\'s shadow map drawn again only when a man moves, his picture changes or the view does (its signature)')}
    {const C=new T3.OrthographicCamera(-50,50,30,-30,1,1000);C.position.set(100,200,300);C.up.set(0,0,-1);C.lookAt(100,0,300);C.updateProjectionMatrix();
     const flat=t.sunNeed(C,0,0,0,0,0,0),lean=t.sunNeed(C,0,0,1,0,0,10),r=v=>Math.round(v);
     ok(flat&&r(flat[0])===50&&r(flat[2])===150&&r(flat[1])===270&&r(flat[3])===330&&lean&&r(lean[0])===40&&r(lean[2])===150,'the sun\'s map over what the view sees of the ground ('+flat.map(r)+'), and where what stands up to '+10+' px over it lays its shadow ('+lean.map(r)+')')}
    const two=set([{x:0,y:6,z:0,r:30,s:.6,d:[0,0,1]},{x:1,y:6,z:0,r:30,s:.6,d:[0,0,-1]},{x:2,y:6,z:0,r:30,s:.6,d:[0,0,1]},{x:300,y:6,z:0,r:30,s:.6}]),D=U.lampD.value;
    ok(two===3&&D[2]===1&&D[5]===-1&&D[6]===0&&D[7]===0&&D[8]===0&&/lampD\[LAMPS\]/.test(t.LAMP_GLSL)&&/smoothstep\(/.test(t.LAMP_GLSL),'windows\' lamps keep their ways: two at one place shining the same way one lamp, one shining the other way its own; a fire shines all round');
    const wq=[],wn=t.windowLamps(wq,0,[{x:3,y:4,z:5,d:[0,0,1],s:1},{x:0,y:0,z:0,d:[1,0,0],s:.5}],{x:100,y:10,z:200},2,1,7),WN=L.win;
    ok(wn===2&&wq[0].x===106&&wq[0].y===18&&wq[0].z===210&&wq[0].r===WN.reach*2&&wq[0].c===WN.col&&wq[0].d[2]===1&&wq[0].s<=WN.s&&wq[0].s>0&&Math.abs(wq[1].s-wq[0].s/2)<1e-9,'a model\'s windows the frame\'s lamps where it stands, at its size, by the darkness and its glass');
    VV.r={capabilities:{vertexTextures:false}};
    const sh=m=>{const S={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>\n#include <colorspace_fragment>'};VV.veiled(m,U).onBeforeCompile(S);return S},lam=new T3.MeshLambertMaterial(),bas=new T3.MeshBasicMaterial(),a=sh(lam),b=sh(bas),c=VV.standMat(null,U,o.light);
    ok(a.uniforms.lampP===U.lampP&&a.uniforms.lampN===U.lampN&&/vLampW=/.test(a.vertexShader)&&/lampSum\(vLampW,inverseTransformDirection/.test(a.fragmentShader)&&a.fragmentShader.indexOf('lampSum(vLampW')<a.fragmentShader.indexOf('#include <opaque_fragment>'),'a model lit by the scene\'s lamps: by its distance and its face\'s turn');
    ok(/float ml_=see_>0\.\?mix\(1\.,menLit\(vMen\),see_\):1\.;sun_=\(see_>0\.\?mix\(1\.,sunSmooth\(vSun\),see_\):1\.\);outgoingLight=outgoingLight\*mix\(shade,amb,sun_\*ml_\)\*\(1\.-\([\d.]+\*mix\([\d.]+,1\.,sun_\)\)\*\(1\.-ml_\)\)\+/.test(b.fragmentShader)&&b.uniforms.amb===U.amb&&b.uniforms.shade===U.shade&&lam.customProgramCacheKey()!==bas.customProgramCacheKey(),'a flat sheet under the hour\'s light and the lamps');
    ok(c.uniforms.lampN===U.lampN&&c.uniforms.light.value===o.light&&/vLamp=lampSum\(/.test(c.vertexShader.replace(/\s/g,''))&&/light,sunLit\(vSun\)\)\+vLamp/.test(c.fragmentShader),'a card lit by the lamp at its foot, and by the hour');
    const shv=m=>{const S={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>\n#include <colorspace_fragment>'};VV.veiled(m,U,false,true).onBeforeCompile(S);return S},lv2=new T3.MeshLambertMaterial(),bv2=new T3.MeshBasicMaterial(),av=shv(lv2),bv=shv(bv2);
    ok(/vLampV=lampSum\(vLampW,inverseTransformDirection\(transformedNormal/.test(av.vertexShader)&&!/lampSum/.test(av.fragmentShader)&&/diffuseColor\.rgb\*vLampV/.test(av.fragmentShader)&&/vLampV=lampSum\(vLampW,vec3\(0\.\),0\.\)/.test(bv.vertexShader)&&/outgoingLight\*mix\(shade,amb,sun_\*ml_\)\*\(1\.-\([\d.]+\*mix\([\d.]+,1\.,sun_\)\)\*\(1\.-ml_\)\)\+diffuseColor\.rgb\*vLampV/.test(bv.fragmentShader)&&lv2.customProgramCacheKey()!==lam.customProgramCacheKey()&&!/vLampV/.test(a.fragmentShader),'the land\'s lamps summed at its corners, not at every px of the screen; a model\'s at every px');
    // land out of your sight (the owner, 2026-12-16: "reduce shadow"): no shadow's map read there, the sun's nor the people's (see_,
    // from the veil's own two reads, at main's top); the sheet under the land reads none anywhere (plain)
    {const R=t.WORLD3D.shade.sight,mk=(m,pl)=>{const S={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'void main() {\n#include <opaque_fragment>\n#include <colorspace_fragment>\n}'};VV.veiled(m,U,false,true,pl).onBeforeCompile(S);return S.fragmentShader},
      b0=new T3.MeshBasicMaterial(),b1=new T3.MeshBasicMaterial(),f0=mk(b0,false),f1=mk(b1,true),see='see_=smoothstep('+R.map(v=>v.toFixed(3)).join()+',(vg_.g-va_.g)*2.)',body=f=>f.slice(f.indexOf('void main() {'));
     ok(R[0]<R[1]&&R[1]<1&&f0.indexOf(see)>f0.indexOf('void main() {')&&f0.indexOf(see)<f0.indexOf('menLit(vMen),see_')&&/\(see_>0\.\?mix\(1\.,sunSmooth\(vSun\),see_\):1\.\)/.test(f0)&&f0.match(/texture2D\(veilA,vVeil\)/g).length===1&&/gl_FragColor\.rgb\*clamp\(\(vg_-va_\)\*2\.,0\.,1\.\)\+va_/.test(f0),
       'land out of your sight: no shadow\'s map read (the veil\'s dim under '+R[0]+' of full light), faded in to '+R[1]+'; the veil read once for both');
     ok(/float ml_=1\.;/.test(f1)&&/mix\(shade,amb,sun_\*ml_\)/.test(f1)&&/sun_=1\.;/.test(f1)&&!/sunSmooth\(|menLit\(/.test(body(f1))&&b0.customProgramCacheKey()!==b1.customProgramCacheKey(),'the sheet under the land reads no shadow at all (a program of its own)');b0.dispose();b1.dispose()}
    // the map's ground, and what lies flat on it in the same pass (the owner, 2026-12-17, of a ground px drawn three times over: "Ok
    // just make sure it does not make a weird behavior"): the flat sheet's picture read where the land's own picture shows that
    // ground, lit as it was (the hour's light by the land's own read of the sun's shadow, the lamps with no face) and laid over
    // the land's colour as shown, before the veil; one walk of the lamps for both sums
    // a fight on the map's ground marks (Marks3D): on a sheet of their own, read last, under its men
    {VV.flatMap={value:null};VV.flatR={value:new T3.Vector4(0,0,1,1)};VV.marks={value:null};VV.markR={value:new T3.Vector4(0,0,0,0)};
     const GV=VV.relief(new T3.MeshLambertMaterial(),null,null,{X:0,Y:0,N:0,w:1,h:1}),GS={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'void main() {\n#include <shadowmap_pars_fragment>\n#include <map_fragment>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n#include <colorspace_fragment>\n}'};GV.onBeforeCompile(GS);
     const f=GS.fragmentShader,v=GS.vertexShader,il=f.indexOf('texture2D(flatMap,'),ih=f.indexOf('else diffuseColor*=vec4(hidden('),io=f.indexOf('linearToOutputTexel(vec4(fo_,1.))'),iv=f.indexOf('clamp((vg_-va_)*2.'),im=f.indexOf('texture2D(marks,mu)');
     ok(/void lampBoth\(/.test(v)&&/lampBoth\(vLampW,inverseTransformDirection\(transformedNormal,viewMatrix\),[\d.]+,la_,lb_\);vLampV=la_;vLampF=lb_;/.test(v)&&!/vLampV=lampSum\(/.test(v)&&!/lampSum\(vLampW/.test(f)&&v.split('for(int i=0;i<LAMPS;i++)').length===3,'the map\'s ground among them: both its sums (on its face, on what lies flat on it) of one walk of the lamps');
     ok(/if\(sh_\.g>\.5\)diffuseColor\.rgb=waterOver\(/.test(f)&&f.split('uniform float waterT').length===2&&f.indexOf('if(wat_>0.)')>f.indexOf('=waterOver(')&&f.indexOf('if(wat_>0.)')<f.indexOf('linearToOutputTexel(vec4(fo_,1.))')&&GS.uniforms.waterT===t.Water3D.u.waterT,'the land\'s own material moves its water: over its colour, then the sky and the sun in it, before the veil');
     ok(VV.relief.length===4&&GV.customProgramCacheKey()==='relief'&&GS.uniforms.flatMap===VV.flatMap&&GS.uniforms.flatR===VV.flatR&&il>0&&ih>il&&/laid_=true;\}\}else diffuseColor/.test(f)&&f.split('texture2D(flatMap,').length===2,
       'what lies flat on the land read by the land\'s own material (no second mesh over it), only where its picture shows that ground');
     ok(io>0&&iv>io&&/fl_\.rgb\*\(mix\(shade,amb,sun_\*ml_\)\*\(1\.-\([\d.]+\*mix\([\d.]+,1\.,sun_\)\)\*\(1\.-ml_\)\)\+vLampF\)/.test(f)&&/gl_FragColor\.rgb=mix\(gl_FragColor\.rgb,linearToOutputTexel\(vec4\(fo_,1\.\)\)\.rgb,fl_\.a\)/.test(f)&&/float see_,sun_=1\.;/.test(f)&&f.includes('shadow=mix(1.,shadow,see_);sun_=shadow;'),
       'lit as a thing the scene\'s own lights do not light (the hour\'s light, the land\'s own read of the sun\'s shadow, the lamps with no face), laid over the land\'s colour as shown, then the veil over both');
     // a fight's own field the same way (the owner, 2026-12-17: "Go"): what lies flat on it (Field3D flatOn's sheet, over its box) read
     // by the ground's own lit material, both colours under the one light of that px, mixed as shown, then the veil; the lists'
     // one mesh reads it only on its sand
     {const L={laidMap:{value:null},laidR:{value:new T3.Vector4(0,0,1,1)}},src=()=>({uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'void main() {\n#include <shadowmap_pars_fragment>\n#include <map_fragment>\n#include <alphatest_fragment>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n#include <colorspace_fragment>\n}'}),
        A=VV.laid(new T3.MeshLambertMaterial(),U,L),Bm=VV.laid(new T3.MeshLambertMaterial(),U,L,true),sa=src(),sb=src();A.onBeforeCompile(sa);Bm.onBeforeCompile(sb);
      const f=sa.fragmentShader,ir=f.indexOf('texture2D(laidMap,'),iw=f.indexOf('diffuseColor.rgb=vec3(1.)'),il=f.indexOf('outgoingLight+=diffuseColor.rgb*lampSum('),io=f.indexOf('lit_=outgoingLight;outgoingLight=lit_*own_;'),ix=f.indexOf('linearToOutputTexel(vec4(lit_*fl_.rgb,1.))'),iv=f.indexOf('clamp((vg_-va_)*2.');
      ok(sa.uniforms.laidMap===L.laidMap&&sa.uniforms.laidR===L.laidR&&iw>f.indexOf('#include <alphatest_fragment>')&&ir>iw&&/own_=diffuseColor\.rgb;diffuseColor\.rgb=vec3\(1\.\);\{vec2 fu=\(vLampW\.xz-laidR\.xy\)\/laidR\.zw;if\(fu\.x>=0\./.test(f)&&f.split('texture2D(laidMap,').length===2,
        'a field\'s ground: what lies flat on it read by its own material, in its sheet\'s box by where the px is (no second plane over it)');
      ok(il>ir&&io>il&&io<f.indexOf('#include <opaque_fragment>')&&ix>f.indexOf('#include <colorspace_fragment>')&&iv>ix&&/if\(fl_\.a>0\.\)gl_FragColor\.rgb=mix\(gl_FragColor\.rgb,linearToOutputTexel\(vec4\(lit_\*fl_\.rgb,1\.\)\)\.rgb,fl_\.a\)/.test(f),
        'both under the one light of that px (the sun, its shadows and the lamps on white, then each colour times it), mixed as they are shown, then the veil over the two');
      ok(!/vLampW\.y</.test(f)&&/if\(vLampW\.y<\.01&&fu\.x>=0\./.test(sb.fragmentShader)&&A.customProgramCacheKey()==='laid'&&Bm.customProgramCacheKey()==='laid-low'&&/V\.laid\(new T\.MeshLambertMaterial\(\{map:null\}\),this\.U,this\.laid\)/.test(t.Field3D+'')&&!/this\.flat\b/.test(t.Field3D+'')&&/F\.U,F\.laid,true\)/.test(t.Arena3D.prototype.make+'')&&/this\.laid\.laidR\.value\.set\(x,y,w,h\)/.test(t.Field3D.prototype.flatOn+''),
        'the lists\' one mesh reads it only where it lies on the ground (its sand, a program of its own); Field3D\'s ground and Arena3D\'s solid made so, the sheet\'s box set each frame');A.dispose();Bm.dispose()}
     ok(GS.uniforms.marks===VV.marks&&GS.uniforms.markR===VV.markR&&im>iv&&/if\(laid_\)\{if\(markR\.z>0\.\)/.test(f),'a fight\'s ground marks: read last, after the light and the veil (as drawn), only where a fight has laid them and the flat sheet lies');GV.dispose();
     const bx=t.Marks3D.box,k={x:100,y:100,w:400,h:300},M=K.marks;
     ok(JSON.stringify(bx(200,220,120,k,M.up))===JSON.stringify({x:200,y:220-M.up,w:120,h:120+M.up})&&JSON.stringify(bx(50,60,120,k,M.up))===JSON.stringify({x:100,y:100,w:70,h:80})&&bx(900,900,120,k,M.up)===null&&M.res===t.WORLD_BATTLE.scale/t.WORLD_BATTLE.sprite,'their sheet: the fight\'s box, up by as far as its ground may lift what is drawn ('+M.up+' px), within the flat sheet\'s; none of it there, none; a texel a px of its men ('+M.res+' a map px)');
     const mk=new t.Marks3D(VV);ok(VV.marks.value===mk.tex&&mk.sync({x:0,y:0,w:9,h:9})===false&&VV.markR.value.z===0&&/const m3=!!g3&&!!B\.world&&World3D\.marks\.on/.test(t.drawBattle+'')&&/if\(!m3\)fieldFlat\(true\)/.test(t.drawBattle+''),'no fight on the map: none laid; with them laid drawBattle lays nothing flat over the picture (they were over the men: "Make unit highlight below characters")');mk.tex.dispose()}
    lam.dispose();bas.dispose();c.dispose();lv2.dispose();bv2.dispose()}
   {const y0=V.yaw;V.yaw=0;const n=V.aim(C,1000,800,(x,y)=>y,1,200,100),nm=n.P(1000,800),na=n.P(1010,800),nb=n.P(1000,810);V.yaw=y0;V.aim(C,1000,800,(x,y)=>y,1,200,100);
    ok(Math.hypot(na[0]-nm[0]-10,na[1]-nm[1])<1e-6&&Math.hypot(nb[0]-nm[0],nb[1]-nm[1]-10*Math.tan(V.pitch))<1e-6&&K.tilt[0]<K.start.pitch&&K.start.pitch<=K.tilt[1],'tilted only, a px of ground a px across and '+Math.tan(V.pitch).toFixed(2)+' deep; at the highest tilt '+Math.tan(K.tilt[1]).toFixed(2)+', at the lowest '+Math.tan(K.tilt[0]).toFixed(2))}
   // (the ground turned a quarter: a px of it as wide as it was deep, as deep as it was wide; before, twice as wide and half as deep)
   {const y0=V.yaw;V.yaw=Math.PI/2;const n=V.aim(C,1000,800,(x,y)=>y,1,200,100),nm=n.P(1000,800),na=n.P(1010,800),nb=n.P(1000,810);V.yaw=y0;V.aim(C,1000,800,(x,y)=>y,1,200,100);
    ok(Math.hypot(na[0]-nm[0],na[1]-nm[1]-10*Math.tan(V.pitch))<1e-6&&Math.hypot(nb[0]-nm[0]+10,nb[1]-nm[1])<1e-6,'turned a quarter, 10 px of ground east and 10 south are as long as each other was ('+[na[1]-nm[1],nb[0]-nm[0]].map(v=>v.toFixed(2))+')')}
   // (the owner, 2026-12-17, of the models as tall at every tilt: "Fix only for 3d models, 2d sprite keep the same": a height
   //  shows cos pitch px a px, as a camera at that tilt sees it; a picture stands taller by as much, so keeps its own px; the
   //  ground as deep as before. WORLD3D.real 0: a px at any tilt, the camera's picture as it was)
   ok(Math.abs(u[0]-m[0])<1e-6&&Math.abs(m[1]-u[1]-10*Math.cos(V.pitch))<1e-6&&Math.abs(V.rise-Math.cos(V.pitch))<1e-12&&Math.abs(V.tall.value*V.rise-1)<1e-12,'a thing 10 high stands straight up, '+(m[1]-u[1]).toFixed(2)+' px at this tilt (cos pitch a px); a picture stands '+V.tall.value.toFixed(3)+' times as tall, its own px kept');
   {const r0=K.real;try{K.real=0;const n=V.aim(C,1000,800,(x,y)=>y,1,200,100),nm=n.P(1000,800),nb=n.P(1000,810),nu=sc(1000,10,800),ng=V.ground(nb[0]-nm[0],nb[1]-nm[1]);
     ok(Math.abs(nm[1]-nu[1]-10)<1e-6&&V.tall.value===1&&Math.hypot(nb[0]-b[0],nb[1]-b[1])<1e-6&&Math.hypot(ng.x,ng.y-10)<1e-6,'WORLD3D.real 0: a height a px at any tilt and the pictures as they are; the ground is where it is either way ('+nb.map(v=>v.toFixed(2))+')')}
    finally{K.real=r0;V.aim(C,1000,800,(x,y)=>y,1,200,100)}}
   {const f=[0,1.5,1.7,Math.PI,-2,-1.5].map(y=>{V.yaw=y;V.aim(C,1000,800,(x,y)=>y,1,200,100);return V.flip.value});V.yaw=.35;V.aim(C,1000,800,(x,y)=>y,1,200,100);
    ok(f.join()==='1,1,-1,-1,-1,1'&&V.flip.value===1,'seen from the north side the cards are mirrored about their feet (a man walking east faces the way he goes): '+f)}
   const r=new T3.Raycaster(),q=new T3.Vector3();r.setFromCamera(new T3.Vector2(.3,-.2),C);r.ray.intersectPlane(new T3.Plane(new T3.Vector3(0,1,0),0),q);const back=o.P(q.x,q.z);
   ok(Math.abs(back[0]-130)<1e-6&&Math.abs(back[1]-60)<1e-6,'the ground under a point of the screen found again ('+back.map(v=>v.toFixed(2))+')');
   V.yaw=0;V.pitch=K.pitch;V.aim(C,1000,800,(x,y)=>y,1,200,100);
   ok([[1000,0,800],[1030,0,790],[960,25,840],[1000,12,800]].every(([X,h,Y])=>{const q=sc(X,h,Y);return Math.abs(q[0]-(100+X-1000))<1e-6&&Math.abs(q[1]-(50+Y-800-h*V.rise))<1e-6}),'north at the own pitch: the ground where the 2D map draws it, a point (x, up, z) at (x, z - up cos pitch)');
   {const r0=K.real,W=t.World3D,v0=W.V;try{W.V=V;const sq=W.square(),hi=W.high(20);K.real=0;V.aim(C,1000,800,(x,y)=>y,1,200,100);
     ok(!sq&&Math.abs(hi-20*Math.cos(K.pitch))<1e-9&&W.square()&&W.high(20)===20&&[[960,25,840],[1000,12,800]].every(([X,h,Y])=>{const q=sc(X,h,Y);return Math.abs(q[0]-(100+X-1000))<1e-6&&Math.abs(q[1]-(50+Y-800-h))<1e-6}),'WORLD3D.real 0: there a point (x, up, z) at (x, z - up), the 2D map\'s picture (square); else not square, and what a picture draws on a model 20 high it draws '+hi.toFixed(2)+' px up (high)')}
    finally{K.real=r0;W.V=v0;V.aim(C,1000,800,(x,y)=>y,1,200,100)}}
   {const site=t.Worksite3D,view={scene:new T3.Scene(),tex:im=>new T3.CanvasTexture(im),veiled:m=>m};
    const l={id:11,k:'house',n:2,seed:31,st:'building'},town={work:{k:'house',lot:11,start:t.G.day,done:t.G.day+1},races:['human']};
    const now=t.G.day+t.Clock.frac;
    const stages=[0,.24,.41,.66,.95,1].map(p=>{
      town.work.start=now-p;town.work.done=now+1-p;return site.stage(town,l)
    });
    ok(stages.join()==='1,2,3,4,5,5'&&site.stage(town,{...l,id:12,st:'built'})===0,'only the ordered house rises in five stages and stays unfinished until the project ends');
    ok(site.stage(town,{...l,st:'ruined'})===-1&&site.stage({work:{k:'wall'}},{k:'centre',st:'built'})==='upgrade','a burnt house stays ruined and a wall upgrade keeps the hall standing');
    const m=t.PX.buildingModel({type:'cottage',culture:'vale',people:'human',seed:l.seed,detail:2,yaw:2});
    const before=JSON.stringify(m.px.F.map(f=>f.P)),make=(stage,n=32)=>site.building(view,m,0,0,n,undefined,stage);
    const start=make(1),mid=make(3),finish=make(5),done=make(0),ruin=make(-1),street=make(-1,64);
    const height=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.max.y};
    ok(height(start)<height(mid)&&height(mid)<height(finish)&&[start,mid,finish].every(o=>o.userData.deck&&o.castShadow)&&!done.userData.deck,'foundations, walls and roof rise together with the scaffold, which comes down on completion');
    ok([start,mid,finish,ruin].every(o=>!o.userData.wins.length&&!o.material.emissiveMap)&&done.userData.wins.length,'the intact cottage alone has lit windows');
    const positions=o=>o.geometry.attributes.position.array;
    ok(height(ruin)<height(done)*.65&&!ruin.userData.deck&&positions(ruin).every((v,i)=>Number.isFinite(v)&&v*2===positions(street)[i]),'the same seeded ruins stand at twice the scale');
    ok(before===JSON.stringify(m.px.F.map(f=>f.P)),'the cached building plan is unchanged after damage and construction');
    const lots=new t.Lots3D(view),crew=[];lots.lots.set(l,{mesh:mid});mid.position.y=7;
    const deck=mid.userData.deck;
    ok(lots.crew(crew,{x:0,y:0},town,l)&&crew.length===2&&crew[0].lift===7+deck.high&&crew[0].y===mid.position.z+deck.front&&crew[1].lift===7,'the builder stands on the raised deck and the carrier stays on the ground');
    const farm=t.PX.clusterModel({kind:'farmstead',culture:'vale',people:'human',seed:31,detail:2});
    const upgrade=site.building(view,farm,0,0,64,undefined,'upgrade');
    ok(upgrade.userData.deck&&upgrade.userData.rails?.length&&upgrade.userData.wins.length,'an estate under improvement keeps its yard, fences and window lights');
    for(const o of [start,mid,finish,done,ruin,street,upgrade])t.dropMesh(o)
   }
   {const view={scene:new T3.Scene(),veilU:{},veiled:m=>m,tex:()=>null},batch=new t.Market3D(view);
    batch.begin();
    for(const kind of ['woodpile','stump','haystack','stook'])batch.place(kind,7,0,8,8);
    batch.end();
    ok(batch.groups.size===4&&[...batch.groups.values()].every(g=>g.mesh.count===1&&Number.isFinite(g.mesh.boundingSphere.radius)&&g.mesh.castShadow),
      'rural props are bounded, shadow-casting instances');
    const f=batch.fences,lift=(x,z)=>x*.25;
    batch.begin();f.run(0,0,8,0,1,lift);f.run(8,0,8,8,1,lift);batch.end();
    const posts=batch.groups.get('post:0'),rails=batch.groups.get('rail:0'),a=rails.mesh.instanceMatrix.array;
    ok(posts.n===3&&rails.n===4&&a[0]===8&&a[1]===2&&a[34]===8,'a fence follows the slope and shares its corner post');
    const inn=t.PX.buildingModel({type:'tavern',culture:'vale',people:'human',detail:2,yaw:2,seed:1});
    const mesh=t.Market3D.building(view,inn,0,0,64),runs=mesh.userData.rails;
    ok(runs.length===3&&runs[0][0]===runs[0][2]&&runs[0][3]<runs[1][1],'the rotated tavern yard keeps a gap at the entrance');
    const pic=t.dressPic({kind:'garden',w:1,h:1,dry:true},()=>.5,0);
    ok(pic.fence?.length===4&&t.PX.worldCropThingFine('stook',1).bundle==='stook'&&t.PX.worldCropThingFine('haystack',0).bundle==='haystack',
      'garden and field pictures supply the fence bounds and straw models');
    batch.begin();batch.end();
    ok(!posts.mesh.visible&&!rails.mesh.visible,'fence batches clear with the yard')}
   {const view={scene:new T3.Scene(),veilU:{},veiled:m=>m},market=new t.Market3D(view);
    market.begin();
    const lot={type:'stall',seed:1,yaw:2};
    market.lot(lot,12,30,16,()=>4);market.lot(lot,32,50,32,()=>6);
    for(const kind of ['cart','barrels','crates','signpost','board','sack'])market.place(kind,10,3,7,4);
    market.end();
    const groups=[...market.groups.values()],stall=groups[0].mesh,a=stall.instanceMatrix.array;
    ok(stall.count===2&&a[8]===-1&&a[24]===-2&&a[13]===4&&a[29]===6,'street stalls share a model, turn to face west and double in town');
    ok(groups.every(g=>Number.isFinite(g.mesh.boundingSphere.radius)&&g.mesh.isInstancedMesh&&g.mesh.castShadow),'market props have bounded geometry and cast shadows');
    const model=new t.MarketModel3D(0);model.cart();const cart=model.geometry();cart.computeBoundingBox();
    ok(cart.boundingBox.min.y>=-.001&&cart.boundingBox.max.x<8&&cart.boundingBox.min.x>-8,'a loaded cart sits on its wheels inside one market lot');
    market.begin();market.end();
    ok(groups.every(g=>!g.mesh.visible),'leaving the market clears every prop');
    const P={w:1,h:1,s:1,kind:'goods'},pic=t.dressPic(P,()=>.25,0);
    ok(pic.goods.length===3&&t.standCells(pic.up,4).length===0&&t.standCells(pic,4).length>0,'shop goods stay in the 2D picture and leave no duplicate cards behind');
    const cluster=t.PX.clusterModel({kind:'townhall',people:'human',culture:'vale',detail:2,yaw:2,seed:5});
    const built=t.Market3D.building({...view,tex:()=>null},cluster,0,0,64),yard=built.userData.market;
    const wagon=yard.find(p=>p.type==='cart');
    ok(yard.length===5&&wagon.yaw===2&&wagon.x===-14&&wagon.z===0&&wagon.k===1,'a turned town hall keeps the plan scale and places its five market pieces separately');
    const hall=new T3.Mesh(new T3.BoxGeometry(64,26,42));
    market.begin();const none=market.hall(hall,3,1,()=>2,false);market.end();
    ok(none===null&&![...market.groups].some(([key,g])=>g.n&&key.startsWith('board:')),'a hall without jobs has no notice board');
    market.begin();const bd=market.hall(hall,3,1,()=>2,true);market.end();
    const bg=[...market.groups].find(([key,g])=>key.startsWith('board:')&&g.n),ba=bg&&bg[1].mesh.instanceMatrix.array;
    ok(bg&&ba[14]>21,'the jobs board stands in front of the hall');
    // (where it stands, told for its badge on the map: world/holdspots.js through Lots3D.boards and World3D.boardAt)
    ok(bd&&bg&&Math.abs(bd.x-ba[12])<1e-6&&Math.abs(bd.y-ba[14])<1e-6,'the hall tells where its board stands ('+(bd&&bd.x.toFixed(1)+','+bd.y.toFixed(1))+')');
    {const keep={lots:W.lots,state:W.state},town={};
     try{W.lots={boards:new Map([[town,bd]])};W.state='ready';ok(W.live()&&W.boardAt(town)===bd&&W.boardAt({})===null,'the view gives a holding\'s board as last stood, none for a holding without one');
      W.state='off';ok(W.boardAt(town)===null,'none while the 3D view is off')}finally{W.lots=keep.lots;W.state=keep.state}}}
   {const H=t.Harbor3D,view={scene:new T3.Scene(),veiled:m=>m},port=new H(view);
    const s={seed:4,x:168,y:168,dir:1,path:[11*t.MW+10,12*t.MW+11],i:0,state:'out'};
    const start=H.heading(s),last=H.heading({...s,i:2});
    ok(Math.abs(start+Math.PI/2)<1e-6&&Math.abs(last+Math.PI/4)<1e-6,'a boat heads down its route and keeps the last diagonal heading while fishing');
    const count=name=>[...port.groups].filter(([k])=>k.startsWith(name+':')).reduce((n,[,g])=>n+g.n,0);
    port.begin([],0);port.boat(s,start,false);port.boat({...s,big:true,col:'#357aba'},0,false);port.end();
    const boat=port.groups.get('hull:1:0:0').mesh;
    ok(count('wake')===2&&count('rig')===1&&count('hull')===2&&count('net')===0,'fishing and trade ships have separate hulls and leave wakes while sailing');
    port.begin([],1);port.boat({...s,state:'fish'},last,false);port.end();
    ok(count('wake')===0&&count('net')===1&&boat===port.groups.get('hull:1:0:0').mesh,'anchoring swaps the wake for fishing floats without rebuilding the hull');
    const town=t.TOWNS.find(q=>t.dockOf(q)&&t.estateBoats(q,t.bldLv(q,'port')).length);
    const p=t.pierOf(town),lv=t.bldLv(town,'port'),boats=t.estateBoats(town,lv);
    port.begin([town],2);const d=port.decks[0];
    port.moored(boats[0],d.y);port.end();
    ok(count(t.isHarbour(town)?'quay':'pier')===1&&count('rope')>=2&&d.len===10+6*lv&&// (a city's or a town's is a stone quay: tests/harbours.js)
      port.stand(p.x+d.dx*8,p.y+d.dz*8,0,-3)===d.y&&port.stand(p.x-d.dz*9,p.y+d.dx*9,0,-3)===-3,
      'a real port has its own pier, attached moorings and a raised deck only over its planks');
    const models=[...port.groups.values()];
    ok(models.every(g=>g.geo.attributes.position.array.every(Number.isFinite)&&g.mesh.instanceMatrix.array.every(Number.isFinite)),
      'hulls, sails, mooring lines, fishing gear and port piles have finite geometry and transforms');
    port.begin([],3);port.end();
    ok(models.every(g=>!g.mesh.visible),'leaving a port clears every instance');
    for(const g of models){g.geo.dispose();g.mesh.dispose()}port.solid.dispose()}
   {const view={scene:new T3.Scene(),veilU:{veilR:{value:1}},veiled:m=>m,tex:()=>new T3.Texture(),tall:{value:1},flip:{value:1}},fire=new t.Fire3D(view);
    ok(fire.glow.uniforms.veilR===view.veilU.veilR,'world fire shares the map veil by default');
    const model=t.PX.buildingModel({type:'cottage',culture:'vale',people:'human',seed:1,detail:2});
    const p=t.Fire3D.mount(model,32,1);
    ok(p&&[p.x,p.y,p.z,p.angle].every(Number.isFinite)&&p.y>0,'a cottage has a lantern mount above the doorstep');
    fire.begin(1);fire.lamp(5,17,2,1,0,1,true);fire.lamp(p.x,p.y,p.z,p.k,p.angle,1);
    fire.pit(0,0,0,2);fire.add('brazier',10,0,0);
    fire.burn(0,1,0,42,1);fire.burn(10,5,0,13,1,.68);fire.end();
    const mesh=k=>fire.groups.get(k).mesh,flames=mesh('flame'),C=t.FlameCards3D,S=C.sheet();
    ok(mesh('post').instanceMatrix.array[13]===4&&mesh('glass').count===2&&mesh('bracket').count===1,'street and door lanterns share glass and stand on their supports');
    ok(flames.count===2&&[...fire.groups.values()].every(g=>g.mesh.isInstancedMesh&&Number.isFinite(g.mesh.boundingSphere.radius)),'camp and brazier flames share a finite batch across buffer growth');
    // (the owner, 2026-12-20: "redesign the fire effect to be more realistic": a flame is the 2D view's own picture on one card,
    //  its frame and the wind's lean read from the sheet, kept once)
    const L=t.FLAMES.wind.lean;ok(C.sheet()===S&&S.cols===t.FLAMES.frames&&S.rows===2*L+1&&S.c.width>0&&flames.material.uniforms.map&&flames.material.depthWrite===false,'a flame is a card from one kept sheet of the 2D flame ('+S.cols+' frames, '+S.rows+' leans)');
    fire.begin(2);fire.burn(0,1,0,42,1);fire.end();const col=flames.instanceColor.array;
    ok(mesh('flame')===flames&&flames.count===1&&col[0]===t.fireFrameAt(2,42)&&col[1]===t.fireLean()+L,'its frame by the clock and its id, its lean by the wind, in its existing buffer');
    fire.begin(3);fire.burn(0,1,0,42,0);fire.end();
    ok(!flames.visible&&mesh('smoke').visible&&!mesh('glass').visible,'a banked fire has smoke without flames or stale lanterns');
    fire.begin(4);fire.end();
    ok(view.scene.children.every(m=>!m.visible),'packing camp clears the final embers')}
   {const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),veiled:m=>m},trees=new t.Trees3D(view),plants=new t.Plants3D(view);
    const wind=view.wind,W=t.Wind,K=t.WIND,hold=W.hold,on=K.on,prev={...W.now};
    try{
      K.on=true;W.hold={s:0,d:1};
      ok(!wind.update(0,0,9).length(),'calm air leaves all 3D foliage still');
      W.hold.s=(K.calm+K.tree.from)/2;
      const air=wind.update(0,0,9);
      ok(air.z>0&&air.w===0,'a light breeze stirs stems before branches');
      W.hold={s:1,d:-1};wind.update(0,0,10);
      ok(air.x===10&&air.y===-1&&air.z===1&&air.w===1,'a westward gale reaches full bend');
      W.hold=null;wind.update(0,0,10,'rain');
      ok(W.now.b===K.kinds.rain&&air.y===-1,'an outdoor battle follows its own rainfall');
      K.on=false;wind.update(0,0,11);
      ok(!air.length(),'switching wind off clears the last gust');
      trees.add({sp:'oak',v:1},4,5,0,20);trees.end();
      plants.place({kind:'flowers',plant:{v:0},x:8,y:9},0,2,false);plants.end();
      const oak=trees.groups.get('oak').mesh,flowers=plants.groups.get('flowers').mesh;
      const anchored=(m,channel)=>{
        const a=m.geometry.attributes,f=a.flex;
        return f.count===a.position.count&&f.array.some((v,i)=>i%2===channel&&v>0)&&
          f.array.every((v,i)=>Number.isFinite(v)&&v>=0&&(!v||a.position.getY(i>>1)>0&&i%2===channel))
      };
      ok(anchored(oak,1)&&anchored(flowers,0),'flex is baked into the models and roots stay fixed');
      const same=(m,bend=t.Wind3D.bend)=>{
        const s={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:''};
        m.onBeforeCompile(s);
        return s.uniforms.foliageWind===wind.air&&s.vertexShader.includes(bend)
      },steady=t.Wind3D.bend.replace(t.Wind3D.gust,'.5');
      ok([oak.material,flowers.material].every(m=>same(m))&&oak.customDepthMaterial===wind.depth&&flowers.customDepthMaterial===wind.depth,
        'leaves and their shadow pass share one wind sample');
      ok(same(wind.depth,steady)&&!same(wind.depth)&&steady!==t.Wind3D.bend&&wind.depth.customProgramCacheKey()!==oak.material.customProgramCacheKey(),
        'the shadow pass bends by the steady wind, not its gusts (the sun map is kept a second: a gust froze in it, then jumped)');
      const matrix=oak.instanceMatrix.version;
      W.hold={s:1,d:1};K.on=true;wind.update(0,0,20);
      ok(air.x===20&&oak.instanceMatrix.version===matrix&&!wind.still().length(),'wind advances without moving instances and stops indoors')
    }finally{W.hold=hold;K.on=on;Object.assign(W.now,prev)}
   }
   {const types=new Set(Object.values(t.WORLD_FLORA.trees).flatMap(m=>Object.values(m).flatMap(Object.keys)));
    const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),veiled:m=>m},trees=new t.Trees3D(view);
    for(const sp of types)for(const snow of [false,true])trees.add({sp,snow,v:0},4,7,2,16);
    trees.end();
    // (the owner, 2026-12-24: "make tree more realistic": sprays of leaves over a crown's dark masses, cut out, so some 200 to 450
    //  triangles where three smooth lumps took up to 160; zoomed out at most 250)
    const far=new t.Trees3D(view);for(const sp of types)far.add({sp,v:0},4,7,2,16,1,true);far.end();
    const tris=q=>Math.max(...[...q.groups.values()].map(g=>g.geo.index.count/3));
    ok(trees.groups.size===2*types.size&&[...trees.groups.values()].every(({geo,mesh})=>
      mesh.isInstancedMesh&&!mesh.material.transparent&&mesh.material.alphaTest>0&&geo.attributes.position.array.every(Number.isFinite))&&tris(trees)<=460&&tris(far)<=250,
      'all '+types.size+' tree species have solid models of leaves in both climates (at most '+tris(trees)+' triangles, '+tris(far)+' zoomed out)');
    // (and "blend with biomes": a tree takes a little of its ground's hue, its foot the ground's colour; a snowy one stays white)
    {const q=new t.Trees3D(view),sand=new T3.Color(.6,.4,.15),moss=new T3.Color(.15,.4,.2);
     for(const land of [sand,moss])q.add({sp:'oak',v:0},4,7,2,16,1,false,land);
     for(let i=0;i<9;i++)q.add({sp:'fir',v:0,snow:true},4+5*i,7,2,16,1,false,new T3.Color(.6,.6,.6));q.end();
     const oaks=q.groups.get('oak'),k=oaks.mesh.instanceColor,so=oaks.geo.attributes.soil,w=q.groups.get('fir*').mesh.instanceColor,ratio=(c,i)=>c.getX(i)/c.getZ(i);
     ok(ratio(k,0)>ratio(k,1)*1.1&&Math.abs(so.getX(0)-.6)<1e-6&&Math.abs(so.getY(1)-.4)<1e-6&&Array.from({length:9},(_,i)=>ratio(w,i)).every(v=>Math.abs(v-1)<.08),
       'a tree leans to its ground\'s hue and stands in its colour, snow stays white')}
    // (a building's own trees, the same as the forest's: "Check tree house")
    {const PX=t.PX,m=PX.buildingModel({type:'treehouse',culture:'sylvan',people:'elf',seed:1,detail:2}),F=m.px.F,[own,ts]=t.Crowns3D.part(F),
      hall=PX.buildingModel({type:'church',culture:'sylvan',people:'elf',seed:1,detail:2}),at=P=>[P[0],P[2],P[1]],mesh=t.Crowns3D.mesh(view,{},ts,[],at,false);
     ok(ts.length>0&&own.length<F.length&&!own.some(f=>f.mat==='canopy')&&mesh.isInstancedMesh&&mesh.geometry.index.count>600&&!t.Crowns3D.part(hall.px.F)[0].some(f=>f.sm?.k==='crown'),
       'a tree house stands in the forest\'s own trees ('+ts.length+'), none of the picture\'s flat crown left')
    }
    const oak={sp:'oak',v:0},group=trees.groups.get('oak'),first=group.mesh.instanceMatrix.array.slice(0,16);
    const crown=new t.TreeModel3D('oak',false),start=crown.pos.length/3;
    crown.crown(0,0,0,1,1,3,5);
    const {normal,uv,position}=crown.geometry().attributes;
    ok(position.count-start===12&&normal.getY(start)<0&&normal.getY(start+1)>0&&
      uv.array.slice(start*2).every((v,i)=>i%2?v>0&&v<.25:v>.25&&v<.5),
      'leaf clusters share vertices, shade from base to tip and stay inside the foliage tile');
    trees.begin();
    for(let i=0;i<21;i++)trees.add(oak,i+4,7,2,16,i?.5:1);
    trees.end();
    const m=group.mesh,a=m.instanceMatrix.array,c=m.instanceColor.array;
    ok(m.count===21&&first.every((v,i)=>v===a[i])&&a[13]===2&&a[14]===7&&c[0]!==c[3]&&group.geo.attributes.cover.getX(20)===.5,
      'forest batches grow without changing placement, tint or cover');
    trees.begin();trees.end();
    ok(!m.visible&&m.count===0&&t.PX.battleTree('frost','fir',1).tree.snow&&t.PX.worldCropThingFine('fruit',1).tree.sp==='apple',
      'empty tree batches hide and town and orchard trees keep their types')}
   {const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),veiled:m=>m},ground=new t.Ground3D(view);
    const props=['bush','bush','bush','bush','fern','agave','agave','flowers','flowers'].map((kind,i)=>({
      kind,x:10+i*3,y:12,plant:{v:i,pal:'oak',snow:i===3},s:t.mkcv(4,4)}));
    props[5].plant.v=0;
    const box={x:0,y:0,w:48,h:24},fog=t.CHEAT.noFog;
    ground.planes.set(1,{seen:true,rec:{fr:2},forest:props});
    try{
      t.CHEAT.noFog=true;ground.forest(box,false);
      const groups=ground.plants.groups,active=()=>[...groups.values()].filter(g=>g.n);
      const triangles=()=>active().reduce((sum,g)=>sum+g.n*g.geo.index.count/3,0);
      const near=triangles(),berry=groups.get('berry').mesh,flowers=groups.get('flowers').mesh;
      ok(active().length===8&&active().every(g=>g.mesh.isInstancedMesh&&g.geo.index.count<=360&&Number.isFinite(g.mesh.boundingSphere.radius))&&
        berry.castShadow&&!flowers.castShadow&&flowers.count===2&&flowers.instanceColor.getX(0)!==flowers.instanceColor.getX(1),
        'bushes, snow caps, ferns, agaves and flowers share bounded shapes and vary by seed');
      ok(!ground.props({props},2,0,0,48,24),'3D plants leave no duplicate upright pictures');
      ground.forest(box,true);
      const far=triangles(),bush=groups.get('bush:far').mesh;
      ok(!berry.visible&&bush.count===3&&bush.instanceMatrix.array[28]===13&&active().every(g=>!g.mesh.castShadow)&&far<near/3,
        'zoomed out plants retain positions and reduce triangles from '+near+' to '+far);
      ground.forest({x:60,y:0,w:16,h:16},true);
      ok(!active().length&&!bush.visible,'plants leave the draw batches off screen');
      ground.forest(box,false);
      ok(berry.visible&&triangles()===near&&groups.get('berry').mesh===berry,'zooming back reuses the detailed plant buffers')
    }finally{t.CHEAT.noFog=fog}
   }
   // the small things on land out of your sight, and the map zoomed out (WORLD3D.brush; the owner, 2026-12-16: "use simpler low
   // poly", "remove objects from far away and only redraw when camera is near")
   {const N=t.WORLD3D.brush,Z=t.MAPZOOM,G3=t.Ground3D,view={scene:new T3.Scene(),tex:()=>new T3.Texture(),veiled:m=>m},A=t.seenArr(),
      keep={fog:t.CHEAT.noFog,seen:t.VIEW_SEEN.on,at:t.ARMY_SIGHT.at,near:Z.near,on:N.on,was:A.slice(0,4)},plant=(kind,x,y)=>({kind,x,y,plant:{v:1,pal:'oak',snow:false},s:t.mkcv(4,4)});
    try{
      Z.near=6;ok(N.on&&G3.near(6,130,254)===Infinity&&G3.near(8,130,254)===Infinity&&Math.abs(G3.near(4,195,381)-Math.hypot(195,381)/2*4/6*N.k)<1e-9,
        'at the closest zoom all the view\'s small things; zoomed out, those within what that zoom shows from the camera\'s middle to a corner ('+G3.near(4,195,381).toFixed(0)+' of '+(Math.hypot(195,381)/2).toFixed(0)+' px)');
      const g1=new G3(view);g1.planes.set(1,{seen:true,rec:{fr:2},forest:[plant('fern',10,12),plant('fern',26,12),plant('flowers',34,12)]});
      t.CHEAT.noFog=false;t.VIEW_SEEN.on=true;A.fill(1,0,4);t.ARMY_SIGHT.at=()=>({x0:0,y0:0,x1:20,y1:24,rm:20,sees:x=>x<20});Z.near=0;
      const n=k=>{const g=g1.plants.groups.get(k);return g?g.n:0},box={x:0,y:0,w:48,h:24};g1.forest(box,false);
      const out=[n('fern'),n('fern:far'),n('flowers'),n('flowers:far')].join();N.on=false;g1.treeView=null;g1.forest(box,false);
      ok(out==='1,1,0,1'&&[n('fern'),n('fern:far'),n('flowers'),n('flowers:far')].join()==='2,0,1,0','out of your sight a plant is its simpler model ('+out+'); switched off (brush.on), all as they were');
      N.on=true;t.CHEAT.noFog=true;Z.near=t.VS+1;
      const R=G3.near(),m=t.MapCam.mid,g2=new G3(view),b2={x:m.x-8,y:m.y-8,w:R+24,h:16};g2.planes.set(1,{seen:true,rec:{fr:2},forest:[0,R-N.soft/2,R+4].map(d=>plant('fern',m.x+d,m.y))});
      const read=()=>{g2.treeView=null;g2.forest(b2,false);const F=g2.plants.groups.get('fern'),a=F.mesh.instanceMatrix.array,len=k=>Math.hypot(a[k*16],a[k*16+1],a[k*16+2]);return [F.n,len(0),len(1)]},zo=read();
      Z.near=0;const all=read();
      ok(R>N.soft&&R<Infinity&&zo[0]===2&&all[0]===3&&Math.abs(zo[1]-all[1])<1e-6&&Math.abs(zo[2]/all[2]-.5)<1e-6,
        'the map zoomed out: a plant past '+R.toFixed(0)+' px of the camera\'s middle not drawn, one '+N.soft/2+' px inside it at half its size, one at the middle whole; all three at the closest zoom')
    }finally{t.CHEAT.noFog=keep.fog;t.VIEW_SEEN.on=keep.seen;t.ARMY_SIGHT.at=keep.at;Z.near=keep.near;N.on=keep.on;A.set(keep.was,0)}
   }
   // the water's own byte beside the lift's (gfx/water3d.js; the owner, 2026-12-22, of moving water: "Ok go for it")
   {const G=t.Ground3D,Wt=t.Water3D,N0=t.CHUNK,sh=new Uint8Array([0,255,27,9,31,249]),R0={cy:0,cv:{height:2},dep:[0,0,0,3e4,-1,1],shd:[7,0,3,9,9,300],wet:[1,1,1,1,1,1],ice:[0,0,1,0,0,0]},
      d=Wt.mix(sh,R0,null,0,3,2,0,2),four=Wt.mix(sh,R0,null,0,3,2,0,4),rg=G.heights(d,3,2,true),rgba=G.heights(four,3,2,false),fill=G.fill(new Uint8Array(24),3,2);
    ok(sh.every((v,i)=>d[i*2]===v&&four[i*4]===v)&&rg.format===T3.RGFormat&&rg.unpackAlignment===1&&rg.magFilter===T3.NearestFilter&&rgba.format===T3.RGBAFormat&&
      fill.colorSpace===T3.SRGBColorSpace&&fill.minFilter===T3.LinearFilter,'the land\'s lift a byte a px as it was, on WebGL 2 and on WebGL 1, and filtered colour fill');
    ok(d[1]===7&&d[3]===1&&d[5]===0&&d[7]===9&&d[9]===0&&d[11]===(300&255)&&d.every((v,i)=>i%2===0||four[(i>>1)*4+1]===v),'beside it how far each px of water lies from its bank: at least 1 for water, none for ice nor where no ground shows');
    const o2=Wt.mix(new Uint8Array(6),{...R0,cy:1,dep:[N0,N0,N0,N0+1,N0+1,N0+1]},R0,N0,3,1,1,2);ok(o2[1]===9&&o2[3]===0&&o2[5]===(300&255)&&o2[7]===7&&o2[9]===1&&o2[11]===0,'the rows of the chunk north of it over its own, each by its own water');
    const was=K.water.on,on=()=>{Wt.tick(1500);return Wt.u.waterOn.value};try{K.water.on=true;ok(on()===1&&Wt.u.waterT.value>0,'it moves by one clock all the land shares');K.water.on=false;ok(on()===0,'off by its number, and it is the picture\'s own water again')}finally{K.water.on=was}
    rg.dispose();rgba.dispose();fill.dispose()
   }
   {const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),veiled:m=>m},ground=new t.Ground3D(view),fog=t.CHEAT.noFog,Z=t.MAPZOOM,near=Z.near;
    const forest=['oak','spruce','dead'].map((sp,i)=>({tree:{sp,v:1},x:6+i,y:7,ay:20})),box={x:0,y:0,w:24,h:24};
    const box0={X:0,Y:0,w:24,h:24};ground.planes.set(1,{seen:true,rec:{fr:1},forest,R:box0,fill:t.Ground3D.fill(new Uint8Array([90,120,60,255]),1,1)});
    try{
      t.CHEAT.noFog=true;Z.near=t.VS;ground.forest(box,true);
      const groups=ground.trees.groups,nearby=[...groups.values()];
      Z.near=t.VS+1;ground.forest(box,true);
      const smaller=forest.every(({tree:{sp}})=>{
        const m=groups.get(sp).mesh,f=groups.get(sp+':far').mesh;
        return !m.visible&&f.visible&&f.customDepthMaterial===m.customDepthMaterial&&f.geometry.index.count<m.geometry.index.count&&
          f.instanceMatrix.array.slice(0,16).join()===m.instanceMatrix.array.slice(0,16).join()
      });
      Z.near=t.VS;ground.forest(box,true);
      ok(smaller&&nearby.length===3&&nearby.every(g=>g.mesh.visible),'far trees keep their transforms and wind shadows, with full detail restored up close')
    }finally{t.CHEAT.noFog=fog;Z.near=near}
   }
   {const view={scene:new T3.Scene()},walls=new t.Walls3D(view),band={},R={},geo=new T3.BoxGeometry(),mat=new T3.MeshBasicMaterial();
    const piece=(x,up,band)=>({x,y:24,up,mod:{R,band,dx:4,dy:6}}),A=[piece(12,3,band),piece(14,5,band),piece(60,2)],ring=walls.make(A);
    walls.mod=()=>({geo,mat});walls.rings.set(1,ring);
    const draw=seen=>{walls.laid.clear();walls.place(ring,q=>seen.includes(q))};
    draw([A[0]]);const hidden=!view.scene.children.length&&!walls.laid.size;
    draw([A[2]]);const m=view.scene.children[0],v=m.instanceMatrix.version,at=m.instanceMatrix.array;
    const single=m.count===1&&at[0]===1&&at[12]===58&&at[14]===21;
    draw([A[0],A[2]]);const stable=v===m.instanceMatrix.version&&walls.laid.size===1;
    draw(A);const revealed=m.count===2&&walls.laid.size===3&&at[12]===10&&at[13]===4&&at[28]===58&&m.boundingSphere.radius>20;
    A[1].up=11;draw(A);const raised=at[13]===7;
    draw([]);const empty=!m.visible&&!m.count;draw([A[2]]);
    ok(hidden&&single&&stable&&revealed&&raised&&empty&&m.visible&&m.count===1&&at[12]===58&&m.boundingSphere.radius<2,
      'undiscovered walls allocate no mesh, whole corners appear together, stable positions skip uploads and terrain lifts refresh bounds');
    walls.drop(1);geo.dispose();mat.dispose()
   }
   {const A=t.WorldArt,S=t.seenArr(),keep={view:A.view,chunks:A.chunks,live:A.liveOk,seen:t.VIEW_SEEN.on,fog:t.CHEAT.noFog,tiles:S.slice()};
    const C=t.CHUNK,k=A.cols+1,north=1,other=k+1,ground=new t.Ground3D({}),built=[];
    ground.build=(rec,nrec)=>{built.push(rec);return {rec,nrec,solids:[]}};
    ground.drop=i=>ground.planes.delete(i);
    try{
      A.liveOk=true;t.VIEW_SEEN.on=true;t.CHEAT.noFog=false;S.fill(0);
      A.view=new Set([k,other,north]);A.chunks=new Map([...A.view].map(i=>[i,{key:i}]));
      const mark=(x,y)=>S[Math.floor(y/t.TILE)*t.MW+Math.floor(x/t.TILE)]=1;
      ground.sync();const hidden=!built.length;
      mark(1.5*C,1.5*C);ground.sync();ground.sync();
      ok(hidden&&built.length===1&&built[0].key===k,'unexplored neighbours allocate no meshes and a discovered centre reuses its terrain');
      mark(2*C-1,1.5*C);mark(1.5*C,.5*C);ground.sync();
      const edge=built.length===2&&built[1].key===other;
      ground.sync();
      ok(edge&&built.length===3&&built[2].key===north,'the fog margin includes the adjacent mesh, with one new chunk per frame until all are ready');
      A.chunks.set(north,{key:north});ground.sync();
      const fresh=ground.planes.get(k).nrec===A.chunks.get(north);
      ground.sync();A.view=new Set([other]);ground.sync();
      ok(fresh&&built.length===5&&ground.planes.get(other).seen&&!ground.planes.get(k).seen,'a new north strip refreshes the seam and a jump hides old terrain');
      // (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?") one mesh job a live frame, an edge made
      // again among them; none for a neighbour the painter only let go
      const g2=new t.Ground3D({}),made=[],edged=[],q=k-1,n=q-A.cols,rec=i=>({key:i});
      g2.build=(r,nr)=>{made.push(r.key);return {rec:r,nrec:nr,solids:[]}};g2.drop=i=>g2.planes.delete(i);g2.edge=p=>edged.push(p.rec.key);
      t.CHEAT.noFog=true;A.view=new Set([q,k]);A.chunks=new Map([q,k,n].map(i=>[i,rec(i)]));
      g2.sync();g2.sync();const both=made.join(),n0=g2.planes.get(q).nrec===A.chunks.get(n);
      A.chunks.set(k,rec(k));g2.sync();const one=made.length+','+edged.join();g2.sync();g2.sync();
      ok(both===q+','+k&&n0&&one==='2,'+q&&made.join()===[q,k,k].join()&&edged.length===1,'a neighbour painted anew: its neighbour\'s edge made again in one frame, its own mesh in the next ('+one+' then '+made.length+' built)');
      A.chunks.delete(k);A.chunks.delete(n);g2.sync();g2.sync();
      ok(made.length===3&&edged.length===1&&g2.planes.get(q).nrec&&g2.planes.get(q).ed[1],'the neighbours let go by the painter: nothing made again, the mesh keeps the rows and the edge it sampled')
    }finally{A.view=keep.view;A.chunks=keep.chunks;A.liveOk=keep.live;t.VIEW_SEEN.on=keep.seen;t.CHEAT.noFog=keep.fog;S.set(keep.tiles)}
   }
   // Cached chunks keep their geometry, including a prop that overlaps the edge of the view.
   {const ground=new t.Ground3D({}),g=t.relief(0,0,16,16,4,()=>0),p={seen:true,mesh:{geometry:g},props:{userData:{bounds:{x0:10,y0:2,x1:21,y1:14}}}};
    ground.planes.set(0,p);const rows=x=>ground.rows({x,y:0,w:12,h:12});
    rows(0);const inside=p.mesh.visible&&p.props.visible;
    rows(17);const edge=!p.mesh.visible&&p.props.visible;
    rows(30);const out=!p.props.visible;
    p.seen=false;rows(0);
    ok(inside&&edge&&out&&!p.props.visible&&!p.mesh.visible,'offscreen and inactive props hidden, overlapping canopy kept');
    g.dispose()}
   // the shadows (the owner, 2026-12-16: "implement shadow with optimizations"; WORLD3D.shade). The sun's map kept between frames
   // (View3D sunAt): drawn again only when the view has moved, the sun has turned or the map is old; laid on the ground, on whole px of its own
   {const S=K.shade,L=K.light,VV=Object.create(t.View3D.prototype),U=t.lampU(new T3.Color(),new T3.Color()),sun=new T3.DirectionalLight(),o={fx:1000.3,fy:0,fz:2000.7},at=(dx=0)=>VV.sunAt(sun,{...o,fx:o.fx+dx},1,200,100,U),lv=W.pace.lv;
    try{W.pace.lv=0;sun.userData.way=[300,400,200];let gone=0;const first=at(),sh=sun.shadow,n=sh.mapSize.x,r=sh.camera.right,tx=2*r/n,noMap=U.sunMap.value===sh.map.texture&&sh.map.width===n,tg=sun.target.position,whole=v=>Math.abs(v-Math.round(v))<1e-6;
     ok(first&&sun.castShadow&&n===K.pace.base.shade&&noMap&&sh.needsUpdate&&!sh.autoUpdate&&Math.abs(r-t.grownTo(Math.max(200,100)*1.4+S.move,S.grow))<1e-9&&r>=Math.max(200,100)*1.4+S.move&&r<(Math.max(200,100)*1.4+S.move)*S.grow&&Math.abs(sh.normalBias-S.out*tx)<1e-9&&whole(tg.x/tx)&&whole(tg.z/tx)&&whole(tg.y/S.level)&&Math.abs(tg.x-o.fx)<=tx/2+1e-9&&Math.abs(tg.z-o.fz)<=tx/2+1e-9,'the sun\'s map '+n+' px a side over the view and '+S.move+' px round it (by whole steps of '+S.grow+': '+r.toFixed(0)+' px), its middle on a whole px of it ('+tx.toFixed(2)+' px of the ground)');
     // (the owner, 2026-12-16: "Shadow flickering when zoom out": the map's px turned with the sun, so every edge jumped a px when it was drawn again)
     {const V2=Object.create(t.View3D.prototype),U2=t.lampU(new T3.Color(),new T3.Color()),s2=new T3.DirectionalLight(),w1=[300,400,200],w2=[-350,250,120],
       pt=(w,x,y,z)=>{s2.userData.way=w;s2.userData.kept=null;s2.shadow.map=null;V2.sunAt(s2,{fx:500.4,fy:3,fz:800.2},1,200,100,U2);s2.updateMatrixWorld(true);s2.target.updateMatrixWorld(true);s2.shadow.updateMatrices(s2);return new T3.Vector3(x,y,z).applyMatrix4(s2.shadow.matrix)},
       a=pt(w1,520,0,790),e=pt(w1,520+tx,0,790),so=pt(w1,520,0,790+tx),up=pt(w1,520+30,40,790+20),mid=pt(w1,s2.target.position.x,0,s2.target.position.z),b=pt(w2,520,0,790),hi=pt(w2,520-35,25,790+12);
      ok(Math.abs(e.x-a.x-1/n)<1e-6&&Math.abs(e.y-a.y)<1e-6&&Math.abs(Math.abs(so.y-a.y)-1/n)<1e-6&&Math.abs(so.x-a.x)<1e-6&&Math.abs(mid.x-.5)<1e-6&&Math.abs(mid.y-.5)<1e-6&&Math.abs(mid.z-.5)<1e-6,'its px squares of the ground, east and south, a px of it '+tx.toFixed(2)+' px of ground each way; the view\'s middle at its middle');
      ok(Math.abs(up.x-a.x)<1e-6&&Math.abs(up.y-a.y)<1e-6&&up.z<a.z&&Math.abs(hi.x-b.x)<1e-6&&Math.abs(hi.y-b.y)<1e-6&&hi.z<b.z,'what stands up the sun\'s way lies over the same px, nearer the sun (so its shadow falls there)');
      ok(Math.abs(b.x-a.x)<1e-6&&Math.abs(b.y-a.y)<1e-6,'a point of the ground on the same px of it wherever the sun stands: no edge jumps when the sun has turned and the map is drawn again')}
     sh.map={texture:new T3.Texture(),dispose(){gone++}};sh.needsUpdate=false;const kept=at(),read=U.sunMap.value===sh.map.texture&&U.sunM.value===sh.matrix,near=at(S.move-1),still=sh.needsUpdate,far=at(S.move+1),again=sh.needsUpdate;
     ok(!kept&&read&&!near&&!still&&far&&again,'kept while the view is within '+S.move+' px of where it was drawn for (not drawn again), drawn again beyond; what reads it itself told the map and its matrix');
     at(S.move+1);sun.userData.way=[300,400,200+400*Math.tan(S.turn*3)];const turned=at(S.move+1);at(S.move+1);sun.userData.kept.t-=S.every+1;const old=at(S.move+1),w=U.sunW.value;
     ok(turned&&old&&w.x<0&&w.y<0&&Math.abs(Math.hypot(w.x,w.y)-1)<1e-9&&w.z>0&&w.z<=S.men.long,'and when the sun has turned '+S.turn+' rad, or the map is '+S.every+' ms old; a shadow falls away from it ('+w.x.toFixed(2)+', '+w.y.toFixed(2)+'), '+w.z.toFixed(2)+' px a px of height');
     // (the owner, 2027-01-01: "can we just optimize and reduce shadow update for sun light ... i see the shadow update": taken anew more seldom, and faded in)
     {const VF=Object.create(t.View3D.prototype),UF=t.lampU(new T3.Color(),new T3.Color()),s4=new T3.DirectionalLight(),ud=s4.userData,go=(dx=0)=>VF.sunAt(s4,{...o,fx:o.fx+dx},1,200,100,UF),w0=[300,400,200],w1=[300,400,200+400*Math.tan(S.turn*3)],un=w=>{const l=Math.hypot(...w);return w.map(v=>v/l)},same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-9);
      ud.way=w0;go();const m0=s4.shadow.map,was0=UF.sunWas.value,at0=s4.target.position.clone();ud.way=[302,400,200];const keeps=!go()&&same(ud.kept.W,un(w0)),face=s4.position.clone().sub(at0).toArray().every((v,i)=>Math.abs(v-ud.way[i])<1e-6);
      const moved=go(S.move+1),held=same(ud.kept.W,un(w0))&&s4.shadow.map===m0&&!ud.old;ud.way=w1;const turn=go(S.move+1),m1=s4.shadow.map,two=ud.old===m0&&m1!==m0&&UF.sunOld.value===m0.texture&&UF.sunMap.value===m1.texture&&UF.sunWas.value>.99&&same(ud.kept.W,un(w1));
      const p=new T3.Vector3(o.fx+40,20,o.fz-30),a=p.clone().applyMatrix4(ud.rows).applyMatrix4(UF.sunB.value),b=p.clone().applyMatrix4(ud.rows0);ud.at-=S.fade/2;go(S.move+1);const half=UF.sunWas.value;ud.at-=S.fade;go(S.move+1);const gone0=UF.sunWas.value;ud.way=w0;go(S.move+1);
      ok(S.turn>=.05&&S.every>=3000&&S.fade<S.every/2&&was0===0&&keeps&&face,'the sun\'s map laid anew every '+S.every/1000+' s or '+S.turn+' rad; its light on the faces turns every frame');
      ok(moved&&held,'drawn again for the view alone: the sun\'s way as it was, so no shadow moves as the camera does');
      ok(turn&&two&&Math.abs(half-.5)<.02&&gone0===0&&a.distanceTo(b)<1e-6&&s4.shadow.map===m0&&ud.old===m1,'laid anew: the one before is read with it, less and less over '+S.fade+' ms, each in its own place; two maps, turned about')}
     // (the owner, 2026-12-17: "Can you also make shadow smaller?": a man's a share of what his height truly throws, and capped)
     {const ML=t.View3D.manLong,low=ML(Math.sin(K.light.el[0]),Math.cos(K.light.el[0])),noon=ML(Math.sin(K.light.el[1]),Math.cos(K.light.el[1])),tr=1/Math.tan(K.light.el[1]),sw=sun.userData.way,sl=Math.hypot(...sw);
      ok(S.men.tall>0&&S.men.tall<1&&Math.abs(noon-Math.max(S.men.short,S.men.tall*tr))<1e-9&&noon>=.6&&low===S.men.long&&low<=1.2&&ML(0,1)===S.men.long&&Math.abs(w.z-ML(sw[1]/sl,Math.hypot(sw[0],sw[2])/sl))<1e-9,
        'a man\'s shadow '+S.men.tall+' of what his height throws, '+S.men.short+' of his height at least ('+noon.toFixed(2)+' at noon, the sun\'s own '+tr.toFixed(2)+'), '+S.men.long+' at most (the day\'s ends: it was 2.2)')}
     W.pace.lv=K.pace.steps.length-1;at();const mid=sh.mapSize.x,dropped=gone;W.pace.lv=K.pace.steps.length;sh.needsUpdate=false;at(S.move*3);const last=sun.castShadow&&sh.mapSize.x===mid&&sh.needsUpdate;W.pace.lv=0;
     const p0=t.prefGet('shadows3d');let none,off;try{t.prefSet('shadows3d',false);none=at();off=!sun.castShadow&&U.sunMap.value===t.farTex()&&U.sunW.value.w===0}finally{t.prefSet('shadows3d',p0)}
     ok(mid<n&&dropped===1&&last&&!none&&off,'frames slow: a smaller map ('+mid+' px, the old one given back), kept at the last step (the buildings\' shadows stay); the setting off: none (all in the sun)');
     at();sh.map={texture:new T3.Texture(),dispose(){gone++}};const sun2=new T3.DirectionalLight(),g0=gone;sun.userData.used=-1e9;VV.sunAt(sun2,o,1,200,100,U);
     ok(gone===g0+1&&sh.map===null&&sun.userData.kept===null,'a scene not drawn for '+S.idle+' ms gives its map back');
     const on=S.on;try{S.on=false;ok(!VV.sunAt(sun2,o,1,200,100,U)&&!sun2.castShadow,'switched off (shade.on), none')}finally{S.on=on}
     // (the camera over land out of your sight: World3D frame's blind, View3D place's still)
     {const s3=new T3.DirectionalLight(),far={...o,fx:o.fx+S.move*4};VV.sunAt(s3,o,1,200,100,U);s3.shadow.map={texture:new T3.Texture(),dispose(){}};s3.shadow.needsUpdate=false;
      const still=VV.sunAt(s3,far,1,200,100,U,true),left=!s3.shadow.needsUpdate&&!s3.shadow.autoUpdate,k0=s3.userData.kept.x,back=VV.sunAt(s3,far,1,200,100,U),fresh=new T3.DirectionalLight(),first=VV.sunAt(fresh,o,1,200,100,U,true);
      ok(!still&&left&&k0===o.fx&&back&&s3.shadow.needsUpdate&&first,'none of the land on screen in your sight: the sun\'s map left as it was though the camera moved '+S.move*4+' px, drawn again once some is; a first map made all the same')}
     let drawn=0;VV.r={render(){drawn++},info:{render:{frame:7}}};VV.draw(1,2);ok(drawn===1&&VV.r.info.render.frame===8,'a frame drawn counts one more than three counts (so what the kept map\'s pass drew last is made ready again)');
     const sk={sun:new T3.DirectionalLight(),hemi:new T3.HemisphereLight(),light:new T3.Color(),shade:new T3.Color()};VV.sky(sk,t.NIGHT_AT*.5,0);
     ok(sk.shade.r<sk.light.r*.6&&sk.shade.r>.2&&Math.abs(t.View3D.shade0()-L.hemi/(L.hemi+L.sunI*L.way[1]/Math.hypot(...L.way)))<1e-9,'out of the sun the sky\'s light alone: '+sk.shade.r.toFixed(2)+' of a picture\'s own at noon against '+sk.light.r.toFixed(2)+' in it');
     // (the owner, 2026-12-16: "Lighting is weird when dark": four fifths of the night's light was the moon's, so what it did not reach was black)
     VV.sky(sk,t.NIGHT_AT+(1-t.NIGHT_AT)*.5,1);const part=sk.shade.g/sk.light.g;
     ok(part>.55&&part<.8&&sk.shade.b/sk.light.b>.55&&sk.shade.r/sk.light.r>.5&&sk.light.r<.08&&sk.light.b>sk.light.r*2,'by night most of the light the sky\'s: out of the moon '+part.toFixed(2)+' of what is in it (a moon shadow soft, nothing black), the night as dark and as blue as it was ('+sk.light.toArray().map(v=>v.toFixed(2)).join(', ')+')')}
    finally{W.pace.lv=lv}
    // (what three's lights do not light reads the map itself: a card at its foot, the flat sheet at each px; a man's own shadow)
    const th=window.THREE;window.THREE=Object.assign({},th,{ShaderMaterial:function(o){Object.assign(this,o)}});
    try{const V1={r:{capabilities:{vertexTextures:false}},veilU:{},light:{},flip:{value:1},lamp0:{}},P=t.View3D.prototype,card=P.standMat.call(V1,null,V1.veilU,V1.light),cast=P.castMat.call(V1,null,V1.veilU,V1.light),flat={isMeshBasicMaterial:true},lam={},
       src=()=>({uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <shadowmap_pars_fragment>#include <lights_fragment_end>#include <opaque_fragment>#include <colorspace_fragment>'}),sf=src(),sl=src();P.veiled.call(V1,flat,{});P.veiled.call(V1,lam,{});flat.onBeforeCompile(sf);lam.onBeforeCompile(sl);
      ok(/mix\(shade,light,sunLit\(vSun\)\)/.test(card.fragmentShader)&&/sunM\*modelMatrix\*vec4\(anchor\.x,anchor\.y\+/.test(card.vertexShader)&&/mix\(shade,amb,sun_\*ml_\)/.test(sf.fragmentShader)&&!/sunLit\(/.test(sl.fragmentShader.replace(t.SHADE_GLSL,''))&&/float tapLit\(sampler2D m,vec2 u,float z\)\{return step\(z-/.test(t.SHADE_GLSL),'a card in the sun or out of it as its foot is, the flat sheet px by px, a lit model by three\'s own; a card\'s read once a px');
      // (the owner, 2026-12-16: "Shadow also weird when dark and interact with light source", "Lighting is weird when dark")
      {const cv=cast.vertexShader,xr=P.standMat.call(V1,null,V1.veilU,V1.light,false,true),ML=S.men.lamp;
       ok(/far\+=c;fl\+=l;pull\+=l\*d\.xz\/h;fh\+=l\*hh;fy\+=l\*d\.y;/.test(cv)&&/float net=length\(pull\),moon=sp\.r\+sp\.g\+sp\.b;if\(net>moon\)\{way=-pull\/net;/.test(cv)&&cv.indexOf('dark=lit-far*(net/fl)*smoothstep(1.,'+ML[4].toFixed(4)+',net/max(moon,.0001));vBy=0.;')>0&&!/best/.test(cv)&&ML[1]<=2&&ML[4]>1,
         'a man\'s shadow by lamplight falls away from where the lamps\' light on his foot comes from on the whole (not the strongest one\'s: it snapped round between two), as dark as they agree, in by degrees as they outshine the moon; '+ML[1]+' px a px of his height at most');
       // (the owner, 2026-12-23: "why player character dont cast shadow?": by night his own torch laid none of him)
       {const O=S.men.own,f=v=>v.toFixed(4);
        ok(cv.indexOf('o=1.,k=1.,hh=h;if(h2<='+f(ML[3]*ML[3])+'){o=smoothstep('+f(O[0])+','+f(O[1])+',h);hh='+f(O[2])+';k='+f(O[3])+';}if(o>0.){c*=o;float l=(c.r+c.g+c.b)*k;far+=c;')>0&&O[0]>0&&O[0]<O[1]&&O[1]<ML[3]&&O[2]>O[1]&&O[3]>0&&O[3]<1,
          'the torch in a man\'s hand lays a short shadow of him away from that hand: none under '+O[0]+' px to the side of his foot (a card\'s light, at its middle), whole from '+O[1]+', as long as a lamp '+O[2]+' px off, '+O[3]+' of its weight against the other lamps\'')}
       ok(xr.fragmentShader.indexOf('if(XCOL.a<=dith(gl_FragCoord.xy))discard;gl_FragColor=vec4(XCOL.rgb*clamp(light,vec3('+K.xray.dim.toFixed(4)+'),vec3(1.)),1.);')>0&&K.xray.dim>0&&K.xray.dim<1,'your men\'s outline where something hides them takes the hour\'s light, no darker than '+K.xray.dim+' of its tint (it glowed in the dark)')}
      // (a shadow's edge on the land (the owner, 2026-12-16: \"Fix all still not right\", the stepped edge on steep faces): the sun's map read
      //  between its four px and cut at the half, by the flat sheet (sunSmooth) and by three's own read of a lit model (sunPars); sunN 0, the one read)
      {const SG=t.SHADE_GLSL,sp=t.sunPars(),C=T3.ShaderChunk.shadowmap_pars_fragment,sm0=S.smooth;let plain;try{S.smooth=false;plain=t.sunPars()}finally{S.smooth=sm0}
       ok(S.smooth===true&&/uniform float sunN,sunWas;/.test(SG)&&/float softLit\(sampler2D m,vec3 c\)\{if\(sunN<1\.\)return mapLit\(m,c\);/.test(SG)&&/float sunSmooth\(vec3 c\)\{return sunFade\(c,softLit\(sunMap,c\)\);\}/.test(SG)&&/return smoothstep\(0\.,1\.,mix\(mix\(tapLit\(m,b,c\.z\),tapLit\(m,b\+vec2\(o,0\.\),c\.z\),f\.x\)/.test(SG)&&C.indexOf(t.SUN_TAP)>0&&sp!==C&&sp.indexOf(t.SUN_TAPS)>0&&sp.indexOf(t.SUN_TAP)===sp.indexOf(t.SUN_TAPS)+'if(sunN<1.)'.length&&plain!==C&&plain.indexOf(t.SUN_TAPS)<0&&plain.indexOf(t.SUN_TAP)>0&&sl.fragmentShader.indexOf(t.SUN_TAPS)>0&&sl.fragmentShader.indexOf('#include <shadowmap_pars_fragment>')<0&&/shadow=smoothstep\(0\.,1\.,mix\(mix\(texture2DCompare\(shadowMap,sb_,shadowCoord\.z\)/.test(t.SUN_TAPS),
         'a shadow\'s edge on the land a soft one: the sun\'s map read between its four px (the owner, 2026-12-28: "soft edge shadow"; it was cut at the half), by the flat sheet and by a lit model\'s own read (three\'s, its one tap changed); the one read when told so (sunN 0) or switched off (shade.smooth)')}
      // (a point is set off its face towards the sun, whichever way the face was laid: "Why this tower is not the same material or color
      //  with wall", and the gatehouses beside it)
      {const C=T3.ShaderChunk.shadowmap_vertex,sv=t.sunVert(),m=new T3.MeshLambertMaterial(),s={uniforms:{},vertexShader:'#include <shadowmap_vertex>',fragmentShader:''};P.veiled.call(V1,m,{});m.onBeforeCompile(s);
       const cam=new T3.OrthographicCamera(-9,9,9,-9,1,99);cam.position.set(20,40,30);cam.lookAt(0,0,0);cam.updateMatrixWorld();
       const e=new T3.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements,z=new T3.Vector3(e[2],e[6],e[10]);
       ok(C.split(t.SUN_OFF).length===2&&/shadowNormalBias \* \( dot\( shadowWorldNormal, vec3\( directionalShadowMatrix\[ i \]\[ 0 \]\.z/.test(sv)&&/> 0\. \? -1\. : 1\./.test(sv)&&s.vertexShader.includes(sv)&&z.dot(cam.position)<0,
         'a face laid looking inward is read in the sun\'s map on its lit side too, not in its own shade')}
      {const sp=t.sunPars(),C=T3.ShaderChunk.shadowmap_pars_fragment;
       ok(C.indexOf(t.SEEN_TEST)>0&&sp.indexOf(t.SEEN_TEST)<0&&sp.indexOf('if ( frustumTest && see_>0. ) {')>0&&sp.indexOf('shadow=mix(1.,shadow,see_);')>sp.indexOf(t.SUN_TAPS)&&sl.fragmentShader.indexOf('frustumTest && see_>0.')>0,
         'a lit model on land out of your sight: three\'s own read of the sun\'s map not made, faded in at your sight\'s rim')}
      ok(/lights_fragment_end>\nfloat ml_=see_>0\.\?mix\(1\.,menLit\(vMen\),see_\):1\.;reflectedLight\.directDiffuse\*=ml_;reflectedLight\.indirectDiffuse\*=1\.-\([\d.]+\*mix\([\d.]+,1\.,sun_\)\)\*\(1\.-ml_\);/.test(sl.fragmentShader)&&sl.fragmentShader.indexOf('indirectDiffuse*=1.-('+S.men.deep.toFixed(3)+'*mix('+S.men.shaded.toFixed(3)+',1.,sun_))*')>0&&sf.fragmentShader.indexOf('*(1.-('+S.men.deep.toFixed(3)+'*mix('+S.men.shaded.toFixed(3)+',1.,sun_))*(1.-ml_))')>0&&cast.vertexShader.indexOf('if(vBy>.5)dark-=shade*'+S.men.deep.toFixed(4)+';')>0&&S.men.deep>0&&S.men.deep<1&&!/directDiffuse/.test(sf.fragmentShader)&&/vMen=\(menM\*vec4\(vLampW,1\.\)\)\.xyz/.test(sl.vertexShader)&&/vMen=\(menM\*/.test(sf.vertexShader)&&/float menLit\(vec3 c\)\{return mapLit\(menMap,c\);\}/.test(t.SHADE_GLSL)&&/if\(vBy>\.5&&menOn>\.5\)\{gl_Position=vec4\(2\.,2\.,2\.,1\.\);return;\}/.test(cast.vertexShader),
        'the people\'s own map read by what they stand on: a lit model\'s sun not given where a man\'s shadow falls and '+S.men.deep+' of the sky\'s light with it (seen on grass), the flat sheet\'s the same, a man\'s laid shadow as deep; with that map drawn a picture laid flat is only a lamp\'s shadow');
      ok(cast.blending===th.MultiplyBlending&&cast.transparent&&cast.depthWrite===false&&cast.stencilWrite&&cast.stencilFunc===th.NotEqualStencilFunc&&cast.stencilZPass===th.ReplaceStencilOp&&/way\*position\.y\*len/.test(cast.vertexShader)&&/lampP\[i\]/.test(cast.vertexShader)&&/sunLit\(vSun\)<\.5\)discard/.test(cast.fragmentShader),
        'a man\'s shadow: his picture laid on the ground away from the sun, or from the lamp that lights him most; taken from the ground once a px, and not where the sun\'s map already shades it')}
    finally{window.THREE=th}
    // (a sheet that casts: those whose pictures reach their feet first, their shadows the first quads of the same corners; a mark none)
    const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),standMat:()=>new T3.MeshBasicMaterial(),castMat:()=>new T3.MeshBasicMaterial()},sheet=new t.Sheet3D(view,'cast',{cast:true}),tp=new t.Tape(),g=tp.ctx;
    tp.begin(0,0);g.fillStyle='#f00';g.fillRect(0,-20,4,20);t.layUp(18,()=>g.fillRect(0,-20,4,4));const man={x:2,y:15,box:tp.box,ops:tp.ops,marks:tp.marks,sig:'man'};
    sheet.add({x:1,y:15,box:[-2,-30,4,-17],ops:[],sig:'flag'});sheet.add(man);sheet.end();const m=sheet.mesh,c=sheet.cast,kq=sheet.K,al=(y)=>sheet.g.getImageData(man.sx+1+kq*2,man.sy+1+kq*y,1,1).data[3];
    ok(c&&c.visible&&m.geometry.drawRange.count===12&&c.geometry.drawRange.count===6&&m.geometry.attributes.anchor.array[0]===2&&c.geometry.attributes.position===m.geometry.attributes.position&&c.geometry.index===m.geometry.index&&c.renderOrder>1&&c.renderOrder<m.renderOrder,
      'of two pictures the one that reaches its foot lays a shadow (drawn first: '+c.geometry.drawRange.count/6+' quad of '+m.geometry.drawRange.count/6+'), a flag over a building none; on the cards\' own corners, under them');
    ok(al(18)===255&&Math.abs(al(1)-255*S.men.mark)<3,'a mark over a man left '+S.men.mark+' solid on the sheet (alpha '+al(1)+' against '+al(18)+'): drawn whole, laying no shadow');
    const n0=sheet.cap+1;for(let i=0;i<n0;i++)sheet.add({x:i,y:15,box:[-2,-3,4,1],ops:[],sig:'q'+i});sheet.end();
    ok(sheet.cast===c&&c.geometry.attributes.position===m.geometry.attributes.position&&c.geometry.drawRange.count===n0*6,'grown, the shadows on the new corners with the cards ('+n0+')');
    // (a small picture lays none: the owner, 2026-12-16, "No need a shadow on small creatures like butter fly. Shadow is flickering")
    {const sm=S.men.small*K.fine/sheet.K,fly=h=>({x:9,y:15,box:[-1,-h-2,2,-h],ops:[],sig:'fly'+h}),hare=()=>({x:5,y:15,box:[-sm/2+.5,-sm+2,sm/2-.5,0],ops:[],sig:'hare'}),wolf=()=>({x:7,y:15,box:[-sm/2,-sm+2,sm/2,0],ops:[],sig:'wolf'});
     const cnt=l=>{l.forEach(q=>sheet.add(q));sheet.end();return c.geometry.drawRange.count/6};const lo=cnt([man,fly(1.5)]),hi=cnt([man,fly(4.5)]),both=cnt([hare(),man,wolf()]);
     ok(lo===1&&hi===1&&both===2&&m.geometry.drawRange.count===18,'a picture under '+S.men.small+' px a side lays no shadow: a butterfly low or high over its foot none ('+(lo-1)+', '+(hi-1)+'), of a hare, a man and a wolf the two big ones ('+both+')')}
    const on=S.men.on;try{S.men.on=false;sheet.add(man);sheet.end();ok(m.visible&&!c.visible,'switched off (shade.men.on), the cards alone')}finally{S.men.on=on}
    // (the ground under a man's foot, for his shadow: the sheet's tilt, a corner each; groundTilt)
    {const M=S.men,[d,most,edge]=M.lean,flat=t.groundTilt(()=>4,50,50,4),hill=t.groundTilt((x,y)=>x*.25-y*.5,50,50,-12.5),steep=t.groundTilt((x,y)=>x*(most+.2)*.5,50,50,25*(most+.2)),
       lip=t.groundTilt((x,y)=>x>52?0:edge+3,50,50,edge+3),far=t.groundTilt((x,y)=>x>50+d+2?0:2*edge+2,50,50,2*edge+2),deck=t.groundTilt(()=>0,50,50,20);
     ok(flat.join()==='0,0,0'&&Math.abs(hill[0]-.25)<1e-9&&Math.abs(hill[1]+.5)<1e-9&&hill[2]===0&&steep[0]<=most&&lip.join()==='0,0,'+M.deck&&far.join()==='0,0,'+M.deck&&deck.join()==='0,0,'+M.deck,
       'the ground under a foot: level none, a hillside its lean ('+hill[0]+' east, '+hill[1]+' south; '+most+' at most), a step of '+edge+' px within '+d+' px (or twice both) an edge, a foot off its ground (a deck): the shadow kept to '+M.deck+' px');
     sheet.add({...man,tilt:hill});sheet.add({...man,x:9,sig:'man2'});sheet.end();const ta=m.geometry.attributes.tilt,A=ta&&ta.array;
     ok(ta&&c.geometry.attributes.tilt===ta&&A[0]===hill[0]&&A[1]===hill[1]&&A[2]===0&&A[9]===hill[0]&&A[12]===0&&A[14]===0,'a casting sheet tells each picture\'s shadow its ground, a corner each; none told, level and as long as it falls')}
    {const th=window.THREE;window.THREE=Object.assign({},th,{ShaderMaterial:function(o){Object.assign(this,o)}});
     try{const V1={r:{capabilities:{vertexTextures:false}},veilU:{},light:{},flip:{value:1},lamp0:{}},P=t.View3D.prototype,cast=P.castMat.call(V1,null,V1.veilU,V1.light),flat={isMeshBasicMaterial:true},src={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>#include <colorspace_fragment>'};P.veiled.call(V1,flat,{});flat.onBeforeCompile(src);
      ok(/attribute vec3 anchor,tilt/.test(cast.vertexShader)&&/len\/=clamp\(1\.\+len\*dot\(tilt\.xy,way\)/.test(cast.vertexShader)&&/\+dot\(tilt\.xy,g\)/.test(cast.vertexShader)&&/vAlong>vReach/.test(cast.fragmentShader)&&/g\*=lampOpen\(i,d,lampP\[i\]\.w\)/.test(cast.vertexShader),
        'a man\'s shadow lies on the lean of his ground, shorter uphill, cut at its reach; none from a lamp whose light is stopped');
      ok(/vLampW\+normal\*sunW\.w/.test(src.vertexShader)&&/g\*=lampOpen\(i,d,lampP\[i\]\.w\)/.test(t.LAMP_GLSL)&&/texture2D\(lampMap,/.test(t.LAMP_GLSL),'the flat sheet reads the sun\'s map a little off its face (a slope turned from the sun is out of it all over); every lamp\'s light read against what stops it')}
     finally{window.THREE=th}}
    // (the land casts where it rises; the sun crosses the south quickly; the sun's map deep enough for what rises toward it)
    {const L=K.light,flatG=t.relief(0,0,16,16,4,()=>5),hillG=t.relief(0,0,16,16,4,(x)=>x),fm=t.hillCasts(new T3.Mesh(flatG)),hm=t.hillCasts(new T3.Mesh(hillG));
     ok(flatG.userData.rise===0&&hillG.userData.rise===16&&!fm.castShadow&&hm.castShadow&&S.hill>0&&S.hill<16,'a piece of land that rises '+S.hill+' px or more casts its shadow ('+hillG.userData.rise+'), level land none (not drawn into the map)');
     const NA=t.NIGHT_AT,az=u=>{const w=t.skyAt(u*NA,0).way;return Math.atan2(w[0],w[2])},n0=L.noon,s0=L.side,[sk,sw]=L.side;let lin,bent;try{L.side=null;bent=az(.4);L.noon=0;lin=az(.4)}finally{L.noon=n0;L.side=s0}
     ok(Math.abs(az(.5))<1e-9&&Math.abs(az(0)-L.swing)<1e-9&&Math.abs(az(1-1e-9)+L.swing)<1e-6&&bent>lin*1.8&&Math.abs(az(.6)+az(.4))<1e-9&&Math.abs(lin-.2*L.swing)<1e-9,
       'the sun rises and sets where it did and is due south at noon, but crosses it quickly: a tenth of the day before noon '+bent.toFixed(2)+' rad east of south by the bend alone (a steady turn: '+lin.toFixed(2)+'), its shadows to one side');
     // (kept to one side (light.side; the owner, 2026-12-16: "Fix all not done"): no shadow straight behind but for the crossing)
     const rim=az(.5-sw/2),secs=sw*NA*t.DAY_SECONDS,us=[.02,.1,.2,.3,.4,.5-sw/2,.5,.5+sw/2,.6,.9];
     ok(Math.abs(rim-sk*L.swing)<1e-9&&Math.abs(az(.5+sw/2)+sk*L.swing)<1e-9&&az(.4)>rim&&az(.4)>bent&&us.every((u,i)=>!i||az(u)<az(us[i-1]))&&Math.abs(t.sunTurn(1)-1)<1e-9&&t.sunTurn(0)===0&&Math.abs(t.sunTurn(sw/2)-sk/2)<1e-9&&secs<5,
       'and stays '+sk+' of its swing or more to one side ('+rim.toFixed(2)+' rad off south) but for '+secs.toFixed(1)+' s at noon, where it crosses: never back the way it came');
     const VV=Object.create(t.View3D.prototype),U=t.lampU(new T3.Color(),new T3.Color()),sun=new T3.DirectionalLight(),lv=W.pace.lv;
     try{W.pace.lv=0;sun.userData.way=[300,400,200];VV.sunAt(sun,{fx:0,fy:0,fz:0},1,200,100,U);const sc=sun.shadow.camera,l=Math.hypot(300,400,200),r=sc.right,tx=2*r/sun.shadow.mapSize.x;
      ok(Math.abs(sc.near-(l-r-S.deep))<1e-9&&Math.abs(sc.far-(l+r+S.deep))<1e-9&&sc.near<0&&Math.abs(U.sunW.value.w-S.out*tx)<1e-9,'the sun\'s map as deep as its box is wide and '+S.deep+' px more either way of the view\'s middle (land rising toward the sun is in it); what reads it itself told how far off its face ('+U.sunW.value.w.toFixed(2)+' px)');
      const full=U.sunN.value;W.pace.lv=1;VV.sunAt(sun,{fx:0,fy:0,fz:0},1,200,100,U);const one=U.sunN.value,sm0=S.smooth;W.pace.lv=0;let offN;try{S.smooth=false;VV.sunAt(sun,{fx:0,fy:0,fz:0},1,200,100,U);offN=U.sunN.value}finally{S.smooth=sm0}
      ok(full===K.pace.base.shade&&one===0&&offN===0&&K.pace.base.smooth===true&&K.pace.steps[0].smooth===false&&K.pace.steps[0].shade===undefined,'the smooth edge told the map\'s side ('+full+' px) while frames keep up; the first thing dropped when they do not (the one read, the map as fine as before), or switched off');
      W.pace.lv=K.pace.steps.length;VV.sunAt(sun,{fx:0,fy:0,fz:0},1,200,100,U);const lastW=U.sunW.value.w,lastN=U.sunN.value,p0=t.prefGet('shadows3d');
      try{t.prefSet('shadows3d',false);VV.sunAt(sun,{fx:0,fy:0,fz:0},1,200,100,U)}finally{t.prefSet('shadows3d',p0)}
      ok(lastW>0&&lastN===0&&U.sunW.value.w===0&&U.sunN.value===0,'the last step still reads the map, at one px of it; with the shadows off, nothing read off a face')}
     finally{W.pace.lv=lv}}
    // (what stops a lamp's light: View3D stops, with a renderer that only notes what it is asked)
    {const Q=K.light.stop,VV=Object.create(t.View3D.prototype),U=t.lampU(new T3.Color(),new T3.Color()),sc=new T3.Scene(),bg=sc.background=new T3.Color(1,0,0),log=[],lv=W.pace.lv,o={fx:1000.3,fy:0,fz:2000.7};let tgt=null;
     VV.r={autoClear:true,shadowMap:{autoUpdate:true},info:{render:{frame:0}},setRenderTarget(x){tgt=x},render(s,c){const m=s.overrideMaterial,u=m&&m.uniforms;log.push({tgt,s,c,bg:s.background,over:m,au:this.shadowMap.autoUpdate,ac:this.autoClear,solid:u&&u.solid.value,cut:u&&u.cut.value,pos:c.position.clone(),right:c.right,mask:c.layers&&c.layers.mask})}};
     try{W.pace.lv=0;const none=VV.stops(sc,U,o,1,200,100),open=U.lampMap.value===t.farTex();VV.setLamps(U,[{x:1000,y:6,z:2000,r:40,s:1}],0,0);
      const first=VV.stops(sc,U,o,1,200,100),K0=VV.stopK,a=log[0],la=log[1],tr=log[2],b=log[3],rn=K0.pass.uniforms.roofN.value,R=Math.max(200,100)*Q.box+Q.pad+Q.move,tx=2*R/K.pace.base.stop,wall=t.stopsLight(new T3.Mesh()),plain=new T3.Mesh();
      ok(none===0&&open&&log.length===4,'no lamp lit, nothing drawn and every lamp\'s light open');
      ok(first===3&&a.tgt===K0.roof&&a.s===sc&&a.over===K0.mat&&a.bg===null&&a.au===false&&a.mask===1<<Q.layer&&K0.roof.width===K.pace.base.stop&&Math.abs(a.right-R)<1e-9&&Math.abs(a.pos.x/tx-Math.round(a.pos.x/tx))<1e-6&&Math.abs(a.pos.x-o.fx)<tx&&Math.abs(a.pos.z-o.fz)<tx&&a.pos.y===Q.high,
        'the roofs seen from over the view\'s middle: only what stops light (its layer), each px its height, '+K.pace.base.stop+' px a side over '+(2*R)+' px of ground, on a whole px of it; the sun\'s own map not drawn by that pass');
      ok(sc.background===bg&&sc.overrideMaterial===null&&VV.r.shadowMap.autoUpdate===true&&VV.r.autoClear===true&&tgt===null&&VV.r.info.render.frame===2&&wall.layers.isEnabled(Q.layer)&&!plain.layers.isEnabled(Q.layer)&&!wall.layers.isEnabled(Q.land),'the scene left as it was; a building or a wall is on that layer, nothing else');
      // (the land and the trees after them, in the same map (the owner, 2026-12-16: "Fix all not done"))
      {const hill=t.stopsAsLand(new T3.Mesh()),tree=t.stopsAsTree(new T3.Mesh()),fs=K0.pass.fragmentShader;
       ok(la.tgt===K0.roof&&tr.tgt===K0.roof&&la.mask===1<<Q.land&&tr.mask===1<<Q.trees&&a.solid===1&&la.solid===0&&tr.solid===1&&a.cut===0&&la.cut===0&&tr.cut===Q.low&&Q.trunk===undefined&&a.ac===true&&la.ac===false&&tr.ac===false&&hill.layers.isEnabled(Q.land)&&!hill.layers.isEnabled(Q.layer)&&tree.layers.isEnabled(Q.trees)&&!tree.layers.isEnabled(Q.layer)&&hill.layers.isEnabled(0),
         'then the land (not solid) and the trees (solid, each what stands within '+Q.low+' px of its foot: a trunk, a low crown whole) drawn over the same map, each on a layer of its own and still in the view');
       ok(/float land\(vec2 p,float d\)/.test(fs)&&/if\(e>hz\)hz=e;else if\(hz>0\.&&h<P\.y\+hz\*s-/.test(fs)&&fs.indexOf(Q.under.toFixed(3)+'){got=')>0&&rn===K.pace.base.stop&&/gl_FragColor=vec4\(h\/255\.,\(v-h\*256\.\)\/255\.,solid,1\.\)/.test(K0.mat.fragmentShader)&&/if\(cut>0\.\)\{vCut=w\.y-\(modelMatrix\*instanceMatrix\*vec4\(0\.,0\.,0\.,1\.\)\)\.y;vY=\(modelMatrix\*instanceMatrix\*vec4\(0\.,1\.,0\.,1\.\)\)\.y;\}/.test(K0.mat.vertexShader)&&/if\(cut>0\.&&vCut>cut\)discard;/.test(K0.mat.fragmentShader),
         'the land stops a lamp where it lies '+Q.under+' px or more under the lamp\'s line of sight over the highest it has stood (a slope facing the lamp lit to its crest), its height read between the map\'s px; a tree as tall as it is whole, cut where it is over its low part')}
      ok(log.length>=4&&b.tgt===K0.pol&&b.s===K0.scene&&K0.pol.width===Q.bins&&K0.pol.height===K.light.lamps.n&&K0.pass.uniforms.lampN.value===1&&U.lampMap.value===K0.pol.texture&&K0.pass.uniforms.roofR.value.z===2*R,'then each lamp\'s row: '+Q.bins+' ways round it, how far its light gets; the lamps\' shaders read it');
      const same=VV.stops(sc,U,o,1,200,100),n1=log.length;U.lampP.value[0]+=3;const moved=VV.stops(sc,U,o,1,200,100),n2=log.length,walk=VV.stops(sc,U,{...o,fx:o.fx+Q.move+1},1,200,100),n3=log.length;K0.kept.t-=Q.every+1;const old=VV.stops(sc,U,{...o,fx:o.fx+Q.move+1},1,200,100),other=VV.stops(new T3.Scene(),U,{...o,fx:o.fx+Q.move+1},1,200,100);
      ok(same===4&&n1===4&&moved===2&&n2===5&&walk===3&&n3===9&&old===3&&other===3,'nothing drawn again while no lamp moves; a lamp moved, the rows; the view '+Q.move+' px on, after '+Q.every+' ms or another scene, the roofs too');
      // (a gateway: a hole cut through what stands over it, a little past its sides)
      {const n4=log.length,sc2=new T3.Scene(),got=VV.stops(sc2,U,o,1,200,100,()=>[[10,20,16,8,5]]),h=log[n4+3],hp=K0.hmesh.geometry.attributes.position,tp=K0.hmesh.geometry.attributes.tops,A=hp.array,e=Q.hole,xs=[],zs=[];for(let i=0;i<hp.count;i++){xs.push(A[i*3]);zs.push(A[i*3+2])}
       const n5=log.length;VV.stops(new T3.Scene(),U,o,1,200,100,()=>[]);
       ok(got===3&&log.length-n5===4&&n5-n4===5&&h.tgt===K0.roof&&h.s===K0.hscene&&h.mask===1&&h.ac===false&&K0.hmesh.material.depthTest===false&&tp.count===6&&tp.array[0]===5+1e4&&tp.array[11]===5+1e4&&hp.count===6&&Math.min(...xs)===10-e&&Math.max(...xs)===26+e&&Math.min(...zs)===20-e&&Math.max(...zs)===28+e&&A[1]===5&&A[16]===5,
         'a gateway\'s ground drawn last, through whatever stands over it (no depth test), at its own height and '+e+' px past its sides: the lamp\'s light goes through (one with no top told, at every height); no gate, no such pass');
       // (a gateway is open only under its arch (the owner, 2026-12-16: "Fix all still not right"): its opening's top and its gatehouse's in the map; a lamp over the arch and under the gatehouse's top stopped)
       t.View3D.holesIn(K0,[[40,50,16,16,5,19,25]]);const t2=K0.hmesh.geometry.attributes.tops,fs2=K0.pass.fragmentShader,hf=K0.hmesh.material.fragmentShader,wl=(c,y,top)=>c[1]>.75?c[0]>top:c[1]>.25&&y>c[0]&&c[0]+c[2]*64>top,gate=[19,.5,6/64];
       const D=(row,z)=>({at:()=>1,row:()=>row,wallRow:()=>({z})}),gt=t.gateTops(D({look:true,arch:[10,14],rise:6.5},13),{x:0,y:0},1),g2=t.gateTops(D({look:true,arch:[10,14],rise:6.5},13),{x:0,y:0},.5),flat=t.gateTops(D({look:true},13),{x:0,y:0},1),none=t.gateTops(D({},13),{x:0,y:0},1);
       ok(t2.count===6&&t2.array[0]===19&&t2.array[1]===25&&t2.array[10]===19&&t2.array[11]===25&&/float H=vT\.x;/.test(hf)&&/\.5,clamp\(\(vT\.y-vT\.x\)\/64\.,0\.,1\.\)\);/.test(hf)&&/bool wall\(vec3 c,float y,float top\)\{return c\.y>\.75\?c\.x>top:c\.y>\.25&&y>c\.x&&c\.x\+c\.z\*64\.>top;\}/.test(fs2)&&/if\(c\.y<\.25\)\{float h=land\(/.test(fs2)&&/return c\.b>\.25\?d:/.test(fs2)
         &&!wl(gate,6,7)&&!wl(gate,18,19)&&wl(gate,21,22)&&!wl(gate,25,26)&&wl([30,1,0],6,7)&&!wl([30,1,0],30,31)&&!wl([30,0,0],6,7),
         'a gateway open only under its arch: its opening\'s top (19) and its gatehouse\'s (25) in the map; a lamp under the arch goes through, one on the wall walk over it is stopped by the gatehouse, one over the gatehouse goes on');
       ok(gt&&gt[0]===14&&gt[1]===19.5&&g2[0]===7&&g2[1]===9.75&&flat[0]===13&&flat[1]===13&&none===null,'a gate\'s tops from its piece\'s art: its arch\'s height, and its wall\'s with its rise ('+gt.join(', ')+'; half that on the map); no arch, open to its wall\'s top; an open way, none')}
      W.pace.lv=2;VV.stops(sc,U,o,1,200,100);const small=K0.roof.width;W.pace.lv=K.pace.steps.length;const slow=VV.stops(sc,U,o,1,200,100),openS=U.lampMap.value===t.farTex();W.pace.lv=0;const on=Q.on;let off;try{Q.on=false;off=VV.stops(sc,U,o,1,200,100)}finally{Q.on=on}
      ok(small===K.pace.steps[1].stop&&small<K.pace.base.stop&&slow===0&&openS&&off===0,'frames slow: a coarser map ('+small+' px), then none (every lamp open); switched off (light.stop.on), none');
      K0.roof.dispose();K0.pol.dispose();K0.mat.dispose();K0.pass.dispose()}
     finally{W.pace.lv=lv}}
    // (the people's own shadows from the sun and the moon (the owner, 2026-12-16: "Fix all not done"): a map of their own every
    //  frame (View3D men), with a renderer that only notes what it is asked)
    {const M=S.men.map,VV=Object.create(t.View3D.prototype),U=t.lampU(new T3.Color(),new T3.Color()),sun=new T3.DirectionalLight(),cam=new T3.PerspectiveCamera(),log=[],clr=[],lv=W.pace.lv,o={fx:1000.3,fy:4,fz:2000.7},tex=new T3.Texture(),geo=new T3.BufferGeometry(),sheet={tex,mesh:{visible:true,geometry:geo}};let tgt=null;
     cam.updateMatrixWorld(true);VV.r={capabilities:{vertexTextures:false},info:{render:{frame:0}},getClearAlpha:()=>.25,getClearColor(c){return c.setRGB(.1,.2,.3)},setClearColor(c,a){clr.push([c&&c.isColor?c.getHex():c,a])},setRenderTarget(x){tgt=x},
       render(s,c){const m=s.children[0];log.push({tgt,s,geo:m.geometry,mat:m.material,ax:m.material.uniforms.menA.value.clone(),pos:c.position.clone(),right:c.right,near:c.near,far:c.far})}};
     const fit0=M.fit;M.fit=false;try{W.pace.lv=0;sun.userData.way=[300,400,200];const none=VV.men(null,sun,o,1,cam,200,100,U),off0=U.menOn.value,far0=U.menMap.value===t.farTex(),n0=log.length;
      const got=VV.men(sheet,sun,o,1,cam,200,100,U),K0=VV.menK,a=log[0],R=t.grownTo(Math.max(200,100)*M.box+M.pad,S.grow),n=K.pace.base.men,tx=2*R/n,l=Math.hypot(300,400,200),z=[300/l,400/l,200/l],mid=t.groundMap(o.fx,o.fy,o.fz,z[0],z[1],z[2],tx,l,S.level).mid,whole=v=>Math.abs(v-Math.round(v))<1e-6,
        d=[mid[0]-o.fx,mid[1]-o.fy,mid[2]-o.fz],at=new T3.Vector3(o.fx,mid[1],o.fz).applyMatrix4(U.menM.value),near=new T3.Vector3(o.fx+30,mid[1]+40,o.fz+20).applyMatrix4(U.menM.value);
      ok(none===false&&off0===0&&far0&&n0===0,'no sheet of people, no map of their shadows: what reads it finds none (and a picture laid flat is the sun\'s again)');
      ok(got===true&&log.length===1&&a.tgt===K0.rt&&a.s===K0.scene&&a.geo===geo&&a.mat.uniforms.map.value===tex&&K0.rt.width===n&&Math.abs(a.right-R)<1e-9&&Math.abs(a.near-(l-R-S.deep))<1e-9&&Math.abs(a.far-(l+R+S.deep))<1e-9&&tgt===null&&VV.r.info.render.frame===1&&clr.length===2&&clr[0][0]===0xffffff&&clr[0][1]===1&&clr[1][0]===K0.col.getHex()&&clr[1][1]===.25,
        'the people\'s sheet drawn down the sun\'s way into a map of its own: its own cards and picture, '+n+' px a side over '+(2*R)+' px of ground, as deep as the sun\'s; the renderer left as it was');
      ok(whole(mid[0]/tx)&&whole(mid[2]/tx)&&whole(mid[1]/S.level)&&Math.abs(d[0])<=tx/2+1e-9&&Math.abs(d[2])<=tx/2+1e-9&&Math.abs(a.pos.x-mid[0]-300)<1e-9&&Math.abs(a.pos.y-mid[1]-400)<1e-9&&Math.abs(a.pos.z-mid[2]-200)<1e-9,
        'its middle the view\'s, moved onto a whole px of the map, laid on the ground as the sun\'s (groundMap: '+Math.hypot(d[0],d[2]).toFixed(2)+' px of '+tx.toFixed(2)+'): its edges do not crawl as the view moves, nor jump as the sun turns');
      ok(U.menOn.value===1&&U.menMap.value===K0.rt.texture&&Math.abs(at.x-.5)<.5/n+1e-6&&Math.abs(at.y-.5)<.5/n+1e-6&&Math.abs(at.z-.5)<tx/R&&Math.abs(near.x-at.x)<1e-6&&Math.abs(near.y-at.y)<1e-6&&near.z<at.z,
        'what reads it told the map and where a point lies in it: the view\'s middle at its middle, a point nearer the sun over the same px and less deep');
      cam.rotation.y=Math.PI;cam.updateMatrixWorld(true);VV.men(sheet,sun,o,1,cam,200,100,U);const b=log[1],fs=a.mat.fragmentShader,vs=a.mat.vertexShader;
      ok(Math.abs(a.ax.x*z[0]+a.ax.y*z[2])<1e-9&&a.ax.x>0&&Math.abs(b.ax.x+a.ax.x)<1e-9&&Math.abs(b.ax.y+a.ax.y)<1e-9&&/p\.x\+menA\.x\*s,p\.y\+position\.y\*tall,p\.z\+menA\.y\*s/.test(vs)&&Math.abs(a.mat.uniforms.tall.value-t.View3D.manLong(z[1],Math.hypot(z[0],z[2]))*z[1]/Math.hypot(z[0],z[2]))<1e-9&&a.mat.uniforms.tall.value<1&&/if\(a<\.5\)\{gl_Position=vec4\(2\.,2\.,2\.,1\.\);return;\}/.test(vs)&&/packDepthToRGBA\(gl_FragCoord\.z\)/.test(fs)&&fs.indexOf('.a<'+((1+S.men.mark)/2).toFixed(4)+')discard')>0&&a.mat.blending===T3.NoBlending,
        'each card stood on its anchor (a sentry on a wall at the wall\'s top), as much of its height as its shadow is to lie (manLong), turned square to the sun and to the camera\'s right; its solid px alone (a mark over a man, a man faded out: not in it)');
      W.pace.lv=2;VV.men(sheet,sun,o,1,cam,200,100,U);const small=K0.rt.width;W.pace.lv=K.pace.steps.length;const slow=VV.men(sheet,sun,o,1,cam,200,100,U),offS=U.menOn.value;W.pace.lv=0;
      sun.userData.off=true;const cave=VV.men(sheet,sun,o,1,cam,200,100,U);sun.userData.off=false;sheet.mesh.visible=false;const hid=VV.men(sheet,sun,o,1,cam,200,100,U);sheet.mesh.visible=true;const on=M.on;let off;try{M.on=false;off=VV.men(sheet,sun,o,1,cam,200,100,U)}finally{M.on=on}
      const p0=t.prefGet('shadows3d');let setOff;try{t.prefSet('shadows3d',false);setOff=VV.men(sheet,sun,o,1,cam,200,100,U)}finally{t.prefSet('shadows3d',p0)}
      ok(small===K.pace.steps[1].men&&small<n&&slow===false&&offS===0&&cave===false&&hid===false&&off===false&&setOff===false&&VV.men(sheet,sun,o,1,cam,200,100,U)===true,'frames slow: a coarser map ('+small+' px), then none (the flat ones again); none under no sun (a cave), with no card, switched off (shade.men.map.on), or with the shadows off in the settings');
      // (laid as the view is long, an upright phone's (the owner, 2026-12-25: "Why player heroes still have no shadow?"): a px of it
      //  about a px of the ground on every step, so a man's shadow is his shape and not a block beside him; all the view sees in it)
      M.fit=true;const w=130,h=282,ph=new T3.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,4000),p3=.65;ph.position.set(o.fx,o.fy+1500*Math.sin(p3),o.fz+1500*Math.cos(p3));ph.lookAt(o.fx,o.fy,o.fz);ph.updateMatrixWorld(true);
      const was=2*t.grownTo(h*M.box+M.pad,S.grow),px=[],seen=[];for(const lv of [0,1]){W.pace.lv=lv*2;const n2=log.length;VV.men(sheet,sun,o,1,ph,w,h,U);const C=K0.cam,n=K0.rt.width;px.push([(C.right-C.left)/n,(C.top-C.bottom)/n,was/n]);
        for(const x of [-w/2,0,w/2])for(const y of [-1,0,1]){const q=new T3.Vector3(o.fx+x,o.fy,o.fz+y*h/2/Math.sin(p3)).applyMatrix4(U.menM.value);seen.push(q.x>0&&q.x<1&&q.y>0&&q.y<1)}}
      ok(px[0].slice(0,2).every(v=>v<1.1)&&px[0][0]<.6&&px[1].slice(0,2).every(v=>v<1.5)&&px[1][0]<.75&&seen.every(v=>v),'an upright phone: a px of the people\'s map '+px.map(q=>q[0].toFixed(2)+' by '+q[1].toFixed(2)+' px of the ground (a square map: '+q[2].toFixed(2)+')').join(', slow ')+', and all the view sees lies in it');
      K0.rt.dispose();K0.mats.forEach(m=>m&&m.dispose())}
     finally{W.pace.lv=lv;M.fit=fit0}}
    // (the gateways cut into the map of what stops a lamp: the map's laid rings' (World3D holes))
    {const TW=t.TownWall,of0=TW.of,sh0=TW.shutTo,la0=window.liftAt,ta={},tb={},tc={},MW=t.MW,TL=t.TILE;
     try{TW.of=x=>x===tc?null:{gates:x===ta?[5+7*MW,6+7*MW]:[9+2*MW]};TW.shutTo=x=>x===tb;window.liftAt=x=>x/100;const H=W.holes.call({walls:{rings:new Map([[ta,1],[tb,1],[tc,1]])}});
      ok(H.length===2&&H[0].join()===[5*TL,7*TL,TL,TL,5.5*TL/100].join()&&H[1][0]===6*TL&&H[1][1]===7*TL,'the map\'s gateways: each gate\'s tile of a ring laid, at its ground\'s height ('+H.length+' of an open holding\'s two); none of one whose gates are shut, nor of one with no ring');
      const def={at:()=>1,row:()=>({look:true,arch:[10,28],rise:13}),wallRow:()=>({z:26})};TW.of=()=>({gates:[5+7*MW,6+7*MW],plan:{def,gates:[{x:2,y:3,w:1,h:1}],tile:()=>5+7*MW}});const H3=W.holes.call({walls:{rings:new Map([[ta,1]])}}),L3=5.5*TL/100;
      ok(H3.length===2&&H3[0].length===7&&Math.abs(H3[0][5]-(L3+14))<1e-9&&Math.abs(H3[0][6]-(L3+19.5))<1e-9&&H3[1].length===5,'and each gate\'s tile of its plan with its opening\'s top and its gatehouse\'s over its ground (the plan\'s px half the map\'s)')}
     finally{TW.of=of0;TW.shutTo=sh0;window.liftAt=la0}}
    // (a fight on a field of its own under the hour's light, a cave by its own fires (Field3D lit), with a view that only notes what it is asked)
    {const F=Object.create(t.Field3D.prototype),L=K.light,Q=L.lamps,got={},B0=t.B,setB=b=>{window.__b=b;window.eval('B=window.__b')},dk0=window.darkness,r0=L.real,o={fx:0,fz:0},V={w:300,h:200},fire=()=>({lights:[{x:10,y:20,r:50}]});let dk=0;
     F.V={sky(x,f,a){got.sky=[x,f,a]},setLamps(U,l){got.lamps=l.map(x=>({...x}))},stops(s,U,p,Z,w,h){got.stops=[s,Z,w,h]}};Object.assign(F,{sun:new T3.DirectionalLight(),hemi:new T3.HemisphereLight(),light:new T3.Color(),shade:new T3.Color(),U:{},scene:{},up:()=>2});
     try{window.darkness=()=>dk;setB(fire());F.lit(o,2,V);const day=got.sky[0]===F&&got.sky[1]===t.Clock.frac&&got.sky[2]===0&&got.lamps.length===0&&F.sun.userData.off===false;
      dk=1;F.lit(o,2,V);const f=got.lamps[0];
      ok(day&&got.sky[2]===L.night.field&&got.lamps.length===1&&f.x===10&&f.y===2+Q.up&&f.z===20&&f.r===50&&f.s===1&&got.stops[0]===F.scene&&got.stops[1]===2&&got.stops[2]===300&&got.stops[3]===200,
        'a field of its own by the clock: the sun by day, by night the moon under a sky '+L.night.field+' as deep as the map\'s, its fires its lamps (by the darkness)');
      dk=0;got.sky=null;setB({interior:{},...fire()});F.lit(o,2,V);
      ok(got.sky===null&&F.sun.userData.off===true&&F.sun.intensity===0&&Math.abs(F.light.r-L.cave)<1e-9&&F.shade.r===F.light.r&&Math.abs(F.hemi.intensity-L.cave*(L.hemi+L.sunI*L.way[1]/Math.hypot(...L.way)))<1e-9&&got.lamps.length===1&&got.lamps[0].s===L.fire&&L.fire>1&&L.cave<=.6&&got.lamps[0].r===50,
        'a cave has no sun at any hour: an even light ('+L.cave+' of the day\'s), no shadow\'s side, its fires its lamps '+L.fire+' as strong as a lamp at night (its glow seen against that light)');
      // (the same fight in the 2D view (render.js fieldNight; the owner, 2026-12-16: "Fix all still not right", a field fight dark at night in 3D where the 2D view is not): the night's tint over it too)
      {const sc=document.createElement('canvas');sc.width=sc.height=8;const sg=sc.getContext('2d'),c0=t.ctx,N=t.NIGHT_SKY,px=()=>{sg.fillStyle='#fff';sg.fillRect(0,0,8,8);t.fieldNight(8,8);return sg.getImageData(4,4,1,1).data};window.__w3d=sg;window.eval('ctx=window.__w3d');
       try{dk=0;setB(fire());const day=px()[0];dk=1;const nt=px();setB({interior:{},...fire()});const cave=px()[0];setB({world:{},...fire()});const map=px()[0];
        ok(day===255&&cave===255&&map===255&&nt[0]<nt[2]&&nt[0]>40&&nt[0]<200&&N.field>0&&N.field<=1&&sg.globalAlpha===1&&sg.globalCompositeOperation==='source-over',
          'the 2D view\'s field by night: the night\'s tint over it, '+N.field+' of its depth (white drawn '+nt[0]+', '+nt[1]+', '+nt[2]+'); none by day, in a cave or on the map (its own night)')}
       finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
      L.real=false;dk=1;F.lit(o,2,V);ok(got.sky===null&&!F.sun.userData.off&&F.sun.intensity===L.sunI&&F.light.r===1&&got.lamps.length===0,'the real lights off: the fixed light, as before')}
     finally{window.darkness=dk0;L.real=r0;setB(B0)}}
    c.geometry.dispose();m.geometry.dispose();m.material.dispose();c.material.dispose();sheet.tex.dispose()}
   // (the thin water about a man in it (Tape wash) stood at his feet on a sheet of its own, just before him, blended: Sheet3D washes)
   {const soft=[],view={scene:new T3.Scene(),tex:()=>new T3.Texture(),standMat:(...a)=>{soft.push(!!a[5]);return new T3.MeshBasicMaterial()}},men=new t.Sheet3D(view,'men'),wat=new t.Sheet3D(view,'wat',{soft:true}),tp=new t.Tape();
    tp.begin(0,0);tp.ctx.fillRect(-2,-8,4,6);tp.wash(()=>tp.ctx.fillRect(-5,-2,10,3));men.add({x:5,y:6,lift:-1,box:tp.box,ops:tp.ops,sig:'1'});men.washes(wat,tp,200);
    const it=wat.items[0],n=tp.ops.length;men.end();wat.end();
    ok(n===1&&tp.box[3]===-2&&it&&it.x===5&&it.y===6&&it.lift===-1&&it.z>0&&it.box[3]===1&&!soft[0]&&soft[1]&&wat.mesh.geometry.drawRange.count===6,'a man\'s water a blended card of its own at his feet, out of his own picture')}
   {const view={scene:new T3.Scene(),tex:()=>new T3.Texture(),standMat:()=>new T3.MeshBasicMaterial()},sheet=new t.Sheet3D(view,'test',{xray:true});
    const add=(x,fade,foe)=>sheet.add({x,own:x===1,foe:!!foe,y:15,box:[-2,-3,4,1],fade,ops:[],sig:String(x)});
    add(1,.3);sheet.end();const m=sheet.mesh,g=m.geometry,idx=g.index,attr=g.attributes.position;
    add(2,.7);sheet.end();
    ok(g===m.geometry&&attr===g.attributes.position&&idx===g.index&&g.attributes.anchor.array[0]===2&&Math.abs(g.attributes.fade.array[0]-.7)<1e-6,'a moving figure reuses the same buffers and updates its anchor and fade');
    const n=sheet.cap+1;for(let i=0;i<n;i++)add(i,.5);sheet.end();
    const grown=m.geometry,more=grown!==g&&grown.drawRange.count===n*6&&grown.attributes.anchor.array[(n-1)*12]===n-1;
    sheet.end();const empty=!m.visible&&grown.drawRange.count===0;add(3,1);sheet.end();
    ok(more&&empty&&m.visible&&m.geometry===grown&&grown.drawRange.count===6,'sheet grows, hides empty frames and draws only active sprites');
    const xray=sheet.xray.mesh;
    add(1,1);add(2,1);sheet.end();
    const own=xray.visible&&xray.geometry.drawRange.count===6&&xray.renderOrder<m.renderOrder;
    add(2,1);sheet.end();
    ok(own&&!xray.visible&&sheet.xray.mesh===xray,'only party members enter the hidden pass, drawn before the figures (a silhouette where land or a model hides one, never over another figure), and the mesh is reused');
    // (a fight on the map: the foes you see in a hidden pass of their own, in their tint: the owner, 2026-12-21, "it seems like battle
    //  sprites are gone", a fight in a wood seen from low)
    add(1,1);add(2,1,true);add(3,1);sheet.end();const foe=sheet.xfoe.mesh;
    ok(foe.visible&&foe.geometry.drawRange.count===6&&xray.geometry.drawRange.count===6&&foe.renderOrder===xray.renderOrder,'a foe in a pass of his own, beside yours');
    for(const q of [xray,foe]){q.geometry.dispose();q.material.dispose()}
    grown.dispose();m.material.dispose();sheet.tex.dispose()}
   // (the owner's phone, 2026-12-18: the whole figures' sheet drawn and sent again each frame for the one figure that changed)
   {const tp=new t.Tape(),g=tp.ctx,pic=(x,y,c,w=4)=>{tp.begin(x,y);g.save();g.translate(x,y);g.fillStyle=c;g.fillRect(-2,-10,w,10);g.restore();return{h:tp.h,ops:tp.ops,box:tp.box}},
      a=pic(10,20,'#f00'),b=pic(300,7,'#f00'),c=pic(10,20,'#0f0'),d=pic(10,20,'#f00',5);
    ok(a.h===b.h&&a.h!==c.h&&a.h!==d.h&&c.h!==d.h,'a tape\'s sum: the same picture at another place the same sum, another colour or size another');
    {const e=pic(10.25,20.75,'#f00');tp.begin(0,0);g.fillStyle='#f00';g.translate(.25,0);g.fillRect(0,0,2,2);g.translate(3,0);g.fillRect(0,0,2,2);const h1=tp.h;tp.begin(0,0);g.fillStyle='#f00';g.translate(.25,0);g.fillRect(0,0,2,2);g.translate(3.5,0);g.fillRect(0,0,2,2);
     ok(e.h===a.h&&h1!==tp.h,'moved whole by part of a px the same sum (the sheet lays it from its own corner); one part of it moved against another, another')}
    const Q=t.WORLD3D.sheets,sent=[],view={scene:new T3.Scene(),tex:()=>new T3.Texture(),standMat:()=>new T3.MeshBasicMaterial(),r:{copyTextureToTexture:(p,src)=>sent.push([p.x,p.y,src.image.width,src.image.height])}},
      sheet=new t.Sheet3D(view,'part'),K=sheet.K,ver=()=>sheet.tex.version,put=(...L)=>{for(const [x,q] of L)sheet.add({x,y:15,box:q.box,ops:q.ops,sig:q.h+','+q.ops.length});sheet.end()},
      red=x=>sheet.g.getImageData(x+1+K,2+K,1,1).data,f0=Q.fresh;
    try{Q.fresh=1e9;put([1,a],[2,a],[3,c]);const v0=ver(),s0=sheet.slots.map(s=>s.x),W=sheet.cv.width,H=sheet.cv.height;
      ok(v0>0&&!sent.length&&sheet.slots.length===3&&sheet.slots[0].w%Q.slot===0&&red(s0[0])[0]===255&&red(s0[2])[1]===255,'a sheet first made: drawn and sent whole, each picture in a slot of '+Q.slot+' px steps ('+sheet.slots[0].w+' by '+sheet.slots[0].h+')');
      put([5,a],[9,a],[3,c]);ok(ver()===v0&&!sent.length,'the same pictures elsewhere on the map: nothing drawn again, nothing sent');
      put([5,a],[9,c],[3,c]);const s=sheet.slots[1];
      ok(ver()===v0&&sent.length===1&&sent[0][0]===s.x&&sent[0][1]===H-s.y-s.h&&sent[0][2]===s.w&&sent[0][3]===s.h&&red(s0[1])[1]===255&&red(s0[1])[0]===0&&red(s0[0])[0]===255,
        'one picture changed: it alone drawn again and sent, its slot\'s '+sent[0][2]+' by '+sent[0][3]+' px of the sheet\'s '+W+' by '+H);
      sent.length=0;put([5,a],[9,d],[3,c]);ok(ver()===v0&&sent.length===1&&sheet.slots.map(q=>q.x).join()===s0.join(),'a picture a px wider keeps its slot: sent on its own again');
      sent.length=0;put([5,a],[9,d],[3,c],[4,a]);const v1=ver();ok(v1>v0&&!sent.length&&sheet.slots.length===4,'one more picture: the slots laid again, the sheet sent whole');
      const p0=Q.part;try{Q.part=0;put([5,c],[9,d],[3,c],[4,a]);ok(ver()>v1&&!sent.length,'what changed over its share of the sheet: sent whole')}finally{Q.part=p0}
      const v2=ver();Q.fresh=0;put([5,a],[9,d],[3,c],[4,a]);ok(ver()>v2&&!sent.length,'while it changes, made again whole every '+f0+' ms');
      const v3=ver();put([5,a],[9,d],[3,c],[4,a]);ok(ver()===v3&&!sent.length,'and not while nothing does')}
    finally{Q.fresh=f0;sheet.mesh.geometry.dispose();sheet.mesh.material.dispose();sheet.tex.dispose()}}
   {const D=t.WallDamage3D,on=t.WORLD3D.on,n=9,ring=new Uint8Array(n*n),row=t.Defences.styled('vale','wall','stone');
    const view={tex:im=>new T3.CanvasTexture(im),veiled:m=>m},walls=new t.Walls3D(view);
    const lay={S:n,ring,towers:[],gates:[],under:w=>[w],inside:(x,y)=>y<0,def:{at:()=>null,wallRow:()=>row}};
    const S={W:n,clim:'grass',cul:'vale',lay,flat:true,seed:1},sc={hurt:[],at:[],holes:0,wear:new Map()};
    const hit=hp=>{D.hit(sc,{w:[4],hp,hp0:100});return t.DefenceArt.of(S,sc)};
    const damaged=A=>A.pieces.find(p=>p.mod?.R.damage)?.mod.R;
    ring.fill(1,0,n);
    try{
      t.WORLD3D.on=true;
      const intact=hit(100),light=hit(75),same=hit(51),medium=hit(50),heavy=hit(25);
      const stages=[light,medium,heavy].map(A=>damaged(A).damage.spans[0].level);
      ok(!damaged(intact)&&same===light&&stages.join()==='1,2,3','wall wear changes only at 75, 50 and 25 percent and leaves the shared intact piece alone');
      const model=walls.mod(damaged(heavy));
      ok(model===walls.mod(damaged(heavy))&&model.mat.alphaTest>0&&model.geo.attributes.position.array.every(Number.isFinite),'the damaged wall reuses a finite cutout mesh');
      const scar={at:[3,4,5],holes:1,day:t.G.day};
      const heap=t.DefenceArt.of(S,scar).pieces.filter(q=>q.part==='rubble').map(q=>q.mod.R.damage);
      ok(heap.length===3&&heap.filter(b=>b.heap.torn).length===2&&heap.every(b=>b.repair===3)&&
        [0,5,10,14].map(age=>D.repair({...scar,day:t.G.day-age})).join()==='3,2,1,0','the wall\'s torn ends stand at the breach\'s edges only and scaffold tiers disappear over the repair period');
      // (the owner, 2026-12-26: "Check wall collapse models and update accordingly": every wall falls as what it is made of)
      const own=[],MX=t.PX.MODEL_EXTRA,generic=['base','rim','soffit','shade','timber'],faces=['valeCoursed','valeRubble','valeField','leagueCoursed','leagueLaced','leagueBrick','karnBlock','karnStrapped','sylvanSmooth','sylvanSlab','sylvanInlaid','hewnwall','logwall','wattlewall','elfhewn','elfwattle','elfstakes','stakes'].filter(m=>MX.textures[m]||t.PX.modelTones(m)||t.DefenceArt.timber[m]);
      for(const face of faces){
        const b=new t.WallBreak3D(row,1,3,face),pal=new Set([b.tones,b.logs].flat().map(c=>c.join()));
        b.heap={torn:4,open:3,join:8,lie:[1,1,3,3]};const F=b.faces([]);
        const tint=f=>{const [r,g,l]=t.Portal3D.color(f,1,1),near=[...pal].some(c=>{const q=c.split(',').map(Number),k=(r+g+l)/(q[0]+q[1]+q[2]);return Math.abs(r-q[0]*k)<9&&Math.abs(g-q[1]*k)<9&&Math.abs(l-q[2]*k)<9});return near};
        const loose=F.filter(f=>f.paint);
        if(!F.length||F.some(f=>generic.includes(f.mat))||!F.every(f=>[...f.O,...f.eu,...f.ev].every(Number.isFinite))||!loose.every(tint))own.push(face)
      }
      ok(faces.length>12&&!own.length,'a breach is of the wall\'s own stone, brick or timber, whatever its face',own.join());
      const mid=new t.WallBreak3D(row,1,0,'valeCoursed');mid.heap={torn:0,open:0,join:15,lie:[1,1,3,3]};
      const rim=(b,x)=>b.faces([]).map(f=>f.O).filter(p=>Math.abs(p[0]-x)<1e-6).length;
      ok(rim(mid,0)>0&&(mid.heap={...mid.heap,join:0},rim(mid,0)===0),'two fallen pieces meet edge to edge, a mound\'s outer edge kept inside the wall\'s face');mid.heap.join=15;
      const high=t.WallBreak3D.prototype.stone;let top=0;
      try{t.WallBreak3D.prototype.stone=()=>{};for(const f of mid.faces([]))for(const p of [f.O,f.O.map((v,i)=>v+f.eu[i]*f.w),f.O.map((v,i)=>v+f.ev[i]*f.h)])if(p.every(Number.isFinite))top=Math.max(top,p[2])}finally{t.WallBreak3D.prototype.stone=high}
      ok(top>1&&top<8,'the middle of a breach lies low enough to walk over',top.toFixed(1));
      // (the owner, 2026-12-26: "Make sure these supporting planks are facing inside not expose to outside, otherwise enemy can climb")
      const planks=(b,inner)=>{const was=b.frame,got=[];b.frame=function(...a){const i=this.out.length;was.apply(this,a);got.push(...this.out.slice(i))};b.faces([]);delete b.frame;return got.length>0&&got.every(f=>inner(f.O))};
      const hurt=new D(lay,scar,new Set(),new Set([4]));
      ok(planks(hurt.straight({R:{}},row,4,0,[false,true,false,false]).R.damage,p=>p[1]<0),'a mended wall\'s scaffold stands on its court side, none on its outer face');
      const shut=new D({...lay,inside:()=>false},scar,new Set(),new Set([4])).straight({R:{}},row,4,0,[false,true,false,false]).R.damage;
      ok(shut.spans[0].back===0,'and none where no court lies behind the wall');
      const check=([sx,sy],k)=>{
        const d={sx,sy,c:4,k,x:sx>0?2:6,y:sy>0?2:6},i=t.MapPlan.cell(d,1,1,n);
        const damage=new D(lay,{},new Set(),new Set([i])),R=t.DefenceArt.aslant(row,d,'grass','stone','stone',null);
        const part=damage.corner(R,row,d),s=part.damage.spans[0],m=walls.mod(part,true);
        const valid=part.transient&&!R.damage&&s.nx*sx<0&&s.ny*sy<0&&part.damage.spans.length<d.c&&
          m.geo.attributes.position.array.every(Number.isFinite)&&!walls.mods.has(part);
        m.geo.dispose();m.mat.map.dispose();m.mat.dispose();
        const mend=new D(lay,scar,new Set(),new Set([i])).corner(R,row,d).damage,line=(d.c-2)*t.TILE;
        return valid&&planks(mend,p=>p[0]*sx+p[1]*sy>line+t.TILE)
      };
      ok([[1,1],[-1,1],[-1,-1],[1,-1]].every(check),'each diagonal keeps damage local to the hit and out of the permanent mesh cache');
      const fight={pic:{falls:[]},kind:'stone',z:22};
      for(let i=0;i<9;i++)D.fall(fight,{w:[4]},i);
      ok(fight.pic.falls.length===(t.reducedMotion()?0:D.bursts),'collapse particles are capped and respect reduced motion')
    }finally{t.WORLD3D.on=on;for(const m of walls.mods.values()){m.geo.dispose();m.mat.map.dispose();m.mat.dispose()}}
   }
   // A ray down each road has to clear both mouths. A shut gate or a masonry pier must stop it.
   {const view={tex:()=>null,veiled:m=>m},walls=new t.Walls3D(view),row=t.DEFENCES.gate.gatehouse,wall=t.DEFENCES.wall.stone;
    {const on=t.WORLD3D.on,n=9,ring=new Uint8Array(n*n);ring.fill(1,0,n);
     try{
       t.WORLD3D.on=true;
       for(const cul of ['vale','karn','sylvan']){
         const size=6,line=new Uint8Array(size*size),fore=new Uint8Array(size*size),host=new Int32Array(size*size);
         for(let x=0;x<size;x++){
           line[2*size+x]=1;fore[3*size+x]=1;host[3*size+x]=2*size+x
         }
         const tower=t.Defences.styled(cul,'tower','corner'),w=t.Defences.styled(cul,'wall','great');
         const lay={S:size,ring:line,fore,host,diags:[],zone:new Uint8Array(size*size),towers:[{x:2,y:2}],gates:[],
           inside:(x,y)=>y<2,def:{at:()=>({name:'tower'}),wallRow:()=>w,row:()=>tower}};
         const art=new t.DefenceArt({W:size,clim:'grass',cul,lay,flat:true,seed:1},null,'drum');
         const pieces=art.pieces.filter(p=>p.mod?.R),R=pieces.find(p=>p.piece==='tower').mod.R;
         const faces=R.I.F.filter(f=>!f.ghost&&f.P?.length>=3),body=t.Fort3D.batter(faces);
         const radius=16+tower.out,foot=body.filter(f=>f.part==='tb').flatMap(f=>f.P);
         ok(pieces.length===9&&R.detail.doors.length===2&&R.detail.doors.every(d=>d[4]===w.z),
           cul+' round tower replaces four wall tiles and keeps both walks at sill height');
         ok(faces.some(f=>f.part==='tw')&&!body.some(f=>f.part==='tw')&&!!foot.length===!!w.batter&&
           foot.every(([x,y,z])=>z?Math.hypot(x-16,y-16)<=radius:Math.hypot(x-16,y-16)>radius),
           cul+' round tower leaves rectangular joins in the sprite and tapers the stone foot into the shaft');
         // (the owner, 2026-12-24, "Why this tower is not the same material or color with wall": its shaft is one tone all round, the wall's: the picture's lit and shaded halves are the sun's to give)
         let sheet=null;const own=new t.Walls3D({tex:im=>(sheet=im,null),veiled:m=>m}),light=(Q,shaft)=>{
           const M=own.mod(Q),{position:P,uv:V}=M.geo.attributes,I=M.geo.index,W=sheet.width,H=sheet.height,px=sheet.getContext('2d').getImageData(0,0,W,H).data,sides=[[0,0],[0,0]];let n=0;
           for(let i=0;i<I.count;i+=3){
             const a=[0,1,2].map(j=>I.getX(i+j)),p=a.map(k=>new T3.Vector3().fromBufferAttribute(P,k)),q=a.map(k=>new T3.Vector2().fromBufferAttribute(V,k)),
               m=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(),c=p[0].clone().add(p[1]).add(p[2]).divideScalar(3),x=c.x-8,z=c.z-8;
             if(Math.abs(m.y)>.02||shaft&&(c.y<8||c.y>14||Math.hypot(x,z)<6||Math.abs(m.x)<.05||Math.abs(m.z)<.05))continue;
             n++;
             for(const [u,v] of [[.2,.2],[.6,.2],[.2,.6],[.33,.33],[.1,.45],[.45,.1]]){const s=q[0].clone().multiplyScalar(1-u-v).addScaledVector(q[1],u).addScaledVector(q[2],v),o=(Math.min(H-1,Math.floor((1-s.y)*H))*W+Math.floor(s.x*W))*4;
               if(px[o+3]){const e=sides[x>0?1:0];e[0]+=px[o]+px[o+1]+px[o+2];e[1]++}}
           }
           return{n,west:sides[0][0]/sides[0][1],east:sides[1][0]/sides[1][1],all:(sides[0][0]+sides[1][0])/(sides[0][1]+sides[1][1])}
         },T0=light(R,true),W0=light(pieces.find(p=>p.piece!=='tower').mod.R),mid=T0.all,wall0=W0.all;
         ok(T0.n>=20&&Math.abs(T0.west-T0.east)<mid*.1&&Math.abs(mid-wall0)<wall0*.12,
           cul+' round tower: its stone is one tone all round and the wall\'s ('+[T0.west,T0.east,wall0].map(Math.round)+')')
       }
       for(const kind of ['stone','mantle','great']){
         const row=t.Defences.styled('vale','wall',kind);
         const lay={S:n,ring,towers:[],gates:[],inside:(x,y)=>y<0,def:{at:()=>null,wallRow:()=>row}};
         const art=new t.DefenceArt({W:n,clim:'grass',cul:'vale',lay,flat:true,seed:1},null,'slits');
         const parts=art.pieces.filter(p=>p.mod?.R),open=parts.filter(p=>p.mod.R.detail?.slit);
         const inset=p=>{
           const R=p.mod.R,top=R.detail.slit,M=walls.mod(R),mesh=new T3.Mesh(M.geo,M.mat);
           const depth=x=>new T3.Raycaster(new T3.Vector3(x,(top-2.5)/2,12),new T3.Vector3(0,0,-1)).intersectObject(mesh)[0]?.distance;
           const gap=depth(4)-depth(2);
           return gap>.2&&gap<.5
         };
         ok(open.length&&open.length<parts.length&&open.every(inset)&&(!row.gallery||open.some(p=>p.mod.R.detail.slit===row.gallery[0])),
           kind+' wall slits are recessed with solid masonry beside them')
       }
     }finally{t.WORLD3D.on=on}
     const cv=t.mkcv(8,8),g=cv.getContext('2d');
     t.DefenceArt.slit(g,3,1);
     const [r,gc,b,a]=g.getImageData(3,3,1,1).data;
     ok(a===255&&Math.max(r,gc,b)<50,'the 2D wall slit has a dark centre')}
    const ray=(side,shut,broken,gate=row)=>{
      const across=side==='W',d=t.Portal3D.gate({side,w:4,h:4},{row:gate,wall},0,32,broken,shut);
      const R=t.DefenceArt.raw(128,'grass','stone','stone',box=>box('g',-3,67,-3,34,0,d.height));
      R.detail=d;
      const M=walls.mod(R),mesh=new T3.Mesh(M.geo,M.mat),hit=u=>{
        const p=new T3.Vector3(across?-20:u/2,4,across?u/2:-20),v=new T3.Vector3(across?1:0,0,across?0:1);
        return new T3.Raycaster(p,v).intersectObject(mesh).length>0
      };
      const result=hit(32)&&[16,48].every(u=>hit(u)===(shut&&!broken));
      t.dropMesh(mesh);return result
    };
    for(const side of ['N','W']){
      ok(ray(side,false,false)&&ray(side,true,false)&&ray(side,true,true),side+' gatehouse has two open lanes, a pier and a working portcullis');
      ok(ray(side,true,false,t.DEFENCES.gate.posts)&&ray(side,false,false,t.DEFENCES.gate.posts),side+' timber gate opens under its lintel')
    }
    const c={T:32,x:3,y:3,wall,row:{look:'round'},out:4,z:48,cut:[0,0],mat:'stone',doors:[],joins:[]};
    const D=t.Portal3D.tower(c,(x,y)=>y===2||x===5,()=>false,{S:8},'vale'),F=t.Portal3D.faces({detail:D},[]);
    ok(D.doors.length===2&&D.doors.every(q=>q[4]===wall.z)&&D.doors.some(q=>q[3]===-1)&&D.doors.some(q=>q[2]===1)&&
      F.every(f=>f.P.every(q=>q[2]>=wall.z&&q[2]<=c.z&&q.every(Number.isFinite))),'rear and side frames sit on the walks and fit below the crown');
    for(const culture of ['sylvan','league']){
      const row=t.Defences.styled(culture,'tower','corner'),w=t.Defences.styled(culture,'wall','stone');
      const tower={...c,row,wall:w,out:row.out,mat:w.mat,walk:w.mat,land:{},ways:{},low:[0,0],look:t.PX.MODEL_LOOK[culture]};
      const R=t.DefenceArt.raw(160,'grass',w.mat,w.mat,(...a)=>t.DefenceArt.towers[row.look](tower,...a));
      const M=walls.mod(R),pos=M.geo.attributes.position,roof=[],base=tower.z/2;
      for(let i=0;i<pos.count;i++)if(pos.getY(i)>base)roof.push([pos.getX(i),pos.getZ(i),pos.getY(i)]);
      const b=t.Fort3D.bounds(roof),span=(tower.T+2*row.out)/2;
      ok(Math.abs(b.w-b.d)<.001&&b.w>span&&Math.abs(b.x-8)+Math.abs(b.y-8)<.001&&b.h>span*.4,
        culture+' tower has a centred roof over all four sides and enough rise for its span');
      M.geo.dispose();M.mat.dispose()
    }
    const R=t.DefenceArt.raw(96,'grass','stone','stone',box=>{
      box('rw',0,16,0,16,0,5);box('rw',0,16,0,14,5,22)
    });
    const wallMesh=walls.mod(R),pos=wallMesh.geo.attributes.position;
    const front=h=>Math.max(...Array.from({length:pos.count},(_,i)=>pos.getY(i)===h?pos.getZ(i):-1));
    ok(front(0)===8&&front(2.5)===7&&front(11)===7,'the wall slopes in at its foot and keeps the walk at door height');
    wallMesh.geo.dispose();wallMesh.mat.dispose();
    const keep=t.PX.centreModel({tier:'castle',culture:'vale',ring:true,seed:1,detail:2});
    const source=keep.px.F.filter(f=>f.P.length&&!f.ghost),old=source.length;
    const built=t.Fort3D.faces(keep,source),width=k=>t.Fort3D.bounds(built.filter(f=>f.part===k&&f.cls==='wall').flatMap(f=>f.P)).w;
    const turret=width('dt1'),main=width('dj');
    ok(Math.abs(turret-width('dt-1'))<1e-6&&turret>main*.38&&turret<main*.48,
      'both flanking turrets are proportioned to the keep');
    ok(built.length<old&&built.some(f=>f.portal)&&!built.some(f=>f.part==='dj.mer')&&source.some(f=>f.part==='dj.mer'),
      'the keep uses fewer, larger battlements and leaves the sprite intact');
    // (the rock a dwarf citadel is built against: broken steps with ledges, on the ground its rough round tower stands on)
    {const seat=t.PX.centreModel({tier:'city',culture:'karn',ring:true,seed:1,detail:2});
    const rough=seat.px.F.filter(f=>f.P.length&&!f.ghost),rocks=t.Fort3D.faces(seat,rough);
    const crag=[...new Set(rough.filter(f=>f.round&&t.Site3D.stone.has(f.mat)).map(f=>f.part))];
    const was=t.Fort3D.bounds(rough.filter(f=>f.part===crag[1]).flatMap(f=>f.P));
    const now=rocks.filter(f=>f.P.every(p=>p[0]>was.x-was.w/2-1&&p[0]<was.x+was.w/2+1&&Math.abs(p[1]-was.y)<was.d/2+1&&p[2]<=was.h+1)&&
      (t.Site3D.stone.has(f.mat)||f.mat==='moss'));
    const at=t.Fort3D.bounds(now.flatMap(f=>f.P)),steps=new Set(now.flatMap(f=>f.P.map(p=>Math.round(p[2])))).size;
    ok(crag.length===2&&!rocks.some(f=>crag.includes(f.part))&&now.length>100&&at.w>was.w*.7&&at.w<=was.w+.1&&at.h>was.h*.9&&steps>12,
      'a dwarf citadel stands against broken rock, not a round pillar ('+[crag.length,now.length,at.w/was.w,at.h/was.h,steps].map(v=>+v.toFixed(2)).join(', ')+')');}
    const batch=new t.PropBatch3D();batch.rock(4,4,0,8,6);batch.log(20,4,0,14,4,1);batch.chest(40,4);
    const props=batch.mesh(view),hit=x=>new T3.Raycaster(new T3.Vector3(x,30,4),new T3.Vector3(0,-1,0)).intersectObject(props).some(h=>h.point.y>1);
    ok([4,20,40].every(hit)&&props.geometry.attributes.normal.array.every(Number.isFinite),'rock, log and chest have depth and share one mesh');t.dropMesh(props);
    const nature=(x,clim,v)=>{
      const b=new t.PropBatch3D();
      if(v==null)b.rock(x,23,0,12,9,clim);else b.log(x,23,0,10+v,v,1,clim);
      return b
    };
    const rocks=Array.from({length:32},(_,i)=>nature(i*19,'grass')),logs=Array.from({length:8},(_,i)=>nature(17,'swamp',i));
    const types=list=>new Set(list.map(b=>b.idx.length)).size;
    ok(types(rocks)>=5&&types(logs)===3,'rocks vary in silhouette and logs carry zero, one or two broken branches');
    const rebuilt=nature(17,'swamp',3);
    ok(rebuilt.pos.join()===logs[3].pos.join()&&rebuilt.uv.join()===logs[3].uv.join(),'a revisited log keeps its direction, bark and broken end');
    const tiles=b=>new Set(b.uv.map((u,i)=>i%2?Math.floor((1-u)*4)*4+Math.floor(b.uv[i-1]*4):null));
    ok(tiles(nature(1,'desert')).has(2)&&tiles(nature(1,'frost')).has(4)&&tiles(nature(17,'frost',5)).has(12),'sandstone, snowcaps and snow on bark follow the climate');
    ok(rocks.concat(logs).every(b=>b.pos.every(Number.isFinite)&&b.uv.length*3===b.pos.length*2&&b.uv.every(q=>q>0&&q<1)&&b.idx.length<=240),'solid scenery stays inside its texture sheet and within 80 triangles per prop');
    const fcv=t.mkc(32,32,g=>{g.fillStyle='#ff0000';g.fillRect(0,0,32,32)}),logGround=t.mkc(4,4,g=>{g.fillStyle='#00ff00';g.fillRect(0,0,4,4)});
    const p={kind:'log',bake:[2,2],s:logGround},stump={kind:'stump',bake:[2,9],s:logGround};
    const patches=t.mkc(4,8,g=>{g.drawImage(logGround,0,0);g.fillStyle='#008800';g.fillRect(0,4,4,4)});
    const rec={fcv,fr:2,logGround:patches,props:[p,stump]},L=t.Ground3D.laid(rec,null,0,0,16,16);
    const green=(cv,y)=>cv.getContext('2d').getImageData(3,y,1,1).data[1];
    const flower={kind:'flowers',plant:{v:2},bake:[2,15],s:logGround},all=[p,stump,flower];
    const atlas=t.mkc(...t.terrainPatches(all,8),g=>t.terrainPatches(all,8,(o,x,y,w,h)=>{
      g.fillStyle=o===flower?'#00bb00':'#008800';g.fillRect(x,y,w,h)
    }));
    const plants=t.Ground3D.laid({...rec,logGround:atlas,props:all},null,0,0,16,16);
    ok(atlas.width===8&&atlas.height===8&&green(plants.pic,2*plants.N+16)===187&&!green(fcv,16),
      'wrapped patches restore the ground under wildflowers without changing the 2D picture');
    ok(green(L.pic,2*L.N+10)===136&&!green(fcv,10),'stump and log patches restore in paint order only in 3D');
    ok(green(L.pic,2*L.N+3)===255&&!green(fcv,3)&&!t.Ground3D.solid({},p),'3D restores the ground under a log, keeping 2D and older chunks intact')
   }
   // The round elven hall has a level rim at every turn. Its anchor stays on the same map point, and its foot's corners on the
   // ground under them (posed apart from the ground, they slid up to 10 px over it at a turn).
   const hall=t.PX.buildingModel({type:'elfhall',people:'elf',culture:'sylvan',seed:1,yaw:0,env:'grass',detail:2});
   // (laid without its kit's parts, its ornaments as they are painted: gfx/build3d.js cuts the walls its doors are in and gfx/yard3d.js
   //  makes its roof's curls and lamps anew, and this reads the mesh's corners face by face)
   const kit=t.BUILD3D.on;t.BUILD3D.on=false;t.Yard3D.faces=(m,F)=>F;let mesh;
   try{mesh=t.modelMesh({tex:()=>null,veiled:m=>m},hall,984,770,32)}finally{t.BUILD3D.on=kit;delete t.Yard3D.faces}
   const pos=mesh.geometry.attributes.position;
   const ring=[];let first=0;
   for(const f of hall.px.F){if(f.ghost||!f.P||f.P.length<3)continue;
     if(f.part==='h'&&f.round)ring.push(new T3.Vector3().fromBufferAttribute(pos,first));first+=f.P.length}
   const level=(yaw,pitch)=>{
     V.yaw=yaw;V.pitch=pitch;const a=V.aim(C,1000,800,(x,y)=>y,1,200,100);
     mesh.updateMatrixWorld(true);
     const screen=v=>{const q=v.clone().applyMatrix4(mesh.matrixWorld).project(C);return[100*(1+q.x),50*(1-q.y)]};
     const centre=screen(new T3.Vector3()),anchor=a.P(mesh.position.x,mesh.position.z);
     const rim=ring.map(screen),mean=i=>rim.reduce((s,q)=>s+q[i],0)/rim.length,cx=mean(0),cy=mean(1);
     const foot=[[-16,-16],[16,-16],[16,16],[-16,16]].every(([dx,dy])=>{const s=screen(new T3.Vector3(dx,0,dy)),g=a.P(mesh.position.x+dx,mesh.position.z+dy);return Math.hypot(s[0]-g[0],s[1]-g[1])<1e-5});
     return rim.length>=16&&foot&&Math.hypot(centre[0]-anchor[0],centre[1]-anchor[1])<1e-5&&
       rim.every(([x,y])=>Math.abs(Math.hypot(x-cx,(y-cy)/Math.tan(pitch))-7.5)<1e-4)};
   ok(level(-.6,K.start.pitch)&&level(K.start.yaw,K.start.pitch)&&level(.6,K.tilt[1])&&level(0,K.pitch)&&level(Math.PI/2,K.tilt[0])&&level(Math.PI,K.start.pitch)&&level(-2.2,K.tilt[1]),'round hall keeps its radius, as round on the ground at every turn (east, south, west of it too), its ground anchor and its foot on the ground, high and low tilt, and north');
   {const [hx,hy]=t.modelOffset(hall),hq=32/hall.cell;ok(Math.abs(mesh.position.z+(hall.cell-hy)*hq/t.PX.MODEL_CAMERA.depth-(770+32))<1e-9&&Math.abs(mesh.position.x-(984+hx*hq))<1e-9,'its plan from its picture\'s bottom edge back, at its true depth (the picture lays it at '+t.PX.MODEL_CAMERA.depth+' of it)')}
   mesh.geometry.dispose();mesh.material.dispose();
   {const view={tex:im=>new T3.CanvasTexture(im),veiled:m=>m},site=(type,seed,form)=>{
      const m=t.PX.buildingModel({type,seed,form,env:'grass',detail:2}),mesh=t.modelMesh(view,m,0,0,m.cell,undefined,t.Site3D);
      mesh.position.set(0,0,0);mesh.updateMatrixWorld(true);return mesh
    };
    const hit=(mesh,x,h,z=26,dir=-1)=>new T3.Raycaster(new T3.Vector3(x,h,z),new T3.Vector3(0,0,dir)).intersectObject(mesh)[0]?.point.z;
    // (a ruined gate, 64 px since 2026-12-26: its arch in the middle, a tower either side)
    const arch=site('ruins',10,'gate'),tomb=site('crypt',3),cave=site('cave',2);
    ok(hit(arch,0,8,80)===undefined&&hit(arch,0,8,-80,1)===undefined&&hit(arch,12,8,80)>0,'a ruined gate\'s arch open from either side, its jamb solid');
    ok(hit(tomb,0,8)+3<hit(tomb,9,8)&&hit(cave,0,8)+3<hit(cave,9,8),'the tomb and cave mouths sit back inside their surrounds');
    for(const mesh of [arch,tomb,cave])t.dropMesh(mesh);
    for(const [i,env] of ['grass','desert','swamp','frost'].entries()){
      const m=t.PX.buildingModel({type:'cave',env,seed:i+1,detail:2,snow:env==='frost'?1:0});
      const b=new t.Site3D(m,m.px.F).bounds('f0'),mesh=t.modelMesh(view,m,0,0,m.cell,undefined,t.Site3D);
      mesh.position.set(0,0,0);mesh.updateMatrixWorld(true);
      const depth=hit(mesh,b.x,b.h*.42,45);
      ok(Number.isFinite(depth)&&depth<b.front-2&&Object.values(mesh.geometry.attributes).every(a=>a.array.every(Number.isFinite)),
        env+' cave has a clear recessed opening and finite geometry');
      t.dropMesh(mesh)
    }
    const mouth=seed=>{
      const s=new t.Site3D({seed},[]);
      s.cave({x:0,w:16,h:12,front:11,mat:'rock'});
      return s.out.filter(f=>f.mat==='dark').flatMap(f=>f.P)
    };
    const rim=mouth(2),edge=rim.filter(p=>p[2]>3),depths=new Set(edge.map(p=>p[1]));
    ok(depths.size>5&&JSON.stringify(rim)===JSON.stringify(mouth(2))&&JSON.stringify(rim)!==JSON.stringify(mouth(3)),
      'cave lips vary in depth and shape by seed and stay fixed across visits');
    const camp=t.campSprite(9,'hideout','grass',6),S=new t.Stood3D(view),p=S.proto(camp),im=p.mat.map.image;
    ok(S.proto(camp)===p&&im.width*im.height<=512*512&&Object.values(p.geo.attributes).every(a=>a.array.every(Number.isFinite)),
      'a large stockade shares one cached mesh with finite coordinates on a compact sheet');
    p.geo.dispose();p.mat.map.dispose();p.mat.emissiveMap?.dispose();p.mat.dispose()}
   // a site as its model (the owner, 2026-12-15: "Make sites into 3d"): what its picture marks on itself stood at its own place by
   // its model (modelPoint); its model stood where its picture's corner is, at its ground's lift, one a frame made, hidden when
   // not put, dropped when long unseen (Stood3D); off unless the 3D view draws; an outpost's tower its piece, its standard the rest
   {const camp=t.W.sites.find(s=>s.type==='camp'&&!s.tunnel)||t.W.sites.find(s=>t.siteSprite(s).mk&&t.siteSprite(s).fire),cv=t.siteSprite(camp),m=cv.mk(1),[ex,ey]=t.modelOffset(m);
    const back=(px,py)=>{const Q=t.modelPoint(m,px,py);return[ex+Q[0],ey+Q[1]-Q[2],Q[2]]},fq=back(cv.fire[0],cv.fire[1]),cq=back(.5,.5);
    ok(Math.hypot(fq[0]-cv.fire[0],fq[1]-cv.fire[1])<1e-9&&cq[2]===0&&Math.hypot(cq[0]-.5,cq[1]-.5)<1e-9,'a picture px by its model: the point that shows there ('+camp.type+'\'s fire '+fq[2].toFixed(1)+' px up), the ground where no face is');
    if(cv.flag){const Q=t.modelPoint(m,cv.flag[0],cv.flag[1]);ok(Q[2]>2,'its flag at its pole\'s top ('+Q[2].toFixed(1)+' px up)')}
    const SV={tex:()=>null,veiled:x=>x,scene:new T3.Scene()},S=new t.Stood3D(SV),other=t.siteSprite(t.W.sites.find(s=>t.siteSprite(s).mk&&t.siteSprite(s)!==cv)),none=t.mkc(8,8,()=>{});none.mk=()=>({px:{F:[]},cell:8});
    S.begin();const put=S.put(cv,400,300,1,12),o=S.list[0],late=S.put(other,500,300,1,0);S.end();
    ok(put&&S.list.length===1&&SV.scene.children.length===1&&o.mesh.position.y===12&&Math.abs(o.mesh.position.x-(400+o.p.ox))<1e-9&&Math.abs(o.mesh.position.z-(300+o.p.oz))<1e-9&&!late,'its model stood by its picture\'s corner, at its lift; a second picture\'s waits its frame ('+t.WORLD3D.stood.make+' made a frame)');
    ok(S.has(cv,400,300,1)&&!S.has(cv,440,300,1)&&!S.has(other,500,300,1),'standing: this one, here');
    S.begin();const two=S.put(other,500,300,2,0),dim=S.put(cv,400,300,1,12,.5);S.end();
    ok(two&&dim&&S.list.length===2&&S.list[1].mesh.scale.x===2&&o.mesh.material!==o.p.mat&&o.mesh.material.opacity===.5&&o.mesh.material.transparent,'the next frame the second, at its size; a cleared one half shown');
    S.begin();S.put(cv,400,300,1,12);const none1=S.put(none,0,0,1,0);S.end();
    ok(!none1&&S.none.has(none)&&o.mesh.material===o.p.mat&&!S.list[1].mesh.visible&&S.has(cv,400,300,1)&&S.has(other,500,300,2),'a picture with no faces stays a picture; one not put this frame hidden, its picture not yet back');
    S.begin();S.put(cv,400,300,1,12);S.end();ok(!S.has(other,500,300,2),'two frames unput: its picture again');
    const sp=S.spot(cv,cv.fire[0],cv.fire[1]),D=t.PX.MODEL_CAMERA.depth;
    ok(sp&&Math.abs(sp[0]-cv.fire[0])<1e-9&&sp[1]>=0&&sp[2]>=cv.height-(cv.height-cv.fire[1])/D-1e-9&&S.spot(cv,cv.fire[0],cv.fire[1])===sp&&S.spot(none,1,1)===null,'its fire\'s place from its picture\'s corner: as far east, its plan at its true depth ('+sp.map(v=>v.toFixed(1))+')');
    const keep=t.WORLD3D.stood.keep;t.WORLD3D.stood.keep=3;
    try{for(let i=0;i<4;i++){S.begin();S.put(cv,400,300,1,12);S.end()}ok(S.list.length===1&&SV.scene.children.length===1&&!S.protos.has(other)&&S.protos.has(cv),'long unput: its model dropped, its mesh freed')}
    finally{t.WORLD3D.stood.keep=keep}
    S.free(cv);
    // (a hall's flag: where its model has its picture's mark: over the mark's own column, inside its lot, as high as its roof's top)
    {const tw=t.TOWNS.find(z=>z.lots&&z.lots.some(l=>l.k==='centre'&&l.st==='built'&&t.lotSprite(z,l).flag)),c=tw&&tw.lots.find(l=>l.k==='centre'),L=new t.Lots3D({tex:()=>null,veiled:x=>x,scene:new T3.Scene()}),o=tw&&L.make(tw,c,'k');
     if(!o)info('no hall with a flag and a model');else{L.lots.set(c,o);const s=t.lotSprite(tw,c),[bx,by,bn,k]=t.lotDrawBox(c,c.x*t.TILE,(c.y+c.n)*t.TILE,c.n*t.TILE);
      const q=L.spot(c,s.flag[0],s.flag[1],s.width),Q=t.modelPoint(o.m,s.flag[0]*o.m.cell/s.width,s.flag[1]*o.m.cell/s.width,3*o.m.cell/s.width);
      ok(q&&Math.abs(q[0]-(bx+s.flag[0]*k))<=1.5&&q[1]>by&&q[1]<=by+bn+2&&q[2]>6&&Math.abs(q[2]-t.tallOf(Q[2]*bn/o.m.cell*t.trueHeight(o.m)))<1e-6,'a hall\'s flag by its model: over its mark\'s column, in its lot, '+(q?q[2].toFixed(1):'?')+' px up');
      o.mesh.visible=false;ok(L.spot(c,s.flag[0],s.flag[1],s.width)===null,'none while its building is hidden');L.drop(c)}}
    const W3=t.World3D;ok(W3.model(cv,0,0)===false&&W3.yard(cv,0,0,8,8)===false&&!W3.laid(cv,400,300,1),'off the 3D view\'s own drawing: no model, no yard laid');
    // (its entries: one in 2D; its fire and its flag entries of their own once its model stands, none of a cleared one)
    {const ents=[],cam={x:0,y:0},laid=W3.laid,st=W3.stood,n=(cv.fire?1:0)+(cv.flag?1:0);let cl=false;
     t.siteEnt(ents,cam,()=>cv,300,200,207,1,()=>cl,()=>camp.flag(),1);const flat=ents.length;
     try{W3.laid=()=>true;W3.stood={spot:(c,px,py)=>[px,5,py+3]};ents.length=0;t.siteEnt(ents,cam,()=>cv,300,200,207,1,()=>cl,()=>camp.flag(),1);
       const f=ents[1],x0=300-cv.ax,y0=208-cv.ay;
       ok(flat===1&&ents.length===1+n&&ents.every(e=>e.st)&&f.x===x0+cv.fire[0]&&f.y===y0+cv.fire[1]+3&&f.lx===300&&f.ly===207,'a site\'s entries: one as a picture; its model standing, its fire and flag each at its own place, on its ground');
       cl=true;ents.length=0;t.siteEnt(ents,cam,()=>cv,300,200,207,1,()=>cl,()=>camp.flag(),1);ok(ents.length===1,'a cleared site: neither')}
     finally{W3.laid=laid;W3.stood=st}}
    // (an outpost: its tower a piece with its maker, its standard the rest; a broken tower its picture)
    {const O=t.W.sites.find(s=>s.type===t.OUTPOST_TYPE);
     if(O){const was=[O.lv,O.broken];try{O.lv=3;O.broken=false;t.OUTPOST_PICS.clear();const c=O.sprite(),q=c.piece;
        ok(!c.mk&&q&&q.cv.mk&&q.cv.width===q.cv.mk(1).cell&&q.x===0&&q.y===c.height-q.cv.height&&c.rest&&c.rest.width===c.width,'an outpost\'s tower its piece, where it is in its picture; its standard the rest');
        O.broken=true;const b=O.sprite();ok(!b.piece&&!b.rest,'a broken tower stays its picture');
        O.lv=1;O.broken=false;ok(!O.sprite().piece,'an outpost with no tower: its standard alone')}
       finally{O.lv=was[0];O.broken=was[1];t.OUTPOST_PICS.clear()}}else info('no outpost in this world')}
    const lair=t.W.sites.find(s=>s.tunnel);if(lair){const lc=t.siteSprite(lair);ok(lc.mk&&lc.deco&&lc.gr&&lc.flag&&!lc.rest,'a tunnel lair\'s bones on its yard, its flag flown at its mark')}
   }
   V.scene=new T3.Scene();V.cam=C;V.yaw=-.6;V.pitch=K.start.pitch;
   const hill=new T3.Mesh(t.relief(0,0,128,128,4,()=>12),new T3.MeshBasicMaterial());hill.userData.ground=true;V.scene.add(hill);
   V.aim(C,64,52,(x,y)=>y+12,1);const tap=V.at({x:t.VW/2,y:t.VH/2});
   ok(Math.hypot(tap.x-64,tap.y-64)<1e-4,'tap on a 12 px rise returns its ground row ('+tap.y.toFixed(2)+')');
   hill.geometry.dispose();hill.material.dispose();
   // the land as it stands (the owner, 2026-12-14, of hills and mountains: "Go with 1"): a vertex as high as its lift, flat land
   // lit straight up, a slope leaned less than it is (WORLD3D.relief.shade)
   const g=t.relief(0,0,16,8,4,(x,y)=>x>=8?x-8:0),P=g.attributes.position.array,Nn=g.attributes.normal.array,v=(i,j)=>(j*5+i)*3;
   ok(P[v(3,1)+1]===4&&P[v(3,1)+2]===4&&P[v(3,1)]===12&&g.index.count===4*2*6,'a vertex at its ground, as high as its lift ('+P[v(3,1)+1]+' px), '+g.index.count/3+' triangles');
   const n0=[Nn[v(0,1)],Nn[v(0,1)+1]],n1=Math.acos(Nn[v(3,1)+1]),geo=Math.atan(1);ok(Math.abs(n0[0])<1e-6&&Math.abs(n0[1]-1)<1e-6&&n1>0&&n1<geo,'flat land lit straight up; the slope leaned '+(n1*180/Math.PI).toFixed(1)+' deg, its own '+(geo*180/Math.PI).toFixed(1));
   // the water's bed (the owner, 2026-12-15: "the river should have its depth?"): water lies under its banks, its picture still read at its lift
   {const KB=K.bed,gs=t.relief(0,0,16,8,4,()=>2,(x,y)=>x>=8?3:0),Ps=gs.attributes.position.array,S=gs.attributes.sink.array,ix=gs.index.array;
    ok(Ps[v(1,1)+1]===2&&Ps[v(3,1)+1]===-1&&S[v(3,1)/3]===3&&S[v(1,1)/3]===0&&g.attributes.sink.array.every(q=>q===0),'water 3 px under its bank: its vertex at '+Ps[v(3,1)+1]+', its sink kept for its picture ('+S[v(3,1)/3]+'); land without water sinks nothing');
    const gd=t.relief(0,0,8,8,4,(x,y)=>x+y>=8?0:4),id=Array.from(gd.index.array.slice(0,6));ok(id.join()==='0,3,1,1,3,4'&&Array.from(t.relief(0,0,8,8,4,(x,y)=>y>x?0:4).index.array.slice(0,6)).join()==='0,3,4,0,4,1','a square cut along its corners nearer in height: a bank aslant runs straight either way');
    const WA=t.WorldArt,was=WA.chunks.get(0),CH=t.CHUNK,wet=new Uint8Array(CH*CH),shd=new Uint8Array(CH*CH);for(let y=0;y<CH;y++)for(let x=20;x<CH;x++){wet[y*CH+x]=2;shd[y*CH+x]=Math.min(255,x-19)}
    WA.chunks.set(0,{cv:{width:CH},wet,shd});
    try{const d=x=>t.bed3(x,40),r0=KB.ramp[0],r1=KB.ramp[1];ok(d(10)===0&&d(19+r0)===0&&d(19+r1)===KB.deep&&d(100)===KB.deep&&d(19+r0+1)>0&&d(19+r0+1)<KB.deep,'the bed by its distance from the drawn bank: none on land or at the bank\'s foam, '+d(19+r0+1).toFixed(2)+' a px on, '+KB.deep+' px from '+r1+' px out');
      ok(t.up3(100,40)===t.liftAt(100,40)-KB.deep&&t.up3(10,40)===t.liftAt(10,40),'what stands in water stands down with it; on land at its ground');
      const st=t.stand3(100,40).slice(),wb=window.bridgeShift;window.bridgeShift=(x,y)=>[1,-6,true];
      try{const on=t.stand3(100,40).slice();window.bridgeShift=()=>[0,0,false];const by=t.stand3(100,40).slice();
        ok(st[0]===0&&st[1]===-KB.deep&&on[0]===1&&on[1]===6&&by[1]===-KB.deep,'one wading stands '+KB.deep+' px down; one on a bridge on its deck, 6 px up, not down with the water under it; one beside it down again')}
      finally{window.bridgeShift=wb}
      const water=t.tiles.findIndex((_,i)=>t.isWater(i%t.MW,Math.floor(i/t.MW)));
      const q={cv:t.mkcv(120,80),x:70,y:20},view={scene:new T3.Scene(),tex:c=>new T3.Texture(c),veiled:m=>m};
      const B3=new t.Bridges3D(view),port=new t.Harbor3D(view),plan=WA.plan,la=window.liftAt;
      const base={mx:100,my:40,ux:1,uy:0,hw:6,L:40,pic:q,stone:true,ex:68,ey:40,fx:132,fy:40,ax:1,ay:0,al:64,
        pr:{lo:-40,hi:40,sA:0,sB:80,DL:8,r:2,lA:8,lB:8,cw:6}};
      const build=b=>{
        const mesh=B3.build(b,q);B3.made.set(b,{q,mesh});view.scene.add(mesh);mesh.updateMatrixWorld();return mesh
      };
      window.liftAt=()=>0;
      try{
        const low=build(base),uv=low.geometry.attributes.uv,pt=low.geometry.attributes.position;
        ok(pt.getY(40)===4-K.bridge.under&&Math.abs(uv.getX(40)-.5)<1e-6&&Math.abs(1-uv.getY(40)-(34.25-4-20)/40)<1e-6,
          'a low bridge keeps its painted deck, bank heights and original paving coordinates');
        const side=low.children[0].geometry;side.computeBoundingBox();
        ok(side.boundingBox.min.y<=-KB.deep&&side.boundingBox.max.y>=4+K.bridge.rail-K.bridge.under&&side.boundingBox.max.z>6&&side.boundingBox.min.z< -6,
          'cutwaters on both faces reach the bed and the parapets stand above the road');
        for(const stone of [true,false]){
          const b={...base,stone,c:{tiles:[water]},pr:{...base.pr,lo:-14,hi:14,sB:28,DL:0,lA:0,lB:0}};
          const bridges=[b];WA.plan={ways:{bridges}};
          const m=build(b),span=t.BridgeSpan3D.of(b),h=span.top,mid=span.length/2;
          const hit=(x,y)=>new T3.Raycaster(new T3.Vector3(x,y,20),new T3.Vector3(0,0,1),0,40).intersectObject(m,true).length;
          const name=stone?'stone':'timber';
          ok(!hit(100,8.5)&&!hit(95,8.5)&&!hit(105,8.5)&&hit(100+span.left-mid,0)&&hit(100,h+K.bridge.rail-.09),
            name+' crossing has a clear central channel, solid supports and rails');
          ok(b.pr.DL===0&&Math.abs(span.height(0)+K.bridge.under)<1e-6&&Math.abs(span.height(span.length)+K.bridge.under)<1e-6&&
            Math.abs(t.stand3(100,40)[1]-h-K.bridge.under)<1e-6&&t.bridgeShift(100,40)[1]===0,
            name+' approaches land at both banks and walkers use the raised 3D deck only');
          const H=t.Harbor3D,pass=z=>H.passage(104,z,-Math.PI/4,true,bridges);
          ok(pass(40).ceiling-span.water>11.31&&pass(57).k===1&&pass(70).k>0&&pass(70).k<1&&!pass(90)&&Math.abs(pass(40).a+Math.PI/2)<1e-6,
            name+' approach turns a diagonal ship, lowers its rig before the bow arrives and releases it in open water');
          const ship={x:104,y:40,seed:4,big:true};
          port.begin([],0);port.boat(ship,-Math.PI/4,false);port.boat({...ship,big:false,state:'fish'},Math.PI/2,false);port.end();
          const scale=key=>port.groups.get(key).mesh.instanceMatrix.array[5];
          ok(scale('hull:1:1:0')===1&&scale('hull:1:0:0')===1&&scale('net:0')===1&&scale('rig:1:1:1:#a8483a')<1&&ship.x===104&&ship.y===40,
            name+' passage preserves both hulls, fishing gear and the simulated ship position');
          const diagonal={...b,diag:true,ux:Math.SQRT1_2,uy:Math.SQRT1_2,pr:{...b.pr}};
          WA.plan={ways:{bridges:[diagonal]}};
          const turned=build(diagonal),walk=t.stand3(102,40);
          const foot=turned.worldToLocal(new T3.Vector3(102+walk[0],walk[1],40+walk[2]));
          ok(Math.abs(foot.z)<1e-5&&Math.abs(foot.y-h-K.bridge.under)<1e-5&&m.castShadow&&m.children[0].receiveShadow,
            name+' diagonal crossing keeps both map coordinates and height aligned to the mesh');
        }
        let dropped=0;
        low.children[0].geometry.addEventListener('dispose',()=>dropped++);
        low.geometry.addEventListener('dispose',()=>dropped++);B3.drop(base);
        ok(dropped===2&&!B3.made.has(base),'dropping a bridge releases both the roadway and support geometry')
      }finally{
        window.liftAt=la;WA.plan=plan;
        for(const b of B3.made.keys())B3.drop(b);
        for(const g of port.groups.values()){g.geo.dispose();g.mesh.dispose()}port.solid.dispose()
      }}
    finally{if(was)WA.chunks.set(0,was);else WA.chunks.delete(0)}}
   // the picture read where its ground shows: a ridge's face over the right half hides the flat land behind it, filled from the nearest shown
   const w=8,h=6,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cg=cv.getContext('2d');cg.fillStyle='#f00';cg.fillRect(0,0,4,h);cg.fillStyle='#00f';cg.fillRect(4,0,4,h);
   const dep=new Int16Array(w*h);for(let j=0;j<h;j++)for(let x=0;x<w;x++)dep[j*w+x]=j+(x>=4?3:0);
   const L=t.Ground3D.laid({cv,dep,lift:null},null,0,0,w,h),Nr=L.N,sh=j=>L.shown[(j+Nr)*w];
   ok(sh(2)===0&&L.shown[(2+Nr)*w+5]===3&&L.shown[0]===250,'the lift each px of the picture shows: flat 0, the ridge\'s face 3, nothing north 250');
   const north=t.mkcv(w,128),nd=new Int16Array(w*128),ng=north.getContext('2d');
   ng.fillStyle='#0f0';ng.fillRect(0,127,w,1);nd.fill(139,127*w);
   const seam=t.Ground3D.laid({cv,dep}, {cv:north,dep:nd},0,128,w,h);
   ok(seam.shown[(seam.N-1)*w]===12&&seam.pic.getContext('2d').getImageData(0,seam.N-1,1,1).data[1]===255,'a short final chunk reads the last colour and height row of its taller neighbour');
   const f=u=>Array.from(L.fill.slice(u*4,u*4+4)).join();ok(L.fw===4&&L.fh===3&&f(1)==='255,0,0,255'&&f(3)==='255,0,0,255'&&f(7)==='255,0,0,255','hidden land behind the ridge filled from the nearest shown ('+f(3)+'), not the ridge\'s blue');
   // a tap on raised land: the ground it stands on, as the 2D map's tap gives it (liftGround), not the point 20 px north where it is drawn
   V.yaw=.4;V.pitch=.6;V.aim(C,1000,800,(x,y)=>y,1,200,100);const sc3=new T3.Scene(),rm=new T3.Mesh(t.relief(900,700,200,200,4,()=>20),new T3.MeshBasicMaterial());rm.userData.ground=true;sc3.add(rm);sc3.updateMatrixWorld(true);
   const V2=Object.create(t.View3D.prototype);V2.cam=C;V2.scene=sc3;const at=V2.at({x:t.VW/2,y:t.VH/2}),rr=new T3.Raycaster();rr.setFromCamera(new T3.Vector2(0,0),C);const hh=rr.intersectObject(rm,false)[0];
   ok(hh&&Math.abs(at.y-hh.point.z)<1e-6&&Math.abs(at.x-hh.point.x)<1e-6,'a tap on land 20 px up: its own ground ('+at.x.toFixed(1)+', '+at.y.toFixed(1)+'), not where it is drawn ('+(hh?(hh.point.z-20).toFixed(1):'-')+')');
  // a moat's bridge (the owner, 2026-12-21, "Fix bridges": its picture stood up on the far bank as a card and the men crossed on the
  // water): a timber deck laid over it level with its banks, the walker on it not sunk to the water, the card not drawn
   {const q={part:'bridge',x:160,y:320,w:9,h:25,tx:10,ty:20},view={scene:new T3.Scene(),veiled:m=>m},D=new t.MoatDecks3D(view),was=t.MoatDecks3D.on;
   try{const m=D.build(q),b=new T3.Box3().setFromObject(m),top=Math.max(...[[164,319],[164,345]].map(([x,y])=>t.liftAt(x,y)));
    ok(Math.abs(m.rotation.y+Math.PI/2)<1e-6&&b.min.z<=q.y+.5&&b.max.z>=q.y+q.h-1.5&&b.max.x-b.min.x<q.w+2&&b.max.y>=top+2&&b.min.y<top-4,
     'a deck running north and south: along its length ('+(b.max.z-b.min.z).toFixed(1)+' px of '+(q.h-1)+'), as wide as its picture, its rails over its banks\' land and its piles down into the water');
    t.MoatDecks3D.on=[m.userData.box];const s=t.stand3(164,330),sunk=-s[1];t.MoatDecks3D.on=[];const s0=-t.stand3(164,330)[1];
    ok(sunk===0&&t.MoatDecks3D.at(164,330)===false&&new t.Walls3D(view).has(q)&&!new t.Walls3D(view).has({part:'gate'}),'one on the deck stands on it (sunk '+sunk+' px; off it '+s0.toFixed(1)+'); its picture is the model\'s, not stood up as a card');
    t.dropMesh(m)}
   finally{t.MoatDecks3D.on=was}}
  }
  finally{if(!th)delete window.THREE}}
 W.set(false);ok(W.state==='off'&&!t.WORLD3D.on,'turned off: the 2D map ('+W.state+')');
 info('small world: '+JSON.stringify(t.WORLD3D.small));
});
