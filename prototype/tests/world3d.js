'use strict';
// The world map in 3D (gfx/world3d.js; the owner, 2026-12-13: "Now I want this to apply into the real game can you create just a small
// map with all features available?"): off unless the page asks for it (?view=3d), and then the map drawn as ever; the tape that takes
// a map entry's drawing down (Tape: its box about its foot, its calls drawn again onto a sheet, a call put in a call's place kept off
// the sheet); a building's faces coloured as its picture paints them (PX.faceTexel); a building's entry naming its lot; a mark over
// a head stood over its man (layUp); a fight off the map by its field's parts (Field3D); a cut corner one model for its strips.
Kit.suite(({ok,info})=>{const t=T,P=t.P;
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 const W=t.World3D;
 ok(W.state==='off'&&!W.live()&&W.frame()===false,'off without ?view=3d: the map drawn in 2D as ever ('+W.state+')');
 const p={x:40,y:30},a=t.MapCam.at(p);ok(a&&Number.isFinite(a.x)&&Number.isFinite(a.y),'the map\'s point under the pointer as ever while it is off');
 // the tape: a picture drawn about an entry's foot comes back in a box about it
 const tp=new t.Tape(),g=tp.ctx,img=document.createElement('canvas');img.width=8;img.height=12;img.getContext('2d').fillStyle='#f00';img.getContext('2d').fillRect(0,0,8,12);
 tp.begin(100,50);g.save();g.translate(100,50);g.drawImage(img,-4,-12);g.restore();
 const b=tp.box;ok(b&&b[0]===-4&&b[1]===-12&&b[2]===4&&b[3]===0,'a picture on its foot: its box about the foot ['+b+']');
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
 // what drawBattle draws over a fight (and the walked town's names and night) put down where its points are: a call moved by its point's
 // move (World3D lay, unlay: the canvas given back)
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X+5,Y+2]);ok(was===sg&&t.ctx!==sg,'laid: the canvas taken, a tape in its place');t.ctx.fillStyle='#f00';t.ctx.fillRect(10,10,2,2);W.unlay(was);
   const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];ok(t.ctx===sg&&at(15,12)===255&&at(10,10)===0,'put back, each call where its point is now: the box moved by (5, 2)')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 // a fight on the map's figures: each with its foot on the map and how high it is drawn, for the 3D view to stand it there
 ok(typeof t.fightEnts==='function'&&typeof t.drawFieldEnt==='function','the fight\'s figures listed once for the 2D overdraw and the 3D view (render.js fightEnts)');
 // the walked town: where each stands, as drawScene draws it (Town3D foot)
 {const T3=t.Town3D.prototype,S={lay:null},bld={bld:{px:10,pic:{width:20}},y:40},prop={prop:true,px:4,img:{width:6},y:9},man={x:7,y:8,z:3};
  const f1=T3.foot(S,bld),f2=T3.foot(S,prop),f3=T3.foot(S,man);ok(f1.x===20&&f1.y===40&&f1.L===0&&f2.x===7&&f2.y===9&&f3.x===7&&f3.L===3,'the town\'s buildings, props and folk stood at their feet, up by their height ('+[f1.x,f2.x,f3.L]+')')}
 // the setting (Settings, Graphics): the same stored key as ?view=3d
 ok(t.SETTINGS_SECTIONS.find(x=>x.id==='graphics').keys.includes('view3d')&&t.PREFS.view3d.v===t.WORLD3D.on,'Settings → Graphics → 3D view, read as the page found it ('+t.PREFS.view3d.v+')');
 // a mark over a head (layUp): stood its height over where its foot shows, so it stays over the man when the view turns
 {const tq=new t.Tape(),gq=tq.ctx;tq.begin(0,0);t.layUp(7,()=>gq.fillRect(0,0,2,2));gq.fillRect(0,0,2,2);ok(tq.ops[0][3]===7&&tq.ops[1].length===3,'a call under layUp keeps its height over the foot (7), the next none')}
 {const sc=document.createElement('canvas');sc.width=sc.height=40;const sg=sc.getContext('2d'),c0=t.ctx0;window.__w3d=sg;window.eval('ctx=window.__w3d');
  try{const was=W.lay((X,Y)=>[X,Y/2]);t.layUp(4,()=>{t.ctx.fillStyle='#f00';t.ctx.fillRect(10,20,2,2)});W.unlay(was);const at=(x,y)=>sg.getImageData(x,y,1,1).data[0];
   ok(at(10,8)>0&&at(10,10)===0,'its foot 4 under it (24) shown at 12, the mark 4 over that (at 8), not where its own point falls (10)')}
  finally{window.__w3d=c0;window.eval('ctx=window.__w3d');delete window.__w3d}}
 ok(W.shown(10,20,4)===null&&t.iconShown({x:3,y:4,up:2}).x===3,'out of a 3D fight: no 3D point, an icon hit where it is drawn');
 // a fight off the map (arena, own field, lair) in 3D (Field3D): its field drawn whole once for the ground, the rest by the view (camera.js CAM_WIDE)
 ok(['fieldBase','fieldEdges','fieldFlat','fieldGroundLayer'].every(k=>typeof t[k]==='function')&&typeof t.Field3D==='function'&&W.field({},1)===false,'the field\'s ground, edges and flat marks drawn by parts, a Field3D for them; none while the 3D view is off');
 {window.eval('CAM_WIDE={x:1,y:2,w:30,h:40}');try{const c=t.camView();ok(c.x===1&&c.w===30,'the camera\'s view widened while the 3D field draws ('+c.w+')')}finally{window.eval('CAM_WIDE=null')}}
 // the walked town's night and buildings (Town3D): the night drawn by its parts (sceneNight), a building its model (sceneBldModel)
 ok(typeof t.sceneNight==='function'&&typeof t.sceneBldModel==='function'&&typeof t.modelMesh==='function'&&typeof t.veilOver==='function','the town\'s night and building models by the 2D scene\'s own parts');
 // a cut corner's strips: one model of its corner laid for all of them (Walls3D make: by its first strip, at their mean lift)
 {const X=t.TOWN_WALL,on0=X.on;let A=null,hold='';X.on=true;try{for(const z of t.TOWNS){const r=t.TownWall.of(z);if(!r)continue;const a=t.TownWall.art(z,r);if(a.some(q=>q.mod&&q.mod.band)){A=a;hold=z.name;break}}}finally{X.on=on0}
  if(!A)info('no holding with a whole cut corner in this world');else{const st=A.filter(q=>q.mod&&q.mod.band&&!q.crest&&!q.room),nb=new Set(st.map(q=>q.mod.band)).size,th=window.THREE;if(!th)window.THREE={Matrix4:function(){}};let o;try{o=t.Walls3D.prototype.make.call({mod:()=>null,V:{}},A)}finally{if(!th)delete window.THREE}
   const all=[...o.bands.values()].reduce((s,L)=>s+L.length,0),[q0,L0]=[...o.bands][0],up=t.Walls3D.up(o.bands,q0);
   ok(o.bands.size===nb&&all===st.length&&st.every(q=>q.mod.R===q0.mod.R||q.mod.band!==q0.mod.band),hold+': '+nb+' cut corners, each one model for its '+all+' strips');
   ok(up===Math.round(L0.reduce((s,p)=>s+p.up,0)/L0.length),'laid at its strips\' mean lift ('+up+')')}}
 W.set(false);ok(W.state==='off'&&!t.WORLD3D.on,'turned off: the 2D map ('+W.state+')');
 info('small world: '+JSON.stringify(t.WORLD3D.small));
});
