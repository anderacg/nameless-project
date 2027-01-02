'use strict';
/* ---------- townsfolk: the people living in each holding, and their day by the clock (data/townfolk.js TOWNFOLK; the owner,
   2026-11-15: "Add people to the town and make their daily life routines") ----------
   Only round holdings near you, never saved, as the estates' workers (world/folk.js) and a camp's people (world/encampments.js
   CampFolk) are: made from the holding's seed as you come near, each where the hour has him (as if you had watched all along),
   forgotten far off. As many as its people give (TOWNFOLK.per, least to most). Each has a home (one of its houses, or its centre)
   and, by his role, a place of work (TOWNFOLK.work: the smithy's door, the market, a stall or a cart in the street, the well; a
   smith his post in it, at its anvil or its fire, at his work there: TOWNFOLK.craft);
   the rest have no trade (at their door, on errands to the well and the square), and the children play in the square. Their day:
   asleep at home by night (inside, unseen); out at their door at dawn; at work in the morning; at midday some at the square before
   the centre, the market or the well; back to work; in the evening at the tavern (the brewery's door) or chatting outside their
   own; home at dusk. A band or a beast near, the holding afraid, besieged or sacked: everyone indoors. They walk the town's open
   ground and streets (TownWalk: never through a building, a field or a wall), each way found once as they set out. Drawn within
   your sight in the world's figures and their land's dress. Their own seeded streams: the world's Math.random untouched ---------- */

/* the ground a holding's people walk: its town and TOWNFOLK.pad tiles round it, its square too; a byte a tile, free where one may
   walk (no water or peak, no building, field or wall: lots.js occAt, townwalls.js), and its cost (TOWNFOLK.cost: the streets
   cheapest). The cheapest way to a tile from anywhere in it (field), made once for each tile asked and kept.
   ways: by its streets and lanes as drawn (2026-12-28, townspeople cut across yards past the lanes laid to their doors: gfx/worldways.js
   townLanes): a tile one runs through is a street's, its square's too, any other TOWNFOLK.cost.off times as dear; one walks on
   the line drawn (on: a tile's point of it), and cuts a corner only where that is no dearer than the way round. Its people's; its
   watch's rounds without (townwatch.js) */
const TF_STEPS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
class TownWalk{
  constructor(t,ways){const F=TOWNFOLK,b=Layout.of(t).innerBox()||{x0:t.tx,y0:t.ty,x1:t.tx,y1:t.ty},p=F.pad,C=F.cost,wall=new Set(TownWall.of(t)?.shut||[]);
    this.x0=Math.max(0,Math.min(b.x0,t.tx-F.square.w)-p);this.y0=Math.max(0,b.y0-p);this.x1=Math.min(MW-1,Math.max(b.x1,t.tx+F.square.w)+p);this.y1=Math.min(MH-1,Math.max(b.y1,t.ty+F.square.d)+p);
    const w=this.w=this.x1-this.x0+1,h=this.h=this.y1-this.y0+1;this.free=new Uint8Array(w*h);this.cost=new Float32Array(w*h);this.fields=new Map();
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=this.x0+x,Y=this.y0+y,i=Y*MW+X,k=tiles[i];if(!passable(k)||occAt(X,Y)>0||wall.has(i))continue;
      const j=y*w+x;this.free[j]=1;this.cost[j]=(k===T_ROAD||k===T_FORD?C.road:k===T_OPEN?C.open:k===T_HILL?C.hill:k===T_FOREST?C.forest:C.other)*(FootGrid.tile(X,Y)?C.foot:1)}
    this.on=new Map();if(ways)this.follow(t)}
  // (its streets, lanes and square marked: each tile's point of the way through it, the nearest its middle, a road's before a lane's)
  follow(t){const P=WorldArt.ensure(),C=TOWNFOLK.cost,near=new Map(),h=heartBox(t),put=(x,y,b)=>{const j=this.at(Math.floor(x/TILE),Math.floor(y/TILE));if(j<0||!this.free[j])return;
      const m=this.mid(j),d=Math.hypot(x-m.x,y-m.y)+b;if(!(near.get(j)<=d)){near.set(j,d);this.on.set(j,{x,y})}};
    for(const p of townLanes(P)[TOWNS.indexOf(t)]||[])for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/2));for(let s=0;s<=n;s++)put(a+(c-a)*s/n,b+(d-b)*s/n,TILE)}
    for(let j=0;j<this.free.length;j++){if(!this.free[j])continue;const m=this.mid(j),r=artRoadNear(P,m.x,m.y);if(r[2]<TILE)put(r[0],r[1],0)}
    for(let j=0;j<this.free.length;j++){if(!this.free[j])continue;const x=this.x0+j%this.w,y=this.y0+Math.floor(j/this.w),k=tiles[y*MW+x],foot=FootGrid.tile(x,y)?C.foot:1;
      if(this.on.has(j)||h&&x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h)this.cost[j]=C.road*foot;else if(k!==T_ROAD&&k!==T_FORD)this.cost[j]*=C.off}}
  // (what the straight line from one point to another costs, as a way's steps do)
  toll(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/4));let c=0;for(let i=0;i<n;i++){const u=(i+.5)/n,j=this.at(Math.floor((x0+(x1-x0)*u)/TILE),Math.floor((y0+(y1-y0)*u)/TILE));c+=j<0?Infinity:this.cost[j]}return c/n*d/TILE}
  // (a tile's place in the box, -1 outside it; whether it is free; a point's)
  at(tx,ty){return tx<this.x0||ty<this.y0||tx>this.x1||ty>this.y1?-1:(ty-this.y0)*this.w+tx-this.x0}
  ok(tx,ty){const j=this.at(tx,ty);return j>=0&&this.free[j]===1}
  okAt(x,y){return this.ok(Math.floor(x/TILE),Math.floor(y/TILE))}
  mid(j){const x=j%this.w;return{x:(this.x0+x+.5)*TILE,y:(this.y0+(j-x)/this.w+.5)*TILE}}
  // (each tile's cost to reach tile j, Dijkstra's way from it, kept as floats (fround: a tile popped is the one pushed): a diagonal
  // only between two free tiles, as the lanes go)
  field(j){let D=this.fields.get(j);if(D)return D;const w=this.w,h=this.h,H=new WayHeap();D=new Float32Array(w*h).fill(Infinity);
    if(this.free[j]){D[j]=0;H.push(0,j)}
    while(H.n){const d=H.top,q=H.pop();if(d>D[q])continue;const x=q%w,y=(q-x)/w;
      for(const [a,b,c] of TF_STEPS){const X=x+a,Y=y+b,m=Y*w+X;if(X<0||Y<0||X>=w||Y>=h||!this.free[m]||a&&b&&!(this.free[y*w+X]&&this.free[Y*w+x]))continue;
        const e=Math.fround(d+c*(this.cost[m]+this.cost[q])/2);if(e<D[m]){D[m]=e;H.push(e,m)}}}
    if(this.fields.size>=64)this.fields.clear();this.fields.set(j,D);return D}
  // (is the straight line from one point to another clear, and 3 px either side of it: a figure never brushes a wall; nor crosses
  // what stands in the street, a cart, a well, a garden: the one list, world/footgrid.js)
  clear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0);if(!d)return this.okAt(x0,y0);const n=Math.ceil(d/2),nx=-(y1-y0)/d*3,ny=(x1-x0)/d*3;
    for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(!this.okAt(x,y)||!this.okAt(x+nx,y+ny)||!this.okAt(x-nx,y-ny))return false}
    return FootGrid.clear(x0,y0,x1,y1)&&FootGrid.clear(x0+nx,y0+ny,x1+nx,y1+ny)&&FootGrid.clear(x0-nx,y0-ny,x1-nx,y1-ny)}
  // the way from (x, y) to the point g: down the field tile by tile, cut to its corners where the line is clear (and, by its ways,
  // no dearer than the steps it saves); null: none
  way(x,y,g){const w=this.w,j=this.at(Math.floor(g.x/TILE),Math.floor(g.y/TILE));let s=this.at(Math.floor(x/TILE),Math.floor(y/TILE));const s0=s;if(j<0||s<0||!this.free[j])return null;
    const D=this.field(j);if(!(D[s]<Infinity))return null;const pts=[],V=this.on.size>0;
    while(s!==j){const sx=s%w,sy=(s-sx)/w;let b=-1,bd=D[s];
      for(const [a,c] of TF_STEPS){const X=sx+a,Y=sy+c,m=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<this.h&&D[m]<bd&&(!a||!c||this.free[sy*w+X]&&this.free[Y*w+sx])){bd=D[m];b=m}}
      if(b<0)return null;s=b;if(s!==j)pts.push({...(this.on.get(s)||this.mid(s)),D:D[s]})}
    pts.push({x:g.x,y:g.y,D:0});const out=[],slack=TOWNFOLK.cost.slack;let cx=x,cy=y,cD=D[s0];
    for(let i=0;i<pts.length;){let k=pts.length-1;const q=()=>pts[k];while(k>i&&(V&&this.toll(cx,cy,q().x,q().y)>cD-q().D+slack||!this.clear(cx,cy,q().x,q().y)))k--;({x:cx,y:cy,D:cD}=q());out.push({x:cx,y:cy});i=k+1}
    return out}
}

/* a holding's person on the map (TownFolk makes them): a world object seen within your sight while out of doors, his name, role
   and holding over him. Nearby clicks start a conversation; busy, or from farther away, he calls out over his head (ui/speech.js). */
class TownDweller extends Person{
  get mapKind(){return 'townsfolk'}
  get ofHolding(){return this.holding}
  here(){const C=TownFolk.of.get(this.holding);return !!C&&!this.hid&&C.ppl.includes(this)}
  get meetsAnyTime(){return true}
  inView(V){return !this.hid&&yourSight(V).sees(this.x,this.y,1.3)}
  pick(at){if(this.inView(at.V))at.add(this,5,4)}
  // (what he says now, by what he is about)
  line(){const L=TOWNFOLK.greet[TownFolk.atPost(this)?this.post.k:this.mode]||TOWNFOLK.greet.chat;return L[folkHash(this.id+'|'+G.day+'|'+this.mode)%L.length]}
  // (too busy to stop and talk: at work at his post (a smith at his anvil), a child at play, hurrying home)
  busy(){return TownFolk.atPost(this)||!!this.child||!!this.hurry}
  // (what he has for you today: work (he knows the holding's jobs, a share of folk while there are some), news (a share); null, none:
  // a child, busy, or just about his day (TOWNFOLK.knows))
  knows(){const t=this.holding,K=TOWNFOLK.knows;if(this.child||this.busy()||!t||t.gone)return null;const h=folkHash(this.id+'|knows|'+G.day)%1000/1000;
    const work=h<K.work&&!t.ruined()&&!foeAt(t)&&jobsAt(t).length>0,news=work||h>=1-K.news;return work||news?{work,news}:null}
  /* met where he stands, once you have walked up to him (world.js approach): with work or news for you, a talk (the owner, 2026-12-04:
     "all living like town folks should interact the same as NPC, bring dialogue system"); busy or with nothing for you, his words
     over his head (ui/speech.js), and nothing more from him a while however often he is clicked (2026-12-05: "the box callout above
     town folks will happen only when that person dont have much things to interact"). By his holding's middle, its window does not
     open after (G.lastTown: not till you go off and come back) */
  meet(){if(Speech.busy(this))return;const t=this.holding;if(t&&Math.hypot(P.x-t.x,P.y-t.y)<11)G.lastTown=t;
    if(this.canTalk()&&this.knows())return new Conversation(new FolkSpeaker(this,t)).say(htmlText(this.line())).show({close:['talk-folk-leave',null,'Leave']});
    Speech.say(this,this.line())}
  canTalk(){return G.mode==='world'&&!G.modal&&Math.hypot(this.x-P.x,this.y-P.y)<=worldBattleReach(this)}
  // (where he lives: a house of its (houses.js House: its kind) or its centre (its keep, hall or citadel); where he is now)
  lives(){const l=this.home?.lot;return !l?'':l.k==='house'?'lives in a '+housePick(this.holding,l).kindN().toLowerCase():'lives in the '+String(l.type||'hall').replace(/_/g,' ')}
  where(){return TOWNFOLK.where[this.hid?'home':TownFolk.atPost(this)?this.post.k:this.mode==='work'&&!this.job&&!this.child?'errand':this.mode]||''}
  tip(){const n=Discovery.nameOf(this.holding),L=this.lives();return '<b>'+htmlText(this.name)+'</b><small>'+cap1(this.role)+', of '+htmlText(n)+(L?', '+L:'')+'</small><span class="act">Click: '+(this.knows()?'talk':this.busy()?'busy':'greet')+'</span>'}
}

/* ---------- a holding's people (C: its ground, walk; its spots: homes, places of work, the square (before the centre's gate), the
   wells, the market, the tavern; ppl) ----------
   a spot: where people stand ({id, area: the free tiles round it they stand on, its own first, face: the x they look to there}) */
// (px from point p to the square of side n px at (x, y))
const boxGap=(p,x,y,n)=>Math.hypot(Math.max(x-p.x,0,p.x-x-n),Math.max(y-p.y,0,p.y-y-n));
class TownFolk{
  static of=new Map();
  // (what changes them: its lots, built or not, where they stand)
  static key(t){return t.lots.length+'|'+t.lots.reduce((n,l)=>n+(l.st==='built'?1:0)+l.x*3+l.y*7,0)}
  // (how many are about: one for every TOWNFOLK.per of its people, least to most)
  static count(t){const F=TOWNFOLK;return clamp(Math.round((t.pop||t.T.pop0)/F.per),F.least,F.most)}
  // (a spot at the free tiles within r of tile (tx, ty) its people reach from the square (C.reach), the nearest first, 9 at most;
  // null: none)
  static spot(C,id,tx,ty,r,face){const W=C.walk,area=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=W.at(tx+i,ty+j);if(k>=0&&W.free[k]&&C.reach[k]<Infinity)area.push([Math.hypot(i,j),k])}
    if(!area.length)return null;area.sort((a,b)=>a[0]-b[0]);return{id,area:area.slice(0,9).map(a=>a[1]),face:face??null}}
  // (a lot's door: the free tile before its face (lots.js lotDoor), else the nearest round it; its people stand there and beside it)
  static door(C,l,r){const [dx,dy]=lotDoor(l),W=C.walk,ring=[];for(let j=-1;j<=l.n;j++)for(let i=-1;i<=l.n;i++)if(i<0||j<0||i>=l.n||j>=l.n)ring.push([l.x+i,l.y+j]);
    ring.sort((a,b)=>Math.hypot(a[0]-dx,a[1]-dy)-Math.hypot(b[0]-dx,b[1]-dy));
    for(const [x,y] of ring){const k=W.at(x,y);if(k>=0&&W.free[k]&&C.reach[k]<Infinity){const s=this.spot(C,'lot'+l.id,x,y,r||0,(l.x+l.n/2)*TILE);if(s)s.lot=l;return s}}return null}
  /* a post at lot l, by its door's spot s (TOWNFOLK.craft k): beside its anvil facing it, or before its fire, on the map: {k, lot, way,
     in2, in3: where he stands as each view lays its building, clear}; null: none there, or too far from the door to walk to straight.
     Taken from its model (gfx/hearths.js Hearths.seat), whichever way it faces; in the 2D view where its picture shows them, from its
     pixels (2026-12-31: read off the picture alone, a smithy facing away had no anvil and no fire, and its smiths stood at its door) */
  static post(C,t,l,s,k,jobs){const Q=TOWNFOLK.craft[k];if(!Q||typeof Hearths==='undefined')return null;const m=lotModel(t,l),d=C.walk.mid(s.area[0]),X=l.x*TILE+2,Y=l.y*TILE+2,E=(l.x+l.n)*TILE-2,S=(l.y+l.n)*TILE-2,
      in2=this.stood(l,m,k,Q,2,jobs),in3=this.stood(l,m,k,Q,3,jobs);if(!in2||!in3)return null;
    // (its way in: the door's own tile, then straight into the lot's yard before it, so never across another lot)
    for(const o of [in2,in3])if(Math.hypot(o.x-d.x,o.y-d.y)>3*TILE)return null;
    return{k,lot:l,way:[d,{x:clamp(d.x,X,E),y:clamp(d.y,Y,S)}],in2,in3,...in2}}
  // (where he stands at it as view v lays the building: {x, y, dir, at: [x, y] where his work is}, kept in the yard; two posts of one
  // lot could come to one spot, one smith drawn over the other: the later one stands TOWNFOLK.apart px aside, facing his work; the
  // owner, 2026-12-05: "the unit or living things gets cut-off or draw incorrectly")
  static stood(l,m,k,Q,v,jobs){const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N),q=bn/m.cell,W=k==='anvil'?1:-1,X=l.x*TILE+2,Y=l.y*TILE+2,E=(l.x+l.n)*TILE-2,S=(l.y+l.n)*TILE-2,A=TOWNFOLK.apart;let o=null;
    if(v===2){const P=k==='anvil'?Hearths.anvil(m.img,m):Hearths.pix(m.img,m);if(P){const [x0,y0,x1]=k==='anvil'?P.face:[P.box[0],P.box[1],P.box[0]+P.box[2]],x=bx+(x0+x1)/2*q;o={x:(k==='anvil'?bx+x0*q:x)-W*Q.off,y:by+(P.foot+1)*q,dir:W,at:[x,by+y0*q]}}}
    // (from the model: the fire's man before it, a step off the anvil's side; the anvil's on its far side from the fire, or, the wall
    //  to the east or west, out from the wall: n, the way the fire's wall looks; s, which side of the fire the anvil stands)
    if(!o){const seat=k=>{const P=Hearths.seat(m,k);return P&&{...P,...footLay([{x:P.x,y:P.y,w:0,h:0}],bx,by,q,m.cell,v)[0]}},A=seat('anvil'),F=seat('forge'),p=k==='anvil'?A:F;if(!p)return null;
      const n=F?F.n:[0,1],side=!!n[0],s=A&&F?(side?A.y>F.y:A.x>F.x)?1:-1:-1,r=Q.off+p.r*q;
      o=k==='anvil'?{x:p.x+(side?n[0]:s)*r,y:p.y,dir:side?-n[0]:-s}:{x:p.x+(side?n[0]:-s)*Q.off,y:p.y+(side?-s:n[1])*Q.off,dir:side?-n[0]:s};o.at=[p.x,p.y-p.z*q]}
    o.x=clamp(o.x,X,E);o.y=clamp(o.y,Y,S);
    const b=(jobs||[]).find(j=>{const p=j.post&&j.post.lot===l&&j.post['in'+v];return p&&Math.abs(p.x-o.x)<A&&Math.abs(p.y-o.y)<A});if(b){const x=b.post['in'+v].x;o.x=x-A>=X?x-A:x+A;o.dir=o.at[0]>=o.x?1:-1}
    return o}
  // (his post in this view: in the 3D view moved off what the model has there, its anvil, a post)
  static clear(q){const v=footView();Object.assign(q,q['in'+v]);if(v===3)Object.assign(q,FootGrid.off(q.x,q.y))}
  // (at work at his post, and there now)
  static working(p){return !!p.post&&p.mode==='work'}
  static atPost(p){return this.working(p)&&Math.abs(p.x-p.post.x)<.5&&Math.abs(p.y-p.post.y)<.5}
  /* who lives there (count): homes by the room each gives (its households, its centre's; lots.js HOUSING), the places of work
     filled first one a place, then the second of each, children and those of no trade the rest; each his home, name, look and
     stream */
  static make(t){const F=TOWNFOLK,walk=new TownWalk(t,true),C={t,walk,ppl:[],homes:[],fight:null,key:this.key(t),f:Clock.frac,danger:this.danger(t)};this.of.set(t,C);
    // (the square: the tiles before the centre's gate, F.square.w either side and d out; its reach from the gate, or the nearest free tile)
    const g=[[t.tx,t.ty+1],...TF_STEPS.map(([a,b])=>[t.tx+a,t.ty+1+b])].map(([x,y])=>walk.at(x,y)).find(k=>k>=0&&walk.free[k]);if(g==null)return C;
    C.reach=walk.field(g);const sq=[];for(let y=t.ty+1;y<=t.ty+F.square.d;y++)for(let x=t.tx-F.square.w;x<=t.tx+F.square.w;x++){const k=walk.at(x,y);if(k>=0&&walk.free[k]&&C.reach[k]<Infinity)sq.push(k)}
    C.square={id:'square',area:sq.length?sq:[g],face:null};
    const R=seeded(t.seed*7919+29),lots=(t.lots||[]).filter(l=>l.st==='built'),homes=[],jobs=[],well=[];
    for(const l of lots){const k=l.k==='nook'?l.type:INNER.includes(l.k)&&bldLv(t,l.k)>0?l.k:null,J=k&&F.work[k];
      if(l.k==='house'&&!yardLot(l)||l.k==='centre'){const s=this.door(C,l),room=l.k==='house'?lotHouseholds(t,l)*HOUSING.household:HOUSING.centre[l.type]||0;if(s&&room>0)homes.push([s,room])}
      if(!J)continue;const s=this.door(C,l,k==='brewery'||k==='market'?2:1);if(!s)continue;
      if(k==='well')well.push(s);if(k==='market')C.market=s;if(k==='brewery')C.tavern=s;for(let n=0;n<J.n;n++)jobs.push({n,k,s,J,post:J.at?this.post(C,t,l,s,J.at[n%J.at.length],jobs):null})}
    if(!homes.length)homes.push([C.square,1]);C.homes=homes.map(h=>h[0]);jobs.sort((a,b)=>a.n-b.n);
    C.noon=[C.square,C.market,...well].filter(Boolean);C.errands=[C.square,...well];
    const N=this.count(t),kids=Math.round(N*F.child),work=Math.min(jobs.length,N-kids-Math.round((N-kids)*F.folk)),room=homes.reduce((a,h)=>a+h[1],0),D=F.day,span=a=>a[0]+R()*(a[1]-a[0]);
    // (each home as many as its share of the room; one with a trade in the home nearest his work with a place left, the rest by chance)
    const hs=homes.map(([s,r])=>({s,cap:Math.max(1,Math.ceil(r/room*N)),n:0})),homeOf=job=>{const L=hs.filter(h=>h.n<h.cap),A=L.length?L:hs;let h;
      if(job){const W=walk.field(job.s.area[0]);h=A.reduce((a,b)=>W[b.s.area[0]]<W[a.s.area[0]]?b:a)}else{let w=R()*A.reduce((a,b)=>a+b.cap,0);h=A.find(b=>(w-=b.cap)<0)||A[0]}
      h.n++;return h.s};
    for(let i=0;i<N;i++){const job=i<work?jobs[i]:null,child=!job&&i>=N-kids,race=t.races.length>1&&R()<.2?t.races[1]:t.races[0],id=t.name+'|tf|'+i,Nm=FOLK_NAMES[race]||FOLK_NAMES.human,home=homeOf(job);
      const J=job&&job.J,p=Object.assign(new TownDweller(),{holding:t,id,i,name:Nm[folkHash(id)%Nm.length],race,child,home,job:job?job.s:null,post:job&&job.post||null,
        role:J?J.role:child?'child':t.T.rural?'villager':'townsman',look:J&&J.look||'folk',trade:J&&J.trade||null,v:folkHash(id+'|v')%32,R:seeded(t.seed*31+i*977+5),
        wake:span(D.wake),work:span(D.work),noon:span(D.noon),back:span(D.back),eve:span(D.eve),bed:span(D.home),x:0,y:0,dir:R()<.5?-1:1,walked:0,wait:0,wp:[],mode:null,hid:true,moving:false,shifts:0});
      C.ppl.push(p)}
    this.place(C);return C}
  // (everyone where the hour has them, at once: as you first come near, or after the clock leapt (a rest, a wait))
  static place(C){const f=Clock.frac;C.f=f;for(const p of C.ppl){const m=this.mode(C,p,f);this.aim(C,p,m);p.pend=false;p.sill=null;p.wp=[];const at=this.working(p)?p.post:p.stand;p.x=at.x;p.y=at.y;p.hid=m==='home';p.moving=false;p.wait=p.R()*3;if(!p.hid)this.face(C,p)}}
  // (what he does now, by the hour: home (asleep: inside), at his door (dawn, and a child's midday and evening), at work (a child
  // at play), at the square, the market or the well at midday, at the tavern or chatting at his door in the evening)
  static mode(C,p,f){if(this.scared(C,p)||f<p.wake||f>=p.bed)return 'home';if(f<p.work)return 'door';
    if(p.child)return f>=p.noon&&f<p.back||f>=p.eve?'door':'play';
    if(f>=p.noon&&f<p.back&&this.goes(p,'n',TOWNFOLK.noon))return 'noon';
    if(f>=p.eve)return p.job&&p.job===C.tavern?'work':C.tavern&&this.goes(p,'e',TOWNFOLK.tavern)?'tavern':'chat';
    return 'work'}
  static goes(p,k,share){return folkHash(p.id+'|'+G.day+'|'+k)%1000/1000<share}
  // (the spot for it: his home; his work, or for one of no trade the day's errand (the square, a well, his door); the children's
  // square; the day's stop at midday; the tavern)
  static spotFor(C,p,m){const pick=(a,k)=>a[folkHash(p.id+'|'+G.day+'|'+k)%a.length];
    if(m==='work')return p.job||pick([...C.errands,p.home],'w');if(m==='play')return C.square;if(m==='noon')return pick(C.noon,'m');if(m==='tavern')return C.tavern;return C.fight&&m==='home'&&!p.hid?this.refuge(C,p):p.home}
  // (where he stands at spot s: one of its tiles, by him and how often he has moved there, a few px off its middle)
  // (never in a thing standing there, a cart or a stall: beside it, FootGrid.off, on ground he can walk to and from: 2027-01-01, with a
  // cart before a door its people were put beside it into the house's own wall, and stuck there all day)
  static stand(C,p,s){const q=C.walk.mid(s.area[folkHash(p.id+'|'+s.id+'|'+p.shifts)%s.area.length]),x=q.x+p.R()*8-4,y=q.y+p.R()*6-2;return FootGrid.off(x,y,FOOT_WALK.leave,(X,Y)=>C.reach[C.walk.at(Math.floor(X/TILE),Math.floor(Y/TILE))]<Infinity)}
  // (sill: the door he is on his way in or out by, past its sill, where the view has it hung: gfx/doors3d.js; at: where he stands before it)
  // he turns to a new thing to do: his spot and the point he stands at there, the way to it looked for (route); out of his house,
  // he steps out of his door
  static aim(C,p,m){p.mode=m;if(p.post&&m==='work')this.clear(p.post);p.spot=this.spotFor(C,p,m);p.stand=this.stand(C,p,p.spot);p.hurry=m==='home'&&this.scared(C,p);p.wait=0;
    if(p.hid&&m!=='home'){p.hid=false;const d=this.stand(C,p,p.home),q=Door3D.into(d,p.home.lot);p.x=q?q.inn.x:d.x;p.y=q?q.inn.y:d.y;p.sill=q&&{...q,at:d}}p.pend=!p.hid;p.wp=[];
    if(p.sill){const {front,inn,at}=p.sill;p.wp=m==='home'?[front,inn]:[front,at];p.pend=m!=='home'}}
  // (the way to his stand, at most TOWNFOLK.searches a frame; none found: he stands where he is)
  static route(C,p){if(this.budget<=0)return false;this.budget--;p.pend=false;let w=C.walk.way(p.x,p.y,p.stand);
    // (from his post (off the walkable ground, by the anvil or the fire) first back to the door)
    if(!w&&p.post){const [d,e]=p.post.way,w2=C.walk.way(d.x,d.y,p.stand);if(w2)w=[e,d,...w2]}
    p.wp=w||[];if(!p.wp.length)this.arrive(C,p);return true}
  // (there: home, in at his door; at his work's door with a post in it, on to his post; else a while, facing whoever stands by him
  // or the place he works at)
  static arrive(C,p){p.moving=false;if(p.sill){p.sill=null;if(p.mode!=='home')return;p.hid=true;return}
    if(p.mode==='home'){const q=Door3D.into(p,p.home.lot);if(q){p.sill={...q,at:{x:p.x,y:p.y}};p.wp=[q.front,q.inn];return}p.hid=true;return}if(this.working(p)&&!this.atPost(p)){p.wp=[...p.post.way,{x:p.post.x,y:p.post.y}];return}const I=TOWNFOLK.idle;p.wait=I.wait[0]+p.R()*(I.wait[1]-I.wait[0])*(p.child?.5:1);this.face(C,p)}
  static face(C,p){if(this.atPost(p)){p.dir=p.post.dir;return}const I=TOWNFOLK.idle;let o=null,od=I.chat;for(const q of C.ppl){if(q===p||q.hid||q.moving)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<od){od=d;o=q}}
    const fx=o?o.x:p.mode==='work'&&p.spot&&p.spot.face!=null?p.spot.face:null;if(fx!=null&&Math.abs(fx-p.x)>1)p.dir=fx>p.x?1:-1}
  // (a band or a beast near, the holding afraid, besieged or sacked: everyone in)
  static danger(t){return besieged(t)||ruined(t)||Timed.of(t).has('fear')||folkThreat(t.x,t.y,TOWNFOLK.danger)}
  /* (a fight on the map in or by the holding (TOWNFOLK.alarm): {x, y its middle, r how far word of it has gone, n who have cried out, end:
     when it was over}; it holds calm s on; null: none) */
  static brawl(t,was){const A=TOWNFOLK.alarm,now=performance.now()/1000,a=A.on&&B&&WorldCombat.live()&&!B.over?B.world:null;
    if(!a||!was&&!t.lots.some(l=>boxGap(a,l.x*TILE,l.y*TILE,l.n*TILE)<A.near))return was&&now-was.seen<A.calm?was:null;
    const F=was||{n:0};F.x=a.x;F.y=a.y;F.r=A.reach+A.pace*B.t;F.seen=now;return F}
  // (whether p is afraid now: word of the fight has come to him, or the whole holding is)
  static scared(C,p){const F=C.fight;return F?p.heard===F||Math.hypot(p.x-F.x,p.y-F.y)<F.r:C.danger}
  // (where he runs from the fight: his own door, or the nearest one the way to which keeps off it; none, his own)
  static refuge(C,p){const F=C.fight,A=TOWNFOLK.alarm,d0=Math.hypot(p.x-F.x,p.y-F.y),keep=Math.min(A.shy,d0*.8),way=s=>{const q=C.walk.mid(s.area[0]),dx=q.x-p.x,dy=q.y-p.y,u=clamp(((F.x-p.x)*dx+(F.y-p.y)*dy)/(dx*dx+dy*dy||1),0,1);
      return{l:Math.hypot(dx,dy),off:Math.hypot(p.x+dx*u-F.x,p.y+dy*u-F.y)}};if(way(p.home).off>=keep)return p.home;
    let b=null,bl=Infinity;for(const s of C.homes){const w=way(s);if(w.off>=keep&&w.l<bl){bl=w.l;b=s}}return b||p.home}
  // (word of the fight comes to him: some cry out)
  static hear(C,p){const F=C.fight,A=TOWNFOLK.alarm;p.heard=F;if(F.n>=A.most||p.R()>=A.cry)return;const L=TOWNFOLK.cries[p.child?'child':'folk'];if(Speech.say(p,L[Math.floor(p.R()*L.length)]))F.n++}
  // his moment: a new thing to do as the hour turns; on his way, a step; at his post, at his work; there, a while, then maybe another spot of it (shift),
  // a turn, or a look at whoever is by him. Still out late (TOWNFOLK.day.late), in at once
  static live(C,p,d){const F=TOWNFOLK,f=Clock.frac;if(C.fight&&!p.hid&&p.heard!==C.fight&&this.scared(C,p))this.hear(C,p);const m=this.mode(C,p,f);if(m!==p.mode)this.aim(C,p,m);if(p.hid)return;
    if(m==='home'&&(f>=F.day.late||f<p.wake)&&!this.scared(C,p)){p.hid=true;p.moving=false;p.wp=[];p.sill=null;return}
    if(p.sill)Door3D.coming(p,p.sill);
    if(p.pend&&!p.sill){if(!this.route(C,p))p.moving=false;return}
    if(p.wp.length){const q=p.wp[0],dx=q.x-p.x,dy=q.y-p.y,dd=Math.hypot(dx,dy),st=footStep(p.hurry?C.fight?F.alarm.gait:F.haste:F.gait,d)*(p.child?F.kid:1);
      if(Math.abs(dx)>.2)p.dir=dx>0?1:-1;p.moving=true;
      if(dd<=st){p.x=q.x;p.y=q.y;p.walked+=dd;p.wp.shift();if(!p.wp.length)this.arrive(C,p)}else{p.x+=dx/dd*st;p.y+=dy/dd*st;p.walked+=st}return}
    p.moving=false;if(this.atPost(p))return;if((p.wait-=d)>0)return;const I=F.idle,r=p.R();
    if(r<I.shift*(p.child?2:1)&&p.spot.area.length>1){p.shifts++;const s=this.stand(C,p,p.spot);if(C.walk.clear(p.x,p.y,s.x,s.y)){p.stand=s;p.wp=[s];return}}
    else if(r<I.shift+I.turn)p.dir=-p.dir;
    this.arrive(C,p)}
  // each moment: the holdings near you have their people, those far (or laid out anew) forget them; a leap of the clock places
  // everyone again
  static step(d){const F=TOWNFOLK;if(!F.on){this.of.clear();return}
    for(const [t,C] of this.of)if(!TOWNS.includes(t)||!t.lots||Math.hypot(t.x-P.x,t.y-P.y)>F.near+F.forget||C.key!==this.key(t))this.of.delete(t);
    this.budget=F.searches;const f=Clock.frac;
    for(const t of TOWNS){if(!t.lots||Math.hypot(t.x-P.x,t.y-P.y)>F.near)continue;const C=this.of.get(t)||this.make(t);C.danger=this.danger(t);C.fight=this.brawl(t,C.fight);
      if(((f-C.f)%1+1)%1>.03)this.place(C);C.f=f;for(const p of C.ppl)this.live(C,p,d)}}
  // (those living in lot l of t (a house, or its centre), made if you are not near (ui/house.js: a house's page lists them))
  static residents(t,l){if(!TOWNFOLK.on||!t?.lots||!l)return [];const C=this.of.get(t)||this.make(t);return C.ppl.filter(p=>p.home?.lot===l)}
  // (everyone out of doors, for a click: world.js worldObjects)
  static all(){const out=[];for(const C of this.of.values())for(const p of C.ppl)if(!p.hid)out.push(p);return out}
  // within your sight, each by his feet: a trade's peasant (data/units.js peasantKind: as the estates' workers, in the owner's
  // colour) or his role's dress (people.js folkLook), his land's clothes; a child smaller. One with a post (a smith) in his trade's
  // look (gfx/people.js personAt), at his post at his work: his blows at its beat, sparks off the anvil as each lands, the forge
  // worked flaring (gfx/hearths.js Hearths.work)
  static draw(ents,cam,V){if(!this.of.size)return;const S=yourSight(V),now=fireTime(),flat=footView()!==3;
    for(const [t,C] of this.of){const cl=dressClimAt(t.x,t.y),tint=FACS[t.owner]?.col||'#bda882';
      // (each through his coming into your sight and his going, and into his door and out of it: marchdraw.js SeenFade)
      for(const p of C.ppl){const sx=Math.round(p.x-cam.x),sy=Math.round(p.y-cam.y);if(sx<-16||sy<-8||sx>VW+16||sy>VH+40)continue;const a=SeenFade.of(p,!p.hid&&S.sees(p.x,p.y,1.3)&&!B?.world?.hides(p));if(a<=0)continue;
        const L=flat&&this.atPost(p)&&p.post.lot;// (at his post in its yard, in the flat view: drawn after its picture, the depth pass deciding what stands before him; in 3D where he stands, else he is put behind a smithy that faces away)
        ents.push({x:p.x,y:L?Math.max(p.y,(L.y+L.n)*TILE):p.y,f:SeenFade.wrap(a,()=>dressedIn(cl,()=>{ctx.save();subT(p);const Q=this.atPost(p)&&TOWNFOLK.craft[p.post.k],b=Q?now*Q.beat+p.i*.37:0,f=Q?Math.floor(b)%3:0,pose=p.moving?2+footFrame(p.walked,p.i):Q?ATK_BASE[Q.act]+f:0,sp=this.figure(p,pose,Q?Q.tool:null,tint);
          drawFigOn(sp,sx,sy,p.dir,p.child?.72:1,p.x,p.y,p.i,p.moving);ctx.restore();if(Q&&f===2)this.blow(p,Q,b,cam)}))})}}}
  // (one of them as he is drawn: at a post in his trade's clothes, his tool in hand; else his people's peasant in the realm's cloth)
  static figure(p,pose,tool,tint){const u=peasantKind(p.race,p.trade||'farmer');return p.post?personAt(p.look,p.race,p.v,pose,tool):unitSprite(ST[u]?u:'militia',0,false,p.v%6,pose,false,!p.trade,tint)}
  // (that figure standing, as his holding's weather dresses him: his portrait's, data/dialogue.js TALK_FIG)
  static fig(p){const t=p.holding;return t?dressedIn(dressClimAt(t.x,t.y),()=>this.figure(p,0,null,FACS[t.owner]?.col||'#bda882')):null}
  // (his blow landing (its last pose): sparks off the anvil, each a px flying out and falling as the blow's moment passes; the fire
  // worked, hotter a while)
  static blow(p,Q,b,cam){if(p.post.k==='forge'){Hearths.work(p.post.lot);return}const R=FLAMES.ramp,n=Math.floor(b),u=b-n,[ax,ay]=p.post.at;
    for(let i=0;i<Q.sparks;i++){const h=PX.hash(n,i,p.i+91),v=PX.hash(n,i,p.i+92),x=ax-cam.x+(h-.5)*10*u,y=ay-cam.y-4*v*u+6*u*u;ctx.fillStyle=R[Math.min(R.length-1,Math.floor(u*3+v))];fxSpindle(x-(h-.5)*2.6,y-(12*u-4*v)*.28,x,y,1.1)}}
}
const drawTownFolk=(ents,cam,V)=>TownFolk.draw(ents,cam,V);
Systems.add({name:'town folk',order:{frame:143},frame:d=>TownFolk.step(d)});
onWorld(()=>TownFolk.of.clear());
