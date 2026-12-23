'use strict';
/* ---------- where each man of an army rests in a holding (the owner, 2026-12-23: "Can you make unit rest according to its type,
   right now all units walk into the building including mount units"; doc/UNIT_REST_DESIGN.md) ----------
   Asked once as an army goes in (world/gatefile.js GateFile start): soldiers to the barracks, the nearest houses when its beds are
   full; a rider to the stable, out of the saddle there, and on foot to his bed; a lord, a companion, your hero to the hall (a paying
   guest to the tavern). His mount is led in at the stable's door; with no stable it is tied on open ground before the barracks;
   wolves and wargs are tied apart, and what fits no stable stands in the open (data/rest.js REST). Each man is given his legs,
   {x, y, end}: end 'door': in at it (nx, ny the way it looks), fading; 'down': he dismounts there; 'tied': a mount stands there.
   Each finds his own way there round the buildings (GateFile way) over the march's own ground (march.js MarchGround). A place no
   way leads to is passed over; with none left he goes to the hall's front, as all did before. Drawn only, nothing saved ---------- */
class Billets{
  constructor(o,t,men){this.o=o;this.t=t;this.kept=new Map();this.used=new Map();this.taken=new Set();this.houses=Math.ceil(men.length/REST.beds.houses)+REST.spare;
    const D=['barracks','tavern','houses','hall','stable'].flatMap(k=>this.doors(k));this.nav=new MarchGround(o,[...men,...D,gateGoal(t)]);this.reach=this.nav.reachable(men[0])}
  // (what kind of man he is here; what he rides, or is, a beast of the army's own: '' for a man on foot)
  kind(u){const o=this.o;return o.mapKind==='refugee'?'folk':u.type==='hero'||o===P&&u.character?stayFree(this.t)?'lead':'guest':u.character||u.row==='leader'?'lead':'foot'}
  mount(u){return ST[u.type]?.beast?u.type:marchLook(u,this.o).mount||''}
  // (the lots of a place: the barracks, the stable, the tavern, the hall, or the houses no shop is kept in, the nearest the hall first,
  // as many as its men may need: a house's door never seen before has its model made to be found)
  lots(k){const t=this.t,H=HoldSpots;if(k==='hall')return[lotCentre(t)];if(k==='barracks')return[H.barracks(t)];if(k==='stable')return[H.stable(t)];if(k==='tavern')return[H.housed(t).includes('tavern')?H.lotOf(t,'tavern'):null];
    const S=new Set([H.barracks(t),H.stable(t),...H.housed(t).map(s=>H.lotOf(t,s))]);return H.near(t).filter(l=>!S.has(l)).slice(0,this.houses)}
  // (their doors: where one stands before each, world/lotdoors.js)
  doors(k){let D=this.kept.get(k);if(!D)this.kept.set(k,D=this.lots(k).filter(l=>l&&l.st==='built').map(l=>LotDoors.at(this.t,l)).filter(Boolean));return D}
  // (a way leads to p, a place on the march's ground)
  ok(p){const g=this.nav.grid,i=routeIx(g,p.x-this.nav.x,p.y-this.nav.y);return this.nav.contains(p)&&!!this.reach[i]}
  static leg(d,end){return{x:d.x,y:d.y,nx:d.nx,ny:d.ny,end}}
  // his bed's door: the first of his kind's places with a bed left; none, the hall's front
  bed(u){for(const k of REST.men[this.kind(u)])for(const d of this.doors(k)){const n=this.used.get(d)||0;if(n>=(REST.beds[k]||Infinity)||!this.ok(d))continue;this.used.set(d,n+1);return Billets.leg(d,'door')}
    return{...gateGoal(this.t),nx:0,ny:1,end:'door'}}
  /* where mount kind m is left, {x, y, home}: a place of its own in a row before the stable (home: the stable's door it is led in
     at after; null: it stays tied there, no stable here: on clear ground, no tree nor road, where the row has it), its kind's row
     to one side (REST.side), side by side, their heads to the building */
  tie(m){const X=REST,w=X.mounts[m]||'wild',S=this.doors('stable').find(d=>this.ok(d)),d=S||this.doors('barracks').find(d=>this.ok(d))||{...gateGoal(this.t),nx:0,ny:1},home=w==='stable'&&S?Billets.leg(S,'door'):null;let q=null;
    for(let i=0,n=this.used.get(w)||0;i<X.look&&!q;i++,n++){const c=(n%5+1>>1)*(n%2?1:-1),a=(w==='pack'?X.side:w==='wild'?-X.side:0)+c*X.row,b=X.off+Math.floor(n/5)*X.deep,p={x:d.x+d.nx*b-d.ny*a,y:d.y+d.ny*b+d.nx*a};this.used.set(w,n+1);
      if(home||i===X.look-1||this.ok(p)&&CampSite.tentOk(p.x,p.y))q=this.nav.snap(p,this.reach,this.taken)}
    return q&&{x:q.x,y:q.y,nx:d.nx,ny:d.ny,home}}
  // his legs
  legs(u){const m=this.mount(u),q=m&&this.tie(m);if(ST[u.type]?.beast)return[q?{...q,end:'tied'}:this.bed(u)];const b=this.bed(u);return q?[{...q,end:'down'},b]:[b]}
}
