'use strict';
// A building's door on the map (world/lotdoors.js LotDoors, data/holdings.js LOT_DOOR; the owner, 2026-12-23: "the building enter or
// where character interact should be more natural like if want to access building it should point the the door"): every built
// building has a place before its door your hero can stand at (on land, off every footing, on its front where there is room); a
// house, an estate and a badge are walked to there and met there alone, not at the wall your army first touches; LOT_DOOR.on off:
// met as before. A cave, a ruin, a camp, an outpost the same, at its own entrance (LotDoors site).
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,L=t.LotDoors,D=t.LOT_DOOR,H=t.HoldSpots,TILE=t.TILE;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GATES.on=false;
 const built=h=>(h.lots||[]).filter(l=>l.st==='built'&&!['field','pasture','nook'].includes(l.k));
 const hero=()=>{const a=t.marchLive(P),u=a&&a.units.find(u=>u.type==='hero'&&!u.dead);return u?{x:u.x+P.x-a.x,y:u.y+P.y-a.y}:P};
 const inFoot=(x,y)=>t.marchFootings(x-1,y-1,x+1,y+1).some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);
 // ======== every built building: a door to stand at
 {let n=0,none=[],wet=[],wall=[],far=[],front=0,model=0;
  for(const h of t.TOWNS)for(const l of built(h)){n++;const d=L.at(h,l),tag=h.name+' '+l.k;if(!d){none.push(tag);continue}
   if(!L.land(d.x,d.y))wet.push(tag);if(inFoot(d.x,d.y))wall.push(tag);
   const b=t.lotBox(l),out=Math.max(b.x0-d.x,d.x-b.x1,b.y0-d.y,d.y-b.y1);if(out>2*D.out+1)far.push(tag+' '+out.toFixed(0));
   const w=L.ways(l)[0];if(w[0]===d.nx&&w[1]===d.ny)front++;if(d.model)model++}
  ok(n>20&&!none.length,'each of the '+n+' built buildings has a door to stand at'+(none.length?' (none: '+none.slice(0,6)+')':''));
  ok(!wet.length,'on land'+(wet.length?' (not: '+wet.slice(0,6)+')':''));
  ok(!wall.length,'off every footing'+(wall.length?' (in one: '+wall.slice(0,6)+')':''));
  ok(!far.length,'at its own lot'+(far.length?' (px out: '+far.slice(0,6)+')':''));
  ok(front>=n*.8,'on its front, the rest at a side (a wall or a strait lane before it): '+front+' of '+n);ok(model>=n*.6,'read off its model\'s own door: '+model+' of '+n)}
 // ======== a holding's centre with a gate: its great door at its front's middle, never a cellar's arch or a wing's side door
 {const C=t.TOWNS.map(h=>[h,t.lotCentre(h)]).filter(([h,l])=>l&&l.st==='built').map(([h,l])=>[h,l,t.lotModel(h,l,1)]).filter(([,,m])=>m.gateX!=null&&m.px),mid=l=>t.lotMid(l).x;
  const has=C.filter(([h,l,m])=>{const off=t.modelOffset(m);return m.px.F.some(f=>!f.ghost&&f.cls==='wall'&&f.eu&&f.O&&f.n&&f.n[1]>D.face&&(f.dec||[]).some(d=>d.main!==false&&!(f.gable&&!d.onGable)&&D.kinds.test(d.kind)&&Math.abs(f.O[0]+f.eu[0]*(d.u0+d.w/2-(f.uo||0))/f.su+off[0]-m.gateX)<=D.mid))}),off=has.filter(([h,l])=>Math.abs(L.at(h,l).x-mid(l))>D.mid+1);
  ok(has.length>0&&!off.length,'a centre with a gate is entered at it ('+has.length+' of '+C.length+' have one)'+(off.length?' (not: '+off.map(([h,l])=>h.name+' '+Math.round(L.at(h,l).x-mid(l)))+')':''))}
 // ======== a building whose door looks north: before its north wall, wherever its lot's point is
 const town=t.TOWNS.filter(h=>h.kind==='town'&&!t.foeAt(h)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
 ok(!!town,'a town to visit ('+(town&&town.name)+')');if(!town)return;
 {const N=[];
  // (a stable's yard, lots.js STABLE_YARD: its door is its barn's, at the back of its plot behind its riding field: the barn's own middle)
  const Y3=t.StableYard3D,barn=l=>l.type===t.STABLE_YARD.type&&Y3.fits(l)&&Y3.spot(l,(Y3.barn.x0+Y3.barn.x1)/2,(Y3.barn.y0+Y3.barn.y1)/2).y;
  const mid=(h,l)=>{let y0=Infinity,y1=-Infinity;for(const b of t.lotFooting(h,l)){y0=Math.min(y0,b.y);y1=Math.max(y1,b.y+b.h)}return barn(l)||(y0+y1)/2};
  for(const h of t.TOWNS)for(const l of built(h))if((l.yaw|0)===4&&l.k!=='centre'){const d=L.at(h,l);if(d&&d.ny===-1)N.push(d.y<mid(h,l))}
  ok(N.length>0&&N.every(v=>v),'a door that looks north ('+N.length+' of them): north of its building\'s middle, not at its south where it used to be met ('+N.filter(v=>!v).length+' not)')}
 // ======== what is walked to: a house's, an estate's and a badge's door, its lot's
 const spots=H.list(town),bd=spots.find(o=>{const l=H.lotOf(town,o.k),d=l&&L.at(town,l);return d&&d.model&&o.picks().entry}),lot=bd&&H.lotOf(town,bd.k);
 ok(spots.length&&spots.every(o=>{const l=H.lotOf(town,o.k);return !l||o.entry()===L.at(town,l)}),'each badge\'s door: its building\'s ('+spots.length+' badges)');
 {const l=built(town).find(l=>l.k==='house'),h=l&&t.housePick(town,l);ok(h&&h.entry()===L.at(town,l)&&h.entry(),'a house\'s door: its lot\'s')}
 {const k=Object.keys(t.bldSpots(town)).find(k=>{const l=t.lotAt(town,k);return l&&l.st==='built'}),e=k&&t.estatePick(town,k);if(e)ok(e.entry()===L.at(town,t.lotAt(town,k)),'an estate\'s door: its lot\'s ('+k+')');else info('no built estate at '+town.name)}
 ok(t.pickAt(town.x,town.y)!==undefined&&!(town.entry&&town.entry()),'the holding itself has none: met at its centre or its gate as ever');
 ok(!!bd,'a badge over a building with a door of its own ('+(bd&&bd.k)+')');if(!bd)return;
 // ======== met at the door alone
 const o=bd.picks(),d=o.entry(),stand=(x,y)=>{Kit.goTo(x,y);const a=t.MARCH_ARMIES.get(P);if(a)a.relocate(x,y);L.going.d=null},met=()=>Math.hypot(o.x-P.x,o.y-P.y)<=t.chaseReach(o);// (met: as a tap on it and the walk to it ask, march.js chaseReach)
 const b=t.lotBox(lot),back={x:(b.x0+b.x1)/2-d.nx*((b.x1-b.x0)/2+4),y:(b.y0+b.y1)/2-d.ny*((b.y1-b.y0)/2+4)};
 {const q=t.marchMeetAt(o);ok(Math.abs(q.x-d.x)<.01&&Math.abs(q.y-d.y)<.01,'a tap on it walks you to its door')}
 stand(back.x,back.y);ok(!met(),'your hero hard by its back wall: not at it yet');
 // (the door's rule is the walk's alone: its reach for all else is as it was, whatever the walk to it last asked)
 {const r=t.worldBattleReach(o);D.on=false;let old;try{old=t.worldBattleReach(o)}finally{D.on=true}ok(r===old&&L.going.d===d,'its reach for all else is as before, and asks nothing of the walk ('+Math.round(r)+' px)')}
 D.on=false;try{const q=t.marchMeetAt(o);ok(o.entry()===null&&L.at(town,lot)===null&&Math.abs(q.x-o.x)<.01&&Math.abs(q.y-o.y)<.01,'LOT_DOOR.on off: no door, walked to and met at its point as before')}finally{D.on=true}
 ok(o.entry()===d,'on again: the same door, kept')
 stand(d.x,d.y);ok(met(),'at its door: met');
 stand(d.x+d.ny*(D.reach+2),d.y+d.nx*(D.reach+2));ok(!met(),'a few px off it: not yet');
 // ======== with a band: the first of your men at its door opens it, your army's middle further off
 {const live=window.marchLive,far={x:d.x+d.nx*40,y:d.y+d.ny*40},men=at=>({x:far.x,y:far.y,units:[{type:'hero',x:far.x+d.nx*30,y:far.y+d.ny*30},{type:'militia',x:at.x,y:at.y},{type:'militia',x:d.x,y:d.y,dead:true}]});
  try{stand(far.x,far.y);let a=men({x:d.x+d.nx*2,y:d.y+d.ny*2});window.marchLive=()=>a;ok(Math.abs(L.near(d)-2)<.01&&L.gap(d)===0,'with a band, one of your men at its door: at it, your point '+Math.hypot(P.x-d.x,P.y-d.y).toFixed(0)+' px off');
   a=men({x:far.x-d.nx*10,y:far.y-d.ny*10});L.going.d=null;ok(Math.abs(L.near(d)-30)<.01&&L.gap(d)>0,'none of them there (a fallen man does not count): px yet to go')}finally{window.marchLive=live;L.going.d=null}}
 // ======== as near as the ground lets him: standing still within LOT_DOOR.near of it; further off, no way to it: met as one with no door
 {const T0=t.Time.t,tick=n=>{let m;for(let i=0;i<n;i++){t.Time.t+=D.wait/4;m=met()}return m};try{
   stand(d.x+d.nx*(D.near-1),d.y+d.ny*(D.near-1));ok(!met()&&!tick(2),'stopped short of it: not at once');ok(tick(3),'still there after '+D.wait+' s: as near as he gets, met');
   stand(d.x+d.nx*(D.near-1),d.y+d.ny*(D.near-1));met();t.Time.t+=D.wait*4;ok(!met(),'asked again after a while: a new walk, not at once');
   stand(d.x+d.nx*(D.near-1),d.y+d.ny*(D.near-1));let m=false;for(let i=0;i<8;i++){t.Time.t+=D.wait/4;stand(P.x+d.ny*D.gain*(i%2?-2:2),P.y+d.nx*D.gain*(i%2?-2:2));L.going.d=d;m=m||met()}ok(!m,'while he still moves: not yet');
   // (walking round it at one distance from its door, your point at the door already: he moves, so he is waited for)
   {const live=window.marchLive,R=D.near+20,a={x:d.x,y:d.y,units:[{type:'hero',x:d.x+R,y:d.y}]};try{stand(d.x,d.y);window.marchLive=()=>a;L.going.d=null;let g=L.gap(d),m=true;
     for(let i=1;i<=8;i++){t.Time.t+=D.wait/4;const an=i*2*D.gain/R;a.units[0].x=d.x+Math.cos(an)*R;a.units[0].y=d.y+Math.sin(an)*R;g=L.gap(d);m=m&&g>0}
     ok(m&&Math.abs(L.near(d)-R)<.01,'your hero walking round it '+R+' px from its door, your point at the door: waited for, not taken to stand ('+(g==null?'no way':Math.round(g)+' px to go')+')');
     // (stopped a moment on his way (a boulder by a wall, .9 s to turn): still walking, he is waited for; at rest, or after stuck s, no way)
    for(let i=0;i<8;i++){t.Time.t+=D.wait/4;g=L.gap(d)}ok(g>0,'standing there '+2*D.wait+' s, still on his way (not at rest): waited for');
    a.units[0].rest=true;g=L.gap(d);ok(g===null,'and at rest there (at his place, or given it up): no way to its door');
    a.units[0].rest=false;g=L.gap(d);const n=Math.ceil(D.stuck/(D.wait/4));for(let i=0;i<n;i++){t.Time.t+=D.wait/4;g=L.gap(d)}ok(g===null,'still on his way but stood '+D.stuck+' s: no way to its door')}finally{window.marchLive=live;L.going.d=null}}
   stand(d.x+d.nx*(D.near+3),d.y+d.ny*(D.near+3));ok(L.gap(d)>0,'further off than '+D.near+' px, walking: px yet to go');tick(4);ok(L.gap(d)===null,'standing still there: no way to its door (met as before, where your army reaches it)');
   stand(back.x,back.y);met();t.Time.t+=D.wait/4;const was=met();tick(4);D.on=false;let old;try{old=met()}finally{D.on=true}ok(!was&&met()===old,'at its back wall with no way round: as with no door ('+(old?'met there':'not met')+')')}finally{t.Time.t=T0}}
 // ======== walked: from behind it, round to its front, the place opened with your hero at its door
 {const speed=t.CHEAT.speed;try{t.CHEAT.speed=1;stand(back.x-d.nx*24,back.y-d.ny*24);G.paused=false;G.mode='world';t.approach(o);
   ok(G.chase===o&&Math.abs(P.tx-d.x)<.01&&Math.abs(P.ty-d.y)<.01,'tapped from behind it: you make for its door');
   let n=0,bad=0;while(n++<4000&&G.mode==='world'&&G.chase===o){t.updateWorld(1/30);const h=hero();if(inFoot(h.x,h.y))bad++}
   const g=L.near(d);ok(G.mode!=='world'&&g<=D.near+.01,'walked round to it: its place opened with your hero '+g.toFixed(1)+' px from its door ('+n+' steps, '+G.mode+')');
   ok(!bad,'never inside a wall on the way'+(bad?' ('+bad+' steps)':''))}finally{t.CHEAT.speed=speed;t.hidePanel();G.mode='world';G.modal=false;G.town=null;G.chase=null}}
 // ======== a ruin has none
 {const l=built(town).find(l=>l.k==='house'),st=l.st;try{l.st='ruined';ok(L.at(town,l)===null,'a ruin: no door')}finally{l.st=st}}
 // ======== caves, ruins and camps: entered at their own entrance (LotDoors site; the owner, 2026-12-23: "Do the same for caves,
 // ruins and camps"): a place to stand on land, off every footing, hard by its own door; the same one each time it is asked
 {const S=(t.W.sites||[]).filter(s=>s.type!=='rest'&&!(s instanceof t.Encampment)),seen=new Map();for(const s of t.W.sites||[]){seen.set(s,s.seen);s.seen=true}
  try{const none=[],wet=[],wall=[],far=[],kinds=new Set();let own=0;
   for(const s of S){const e=s.entry(),d=s.door(),tag=s.constructor.name+' '+s.name;kinds.add(s.constructor.name);if(!e){none.push(tag);continue}if(e.own)own++;
    if(!L.land(e.x,e.y))wet.push(tag);if(inFoot(e.x,e.y))wall.push(tag);const m=Math.hypot(e.x-d.x,e.y-d.y);if(m>3*D.out)far.push(tag+' '+m.toFixed(0))}
   ok(S.length>10&&none.length<=S.length*.05,'each cave, ruin, crypt, shrine, lair and outpost has a place to stand at its entrance ('+S.length+' of '+[...kinds].join(', ')+'; '+own+' at its own door'+(none.length?'; none: '+none.slice(0,6):'')+')');
   ok(!wet.length,'on land'+(wet.length?' (not: '+wet.slice(0,6)+')':''));ok(!wall.length,'off every footing'+(wall.length?' (in one: '+wall.slice(0,6)+')':''));
   ok(!far.length,'hard by its own door'+(far.length?' (px off: '+far.slice(0,6)+')':''));
   const s=S.filter(s=>s.entry()&&!s.cleared).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0],e=s&&s.entry();ok(!!s,'a site to visit ('+(s&&s.name)+')');
   if(s){const stand=(x,y)=>{Kit.goTo(x,y);const a=t.MARCH_ARMIES.get(P);if(a)a.relocate(x,y);L.going.d=null},met=()=>Math.hypot(s.x-P.x,s.y-P.y)<=t.chaseReach(s);
    ok(s.entry()===e,'asked again: the same place (a man standing still by it is told from one walking)');
    {const q=t.marchMeetAt(s);ok(Math.abs(q.x-e.x)<.01&&Math.abs(q.y-e.y)<.01,'a tap on it walks you to its entrance')}
    stand(e.x,e.y);ok(met(),'at its entrance: met');stand(e.x-e.nx*30,e.y-e.ny*30);ok(!met(),'behind it, 30 px from its entrance: not at once');
    {const r=t.worldBattleReach(s);D.sites=false;let old;try{old=t.worldBattleReach(s)}finally{D.sites=true}ok(r===old&&L.going.d===e,'its reach for all else (the site you left, forgotten as you go) is as before ('+Math.round(r)+' px)')}
    {const T0=t.Time.t;try{let m=false;for(let i=0;i<6;i++){t.Time.t+=D.wait/4;m=met()}D.sites=false;let old;try{old=met()}finally{D.sites=true}ok(m===old,'standing still there, no nearer: as before, where your army reaches its picture ('+(old?'met':'not met')+')')}finally{t.Time.t=T0}}
    D.sites=false;try{const q=t.marchMeetAt(s);ok(s.entry()===null&&Math.abs(q.x-s.x)<.01&&Math.abs(q.y-s.y)<.01,'LOT_DOOR.sites off: no entrance, walked to its point as before')}finally{D.sites=true}}
   {const c=(t.W.sites||[]).find(s=>s instanceof t.Encampment);if(c)ok(c.entry()===null,'a travellers\' camp has none: met at its ground\'s edge, its services on their badges');else info('no travellers\' camp in this world')}
  }finally{for(const [s,v] of seen)s.seen=v;L.going.d=null}}
 // (a site's entrance is kept beside it, not on it: its fields go into the save and to the painters' workers, and a picture
 // cannot be sent to one: the plan's next change failed after you had walked to any site, 2026-12-26)
 {const L=(t.W.sites||[]).filter(s=>s.entry),n=L.filter(s=>s.entry()).length,own=L.filter(s=>Object.keys(s).some(k=>k.startsWith('_dr'))).length;let sent=true;
  try{structuredClone(t.saveRecord().world.sites)}catch(e){sent=false}
  ok(n>20&&!own&&sent,'with '+n+' sites\' entrances worked out, the save\'s sites can still be sent to a painter\'s worker (nothing kept on a site: '+own+')')}
 // ======== the nearest room before a door (the owner, 2026-12-28: "Ok check and fix"): at the door with a cart in its square, past
 // a yard walled all round; and a holding's centre solid on each part's own outline (march.js holdFill, holdCourts)
 {const land=L.land;L.land=()=>true;try{const hall={x:0,y:0,w:100,h:20},cart={x:40,y:38,w:20,h:8},b={x0:-10,y0:-10,x1:110,y1:70},p={x:50,y:20},w=[0,1];
   const a=L.stand(p,w,b,[hall,cart]);ok(a&&a.x===50&&a.y===20+D.out,'a hall with a cart '+(cart.y-20)+' px before its door: you stand at the door, '+(a&&a.y-20)+' px out, not beyond the cart');
   const yard=[{x:20,y:20,w:4,h:30},{x:76,y:20,w:4,h:30},{x:20,y:46,w:60,h:4}],c=L.stand(p,w,b,[hall,cart,...yard]);ok(c&&c.y>50,'the same in a yard walled all round, no way out of it: past its wall ('+(c&&c.y-20)+' px out), as before');
   const near=L.stand(p,w,b,[hall,{x:40,y:20+D.fit-2,w:20,h:8}]);ok(near&&near.y>20+D.fit,'a stall '+(D.fit-2)+' px before the door, less than a man\'s room (LOT_DOOR.fit '+D.fit+'): past it');
   // (on the march's own ground, world/lotdoors.js DoorGround: two posts before the door leave a slit the march shuts, so no man or horse is sent there)
   const posts=[{x:44,y:26,w:2,h:4},{x:54,y:26,w:2,h:4}],R2=[hall,...posts],s2=L.stand(p,w,b,R2),G2=new t.DoorGround(b,R2);
   ok(s2&&s2.x===50&&s2.y===32&&G2.walksOut(s2.x,s2.y)&&!G2.walksOut(50,28),'two posts 8 px apart before the door, room for a man\'s body but a slit the march shuts: you stand past it on ground the march stands on, '+(s2&&s2.y-20)+' px out')}finally{L.land=land}
  const N=60,r=Math.round(t.HOLD_FOOT.way/2),U=()=>{const M=new Uint8Array(N*N),box=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)M[y*N+x]=1};box(10,10,50,20);box(10,20,20,40);box(40,20,50,40);return M};
  const at=(M,x,y)=>M[y*N+x],open=U();t.holdCourts(open,N,r,null);ok(!at(open,30,30)&&!at(open,30,39)&&at(open,15,30)&&!at(open,5,30),'a centre of a hall and two wings: its forecourt 20 px wide is walked, its wings solid, the ground beside it free');
  const shut=U();for(let x=20;x<40;x++)shut[38*N+x]=1;t.holdCourts(shut,N,r,null);ok(at(shut,30,30),'a court walled all round is solid');
  const slit=U();for(let y=20;y<40;y++)for(let x=20;x<27;x++)slit[y*N+x]=1;for(let y=20;y<40;y++)for(let x=33;x<40;x++)slit[y*N+x]=1;t.holdCourts(slit,N,r,null);ok(at(slit,30,25),'a slit 6 px wide between two towers (under HOLD_FOOT.way '+t.HOLD_FOOT.way+'): solid');
  const gated=U();t.holdCourts(gated,N,r,[20,39,40]);ok(at(gated,30,30),'its gate across the forecourt\'s mouth: the court behind it solid (the gate is carved after)')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
