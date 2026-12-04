'use strict';
// Figures not cut off on the map (world/ground.js WorldGround.ice, open; gfx/tileatlas.js rec.ice; gfx/depth.js worldOverdraw; the
// owner, 2026-12-04: "Please assess all sprite get cutting off issue. Check the wildlife in the picture ... Not only wildlife but all
// living"): the tundra's shallows drawn as ice are kept as ice, and what stands on them stands on them, cut at no waterline (a deer, a
// marcher, a man in a fight on the map), while open water still takes them to the knee; and what stands in front of a figure is
// weighed against its feet as drawn (the px it is drawn at), so a tree whose foot is that px does not hide a deer level with its trunk.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,TILE=t.TILE,MW=t.MW,MH=t.MH,GR=t.WorldGround;let now=1e7;const pn=performance.now,hf=window.herdFlock;
 Kit.begin('soldier',1);Kit.clear();G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();G.encCool=1e9;G.clock=t.DAY*.4;
 for(const q of [...W.lords,...t.bandits,...W.monsters,...(W.patrols||[])]){q.x=-999;q.y=-999}W.folk=[];W.caravans=[];W.refugees=[];W.ships=[];W.fights=[];P.tx=P.ty=null;G.chase=null;
 try{performance.now=()=>now;
  // (a frost wood by a lake: painted round it, the chunks' records read)
  let spot=null;for(let y=8;y<MH-8&&!spot;y++)for(let x=8;x<MW-8;x++){if(t.tiles[y*MW+x]!==t.T_FOREST||t.climAt(x*TILE+8,y*TILE+8)!=='frost')continue;if(t.tiles[(y+2)*MW+x]===t.T_WATER){spot=[x,y];break}}
  ok(spot,'a frost wood by a lake ('+spot+')');if(!spot)return;
  P.x=spot[0]*TILE+8;P.y=spot[1]*TILE-30;for(let i=0;i<3;i++){now+=50;t.drawWorld()}
  // ---- the ice
  let ice=null,open=null;for(let dy=0;dy<120&&!(ice&&open);dy++)for(let dx=-60;dx<=60;dx++){const x=P.x+dx,y=spot[1]*TILE+dy;if(!t.drawnWet(x,y))continue;if(!ice&&GR.ice(x,y))ice=[x,y];else if(!open&&!GR.ice(x,y)&&t.drawnDepth(x,y)>0)open=[x,y]}
  ok(ice&&open,'by its shore water drawn frozen ('+ice+') and open ('+open+')');if(!ice||!open)return;
  {const [x,y]=ice,g=GR.at(x,y);ok(t.drawnWet(x,y)&&!GR.open(x,y)&&!t.drawnOpen(x,y)&&!t.drawnDepth(x,y)&&g.ice&&!g.wet&&!g.depth,'on the ice: water still under it (wet, for the ways and paths), but not open water: no depth, nothing wades there')}
  {const a=t.critterArt('deer',0,0),cut=p=>t.herdWade({x:p[0],y:p[1]},a);ok(!cut(ice)&&cut(open)>0,'a deer on the ice stands on it (cut '+cut(ice)+' px), in open water it wades ('+cut(open)+' px)')}
  {const g=GR.at(...ice),m=t.wadeCut(g.depth)||(g.wet?t.WATER.cut[1]:0);ok(!m,'a marcher on the ice: no waterline at his legs (march.js drawMarcherAt\'s cut '+m+')')}
  {let n=0,k=0;for(const c of t.WorldArt.chunks.values())if(c.ice){k++;for(let i=0;i<c.ice.length;i++)if(c.ice[i]&&!c.wet[i])n++}ok(k>0&&!n,'the ice kept with the chunks that have it ('+k+'), all of it on water drawn ('+n+' px off it)')}
  // ---- a deer level with a tree's trunk, and one behind it
  W.critters.length=0;const c=t.asHerd({crit:true,id:'deer',x:P.x,y:P.y,hx:P.x,hy:P.y,n:1,t:0,a:0,dir:1,tire:0,cool:0,st:'graze',idle:true});W.critters.push(c);
  now+=50;t.drawWorld();const F=t.HERD_FLOCK.get(c);ok(F&&F.m.length,'a deer of the herd drawn');if(!F)return;
  window.herdFlock=()=>F;F.m.length=1;const m=F.m[0];c.memberVisible=()=>true;
  const r=t.sceneRes(),props=[];for(const ch of t.WorldArt.chunks.values())if(ch.fr===r)for(const p of ch.props||[])if(!p.low&&!p.bake)props.push(p);
  const lone=props.find(p=>p.kind==='tree'&&p.y===Math.round(p.y)&&Math.abs(p.x-P.x)<200&&!props.some(q=>q!==p&&Math.abs(q.x-p.x)<30&&q.y>p.y-30&&q.y<p.y+30));
  ok(lone,'a lone tree to stand by ('+(lone&&[Math.round(lone.x),lone.y])+')');if(!lone)return;
  const cv=t.ctx.canvas,grab=()=>{t.drawWorld();return t.ctx.getImageData(0,0,cv.width,cv.height).data};
  const shown=(on)=>{t.WDEPTH.on=on;const a=grab(),dh=window.drawHerds;window.drawHerds=()=>{};let z;try{z=grab()}finally{window.drawHerds=dh}t.WDEPTH.on=true;let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==z[i]||a[i+1]!==z[i+1]||a[i+2]!==z[i+2])n++;return n};
  const at=(dy)=>{m.x=lone.x-2;m.y=lone.y+dy;m.f=1;P.x=m.x+40;P.y=m.y-30;now+=0;const all=shown(false),seen=shown(true);return [seen,all]};
  {const d=-.4/t.VS,[s,a]=at(d);ok(a>10&&s===a&&t.snapV(m.y)===lone.y,'a deer '+(-d).toFixed(2)+' px short of a tree\'s foot, drawn at its px: level with its trunk, all of it shows ('+s+' of '+a+' px)')}
  {const [s,a]=at(-4);ok(a>10&&s<a,'a deer 4 px behind it: the tree over it ('+s+' of '+a+' px shown)')}
  {const [s,a]=at(2);ok(a>10&&s===a,'a deer 2 px in front of it: all of it shows ('+s+' of '+a+')')}
 }finally{performance.now=pn;window.herdFlock=hf;t.WDEPTH.on=true}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
