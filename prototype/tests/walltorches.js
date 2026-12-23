'use strict';
// Torches on the holdings' walls and towers (gfx/walltorches.js WallTorches, data/weather.js NIGHT_LIGHTS.torch; the owner,
// 2026-12-23: "Add wall torches to castle walls and towers"): every walled holding has them, one a tower at most, on a face
// free of wall (wall or tower behind it, open ground or the court before it, never a gate), a wall's one a run of it; none on
// a wall brought down; lit by night and not by day, each light into the frame's lights within their cap; among the map's
// figures only on the screen; a fitting of the 3D view's fires; never drawing on the world's Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,K=t.NIGHT_LIGHTS.torch,TW=t.TOWN_WALL,on0=TW.on,WT=t.WallTorches,run0=K.run,cam0=WT.cam;
 const r0=Math.random;let draws=0;const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 try{
  TW.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),day=()=>{G.clock=t.DAY*.4},night=()=>{G.clock=t.DAY*.95};
  // (holding z's ring plan with its picture made, and that line's torches)
  const plan=z=>{const r=t.TownWall.of(z),p=r.plan;if(!p.art)t.TownWall.art(z,r);return p},of=z=>{const p=plan(z);return counted(()=>WT.spots(z,p,p.art,0))};
  // (what stands at plan px (X, Y) of line p: 'wall', 'tower', 'gate', 'cut' or '')
  const what=(p,X,Y)=>{const x=Math.floor(X/16),y=Math.floor(Y/16),i=y*p.S+x;if(x<0||y<0||x>=p.S||y>=p.S)return '';
   return p.gates.some(g=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h)?'gate':p.block[i]?'tower':p.zone[i]?'cut':p.ring[i]||p.fore&&p.fore[i]?'wall':''};
  ok(walled.length>0,walled.length+' walled holdings in the world');info(walled.map(z=>z.name+' '+z.kind+' '+t.wallOf(z)).join(', '));
  // ---- every walled holding has them: a tower one at most, a wall's a run of it
  let all=0,few=[],twice=[],bad=[];
  for(const z of walled){const p=plan(z),o=of(z),[ox,oy]=p.px(0,0),tw=o.filter(q=>q.c);all+=o.length;if(o.length<3||o.length>60)few.push(z.name+' '+o.length);
   if(new Set(tw.map(q=>q.c)).size!==tw.length||tw.some(q=>!q.c.drawn||!p.art.towers.includes(q.c)))twice.push(z.name);
   for(const q of o){const X=(q.x-ox)*2,Y=(q.y-oy)*2,d=q.c?q.c.out+6:4,back=what(p,X-q.nx*d,Y-q.ny*d),fore=what(p,X+q.nx*8,Y+q.ny*8);
    if(Math.abs(q.nx)+Math.abs(q.ny)!==1||!(q.z>0)||!isFinite(q.x+q.y))bad.push(z.name+' no face or height ('+[q.x,q.y,q.z,q.nx,q.ny,q.c?'tower z '+q.c.z:'wall']+')');
    else if(back!==(q.c?'tower':'wall')&&!(q.c&&back==='cut'))bad.push(z.name+' '+(q.c?'tower':'wall')+' torch with '+(back||'nothing')+' behind it');
    else if(fore&&!(q.c&&fore==='tower'))bad.push(z.name+' torch faces a '+fore)}}
  ok(!few.length,'each has its torches ('+all+' on '+walled.length+' holdings)'+(few.length?': '+few.join('; '):''));
  ok(!twice.length,'a tower has one torch at most, a tower that stands'+(twice.length?': '+twice.join(', '):''));
  ok(!bad.length,'each hangs on a free face: its wall or tower behind it (a corner tower\'s cut corner), nothing built before it, never a gate'+(bad.length?': '+bad.slice(0,4).join('; '):''));
  {const z=walled[0],o=of(z),s=o.filter(q=>q.ny>0).length;ok(s>0,z.name+': some on the south faces, the ones seen ('+s+' of '+o.length+')');
   const ids=new Set(o.map(q=>q.id));ok(ids.size===o.length,'each its own id (its own hour to light, its own flame)');
   ok(of(z)===o,'kept by its picture: read off its plan once')}
  // ---- a wall's: one a run; none on a short stretch; none on a wall brought down
  {const z=walled[0],p=plan(z),A=p.art,fake=skip=>({towers:[],skip}),walls=counted(()=>WT.spots(z,p,fake(new Set()),0)).length;
   K.run=999;const none=counted(()=>WT.spots(z,p,fake(new Set()),0)).length;K.run=run0;
   const down=new Set();for(let i=0;i<p.S*p.S;i++)if(p.ring[i]||p.fore&&p.fore[i])down.add(i);
   const fallen=counted(()=>WT.spots(z,p,fake(down),0)).length;
   ok(walls>0&&none===0,z.name+': '+walls+' on its walls a run of '+run0+' half tiles; none were every stretch too short ('+none+')');
   ok(fallen===0,'none on a wall brought down ('+fallen+')');
   ok(counted(()=>WT.spots(z,p,{towers:A.towers,skip:new Set()},0)).filter(q=>!q.c).length===walls,'its towers take none of its walls\' torches')}
  // ---- lit by night, not by day; its light among the frame's
  {const z=walled[0],o=of(z),q=o.find(q=>q.ny>0);WT.cam={x:q.x-100,y:q.y-100};const push=()=>{q.light.q=null;const n=t.LIGHTQ.length;counted(()=>q.ent.f());return t.LIGHTQ.length-n};
   day();const d=push();night();const n=push(),L=t.LIGHTQ[t.LIGHTQ.length-1];day();
   ok(d===0,'no light by day ('+d+')');ok(n===1&&L===q.light&&L.s>0&&L.r===K.r,'one light by night, its reach and strength ('+(L?.s||0).toFixed(2)+')');
   ok(n===1&&Math.abs(L.x-(100+q.nx))<=1&&L.y<100-q.z+1,'its light up its face, where it hangs');
   night();const again=(()=>{const n=t.LIGHTQ.length;counted(()=>q.ent.f());return t.LIGHTQ.length-n})();day();ok(again===0,'once a frame: not twice into the same lights')}
  // ---- among the map's figures: on the screen only
  {const z=walled[0],o=of(z),q=o[0];P.x=q.x;P.y=q.y+20;const near=[],far=[];
   counted(()=>WT.ents(z,near,{x:q.x-t.VW/2,y:q.y-t.VH/2}));counted(()=>WT.ents(z,far,{x:q.x+5000,y:q.y+5000}));
   ok(far.length===0,'none off the screen ('+far.length+')');
   ok(near.every(e=>e.wall&&typeof e.f==='function'&&o.some(q=>q.ent===e)),'its entries its own torches\', lifted with its wall ('+near.length+' on the screen)');
   if(!near.length)info('none in sight with you beside it: the sight of the test world');
   const hold=t.TOWNS.find(h=>!(t.wallOf(h)>0)),none=[];if(hold){counted(()=>WT.ents(hold,none,{x:hold.x-t.VW/2,y:hold.y-t.VH/2}));ok(none.length===0,hold.name+' (no wall): none')}
   K.on=false;const off=[];try{counted(()=>WT.ents(z,off,{x:q.x-t.VW/2,y:q.y-t.VH/2}))}finally{K.on=true}ok(off.length===0,'none with NIGHT_LIGHTS.torch.on off')}
  // ---- the 3D view's fitting
  ok(typeof t.Fixture3D.prototype.torch==='function'&&typeof t.Fire3D.prototype.torch==='function','the 3D view\'s fires have its fitting and its call (fire3d.js)');
  ok(/World3D\.fires\.torch\(/.test(String(WT.draw)),'drawn in the 3D view as that fitting, where its entry stands');
  ok(/WallTorches\.ents\(t,PEN_ENTS,cam\)/.test(String(t.holdingEnts)),'handed to the map\'s figures with its wall (structures.js holdingEnts)');
  ok(draws===0,'never a draw on the world\'s Math.random ('+draws+')');
 }finally{Math.random=r0;TW.on=on0;K.run=run0;K.on=true;WT.cam=cam0}
});
