'use strict';
/* ---------- a building's door on the map (the owner, 2026-12-23: "the building enter or where character interact should be more
   natural like if want to access building it should point the the door") ----------
   Where your hero stands to enter a lot's building: before the door of its model as the view draws it (the door on the wall that
   looks its lot's way, l.yaw: lots.js lotYaw; laid on the map as its footing is, march.js footLay), LOT_DOOR.out px out from it. A
   building with no door there (a crane, a stall, a shop the 3D view models itself): before the middle of that side of its footing.
   A tap on a house, an estate or a holding's badge walks you there and meets it there alone (WorldObject door: march.js
   marchMeetAt, chaseReach): come from behind it, you walk round to its front. With a band, the first of your men there opens it.
   A cave, a ruin, a camp, an outpost the same, at its own entrance (site; the owner, 2026-12-23: "Do the same for caves, ruins
   and camps"). Asked only: nothing of it is saved, the world's draws untouched (data/holdings.js LOT_DOOR) ---------- */
const SITE_DOORS=new WeakMap();// (a site's entrance as last worked out: LotDoors.site)
class LotDoors{
  // (a lot's sides, each the way it looks (a unit step), in the order its door is looked for: its front (l.yaw: lots.js lotDoor),
  // then its sides, then its back, as its lane's is: lots.js lotLanes)
  static ways(l){const y=l.k==='centre'?0:l.yaw|0;return[y,y+2,y+6,y+4].map(q=>q%8).map(q=>q===2?[-1,0]:q===4?[0,-1]:q===6?[1,0]:[0,1])}
  // (of model m's doors, the one on a wall that looks the way w, the lowest of them, the first made: its foot's middle [x, y], px of
  // its picture's ground (march.js modelOffset); null: none looks that way. mid: a holding's centre's, its great door instead: the
  // widest, the lowest of those, and before them one at its front's middle (gateX) within mid px, up its steps or not (a dwarves'
  // keep was entered and guarded at its cellar's arch, an elves' and an orcs' citadel at a wing's side door))
  static decal(m,w,mid=0){const F=m.px&&m.px.F,off=F&&m.cell?modelOffset(m):null;if(!off)return null;let best=null,bz=Infinity;
    for(const f of F){if(f.ghost||f.cls!=='wall'||!f.eu||!f.O||!f.n||f.n[0]*w[0]+f.n[1]*w[1]<LOT_DOOR.face)continue;
      for(const d of f.dec||[]){if(d.main===false||f.gable&&!d.onGable||!LOT_DOOR.kinds.test(d.kind))continue;
        const a=(d.u0+d.w/2-(f.uo||0))/f.su,x=f.O[0]+f.eu[0]*a+off[0],z=f.O[2]-(mid?d.w*1e3+(w[1]>0&&m.gateX!=null&&Math.abs(x-m.gateX)<=mid?1e6:0):0);
        if(z<bz){best=[x,f.O[1]+f.eu[1]*a+off[1]];bz=z}}}
    return best}
  // (its door on the map, world px: its model's, laid as lotFooting lays its footing; a model of the view's own: a stable's barn's, else null; null: no door)
  static model(t,l,w){const v=footView();const own=v===3&&typeof Lots3D!=='undefined'&&Lots3D.own(t,l);
    if(own){const d=own==='stable'&&StableYard3D.fits(l)&&StableYard3D.door(l);return d&&d.nx===w[0]&&d.ny===w[1]?d:null}
    const s=lotSprite(t,l),N=s.width,k=lotK(l),m=lotModel(t,l,v===3?2:1),p=LotDoors.decal(m,w,l.k==='centre'?LOT_DOOR.mid*m.cell/N:0);if(!p)return null;
    const r=footLay([{x:p[0],y:p[1],w:0,h:0}],l.x*TILE+N*(1-k)/2,l.y*TILE+N*(1-k),k*N/m.cell,m.cell,v)[0];return{x:r.x,y:r.y}}
  // (the middle of the side that looks the way w of the footing F: its box, the box b with none)
  static side(F,w,b){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const r of F){x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);x1=Math.max(x1,r.x+r.w);y1=Math.max(y1,r.y+r.h)}
    if(!(x1>x0)){x0=b.x0;y0=b.y0;x1=b.x1;y1=b.y1}return{x:(x0+x1)/2+w[0]*(x1-x0)/2,y:(y0+y1)/2+w[1]*(y1-y0)/2}}
  // (whether one of the footings R bars the way w, s px out from p: within LOT_DOOR.room px to either side of a man there (his body's
  // room, as the ways keep it: battle/route.js routeRoom))
  static barred(p,w,s,R){const x=p.x+w[0]*s,y=p.y+w[1]*s,r=LOT_DOOR.room,rx=r*Math.abs(w[1])+.01,ry=r*Math.abs(w[0])+.01;return R.some(b=>b.x<x+rx&&b.x+b.w>x-rx&&b.y<y+ry&&b.y+b.h>y-ry)}
  // (whether world px (x, y) is land an army walks)
  static land(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return WM.has(tx,ty)&&wayLand(ty*MW+tx)}
  // (where a man stands before a door at p that looks the way w, {x, y, nx, ny}: out from it past the last of the footings R that
  // bars its way within the box b, LOT_DOOR.out px on, or the middle of the room left there before the next thing that bars it;
  // null: less than LOT_DOOR.least px of room there, or no land)
  static stand(p,w,b,R){const D=LOT_DOOR;let o=0;for(let s=1;;s++){const x=p.x+w[0]*s,y=p.y+w[1]*s;if(x<b.x0||y<b.y0||x>b.x1||y>b.y1)break;if(LotDoors.barred(p,w,s,R))o=s}
    let e=o+2*D.out;for(let s=o+1;s<e;s++)if(LotDoors.barred(p,w,s,R)){e=s;break}
    const s=o+Math.min(D.out,(e-o)/2),x=p.x+w[0]*s,y=p.y+w[1]*s;return e-o>=D.least&&LotDoors.land(x,y)?{x,y,nx:w[0],ny:w[1]}:null}
  /* where your hero stands at lot l's door: {x, y: world px, nx, ny: the way it looks, model: read off its model's own door}. Out
     from it past whatever stands before it within its lot (a market's stalls, a yard's sheds: the last footing that bars its
     way), LOT_DOOR.out px on, or the middle of the room left there before the next thing that bars it (a lane's far side); with
     less than LOT_DOOR.least px of room before its front (a wall hard by it, a lane too strait to walk: march.js MARCH_MOVE.slit),
     or no land, its next side's door or middle (ways).
     Kept on the lot with the footing it was made from (lotFooting: a new one with its picture, its place or the view). null: off,
     a ruin, or no ground to stand on at any side of it (it is met as before, where your army reaches it) */
  static at(t,l){const D=LOT_DOOR;if(!D.on||!t||!l||l.st==='ruined')return null;const F=lotFooting(t,l);if(l._drF===F)return l._dr;l._drF=F;
    const b=lotBox(l),pad=2*D.out+D.room+1,R=marchFootings(b.x0-pad,b.y0-pad,b.x1+pad,b.y1+pad);
    for(const w of LotDoors.ways(l)){const m=LotDoors.model(t,l,w),q=LotDoors.stand(m||LotDoors.side(F,w,b),w,b,R);if(q){q.model=!!m;return l._dr=q}}
    return l._dr=null}
  /* where you stand to enter site s (a cave, a ruin, a crypt, a shrine, a lair, an outpost): its own entrance (Site door: its
     point, as the generator laid it before a cave's mouth, a camp's yard, a tomb's arch; an outpost's tower door), {x, y, nx, ny,
     own: at it}. At it where a man has room there (no footing within LOT_DOOR.room px of him, on land); else out from it as from
     a building's door (stand): its front first (south, as every site's picture looks), then its sides and its back from the
     middle of that side of its footing. Kept for it with its picture, its place and the view (SITE_DOORS: beside it, not on
     it: a site's own fields go into the save and to the painters' workers, and a picture cannot be sent to one). null: off (LOT_DOOR.on, sites), or
     no ground to stand on at any side of it (it is met as before, where your army reaches its picture) */
  static site(s){const D=LOT_DOOR;if(!D.on||!D.sites)return null;const sp=siteSprite(s),v=footView();
    const c=SITE_DOORS.get(s);if(c&&c.sp===sp&&c.v===v&&c.x===s.x&&c.y===s.y)return c.at;const keep=at=>(SITE_DOORS.set(s,{sp,v,x:s.x,y:s.y,at}),at);
    const F=siteOf(s).bodyFooting(),p=s.door(),a=sitePicBox(s,sp),b={x0:Math.min(a[0],p.x),y0:Math.min(a[1],p.y),x1:Math.max(a[2],p.x),y1:Math.max(a[3],p.y)};
    for(const r of F){b.x0=Math.min(b.x0,r.x);b.y0=Math.min(b.y0,r.y);b.x1=Math.max(b.x1,r.x+r.w);b.y1=Math.max(b.y1,r.y+r.h)}
    const pad=2*D.out+D.room+1,R=marchFootings(b.x0-pad,b.y0-pad,b.x1+pad,b.y1+pad).concat(F);
    if(!LotDoors.barred(p,[0,1],0,R)&&!LotDoors.barred(p,[1,0],0,R)&&LotDoors.land(p.x,p.y))return keep({x:p.x,y:p.y,nx:0,ny:1,own:true});
    for(const w of [[0,1],[-1,0],[1,0],[0,-1]]){const q=LotDoors.stand(w[1]>0?p:LotDoors.side(F,w,b),w,b,R);if(q){q.own=false;return keep(q)}}
    return keep(null)}
  // (px from door d to the nearest of your men, his middle: your hero's own where he walks alone; your point where your army is
  // not marched man by man. man: where that one stands, as last asked, and whether he walks no further (rest: at his place, or
  // given it up, march.js MarchArmy steerUnits))
  static man={x:0,y:0,rest:true};
  static near(d){const a=marchLive(P),M=LotDoors.man;M.x=P.x;M.y=P.y;M.rest=true;if(!a)return Math.hypot(P.x-d.x,P.y-d.y);const ax=P.x-a.x,ay=P.y-a.y;let v=Infinity;
    for(const u of a.units)if(!u.dead){const w=Math.hypot(u.x+ax-d.x,u.y+ay-d.y);if(w<v){v=w;M.x=u.x+ax;M.y=u.y+ay;M.rest=!!u.rest}}return v}
  /* px yet to go to stand at door d, by the nearest of your men (near): nought once he is within LOT_DOOR.reach px of it, or you
     stand still with him within LOT_DOOR.near px of it: as near as the ground lets you (a cart before it, a lane too strait for a
     body's room). null: standing still further off than that, no way to it (its building is met as before, where your army
     reaches it: march.js chaseReach), and he walks no further (rest), or has stood LOT_DOOR.stuck s: one stopped a moment on
     his way (a boulder hard by an outpost's wall, .9 s to turn and go round it) is waited for; the camp opened on him 30 px
     off, 2026-12-23. Still: neither your point nor he moved by LOT_DOOR.gain px for LOT_DOOR.wait s of the
     map's time (your band's middle is there before its men: they are waited for. He moved, not he come nearer: one walking
     round a cave's back keeps his distance from its mouth for a while, and was taken to stand, 2026-12-23). going: the door
     made for, where you and he stood, since when, and when this was last asked (each frame of the walk there: asked again
     after a while, a new walk) */
  static going={d:null,px:0,py:0,mx:0,my:0,t:0,seen:0};
  static gap(d){const D=LOT_DOOR,N=LotDoors.going,M=LotDoors.man,T=Time.t,g=LotDoors.near(d);
    if(N.d!==d||!(Math.abs(T-N.seen)<D.wait)||Math.hypot(M.x-N.mx,M.y-N.my)>=D.gain||Math.hypot(P.x-N.px,P.y-N.py)>=D.gain){N.d=d;N.mx=M.x;N.my=M.y;N.px=P.x;N.py=P.y;N.t=T}N.seen=T;
    const since=T-N.t,still=since>=D.wait;return g<=D.reach||still&&g<=D.near?0:still&&(M.rest||since>=D.stuck)?null:g-D.reach}
}
