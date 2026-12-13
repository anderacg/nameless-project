'use strict';
// The world map in 3D (gfx/world3d.js; the owner, 2026-12-13: "Now I want this to apply into the real game can you create just a small
// map with all features available?"): off unless the page asks for it (?view=3d), and then the map drawn as ever; the tape that takes
// a map entry's drawing down (Tape: its box about its foot, its calls drawn again onto a sheet, a call put in a call's place kept off
// the sheet); a building's faces coloured as its picture paints them (PX.faceTexel); a building's entry naming its lot.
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
 info('small world: '+JSON.stringify(t.WORLD3D.small));
});
