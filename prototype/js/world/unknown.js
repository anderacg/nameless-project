'use strict';
/* ---------- setting out for land you have never seen (the owner, 2027-01-01: "let army or player move to unknown place in the map like
   clicking at them and mark as a travel point") ----------
   A tap on it, near or from afar, sends your band there (ui/input.js worldMove), or the army chosen (ui/highcommand.js). The mark stays
   where you tapped, whatever lies there: you walk to that ground, or to the nearest you can reach if it is water, a peak or an island
   (ground), and hear of it only when you have seen it, or can go no farther. Nothing of that land is told before: an army's way runs
   straight on through the dark (veil), its words say "unknown land" (armyorders.js spot), a warning names no province.
   Yours: G.unknown {x, y: where you tapped, tx, ty: the ground you make for}, never saved, as P.tx is not; an army's: its aim's mark */
const UNKNOWN_LAND={short:2};// (short: the mark more than so many tiles from the ground made for cannot be reached)
class UnknownLand{
  static at(x,y){return x>=0&&y>=0&&x<MW*TILE&&y<MH*TILE&&!seenAt(x,y)}
  // where walker o goes for point (x, y): there or close by (Router.open), else the nearest ground to it he can walk to, however far
  static ground(x,y,o){const s=Router.open(x,y,o);if(Router.reach(o,s)||o===P&&heroFlies())return s;
    const L=landPieces(),i=wayTile(o),k=i<0?-1:L[i];if(k<0)return s;let b=-1,bd=Infinity;
    for(let j=0;j<L.length;j++)if(L[j]===k){const d=Math.hypot((j%MW+.5)*TILE-x,((j/MW|0)+.5)*TILE-y);if(d<bd){bd=d;b=j}}
    return Router.open((b%MW+.5)*TILE,((b/MW|0)+.5)*TILE,o)}
  // (the ground a made for, {x, y}, falls short of mark m)
  static short(a,m){return Math.hypot(a.x-m.x,a.y-m.y)>UNKNOWN_LAND.short*TILE}

  // ---- your band
  static go(x,y){const s=this.ground(x,y,P);P.tx=s.x;P.ty=s.y;P.stuck=0;G.unknown={x,y,tx:s.x,ty:s.y};Provinces.warn(s.x,s.y,true)}
  static now(){const m=G.unknown;return m&&P.tx===m.tx&&P.ty===m.ty?m:null}
  // (where your goal is marked on the map: where you tapped, till you have seen it)
  static mark(){return this.now()||{x:P.tx,y:P.ty}}
  // (each moment of your march: another goal by now, or the land there seen)
  static step(){if(!G.unknown)return;const m=this.now();if(m&&!seenAt(m.x,m.y))return;G.unknown=null;
    if(m&&this.short({x:m.tx,y:m.ty},m))toast('There is no way to the place you marked. You go as near as you can.')}
  // (there, or stopped, and the mark still in the dark)
  static end(){const m=this.now();G.unknown=null;if(m&&this.short(P,m))toast('You can go no farther toward the place you marked.')}

  // ---- an army's aim a
  static aim(x,y,p){return{...this.ground(x,y,p),mark:{x,y}}}
  static hides(a){return !!a?.mark&&!seenAt(a.mark.x,a.mark.y)}
  // (its way pts as you may see it: to the last of it on land you know, then straight to the mark)
  static veil(pts,a){if(!this.hides(a))return pts;const out=[pts[0]],end=[a.mark.x,a.mark.y];
    for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/TILE)||1;for(let k=0;k<=n;k++)if(!seenAt(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n)){if(k>1)out.push([x0+(x1-x0)*(k-1)/n,y0+(y1-y0)*(k-1)/n]);out.push(end);return out}out.push(pts[i])}
    out.push(end);return out}
}
onWorld(()=>{G.unknown=null});
