'use strict';
// Units in the map's water in a fight on the map (the owner, 2026-11-29: "Can you also fix the battle in water? I see some unit
// sprites not react to the water at all"; gfx/render.js unitWade, drawUnitAt): the battle's ground knows a ford and deep water by its
// cells only, so in a lake's shallows a man waist-deep stood on the water with a line at his feet, and on the painted water of a land
// cell he showed nothing. Now the water is the map's own, as painted, by its depth where he stands, as a marching man's: his body cut
// at its line and faint below it, a ring round him from the knee up, a line and splashes at his ankles; none on dry ground.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.W,TILE=t.TILE,MW=t.MW,MH=t.MH,C=t.WATER.cut,proto=CanvasRenderingContext2D.prototype,rect0=proto.rect;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;window.eval('TERRAIN.on=true');
 // (a shore: two open tiles with water east of them)
 let at=null;for(let y=5;y<MH-5&&!at;y++)for(let x=5;x<MW-8;x++)if(t.tAt(x,y)===t.T_OPEN&&t.tAt(x+1,y)===t.T_OPEN&&t.tAt(x+2,y)===t.T_WATER&&t.tAt(x+3,y)===t.T_WATER&&t.tAt(x+4,y)===t.T_WATER){at=[x,y];break}
 Kit.goTo((at[0]+1.5)*TILE,(at[1]+.5)*TILE);P.troops={hum_levy:12};for(let i=0;i<200;i++){t.drawWorld();t.WorldArt.step(60)}
 const e=t.asParty({kind:'bandits',troops:Array(8).fill('militia'),x:P.x+70,y:P.y,cool:0});W.parties.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};
 t.startBattle({enemies:G.enc.list,tournament:false});const B=t.B,w=B.world;
 try{
  // ---- the places: dry, ankle, knee and deeper, as the map is painted
  const dry=[],sh=[],dp=[],miss=[];for(let y=P.y-80;y<=P.y+80;y+=3)for(let x=P.x-60;x<=P.x+140;x+=3){const g=t.WorldGround.at(x,y),f=w.field({x,y});if(g.onDeck)continue;if(!g.wet)dry.push(f);else{const c=t.wadeCut(g.depth)||C[1],k=t.groundAt(f.x,f.y);(c>=C[2]?dp:sh).push({f,c});if(k!==4&&c>=C[2])miss.push(c)}}
  const u=B.units.find(q=>q.team===0&&!q.hero&&q.hp>0),put=f=>{u.x=f.x;u.y=f.y;u.z=0};
  ok(!!w&&dry.length>0&&sh.length>0&&dp.length>0,'a fight on the map by a shore: dry ground, shallows and deeper water in it ('+dry.length+', '+sh.length+', '+dp.length+' places)');
  info(miss.length+' of the '+dp.length+' places knee-deep or more the battle\'s own ground does not call deep: a man there showed a line at his feet, or nothing');
  const same=L=>L.every(q=>{put(q.f);return t.unitWade(u)===q.c});
  ok(dry.slice(0,60).every(f=>{put(f);return t.unitWade(u)===0})&&same(sh.slice(0,60))&&same(dp.slice(0,60)),'the water at a man\'s place is the map\'s, by its painted depth there: none on dry ground, '+C[1]+' px at the ankle up to '+C[4]+' at the neck');
  // ---- drawn: cut at the waterline, faint below it
  const rects=[];proto.rect=function(x,y,ww,h){rects.push([x,y,ww,h]);return rect0.call(this,x,y,ww,h)};B.paused=true;
  const draw=q=>{put(q);rects.length=0;t.ctx.save();try{t.drawUnitAt(u)}finally{t.ctx.restore()}return rects.slice()};
  const deep=dp.reduce((a,b)=>b.c>a.c?b:a),shal=sh[0],rd=draw(deep.f),rs=draw(shal.f),rl=draw(dry[0]);
  ok(rd.some(r=>r[3]===130-deep.c)&&rd.some(r=>r[1]===2-deep.c),'in '+deep.c+' px of water his body is cut at its line ('+deep.c+' px of him under it), and drawn faint below');
  ok(rs.some(r=>r[3]===130-shal.c)&&!rl.some(r=>r[3]<130&&r[3]>100),'at his ankles '+shal.c+' px; on dry ground nothing is cut');
  u.z=20;rects.length=0;t.ctx.save();try{t.drawUnitAt(u)}finally{t.ctx.restore()}u.z=0;ok(!rects.some(r=>r[3]===130-deep.c)&&(put(deep.f),u.lifted=true,t.unitWade(u)>0),'one off the ground (leaping, on the wing) is not in it');u.lifted=false;
  let err='';try{put(deep.f);for(let i=0;i<4;i++)t.frame()}catch(x){err=x.message}ok(!err,'the fight draws with men in the water'+(err?' ('+err+')':''));
 }finally{proto.rect=rect0;B.over=true;B.endT=0;window.eval('B=null');t.fieldDone();Kit.world()}
});
