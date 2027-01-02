'use strict';
/* ---------- single walkers on the one list (the owner, 2026-12-25: "Yes, bring the single walkers onto the same list") ----------
   What stands on the map is one list (march.js Footings). The army marched man by man walks round it on a grid of its own
   (MarchGround), laid round the army. Everyone else is one point, stepped by world.js walk or by a way of its own (a holding's
   people: townfolk.js), and read the map's tiles alone: a worker crossed his own barn, a hunter the hall, a townsman a cart.
   FootGrid: the same list laid for them by the same rule (march.js layFootings: a cell shut where a footing reaches into it), in
   squares of the map (FOOT_WALK.span cells of FOOT_WALK.cell px), each laid when first stepped in and kept while the list there is
   what it was (Footings.sig, looked at every FOOT_WALK.every game s at most: a building raised or burnt, a site found, a camp
   moved, the other view). A square is laid with FOOT_WALK.pad px round it, so a thing's hollow is known (a house's floor within its
   walls): ground no way reaches from that rim is inside something. A point is 0 open ground, 1 a footing, 2 inside one.
   FootWalk: the rule of a step, asked by walk of each step it tries beside its own (water, ledges, a ring of walls):
   - onto open ground: yes (a long step never over a thing: the line of it is looked at);
   - from within a thing (a worker out of his door, a band out of its lair): yes, till he stands on open ground; his goal not
     in that thing, he heads for the nearest open ground within FOOT_WALK.off px first (FootWalk.out), not along inside its wall;
   - into the thing his goal is in (a man to his post by the anvil, a band home into its lair): yes, where the line on to his
     goal lies within that thing all the way. His goal: the one walk is told, else where his step heads when that is a place
     (dx, dy longer than a heading's one px);
   - else no. With a goal, he finds the way round (FootWalk.find: over the cells FOOT_WALK.reach each way of him, by their sides,
     to the open one nearest his goal, on ground walk would step on, over no ledge) and is led along it (walk heads for
     FootWalk.lead: the furthest point of it he has a free lane to, so he cuts its corners and walks no stair; a led step barred
     all the same, he walks it point by point from there: FootWalk.again), till its end, or his goal moves
     FOOT_WALK.aim px, or he stands FOOT_WALK.calm s. Sliding along the wall by the nearest heading instead, he swayed at a house's
     wall, and in a yard fenced on three sides or a nook between two things paced to and fro for good (2026-12-25: a worker of
     Highwick in its farm's yard, one of Coldmarch by its quarry);
   - no way round within reach (a fence all round, a thing wider than the search), or the way not to be walked: let through till
     he is out the far side, as he walked before this rule, and as a man among the trunks is (march.js trunkHold). No one is kept;
   - on a way of the router's, his goal for all this is the point of that way FOOT_WALK.beyond px on along it, on open ground: he
     comes back to his way just beyond the thing, and goes on by it from there (router.js wayBeyond, wayRejoin);
   - with no goal (a herd's heading): walk tries its other headings, as at water; one standing in a thing (put down there, or the
     thing built or first seen round it) steps out of it first, to open ground within FOOT_WALK.leave px (FootWalk.leave).
   Round you only (FOOT_WALK.near px: where anyone is seen stepping; the world far off steps as before); one being led round a thing
   as he passes out of it is led on to the end of that way (FOOT_WALK.hold px further). Let go on the line itself, he made for his way
   again, straight back over it, and was led off once more: a caravan paced there for good while you stood (2026-12-31, "Ok check that").
   Not for (FOOT_WALK.free, each with why; tests/footwalk.js holds every name to a reason). No Math.random */
const FOOT_WALK={on:true,cell:4,span:32,pad:96,every:.5,keep:384,near:640,hold:128,reach:24,beyond:72,aim:24,lane:1,calm:2,out:24,off:10,leave:24,room:9,
  free:{
    hero:'you, and the way drawn ahead of you: your men and you are marched round this list one by one (march.js MarchArmy), and your own way goes round the buildings and in at the door (router.js WAY_FOOT, lotdoors.js)',
    marched:'a band whose men are marched round it (march.js marchLive): its point is no one to see, its men walk round the list themselves; not a caravan, whose point is its cart',
    wing:'a beast on the wing (monsters.js beastFlies): it flies over what stands',
    resident:'a site\'s own people in their yard (sitelife.js): its walls and posts are theirs to stand at; an outpost\'s round is led by its corners (outposts.js around)',
    camp:'a camp\'s people (encampments.js CampFolk): kept off whole tents by a rule of their own, wider than a footing (CampFolk.blocks)',
    far:'anyone further than FOOT_WALK.near px from you: not seen stepping',
    route:'what keeps to a road, a line or a post of its own, and was found in no footing (measured 2026-12-25): caravans, refugees, ships, couriers, a gate\'s file, the watch on its round and on the walls, the givers'}};
class FootGrid{
  static map=new Map();
  // (the square a point is in)
  static of(x,y){const S=FOOT_WALK,w=S.cell*S.span,bx=Math.floor(x/w),by=Math.floor(y/w),k=by*65536+bx,t=Time.t;let b=this.map.get(k);
    if(b){if(t>=b.t&&t-b.t<S.every)return b;b.t=t;const s=Footings.sig(b.x0,b.y0,b.x1,b.y1),o=b.sig;let same=s.length===o.length;for(let i=0;same&&i<s.length;i++)same=s[i]===o[i];if(same)return b}
    if(this.map.size>=S.keep)this.map.clear();b=this.lay(bx,by);this.map.set(k,b);return b}
  // (laid: the list in the square and its rim, then the ground the rim reaches, cell to cell by their sides (3): the rest is
  // inside something (2). m: the square's own cells, none when nothing stands in it)
  static lay(bx,by){const S=FOOT_WALK,cs=S.cell,n=S.span,p=Math.ceil(S.pad/cs),N=n+2*p,ox=bx*n*cs,oy=by*n*cs,x0=ox-p*cs,y0=oy-p*cs,x1=x0+N*cs,y1=y0+N*cs,
      b={t:Time.t,ox,oy,x0,y0,x1,y1,sig:Footings.sig(x0,y0,x1,y1),m:null},B=Footings.in(x0,y0,x1,y1);if(!B.length)return b;
    const g=layFootings(B,x0,y0,N,N,cs,new Uint8Array(N*N)),Q=[],see=i=>{if(!g[i]){g[i]=3;Q.push(i)}};
    for(let k=0;k<N;k++){see(k);see((N-1)*N+k);see(k*N);see(k*N+N-1)}
    while(Q.length){const i=Q.pop(),c=i%N;if(c>0)see(i-1);if(c<N-1)see(i+1);if(i>=N)see(i-N);if(i<N*N-N)see(i+N)}
    const m=new Uint8Array(n*n);let any=false;for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=g[(r+p)*N+c+p];if(v!==3){m[r*n+c]=v||2;any=true}}
    if(any)b.m=m;return b}
  // what stands at a point: 0 open ground, 1 a footing, 2 inside one
  static at(x,y){const S=FOOT_WALK;if(!S.on||!PATHS.footing||!(x>=0&&y>=0))return 0;const b=this.of(x,y);return b.m?b.m[Math.floor((y-b.oy)/S.cell)*S.span+Math.floor((x-b.ox)/S.cell)]:0}
  // (a tile with something standing in it: a holding's people keep off it, townfolk.js TownWalk)
  static tile(tx,ty){const cs=FOOT_WALK.cell;for(let y=ty*TILE+cs/2;y<(ty+1)*TILE;y+=cs)for(let x=tx*TILE+cs/2;x<(tx+1)*TILE;x+=cs)if(this.at(x,y))return true;return false}
  // (the line from a to b within things all the way; clear of them all the way)
  static within(ax,ay,bx,by){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/(FOOT_WALK.cell/2)));for(let i=0;i<=n;i++)if(!this.at(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true}
  static clear(ax,ay,bx,by){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/(FOOT_WALK.cell/2)));for(let i=0;i<=n;i++)if(this.at(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true}
  // (a lane from a to b clear of them: the line and FOOT_WALK.lane px either side of it)
  static lane(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay);if(!d)return true;const m=FOOT_WALK.lane,nx=-(by-ay)/d*m,ny=(bx-ax)/d*m;
    return this.clear(ax,ay,bx,by)&&this.clear(ax+nx,ay+ny,bx+nx,by+ny)&&this.clear(ax-nx,ay-ny,bx-nx,by-ny)}
  // (a point in a thing moved to the nearest open ground within r px, its cell's middle, where may (x, y) lets him stand if given; none: left where it is)
  static off(x,y,r=FOOT_WALK.off,may=null){if(!this.at(x,y))return{x,y};const cs=FOOT_WALK.cell,cx=(Math.floor(x/cs)+.5)*cs,cy=(Math.floor(y/cs)+.5)*cs,K=Math.ceil(r/cs);let best=null,bd=r;
    for(let j=-K;j<=K;j++)for(let i=-K;i<=K;i++){const X=cx+i*cs,Y=cy+j*cs,d=Math.hypot(X-x,Y-y);if(d<bd&&!this.at(X,Y)&&(!may||may(X,Y))){bd=d;best={x:X,y:Y}}}
    return best||{x,y}}
  /* where a body r px round is drawn when its point is (x, y): clear of what stands, in the nearest open cell within FOOT_WALK.room px
     (nor in a wall's own tile, but one on it already: a breach), r px off its shut sides; none: where it is. No step of his: a siege's gate is fought in as wide as its tile, its piers as drawn
     stand in that (gfx/world3d.js fight; the owner, 2026-12-27, "Make sure all units not clipping with walls etc.") */
  static room(x,y,r){const cs=FOOT_WALK.cell,R=FOOT_WALK.room,K=Math.ceil(R/cs);let i=Math.floor(x/cs),j=Math.floor(y/cs);const wall=(x,y)=>TownWall.at(Math.floor(x/TILE),Math.floor(y/TILE)),on=wall(x,y),shut=(i,j)=>{const X=(i+.5)*cs,Y=(j+.5)*cs;return this.at(X,Y)!==0||!on&&wall(X,Y)};
    if(shut(i,j)){let bd=R,I=null,J=0;for(let b=j-K;b<=j+K;b++)for(let a=i-K;a<=i+K;a++){const d=Math.hypot(Math.max(a*cs-x,0,x-(a+1)*cs),Math.max(b*cs-y,0,y-(b+1)*cs));if(d<bd&&!shut(a,b)){bd=d;I=a;J=b}}if(I===null)return{x,y};i=I;j=J}
    const x0=i*cs+(shut(i-1,j)?r:0),x1=(i+1)*cs-(shut(i+1,j)?r:0),y0=j*cs+(shut(i,j-1)?r:0),y1=(j+1)*cs-(shut(i,j+1)?r:0);return{x:clamp(x,Math.min(x0,x1),x1),y:clamp(y,Math.min(y0,y1),y1)}}
}
onWorld(()=>FootGrid.map.clear());
class FootWalk{
  static held=new WeakMap();
  static par=null;static q=null;
  // (is the list his to walk round: FOOT_WALK.free)
  // (a caravan's point is its cart, seen: it walks round the list though its guards are marched (2026-12-28; the owner, 2026-12-27:
  // "Make sure all units not clipping with walls etc.": a cart's corner went through a house's on its way to the gate))
  static minds(o){const S=FOOT_WALK,n=S.near+(this.led(o)?S.hold:0);return S.on&&PATHS.footing&&o!==P&&!WAY_FOOT&&Math.abs(o.x-P.x)<n&&Math.abs(o.y-P.y)<n&&(!marchLive(o)||!!o.cv)&&!o.flies}
  // (is he being led round something: his own rule for one held up waits, folk.js fieldStep)
  static led(o){const e=this.held.get(o);return !!e&&!!e.way}
  /* a step of his begins (walk): his goal (gx, gy; NaN: none known), walk's own rules of a step (bar: its caller's, inWall: he
     stands in a ring of walls, up: no ledge holds him), where he stands, what he is let through, and where he is led (lead: the
     next point of his way round, null: none). False: not his rule */
  static begin(o,gx,gy,bar,inWall,up){if(!this.minds(o))return false;const S=FOOT_WALK,e=this.held.get(o),t=Time.t;this.o=o;this.e=e;this.gx=gx;this.gy=gy;this.goal=-1;this.x=o.x;this.y=o.y;
    this.bar=bar;this.inWall=inWall;this.up=up;
    this.in=FootGrid.at(o.x,o.y)!==0;this.pass=false;this.lead=null;this.sought=false;this.outing=false;
    if(e&&e.pass){if(this.in)e.in=true;else if(e.in||Math.hypot(o.x-e.x,o.y-e.y)>S.out)e.pass=false;this.pass=e.pass}
    if(e&&e.way){if(this.in||this.pass||gx!==gx||Math.hypot(gx-e.gx,gy-e.gy)>S.aim||t<e.t||t-e.t>S.calm)e.way=null;else this.lead=this.next(o,e)}
    // (standing in a thing his goal is not in, and not let through it: out by the nearest way first. A herder at his shed's
    // door, within its footing in the 3D view, walked out along inside its front wall: 2026-12-25)
    if(this.in&&!this.pass&&gx===gx&&!FootGrid.within(o.x,o.y,gx,gy)){this.lead=this.out(o.x,o.y);this.outing=!!this.lead}
    return true}
  // (the nearest open ground walk would step on within FOOT_WALK.off px of a point in a thing, its cell's middle; null: none)
  static OUT={x:0,y:0};
  static out(x,y){const cs=FOOT_WALK.cell,r=FOOT_WALK.off,cx=(Math.floor(x/cs)+.5)*cs,cy=(Math.floor(y/cs)+.5)*cs,K=Math.ceil(r/cs),O=this.OUT;let bd=r;
    for(let j=-K;j<=K;j++)for(let i=-K;i<=K;i++){const X=cx+i*cs,Y=cy+j*cs,d=Math.hypot(X-x,Y-y);if(d<bd&&!FootGrid.at(X,Y)&&this.open(X,Y)){bd=d;O.x=X;O.y=Y}}
    return bd<r?O:null}
  // (o, standing in a thing with nowhere to be in it, a step out by the nearest way; true while it goes)
  static leave(o,step){if(!this.minds(o)||!FootGrid.at(o.x,o.y))return false;const q=FootGrid.off(o.x,o.y,FOOT_WALK.leave),dx=q.x-o.x,dy=q.y-o.y;return (dx!==0||dy!==0)&&walk(o,dx,dy,Math.min(step,Math.hypot(dx,dy)),null)}
  // (ground walk would step on, by its own rules: no water, no ring of walls he is not in, nothing its caller bars)
  static open(x,y){return walkAt(x,y)&&(this.inWall||!TownWall.at(Math.floor(x/TILE),Math.floor(y/TILE)))&&(!this.bar||this.bar(x,y))}
  // (a lane he may walk straight: clear of what stands, and on such ground all the way, the line and FOOT_WALK.lane px either
  // side of it, px by px, over no ledge. Clear alone, he was led across a bank's corner his way went round, and paced before it
  // for good: 2026-12-25, Moondell's farm)
  static free(ax,ay,bx,by){if(!FootGrid.lane(ax,ay,bx,by))return false;const d=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(d)),m=FOOT_WALK.lane,sx=d?-(by-ay)/d*m:0,sy=d?(bx-ax)/d*m:0;let px=ax,py=ay;
    for(let i=1;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(!this.open(x,y)||!this.open(x+sx,y+sy)||!this.open(x-sx,y-sy)||!this.up&&!ledgePass(px,py,x,y))return false;px=x;py=y}return true}
  // (the point of his way he heads for: on to the furthest he has a free lane to, four points a step at most, or point by point
  // (e.strict: again); null: at its end)
  static next(o,e){const W=e.way;for(let k=0;k<4&&!e.strict&&e.wi<W.length-1&&this.free(o.x,o.y,W[e.wi+1].x,W[e.wi+1].y);k++)e.wi++;
    let p=W[e.wi];if(e.wi<W.length-1&&Math.hypot(p.x-o.x,p.y-o.y)<.5)p=W[++e.wi];return p}
  // may he step to (nx, ny)
  static ok(nx,ny){if(this.in||this.pass)return true;const cs=FOOT_WALK.cell,x=this.x,y=this.y;
    if(!FootGrid.at(nx,ny))return (nx-x)*(nx-x)+(ny-y)*(ny-y)<=cs*cs||FootGrid.clear(x,y,nx,ny);
    if(this.goal<0)this.goal=this.gx===this.gx&&FootGrid.at(this.gx,this.gy)?1:0;return !!this.goal&&FootGrid.within(nx,ny,this.gx,this.gy)}
  /* barred straight ahead by a thing (walk): the way round found, once a step, and he is led by it (lead), or none and he is let
     through. False: neither (no goal, or sought this step) */
  static detour(){if(this.gx!==this.gx)return false;if(this.lead){this.again();return true}if(this.sought)return false;this.sought=true;const o=this.o,way=this.find(o.x,o.y,this.gx,this.gy);
    let e=this.e;if(!e)this.held.set(o,this.e=e={x:o.x,y:o.y,t:Time.t,pass:false,in:false,way:null,wi:0,strict:false,gx:0,gy:0});
    if(!way){this.balk();return true}
    e.way=way;e.wi=0;e.strict=false;e.gx=this.gx;e.gy=this.gy;e.t=Time.t;this.lead=this.next(o,e);return true}
  /* a led step barred (walk: by its own rules, or by a thing): a corner of his way cut too fine. The way is found again from
     where he stands and walked point by point (strict: cell to cell by their sides, as it was found); barred so too, none is
     kept and he is let through. Where he is led, or null */
  static again(){if(this.outing){this.outing=false;return this.lead=null}// (his way out of a thing barred: as he was asked)
    const e=this.e,o=this.o,way=e.strict?null:this.find(o.x,o.y,e.gx,e.gy);if(!way){this.balk();return null}
    e.way=way;e.wi=0;e.strict=true;e.t=Time.t;return this.lead=this.next(o,e)}
  // (no way round, or his way not to be walked: none kept, and he is let through)
  static balk(){const e=this.e,o=this.o;this.sought=true;e.way=null;this.lead=null;e.pass=this.pass=true;e.in=false;e.x=o.x;e.y=o.y}
  /* (the way round from (x, y) toward (gx, gy): the cells FOOT_WALK.reach each way, reached from his own by their sides over open
     ground walk would step on, over no ledge; to the one nearest the goal, the first found of them: its points, cell middles, and the goal
     itself where it lies in that cell. Null: none nearer the goal than he stands by a cell) */
  static find(x,y,gx,gy){const S=FOOT_WALK,cs=S.cell,R=S.reach,N=2*R+1,cx=Math.floor(x/cs)-R,cy=Math.floor(y/cs)-R;
    if(!this.par||this.par.length!==N*N){this.par=new Int16Array(N*N);this.q=new Int16Array(N*N)}const par=this.par,q=this.q;par.fill(0);
    const s=R*N+R,d0=Math.hypot(gx-x,gy-y)-cs;let h=0,n=0,best=-1,bd=d0*Math.abs(d0);par[s]=-1;q[n++]=s;
    while(h<n){const i=q[h++],c=i%N,r=(i-c)/N,X=(cx+c+.5)*cs,Y=(cy+r+.5)*cs,d=(gx-X)*(gx-X)+(gy-Y)*(gy-Y);if(i!==s&&d<bd){bd=d;best=i}
      for(let k=0;k<4;k++){const a=c+(k===0?1:k===1?-1:0),b=r+(k===2?1:k===3?-1:0),j=b*N+a;if(a<0||b<0||a>=N||b>=N||par[j])continue;
        const u=(cx+a+.5)*cs,v=(cy+b+.5)*cs;par[j]=-2;
        if(FootGrid.at(u,v)||!this.open(u,v)||!this.up&&!ledgePass(X,Y,u,v))continue;par[j]=i+1;q[n++]=j}}
    if(best<0)return null;const way=[];for(let i=best;i!==s;i=par[i]-1){const c=i%N;way.push({x:(cx+c+.5)*cs,y:(cy+(i-c)/N+.5)*cs})}
    way.reverse();const c=best%N;if(Math.floor(gx/cs)===cx+c&&Math.floor(gy/cs)===cy+(best-c)/N)way.push({x:gx,y:gy});return way}
  // (the whole way for one man from a to b on foot, its corners cut: points, a first, ending in the cell nearest b; null: none)
  static path(a,b){Object.assign(this,{bar:null,inWall:true,up:false});const W=this.find(a.x,a.y,b.x,b.y);if(!W)return null;const P=[{x:a.x,y:a.y},...W],L=[P[0]];
    for(let i=0;i<P.length-1;){let j=P.length-1;while(j>i+1&&!this.free(P[i].x,P[i].y,P[j].x,P[j].y))j--;L.push(P[j]);i=j}return L}
  // (his step done, or none (moved false: no heading to step by, or held where he stands by a deck's rail, which the way found
  // knows nothing of): at its end his way is done; one that could not be walked is dropped, and he is let through)
  static end(moved){const e=this.e,W=e&&e.way,o=this.o;if(!e)return;e.t=Time.t;if(!W)return;
    if(e.wi>=W.length-1&&Math.hypot(W[e.wi].x-o.x,W[e.wi].y-o.y)<.5)e.way=null;else if(!moved){e.way=null;e.pass=true;e.in=false;e.x=o.x;e.y=o.y}}
}
