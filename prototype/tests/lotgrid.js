'use strict';
// The slot grid (world/lots.js LOT_GRID, world/streets.js TownStreets; the owner, 2026-12-07: "fix the building slot to attach to
// the grid and all components or objects should be in grid and make sure it looks compact  in grid"): every building of a
// holding's own stands in a slot of its grid, cells two tiles wide from its centre and rows three tiles apart, a lane between
// the rows; side by side along its rows, its door on dry ground; its works outside on the cells where their land gives one; its
// roads come in as streets along the grid; by hand a building goes into the slot nearest the pointer, its free slots shown.
// Off: placed as before the grid.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,X=t.LOT_GRID,MW=t.MW,TILE=t.TILE,keep={on:X.on,hand:X.hand};
 try{
  Kit.begin('soldier',1);Kit.world();
  const H=t.TOWNS.filter(z=>z.lots&&!z.gone),all=H.flatMap(z=>z.lots.filter(l=>l.n>1&&(l.k==='house'||t.INNER.includes(l.k))).map(l=>({z,l}))),at=o=>o.z.name+' '+o.l.k+' '+o.l.x+','+o.l.y;
  // ---- in a slot
  const off=all.filter(({z,l})=>!t.gridOn(z,l.x,l.y,l.n)||(l.x-t.centreBox(z).x)%X.cell||(l.y+l.n-1-z.ty)%X.rows);
  ok(X.on&&all.length>200&&!off.length,'every house and work within a holding stands in a slot of its grid: cells '+X.cell+' tiles wide from its centre, rows '+X.rows+' apart ('+all.length+' buildings over '+H.length+' holdings)'+(off.length?': not '+off.slice(0,4).map(at).join('; '):''));
  ok(H.every(z=>{const c=z.lots.find(l=>l.k==='centre');return c&&c.g===1&&JSON.stringify(z.saveRec()).includes('"g":1')}),'each centre is noted as laid on the grid, and a save keeps the note (its streets are laid once: roadsToGates)');
  // ---- lanes, doors
  const hem=all.filter(({l})=>{for(let i=0;i<l.n;i++)for(const y of [l.y-1,l.y+l.n]){const o=t.LOT[t.occAt(l.x+i,y)];if(o&&o!==l&&t.lotBuilt(o))return true}return false});
  ok(!hem.length,'a lane between the rows: no building right behind another nor before its door'+(hem.length?': '+hem.slice(0,4).map(at).join('; '):''));
  const wet=all.filter(({l})=>{const g=t.tAt(l.x+(l.n>>1),l.y+l.n);return g===t.T_WATER||g===t.T_FORD||g===t.T_MOUNT});
  ok(!wet.length,'each door on dry ground'+(wet.length?': not '+wet.slice(0,4).map(at).join('; '):''));
  // ---- compact: side by side along the rows
  const side=all.filter(({l})=>t.lotJoins(l.x,l.y,l.n)>0).length,rows=new Map();for(const {z,l} of all){const k=z.name+':'+(l.y+l.n);rows.set(k,(rows.get(k)||0)+1)}
  const longest=Math.max(...rows.values());
  ok(side/all.length>=.6&&longest>=4,'compact: '+side+' of '+all.length+' stand side by side with another on their row, the longest row '+longest+' buildings');
  // ---- the works outside, on the cells where their land gives one
  const outs=H.flatMap(z=>z.lots.filter(l=>t.ESTATES[l.k]&&!t.INNER.includes(l.k)&&l.k!=='port').map(l=>({z,l}))),onc=outs.filter(({z,l})=>!((l.x-t.centreBox(z).x)%X.cell)&&!((l.y+l.n-1-z.ty)%X.cell)).length;
  ok(X.out&&outs.length>100&&onc/outs.length>=.9,'the works outside stand on the cells too: '+onc+' of '+outs.length+' (the rest where their land gave none)');
  // ---- streets: each road comes in along the grid
  {const S=t.TOWN_STREETS;let n=0,st=0;for(const z of H){const r=S.reach[z.kind];if(!r)continue;const near=v=>Math.abs(v%MW-z.tx)<=r&&Math.abs(Math.floor(v/MW)-z.ty-1)<=r;
    for(const rd of t.WM.roads){if(rd.est||rd.a!==z.name&&rd.b!==z.name)continue;const P=rd.gen?rd.gen.path:rd.path,far=v=>Math.abs(v%MW-z.tx)+Math.abs(Math.floor(v/MW)-z.ty),Q=far(P[P.length-1])<=far(P[0])?P:P.slice().reverse();let k=Q.length-1;while(k>0&&near(Q[k-1]))k--;if(Q.length-k<3)continue;
     n++;let four=true;for(let i=k+1;i<Q.length;i++){const d=Math.abs(Q[i]-Q[i-1]);if(d!==1&&d!==MW)four=false}if(four)st++}}
   ok(S.on&&n>40&&st/n>=.85,'its roads come in as streets along the grid, north-south or east-west: '+st+' of '+n+' ends within reach (the rest left as they ran: no such way)')}
  // ---- by hand
  const z=t.townBy('Ashford');z.owner='player';t.ensureEcon(z);z.work=null;
  const SL=t.placeSlots(z,'house',2),b=t.centreBox(z);
  ok(SL.length>0&&SL.every(([x,y])=>t.gridOn(z,x,y,2)&&t.placeOk(z,'house',x,y,2)),'by hand: '+SL.length+' free slots for a house at '+z.name+', each on the grid and green');
  {const [x,y]=SL[0],p=(dx,dy)=>{const q=t.placeAt((x+1+dx)*TILE,(y+1+dy)*TILE,2,z,'house');return q.x===x&&q.y===y};
   ok(p(0,0)&&p(.4,0)&&p(-.6,0)&&p(0,1)&&p(0,-1)&&p(.4,1),'the pointer near a slot: the building snaps into it');
   ok(!t.placeOk(z,'house',x+1,y,2)&&!t.placeOk(z,'house',x,y+1,2),'off the grid it may not stand (red)');
   const f=t.placeAt((x+2)*TILE,(y+2)*TILE,2,z,'farm');ok(f.x===x+1&&f.y===y+1,'a work outside is placed where you point');
   G.place=null;t.startPlace(z,'house');const pl=G.place;ok(!!pl&&pl.slots&&pl.slots.length===SL.length,'Build hands you the house with its free slots to show ('+SL.length+')');G.place=null;
   X.hand=0;t.startPlace(z,'house');ok(!G.place&&!t.placeSlots(z,'house',2).length,'no free slot: nothing is handed to you');X.hand=keep.hand}
  // ---- off: as before
  {const [x,y]=SL[0];X.on=false;const q=t.placeAt((x+2)*TILE,(y+2)*TILE,2,z,'house');
   ok(q.x===x+1&&q.y===y+1&&t.handReach(2)===10&&!t.placeSlots(z,'house',2).length,'the grid off: a building stands where you point, within 10 tiles, no slots shown');X.on=true}
 }finally{X.on=keep.on;X.hand=keep.hand;G.place=null}
});
