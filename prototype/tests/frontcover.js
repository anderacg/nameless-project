'use strict';
// The ground in front of a man on the map (gfx/worldterrain.js liftPlan, liftSave, liftFront; the owner, 2026-11-30: "When climbing at
// this ankle the tile is bugged and sprite looks not realistic"): where a rise nearer hides him it is put back over him as the scene
// showed it just before he was drawn (its tint, its grass), not the chunk's bare ground; a shallow dip in front (a path graded into
// a slope, a creek's bed) hides nothing; your own man behind cover shows as a rim, not a flat pale patch (depth.js WDEPTH.ghost.rim).
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,F=t.LIFT_FRONT;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear(['critters']);Kit.world();t.GUIDE.on=false;G.mode='world';G.modal=false;
 const h=Kit.goHome('Ashford');for(let i=0;i<200;i++){t.drawWorld();t.WorldArt.step(60)}
 let at=null;for(let r=40;r<1200&&!at;r+=24)for(let a=0;a<6.283&&!at;a+=.35){const x=h.x+Math.cos(a)*r,y=h.y+Math.sin(a)*r,L=t.liftAt(x,y),p=t.liftPlan(x,y,L);if(p&&p.runs.length>=9)at={x,y,L,p}}
 if(!at){ok(false,'a rise to stand behind');return}
 const rise=t.frontRise(at.x,at.y,at.L);ok(rise>F.shallow,'standing behind a rise ('+rise.toFixed(1)+' px over him ahead): the ground in front covers him, '+at.p.runs.length/3+' runs');
 {const sh=F.shallow;try{F.shallow=rise+1;ok(t.liftPlan(at.x,at.y,at.L)===null,'the same ground no higher than shallow over him ahead: a dip, nothing over him')}finally{F.shallow=sh}}
 // (put back from the scene: what was there before he was drawn, its own pixels; not a chunk's picture)
 {Kit.goTo(at.x,at.y);t.frame();const c=t.ctx,cv=c.canvas,g=cv.getContext('2d');const p=t.liftPlan(at.x,at.y,at.L);c.save();try{t.liftSave(p);const before=g.getImageData(p.sx,p.sy,p.w,p.h).data.slice();
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#ff00ff';c.fillRect(p.sx,p.sy,p.w,p.h);c.setTransform(p.m);const di=c.drawImage,src=[];c.drawImage=function(s,...a){src.push(s);return di.call(this,s,...a)};try{t.liftFront(at.x,at.y,at.L,p)}finally{c.drawImage=di}
   const after=g.getImageData(p.sx,p.sy,p.w,p.h).data;let back=0,same=0;for(let i=0;i<after.length;i+=4){if(after[i]===255&&after[i+1]===0&&after[i+2]===255)continue;back++;if(after[i]===before[i]&&after[i+1]===before[i+1]&&after[i+2]===before[i+2])same++}
   ok(src.length>0&&src.every(s=>s===t.LIFT_CV)&&back>0&&same===back,'drawn over him again from the scene as it was ('+back+' px put back, each as it was), never a chunk\'s bare ground')}finally{c.restore()}}
 ok(t.WDEPTH.ghost.on&&t.WDEPTH.ghost.rim&&t.WDEPTH.ghost.rim.a>0,'your own man behind cover: a rim round his hidden part');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
