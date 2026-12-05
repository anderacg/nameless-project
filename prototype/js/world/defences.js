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
