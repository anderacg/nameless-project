'use strict';
/* ---------- campaign formations around each army leader ---------- */
const MARCH_FACING=new WeakMap();
let MARCH_ARMIES=new WeakMap();
function marchFacing(o){
  const army=MARCH_ARMIES.get(o);if(army)return army.face;
  const now=Time.t,old=MARCH_FACING.get(o),dx=old?o.x-old.x:0,dy=old?o.y-old.y:0,to=Math.hypot(dx,dy)>.05?Math.atan2(dy,dx):old?.to??((o.look?.().dir||o.dir||1)<0?Math.PI:0);
  const dt=old?clamp(now-old.at,0,.1):0,gap=old?Math.atan2(Math.sin(to-old.a),Math.cos(to-old.a)):0,a=old?old.a+clamp(gap,-WORLD_BATTLE.turn*dt,WORLD_BATTLE.turn*dt):to;
  MARCH_FACING.set(o,{x:o.x,y:o.y,a,to,at:now});return a;
}
// (a group's men as they march: their form's slots spread for their bodies (marchRoomK), facing a, world px from its middle; pad:
// the px a man's body takes past his spot, a rider's or a big beast's more)
const marchSlots=(row,a)=>formSlots(mapForm(row.form||'line'),row.count||1,a,row.files,WORLD_BATTLE.sprite*marchRoomK(row));
const marchPad=row=>Math.max(3,marchBodyOf(row.type)*WORLD_BATTLE.sprite/WORLD_BATTLE.scale/2);
const marchExtent=row=>marchPad(row)+Math.max(0,...marchSlots(row,0).map(p=>Math.hypot(...p)))/WORLD_BATTLE.scale;
// (a group set at x, y: how far from the army's middle its farthest man stands, as it is formed and faces; marchPlace: the place
// nearest x, y, along the way from the middle, where every man is inside outer: a line along the ring goes as far as its men do)
const marchFoot=(row,x,y)=>marchPad(row)+Math.max(0,...marchSlots(row,row.face||0).map(([a,b])=>Math.hypot(x+a/WORLD_BATTLE.scale,y+b/WORLD_BATTLE.scale)));
function marchPlace(row,x,y,outer){if(marchFoot(row,x,y)<=outer)return{x,y};let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(marchFoot(row,x*m,y*m)<=outer)lo=m;else hi=m}return{x:x*lo,y:y*lo}}
const marchCoreOf=n=>WORLD_BATTLE.inner+Math.sqrt(n)*2,marchCore=o=>marchCoreOf(partyRoster(o).size+partyRoster(o).reserved);
// (the room an army's layout is given: yours to place your groups in (the March formation window); marchSpace: at least
// WORLD_BATTLE.outer, more by its size and its widest group; marchRoom: that, or as far as its default layout (its style's) goes)
// (marchSpaceOf: for n of them in groups, whoever's)
const marchSpaceOf=(n,groups)=>Math.max(WORLD_BATTLE.outer,marchCoreOf(n)+4+Math.max(0,...groups.map(marchExtent))),marchSpace=o=>marchSpaceOf(partyRoster(o).size+partyRoster(o).reserved,partyRoster(o).groups);
const marchRoom=o=>marchLayout(o).room;
// Use the formation footprint for large armies so leaders can interact before the ranks collide.
const marchOuter=o=>marchLayout(o).outer;
// Offsets are world pixels relative to the army centre. The hero can occupy any slot.
const marchRows=o=>marchLayout(o).rows;
/* an army's rows, room and ring (style: the MARCH_STYLES key it stands in), made again only when what they are made of changes
   (key: its style, size, rows and saved layout), never each frame: marchRows and marchOuter are asked for every army each frame
   (its march, its reach) */
const MARCH_LAYOUTS=new WeakMap();
function marchLayout(o){
  // (few: your band camped at a gate, you inside its ring (world/retinue.js): your march is you and those who come in with you,
  //  in your style's own places, not those you set for the whole of it)
  const r=partyRoster(o),gs=r.groups,lead=marchLeaderOf(o),few=o===P?Retinue.few():0,saved=few?null:o.army?.march,ids=o===P?r.order.filter(id=>id==='hero'||(id.startsWith('comp_')?compsInBand().includes(id.slice(5)):gs.some(g=>g.id===id&&g.count>0))):[...(lead?['leader']:[]),...gs.filter(g=>g.count>0).map(g=>g.id)];
  const style=o===P||saved?MARCH_STYLES.yours:MarchStyle.pick(o,gs),col=TravelStyle.column(o),key=style+'|'+r.size+'|'+r.reserved+'|'+lead+'|'+ids.map(id=>{const g=gs.find(g=>g.id===id);return g?id+':'+g.type+':'+g.count+':'+g.form+':'+g.files:id}).join()+(saved?'|'+JSON.stringify(saved):'')+(o.army?.column?'|c'+o.army.column.join():'')+(col?'|column':'')+(few?'|few'+few:'');
  let L=MARCH_LAYOUTS.get(o);if(L?.key===key)return L;
  const k=few?Retinue.with():null,base=(k?ids.filter(id=>id==='hero'||(id.startsWith('comp_')?k.comps.includes(id.slice(5)):k.g[id]>0)):ids).map(id=>{const g=gs.find(g=>g.id===id);return{id,type:g?.type||(id==='leader'?lead:id),count:k&&g?k.g[id]:g?.count||1,face:Number.isFinite(saved?.[id]?.face)?saved[id].face:0,form:o.marchForm||g?.form||'line',files:g?.files||null,character:!g}});
  // (a group you placed where you placed it, inside the room you have to place it in)
  const laid=MarchStyle.of(style).lay(base,o),room=Math.max(k?marchSpaceOf(base.reduce((n,row)=>n+row.count,0),base.filter(row=>!row.character)):marchSpace(o),...laid.map(row=>marchFoot(row,row.x,row.y)));
  const rows=laid.map(row=>{const s=saved?.[row.id];if(!(s&&Number.isFinite(s.x)&&Number.isFinite(s.y)))return row;const q=marchPlace(row,s.x,s.y,room);return{...row,x:q.x,y:q.y}});
  // Keep manually placed rows fixed when fitting the ring around the army.
  if(saved&&rows.length&&Object.keys(saved).some(id=>!ids.includes(id))){const xs=rows.map(r=>r.x),ys=rows.map(r=>r.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    if(Math.abs(cx)>.5||Math.abs(cy)>.5)for(let i=0;i<rows.length;i++)rows[i]={...rows[i],x:rows[i].x-cx,y:rows[i].y-cy}}
  L={key,style,rows,room,outer:Math.max(room,...rows.map(row=>marchFoot(row,row.x,row.y)+MARCH_STYLES.margin)),column:null};
  // (marching in a column (marchstyles.js TravelStyle): its men along its way, in its style's order; its ring round the whole of it)
  if(col){L.column=new MarchColumn(rows,o);L.outer=Math.max(L.outer,L.column.reach+MARCH_STYLES.margin)}MARCH_LAYOUTS.set(o,L);return L;
}
// (the march row a battle group stands for: its roster group's, a leader's 'leader' (a lord, a companion, a chief not among his
// troops), else its own id (your hero's 'hero', a companion of yours 'comp_id'); u: one of its men)
const marchRowOf=(g,u)=>g.sourceGroupId||(u?.leader?'leader':g.id);
const marchNumbers=o=>Object.fromEntries(marchRows(o).map((r,i)=>[r.id,(i+1)%10]));
const marchInteractRadius=(o,r=marchOuter(o))=>r+WORLD_BATTLE.interaction;
// When both armies have live soldiers, measure contact between their outlines.
const worldBattleReach=o=>{if(o instanceof WorldFigure)return WORLD_BATTLE.interaction+marchInteractRadius(P);if(!WORLD_BATTLE.on||!o||o===P)return REACH;const b=marchLive(o),g=b&&marchGap(o,b);
  return g!=null?Math.hypot(o.x-P.x,o.y-P.y)-g:o instanceof Party?marchInteractRadius(P)+marchInteractRadius(o):ringReach(o)};
// Use the target’s reach radius for interactions with places.
function ringReach(o){const r=o.reachRadius?o.reachRadius():REACH;if(r==null||!Number.isFinite(r))return REACH;const g=marchPlaceGap(o,r);return g!=null?Math.hypot(o.x-P.x,o.y-P.y)-g:marchInteractRadius(P)+r}
// (the reach of what you tap and walk to (world.js approach, marchStep's chase). A place entered by its door (WorldObject entry: a
// building's, a cave's mouth) is met with one of yours at it, whichever of its walls your army reaches first; with no way to its
// door (LotDoors gap null), or with no door, as ever (worldBattleReach). The door's rule is the walk's alone: how near a place
// lies for all else (the site you just left, a siege's leash) stays its reach)
function chaseReach(o){const d=o.entry&&o.entry(),dg=d?LotDoors.gap(d):null;return dg!=null?Math.hypot(o.x-P.x,o.y-P.y)-dg:worldBattleReach(o)}
// (an army marched man by man now: its MarchArmy with men, not left behind by a leap, yours not in camp or a holding; null with
// MARCH_RING.meet off: the circles. Its men stand where they did, carried by how far its middle went since it last stepped)
function marchLive(o){const a=MARCH_RING.meet&&MARCH_ARMIES.get(o);return a&&a.units.length&&Math.hypot(o.x-a.x,o.y-a.y)<=MARCH_MOVE.teleport&&!(o===P&&(P.stay||P.camp||heroStill()))?a:null}
// (an army whose men march round it now: its MarchArmy stepping (in range, not idle), its point within its ring of where they put
// it, yours not in camp or a holding; null: not marched man by man (world.js armyGround: its ground by its point))
// (where an army stands, as one following it reads it (world.js followStep, hosts.js Host's trail): its point, where its men are
// (a column's middle along its way), even while its guide (a column's head) is lent to its brain (march guides); else o itself;
// TRAVEL_STYLES.on false: o, as before. One answer, written afresh each time)
const MARCH_POINT={x:0,y:0};
function marchPoint(o){const a=TRAVEL_STYLES.on&&MARCH_ARMIES.get(o);if(!(a&&a.lent))return o;MARCH_POINT.x=a.wx;MARCH_POINT.y=a.wy;return MARCH_POINT}
function marchMen(o){const a=WORLD_BATTLE.on&&MARCH_ARMIES.get(o);return a&&a.units.length&&!a.idle&&Math.hypot(o.x-a.x,o.y-a.y)<=marchOuter(o)&&!(o===P&&(P.stay||P.camp||heroStill()))?a:null}
// (px between your army's outline and o's (army b): the nearest two men, each less his disc (marchDisc), less WORLD_BATTLE.interaction;
// their boxes first: apart, no nearer than they are. Asked again in a frame with both where they were: the last answer)
function marchGap(o,b){const a=marchLive(P);if(!a)return null;const K=b.gapAt||(b.gapAt={n:-1}),n=WORLD_LOD.n;if(K.n===n&&K.ox===o.x&&K.oy===o.y&&K.px===P.x&&K.py===P.y)return K.v;
  const I=WORLD_BATTLE.interaction,A=a.box(),B=b.box(),ax=P.x-a.x,ay=P.y-a.y,bx=o.x-b.x,by=o.y-b.y,dx=Math.max(0,B[0]+bx-A[2]-ax,A[0]+ax-B[2]-bx),dy=Math.max(0,B[1]+by-A[3]-ay,A[1]+ay-B[3]-by);
  let v=Math.hypot(dx,dy);if(v<=I){v=Infinity;for(const u of a.units){if(u.dead)continue;const x=u.x+ax,y=u.y+ay,r=marchDisc(u);for(const w of b.units){if(w.dead)continue;const d=Math.hypot(w.x+bx-x,w.y+by-y)-r-marchDisc(w);if(d<v)v=d}}}
  K.n=n;K.ox=o.x;K.oy=o.y;K.px=P.x;K.py=P.y;K.v=v-I;return K.v}
// (px between your army's outline and a place's footprint, r px out from its point toward you: your man nearest its point)
function marchPlaceGap(o,r){const a=marchLive(P);if(!a)return null;const I=WORLD_BATTLE.interaction,A=a.box(),ax=P.x-a.x,ay=P.y-a.y,dx=Math.max(0,A[0]+ax-o.x,o.x-A[2]-ax),dy=Math.max(0,A[1]+ay-o.y,o.y-A[3]-ay);
  let v=Math.hypot(dx,dy);if(v<=r+I){v=Infinity;for(const u of a.units){if(u.dead)continue;const d=Math.hypot(u.x+ax-o.x,u.y+ay-o.y)-marchDisc(u);if(d<v)v=d}}return v-r-I}
// Use the closest visible soldier as the approach point for another army.
const MARCH_MEET={x:0,y:0};
// (a holding whose gates are shut: met before them, world/townwalls.js; a building: at its door, world/lotdoors.js)
function marchMeetAt(o){const M=MARCH_MEET,q=o.meetPoint&&o.meetPoint()||o.entry&&o.entry();if(q){M.x=q.x;M.y=q.y;return M}const a=MARCH_MOVE.meetEdge&&o!==P&&marchLive(o);M.x=o.x;M.y=o.y;if(!a)return M;const dx=o.x-a.x,dy=o.y-a.y;let b=Infinity;
  for(const u of a.units){if(u.dead)continue;const d=Math.hypot(u.x+dx-P.x,u.y+dy-P.y);if(d<b){b=d;M.x=u.x+dx;M.y=u.y+dy}}return M}
// Match the moving soldier ahead in a column. A stationary blocker still needs a sidestep.
const MARCH_LEAD={cap:0,v:null};
function marchLead(u,want,friends,ru){const F=MARCH_MOVE.follow;if(!F)return null;const c=Math.cos(want),s=Math.sin(want);let best=null,bd=Infinity;
  for(const v of friends){if(v===u||v.dead)continue;const dx=v.x-u.x,dy=v.y-u.y,along=dx*c+dy*s,need=(ru+marchBody(v))/2;
    if(along<=0||along>need+F.gap+F.look||Math.abs(dy*c-dx*s)>need*.9||Math.cos((v.hd??want)-want)<.5)continue;if(along<bd){bd=along;best=v}}
  if(!best)return null;const go=best.rest||!best.walking?0:best.vel||0;if(go<F.moving)return null;// (one standing or barely moving: stepped round, as before)
  MARCH_LEAD.v=best;MARCH_LEAD.cap=Math.max(0,go+(bd-(ru+marchBody(best))/2-F.gap)*F.gain);return MARCH_LEAD}
// (what is asked of the way o walks, asked from its guide, the point that walks it: between moments its place is the middle of its men,
// far back in a long column (march guides below): the owner, 2026-12-31, the way drawn against the way walked)
function marchAtGuide(o,ask){const a=WORLD_BATTLE.on&&MARCH_MOVE.menCentre&&MARCH_ARMIES.get(o);if(!a||a.idle||a.lent||a.jumped||o.x!==a.wx||o.y!==a.wy||a.x!==a.wx||a.y!==a.wy)return ask();
  const x=o.x,y=o.y;o.x=a.gx;o.y=a.gy;try{return ask()}finally{o.x=x;o.y=y}}
function marchNear(x,y){const a=marchLive(P);if(!a)return Math.hypot(x-P.x,y-P.y);const ax=P.x-a.x,ay=P.y-a.y;let v=Infinity;for(const u of a.units){if(u.dead)continue;const d=Math.hypot(u.x+ax-x,u.y+ay-y)-marchDisc(u);if(d<v)v=d}return v}
// The head of a column can arrive before the centre. Give stragglers time to settle.
function marchArrived(x,y){const a=MARCH_MOVE.menCentre&&WORLD_BATTLE.on&&MARCH_ARMIES.get(P);if(!a||!a.units.length||Math.hypot(P.x-a.x,P.y-a.y)>MARCH_MOVE.teleport)return true;
  if(MARCH_MOVE.headArrive){const pl=MARCH_MOVE.inPlace;if((a.still||0)>=MARCH_MOVE.arriveWait)return true;
    return a.units.every(u=>u.dead||u.rest||!u.goal||Math.hypot(u.x-u.goal.x,u.y-u.goal.y)<=pl)&&marchHeadOn(a)}
  return Math.hypot(a.wx-x,a.wy-y)<=MARCH_MOVE.arrive||a.units.every(u=>u.dead||u.rest||!u.goal)}
// (your army's front on your goal (marchArrived): a column's guide is its head, on it already; else its foremost man (none fallen
// or given up) within headOn px of it as it faces it, or MARCH_AIM.cut grows by the rest, up to its front's reach)
function marchHeadOn(a){const A=MARCH_AIM;if(a.col||!a.rows||P.tx==null||!(A.m>0))return true;const co=Math.cos(A.f),si=Math.sin(A.f);let h=-Infinity;
  for(const u of a.units)if(!u.dead&&!u.gave&&u.goal)h=Math.max(h,u.x*co+u.y*si);const s=P.tx*co+P.ty*si-h;
  if(!(s>MARCH_MOVE.headOn)||A.cut>=A.m)return true;A.cut=Math.min(A.m,A.cut+s);return false}
// (where your march's point makes for, bound for tx, ty, so that its head stands there (headArrive): short of it by its formation's
// front, its foremost place's reach ahead of its middle as it faces that way (kept till its layout or the way turns), less MARCH_AIM.cut (marchHeadOn); a column's
// guide is its head already, a chase, a follow or a camp to pitch (its middle there: supply.js) its goal itself; nearer than that, where it stands. By the way it walks (world.js heroLeft)
// once near: a goal just over a wall is not reached beside it. to: it only says how far is left, the way goes to tx, ty; false: it is where to go. One answer, written afresh)
const MARCH_AIM={x:0,y:0,to:true,file:false,key:null,f:0,m:0,cut:0,tx:NaN,ty:NaN};
// A short order along the current file should preserve the column.
const marchByFile=(c,x,y)=>{c.along(x,y);return Math.abs(c.lat)<=24};
function marchAim(tx,ty){const A=MARCH_AIM,a=MARCH_MOVE.headArrive&&!G.chase&&!G.follow&&!G.pitch&&marchLive(P);A.x=tx;A.y=ty;A.to=true;if(!a)return A;
  // (file: that order along the file, as it was given: a column come to its goal at its head, and pushed a hair past it, walked on till its
  // middle stood there)
  if(A.tx!==tx||A.ty!==ty){A.tx=tx;A.ty=ty;A.cut=0;A.file=true}
  if(a.col&&TRAVEL_STYLES.steady&&A.file){A.file=false;const c=a.colOf();if(c&&c.nv>1&&marchByFile(c,tx,ty)&&(tx-c.vx[0])*(c.vx[0]-c.vx[1])+(ty-c.vy[0])*(c.vy[0]-c.vy[1])<0){const s=c.along(tx,ty);
    if(s<c.len){A.file=true;A.to=false;if(s<=c.mid){A.x=P.x+tx-a.wx;A.y=P.y+ty-a.wy}else{A.x=P.x;A.y=P.y}}}return A}
  A.file=false;if(a.col||!a.rows)return A;
  const dx=tx-P.x,dy=ty-P.y,l=Math.hypot(dx,dy);if(l<1e-6)return A;const f=Math.atan2(dy,dx);
  if(A.key!==a.key||Math.abs(Math.atan2(Math.sin(f-A.f),Math.cos(f-A.f)))>.05){const co=Math.cos(f),si=Math.sin(f);let m=0;
    for(const row of a.rows){const x=row.x*co-row.y*si,y=row.x*si+row.y*co;for(const [sx,sy] of marchSlots(row,f+(row.face||0))){const k=(x+sx/WORLD_BATTLE.scale)*co+(y+sy/WORLD_BATTLE.scale)*si;if(k>m)m=k}}
    if(A.key!==a.key)A.cut=0;A.key=a.key;A.f=f;A.m=m}
  const m=Math.max(0,A.m-A.cut),k=Math.max(0,(l>m+TILE?l:heroLeft(tx,ty))-m)/l;A.x=P.x+dx*k;A.y=P.y+dy*k;return A}
// (a man's disc on the map: his body's half and MARCH_RING.pad: what his army's outline wraps)
const marchDisc=u=>marchBody(u)/2+MARCH_RING.pad;
// (px from o's point to the edge of box b (world px: x0, y0, x1, y1) on the way to your army: its footprint's reach toward you)
function boxReach(o,b){const dx=P.x-o.x,dy=P.y-o.y,d=Math.hypot(dx,dy);if(d<1e-6)return 0;const ux=dx/d,uy=dy/d;
  return Math.max(0,Math.min(ux>0?(b.x1-o.x)/ux:ux<0?(b.x0-o.x)/ux:Infinity,uy>0?(b.y1-o.y)/uy:uy<0?(b.y0-o.y)/uy:Infinity))}
// (an army's leader who is no troop of it, by his kind: a lord, a companion leading his party, a chief not counted among his
// band's troops; null for none. Yours is your hero, the row 'hero'. (His kind as his Character names it, without making one: a lord's
// is made with his stats, rolled the first time)
const marchLeaderOf=o=>o===P||o.mapKind==='caravan'?null:o.cid?o.cid:o.mapKind==='lord'?lordUnit(o):o.ld&&!o.troops.includes('chief')?'chief':null;
// (an army's march pace where it stands, before its brain's errand (a lord's, a patrol's, a caravan's own share of it: MarchArmy
// step takes what it went as its step, this the least): yours as world.js moves you, any other's its men's)
const marchPace=o=>o===P?MAP_BASE*travelMul()*(P.morale<25?.8:1):partySpeed(o,o.troops);
// Outriders applies only when every group rides.
function marchOutriders(o){if(o!==P&&(!o?.army||!(o.troops||[]).every(k=>ST[k]?.mounted)))return 1;
  const gs=partyRoster(o).groups.filter(g=>g.count>0);if(!gs.length||!gs.every(g=>ST[g.type]?.mounted&&UnitKit.of(g).perk('outriders',true)))return 1;
  return o===P&&(!mountDef()||compsInBand().some(id=>!ST[id]?.mounted))?1:MASTERY.outriders.spd}
// (a caravan's wagon stands at its middle: caravans.js draws it there, its guards round it)
const marchCentrePiece=o=>o.mapKind==='caravan';
// Reserve the wagon, ox and drover as fixed obstacles on the centre line.
const MARCH_CART=[[-9,12],[4,10],[13,7]];
const marchCart=(o,at=o)=>{const d=o.dir<0?-1:1;return MARCH_CART.map(([x,r])=>({x:at.x+d*x,y:at.y,r,fixed:true}))};
// Runtime positions are separate from the saved formation offsets. Distances are in world pixels and times in seconds.
// On reversal, swap the order of march first. A countermarch restores it once the column halts.
// Avoid water deeper than the guide’s route. Hold the previous limit until the tail clears the crossing.
// Give up unreachable slots after a stall. A new order resets the progress check.
// nose: px a mount keeps off walls past its rider's own room; long: px its nose and its rump are along it, broad: either side (marchClear, marchFits)
// wheel: seconds a mount takes to turn back where it must rear to do it; up: the share of them it goes up in, and comes down (marchWheel)
const MARCH_MOVE={wet:{own:2,hold:24,dear:15},slit:8,nose:2,long:[7,-6],broad:1.2,wheel:.7,up:.28,formGiveUp:true,formTry:5,formMove:8,formGain:2,cell:4,pad:48,chunk:64,repath:.45,refresh:2,catchup:1,turn:.9,settle:.2,gap:2.4,active:180,queries:6,teleport:160,inPlace:1.5,headOn:2,bucket:8,waypoint:.15,sidestep:[0,.65,-.65,1.2,-1.2],part:3,stride:.3,face:.12,home:.5,wake:1,squeeze:[.4,1,2,0],road:1.45,jam:1.5,cadence:9,body:1,leash:[4,.6],menCentre:true,lead:[4,.6],aside:40,wide:192,arrive:2,meetEdge:true,follow:{look:6,gap:1.5,gain:4,moving:2},headArrive:true,arriveWait:3,footing:true,
  about:{on:true,cos:-.7,leg:200,halt:.6,pass:6,side:1.2,look:16,slow:.7,most:20,loop:{on:true,gap:10,end:0,pace:.8,ease:1,margin:2}}};
// Trace a ring around occupied positions. Merge nearby groups and smooth small changes across ticks.
const MARCH_RING={on:true,draw:false,meet:true,pad:2,merge:10,cell:3,grow:14,shrink:4,threshold:1,tol:.4,jump:12,eps:.004,most:30000};
// (each corner case of a cell, tl 8, tr 4, br 2, bl 1 inside: its outline's pieces, from edge to edge, the inside on the right; edges
// top 0, right 1, bottom 2, left 3; the two saddles, 5 and 10, by the cell's middle: MarchOutline trace)
const RING_SEGS=[[],[3,2],[2,1],[3,1],[1,0],null,[2,0],[3,0],[0,3],[0,2],null,[0,1],[1,3],[1,2],[2,3],[]],RING_DASH=[3,4];
const ringK=x=>x<1?(1-x)*(1-x):0;// (a disc's field at the square of its distance over its reach)
class MarchOutline{
  constructor(){this.n=-1;this.cs=0;this.time=null;this.settled=false;this.C=0;this.R=0;this.ix0=0;this.iy0=0;this.cap=0;this.rel=new Float32Array(0);this.top=0;
    this.out=[{pts:new Float32Array(0),at:new Int32Array(1),n:0},{pts:new Float32Array(0),at:new Int32Array(1),n:0}]}
  // (its men's discs, at most n: x, y about the middle, reach s, weight w; the wagon last)
  discs(A){const o=A.owner,U=A.units,K=MARCH_RING,I=WORLD_BATTLE.interaction,cart=marchCentrePiece(o)?marchCart(o):null;let live=0;for(const u of U)if(!u.dead)live++;
    const n=live+(cart?cart.length:0);if(this.rel.length<4*n)this.rel=new Float32Array(8*n);const q=this.rel;let moved=n!==this.n,far=moved;
    for(let i=0,k=0;k<n;i++){const u=U[i];if(u&&u.dead)continue;const c=u?null:cart[k-live],x=u?u.x-o.x:c.x-o.x,y=u?u.y-o.y:c.y-o.y,m=moved?0:Math.abs(x-q[4*k])+Math.abs(y-q[4*k+1]);if(m>K.tol)moved=true;if(m>K.jump)far=true;k++}
    this.leap=this.leap||far;if(!moved)return false;let rs=0;
    for(let i=0,k=0;k<n;i++){const u=U[i];if(u&&u.dead)continue;const c=u?null:cart[k-live],r=u?marchDisc(u):c.r/2+K.pad,s=r+Math.max(K.merge,I+K.cell);
      q[4*k]=u?u.x-o.x:c.x-o.x;q[4*k+1]=u?u.y-o.y:c.y-o.y;q[4*k+2]=s;q[4*k+3]=1/ringK(r*r/(s*s));rs+=r;k++}
    // (the dashed line's level: where a disc of the army's mean size reaches interaction px further)
    {const r=rs/n,s=r+Math.max(K.merge,I+K.cell);this.dash=K.threshold*ringK((r+I)**2/(s*s))/ringK(r*r/(s*s))}
    this.n=n;return true}
  // (made again if a man moved, else eased on while it is not settled; true when its outline changed)
  update(A){
    const K=MARCH_RING,dt=this.time==null?0:Math.max(0,A.time-this.time);this.time=A.time;const moved=this.discs(A);if(!moved&&(this.settled||!dt))return false;if(!this.n){this.out[0].n=this.out[1].n=0;return true}
    const n=this.n,q=this.rel;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0;i<n;i++){const x=q[4*i],y=q[4*i+1],s=q[4*i+2];x0=Math.min(x0,x-s);y0=Math.min(y0,y-s);x1=Math.max(x1,x+s);y1=Math.max(y1,y+s)}
    // (its box of cells: its men's, and what of the last is still fading)
    const cs=Math.max(K.cell,Math.sqrt((x1-x0)*(y1-y0)/K.most));
    let ix0=Math.floor(x0/cs)-1,iy0=Math.floor(y0/cs)-1,ix1=Math.ceil(x1/cs)+1,iy1=Math.ceil(y1/cs)+1;
    if(cs===this.cs&&this.E){const E=this.E,C=this.C;for(let j=0;j<this.R;j++)for(let i=0;i<C;i++)if(E[j*C+i]>K.eps){ix0=Math.min(ix0,this.ix0+i-1);ix1=Math.max(ix1,this.ix0+i+1);iy0=Math.min(iy0,this.iy0+j-1);iy1=Math.max(iy1,this.iy0+j+1)}}
    const C=ix1-ix0+1,R=iy1-iy0+1,N=C*R;
    if(N>this.cap){this.cap=N*2;const old=this.E;this.E=new Float32Array(this.cap);this.F=new Float32Array(this.cap);this.S=new Float32Array(this.cap);this.next=new Int32Array(2*this.cap);this.ex=new Float32Array(2*this.cap);this.ey=new Float32Array(2*this.cap);
      for(const o of this.out){o.pts=new Float32Array(4*this.cap);o.at=new Int32Array(this.cap+1)}if(old)this.S.set(old.subarray(0,this.C*this.R));else this.S.fill(0)}
    else if(this.E)this.S.set(this.E.subarray(0,this.C*this.R));
    // (the eased field into the new box, cell for cell about the middle)
    const E=this.E,F=this.F,S=this.S,keep=this.cs===cs&&this.C>0&&dt>0&&!this.leap;this.leap=false;E.fill(0,0,N);
    if(keep)for(let j=0;j<this.R;j++){const y=this.iy0+j-iy0;if(y<0||y>=R)continue;for(let i=0;i<this.C;i++){const x=this.ix0+i-ix0;if(x>=0&&x<C)E[y*C+x]=S[j*this.C+i]}}
    // (the men's field: each disc over the cells it reaches)
    F.fill(0,0,N);for(let k=0;k<n;k++){const mx=q[4*k],my=q[4*k+1],s=q[4*k+2],w=q[4*k+3],s2=s*s;
      for(let j=Math.max(0,Math.ceil((my-s)/cs)-iy0),j1=Math.min(R-1,Math.floor((my+s)/cs)-iy0);j<=j1;j++){const dy=(iy0+j)*cs-my;
        for(let i=Math.max(0,Math.ceil((mx-s)/cs)-ix0),i1=Math.min(C-1,Math.floor((mx+s)/cs)-ix0);i<=i1;i++){const dx=(ix0+i)*cs-mx,d2=dx*dx+dy*dy;if(d2<s2)F[j*C+i]+=w*ringK(d2/s2)}}}
    let gap=0;if(!keep)E.set(F.subarray(0,N));else{const g=Math.min(1,K.grow*dt),h=Math.min(1,K.shrink*dt);for(let i=0;i<N;i++){const f=F[i],e=E[i],v=e+(f-e)*(f>e?g:h);E[i]=v;gap=Math.max(gap,Math.abs(f-v))}}
    this.settled=gap<K.eps;this.cs=cs;this.C=C;this.R=R;this.ix0=ix0;this.iy0=iy0;
    this.trace(K.threshold,this.out[0]);this.trace(this.level(this.out[0]),this.out[1]);return true;
  }
  // (the dashed line's level: the field WORLD_BATTLE.interaction px out from the outline, the median of a few points round it (each
  // out the way its loop's outside lies: on its left); none, where a disc of the army's mean size reaches so far: discs)
  level(out){const P=out.pts,at=out.at,I=WORLD_BATTLE.interaction,S=RING_LEVELS;let k=0;
    for(let l=0;l<out.n&&k<S.length;l++){const a=at[l],n=at[l+1]-a;if(n<3)continue;for(let j=0;j<4&&k<S.length;j++){const i=a+Math.floor(j*n/4),q=a+(i-a+1)%n,r=a+(i-a+n-1)%n,tx=P[2*q]-P[2*r],ty=P[2*q+1]-P[2*r+1],m=Math.hypot(tx,ty)||1;
      S[k++]=this.field(P[2*i]+ty/m*I,P[2*i+1]-tx/m*I)}}
    if(!k)return this.dash;for(let i=1;i<k;i++){const v=S[i];let j=i-1;while(j>=0&&S[j]>v){S[j+1]=S[j];j--}S[j+1]=v}return Math.max(MARCH_RING.eps*4,Math.min(this.dash,S[k>>1]))}
  // (marching squares at level lv over the eased field: closed loops of points about the middle, into out)
  trace(lv,out){
    const C=this.C,R=this.R,N=C*R,E=this.E,nx=this.next,ex=this.ex,ey=this.ey,cs=this.cs,ids=RING_EDGE;nx.fill(-1,0,2*N);
    for(let j=0;j<R-1;j++)for(let i=0;i<C-1;i++){const a=E[j*C+i],b=E[j*C+i+1],c=E[(j+1)*C+i+1],d=E[(j+1)*C+i],m=(a>=lv?8:0)|(b>=lv?4:0)|(c>=lv?2:0)|(d>=lv?1:0);if(!m||m===15)continue;
      const T=ids[0]=j*C+i,Rt=ids[1]=N+j*C+i+1,Bt=ids[2]=(j+1)*C+i,L=ids[3]=N+j*C+i;
      if((a>=lv)!==(b>=lv)){ex[T]=i+(lv-a)/(b-a);ey[T]=j}if((b>=lv)!==(c>=lv)){ex[Rt]=i+1;ey[Rt]=j+(lv-b)/(c-b)}
      if((d>=lv)!==(c>=lv)){ex[Bt]=i+(lv-d)/(c-d);ey[Bt]=j+1}if((a>=lv)!==(d>=lv)){ex[L]=i;ey[L]=j+(lv-a)/(d-a)}
      const s=RING_SEGS[m];if(s){nx[ids[s[0]]]=ids[s[1]];continue}
      const mid=(a+b+c+d)/4>=lv;if(m===5){if(mid){nx[L]=T;nx[Rt]=Bt}else{nx[Rt]=T;nx[L]=Bt}}else if(mid){nx[T]=Rt;nx[Bt]=L}else{nx[T]=L;nx[Bt]=Rt}}
    let np=0,nl=0,top=Infinity;const P=out.pts,at=out.at;
    // (each loop, the inside on its right: one round a shape winds one way, one round a hole in it (ground none stands on, ringed
    // by his men) the other; the holes left out: the outline is each shape's rim)
    for(let e=0;e<2*N;e++){if(nx[e]<0)continue;const s=np;let k=e,A=0,y0=Infinity;
      do{const x=(this.ix0+ex[k])*cs,y=(this.iy0+ey[k])*cs;P[2*np]=x;P[2*np+1]=y;if(np>s)A+=P[2*np-2]*y-x*P[2*np-1];np++;if(y<y0)y0=y;const t=nx[k];nx[k]=-2;k=t}while(k>=0&&nx[k]!==-2);
      A+=P[2*np-2]*P[2*s+1]-P[2*s]*P[2*np-1];if(A>0){at[nl++]=s;if(y0<top)top=y0}else np=s}
    at[nl]=np;out.n=nl;if(out===this.out[0])this.top=top===Infinity?0:top;
  }
  // (a loop's points as one smooth closed path: from each two's middle to the next's, curved over the point between; at x, y on
  // the screen)
  path(out,x,y){const P=out.pts,at=out.at;ctx.beginPath();
    for(let l=0;l<out.n;l++){const a=2*at[l],n=at[l+1]-at[l];if(n<3)continue;ctx.moveTo((P[a]+P[a+2])/2+x,(P[a+1]+P[a+3])/2+y);
      for(let i=1;i<=n;i++){const p=a+2*(i%n),q=a+2*((i+1)%n);ctx.quadraticCurveTo(P[p]+x,P[p+1]+y,(P[p]+P[q])/2+x,(P[p+1]+P[q+1])/2+y)}ctx.closePath()}}
  // (whether a world point about the middle (dx, dy) is inside its outline, lv: the solid's by default; the eased field there)
  field(dx,dy){const cs=this.cs,fx=dx/cs-this.ix0,fy=dy/cs-this.iy0,i=Math.floor(fx),j=Math.floor(fy);if(!this.E||i<0||j<0||i>=this.C-1||j>=this.R-1)return 0;
    const E=this.E,C=this.C,u=fx-i,v=fy-j;return E[j*C+i]*(1-u)*(1-v)+E[j*C+i+1]*u*(1-v)+E[(j+1)*C+i]*(1-u)*v+E[(j+1)*C+i+1]*u*v}
  inside(dx,dy,lv=MARCH_RING.threshold){return this.field(dx,dy)>=lv}
}
const RING_EDGE=new Int32Array(4),RING_LEVELS=new Float32Array(32);
// Marchers use battle body sizes scaled into world pixels.
// (a marcher's body: his battle kind's turn rates (physics.js PHYSICS.kinds), and t, the s he takes to come up to the army's pace (his
// kind's battle speed over its acceleration, × MARCH_MOVE.body))
const MARCH_KINDS=new Map();
const marchKind=type=>{let k=MARCH_KINDS.get(type);if(!k){const s=ST[type]||ST.militia,K=physKind({s,type});k={turn:K.turn,turn0:K.turn0,t:Math.max(.08,(s.spd||40)/K.acc*MARCH_MOVE.body)};MARCH_KINDS.set(type,k)}return k};
/* the way a marcher is drawn facing, a to the way he steers (to), eased over MARCH_MOVE.face of the map's seconds (the owner,
   2026-12-23: "characters in the world map do a weird jiggle movement"): a man in the ranks steers round his neighbours a sidestep
   one way and back, three times a second, and drawn facing as he steered his whole body swung with it (measured: 0.2 rad each way;
   walking straight up or down the map his sprite flipped left and right). He still walks the way he steers; a turn takes a moment */
const marchTurn=(a,to,dt)=>a==null?to:a+Math.atan2(Math.sin(to-a),Math.cos(to-a))*(1-Math.exp(-dt/MARCH_MOVE.face));
const marchBodyOf=type=>{const s=ST[type]||{};return s.big?18:s.mounted?JOSTLE.mount:JOSTLE.foot};
const marchBody=u=>marchBodyOf(u.type)*WORLD_BATTLE.sprite/WORLD_BATTLE.scale;
// (half the ground he keeps off walls: his body's, and MARCH_MOVE.nose more on a mount, whose head is that far out before its rider: the
// owner, 2026-12-27, "Make sure all units not clipping with walls etc."; your hero's too while he rides); in the 3D view, where the walls stand so)
const marchRides=type=>footView()===3&&(type==='hero'?!!mountDef():!!ST[type]?.mounted);
const marchClear=u=>u.type==='hero'&&marchRides('hero')?JOSTLE.mount*WORLD_BATTLE.sprite/WORLD_BATTLE.scale/2+MARCH_MOVE.nose:marchBody(u)/2+(marchRides(u.type)?MARCH_MOVE.nose:0);
// (a mount turned so, its nose and its rump (MARCH_MOVE.long px along it, broad px either side) not in what stands)
const marchFits=(u,a,nav)=>{const c=Math.cos(a),s=Math.sin(a),w=MARCH_MOVE.broad;return MARCH_MOVE.long.every(l=>[w,-w].every(d=>{const p={x:u.x+c*l-s*d,y:u.y+s*l+c*d};return !nav.contains(p)||nav.open(p)}))};
// (the way nearest to a that it may stand: in a gate's passage, narrower than it is long, along it; on the side it faces (at), if given;
// null for none. A man on foot, any)
const marchStand=(u,a,nav,at=null)=>{if(!marchRides(u.type)||marchFits(u,a,nav))return a;
  for(let q=.15;q<1.8;q+=.15)for(const w of [a+q,a-q])if((at==null||Math.cos(w-at)>=0)&&marchFits(u,w,nav))return w;return null};
/* a mount comes round so, its nose and its rump kept out of what stands (the owner, 2026-12-27, "Fix the horses still grazing the gate
   pillars"): in a passage it stands along it, whichever way it steers. One that turns back (never walking backwards) goes round by the
   side that is open; neither is, and it stops, rears and wheels on its hind legs, as a trained horse does (MARCH_WHEELS: a marcher's wheel, no copy of him has it) */
const MARCH_WHEELS=new WeakMap();
const marchSwing=(u,to,dt,nav)=>{const at=u.dir;if(at==null||!marchRides(u.type))return marchTurn(at,to,dt);
  const back=Math.cos(to-at)<-.2,way=marchStand(u,to,nav,back?null:at);if(way==null)return marchFits(u,at,nav)?at:marchTurn(at,to,dt);
  if(back&&Math.cos(way-at)<-.2){const by=Math.atan2(Math.sin(way-at),Math.cos(way-at)),far=by-Math.sign(by||1)*Math.PI*2,open=b=>[.2,.35,.5,.65,.8].every(q=>marchFits(u,at+b*q,nav));
    if(!open(by)){const o=open(far);MARCH_WHEELS.set(u,{from:at,by:o?far:by,up:!o,t:0,mid:o?0:marchMid(u,at,nav)});return at}}
  const a=marchTurn(at,way,dt);return marchFits(u,a,nav)||!marchFits(u,at,nav)?a:at};
// (one halted, or set down there and not turned yet, comes round to stand along the passage)
const marchSettle=(u,o,dt,nav)=>{if(!marchRides(u.type))return;const a=u.dir??marchFacing(o);if(marchFits(u,a,nav))return;if(u.dir==null)u.dir=marchStand(u,a,nav)??a;else u.hd=u.dir=marchSwing(u,a,dt,nav)};
// (how far off its left the passage's middle is, as it faces a: it rears there)
function marchMid(u,a,nav){const x=-Math.sin(a),y=Math.cos(a),room=s=>{let d=0;while(d<8&&nav.open({x:u.x+x*s*d,y:u.y+y*s*d}))d+=.5;return d};return (room(1)-room(-1))/2}
// (its wheel, dt on: up, round, down again; then it goes the way it faces. marchRise: how far up it is, 0 to 1)
const marchRise=w=>{if(!w||!w.up)return 0;const q=w.t/MARCH_MOVE.wheel,s=Math.max(0,Math.min(1,q/MARCH_MOVE.up,(1-q)/MARCH_MOVE.up));return s*s*(3-2*s)};
const marchWheel=(u,dt)=>{const w=MARCH_WHEELS.get(u),up=w.up?MARCH_MOVE.up:0;w.t+=dt;const s=Math.max(0,Math.min(1,(w.t/MARCH_MOVE.wheel-up)/(1-2*up)));u.dir=w.from+w.by*s*s*(3-2*s);
  if(w.t>=MARCH_MOVE.wheel){u.hd=u.dir;MARCH_WHEELS.delete(u)}};
const marchRoomK=row=>{const F=FORMS[mapForm(row.form)]||FORMS.line;return Math.max(1,marchBodyOf(row.type)/Math.min(F.gx,F.gy))};
const marchFootprints=(x0,y0,x1,y1)=>TOWNS.flatMap(t=>(t.lots||[]).filter(l=>l.st!=='ruined'&&l.k!=='field'&&l.k!=='pasture'&&l.x*TILE<x1&&l.y*TILE<y1&&(l.x+l.n)*TILE>x0&&(l.y+l.n)*TILE>y0).map(l=>{
  const b=opaqueBox(lotSprite(t,l)),h=Math.min(12,l.n*TILE*.3);return{x:l.x*TILE+b[0],y:l.y*TILE+Math.max(b[1],b[3]-h),w:b[2]-b[0]+1,h};
}));
// Use the base of each building for collision so soldiers can pass behind roofs.
// (a model's footing on its own picture (px), kept on it: its faces (PX.model px.F, at the picture's offset: modelOffset) of each part
// a man cannot pass under (its underside under head px), a flat part's tops each (a fence's posts and rails, its gates open), any
// other's hull, filled on the picture's pixels and read back as rects (each row's runs, rows alike run together); a gatehouse (a part
// with a gate drawn on it: gate, its decal's kind) is no wall, one walks through it into a walled place, nor what lies flat (its top
// no more than low px up: a paved ring, a pool, a bed, a plinth); a part with no top nor roof over it (a ring of wall, open within)
// only its walls' feet; gap: px of plan a fence's run may leave between its posts and rails and have no gate in it; way: px its
// gate is left open at least; pen: px thick a pasture's pen's fence (penFooting); null: no faces.
// view (footView): the 2D map's picture draws the dressing (px.D, free parts: a garden's fence, a shop's barrels), the 3D view not;
// dk: the model's px a world px (its numbers here world px: a man's height, a step's; holdFooting's its picture's px at detail 1);
// cuts: px up the 3D view's own models are cut at (footCut); strip: px deep a picture's foot (picFooting); near: px from a site's
// point its footing may lie (its own to say where it spreads further: Site footReach); foot: px up a holding's
// walls' feet reach (holdFooting))
// trunk: a tree's (the owner, 2026-12-22: "Make sure trees have small collision"; trunkHold): r, px from its foot no one's feet come
// nearer (its trunk's half-width and a foot's: a battlefield's own trees keep 9 field px, the same in the map's fights), never its
// crown, so men pass between trees and under them; skin: px inside r still on its rim; far: a move longer than this is no step
// (set down: only where he lands); held: the share of his step left him under which the trunks hold him and he goes round by one
// side; turn: trunks grown together he turns round in one step; slip: s he keeps that side; most: s of going round trunks, never
// calm s without, before he steps through them, pass px: no one left in a ring of trunks or a cup of them; stand: px past r a
// place in a trunk is moved out to; on false: walked through, as before; march false: only a fight's soldiers held, not the
// armies marched on the map (MarchArmy treeStep). Boulders and fallen logs the same, each as discs of that room (the owner,
// 2026-12-22: "Make boulders and logs have collision. Some small items may be able to cross-over"; world/ground.js solidDiscs):
// rock: a boulder's room its width's k (most px at most), back of it behind its picture's foot on the 2D map; log: its end
// discs end px in from its ends; out: px past its chunk's edge a disc may lie and be found; ways: the ways out tried for a place
// in one (trunkOff)
// lane: a gate's way kept open between its piers: side px in from its tile's sides, out px past it (wallstairs.js gateLanes)
const MARCH_FOOT={foot:1.5,low:2,head:8,gate:/gate/i,gap:2.5,way:16,pen:1.5,cuts:[2.5,5,7.5],strip:2,lane:{side:4,out:16},near:96,
  trunk:{on:true,march:true,r:1.5,skin:.02,far:12,held:.5,turn:3,slip:.75,most:4,calm:2,pass:4.5,stand:.3,
    rock:{k:.4,most:4.5,back:.4},log:{end:1},out:8,ways:8},
  // free: what is drawn standing and blocks nothing, on purpose, each with why (Footings; tests/obstacles.js: a standing kind has
  // a footing or is named here)
  free:{ruin:'a ruined lot: its rubble lies low, stepped over',
    rest:'a resting place: its graves are walked among (world/lineage.js)',
    pitched:'a camp pitched for a night, a stay, a siege or at a gate: its own men sit and walk among its tents, and it is struck when they go',
    encounter:'a road encounter\'s things and a carcass: there for the meeting, gone after it',
    small:'stones, stumps, bushes, ferns, flowers and a field\'s crops: stepped over (the owner, 2026-12-22: "Some small items may be able to cross-over")'}};
// (skip: parts by name left out, and nothing kept: holdFooting's own building; up: how much higher than its model the view draws its
// foot: the 3D view's buildings, WORLD3D.tall low; roofs: its roofs' faces read as its walls are, for what is all roof down to the
// ground: a tepee, a hut of boughs (picModelFooting))
function modelFooting(m,view=2,dk=1,skip=null,up=1,roofs=false){const K=skip?'_ftx':(view===3?'_ft3':'_ft')+(roofs?'r':'');
  if(!skip&&m[K]!==undefined)return m[K];const F=m.px&&m.px.F,N=m.cell;if(!F||!N)return m[K]=null;const off=modelOffset(m);if(!off)return m[K]=null;const [ex,ey]=off;
  const parts=new Map();for(const f of view===3?F:F.concat(m.px.D||[])){if(!f.P||!f.P.length)continue;const k=(f.free?'~':'')+(f.part||'');let p=parts.get(k);if(!p)parts.set(k,p={z:Infinity,top:-Infinity,flat:!!f.flat,gate:false,shut:false,fs:[]});
    if(f.cls!=='wall')p.shut=true;if(f.cls==='roof'&&!roofs||f.cls==='lip')continue;for(const q of f.P){if(q[2]<p.z)p.z=q[2];if(q[2]>p.top)p.top=q[2]}if(f.dec&&f.dec.some(d=>MARCH_FOOT.gate.test(d.kind)))p.gate=true;p.fs.push(f)}
  const mask=new Uint8Array(N*N),fill=pts=>{let y0=Infinity,y1=-Infinity,x0=Infinity,x1=-Infinity;for(const q of pts){if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0]}
    // (a sliver no pixel's middle falls in (a post, a rail, a wall's foot: the ground's depth is halved on the screen) takes the
    // pixels it touches)
    if(y1-y0<1||x1-x0<1){for(let y=Math.max(0,Math.floor(y0));y<=Math.min(N-1,Math.max(Math.floor(y0),Math.ceil(y1)-1));y++)for(let x=Math.max(0,Math.floor(x0));x<=Math.min(N-1,Math.max(Math.floor(x0),Math.ceil(x1)-1));x++)mask[y*N+x]=1;return}
    for(let y=Math.max(0,Math.floor(y0));y<=Math.min(N-1,Math.ceil(y1));y++){const cy=y+.5;let a=Infinity,b=-Infinity;
      for(let i=0;i<pts.length;i++){const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length];if(ay<=cy&&by>cy||by<=cy&&ay>cy){const x=ax+(cy-ay)/(by-ay)*(bx-ax);if(x<a)a=x;if(x>b)b=x}}
      for(let x=Math.max(0,Math.round(a));x<=Math.min(N-1,Math.round(b)-1);x++)mask[y*N+x]=1}};
  // (a wall's foot: the line its points stand on, each pixel it passes)
  const foot=pts=>{let a=pts[0],b=pts[0],l=0;for(const q of pts)for(const r of pts){const d=Math.hypot(q[0]-r[0],q[1]-r[1]);if(d>l){l=d;a=q;b=r}}
    for(let k=0,n=Math.ceil(l*2)+1;k<=n;k++){const x=Math.floor(a[0]+(b[0]-a[0])*k/n),y=Math.floor(a[1]+(b[1]-a[1])*k/n);if(x>=0&&y>=0&&x<N&&y<N)mask[y*N+x]=1}};
  const G=q=>[q[0]+ex,q[1]+ey];
  // (a fence's run shut where its posts and rails stand, its gates open (the owner, 2026-12-26: "Make sure that fences or other
  // blockers are blocked path": a run with a gate in it was left open whole, a hamlet's front fence walked through anywhere). A gate:
  // a gap of more than MARCH_FOOT.gap px between its posts and rails along it, opened MARCH_FOOT.way px wide at least about its
  // middle, within its run: three whole cells of a grid wherever they fall, as the map's cells are coarser than a gate's few px
  // and a gap of two is shut as a slit (MarchGround shutSlits), a yard or a pen with it)
  const gates=p=>{const B=p.fs.map(f=>{let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const q of f.P){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}return[a,b,c,d]});
    let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const q of B){a=Math.min(a,q[0]);b=Math.max(b,q[1]);c=Math.min(c,q[2]);d=Math.max(d,q[3])}const u=b-a>=d-c,I=B.map(q=>u?[q[0],q[1]]:[q[2],q[3]]).sort((x,y)=>x[0]-y[0]);
    const D=PX.MODEL_CAMERA.depth,w=MARCH_FOOT.way*dk*(u||view!==3?1:D)/2,lo=u?a:c,hi=u?b:d;let e=I.length?I[0][1]:0;
    for(const [x0,x1] of I){if(x0-e>MARCH_FOOT.gap*dk*(u?1:D)){const m=(x0+e)/2,h=Math.max((x0-e)/2,w),s0=Math.floor(Math.max(lo,m-h)+(u?ex:ey)),s1=Math.ceil(Math.min(hi,m+h)+(u?ex:ey)),t0=Math.floor((u?c+ey:a+ex))-1,t1=Math.ceil((u?d+ey:b+ex))+1;
        for(let s=Math.max(0,s0);s<Math.min(N,s1);s++)for(let t=Math.max(0,t0);t<Math.min(N,t1);t++)mask[u?t*N+s:s*N+t]=0}if(x1>e)e=x1}};
  // (the fences first: a gate opened in one opens nothing of what else stands there)
  const L=[...parts].filter(([k,p])=>!(skip&&skip.has(k)||p.z*up>=MARCH_FOOT.head*dk||p.top*up<=MARCH_FOOT.low*dk||p.gate)).map(q=>q[1]);
  for(const p of L)if(p.flat){for(const f of p.fs)fill(f.P.map(G));gates(p)}
  for(const p of L)if(!p.flat){if(p.shut)fill(marchHull(p.fs.flatMap(f=>f.P.map(G))));else for(const f of p.fs)foot(f.P.map(G))}
  // (only where the picture shows something: what stands covers its own ground on the screen, so none of it is a wall unseen)
  for(let i=0;i<N*N;i++)if(!m.mask[i])mask[i]=0;
  const R=footRects(mask,N);if(!skip)m[K]=R;return R}
// (a mask of N x H px read back as rects {x, y, w, h}: each row's runs, rows alike run together)
function footRects(mask,N,H=N){const out=[];let open=new Map();
  for(let y=0;y<=H;y++){const runs=new Map();if(y<H)for(let x=0;x<N;x++){if(!mask[y*N+x])continue;let e=x;while(e+1<N&&mask[y*N+e+1])e++;runs.set(x+','+e,[x,e]);x=e}
    const next=new Map();for(const [k,[x,e]] of runs){const r=open.get(k);if(r){r.h++;next.set(k,r)}else{const n={x,y,w:e-x+1,h:1};out.push(n);next.set(k,n)}}open=next}
  return out}
// Keep the gate open when projecting holding walls onto the movement grid.
// (back: the hull drawn back by that much of its depth on the 2D map, where the picture's own depth is halved; none in the 3D view's,
// its model at its true depth: footLay)
// (join: px apart its parts may stand and be one building: a hall's fountain, its cart and its crates stand loose in its square, each
//  on its own footing, not walled in with it: "make sure buildings obstacle is correctly apply to the models")
// (way: the narrowest way in between its parts, px: each part is solid on its own outline, so a forecourt between two wings is
//  walked as it is drawn (the owner, 2026-12-28: "Ok check and fix"; before, its whole outline was one solid hull); a slit between
//  two towers and a court walled all round are not)
const HOLD_FOOT={back:.5,gate:12,gateIn:8,join:1.5,way:9};
// (of a centre's parts B, boxes with their feet's points, those that stand together, gap apart at most, with the widest of them)
function holdMain(B,gap){if(!B.length)return[];const area=b=>(b.x1-b.x0)*(b.y1-b.y0),rest=new Set(B),on=[B.reduce((a,b)=>area(b)>area(a)?b:a)];rest.delete(on[0]);
  for(let i=0;i<on.length;i++){const a=on[i];for(const b of rest)if(b.x0<=a.x1+gap&&b.x1>=a.x0-gap&&b.y0<=a.y1+gap&&b.y1>=a.y0-gap){on.push(b);rest.delete(b)}}
  return on}
// (a hull H's rows filled on a mask of N x N px: above y0 only where the picture m shows something)
function holdFill(mask,N,H,y0,m){
  for(let y=0;y<N;y++){const cy=y+.5;let a=Infinity,b=-Infinity;
    for(let i=0;i<H.length;i++){const [ax,ay]=H[i],[bx,by]=H[(i+1)%H.length];if(ay<=cy&&by>cy||by<=cy&&ay>cy){const x=ax+(cy-ay)/(by-ay)*(bx-ax);if(x<a)a=x;if(x>b)b=x}}
    for(let x=Math.max(0,Math.round(a));x<=Math.min(N-1,Math.round(b)-1);x++)if(cy>=y0||m[y*N+x])mask[y*N+x]=1}}
// (a mask's cells within r of a set one, set too: rows, then columns)
function maskGrow(M,N,r){const A=new Uint8Array(N*N),B=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0,n=-Infinity;x<N+r;x++){if(x<N&&M[y*N+x])n=x;const c=x-r;if(c>=0&&c<N&&n>=c-r)A[y*N+c]=1}
  for(let x=0;x<N;x++)for(let y=0,n=-Infinity;y<N+r;y++){if(y<N&&A[y*N+x])n=y;const c=y-r;if(c>=0&&c<N&&n>=c-r)B[c*N+x]=1}
  return B}
// (the ground no way 2r px wide reaches from outside, solid too: the walls grown by r, the open ground flooded from a rim r + 1 px
//  out (its picture's edge is no wall), and that grown back by r; gate [x0, y, x1]: a bar across its mouth, shut to the flood)
function holdCourts(mask,N,r,gate){const p=r+1,M=N+2*p,W=new Uint8Array(M*M),Q=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(mask[y*N+x])W[(y+p)*M+x+p]=1;
  const D=maskGrow(W,M,r),R=new Uint8Array(M*M),put=i=>{if(!D[i]&&!R[i]){R[i]=1;Q.push(i)}};
  if(gate&&gate[1]>=0&&gate[1]<N)for(let x=Math.max(0,gate[0]);x<Math.min(N,gate[2]);x++)D[(gate[1]+p)*M+x+p]=1;
  for(let k=0;k<M;k++){put(k);put((M-1)*M+k);put(k*M);put(k*M+M-1)}
  while(Q.length){const i=Q.pop(),x=i%M;if(x>0)put(i-1);if(x<M-1)put(i+1);if(i>=M)put(i-M);if(i<M*M-M)put(i+M)}
  const F=maskGrow(R,M,r);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[(y+p)*M+x+p])mask[y*N+x]=1}
function holdFooting(m,view=2,dk=1,up=1){const HK=view===3?'_hf3':'_hf';
  if(m[HK]!==undefined)return m[HK];const F=m.px&&m.px.F,N=m.cell,off=F&&N&&m.gateX!=null?modelOffset(m):null;if(!off)return m[HK]=modelFooting(m,view,dk,null,up);const [ex,ey]=off,K=HOLD_FOOT,ft=MARCH_FOOT.foot*dk;
  const B=new Map();let gx0=Infinity,gx1=-Infinity,gy0=Infinity,y0=Infinity,y1=-Infinity;
  for(const f of F){if(!f.P||f.cls==='roof'||f.cls==='lip'||f.flat)continue;const gate=f.dec&&f.dec.some(d=>MARCH_FOOT.gate.test(d.kind)),k=f.part||'';
    for(const q of f.P){if(q[2]>ft)continue;const x=q[0]+ex,y=q[1]+ey;let b=B.get(k);if(!b)B.set(k,b={k,x0:x,x1:x,y0:y,y1:y,pts:[]});b.pts.push([x,y]);b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);if(gate){if(x<gx0)gx0=x;if(x>gx1)gx1=x;if(y<gy0)gy0=y}}}
  const main=holdMain([...B.values()],K.join*dk),pts=main.flatMap(b=>b.pts);for(const [,y] of pts){if(y<y0)y0=y;if(y>y1)y1=y}
  if(pts.length<3)return m[HK]=modelFooting(m,view,dk,null,up);const E=view===3?0:(y1-y0)*K.back,mask=new Uint8Array(N*N),gated=gx1>gx0;
  // (each part solid on its own outline, and with them what no way K.way wide reaches from outside; its gate shut to that)
  for(const b of main)holdFill(mask,N,marchHull(b.pts.concat(b.pts.map(([x,y])=>[x,y-E]))),y0,m.mask);
  holdCourts(mask,N,Math.max(1,Math.round(K.way*dk/2)),gated?[Math.floor(gx0),Math.floor(gy0),Math.ceil(gx1)]:null);
  if(!gated){const g=m.marks&&m.marks.gate;gx0=(g?g[0]:N/2)-K.gate*dk/2;gx1=gx0+K.gate*dk;gy0=y1-K.gateIn*dk}
  for(let y=Math.max(0,Math.floor(Math.min(gy0,N-K.gateIn*dk)));y<N;y++)for(let x=Math.max(0,Math.floor(gx0));x<Math.min(N,Math.ceil(gx1));x++)mask[y*N+x]=0;
  for(const b of modelFooting(m,view,dk,new Set(main.map(b=>b.k)),up)||[])for(let y=b.y;y<b.y+b.h;y++)mask.fill(1,y*N+b.x,y*N+b.x+b.w);
  return m[HK]=footRects(mask,N)}
// (a picture's offset from its model's world points: a point (x, g, z) shows at (x + ex, g - z + ey); found by its pixels, each on
// a face whose box on the screen holds it: of the offsets (nearly) all of them agree on, the one whose faces themselves hold most)
function modelOffset(m){
  const I=m.px,F=I.F,N=m.cell,B=F.map(f=>{let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const q of f.P){const y=q[1]-q[2];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(y<y0)y0=y;if(y>y1)y1=y}return[x0,x1,y0,y1]});
  const W=8*N,vx=new Int32Array(2*W),vy=new Int32Array(2*W),px=[];
  for(let q=0;q<N*N;q++){const fi=I.fi[q];if(fi<0||!m.mask[q]||m.mask[q]>2)continue;const b=B[fi],X=q%N+.5,Y=Math.floor(q/N)+.5;px.push(q);
    for(let e=Math.ceil(X-b[1]);e<=Math.floor(X-b[0]);e++)if(e>-W&&e<W)vx[e+W]++;for(let e=Math.ceil(Y-b[3]);e<=Math.floor(Y-b[2]);e++)if(e>-W&&e<W)vy[e+W]++}
  if(!px.length)return null;const top=v=>{let m=0;for(const n of v)if(n>m)m=n;const out=[];for(let i=0;i<v.length&&out.length<12;i++)if(v[i]>=m*.97)out.push(i-W);return out},cx=top(vx),cy=top(vy);
  const inside=(f,X,Y,a,b)=>{const P=f.P;let s=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],c=(q[0]-p[0])*(Y-(p[1]-p[2]+b))-(q[1]-q[2]-p[1]+p[2])*(X-(p[0]+a));if(Math.abs(c)<1e-7)continue;const g=c>0?1:-1;if(s&&g!==s)return false;s=g}return true};
  const step=Math.max(1,Math.floor(px.length/300));let best=null,bn=-1;
  for(const a of cx)for(const b of cy){let n=0;for(let k=0;k<px.length;k+=step){const q=px[k];if(inside(F[I.fi[q]],q%N+.5,Math.floor(q/N)+.5,a,b))n++}if(n>bn){bn=n;best=[a,b]}}
  return best}
// (the convex hull of points [x, y]: monotone chain)
function marchHull(P){if(P.length<3)return P;const S=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],hi=[];
  for(const p of S){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(let i=S.length-1;i>=0;i--){const p=S[i];while(hi.length>=2&&cr(hi[hi.length-2],hi[hi.length-1],p)<=0)hi.pop();hi.push(p)}
  hi.pop();lo.pop();return lo.concat(hi)}
/* footings as the map draws what stands (the owner, 2026-12-22: "make sure buildings obstacle is correctly apply to the models. The
   same goes for small objects"): one rule for every view, a model's footing read off its faces (modelFooting) and laid by the ground
   of the view that draws it (footLay); what the 3D view draws with a model of its own (a shop, a market's stall, a dressing's goods)
   cut across at a man's height (footCut: buildings3d.js Lots3D.footing) */
// (the view the footings are laid for: 3 while the 3D view draws the map (WORLD3D.on, made), else 2)
const footView=()=>typeof World3D!=='undefined'&&WORLD3D.on&&(World3D.state==='ready'||World3D.state==='lost')?3:2;
// (rects R of a picture's px laid on the map, the picture N px across, k world px a px, its corner at (X, Y): the 2D map's ground at
// the picture's own half depth, the 3D view's at its model's true depth back from the picture's foot (buildings3d.js modelMesh: a
// row y px over the foot stands y/depth px back))
function footLay(R,X,Y,k,N,view){const d=view===3?PX.MODEL_CAMERA.depth:1;return R.map(r=>({x:X+r.x*k,y:Y+(N-(N-r.y)/d)*k,w:r.w*k,h:r.h/d*k}))}
// (what stands in triangles T (each corner [x, y, up], world px): cut across at each MARCH_FOOT.cuts, its lines and what they shut in,
// r cells a px, read back as rects in world px (footRects); cuts: at these heights instead (a wall's walk: buildings3d.js Walls3D.deck))
function footCut(T,r=2,cuts=MARCH_FOOT.cuts){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const t of T)for(const q of t){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
  if(!(x1>=x0))return[];x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const C=Math.ceil((x1-x0+2)*r),R=Math.ceil((y1-y0+2)*r),M=new Uint8Array(C*R),L=new Uint8Array(C*R),seen=new Uint8Array(C*R),st=[];
  const put=(x,y)=>{const c=Math.floor((x-x0)*r),j=Math.floor((y-y0)*r);if(c>=0&&j>=0&&c<C&&j<R)L[j*C+c]=1};
  for(const h of cuts){L.fill(0);seen.fill(0);
    for(const t of T){let a=null;for(let i=0;i<3;i++){const p=t[i],q=t[(i+1)%3];if((p[2]-h)*(q[2]-h)>=0)continue;const f=(h-p[2])/(q[2]-p[2]),e=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
      if(!a){a=e;continue}const n=Math.ceil(Math.hypot(e[0]-a[0],e[1]-a[1])*r*2)+1;for(let k=0;k<=n;k++)put(a[0]+(e[0]-a[0])*k/n,a[1]+(e[1]-a[1])*k/n)}}
    for(let c=0;c<C;c++)st.push(c,(R-1)*C+c);for(let j=0;j<R;j++)st.push(j*C,j*C+C-1);
    while(st.length){const i=st.pop();if(seen[i]||L[i])continue;seen[i]=1;const c=i%C;if(c>0)st.push(i-1);if(c<C-1)st.push(i+1);if(i>=C)st.push(i-C);if(i<C*(R-1))st.push(i+C)}
    for(let i=0;i<C*R;i++)if(!seen[i])M[i]=1}
  return footRects(M,C,R).map(b=>({x:x0+b.x/r,y:y0+b.y/r,w:b.w/r,h:b.h/r}))}
// (a picture's foot, as no model is had: each run of its columns, from its lowest px MARCH_FOOT.strip px up (z its px a world px),
// rects of its px; kept on it. A dressing's (gfx/structures.js lotDress))
function picFooting(cv,z=1){if(cv._pf)return cv._pf;const W=cv.width,H=cv.height,a=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,M=new Uint8Array(W*H),s=Math.max(1,Math.round(MARCH_FOOT.strip*z));
  for(let x=0;x<W;x++)for(let y=H-1;y>=0;y--){if(a[(y*W+x)*4+3]<128)continue;let k=0;for(;y>=0&&a[(y*W+x)*4+3]>=128;y--)if(k++<s)M[y*W+x]=1}
  return cv._pf=footRects(M,W,H).map(b=>({x:b.x/z,y:b.y/z,w:b.w/z,h:b.h/z}))}
// (a lot's footing on the map, kept on it with the picture it was read off and the view; its picture's own foot (marchFootprints) where
// its model has no faces. A holding's centre's (PATHS.holding): its walls solid, its gate open (holdFooting; the world's ways shut its
// tiles: router.js holdShut); off, its picture's foot, as before)
function lotFooting(t,l){const s=lotSprite(t,l),X=l.x*TILE,Y=l.y*TILE,hold=l.k==='centre'&&PATHS.holding,v=footView(),own=v===3&&typeof Lots3D!=='undefined'?Lots3D.own(t,l):null;
  if(l._ft&&l._ftS===s&&l._ftX===X&&l._ftY===Y&&l._ftH===hold&&l._ftV===v&&l._ftO===own)return l._ft;l._ftS=s;l._ftX=X;l._ftY=Y;l._ftH=hold;l._ftV=v;l._ftO=own;
  if(own)return l._ft=Lots3D.footing(t,l,own);
  // (the model the view draws: the 3D view's at twice the detail, buildings3d.js Lots3D make)
  const N=s.width,k=lotK(l),m=lotModel(t,l,v===3?2:1),dk=m.cell/N,up=v===3?WORLD3D.tall.low:1,f=l.k==='centre'?(hold?holdFooting(m,v,dk,up):null):modelFooting(m,v,dk/k,null,up);
  // (at the lab's scale: gfx/structures.js lotDrawBox)
  const ox=X+N*(1-k)/2,oy=Y+N*(1-k);
  if(!f){const b=opaqueBox(s),h=Math.min(12,l.n*TILE*.3);return l._ft=footLay([{x:b[0],y:Math.max(b[1],b[3]-h),w:b[2]-b[0]+1,h}],ox,oy,k,N,v)}
  return l._ft=footLay(f,ox,oy,k/dk,m.cell,v)}
// (a site's or camp's model, d its detail: its picture's own (gfx/structures.js siteCanvas mk: a camp's tents, a lair's mouth, as drawn),
// else as siteSprite makes it (its snow aside: the same shape); a resting place has none: its graves are walked among, world/lineage.js)
function siteModel(s,d=1){const sp=siteSprite(s);if(sp.mk)return sp.mk(d);const c=climAt(s.x,s.y),k=s instanceof BanditCamp?'bandit':SITE_KIND[s.type]?s.type:null;
  return k?PX.clusterModel({kind:SITE_KIND[k],seed:s.seed*131+7,env:c,snow:0,detail:d}):PX.buildingModel({type:s.type,seed:s.seed,form:s.form,env:c,snow:0,glow:c==='desert'?'#e8c040':'#7fd8e8',detail:d})}
// (a standing picture's footing where the map stands it, its corner at (X, Y), k world px a px: its model's (mk(detail): its own,
// gfx/structures.js siteCanvas mk), read once a view and kept on the picture; no model: its picture's foot (picFooting). A site's,
// a lair's outwork's, a camp's tent's and piece's). A model with no wall to read (a tepee, a hut of boughs: cloth or thatch to the
// ground) is read by its roofs
function picModelFooting(sp,mk,X,Y,k=1){if(!mk)return picFooting(sp).map(r=>({x:X+r.x*k,y:Y+r.y*k,w:r.w*k,h:r.h*k}));const v=footView(),K=v===3?'_ft3':'_ft';
  if(!sp[K]){const m=mk(v===3?2:1),dk=m.cell/sp.width/k,f=modelFooting(m,v,dk)||[];sp[K]={f:f.length?f:modelFooting(m,v,dk,null,1,true)||[],n:m.cell}}const F=sp[K];return footLay(F.f,X,Y,k*sp.width/F.n,F.n,v)}
// (a site's footing: its own to say, world/sites.js Site footing; plain data too)
const siteFooting=s=>siteOf(s).footing();
/* what stands on the map, one list (the owner, 2026-12-25: "Recheck all obstacles of buildings and object. Make sure all using the
   same framework"): each kind of standing thing registered once by whoever keeps it,
     Footings.add({name, boxes(x0, y0, x1, y1), sig(x0, y0, x1, y1, out)})
   - boxes: its footings in the box, world px rects {x, y, w, h};
   - sig: what they are made of, pushed on out: a grid made over them is stale when any differs (MarchGround fresh: a building
     raised, finished or burnt, a site found, a camp moved, change no world version).
   The marching army's ground (MarchGround), a map fight's field (battle/worldbattle.js) and a door's way out (lotdoors.js) read
   this one list. A footing is never typed in: it is read off its model's faces (modelFooting, laid by footLay), off a model of
   the 3D view's own cut at a man's height (footCut), or off a picture's foot where no model is had (picFooting); what has sizes
   of its own keeps them in its tunables table (OUTPOST.foot, LOT_DRESS.foot). What is drawn standing and blocks nothing is
   named in MARCH_FOOT.free with why. (Trees, boulders and logs are discs, not boxes: world/ground.js solidDiscs; tiles: map.js.) */
const Footings={kinds:[],
  add(k){if(this.kinds.some(o=>o.name===k.name))throw new Error('Two footing kinds called '+k.name);this.kinds.push(k);return k},
  in(x0,y0,x1,y1){return this.kinds.flatMap(k=>k.boxes(x0,y0,x1,y1))},
  // (the lanes a kind keeps open between its footings, a gate's: no slit of them shut, MarchGround shutSlits)
  lanes(x0,y0,x1,y1){return this.kinds.flatMap(k=>k.lanes?k.lanes(x0,y0,x1,y1):[])},
  sig(x0,y0,x1,y1){const out=[footView()];for(const k of this.kinds)k.sig(x0,y0,x1,y1,out);return out}};
// (the lots standing: not a ruin (MARCH_FOOT.free); a farm's and a pasture's steading as any building's: the owner, 2026-12-25, their
// barns were walked through)
const lotStands=l=>l.st!=='ruined',lotIn=(l,x0,y0,x1,y1)=>l.x*TILE<x1&&l.y*TILE<y1&&(l.x+l.n)*TILE>x0&&(l.y+l.n)*TILE>y0;
// (its picture (structures.js lotSprite, the same one till it changes: its stage, level, walls, facing) and, in the 3D view, the
// model of the view's own that stands for it (buildings3d.js Lots3D own: none while it is being built))
// (the owner, 2026-12-31: "Why my game lag and stutter?": a patrol's step by a holding no one was near made its houses' models whole to
// read their footings, 0.3-1.5 s in one frame. While the map runs, a lot over MODEL_AHEAD.foot px from you is left out till its footing is
// read, made ahead a step at a time (gfx/structures.js lotSteps); its sig tells the grids laid without it when it is)
const lotUnread=(t,l)=>ModelAhead.live&&!(l._s&&l._ftS===l._s&&l._ftV===footView())&&Math.hypot((l.x+l.n/2)*TILE-P.x,(l.y+l.n/2)*TILE-P.y)>MODEL_AHEAD.foot;
Footings.add({name:'lots',boxes:(x0,y0,x1,y1)=>TOWNS.flatMap(t=>(t.lots||[]).filter(l=>lotStands(l)&&lotIn(l,x0,y0,x1,y1)&&!lotUnread(t,l)).flatMap(l=>lotFooting(t,l))),
  sig(x0,y0,x1,y1,out){const own=out[0]===3&&typeof Lots3D!=='undefined';for(const t of TOWNS)for(const l of t.lots||[])if(lotIn(l,x0,y0,x1,y1))out.push(l,l.st,lotStands(l)&&!lotUnread(t,l)?lotSprite(t,l):null,own?Lots3D.own(t,l):null)}});
// (their dressing on the map: gfx/structures.js dressFooting; laid with its lots, their sig its own; left out till every one of them is
// read, lotUnread: it is laid out round their models)
const dressUnread=t=>t.lots.some(l=>lotStands(l)&&lotUnread(t,l));
Footings.add({name:'dressing',boxes:(x0,y0,x1,y1)=>TOWNS.flatMap(t=>t.lots&&t.x>x0-600&&t.x<x1+600&&t.y>y0-600&&t.y<y1+600&&!dressUnread(t)?lotDress(t).filter(d=>d.x<x1&&d.y<y1&&d.x+d.w>x0&&d.y+d.h>y0).flatMap(dressFooting):[]),
  sig(x0,y0,x1,y1,out){for(const t of TOWNS)if(t.lots&&t.x>x0-600&&t.x<x1+600&&t.y>y0-600&&t.y<y1+600)out.push(dressUnread(t))}});
// (a pasture's pens (the owner, 2026-12-26: "Make sure that fences or other blockers are blocked path"; its rail fence was walked
// through): the fence both views draw (gfx/structures.js estateGround: each side of its plots with no plot beyond), MARCH_FOOT.pen px
// thick just inside those sides, so the ground outside it is as open as it was (its herdsman's round: folk.js penWay). Shut all
// round: its herd is kept in and only seen (critters.js penSpots), your way led round it (router.js footMask). Kept on its lot
// while its plots are what they were; penPlots: its plots' tiles, none while it has no fields)
const PEN_NONE=[],penPlots=t=>{const lv=t.lots?bldLv(t,'pasture'):0;return lv&&lotAt(t,'pasture')&&bldSpots(t).pasture?plotsAt(t,'pasture',lv):PEN_NONE};
function penFooting(t){const P=penPlots(t);if(!P.length)return PEN_NONE;const l=lotAt(t,'pasture'),K=P.length+':'+P[0][0]+','+P[0][1]+':'+l.x+','+l.y;if(l._pnK===K)return l._pn;l._pnK=K;
  const has=(x,y)=>P.some(q=>q[0]===x&&q[1]===y),w=MARCH_FOOT.pen,R=[];
  for(const [tx,ty] of P){const x=tx*TILE,y=ty*TILE;if(!has(tx,ty-1))R.push({x,y,w:TILE,h:w});if(!has(tx,ty+1))R.push({x,y:y+TILE-w,w:TILE,h:w});if(!has(tx-1,ty))R.push({x,y,w,h:TILE});if(!has(tx+1,ty))R.push({x:x+TILE-w,y,w,h:TILE})}
  return l._pn=R}
Footings.add({name:'pens',boxes:(x0,y0,x1,y1)=>TOWNS.flatMap(t=>t.x>x0-600&&t.x<x1+600&&t.y>y0-600&&t.y<y1+600?penFooting(t).filter(b=>b.x<x1&&b.y<y1&&b.x+b.w>x0&&b.y+b.h>y0):PEN_NONE),
  sig(x0,y0,x1,y1,out){for(const t of TOWNS)if(t.x>x0-600&&t.x<x1+600&&t.y>y0-600&&t.y<y1+600)out.push(penFooting(t))}});
// (the sites you know of, each its own footing and what it is made of: world/sites.js Site footing, footSig)
const siteNear=(s,x0,y0,x1,y1)=>{const r=siteOf(s).footReach();return s.x>x0-r&&s.x<x1+r&&s.y>y0-r&&s.y<y1+r};
Footings.add({name:'sites',boxes:(x0,y0,x1,y1)=>(W.sites||[]).filter(s=>s.known&&s.known()&&siteNear(s,x0,y0,x1,y1)).flatMap(siteFooting),
  sig(x0,y0,x1,y1,out){for(const s of W.sites||[])if(siteNear(s,x0,y0,x1,y1))siteOf(s).footSig(out)}});
// (every footing in the box x0..x1, y0..y1, world px; what they are made of; and the blocks a grid is laid with: PATHS.footing off,
// the lots' pictures' feet alone, as before)
const marchFootings=(x0,y0,x1,y1)=>Footings.in(x0,y0,x1,y1),marchBlocksSig=(x0,y0,x1,y1)=>Footings.sig(x0,y0,x1,y1),
  marchBlocks=(x0,y0,x1,y1)=>(PATHS.footing?marchFootings:marchFootprints)(x0,y0,x1,y1);
// (blocks laid on a grid of C by R cells of cs px from (x0, y0): a cell shut (1) where a footing reaches into its box. The one rule
// a grid is laid by: the marching army's ground (MarchGround) and the single walkers' (world/footgrid.js FootGrid))
function layFootings(blocks,x0,y0,C,R,cs,shut){for(const b of blocks){const c0=Math.max(0,Math.floor((b.x-x0)/cs)),c1=Math.min(C-1,Math.ceil((b.x+b.w-x0)/cs)-1),r0=Math.max(0,Math.floor((b.y-y0)/cs)),r1=Math.min(R-1,Math.ceil((b.y+b.h-y0)/cs)-1);
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const x=x0+(c+.5)*cs,y=y0+(r+.5)*cs;if(x+cs/2>b.x&&x-cs/2<b.x+b.w&&y+cs/2>b.y&&y-cs/2<b.y+b.h)shut[r*C+c]=1}}
  return shut}
// (a grid's open runs of n cells or fewer between solid footings shut, along each row, then each column: cost 0, footing f 1; lane:
// the cells kept open. MarchGround shutSlits; a door's own ground, lotdoors.js DoorGround)
function shutSlitRuns(cost,f,C,R,n,lane){const run=(at,len)=>{for(let k=0,s=-1;k<=len;k++){const i=k<len?at(k):-1,open=i>=0&&cost[i]>0;
    if(open){if(s<0)s=k;continue}if(s>0&&i>=0&&k-s<=n&&(f[i]||f[at(s-1)])&&!(lane&&lane[at(s)]))for(let j=s;j<k;j++){cost[at(j)]=0;f[at(j)]=1}s=-1}};
  for(let r=0;r<R;r++)run(c=>r*C+c,C);for(let c=0;c<C;c++)run(r=>r*C+c,R)}
// (a slid step, route.js routeSlide's: reused)
const MARCH_SLIDE=[0,0];
/* among the trees (MARCH_FOOT.trunk): the map's trees are solid at their trunks in a fight on the map (worldbattle.js
   WorldBattleArea trees) and, with march on, for everyone marched man by man (MarchArmy treeStep), read where each man steps
   off the painted land's own trees (world/ground.js WorldGround.trunksNear): no grid and no way made round them (they are small
   and a wood is full of them: one goes round a trunk in a step or two, and ways, places and formations are as on open ground).
   trunkHold: p {x, y, id} (world px), who stood at (wx, wy) as the step began, is put back on the rim of each trunk he walked into
   (battle.js obstaclePush, the rule of a battlefield's rocks and trees: r out from its foot), so he slides round it as he keeps on;
   a longer step is looked at every r along it. Held (under held of his step left him, or the rims put him in another trunk: head
   on, or in the nook between two close together), he goes round at his pace by one side: the side he is on, round the trunk
   nearest him of those in his way, and round the one that stops him there, and the next (turn). That side he keeps slip s after
   (m.byTree, his own record: s the side, t till when; now: its clock), each slide against it turned to it, so he follows the rims
   out of a nook and does not fall back in. No side open, he stands this step and tries the other the next. Going round so for
   most s (at: since when; last: his last such step, calm s without one and it begins again), he steps through till pass px off
   (free; x, y: from where). True: a trunk met. No Math.random.
   nav (a march's ground, MarchGround; none in a fight): a spot on a rim that ground refuses him (trunkRoom: a wall, its room, the
   water) is no way round either, as a spot in another trunk is none: a log hard by a tent is a nook too, and he who slid along
   it to the tent kept that side, stood there, and was let through the log only after most s (2026-12-23). He goes round the
   other way.
   trunkOff: a point (a man's place) in a trunk moved out beside it: the nearest way out of ways tried (the first straight away from
   the trunk nearest it), each till clear of every trunk on it (a boulder's discs: out of the boulder, not from one into the next) */
const TRUNK_NEAR=[],TRUNK_O={x:0,y:0,r:0},TRUNK_W=[0,0],TRUNK_MAN={x:0,y:0,id:0};
function trunkPush(p,w){const X=MARCH_FOOT.trunk,N=TRUNK_NEAR,O=TRUNK_O,n=WorldGround.trunksNear(p.x,p.y,X.r,N);O.r=X.r-OBSTACLE.pad;
  for(let k=0;k<n;k++){O.x=N[2*k];O.y=N[2*k+1];if(Math.hypot(p.x-O.x,p.y-O.y)<=.01)p.x+=p.id&1?.02:-.02;obstaclePush(p,O,w)}return n}
function trunkRoom(nav,m,p){return !nav||nav.clear(m,p)&&nav.stand(p)&&!nav.dip(m,p)}
function trunkHold(p,m,wx,wy,now,nav){
  const X=MARCH_FOOT.trunk,S=m.byTree;if(!X.on||typeof WorldGround==='undefined')return false;
  if(S&&S.free){if(Math.hypot(p.x-S.x,p.y-S.y)<X.pass)return false;S.free=false}
  const r=X.r,N=TRUNK_NEAR,W=TRUNK_W;let ix=p.x-wx,iy=p.y-wy,l=Math.hypot(ix,iy);
  if(l>r&&l<=X.far){const q=Math.ceil(l/r);for(let k=1;k<q;k++)if(WorldGround.trunksNear(wx+ix*k/q,wy+iy*k/q,r,N)){p.x=wx+ix*k/q;p.y=wy+iy*k/q;ix=p.x-wx;iy=p.y-wy;l=Math.hypot(ix,iy);break}}
  const set=l>X.far;W[0]=wx;W[1]=wy;const n=trunkPush(p,set?null:W);if(!n)return false;if(set||l<1e-6)return true;
  // (cx, cy: of those in his way, the nearest where he stood)
  let cx=N[0],cy=N[1],cd=Math.hypot(cx-wx,cy-wy);for(let k=1;k<n;k++){const d=Math.hypot(N[2*k]-wx,N[2*k+1]-wy);if(d<cd){cd=d;cx=N[2*k];cy=N[2*k+1]}}
  const T=S||(m.byTree={s:0,t:0,at:0,last:-9,x:0,y:0,free:false}),mx=p.x-wx,my=p.y-wy;let s=now<T.t?T.s:0;
  if(Math.hypot(mx,my)>=X.held*l&&(!s||s*((wx-cx)*my-(wy-cy)*mx)>0)&&!WorldGround.trunksNear(p.x,p.y,r-X.skin,N)&&trunkRoom(nav,m,p))return true;
  if(now-T.last>X.calm)T.at=now;T.last=now;
  if(now-T.at>=X.most){T.free=true;T.t=0;T.last=-9;T.x=wx;T.y=wy;p.x=wx+ix;p.y=wy+iy;return true}
  if(!s){const c=ix*(wy-cy)-iy*(wx-cx);s=c>0?-1:c<0?1:p.id&1?1:-1}
  for(let k=0;k<X.turn;k++){const d=Math.max(r,Math.hypot(wx-cx,wy-cy)),a=Math.atan2(wy-cy,wx-cx)+s*l/d;p.x=cx+Math.cos(a)*d;p.y=cy+Math.sin(a)*d;
    if(!WorldGround.trunksNear(p.x,p.y,r-X.skin,N)){if(!trunkRoom(nav,m,p))break;T.s=s;T.t=now+X.slip;return true}cx=N[0];cy=N[1]}
  p.x=wx;p.y=wy;T.s=-s;T.t=now+X.slip;return true}
function trunkOff(p){const X=MARCH_FOOT.trunk;if(!X.on||typeof WorldGround==='undefined')return p;const R=X.r+X.stand,N=TRUNK_NEAR;
  if(!WorldGround.trunksNear(p.x,p.y,R,N))return p;const dx=p.x-N[0],dy=p.y-N[1],a0=Math.hypot(dx,dy)>.01?Math.atan2(dy,dx):Math.PI/2;let bt=Infinity,ba=a0;
  for(let j=0;j<X.ways;j++){const a=a0+j*2*Math.PI/X.ways,ux=Math.cos(a),uy=Math.sin(a);let t=0;
    for(let k=0;k<6;k++){const x=p.x+ux*t,y=p.y+uy*t,n=WorldGround.trunksNear(x,y,R,N);if(!n)break;let m=0;
      for(let i=0;i<n;i++){const ex=x-N[2*i],ey=y-N[2*i+1],b=ex*ux+ey*uy;m=Math.max(m,Math.sqrt(b*b-ex*ex-ey*ey+(R+.01)*(R+.01))-b)}t+=m}
    if(t<bt){bt=t;ba=a}}
  p.x+=Math.cos(ba)*bt;p.y+=Math.sin(ba)*bt;return p}
// (PATHS.corridor: the corridors made so far, each one's id; px from x, y to polyline pts (world px); whether man u's way p (its
// points after him) strays more than PATHS.stray px from pts anywhere along it, a point every few px)
const MARCH_COR={n:0},MARCH_ON=[0,0];// (MARCH_ON: marchOff's nearest point)
function marchOff(pts,x,y){let v=Infinity;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[i+1]||a,dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,f=L?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L)):0,px=a[0]+dx*f,py=a[1]+dy*f,d=Math.hypot(px-x,py-y);if(d<v){v=d;MARCH_ON[0]=px;MARCH_ON[1]=py}}return v}
function marchStrays(pts,u,p){let ax=u.x,ay=u.y;for(const q of p){const l=Math.hypot(q.x-ax,q.y-ay),n=Math.max(1,Math.ceil(l/4));for(let k=1;k<=n;k++)if(marchOff(pts,ax+(q.x-ax)*k/n,ay+(q.y-ay)*k/n)>PATHS.stray)return true;ax=q.x;ay=q.y}return false}
class MarchGround{
  constructor(o,units,pad=MARCH_MOVE.pad,wet=4){
    this.wet=wet;this.cap=wet<4?ROUTE.unit*MARCH_MOVE.wet.dear-1:255;// (cap: the dearest cell a straight way crosses: none through water too deep)
    const r=marchOuter(o),chunk=MARCH_MOVE.chunk,cs=MARCH_MOVE.cell,fly=o.mapKind==='monster'&&MONSTERS[o.id]?.mythic?.fly;this.fly=!!fly;this.owner=o;const over=this.over=MarchGround.over(o);// (your band climbs a cliff, or flies over the rock: map.js rockOk)
    this.x=Math.max(0,Math.floor((Math.min(o.x-r,...units.map(u=>u.x))-pad)/chunk)*chunk);this.y=Math.max(0,Math.floor((Math.min(o.y-r,...units.map(u=>u.y))-pad)/chunk)*chunk);
    const x1=Math.min(MW*TILE,Math.ceil((Math.max(o.x+r,...units.map(u=>u.x))+pad)/chunk)*chunk),y1=Math.min(MH*TILE,Math.ceil((Math.max(o.y+r,...units.map(u=>u.y))+pad)/chunk)*chunk);
    const g=this.grid=routeGrid(Math.max(1,Math.ceil((x1-this.x)/cs)),Math.max(1,Math.ceil((y1-this.y)/cs)),cs);this.version=WAYV;this.x1=x1;this.y1=y1;this.sig=marchBlocksSig(this.x,this.y,x1,y1);this.blocks=marchBlocks(this.x,this.y,x1,y1).filter(b=>b.x<x1&&b.y<y1&&b.x+b.w>this.x&&b.y+b.h>this.y);
    // (a ferry's way over the water: the cells within cs of its line; PATHS.clear, two cs, so a body has its room on it)
    const fw=cs*(PATHS.clear?2:1),ferries=WM.crossings.filter((c,i)=>c.kind==='ferry'&&!WM.graph?.closed[i]).map(c=>{const [x,y]=wayCentre(c.i),[tx,ty]=wayCentre(c.j);return{x,y,tx,ty}}).filter(f=>Math.max(f.x,f.tx)>=this.x-fw&&Math.min(f.x,f.tx)<=x1+fw&&Math.max(f.y,f.ty)>=this.y-fw&&Math.min(f.y,f.ty)<=y1+fw);
    // (the cells a building's footing reaches into: each block laid on the grid once, its cells those whose box it overlaps)
    const shut=this.foot=new Uint8Array(g.cost.length);if(!fly)layFootings(this.blocks,this.x,this.y,g.C,g.R,cs,shut);
    // (a deck's rails: shut, but no wall a body keeps its room off: the lane between them is already his room in from them,
    // router.js deckLane; kept off them too, the first and last cells of a deck two cells wide had no room for a footman, so every
    // way found went round the deck, through the river: route.js routeRoom's soft)
    const soft=g.soft=new Uint8Array(g.cost.length);
    for(let i=0;i<g.cost.length;i++){const x=this.x+(i%g.C+.5)*cs,y=this.y+(Math.floor(i/g.C)+.5)*cs,tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),k=ty*MW+tx;
      let open=WM.has(tx,ty)&&(fly||wayLand(k)||over&&rockOk(k,over>1,true)&&!(SHUT&&SHUT[k]))&&(fly||!bridgeSide(k)&&!deckOut(x,y));if(!open&&!fly&&WM.has(tx,ty)&&wayLand(k)&&!bridgeSide(k))soft[i]=1;const boat=!open&&tAt(tx,ty)===T_WATER&&ferries.some(f=>{const dx=f.tx-f.x,dy=f.ty-f.y,d=dx*dx+dy*dy,t=clamp(((x-f.x)*dx+(y-f.y)*dy)/d,0,1);return Math.hypot(x-f.x-t*dx,y-f.y-t*dy)<fw});open||=boat;
      // (a bridge's deck: only its cells inside its rails, router.js deckLane; water by its depth, WATER.cost: waded, swum; map.js;
      // deeper than its army's way goes, MARCH_MOVE.wet: dear; open water under a ferry's way: its boat's, as dry ground)
      const wb=open&&!fly&&!boat&&tiles[k]===T_WATER?waterBand(k):0;g.cost[i]=open&&!shut[i]?Math.min(255,Math.round(ROUTE.unit*(wb?wb>wet&&wb<5?MARCH_MOVE.wet.dear:WATER.cost[wb]:1))):0;
      if(!fly&&WM.has(tx,ty)){const edge=WM.edge[k]|(over?0:ledgeBits()[k]);if(x%TILE<cs&&edge&4)g.wall[i]|=4;if(x%TILE>TILE-cs&&edge&1)g.wall[i]|=1;if(y%TILE<cs&&edge&8)g.wall[i]|=8;if(y%TILE>TILE-cs&&edge&2)g.wall[i]|=2}
    }
    if(!fly&&MARCH_MOVE.slit)this.shutSlits(Math.floor(MARCH_MOVE.slit/cs));
  }
  // Close narrow gaps between solid footings before pathfinding (a gate's lane kept: Footings.lanes).
  shutSlits(n){const g=this.grid,f=this.foot,K=PATHS.footing?Footings.lanes(this.x,this.y,this.x1,this.y1):[];shutSlitRuns(g.cost,f,g.C,g.R,n,K.length?layFootings(K,this.x,this.y,g.C,g.R,g.cs,new Uint8Array(f.length)):null)}
  // (still true to the land: no world version since (terrain, a crossing shut, a holding's walls: router.js WAYV) and its buildings and
  // sites as they were (marchBlocksSig))
  // (your band over the rock: 2 flying (map.js heroFlies), 1 climbing (heroClimbs), else 0; anyone else 0)
  static over(o){return o!==P?0:heroFlies()?2:heroClimbs()?1:0}
  fresh(){if(this.version!==WAYV||this.over!==MarchGround.over(this.owner))return false;const a=this.sig,b=marchBlocksSig(this.x,this.y,this.x1,this.y1);if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
  local(p){return{x:p.x-this.x,y:p.y-this.y}}
  world(p){return{x:p.x+this.x,y:p.y+this.y}}
  contains(p,pad=0){const g=this.grid;return p.x>=this.x+pad&&p.y>=this.y+pad&&p.x<this.x+g.C*g.cs-pad&&p.y<this.y+g.R*g.cs-pad}
  covers(p,pad){const g=this.grid,x1=this.x+g.C*g.cs,y1=this.y+g.R*g.cs;return p.x>=this.x+(this.x>0?pad:0)&&p.y>=this.y+(this.y>0?pad:0)&&p.x<x1-(x1<MW*TILE?pad:0)&&p.y<y1-(y1<MH*TILE?pad:0)}
  open(p){return this.contains(p)&&!!this.grid.cost[routeIx(this.grid,p.x-this.x,p.y-this.y)]}
  stand(p){return this.open(p)&&(this.fly||walkAt(p.x,p.y)||this.over&&rockOk(Math.floor(p.y/TILE)*MW+Math.floor(p.x/TILE),this.over>1,true))}
  // (a step from a into water too deep, from ground that is not: none of his own making, a side step, a slide, a push: MARCH_MOVE.wet)
  dip(a,b){if(this.cap>=255||!this.contains(a)||!this.contains(b))return false;const g=this.grid;return g.cost[routeIx(g,b.x-this.x,b.y-this.y)]>this.cap&&!(g.cost[routeIx(g,a.x-this.x,a.y-this.y)]>this.cap)}
  // (a place of his: ground he stands on, its water no deeper than his army's way goes: MARCH_MOVE.wet)
  place(p){return this.stand(p)&&(this.fly||this.wet>=4||waterBand(Math.floor(p.y/TILE)*MW+Math.floor(p.x/TILE))<=this.wet)}
  // (PATHS.clear: a man's (one with a type) half his body (marchClear), the room he keeps off walls; else, or one squeezing out of a
  // pocket (tight: MarchArmy step), none)
  body(p){return PATHS.clear&&p.type&&!p.tight?marchClear(p):0}
  // (PATHS.clear: his room kept to the line's end (route.js lineRoom): no step, way or goal brings him nearer a wall than it, or than he is)
  clear(a,b,cap=255){if(!this.contains(a)||!this.contains(b))return false;const g=this.grid,ax=a.x-this.x,ay=a.y-this.y,bx=b.x-this.x,by=b.y-this.y,r=this.body(a);return lineClear(g,ax,ay,bx,by,cap)&&(!r||lineRoom(g,ax,ay,bx,by,r,false))}
  // (may man u walk straight to his goal q: clear, through no water too deep (cap); PATHS.clear, reckoned again only when he or it changes cell (u.sk: kept on him),
  // the room along it read once a cell)
  straight(u,q){if(!PATHS.clear)return this.clear(u,q,this.cap);const g=this.grid,a=routeIx(g,u.x-this.x,u.y-this.y),b=routeIx(g,q.x-this.x,q.y-this.y),K=u.sk||(u.sk={g:null,v:0,a:-1,b:-1,ok:false});
    if(K.g===g&&K.v===g.v&&K.a===a&&K.b===b)return K.ok;K.g=g;K.v=g.v;K.a=a;K.b=b;return K.ok=this.clear(u,q,this.cap)}
  // (PATHS.clear: px from p to the nearest shut cell (route.js routeGap: exact under r), and whether one of r keeps his room
  // there (routeNeed), or is no nearer a wall than at from)
  gap(p,r){return routeGap(this.grid,p.x-this.x,p.y-this.y,r)}
  roomy(p,r,from){if(!(r>0))return true;const g=this.grid,cl=routeRoom(g),i=routeIx(g,p.x-this.x,p.y-this.y);if(cl[i]-g.cs*.7072>=r)return true;const w=routeNeed(g,i,r),v=this.gap(p,w);return v>=w-1e-6||!!from&&v>=this.gap(from,w)-1e-6}
  // Keep blocked slots on the leader's connected ground; distinct nearby slots prevent a pile on a riverbank or building.
  snap(p,reach,reserved,inside){
    const g=this.grid,a=this.local(p),i=routeIx(g,a.x,a.y),rb=p.type?marchBody(p):MARCH_MOVE.gap+.2,space=q=>!reserved?.points?.some(v=>Math.hypot(v.x-q.x,v.y-q.y)<(rb+(v.r??rb))/2),at=j=>({x:this.x+(j%g.C+.5)*g.cs,y:this.y+(Math.floor(j/g.C)+.5)*g.cs}),ok=j=>g.cost[j]&&this.place(at(j))&&(!reach||reach[j])&&(!reserved||!reserved.has(j))&&(!inside||inside(at(j)))&&space(at(j))&&(!rr||cl[j]>=routeNeed(g,j,rr)),keep=(q,j)=>{if(reserved){reserved.add(j);(reserved.points||(reserved.points=[])).push({...q,r:rb})}return q};// (a body's room kept round each goal taken: marchBody)
    // (PATHS.clear: a man's place where his body has its room off walls, the room his half needs: routeNeed)
    const rr=this.body(p),cl=rr?routeRoom(g):null;
    // (its own spot when there is a body's room there: never moved off it for another goal in the same cell, the cells smaller
    // than a body, or the slots would hop from cell to cell as the army moves)
    if(this.contains(p)&&this.place(p)&&g.cost[i]&&(!reach||reach[i])&&(!inside||inside(p))&&space(p)&&this.roomy(p,rr))return keep({x:p.x,y:p.y},i);
    // (a body in the way, the leader's or another's: pushed straight out of it, just clear, so the place moves with the army rather
    // than hop to a cell's middle)
    {const v=reserved?.points?.find(v=>Math.hypot(v.x-p.x,v.y-p.y)<(rb+(v.r??rb))/2);if(v){const d=Math.hypot(p.x-v.x,p.y-v.y)||1,n=(rb+(v.r??rb))/2+.05,q={x:v.x+(p.x-v.x)/d*n,y:v.y+(p.y-v.y)/d*n},a=this.local(q),j=routeIx(g,a.x,a.y);
      if(this.contains(q)&&this.place(q)&&g.cost[j]&&(!reach||reach[j])&&(!inside||inside(q))&&space(q)&&this.roomy(q,rr))return keep(q,j)}}
    const c0=i%g.C,r0=Math.floor(i/g.C);let best=-1,dist=Infinity;
    for(let k=0;k<Math.max(g.C,g.R)&&!(best>=0&&k*k>dist);k++)for(let r=Math.max(0,r0-k);r<=Math.min(g.R-1,r0+k);r++){
      const edge=r===r0-k||r===r0+k;for(let c=c0-k;c<=c0+k;c+=edge||k===0?1:2*k){if(c<0||c>=g.C)continue;const j=r*g.C+c,d=(c-c0)**2+(r-r0)**2;if(ok(j)&&d<dist){best=j;dist=d}}}
    if(best<0)return null;return keep(at(best),best);
  }
  reachable(p){const a=this.local(p),i=routeNear(this.grid,routeIx(this.grid,a.x,a.y));if(this.root!==i){this.root=i;this.reach=routeFlood(this.grid,i)}return this.reach}
  island(p){const q=this.local(p),i=routeNear(this.grid,routeIx(this.grid,q.x,q.y));this.islands||=[];let reach=this.islands.find(r=>r[i]);if(!reach){reach=routeFlood(this.grid,i);this.islands.push(reach)}return reach}
  // (in world px; its ok, cut, n and clamped kept, routePath's: none reached and the search's budget run out are told apart)
  path(a,b){const p=routePath(this.grid,a.x-this.x,a.y-this.y,b.x-this.x,b.y-this.y,{need:this.body(a)}),q=p.map(([x,y])=>({x:x+this.x,y:y+this.y}));q.ok=p.ok;q.cut=p.cut;q.n=p.n;q.clamped=p.clamped;return q}
  /* (PATHS.flow) the field toward (x, y) (world px) for bodies of half r (route.js routeFlow), one kept for each r and side (0 its
     front, 1 its rear: MarchArmy step), its room kept to each aim's end (strict: routeFlowAim): made again when the grid's version
     moves, its goal moves PATHS.move cells, or one of want (world points) is where it was not made out to; made: the fields made on
     this ground so far (each field's id the count it was made at) */
  flow(x,y,r,want,side=0){const g=this.grid,M=this.flows||(this.flows=new Map()),key=r*2+side,F0=M.get(key),lx=x-this.x,ly=y-this.y;
    let fresh=!F0||F0.v!==g.v||Math.hypot(F0.x-lx,F0.y-ly)>PATHS.move*g.cs;
    if(!fresh&&F0.lim<Infinity)for(const p of want)if(!(F0.D[routeIx(g,p.x-this.x,p.y-this.y)]<Infinity)){fresh=true;break}
    if(!fresh)return F0;const F=routeFlow(g,lx,ly,r,want.map(p=>routeIx(g,p.x-this.x,p.y-this.y)),F0);F.id=this.made=(this.made||0)+1;F.strict=true;F.cap=this.cap;M.set(key,F);return F}
  // (PATHS.corridor) the field along an army's corridor C (MarchArmy corridor) for bodies of half r, side 0 on down it, 1 back up it
  // (route.js routeFlowWay, its room kept to each aim's end: strict), one kept for each r and side till the corridor or the grid
  // changes or one of want (world points) is where it was not made out to; counted with the fields (made)
  flowWay(C,r,want,side){const g=this.grid,M=this.ways||(this.ways=new Map()),key=r*2+side,F0=M.get(key);let fresh=!F0||F0.v!==g.v||F0.cid!==C.id;
    if(!fresh&&F0.lim<Infinity)for(const p of want)if(!(F0.D[routeIx(g,p.x-this.x,p.y-this.y)]<Infinity)){fresh=true;break}
    if(!fresh)return F0;const F=routeFlowWay(g,C.loc,r,want.map(p=>routeIx(g,p.x-this.x,p.y-this.y)),F0,!!side);F.cid=C.id;F.id=this.made=(this.made||0)+1;F.strict=true;F.cap=this.cap;M.set(key,F);return F}
  // (PATHS.pull: a place on a building's footing (foot) pulled in toward its army's way (C: its corridor on this ground, the
  // nearest point of it), else its guide (gx, gy): the first spot along the way there one stands on, so it lies on that side of what
  // covers it; p itself elsewhere (water, a peak: snapped as ever))
  pull(p,C,gx,gy){if(!this.contains(p)||!this.foot[routeIx(this.grid,p.x-this.x,p.y-this.y)])return p;if(C&&C.ground===this){marchOff(C.pts,p.x,p.y);gx=MARCH_ON[0];gy=MARCH_ON[1]}
    for(let k=1;k<=10;k++){const q={x:p.x+(gx-p.x)*k/10,y:p.y+(gy-p.y)*k/10,type:p.type};if(this.place(q))return q}return p}
  // (PATHS.smooth: man u's way w (MarchArmy step: u.plan) mended for his goal moved, no search: on this ground, he still walking
  // straight to its point he makes for, one of its points from there on reaching his goal straight with his room; the way to it
  // kept, his goal after it. False: searched afresh)
  mend(u,w){if(!w||w.ground!==this||!w.p.length)return false;const p=w.p,i=Math.min(w.i,p.length-1),q=u.goal;if(!this.clear(u,p[i]))return false;
    for(let k=p.length-1;k>=i;k--)if(this.clear({x:p[k].x,y:p[k].y,type:u.type},q,this.cap)){p.length=k+1;if(p[k].x!==q.x||p[k].y!==q.y)p.push({x:q.x,y:q.y});w.goal=q;return true}
    return false}
  // (the point a man going down field F makes for (route.js routeFlowAim), world px: kept on him (u.fa) till he changes cell or the
  // field is made again; null where it does not reach him)
  flowAim(u,F){const g=this.grid,c=routeIx(g,u.x-this.x,u.y-this.y),A=u.fa||(u.fa={id:-1,c:-1,g:null,x:0,y:0,p:[0,0]});
    if(A.g!==g||A.id!==F.id||A.c!==c){const q=routeFlowAim(F,u.x-this.x,u.y-this.y,this.body(u),A.p);if(!q)return null;A.g=g;A.id=F.id;A.c=c;A.x=q[0]+this.x;A.y=q[1]+this.y}
    return A}
}
class MarchNeighbors {
  constructor(units) {
    this.cells = new Map();
    this.size = MARCH_MOVE.bucket;
    for (const unit of units) this.add(unit);
  }

  add(unit) {
    const key = Math.floor(unit.x / this.size) * 65536 + Math.floor(unit.y / this.size);
    let cell = this.cells.get(key);
    if (!cell) this.cells.set(key, (cell = []));
    cell.push(unit);
    unit.bucket = key;
  }

  // Reinsert even within the same cell. Iteration order affects the next unit's steering.
  move(unit, x, y) {
    const cell = this.cells.get(unit.bucket);
    cell.splice(cell.indexOf(unit), 1);
    unit.x = x;
    unit.y = y;
    this.add(unit);
  }

  near(unit) {
    const out = [];
    const cx = Math.floor(unit.x / this.size),
      cy = Math.floor(unit.y / this.size);
    for (let y = cy - 1; y <= cy + 1; y++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        const cell = this.cells.get(x * 65536 + y);
        if (cell) for (const other of cell) out.push(other);
      }
    }
    return out;
  }
}

class MarchArmy{
  constructor(o){this.owner=o;this.face=this.heading=marchFacing(o);this.x=this.wx=this.gx=o.x;this.y=this.wy=this.gy=o.y;this.units=[];this.serial=0;this.time=0;this.key='';this.ground=null;
    this.trail=new MarchTrail();this.col=false;this.forming=null;this.about=false;this.fillFace=this.face;this.fillT=SLOTFILL.march.every;this.fillDue=false;this.fillOff=null;this.midSpread=0;
    // (about face, MARCH_MOVE.about: turned, its order the other way round; leg, px gone since; since, px since its column last turned;
    // reorder, its order coming back ({t: s so far}); loop, its countermarch (MarchLoop); loopNo, no room for one at this halt)
    this.turned=false;this.leg=0;this.since=Infinity;this.reorder=null;this.loop=null;this.loopNo=false}
  // (a true jump, o put at x, y (a gate, a load, a battle's end): its army re-placed round it at its next step)
  static jump(o,x,y){o.x=x;o.y=y;const a=MARCH_ARMIES.get(o);if(a)a.jumped=true}
  static of(o){let a=MARCH_ARMIES.get(o);if(a&&Math.hypot(o.x-a.x,o.y-a.y)>MARCH_MOVE.teleport){MARCH_ARMIES.delete(o);a=null}if(!a){a=new MarchArmy(o);MARCH_ARMIES.set(o,a);a.sync()}return a}
  static spread(o){const a=MARCH_ARMIES.get(o);return a&&Math.hypot(o.x-a.x,o.y-a.y)<=MARCH_MOVE.teleport?Math.max(0,...a.units.map(u=>Math.hypot(u.x-o.x,u.y-o.y)+3)):0}
  relocate(x,y){
    const dx=x-this.owner.x,dy=y-this.owner.y;this.owner.x=x;this.owner.y=y;this.x+=dx;this.y+=dy;this.ground=null;this.mid=null;
    for(const u of this.units){u.x+=dx;u.y+=dy;if(u.goal){u.goal.x+=dx;u.goal.y+=dy}u.plan=null;u.walking=false}
  }
  // (its column, if it marches in one now (marchstyles.js TravelStyle), the other way round while turned; none while it turns about
  // (MARCH_MOVE.about off), re-forming to go back the way it came)
  colOf(){if(this.about)return null;const c=marchLayout(this.owner).column;if(c&&c.back!==this.turned)c.flip();return c}
  targets(){
    // (a column: along its guide's trail, else back the way it goes; looping, round its oval)
    const o=this.owner,col=this.colOf();if(col){const T=col.lay(this.trail,MARCH_MOVE.menCentre?this.gx:o.x,MARCH_MOVE.menCentre?this.gy:o.y,this.heading);if(this.loop?.col===col)this.loop.place(T);return T}
    const f=this.layFace(),co=Math.cos(f),si=Math.sin(f),out=[];
    for(const row of this.rows){
      const x=o.x+row.x*co-row.y*si,y=o.y+row.x*si+row.y*co,slots=marchSlots(row,f+(row.face||0));
      slots.forEach(([sx,sy],i)=>out.push({row:row.id,index:i,type:row.type,character:row.character,x:x+sx/WORLD_BATTLE.scale,y:y+sy/WORLD_BATTLE.scale}));
    }return out;
  }
  // (the middle that a member of row id standing at p puts the army at: his row's place turned to its facing, taken off)
  // (the facing its places are laid by: its own; turned (about face), the other way: its whole layout as it stood, each man where he
  // stands, its order the other way round as it goes)
  layFace(){return this.turned?this.face+Math.PI:this.face}
  middleOf(id,p){const r=(this.rows||marchRows(this.owner)).find(r=>r.id===id),f=this.layFace(),co=Math.cos(f),si=Math.sin(f);return r?{x:p.x-(r.x*co-r.y*si),y:p.y-(r.x*si+r.y*co)}:{x:p.x,y:p.y}}
  // (its men to its rows: only when they are made again (marchLayout) or a man has fallen)
  sync(){
    const rows=marchRows(this.owner),dead=this.units.some(u=>u.dead);if(rows===this.rows&&!dead)return;this.rows=rows;const key=JSON.stringify(rows);if(key===this.key&&!dead)return;this.key=key;
    const targets=this.targets(),old=this.units.filter(u=>!u.dead),used=new Set(),units=[],pick=SLOTFILL.on?this.pick(targets,old):null;
    if(this.wet==null)this.wetStep(this.owner,this.owner.x,this.owner.y,0,null,true,null);// (a new army's men set down in no water too deep: MARCH_MOVE.wet)
    this.ground=new MarchGround(this.owner,old,MARCH_MOVE.pad,this.wet);this.refresh=this.time+MARCH_MOVE.refresh;const g=this.ground,reach=g.reachable(this.owner),reserved=new Set();
    for(let k=0;k<targets.length;k++){const p=targets[k];let u=pick&&!p.character?pick[k]:old.find(u=>!used.has(u)&&u.row===p.row&&u.type===p.type);if(u){used.add(u);reserved.add(routeIx(g.grid,u.x-g.x,u.y-g.y))}else{const q=g.snap(p,reach,reserved)||g.snap(this.owner,null,reserved);if(!q)continue;u={id:++this.serial,x:q.x,y:q.y,walk:0,walking:false};}
      Object.assign(u,{row:p.row,index:p.index,type:p.type,character:p.character,goal:{x:p.x,y:p.y},plan:null});units.push(u)}this.units=units;Wounds.deal(this);// (new figures: the wounds its band holds, world/wounds.js)
    this.carrier=units.find(u=>u.row==='leader'||u.row==='hero')||units[0]||null;// (its leader's marcher (yours: your hero): your badges over him, render.js heroTagAt)
    this.fillFace=this.face;this.fillOff=null;
  }
  // (SLOTFILL, core/assign.js: each of targets its man of old, group by group, by the least walking in all (a man fallen: the rest
  // close the gap); null where none is left (a new man there). A character's: none here (sync: his own, as before))
  pick(targets,old){const out=new Array(targets.length).fill(null),by=new Map();
    targets.forEach((p,k)=>{if(p.character)return;let a=by.get(p.row);if(!a)by.set(p.row,a=[]);a.push(k)});
    for(const [row,ks] of by){const type=targets[ks[0]].type,men=old.filter(u=>u.row===row&&u.type===type).sort((a,b)=>a.id-b.id),F=fillRoom(Math.max(men.length,ks.length));
      men.forEach((u,i)=>{F.mx[i]=u.x;F.my[i]=u.y});ks.forEach((k,j)=>{F.px[j]=targets[k].x;F.py[j]=targets[k].y});assignSlots(men.length,ks.length);men.forEach((u,i)=>{if(F.out[i]>=0)out[ks[F.out[i]]]=u})}
    return out}
  // (SLOTFILL, core/assign.js: its men's places shared out again within each of its groups (their characters keep theirs) by the
  // least walking in all, each man the index of the place he is given; force: whenever that is less (its column formed or
  // broken), else only when it saves SLOTFILL.march.gain px of walking (men out of order on the march). Any changed: their goals
  // made afresh, and its outline (MarchOutline leap). Its point never moves with a share (the same places, its men only traded among
  // them): where its men put it by their new places is off where they put it by their old by fillOff, given back as they walk to
  // them (middle). col: in its column. Its buffers kept: MARCH_FILL, core/assign.js FILL)
  refill(targets,force,col=false){const M=MARCH_FILL,F=fillRoom(targets.length),at=new Map(targets.map(p=>[p.row+':'+p.index,p])),was=this.middle(at,col);let changed=false;
    for(const row of this.rows){if(row.character)continue;const men=M.men,ix=M.ix,of=M.of;men.length=ix.length=of.length=0;
      for(const u of this.units)if(!u.dead&&u.row===row.id)men.push(u);if(men.length<2)continue;men.sort((a,b)=>a.id-b.id);
      let k=0;for(const p of targets)if(p.row===row.id){F.px[k]=p.x;F.py[k]=p.y;ix[k]=p.index;of[p.index]=k;k++}const n=men.length;if(n>k)continue;
      for(let i=0;i<n;i++){const u=men[i];F.mx[i]=u.x;F.my[i]=u.y;M.cur[i]=of[u.index]??-1}
      let was=0,bad=false;for(let i=0;i<n;i++){const j=M.cur[i];if(j<0)bad=true;else was+=fillCost(i,j)}const now=assignSlots(n,k);
      if(!bad&&(force?now>=was-1e-9:fillWalk(n,F.out)>=fillWalk(n,M.cur)-SLOTFILL.march.gain))continue;
      for(let i=0;i<n;i++)if(F.out[i]>=0&&men[i].index!==ix[F.out[i]]){men[i].index=ix[F.out[i]];changed=true}}
    if(changed){this.goalGround=null;if(this.ring)this.ring.leap=true;this.fillOff=null;const now=this.middle(at,col),w=this.midSpread;this.fillOff=w>0?{x:was.x-now.x,y:was.y-now.y,w,k:1}:null}
    return changed}
  // (when it shares them out again: a column formed or broken (fillDue: whenever that is less walking); its places turned
  // SLOTFILL.march.turn since the last time (none in a column: its places go by its trail) and every SLOTFILL.march.every s while
  // it marches, when it saves SLOTFILL.march.gain px (no share for a px or two: its middle, where its men put it, kept steady))
  fillStep(targets,d,moved,col){const S=SLOTFILL.march,turned=!col&&Math.abs(Math.atan2(Math.sin(this.face-this.fillFace),Math.cos(this.face-this.fillFace)))>=S.turn;this.fillT-=d;
    if(this.fillDue||turned){this.fillFace=this.face;this.fillT=S.every;this.refill(targets,this.fillDue,!!col);this.fillDue=false}
    else if(this.fillT<=0&&moved>.001){this.fillT=S.every;this.refill(targets,false,!!col)}}
  // Hold the deepest water band long enough for the whole formation to follow the guide.
  wetStep(o,x,y,moved,col,jump,ahead){const M=MARCH_MOVE.wet,r=marchOuter(o),band=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),k=ty*MW+tx;return WM.has(tx,ty)&&!bridgeSide(k)?Math.min(4,waterBand(k)):0};
    if(!jump&&!(moved>.001)&&this.wet!=null)return;let b=band(x,y);for(const [ax,ay] of ahead||[])if(Math.hypot(ax-x,ay-y)<=r)b=Math.max(b,band(ax,ay));b=Math.max(M.own,b);
    if(jump||!(b<this.wet)||(this.wetLeft-=moved)<=0){this.wet=b;this.wetLeft=(col?col.len:2*r)+M.hold}}
  groundStep(owner, jump, useCentre) {
    const wet = this.wet || 4;
    if (jump) this.ground = new MarchGround(owner, [], MARCH_MOVE.pad, wet);
    if (
      !this.ground ||
      !this.ground.fresh() ||
      (this.time >= (this.refresh || 0) && this.units.some(u => !u.dead && !u.rest)) ||
      !this.ground.covers(owner, marchOuter(owner) + 8) ||
      (!jump && this.units.some(u => !this.ground.covers(u, 8))) ||
      this.ground.wet !== wet
    ) {
      this.ground = new MarchGround(
        owner,
        jump ? [] : this.units,
        useCentre && this.split ? MARCH_MOVE.wide : MARCH_MOVE.pad,
        wet
      );
      this.refresh = this.time + MARCH_MOVE.refresh;
    }
    let reach = this.ground.reachable(owner);
    if (useCentre) {
      const ground = this.ground,
        outside = this.units.some(u => !u.dead && !reach[routeIx(ground.grid, u.x - ground.x, u.y - ground.y)]);
      if (outside && !this.split) {
        this.split = true;
        this.ground = new MarchGround(owner, this.units, MARCH_MOVE.wide, wet);
        this.refresh = this.time + MARCH_MOVE.refresh;
        reach = this.ground.reachable(owner);
      } else if (!outside) this.split = false;
    }
    return reach;
  }

  step(dt, sync = true, bounds = null, inside = null) {
    if (!(dt > 0)) return;
    const owner = this.owner,
      useCentre = MARCH_MOVE.menCentre,
      startX = owner.x,
      startY = owner.y;
    if (Math.hypot(owner.x - this.x, owner.y - this.y) > MARCH_MOVE.teleport) {
      MARCH_ARMIES.delete(owner);
      MarchArmy.of(owner);
      return;
    }
    if (sync) this.sync();
    this.time += dt;
    const { jump, dx, dy, column, moved, gap } = this.updateGuide(dt);
    this.wetStep(
      owner,
      useCentre ? this.gx : owner.x,
      useCentre ? this.gy : owner.y,
      moved,
      column,
      jump,
      moved > 0.001 ? Router.ahead(owner, startX, startY) : null
    );
    const reach = this.groundStep(owner, jump, useCentre);
    const nav = this.ground,
      walk = moveStep(marchPace(owner), dt, true);
    const frame = { owner, useCentre, dt, dx, dy, column, moved, jump, gap, nav, walk, reach, startX, startY };
    this.updateLoop(frame);
    const targets = this.targets();
    const formation = MARCH_MOVE.formGiveUp
      ? this.formWatch(jump, moved, useCentre ? this.gx : owner.x, useCentre ? this.gy : owner.y)
      : null;
    this.queries = 0;
    this.fields = 0;
    if (SLOTFILL.on && !jump && !formation?.done) this.fillStep(targets, dt, moved, column);
    const step = this.prepareUnits(frame, targets);
    const neighbors = new MarchNeighbors(this.units);
    const goals = this.assignGoals(frame, targets, formation, bounds, inside);
    this.routeGroups(frame, targets, goals);
    this.routeIndividuals(nav, goals);
    this.steerUnits(frame, neighbors, step, goals.reorder);
    if (formation) this.formEnd(formation, dt, moved);
    this.separateUnits(frame, neighbors);
    this.treeStep(frame, neighbors);
    this.updatePosition(frame, goals.wanted, step);
  }

  updateGuide(dt) {
    const owner = this.owner,
      useCentre = MARCH_MOVE.menCentre;
    const F = TRAVEL_STYLES.column,
      about = MARCH_MOVE.about;
    let jump = false,
      dx = owner.x - this.x,
      dy = owner.y - this.y;
    if (useCentre) {
      jump = this.jumped || (this.idle && (dx || dy)) || Math.hypot(dx, dy) > marchOuter(owner);
      const placed = !this.lent && (this.x !== this.wx || this.y !== this.wy);
      this.jumped = this.idle = this.lent = false;
      if (jump || placed) {
        dx = dy = 0;
        this.gx = owner.x;
        this.gy = owner.y;
        this.trail.clear();
      } else {
        const k = this.forming ? this.forming.k : this.reorder ? about.slow : 1;
        dx *= k;
        dy *= k;
        this.gx += dx;
        this.gy += dy;
      }
      owner.x = this.gx;
      owner.y = this.gy;
    }
    if (!marchLayout(owner).column || jump) this.about = false;
    else if (this.col && !this.about && useCentre && Math.hypot(dx, dy) > 0.05) {
      const T = this.trail,
        hx = this.gx - dx,
        hy = this.gy - dy;
      for (let k = 0; k < Math.min(3, T.n); k++) {
        const j = T.at(k),
          fx = hx - T.x[j],
          fy = hy - T.y[j],
          f = Math.hypot(fx, fy);
        if (f < 2) continue;
        if ((dx * fx + dy * fy) / (Math.hypot(dx, dy) * f) < F.about && !(about.on && this.aboutColumn(dx, dy)))
          this.about = true;
        break;
      }
    }
    const column = this.colOf();
    if (!!column !== this.col) {
      this.col = !!column;
      this.goalGround = null;
      this.turned = false;
      this.reorder = null;
      this.loop = null;
      this.forming = jump ? null : { t: 0, k: F.slow[column ? 0 : 1] };
      if (!column && useCentre && !jump) {
        dx = dy = 0;
        owner.x = this.gx = this.wx;
        owner.y = this.gy = this.wy;
      }
      if (!jump && SLOTFILL.on) this.fillDue = true;
      else if (column && !jump) this.fileIn();
    }
    if (column) this.trail.room(column.len + F.leap);
    const moved = Math.hypot(dx, dy),
      to = moved > 0.001 ? (this.heading = Math.atan2(dy, dx)) : this.heading;
    if (moved > 0.001) this.loopNo = false;
    if (this.loop && (jump || moved > 0.001 || this.loop.col !== column)) this.loopEnd(false);
    if (about.on && !column && !jump && moved > 0.001 && Math.cos(to - this.face) < about.cos) {
      this.face += Math.PI;
      this.turnAbout();
      if (useCentre) {
        owner.x = this.gx = this.wx + dx;
        owner.y = this.gy = this.wy + dy;
      }
    }
    const gap = Math.atan2(Math.sin(to - this.face), Math.cos(to - this.face));
    this.face += clamp(gap, -MARCH_MOVE.turn * dt, MARCH_MOVE.turn * dt);
    this.x = owner.x;
    this.y = owner.y;
    this.since += moved;
    if (this.turned) {
      this.leg += moved;
      if (
        (!about.loop.on || !column) &&
        (this.leg >= about.leg || (moved <= 0.001 && (this.still || 0) + dt >= about.halt))
      )
        this.reorderStart(column);
    }
    if (jump) {
      this.fillOff = null;
      this.turned = false;
      this.reorder = null;
    }
    return { jump, dx, dy, column, moved, gap };
  }

  updateLoop({ dt, walk, column, jump, moved, nav }) {
    const about = MARCH_MOVE.about,
      F = TRAVEL_STYLES.column;
    if (this.loop) {
      const L = this.loop,
        V = walk / dt,
        v = L.speed(V * about.loop.pace, V) * Math.min(1, (L.t += dt) / about.loop.ease);
      L.b = (v * v) / (1.2 * V);
      if ((L.u += v * dt) >= L.half) this.loopEnd(true);
      else if (
        MARCH_MOVE.formGiveUp &&
        L.t > MARCH_MOVE.formTry + about.loop.ease + L.half / Math.max(1e-6, L.speed(V * about.loop.pace, V))
      ) {
        this.loopEnd(false);
        this.loopNo = true;
      }
    } else if (
      about.loop.on &&
      this.turned &&
      column &&
      !jump &&
      !this.forming &&
      !this.loopNo &&
      moved <= 0.001 &&
      (this.still || 0) + dt >= about.halt &&
      ((this.still || 0) >= about.most ||
        this.units.every(
          unit => unit.dead || !unit.goal || Math.hypot(unit.x - unit.goal.x, unit.y - unit.goal.y) <= F.place
        ))
    )
      this.loopStart(column, nav);
  }

  prepareUnits({ dt, owner, useCentre, nav, reach, moved, walk, jump }, targets) {
    let step;
    if (useCentre) {
      const span = Math.min(dt * WORLD_LOD.midEvery, dt + (this.still || 0));
      step = Math.max(walk, Math.min((moved * dt) / span, walk * MARCH_MOVE.road)) * MARCH_MOVE.catchup;
      this.still = moved > 0.001 ? 0 : (this.still || 0) + dt;
      if (jump) {
        const at = new Map(targets.map(p => [p.row + ':' + p.index, p])),
          kept = new Set();
        for (const unit of this.units) {
          const p = at.get(unit.row + ':' + unit.index),
            q = p && (nav.snap(p, reach, kept) || nav.snap(owner, null, kept));
          if (q) {
            unit.x = q.x;
            unit.y = q.y;
          }
          unit.goal = null;
          unit.plan = null;
          unit.vel = 0;
          unit.hd = this.face;
          unit.walking = false;
        }
        this.goalGround = null;
      }
      for (const unit of this.units)
        if (!nav.open(unit)) {
          const q = nav.snap({ x: unit.x, y: unit.y, type: unit.type }, reach);
          if (q) {
            unit.x = q.x;
            unit.y = q.y;
            unit.plan = null;
          }
        }
    } else {
      step = (moved > walk && moved <= walk * MARCH_MOVE.road ? moved : walk) * MARCH_MOVE.catchup;
    }
    return step;
  }

  assignGoals({ owner, dt, useCentre, nav, reach, moved, column }, targets, formation, bounds, inside) {
    const reserved = new Set(),
      blocked = [],
      about = MARCH_MOVE.about;
    const wanted = new Map(targets.map(slot => [slot.row + ':' + slot.index, slot])),
      requests = [],
      sameGoals =
        !!(formation && formation.done && moved <= 0.001) ||
        (this.goalGround === nav &&
          this.goalX === owner.x &&
          this.goalY === owner.y &&
          this.goalFace === this.face &&
          this.goalRoster === this.key &&
          this.goalBounds === bounds &&
          !this.forming &&
          !this.reorder &&
          !this.loop);
    this.goalGround = nav;
    this.goalX = owner.x;
    this.goalY = owner.y;
    this.goalFace = this.face;
    this.goalRoster = this.key;
    this.goalBounds = bounds;
    const requestPath = unit => this.requestPath(unit, nav, requests);
    if (marchCentrePiece(owner))
      (reserved.points = []).push(...marchCart(owner, column ? { x: column.cx, y: column.cy } : owner));
    const hold = !!column && !!this.forming && moved > 0.001,
      holdPoint = MARCH_HOLD,
      reorder = this.reorder,
      marching = (this.still || 0) < about.halt,
      fx = Math.cos(this.face),
      fy = Math.sin(this.face);
    let heldCount = 0,
      halfWidth = 0;
    const pull = PATHS.corridor && PATHS.pull && !column && marching && !!this.cor && this.cor.ground === nav;
    if (reorder && !column)
      for (const slot of targets)
        halfWidth = Math.max(halfWidth, Math.abs((slot.y - owner.y) * fx - (slot.x - owner.x) * fy));
    for (const unit of this.units) {
      unit.walkT = Math.max(0, (unit.walkT || 0) - dt);
      unit.walking = unit.walkT > 0;
      const slot = wanted.get(unit.row + ':' + unit.index);
      unit.tg = slot;
      if (!sameGoals) {
        const at = routeIx(nav.grid, unit.x - nav.x, unit.y - nav.y),
          local = reach[at] ? reach : nav.island(unit);
        let target = slot;
        if (reorder && slot) {
          let on = false;
          if (column) on = column.pass(unit.x, unit.y, slot, marching, unit.held, holdPoint);
          else if (marching && (unit.x - slot.x) * fx + (unit.y - slot.y) * fy > (unit.held ? 1 : about.pass)) {
            const s = (unit.x - owner.x) * fx + (unit.y - owner.y) * fy,
              l = (unit.y - owner.y) * fx - (unit.x - owner.x) * fy;
            if (!unit.held || unit.aside == null)
              unit.aside = l + (l < 0 ? -1 : 1) * (halfWidth + marchBody(unit) * (0.5 + about.side));
            holdPoint.x = owner.x + fx * s - fy * unit.aside;
            holdPoint.y = owner.y + fy * s + fx * unit.aside;
            on = true;
          }
          if (on) {
            holdPoint.type = slot.type;
            target = holdPoint;
            heldCount++;
          }
        } else if (hold && slot) {
          const a = (unit.x - slot.x) * slot.hx + (unit.y - slot.y) * slot.hy;
          if (a > 0) {
            holdPoint.x = slot.x + slot.hx * a;
            holdPoint.y = slot.y + slot.hy * a;
            holdPoint.type = slot.type;
            target = holdPoint;
          }
        }
        unit.held = target === holdPoint;
        if (target && pull && target !== holdPoint)
          target = nav.pull(target, this.cor, useCentre ? this.gx : owner.x, useCentre ? this.gy : owner.y);
        unit.goal =
          target &&
          nav.snap(
            bounds ? { ...bounds(target), type: target.type } : target,
            local,
            reorder && !column && target === holdPoint ? null : reserved,
            inside
          );
      }
      if (!unit.goal) continue;
      if (unit.gave) {
        unit.plan = null;
        unit.flow = null;
        unit.straight = false;
        delete unit.needAt;
        continue;
      }
      unit.straight =
        nav.straight(unit, unit.goal) ||
        (PATHS.slide &&
          !unit.rescue &&
          Math.hypot(unit.goal.x - unit.x, unit.goal.y - unit.y) < PATHS.near &&
          lineClear(
            nav.grid,
            unit.x - nav.x,
            unit.y - nav.y,
            unit.goal.x - nav.x,
            unit.goal.y - nav.y,
            nav.cap
          ));
      if (unit.straight) {
        unit.plan = null;
        unit.flow = null;
        delete unit.needAt;
        continue;
      }
      if (PATHS.flow && !unit.rescue) {
        blocked.push(unit);
        continue;
      }
      requestPath(unit);
    }
    if (reorder) {
      reorder.t += dt;
      if (!heldCount || reorder.t >= about.most) this.reorder = null;
    }
    // Steering still needs the turn active at the start of this tick.
    return { wanted, requests, blocked, marching, fx, fy, requestPath, reorder };
  }

  requestPath(unit, nav, requests) {
    const plan = unit.plan;
    if (
      !plan ||
      plan.ground !== nav ||
      this.time >= plan.at ||
      Math.hypot(plan.goal.x - unit.goal.x, plan.goal.y - unit.goal.y) > nav.grid.cs
    ) {
      if (PATHS.smooth && unit.rescue !== 1 && nav.mend(unit, plan))
        plan.at = this.time + MARCH_MOVE.repath + (unit.id % 7) * 0.025;
      else {
        unit.needAt ??= this.time;
        requests.push(unit);
      }
    }
  }

  routeGroups({ nav, owner, useCentre, startX, startY }, targets, { blocked, marching, fx, fy, requestPath }) {
    if (!blocked.length) return;
    const byRadius = new Map(),
      fieldsBefore = nav.made || 0,
      gx = useCentre ? this.gx : owner.x,
      gy = useCentre ? this.gy : owner.y;
    let front = 0,
      back = 0;
    for (const p of targets) {
      const k = (p.x - gx) * fx + (p.y - gy) * fy;
      if (k > front) front = k;
      if (k < back) back = k;
    }
    for (const unit of blocked) {
      const radius = nav.body(unit);
      let units = byRadius.get(radius);
      if (!units) byRadius.set(radius, (units = []));
      units.push(unit);
    }
    if (PATHS.corridor && marching) {
      const corridor = this.corridor(
        nav,
        gx,
        gy,
        fx,
        fy,
        back,
        front,
        Router.ahead(owner, startX, startY) || (owner === P && P.tx != null ? [[P.tx, P.ty]] : null)
      );

      this.routeCorridor(nav, corridor, byRadius, requestPath);
    } else {
      this.routeFormation(
        nav,
        byRadius,
        requestPath,
        gx + fx * front,
        gy + fy * front,
        gx + fx * back,
        gy + fy * back
      );
    }
    this.fields += (nav.made || 0) - fieldsBefore;
  }

  routeCorridor(nav, corridor, byRadius, requestPath) {
    const grid = nav.grid;
    for (const [radius, units] of byRadius) {
      const points = units.flatMap(unit => [unit, unit.goal]),
        forward = nav.flowWay(corridor, radius, points, 0);
      let reverse = null;
      for (const unit of units) {
        const me = routeIx(grid, unit.x - nav.x, unit.y - nav.y),
          destination = routeIx(grid, unit.goal.x - nav.x, unit.goal.y - nav.y);
        unit.cf = null;
        if (forward.D[me] < Infinity && forward.D[destination] < Infinity) {
          unit.cf = forward;
          if (forward.S[destination] <= forward.S[me]) {
            unit.flow = forward;
            delete unit.needAt;
            continue;
          }
          reverse = reverse || nav.flowWay(corridor, radius, points, 1);
          if (reverse.D[me] < Infinity) {
            unit.flow = reverse;
            delete unit.needAt;
            continue;
          }
        }
        unit.flow = null;
        requestPath(unit);
      }
    }
  }

  routeFormation(nav, byRadius, requestPath, frontX, frontY, backX, backY) {
    const grid = nav.grid;
    const downhill = (forward, unit) => {
      const me = forward.D[routeIx(grid, unit.x - nav.x, unit.y - nav.y)];
      return me < Infinity && forward.D[routeIx(grid, unit.goal.x - nav.x, unit.goal.y - nav.y)] < me;
    };
    for (const [radius, units] of byRadius) {
      let remaining = [];
      const forward = nav.flow(
        frontX,
        frontY,
        radius,
        units.flatMap(unit => [unit, unit.goal]),
        0
      );
      for (const unit of units) {
        if (downhill(forward, unit)) {
          unit.flow = forward;
          delete unit.needAt;
        } else remaining.push(unit);
      }
      if (remaining.length) {
        const reverse = nav.flow(
          backX,
          backY,
          radius,
          remaining.flatMap(unit => [unit, unit.goal]),
          1
        );
        remaining = remaining.filter(unit => {
          if (!downhill(reverse, unit)) return true;
          unit.flow = reverse;
          delete unit.needAt;
          return false;
        });
      }
      for (const unit of remaining) {
        unit.flow = null;
        requestPath(unit);
      }
    }
  }

  routeIndividuals(nav, { requests, marching }) {
    // Oldest requests first, with a stable tie break across frames.
    requests.sort((a, b) => a.needAt - b.needAt || a.id - b.id);
    for (const unit of requests.slice(0, MARCH_MOVE.queries)) {
      this.queries++;
      if (unit.rescue) unit.rescue = 2;
      const p = nav.path(unit, unit.goal);
      delete unit.needAt;
      const cf =
        PATHS.corridor && marching && !unit.rescue && unit.cf && this.cor && unit.cf.cid === this.cor.id
          ? unit.cf
          : null;
      if (cf && marchStrays(this.cor.pts, unit, p)) {
        unit.flow = cf;
        unit.plan = null;
        continue;
      }
      unit.plan = {
        ground: nav,
        p,
        i: 0,
        goal: unit.goal,
        at: this.time + MARCH_MOVE.repath + (unit.id % 7) * 0.025
      };
    }
  }

  recoverUnit(unit, { nav, dt, reach, column, moved }, neighbors) {
    const k = unit.pk || (unit.pk = { x: unit.x, y: unit.y, t: 0, n: 0 });
    if (Math.hypot(unit.x - k.x, unit.y - k.y) > PATHS.back / 2) {
      k.x = unit.x;
      k.y = unit.y;
      k.t = 0;
      k.n = 0;
      unit.rescue = false;
      unit.tight = false;
    } else if (!(this.time - (unit.wt ?? -Infinity) <= PATHS.stuck) || (column && moved > 0.001)) k.t = 0;
    else if ((k.t += dt) >= PATHS.stuck) {
      k.t = 0;
      const n = k.n++;
      if (!n) {
        unit.rescue = 1;
        unit.flow = null;
        unit.plan = null;
        unit.needAt = -1;
      } else {
        const p =
          n < 2
            ? null
            : n > 2 && !reach[routeIx(nav.grid, unit.x - nav.x, unit.y - nav.y)]
              ? nav.snap({ x: unit.x, y: unit.y, type: unit.type }, reach)
              : this.backOff(unit, nav);
        unit.tight = true;
        unit.rescue = 1;
        unit.plan = null;
        unit.needAt = -1;
        if (p) {
          neighbors.move(unit, p.x, p.y);
          k.x = unit.x;
          k.y = unit.y;
          k.n = 0;
        }
      }
    }
  }

  nextAim(unit, nav) {
    if (unit.straight) return unit.goal;
    if (unit.flow) return nav.flowAim(unit, unit.flow);
    const plan = unit.plan;
    if (!plan || plan.ground !== nav || !plan.p.length) return null;
    while (
      plan.i < plan.p.length - 1 &&
      (Math.hypot(plan.p[plan.i].x - unit.x, plan.p[plan.i].y - unit.y) < MARCH_MOVE.waypoint ||
        nav.clear(unit, plan.p[plan.i + 1]))
    )
      plan.i++;
    return plan.p[plan.i];
  }

  steerUnits(frame, neighbors, step, reorder) {
    const { nav, dt, column, moved, useCentre, gap } = frame;
    for (const unit of this.units) {
      unit.squeeze = false;
      if (MARCH_WHEELS.has(unit)) {
        marchWheel(unit, dt);
        unit.vel = 0;
        unit.rest = false;
        continue;
      }
      if (unit.rest || unit.dir == null) marchSettle(unit, this.owner, dt, nav);
      if (unit.gateAt) {
        if (this.time < unit.gateAt) {
          unit.rest = true;
          continue;
        }
        unit.gateAt = 0;
      }
      const goal = unit.goal,
        goalDistance = goal ? Math.hypot(goal.x - unit.x, goal.y - unit.y) : 0;
      if (!goal || goalDistance <= MARCH_MOVE.settle) {
        unit.rest = !!goal;
        continue;
      }
      if (unit.gave) {
        unit.rest = true;
        unit.vel = 0;
        continue;
      }
      if (
        unit.rest &&
        moved <= 0.001 &&
        !this.loop &&
        goalDistance < MARCH_MOVE.wake &&
        (!useCentre || Math.abs(gap) < 1e-3)
      )
        continue;
      unit.rest = false;
      if (PATHS.slide) this.recoverUnit(unit, frame, neighbors);
      const aim = this.nextAim(unit, nav);
      if (!aim) continue;
      const ax = aim.x - unit.x,
        ay = aim.y - unit.y,
        distance = Math.hypot(ax, ay);
      if (distance < 0.001) continue;
      const steering = MARCH_STEER,
        on =
          unit.straight &&
          unit.tg &&
          (this.loop
            ? this.loop.steer(unit.x, unit.y, unit.tg, steering)
            : column &&
              moved > 0.001 &&
              !(reorder && unit.held) &&
              column.steer(unit.x, unit.y, unit.tg, steering));
      const friends = neighbors.near(unit),
        heading = on ? Math.atan2(steering.y - unit.y, steering.x - unit.x) : Math.atan2(ay, ax),
        radius = marchBody(unit),
        top = step / dt,
        probe = Math.min(distance, Math.max(step, radius * 0.5));

      const kind = marchKind(unit.type);
      if (unit.hd == null) {
        unit.hd = unit.dir ?? heading;
        unit.vel = 0;
      }

      const lead = column && moved > 0.001 ? marchLead(unit, heading, friends, radius) : null;
      let direction = this.openHeading(unit, nav, friends, heading, radius, probe);
      unit.side =
        direction != null && direction !== heading
          ? Math.sign(Math.atan2(Math.sin(direction - heading), Math.cos(direction - heading)))
          : 0;
      let cap = top;
      if (direction === heading) unit.stuck = Math.max(0, (unit.stuck || 0) - dt / 2);
      else if (direction != null) unit.stuck = (unit.stuck || 0) + dt / 2;
      else {
        unit.stuck = (unit.stuck || 0) + dt;
      }
      unit.squeeze =
        unit.stuck >= (moved <= 0.001 ? MARCH_MOVE.squeeze[0] : MARCH_MOVE.jam) &&
        goalDistance > MARCH_MOVE.squeeze[2];
      if (unit.squeeze) {
        direction = heading;
        cap = top * MARCH_MOVE.squeeze[1];
      } else if (lead) cap = Math.min(cap, lead.cap);

      const offset = this.turnAndAccelerate(unit, kind, direction, heading, cap, top, distance, dt);
      if (!(unit.vel > 1e-4)) {
        unit.vel = 0;
        continue;
      }
      const stride = Math.min(unit.vel * dt, distance);
      const last = stride >= distance - 0.001 && Math.abs(offset) < 0.35;
      const target = this.walkTarget(unit, nav, aim, stride, last, distance);
      if (
        !target ||
        friends.some(
          v =>
            v !== unit &&
            direction !== heading &&
            Math.hypot(v.x - target.x, v.y - target.y) < (radius + marchBody(v)) / 2 - 0.05 &&
            Math.hypot(v.x - target.x, v.y - target.y) < Math.hypot(v.x - unit.x, v.y - unit.y)
        )
      ) {
        unit.vel *= 0.5;
        continue;
      }
      unit.dir = marchSwing(unit, unit.hd, dt, nav);
      neighbors.move(unit, target.x, target.y);
      unit.walk += stride;
      unit.stepT = (unit.stepT || 0) + dt;
      unit.walking = true;
      unit.walkT = MARCH_MOVE.stride;
    }
  }

  openHeading(unit, nav, friends, heading, radius, probe) {
    const sides = unit.side
      ? MARCH_MOVE.sidestep.filter(offset => !offset || Math.sign(offset) === unit.side)
      : MARCH_MOVE.sidestep;
    for (const offset of sides) {
      const a = heading + offset,
        p = { x: unit.x + Math.cos(a) * probe, y: unit.y + Math.sin(a) * probe };
      if (
        nav.clear(unit, p) &&
        !nav.dip(unit, p) &&
        !friends.some(
          v =>
            v !== unit &&
            Math.hypot(v.x - p.x, v.y - p.y) < (radius + marchBody(v)) / 2 &&
            Math.hypot(v.x - p.x, v.y - p.y) < Math.hypot(v.x - unit.x, v.y - unit.y) - 0.001
        )
      ) {
        return a;
      }
    }

    return null;
  }

  turnAndAccelerate(unit, kind, direction, heading, cap, top, distance, dt) {
    const delta =
        direction == null ? 0 : Math.atan2(Math.sin(direction - unit.hd), Math.cos(direction - unit.hd)),
      rate = kind.turn0 + (kind.turn - kind.turn0) * Math.min(1, unit.vel / Math.max(1e-6, top));
    unit.hd += clamp(delta, -rate * dt, rate * dt);
    const offset = Math.atan2(
        Math.sin((direction ?? heading) - unit.hd),
        Math.cos((direction ?? heading) - unit.hd)
      ),
      targetSpeed =
        direction == null
          ? 0
          : Math.min(
              cap * Math.max(0, Math.cos(offset)) ** 2,
              Math.sqrt(((2 * top) / kind.t) * 0.6 * distance)
            );
    unit.vel = clamp(targetSpeed, unit.vel - (top / kind.t) * dt * 1.6, unit.vel + (top / kind.t) * dt);

    return offset;
  }

  walkTarget(unit, nav, aim, stride, last, distance) {
    let target = last
        ? { x: aim.x, y: aim.y }
        : { x: unit.x + Math.cos(unit.hd) * stride, y: unit.y + Math.sin(unit.hd) * stride },
      wall =
        !nav.clear(unit, target) ||
        (nav.dip(unit, target) &&
          !nav.dip(unit, {
            x: unit.x + ((aim.x - unit.x) / distance) * stride,
            y: unit.y + ((aim.y - unit.y) / distance) * stride
          }));
    if (wall && PATHS.slide) unit.wt = this.time;
    if (
      wall &&
      PATHS.slide &&
      routeSlide(
        nav.grid,
        unit.x - nav.x,
        unit.y - nav.y,
        target.x - unit.x,
        target.y - unit.y,
        marchClear(unit),
        MARCH_SLIDE
      )
    ) {
      const p = { x: unit.x + MARCH_SLIDE[0], y: unit.y + MARCH_SLIDE[1] };
      if (nav.clear(unit, p) && nav.stand(p) && !nav.dip(unit, p)) {
        target = p;
        wall = false;
      }
    }

    return wall ? null : target;
  }

  separateUnits({ owner, nav, column }, neighbors) {
    const lead = marchCentrePiece(owner)
        ? marchCart(owner, column ? { x: column.cx, y: column.cy } : owner)
        : null,
      move = (unit, x, y) => {
        const p = { x, y };
        if (!nav.clear(unit, p) || !nav.stand(p) || nav.dip(unit, p)) return;
        neighbors.move(unit, x, y);
      };
    for (let pass = 0; pass < MARCH_MOVE.part; pass++)
      for (const unit of this.units) {
        const radius = marchBody(unit);
        for (const v of lead ? [...neighbors.near(unit), ...lead] : neighbors.near(unit)) {
          if (v === unit) continue;
          const dx = unit.x - v.x,
            dy = unit.y - v.y,
            dd = Math.hypot(dx, dy),
            need = (radius + (v.r ?? marchBody(v))) / 2;
          if (dd >= need) continue;
          const k = v.fixed
              ? 1
              : unit.squeeze === !!v.squeeze
                ? 0.5
                : unit.squeeze
                  ? MARCH_MOVE.squeeze[3]
                  : 1 - MARCH_MOVE.squeeze[3],
            a = dd > 1e-6 ? Math.atan2(dy, dx) : unit.id * 2.39996;
          move(unit, unit.x + Math.cos(a) * (need - dd) * k, unit.y + Math.sin(a) * (need - dd) * k);
        }
      }
    if (PATHS.slide && PATHS.clear) {
      const g = nav.grid,
        cl = routeRoom(g),
        sq = g.cs * 0.7072;
      for (const unit of this.units) {
        const r = nav.body(unit);
        if (!r || !nav.contains(unit)) continue;
        const i = routeIx(g, unit.x - nav.x, unit.y - nav.y);
        if (cl[i] - sq >= r) continue;
        const w = routeNeed(g, i, r),
          v = nav.gap(unit, w);
        if (v < w - 1e-3 && (ROUTE_GAP.nx || ROUTE_GAP.ny))
          move(unit, unit.x + ROUTE_GAP.nx * (w - v + 1e-3), unit.y + ROUTE_GAP.ny * (w - v + 1e-3));
      }
    }
  }

  // (MARCH_FOOT.trunk, its march on: no man through a tree's trunk. Once a step, after all its men's walking and parting: each
  // man's move since the last (u.lx, u.ly: where he stood) held off the trunks (trunkHold), where the ground lets him (else he
  // stands), and his place moved out of one (trunkOff). A flyer passes over them; a big one shoulders through, as past a
  // battlefield's trees)
  treeStep({ nav }, neighbors) {
    if (!MARCH_FOOT.trunk.on || !MARCH_FOOT.trunk.march || nav.fly) return;
    const M = TRUNK_MAN;
    for (const unit of this.units) {
      if (unit.dead || marchBodyOf(unit.type) >= 18) continue;
      if (unit.goal) trunkOff(unit.goal);
      M.x = unit.x;
      M.y = unit.y;
      M.id = unit.id;
      if (unit.lx != null && trunkHold(M, unit, unit.lx, unit.ly, this.time, nav)) {
        if (trunkRoom(nav, unit, M)) neighbors.move(unit, M.x, M.y);
        else neighbors.move(unit, unit.lx, unit.ly);
      }
      unit.lx = unit.x;
      unit.ly = unit.y;
    }
  }

  updatePosition({ owner, useCentre, dt, dx, dy, column, moved, jump, nav, walk }, wanted, step) {
    const F = TRAVEL_STYLES.column;
    if (useCentre) this.mid = this.middle(wanted, !!column);
    else {
      const M = [];
      for (const unit of this.units) {
        const p = wanted.get(unit.row + ':' + unit.index);
        if (p) M.push([unit.x - p.x + owner.x, unit.y - p.y + owner.y]);
      }
      const med = k => M.map(q => q[k]).sort((a, b) => a - b)[M.length >> 1];
      this.mid = M.length ? { x: med(0), y: med(1) } : null;
    }
    if (this.forming) {
      const f = this.forming,
        lx = this.mid ? this.mid.x - owner.x : 0,
        ly = this.mid ? this.mid.y - owner.y : 0;
      f.t += dt;
      let n = 0,
        k = 0,
        b = 0;
      for (const unit of this.units) {
        const p = !unit.dead && wanted.get(unit.row + ':' + unit.index);
        if (!p) continue;
        n++;
        const g = (!unit.held && unit.goal) || p;
        if (Math.hypot(unit.x - g.x - lx, unit.y - g.y - ly) <= F.place) k++;
        else if (unit.goal && !unit.straight) b++;
      }
      if (!n || k >= n * F.form || f.t >= F.most) {
        if (column && n && k < n * F.form && b > n * TRAVEL_STYLES.stuck) TravelStyle.giveUp(owner, this);
        this.forming = null;
        if (this.about) {
          this.about = false;
          this.trail.clear();
        }
      }
    }
    if (useCentre) {
      const c = this.mid,
        L = MARCH_MOVE.lead,
        lim = L[0] + (L[1] * step) / dt,
        gx = this.gx - c.x,
        gy = this.gy - c.y,
        l = Math.hypot(gx, gy);
      // (held back along its way, not drawn off it toward men who lag round a turn: it walks the way drawn (the owner, 2026-12-31),
      // unless they are far to its side, or it stands)
      if (column || (moved > 0.001 && l <= lim + MARCH_MOVE.aside)) {
        const ahead = moved > 0.001 ? (gx * dx + gy * dy) / moved - lim : 0;
        if (ahead > 0) {
          const back = Math.min(ahead, moved);
          this.gx -= (dx / moved) * back;
          this.gy -= (dy / moved) * back;
        }
      } else if (l > lim) {
        this.gx = c.x + (gx / l) * lim;
        this.gy = c.y + (gy / l) * lim;
      }
      const foot = (x, y) => {
        const p = { x, y };
        return MARCH_MOVE.footing && !walkAt(x, y) && nav.contains(p) && !nav.open(p)
          ? nav.snap(p, null)
          : null;
      };
      {
        const q = foot(this.gx, this.gy);
        if (q) {
          this.gx = q.x;
          this.gy = q.y;
        }
      }
      let px = column ? this.gx + column.ox : c.x,
        py = column ? this.gy + column.oy : c.y;
      if (column && !jump) {
        const ex = px - this.wx,
          ey = py - this.wy,
          e = Math.hypot(ex, ey),
          g = F.glide * step;
        if (e > g) {
          px = this.wx + (ex / e) * g;
          py = this.wy + (ey / e) * g;
        }
      }
      {
        const q = foot(px, py);
        if (q) {
          px = q.x;
          py = q.y;
        }
      }
      this.mid = column ? { x: px, y: py } : c;
      owner.x = this.x = this.wx = px;
      owner.y = this.y = this.wy = py;
    } else if (moved > 0.001 && moved <= walk * MARCH_MOVE.road && this.mid) {
      const gap =
        ((owner.x - this.mid.x) * dx + (owner.y - this.mid.y) * dy) / moved -
        MARCH_MOVE.leash[0] -
        (MARCH_MOVE.leash[1] * step) / dt;
      if (gap > 0) {
        const back = Math.min(gap, moved);
        owner.x -= (dx / moved) * back;
        owner.y -= (dy / moved) * back;
        this.x = owner.x;
        this.y = owner.y;
      }
    }
    this.trail.add(useCentre ? this.gx : owner.x, useCentre ? this.gy : owner.y);
  }
  // Share the guide’s route across units. Reuse the corridor while its ground and destination remain valid.
  corridor(nav,gx,gy,fx,fy,back,front,ahead){const g=nav.grid,K=this.cor,end=ahead?ahead[ahead.length-1]:null,gk=end?Math.round(end[0])+','+Math.round(end[1]):'front';
    if(K&&K.ground===nav&&K.v===g.v&&K.gk===gk)return K;
    let r=0;for(const u of this.units)if(!u.dead)r=Math.max(r,nav.body(u));
    // (made again for the same goal (new ground, the grid changed): by the old one's points still ahead of its rear, so it keeps the
    // side it took; its guide only where one stands (a march's guide walks through a house the world's ways know nothing of))
    // (ahead of it: down the way its guide goes (to the first point it makes for), not the way it faces. An army's face turns slowly:
    // one sent off sharply to a side (short of an about face) took its old way's start for a point ahead and its goal for one behind, so
    // its way made again led back, and its men stood at that end, short of a camp's entrance, 2026-12-23. None made for: as it faces)
    const a0=ahead&&ahead[0],al=a0?Math.hypot(a0[0]-gx,a0[1]-gy):0,hx=al>1e-6?(a0[0]-gx)/al:fx,hy=al>1e-6?(a0[1]-gy)/al:fy;
    const R=[gx+fx*back,gy+fy*back],m=g.cs*2,inn=p=>nav.contains({x:p[0],y:p[1]},m),along=p=>(p[0]-gx)*hx+(p[1]-gy)*hy,W=[R];
    if(K&&K.gk===gk){for(const p of K.pts)if(along(p)>back&&inn(p))W.push(p)}else if(nav.stand({x:gx,y:gy}))W.push([gx,gy]);
    {const e=W.length>1?along(W[W.length-1]):back;for(const p of ahead||[[gx+fx*front,gy+fy*front]])if(W.length<2||along(p)>e)W.push(p)}
    const pts=[R];
    for(let i=1;i<W.length;i++){const a=pts[pts.length-1];let b=W[i];const out=!inn(b);
      if(out){const c=W[i-1];let lo=0,hi=1;if(!inn(c))break;for(let k=0;k<20;k++){const f=(lo+hi)/2;if(inn([c[0]+(b[0]-c[0])*f,c[1]+(b[1]-c[1])*f]))lo=f;else hi=f}b=[c[0]+(b[0]-c[0])*lo,c[1]+(b[1]-c[1])*lo]}
      // (a point of it on ground none stands on (a house the world's ways know nothing of) carried on through, the way it goes)
      // (a leg of no length has no way to go on: it stays (else it stepped in place for ever, the game frozen); at most a grid's width)
      if(!nav.stand({x:b[0],y:b[1]})){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>1e-6){const ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,most=(g.C+g.R)*g.cs;for(let s=g.cs;s<=most;s+=g.cs){const q=[b[0]+ux*s,b[1]+uy*s];if(!inn(q))break;if(nav.stand({x:q[0],y:q[1]})){b=q;break}}}}
      for(const [x,y] of routePath(g,a[0]-nav.x,a[1]-nav.y,b[0]-nav.x,b[1]-nav.y,{need:r}))pts.push([x+nav.x,y+nav.y]);if(out)break}
    // (string-pulled across its legs, its room kept: no spur where a leg met the next)
    {const q=[pts[0]];for(let a=0;a<pts.length-1;){let k=a+1;while(k<pts.length-1&&lineBody(g,pts[a][0]-nav.x,pts[a][1]-nav.y,pts[k+1][0]-nav.x,pts[k+1][1]-nav.y,255,r))k++;q.push(pts[k]);a=k}pts.length=0;pts.push(...q)}
    return this.cor={ground:nav,v:g.v,gk,id:++MARCH_COR.n,pts,loc:pts.map(([x,y])=>[x-nav.x,y-nav.y])}}
  // Restart the stall timer when the roster, formation, heading or destination changes.
  formWatch(jump,moved,gx,gy){const f=Math.round(this.face*8),T=this.fw||(this.fw={m:0,key:this.key,f,col:this.col,turned:this.turned,re:!!this.reorder,loop:!!this.loop,done:false}),M=MARCH_MOVE;
    if(jump||T.key!==this.key||T.f!==f||T.col!==this.col||T.turned!==this.turned||T.re!==!!this.reorder||T.loop!==!!this.loop||(T.m+=moved)>M.formMove){
      T.m=0;T.key=this.key;T.f=f;T.col=this.col;T.turned=this.turned;T.re=!!this.reorder;T.loop=!!this.loop;T.done=false;for(const u of this.units){u.gave=false;u.fb=null}}
    else if(T.done){const r=marchOuter(this.owner);for(const u of this.units)if(u.gave&&Math.hypot(u.x-gx,u.y-gy)>r){u.gave=false;u.fb=null;T.done=false}}return T}
  // A queue at a crossing can stall briefly. Only abandon a slot after sustained lack of progress.
  formEnd(T,d,moved){if(this.loop||moved>.001){for(const u of this.units)u.fb=null;return}let short=0,left=0;const o=this.owner,C=MARCH_MOVE.menCentre,gx=C?this.gx:o.x,gy=C?this.gy:o.y,r=marchOuter(o);
    for(const u of this.units){if(u.dead||!u.goal||u.gave)continue;if(u.rest){u.fb=null;continue}short++;const gd=Math.hypot(u.x-u.goal.x,u.y-u.goal.y);
      if(Math.hypot(u.x-gx,u.y-gy)>r){u.fb=null;left++;continue}// (left behind: he follows on)
      if(u.fb==null||gd<u.fb-MARCH_MOVE.formGain){u.fb=gd;u.fbt=0;left++}else if((u.fbt+=d)>=MARCH_MOVE.formTry){if(this.trade(u)){left++;continue}u.gave=true;u.rest=true;u.vel=0;u.plan=null;u.flow=null;u.rescue=false;u.tight=false;u.hd=u.dir=marchStand(u,this.face,this.ground)??this.face}else left++}
    if(short&&!left&&!T.done){T.done=true;this.forming=null}}
  // (two of a group in each other's way, each short of his place: they trade places when that is less to walk, rather than give them up)
  trade(u){const far=(a,b)=>Math.hypot(a.x-b.goal.x,a.y-b.goal.y);let v=null,best=MARCH_MOVE.formGain;
    for(const w of this.units){if(w===u||w.dead||!w.goal||w.row!==u.row||w.type!==u.type)continue;const g=far(u,u)+far(w,w)-far(u,w)-far(w,u);if(g>best){best=g;v=w}}
    if(!v)return false;[u.index,v.index]=[v.index,u.index];[u.goal,v.goal]=[v.goal,u.goal];for(const w of [u,v]){w.gave=false;w.fb=null;w.plan=null;w.flow=null}return true}
  // (falling into a column, SLOTFILL off (on: refill): each group's places (by index, front to back) to its men in the order they
  // stand along the way it goes (heading: not its facing, which turns slowly), the foremost first, so none walks back through his
  // file to a place at its front)
  // (PATHS.slide: where a man stuck against a wall steps back to, PATHS.back px off the wall nearest him (route.js routeGap), when one
  // is within that of his room: open ground he may walk to straight; null: no wall near, or nowhere to step)
  backOff(u,nav){if(!nav.contains(u))return null;const r=marchClear(u);if(!(nav.gap(u,r+PATHS.back)<r+PATHS.back)||!(ROUTE_GAP.nx||ROUTE_GAP.ny))return null;
    const p={x:u.x+ROUTE_GAP.nx*PATHS.back,y:u.y+ROUTE_GAP.ny*PATHS.back};return nav.clear(u,p)&&nav.stand(p)&&!nav.dip(u,p)?p:null}
  fileIn(){const cx=Math.cos(this.heading),cy=Math.sin(this.heading),by=new Map();for(const u of this.units){if(u.dead)continue;let a=by.get(u.row);if(!a)by.set(u.row,a=[]);a.push(u)}
    for(const a of by.values()){const ix=a.map(u=>u.index).sort((p,q)=>p-q);a.sort((u,v)=>(v.x-u.x)*cx+(v.y-u.y)*cy).forEach((u,i)=>{u.index=ix[i]})}}
  /* (about face, MARCH_MOVE.about: a column turned back on its own way (dx, dy: its guide's move this moment): its file the other way
     round where it stands, its guide at its tail, now its head, going on from there at once (MarchColumn turn; its way to where it
     goes found afresh from there: router.js ROUTES). False when that would not do, so it turns as before (out of its column, round
     its middle): yours bound short of its tail (a spot by its own file), any other turned back again before it has gone its own
     length since it last did (not to and fro over a spot by its file)) */
  aboutColumn(dx,dy){const o=this.owner,col=this.colOf();if(!col)return false;col.lay(this.trail,this.gx-dx,this.gy-dy,this.heading);
    if(o===P?P.tx!=null&&col.along(P.tx,P.ty)<col.len:this.since<col.len)return false;
    col.turn(this.trail,MARCH_HOLD);o.x=this.gx=MARCH_HOLD.x;o.y=this.gy=MARCH_HOLD.y;this.face=Math.atan2(dy,dx);this.since=0;this.turnAbout();ROUTES.delete(o);return true}
  // (its order the other way round (about face), or back again; its leg counted afresh (a reorder under way goes on, to the new
  // places))
  turnAbout(){this.turned=!this.turned;this.leg=0;this.goalGround=null;if(this.reorder)this.reorder.t=0}
  // (its own order back after an about face, each group's places its chosen ones again, its men shuffling into them (reorder, in
  // the step); a group's men each the one of them nearest along its way (SLOTFILL; off: fileIn))
  reorderStart(col){this.turned=false;this.reorder={t:0};this.goalGround=null;if(SLOTFILL.on)this.fillDue=true;else if(col)this.fileIn()}
  /* (its countermarch, MARCH_MOVE.about.loop: its column (turned, halted) laid as an oval round where it stands (MarchLoop), its
     lanes gap px apart or its files' width, a caravan's margin px clear of its wagon (its bodies, MARCH_CART, and a man's), its
     pace held by its slowest turning men (marchKind); none when it, or margin px round it, is off ground a man stands on (nav:
     water, a building, a cliff): its order kept the other way round till its next halt) */
  loopStart(col,nav){const AL=MARCH_MOVE.about.loop,o=this.owner;this.targets();let h=Math.max(AL.gap/2,...col.T.map(t=>Math.abs(t.side)));
    if(marchCentrePiece(o)){const a=col.at(col.mid-1,0,{x:0,y:0}),b=col.at(col.mid+1,0,{x:0,y:0}),l=Math.hypot(b.x-a.x,b.y-a.y)||1,w=Math.max(...col.T.map(t=>marchBodyOf(t.type)))*WORLD_BATTLE.sprite/WORLD_BATTLE.scale;
      for(const c of marchCart(o,{x:col.cx,y:col.cy}))h=Math.max(h,Math.abs((c.x-col.cx)*(b.y-a.y)-(c.y-col.cy)*(b.x-a.x))/l+(c.r+w)/2+AL.margin)}
    const K=col.T.map(t=>marchKind(t.type)),L=new MarchLoop(col,h,AL.end||h,Math.min(...K.map(k=>k.turn0)),Math.min(...K.map(k=>k.turn)));if(L.fits(nav,AL.margin)){this.loop=L;this.goalGround=null}else this.loopNo=true}
  // (its loop over: done, half round, its order the chosen one (its column flipped back: colOf); stopped, its men to their places
  // as it stands, each group's by the least walking (SLOTFILL))
  loopEnd(done){this.loop=null;this.goalGround=null;if(done){this.turned=false;this.leg=0;this.colOf()}else if(SLOTFILL.on)this.fillDue=true}
  // (the box round its men's discs (marchDisc), world px about where they stand: x0, y0, x1, y1; made again when they have moved)
  box(){const b=this.bx||(this.bx=new Float32Array(4));if(this.bxT===this.time&&this.bxU===this.units&&this.bxX===this.x&&this.bxY===this.y)return b;b[0]=b[1]=Infinity;b[2]=b[3]=-Infinity;
    for(const u of this.units){if(u.dead)continue;const r=marchDisc(u);if(u.x-r<b[0])b[0]=u.x-r;if(u.y-r<b[1])b[1]=u.y-r;if(u.x+r>b[2])b[2]=u.x+r;if(u.y+r>b[3])b[3]=u.y+r}this.bxT=this.time;this.bxU=this.units;this.bxX=this.x;this.bxY=this.y;return b}
  // (menCentre: its men's middle, its fallen left out, wanted: each man's place by row:index (its targets): each man's spot less his
  // place, the places turned as the army stands now (the turn that best lays them on its men: a wheel under way they still swing
  // through neither drags it back nor flings it out), their median; no man placed, their midst; none, its owner's point. A column's
  // (col: its places laid from its head, hx, hy), unturned: where its men put its head. midSpread: px its men stand off the shape
  // of their places in all (each one's spot less his place, about their mean); after a new share (refill), fillOff (the old middle
  // less the new) added, a share of it as that spread is of what it was at the share (never more), till under 2% of it: its point
  // kept where it was, then eased to where its men stand as they walk to their new places)
  middle(wanted,col=false,hx=this.owner.x,hy=this.owner.y){const o=this.owner,out=u=>u.dead;let n=0,ax=0,ay=0,ux=0,uy=0,dd=0,dc=0,co=1,si=0;
    for(const u of this.units){if(out(u))continue;const p=wanted.get(u.row+':'+u.index);if(p){n++;ax+=p.x-hx;ay+=p.y-hy;ux+=u.x;uy+=u.y}}
    if(n>1&&!col){ax/=n;ay/=n;ux/=n;uy/=n;for(const u of this.units){const p=!out(u)&&wanted.get(u.row+':'+u.index);if(!p)continue;const X=p.x-hx-ax,Y=p.y-hy-ay,U=u.x-ux,V=u.y-uy;dd+=X*U+Y*V;dc+=X*V-Y*U}
      if(dd||dc){const a=Math.atan2(dc,dd);co=Math.cos(a);si=Math.sin(a)}}
    const M=[];for(const u of this.units){const p=!out(u)&&wanted.get(u.row+':'+u.index);if(p){const X=p.x-hx,Y=p.y-hy;M.push([u.x-(X*co-Y*si),u.y-(X*si+Y*co)])}}
    if(M.length){const med=k=>M.map(q=>q[k]).sort((a,b)=>a-b)[M.length>>1],r={x:med(0),y:med(1)};let mx=0,my=0,w=0;for(const q of M){mx+=q[0];my+=q[1]}mx/=M.length;my/=M.length;
      for(const q of M)w+=Math.hypot(q[0]-mx,q[1]-my);this.midSpread=w;const f=this.fillOff;
      if(f){f.k=Math.min(f.k,w/f.w);if(f.k<.02)this.fillOff=null;else{r.x+=f.x*f.k;r.y+=f.y*f.k}}return r}
    const live=this.units.filter(u=>!u.dead);return live.length?{x:live.reduce((s,u)=>s+u.x,0)/live.length,y:live.reduce((s,u)=>s+u.y,0)/live.length}:{x:o.x,y:o.y}}
  // (its men's middle as they stand now, between its steps (a battle's end, the game paused): its label's place, render.js
  // armyHome; worked out again only when they, its owner or its facing have moved)
  centre(){const o=this.owner,k=this.cn;if(k&&k.t===this.time&&k.x===o.x&&k.y===o.y&&k.f===this.face&&k.u===this.units&&k.d===this.units.filter(u=>u.dead).length)return k.c;
    const rows=this.rows||marchRows(o);if(!this.rows)this.rows=rows;const T=this.targets(),col=this.colOf();
    const c=col?{x:col.cx,y:col.cy}:this.middle(new Map(T.map(p=>[p.row+':'+p.index,p])));// (a column's point: its middle along its way)
    this.cn={t:this.time,x:o.x,y:o.y,f:this.face,u:this.units,d:this.units.filter(u=>u.dead).length,c};return c}
  // (a group's men; SLOTFILL: in the order of their places, so a world battle sets each where his place's man stood: worldbattle.js place)
  forGroup(id){const a=this.units.filter(u=>u.row===id);return SLOTFILL.on?a.sort((p,q)=>p.index-q.index):a}
  // (after a battle on the map, its middle where its survivors stand: by its leader's place, else their midst; yours by your
  // hero's, worldbattle.js. Its outline made afresh round its survivors; menCentre: its next step puts it at its men's middle, its
  // label there meanwhile (render.js armyHome, MarchArmy#centre)
  settle(){
    const o=this.owner,live=this.units.filter(u=>!u.dead);if(this.ring)this.ring.leap=true;if(o===P||!live.length)return;const L=live.find(u=>u.row==='leader');
    const q=L?this.middleOf('leader',L):{x:live.reduce((n,u)=>n+u.x,0)/live.length,y:live.reduce((n,u)=>n+u.y,0)/live.length};o.x=this.x=q.x;o.y=this.y=q.y;
  }
  // Hit-test the individual figures before falling back to the formation outline.
  hit(x,y,tol=0){const o=this.owner,bed=GateFile.bedded(o),b=this.box(),M=MARCH_PICK,R=this.hr||(this.hr={kind:'',d:0});let f=Infinity;
    if(x>=b[0]-M.side-tol&&x<=b[2]+M.side+tol&&y>=b[1]-M.up-tol&&y<=b[3]+tol)for(const u of this.units){if(u.dead||bed?.has(u.id))continue;const F=this.figure(u),fl=Math.cos(u.dir??this.face)<0,
      x0=u.x+(fl?-F[2]:F[0])-tol,x1=u.x+(fl?-F[0]:F[2])+tol,y0=u.y+F[1]-tol,y1=u.y+F[3]+tol;
      if(x>=x0&&x<x1&&y>=y0&&y<y1){const v=Math.max(Math.abs(2*x-x0-x1)/(x1-x0),Math.abs(2*y-y0-y1)/(y1-y0));if(v<f){f=v;R.unit=u}}}
    if(f<Infinity){R.kind='figure';R.d=f;return R}
    const L=MARCH_RING.on&&this.ring,dx=x-o.x,dy=y-o.y;if(!L||!(L.inside(dx,dy)||tol>0&&this.nearOutline(L,dx,dy,tol)))return null;
    R.kind='outline';R.unit=null;R.d=this.near(x,y);return R}
  // (inside outline L within tol px of dx, dy about the middle: tried half and all the way out, eight ways)
  nearOutline(L,dx,dy,tol){for(let k=0;k<16;k++){const r=k<8?tol/2:tol,a=k*Math.PI/4;if(L.inside(dx+r*Math.cos(a),dy+r*Math.sin(a)))return true}return false}
  // (a man's figure as drawn (drawMarcher), standing, facing east: its drawn pixels' box about his feet, world px x0, y0, x1, y1;
  // worked out once for his kind)
  figure(u){const c=MARCH_FIGS.get(u);if(c&&c.t===u.type)return c.b;const s=marchSprite(u,this.owner,0),q=opaqueBox(s),k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,h=-Math.floor(s.width/2),y=2-s.height,
    b=[k*(h+q[0]),k*(y+q[1]),k*(h+q[2]+1),k*(y+q[3]+1)];MARCH_FIGS.set(u,{t:u.type,b});return b}
  // (px from world x, y to its nearest man's disc (marchDisc), a caravan's wagon, ox and drover among them; 0 on one)
  near(x,y){const o=this.owner;let v=Infinity;for(const u of this.units){if(u.dead)continue;const d=Math.hypot(u.x-x,u.y-y)-marchDisc(u);if(d<v)v=d}
    if(marchCentrePiece(o)){const s=o.dir<0?-1:1;for(const c of MARCH_CART){const d=Math.hypot(o.x+s*c[0]-x,o.y-y)-c[1]/2;if(d<v)v=d}}return Math.max(0,v)}
  // (the box round its men's figures as drawn, world px x0, y0, x1, y1: the pointer's brackets round it, worldui.js wuiBox; made
  // again when they have moved)
  // (where a man of it is drawn, game px: his x across his figure's middle, his foot up by its ground's lift (worldterrain.js liftY),
  // his figure's middle and top (figure): what is drawn on him after the scene, centred on him as he stands, gfx/blessing.js)
  body(u){const F=this.figure(u),fl=Math.cos(u.dir??this.face)<0,mx=(F[0]+F[2])/2,f=liftY(u.x,u.y)-(MARCH_UP.get(u)||0);return{x:u.x+(fl?-mx:mx),foot:f,mid:f+(F[1]+F[3])/2,top:f+F[1]}}
  figBox(){const b=this.fbx||(this.fbx=[0,0,0,0]);if(this.fbT===this.time&&this.fbU===this.units&&this.fbX===this.x&&this.fbY===this.y)return b;b[0]=b[1]=Infinity;b[2]=b[3]=-Infinity;
    for(const u of this.units){if(u.dead)continue;const F=this.figure(u),fl=Math.cos(u.dir??this.face)<0,x0=u.x+(fl?-F[2]:F[0]),x1=u.x+(fl?-F[0]:F[2]);
      if(x0<b[0])b[0]=x0;if(x1>b[2])b[2]=x1;if(u.y+F[1]<b[1])b[1]=u.y+F[1];if(u.y+F[3]>b[3])b[3]=u.y+F[3]}this.fbT=this.time;this.fbU=this.units;this.fbX=this.x;this.fbY=this.y;return b}
}
/* picking an army on the map by its men (world.js pickAt, MarchArmy hit): tap: CSS px of slack a finger's tap gets, round each
   figure and the outline; side, up: px beside and over its men's feet their figures may reach (its box's quick look first) */
const MARCH_PICK={tap:8,side:40,up:64};
// (the place a man falling into a column holds meanwhile (MarchArmy step): one, written afresh for each)
const MARCH_HOLD={x:0,y:0,type:null},MARCH_STEER={x:0,y:0};
// (MarchArmy refill's buffers: a group's men, its places' indices, the place of each index, each man's place now)
const MARCH_FILL={men:[],ix:[],of:[],cur:[]};
const MARCH_FIGS=new WeakMap();
// (an army picked by its men: marched man by man now (world battles on, a man of it standing, not left behind by a leap; yours not
// in camp or a holding); null: by its old circle)
function marchPicked(o){const a=WORLD_BATTLE.on&&MARCH_ARMIES.get(o);return a&&a.units.some(u=>!u.dead)&&Math.hypot(o.x-a.x,o.y-a.y)<=MARCH_MOVE.teleport&&!(o===P&&(P.stay||P.camp||heroStill()))?a:null}
onWorld(()=>{MARCH_ARMIES=new WeakMap()});
// (every army that marches man by man, near you: yours, the parties, the caravans, the beasts)
const marchOwners=()=>[P,...W.parties,...W.caravans,...W.monsters.map(asMonster),...W.refugees.map(asRefugees)];// (refugees marched as an army: refugees.js)
// (menCentre: before anything moves (the brains, your march), each army marched last moment gives its owner its guide back to move;
// one moved since by other than its march (Kit.goTo, a gate between moments): a jump, re-placed at its next step)
Systems.add({name:'march guides',order:{frame:48},frame:()=>{
  if(!WORLD_BATTLE.on||!MARCH_MOVE.menCentre)return;
  for(const o of marchOwners()){const a=MARCH_ARMIES.get(o);if(!a||a.idle||a.lent||fightHolds(o))continue;if(o.x===a.wx&&o.y===a.wy&&a.x===a.wx&&a.y===a.wy){o.x=a.x=a.gx;o.y=a.y=a.gy;a.lent=true}else if(o.x!==a.x||o.y!==a.y)a.jumped=true}
}});
Systems.add({name:'march formations',order:{frame:145},frame:d=>{
  if(!WORLD_BATTLE.on)return;const range=vis()+MARCH_MOVE.active;
  for(const o of marchOwners()){if(fightHolds(o))continue;if(o===P?(P.stay||P.camp||heroStill()):o.dead||o.gone||o.inside||o.fight||Math.hypot(o.x-P.x,o.y-P.y)>range){const a=MARCH_ARMIES.get(o);if(a)a.idle=true;continue}MarchArmy.of(o).step(d)}
}});
