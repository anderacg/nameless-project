'use strict';
// Rebuild roads from their original paths when a wall changes. Reconstruct these paths from the lots on load.
const RING_ROADS=new WeakMap();
const RingRoads={busy:false,
  // (a holding's plan if it has walls, drawn or not; null: none)
  planOf(t){return t&&t.lots&&!t.gone&&wallOf(t)>0?MapPlan.of(t):null},
  // (what they are led for: each walled holding's plan's key)
  want(){return TOWNS.filter(t=>t.lots&&!t.gone&&wallOf(t)>0).map(t=>t.name+':'+MapPlan.key(t)).join(';')},
  sig(m=WM){const s=RING_ROADS.get(m);return s?s.sig:''},
  // (what is laid by the plans as they stand: each ring's line, its ways and its led. A lot more within a ring (a heart's well,
  // stood once the tracks are laid: lots.js heartNooks) makes its plan anew but seldom another: then nothing is led again)
  mark(){return TOWNS.map(t=>{const p=this.planOf(t);return p?t.name+':'+p.shut.join()+'|'+p.open.join()+'|'+p.led.map(l=>[l.ri,l.lo,l.hi,+l.fwd,l.tiles.join('.')].join(':')).join(';'):''}).join('/')},
  // (taken up: the tiles as they were, each road as the generator laid it)
  up(m=WM){const s=RING_ROADS.get(m);if(!s)return;for(let k=s.laid.length-1;k>=0;k--){const i=s.laid[k];m.kind[i]=s.was[k];m.feat[i]=s.fe[k]}
    for(const rd of m.roads)if(rd.gen){rd.path=rd.gen.path;rd.line=rd.gen.line;delete rd.gen}
    for(const rd of m.roads)if(rd.orig){rd.path=rd.orig.path;rd.line=rd.orig.line;delete rd.orig}MapPlan.rd=null;RING_ROADS.delete(m)},
  // (led: every walled holding's plan made afresh and its led laid. The estates' tracks must be up. A map with no walled
  // holding is noted too: its holdings are laid out on it)
  lead(){const m=WM;this.up(m);const sig=this.want(),s={sig,laid:[],was:[],fe:[],mark:''},by=new Map(),cuts=[];RING_ROADS.set(m,s);if(!sig){s.mark=this.mark();return}
    const set=(i,k,f)=>{s.laid.push(i);s.was.push(m.kind[i]);s.fe.push(m.feat[i]);m.kind[i]=k;m.feat[i]=f};
    this.raised(m,set);MapPlan.kept=new WeakMap();
    for(const t of TOWNS){const p=this.planOf(t);if(p)for(const l of p.led){if(!by.has(l.ri))by.set(l.ri,[]);by.get(l.ri).push({l,p})}}
    // (what is laid new of a led way: its link, and what it runs on over where no road ran, a gate moved along its wall
    // (MapPlan#reseat) with the walk in behind it)
    const old=new Set(m.roads.flatMap(rd=>rd.path)),laid=l=>{let n=l.link.length;for(let k=n;k<l.tiles.length;k++)if(!old.has(l.tiles[k]))n=k+1;return n>l.link.length?l.tiles.slice(0,n+1):l.link};
    // (each road: its stretches that give way, in its path's own order (one that would run into the one before it: left), and
    // its line cut on the tiles it leaves outside the walls)
    by.forEach((L,ri)=>{const rd=m.roads[ri],P=rd.path,n=P.length,
        C=L.map(({l,p})=>l.fwd?{lo:l.lo,hi:l.hi,tiles:l.tiles,l,p}:{lo:n-1-l.hi,hi:n-1-l.lo,tiles:l.tiles.slice().reverse(),l,p}).sort((a,b)=>a.lo-b.lo).filter((c,k,A)=>!k||c.lo>A[k-1].hi),out=[];
      let at=0;for(const c of C){for(let k=at;k<c.lo;k++)out.push(P[k]);out.push(...c.tiles);at=c.hi+1}for(let k=at;k<n;k++)out.push(P[k]);
      // (a planned curtain's (world/castleplan.js): what ran on within goes too, no lane across its yard to a wall; its line cut
      // a tile wide there, as a line aslant runs beside its tiles)
      const path=out.filter((v,k)=>!k||v!==out[k-1]),on=new Set(path),gone=new Set(),wide=new Set();
      for(const c of C)for(let k=c.lo;k<=c.hi;k++){const v=P[k],inn=c.p.side(v)<0;if(on.has(v)||inn&&!c.p.plan)continue;gone.add(v);
        if(inn)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const w=v+j*MW+i;if(w>=0&&w<MW*MH&&!on.has(w)&&c.p.side(w)<0)wide.add(w)}}
      for(const v of gone)wide.add(v);
      let line=rd.line.flatMap(l=>RingRoads.cut(l,wide));for(const c of C){c.link=laid(c.l);if(c.link.length)line=RingRoads.join(line,RingRoads.bends([c.l.at,...c.link],true))}
      rd.gen={path:P,line:rd.line};rd.path=path;rd.line=line;cuts.push([rd,gone,C])});
    // (a road's tile no road runs on now: open ground; but a crossing's own, a bridge that carries no road now: WM.crossings)
    const used=new Set();for(const rd of m.roads)for(const v of rd.path)used.add(v);for(const c of m.crossings||[])for(const v of [c.i,c.j,...c.tiles])used.add(v);
    for(const [rd,gone,C] of cuts){const great=rd.kind==='road';for(const v of gone)if(!used.has(v)&&m.kind[v]===T_ROAD)set(v,T_OPEN,m.feat[v]&~192);
      for(const c of C)for(const v of c.link){const f=m.feat[v];if(m.kind[v]!==T_ROAD)set(v,T_ROAD,great?f&~128|64:f|128);else if(great&&!(f&64))set(v,T_ROAD,f&~128|64)}}
    s.mark=this.mark();ROAD_PAINT=null;if(typeof RoadBand!=='undefined')RoadBand.touch();if(typeof WorldArt!=='undefined'&&WorldArt.plan)WorldArt.plan=null},
  // Reroute before MapPlan reads these roads. Keep the original paths for reloads.
  leadOf(plan, path) {
    const {t, box, at, mgate, ways} = plan;
    if (!at || !mgate || plan.originalGate == null) return null;
    const gate = at[1] * MW + at[0], main = mgate[1] * MW + mgate[0];
    const distance = i => Math.abs(i % MW - t.tx) + Math.abs(Math.floor(i / MW) - t.ty);
    const reversed = path.length > 1 && distance(path[0]) < distance(path[path.length - 1]);
    const incoming = reversed ? path.slice().reverse() : path;
    const inside = (x, y) => x >= box.x0 - 1 && x <= box.x1 + 1 && y >= box.y0 - 1 && y <= box.y1 + 1;
    const entry = incoming.findIndex(i => inside(i % MW, Math.floor(i / MW)));
    const exit = incoming.indexOf(main);
    if (entry < 1 || exit < entry || incoming[entry] === gate) return null;

    const [dx, dy] = CastlePlan.OUT[plan.f];
    const approach = gate + dy * MW + dx;
    const margin = CASTLE_PLANS.lines.raise.room + 4;
    const open = (x, y) => {
      if (inside(x, y) || x < box.x0 - margin || x > box.x1 + margin ||
          y < box.y0 - margin || y > box.y1 + margin) return false;
      const i = y * MW + x;
      return !(OCC && OCC[i] > 0) && (CastlePlan.dry(i) || tiles[i] === T_ROAD);
    };
    const outer = this.pathToGate(incoming[entry - 1], approach, open);
    const from = ways.indexOf(gate), to = ways.indexOf(main);
    if (!outer || from < 0 || to < from) return null;
    const link = [...outer, ...ways.slice(from, to + 1)];
    const route = [...incoming.slice(0, entry - 1), ...link, ...incoming.slice(exit + 1)];
    const keep = new Set(route);
    const gone = incoming.slice(entry - 1, exit + 1).filter(i => !keep.has(i));
    return {path: reversed ? route.reverse() : route, gone, link};
  },

  // Four-way BFS. The existing road tile can be occupied even when its neighbours must be clear.
  pathToGate(start, goal, open) {
    const previous = new Map([[start, -1]]), queue = [start];
    for (let head = 0; head < queue.length && !previous.has(goal); head++) {
      const tile = queue[head], x = tile % MW, y = Math.floor(tile / MW);
      for (const [dx, dy] of CastlePlan.OUT) {
        const nx = x + dx, ny = y + dy, next = ny * MW + nx;
        if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || previous.has(next) || !open(nx, ny)) continue;
        previous.set(next, tile);
        if (next === goal) break;
        queue.push(next);
      }
    }
    if (!previous.has(goal)) return null;
    const path = [];
    for (let i = goal; i >= 0; i = previous.get(i)) path.push(i);
    return path.reverse();
  },

  raised(m,set){for(const t of TOWNS){const P=t.lots&&!t.gone&&wallOf(t)>0&&CastlePlan.of(t);if(!P||t.kind!=='castle'||P.originalGate==null)continue;
    for(const rd of m.roads){if(rd.est||rd.a!==t.name&&rd.b!==t.name)continue;const w=this.leadOf(P,rd.path);if(!w)continue;
      const great=rd.kind==='road',gone=new Set(w.gone);rd.orig={path:rd.path,line:rd.line};rd.path=w.path;
      rd.line=RingRoads.join(rd.line.flatMap(l=>RingRoads.cut(l,gone)),RingRoads.bends(w.link));
      const used=new Set();for(const o of m.roads)for(const v of o.path)used.add(v);
      for(const v of gone)if(!used.has(v)&&m.kind[v]===T_ROAD)set(v,T_OPEN,m.feat[v]&~192);
      for(const v of w.link){const f=m.feat[v];if(m.kind[v]!==T_ROAD)set(v,T_ROAD,great?f&~128|64:f|128)}}}
    MapPlan.rd=null},
  // (led again where what they were led for has changed: a ring raised or razed, a building more within one that moves its
  // line or its ways (mark; one that does not: only noted); the estates' tracks with them, as a loaded game lays them (lots.js
  // occRebuild). True: they were)
  sync(){if(this.busy||typeof WM==='undefined'||!WM||!TOWNS.length||TOWNS.some(t=>!t.lots))return false;const m=WM,w=this.want(),s=RING_ROADS.get(m);
    // (never on a map its holdings were not laid out on: a test's, another map put under them)
    if(!s||w===s.sig)return false;if(this.mark()===s.mark){s.sig=w;return false}
    this.relay();return true},
  // (the tracks taken up, the roads led again and the tracks laid again on them, every holding's in TOWNS' order, as a load lays them)
  relay(){this.busy=true;try{tracksUp(WM);pensBack();this.lead();for(const t of TOWNS)Layout.of(t).face();for(const t of TOWNS)Layout.of(t).tracks(true);tracksDone();if(typeof WorldArt!=='undefined'&&WorldArt.forget)WorldArt.forget(0,0,MW*TILE,MH*TILE)}finally{this.busy=false}},
  // (a line [x, y, ...] (tiles) cut where it runs over the tiles of gone: the pieces left, two points each or more)
  cut(l,gone){const o=[],at=(x,y)=>gone.has(Math.floor(y)*MW+Math.floor(x));let c=[],was=at(l[0],l[1]);const end=()=>{if(c.length>=4)o.push(c);c=[]};if(!was)c.push(l[0],l[1]);
    for(let j=2;j<l.length;j+=2){const ax=l[j-2],ay=l[j-1],x=l[j],y=l[j+1],n=Math.max(1,Math.ceil(Math.hypot(x-ax,y-ay)*5));
      for(let q=1;q<=n;q++){const px=q===n?x:ax+(x-ax)*q/n,py=q===n?y:ay+(y-ay)*q/n,g=at(px,py);
        if(g&&!was){if(q>1)c.push(ax+(x-ax)*(q-1)/n,ay+(y-ay)*(q-1)/n);end()}else if(!g&&was)c=[px,py];else if(!g&&q===n)c.push(x,y);
        was=g}}
    end();return o},
  // (a run of tiles as a line: its ends' middles and each where it turns; lots: and the tiles to either side of a turn round a lot's
  // corner, so the art's rounding of it keeps off the lot: Elderglen's drill ground, 2027-01-02)
  bends(T,lots){const c=v=>[v%MW+.5,(v-v%MW)/MW+.5],o=[...c(T[0])];for(let k=1;k<T.length-1;k++)if(T[k]-T[k-1]!==T[k+1]-T[k])o.push(...(lots&&OCC&&OCC[T[k-1]+T[k+1]-T[k]]>0?[T[k-1],T[k],T[k+1]]:[T[k]]).flatMap(c));if(T.length>1)o.push(...c(T[T.length-1]));return o},
  // (a new stretch joined to the piece of the line that ends by its start, RING_JOIN tiles at most; none: a line of its own)
  join(line,pts){let best=RING_JOIN,bi=-1,be=0;line.forEach((l,i)=>{for(const e of [0,1]){const d=Math.hypot((e?l[l.length-2]:l[0])-pts[0],(e?l[l.length-1]:l[1])-pts[1]);if(d<best){best=d;bi=i;be=e}}});
    if(bi<0)return line.concat([pts]);const l=line[bi],a=[];if(be)a.push(...l);else for(let j=l.length-2;j>=0;j-=2)a.push(l[j],l[j+1]);
    line[bi]=a.concat(best<.3?pts.slice(2):pts);return line}
};
const RING_JOIN=1.5;
// (a world goes in: what was led on it taken up, after the estates' tracks laid over it (lots.js, loaded before this))
onWorld(m=>RingRoads.up(m));
