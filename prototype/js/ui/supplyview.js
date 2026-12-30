'use strict';
/* ---------- supply lines seen from above (world/supplylines.js SupplyLines; data/armyorders.js SUPPLY_LINES.map; the owner,
   2026-12-30: "Go commander mode") ----------
   Drawn by the commander's view (ui/highcommand.js draw), under its ways and markers, in CSS px. A line of yours: thin wheat dots
   from its base to its camp, a small wagon rolling along it (standing at its middle with reducedMotion, or paused). Cut: wheat as
   far as the foe on it, red and wide apart from there to the camp, a cross where it is cut. A foe's line (a lord's) is drawn pale,
   and only where its camp is known: before a holding of yours, or seen by you or by an army of yours ---------- */
class SupplyView{
  static known=[];static seenAt=0;
  // (the camps whose lines you know: looked at every SUPPLY_LINES.map.every ms)
  static camps(){const now=performance.now();if(now-this.seenAt<SUPPLY_LINES.map.every)return this.known;this.seenAt=now;const V=vis(),mine=ArmyOrders.all(),S=SupplyLines;
    return this.known=S.camps().filter(c=>S.mine(c)||ArmySiege.yours(c.t)||spotted(c.o,V)||mine.some(p=>ArmyOrders.sees(p,c.o)))}
  static draw(g,view){if(!SupplyLines.on())return;for(const c of this.camps()){const s=c.h.sup,pts=s&&SupplyLines.line(c);if(pts&&pts.length>1)this.line(g,view,c,s,pts)}}
  // (its line on the screen, base first, and how far along it, in screen px, it is cut: -1 not cut)
  static line(g,view,c,s,pts){const K=SUPPLY_LINES.map,mine=SupplyLines.mine(c),Q=[];for(const [x,y] of pts){const q=view.at(x,y),l=Q[Q.length-1];if(!l||Math.hypot(q.x-l.x,q.y-l.y)>=2)Q.push(q)}
    if(Q.length<2)return;const cut=s.cut&&s.cut.why==='foe'?view.at(s.cut.x,s.cut.y):null,at=cut?this.near(Q,cut):null,col=mine?K.col:K.foe;
    g.save();g.lineCap='round';g.globalAlpha=mine?1:.8;
    this.path(g,Q,0,at?at.l:Infinity);g.setLineDash([]);g.lineWidth=K.w+2;g.strokeStyle=HIGH_COMMAND.halo;g.stroke();g.lineWidth=K.w;g.strokeStyle=col;g.setLineDash(K.dash);g.stroke();
    if(at){this.path(g,Q,at.l,Infinity);g.setLineDash([]);g.lineWidth=K.w+2;g.strokeStyle=HIGH_COMMAND.halo;g.stroke();g.lineWidth=K.w;g.strokeStyle=K.bad;g.setLineDash([K.dash[0],K.dash[1]*2.4]);g.stroke();g.setLineDash([]);this.cross(g,at.x,at.y,K)}
    else{g.setLineDash([]);const L=this.len(Q),w=this.along(Q,reducedMotion()||G.paused?L/2:(performance.now()/1000*K.pace)%L);this.wagon(g,w.x,w.y,K,col)}
    g.restore()}
  static len(Q){let l=0;for(let i=1;i<Q.length;i++)l+=Math.hypot(Q[i].x-Q[i-1].x,Q[i].y-Q[i-1].y);return l}
  // (the point l px along Q)
  static along(Q,l){for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(l<=d||i===Q.length-1){const k=d?Math.min(1,l/d):0;return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}}l-=d}return Q[0]}
  // (the point of Q nearest p, and how far along Q it lies)
  static near(Q,p){let best=null,run=0;for(let i=1;i<Q.length;i++){const a=Q[i-1],dx=Q[i].x-a.x,dy=Q[i].y-a.y,d=Math.hypot(dx,dy),k=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(d*d||1),0,1),x=a.x+dx*k,y=a.y+dy*k,off=Math.hypot(x-p.x,y-p.y);
      if(!best||off<best.off)best={x,y,off,l:run+d*k};run+=d}return best}
  // (Q from l0 to l1 px along it, as a path)
  static path(g,Q,l0,l1){g.beginPath();let run=0,on=false;for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],d=Math.hypot(b.x-a.x,b.y-a.y),s=Math.max(l0,run),e=Math.min(l1,run+d);
      if(d&&e>s){const p=k=>[a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k];if(!on){g.moveTo(...p((s-run)/d));on=true}g.lineTo(...p((e-run)/d))}run+=d}}
  static cross(g,x,y,K){const r=K.wagon*.7;for(const [w,col] of [[4.5,HIGH_COMMAND.halo],[2,K.bad]]){g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.lineWidth=w;g.strokeStyle=col;g.stroke()}}
  // (a cart: its bed and two wheels)
  static wagon(g,x,y,K,col){const w=K.wagon,h=w*.55;g.lineWidth=1;g.strokeStyle=HIGH_COMMAND.ink;g.fillStyle=col;g.beginPath();g.rect(x-w/2,y-h,w,h);g.fill();g.stroke();
    g.fillStyle=HIGH_COMMAND.ink;for(const s of [-1,1]){g.beginPath();g.arc(x+s*w*.28,y+1,w*.2,0,Math.PI*2);g.fill()}}
}
