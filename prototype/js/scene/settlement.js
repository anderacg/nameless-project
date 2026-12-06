'use strict';
/* ---------- a holding's own map (data/scenes.js SETTLEMENT; doc/SETTLEMENT_DESIGN.md; the owner, 2026-12-05) ----------
   One plan for a holding, the same each visit (its seed), walked in peace (scene/town.js genTown) and fought over in its siege
   (battle/siegeworks.js): a square of S tiles a side: its core (SETTLEMENT.size, the ring a tile in from the core's edge) and the
   country round it (o tiles more on every side, SETTLEMENT.land: open ground, woods, the roads on from its gates). Its ring: walls
   with their corners cut (a palisade, stone, great walls: wallOf), else a fence. A gate on each side a road of the world leaves it by (SettlementLayout.sides: at most
   SETTLEMENT.gates, none: one to the south), a street from each to the market square at its middle. Its keep or hall against a side
   with no gate, a court before it and a street on to the square. Its places (the barracks and stable by the main gate, the tavern,
   smithy and temple by the square: those its kind has), then its houses, each with a way from its door to the streets; a rural
   holding's fields; a port's sea along the east and its pier. Each building {k, type (its model), x, y, w, h (its footprint, tiles),
   n (its picture, px), up (the rows its picture stands over its footprint), door}. Never saved: made again from the holding.
   rot(side): the same plan turned so that side faces west, as the siege's field has the wall it storms ---------- */
/* ---------- what a holding's map and its siege read off its plan, whichever made it: SettlementLayout (laid out afresh from its
   seed) or scene/maplayout.js MapLayout (its walls and buildings as the world's map has them) ----------
   A square of S tiles a side: tiles (scene.js S_GROUND...), ring, inside(x, y), rim (its ring's box), gates [{side, a, x, y, w, h}],
   towers, blds, deco, def (its pieces: world/defences.js) ---------- */
class HoldingPlan{
  // (a gate's width along its wall, tiles)
  static wide(g){return g.side==='N'||g.side==='S'?g.w:g.h}
  // (a tile a along a side, d tiles in from its rim: 1 its ring, 2 the first inside it; less than 1 out in the country)
  edge(s,a,d){const R=this.rim;return s==='N'?[a,R.y0+d-1]:s==='S'?[a,R.y1-d+1]:s==='W'?[R.x0+d-1,a]:[R.x1-d+1,a]}
  // (its defences cut into pieces: world/defences.js Defences.cut)
  cutPieces(){Defences.cut(this)}
  // (its ways in: its gates, and its open ways if it has those)
  get doors(){return this.ways?[...this.gates,...this.ways]:this.gates}
  // (the gate on a side, else the one nearest it round the ring, else the main one; at: a tile: the way in nearest it, whichever
  // side; ok(g): only of those it passes, if any does)
  gateOn(side,at,ok){const O='NESW',d=s=>{const a=Math.abs(O.indexOf(s)-O.indexOf(side));return Math.min(a,4-a)},all=ok&&this.doors.some(ok)?this.doors.filter(ok):this.doors;
    return (at?[...all].sort((a,b)=>Math.hypot(a.x+a.w/2-at[0],a.y+a.h/2-at[1])-Math.hypot(b.x+b.w/2-at[0],b.y+b.h/2-at[1])):[...all].sort((a,b)=>d(a.side)-d(b.side)))[0]||this.gate}
  // (how far in from a gate one stands clear of its wall: a south wall's picture stands over the rows behind it)
  clear(side){return 2+(side==='S'&&this.wall>0?SETTLEMENT.deep:0)}
  // (where one stands just inside a gate, px; an open way: at its own tile inside, g.at)
  inAt(g){if(g.at)return{x:(g.at[0]+.5)*TILE,y:(g.at[1]+1)*TILE-3};const [x,y]=this.edge(g.side,g.a+HoldingPlan.wide(g)/2,this.clear(g.side));return{x:(g.side==='N'||g.side==='S'?x:x+.5)*TILE,y:(g.side==='N'||g.side==='S'?y+1:y+.5)*TILE-(g.side==='S'?3:0)}}
  /* (the plan turned so that side faces west: {S, gate: its gate's first row, g: the gate, rect(b): a footprint's tiles turned, pt(x, y),
     inv}; W as it stands, S a quarter turn, E a half, N three quarters. side: a side (its gate, else the main one), or a gate) */
  rot(side){const S=this.S,g=typeof side==='string'?this.gates.find(q=>q.side===side)||this.gate:side;if(typeof side!=='string')side=g.side;
    const f=side==='S'?(x,y)=>[S-1-y,x]:side==='E'?(x,y)=>[S-1-x,S-1-y]:side==='N'?(x,y)=>[y,S-1-x]:(x,y)=>[x,y];
    const inv=side==='S'?(x,y)=>[y,S-1-x]:side==='E'?(x,y)=>[S-1-x,S-1-y]:side==='N'?(x,y)=>[S-1-y,x]:(x,y)=>[x,y];// (a turned tile's own place)
    const rect=b=>{const [ax,ay]=f(b.x,b.y),[bx,by]=f(b.x+b.w-1,b.y+b.h-1);return{x:Math.min(ax,bx),y:Math.min(ay,by),w:Math.abs(bx-ax)+1,h:Math.abs(by-ay)+1}};
    return{S,side:g.side,g,pt:f,inv,rect,gate:rect(g).y}}
}
class SettlementLayout extends HoldingPlan{
  /* (the sides its roads leave by, the great roads' first: each road of the world within reach[0] tiles of its tile, followed out
     both ways to reach[1] tiles off; none, or no world: the south) */
  static sides(t){const X=SETTLEMENT,[r0,r1]=X.reach,got=[];
    if(typeof WM!=='undefined'&&WM&&WM.roads&&t.tx!=null){const d=i=>Math.hypot(i%MW-t.tx,Math.floor(i/MW)-t.ty);
      for(const rd of WM.roads){if(rd.est||!rd.path||!rd.path.length)continue;const P=rd.path;let k=-1,bd=r0+.5;P.forEach((i,j)=>{const v=d(i);if(v<bd){bd=v;k=j}});if(k<0)continue;
        for(const s of [-1,1]){let j=k;while(j+s>=0&&j+s<P.length&&d(P[j])<r1)j+=s;if(d(P[j])<=r0)continue;const dx=P[j]%MW-t.tx,dy=Math.floor(P[j]/MW)-t.ty;
          got.push({side:Math.abs(dx)>=Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N'),great:rd.kind==='road'})}}}
    const port=t.style==='port',rank=s=>(got.some(g=>g.side===s&&g.great)?0:4)+X.sides.indexOf(s);
    const out=[...new Set(got.map(g=>g.side))].filter(s=>!(port&&s==='E')).sort((a,b)=>rank(a)-rank(b)).slice(0,X.gates),free=X.keep.filter(s=>!(port&&s==='E'));
    // (a side kept for its keep: the last of them to have a gate gives it up)
    if(free.every(s=>out.includes(s)))out.splice(out.lastIndexOf([...out].reverse().find(s=>free.includes(s))),1);return out.length?out:['S']}
  // (its plan, kept while nothing it is made from changes: its kind, walls, people's houses and roads)
  static of(t){if(typeof MapLayout!=='undefined'&&MapLayout.on(t))return MapLayout.of(t);const sides=SettlementLayout.sides(t),key=[t.seed,t.kind,wallOf(t),SettlementLayout.houses(t),sides.join('')].join('|'),c=SettlementLayout.kept.get(t);
    if(c&&c.key===key)return c.lay;const lay=new SettlementLayout(t,sides);SettlementLayout.kept.set(t,{key,lay});return lay}
  static houses(t){const H=SETTLEMENT.houses,[a,b]=H.n[t.kind]||H.n.village;return clamp(Math.round((t.pop||100)/H.per),a,b)}
  // (a model's footprint and picture: {type, n, w, h, up}; a model the builders lack: a cottage)
  static model(type,k){const X=SETTLEMENT,MS=typeof PX!=='undefined'&&PX.MODEL_SIZES&&PX.MODEL_SIZES.types||{},m=MS[type]?type:'cottage',n=(MS[m]?MS[m].cell:32)*k,w=Math.max(2,Math.round(n*X.foot[0]/TILE)),h=Math.max(2,Math.round(n*X.foot[1]/TILE));
    return{type:m,n,w,h,up:Math.max(0,Math.ceil(n/TILE)-h)}}
  constructor(t,sides){super();const X=SETTLEMENT,o=X.land|0,cul=typeof holdingCulture==='function'?holdingCulture(t):'vale',trace=Trace.of(t,cul),TR=TRACES[trace],ST=STREETS[Trace.streets(trace)],core=Trace.core(t,trace),S=core+2*o,lo=2+o,hi=S-1-lo,R=seeded(t.seed*977+5),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
    Object.assign(this,{t,S,o,core,lo,hi,kind:t.kind,seed:t.seed,wall:wallOf(t),sides,port:t.style==='port',cul,trace,dirt:!!ST.dirt,tiles:new Uint8Array(S*S),ring:new Uint8Array(S*S),blds:[],deco:[],gates:[],towers:[],pier:null});
    const T=this.tiles,c=this.cut=this.wall>0&&TR.corners?X.cut[t.kind]||0:0,set=(x,y,v)=>{if(x>=0&&y>=0&&x<S&&y<S)T[y*S+x]=v},at=(x,y)=>x<0||y<0||x>=S||y>=S?S_SOLID:T[y*S+x];
    const fill=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,v)},m=hi;
    // (inside its ring: two tiles in from the core's edge, in its trace's shape (scene/trace.js TRACES: the corners cut, a yard, round);
    // the ring: what touches the inside from outside it; the rest the country round it, open)
    const shape=TR.make({x0:lo,y0:lo,x1:m,y1:m,c}),inside=shape.inside;this.inside=inside;this.rim={x0:lo-1,y0:lo-1,x1:m+1,y1:m+1};
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(inside(x,y))continue;
      let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1;i++)if(inside(x+i,y+j)){near=true;break}if(near){this.ring[y*S+x]=1;T[y*S+x]=S_SOLID}else if(!o)T[y*S+x]=S_SOLID}
    // (a tile a along a side, d tiles in from the core's edge: 1 its ring, 2 the first inside it; less than 0 out in the country)
    const edge=(s,a,d)=>this.edge(s,a,d);
    // (the sea and a pier: the riverside of doc/FORTIFICATIONS_DESIGN.md §5)
    const east=this.east=this.port?m+1-X.port.sea:m+1;
    // (a port: no wall on the water: its ring ends at the shore, the sea on to the plan's edge)
    if(this.port)for(let y=0;y<S;y++)for(let x=east;x<S;x++){this.ring[y*S+x]=0;T[y*S+x]=S_WATER}
    // (the square, and the gates with a street from each, as its streets run: scene/trace.js STREETS)
    const [sw,sh]=X.square[t.kind]||X.square.village,cx=Math.round((lo+east)/2),cy=S>>1,sq=this.square={x:cx-(sw>>1),y:cy-(sh>>1),w:sw,h:sh};fill(sq.x,sq.y,sq.w,sq.h,S_PATH);
    const dot=(x,y)=>{for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(inside(x+i,y+j)&&at(x+i,y+j)!==S_WATER)set(x+i,y+j,S_PATH)};
    // (a street two tiles wide from (x, y) to the square's middle: along the first axis, then the other)
    const street=(x,y,horiz)=>ST.run(x,y,cx-1,cy-1,horiz,dot,X.bend[0]+hs(x,y,t.seed+5)*(X.bend[1]-X.bend[0]));
    // (where a gate may stand on a side: its first tile a, the ring straight from the tile before it to the one after it)
    const straight=(s,q)=>{const [x1,y1]=edge(s,q,1),[x2,y2]=edge(s,q,2),[x0,y0]=edge(s,q,0);return !!this.ring[y1*S+x1]&&inside(x2,y2)&&!this.ring[y0*S+x0]};
    const flat=s=>{let a0=-1,a1=-1;for(let a=1;a<S-X.gateW-1;a++){let ok=true;for(let q=a-1;q<=a+X.gateW&&ok;q++)ok=straight(s,q);if(ok){if(a0<0)a0=a;a1=a}}
      if(this.port&&(s==='N'||s==='S'))a1=Math.max(a0,Math.min(a1,east-4-X.gateW));/* (a port's: clear of the tower at the shore) */return[a0,a1]},mid=(S>>1)-1;
    for(const s of sides){const [f0,f1]=flat(s),a=clamp(mid+Math.round((R()-.5)*2*X.off*core),f0,f1),[x0,y0]=edge(s,a,0),[x1,y1]=edge(s,a+X.gateW-1,1);
      fill(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0)+1,Math.abs(y1-y0)+1,S_PATH);for(let i=0;i<X.gateW;i++){for(const d of [0,1]){const [x,y]=edge(s,a+i,d);this.ring[y*S+x]=0}for(let d=-o;d<0;d++){const [x,y]=edge(s,a+i,d);set(x,y,S_PATH)}}// (its road on to the edge)
      const [gx,gy]=edge(s,a,2);this.gates.push({side:s,a,x:Math.min(x0,x1),y:Math.min(y0,y1),w:s==='N'||s==='S'?X.gateW:2,h:s==='N'||s==='S'?2:X.gateW});
      street(s==='E'?gx-1:gx,s==='S'?gy-1:gy,s==='W'||s==='E');
      if(this.wall>0)for(const q of [a-1,a+X.gateW]){const [x,y]=edge(s,q,1);this.towers.push({x,y,gate:true})}}
    // (its keep's side: across from its main gate where its shape likes that (the hall across the back), else the first it likes with no gate)
    this.gate=this.gates[0];const free=s=>!sides.includes(s)&&!(this.port&&s==='E'),opp={N:'S',S:'N',E:'W',W:'E'}[sides[0]],ks=this.keepSide=TR.back&&X.keep.includes(opp)&&free(opp)?opp:X.keep.find(free)||'N';
    // (its towers: a port's wall ends in one at the shore; then its shape's)
    const shore=[];if(this.port){let y0=-1,y1=-1;for(let y=0;y<S;y++)if(this.ring[y*S+east-1]){if(y0<0)y0=y;y1=y}if(y0>=0)shore.push([east-1,y0],[east-1,y1])}
    if(this.wall>0)for(const [x,y,gap=2] of [...shore,...shape.towers])if(this.ring[y*S+x]&&!this.towers.some(q=>Math.abs(q.x-x)<gap&&Math.abs(q.y-y)<gap))this.towers.push({x,y});
    // (its one great tower, the owner's sheet, 2026-12-05: the tower nearest the northern corner by its keep (on its keep's own wall
    // first), so it hides no street)
    if(this.wall>0){const west=ks==='W'||ks==='N'&&hs(t.seed,3,7)<.5,gx=west?lo-1:Math.min(m+1,east-1),gy=lo-1,far=q=>ks==='N'?Math.abs(q.x-gx)+2*Math.abs(q.y-gy):2*Math.abs(q.x-gx)+Math.abs(q.y-gy);
      const q=this.towers.filter(q=>!q.gate).sort((a,b)=>far(a)-far(b))[0];if(q)q.great=true}
    this.cutPieces();this.def=new Defences(this,this.wall,cul);
    if(this.port){const [pw,ph]=X.port.pier,py=clamp(cy+ri(-3,3),lo+2+c,m-c-ph-2);fill(east,py,pw,ph,S_PIER);this.pier={x:east,y:py,w:pw,h:ph};for(let x=cx;x<east;x++)dot(x,py)}
    // (a way from a door to the streets, round what stands in it; false: none)
    const carve=(x,y)=>{const prev=new Int32Array(S*S).fill(-1),q=[y*S+x];prev[y*S+x]=y*S+x;let hit=-1;
      for(let h=0;h<q.length&&hit<0;h++){const i=q[h],px=i%S,py=(i/S)|0;if(i!==y*S+x&&at(px,py)===S_PATH){hit=i;break}
        for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){const nx=px+dx,ny=py+dy,j=ny*S+nx,v=at(nx,ny);if((v===S_GROUND||v===S_PATH)&&prev[j]<0){prev[j]=i;q.push(j)}}}
      if(hit<0)return false;for(let i=hit;i!==y*S+x;i=prev[i])set(i%S,(i/S)|0,S_PATH);set(x,y,S_PATH);return true};
    // (does a footprint fit: its tiles bare ground, nothing solid beside it (so its door's tile is open), and no picture standing over
    // another's door: a gap of the southern one's rise, three rows at most, between two with one above the other)
    const fits=(x,y,M)=>{for(let j=y-1;j<=y+M.h;j++)for(let i=x-1;i<=x+M.w;i++){const v=at(i,j),own=i>=x&&i<x+M.w&&j>=y&&j<y+M.h;if(own?v!==S_GROUND||!inside(i,j):v===S_SOLID||v===S_WATER)return false}
      for(let j=y+M.h+1;j<=y+M.h+X.deep;j++)for(let i=x-1;i<=x+M.w;i++)if(i>=0&&j<S&&i<S&&this.ring[j*S+i])return false;// (a wall south of it stands over the rows behind it)
      return !this.blds.some(b=>x<b.x+b.w+1&&b.x<x+M.w+1&&(b.y>=y+M.h?b.y-(y+M.h)<Math.min(b.up,3):y>=b.y+b.h?y-(b.y+b.h)<Math.min(M.up,3):true))};
    const put=(k,M,x,y)=>{fill(x,y,M.w,M.h,S_SOLID);const door=[x+(M.w>>1),y+M.h];if(!carve(door[0],door[1])){fill(x,y,M.w,M.h,S_GROUND);return null}const b={k,...M,x,y,door,v:ri(0,9)};this.blds.push(b);return b};
    // (its keep or hall: against the first side it likes that has no gate, a court before its door)
    {const yard=this.yard=TR.back&&this.wall>0,own=yard&&typeof PX!=='undefined'&&PX.MODEL_LOOK&&(PX.MODEL_LOOK[cul]||{}).hall,MS=own&&PX.MODEL_SIZES.types[own];
      // (a yard's: its culture's own hall, as wide as SETTLEMENT.yard.hall of the yard)
      const M=MS?SettlementLayout.model(own,Math.max(1,Math.round(X.yard.hall*(m-lo+1)*TILE/MS.cell))):SettlementLayout.model(X.hall[t.kind]||'keep',X.big.includes(t.kind)?X.kc:X.k);let b=null;
      const want=ks==='N'?[cx-(M.w>>1),lo+c+Math.min(M.up,3)]:ks==='W'?[lo+1+c,cy-M.h-3]:[east-M.w-2-c,cy-M.h-3];
      for(let r=0;r<10&&!b;r++)for(const [dx,dy] of [[0,0],[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]]){const x=want[0]+dx*r,y=want[1]+dy*r;if(fits(x,y,M)){b=put('hall',M,x,y);if(b)break}}
      // (none of those: the nearest place it fits at all)
      if(!b){const all=[];for(let y=lo;y<=m-M.h;y++)for(let x=lo;x<=m-M.w+1;x++)all.push([Math.hypot(x-want[0],y-want[1]),x,y]);all.sort((p,q)=>p[0]-q[0]);for(const [,x,y] of all)if(fits(x,y,M)&&(b=put('hall',M,x,y)))break}
      if(b){b.hall=true;this.keep=b;for(let j=b.y+b.h;j<b.y+b.h+2;j++)for(let i=b.x-1;i<=b.x+b.w;i++)if(at(i,j)!==S_WATER)set(i,j,inside(i,j)?S_PATH:S_SOLID);street(b.door[0]-1,b.y+b.h+1,false)}}
    // (a place where it likes to stand: the best of many tries that fits)
    const place=(k,M,near)=>{let best=null,bs=1e9;const g=this.gate,[gx,gy]=edge(g.side,g.a,2);
      for(let n=0;n<300;n++){const x=ri(lo,m-M.w+1),y=ri(lo,m-M.h);if(!fits(x,y,M))continue;const mx=x+M.w/2,my=y+M.h/2;
        const sc=near==='gate'?Math.hypot(mx-gx,my-gy):near==='square'?Math.hypot(mx-cx,my-cy):near==='edge'?-Math.max(Math.abs(mx-S/2),Math.abs(my-S/2))+R()*4:R()*10;if(sc<bs){bs=sc;best=[x,y]}}
      return best?put(k,M,best[0],best[1]):null};
    const tabs=t.T&&t.T.tabs||[];
    // (stalls along the top of the square, clear of the street down its middle, and a well in it: before its places, so no door opens on one)
    if(tabs.includes('trade')){const n=clamp(sq.w/3|0,1,4);for(let i=0;i<n;i++){const x=sq.x+1+i*3,y=sq.y;if(x<=cx&&x+1>=cx-1)continue;set(x,y,S_SOLID);set(x+1,y,S_SOLID);this.deco.push({k:'stall',x,y,v:ri(0,9)})}}
    {const wx=cx-1+ri(0,1),wy=sq.y+sq.h-2;set(wx,wy,S_SOLID);this.deco.push({k:'well',x:wx,y:wy})}
    for(const k of X.order){if(k==='temple'?!(t.T&&t.T.temple):!tabs.includes(X.has[k]))continue;place(k,SettlementLayout.model(X.model[k],X.k),k==='barracks'||k==='stable'?'gate':'square')}
    for(let i=SettlementLayout.houses(t);i>0;i--)place('house',SettlementLayout.model(X.houses.models[ri(0,X.houses.models.length-1)],X.k),'any');
    // (a yard dressed as its culture's is, SETTLE_YARD: more of its own buildings, small things by its walls and buildings, fenced plots)
    const under=(x,y)=>this.blds.some(b=>x>=b.x-1&&x<=b.x+b.w&&y<b.y&&y>=b.y-b.up-1),Y=this.yard&&SETTLE_YARD[cul]||null;
    if(Y){for(const ty of Y.blds||[])place('yard',SettlementLayout.model(ty,X.k),'edge');
      for(const [type,n] of Y.objs||[])for(let i=0;i<n;i++){let best=null,bs=1e9;
        for(let k=0;k<80;k++){const x=ri(lo+1,m-1),y=ri(lo+1,m-1);if(at(x,y)!==S_GROUND||!inside(x,y)||under(x,y))continue;let free=0,by=9;
          for(let j=-2;j<=2;j++)for(let i2=-2;i2<=2;i2++){const v=at(x+i2,y+j),d=Math.max(Math.abs(i2),Math.abs(j));if(d===1&&v===S_GROUND)free++;if(v===S_SOLID&&d<by)by=d}
          if(free<5||by<2)continue;const sc=by+R()*2;if(sc<bs){bs=sc;best=[x,y]}}
        if(best){set(best[0],best[1],S_SOLID);this.deco.push({k:'obj',type,x:best[0],y:best[1],v:ri(0,9)})}}}
    // (a rural holding's fields at its edges, a yard's plots; trees in the gaps)
    const plots=Y&&Y.plots?Array.from({length:Y.plots},()=>[X.yard.plot[0],X.yard.plot[1],!!Y.flowers]):[];
    const lies=(x,y,w,h)=>{for(let j=y-1;j<=y+h;j++)for(let i2=x-1;i2<=x+w;i2++)if((inside(i2,j)?at(i2,j)!==S_GROUND:!this.ring[j*S+i2]||i2>=x&&i2<x+w&&j>=y&&j<y+h)||this.blds.some(b=>i2>=b.x&&i2<b.x+b.w&&j<b.y&&j>=b.y-b.up))return false;return true};
    for(const q of [...(t.T&&t.T.rural?Array(X.fields[0]).fill(null):[]),...plots]){let w=q?q[0]:X.fields[1]+ri(-1,1),h=q?q[1]:X.fields[2]+ri(0,1),best=null,bs=1e9;const fl=!!(q&&q[2]);
      for(let n=0;n<120;n++){const x=ri(lo,m-w+1),y=ri(lo,m-h+1);if(!lies(x,y,w,h))continue;const sc=-Math.max(Math.abs(x+w/2-S/2),Math.abs(y+h/2-S/2))+R()*3;if(sc<bs){bs=sc;best=[x,y]}}
      // (none of those tries: the outermost place it lies at all, a smaller one if it must be (a round plan has no corners for it))
      for(;!best&&w>=3&&h>=2;w--,h--){for(let y=lo;y<=m-h+1;y++)for(let x=lo;x<=m-w+1;x++){if(!lies(x,y,w,h))continue;const sc=-Math.max(Math.abs(x+w/2-S/2),Math.abs(y+h/2-S/2));if(sc<bs){bs=sc;best=[x,y]}}if(best)break}
      if(best){fill(best[0],best[1],w,h,S_SOLID);this.deco.push({k:'field',x:best[0],y:best[1],w,h,v:ri(0,9),fl})}}
    for(let n=0;n<core*1.2;n++){const x=ri(lo+1,m-1),y=ri(lo+1,m-1);if(at(x,y)!==S_GROUND||!inside(x,y))continue;let near=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(at(x+i,y+j)!==S_GROUND)near=true;
      if(near||under(x,y))continue;set(x,y,S_SOLID);this.deco.push({k:'tree',x,y,v:ri(0,9)})}
    // (the country round it: trees in groves, clear of its ring, its roads and the edge you leave by)
    if(o){const [wc,wk]=X.wood;for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){if(at(x,y)!==S_GROUND||inside(x,y)||R()>=wc*(hs(x>>2,y>>2,t.seed+9)<.45?1.9:.25))continue;let ok=true;
      for(let j=-wk;j<=wk&&ok;j++)for(let i=-wk;i<=wk;i++){const v=at(x+i,y+j);if(this.ring[(y+j)*S+x+i]||Math.abs(i)<2&&Math.abs(j)<2&&(v===S_PATH||v===S_SOLID)){ok=false;break}}
      if(ok){set(x,y,S_SOLID);this.deco.push({k:'wood',x,y,v:ri(0,9)})}}}
    // (lamps where the streets leave the square)
    for(const g of this.gates){const [x,y]=edge(g.side,g.a-1,4),[x2,y2]=edge(g.side,g.a+X.gateW,4);for(const [lx,ly] of [[x,y],[x2,y2]])if(at(lx,ly)===S_GROUND)this.deco.push({k:'lamp',x:lx,y:ly})}
  }
}
SettlementLayout.kept=new WeakMap();
/* ---------- the plan on its siege's field (battle/siegeworks.js SiegeWorks, o.plan; the owner, 2026-12-05: the assault fought on the
   holding's own walls and streets) ----------
   The plan's core (without the country round it: lay.core tiles, o in) turned so the gate stormed faces west (rot): the wall the
   works raise stands for its ring's two outer columns on that side, its column 2 the first cell behind the wall (field column c), its row 0 the field's row off (place). Behind the wall the
   field is the town: its streets, square and court, each building where it stands, the lord's standard in the keep's court; what
   is not inside its ring is rock (its other three sides' walls, the land beyond them, a port's sea). Its field's size its own
   (fieldKey: a FIELD_SIZES entry by kind, the approach before the wall and the plan behind it, slack px taller for the battle's
   bars). Its ring's box any rectangle, turned: S its rows along the wall, D its tiles deep behind it, (ax, ay) the turned plan's
   tile under its corner. from: where the attackers stand on the map, px (a plan read off the map, scene/maplayout.js): its way in
   nearest them is the one stormed; its towers on that wall stand where the map has them (towerRows), its buildings are the map's
   (houses: each one's lot), and what falls is noted by the map's own tiles (wallTiles, gateTiles: Scars). SETTLEMENT.siege false, or a holding with no walls: the wall across an open yard, as before ---------- */
class SiegePlan{
  static on(t){return SETTLEMENT.on&&SETTLEMENT.siege&&!!t&&t.seed!=null&&!!t.T&&!!SETTLEMENT.size[t.kind]&&wallOf(t)>0}
  /* (its field: the approach, the wall and the plan deep; as tall as its rows and the battle's bars) */
  fieldKey(){const X=SETTLEMENT,S=this.S,D=this.D,cs=TERRAIN.cs,key='town_'+this.t.kind+(S===X.size[this.t.kind]&&D===S?'':'_'+S+(D===S?'':'x'+D));if(!FIELD_SIZES[key])FIELD_SIZES[key]={n:'Its walls',w:(X.approach+SIEGE_WALL.thick+D-2)*cs,h:S*cs+X.slack,back:32,depth:320,band:0};return key}
  constructor(t,side,from){const lay=SettlementLayout.of(t),at=from&&lay.from?lay.from(from[0],from[1]):null,r=lay.rot(lay.gateOn(side||lay.gate.side,at,g=>g.keep!==false)),R=lay.rim,q=r.rect({x:R.x0,y:R.y0,w:R.x1-R.x0+1,h:R.y1-R.y0+1});
    Object.assign(this,{t,lay,r,S:q.h+2,D:q.w+2,ax:q.x-1,ay:q.y-1,gate:r.gate-q.y+1,gw:HoldingPlan.wide(r.g),side:r.side,c:0,off:0})}
  place(c,off){this.c=c;this.off=off;return this}
  // (the plan's tile under a field cell, [x, y]; null off the plan)
  at(col,row){const rx=col-this.c+2,ry=row-this.off;return rx<0||ry<0||rx>=this.D||ry>=this.S?null:this.r.inv(rx+this.ax,ry+this.ay)}
  inside(col,row){const p=this.at(col,row);return !!p&&this.lay.inside(p[0],p[1])}
  kind(col,row){const p=this.at(col,row);return p?this.lay.tiles[p[1]*this.lay.S+p[0]]:S_SOLID}
  ring(col,row){const p=this.at(col,row);return !!p&&!!this.lay.ring[p[1]*this.lay.S+p[0]]}
  // (a footprint of the plan on the field, px)
  box(b,cs){const q=this.r.rect(b);return{x:(q.x-this.ax-2+this.c)*cs,y:(q.y-this.ay+this.off)*cs,w:q.w*cs,h:q.h*cs}}
  // (its buildings as the siege's town has them: each one's footprint, model, picture and scale; the keep big)
  houses(cs){const MS=PX.MODEL_SIZES.types;return this.lay.blds.map(b=>({...this.box(b,cs),type:b.type,n:b.n,big:!!b.hall,k:b.lot?1:b.n/MS[b.type].cell,lot:b.lot||null}))}
  // (the first tile of its ring on a row of the field, from the wall stormed in: the wall itself, or a cut corner's or a turn's some
  // tiles behind it, which the works' straight wall stands for; -1: none there (water, an open way))
  first(row){const L=this.lay;for(let c=this.c-1;c<this.c-1+(this.D>>1);c++){const q=this.at(c,row);if(q&&L.ring[q[1]*L.S+q[0]])return q[1]*L.S+q[0]}return -1}
  // (the map's tiles of its wall along rows r0 to r1 of the field, and of the gate stormed: what an assault leaves there; a plan laid out afresh: none)
  wallTiles(r0,r1){const L=this.lay,o=[];if(!L.world)return o;for(let r=r0;r<=r1;r++){const i=this.first(r),w=i<0?-1:L.world(i%L.S,(i/L.S)|0);if(w>=0&&!o.includes(w))o.push(w)}return o}
  gateTiles(){const L=this.lay,g=this.r.g,o=[];if(!L.world)return o;for(let j=g.y;j<g.y+g.h;j++)for(let i=g.x;i<g.x+g.w;i++){const w=L.world(i,j);if(w>=0&&!o.includes(w))o.push(w)}return o}
  // (the field's row of a tile of its ring, if the works' wall stands for it there; -1: not)
  rowOf(i){const L=this.lay,row=this.r.pt(i%L.S,(i/L.S)|0)[1]-this.ay+this.off;return this.first(row)===i?row:-1}
  // (the field's rows of the map's tiles ws on the wall stormed)
  rowsOf(ws){const L=this.lay,o=new Set();if(!L.under)return o;for(const w of ws)for(const i of L.under(w)){const r=this.rowOf(i);if(r>=0)o.add(r)}return o}
  // (its towers on the wall stormed: the field's rows they stand on; null: a plan laid out afresh (the works space their own))
  towerRows(){const L=this.lay;if(!L.world)return null;return L.towers.map(q=>this.rowOf(q.y*L.S+q.x)).filter(r=>r>=0).sort((a,b)=>a-b)}
  // (the lord's standard: in the court before the keep's door, px)
  flagAt(cs){const b=this.lay.keep||this.lay.blds[0],q=this.box({x:b.door[0],y:b.door[1]+1,w:1,h:1},cs);return{x:q.x+cs/2,y:q.y+cs/2}}
  // (a deco of a kind on the field: [{x, y, w, h}], px)
  decos(k,cs){return this.lay.deco.filter(d=>d.k===k).map(d=>this.box({x:d.x,y:d.y,w:d.w||1,h:d.h||1},cs))}
}
/* ---------- what an assault leaves (the owner, 2026-12-05: damage stays; data/scenes.js SETTLEMENT.scar) ----------
   t.scar = {side, gate, holes, day, at, gw, hurt}: the side stormed, its gate broken, the stretches of its wall brought down (at most
   SETTLEMENT.scar.holes), the day of it; hurt: the map's tiles of the stretches battered and still standing (the three states
   of a piece, 2026-12-06: whole, battered, breached), on whatever side; on a plan read off the map (scene/maplayout.js) the map's own tiles of them too (at: the
   wall's, gw: the gate's), so the map, its streets and the next assault all show the same breach; noted as they fall (battle/siegeworks.js breach, collapse), saved with the holding
   (world/holding.js), mended scar.days days on (of: gone by then). Seen in its streets (gfx/scenedraw.js: the gate's doors gone,
   rubble where the wall was breached), told on its page (line), and felt by whoever storms that side again before it is mended:
   the gate at scar.gate of its strength, as many stretches by it at scar.wall of theirs (SiegeWorks#scarred) ---------- */
const Scars={
  of(t){const s=t&&t.scar;if(!s)return null;if(G.day-s.day>=SETTLEMENT.scar.days){delete t.scar;return null}return s},
  note(t,side,what,where){const old=Scars.of(t),s=old&&(old.side===side||what==='hurt')?old:(t.scar={side,gate:false,holes:0,day:G.day}),W=where&&where.length?where:null;s.day=G.day;
    if(what==='hurt'){if(W)s.hurt=[...new Set([...(s.hurt||[]),...W])]}
    else if(what==='gate'){s.gate=true;if(W)s.gw=W[0]}else if(s.holes<SETTLEMENT.scar.holes){s.holes++;if(W)s.at=[...new Set([...(s.at||[]),...W])]}},
  // (the gate an assault broke, on a plan: the one on the map's tile it was, s.gw (a plan read off the map), else its side's; null: none)
  gate(L,s){if(!s)return null;if(s.gw!=null&&L.spot){const [x,y]=L.spot(s.gw);return L.gates.find(g=>x+1>=g.x&&x<g.x+g.w&&y+1>=g.y&&y<g.y+g.h)||null}return L.gates.find(q=>q.side===s.side)||null},
  // (is gate g of plan L one an assault broke: the one noted, and any more broken in the fight being fought (s.gws: battle/ringworks.js RingWorks pic))
  down(L,s,g){return !!s&&!!s.gate&&(Scars.gate(L,s)===g||(s.gws||[]).some(w=>Scars.gate(L,{gw:w})===g))},
  // (its ring's tiles brought down, on a plan read off the map: those on the map's tiles noted, s.at; null: by its count, near its gate)
  holes(L,s){if(!s||!s.at||!L.under)return null;const o=new Set();for(const w of s.at)for(const i of L.under(w))if(!L.towers.some(q=>q.y*L.S+q.x===i))o.add(i);return o},
  // (its ring's tiles battered and still standing, on a plan read off the map; none on another)
  hurt(L,s){const o=new Set();if(s&&s.hurt&&L.under)for(const w of s.hurt)for(const i of L.under(w))o.add(i);return o},
  line(t){const s=Scars.of(t),bat=s&&s.hurt&&s.hurt.length;if(!s||!s.gate&&!s.holes&&!bat)return '';const n=SIDE_N[s.side];
    return cap1([s.gate&&'its '+n+' gate lies broken',s.holes&&'its '+n+' wall is breached'+(s.holes>1?' in '+s.holes+' places':''),!s.holes&&bat&&'its wall is battered'].filter(Boolean).join(' and '))+': mended by day '+(s.day+SETTLEMENT.scar.days)+'.'}
};
