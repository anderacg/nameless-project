'use strict';
/* ---------- a holding's defences (doc/FORTIFICATIONS_DESIGN.md; data/defences.js DEFENCES) ----------
   The pieces its plan cuts its wall into (world/mapplan.js MapPlan, cut by Defences.cut: stretches, towers, gates), each with its
   type: its own if it has one (its holding's def), else the one its holding's wall level gives (DEFENCES.base: a tower's by its
   place on the ring, a great road's gate's), built as its culture builds it (engine/defmodels.js PX.DEFENCE.styles, styled). Its
   strength left and what is mounted on it come with the upgrades; every reader asks here, so they change in one place. Kept on
   its plan (lay.def), which is made again when its walls change ---------- */
class Defences{
  // (a type's row as a culture builds it: its own say laid over the type's; key: the look's own name, the type's where it has none)
  static styled(cul,k,id){const own=(DEFENCE_STYLE[cul]||{})[k],st=own&&own[id],key=(st?cul+'.':'')+id,K=Defences.rows;if(!K.has(k+key))K.set(k+key,DEFENCES[k][id]?Object.assign({},DEFENCES[k][id],st,{key}):null);return K.get(k+key)}
  /* (a plan's defences cut into pieces (L: a holding's walls on the map,
     world/mapplan.js MapPlan: its grid S a side, ring, towers, gates and rim, the ring's own rows and columns {x0, y0, x1, y1}): each tower; each gate; the ring between them in stretches (its
     tiles that join once the towers are taken out). pieces: [{name, k: 'wall' | 'tower' | 'gate', side, tiles, of: a tower's or a
     gate's own record, great: its one great tower}], towers first, then gates, then stretches; pieceAt: each tile's piece (its place in pieces; -1 none).
     Names, the same while its shape is: a tower t and its number clockwise from the north (t1), a gate g and its side (gS; a side's second on the map: gS1, gS2), a
     stretch its side and its place along it clockwise (N1, N2; a side's only one: N). A stretch's side: the row or column of its rim most
     of it lies on, else (a cut corner) its quarter) */
  static cut(L){const S=L.S,R=L.ring,B=L.rim,at=L.pieceAt=new Int16Array(S*S).fill(-1),P=L.pieces=[],pre=L.pre||'',mx=(B.x0+B.x1)/2,my=(B.y0+B.y1)/2,O=['N','NE','E','SE','S','SW','W','NW'];
    const ang=(x,y)=>(Math.atan2(x-mx,my-y)+2*Math.PI)%(2*Math.PI),add=p=>{for(const i of p.tiles)at[i]=P.length;P.push(p)};
    // (a tower's place: beside a great road's gate, a gate's own, a wall's end at an open way, where the wall turns, else along a stretch;
    // a drum, where an inner ward's own wall turns or meets its curtain (world/mapplan.js WallLine): a corner's. pre: an inner
    // ward's pieces are named after i (it1, igS, iE))
    const on=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&(!!R[y*S+x]||L.gates.some(g=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h)),place=q=>q.gate?(q.road?'road':'gate'):q.end?'end':q.drum?'corner':(on(q.x-1,q.y)||on(q.x+1,q.y))&&(on(q.x,q.y-1)||on(q.x,q.y+1))?'corner':'mid';
    [...L.towers].sort((a,b)=>ang(a.x,a.y)-ang(b.x,b.y)).forEach((q,n)=>add({name:pre+'t'+(n+1),k:'tower',side:O[Math.round(ang(q.x,q.y)/(Math.PI/4))%8],tiles:[q.y*S+q.x],of:q,great:!!q.great,place:place(q)}));
    for(const g of L.gates){const tiles=[],on=L.gates.filter(q=>q.side===g.side);for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)tiles.push(y*S+x);add({name:pre+'g'+g.side+(on.length>1?on.indexOf(g)+1:''),k:'gate',side:g.side,tiles,of:g})}
    const seen=new Uint8Array(S*S),runs=[];
    for(let s=0;s<S*S;s++){if(!R[s]||seen[s]||at[s]>=0)continue;const tiles=[s];seen[s]=1;
      for(let h=0;h<tiles.length;h++){const i=tiles[h],x=i%S;for(const j of [i-S,i+S,x>0?i-1:-1,x<S-1?i+1:-1])if(j>=0&&j<S*S&&R[j]&&!seen[j]&&at[j]<0){seen[j]=1;tiles.push(j)}}
      let n=0,e=0,so=0,w=0,cx=0,cy=0;for(const i of tiles){const x=i%S,y=(i/S)|0;cx+=x;cy+=y;if(y===B.y0)n++;if(y===B.y1)so++;if(x===B.x0)w++;if(x===B.x1)e++}cx/=tiles.length;cy/=tiles.length;
      const best=Math.max(n,e,so,w),side=best*2>=tiles.length?(best===n?'N':best===e?'E':best===so?'S':'W'):(cy<my?'N':'S')+(cx<mx?'W':'E');
      // (its place along its side: its middle's turn from the side's own way, clockwise)
      runs.push({k:'wall',side,tiles,turn:(ang(cx,cy)-O.indexOf(side)*Math.PI/4+3*Math.PI)%(2*Math.PI)})}
    for(const side of O){const on=runs.filter(r=>r.side===side).sort((a,b)=>a.turn-b.turn);on.forEach((r,n)=>add({name:pre+side+(on.length>1?n+1:''),k:'wall',side,tiles:r.tiles}))}}
  // (a gate's tower south of an east or west gate: no tower is drawn there, the wall's end stands over the gate's way
  // (gfx/defenceart.js DefenceArt), so no one stands on a tower's top there (battle/ringworks.js))
  static gateEnd(L,q){return !!q.gate&&L.gates.some(g=>(g.side==='W'||g.side==='E')&&q.y===g.y+g.h&&q.x>=g.x&&q.x<g.x+g.w)}
  // (rise: its wall drawn this much higher than its rows say, an inner ward's over its curtain (CASTLE_PLANS.inner.rise), its towers
  // and gates with it as they stand on its walk)
  // kit: its line's kit (DEFENCES.kits: outer, a concentric castle's curtain; bank, a hillfort's), where its wall is stone or better
  // (any wall, a kit marked any); none: base's (kitKey its name).
  // only: the half tiles of its grid the kit is for (an outer town's curtain: its outer town's stretch, world/cityplan.js CityPlan#suburb);
  // none: all. A piece takes it where most of its tiles are such (kitOf); a row asked with no piece (the ring's: {k:'wall'}) is
  // its town wall's
  constructor(lay,wall,cul,rise,kit,only){this.lay=lay;this.wall=wall;this.cul=cul||'vale';this.rise=rise|0;const K=kit&&DEFENCES.kits[kit];this.kit=K&&(wall>=2||K.any)?K:null;this.kitKey=this.kit?kit:null;this.only=this.kit&&only||null;this.look=Defences.look(this.cul,lay.t);this.kits=new WeakMap()}
  kitOf(p){const K=this.kit;if(!K||!this.only)return K;if(!p.tiles)return null;if(this.kits.has(p))return this.kits.get(p);const S=this.lay.S;let n=0;for(const i of p.tiles)if(this.only(i%S,(i-i%S)/S))n++;const o=2*n>p.tiles.length?K:null;this.kits.set(p,o);return o}
  // (its pieces of a type of their own: its holding's def, {a piece's name: its type}; saved with it (world/holding.js). ownKey:
  // for what is kept by its look)
  get own(){const t=this.lay.t;return t&&t.def||null}
  get ownKey(){const d=this.own;return d?Object.keys(d).sort().map(k=>k+':'+d[k]).join():''}
  get pieces(){return this.lay.pieces}
  piece(name){return this.lay.pieces.find(p=>p.name===name)||null}
  // (the piece standing on a tile of the plan; null: none)
  at(x,y){const L=this.lay,i=x<0||y<0||x>=L.S||y>=L.S?-1:L.pieceAt[y*L.S+x];return i<0?null:L.pieces[i]}
  // (a piece's type, and its row of the table; null: its wall level has none of that kind. Its own first (def), then the one its
  // wall level gives: a tower's by its place on the ring, a great road's gate's)
  type(p){const B=DEFENCES.base,w=this.wall,d=this.own,own=d&&d[p.name],K=this.kitOf(p);if(own&&DEFENCES[p.k][own])return own;
    if(K)return p.k==='tower'?K.tower:p.k==='gate'?p.of.postern&&K.postern||p.of.road&&K.road||K.gate:K.wall;
    return p.k==='tower'?(p.great?B.great:B.at[p.place]||B.tower)[w]:p.k==='gate'?p.of.postern&&B.postern[w]||p.of.road&&B.road[w]||B.gate[w]:B.wall[w]}
  /* (its holding's style (the owner, 2026-12-26: "Re design wall styles a variations"; engine/defmodels.js PX.DEFENCE.looks): one of each of its
     culture's lists by its place, {stone, timber: what is laid over a wall's row, towers: over its towers'}; null: a wall of no holding's) */
  static look(cul,t){const L=PX.DEFENCE.looks[cul];if(!L||!t||t.tx==null)return null;const K=Defences.looks,key=cul+t.tx+','+t.ty;if(K.has(key))return K.get(key);
    const pick=(a,n)=>a[Math.floor(hash(t.tx,t.ty,DEFENCES.look+n)*a.length)],of=(q,n)=>{const o={};['face','merlon','course','butt'].forEach((k,i)=>{const v=q[k]&&pick(q[k],n+i);if(v)o[k]=v});return o},l={stone:of(L.stone,0),timber:of(L.timber,4),towers:pick(L.towers,8)};
    K.set(key,l);return l}
  dress(k,r){const L=this.look;if(!L||!r)return r;const o=k==='tower'?L.towers&&L.towers[r.id]:k!=='wall'||!r.z||r.mat==='soil'?null:r.mat==='stakes'?L.timber:L.stone;if(!o)return r;
    const key=r.key+'~'+Object.values(o).map(v=>v&&v.join?v.join('.'):v).join('.'),K=Defences.rows;if(!K.has(k+key))K.set(k+key,Object.assign({},r,o,{key}));return K.get(k+key)}
  row(p){const r=this.dress(p.k,Defences.styled(this.cul,p.k,this.type(p)));return p.k==='wall'?this.up(r):r}
  // (the wall a piece stands in: a stretch's own row; a tower's or a gate's, the stretches' it joins: all its wall level's till one differs)
  wallRow(p){const K=this.kitOf(p);return p.k==='wall'?this.row(p):this.up(this.dress('wall',Defences.styled(this.cul,'wall',K?K.wall:DEFENCES.base.wall[this.wall])))}
  // (a wall's row risen by its rise, kept with the rest)
  up(r){const d=this.rise,K=Defences.rows;if(!d||!r||!r.z)return r;const key=r.key+'^'+d;if(!K.has('wall'+key))K.set('wall'+key,Object.assign({},r,{z:r.z+d,key}));return K.get('wall'+key)}
}
Defences.rows=new Map();Defences.looks=new Map();
