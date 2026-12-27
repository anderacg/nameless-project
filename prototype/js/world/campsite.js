'use strict';
/* ---------- a camp's tents (the owner, 2026-11-14: "the tent should not on the road when auto camp", "making the camp require some
   animations for preparations", "making the camp will require larger area and more tents based on army size") ----------
   A camp of n men pitches a tent for every CAMP_SITE.men of them (one at least, most at most) round its fire, ring after ring
   (ring px out, squash of it down the screen, the tents space px apart round it; a tent's ground tent px: half across, up from its
   feet: a tent a man can stand in, at the figures' 5 px a metre; the owner, 2026-11-14, "space more": room to walk between
   them), each where the ground lets it stand (tentOk: no
   road or track, nor within road of its band as drawn (roadband.js), water (a wood's clearing will do: no tree on it),
   peak or ford under it, no lot or field, nothing the map's art keeps clear (worldart.js plan.clear: the roads' bands, the gates),
   nothing standing on it, none in a holding's heart). By a holding it looks for its ground nearest the gate (spotNear: where need
   of its tents stand, and you can walk to it). Pitched (CampSite.pitch(key)): the banner first, then a tent every gap s, its two
   poles raised over pole s, its cloth hauled up over rise s; the fire lit when the last stands, smoke before it. Its men stand by
   while it goes up (yours: render.js drawWorld, pitching). Drawn only, on the real clock: a camp whose pitching was not seen (one
   loaded, one come upon) stands pitched; one not drawn for forget s is struck.
   A makeshift camp (the owner, 2026-11-15: "The player camp seems too big for the first level, make it like makeshift camp. Same
   goes for poor group of people"; makeshift): yours while you are under its level or lead fewer than its men (CampSite.humble), and
   a poor group's (data/encampments.js poor): a few lean-tos and pup tents of drab cloth (styles, cloth, trim), a tent for every per
   of them (most at most) in a tighter ring (ring, space; yours only: a group's ground was found for its own), bedrolls by the fire
   (rolls at most, a roll for every three), no pavilion. Yours stays so until it is upgraded (the owner, 2026-12-03: "make players
   tents stay the same until upgrades"; CampSite.upgrade): the first time you make camp of its level and with its men your band
   pitches an army's tents, and so for good (BAND.grade); a camp keeps the tents it was pitched with (P.camp.men) till you camp again.
   Your own camp goes up on the game clock (supply.js pitchCamp: the longer the more tents) and is packed so (breakCamp): your men
   walk from where they stand to the tents, last pitched first, and strike them in turn, as many at it as are about (folk.most at
   most; by night the watch and the men out of their tents), then gather at the fire, put out (pack: strike, the share of the
   packing spent on the tents, the rest gathering; walk, the share of a tent's turn spent walking to it).
   Your camp's people (the owner, 2026-11-28: "recheck the player camps sprites whether one man vs many people in army sprite make
   sense"; folk): once its fire burns, you by it and one of yours for every per men (most at most) about the camp, the marchers
   they are, standing: the first seats round the fire (seat px out), the rest by their tents' doors (door: px aside, px down from a
   tent's feet), on foot, their mounts at the camp's edge (world/picket.js); by night only the watch is up (one in watch), the rest in
   their tents. Alone, you alone by your fire. An army camped by a gate (gatefile.js camps) has its own about it so. None while a
   fight has them (CampWake), nor you while you stay in a holding (stay.js).
   Its ground is cleared (the owner: "please avoid placing camp fire above small streams (overlap), please audit these
   kind of misplacement"; a bush stood in the fire at Brookford, 2026-12-27): what grows (a tree, a bush, a stump, ferns and flowers)
   under its fire and the seats round it (bare: px each way) or under a tent is not drawn while its tents are laid out
   (CampSite.cleared), and there again once it is struck ---------- */
const CAMP_SITE={men:8,most:14,ring:36,squash:.7,space:34,tent:[9,16],bare:[15,11],road:.25,gap:.4,pole:.3,rise:.55,fire:.5,forget:3,spot:{r:30,step:8,near:24,need:.7},folk:{on:true,per:6,most:10,seats:4,seat:11,door:[6,4],watch:3},pack:{strike:.85,walk:.35},
  makeshift:{level:4,men:16,per:5,most:4,rings:2,ring:22,space:24,styles:['leanto','pup','leanto'],cloth:['#8a7a5c','#9a8a6a','#7a6c54'],trim:['#5a4a3a','#6a5440'],rolls:4,roll:['#6a5a44','#7a6248','#5a5040']}};
class CampSite{
  // Your dismantling uses the saved game-clock progress, lowering these same tents in reverse setup order.
  static t0=new Map();static seen=new Map();static lay=new Map();static spots=new Map();static men=new Map();static walk=new Map();static rev=0;
  // (its pitching begins now, unless it has begun)
  static pitch(key){if(!this.t0.has(key))this.t0.set(key,performance.now()/1000)}
  static strike(key){Picket.lay.delete(key);this.t0.delete(key);if(this.lay.delete(key))this.rev++;this.spots.delete(key);this.seen.delete(key);this.men.delete(key);this.walk.delete(key);CampGuard.lay.delete(key)}
  static tents(n,per=CAMP_SITE.men,most=CAMP_SITE.most){return clamp(Math.ceil((n||1)/per),1,most)}
  // (its pitching's length, s; whether it goes up still)
  static span(k){const X=CAMP_SITE;return (k-1)*X.gap+X.pole+X.rise+X.fire}
  static pitching(key,n){if(key==='you'&&P.camp&&!P.stay)return campPitchLeft()>0;const t=this.t0.get(key);return t!=null&&performance.now()/1000-t<this.span(this.tents(n))}
  // (ground a fire may burn on, at (x, y): no stream under its pit)
  static fireOk(x,y){const [l,u,r,d]=STREAM_KEEP.fire;return !WorldGround.stream(x-l,y-u,x+r,y+d)}
  // ground a tent may stand on, its feet at (x, y)
  static tentOk(x,y){const T=CAMP_SITE.tent,x0=x-T[0],x1=x+T[0],y0=y-T[1],y1=y+1,tx0=Math.floor(x0/TILE),tx1=Math.floor(x1/TILE),ty0=Math.floor(y0/TILE),ty1=Math.floor(y1/TILE);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const k=tAt(tx,ty);if(k===T_WATER||k===T_MOUNT||k===T_FORD||k===T_ROAD||occAt(tx,ty))return false}// (a wood's clearing will do: its trees are what stands, below)
    for(const t of TOWNS){if(Math.abs(t.x-x)>240||Math.abs(t.y-y)>240)continue;const b=centreBox(t);if(tx1>=b.x&&tx0<b.x+b.n&&ty1>=b.y&&ty0<b.y+b.n)return false}
    if(campKeptClear(x0,y0,x1,y1)||edgeNear(x0,y0,x1,y1)||WorldGround.stream(x0,y0,x1,y1))return false;// (nor by a hill's edge: data/world.js EDGE_PLACE; nor on a stream: STREAM_KEEP)
    // (nor on a road's or a track's band as drawn, an estate's tracks too: roadband.js RoadBand, its nearness a byte)
    if(typeof RoadBand!=='undefined')for(const [dx,dy] of [[0,0],[-7,0],[7,0],[0,-8],[-5,-5],[5,-5]])if((RoadBand.at(x+dx,y+dy)&63)>=CAMP_SITE.road*63)return false;
    return !WorldArt.standing(x0,y0,x1,y1).some(e=>e.box[0]<=x1&&e.box[2]>=x0&&e.box[1]<=y1&&e.box[3]>=y0)}
  // (where its k tents stand round a fire at (x, y): ring after ring (rings at most), the nearest first)
  static place(x,y,k,rings=5,ring=CAMP_SITE.ring,space=CAMP_SITE.space){const X=CAMP_SITE,p=[];
    for(let r=1;p.length<k&&r<=rings;r++){const m=Math.max(1,Math.round(2*Math.PI*r*ring/space));
      for(let j=0;j<m&&p.length<k;j++){const a=(j+(r%2)*.5)/m*2*Math.PI,px=Math.round(x+Math.cos(a)*r*ring),py=Math.round(y+Math.sin(a)*r*ring*X.squash);if(this.tentOk(px,py))p.push({x:px,y:py,s:Math.abs(j*7+r*13+Math.round(x))%9})}}
    return p}
  static layout(key,x,y,n,per,most,rings,ring,space){const k=this.tents(n,per,most),L=this.lay.get(key);if(L&&L.x===x&&L.y===y&&L.k===k&&L.r===ring)return L.p;const p=this.place(x,y,k,rings,ring,space);this.lay.set(key,{x,y,k,r:ring,p});this.rev++;return p}
  // (whether (x, y) is under a camp's fire, the seats round it or a tent: nothing that grows is drawn there. rev: a camp laid out or struck)
  static cleared(x,y){const [bx,by]=CAMP_SITE.bare,[tx,ty]=CAMP_SITE.tent;for(const L of this.lay.values()){const dx=x-L.x,dy=y-L.y,far=L.r*5+tx+ty;if(dx>far||dx<-far||dy>far||dy<-far)continue;
    if((dx/bx)**2+(dy/by)**2<1)return true;for(const q of L.p)if(Math.abs(x-q.x)<=tx&&y<=q.y+1&&y>=q.y-ty)return true}return false}
  // (whether your camp is a makeshift one: till it is upgraded; upgraded as you make camp of makeshift.level and with its men, for good)
  static humble(){return !BAND.grade}
  static upgrade(){const M=CAMP_SITE.makeshift;if(BAND.grade||(P.level||1)<M.level||partySize()<M.men)return false;BAND.grade=1;log('Your band is big enough for proper tents now: from tonight it pitches an army\'s camp.','good','band');return true}
  // (your own camp, pitched and packed on the game clock: not the one by a holding you stay in)
  static own(c){return c.key==='you'&&!!P.camp&&!P.stay}
  // (your camp at (x, y): its men (those it was pitched for), banner and, while humble, the makeshift's tents and ring; what's drawn and where your men wake)
  static yours(x,y){const M=CAMP_SITE.makeshift,c={key:'you',x,y,n:P.camp?.men??partySize(),banner:()=>P.banner(),seed:0,o:P,folk:true};return this.humble()?{...c,makeshift:true,per:M.per,most:M.most,rings:M.rings,ring:M.ring,space:M.space}:c}
  static layoutOf(c){return this.layout(c.key,c.x,c.y,c.n,c.per,c.most,c.rings,c.ring,c.space)}
  // (a makeshift tent i: a lean-to or a pup tent of drab cloth)
  static rough(q,i,clim){const M=CAMP_SITE.makeshift,h=q.s+i*3;return CampArt.tent(M.styles[h%M.styles.length],{cloth:M.cloth[h%M.cloth.length],trim:M.trim[h%M.trim.length]},q.s+i,clim)}
  // (its ground by a holding: the spot nearest its gate where need of its tents stand and you can walk to it (o: its camp's tents
  // and ring, as yours; g: nearest that point instead, ok(x, y): only where it says: yours by the gate you went in by, outside the
  // ring, world/retinue.js); null: none)
  static spotNear(t,n,key,o,g=gateGoal(t),ok=null){if(key&&this.spots.has(key))return this.spots.get(key);const X=CAMP_SITE.spot,k=this.tents(n,o?.per,o?.most),c=[];
    for(let j=-X.r;j<=X.r;j++)for(let i=-X.r;i<=X.r;i++){const x=Math.round(g.x+i*X.step),y=Math.round(g.y+j*X.step),d=Math.hypot(x-g.x,y-g.y);if(d>=X.near&&d<=X.r*X.step)c.push([d,x,y])}
    // (the nearest where need of its tents stand; else the nearest where any does)
    c.sort((a,b)=>a[0]-b[0]);let s=null,any=null;for(const [,x,y] of c){if(ok&&!ok(x,y)||!this.tentOk(x,y+4)||!this.fireOk(x,y)||!Router.reach(g,{x,y}))continue;const m=this.place(x,y,k,o?.rings,o?.ring,o?.space).length;if(m>=Math.ceil(k*X.need)){s={x,y};break}if(m&&!any)any={x,y}}s=s||any;
    if(key)this.spots.set(key,s);return s}
  // (an army's tent i: plain canvas of a few styles, its first, its commander's, a pavilion in its side's colour (gfx/campart.js
  // CampArt.army; the owner, 2026-11-14: "make more tent variety"), of the ground's climate)
  static pic(s,clim,i=1,c){return CampArt.army(i,s,clim,c&&c.faction&&FACS[c.faction]?FACS[c.faction].col:null)}
  /* a camp on the map: c {key, x, y (its fire), n (its men), per (men to a tent: CAMP_SITE.men unless said), most (tents at most), rings (at most: 5),
     banner (its banner's look, or none), seed, pic (q, i, clim: tent i's picture; none: an army's, CampSite.pic, or a makeshift's, rough),
     makeshift (bedrolls by its fire; ring, space: its ring's, else CAMP_SITE's), down (struck: s since), only (the ids of its men camped here: stay.js), yours (your own band's
     under another army's name, drawn whether you see it or not (own), as your camp is: world/retinue.js)}. Each tent by its feet among
     everyone, going up in its turn; the fire and the banner's pole at its middle */
  static draw(ents,cam,c){const X=CAMP_SITE,now=performance.now()/1000,t0=this.t0.get(c.key),elapsed=t0==null?1e9:now-t0,L=this.layoutOf(c),clim=CLIMS[climate[Math.floor(c.y/TILE)*MW+Math.floor(c.x/TILE)]]||'grass';this.seen.set(c.key,now);
    const own=this.own(c),pk=own&&P.camp.pack,walk=pk&&(pk.visual??1)>=1?this.packWalk(c,L):null,S=this.span(L.length);
    const T=walk?(walk.out?0:S):pk?(pk.visual??1)*(1-campPackProgress())*S:own?campPitchProgress()*S:c.down!=null?Math.max(0,Math.min(S,elapsed)-c.down):elapsed;// (down: s since it was struck, its tents coming down, the last up first: retinue.js)
    L.forEach((q,i)=>{const p=walk?walk.tent[i]:T-i*X.gap;if(p<=0)return;const pic=c.pic?c.pic(q,i,clim):c.makeshift?this.rough(q,i,clim):this.pic(q.s,clim,i,c);ents.push({x:q.x,y:q.y,nf:1,st:inSight(q.x,q.y),own:!!c.yours,f:()=>this.tent(pic,q,p,cam)})});
    const lit=(L.length-1)*X.gap+X.pole+X.rise;if(walk)for(const w of walk.men)ents.push({x:w.x,y:w.y,own:1,f:()=>drawMarcher(w,P,cam)});else if(T>=lit+X.fire){this.folk(ents,cam,c,L);Drill.draw(ents,cam,c,L);CampGuard.draw(ents,cam,c,L)}if(walk||T>=lit+X.fire)Picket.draw(ents,cam,c,L);// (the same moment as burning, below)
    ents.push({x:c.x,y:c.y+1,nf:1,own:!!c.yours,f:()=>{const fx=Math.round(c.x-cam.x),fy=Math.round(c.y-cam.y);
      // (its pit under the flame (gfx/campart.js CampArt.pit: by its seed and its ground), lit, or its first smoke as it is lit, a
      // fine px a puff)
      const seed=c.seed||0,v=seed+(c.x>>4)+(c.y>>4),fire=typeof World3D!=='undefined'&&World3D.now&&World3D.fires;
      if(fire)fire.pit(c.x,World3D.now.up,c.y,v);else CampArt.hand(CampArt.pit(v),fx+.5,fy+.5);
      if(T>=lit+X.fire){
        if(fire)fire.camp(c.x,World3D.now.up+1.2,c.y,seed);else drawFire(fx,fy,seed)
      }else if(T>=lit){const a=(T-lit)/X.fire,w=1/WORLD_VIEW.fine;ctx.save();ctx.globalAlpha=.5*a;ctx.fillStyle='#bdb6a8';for(let k=0;k<5;k++)ctx.fillRect(fx-.5+k*w,fy-1-Math.round(a*12)*w-k*3*w,w,w);ctx.restore()}
      // (a makeshift camp's bedrolls round its fire, once it is lit, their pillows away from it)
      if(c.makeshift&&T>=lit){const M=X.makeshift,k=Math.min(M.rolls,Math.ceil((c.n||1)/3));for(let j=0;j<k;j++){const a=j/k*2*Math.PI+.4,bx=Math.round(fx+Math.cos(a)*10),by=Math.round(fy+Math.sin(a)*5);if(fire)World3D.siege.roll(c.x+Math.cos(a)*10,c.y+Math.sin(a)*5,a,M.roll[j%M.roll.length]);
        else CampArt.hand(CampArt.roll(M.roll[j%M.roll.length],Math.cos(a)<0?-1:1),bx+.5,by+1)}}
      // (its banner on a pole at its first tent's side, on its clear ground, its foot back px behind the tent's front (14 while
      //  it was a tall pole banner: a flag this small stood there behind its own tent); none yet: beside the fire. In the 3D
      //  view a flag planted there: world3d.js World3D.flagAt)
      const b=L[0]?{x:L[0].x+11,y:L[0].y}:{x:c.x+10,y:c.y},back=3,B=fire&&c.banner&&c.banner();
      if(B&&typeof B==='object'&&World3D.flagAt(B,b.x,b.y-back,seed,flagSizes(CAMP_FLAG),CAMP_FLAG.pole))return;
      if(c.banner)BANNERQ.push({o:{x:b.x,y:b.y,faction:c.faction||'player',banner:c.banner,headY:()=>Math.round(b.y-back)+BANNER_GAP}})}})}
  // (army A of o's men who may be about its camp: not you, a beast, nor another's leader; only: the ids of those camped there, the
  //  rest in their beds (stay.js StaySplit); up: k of them, picked through its ranks)
  static those(A,o,only){return A.units.filter(u=>!u.dead&&u.type!=='hero'&&!ST[u.type]?.beast&&(o===P||u.row!=='leader')&&(!only||only.has(u.id)))}
  static up(A,o,k,only){const men=this.those(A,o,only),step=Math.max(1,Math.floor(men.length/Math.max(1,k)));return Array.from({length:k},(_,i)=>men[i*step]).filter(Boolean)}
  // (your camp's people this frame: who is up (folkOf), each a stand-in of his marcher kept while the same are up, drawn as a marcher
  // standing (gfx/marchdraw.js drawMarcher), turned to the fire)
  static folkOf(c,L){const F=CAMP_SITE.folk,o=c.o||P,A=F.on&&c.folk&&WORLD_BATTLE.on&&typeof MarchArmy!=='undefined'?MarchArmy.of(o):null;if(!A)return [];A.sync();// (your army as it marches: made here if you camped before it ever set out, a game loaded in camp)
    const men=this.those(A,o,c.only),hero=c.heroAway?null:A.units.find(u=>u.type==='hero'),night=darkness()>.5;
    let k=Math.min(F.most,Math.ceil(men.length/F.per));if(night)k=Math.ceil(k/F.watch);
    const who=[...(hero?[hero]:[]),...this.up(A,o,k,c.only)],sig=who.map(u=>u.id).join(',')+'|'+c.x+','+c.y+'|'+L.length+'|'+(P.gear.mount||'')+night;let M=this.men.get(c.key);if(M&&M.sig===sig)return M.list;
    const ns=Math.min(who.length,F.seats),list=who.map((u,i)=>{const seat=i<ns||!L.length,a=CampFolk.seatAngle(i%ns,ns),q=L[(i-ns)%Math.max(1,L.length)],
      x=seat?Math.round(c.x+Math.cos(a)*F.seat):q.x+((i-ns)%2?F.door[0]:-F.door[0]),y=seat?Math.round(c.y+Math.sin(a)*F.seat*CAMP_SITE.squash):q.y+F.door[1];
      // (at his ease, turned to the fire; by night the last of them keeps watch, on his feet and looking out: REST.ease)
      const E=REST.ease,on=night&&u.type!=='hero'&&i===who.length-1,stance=!REST.on||on?'':seat?E.fire[i%E.fire.length]:E.tent[(i-ns)%E.tent.length],d=seat?Math.atan2(c.y-y,c.x-x):x<=c.x?0:Math.PI;
      return{...u,x,y,tg:null,walking:false,gateAt:null,out:false,afoot:REST.on,stance,dir:on?d+Math.PI:d,campMan:true}});
    this.men.set(c.key,{sig,list});return list}
  // (whether its fire burns: its last tent up, not being packed; its people are about it from then)
  static burning(c,L){const X=CAMP_SITE,t0=this.t0.get(c.key);if(c.key==='you'&&P.camp?.pack)return false;if(this.own(c))return !campPitchLeft();return t0==null||performance.now()/1000-t0>=(L.length-1)*X.gap+X.pole+X.rise+X.fire}
  // (your men up in your camp now, you left out: those about it by day, the watch by night; none till its fire burns)
  static watch(c,L){return this.burning(c,L)?this.folkOf(c,L).filter(u=>u.type!=='hero'):[]}
  /* (your camp being packed, its tents all up (draw): who strikes them, and this moment's state: each tent's p (tent, below), the
     men where they are, the fire out once they gather. The crew: those about it as it began (folkOf; the hero among them only if
     he is alone), the men out of their tents besides while fewer than its tents (folk.most at most); each strikes his tents in
     turn, the last pitched first: a turn's first walk share walking to its door, the rest lowering it; all struck, they walk to the
     fire, a rider to his mount (world/picket.js). Its crew kept while the same packing lasts, a man for each tent even with none drawn) */
  static packWalk(c,L){const X=CAMP_SITE,K=X.pack,F=X.folk,pk=P.camp.pack,pr=campPackProgress(),full=X.pole+X.rise;let W=this.walk.get(c.key);
    if(!W||W.at!==pk.at||W.k!==L.length){const up=this.folkOf(c,L),hero=up.find(u=>u.type==='hero'),men=up.filter(u=>u!==hero),want=Math.min(L.length,F.most),A=men.length<want&&typeof MarchArmy!=='undefined'&&MarchArmy.of(P);
      if(A)for(const u of A.units){if(men.length>=want)break;if(u.type==='hero'||ST[u.type]?.beast||men.some(m=>m.id===u.id))continue;const q=L[L.length-1-men.length%L.length];men.push({...u,x:q.x+F.door[0],y:q.y+F.door[1],tg:null,gateAt:null,out:false,afoot:REST.on,campMan:true})}
      const crew=(men.length?men:hero?[hero]:[]).map(u=>({u:{...u,stance:''},from:{x:u.x,y:u.y},tents:[]})),n=Math.max(1,crew.length);
      for(let i=L.length-1,j=0;i>=0;i--,j++)(crew[j%n]||(crew[j%n]={u:null,tents:[]})).tents.push(i);
      W={at:pk.at,k:L.length,crew,rounds:Math.max(1,...crew.map(m=>m.tents.length)),hero:hero&&men.length?{...hero,stance:''}:null,heroAt:hero&&{x:hero.x,y:hero.y}};this.walk.set(c.key,W)}
    const tent=L.map(()=>full),men=[],out=pr>=K.strike,to=(u,a,b,v,go)=>{u.x=Math.round(a.x+(b.x-a.x)*v);u.y=Math.round(a.y+(b.y-a.y)*v);u.walking=go;if(go&&b.x!==a.x)u.dir=b.x>a.x?0:Math.PI};
    W.crew.forEach((m,j)=>{let at=m.from,busy=false;
      for(let r=0;r<m.tents.length&&!busy;r++){const i=m.tents[r],q=L[i],d={x:q.x+F.door[0]*(j%2?1:-1),y:q.y+F.door[1]},a=r/W.rounds*K.strike,b=(r+1)/W.rounds*K.strike,v=(pr-a)/(b-a);
        if(v>=1){tent[i]=0;at=d;continue}busy=true;if(v<=0){if(m.u)to(m.u,at,at,0,false);break}
        if(v<K.walk){if(m.u)to(m.u,at,d,v/K.walk,true)}else{tent[i]=full*(1-(v-K.walk)/(1-K.walk));if(m.u){to(m.u,d,d,0,false);m.u.dir=q.x>d.x?0:Math.PI}}}
      if(!m.u)return;if(!busy){const g=Picket.mountOf(c,L,m.u)||this.gather(c,j);to(m.u,at,g,out?(pr-K.strike)/(1-K.strike):0,out)}men.push(m.u)});
    if(W.hero){const g=Picket.mountOf(c,L,W.hero)||this.gather(c,W.crew.length);to(W.hero,W.heroAt,g,out?(pr-K.strike)/(1-K.strike):0,out);men.push(W.hero)}
    return{tent,men,out}}
  // (where the j-th of your men stands by the fire as your band gathers to march)
  static gather(c,j){const a=j*2.4,r=4+(j%3)*3;return{x:Math.round(c.x+Math.cos(a)*r),y:Math.round(c.y+Math.sin(a)*r*CAMP_SITE.squash)}}
  static folk(ents,cam,c,L){const o=c.o||P,own=o===P||!!c.yours;for(const u of this.folkOf(c,L))if(own||inSight(u.x,u.y))ents.push({x:u.x,y:u.y,own:own||o.faction==='player',f:()=>drawMarcher(u,o,cam)})}
  // (one tent: its poles going up at its cloth's ends, then its cloth hauled up them, then standing, its shadow under it; at the
  // lab's scale (CampArt.put: its model a fine px a px, at its own size), the poles a fine px wide)
  static tent(pic,q,p,cam){const X=CAMP_SITE,x=Math.round(q.x-cam.x-pic.ax),y=Math.round(q.y-cam.y-pic.ay+1),H=pic.height,b=opaqueBox(pic),w=1/WORLD_VIEW.fine,
      poles=h=>{ctx.fillStyle='#6a4a2e';ctx.fillRect(x+b[0]+1,y+H-1-h,w,h);ctx.fillRect(x+b[2]-1,y+H-1-h,w,h);ctx.fillStyle='#4a3220';ctx.fillRect(x+b[0]+1+w,y+H-1-h,w,h);ctx.fillRect(x+b[2]-1+w,y+H-1-h,w,h)};
    if(typeof World3D!=='undefined'&&World3D.now&&World3D.siege.tent(pic,q,p,x,y))return;
    if(p<X.pole){poles(Math.round(11*p/X.pole/w)*w);return}
    const u=Math.min(1,(p-X.pole)/X.rise);CampArt.put(pic,x,y,Math.round(H*u/w)*w);if(u<1)poles(11)}
  // (camps not drawn a while are struck: their pitching, ground and layout forgotten)
  static purge(){const now=performance.now()/1000;for(const [k,t] of this.seen)if(now-t>CAMP_SITE.forget)this.strike(k)}
}
onWorld(()=>{CampSite.rev++;CampSite.t0.clear();CampSite.seen.clear();CampSite.lay.clear();CampSite.spots.clear();CampSite.men.clear();CampSite.walk.clear()});
/* ---------- caught in camp (the owner, 2026-11-14: "when attacked by camp (surprise) our men should slowly come out from tents") ----------
   A world battle that finds you camped (battle/setup.js, before campCaught strikes it): the camp stays on the field (drawn under the
   battle while it lasts: render.js drawWorld) and your men start in its tents: your hero up at once, the rest held at the tents'
   doors, unseen and out of the fight (as late arrivals are: u.waiting, worldbattle.js), coming out first s in and then a man every
   gap s of the battle's time, the tents in turn. CAMP_WAKE.on false: as before, every man formed up at the start.
   The watch counts (the owner, 2026-11-29: "make watch count"; watch): the men up in your camp when it is found (CampSite.watch:
   those drawn about it by day, the watch by night) are in the fight from its first moment, each where he stood, by the fire or his
   tent's door; and with one of them up the alarm is raised: your band's morale falls by alarm of the camp's loss (supply.js
   campCaught, SUPPLY.camp.caught) ---------- */
const CAMP_WAKE={on:true,first:.5,gap:.3,watch:true,alarm:.5};
class CampWake{
  static camp=null;static up=0;
  // (the battle b catches you in camp: your men into its tents, but those of the watch, who stand where they stood; your band
  // camped at a gate while you are inside its ring: world/retinue.js toArms)
  static begin(b){CampWake.camp=null;CampWake.up=0;Retinue.toArms(b);const X=CAMP_WAKE;if(!X.on||!P.camp||!b.world||!WORLD_BATTLE.on)return null;const c=CampSite.yours(P.x,P.y),n=c.n,L=CampSite.layoutOf(c);if(!L.length)return null;
    const h=x=>Math.sin((x||0)*12.9898)*43758.5453%1,W=b.world;let mine=b.units.filter(u=>u.team===0&&!u.hero&&u.sourceArmy===P&&u.hp>0).sort((p,q)=>h(p.id)-h(q.id));
    // (each man up is his own in the battle: one of his group and kind, else of his kind)
    const up=[];if(X.watch)for(const m of CampSite.watch(c,L)){const u=mine.find(q=>!up.includes(q)&&q.type===m.type&&q.sourceGroupId===m.row)||mine.find(q=>!up.includes(q)&&q.type===m.type);if(!u)continue;u.campAt=W.field(m);up.push(u)}
    CampWake.up=up.length;mine=mine.filter(u=>!up.includes(u));
    mine.forEach((u,i)=>{const q=L[i%L.length],f=W.field({x:q.x+((i/L.length|0)%3-1)*2,y:q.y+3});Object.assign(u,{x:f.x,y:f.y,campAt:f,hpLeft:u.hp,hp:0,left:true,waiting:true,campWake:b.t+X.first+i*X.gap})});
    CampWake.camp={x:P.x,y:P.y,n,c};return b.campWake=new CampWake(mine,up)}
  constructor(men,up=[]){this.men=men;this.up=up}
  // (each moment of the battle: those whose turn has come step out of their tent's door into the fight)
  // (each held at his tent's door till then, whatever the field's setting out did with him)
  // (the watch first, once: each set where he stood, after the field's setting out)
  step(){for(const u of this.up){u.x=u.campAt.x;u.y=u.campAt.y;delete u.campAt}this.up.length=0;if(!this.men.length)return;const now=B.t,out=[];this.men=this.men.filter(u=>{if(now<u.campWake||u.hpLeft==null){if(u.campAt){u.x=u.campAt.x;u.y=u.campAt.y}return true}out.push(u);return false});
    for(const u of out){delete u.campWake;delete u.campAt}stepIn(out)}
  // (the camp on the field while the battle lasts)
  static draw(ents,cam){const C=CampWake.camp;if(!C)return;if(!B||!B.world){CampWake.camp=null;return}CampSite.draw(ents,cam,{...(C.c||{...CampSite.yours(C.x,C.y),n:C.n}),folk:false})}// (as it was laid when the battle found you)
}
