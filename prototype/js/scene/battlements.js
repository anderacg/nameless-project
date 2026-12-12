'use strict';
/* ---------- up on the walls in peace (the owner, 2026-12-12: "Normally, Can we go up to the battlement?", yes; its numbers:
   data/scenes.js BATTLEMENTS) ----------
   A walled holding walked on foot (scene/town.js; its plan the map's own, scene/maplayout.js MapLayout) has stairs up the inside of
   its walls: a flight BATTLEMENTS.len tiles long against the inner face of a north stretch, on open ground you can walk to from its
   gate, with room to pass below it; on a north stretch (its inner face toward you) of each beat that has room, one nearest its
   middle and more every BATTLEMENTS.every px of it (every walled holding has one at least: tests/battlements.js). At a stair's foot (E, or a tap on the
   stair or the walk) you climb it, and walk the wall walk: the watch's own beats (world/wallwatch.js WatchGround, read off the map's
   ring; its plan px are the scene's own, less the plan's offset), along its lane at the walk's height, in and out of its towers by
   their walk doors (faint while inside), past its sentries (E: a word with one). At a stair's head you come down; a tap on the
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
    this.beats=G0.beats.map(b=>({pts:b.pts.map(([X,Y,z])=>({x:X-ox,y:Y-oy,z,dep:(G0.dep(X,Y)-G0.oy-f)*2+1-oy})),hid:b.hid,L:b.L,len:b.len,closed:b.closed}));
    this.lay(S)}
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
    for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=(i-x)/W;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,j=v*W+u;if(u>=0&&v>=0&&u<W&&v<H&&!seen[j]&&sceneOpen(S,u,v)){seen[j]=1;q.push(j)}}}return seen}
  /* (its stairs: against a north stretch's inner face, under a level run of its lane, len tiles of open ground in the row below the
     face with open ground below them too (room to pass), a tile at one end its foot, all of it reached from the gate; none by a
     door, a keeper or where you came in. The ones nearest each beat's middle first, every px apart; their tiles shut, folk off them) */
  lay(S){const X=BATTLEMENTS,T=TILE,L=S.lay,W=S.W,n=X.len,seen=WallWalk.reach(S),used=new Set(),st0=Math.floor(S.start.x/T)+Math.floor((S.start.y-1)/T)*W;
    const ground=(x,y)=>{const v=sceneAt(S,x,y);return (v===S_GROUND||v===S_PATH)&&L.inside(x,y)&&!used.has(y*W+x)&&y*W+x!==st0},face=(x,y)=>sceneAt(S,x,y)===S_SOLID&&(!!L.ring[y*W+x]||sceneAt(S,x,y-1)===S_SOLID),
      busy=(x,y)=>S.blds.some(b=>b.door&&Math.abs(b.door[0]-x)<=1&&Math.abs(b.door[1]-y)<=1)||S.npcs.some(o=>Math.abs(o.x-(x+.5)*T)<1.5*T&&Math.abs(o.y-(y+1)*T)<1.5*T);
    this.beats.forEach((B,b)=>{const can=[],lvl=(q,r)=>!r.hid&&Math.abs(r.y-q.y)<.5&&Math.abs(r.z-q.z)<.5;
      for(let v=0;v<=B.len;v+=T/2){const q=this.pos(b,v),tx=Math.floor(q.x/T);if(q.hid||Math.abs(q.ty)>.01)continue;let fy=-1;
        for(let d=1;d<=3;d++){const yy=Math.floor(q.y/T)+d;if(ground(tx,yy)&&face(tx,yy-1)){fy=yy;break}if(!face(tx,yy))break}if(fy<0)continue;
        for(const dir of [1,-1]){const x0=dir>0?tx:tx-n+1,foot=dir>0?x0-1:x0+n,span=[];let ok=ground(foot,fy)&&seen[fy*W+foot]&&!busy(foot,fy);
          for(let i=0;i<n&&ok;i++){const u=x0+i;if(!ground(u,fy)||!face(u,fy-1)||!ground(u,fy+1)||busy(u,fy))ok=false;else span.push(fy*W+u)}if(!ok)continue;
          const h=this.near(dir>0?(x0+n)*T-3:x0*T+3,q.y,false,b),e=h&&this.pos(b,h.s);if(!h||h.d>4||!lvl(q,e)||!lvl(q,this.pos(b,h.s-dir*n*T)))continue;
          can.push({b,s:h.s,dir,x0,fy,foot,span,z:Math.round(e.z)})}}
      const mid=B.closed?0:B.len/2;can.sort((u,v)=>Math.abs(this.gap(b,mid,u.s))-Math.abs(this.gap(b,mid,v.s)));
      const mine=[];for(const c of can){if(c.span.some(i=>used.has(i))||used.has(c.fy*W+c.foot)||mine.some(o=>Math.abs(this.gap(b,o.s,c.s))<X.every))continue;mine.push(c);c.span.forEach(i=>used.add(i));used.add(c.fy*W+c.foot)}
      this.stairs.push(...mine)});
    if(!this.stairs.length)return;
    // (their ground shut; the folk who wander off it, and any standing on it, moved)
    const tl=S.tiles=S.tiles.slice(),shut=new Set(this.stairs.flatMap(c=>c.span));for(const i of shut)tl[i]=S_SOLID;S.walk=S.walk.filter(([x,y])=>!shut.has(y*W+x));
    for(const o of S.folk){const i=Math.floor((o.y-1)/T)*W+Math.floor(o.x/T);if(shut.has(i)&&S.walk.length){const [x,y]=S.walk[(i*7)%S.walk.length];o.x=(x+.5)*T;o.y=(y+1)*T-3;o.path=null}}
    for(const c of this.stairs)this.stair(S,c)}
  // (a stair's shape and picture: its foot where you stand, its low and high ends, its face's foot line (yF), and a prop for the frame)
  stair(S,c){const X=BATTLEMENTS,T=TILE,D=X.depth,yF=c.fy*T,w=X.len*T,xa=c.x0*T,z=c.z,k=Math.max(2,Math.round(z/X.rise)),st=WallWalk.look(S.wall);
    Object.assign(c,{yF,xa,xb:xa+w,foot:{x:(c.foot+.5)*T,y:yF+T-3},lo:c.dir>0?xa+2:xa+w-2,hi:c.dir>0?xa+w-3:xa+3,mid:yF+(D>>1)+1,key:yF+D+.5});
    const img=mkc(w,z+D+2,g=>{for(let i=0;i<k;i++){const a=Math.round(w*i/k),b=Math.round(w*(i+1)/k),x=c.dir>0?a:w-b,ww=b-a,h=Math.round(z*(i+1)/k),top=z+1-h;
      rect(g,st[1],x,top+D,ww,h);rect(g,st[0],x,top,ww,D);rect(g,st[3],x,top,ww,1);rect(g,st[2],x,z+D,ww,1);rect(g,st[2],c.dir>0?x+ww-1:x,top+D,1,h)}});
    this.ents.push({prop:true,img,px:xa,py:yF-z-1,y:c.key})}
  // (a stair's colours by its wall: [tread, side, shade, edge])
  static look(wl){return wl>=2?['#b4ad9f','#8f897d','#5e5850','#d6d0c2']:['#8a6640','#6e5034','#3a2818','#a2804e']}
  // (the climb's way: from where you stood to its foot, up it, onto the walk at its head; at u of it (0 the foot, 1 the head): where you are)
  path(c,from){const h=this.pos(c.b,c.s),a=from||c.foot;return[{x:a.x,y:a.y,z:0,k:a.y},{x:c.lo,y:c.mid,z:0,k:c.key},{x:c.hi,y:c.mid,z:c.z,k:c.key},{x:h.x,y:h.y,z:h.z,k:h.dep}]}
  at(c,u,from){const Q=this.path(c,from),L=[0];for(let i=1;i<Q.length;i++)L.push(L[i-1]+Math.hypot(Q[i].x-Q[i-1].x,Q[i].y-Q[i-1].y,Q[i].z-Q[i-1].z));
    const s=clamp(u,0,1)*L[L.length-1];let i=1;while(i<Q.length-1&&L[i]<s)i++;const a=Q[i-1],b=Q[i],v=clamp((s-L[i-1])/((L[i]-L[i-1])||1),0,1),lerp=k=>a[k]+(b[k]-a[k])*v,y=lerp('y'),z=lerp('z'),key=i<3?c.key:lerp('k');
    return{x:lerp('x'),y:key,z:key-y+z,dx:b.x-a.x}}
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
  static click(S,x,y,who){const w=S.walls,p=S.p;if(!w)return false;const X=BATTLEMENTS,o=p.on;if(o&&o.k==='climb')return true;
    const hit=w.stairs.find(c=>x>=c.xa-2&&x<=c.xb+2&&y>=c.yF-c.z-2&&y<=c.yF+X.depth+3),pk=who?null:w.near(x,y,true),on=pk&&pk.d<=X.pick?pk:null,
      by=(b,s)=>w.stairs.filter(c=>c.b===b).sort((u,v)=>Math.abs(w.gap(b,s,u.s))-Math.abs(w.gap(b,s,v.s)))[0],up=(c,then)=>[{k:'path',x:c.foot.x,y:c.foot.y},{k:'up',st:c},...then];
    if(!o){if(!hit&&!on)return false;const c=hit||by(on.b,on.s);if(!c)return false;p.path=null;p.goal=null;p.go=up(c,on&&!hit?[{k:'s',s:on.s}]:[]);return true}
    if(on&&on.b===o.b){p.go=[{k:'s',s:on.s}];return true}
    const c=by(o.b,o.s);if(!c)return true;const down=[{k:'s',s:c.s},{k:'down',st:c}];
    if(hit&&hit!==c){p.go=[...down,...up(hit,[])];return true}if(hit===c){p.go=down;return true}
    if(on){const c2=by(on.b,on.s);p.go=c2?[...down,...up(c2,[{k:'s',s:on.s}])]:down;return true}
    p.go=[...down,{k:'path',x:who?who.x:x,y:who?who.y-2:y,who:who||null}];return true}
}
