'use strict';
/* ---------- torches on the holdings' walls and towers (the owner, 2026-12-23: "Add wall torches to castle walls and towers"): by
   night a walled holding's ring was dark but for its watch's own torches and its gate's braziers. A torch in an iron bracket on
   each tower that stands: on its south face where that is free of wall (the face you see), else on its free side toward the
   country, else on its north; and on each long stretch of wall, one a NIGHT_LIGHTS.torch.run half tiles of it: an east-west
   wall's on its south face, a north-south wall's on its face toward the country. Its wards' walls the same. Read off its plan
   (MapPlan, WallLine) and its picture (DefenceArt: its towers as drawn; none on a piece that is down), kept by that picture.
   Lit as the dark comes on, each at its own darkness (nightlights.js nlAt), its light among the night's (nlPush). In the 3D view
   a fitting of the fires' on whichever face it hangs (fire3d.js Fire3D torch), there by day too, unlit; in the 2D one drawn by
   night on the faces it shows (a north face's its light alone). Only in your sight and on the screen. Drawing only: never
   Math.random. NIGHT_LIGHTS.torch (data/weather.js) its numbers ---------- */
class WallTorches{
  static of=new WeakMap();static cam=null;
  /* (line L's torches (holding t's ring, or its nth ward's) as its picture A stands: [{x, y: its face's foot on the map, z: px up
     it, nx, ny: the way it faces, c: its tower (none: a wall's), id, light, ent}]) */
  static spots(t,L,A,n){let o=this.of.get(A);if(o)return o;o=[];this.of.set(A,o);
    const K=NIGHT_LIGHTS.torch,S=L.S,T=TILE,skip=new Set(A.skip||[]),[ox,oy]=L.px(0,0),m=new Uint8Array(S*S),cx=(L.rim.x0+L.rim.x1+1)*T/2,host=i=>L.fore&&L.fore[i]?L.host[i]:i;
    // (each half tile: 1 wall that stands, 2 what a torch neither hangs on nor is free of (a tower, a gate, a cut corner, a breach))
    for(let i=0;i<S*S;i++)m[i]=L.block[i]||L.zone[i]?2:L.ring[i]||L.fore&&L.fore[i]?skip.has(host(i))?2:1:0;
    for(const g of L.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(x>=0&&y>=0&&x<S&&y<S)m[y*S+x]=2;
    const at=(x,y)=>x<0||y<0||x>=S||y>=S?0:m[y*S+x],
      add=(X,Y,h,nx,ny,c=null)=>{const id=((t.seed|0)*131+n*65537+o.length*7919+17)>>>0,q={x:ox+X/2,y:oy+Y/2,z:h/2,nx,ny,c,id,light:{nl:'wt',id},ent:null};
        q.ent={x:q.x,lx:q.x-nx*2,y:q.y+(ny<0?-K.back:1),ly:q.y-ny*2,py:q.y,wall:true,f:()=>WallTorches.draw(q)};o.push(q)};
    // (its towers: plan px, c.T square and c.out more each way)
    for(const c of A.towers){if(!c.drawn)continue;const k=c.T/T,X=c.x*T+c.dx,Y=c.y*T+c.dy,P=c.T,g=c.out,h=c.z*(c.row.roof?K.roofed:K.tower),
        free=(dx,dy)=>{for(let j=0;j<k;j++)if(at(dx?(dx>0?c.x+k:c.x-1):c.x+j,dy?(dy>0?c.y+k:c.y-1):c.y+j))return false;return true},E=free(1,0),W=free(-1,0);
      if(free(0,1))add(X+P/2,Y+P+g,h,0,1,c);else if(E&&(!W||X+P/2>=cx))add(X+P+g,Y+P/2,h,1,0,c);else if(W)add(X-g,Y+P/2,h,-1,0,c);else if(free(0,-1))add(X+P/2,Y-g,h,0,-1,c)}
    // (its walls' stretches: a row's half tiles open to the south, a column's open toward the country; from a to b, a torch each run of it)
    const wz=(x,y)=>{const i=host(y*S+x);return L.def.wallRow(L.def.at(i%S,(i/S)|0)).z*K.wall},
      run=(a,b,put)=>{const n=Math.floor((b-a)/K.run);for(let j=0;j<n;j++)put(a+(b-a)*(j+.5)/n)};
    for(let y=0;y<S;y++)for(let x=0,a=-1;x<=S;x++){const on=x<S&&m[y*S+x]===1&&!at(x,y+1);if(on&&a<0)a=x;if(!on&&a>=0){run(a,x,u=>add(u*T,(y+1)*T,wz(Math.floor(u),y),0,1));a=-1}}
    for(const d of [1,-1])for(let x=0;x<S;x++){if((x+.5)*T>cx!==d>0)continue;
      for(let y=0,a=-1;y<=S;y++){const on=y<S&&m[y*S+x]===1&&!at(x+d,y);if(on&&a<0)a=y;if(!on&&a>=0){run(a,y,u=>add((d>0?x+1:x)*T,u*T,wz(x,Math.floor(u)),d,0));a=-1}}}
    return o}
  /* (holding t's among the map's figures (structures.js holdingEnts, with those who move, PEN_ENTS): each on the screen and in
     your sight, up by the height it hangs at, before its wall's picture) */
  static ents(t,ents,cam){const K=NIGHT_LIGHTS.torch,r=K.on&&NL_ON()&&wallOf(t)>=K.lv&&TownWall.of(t),p=r&&r.plan;if(!p||!p.art)return;this.cam=cam;
    this.line(t,p,0,ents,cam);const I=p.lines;if(I)for(let i=0;i<I.length;i++)if(I[i].art)this.line(t,I[i],i+1,ents,cam)}
  static line(t,L,n,ents,cam){for(const q of this.spots(t,L,L.art,n)){const sx=q.x-cam.x,sy=q.y-cam.y-q.z;if(sx<-24||sx>VW+24||sy<-24||sy>VH+48||!inSight(q.x,q.y))continue;ents.push(q.ent)}}
  /* (one drawn, b how lit: the 3D view's fitting where the entry being drawn stands (World3D now), out from its face; else by
     night its bracket, its brand and a torch's flame, and its light over them) */
  static draw(q){const K=NIGHT_LIGHTS.torch,b=nlAt(darkness(),q.id,K.dusk[0],K.dusk[1]),n=World3D.now;
    if(n){World3D.fires.torch(n.footX+q.nx*K.out,n.up+q.z,n.footZ+q.ny*K.out,Math.atan2(q.nx,q.ny),q.id,b);return}
    if(b<=0)return;const cam=WallTorches.cam,x=Math.round(q.x-cam.x)+q.nx,y=Math.round(q.y-cam.y-q.z),L=q.light;
    if(q.ny>=0){const a=ctx.globalAlpha,f=fireFlame('torch',fireFrameAt(fireTime(),q.id),0);ctx.globalAlpha=a*b;
      rect(ctx,K.iron,x-q.nx,y+2,1,1);rect(ctx,K.wood,x,y,1,2);ctx.drawImage(f.img,x-f.ax,y-f.ay);ctx.globalAlpha=a}
    L.x=x;L.y=y-2;L.r=K.r;L.g=Math.round(q.z)+2;L.s=b*K.s;nlPush(L)}
}
