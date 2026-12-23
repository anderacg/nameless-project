'use strict';
/* ---------- a building's door on the map (the owner, 2026-12-23: "the building enter or where character interact should be more
   natural like if want to access building it should point the the door") ----------
   Where your hero stands to enter a lot's building: before the door of its model as the view draws it (the door on the wall that
   looks its lot's way, l.yaw: lots.js lotYaw; laid on the map as its footing is, march.js footLay), LOT_DOOR.out px out from it. A
   building with no door there (a crane, a stall, a shop the 3D view models itself): before the middle of that side of its footing.
   A tap on a house, an estate or a holding's badge walks you there and meets it there alone (WorldObject door: march.js
   marchMeetAt, ringReach): come from behind it, you walk round to its front. With a band, the first of your men there opens it.
   Asked only: nothing of it is saved, the world's draws untouched (data/holdings.js LOT_DOOR) ---------- */
class LotDoors{
  // (a lot's sides, each the way it looks (a unit step), in the order its door is looked for: its front (l.yaw: lots.js lotDoor),
  // then its sides, then its back, as its lane's is: lots.js lotLanes)
  static ways(l){const y=l.k==='centre'?0:l.yaw|0;return[y,y+2,y+6,y+4].map(q=>q%8).map(q=>q===2?[-1,0]:q===4?[0,-1]:q===6?[1,0]:[0,1])}
  // (of model m's doors, the one on a wall that looks the way w, the lowest of them, the first made: its foot's middle [x, y], px of
  // its picture's ground (march.js modelOffset); null: none looks that way)
  static decal(m,w){const F=m.px&&m.px.F,off=F&&m.cell?modelOffset(m):null;if(!off)return null;let best=null,bz=Infinity;
    for(const f of F){if(f.ghost||f.cls!=='wall'||!f.eu||!f.O||!f.n||f.n[0]*w[0]+f.n[1]*w[1]<LOT_DOOR.face)continue;
      for(const d of f.dec||[]){if(d.main===false||f.gable&&!d.onGable||!LOT_DOOR.kinds.test(d.kind)||f.O[2]>=bz)continue;
        const a=(d.u0+d.w/2-(f.uo||0))/f.su;best=[f.O[0]+f.eu[0]*a+off[0],f.O[1]+f.eu[1]*a+off[1]];bz=f.O[2]}}
    return best}
  // (its door on the map, world px: its model's, laid as lotFooting lays its footing; null: a model of the view's own, or no door)
  static model(t,l,w){const v=footView();if(v===3&&typeof Lots3D!=='undefined'&&Lots3D.own(t,l))return null;
    const s=lotSprite(t,l),N=s.width,k=lotK(l),m=lotModel(t,l,v===3?2:1),p=LotDoors.decal(m,w);if(!p)return null;
    const q=k*N/m.cell,d=v===3?PX.MODEL_CAMERA.depth:1;return{x:l.x*TILE+N*(1-k)/2+p[0]*q,y:l.y*TILE+N*(1-k)+(m.cell-(m.cell-p[1])/d)*q}}
  // (the middle of its footing's side that looks the way w: its footing's box, its lot's with none)
  static side(l,F,w){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const b of F){x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)}
    if(!(x1>x0)){const b=lotBox(l);x0=b.x0;y0=b.y0;x1=b.x1;y1=b.y1}return{x:(x0+x1)/2+w[0]*(x1-x0)/2,y:(y0+y1)/2+w[1]*(y1-y0)/2}}
  // (whether one of the footings R bars the way w, s px out from p: within LOT_DOOR.room px to either side of a man there (his body's
  // room, as the ways keep it: battle/route.js routeRoom))
  static barred(p,w,s,R){const x=p.x+w[0]*s,y=p.y+w[1]*s,r=LOT_DOOR.room,rx=r*Math.abs(w[1])+.01,ry=r*Math.abs(w[0])+.01;return R.some(b=>b.x<x+rx&&b.x+b.w>x-rx&&b.y<y+ry&&b.y+b.h>y-ry)}
  // (whether world px (x, y) is land an army walks)
  static land(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return WM.has(tx,ty)&&wayLand(ty*MW+tx)}
  /* where your hero stands at lot l's door: {x, y: world px, nx, ny: the way it looks, model: read off its model's own door}. Out
     from it past whatever stands before it within its lot (a market's stalls, a yard's sheds: the last footing that bars its
     way), LOT_DOOR.out px on, or the middle of the room left there before the next thing that bars it (a lane's far side); with
     less than LOT_DOOR.least px of room before its front (a wall hard by it, a lane too strait to walk: march.js MARCH_MOVE.slit),
     or no land, its next side's door or middle (ways).
     Kept on the lot with the footing it was made from (lotFooting: a new one with its picture, its place or the view). null: off,
     a ruin, or no ground to stand on at any side of it (it is met as before, where your army reaches it) */
  static at(t,l){const D=LOT_DOOR;if(!D.on||!t||!l||l.st==='ruined')return null;const F=lotFooting(t,l);if(l._drF===F)return l._dr;l._drF=F;
    const b=lotBox(l),pad=2*D.out+D.room+1,R=marchFootings(b.x0-pad,b.y0-pad,b.x1+pad,b.y1+pad);
    for(const w of LotDoors.ways(l)){const m=LotDoors.model(t,l,w),p=m||LotDoors.side(l,F,w);
      let o=0;for(let s=1;;s++){const x=p.x+w[0]*s,y=p.y+w[1]*s;if(x<b.x0||y<b.y0||x>b.x1||y>b.y1)break;if(LotDoors.barred(p,w,s,R))o=s}
      let e=o+2*D.out;for(let s=o+1;s<e;s++)if(LotDoors.barred(p,w,s,R)){e=s;break}
      const s=o+Math.min(D.out,(e-o)/2),x=p.x+w[0]*s,y=p.y+w[1]*s;if(e-o>=D.least&&LotDoors.land(x,y))return l._dr={x,y,nx:w[0],ny:w[1],model:!!m}}
    return l._dr=null}
  // (px from door d to the nearest of your men, his middle: your hero's own where he walks alone; your point where your army is
  // not marched man by man)
  static near(d){const a=marchLive(P);if(!a)return Math.hypot(P.x-d.x,P.y-d.y);const ax=P.x-a.x,ay=P.y-a.y;let v=Infinity;
    for(const u of a.units)if(!u.dead)v=Math.min(v,Math.hypot(u.x+ax-d.x,u.y+ay-d.y));return v}
  /* px yet to go to stand at door d, by the nearest of your men (near): nought once he is within LOT_DOOR.reach px of it, or you
     stand still with him within LOT_DOOR.near px of it: as near as the ground lets you (a cart before it, a lane too strait for a
     body's room). null: standing still further off than that, no way to it (its building is met as before, where your army
     reaches it: march.js ringReach). Still: your point not moved, nor he come nearer or gone further, by LOT_DOOR.gain px for
     LOT_DOOR.wait s of the map's time (your band's middle is there before its men: they are waited for). going: the door made
     for, where you stood and how near he was, since when, and when this was last asked (each frame of the walk there: asked
     again after a while, a new walk) */
  static going={d:null,px:0,py:0,g:0,t:0,seen:0};
  static gap(d){const D=LOT_DOOR,N=LotDoors.going,T=Time.t,g=LotDoors.near(d);
    if(N.d!==d||!(Math.abs(T-N.seen)<D.wait)||Math.abs(g-N.g)>=D.gain||Math.hypot(P.x-N.px,P.y-N.py)>=D.gain){N.d=d;N.g=g;N.px=P.x;N.py=P.y;N.t=T}N.seen=T;
    const still=T-N.t>=D.wait;return g<=D.reach||still&&g<=D.near?0:still?null:g-D.reach}
}
