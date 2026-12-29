'use strict';
// Routed world units return through terrain routes; physical missiles match the world sprite scale.
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G;Kit.begin('soldier',1);Kit.clear();Kit.world();t.WORLD_BATTLE.on=true;t.GUIDE.on=false;
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_foot:3};
 const e=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+70,y:P.y,cool:0});
 G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});
 const b=t.B,a=b.world,tr=b.terrain,u=b.units.find(u=>u.team===1),gr=b.groups[u.grp],mine=b.units.filter(v=>v.team===0);b.paused=true;
 tr.kind.fill(t.TKIND.open);tr.lvl.fill(0);tr.built.fill(0);tr.wall.fill(0);
 // A wall across his way out, both ends open: he runs round it, from the foe, till none is within reach of him, wherever that is.
 for(const v of mine){v.x=a.cx-100;v.y=a.cy+(v.id%5-2)*30;v.s={...v.s,range:0}}u.x=a.cx;u.y=a.cy;
 for(let i=0;i<tr.kind.length;i++){const x=t.routeX(tr,i),y=t.routeY(tr,i);if(x>a.cx+60&&x<a.cx+110&&Math.abs(y-a.cy)<160)tr.kind[i]=t.TKIND.rock}
 tr.routes.build(8,t.BH-8);tr.index();u.rout=true;gr.resolve.routed=true;const hp=u.hp,g=tr.route.foot,near=()=>Math.min(...mine.filter(v=>v.hp>0).map(v=>Math.hypot(v.x-u.x,v.y-u.y)))/a.scale;
 let legal=true,frames=0,held=true;for(;frames<1600&&!a.near.away(u);frames++){b.t+=.05;a.near.step();const x=u.x,y=u.y;a.escape(u,.05);legal&&=t.routeWalk(g,x,y,u.x,u.y,255);if(near()<t.EDGELESS.foe&&a.near.away(u))held=false}
 ok(legal,'every step of his flight respects terrain rather than cutting through the wall');
 ok(a.near.away(u)&&held&&!u.left&&u.hp===hp&&near()>t.EDGELESS.foe,'a router who may still rally runs till no foe is within reach ('+Math.round(near())+' px), on the field, his health kept');
 const at=[u.x,u.y];b.t+=.05;a.escape(u,.05);ok(u.x===at[0]&&u.y===at[1]&&!u.left,'there he stands to get his breath, wherever it is, and may rally');
 mine[0].x=u.x-40;mine[0].y=u.y;for(let i=0;i<20;i++){b.t+=.05;a.near.step();a.escape(u,.05)}ok(!a.near.away(u)&&u.x!==at[0],'one come at again runs again: never out of reach for being past a line');
 for(const v of mine){v.x=u.x-600;v.y=u.y}u.shattered=true;const sb=t.BattleSight.seen;let seen=true;try{t.BattleSight.seen=(k,v)=>v===u?seen:sb.call(t.BattleSight,k,v);for(let i=0;i<1600&&!a.near.away(u);i++){b.t+=.05;a.near.step();a.escape(u,.05)}
  b.t+=.05;a.escape(u,.05);ok(!u.left,'broken for good and away, he does not vanish under your eyes');seen=false;a.escape(u,.05);ok(u.left&&u.fled&&u.hpLeft===hp,'out of your sight he is gone, alive')}finally{t.BattleSight.seen=sb}
 // (an arrow in flight is its own picture since b4d4bf1 (weapons.js missileSprite, flying east here: angle 0), no longer a pale
 // fillRect: its scale read where that picture is drawn)
 const ctx=t.ctx,draw=ctx.drawImage,arrows=b.arrows.slice(),scale=t.WORLD_BATTLE.sprite,pic=t.missileSprite('arrow',0);
 try{for(const arc of [false,true]){const shapes=[];b.arrows=[{arc,x:b.hero.x,y:b.hero.y,z:0,a:0,vx:1,vy:0,vz:0,t:0,by:{type:'hum_bow'}}];
   ctx.drawImage=function(img,...r){if(img===pic)shapes.push(this.getTransform().a);return draw.call(this,img,...r)};
   t.drawBattle();ok(shapes.some(k=>Math.abs(Math.abs(k)-b.cam.z*scale)<.0001),'physical '+(arc?'arcing':'direct')+' arrow draws at world character scale');
  }}finally{ctx.drawImage=draw;b.arrows=arrows}
});
