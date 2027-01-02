'use strict';
/* ---------- the watch of a holding without walls, and its estates' guards (the owner, 2026-12-21: "Can you make guards/garrison
   visible unit on the world"; data/wallwatch.js TOWN_WATCH) ----------
   A walled holding's garrison shows on its walls (wallwatch.js WallWatch); one without walls (a hamlet, a village, a town that has
   raised none) showed none of it. Now a share of its garrison stands guard in pairs where its roads come in past its houses,
   and one walks each watched road between them; one goes round it, on his rounds along a loop just past its houses (the owner, 2026-12-21: "They also patrol around the area as well"; WatchPosts rounds); fewer at
   night, with torches. Before the lord's door of every holding, walled or not, stand two men day and night (the owner, 2026-12-27: "Make sure that there also the guards at lords house or castle";
   TOWN_WATCH.hall: his household, beside the garrison; a castle had only its walls and gates manned). Each estate built, at any
   holding, has its own guards before its building: the posts a raid on it would face (estates.js Estate#guards' own: GUARDS.base
   + GUARDS.per a level, the fallen missing until their places are filled). Drawn as the wall watch's men (WallWatch.draw); art
   only: never saved, nothing the world reads, their own seeded stream (the world's Math.random untouched) ---------- */
class TownWatch{
  static of=new Map();
  // (each frame: the holdings near you watched, each stepped; those past TOWN_WATCH.forget forgotten. On through a fight on the map: watchcall.js)
  static step(d){const X=TOWN_WATCH;if(!X.on||!WatchCall.on()){if(this.of.size)this.of.clear();return}
    for(const t of this.of.keys())if(!TOWNS.includes(t)||Math.hypot(t.x-P.x,t.y-P.y)>X.forget)this.of.delete(t);
    for(const t of TOWNS){if(t.gone||!t.lots||Math.hypot(t.x-P.x,t.y-P.y)>X.near)continue;let w=this.of.get(t);if(!w)this.of.set(t,w=new TownWatch(t));w.step(d)}
    GuardRun.step(d)}
  // (the men of holding t's watch now: kind 'way' | 'hall' | 'beat' | 'estate', and an estate's its kind)
  static men(t){const w=this.of.get(t);return w?w.men:[]}
  constructor(t){Object.assign(this,{t,R:seeded(((t.seed|0)*2246822519^0x7a7c4)>>>0),men:[],key:null,ground:null,o:null,own:null,torches:0})}
  // (how many of its garrison stand watch now: none behind walls (theirs are on them), sacked or with no garrison; those slain at
  //  their posts counted still: their posts are left empty, roster)
  count(night){const X=TOWN_WATCH,t=this.t,g=(t.gar|0)+GuardTalk.empty(t);if((t.gar|0)<=0||wallOf(t)>0||t.ruined())return 0;
    return Math.min(X.most[t.kind]||X.most.other,Math.max(1,Math.round(g*X.share[night?'night':'day'])))}
  // (how many stand at its lord's door (TOWN_WATCH.hall): his own household, beside the garrison; none where it has no lord's hall,
  //  sacked or with no garrison to hold it; k: 'round' | 'up', those on its rounds or up on its decks)
  static hall(t,k='men'){const l=WatchPosts.lord(t),n=TOWN_WATCH.hall[k];return (t.gar|0)<=0||t.ruined()||!l?0:n[l.type]??n}
  // (whether man m is of that household)
  static household(m){return m.kind==='hall'||m.kind==='about'||m.kind==='deck'}
  // (an estate's guards shown: its own posts standing (none for one not built, or sacked), to TOWN_WATCH.estate.most)
  guards(k){const t=this.t,lv=bldLv(t,k);if(!lv||t.ruined())return 0;return Math.min(TOWN_WATCH.estate.most,Math.max(0,GUARDS.base+GUARDS.per*lv-estatePick(t,k).guardsDown()))}
  // (a moment: laid out again only when what it shows changed (its lots, day or night, its garrison, its holder, its estates'
  //  guards), then each man's step)
  step(d){const t=this.t,night=Clock.isNight,L=t.lots,E=L.filter(l=>ESTATES[l.k]&&l.st==='built'),key=[L.length,night,t.gar|0,GuardTalk.empty(t,true),WatchCall.count(t),t.owner,wallOf(t)>0,t.ruined(),footView(),lotCentre(t)?.type,lotCentre(t)?.lv,lotCentre(t)?.st,GuestWatch.key(t),besieged(t),!!HoldSpots.drill(t),...E.map(l=>l.k+this.guards(l.k))].join();
    if(key!==this.key){this.key=key;if(!this.ground||this.ground.n!==L.length)this.ground=new WatchPosts(t);this.roster(night,E)}
    const F=GuardTalk.chase(this,d);for(const m of this.men)if(!m.after(d,F))m.step(d,this)}
  /* (who stands where: its lord's door first, then the men of a lord at home (guestwatch.js), then its holding's posts (and its rounds) filled in turn by TOWN_WATCH.mix
     (each kind's own list in its order), then each estate's guards; a post whose man was slain empty a while (GuardTalk.fell); the men kept by their post, whatever the garrison's kinds have come to since, while it is in the same hands (one slain, and the man on the round was another, elsewhere on it); the rest made afresh, of the garrison's own kinds, an estate's as its guards fight) */
  roster(night,E){const X=TOWN_WATCH,t=this.t,Gd=this.ground,out=[...Gd.hall.slice(0,TownWatch.hall(t)),...GuestWatch.posts(t,Gd,TownWatch.hall(t,'up')),...Gd.guards(TownWatch.hall(t,'round')),...Gd.decks(TownWatch.hall(t,'up'))],n=out.length+this.count(night);
    this.o=watchArmy(t);const same=this.own===t.owner;this.own=t.owner;
    const Q={way:Gd.ways.slice(),round:Gd.rounds.slice(),beat:Gd.beats.slice()},mix=X.mix[night?'night':'day'];let left=true;
    while(out.length<n&&left){left=false;for(const k of mix){if(out.length>=n)break;const s=Q[k].shift();if(s){out.push(s);left=true}}}
    // (an estate's: its posts but those whose men fell or fled, as many as it has guards)
    for(const l of E){const g=this.guards(l.k),S=Gd.posted(t,l);for(let i=0,k=0;i<S.length&&k<g;i++){const key='e'+l.k+i;if(!GuardTalk.vacant(t,key)){out.push({...S[i],key,est:l.k,i});k++}}}
    out.push(...DrillMan.posts(t));
    const rc=(t.races||[]).map(k=>RACES[k]||{}),rng=new Set(rc.map(c=>c.ranged)),mg=new Set(rc.map(c=>c.mage)),ft=garList(t).filter(k=>!rng.has(k)&&!mg.has(k)),c0=rc[0]||{},old=new Map(this.men.map(m=>[m.key,m]));
    let b=0;this.men=out.map((s,i)=>{const c=s.est?rc[s.i%Math.max(1,rc.length)]||c0:null,ty=s.type||(c?(s.i%3===2?c.ranged:c.melee)||'militia':ft[b++%Math.max(1,ft.length)]||c0.melee||'militia'),m=old.get(s.key);if(GuardTalk.vacant(t,s.key))return null;
      return (m&&(m.type===ty||same&&!s.type&&!m.src)?m:GuardTalk.homeward(t,new (s.k==='drill'?DrillMan:TownMan)(s.key,ty,((t.seed|0)*92821+i*7919+3)>>>0))).post(s,this,night)}).filter(Boolean);
    this.torches=this.men.filter(m=>m.torch&&!m.hid).length}
  /* (its men among the map's figures (structures.js holdingEnts, with those who move, PEN_ENTS): each on the screen and in your
     sight, through his coming into it and going (SeenFade: TownMan show); drawn as the wall watch's (WallWatch.draw)) */
  static ents(t,ents,cam){const w=this.of.get(t);if(!w||!WatchCall.on())return;WallWatch.cam=cam;const S=yourSight();
    for(const m of w.men)m.show(ents,cam,S)}
}
/* ---------- where a holding's watch may stand, read once off its lots and roads (again when its lots change): ways (a pair where
   each of its roads, then tracks, leaves its houses, TOWN_WATCH.out tiles past them), hall (the pair before its lord's door), beats
   (each watched road from its centre out to its way's guards), rounds (a loop round its houses, TOWN_WATCH.out tiles past them, on
   its people's ground: townfolk.js TownWalk, never through a building, a field or water), and before each estate's building its
   guards' places ---------- */
class WatchPosts{
  constructor(t){const X=TOWN_WATCH,sec=[];Object.assign(this,{t,n:t.lots.length,ways:[],hall:WatchPosts.hall(t),beats:[],rounds:[]});
    const H=t.lots.filter(l=>!ESTATES[l.k]&&!openYard(l)),bx0=Math.min(...H.map(l=>l.x))-X.out,by0=Math.min(...H.map(l=>l.y))-X.out,bx1=Math.max(...H.map(l=>l.x+l.n))+X.out,by1=Math.max(...H.map(l=>l.y+l.n))+X.out;
    const cm=WatchPosts.front(t),cy=cm.y;
    // (its roads out, roads first: each from its end at the holding to the first tile past its houses)
    const R=(WM.roads||[]).filter(r=>(r.a===t.name||r.b===t.name)&&r.path.length>1).sort((a,b)=>(a.kind==='road'?0:1)-(b.kind==='road'?0:1));let n=0;
    for(const r of R){if(n>=X.ways)break;const p=r.path,at=i=>({x:(i%MW+.5)*TILE,y:(Math.floor(i/MW)+.5)*TILE}),a=at(p[0]),z=at(p[p.length-1]),P0=Math.hypot(a.x-t.x,a.y-t.y)<=Math.hypot(z.x-t.x,z.y-t.y)?p:p.slice().reverse();
      const k=P0.findIndex(i=>{const x=i%MW,y=Math.floor(i/MW);return x<bx0||x>=bx1||y<by0||y>=by1});if(k<1)continue;
      const e=at(P0[k]),q=at(P0[k-1]),dx=e.x-q.x,dy=e.y-q.y,l=Math.hypot(dx,dy)||1,ux=-dy/l,uy=dx/l,spots=[];
      for(const s of [-1,1]){const x=e.x+ux*s*X.gap/2,y=e.y+uy*s*X.gap/2;if(this.ok(x,y))spots.push({k:'way',key:'w'+n+s,x,y,face:e.x<t.x?Math.PI:0})}
      if(!spots.length)continue;this.ways.push(spots[0]);sec.push(...spots.slice(1));
      const pts=P0.slice(0,k).map(at);pts.unshift({x:cm.x,y:cy});if(pts.length>2)this.beats.push({k:'beat',key:'b'+n,pts,face:0});n++}
    // (with no road out: its pair at its gate's spot, world.js gateSpot)
    if(!this.ways.length){const g=gateSpot(t);for(const s of [-1,1]){const x=g.x+s*X.gap/2;if(this.ok(x,g.y))this.ways.push({k:'way',key:'g'+s,x,y:g.y,face:s<0?Math.PI:0})}}
    // (a man at each way before any second of a pair)
    this.ways.push(...sec);this.round(bx0,by0,bx1,by1)}
  /* (its lord's house's own, read when first asked: n men on a round of the house, a loop TOWN_WATCH.hall.about tiles off its lot, begun
     apart and one the other way round (inside its walls, by its lanes); n up on its decks (lorddecks.js)) */
  guards(n,by=0){const l=n&&WatchPosts.lord(this.t);if(!l)return [];const a=TOWN_WATCH.hall.about;if(this.about===undefined){const b=LordDecks.box(l),f=v=>Math.floor(v/TILE);this.about=this.loop(f(b.x0)-a,f(b.y0)-a,f(b.x1-1)+a,f(b.y1-1)+a)}
    return this.about?Array.from({length:n},(_,i)=>({...this.about,k:'about',key:'o'+i,at:(i+by)/n,back:i%2===1})):[]}
  /* (its corners: where that loop turns round the house, GUEST_WATCH.out px out from it, those before its door first; each looks out) */
  corners(){const l=this.guards(1).length&&WatchPosts.lord(this.t);if(!l)return [];const b=LordDecks.box(l),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,out=[];
    for(const u of [1,-1])for(const s of [-1,1]){let q=null,bd=TILE*2;for(const p of this.about.pts){const d=Math.hypot(p.x-(s<0?b.x0:b.x1),p.y-(u<0?b.y0:b.y1));if(d<bd&&(p.x-cx)*s>(b.x1-b.x0)*.4&&(p.y-cy)*u>(b.y1-b.y0)*.3){bd=d;q=p}}
      const x=q&&q.x+s*GUEST_WATCH.out,y=q&&q.y+u*GUEST_WATCH.out/2;if(q&&this.ok(x,y)&&!FootGrid.at(x,y))out.push({k:'hall',key:'q'+s+u,x,y,face:Math.atan2(u,s)})}
    return out}
  decks(n){const l=n&&WatchPosts.lord(this.t);return l?LordDecks.posts(this.t,l,n):[]}
  /* (its rounds: the box's corners and its sides' middles, each moved to the nearest free tile of its people's ground (within
     TOWN_WATCH.round.snap tiles), joined by its ways round the houses into one loop; stops: where on it each lies, he looks about there) */
  round(x0,y0,x1,y1){const b=this.loop(x0,y0,x1,y1);if(b)this.rounds.push({...b,key:'r0'})}
  // (such a loop round the box, null: none)
  loop(x0,y0,x1,y1){const X=TOWN_WATCH.round,t=this.t;if(!X.on||x1<=x0||y1<=y0)return null;const Wk=new TownWalk(t),mx=Math.floor((x0+x1)/2),my=Math.floor((y0+y1)/2),pts=[];
    for(const [x,y] of [[x0,y0],[mx,y0],[x1,y0],[x1,my],[x1,y1],[mx,y1],[x0,y1],[x0,my]]){let q=null;for(let r=0;r<=X.snap&&!q;r++)for(let j=-r;j<=r&&!q;j++)for(let i=-r;i<=r&&!q;i++)if(Math.max(Math.abs(i),Math.abs(j))===r&&Wk.ok(x+i,y+j))q={x:(x+i+.5)*TILE,y:(y+j+.5)*TILE};
      if(q&&this.ok(q.x,q.y)&&!pts.some(p=>p.x===q.x&&p.y===q.y))pts.push(q)}
    if(pts.length<3)return null;const loop=[pts[0]],stops=[0];let L=0,at=pts[0];
    for(let i=1;i<=pts.length;i++){const g=pts[i%pts.length],w=Wk.way(at.x,at.y,g);if(!w)continue;for(const q of w){L+=Math.hypot(q.x-at.x,q.y-at.y);loop.push(q);at=q}if(i<pts.length)stops.push(L)}
    if(at.x!==pts[0].x||at.y!==pts[0].y||stops.length<3||L<X.least*TILE)return null;
    return{k:'round',pts:loop,stops,loop:true,face:0}}
  // (before its centre, px: where its beats begin)
  static front(t){const c=lotCentre(t),m=c?lotMid(c):t;return{x:m.x,y:(c?(c.y+c.n)*TILE:t.y)+TOWN_WATCH.front}}
  // (its centre where that is a lord's: its keep, citadel or hall; null none)
  static lord(t){const c=t.lots&&lotCentre(t);return c&&c.st!=='ruined'&&TOWN_WATCH.hall.of[c.type]?c:null}
  /* (the places of the pair before its lord's door, one to either side of it, looking out over whoever comes: off its lot, on
     open ground, by nothing that stands there (its board, a barrow: footgrid.js), fire px off the braziers either side of its gate
     (nightlights.js), the nearest such; key: his post's; row: a pair out past it, GUEST_WATCH.row px each) */
  static hall(t,row=0){const l=this.lord(t);if(!l)return [];const X=TOWN_WATCH.hall,R=NIGHT_LIGHTS.brazier,W0=WatchPosts.prototype,d=LotDoors.at(t,l),mx=lotMid(l).x,x0=d&&d.ny>0?d.x:mx,y0=(l.y+l.n)*TILE,out=[];
    const hot=(x,f)=>Math.hypot(Math.abs(x-mx)-R.apart,f-R.down)<X.fire;
    for(const s of [-1,1]){let q=null;for(const f0 of X.front)for(const a of X.side){const f=f0+row*GUEST_WATCH.row;if(!q&&!hot(x0+s*a,f)&&W0.ok(x0+s*a,y0+f)&&!FootGrid.at(x0+s*a,y0+f))q={k:'hall',key:'c'+(row||'')+s,x:x0+s*a,y:y0+f,face:Math.PI/2-s*.3}}if(q)out.push(q)}
    return out}
  /* (where its standing guards' places are, read off its lots alone, no watch made (world/giverfigure.js: its givers keep off
     them): the pair before its lord's door, each built estate's own) */
  static stands(t){const W0=WatchPosts.prototype;
    return [...WatchPosts.hall(t),...(t.lots||[]).filter(l=>ESTATES[l.k]&&l.st==='built').flatMap(l=>W0.posted(t,l))]}
  // (an estate's guards' places as its guards may fill them: the first of them, as many as it has posts for, TOWN_WATCH.estate.most at most)
  posted(t,l){const S=this.estate(l);return S.slice(0,Math.min(S.length,TOWN_WATCH.estate.most,GUARDS.base+GUARDS.per*bldLv(t,l.k)))}
  // (a place one may stand at: on open ground, no building's lot, no water)
  ok(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),i=ty*MW+tx;return tx>=0&&ty>=0&&tx<MW&&ty<MH&&walkTile(i)&&WM.kind[i]!==T_WATER&&!isWater(tx,ty)&&!lotOf(tx,ty)}
  // (an estate's guards' places: in a row before its building, else beside it, west then east, else behind it; as many as fit)
  estate(l){const X=TOWN_WATCH,m=lotMid(l),N=l.n*TILE,y0=l.y*TILE,y1=(l.y+l.n)*TILE,out=[],add=(x,y,face)=>{if(this.ok(x,y)&&!out.some(q=>Math.hypot(q.x-x,q.y-y)<X.gap*.8))out.push({k:'estate',x,y,face})};
    for(let i=0;i<X.estate.most;i++)add(m.x+(i-(X.estate.most-1)/2)*X.gap,y1+X.front,i%2?0:Math.PI);
    for(const s of [-1,1])for(let i=0;i<3;i++)add(m.x+s*(N/2+X.front),y1-X.front-i*X.gap,s<0?Math.PI:0);
    for(let i=0;i<X.estate.most;i++)add(m.x+(i-(X.estate.most-1)/2)*X.gap,y0-X.front,i%2?0:Math.PI);
    return out}
}
/* ---------- one man of the watch: his post (a pair's place, a beat, an estate's door), where he is and what he does ---------- */
class TownMan extends WatchMan{
  constructor(key,type,id){super();Object.assign(this,{key,kind:'guard',type,id,x:0,y:0,z:0,dz:0,dir:0,walking:false,walk:0,hid:false,inside:false,peek:false,torch:false,clip:null,w:null,b:null,s:0,v:1,wait:0,post0:null,px:0,py:0,face:0,off:false,eye:false,deck:null,up:null,src:null});
    this.light={x:0,y:0,r:0,s:0,id,g:0};this.ent={x:0,y:0,lx:0,ly:0,a:1,f:()=>{if(this.ent.a<1)SeenFade.draw(this.ent.a,()=>WallWatch.draw(this));else WallWatch.draw(this)}}}
  show(ents,cam,S){const sx=this.x-cam.x,sy=this.y-cam.y-this.z;if(sx<-24||sx>VW+24||sy<-8||sy>VH+48)return;const a=SeenFade.of(this,!this.hid&&S.sees(this.x,this.y,1.3));if(a<=0)return;
    const e=this.ent,h=this.deck;e.x=e.lx=this.x;e.y=e.ly=this.y;e.a=a;e.py=undefined;e.wall=!!h;if(h){e.y=h.dep;e.py=this.y;e.lx=h.lx;e.ly=h.ly}ents.push(e)}
  // (to post s of watch w: a sentry onto his beat (where he was, else by its stream), the rest where it stands, facing its way)
  // (on the same round as before, the watch only called over again: on from where he is; the owner, 2026-12-30: no "teleport")
  // (px, py: his post; off: away from it, after you or on his way back: he keeps where he is)
  post(s,w,night){const x=this.x,y=this.y;this.stand(s,w,night);this.px=this.x;this.py=this.y;if(this.off){this.x=x;this.y=y}return this}
  stand(s,w,night){this.w=w;this.src=s.guest||null;this.post0=s;this.kind=s.k;this.face=s.face;this.torch=night;this.deck=s.k==='deck'?s:null;this.z=s.z||0;this.up=s.up??null;
    if(s.pts){const b=s;if(this.b!==b){const on=this.b?.pts===b.pts;this.b=b;b.L=b.L||b.pts.reduce((a,q,i)=>(a.push(i?a[i-1]+Math.hypot(q.x-b.pts[i-1].x,q.y-b.pts[i-1].y):0),a),[]);b.len=b.L[b.L.length-1];if(on){this.at();return this}this.s=b.at!=null?b.at*b.len:w.R()*b.len;this.v=b.back?-1:b.loop||w.R()<.5?1:-1;this.wait=0}this.at();return this}
    this.b=null;this.walking=false;this.x=s.x;this.y=s.y;this.dir=s.face;return this}
  // (where he is on his beat at s)
  at(){const b=this.b,L=b.L;let k=0;while(k<L.length-2&&this.s>L[k+1])k++;const A=b.pts[k],C=b.pts[k+1],u=L[k+1]>L[k]?Math.max(0,Math.min(1,(this.s-L[k])/(L[k+1]-L[k]))):0;
    this.x=A.x+(C.x-A.x)*u;this.y=A.y+(C.y-A.y)*u;this.px=this.x;this.py=this.y;if(this.v&&Math.hypot(C.x-A.x,C.y-A.y)>.5)this.dir=Math.atan2((C.y-A.y)*this.v,(C.x-A.x)*this.v)}
  // (a moment of d world seconds: a sentry on along his beat at the stroll, standing a while at each end before he turns; on his
  //  rounds on along the loop the one way, standing a while at each of its stops)
  step(d,w){const X=TOWN_WATCH,b=this.b;if(!b){this.walking=false;return}
    if(this.wait>0){this.wait=Math.max(0,this.wait-d);this.walking=false;return}
    const st=footStep(X.gait,d);this.s+=this.v*st;this.walk+=st;this.walking=true;
    if(b.loop){const s0=this.s-this.v*st,lo=Math.min(s0,this.s),up=Math.max(s0,this.s);this.s=(this.s+b.len)%b.len;if(b.stops.some(q=>lo<q&&up>=q||!q&&(up>=b.len||lo<=0))){this.walking=false;this.wait=X.stand[0]+w.R()*(X.stand[1]-X.stand[0])}return this.at()}
    if(this.s>=b.len||this.s<=0){const e=this.s>=b.len;this.s=e?b.len:0;this.v=e?-1:1;this.walking=false;this.wait=X.stand[0]+w.R()*(X.stand[1]-X.stand[0])}
    this.at();if(this.deck&&this.wait>0)this.dir=this.face}
}
Systems.add({name:'town watch',order:{frame:143.6},frame:d=>TownWatch.step(d)});
onWorld(()=>{TownWatch.of.clear()});
