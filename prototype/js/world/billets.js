'use strict';
/* ---------- where each man of an army rests in a holding (the owner, 2026-12-23: "Can you make unit rest according to its type,
   right now all units walk into the building including mount units"; doc/UNIT_REST_DESIGN.md) ----------
   Asked once as an army goes in or comes out (world/gatefile.js GateFile), or is found inside (world/quarters.js): soldiers to the barracks, the nearest houses when its beds are
   full; a rider to the stable, out of the saddle there, and on foot to his bed; a lord, a companion, your hero to the hall (a paying
   guest to the tavern). His mount is led into the stable's yard, or tied beside it; with no stable it is tied on open ground before the
   barracks; wolves and wargs are tied apart, and what fits no stable stands in the open (data/rest.js REST). Each man is given his legs,
   {x, y, end}: end 'door': in at it (nx, ny the way it looks), fading; 'down': he dismounts there; 'pass': on by it to the next; 'tied': a mount stands there.
   Each finds his own way there round the buildings (GateFile way) over the march's own ground (march.js MarchGround). A place no
   way leads to is passed over; with none left he goes to the hall's front, as all did before. Drawn only, nothing saved ---------- */
class Billets{
  constructor(o,t,men,from=men[0]){this.o=o;this.t=t;this.kept=new Map();this.used=new Map();this.taken=new Set();this.houses=Billets.houses(men.length);
    const D=['barracks','tavern','houses','hall','stable'].flatMap(k=>this.doors(k));this.nav=new MarchGround(o,[...men,...D,gateGoal(t)]);this.reach=this.nav.reachable(from);this.stood=Quarters.stood(t,o)}
  // (what kind of man he is here; what he rides, or is, a beast of the army's own: '' for a man on foot)
  kind(u){const o=this.o;return o.mapKind==='refugee'?'folk':u.type==='hero'||o===P&&u.character?stayFree(this.t)?'lead':'guest':u.character||u.row==='leader'?'lead':'foot'}
  static mountOf(u,o){return ST[u.type]?.beast?u.type:marchLook(u,o).mount||''}
  mount(u){return Billets.mountOf(u,this.o)}
  // (the lots of a place: the barracks, the stable, the tavern, the hall, or the houses no shop is kept in, the nearest the hall first,
  // as many as its men may need: a house's door never seen before has its model made to be found)
  static houses(n){return Math.ceil(n/REST.beds.houses)+REST.spare}
  static lots(t,k,n){const H=HoldSpots;if(k==='hall')return[lotCentre(t)];if(k==='barracks')return[H.barracks(t)];if(k==='stable')return[H.stable(t)];if(k==='tavern')return[H.housed(t).includes('tavern')?H.lotOf(t,'tavern'):null];
    const S=new Set([H.barracks(t),H.stable(t),...H.housed(t).map(s=>H.lotOf(t,s))]);return H.near(t).filter(l=>!S.has(l)).slice(0,n)}
  // (their doors: where one stands before each, world/lotdoors.js)
  doors(k){let D=this.kept.get(k);if(!D)this.kept.set(k,D=Billets.lots(this.t,k,this.houses).filter(l=>l&&l.st==='built').map(l=>LotDoors.at(this.t,l)).filter(Boolean));return D}
  /* (as you come within REST.ready px of a holding: one more of the doors its guests may be sent to made ready, as many houses as the
     largest army needs, so an army going in finds none to be made: a house's model first asked for its door takes a while) */
  static ready(){let t=null,b=REST.ready;for(const h of TOWNS){const d=Math.hypot(h.x-P.x,h.y-P.y);if(d<b){b=d;t=h}}if(!t)return;
    for(const k of ['barracks','stable','hall','tavern','houses'])for(const l of this.lots(t,k,this.houses(GATE_FILE.most)))if(l&&l.st==='built'&&l._drF!==lotFooting(t,l)){LotDoors.at(t,l);return}}
  // (a way leads to p, a place on the march's ground)
  ok(p){const g=this.nav.grid,i=routeIx(g,p.x-this.nav.x,p.y-this.nav.y);return this.nav.contains(p)&&!!this.reach[i]}
  static leg(d,end){return{x:d.x,y:d.y,nx:d.nx,ny:d.ny,end}}
  // his bed's door: the first of his kind's places with a bed left; none, the hall's front
  bed(u){for(const k of REST.men[this.kind(u)])for(const d of this.doors(k)){const n=this.used.get(d)||0;if(n>=(REST.beds[k]||Infinity)||!this.ok(d))continue;this.used.set(d,n+1);return Billets.leg(d,'door')}
    return{...gateGoal(this.t),nx:0,ny:1,end:'door'}}
  // (a place of its own in the row of kind w before door d, its middle a px along: clear(x, y): only on ground it says is fit; hard:
  // the last place tried, if none is; moved onto the march's ground (snap), it is still a row's step off the others)
  row(w,d,a,clear,hard){const X=REST;for(let i=0,n=clear?0:this.used.get(w)||0;i<X.look;i++,n++){const c=(n%5+1>>1)*(n%2?1:-1)*X.row+a,b=X.off+Math.floor(n/5)*X.deep,p={x:d.x+d.nx*b-d.ny*c,y:d.y+d.ny*b+d.nx*c};if(!clear)this.used.set(w,n+1);
      const last=!clear||hard&&i===X.look-1;if(!last&&!(this.ok(p)&&clear(p.x,p.y)&&this.free(p)))continue;const q=this.nav.snap(p,this.reach,this.taken);if(q&&(last||this.free(q,X.row-.1)))return{x:q.x,y:q.y,nx:d.nx,ny:d.ny}}
    return null}
  // (no mount stands within r px of p; one more of place k, 'yard' or 'line', has room in this holding; it stands at q)
  free(p,r=REST.row*.8){return !this.stood.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<r)}
  room(k){return this.stood.filter(q=>q.place===k).length<REST[k]}
  stand(q,place){this.stood.push(q={...q,end:'tied',place});return q}
  // (room for a horse at (x, y) where no tent would go up, between a town's houses: off the road's band, nothing standing there)
  static verge(x,y){const w=REST.row/2;return [-w,0,w].every(d=>(RoadBand.at(x+d,y)&63)<CAMP_SITE.road*63)&&!WorldArt.standing(x-w,y-w,x+w,y+1).some(e=>e.box[0]<=x+w&&e.box[2]>=x-w&&e.box[1]<=y+1&&e.box[3]>=y-w)}
  // (a place on the line for one led to stable door d: to either side of it, else before the barracks; on clear ground, else on a verge;
  // none left once none is found)
  line(d){if(this.full||!this.room('line'))return null;const a=REST.side*.6,b=this.doors('barracks').find(d=>this.ok(d));for(const clear of [(x,y)=>CampSite.tentOk(x,y),Billets.verge])for(const [e,x] of [[d,-a],[d,a],[b,0],[b,a]]){const q=e&&this.row('line',e,x,clear);if(q)return this.stand(q,'line')}
    this.full=true;return null}
  /* where mount kind m is left: {x, y, nx, ny: the way its row's building looks, its head to it; place: 'line', it stays there ('':
     no more room there); home: the legs it is led off by then: into the stable's yard, to the line beside it, or in at its door} */
  tie(m){const X=REST,w=X.mounts[m]||'wild',S=this.doors('stable').find(d=>this.ok(d)),d=S||this.doors('barracks').find(d=>this.ok(d))||{...gateGoal(this.t),nx:0,ny:1};
    if(w!=='stable'||!S){const a=w==='pack'?X.side:w==='wild'?-X.side:0,ok=(x,y)=>CampSite.tentOk(x,y);
      // (clear ground, else a verge, by the door, then to either side of it, then before the hall; none: on his spot a moment, not kept)
      for(const clear of [ok,Billets.verge])for(const e of [d,{...gateGoal(this.t),nx:0,ny:1}])for(const s of [0,X.side*.6,-X.side*.6]){const q=this.row(w,e,a+s,clear);if(q)return this.stand(q,this.room('line')?'line':'')}
      const q=this.row(w,d,a,ok,true);return q&&this.stand(q,'')}
    const q=this.row(w,d,0);if(!q)return null;const pen=this.room('yard')&&this.pens().find(p=>this.free(p,2)),l=!pen&&this.line(d);
    q.home=pen?[Billets.leg(S,'pass'),...pen.via?[{...pen.via,end:'pass'}]:[],{...this.stand(pen,'yard'),straight:true,gate:pen.via||{x:S.x,y:S.y}}]:l?[l]:[Billets.leg(S,'door')];return q}
  // (the stable's yard, as this view draws it: where a mount stands in it, via: the open ground it is led there over; none in 2D)
  pens(){const l=HoldSpots.stable(this.t);return footView()===3&&typeof Stable3D!=='undefined'&&l&&Lots3D.own(this.t,l)==='stable'?Shop3D.model('stable',l).pens(l):[]}
  // his legs
  legs(u){const m=this.mount(u),q=m&&this.tie(m);if(ST[u.type]?.beast)return q?q.home||[q]:[this.bed(u)];const b=this.bed(u);return q?[{...q,end:'down'},b]:[b]}
  // where he comes out: mounted, from his mount's place; else his bed's door
  from(u){const L=this.legs(u),q=L[0];return q.end==='down'?(q.home||[q]).at(-1):L.at(-1)}
}
