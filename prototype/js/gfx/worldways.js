'use strict';
// Draw waterways and roads from the world plan. All widths here use map pixels unless scaled by WAY_LP.

// (game px a lab px: WORLD_WAYS is in the lab's px, two a game px)
const WAY_LP=.5;
const wsm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
/* the plan's ways, made once (P.ways): every river and brook a curve: its points (x, y, game px), each point's half-width hw (game
   px), its surface's level lv and its depth dp (levels, down the middle); the segments SA (ax, ay, bx, by, ha, hb: game px) and
   each one's first point SP; the roads' segments RA (as SA, from P.segs) with their kind and how far along their line each starts
   (RL), and each one's material (RM: world/roadband.js ROAD_MATS) and how paved it is (RP, 0-1: RoadBand.pave) at its middle, and
   whose paving it is (RS: an index of looks, wayLook); after the world's roads (the first nW), each holding's own ways (townWays); mouth: the river tiles beside the sea or a lake (their water as the shore has it) */
/* a holding's own ways, as drawn (WORLD_WAYS.town; the owner, 2026-12-25: "recheck all the roads and path in towns, holdings ...
   make it connect to structures", "City or high prospect holdings should have a very well foundations and city roads or ground
   tiles like in stone or city pavement"). Drawing only: nothing of the world's roads, its lots or its walking changes.
   - townGrade(t): how well it is built, 0 to 3: its kind's, one more when rich, one less when poor (its standing, t.wg).
   - TownWays: its standing by its prosperity, kept on it and saved (holding.js saveRec: the painter's workers read it too), a
     band between going up and coming down so its streets are not relaid day by day; each day (Systems 'town ways', after the
     economy's) the ground of a holding whose grade changed is painted again.
   - townLanes(P): the ways from each holding's doors to its streets, a list a holding in TOWNS' order, made once a plan
     (lots.js lotLanes: every building's, its heart's ground a way too, one lane joining another).
   - townWays(P): every holding's ways for the roads' painter, each {p: its points (game px), hw, mat, pv, t}: its lanes, by its
     grade a footpath, a dirt lane, gravel, stone setts; a town's and a city's square paved, in bands with a border course round
     it; a city's buildings each on a paved walk, its foundation's apron.
   - wayLook(t, ci, solid): the paving of holding t's people in climate ci (WORLD_WAYS.road.looks; none: the Vale's), made once
     each; solid: of stone whatever the land (a square: its lanes may be boardwalks over a marsh, its square is built up) */
const townGrade=t=>Math.max(0,Math.min(3,(WORLD_WAYS.town.grade[t.kind]||0)+(t.wg|0)));
class TownWays{
  // (its standing: 1 rich, -1 poor, 0 neither; rich from rich[0] up and until under rich[1], poor under poor[0] and until over poor[1])
  static standing(t){const T=WORLD_WAYS.town,p=t.pros==null?50:t.pros,w=t.wg|0;return w>0?(p<T.rich[1]?0:1):w<0?(p>T.poor[1]?0:-1):p>=T.rich[0]?1:p<T.poor[0]?-1:0}
  // (a day: every holding's standing; one whose grade is not the one last seen painted again)
  static day(){for(const t of TOWNS){const was=t._wg??townGrade(t),w=TownWays.standing(t);if(w)t.wg=w;else delete t.wg;const g=townGrade(t);if(g!==was)TownWays.repaint(t);t._wg=g}}
  static repaint(t){const R=WORLD_WAYS.town.reach+4;if(typeof WorldArt!=='undefined')WorldArt.invalidate({x:t.tx-R,y:t.ty-R,w:R*2+1,h:R*2+1})}
}
Systems.add({name:'town ways',order:{day:112},day:()=>TownWays.day()});
const townLanes=P=>P.lanes||(P.lanes=TOWNS.map(t=>lotLanes(t,(x,y)=>artRoadNear(P,x,y),{all:true,heart:true,join:true,max:WORLD_WAYS.town.reach})));
function townWays(P){const T=WORLD_WAYS.town,out=[];if(!P.ST)return out;// (a plan with no index of its roads, a test's bare one: none)
  const LN=townLanes(P);
  TOWNS.forEach((t,ti)=>{const g=townGrade(t),[lw,lm,lp]=T.lane[g],S=T.square[g],K=T.walk[g],h=heartBox(t),way=(p,hw,mat,pv,solid)=>out.push({p,hw,mat,pv,t,solid});
    // (its square: bands east and west, a border course down each end)
    if(h&&S&&h.k!=='green'){const B=T.band,x0=h.x*TILE+B.hw,x1=(h.x+h.w)*TILE-B.hw,y0=h.y*TILE+B.hw,y1=(h.y+h.h)*TILE-B.hw,n=Math.max(1,Math.round((y1-y0)/B.gap));
      for(let k=0;k<=n;k++){const y=y0+(y1-y0)*k/n;way([[x0,y],[x1,y]],B.hw,S[0],S[1],true)}
      if(y1>y0)for(const x of [x0,x1])way([[x,y0],[x,y1]],B.hw,S[0],S[1],true)}
    for(const p of LN[ti])way(p,lw,lm,lp);
    if(K)for(const l of t.lots||[]){if(l.st==='ruined'||l.k==='nook'||l.k==='centre'||!l.type||!(l.k==='house'||l.k==='dwelling'||INNER.includes(l.k)))continue;
      const a=l.x*TILE-K[0],b=l.y*TILE-K[0],c=(l.x+l.n)*TILE+K[0],d=(l.y+l.n)*TILE+K[0];way([[a,b],[c,b],[c,d],[a,d],[a,b]],K[1],K[2],K[3])}});
  return out}
const WAY_LOOKS=new Map();
function wayLook(t,ci,solid){const L=WORLD_WAYS.road.looks,cu=t&&typeof holdingCulture==='function'?holdingCulture(t):'vale',C=L.clim[CLIMS[ci]]||{},pl=!solid&&C.plank,k=cu+':'+ci+(pl?'p':'');let v=WAY_LOOKS.get(k);if(v)return v;
  const b=pl||L[cu]||L.vale,m=c=>C.tint&&!pl?tmix(c,C.tint[0],C.tint[1]):c;
  v={...WORLD_WAYS.road.pave,...b,col:b.col.map(m),kerb:m(b.kerb)};WAY_LOOKS.set(k,v);return v}
// Merge adjacent stream tiles into the wide channel to avoid a thin strip of land between them.
function riverWide(i){const Rv=WM.river,w=Rv[i]&3;if(w>=2)return true;if(!w||tiles[i]!==T_WATER)return false;const x=i%MW,y=(i-x)/MW;
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH&&(Rv[v*MW+u]&3)>=2&&tiles[v*MW+u]===T_WATER)return true}return false}
// A line that steps out to a tile and straight back leaves a round knob beside the road: that step is dropped (spur: the
// longest one dropped, game px; a longer one is a way of its own). Returns the line's points, one alone when nothing is left.
function dropRoadSpurs(points, spur) {
  const p = points.slice();
  for (let i = 2; i + 3 < p.length; ) {
    const ax = p[i] - p[i - 2],
      ay = p[i + 1] - p[i - 1],
      bx = p[i + 2] - p[i],
      by = p[i + 3] - p[i + 1],
      a = Math.hypot(ax, ay),
      b = Math.hypot(bx, by);
    if (!a || !b || (Math.min(a, b) <= spur && ax * bx + ay * by < -0.7 * a * b)) {
      p.splice(i, 2);
      if (i > 2) i -= 2;
    } else i += 2;
  }
  return p.length === 4 && p[0] === p[2] && p[1] === p[3] ? p.slice(0, 2) : p;
}
// A material boundary is a fixed endpoint even when both roads meet at exactly the same pixel.
// (skip: a flag a piece; a flagged piece is left out and ends its run: a road's stray tiles, RoadGeometry strays)
function smoothRoadRuns(source, estateFlags, passes, skip) {
  const segments = [], estates = [];
  for (let start = 0; start < source.length;) {
    if (skip?.[start / 5]) { start += 5; continue; }
    const kind = source[start + 4];
    const estate = estateFlags?.[start / 5] ?? 0;
    let end = start + 5;
    while (end < source.length && source[end] === source[end - 3] && source[end + 1] === source[end - 2] &&
           source[end + 4] === kind && (estateFlags?.[end / 5] ?? 0) === estate && !skip?.[end / 5]) {
      end += 5;
    }
    let points = [source[start], source[start + 1]];
    for (let i = start; i < end; i += 5) points.push(source[i + 2], source[i + 3]);
    points = dropRoadSpurs(points, WORLD_WAYS.road.spur);
    if (points.length > 4) points = smoothRoadLine(points, passes);
    for (let i = 2; i < points.length; i += 2) {
      segments.push(points[i - 2], points[i - 1], points[i], points[i + 1], kind);
      estates.push(estate);
    }
    start = end;
  }
  return {segments, estates};
}

// (a brook's wander L px along it, -1 to 1: long uneven bends, some reaches nearly straight, a short wriggle on them)
function brookBend(L,id){const R=WORLD_WAYS.river.run;return (wnoise1(L/R.bend[0],id*3.7,501)-.5)*2.4*(.3+.7*wnoise1(L/(R.bend[0]*2.5),id*1.9,502))+(wnoise1(L/R.bend[1],id*2.3,503)-.5)*R.wriggle}
function waysOf(P){if(P.ways)return P.ways;
  const V=WORLD_WAYS.river,Rv=WM.river,LV=WM.lv||(WM.lv=reliefOf(WM)),N=MW*MH,X=[],Y=[],HW=[],LL=[],DP=[],SP=[],SA=[];
  // Smooth the river centreline while retaining its width, depth and elevation.
  const simplify=(pts,eps)=>{const n=pts.length;if(n<3)return pts;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
    while(st.length){const [a,b]=st.pop(),ax=pts[a][0],ay=pts[a][1],dx=pts[b][0]-ax,dy=pts[b][1]-ay,l=Math.hypot(dx,dy)||1;let m=-1,md=eps;
      for(let k=a+1;k<b;k++){const d=Math.abs((pts[k][0]-ax)*dy-(pts[k][1]-ay)*dx)/l;if(d>md){md=d;m=k}}if(m>=0){keep[m]=1;st.push([a,m],[m,b])}}
    return pts.filter((_,k)=>keep[k])};
  const bw=V.brook[1]*WAY_LP,curve=(pts,id,big)=>{let p=big?simplify(pts,V.simp*TILE):pts;if(p.length<2)return;
    for(let it=0;it<3;it++){const o=[p[0]];for(let k=0;k+1<p.length;k++){const a=p[k],b=p[k+1];o.push(a.map((v,j)=>j===3?a[3]:v*.75+b[j]*.25),a.map((v,j)=>j===3?b[3]:v*.25+b[j]*.75))}o.push(p[p.length-1]);p=o}
    const n=p.length,k0=X.length;let L=0;
    // (its meanders by the one-lattice noise, wnoise1: the river's course as it always ran, its crossings' bridges laid to it)
    for(let k=0;k<n;k++){if(k)L+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);const a=p[Math.max(0,k-1)],b=p[Math.min(n-1,k+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,
        f=Math.min(1,k/10,(n-1-k)/10),o=(big?((wnoise1(L/V.meanderL,id*3.7,501)-.5)*2*(.2+.8*wnoise1(L/(V.meanderL*3),id*1.9,502))+(wnoise1(L/(V.meanderL*.35),id*2.3,503)-.5)*.9):brookBend(L,id))*Math.max(0,Math.min((big?V.meanderBig:V.meander)*WAY_LP,p[k][5]))*f;
      X.push(p[k][0]-dy/l*o);Y.push(p[k][1]+dx/l*o);HW.push(big||p[k][2]>bw?p[k][2]:Math.min(bw,p[k][2]*(1+(wnoise1(L/V.run.wide[0],id*1.3,505)-.5)*2*V.run.wide[1])));LL.push(p[k][3]);DP.push(p[k][4])}
    for(let k=k0;k+1<X.length;k++){SP.push(k);SA.push(X[k],Y[k],X[k+1],Y[k+1],HW[k],HW[k+1])}};
  // (a tile's point: its middle, a river two tiles wide the middle of its 2 x 2)
  const sea=i=>tiles[i]===T_WATER&&!(Rv[i]&3),mid=(i,w)=>{const x=i%MW,y=(i-x)/MW,o=w===2?16:8;return [x*TILE+o,y*TILE+o]};
  const mouth=new Uint8Array(N);for(let i=0;i<N;i++){if(!(Rv[i]&3)||sea(i))continue;const x=i%MW,y=(i-x)/MW;
    for(let b=-1;b<=1&&!mouth[i];b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u>=0&&v>=0&&u<MW&&v<MH&&sea(v*MW+u)){mouth[i]=1;break}}}
  // (the water as drawn along a line from (x, y) the way (ux, uy), h game px each way: the rivers' bands (SA: nearer a river's line
  //  than its half-width, as the painter has it) and the still water as its corners have it (a lake's, the sea's, a river's mouth:
  //  a tile's corner is water where most of its four tiles are, and those not mostly a wide river's, whose water is its band:
  //  tileground.js tgCorners; the shore half way between a wet corner and a dry one, so a strait one tile wide may be drawn all
  //  sand): from where to where along it [s0, s1]; null: none. A guess: the painter's shore is ragged; bridgePic fits the picture)
  const watT=(tx,ty)=>{const i=Math.max(0,Math.min(MH-1,ty))*MW+Math.max(0,Math.min(MW-1,tx));return tiles[i]!==T_WATER?0:!(Rv[i]&3)||mouth[i]?1:riverWide(i)?2:0},
    cornerWet=(cx,cy)=>{let n=0,nr=0;for(let q=-1;q<=0;q++)for(let p=-1;p<=0;p++){const w=watT(cx+p,cy+q);if(w)n++;if(w===2)nr++}return (n>2||n===2&&hs(cx,cy,611)<.5)&&nr*2<n?1:0},
    stillAt=(px,py)=>{const cx=Math.floor(px/TILE),cy=Math.floor(py/TILE),u=px/TILE-cx,v=py/TILE-cy;return (cornerWet(cx,cy)*(1-u)+cornerWet(cx+1,cy)*u)*(1-v)+(cornerWet(cx,cy+1)*(1-u)+cornerWet(cx+1,cy+1)*u)*v>=.5};
  // (a way into the sea or a lake on along its heading to the water as drawn (WORLD_WAYS.river.inlet): its end at least in px past
  //  the shore's line, which the painter's ragged beach strays from; its heading over its last back px, its last step being often a stub)
  const runOn=pts=>{let k=pts.length-1;const e=pts[k],[x,y]=e,I=V.inlet;while(k>0&&Math.hypot(x-pts[k][0],y-pts[k][1])<I.back)k--;
    const l=Math.hypot(x-pts[k][0],y-pts[k][1]);if(!l)return;const ux=(x-pts[k][0])/l,uy=(y-pts[k][1])/l,wet=s=>stillAt(x+ux*s,y+uy*s);
    let s0=0;if(wet(0)){while(s0>-I.reach&&wet(s0-1))s0--;if(s0<=-I.reach)return}else{while(s0<I.reach&&!wet(s0))s0++;if(s0>=I.reach)return}
    const s=s0+I.in;if(s<=0)return;for(let q=Math.max(0,s0);q<=s;q++)if(!wet(q))return;pts.push([x+ux*s,y+uy*s,e[2],e[3],e[4],e[5]])};
  for(const r of WM.rivers){const p=r.path.slice();if(r.mouth>=0&&p[p.length-1]!==r.mouth)p.push(r.mouth);let lv=1e9,w0=1;const pts=[];
    for(let k=0;k<p.length;k++){const i=p[k],own=Rv[i]&3,w=k<r.path.length?Math.max(1,Math.min(r.width,own||w0)):w0;w0=w;lv=Math.min(lv,LV[i]);
      const [x,y]=mid(i,own&&!sea(i)?own:w),hw=V.hw[w]*WAY_LP;pts.push([x,y,hw,lv,V.depth[w]*(.75+.5*k/Math.max(1,p.length-1)),(w===1?13:w===2?22:30)-hw])}// (deeper downstream, the lab's)
    // (its mouth on the sea or a lake: wider into it)
    if(sea(r.mouth))for(let k=Math.max(0,pts.length-3);k<pts.length;k++)pts[k][2]*=V.mouth;
    if(sea(r.mouth))runOn(pts);
    // (the tarn it rises from on high ground, the lab's: a pool at its head)
    if(pts.length>2&&pts[0][3]>=V.tarn.lv){pts[0][2]*=V.tarn.w;pts[1][2]*=(1+V.tarn.w)/2}
    curve(pts,r.id,true)}
  // the brooks (painted only: no tile of water; worldgen.js genBrook): from each head down its flow to the river, the water or the
  // brook it runs into, as wide as its flow
  const B=GEN_RIVER.brook,F=WM.flow,isB=i=>{const t=tiles[i];return t!==T_WATER&&t!==T_MOUNT&&!(Rv[i]&3)&&(F[i]&31)>=B},
    down=i=>{const [dx,dy]=DIR8[F[i]>>5]||[0,1],x=i%MW+dx,y=((i/MW)|0)+dy;return x>=0&&y>=0&&x<MW&&y<MH?y*MW+x:-1};
  // (a brook into a river on to the river's own line, the nearest within river.inlet.reach of its end: the 2 x 2 a river's tile is taken
  //  for (mid) may lie on its bank, where a brook stopped short of the water; one that ends in the river's band as it is)
  const NR=SA.length,joinRiver=pts=>{const e=pts[pts.length-1],[x,y]=e;let bd=V.inlet.reach,to=null;
    for(let q=0;q<NR;q+=6){const x1=SA[q],y1=SA[q+1],dx=SA[q+2]-x1,dy=SA[q+3]-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-x1-dx*t,y-y1-dy*t);
      if(d<SA[q+4]+(SA[q+5]-SA[q+4])*t)return;if(d<bd){bd=d;to=[x1+dx*t,y1+dy*t]}}
    if(to)pts.push([...to,...e.slice(2)])};
  const fed=new Uint8Array(N),seen=new Uint8Array(N);for(let i=0;i<N;i++)if(isB(i)){const j=down(i);if(j>=0)fed[j]=1}
  let bid=1000;const byRoad=(x,y,d)=>{for(let q=0;q<P.segs.length;q+=5){const x1=P.segs[q],y1=P.segs[q+1],dx=P.segs[q+2]-x1,dy=P.segs[q+3]-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-x1-dx*t,y-y1-dy*t)<d)return true}return false};
  for(let h=0;h<N;h++){if(!isB(h)||fed[h])continue;const pts=[];let i=h,lv=1e9;
    while(i>=0){const b=isB(i),own=Rv[i]&3,[x,y]=mid(i,own&&!sea(i)?own:1),q=Math.max(0,Math.min(1,((F[i]&31)-B)/2)),hw=(V.brook[0]+(V.brook[1]-V.brook[0])*q)*WAY_LP;
      lv=Math.min(lv,LV[i]);pts.push([x,y,b?hw:pts.length?pts[pts.length-1][2]:hw,lv,V.depth[0],V.run.off-hw]);if(!b||seen[i])break;seen[i]=1;i=down(i)}
    // (narrow from its source, whole after run.grow tiles; the source a pool of its own, or the pond, lake or river it comes out of: its line begun in that water)
    {const from=[...DIR8.keys()].map(k=>genStep(WM,h,k)).find(j=>j>=0&&tiles[j]===T_WATER&&(WM.feat[j]&2)>0&&j!==i),R=V.run;
      for(let k=0;k<pts.length&&k<R.grow;k++)pts[k][2]*=R.thin+(1-R.thin)*k/R.grow;
      if(from!==undefined&&pts.length>1){const [x,y]=mid(from,1);pts.unshift([x,y,pts[0][2],Math.max(pts[0][3],LV[from]),V.depth[0],0])}
      else if(pts.length>2&&!byRoad(pts[0][0],pts[0][1],V.spring*2+WORLD_WAYS.road.hw[1]*WAY_LP)){const [a,b]=pts,at=(u,w)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,w,...a.slice(3)];a[2]=V.spring;pts.splice(1,0,at(.3,V.spring),at(.55,b[2]))}}
    if(i>=0&&sea(i))runOn(pts);else if(i>=0&&(Rv[i]&3))joinRiver(pts);
    curve(pts,bid++)}
  const RW = WORLD_WAYS.road.hw;
  const {segments: SX, estates: SE} = smoothRoadRuns(P.segs, P.segEst, WORLD_WAYS.road.bend, P.segStray);
  // Align each bridge with the crossing before fitting its banks.
  const BRG=[],FO=[],BW=WORLD_WAYS.bridge;
  // (the water as drawn along a line: wetSpan, with stillAt above)
  const wetSpan=(x,y,ux,uy,h)=>{const near=[];for(let q=0;q<SA.length;q+=6){const m=Math.max(SA[q+4],SA[q+5])+h+1;if(Math.min(SA[q],SA[q+2])>x+m||Math.max(SA[q],SA[q+2])<x-m||Math.min(SA[q+1],SA[q+3])>y+m||Math.max(SA[q+1],SA[q+3])<y-m)continue;near.push(q)}
    let s0=1e9,s1=-1e9;for(let s=-h;s<=h;s+=.5){const px=x+ux*s,py=y+uy*s;let w=stillAt(px,py);
      for(let j=0;j<near.length&&!w;j++){const q=near[j],x1=SA[q],y1=SA[q+1],dx=SA[q+2]-x1,dy=SA[q+3]-y1,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/l2));w=Math.hypot(px-x1-dx*t,py-y1-dy*t)<SA[q+4]+(SA[q+5]-SA[q+4])*t}
      if(w){if(s<s0)s0=s;if(s>s1)s1=s}}
    return s1>=s0?[s0,s1]:null};
  for(const c of WM.crossings){if(c.kind!=='bridge')continue;const ex=((c.i%MW)+.5)*TILE,ey=(((c.i/MW)|0)+.5)*TILE,fx=((c.j%MW)+.5)*TILE,fy=(((c.j/MW)|0)+.5)*TILE,al=Math.hypot(fx-ex,fy-ey)||1,ax=(fx-ex)/al,ay=(fy-ey)/al;
    let ux=ax,uy=ay,L=al-TILE+BW.over*2,diag=false,mx=(ex+fx)/2,my=(ey+fy)/2;const hw=(WORLD_WAYS.road.hw[1]-1)*WAY_LP;
    // Allow a slanted deck where the river crosses the road diagonally.
    if(c.tiles.every(t=>Rv[t]&3)){let bd=1e9,rx=0,ry=0;for(let q=0;q<SA.length;q+=6){const x1=SA[q],y1=SA[q+1],dx=SA[q+2]-x1,dy=SA[q+3]-y1,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((mx-x1)*dx+(my-y1)*dy)/l2)),d=Math.hypot(mx-x1-dx*t,my-y1-dy*t);if(d<bd){bd=d;rx=dx;ry=dy}}
      const rl=Math.hypot(rx,ry);if(bd<TILE*1.5&&rl>0){let nx=-ry/rl,ny=rx/rl;if(nx*ax+ny*ay<0){nx=-nx;ny=-ny}const sn=Math.round(Math.atan2(ny,nx)/(Math.PI/4))*(Math.PI/4),qx=Math.round(Math.cos(sn)*1e6)/1e6,qy=Math.round(Math.sin(sn)*1e6)/1e6,dot=qx*ax+qy*ay;
        if(dot>.5&&dot<.99&&Math.abs(Math.acos(Math.min(1,nx*ax+ny*ay))-Math.PI/4)<BW.diag){ux=qx;uy=qy;L=(al-TILE)*dot+BW.over*2;diag=true}}}
    // Clip the span to the painted banks.
    {const W=wetSpan(mx,my,ux,uy,al/2);if(W){const l=Math.max(BW.least,W[1]-W[0]+BW.over*2);if(l<L){const m=(W[0]+W[1])/2;mx+=ux*m;my+=uy*m;L=l}}}
    BRG.push({c,mx,my,ux,uy,L,hw,dk:bridgeDeck(c),stone:!!c.stone,diag,ex,ey,fx,fy,al,ax,ay});
    // (its road to its ends and on under it, cut away where water is drawn (bridgeOpen): never a gap in it where its picture is shorter)
    {const x1=mx-ux*L/2,y1=my-uy*L/2,x2=mx+ux*L/2,y2=my+uy*L/2;SX.push(ex,ey,x1,y1,1,x1,y1,x2,y2,1,x2,y2,fx,fy,1);SE.push(0,0,0)}}
  // (each holding's own ways after the world's: TW, each piece's way)
  const nW=SX.length/5,TW=[];for(const w of townWays(P))for(let j=1;j<w.p.length;j++){SX.push(w.p[j-1][0],w.p[j-1][1],w.p[j][0],w.p[j][1],0);SE.push(0);TW.push(w)}
  const S=SX,nR=S.length/5,RA=new Float32Array(nR*6),RK=new Uint8Array(nR),RL=new Float32Array(nR),RM=new Uint8Array(nR),RP=new Float32Array(nR),RS=new Uint8Array(nR),looks=[wayLook(null,0)];
  const lookOf=(t,x,y,solid)=>{const v=wayLook(t,climate[Math.max(0,Math.min(MH-1,Math.floor(y/TILE)))*MW+Math.max(0,Math.min(MW-1,Math.floor(x/TILE)))],solid);let i=looks.indexOf(v);if(i<0)i=looks.push(v)-1;return i};
  for(let k=0;k<nR;k++){const o=k*5,kd=S[o+4],road=kd<2?kd:(kd-2)&1,w=k<nW?null:TW[k-nW],hw=w?w.hw:RW[road]*WAY_LP,mx=(S[o]+S[o+2])/2,my=(S[o+1]+S[o+3])/2;RK[k]=road;RA.set([S[o],S[o+1],S[o+2],S[o+3],hw,hw],k*6);
    if(w){RP[k]=w.pv;RM[k]=w.mat;if(w.pv>0)RS[k]=lookOf(w.t,mx,my,w.solid)}
    else{RP[k]=SE[k]?0:RoadBand.pave(mx,my);RM[k]=RoadBand.matOf(road,SE[k],mx,my,RP[k]);if(RP[k]>0)RS[k]=lookOf(RoadBand.paver(mx,my),mx,my)}
    RL[k]=k&&S[o]===S[o-3]&&S[o+1]===S[o-2]?RL[k-1]+Math.hypot(S[o-3]-S[o-5],S[o-2]-S[o-4]):0}
  // (the land a river's, a ford's or a road's tile shows beside its way: its neighbours' (the woods' floor only where most are woods))
  const land=new Uint8Array(N);for(let i=0;i<N;i++){const t=tiles[i];land[i]=t;if(t!==T_WATER&&t!==T_FORD&&t!==T_ROAD)continue;const x=i%MW,y=(i-x)/MW,n={};let best=T_OPEN,bn=0;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=MW||v>=MH)continue;const q=tiles[v*MW+u];if(q!==T_OPEN&&q!==T_FOREST&&q!==T_HILL&&q!==T_MOUNT)continue;n[q]=(n[q]||0)+1;if(n[q]>bn){bn=n[q];best=q}}
    land[i]=best===T_FOREST&&bn<5?T_OPEN:best}
  // (each road's height along it, the lab's (roadOf): the land's under it, held to grade levels a game px either way over its runs and
  //  smoothed; raised to a bridge's deck within its ramp of each end, falling away from it at the grade: RZ, each segment's ends;
  //  RB, a segment within two ramps of a bridge's end: its raised sides an earth fill, never a wall)
  const LHf=landHeight(WM),RZ=new Float32Array(nR*2),RB=new Uint8Array(nR),G=WORLD_WAYS.road.grade,lvAt=(x,y)=>LHf(x*2,y*2),
    decks=WM.crossings.filter(c=>c.kind==='bridge').map(c=>{const d=bridgeDeck(c);return [((c.i%MW)+.5)*TILE,(((c.i/MW)|0)+.5)*TILE,((c.j%MW)+.5)*TILE,(((c.j/MW)|0)+.5)*TILE,d]});
  for(let k0=0;k0<nR;){let k1=k0;while(k1+1<nR&&RL[k1+1]>0)k1++;const px=[S[k0*5]],py=[S[k0*5+1]];for(let k=k0;k<=k1;k++){px.push(S[k*5+2]);py.push(S[k*5+3])}
    const n=px.length,z=px.map((x,i)=>lvAt(x,py[i])),d=[0];for(let i=1;i<n;i++)d.push(Math.hypot(px[i]-px[i-1],py[i]-py[i-1]));
    const lift=()=>{for(let i=0;i<n;i++)for(const [ax,ay,bx,by,dk] of decks)if(Math.hypot(px[i]-ax,py[i]-ay)<WORLD_WAYS.bridge.fill||Math.hypot(px[i]-bx,py[i]-by)<WORLD_WAYS.bridge.fill)z[i]=Math.max(z[i],dk)};
    for(let it=0;it<6;it++){for(let i=1;i<n;i++)z[i]=Math.min(Math.max(z[i],z[i-1]-G*d[i]),z[i-1]+G*d[i]);for(let i=n-2;i>=0;i--)z[i]=Math.min(Math.max(z[i],z[i+1]-G*d[i+1]),z[i+1]+G*d[i+1])}
    for(let it=0;it<2;it++){const q=z.slice();for(let i=0;i<n;i++){let a=0,m=0;for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++){a+=q[j];m++}z[i]=a/m}}
    lift();for(let it=0;it<3;it++){for(let i=1;i<n;i++)z[i]=Math.max(z[i],z[i-1]-G*d[i]);for(let i=n-2;i>=0;i--)z[i]=Math.max(z[i],z[i+1]-G*d[i+1])}
    const nearB=i=>decks.some(([ax,ay,bx,by])=>Math.min(Math.hypot(px[i]-ax,py[i]-ay),Math.hypot(px[i]-bx,py[i]-by))<2*WORLD_WAYS.bridge.ramp);
    for(let k=k0;k<=k1;k++){RZ[k*2]=z[k-k0];RZ[k*2+1]=z[k-k0+1];RB[k]=nearB(k-k0)||nearB(k-k0+1)?1:0}
    k0=k1+1}
  // A small stream passes underneath the road at a crossing.
  {const BB=WORLD_WAYS.bridge.brook,bmax=V.brook[1]*WAY_LP+.01,nS=SA.length/6,G=new Map(),cs=32,key=(x,y)=>Math.floor(x/cs)*65536+Math.floor(y/cs);
    for(let q=0;q<nS;q++){const o=q*6;if(Math.max(SA[o+4],SA[o+5])>bmax)continue;const x0=Math.min(SA[o],SA[o+2]),x1=Math.max(SA[o],SA[o+2]),y0=Math.min(SA[o+1],SA[o+3]),y1=Math.max(SA[o+1],SA[o+3]);
      for(let gx=Math.floor(x0/cs);gx<=Math.floor(x1/cs);gx++)for(let gy=Math.floor(y0/cs);gy<=Math.floor(y1/cs);gy++){const k=gx*65536+gy;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(q)}}
    const near=(x,y,d)=>BRG.some(b=>(b.mx-x)*(b.mx-x)+(b.my-y)*(b.my-y)<d*d)||FO.some(b=>(b.mx-x)*(b.mx-x)+(b.my-y)*(b.my-y)<d*d),wetT=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH)return true;const i=ty*MW+tx;return tiles[i]===T_WATER||tiles[i]===T_FORD||(Rv[i]&3)>0};
    for(let k=0;k<nR;k++){const o=k*6,ax=RA[o],ay=RA[o+1],bx=RA[o+2],by=RA[o+3],dx=bx-ax,dy=by-ay,seen=new Set();
      for(let gx=Math.floor(Math.min(ax,bx)/cs);gx<=Math.floor(Math.max(ax,bx)/cs);gx++)for(let gy=Math.floor(Math.min(ay,by)/cs);gy<=Math.floor(Math.max(ay,by)/cs);gy++){const L=G.get(gx*65536+gy);if(!L)continue;
        for(const q of L){if(seen.has(q))continue;seen.add(q);const p=q*6,cx=SA[p],cy=SA[p+1],ex=SA[p+2]-cx,ey=SA[p+3]-cy,den=dx*ey-dy*ex;if(Math.abs(den)<1e-6)continue;
          const t=((cx-ax)*ey-(cy-ay)*ex)/den,u=((cx-ax)*dy-(cy-ay)*dx)/den;if(t<0||t>1||u<0||u>1)continue;const mx=ax+dx*t,my=ay+dy*t;
          if(wetT(mx,my)||near(mx,my,BB.apart))continue;const l=Math.sqrt(dx*dx+dy*dy)||1,a=SP[q],hb=SA[p+4]+(SA[p+5]-SA[p+4])*u,wl=riverSurf(LL[a],LL[a+1],u),rz=RZ[k*2]+(RZ[k*2+1]-RZ[k*2])*t;
          const b={c:null,small:true,mx,my,ux:dx/l,uy:dy/l,L:2*(hb+BB.span+WORLD_WAYS.bridge.abut),hw:(RW[RK[k]]-1)*WAY_LP,dk:Math.max(rz,wl+BB.clear),stone:true,hb};
          (RK[k]===0||hb<BB.ford?FO:BRG).push(b)}}}}
  // (a holding's own ways lie on the land as it is: no bed cut for them, no fading end at a door)
  const {BA,BZ}=roadBed(RA.subarray(0,nW*6),BRG);
  return P.ways={nW,RS,looks,bridges:BRG,fords:FO,ends:roadEnds(RA,RL,BRG,nW),RZ,RB,BA,BZ,land,X:Float32Array.from(X),Y:Float32Array.from(Y),HW:Float32Array.from(HW),LV:Float32Array.from(LL),DP:Float32Array.from(DP),SP:Int32Array.from(SP),SA:Float32Array.from(SA),RA,RK,RL,RM,RP,mouth}}

/* a road's dead ends, where it narrows and fades into the land (the owner, 2026-12-15: "make road end more blend and not look like
   circle": every road ended at its holding in a round knob; the fade was there, but an end was known by counting the pieces at it,
   and ways are shared and doubled, so one end in a world was found). A run's end (RL: how far along its run a piece starts) with no
   road past it: a fan of places just beyond its width all off every road; none at a bridge (BR). Each once: x, y and how far from
   it the road fades, WORLD_WAYS.road.fade at most, less where another road comes to its side sooner, so a short spur fades and
   the road it leaves does not */
function roadEnds(RA,RL,BR,nW=RA.length/6){const nR=RA.length/6,EN=[],cs=32,SG=new Map(),FD=WORLD_WAYS.road.fade,rad=Math.PI/180;
  for(let k=0;k<nR;k++){const o=k*6;for(let gx=Math.floor(Math.min(RA[o],RA[o+2])/cs);gx<=Math.floor(Math.max(RA[o],RA[o+2])/cs);gx++)for(let gy=Math.floor(Math.min(RA[o+1],RA[o+3])/cs);gy<=Math.floor(Math.max(RA[o+1],RA[o+3])/cs);gy++){const q=gx*65536+gy;let L=SG.get(q);if(!L)SG.set(q,L=[]);L.push(k)}}
  const on=(x,y)=>{for(let gx=Math.floor((x-8)/cs);gx<=Math.floor((x+8)/cs);gx++)for(let gy=Math.floor((y-8)/cs);gy<=Math.floor((y+8)/cs);gy++)for(const j of SG.get(gx*65536+gy)||[]){
    const o=j*6,ax=RA[o],ay=RA[o+1],dx=RA[o+2]-ax,dy=RA[o+3]-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2));if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<RA[o+4])return true}return false};
  for(let a=0,b;a<nW;a=b+1){b=a;while(b+1<nW&&RL[b+1]>0)b++;
    for(const e of [0,1]){const k=e?b:a,o=k*6,x=RA[o+(e?2:0)],y=RA[o+(e?3:1)],hw=RA[o+4],st=e?-1:1,far=j=>[RA[j*6+(e?0:2)],RA[j*6+(e?1:3)]];
      if(EN.some((v,q)=>q%3===0&&Math.abs(v-x)<1&&Math.abs(EN[q+1]-y)<1))continue;
      let j=k,p=far(j);while(Math.hypot(p[0]-x,p[1]-y)<6&&j+st>=a&&j+st<=b){j+=st;p=far(j)}
      const l=Math.hypot(x-p[0],y-p[1]);if(l<.5)continue;const ux=(x-p[0])/l,uy=(y-p[1])/l;let open=true;
      for(let t=-80;t<=80&&open;t+=20){const c=Math.cos(t*rad),sn=Math.sin(t*rad);open=!on(x+(ux*c-uy*sn)*(hw+1),y+(uy*c+ux*sn)*(hw+1))}
      if(!open)continue;const R=WORLD_WAYS.bridge.reach+10;if((BR||[]).some(q=>{const dx=x-q.mx,dy=y-q.my;return dx*dx+dy*dy<(q.L/2+R)*(q.L/2+R)}))continue;
      let free=0,px=x,py=y,last=-9;for(j=k;j>=a&&j<=b&&free<FD;j+=st){const [qx,qy]=far(j),d=Math.hypot(qx-px,qy-py);if(d>0&&free-last>=1.5){last=free;const nx=-(qy-py)/d*(hw+1.5),ny=(qx-px)/d*(hw+1.5);if(on(px+nx,py+ny)||on(px-nx,py-ny))break}
        free+=d;px=qx;py=qy}
      EN.push(x,y,Math.max(2,Math.min(FD,free)))}}
  return Float32Array.from(EN)}
/* the roads' bed (ROAD_BED; doc/ROADS_DESIGN.md R1): the height (game px) each road is built at along its line, from the land's as
   the atlas paints it (AH: tileatlas.js atlasHeight, its steps). The pieces' ends at one place are one joint, so roads sharing a way
   share its bed. Each joint's height the middle of two envelopes of the land's under the joints (the lowest line over them and the
   highest under them that climb twice the grade at most): a ramp through a step, half cut and half fill, its middle on the step's
   edge. A bridge's ends (BR: P.ways.bridges) and its banks' joints stand at its deck (the higher bank's), the bed falling from it at
   the grade. Kept: the pieces where the bed leaves the land, or the land steps within their width, and reach px along from them
   (BA: ax, ay, bx, by, hw, hw, as waysBand reads; BZ: their ends' heights), each once; none: both empty */
function roadBed(RA,BR,AH=atlasHeight(WM)){const B=ROAD_BED,nR=RA.length/6,none={BA:new Float32Array(0),BZ:new Float32Array(0)};if(!B.on||!nR)return none;
  const id=new Map(),NX=[],NY=[],EA=new Int32Array(nR),EB=new Int32Array(nR),D=new Float32Array(nR),key=(x,y)=>Math.round(x*2)*65536+Math.round(y*2),
    node=(x,y)=>{const q=key(x,y);let n=id.get(q);if(n===undefined){id.set(q,n=NX.length);NX.push(x);NY.push(y)}return n};
  for(let k=0,o=0;k<nR;k++,o+=6){EA[k]=node(RA[o],RA[o+1]);EB[k]=node(RA[o+2],RA[o+3]);D[k]=Math.hypot(RA[o+2]-RA[o],RA[o+3]-RA[o+1])}
  const N=NX.length,Z=new Float32Array(N),U=new Float32Array(N),L=new Float32Array(N),PN=new Float32Array(N).fill(-1e9),F=new Float32Array(N).fill(1e9),G=B.grade;
  for(let n=0;n<N;n++)U[n]=L[n]=Z[n]=AH(NX[n],NY[n]);
  // (along every piece both ways, there and back, till the joints agree: a run's own in one, across the junctions in the rest)
  const sweep=f=>{for(let it=0;it<3;it++){for(let k=0;k<nR;k++){f(EA[k],EB[k],D[k]);f(EB[k],EA[k],D[k])}for(let k=nR-1;k>=0;k--){f(EA[k],EB[k],D[k]);f(EB[k],EA[k],D[k])}}};
  let any=false;for(let k=0;k<nR&&!any;k++)any=Z[EA[k]]!==Z[EB[k]];
  if(any){sweep((a,b,d)=>{if(U[b]+2*G*d<U[a])U[a]=U[b]+2*G*d;if(L[b]-2*G*d>L[a])L[a]=L[b]-2*G*d});for(let n=0;n<N;n++)Z[n]=(U[n]+L[n])/2}
  let pin=false;for(const b of BR||[]){if(b.ex===undefined)continue;const z=Math.max(AH(b.ex,b.ey),AH(b.fx,b.fy)),h=b.L/2;
    for(const [x,y] of [[b.ex,b.ey],[b.fx,b.fy],[b.mx-b.ux*h,b.my-b.uy*h],[b.mx+b.ux*h,b.my+b.uy*h]]){const n=id.get(key(x,y));if(n!==undefined&&z>Z[n]){PN[n]=z;pin=true}}}
  if(pin){sweep((a,b,d)=>{if(PN[b]-G*d>PN[a])PN[a]=PN[b]-G*d});for(let n=0;n<N;n++)if(PN[n]>Z[n])Z[n]=PN[n]}
  // (a joint the land is shaped at: its bed off the land's, or the land across its width, to its banks' feet, another step's)
  const R=WORLD_WAYS.road.hw[1]*WAY_LP+B.side[0]+B.side[1],off=(x,y,z)=>Math.abs(AH(x,y)-z)>.01,seen=new Uint8Array(N);let shaped=false;
  for(let k=0,o=0;k<nR;k++,o+=6){if(D[k]<.01)continue;const nx=-(RA[o+3]-RA[o+1])/D[k],ny=(RA[o+2]-RA[o])/D[k];
    for(const n of [EA[k],EB[k]]){if(seen[n])continue;seen[n]=1;const x=NX[n],y=NY[n],z=Z[n];
      if(off(x,y,z)||off(x+nx*R,y+ny*R,z)||off(x-nx*R,y-ny*R,z)||off(x+nx*R/2,y+ny*R/2,z)||off(x-nx*R/2,y-ny*R/2,z)){F[n]=0;shaped=true}}}
  if(!shaped)return none;
  sweep((a,b,d)=>{if(F[b]+d<F[a])F[a]=F[b]+d});
  const BA=[],BZ=[],got=new Set();for(let k=0,o=0;k<nR;k++,o+=6){const a=EA[k],b=EB[k];if(a===b||Math.min(F[a],F[b])>B.reach)continue;const q=a<b?a*N+b:b*N+a;if(got.has(q))continue;got.add(q);
    BA.push(RA[o],RA[o+1],RA[o+2],RA[o+3],RA[o+4],RA[o+5]);BZ.push(Z[a],Z[b])}
  return {BA:Float32Array.from(BA),BZ:Float32Array.from(BZ)}}
/* the nearest of a set of segments (A: ax, ay, bx, by, ha, hb, game px) to every px of a window (x0, y0, w x h, in px sc a game px),
   within reach px past its edge: S how far past its edge (px; < 0 within it), Q the segment (-1 none), T how far along it (0-1) */
// (rec: the chunk being painted, its layers the painter's working ones: tileground.js PaintScratch)
function* waysBand(rec,A,x0,y0,w,h,sc,reach){const own=(T,v)=>PaintScratch.take(rec,T,w*h,v),S=own(Float32Array,1e9),Q=own(Int32Array,-1),T=own(Float32Array,0),n=A.length/6;let work=0;
  yield;
  for(let s=0,o=0;s<n;s++,o+=6){if(!(s&8191))yield;const ha=A[o+4]*sc,hb=A[o+5]*sc,R=Math.max(ha,hb)+reach,ax=A[o]*sc-x0,ay=A[o+1]*sc-y0,bx=A[o+2]*sc-x0,by=A[o+3]*sc-y0;
    const xa=Math.max(0,Math.floor(Math.min(ax,bx)-R)),xb=Math.min(w-1,Math.ceil(Math.max(ax,bx)+R)),ya=Math.max(0,Math.floor(Math.min(ay,by)-R)),yb=Math.min(h-1,Math.ceil(Math.max(ay,by)+R));
    if(xa>xb||ya>yb)continue;const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1;
    for(let y=ya;y<=yb;y++){const py=y+.5-ay;for(let x=xa;x<=xb;x++){const px=x+.5-ax,t=Math.max(0,Math.min(1,(px*dx+py*dy)/l2)),ex=px-dx*t,ey=py-dy*t,d=Math.sqrt(ex*ex+ey*ey)-(ha+(hb-ha)*t),j=y*w+x;
        if(d<S[j]){S[j]=d;Q[j]=s;T[j]=t}}
      if((work+=xb-xa+1)>60000){work=0;yield}}}
  return {S,Q,T}}

// a river's water (the lab's underWater with its river's colours): d its depth (levels), its bed of pebbles showing in the shallows,
// light caught there; a ford's gravel bar (ford: how much of one, 0-1: its bed's gravel showing, riffles running white where it meets
// the deeper water, stepping stones down its middle; WORLD_WAYS.river.fordBar); the frost's edges frozen (q: how far out from the middle, 0-1);
// still: how much of the still water's it is where it runs into a lake or the sea (its colours and bed theirs, its ripples gone; 0-1)
function wayWater(Q,cl,fx,fy,d,q,ford,fa,fc,fe,still=0){const S=still>0?Q.river.map((v,i)=>tmix(v,Q.sea[i],still)):Q.river,CL=WORLD_TERRAIN.water.clear,clear=CL+(WORLD_TERRAIN.clear-CL)*still;
  if(cl==='frost'&&q>.62+(wnoise2(fx/14,fy/14,511)-.5)*.5){let c=tpick(Q.ice,fx,fy,512);if(Math.abs(wnoise2(fx/10,fy/10,513)-.5)<.02)c=tmul(c,.86);return c}
  let c=d<.4?tmix(S[0],S[1],d/.4):d<1?tmix(S[1],S[2],(d-.4)/.6):tmix(S[2],S[3],Math.min(1,d-1));
  // (over a ford's bar its own fine gravel instead; into still water its sandy bed)
  const a=Math.pow(Math.max(0,1-d/clear),1.4)*(ford>0?1-.75*ford:1),pb=Q.pebble[Math.floor(hs(fx>>1,fy>>1,514)*4)];c=tmix(c,still>0?tmix(pb,Q.bed[1],still):pb,a*.8);if(a>.15&&wnoise2(fx/3,fy/3,515)>.74)c=tmix(c,[232,246,246],.22*a);
  if(ford>0){const B=WORLD_WAYS.river.fordBar,g=tmix(WAY_COL.gravel[Math.floor(hs(fx,fy,516)*3)],S[1],.35);c=tmix(c,g,ford*B.gravel*(.55+.9*wnoise2(fx/3.5,fy/3.5,520)));
    if(ford>.12&&ford<.75&&wnoise2((fa??fx)/5,(fc??fy)/1.4,521)>B.riffle)c=tmix(c,WAY_COL.foam,.62*(1-Math.abs(ford-.42)/.34));
    if(ford>.55){const C=B.cell,cx=Math.floor(fx/C),cy=Math.floor(fy/C);if(hs(cx,cy,522)<B.stone){const sx=(cx+.25+hs(cx,cy,523)*.5)*C,sy=(cy+.25+hs(cx,cy,524)*.5)*C,dx=fx+.5-sx,dy=fy+.5-sy,R=1.2+hs(cx,cy,525)*.9;
      if(dx*dx+dy*dy<R*R)c=WAY_COL.stone[dx+dy<-.4?0:dx+dy>.8?2:1];else if(dy>0&&dy<R+1&&dx*dx+(dy-1)*(dy-1)<R*R)c=tmul(c,.82)}}}
  else if(d<.6&&hs(fx,fy,518)<.004)c=WAY_COL.stone[1];
  // (a ripple now and then along the current, lighter (fa, fc: how far along its line and across it, fe how far out of its main
  //  stream, fewer farther out; none given: along the screen's rows)
  if(d>.3&&still<.9&&(fa===undefined?wnoise2(fx/9,fy/2.5,519)>.8:wnoise2(fa/9,fc/2.5,519)>.8+.08*Math.min(1.5,fe)+.2*still))c=tmix(c,Q.fall[1],(fe>1?.14:.22)*(1-still));
  return c}
// the lab's colours of the ways (its RCOL, plank, beam, stone, reeds)
const WAY_COL={pack:[[176,148,104],[168,140,98]],groove:[118,94,66],crown:[[150,124,86],[142,116,80]],loose:[[136,110,76],[126,102,70],[146,120,84]],
  gravel:[[178,170,154],[150,144,130],[118,112,102]],soil:[96,78,54],sky:[170,196,210],puddle:[118,138,150],
  plank:[[154,112,70],[138,98,60],[166,124,80]],beam:[[92,64,40],[70,48,30]],lit:[204,170,120],stone:[[176,170,156],[150,144,132],[118,114,106]],cap:[206,200,186],
  sett:[[160,154,140],[140,134,122],[176,170,156]],reed:[[120,150,64],[96,124,52],[150,118,72]],foam:[236,244,246]};
/* One paving stone at a pixel (the owner, 2027-01-02: "Also fix the square look terrain, textures"): an uneven cobble, not a brick.
   x, y: where in its cell, 0 to 1; laid: how far the paving is past what this stone needs (small: half sunk in the earth).
   Its shade, 0 in the joint round it. */
function pavingStone(x, y, laid) {
  const PV = WORLD_WAYS.road.pave,
    R = 0.98 * Math.min(1, 0.45 + (0.55 * laid) / PV.sink),
    d = Math.pow(Math.abs(2 * x - 1) / R, PV.round) + Math.pow(Math.abs(2 * y - 1) / R, PV.round);
  return d < 1 ? 1 + PV.dome * (0.35 - d) : 0;
}
// Reuse one sample per chunk. Paving blocks the atlas's grass overlay.
// (cap: past its line's end, no kerb round it; puddle: may one lie on it)
function wayRoad(sample, fx, fy, sd, hw, t, flat, land, k, mat = 1, pv = 0, cap = false, puddle = true, look = null) {
  const RR = WORLD_WAYS.road,
    C = WAY_COL,
    a = Math.abs(sd);
  let c,
    joint = null;
  sample.paved = 0;
  if (pv > 0 && mat && a < hw - 0.5 * k) {
    const PV = look || RR.pave,
      KB = look ? look.kerb : C.stone[1],
      ST = look ? look.col : C.sett,
      SL = PV.sett[0] * k,
      SW = PV.sett[1] * k,
      mw = Math.min(0.8, SW * 0.3);
    // (planks stay square; a stone's joints wander)
    const square = look?.square,
      w = square ? 0 : 2 * RR.pave.warp * k,
      wt = w && t + w * (wnoise2(t / (5 * k), sd / (4 * k), 556) - 0.5),
      ws = w && sd + w * 0.7 * (wnoise2(t / (4 * k), sd / (5 * k), 558) - 0.5);
    if (cap) pv *= Math.max(0, 1 - a / hw);
    if (!cap && a >= hw - RR.pave.kerb * k) {
      const KL = SL * (square ? 2 : 1.4),
        q = Math.floor((square ? t : wt) / KL),
        laid = pv - hs(q, sd > 0 ? 1 : 0, 551);
      if (laid > 0 && !square) {
        const s = pavingStone(wt / KL - q, (hw - a) / (RR.pave.kerb * k), laid);
        if (s) {
          sample.paved = 1;
          return tmul(KB, s * (0.94 + 0.12 * hs(q, sd > 0 ? 1 : 0, 559)));
        }
      } else if (laid > 0) {
        c = tmul(KB, q & 1 ? 0.95 : 1.04);
        if (t % KL < mw) c = tmul(c, PV.mortar);
        sample.paved = 1;
        return c;
      }
    } else if (!square) {
      const vv = ws + hw,
        row = Math.floor(vv / SW),
        al = wt / SL + (row & 1) / 2 + 0.3 * hs(row, 0, 560),
        q = Math.floor(al),
        laid = hs(q, row, 553) < PV.gone ? 0 : pv - hs(q, row, 552);
      if (laid > 0) {
        const s = pavingStone(al - q, vv / SW - row, laid),
          col = ST[Math.floor(hs(q, row, 554) * 2.99)];
        if (s) {
          sample.paved = 1;
          return tmul(col, s * (1 - PV.vary / 2 + PV.vary * hs(q, row, 555)));
        }
        joint = tmul(col, PV.mortar);
      }
    } else {
      const vv = sd + hw,
        row = Math.floor(vv / SW),
        o = ((row & 1) * SL) / 2,
        q = Math.floor((t + o) / SL);
      if (hs(q, row, 552) < pv && hs(q, row, 553) >= PV.gone) {
        c = tmul(ST[Math.floor(hs(q, row, 554) * 2.99)], 1 - PV.vary / 2 + PV.vary * hs(q, row, 555));
        if ((t + o) % SL < mw || vv % SW < mw) c = tmul(c, PV.mortar);
        sample.paved = 1;
        return c;
      }
    }
  }
  // (packed earth, no wheel ruts: moving parties leave their own tracks) One tone in broad soft patches and a finer grain, both
  // drawn out along the road; its trodden middle paler, its loose sides darker.
  const E = RR.earth,
    u = a / hw,
    broad = wnoise2(t / (26 * k), sd / (9 * k), 522),
    fine = wnoise2(t / (5 * k), sd / (1.8 * k), 523),
    [lo, hi] = E.tone[mat];
  c = tmix(lo, hi, Math.max(0, Math.min(1, 0.55 + (broad - 0.5) * E.broad + (fine - 0.5) * E.fine - u * u * E.side)));
  c = tmul(c, 1 + (hs(fx, fy, 526) - 0.5) * E.grain);
  // (between two stones: their dust, more of the earth where the paving thins)
  if (joint) {
    sample.paved = pv > 0.6 ? 1 : 0;
    return tmix(c, joint, 0.25 + 0.6 * pv);
  }
  // (its stones: a gravel road's laid close, a few loose ones elsewhere, more at the sides; each lit above, shaded under)
  {
    const S = E.stone[mat],
      cs = S[1] * k,
      cx = Math.floor(fx / cs),
      cy = Math.floor(fy / cs);
    if (hs(cx, cy, 527) < S[0] * (0.6 + 0.8 * u)) {
      const R = cs * (0.24 + 0.24 * hs(cx, cy, 557)),
        dx = fx + 0.5 - (cx + 0.35 + hs(cx, cy, 524) * 0.3) * cs,
        dy = fy + 0.5 - (cy + 0.35 + hs(cx, cy, 525) * 0.3) * cs,
        d = dx * dx + dy * dy * 1.3;
      if (d < R * R) c = tmix(c, C.gravel[dx + dy < -R * 0.35 ? 0 : dy > R * 0.3 ? 2 : 1], S[2]);
      else if (dy > 0 && d < R * R * 2.4) c = tmul(c, 0.86);
    }
  }
  // (a puddle now and then in the middle of a flat dirt road: dark wet earth round it, the sky faint in it)
  if (flat && mat === 1 && puddle && u < 0.6) {
    const p = wnoise2(fx / 14 / k, fy / 14 / k, 528) * 0.6 + wnoise2(fx / 5 / k, fy / 5 / k, 529) * 0.4 - u * 0.06;
    if (p > RR.puddle) c = tmix(tmix(C.puddle, C.soil, 0.6), C.sky, hs(fx >> 1, fy, 530) < 0.12 ? 0.25 : 0.05);
    else if (p > RR.puddle - 0.09) c = tmix(c, C.soil, ((p - RR.puddle + 0.09) / 0.09) * 0.75);
  }
  // (the verge: the land coming in from both sides, in tufts, the trodden soil inside it)
  const v = a - (hw - E.verge * k);
  if (v > 0) {
    const q = v / (E.verge * k);
    if (hs(fx, fy, 531) * 0.45 + wnoise2(fx / (2.2 * k), fy / (2.2 * k), 532) * 0.55 < q * 0.95) c = land;
    else c = tmix(c, C.soil, 0.28 * (1 - Math.abs(q - 0.4)));
  }
  return c;
}
/* a bridge's own picture, the lab's (engine/worldlab.js paint, the bridge: a structure over the land, only its parts drawn; the owner,
   2026-11-15: "Can you confirm me that the bridge is draw over the terrain (separated layer)"): a layer of its own over the land, which
   lies whole under it. A true rectangle along its road (P.ways.bridges), its deck at its level (DL fine px up): planks across it, a
   thin gap between, worn where the wheels go (a stone one's setts); a beam under its every edge; under its near (south) edge piles
   (a stone one's piers and arches) down to what lies under it (its lift where its chunk is painted: worldterrain.js liftAt), only
   where it stands over open space, evenly, braced between, foam and a ripple at their feet in water; rails on posts along both its sides
   on their very edge, a taller post at each corner (a stone one's capped parapets), its north rail's shade on the deck; its shadow on
   what lies under it, to the south-east (the owner, 2026-11-15: "make sure the bridge look like the bridge", the lab's). Px by px, north to south, the nearer over the farther. At r fine px a game px: {cv, x, y (its corner, map px), y1 (its
   south edge on the ground, map px)} */
/* a bridge's end comes down to a bank lower than its deck by stairs (the owner, 2026-11-21: "Why dont you make a stairs based on the
   height that player have to go up?"), as many steps as the height: bridgeFall(d, k): how far under its deck (fine px) it stands d
   fine px out along its stairs, a step of stair.rise down every stair.tread (lab px, k fine px each), the first at its deck's end */
function bridgeFall(d,k){const S=WORLD_WAYS.bridge.stair;return d>0?Math.ceil(d/(S.tread*k))*S.rise*k:0}
/* down its middle no stairs but a ramp, for wheels (the owner, 2026-11-29: "Can we make the bridge have the center that has no stair
   so it can make the caravan pass throguh? ... it make no sense to have only a stairs and no road for Carts"): stair.cart of its
   width a cart way falling as steeply as the stairs beside it and as far, smooth; the stairs on both its sides for those on foot.
   bridgeSlope(d): how far under its deck (fine px) the cart way lies d fine px out, never lower than the stairs' step there */
function bridgeSlope(d){const S=WORLD_WAYS.bridge.stair;return d>0?d*S.rise/S.tread:0}
// (its height (fine px) t fine px along it from its first end, v fine px off its middle line (its middle: the cart way): p its
//  picture's measures (b.pr; cw: the cart way's half-width))
function bridgeH(p,t,v=0){const k=p.r/2,d=t<p.sA?p.sA-t:t>p.sB?t-p.sB:0;return p.DL-(Math.abs(v)<=p.cw?bridgeSlope(d):bridgeFall(d,k))}
function bridgePic(b,r){const BG=WORLD_WAYS.bridge,C=WAY_COL,lh=WORLD_TERRAIN.lh,k=r/2;
  {let mx=b.mx*r,my=b.my*r,hl=b.L*r/2,off=0;const ux=b.ux,uy=b.uy,nx=-uy,ny=ux,hw=Math.round(b.hw*r),R=Math.round(BG.rail*k),SH=Math.ceil(BG.shade*k);
    // (what lies under it: the land's lift there (fine px) and whether it is water: the water as drawn where its chunk is painted, else the tiles')
    const liftF=(fx,fy)=>Math.round(liftAt(fx/r,fy/r)*r),wetT=(fx,fy)=>{const tx=Math.floor(fx/r/TILE),ty=Math.floor(fy/r/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH)return 0;const i=ty*MW+tx;return tiles[i]===T_WATER||WM.river[i]&3?1:0},
      wetF=(fx,fy)=>typeof drawnWet==='function'?(drawnWet(fx/r,fy/r)?1:0):wetT(fx,fy);
    /* (fitted to its water as it is drawn (the owner, 2026-12-05: "fix the bridge length not to over engineer"): the plan's length is
       its guess at the water (waysOf: wetSpan); here the water painted under its line within that, over px onto each bank, least px at
       least, its middle the water's. Less than dry px of water there (a strait the painter drew as sand, its crossing's tiles land to
       it): no bridge, the road runs on over the sand (null; b.pr none)) */
    {let s0=1e9,s1=-1e9;for(let s=-Math.round(hl);s<=hl;s++)if(wetF(mx+ux*s,my+uy*s)){if(s<s0)s0=s;if(s>s1)s1=s}
      if(s1-s0+1<BG.dry*r){b.pr=null;return null}
      off=Math.round((s0+s1)/2);mx+=ux*off;my+=uy*off;hl=Math.max(BG.least*r,s1-s0+1+BG.over*2*r)/2}
    /* (its ends on the land (the owner, 2026-11-16: "Make sure bridge fully connect to the land"): each runs on past the water as it is
       drawn under its middle to dry ground, and up a bank's face to its top (on to the first dry ground at its deck's level within reach),
       reach game px at most; its deck at its level or the higher bank's; to a lower
       bank its stairs come down (bridgeFall), a stone abutment under them: never a gap at its end) */
    // (its deck's level: its banks' as placed (b.dk); where the tile atlas paints the map, its banks as painted there, the first dry
    //  ground past the water each side a step's tread on (its own steps, lower than the placed banks: the deck stood at the other
    //  painter's level, its stairs down to the atlas's flat banks a tile and a half each end; the owner, 2026-12-02: "Over engineer
    //  bridge still exist"))
    const wetAt=s=>wetF(mx+ux*s,my+uy*s),upAt=s=>liftF(mx+ux*s,my+uy*s),
      D0=Math.max(...[-1,1].map(sg=>{let e=0,h=0;while(e<BG.reach*r&&wetAt(sg*(hl+e+1)))e++;for(let d=2;d<=2+BG.stair.tread*k;d++)h=Math.max(h,upAt(sg*(hl+e+d)));return h})),
      // (a bank's top at the deck's level within reach: the deck runs on to it, over the low shore or the water before it (the owner,
      //  2026-11-18: "Why bridge not connect to the land?"), never ending on a strip of shore against the bank's face; its end already on
      //  such ground: no further, never on over the water past a strip of land; none: as below. Its deck its higher bank's, a bank
      //  within a step under it is its top: it ran on the whole reach looking for one a px higher, a 3 tiles' bridge drawn 6 long)
      top=sg=>{for(let e=-1;e<=BG.reach*r;e++){const s1=sg*(hl+e+1);if(!wetAt(s1)&&upAt(s1)>=D0-BG.stair.rise*k)return Math.max(0,e)}return -1},
      runOn=sg=>{const t0=top(sg);if(t0>=0)return t0;let e=0;while(e<BG.reach*r){const s1=sg*(hl+e+1);if(!(wetAt(s1)||wetAt(sg*(hl+e+3))||upAt(sg*(hl+e+4*k))>upAt(s1)+k))break;e++}return e};
    // (a bank's height as drawn: its highest a step's tread on from the deck's end, over the lip of its shore)
    const bank=(sg,e)=>{let h=0;for(let d=2;d<=2+BG.stair.tread*k;d++)h=Math.max(h,upAt(sg*(hl+e+d)));return h};
    const eA=runOn(-1),eB=runOn(1),lA=bank(-1,eA),lB=bank(1,eB),DL=Math.max(D0,lA,lB);
    // (its stairs fall from the deck (bridgeFall) till they meet the land under them, never past it into a hollow with the land rising again;
    //  none where its bank lies less than a step under it: its banks level, the owner's "same level land to be no stair")
    const ramp=(sg,e0)=>{const n=Math.ceil(DL*BG.stair.tread/BG.stair.rise);for(let e=0;e<=n;e++)if(upAt(sg*(hl+e0+e))>=DL-bridgeFall(e,k)-(e?k:BG.stair.rise*k))return e;return n};
    const rA=ramp(-1,eA),rB=ramp(1,eB),lo=-(hl+eA+rA),hi=hl+eB+rB,LEN=hi-lo,sA=-(hl+eA)-lo,sB=hl+eB-lo,
      HL=Math.max(-lo,hi),cw=Math.round(hw*BG.stair.cart),pr=b.pr={lo:lo+off,hi:hi+off,sA,sB,DL,r,lA,lB,cw,v:++RAILS.v},H=(t,v=0)=>bridgeH(pr,t,v);
    const CS=BG.cast,CX=Math.ceil(CS[0]*DL),CY=Math.ceil(CS[1]*DL);// (its shadow's reach from its deck at its highest: cast)
    const ext=Math.abs(ux)*HL+Math.abs(nx)*hw+2,eyt=Math.abs(uy)*HL+Math.abs(ny)*hw+2,bx0=Math.floor(mx-ext),bx1=Math.ceil(mx+ext)+SH+CX,by0=Math.floor(my-eyt),by1=Math.ceil(my+eyt);
    const py0=by0-DL-R-3,PW=bx1-bx0+1,PH=by1+SH+CY+2-py0+1,img=new ImageData(PW,PH),O=img.data;
    const put=(x,y,c,a=255)=>{x-=bx0;y-=py0;if(x<0||y<0||x>=PW||y>=PH)return;const o=(y*PW+x)*4;if(a<255&&O[o+3]===255)return;O[o]=c[0];O[o+1]=c[1];O[o+2]=c[2];O[o+3]=a};
    const inB=(x,y)=>{const dx=x+.5-mx,dy=y+.5-my,t=dx*ux+dy*uy,v=dx*nx+dy*ny;return t>=lo&&t<=hi&&Math.abs(v)<=hw},TV=(x,y)=>{const dx=x+.5-mx,dy=y+.5-my;return [dx*ux+dy*uy-lo,dx*nx+dy*ny]};
    // (its north side: the side whose rail shades the deck (the sun from the north-west); a side px: on its edge, along a long side)
    const north=ny<0||ny===0&&nx<0?1:-1,side=(x,y,v)=>Math.abs(v)>=hw-1.5*k&&(!inB(x-1,y)||!inB(x+1,y)||!inB(x,y-1)||!inB(x,y+1));
    const pile=BG.pile*k,arch=BG.arch*k,post=BG.post*k,beam=Math.round(3*k),FL=BG.flag,CW=BG.cut;
    // (a px of stone laid in courses (3 lab px high, joints staggered every 4), a little lit or shaded by sh: piers, abutments, cutwaters)
    const course=(x,yy,sh=1)=>{const row=Math.floor(yy/(3*k)),j=((x+(row&1)*2*k)%(4*k)+4*k)%(4*k);return tmul(j<.9||((yy%(3*k))+3*k)%(3*k)<.9?C.stone[2]:C.stone[hs(Math.floor((x+(row&1)*2*k)/(4*k)),row,547)<.5?0:1],sh)};
    /* (where it stands over open space: along its middle, over water or a drop under its beams of more than open px (the owner,
       2026-11-15: "if the foundation already cover like certain amount of the bridge then we should leave it open like real bridge"):
       its supports only there, evenly, a pile at each end of it and every pile px at most between (a stone one's piers, an arch every
       arch px at most); where the bank under it carries it (its foundation), nothing under its deck) */
    const atT=t=>[mx+ux*(t+lo),my+uy*(t+lo)];let oa=-1,ob=-1;
    for(let t=0;t<=LEN;t++){const [fx,fy]=atT(t);if(wetF(fx,fy)||H(t)-liftF(fx,fy)>beam+BG.open*k){if(oa<0)oa=t;ob=t}}
    const sup=[];if(oa>=0){const n=Math.max(1,Math.ceil((ob-oa)/(b.stone?arch:pile)));for(let i=0;i<=n;i++)sup.push(oa+(ob-oa)*i/n)}
    const bay=t=>{let i=0;while(i+2<sup.length&&t>=sup[i+1])i++;return [t-sup[i],sup[i+1]-sup[i]]},nearS=t=>{let d=1e9;for(const s of sup)d=Math.min(d,Math.abs(t-s));return d};
    /* (its shadow on the water or the land under it, cast to the south-east by its height (the owner, 2026-11-21: "it like floating,
       even weird to draw over trees without shadow or something to tell that it's higher"): each px of its deck throws its shadow
       cast x its height over what lies under it away (fine px east and south a px of height), SH more, on the ground there at its
       own lift. So a deck high over a low bank lies well off its shadow, a ramp's shadow closes on it as it comes down, and one on
       the ground has none: its height read off the gap, where its shadow was SH px off it whatever its height) */
    for(let y=by0;y<=by1;y++)for(let x=bx0-CX;x<=bx1;x++)if(inB(x,y)){const [t,v]=TV(x,y),hh=Math.max(0,H(t,v)-liftF(x,y)),gx=Math.round(x+SH+CS[0]*hh),gy=Math.round(y+SH+CS[1]*hh);
      put(gx,gy-liftF(gx,gy),[14,20,28],BG.shadow);if(hh>2)put(gx+1,gy-liftF(gx,gy),[14,20,28],BG.shadow)}
    // (a bridge running north and south: its piers stand out of its sides as cutwaters, pointed up- and downstream, each pier's lit
    //  cap and south face down to the water under its deck's beams, foam at its foot; its long sides show no piers else)
    const cut={at:[],out:CW.out*k,half:(b.stone?CW.half:CW.half*.6)*k};
    if(Math.abs(uy)>Math.abs(ux))for(const s0 of sup){if(s0<CW.end*k||s0>LEN-CW.end*k)continue;// (a support at its very end is its abutment on the bank: no pier standing out of the water there, a block of bridge beside the road)
      const [fx,fy]=atT(s0);if(wetF(fx,fy)||DL-liftF(fx,fy)>beam+BG.open*k)cut.at.push(s0)}
    if(cut.at.length){const {out,half}=cut,inP=(x,y)=>{const [t,v]=TV(x,y),e=Math.abs(v)-hw;if(e>=out)return false;const w=e>0?half*(1-e/out):half;
        for(const s0 of cut.at)if(Math.abs(t-s0)<=w)return true;return false};
      for(let y=by0-out;y<=by1+out;y++)for(let x=bx0-out;x<=bx1+out;x++){if(!inP(x,y))continue;const lf=liftF(x,y),top=y-DL+beam+1;if(y-lf<=top)continue;
        put(x,top,inP(x,y-1)?C.stone[0]:C.cap);if(inP(x,y+1))continue;const lit=!inP(x-1,y);
        for(let yy=top+1;yy<y-lf;yy++)put(x,yy,course(x,yy,lit?1.08:.94));if(wetF(x,y)){put(x,y-lf,C.foam);put(x+1,y-lf,C.foam,150)}}}
    for(let y=by0;y<=by1;y++)for(let x=bx0;x<=bx1;x++){if(!inB(x,y))continue;const [t,v]=TV(x,y),sy=y-Math.round(H(t,v)),pl=Math.floor(t/(4*k));
      // (the deck: planks across, a thin gap between, knots, worn where the wheels go; a stone one's setts; shaded inside its north rail,
      //  lit along its north edge)
      let c;if(b.stone){const vv=v+hw,FW=FL.w*k,FH=FL.h*k;
        if(hw-Math.abs(v)<FL.kerb*k){c=tmul(C.stone[1],(Math.floor(t/FW)&1)?.96:1.03);if(t%FW<.8)c=tmul(c,FL.mortar)}
        else{const row=Math.floor(vv/FH),o=(row&1)*FW/2,q=hs(Math.floor((t+o)/FW),row,541);c=tmul(C.sett[0],1-FL.vary/2+FL.vary*q);if((t+o)%FW<.8||vv%FH<.8)c=tmul(c,FL.mortar);else if(hs(x,y,545)<.06)c=tmul(c,.94)}}
      else{c=C.plank[Math.floor(hs(pl,7,542)*3)];if(t%(4*k)<.6*k)c=tmul(C.plank[1],.72);else if(hs(pl,Math.floor(v/k),543)<.05)c=tmul(c,.82);if((Math.abs(v)>hw-2.2*k)&&hs(pl,v>0?1:2,544)<.5)c=tmul(c,.9)}
      if(Math.abs(Math.abs(v)-hw*WORLD_WAYS.road.track)<1.3*k)c=tmul(c,.92);if(v*north>hw-1.5*k-2.5*k&&v*north<hw-1.5*k)c=tmul(c,.82);if(!inB(x,y-1))c=tmul(c,1.1);
      // (on its stairs: each tread a slab, shaded by turns, its outer edge lit; where they come down toward you, each one's riser
      //  under its edge, down to the tread below)
      // (down its middle the cart way: the deck's own setts or planks running on down the slope, a kerb between it and the stairs,
      //  its side's face where it stands over the step beside it)
      const dS=t<sA?sA-t:t>sB?t-sB:0;if(dS>0){const ST=BG.stair,TW=ST.tread*k,n=Math.ceil(dS/TW),av=Math.abs(v);
        if(av>cw){c=tmul(b.stone?C.stone[1]:C.plank[0],ST.shade[n&1]);if(n*TW-dS<1)c=tmul(c,ST.nose)}else c=tmul(av>cw-k?(b.stone?C.stone[1]:C.beam[0]):c,av>cw-k?ST.kerb:ST.slope)}
      put(x,sy,c);if((t<sA||t>sB)&&inB(x,y+1)){const [t2,v2]=TV(x,y+1),dz=Math.round(H(t,v))-Math.round(H(t2,v2)),way=Math.abs(v)<=cw&&Math.abs(v2)<=cw;// (the cart way coming down toward you: its own surface on down, no riser)
        for(let j=1;j<=dz;j++)put(x,sy+j,way?c:tmul(b.stone?C.stone[2]:C.beam[0],BG.stair.riser))}
      // (a beam under its every edge)
      //  (its face under its edge where it stands over the ground: a stone one's dressed stone, its lit lip and its shade under it, not
      //   timber; a wooden one's beam; none where its end lies on the land)
      const south=!inB(x,y+1),edge=south||!inB(x-1,y)||!inB(x+1,y),hg=Math.round(H(t,v))-liftF(x,y+1);
      if(edge&&hg>1)for(let j=1;j<=Math.min(hg,beam);j++)put(x,sy+j,b.stone?(j===1?C.cap:j===beam?tmul(C.stone[2],.82):course(x,sy+j,.94)):j<=k?C.beam[0]:tmul(C.beam[0],.8));
      // (under its near (south) edge, down to what lies under it: piles braced between (a stone one's piers and arches), stone only at its
      //  very ends (its abutments); foam and a ripple at their feet in water)
      // (past its supports, on the land: its abutment, stone in courses down to the ground under it)
      if(south&&!(sup.length&&t>=sup[0]-2.5*k&&t<=sup[sup.length-1]+2.5*k)){
        // (its very end, where its deck stops across its way: its face down to the bank it lands on (lA, lB), never on down past it to
        //  water beside the bank: a shore crossing its end aslant left half of it over the water and a sheer wall of 20 px down to it
        //  beside the road, a piece of bridge out of place (the owner, 2026-11-21: "Bridge still bug"))
        const tS=TV(x,y+1)[0],gy=y+1-Math.max(liftF(x,y+1),tS<0?lA:tS>LEN?lB:0);for(let yy=sy+beam+1;yy<gy;yy++)put(x,yy,course(x,yy,yy===gy-1?.86:1));continue}
      if(south&&sup.length&&t>=sup[0]-2.5*k&&t<=sup[sup.length-1]+2.5*k){const tS=TV(x,y+1)[0],lf=Math.max(liftF(x,y+1),tS<0?lA:tS>LEN?lB:0),gy=y+1-lf,// (its very end's pier the same: down to its bank, as its abutment above)
        top=sy+beam+1;if(gy<=top)continue;const n2=gy-top,wet=wetF(x,y+1)&&lf===liftF(x,y+1),d=nearS(t),[tp,s]=bay(t),pw=b.stone?2.5*k:k;
        for(let yy=top;yy<gy;yy++){const dz=yy-top;let c2=null;
          if(d<pw)c2=b.stone?course(x,yy,d>pw-k?.8:1):d<pw/2?C.plank[1]:C.beam[0];
          else if(b.stone){const q=(tp-pw)/Math.max(1,s-2*pw),ar=(n2-2*k)*(1-Math.sqrt(Math.max(0,1-(2*q-1)*(2*q-1))))+2*k;
            if(dz<ar-2*k)c2=C.stone[(Math.floor(yy/(3*k))+(x>>1))%2?0:1];else if(dz<ar)c2=(Math.floor(tp/(2*k))&1)?tmul(C.stone[0],1.06):C.stone[1];else{put(x,yy,[30,36,44],dz<ar+3*k?210:120);continue}}
          else if(n2>5*k&&s>4*k&&(Math.abs(tp-pw-dz*(s-2*pw)/n2)<.8*k||Math.abs(s-pw-tp-dz*(s-2*pw)/n2)<.8*k))c2=tmul(C.beam[0],.9);
          if(c2)put(x,yy,c2)}
        if(wet&&d<pw){put(x,gy,C.foam);put(x-1,gy+1,C.foam,170);put(x+1,gy+1,C.foam,170)}}}
    // (the rails on posts, or the parapets, along both its long sides on its very edge, rising rail px over it: a post every post px,
    //  a taller one at each corner, its top rail lit, its shadow under it, a middle rail; a stone one's parapet capped and coursed)
    for(let y=by0;y<=by1;y++)for(let x=bx0;x<=bx1;x++){if(!inB(x,y))continue;const [t,v]=TV(x,y);if(!side(x,y,v))continue;const sy=y-Math.round(H(t,v)),end=Math.min(t,LEN-t),ps=((t%post)+post)%post<1.2*k;
      if(b.stone){const pier=end<2.5*k||Math.abs(t-sA)<2*k||Math.abs(t-sB)<2*k,H=R+(pier?k:0);for(let j=1;j<=H;j++)put(x,sy-j,j===H?C.cap:j===H-1?C.stone[0]:j===1?tmul(C.stone[2],.8):(j===Math.ceil(H/2)||((x>>1)+(j>H/2?1:0))%3===0)?C.stone[2]:tmul(C.stone[1],1.04))}
      else if(end<1.5*k)for(let j=1;j<=R+2;j++)put(x,sy-j,j>=R+1?C.lit:j===1?C.beam[1]:C.beam[0]);
      else if(ps)for(let j=1;j<=R+1;j++)put(x,sy-j,j>=R?C.lit:C.beam[1]);
      else if(end>=k){put(x,sy-R,C.lit);put(x,sy-R+1,C.beam[1]);put(x,sy-(R>>1),C.plank[0]);put(x,sy-(R>>1)+1,C.beam[1])}}
    const cv=mkcv(PW,PH);cv.getContext('2d').putImageData(img,0,0);return {cv,x:bx0/r,y:py0/r,y1:(by1+1)/r}}}

/* the bridges as their own layer (render.js drawWorld, through worldterrain.js terrainEnts): each in view among what stands, by its south
   edge, its picture made once its land is painted (its chunk's lift known) and kept for the scene's resolution; one in water under a
   bridge has the bridge drawn again over him (bridgeOver: worldterrain.js liftDraw) */
function bridgeEnts(ents,cam){const r=sceneRes(),P0=WorldArt.plan;if(!P0)return;const BRS=waysOf(P0).bridges;if(!BRS)return;
  for(const b of BRS){const ex=b.L/2+b.hw+8+WORLD_WAYS.bridge.reach*2;if(b.mx+ex<cam.x||b.mx-ex>cam.x+VW||b.my+ex<cam.y||b.my-ex-40>cam.y+VH||!seenAny(b.mx-b.L/2,b.my-b.L/2,b.mx+b.L/2+1,b.my+b.L/2+1))continue;// (none of it known: fog.js VIEW_SEEN)
    const ends=()=>[-1,1].every(sg=>{const x=b.mx+sg*b.ux*(b.L/2+12),y=b.my+sg*b.uy*(b.L/2+12),c=WorldArt.chunks.get(Math.floor(y/CHUNK)*WorldArt.cols+Math.floor(x/CHUNK));return c&&c.lift&&(c.fr||1)>=r});
    // (made again once the land at both its ends is painted, so its ends meet the land as it is drawn)
    if(!b.pic||b.picR!==r||(!b.picEnds&&ends())){const c=WorldArt.chunks.get(Math.floor(b.my/CHUNK)*WorldArt.cols+Math.floor(b.mx/CHUNK));if(!c||!c.lift)continue;b.picEnds=ends();b.pic=bridgePic(b,r)||{none:true};b.picR=r;if(b.c)WorldArt.decks.delete(b.c)}
    const q=b.pic;if(q.none)continue;ents.push({st:true,y:q.y1,f:()=>ctx.drawImage(q.cv,q.x-cam.x,q.y-cam.y,q.cv.width/r,q.cv.height/r)})}}
function bridgeOver(x,y,L){const P0=WorldArt.plan;if(!P0||!P0.ways||ON_DECK)return;const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH||!waterBand(ty*MW+tx))return;
  const r=sceneRes(),cam={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)};
  for(const b of P0.ways.bridges||[]){const q=b.pic;if(!q||q.none||b.picR!==r||x<q.x||x>q.x+q.cv.width/r||y<q.y||y>q.y1+4)continue;
    // (on whole px of the map, as everything drawn: his place is not, 2026-11-17)
    const bx0=Math.max(q.x,Math.floor(x-10)),bx1=Math.min(q.x+q.cv.width/r,Math.ceil(x+10)),by0=Math.max(q.y,Math.floor(y-L-30)),by1=Math.min(q.y+q.cv.height/r,Math.ceil(y-L+3));if(bx1<=bx0||by1<=by0)continue;
    ctx.drawImage(q.cv,(bx0-q.x)*r,(by0-q.y)*r,(bx1-bx0)*r,(by1-by0)*r,bx0-cam.x,by0-cam.y,bx1-bx0,by1-by0)}}
// (a river's surface between two of its points (levels, t 0-1 along): the lab's, stepped a whole step (WORLD_WAYS.river.step) at a
//  time, a fall at each (the owner, 2026-11-15: "Look how the river and hill work in the lab": its surface runs flat, then drops a
//  level over a fall, down the hills); one dropping steps.min levels or more at once falls at its middle)
function riverSurf(A,B,t){const s=A-B<WORLD_TERRAIN.steps.min?A+(B-A)*t:t<.5?A:B,st=WORLD_WAYS.river.step;return st>0?Math.floor(s/st+1e-4)*st:s}
/* (where a river runs as rapids, its surface sloping down a drop instead of stepping over a fall (the owner, 2026-11-19: "I see waterfall
   in big river looks weird": a wide river stepping two levels at once drew a straight white band right across its water above a
   lake): a reach falls.rapid.hw game px of half-width or more, within falls.rapid.mouth px (along it) of still water at its end or of a wider river it runs into (its level there), or
   within falls.rapid.bridge px of a bridge's deck; there its stepped surface (riverSurf) averaged over falls.rapid.ramp px along it
   each way (the window never past the run's ends, so it meets the still water's level), eased in over ramp px from the reach: no
   face (a fall) nor its lip and pool, white water down the slope (terrainChunk). Per river point, NaN where none (riverLevel)) */
function riverRamp(WY){const X=WY.X,Y=WY.Y,LV=WY.LV,n=X.length,R=new Float32Array(n).fill(NaN),FR=WORLD_TERRAIN.falls.rapid,on=new Uint8Array(n),D=new Float32Array(n),S=new Float32Array(n),core=new Uint8Array(n),BR=WY.bridges||[],ML=WM.lv||(WM.lv=reliefOf(WM));
  for(const k of WY.SP)on[k]=1;
  // (the river a point lies in the water of: another run's, wider, whose half-width reaches it (-1 none); that river's stepped level there)
  const run=new Int32Array(n),G=new Map(),cell=32;{let q=0;for(let k=0;k<n;k++){run[k]=q;if(!on[k])q++;const g=Math.floor(X[k]/cell)+','+Math.floor(Y[k]/cell);if(!G.has(g))G.set(g,[]);G.get(g).push(k)}}
  const inside=k=>{const cx=Math.floor(X[k]/cell),cy=Math.floor(Y[k]/cell);let b=-1,bd=0;for(let v=cy-1;v<=cy+1;v++)for(let u=cx-1;u<=cx+1;u++)for(const j of G.get(u+','+v)||[]){if(run[j]===run[k]||WY.HW[j]<=WY.HW[k]+1)continue;const d=Math.hypot(X[j]-X[k],Y[j]-Y[k])-WY.HW[j];if(d<bd){bd=d;b=j}}return b};
  const lvOf=j=>on[j]?riverSurf(LV[j],LV[j+1],0):j>0&&on[j-1]?riverSurf(LV[j-1],LV[j],1):LV[j];
  const still=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(tx<0||ty<0||tx>=MW||ty>=MH)return false;const i=ty*MW+tx;return tiles[i]===T_WATER&&(!(WM.river[i]&3)||!!(WY.mouth&&WY.mouth[i]))};
  for(let k0=0;k0<n;){let k1=k0;while(k1<n-1&&on[k1])k1++;
    for(let k=k0+1;k<=k1;k++)D[k]=D[k-1]+Math.hypot(X[k]-X[k-1],Y[k]-Y[k-1]);
    for(let k=k0;k<=k1;k++)S[k]=k<k1?riverSurf(LV[k],LV[k+1],0):k>k0?riverSurf(LV[k-1],LV[k],1):riverSurf(LV[k],LV[k],0);
    // (its end in water not its own: still water (a lake's, the sea's), or a brook's run over land into another's water (a river it
    //  joins): its mouth. From its first point there (ka) on its water lies at that water's level (ML), never a step of water raised in
    //  it; over ramp px before ka it eases down to that level)
    const wet=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);return tx>=0&&ty>=0&&tx<MW&&ty<MH&&tiles[ty*MW+tx]===T_WATER},back=k=>{let j=k;while(j>k0&&D[k]-D[j]<FR.join)j--;return j};
    let ka=k1+1;if(k1>k0&&(still(X[k1],Y[k1])||wet(X[k1],Y[k1])&&!wet(X[back(k1)],Y[back(k1)]))){ka=k1;while(ka>k0&&wet(X[ka-1],Y[ka-1]))ka--}
    else if(k1>k0&&inside(k1)>=0){ka=k1;while(ka>k0&&inside(ka-1)>=0)ka--}// (or its tail run on within a wider river's banks: from where it enters that river)
    for(let k=ka;k<=k1;k++){const i=Math.floor(Y[k]/TILE)*MW+Math.floor(X[k]/TILE),j=inside(k);S[k]=Math.min(S[k],ML[i],j>=0?lvOf(j):1e9)}
    for(let k=k1-1;k>=ka;k--)S[k]=Math.min(S[k],S[k+1]);// (and never above the water further in: a river's stepped surface, not its tile's level)
    const e0=still(X[k0],Y[k0]),e1=ka<=k1,DA=e1?D[ka]:D[k1];
    for(let k=k0;k<=k1;k++)core[k]=WY.HW[k]>=FR.hw||e1&&DA-D[k]<FR.mouth||e0&&D[k]-D[k0]<FR.mouth||BR.some(b=>Math.hypot(X[k]-b.mx,Y[k]-b.my)<b.L/2+FR.bridge)?1:0;
    // (each point's distance along to the nearest of the reach, both ways: its weight 1 there, 0 ramp px off it)
    const dc=new Float32Array(k1-k0+1);let last=-1e9;for(let k=k0;k<=k1;k++){if(core[k])last=D[k];dc[k-k0]=D[k]-last}
    last=1e9;for(let k=k1;k>=k0;k--){if(core[k])last=D[k];dc[k-k0]=Math.min(dc[k-k0],last-D[k])}
    const kz=Math.min(k1,ka-1);
    for(let k=k0;k<=k1;k++){const w=1-dc[k-k0]/FR.ramp;if(w<=0)continue;if(k>=ka){R[k]=S[k];continue}
      const rad=Math.min(FR.ramp,D[k]-D[k0],D[kz]-D[k]);let sm=0,sw=0;
      for(let j=k;j>=k0&&D[k]-D[j]<=rad;j--){const v=1-(D[k]-D[j])/(rad+1);sm+=S[j]*v;sw+=v}
      for(let j=k+1;j<=kz&&D[j]-D[k]<=rad;j++){const v=1-(D[j]-D[k])/(rad+1);sm+=S[j]*v;sw+=v}
      R[k]=S[k]+(sm/sw-S[k])*Math.min(1,w)}
    // (down to its mouth's level over the ramp before it: from the ramp's value ramp px up to the water's at ka, never rising)
    if(e1){let ku=ka;while(ku>k0&&DA-D[ku-1]<=FR.ramp)ku--;const top=R[ku]===R[ku]?R[ku]:S[ku],lo=S[ka];
      for(let k=ku;k<ka;k++){const f=FR.ramp>0?Math.min(1,(D[k]-(DA-FR.ramp))/FR.ramp):1;R[k]=Math.max(lo,top+(lo-top)*Math.max(0,f))}}
    // (never rising downstream where its river does not)
    for(let k=k0+1;k<=k1;k++)if(R[k]===R[k]&&R[k-1]===R[k-1]&&LV[k]<=LV[k-1]&&R[k]>R[k-1])R[k]=R[k-1];
    k0=k1+1}
  return R}
// (a river's surface at segment a, t 0-1 along it: on its rapids' ramp (riverRamp), else stepped (riverSurf))
function riverLevel(WY,a,t){const R=WY.RR||(WY.RR=riverRamp(WY)),r0=R[a],r1=R[a+1];if(r0!==r0&&r1!==r1)return riverSurf(WY.LV[a],WY.LV[a+1],t);
  const p=r0===r0?r0:riverSurf(WY.LV[a],WY.LV[a+1],0),q=r1===r1?r1:riverSurf(WY.LV[a],WY.LV[a+1],1);return p+(q-p)*t}
// (how far each river point lies from a fall along its river (game px; less than 0 above it, more below), within a fall's lip above and
//  its pool below (WORLD_TERRAIN.falls); else 1e9: a fall where its stepped surface (riverSurf) drops from one point to the next)
function fallDist(WY){const X=WY.X,Y=WY.Y,LV=WY.LV,n=LV.length,FD=new Float32Array(n).fill(1e9),FA=WORLD_TERRAIN.falls,gap=(a,b)=>Math.hypot(X[b]-X[a],Y[b]-Y[a]);
  const RR=WY.RR||(WY.RR=riverRamp(WY));// (no fall on a rapids' reach: riverRamp)
  for(let a=0;a+1<n;a++){const g=gap(a,a+1);if(g>24||RR[a]===RR[a]||RR[a+1]===RR[a+1]||riverSurf(LV[a],LV[a+1],0)-riverSurf(LV[a],LV[a+1],1)<.5)continue;
    let d=g/2;for(let b=a;b>=0&&d<FA.lip;b--){if(Math.abs(FD[b])>d)FD[b]=-d;if(b>0){const h=gap(b-1,b);if(h>24)break;d+=h}}
    d=g/2;for(let b=a+1;b<n&&d<FA.pool;b++){if(Math.abs(FD[b])>d)FD[b]=d;if(b+1<n){const h=gap(b,b+1);if(h>24)break;d+=h}}}
  return FD}
// where one crossing a bridge is drawn (render.js drawMover): on its deck at its height (a deck stands over the water's lift), and on a
// turned one, along it: its crossing walked straight between its end tiles (world.js walk), drawn along the road to its deck, the deck
// and the road on from it. [dx, dy, on its deck] (game px to move him by), or null off every bridge; x, y his place.
// With a 3D profile, the last value is the map depth offset, separate from vertical movement.
// ON_DECK: the one being drawn stands on a deck (bridgeOver draws no bridge over him)
let ON_DECK=false;
// (the bridges whose span (and half its width either side) reaches each tile: a map from the tile's index, kept on the bridges' list,
// so a mover asks only those by him, not every bridge in the world each frame)
function bridgeTiles(BR){if(BR._bt)return BR._bt;const M=new Map();for(const b of BR){const brook=b.ex===undefined,hx=b.ux*b.L/2,hy=b.uy*b.L/2,[ex,ey,fx,fy]=brook?[b.mx-hx,b.my-hy,b.mx+hx,b.my+hy]:[b.ex,b.ey,b.fx,b.fy],m=b.hw+3+WORLD_WAYS.bridge.reach+WORLD_WAYS.bridge.stair.run,// (and its run-on and its stairs past its end tiles)
   
    x0=Math.floor((Math.min(ex,fx)-m)/TILE),x1=Math.floor((Math.max(ex,fx)+m)/TILE),y0=Math.floor((Math.min(ey,fy)-m)/TILE),y1=Math.floor((Math.max(ey,fy)+m)/TILE);
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const k=ty*MW+tx;let L=M.get(k);if(!L)M.set(k,L=[]);L.push(b)}}
  return BR._bt=M}
function bridgeShift(x,y,profile){const P0=WorldArt.plan;if(!P0||!P0.ways||!P0.ways.bridges||typeof liftAt!=='function')return null;
  const near=bridgeTiles(P0.ways.bridges).get(Math.floor(y/TILE)*MW+Math.floor(x/TILE));if(!near)return null;
  for(const b of near){if(!b.pr)continue;const brook=b.ex===undefined,s=brook?-1:(x-b.ex)*b.ax+(y-b.ey)*b.ay,q=brook?(y-b.my)*b.ux-(x-b.mx)*b.uy:(y-b.ey)*b.ax-(x-b.ex)*b.ay;// (brook: a small bridge on the road over a brook, no end tiles)
    if(Math.abs(q)>b.hw+2)continue;
    const p=profile?profile(b):b.pr;
    // (past its end tiles but on its run-on or its stairs, a straight one's: on it all the same, at their height: he was drawn on the
    //  ground under its stairs and the bank laid over him)
    if(s<0||s>b.al){if(b.diag)continue;const t0=((x-b.mx)*b.ux+(y-b.my)*b.uy)*p.r-p.lo;if(t0<0||t0>p.hi-p.lo)continue}
    const r=p.r,A=[b.mx+b.ux*p.lo/r,b.my+b.uy*p.lo/r],Bp=[b.mx+b.ux*p.hi/r,b.my+b.uy*p.hi/r];let vx=x,vy=y,t;
    if(b.diag){const la=Math.hypot(A[0]-b.ex,A[1]-b.ey),ld=(p.hi-p.lo)/r,lb=Math.hypot(b.fx-Bp[0],b.fy-Bp[1]),v=s/b.al*(la+ld+lb);
      if(v<la){const f=v/la;vx=b.ex+(A[0]-b.ex)*f;vy=b.ey+(A[1]-b.ey)*f}else if(v<la+ld){const f=(v-la)/ld;vx=A[0]+(Bp[0]-A[0])*f;vy=A[1]+(Bp[1]-A[1])*f}else{const f=(v-la-ld)/(lb||1);vx=Bp[0]+(b.fx-Bp[0])*f;vy=Bp[1]+(b.fy-Bp[1])*f}
      const qx=-b.uy,qy=b.ux;vx+=qx*q*.5;vy+=qy*q*.5}
    t=((vx-b.mx)*b.ux+(vy-b.my)*b.uy)*r-p.lo;const dq=Math.abs((vy-b.my)*b.ux-(vx-b.mx)*b.uy);
    const on=t>=0&&t<=p.hi-p.lo&&dq<=b.hw+1,H=bridgeH(p,t,dq*r),
      want=on?Math.max(H/r,liftAt(vx,vy)):liftAt(vx,vy);
    if(profile)return [vx-x,liftAt(x,y)-want,on,vy-y];
    return [vx-x,vy-y-(want-liftAt(x,y)),on]}
  return null}
// (a bridge's open span cut out of a road's band (S, at sc px a game px over x0,y0 w x h): nearer its line than its half-width and
//  reach, and more than abut game px in from its ends; the lab's OPEN: worldlab.js. With wet (px j drawn water): a road's bridge's
//  where water is drawn, as far as its ends may run on (reach), and only there: its road runs under it to the water's edge, whole
//  where no water is drawn and no bridge stands (bridgePic))
function bridgeOpen(BRS,B,x0,y0,w,h,sc,reach,wet){if(!BRS)return;const BG=WORLD_WAYS.bridge,ab=BG.abut;
  for(const b of BRS){const fit=wet&&!b.small,hl=fit?b.L/2+BG.reach:b.L/2-ab,hv=b.hw+reach;if(hl<=0)continue;const ex=(Math.abs(b.ux)*hl+Math.abs(b.uy)*hv)*sc,ey=(Math.abs(b.uy)*hl+Math.abs(b.ux)*hv)*sc,cx=b.mx*sc-x0,cy=b.my*sc-y0;
    const xa=Math.max(0,Math.floor(cx-ex)),xb=Math.min(w-1,Math.ceil(cx+ex)),ya=Math.max(0,Math.floor(cy-ey)),yb=Math.min(h-1,Math.ceil(cy+ey));
    for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const dx=(x+.5-cx)/sc,dy=(y+.5-cy)/sc;if(Math.abs(dx*b.ux+dy*b.uy)<hl&&Math.abs(dy*b.ux-dx*b.uy)<hv){const j=y*w+x;if(fit&&!wet(j))continue;B.S[j]=1e9;B.Q[j]=-1}}}}
// (a bridge's deck's level: its higher bank's (worldplace.js placeLevel), level from it to the lower, which its stairs come down to
//  (the owner, 2026-12-01: "the bridge require same level land to be no stair, or going to higher one will require stair"); it stood
//  clear levels over its water, higher than both its banks, with stairs down to each)
function bridgeDeck(c){return Math.max(placeLevel(WM,c.i),placeLevel(WM,c.j))}
// (a bridge's deck at game px, for what sails under it (worldart.js WorldArt.deck, world/ships.js): its deck and rails, one colour:
// only its shape is read. As long as its picture and where it lies once that is made (b.pr: fitted to the water drawn, bridgePic;
// kept anew then: bridgeEnts), the plan's till then; none where no bridge is drawn)
function wayDeck(c){const b=(waysOf(WorldArt.ensure()).bridges||[]).find(q=>q.c===c);if(!b||b.pic&&b.pic.none)return {cv:mkc(1,1,()=>{}),x:0,y:0,foot:0};
  const p=b.pr,a=p?p.lo/p.r:-b.L/2,z=p?p.hi/p.r:b.L/2,L=z-a,mx=b.mx+b.ux*(a+z)/2,my=b.my+b.uy*(a+z)/2;
  const R=Math.ceil(WORLD_WAYS.bridge.rail*WAY_LP),ex=Math.abs(b.ux)*L/2+Math.abs(b.uy)*b.hw+1,ey=Math.abs(b.uy)*L/2+Math.abs(b.ux)*b.hw+1,x=Math.floor(mx-ex),y=Math.floor(my-ey)-R,w=Math.ceil(2*ex)+1,h=Math.ceil(2*ey)+R+2;
  return {cv:mkc(w,h,g=>{g.fillStyle='#000';g.translate(mx-x,my-y-R/2);g.rotate(Math.atan2(b.uy,b.ux));g.fillRect(-L/2,-b.hw-R/2,L,2*b.hw+R)}),x,y,foot:y+h-1}}
