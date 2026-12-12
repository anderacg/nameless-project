'use strict';
/* ---------- a walled holding's own map, read off the world's (the owner, 2026-12-05: "the siege should work using the same location
   (separated map is fine but all detail should be the same, as well as outcome)") ----------
   The plan a walled holding is walked on (scene/settlement.js HoldingPlan: what scene/town.js genTown reads; its siege is fought on
   the map itself, battle/ringworks.js) is its place on the world's map at twice the size, a tile of the plan half a tile of the
   map. Its ring is the map's own
   (world/mapplan.js MapPlan: the same stretches, towers, gates and open ways, so the same pieces by the same names); then:
   - its ground the map's: water where the map has water (planks where a road crosses it: a bridge, a ford), rock where it has
     mountain, woods where it has forest, a street along every road's path;
   - its buildings the holding's own lots, each where it stands, drawn as the map draws it (gfx/structures.js lotModel, twice as
     fine): its centre the hall, its works what they are (MAP_PLAN.works: the smithy the smith's, the granary the stores, the
     brewery the tavern), whoever has no building of his own lodged in the house nearest where he likes to be (lodge: by the main
     gate, by the hall; no house left: he waits in the hall's court, scene/town.js genTown); an estate's fields where they lie; a way trodden from every door to the streets, a court before the hall;
   - the country round it SETTLEMENT.land tiles on every side, as the map has it: you walk out of it onto the map's own tile;
   - its wards' own walls, the map's (world/mapplan.js WallLine, on this grid: WardLayout below), their gates open, and its moat's
     water and bridges (MapPlan#ditch) where the map has them (doc/CASTLE_PARTS_DESIGN.md §3.1, L1: the owner, 2026-12-12).
   ways: its open ways (a road through a turn of its wall, MapPlan gaps), ways in as its gates are, with no gatehouse. A way in that
   does not lead to its hall within its walls (g.keep false: water between, the road going round outside) is not stormed.
   world(x, y): the map's tile under a tile of it; from(px, py): its tile under a point of the map; under(w): its ring's tiles on a
   tile of the map. Kept on its MapPlan (made again with it, or when a building's state or the holding's places change); never
   saved. MAP_PLAN.on false, the map's walls off (TOWN_WALL.on) or a holding with none: SettlementLayout, laid out afresh ---------- */
const MAP_PLAN={on:true,works:{smithy:'smithy',granary:'stores',brewery:'tavern',market:'market'},lodge:{barracks:'gate',stable:'gate',tavern:'hall',smithy:'hall',temple:'hall',stores:'hall'},
  court:[6,3],foot:[.72,.42],lamp:4};
class MapLayout extends HoldingPlan{
  static on(t){return MAP_PLAN.on&&SETTLEMENT.on&&typeof TownWall!=='undefined'&&!!t&&t.seed!=null&&!!t.T&&!!TownWall.of(t)}
  // (what changes it but its ring: a building burnt or raised again, the places it offers)
  static key(t){return [t.lots.map(l=>(l.st||'')[0]+(l.lv|0)).join(''),(t.T.tabs||[]).join(),!!t.T.temple].join('|')}
  static of(t){const p=MapPlan.of(t),k=MapLayout.key(t);if(!p.town||p.town.key!==k){p.town=new MapLayout(t,p);p.town.key=k}return p.town}
  // (does the tile stand in water: its plan's)
  wet(x,y){return this.plan.wet(x+this.dx,y+this.dy)}
  /* (the land's heights (SCENE_LIFT; doc/CASTLE_LINES_LEVELS_DESIGN.md §3.3): how far up a point of it (px) is drawn, px a level of the
     map's land over its gate's, kept on a grid grid px apart and read between; null on flat ground. liftOf: a tile's middle's, kept) */
  liftAt(x,y){const F=this.lifts===undefined?(this.lifts=this.liftGrid()):this.lifts;if(!F)return 0;const n=F.n,fx=clamp(x/SCENE_LIFT.grid,0,n-1.001),fy=clamp(y/SCENE_LIFT.grid,0,n-1.001),i=fx|0,j=fy|0,u=fx-i,v=fy-j,a=F.v,k=j*n+i;
    return a[k]*(1-u)*(1-v)+a[k+1]*u*(1-v)+a[k+n]*(1-u)*v+a[k+n+1]*u*v}
  liftOf(x,y){if(x<0||y<0||x>=this.S||y>=this.S)return 0;if(!this.tileLift){const S=this.S,T=TILE,o=this.tileLift=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++)o[j*S+i]=this.liftAt((i+.5)*T,(j+.5)*T)}return this.tileLift[y*this.S+x]}
  // (a point of it on the map's land: px x, y of it half as many of the map's, from its corner's; the lab's px twice the map's, worldgen.js landHeight)
  liftGrid(){const X=SCENE_LIFT;if(!X.on||typeof landHeight!=='function'||typeof WM==='undefined'||!WM)return null;const hf=landHeight(WM),p=this.plan,g=X.grid,n=Math.ceil(this.S*TILE/g)+1,v=new Float32Array(n*n),
      ox=(2*p.ox+this.dx)*TILE/2,oy=(2*p.oy+this.dy)*TILE/2,lv=(x,y)=>hf((ox+x/2)*2,(oy+y/2)*2),G=this.gate,z=G?lv((G.x+G.w/2)*TILE,(G.y+G.h/2)*TILE):0;let any=false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=X.px*(lv(i*g,j*g)-z);v[j*n+i]=h;if(Math.abs(h)>=.5)any=true}return any?{n,v}:null}
  constructor(t,p){super();const X=SETTLEMENT,M=MAP_PLAN,o=X.land|0,R0=p.rim,w0=R0.x1-R0.x0+1,h0=R0.y1-R0.y0+1,n0=Math.max(w0,h0),S=n0+2+2*o;
    // (its ring's box amid its square, the country o tiles round it at least; an even step from the map's grid, so two tiles a side are a tile of the map)
    const dx=R0.x0-o-1-(((n0-w0)>>1)&~1),dy=R0.y0-o-1-(((n0-h0)>>1)&~1),ST=STREETS[Trace.streets(p.trace)];
    Object.assign(this,{t,plan:p,S,o,dx,dy,core:n0+2,kind:t.kind,seed:t.seed,wall:p.wall,cul:p.cul,trace:p.trace,cut:p.cut,port:t.style==='port',dirt:!!ST.dirt,
      tiles:new Uint8Array(S*S),ring:new Uint8Array(S*S),blds:[],deco:[],gates:[],ways:[],towers:[],pier:null,rim:{x0:R0.x0-dx,y0:R0.y0-dy,x1:R0.x1-dx,y1:R0.y1-dy},inside:(x,y)=>p.inside(x+dx,y+dy)});
    const T=this.tiles,inside=this.inside,set=(x,y,v)=>{if(x>=0&&y>=0&&x<S&&y<S)T[y*S+x]=v},at=(x,y)=>x<0||y<0||x>=S||y>=S?S_SOLID:T[y*S+x];
    const fill=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,v)},hsd=(x,y,k)=>hs(x,y,t.seed*31+k);
    // (the ground, a tile of the map two a side: its ring; its moat's water and bridges; water; rock)
    const mo=p.moat,MO=new Map();if(mo){for(const v of mo.water.concat(mo.fill))MO.set(v,mo.dry?S_SOLID:S_WATER);for(const v of mo.bridge.concat(mo.span))MO.set(v,S_PIER)}
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=this.world(x,y),k=w<0?T_WATER:tiles[w];
      if(p.at(x+dx,y+dy)){this.ring[i]=1;T[i]=S_SOLID}
      else if(p.body(x+dx,y+dy))T[i]=S_SOLID;/* (its wall's outer half, MapPlan#widen) */
      else if(MO.has(w))T[i]=MO.get(w);
      else if(k===T_WATER||k===T_FORD)T[i]=S_WATER;
      else if(k===T_MOUNT){T[i]=S_SOLID;if(!((x+dx)&1)&&!((y+dy)&1))this.deco.push({k:'rock',x,y,v:Math.floor(hsd(x,y,3)*6)})}
      else T[i]=S_GROUND}
    // (a street two tiles wide along every road's path, a step aslant filled between its two tiles; planks where it crosses water)
    const here=(x,y)=>[2*(x-p.ox)-dx,2*(y-p.oy)-dy],pave=(x,y)=>{for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const v=at(x+i,y+j);if(v===S_GROUND)set(x+i,y+j,S_PATH);else if(v===S_WATER)set(x+i,y+j,S_PIER)}};
    // (and along the lane a road led round its walls left within them, its old way while it is still road on the map: world/ringroads.js)
    for(const r of WM.roads||[])for(const P of r.gen?[r.path,r.gen.path.map(v=>tiles[v]===T_ROAD?v:-1)]:[r.path||[]])for(let i=0;i<P.length;i++){if(P[i]<0)continue;const [ax,ay]=here(P[i]%MW,Math.floor(P[i]/MW));if(ax<-2||ay<-2||ax>S||ay>S)continue;pave(ax,ay);
      if(i+1<P.length&&P[i+1]>=0){const [bx,by]=here(P[i+1]%MW,Math.floor(P[i+1]/MW));if(ax!==bx&&ay!==by)pave((ax+bx)>>1,(ay+by)>>1)}}
    // (its gates and towers, the map's own; a gate's tiles a street through the wall)
    for(const g of p.gates){const q={side:g.side,a:g.a-(g.side==='N'||g.side==='S'?dx:dy),x:g.x-dx,y:g.y-dy,w:g.w,h:g.h,road:g.road};this.gates.push(q);for(let j=q.y;j<q.y+q.h;j++)for(let i=q.x;i<q.x+q.w;i++)if(at(i,j)!==S_WATER&&at(i,j)!==S_PIER)set(i,j,S_PATH)}
    for(const q of p.towers)this.towers.push({...q,x:q.x-dx,y:q.y-dy});
    // (its wall's whole width, the map's own: MapPlan#widen, on this grid)
    {const N=S*S,here=j=>{const a=j%p.S-dx,b=(j-j%p.S)/p.S-dy;return a<0||b<0||a>=S||b>=S?-1:b*S+a};this.fore=new Uint8Array(N);this.host=new Int32Array(N).fill(-1);this.block=new Uint8Array(N);this.zone=new Uint8Array(N);
      for(let j=0;j<p.S*p.S;j++){const i=here(j);if(i<0)continue;this.fore[i]=p.fore[j];this.block[i]=p.block[j];this.zone[i]=p.zone[j];if(p.host[j]>=0)this.host[i]=here(p.host[j])}
      this.diags=p.diags.map(d=>({...d,x:d.x-dx,y:d.y-dy}));this.caps=(p.caps||[]).map(c=>({...c,x:c.x-dx,y:c.y-dy}))}
    this.cutPieces();this.def=new Defences(this,this.wall,this.cul,0,p.def&&p.def.kitKey,p.def&&p.def.only&&((x,y)=>p.def.only(x+dx,y+dy)));// (a concentric castle's curtain its outer line, as on the map)
    // (its wards' own walls: their tiles shut, their gates a way through)
    this.lines=this.inners=(p.lines||[]).map(I=>new WardLayout(this,I));this.wardAt=new Uint8Array(S*S);
    for(const I of this.lines){for(let i=0;i<S*S;i++)if(I.ring[i]||I.fore[i]){T[i]=S_SOLID;this.wardAt[i]=1}
      for(const g of I.gates)for(let j=g.y;j<g.y+g.h;j++)for(let i=g.x;i<g.x+g.w;i++)if(i>=0&&j>=0&&i<S&&j<S&&at(i,j)!==S_WATER){set(i,j,S_PATH);this.wardAt[j*S+i]=0}}
    // (its buildings: each lot of its own on the plan, its footprint the front of its tiles (the rows behind it its picture stands
    // over); a nook's small thing its whole tile, with no door)
    for(const l of t.lots||[]){if(!l.n||l.k==='wall')continue;const [X0,Y0]=here(l.x,l.y),c=2*l.n;if(X0<1||Y0<1||X0+c>S-1||Y0+c>S-2)continue;
      const w=l.n<2?c:Math.min(c,2*Math.ceil(l.n*M.foot[0])),h=l.n<2?c:Math.max(2,Math.round(c*M.foot[1])),x=X0+((c-w)>>1),y=Y0+c-h,nook=l.k==='nook';
      fill(x,y,w,h,S_SOLID);const b={k:l.k==='centre'?'hall':M.works[l.k]||l.k,type:l.type,lot:l,x,y,w,h,n:c*TILE,up:c-h,door:[x+(w>>1),y+h],v:l.seed%10,at:[X0*TILE,Y0*TILE],dark:nook||l.st==='ruined'};
      if(l.k==='centre'){b.hall=true;this.keep=b}this.blds.push(b);
      // (an estate's fields: a tile of the map each, a row of them one strip)
      const P=[...(l.plots||[])].sort((a,d)=>a[1]-d[1]||a[0]-d[0]);for(let i=0;i<P.length;){let j=i;while(j+1<P.length&&P[j+1][1]===P[i][1]&&P[j+1][0]===P[j][0]+1)j++;
        const fx=2*(P[i][0]-p.ox)-dx,fy=2*(P[i][1]-p.oy)-dy,fw=2*(j-i+1);if(fx>=1&&fy>=1&&fx+fw<S-1&&fy+2<S-1){let free=true;for(let b2=fy;b2<fy+2&&free;b2++)for(let a=fx;a<fx+fw;a++)if(at(a,b2)!==S_GROUND){free=false;break}
          if(free){fill(fx,fy,fw,2,S_SOLID);this.deco.push({k:'field',x:fx,y:fy,w:fw,h:2,v:l.seed%10})}}i=j+1}}
    if(!this.keep)this.keep=this.blds[0]||null;
    // (a court before the hall's door; a way from each door to the streets, round what stands in it)
    if(this.keep){const [cw,ch]=M.court,d=this.keep.door,sq=this.square={x:d[0]-(cw>>1),y:d[1],w:cw,h:ch};for(let j=sq.y;j<sq.y+sq.h;j++)for(let i=sq.x;i<sq.x+sq.w;i++)if(at(i,j)===S_GROUND&&inside(i,j))set(i,j,S_PATH)}
    else this.square={x:S>>1,y:S>>1,w:1,h:1};
    // (a market's square, the holding's heart on the map (world/lots.js heartBox): cobbled, inside its walls where it has them)
    const hb=heartBox(t);if(hb&&hb.k==='market'){const [hx,hy]=here(hb.x,hb.y);for(let j=hy;j<hy+2*hb.h;j++)for(let i=hx;i<hx+2*hb.w;i++)if(at(i,j)===S_GROUND&&(!this.wall||inside(i,j)))set(i,j,S_PATH)}
    const carve=(x,y)=>{if(at(x,y)!==S_GROUND&&at(x,y)!==S_PATH)return false;const prev=new Int32Array(S*S).fill(-1),q=[y*S+x];prev[y*S+x]=y*S+x;let hit=-1;
      for(let h=0;h<q.length&&hit<0;h++){const i=q[h],px=i%S,py=(i/S)|0;if(i!==y*S+x&&at(px,py)===S_PATH){hit=i;break}
        for(const [ax,ay] of [[0,1],[1,0],[-1,0],[0,-1]]){const nx=px+ax,ny=py+ay,j=ny*S+nx,v=at(nx,ny);if((v===S_GROUND||v===S_PATH)&&prev[j]<0){prev[j]=i;q.push(j)}}}
      if(hit<0)return false;for(let i=hit;i!==y*S+x;i=prev[i])set(i%S,(i/S)|0,S_PATH);set(x,y,S_PATH);return true};
    // (its door: the tile before its face as its lot faces (west, east; north: its picture hides it), else its front, else a side:
    // the first of them open)
    const open=(x,y)=>at(x,y)===S_GROUND||at(x,y)===S_PATH;
    for(const b of this.blds){if(b.k==='nook')continue;const yw=b.lot.yaw|0,W0=[b.x-1,b.y+b.h-1],E0=[b.x+b.w,b.y+b.h-1],S0=b.door,d=[yw===2?W0:yw===6?E0:S0,S0,W0,E0].find(q=>open(q[0],q[1]));if(d)b.door=d;b.way=carve(b.door[0],b.door[1])}
    // (its open ways: each tile of the map a road passes through its wall's turn by; where one stands inside it: the nearest open
    // tile within)
    for(const w of p.gaps){const x=2*(w%MW-p.ox)-dx,y=2*(Math.floor(w/MW)-p.oy)-dy,R=this.rim,ds=[['N',y-R.y0],['S',R.y1-y-1],['W',x-R.x0],['E',R.x1-x-1]].sort((a,d)=>a[1]-d[1]),side=ds[0][0];
      const q=[y*S+x],seen=new Set(q);let in0=null;for(let h=0;h<q.length&&h<400&&!in0;h++){const i=q[h],px=i%S,py=(i/S)|0;if(inside(px,py)&&(at(px,py)===S_GROUND||at(px,py)===S_PATH)){in0=[px,py];break}
        for(const [ax,ay] of [[0,1],[1,0],[-1,0],[0,-1]]){const j=(py+ay)*S+px+ax;if(px+ax>=0&&py+ay>=0&&px+ax<S&&py+ay<S&&!seen.has(j)&&at(px+ax,py+ay)!==S_SOLID&&at(px+ax,py+ay)!==S_WATER){seen.add(j);q.push(j)}}}
      if(in0)this.ways.push({side,a:side==='N'||side==='S'?x:y,x,y,w:2,h:2,open:true,at:in0})}
    this.gate=this.gates[0]||this.ways[0]||null;this.sides=[...new Set(this.doors.map(g=>g.side))];
    // (whoever has no building of his own: the house nearest where he likes to be, its door seen (no picture standing over it), each house once)
    {const tabs=t.T.tabs||[],g=this.gate,gp=g?[g.x+g.w/2,g.y+g.h/2]:[S/2,S/2],kp=this.keep?this.keep.door:[S/2,S/2],over=b=>this.blds.some(q=>q!==b&&b.door[0]>=q.x-1&&b.door[0]<=q.x+q.w&&b.door[1]<q.y&&b.door[1]>=q.y-q.up);
      for(const k of X.order){if(k==='temple'?!t.T.temple:!tabs.includes(X.has[k]))continue;if(this.blds.some(b=>b.k===k))continue;const [ax,ay]=M.lodge[k]==='gate'?gp:kp;
        const b=this.blds.filter(b=>b.k==='house'&&b.way&&!over(b)&&inside(b.door[0],b.door[1])).sort((a,d)=>Math.hypot(a.door[0]-ax,a.door[1]-ay)-Math.hypot(d.door[0]-ax,d.door[1]-ay))[0];if(b)b.k=k}}
    // (the woods: trees on the map's forest, clear of its ring, its streets and what stands)
    {const [wc,wk]=X.wood;for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const w=this.world(x,y);if(at(x,y)!==S_GROUND||w<0||tiles[w]!==T_FOREST||hsd(x,y,9)>=wc*1.9)continue;let ok=true;
      for(let j=-wk;j<=wk&&ok;j++)for(let i=-wk;i<=wk;i++){const v=at(x+i,y+j);if(x+i>=0&&y+j>=0&&x+i<S&&y+j<S&&(this.ring[(y+j)*S+x+i]||this.wardAt[(y+j)*S+x+i])||Math.abs(i)<2&&Math.abs(j)<2&&(v===S_PATH||v===S_SOLID||v===S_PIER)){ok=false;break}}
      if(ok){set(x,y,S_SOLID);this.deco.push({k:inside(x,y)?'tree':'wood',x,y,v:Math.floor(hsd(x,y,11)*10)})}}}
    // (which of its ways in lead to its hall within its walls, g.keep: over the ground an assault is fought on (inside its ring, no
    // water, no building); a quarter cut off by water has none (its road goes round outside), and no assault storms it by those)
    if(this.keep){const B=new Uint8Array(S*S);for(const b of this.blds)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)B[y*S+x]=1;
      const ok=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&inside(x,y)&&T[y*S+x]!==S_WATER&&!B[y*S+x]&&!this.ring[y*S+x]&&!this.wardAt[y*S+x],d=this.keep.door,q=[],seen=new Uint8Array(S*S);
      for(const [x,y] of [d,[d[0],d[1]+1]])if(ok(x,y)&&!seen[y*S+x]){seen[y*S+x]=1;q.push(y*S+x)}
      for(let h=0;h<q.length;h++){const i=q[h],x=i%S,y=(i/S)|0;for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]])if(ok(x+ax,y+ay)&&!seen[(y+ay)*S+x+ax]){seen[(y+ay)*S+x+ax]=1;q.push((y+ay)*S+x+ax)}}
      for(const g of this.doors){g.keep=false;for(let y=g.y-1;y<=g.y+g.h&&!g.keep;y++)for(let x=g.x-1;x<=g.x+g.w;x++)if(x>=0&&y>=0&&x<S&&y<S&&seen[y*S+x]){g.keep=true;break}}}
    // (lamps inside its gates)
    for(const g of this.gates){const wd=HoldingPlan.wide(g);for(const a of [g.a-1,g.a+wd]){const [x,y]=this.edge(g.side,a,M.lamp);if(at(x,y)===S_GROUND)this.deco.push({k:'lamp',x,y})}}
  }
  /* (coming in from the map at a point of it, px: within its walls: where you stand there (the nearest open tile); else by its way
     in nearest that point: {in: the gate or open way, null within; start: px}) */
  arrive(px,py){const S=this.S,[x,y]=this.from(px,py),open=(a,b)=>{const v=a<0||b<0||a>=S||b>=S?S_SOLID:this.tiles[b*S+a];return v===S_GROUND||v===S_PATH||v===S_PIER};
    if(this.inside(x,y)){for(let r=0;r<8;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&open(x+i,y+j)&&this.inside(x+i,y+j))return{in:null,start:{x:(x+i+.5)*TILE,y:(y+j+1)*TILE-3}}}
    const g=this.gateOn(this.gate.side,[x,y]);return{in:g,start:this.inAt(g)}}
  // (the map's tile under a tile of it, -1 off the map; its tile under a point of the map, px; the middle of a tile of it on the map, px)
  world(x,y){return this.plan.tile(x+this.dx,y+this.dy)}
  from(px,py){const p=this.plan,h=TILE/2;return[Math.floor(px/h)-2*p.ox-this.dx,Math.floor(py/h)-2*p.oy-this.dy]}
  out(x,y){const p=this.plan,h=TILE/2;return{x:(2*p.ox+x+this.dx+.5)*h,y:(2*p.oy+y+this.dy+.5)*h}}
  // (a tile of the map on it: its first tile [x, y]; its ring's tiles on it: [index])
  spot(w){const p=this.plan;return[2*(w%MW-p.ox)-this.dx,2*(Math.floor(w/MW)-p.oy)-this.dy]}
  under(w){const S=this.S,[x,y]=this.spot(w),o=[];for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(x+i>=0&&y+j>=0&&x+i<S&&y+j<S&&this.ring[(y+j)*S+x+i])o.push((y+j)*S+x+i);return o}
}
/* (a ward's own wall (world/mapplan.js WallLine) on its walked town's grid, L (MapLayout): what its pictures read (gfx/scenedraw.js
   DefenceArt: its ring, its whole width, its drums and gate, its pieces cut and named as the map's), moved by L's offset) */
class WardLayout{
  constructor(L,I){const S=L.S,N=S*S,dx=L.dx,dy=L.dy,P=I.S,here=j=>{const a=j%P-dx,b=(j-j%P)/P-dy;return a<0||b<0||a>=S||b>=S?-1:b*S+a},sh=g=>{const ns=g.side==='N'||g.side==='S';return{...g,x:g.x-dx,y:g.y-dy,a:g.a-(ns?dx:dy),line:g.line-(ns?dy:dx)}};
    Object.assign(this,{of:L,I,t:I.t,S,pre:I.pre,wall:I.wall,cul:I.cul,seed:I.seed,moat:null,ring:new Uint8Array(N),fore:new Uint8Array(N),host:new Int32Array(N).fill(-1),block:new Uint8Array(N),zone:new Uint8Array(N),
      rim:{x0:I.rim.x0-dx,y0:I.rim.y0-dy,x1:I.rim.x1-dx,y1:I.rim.y1-dy},towers:I.towers.map(q=>({...q,x:q.x-dx,y:q.y-dy})),gates:I.gates.map(sh),
      diags:I.diags.map(d=>({...d,x:d.x-dx,y:d.y-dy})),caps:I.caps.map(c=>({...c,x:c.x-dx,y:c.y-dy})),joins:I.joins.map(here).filter(i=>i>=0),inside:(x,y)=>I.inside(x+dx,y+dy)});
    for(let j=0;j<P*P;j++){const i=here(j);if(i<0)continue;this.ring[i]=I.ring[j];this.fore[i]=I.fore[j];this.block[i]=I.block[j];this.zone[i]=I.zone[j];if(I.host[j]>=0)this.host[i]=here(I.host[j])}
    Defences.cut(this);this.def=new Defences(this,this.wall,this.cul,I.def.rise)}
  wet(x,y){return this.of.wet(x,y)}
}
