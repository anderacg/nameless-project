'use strict';
/* ---------- up on the walls in peace (the owner, 2026-12-12: "Normally, Can we go up to the battlement?", yes; its numbers:
   data/scenes.js BATTLEMENTS) ----------
   A walled holding walked on foot (scene/town.js; its plan the map's own, scene/maplayout.js MapLayout) has stairs up the inside of
   its walls: a flight BATTLEMENTS.len tiles long against the inner face of a north stretch, on open ground you can walk to from its
   gate, with room to pass below it; on a north stretch (its inner face toward you) of each beat that has room, one nearest its
   middle and more every BATTLEMENTS.every px of it (every walled holding has one at least: tests/battlements.js). At a stair's foot (E, or a tap on the
   stair or the walk) you climb it, and walk the wall walk: the watch's own beats (world/wallwatch.js WatchGround, read off the map's
   ring; its plan px are the scene's own, less the plan's offset), along its lane at the walk's height, in and out of its towers by
   their walk doors (faint while inside), past its sentries (E: a word with one). A ward's own wall (a castle's inner ward, a city's
   citadel) is walked the same, by its own stairs (doc/CASTLE_PARTS_DESIGN.md §3.1). At a stair's head you come down; a tap on the
   streets takes you down by the nearest stair on your beat and on to it, a tap on another beat by its stair. Your retinue waits
   at the foot. Made when you walk in; never saved. Hero (S.p): on: null on the ground, {k:'climb', st, u, up, from} on a stair,
   {k:'walk', b, s} on beat b, s px along it; go: what a tap queued ({k:'s', s}, {k:'down', st}, {k:'path', x, y, who}, {k:'up', st});
   y his depth line, z how far up he is drawn from it ---------- */
class WallWalk{
  static of(S){if(S.walls===undefined)S.walls=WallWalk.make(S);return S.walls}
  static make(S){const X=BATTLEMENTS,t=townBy(S.ref),L=S.lay;if(!X.on||!t||!L||!L.plan||!(S.wall>0))return null;const r=TownWall.of(t);if(!r||r.plan!==L.plan)return null;
    if(!r.plan.art)TownWall.art(t,r);if(!r.plan.art)return null;const w=new WallWalk(S,t,r);return w.stairs.length?w:null}
  constructor(S,t,r){const p=r.plan,G0=new WatchGround(t,r,p,p.art,Scars.of(t)),T=TILE,ox=S.lay.dx*T,oy=S.lay.dy*T,f=WALL_WATCH.foot;
    this.t=t;this.stairs=[];this.ents=[];
    // (its curtain's beats, then its wards' own walls' (world/mapplan.js WallLine: the map's own watch on them), as the walked town draws them)
    const Gs=[G0,...(p.lines||[]).filter(I=>I.art).map(I=>new WatchGround(t,r,I,I.art,null))];
    this.beats=Gs.flatMap(G=>G.beats.map(b=>({pts:b.pts.map(([X,Y,z])=>({x:X-ox,y:Y-oy,z,dep:(G.dep(X,Y)-G.oy-f)*2+1-oy})),hid:b.hid,L:b.L,len:b.len,closed:b.closed,ward:G!==G0})));
    this.lay(S);this.lift(S)}
  /* (on the land's heights (scene/maplayout.js MapLayout#liftAt): its walk up by its wall's ground's, at its depth line; a stair and
     its picture up by as much as its head's walk went up (lf; drawn so, gfx/scenedraw.js drawScene), so it meets the walk. Laid
     first on the flat, so its stairs stand where they did) */
  lift(S){const L=this.land=S.lay;for(const B of this.beats)for(const q of B.pts)q.z+=L.liftAt(q.x,q.dep);for(const c of this.stairs)c.lf=Math.round(this.pos(c.b,c.s).z-c.z)}
  // (beat b at s px along it: where (x, y its lane), how high (z), its depth line (dep), inside a tower (hid), its way (tx, ty))
  pos(b,s){const B=this.beats[b],P=B.pts,n=P.length,m=B.L.length-1;s=B.closed?((s%B.len)+B.len)%B.len:clamp(s,0,B.len);let k=0;while(k<m-1&&B.L[k+1]<s)k++;
    const a=P[k],c=P[(k+1)%n],l=B.L[k+1]-B.L[k]||1,u=clamp((s-B.L[k])/l,0,1);
    return{x:a.x+(c.x-a.x)*u,y:a.y+(c.y-a.y)*u,z:a.z+(c.z-a.z)*u,dep:a.dep+(c.dep-a.dep)*u,hid:!!B.hid[k],tx:(c.x-a.x)/l,ty:(c.y-a.y)/l,s}}
  // (the beat point nearest (x, y): its lane, or as drawn (up by its height); only: that beat alone. {b, s, d})
  near(x,y,drawn,only){let best=null;this.beats.forEach((B,b)=>{if(only!=null&&b!==only)return;const P=B.pts,m=B.L.length-1;
    for(let k=0;k<m;k++){if(drawn&&B.hid[k])continue;const a=P[k],c=P[(k+1)%P.length],ay=drawn?a.y-a.z:a.y,cy=drawn?c.y-c.z:c.y,dx=c.x-a.x,dy=cy-ay,l2=dx*dx+dy*dy||1,u=clamp(((x-a.x)*dx+(y-ay)*dy)/l2,0,1),d=Math.hypot(a.x+dx*u-x,ay+dy*u-y);
      if(!best||d<best.d)best={b,s:B.L[k]+u*(B.L[k+1]-B.L[k]),d}}});return best}
  // (how far apart two places on beat b are, the short way round a closed one)
  gap(b,a,c){const B=this.beats[b];let d=c-a;if(B.closed){d=((d%B.len)+B.len)%B.len;if(d>B.len/2)d-=B.len}return d}
  // (the ground you can walk to from the gate you came in by)
  static reach(S){const W=S.W,H=S.H,seen=new Uint8Array(W*H),q=[],x0=Math.floor(S.start.x/TILE),y0=Math.floor((S.start.y-1)/TILE);if(sceneOpen(S,x0,y0)){seen[y0*W+x0]=1;q.push(y0*W+x0)}
    for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i-x)/W;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,j=v*W+u;if(u>=0&&v>=0&&u<W&&v<H&&!seen[j]&&sceneOpen(S,u,v)&&sceneEdge(S,x,y,u,v)){seen[j]=1;q.push(j)}}}return seen}
  /* (its stairs: against a north stretch's inner face, under a level run of its lane, len tiles of open ground in the row below the
     face with open ground below them too (room to pass), a tile at one end its foot, all of it reached from the gate; none by a
     door, a keeper or where you came in. The ones nearest each beat's middle first, every px apart; their tiles shut, folk off them.
     A curtain with none on its north stretches (rock under them all: Karn Hold on world 1) takes them on its east and west ones, in
     the column by the inner face, climbing north (away from you) to its head, a tile at the south end its foot) */
  lay(S){const X=BATTLEMENTS,T=TILE,L=S.lay,W=S.W,n=X.len,seen=WallWalk.reach(S),used=new Set(),st0=Math.floor(S.start.x/T)+Math.floor((S.start.y-1)/T)*W;
    const ground=(x,y)=>{const v=sceneAt(S,x,y);return (v===S_GROUND||v===S_PATH)&&L.inside(x,y)&&!used.has(y*W+x)&&y*W+x!==st0},face=(x,y,e)=>sceneAt(S,x,y)===S_SOLID&&(!!L.ring[y*W+x]||(e?sceneAt(S,x-e,y):sceneAt(S,x,y-1))===S_SOLID),
      busy=(x,y)=>S.blds.some(b=>b.door&&Math.abs(b.door[0]-x)<=1&&Math.abs(b.door[1]-y)<=1)||S.npcs.some(o=>Math.abs(o.x-(x+.5)*T)<1.5*T&&Math.abs(o.y-(y+1)*T)<1.5*T),
      // (on the land's heights: its ground, foot and the row below on one level (SCENE_LIFT.climb); its ground shut cuts off no tile reached)
      flat=cells=>{let a=1e9,b=-1e9;for(const [u,y] of cells){const v=L.liftOf(u,y);a=Math.min(a,v);b=Math.max(b,v)}return b-a<=SCENE_LIFT.climb},
      cuts=(span,mine)=>{if(!L.lifts)return false;const tl=S.tiles.slice();for(const c of [...this.stairs,...mine])for(const i of c.span)tl[i]=S_SOLID;const was=WallWalk.reach({...S,tiles:tl});for(const i of span)tl[i]=S_SOLID;const now=WallWalk.reach({...S,tiles:tl});return was.some((v,i)=>v&&!now[i]&&!span.includes(i))},
      lvl=(q,r,k)=>r&&!r.hid&&Math.abs(r[k]-q[k])<.5&&Math.abs(r.z-q.z)<.5,
      north=b=>{const B=this.beats[b],can=[];
      for(let v=0;v<=B.len;v+=T/2){const q=this.pos(b,v),tx=Math.floor(q.x/T);if(q.hid||Math.abs(q.ty)>.01)continue;let fy=-1;
        for(let d=1;d<=3;d++){const yy=Math.floor(q.y/T)+d;if(ground(tx,yy)&&face(tx,yy-1)){fy=yy;break}if(!face(tx,yy))break}if(fy<0)continue;
        for(const dir of [1,-1]){const x0=dir>0?tx:tx-n+1,foot=dir>0?x0-1:x0+n,span=[];let ok=ground(foot,fy)&&seen[fy*W+foot]&&!busy(foot,fy);
          const cells=[];for(let u=x0-1;u<=x0+n;u++)cells.push([u,fy],[u,fy+1]);
          for(let i=0;i<n&&ok;i++){const u=x0+i;if(!ground(u,fy)||!face(u,fy-1)||!ground(u,fy+1)||busy(u,fy))ok=false;else span.push(fy*W+u)}if(!ok||!flat(cells))continue;
          const h=this.near(dir>0?(x0+n)*T-3:x0*T+3,q.y,false,b),e=h&&this.pos(b,h.s);if(!h||h.d>4||!lvl(q,e,'y')||!lvl(q,this.pos(b,h.s-dir*n*T),'y'))continue;
          can.push({b,s:h.s,dir,x0,fy,foot,fi:fy*W+foot,span,z:Math.round(e.z)})}}return can},
      // (by an east or west stretch: its column e (1: east of a west wall) beside the face, its head in row fy, its foot n rows south)
      side=b=>{const B=this.beats[b],can=[];
      for(let v=0;v<=B.len;v+=T/2){const q=this.pos(b,v),tx=Math.floor(q.x/T),fy=Math.floor(q.y/T);if(q.hid||Math.abs(q.tx)>.01)continue;
        for(const e of [1,-1]){let cx=-1;for(let d=1;d<=3;d++){const x=tx+e*d;if(ground(x,fy)&&face(x-e,fy,e)){cx=x;break}if(!face(x,fy,e))break}if(cx<0)continue;
          const fi=(fy+n)*W+cx,span=[],cells=[[cx,fy+n],[cx+e,fy+n]];let ok=ground(cx,fy+n)&&seen[fi]&&!busy(cx,fy+n);
          for(let i=0;i<n&&ok;i++){const r=fy+i;if(!ground(cx,r)||!face(cx-e,r,e)||!ground(cx+e,r)||busy(cx,r))ok=false;else{span.push(r*W+cx);cells.push([cx,r],[cx+e,r])}}if(!ok||!flat(cells))continue;
          const h=this.near(q.x,fy*T+3,false,b),hd=h&&this.pos(b,h.s);if(!h||h.d>4||!lvl(q,hd,'x')||!lvl(q,this.pos(b,h.s+Math.sign(hd.ty)*n*T),'x'))continue;
          can.push({b,s:h.s,side:e,cx,fy,fi,span,z:Math.round(hd.z)})}}return can},
      pick=(b,can)=>{const B=this.beats[b],mid=B.closed?0:B.len/2;can.sort((u,v)=>Math.abs(this.gap(b,mid,u.s))-Math.abs(this.gap(b,mid,v.s)));
        const mine=[];for(const c of can){if(c.span.some(i=>used.has(i))||used.has(c.fi)||mine.some(o=>Math.abs(this.gap(b,o.s,c.s))<X.every)||cuts(c.span,mine))continue;mine.push(c);c.span.forEach(i=>used.add(i));used.add(c.fi)}
        this.stairs.push(...mine)};
    this.beats.forEach((B,b)=>pick(b,north(b)));
    if(!this.stairs.some(c=>!this.beats[c.b].ward))this.beats.forEach((B,b)=>{if(!B.ward)pick(b,side(b))});
    if(!this.stairs.length)return;
    // (their ground shut; the folk who wander off it, and any standing on it, moved)
    const tl=S.tiles=S.tiles.slice(),shut=new Set(this.stairs.flatMap(c=>c.span));for(const i of shut)tl[i]=S_SOLID;S.walk=S.walk.filter(([x,y])=>!shut.has(y*W+x));
    for(const o of S.folk){const i=Math.floor((o.y-1)/T)*W+Math.floor(o.x/T);if(shut.has(i)&&S.walk.length){const [x,y]=S.walk[(i*7)%S.walk.length];o.x=(x+.5)*T;o.y=(y+1)*T-3;o.path=null}}
    for(const c of this.stairs)this.stair(S,c)}
  // (a stair's shape and picture: its foot where you stand, its low and high ends, its face's foot line (yF), and a prop for the frame)
  // (hit: the box a tap on it lands in, on the flat)
  stair(S,c){const X=BATTLEMENTS,T=TILE,D=X.depth,yF=c.fy*T,w=X.len*T,xa=c.x0*T,z=c.z,look=PX.MODEL_LOOK&&PX.MODEL_LOOK[S.cul]||{},fort=look.fort||'stone',mat=S.wall<2||X.wood.includes(fort)?'log':fort;
    if(c.side)return this.sideStair(S,c,mat);
    Object.assign(c,{yF,xa,xb:xa+w,foot:{x:(c.foot+.5)*T,y:yF+T-3},lo:c.dir>0?xa+2:xa+w-2,hi:c.dir>0?xa+w-3:xa+3,mid:yF+(D>>1)+1,key:yF+D+.5,hit:[xa-2,xa+w+2,yF-z-2,yF+D+3]});
    // (the rail along its walk's inner edge, cut where it arrives (the owner, 2026-12-12: "Stairs dont look like joining with battlement"))
    const Df=S.lay.def,hx=c.dir>0?c.x0+X.len-1:c.x0,r=Df&&Df.at(hx,c.fy-1)?Df.wallRow(Df.at(hx,c.fy-1)):null,rail=r&&r.kerb?r.kerb+(r.rail?r.rail[1]:0)+X.railDeep:0;
    this.ents.push(c.ent={prop:true,img:WallWalk.art(w,z,D,c.dir,mat,S.clim||'grass',(S.seed|0)+c.x0*7+c.fy*13,rail),px:xa,py:yF-z-1-rail,y:c.key})}
  /* (a stair by an east or west stretch: a tile wide, X.len long, its foot south of it; its picture's shadow falls east (lit from the
     west), so only a west wall's shows it; sorted just under its head, so you climbing it are drawn over it) */
  sideStair(S,c,mat){const X=BATTLEMENTS,T=TILE,yT=c.fy*T,yB=yT+X.len*T,xa=c.cx*T,z=c.z,cast=c.side>0?X.cast:0;
    Object.assign(c,{yT,yB,xa,xb:xa+T,mx:xa+T/2,foot:{x:xa+T/2,y:yB+T-3},key:yT+2,hit:[xa-2,xa+T+2,yT-z-2,yB+3]});
    const rl=X.railDeep+1;this.ents.push(c.ent={prop:true,img:WallWalk.sideArt(T,X.len*T,z,c.side,mat,S.clim||'grass',(S.seed|0)+c.cx*7+c.fy*13,cast,rl),px:xa-(c.side>0?rl:0),py:yT-z,y:c.key})}
  /* (a side stair's picture, w wide by its length n px and height z (and a row under it), climbing north in k steps: each a riser
     facing you (courses of blocks, or a board) and a tread above it (lit at its nosing, its back by the next riser shaded); its outer
     edge shaded or lit by the way it faces, its contact with the wall dark; its shadow on the ground cast px east at most, by its
     height; dressed for its land as the others. Its walk's inner rail cut rl px over the wall beside its top tread, the walk's floor
     through it, the cut's south end shaded) */
  static sideArt(w,n,z,e,mat,env,sd,cast,rl){const X=BATTLEMENTS,k=Math.max(2,Math.round(z/X.rise)),H=n+z+1,W0=rl+w+cast,ox=e>0?rl:0,wood=mat==='log',hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),
      rp=m=>PX.modelRamp&&PX.modelRamp(m)||WallWalk.look(m).map(hx),R=wood?rp('log'):rp(mat),RP=wood?rp('plank'):R,dr=SETTLE_ART.dress[env],DR=dr&&dr.ramp.map(hx),
      mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)),Wt=[255,255,255],h=(x,y,s)=>hash(x,y,sd*31+s),g0=i=>Math.round(i*n/k),z0=i=>Math.round(i*z/k);
    return mkc(W0,H,g=>{const id=g.createImageData(W0,H),P=id.data,put=(x,yy,c,a=255)=>{x+=ox;const y=n+z-1-yy;if(x<0||y<0||x>=W0||y>=H)return;const o=(y*W0+x)*4;P[o]=c[0];P[o+1]=c[1];P[o+2]=c[2];P[o+3]=a};
      const inn=e>0?0:w-1,out=e>0?w-1:0;// (its wall's side, its open side; yy: px up from its foot's line)
      for(let i=0;i<k;i++){const a=g0(i),b=g0(i+1),lo=z0(i),hi=z0(i+1);
        for(let x=0;x<w;x++){
          // (its riser, i's front)
          for(let yy=a+lo;yy<a+hi;yy++){const r=yy-a-lo;let c;
            if(wood)c=r===hi-lo-1?RP[1]:mix(RP[1],RP[2],.35+.2*(h(i,x>>2,5)<.5));
            else{const bx=Math.floor((x+(i%2)*3+sd%3)/7),xb=(x+(i%2)*3+sd%3)%7,t=h(bx,i,3);c=mix(t<.33?mix(R[1],R[0],.25):t<.66?R[1]:mix(R[1],R[2],.22),R[2],.22);if(xb===0||r===0)c=mix(R[2],R[1],.3);else if(r===hi-lo-1)c=mix(c,R[0],.4);if(h(x,yy,4)<.07)c=mix(c,R[2],.3)}
            if(DR&&env==='swamp'&&i===0&&h(x,yy,12)<.5)c=mix(c,DR[1],.6);
            if(x===out)c=e>0?mix(c,R[3],.35):mix(c,Wt,.2);if(x===inn)c=mix(c,R[3],.45);put(x,yy,c)}
          // (its tread, i's top, its nosing at its foot)
          for(let yy=a+hi;yy<b+hi;yy++){const d=yy-a-hi,top=b+hi-1-yy;let c=wood?(d%3===2?mix(RP[1],RP[2],.45):h(i,Math.floor(d/3),5)<.5?mix(RP[0],RP[1],.35):RP[0]):R[0];
            if(!wood&&h(x,yy,1)<.07)c=mix(c,R[1],.35);if(d===0)c=mix(c,Wt,.28);else if(top===0&&i<k-1)c=mix(c,R[2],.3);
            if(DR&&env==='frost'&&(d>0||h(x,yy,7)<.7))c=mix(DR[d===0?1:0],DR[1],h(x,yy,8)<.25?.6:0);
            if(DR&&env==='desert'&&h(x,yy,9)<.3)c=mix(c,DR[h(x,yy,10)<.5?0:1],.7);
            if(x===out)c=e>0?mix(c,R[2],.3):mix(c,Wt,.25);if(x===inn)c=mix(c,R[3],.35);put(x,yy,c)}}}
      // (its shadow on the ground: east of it, as far as it stands high there; and the row under its foot)
      for(let yy=0;yy<n;yy++){const i=Math.min(k-1,Math.floor(yy*k/n)),s=Math.min(cast,Math.round(z0(i+1)*.35));for(let x=w;x<w+s;x++)put(x,yy,[0,0,0],70)}
      for(let x=0;x<w;x++)put(x,-1,[0,0,0],70);
      // (the cut in its walk's rail beside its top tread)
      {const y0=g0(k-1)+z0(k),R0=wood?RP:R;for(let j=0;j<rl;j++){const x=e>0?-1-j:w+j;for(let yy=y0;yy<n+z;yy++){let c=yy===y0?R0[3]:mix(R0[1],R0[2],.55);
        if(wood?(yy-y0)%3===2:(yy+sd)%5===0)c=mix(R0[2],R0[3],.4);if(DR&&env==='frost'&&yy>y0)c=mix(DR[0],DR[1],h(x,yy,16)<.3?.6:0);put(x,yy,c)}}}
      g.putImageData(id,0,0)})}
  /* (a stair's picture, w by its height z and depth D (and 2 rows: its foot, its shadow), rising toward dir, of mat, in env: lit from
     the west as the walls are. Stone: its treads worn, their nosings lit, the shade under them; its face in courses of blocks a shade
     deeper than its wall's, each its own tone, its top lit and its mortar dark; its risers lit or shaded by the way they face, its
     treads' back edge shadowed on the wall. Timber: plank treads, seams and
     nails, a board in front of each, a stringer under them on posts, open beneath. Its walk's rail (up px over its head, its
     depth with it) cut over its top step, its floor carried through to the walk, the cut ends' faces lit and shaded. Dressed for its land (data/scenes.js WALL_DRESS):
     snow on its treads, sand, or moss at its foot) */
  static art(w,z,D,dir,mat,env,sd,up=0){const X=BATTLEMENTS,k=Math.max(2,Math.round(z/X.rise)),H=z+D+2+up,wood=mat==='log',hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),
      rp=m=>PX.modelRamp&&PX.modelRamp(m)||WallWalk.look(m).map(hx),R=wood?rp('log'):rp(mat),RP=wood?rp('plank'):R,dr=SETTLE_ART.dress[env],DR=dr&&dr.ramp.map(hx),
      mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)),W=[255,255,255],h=(x,y,s)=>hash(x,y,sd*31+s);
    return mkc(w,H,g=>{const id=g.createImageData(w,H),P=id.data,al=(x,y)=>P[((y+up)*w+x)*4+3],put=(x,y,c,a=255)=>{y+=up;if(x<0||y<0||x>=w||y>=H)return;const i=(y*w+x)*4;P[i]=c[0];P[i+1]=c[1];P[i+2]=c[2];P[i+3]=a};
      // (each column: its step, the top of its tread, the step beside it on the high side)
      const col=x=>{const r=dir>0?x:w-1-x,i=Math.min(k-1,Math.floor(r*k/w)),top=z+1-Math.round(z*(i+1)/k),first=Math.floor(i*w/k)===r;return{r,i,top,first}};
      for(let x=0;x<w;x++){const {r,i,top,first}=col(x),R0=wood?RP:R;
        // treads
        for(let y=top;y<top+D;y++){let c=R0[0];const d=y-top;
          if(wood){if(d%3===2&&d<D-1)c=mix(RP[1],RP[2],.45);else if(h(i,Math.floor(d/3),5)<.5)c=mix(RP[0],RP[1],.35);if(h(x,y,6)<.1)c=mix(c,RP[2],.3);if(first&&d%3===1||Math.floor((i+1)*w/k)-1===r&&d%3===1)c=R[3]}
          else{if(d===0)c=mix(R[0],R[1],.55);else if(h(x,y,1)<.07)c=mix(c,R[1],.35);else if(h(x,y,2)<.05)c=mix(c,W,.15)}
          if(d===D-1)c=mix(c,W,.28);
          // (the shade of the step above, when its riser faces away from the sun)
          if(dir<0){const up=col(x-1);if(x>0&&up.top<top&&!(d===D-1))c=mix(c,R[2],.38)}else{const up=col(x+1);if(x<w-1&&up.top<top&&d<D-1)c=mix(c,R[2],.2)}
          if(DR&&env==='frost'&&(d<D-1||h(x,y,7)<.7))c=mix(DR[d===0?1:0],DR[1],h(x,y,8)<.25?.6:0);
          if(DR&&env==='desert'&&h(x,y,9)<.3)c=mix(c,DR[h(x,y,10)<.5?0:1],.7);
          put(x,y,c)}
        // the face below its tread
        const f0=top+D;
        if(wood){for(let y=f0;y<f0+3&&y<z+D;y++)put(x,y,y===f0?RP[1]:y===f0+2?RP[3]:mix(RP[1],RP[2],.4));
          const ys=Math.round(D+3+z-z*(r+.5)/w);for(let y=Math.max(f0+3,ys);y<ys+3&&y<z+D;y++)put(x,y,y===ys?R[0]:y===ys+2?R[2]:R[1]);
          if(r%10===3||r%10===4)for(let y=Math.max(f0+3,ys+3);y<z+D;y++)put(x,y,r%10===3?mix(R[0],R[1],.5):R[2]);
          if((r%10===3||r%10===4)&&ys+3<z+D)put(x,z+D,R[3]);
          if(env==='swamp'&&DR)for(let y=z+D-1-Math.floor(h(x,0,11)*3);y<z+D;y++)if(al(x,y))put(x,y,mix(DR[1],DR[2],h(x,y,12)))}
        else{const rise=Math.round(z/k)+1;if(top>0&&!(up&&i===k-1))put(x,top-1,[0,0,0],70);for(let y=f0;y<z+D;y++){const yy=z+D-1-y,cr=Math.floor(yy/4),rr=yy%4,off=(cr%2)*3+sd%3,bx=Math.floor((x+off)/7),xb=(x+off)%7,t=h(bx,cr,3);
            let c=mix(t<.33?mix(R[1],R[0],.25):t<.66?R[1]:mix(R[1],R[2],.22),R[2],.22);
            if(rr===3||xb===0)c=mix(R[2],R[1],.3);else if(rr===2)c=mix(c,R[0],.4);else if(rr===0)c=mix(c,R[2],.18);
            if(h(x,y,4)<.07)c=mix(c,R[2],.3);if(y===f0)c=mix(c,R[3],.55);
            if(first&&y<f0+rise)c=dir>0?mix(c,W,.3):mix(c,R[3],.5);
            if(x===(dir>0?w-1:0))c=mix(c,R[3],.3);
            if(DR&&env==='swamp'&&(yy<2+h(x,0,11)*3||(rr===3||xb===0)&&h(x,y,13)<.3))c=mix(c,DR[1+(h(x,y,12)<.5?1:0)],.65);
            if(DR&&env==='desert'&&yy<1+h(x,0,11)*3)c=mix(c,DR[1],.6);
            if(DR&&env==='frost'&&y===f0&&h(x,y,14)<.4)c=DR[1];
            put(x,y,c)}
          put(x,z+D,mix(R[2],R[3],.6))}
        // its shadow on the ground
        if(!wood||al(x,z+D))put(x,z+D+1,[0,0,0],70)}
      // (the cut in its walk's rail over its top step: the floor on through it, flagstones or boards, the rail's ends either side)
      if(up){const s0=Math.floor((k-1)*w/k),a=Math.max(1,dir>0?s0:0),b=Math.min(w-2,dir>0?w-1:w-1-s0),R0=wood?RP:R;
        for(let x=a;x<=b;x++)for(let y=1-up;y<=0;y++){let c=y<1-up+X.railDeep?mix(R0[0],R0[1],.3):R0[0];
          if(wood?(y-1+up)%3===2:(x+sd)%5===0||y===-3)c=mix(R0[1],R0[2],.4);else if(h(x,y,15)<.08)c=mix(c,R0[1],.4);
          if(DR&&env==='frost')c=mix(DR[0],DR[1],h(x,y,16)<.3?.6:0);if(DR&&env==='desert'&&h(x,y,17)<.3)c=mix(c,DR[1],.6);put(x,y,c)}
        for(let y=1-up;y<=0;y++){put(a-1,y,y===1-up?R0[1]:mix(R0[2],R0[3],.35));put(b+1,y,y===1-up?R0[0]:mix(R0[0],W,.15))}}
      g.putImageData(id,0,0)})}
  // (a stair's colours when the engine gives none: by its material, lightest first)
  static look(m){return m==='log'||m==='plank'?['#a2804e','#8a6640','#6e5034','#3a2818']:['#d6d0c2','#b4ad9f','#8f897d','#5e5850']}
  // (the climb's way: from where you stood to its foot, up it, onto the walk at its head; at u of it (0 the foot, 1 the head): where you are;
  //  gy, gz: his own ground line and height there, as the 3D view stands him: gfx/scenes3d.js Steps3D)
  path(c,from){const h=this.pos(c.b,c.s),a=from||c.foot,f=c.lf||0,s=c.side;
    return[{x:a.x,y:a.y,z:this.land?this.land.liftAt(a.x,a.y):0,k:a.y},s?{x:c.mx,y:c.yB-2,z:f,k:c.yB-2}:{x:c.lo,y:c.mid,z:f,k:c.key},s?{x:c.mx,y:c.yT+3,z:c.z+f,k:c.yT+3}:{x:c.hi,y:c.mid,z:c.z+f,k:c.key},{x:h.x,y:h.y,z:h.z,k:h.dep}]}
  at(c,u,from){const Q=this.path(c,from),L=[0];for(let i=1;i<Q.length;i++)L.push(L[i-1]+Math.hypot(Q[i].x-Q[i-1].x,Q[i].y-Q[i-1].y,Q[i].z-Q[i-1].z));
    const s=clamp(u,0,1)*L[L.length-1];let i=1;while(i<Q.length-1&&L[i]<s)i++;const a=Q[i-1],b=Q[i],v=clamp((s-L[i-1])/((L[i]-L[i-1])||1),0,1),lerp=k=>a[k]+(b[k]-a[k])*v,y=lerp('y'),z=lerp('z'),key=i<3&&!c.side?c.key:lerp('k');
    return{x:lerp('x'),y:key,z:key-y+z,dx:b.x-a.x,gy:y,gz:z}}
  // (you at beat b, s: drawn up by its height, faint in a tower)
  put(p,b,s){const q=this.pos(b,s);p.x=q.x;p.y=q.dep;p.z=q.dep-q.y+q.z;p.hid=q.hid;return q}
  /* each moment (updateScene): your climb, your walk along the walk, and what a tap queued; true while you are up there or climbing
     (the streets' own moment not run), false on the ground */
  static step(S,d,mv,my){const w=S.walls,p=S.p;if(!w)return false;const X=BATTLEMENTS,o=p.on,run=Speed.scene(G.keys.shift?'sprint':'run');
    if(!o){if(mv||my){p.go=null;return false}const g=p.go&&p.go[0];if(!g||p.path&&p.path.length)return false;
      if(g.k==='path'){p.go.shift();const to=sceneNearOpen(S,g.x,g.y);p.path=to&&scenePath(S,Math.floor(p.x/TILE),Math.floor((p.y-1)/TILE),to[0],to[1]);p.goal=g.who||null;if(!p.path)p.go=null;return false}
      if(g.k==='up'){p.go.shift();if(Math.hypot(p.x-g.st.foot.x,p.y-g.st.foot.y)<X.near*2)w.climb(p,g.st,true);else p.go=null;return !!p.on}
      p.go=null;return false}
    p.moving=true;p.t+=d;
    if(o.k==='climb'){o.u+=(o.up?1:-1)*d/X.climb;const q=w.at(o.st,o.u,o.from);p.x=q.x;p.y=q.y;p.z=q.z;p.hid=false;if(Math.abs(q.dx)>.3)p.dir=(q.dx>0?1:-1)*(o.up?1:-1);
      if(o.up&&o.u>=1){p.on={k:'walk',b:o.st.b,s:o.st.s};w.put(p,o.st.b,o.st.s)}
      else if(!o.up&&o.u<=0){p.on=null;p.z=0;const f=o.from||o.st.foot;p.x=f.x;p.y=f.y}
      return true}
    let q=w.pos(o.b,o.s),ds=0;
    if(mv||my){p.go=null;const l=Math.hypot(mv,my),k=(mv*q.tx+my*q.ty)/l;if(Math.abs(k)>.2)ds=Math.sign(k)*run*d}
    else{const g=p.go&&p.go[0];if(g&&g.k==='s'){const r=w.gap(o.b,o.s,g.s);if(Math.abs(r)<1)p.go.shift();else ds=Math.sign(r)*Math.min(Math.abs(r),run*d)}
      else if(g&&g.k==='down'){p.go.shift();w.climb(p,g.st,false);return true}else if(g)p.go=null}
    if(!ds){p.moving=false;w.put(p,o.b,o.s);return true}
    const B=w.beats[o.b];o.s=B.closed?o.s+ds:clamp(o.s+ds,0,B.len);q=w.put(p,o.b,o.s);if(Math.abs(q.tx)>.3)p.dir=Math.sign(q.tx*ds);return true}
  // (start up (or down) stair c: from where you stand at its foot, or from the walk)
  climb(p,c,up){p.path=null;p.goal=null;p.on={k:'climb',st:c,u:up?0:1,up,from:up?{x:p.x,y:p.y}:null}}
  // (what E does here: a stair's foot or head near you, else a sentry beside you up there; null none)
  static prompt(S){const w=S&&S.walls,p=S&&S.p;if(!w||!p)return null;const X=BATTLEMENTS,o=p.on;
    if(!o){let best=null,bd=X.near*1.4;for(const c of w.stairs){const d=Math.hypot(p.x-c.foot.x,p.y-c.foot.y);if(d<bd){bd=d;best=c}}return best?{k:'up',st:best}:null}
    if(o.k!=='walk')return null;for(const c of w.stairs)if(c.b===o.b&&Math.abs(w.gap(o.b,o.s,c.s))<X.near)return{k:'down',st:c};
    for(const m of S.sentries||[])if(Math.hypot(m.x-p.x,m.y-p.y)<TALK_R)return{k:'sentry',o:m};return null}
  static label(w){return w.k==='up'?'Climb to the wall walk':w.k==='down'?'Go down':'Talk to the sentry'}
  static use(S,w){const p=S.p,W0=S.walls;p.go=null;if(w.k==='up')return W0.climb(p,w.st,true);if(w.k==='down')return W0.climb(p,w.st,false);
    const t=townBy(S.ref),X=BATTLEMENTS,line=X.say[Math.floor(hash(Math.floor(w.o.x),Math.floor(w.o.y),G.day)*X.say.length)%X.say.length];
    new Conversation(new GuardSpeaker({guard:true,race:t.races[0],x:w.o.x,y:w.o.y},t)).say(line).show({close:['scene-back',null,'Back to the walls']})}
  /* a tap (sceneClick, (x, y) on the scene, who: someone tapped): on the walk, along it or down and on; on a stair or the walk from
     the streets, up by it. false: not ours (the streets' own tap) */
  static click(S,x,y,who,gy=y){const w=S.walls,p=S.p;if(!w)return false;const X=BATTLEMENTS,o=p.on;if(o&&o.k==='climb')return true;
    const hit=w.stairs.find(c=>{const v=y+(c.lf||0),H=c.hit;return x>=H[0]&&x<=H[1]&&v>=H[2]&&v<=H[3]}),pk=who?null:w.near(x,y,true),on=pk&&pk.d<=X.pick?pk:null,
      by=(b,s)=>w.stairs.filter(c=>c.b===b).sort((u,v)=>Math.abs(w.gap(b,s,u.s))-Math.abs(w.gap(b,s,v.s)))[0],up=(c,then)=>[{k:'path',x:c.foot.x,y:c.foot.y},{k:'up',st:c},...then];
    if(!o){if(!hit&&!on)return false;const c=hit||by(on.b,on.s);if(!c)return false;p.path=null;p.goal=null;p.go=up(c,on&&!hit?[{k:'s',s:on.s}]:[]);return true}
    if(on&&on.b===o.b){p.go=[{k:'s',s:on.s}];return true}
    const c=by(o.b,o.s);if(!c)return true;const down=[{k:'s',s:c.s},{k:'down',st:c}];
    if(hit&&hit!==c){p.go=[...down,...up(hit,[])];return true}if(hit===c){p.go=down;return true}
    if(on){const c2=by(on.b,on.s);p.go=c2?[...down,...up(c2,[{k:'s',s:on.s}])]:down;return true}
    p.go=[...down,{k:'path',x:who?who.x:x,y:who?who.y-2:gy,who:who||null}];return true}
}
