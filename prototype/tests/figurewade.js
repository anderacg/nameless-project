'use strict';
// Everyone on the map wades in its water by one rule (the owner, 2026-12-22: "make sure water effect is draw correctly on character,
// I find sometime it not drawing on character"; gfx/marchdraw.js wadeAt, wadeDraw, drawWading; gfx/people.js drawFig, drawFigOn;
// world/townwalls.js TownWall.deckAt). Before, only a marcher, a man in a fight on the map and a herd's animal waded, each by its own
// copy of the rule; the map's folk (an estate's workers, the townsfolk, the quest givers, hunters, refugees, a road encounter's
// people, a camp's folk and beasts) and men arriving at a fight stood on the water whole, on their shadows; a herd's animal on a
// bridge's deck waded in the river under it; and anyone on a moat's bridge waded in the moat. Now: wadeAt the one rule (none on dry
// ground, ice or a deck, a moat's too; else by the painted depth, an ankle's at least), wadeDraw the one way it is drawn.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.W,TILE=t.TILE,MW=t.MW,MH=t.MH,C=t.WATER.cut;
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 // (a shore: two open tiles with water east of them, painted round it)
 let at=null;for(let y=5;y<MH-5&&!at;y++)for(let x=5;x<MW-8;x++)if(t.tAt(x,y)===t.T_OPEN&&t.tAt(x+1,y)===t.T_OPEN&&t.tAt(x+2,y)===t.T_WATER&&t.tAt(x+3,y)===t.T_WATER&&t.tAt(x+4,y)===t.T_WATER){at=[x,y];break}
 Kit.goTo((at[0]+1.5)*TILE,(at[1]+.5)*TILE);for(let i=0;i<120;i++){t.drawWorld();t.WorldArt.step(60)}
 const dry=[],sh=[],dp=[];for(let y=P.y-60;y<=P.y+60;y+=3)for(let x=P.x-40;x<=P.x+120;x+=3){const g=t.WorldGround.at(x,y);if(g.onDeck||g.ice)continue;if(!g.wet){if(t.passable(t.terrAt(x,y)))dry.push({x,y})}else{const c=t.wadeCut(g.depth)||C[1];(c>=C[2]?dp:sh).push({x,y,c})}}
 ok(dry.length&&sh.length&&dp.length,'by a shore: dry ground, shallows and deeper water ('+dry.length+', '+sh.length+', '+dp.length+' places)');
 // ---- the rule: the painted depth, an ankle's at least; the same for a marcher, a man in a fight, an animal
 ok(dry.every(p=>t.wadeAt(p.x,p.y)===0)&&sh.concat(dp).every(p=>t.wadeAt(p.x,p.y)===p.c),'wadeAt: none on dry ground, by the depth painted in the water ('+C[1]+' px at the ankle to '+C[4]+' at the neck)');
 {const B0=t.B,u={x:0,y:0};window.eval('B={world:{world:u=>u}}');let same=true;try{for(const p of dry.slice(0,40).concat(sh.slice(0,40),dp.slice(0,40))){u.x=p.x;u.y=p.y;if(t.unitWade(u)!==t.wadeAt(p.x,p.y))same=false}}finally{window.B0=B0;window.eval('B=window.B0')}
  ok(same,'a man in a fight on the map wades by it (render.js unitWade)')}
 {const a=t.critterArt('deer',0,0),cut=p=>t.herdWade(p,a);ok(dry.every(p=>!cut(p))&&sh.concat(dp).every(p=>cut(p)>0),'an animal by it too, by its own size (critters.js herdWade)')}
 // ---- drawn: whoever is drawn by drawFig with its water cut at the line and wading; none dry
 const calls=[],dw0=window.drawWading;window.drawWading=function(...a){calls.push(a);return dw0.apply(this,a)};
 const cam={x:Math.floor(P.x)-200,y:Math.floor(P.y)-150},run=(o,p)=>{if(p){o.x=p.x;o.y=p.y}calls.length=0;const ents=[];o.draw(ents,cam,t.vis());for(const e of ents){t.ctx.save();try{e.f()}finally{t.ctx.restore()}}return calls.length?calls[calls.length-1][7]:0};
 try{
  const s=t.figRoad('traveller','human',1,2),fig=p=>{calls.length=0;t.ctx.save();try{t.drawFig(s,100,100,1,1,t.wadeAt(p.x,p.y),p.x,p.y,1,true)}finally{t.ctx.restore()}return calls.length?calls[0][7]:0};
  const d=dp.reduce((a,b)=>b.c>a.c?b:a);ok(fig(dry[0])===0&&fig(sh[0])===sh[0].c&&fig(d)===d.c,'drawFig: whole on dry ground, cut at the water\'s line in it ('+sh[0].c+' and '+d.c+' px)');
  {calls.length=0;t.ctx.save();try{t.drawFig(s,100,100,1,.72,d.c,d.x,d.y,1,false)}finally{t.ctx.restore()}ok(calls[0]&&calls[0][7]===Math.round(d.c/.72),'a child as deep in the water, more of him under it ('+(calls[0]&&calls[0][7])+' px of his)')}
  // (an estate's worker; refugees on the march and off it)
  const h=t.TOWNS[0],wk=t.asWorker({x:P.x,y:P.y,id:'wade-worker',home:h.name,st:'field',job:'farmer',k:'farm',ph:0,moving:false,tx:P.x,ty:P.y,wp:[{x:P.x,y:P.y}],dir:1});wk.inView=()=>true;
  ok(run(wk,dry[0])===0&&run(wk,sh[0])===sh[0].c&&run(wk,d)===d.c,'an estate\'s worker wades as a marcher does (world/folk.js)');
  const r=t.asRefugees({x:P.x,y:P.y,n:4,from:h.name,to:h.name,goods:{},purse:5,dir:1}),man=(p)=>{calls.length=0;t.ctx.save();try{r.drawMan({x:p.x,y:p.y,id:3,dir:0},cam)}finally{t.ctx.restore()}return calls.length?calls[0][7]:0};
  ok(man(dry[0])===0&&man(d)>0,'a refugee on the march too (world/refugees.js drawMan)');
  {const wb=t.WORLD_BATTLE.on;r.inView=()=>true;try{t.WORLD_BATTLE.on=false;ok(run(r,dry[0])===0&&run(r,d)>0,'and the few drawn off the march')}finally{t.WORLD_BATTLE.on=wb}}
  // (the rest go through the same: their drawing's own words)
  const via=[['the townsfolk (world/townfolk.js)',t.TownFolk.draw,/drawFigOn\(/],['the quest givers (world/giverfigure.js)',t.GiverFigure.draw,/drawFigOn\(/],['hunters (world/hunters.js)',t.HunterBand.prototype.draw,/drawFigOn\(/],
   ['a road encounter\'s people (gfx/encounterscene.js)',t.ENC_SCENE.draw,/wadeAt\(p\.x,p\.y\)/],['a camp\'s folk and beasts (world/encampments.js)',t.CampFolk.draw,/wadeAt\(p\.x,p\.y\)[\s\S]*herdWade\(b,A\)|herdWade\(b,A\)[\s\S]*wadeAt\(p\.x,p\.y\)/],['men arriving at a fight on the map (battle/worldbattle.js)',t.WorldBattleArea.prototype.draw,/wadeAt\(a\.mini\.x,a\.mini\.y\)/]];
  const not=via.filter(([,f,re])=>!re.test(String(f)));ok(!not.length,'the townsfolk, quest givers, hunters, a road encounter\'s people, a camp\'s folk and beasts and men arriving at a fight wade by it'+(not.length?'; not: '+not.map(v=>v[0]).join(', '):''));
 }finally{window.drawWading=dw0}
 // ---- a bridge's deck: on it, no water at his legs (the river under it is wet)
 {const c=t.WM.crossings.find(c=>c.kind==='bridge'&&c.tiles.length>=2);Kit.goTo((c.tiles[0]%MW+.5)*TILE,((c.tiles[0]/MW|0)+.5)*TILE);for(let i=0;i<60;i++){t.drawWorld();t.WorldArt.step(60)}
  const on=[];for(const v of c.tiles)for(let b=2;b<16;b+=3)for(let a=2;a<16;a+=3){const x=(v%MW)*TILE+a,y=(v/MW|0)*TILE+b,g=t.WorldGround.at(x,y);if(g.onDeck&&g.wet)on.push({x,y})}
  const a=t.critterArt('deer',0,0);ok(on.length&&on.every(p=>t.wadeAt(p.x,p.y)===0&&t.herdWade(p,a)===0),'on a bridge\'s deck over the river no one wades, man or beast ('+on.length+' places over its water)')}
 // ---- a moat's bridge: on its deck no one wades; in the moat beside it, as in any water
 {const on0=t.TOWN_WALL.on;t.TOWN_WALL.on=true;try{t.Router.holdings();t.holdShut(true);const z=t.TOWNS.find(q=>{const r=t.TownWall.of(q);return r&&r.plan.moat&&!r.plan.moat.dry&&r.plan.moat.ways.length});
   if(!z)info('no moated ring');else{const r=t.TownWall.of(z),m=r.plan.moat,A=t.TownWall.moats().at,deck=t.TownWall.art(z,r).filter(q=>q.part==='bridge'&&Math.min(q.w,q.h)>3);
    Kit.goTo(z.x,z.y+60);for(let i=0;i<60;i++){t.drawWorld();t.WorldArt.step(60)}
    const on=[],off=[];for(const q of deck)for(let y=Math.ceil(q.y);y<q.y+q.h;y+=2)for(let x=Math.ceil(q.x);x<q.x+q.w;x+=2)if(A[Math.floor(y/TILE)*MW+Math.floor(x/TILE)]===1&&t.WorldGround.at(x,y).wet)on.push({x,y});
    for(const v of m.water)for(let b=4;b<16;b+=6)for(let a=4;a<16;a+=6){const x=(v%MW)*TILE+a,y=(v/MW|0)*TILE+b;if(t.WorldGround.at(x,y).wet&&!t.TownWall.deckAt(x,y))off.push({x,y})}
    ok(on.length&&on.every(p=>t.TownWall.deckAt(p.x,p.y)&&t.wadeAt(p.x,p.y)===0),'on '+z.name+'\'s moat bridges no one wades ('+on.length+' places over its water, '+deck.length+' decks)');
    ok(off.length&&off.every(p=>t.wadeAt(p.x,p.y)>0),'in its moat beside them, as in any water ('+off.length+' places)')}}
  finally{t.TOWN_WALL.on=on0;t.holdShut(true)}}
 // ---- the 3D view: the thin water about him kept apart on the tape (gfx/sprites3d.js washed) and stood as a blended card of its own
 // (Sheet3D soft): the figures' cards draw only what is over half solid, so it was lost there but for a few dots of foam
 {const tp=new t.Tape(),s=t.figRoad('traveller','human',1,2),d=dp.reduce((a,b)=>b.c>a.c?b:a),was=t.ctx,play=p=>{tp.begin(0,0);window.__tp=tp.ctx;window.eval('ctx=window.__tp');try{t.drawFig(s,0,0,1,1,t.wadeAt(p.x,p.y),p.x,p.y,1,true)}finally{window.__tp=was;window.eval('ctx=window.__tp');delete window.__tp}return tp.washes};
  const no=play(dry[0]),w=play(d),n=tp.ops.length;ok(no===null&&w&&!w[0]&&w[1].ops.length>3&&w[1].box&&n>0&&tp.box[3]<w[1].box[3],'in the 3D view: a man\'s water apart from him on the tape, reaching under him; none on dry ground');
  if(window.THREE){const T3=window.THREE,view={scene:new T3.Scene(),tex:()=>new T3.Texture(),standMat:(...a)=>{view.soft=a[5];return new T3.MeshBasicMaterial()}},men=new t.Sheet3D(view,'men',{}),wat=new t.Sheet3D(view,'wat',{soft:true});
   men.add({x:5,y:6,lift:-1,box:tp.box.slice(),ops:tp.ops,sig:'1'});men.washes(wat,tp,200);const it=wat.items[0];men.end();const f=view.soft;wat.end();
   ok(f===false&&view.soft===true&&it&&it.x===5&&it.y===6&&it.lift===-1&&it.z>0&&wat.mesh.geometry.drawRange.count===6,'and stood at his feet on the water\'s own sheet, just before him, blended')}
  else info('three.js not loaded: the water\'s sheet not tried')}
 let err='';try{for(let i=0;i<4;i++)t.drawWorld()}catch(x){err=x.message}ok(!err,'the map draws'+(err?' ('+err+')':''));
});
