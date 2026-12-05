'use strict';
/* ---------- a holding's defences (doc/FORTIFICATIONS_DESIGN.md; data/defences.js DEFENCES) ----------
   The pieces its plan cuts its wall into (scene/settlement.js SettlementLayout#pieces: stretches, towers, gates), each with its
   type: the one its holding's wall level gives (DEFENCES.base), built as its culture builds it (DEFENCE_STYLE, styled). A piece of its own type, its strength left and what is mounted on
   it come with the upgrades a piece at a time (the design's step 4); every reader asks here, so they change in one place. Kept on
   its plan (lay.def), which is made again when its walls change; never saved ---------- */
class Defences{
  static of(t){return SettlementLayout.of(t).def}
  // (a type's row as a culture builds it: its own say laid over the type's; key: the look's own name, the type's where it has none)
  static styled(cul,k,id){const own=(DEFENCE_STYLE[cul]||{})[k],st=own&&own[id],key=(st?cul+'.':'')+id,K=Defences.rows;if(!K.has(k+key))K.set(k+key,DEFENCES[k][id]?Object.assign({},DEFENCES[k][id],st,{key}):null);return K.get(k+key)}
  /* (a plan's defences cut into pieces (L: a holding's plan, scene/settlement.js SettlementLayout, or its walls on the map,
     world/mapplan.js MapPlan: its grid S a side, ring, towers, gates and rim, the ring's own rows and columns {x0, y0, x1, y1}): each tower; each gate; the ring between them in stretches (its
     tiles that join once the towers are taken out). pieces: [{name, k: 'wall' | 'tower' | 'gate', side, tiles, of: a tower's or a
     gate's own record, great: its one great tower}], towers first, then gates, then stretches; pieceAt: each tile's piece (its place in pieces; -1 none).
     Names, the same while its shape is: a tower t and its number clockwise from the north (t1), a gate g and its side (gS; a side's second on the map: gS1, gS2), a
     stretch its side and its place along it clockwise (N1, N2; a side's only one: N). A stretch's side: the row or column of its rim most
     of it lies on, else (a cut corner) its quarter) */
  static cut(L){const S=L.S,R=L.ring,B=L.rim,at=L.pieceAt=new Int16Array(S*S).fill(-1),P=L.pieces=[],mx=(B.x0+B.x1)/2,my=(B.y0+B.y1)/2,O=['N','NE','E','SE','S','SW','W','NW'];
    const ang=(x,y)=>(Math.atan2(x-mx,my-y)+2*Math.PI)%(2*Math.PI),add=p=>{for(const i of p.tiles)at[i]=P.length;P.push(p)};
    [...L.towers].sort((a,b)=>ang(a.x,a.y)-ang(b.x,b.y)).forEach((q,n)=>add({name:'t'+(n+1),k:'tower',side:O[Math.round(ang(q.x,q.y)/(Math.PI/4))%8],tiles:[q.y*S+q.x],of:q,great:!!q.great}));
    for(const g of L.gates){const tiles=[],on=L.gates.filter(q=>q.side===g.side);for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)tiles.push(y*S+x);add({name:'g'+g.side+(on.length>1?on.indexOf(g)+1:''),k:'gate',side:g.side,tiles,of:g})}
    const seen=new Uint8Array(S*S),runs=[];
    for(let s=0;s<S*S;s++){if(!R[s]||seen[s]||at[s]>=0)continue;const tiles=[s];seen[s]=1;
      for(let h=0;h<tiles.length;h++){const i=tiles[h],x=i%S;for(const j of [i-S,i+S,x>0?i-1:-1,x<S-1?i+1:-1])if(j>=0&&j<S*S&&R[j]&&!seen[j]&&at[j]<0){seen[j]=1;tiles.push(j)}}
      let n=0,e=0,so=0,w=0,cx=0,cy=0;for(const i of tiles){const x=i%S,y=(i/S)|0;cx+=x;cy+=y;if(y===B.y0)n++;if(y===B.y1)so++;if(x===B.x0)w++;if(x===B.x1)e++}cx/=tiles.length;cy/=tiles.length;
      const best=Math.max(n,e,so,w),side=best*2>=tiles.length?(best===n?'N':best===e?'E':best===so?'S':'W'):(cy<my?'N':'S')+(cx<mx?'W':'E');
      // (its place along its side: its middle's turn from the side's own way, clockwise)
      runs.push({k:'wall',side,tiles,turn:(ang(cx,cy)-O.indexOf(side)*Math.PI/4+3*Math.PI)%(2*Math.PI)})}
    for(const side of O){const on=runs.filter(r=>r.side===side).sort((a,b)=>a.turn-b.turn);on.forEach((r,n)=>add({name:side+(on.length>1?n+1:''),k:'wall',side,tiles:r.tiles}))}}
  constructor(lay,wall,cul){this.lay=lay;this.wall=wall;this.cul=cul||'vale'}
  get pieces(){return this.lay.pieces}
  piece(name){return this.lay.pieces.find(p=>p.name===name)||null}
  // (the piece standing on a tile of the plan; null: none)
  at(x,y){const L=this.lay,i=x<0||y<0||x>=L.S||y>=L.S?-1:L.pieceAt[y*L.S+x];return i<0?null:L.pieces[i]}
  // (a piece's type, and its row of the table; null: its wall level has none of that kind)
  type(p){return DEFENCES.base[p.great?'great':p.k][this.wall]}
  row(p){return Defences.styled(this.cul,p.k,this.type(p))}
  // (the wall a piece stands in: a stretch's own row; a tower's or a gate's, the stretches' it joins: all its wall level's till one differs)
  wallRow(p){return p.k==='wall'?this.row(p):Defences.styled(this.cul,'wall',DEFENCES.base.wall[this.wall])}
}
Defences.rows=new Map();
