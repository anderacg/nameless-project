'use strict';
// The roads' bed (data/world.js ROAD_BED, gfx/worldways.js roadBed, gfx/tileatlas.js atlasChunk; doc/ROADS_DESIGN.md R1, B1; the
// owner, 2026-12-15: "Can you plan on how the road should be built more realistic? The same goes for bridges"). Where a road climbs
// a step of the land the land is shaped to it: a ramp through the step at the grade, half cut and half fill, level across the road;
// roads that share a way share its bed; a bridge's lower bank banked up to its deck. Nothing on flat land. On the map: the land as
// painted follows the bed, no face across the road; the walkers' rules read the land as before.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,B=t.ROAD_BED,HW=t.WORLD_WAYS.road.hw[1]*t.WAY_LP,GR=B.grade;
 // (a straight road in pieces a px long; the bed's height at a place: its nearest kept end's, null none within a px)
 const line=(x0,y0,x1,y1)=>{const A=[],n=Math.round(Math.hypot(x1-x0,y1-y0));for(let i=0;i<n;i++)A.push(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,x0+(x1-x0)*(i+1)/n,y0+(y1-y0)*(i+1)/n,HW,HW);return A},
  bed=(A,BR,AH)=>t.roadBed(Float32Array.from(A),BR,AH),
  at=(R,x,y)=>{let z=null,bd=1;for(let q=0,s=0;q<R.BA.length;q+=6,s++)for(const e of [0,2]){const d=Math.hypot(R.BA[q+e]-x,R.BA[q+e+1]-y);if(d<bd){bd=d;z=R.BZ[s*2+e/2]}}return z},
  slope=R=>{let m=0;for(let q=0,s=0;q<R.BA.length;q+=6,s++){const d=Math.hypot(R.BA[q+2]-R.BA[q],R.BA[q+3]-R.BA[q+1]);if(d>.01)m=Math.max(m,Math.abs(R.BZ[s*2+1]-R.BZ[s*2])/d)}return m};
 // ---- flat land: no bed
 ok(bed(line(0,0,300,0),[],()=>0).BA.length===0&&bed(line(0,0,300,0),[],()=>7).BA.length===0,'on level land, low or high, a road has no bed: nothing is shaped');
 // ---- a step across the road: a ramp through it
 {const R=bed(line(0,0,300,0),[],x=>x<150?0:7),half=3.5/GR,z=at(R,150,0);
  ok(R.BA.length>0&&Math.abs(z-3.5)<.3,'a road over a 7 px step: its bed half way up at the step\'s edge ('+(z===null?'none':z.toFixed(2))+' px), half cut and half fill');
  const g=(at(R,140,0)-at(R,130,0))/10;
  ok(Math.abs(g-GR)<.002&&slope(R)<=2*GR+.002,'the ramp climbs at the grade: '+g.toFixed(3)+' px a px (ROAD_BED.grade '+GR+'), no piece of it over twice that ('+slope(R).toFixed(3)+')');
  ok(at(R,150-half-2,0)===0&&at(R,150+half+2,0)===7,'the ramp '+Math.round(half*2)+' px long, the land\'s own height past its ends');
  ok(at(R,150-half-B.reach-4,0)===null&&at(R,150+half+B.reach+4,0)===null&&at(R,150-half-B.reach+3,0)===0,'its pieces kept to the ramp and '+B.reach+' px past it: the rest of the road left alone')}
 // ---- a step's edge along the road, within its width: level across, at its line's height
 {const R=bed(line(0,0,200,0),[],(x,y)=>y<3?0:7),zs=[20,100,180].map(x=>at(R,x,0));
  ok(zs.every(z=>z===0),'a step\'s edge running inside the road\'s width: the road kept, its bed level at its own line\'s height ('+zs.join(', ')+')');
  ok(bed(line(0,0,200,0),[],(x,y)=>y<40?0:7).BA.length===0,'the same edge 40 px off: no bed')}
 // ---- roads that share a way: one bed, each piece once; a branch meets it at one height
 {const A=[...line(0,0,300,0),...line(0,0,300,0),...line(150,0,150,120)],R=bed(A,[],x=>x<150?0:7),seen=new Set();let dup=0,join=[];
  for(let q=0,s=0;q<R.BA.length;q+=6,s++){const k=[R.BA[q],R.BA[q+1],R.BA[q+2],R.BA[q+3]].map(v=>Math.round(v*2)).join(',');if(seen.has(k))dup++;seen.add(k);
   for(const e of [0,2])if(Math.hypot(R.BA[q+e]-150,R.BA[q+e+1])<.1)join.push(R.BZ[s*2+e/2])}
  ok(!dup&&join.length>=3&&join.every(z=>z===join[0]),'two roads on one way and a branch off it: each piece kept once, '+join.length+' ends at the junction at one height ('+(join[0]||0).toFixed(2)+')')}
 // ---- a bridge: its lower bank banked up to its deck, falling away at the grade
 {const A=[...line(0,0,184,0),184,0,190,0,HW,HW,190,0,210,0,HW,HW,210,0,216,0,HW,HW,...line(216,0,400,0)],br=[{ex:184,ey:0,fx:216,fy:0,mx:200,my:0,ux:1,uy:0,L:20}],R=bed(A,br,x=>x<200?0:7);
  const zs=[184,190,210,216].map(x=>at(R,x,0));
  ok(zs.every(z=>z===7),'a bridge between banks 7 px apart: its deck\'s ends and both banks at the higher bank\'s height ('+zs.join(', ')+')');
  const z10=at(R,174,0),far=at(R,184-7/GR-3,0);
  ok(Math.abs(z10-(7-10*GR))<.1&&far===0,'the low bank\'s road banked up to it, an earth ramp at the grade: '+z10.toFixed(2)+' px 10 px out, the land\'s own '+Math.round(7/GR)+' px out');
  ok(bed(A,br,()=>0).BA.length===0,'a bridge between level banks: no ramp, nothing shaped')}
 // ---- off: no bed
 {const on=B.on;B.on=false;try{ok(bed(line(0,0,300,0),[],x=>x<150?0:7).BA.length===0,'ROAD_BED.on false: no bed')}finally{B.on=on}}
 // ---- on the map: the land as painted follows the bed
 Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});G.quietEvents=true;G.mode='world';G.modal=false;t.CHEAT.noFog=true;
 {const WM=t.WM,AH=t.atlasHeight(WM),TILE=t.TILE,paint=()=>{for(let i=0;i<5;i++)t.updateWorld(1/30);for(let i=0;i<160;i++){t.drawWorld();t.WorldArt.step(60)}t.drawWorld()},
   WY=t.waysOf(t.WorldArt.ensure()),BA=WY.BA,BZ=WY.BZ,mid=(q,s)=>[(BA[q]+BA[q+2])/2,(BA[q+1]+BA[q+3])/2,(BZ[s*2]+BZ[s*2+1])/2];
  let sp=null,off=0;for(let q=0,s=0;q<BA.length;q+=6,s++){const [x,y,z]=mid(q,s),d=Math.abs(z-AH(x,y));if(d>.01)off++;if(!sp&&Math.abs(d-3.5)<.4&&x>300&&y>300&&x<t.MW*TILE-300&&y<t.MH*TILE-300)sp=[x,y]}
  ok(BA.length%6===0&&BZ.length===BA.length/3,'the map\'s ways carry the bed: '+BA.length/6+' pieces, '+off+' of them off the land\'s own height');
  if(!sp)info('no road climbs a step on this map: nothing to paint');
  else{const dry=(x,y)=>{const i=Math.floor(y/TILE)*t.MW+Math.floor(x/TILE);return WM.kind[i]!==t.T_WATER&&!(WM.river[i]&3)&&!t.massifAt(i)},
    near=[];for(let q=0,s=0;q<BA.length;q+=6,s++){const m=mid(q,s);if(Math.hypot(m[0]-sp[0],m[1]-sp[1])<60&&dry(m[0],m[1]))near.push([...m,BA[q],BA[q+1],BA[q+2],BA[q+3]])}
   const read=()=>{Kit.goTo(sp[0],sp[1]);paint();let same=0,worst=0;for(const [x,y,z] of near){const d=Math.abs(t.liftAt(x,y)-z);if(d<=1)same++;worst=Math.max(worst,d)}
     // (the biggest step from a px to the next along the pieces' own lines)
     let face=0;for(const [,,,ax,ay,bx,by] of near){const n=Math.ceil(Math.hypot(bx-ax,by-ay));for(let i=1;i<=n;i++)face=Math.max(face,Math.abs(t.liftAt(ax+(bx-ax)*i/n,ay+(by-ay)*i/n)-t.liftAt(ax+(bx-ax)*(i-1)/n,ay+(by-ay)*(i-1)/n)))}return {same,worst,face}};
   const on=read();
   ok(near.length>20&&on.same>=near.length*.95,'round a ramp at '+Math.round(sp[0]/TILE)+','+Math.round(sp[1]/TILE)+': the land as painted at the bed\'s height along the road, '+on.same+' of '+near.length+' places within a px (worst '+on.worst.toFixed(1)+')');
   ok(on.face<=2,'no face across the road: the biggest step along its line '+on.face.toFixed(1)+' px');
   const led=t.ledgeBits(),was=B.on;B.on=false;t.WorldArt.invalidate();
   try{const o=read();ok(o.face>=6&&o.same<on.same,'with the bed off the same line climbs a face of '+o.face.toFixed(1)+' px')}finally{B.on=was;t.WorldArt.invalidate()}
   ok(t.ledgeBits()===led&&AH===t.atlasHeight(WM),'the walkers\' rules read the land as before: the ledges and the atlas\'s heights untouched')}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
