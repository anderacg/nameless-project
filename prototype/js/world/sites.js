'use strict';
/* ---------- sites: bandit camps, caves, traveller camps, bandit hideouts, ruins and shrines scattered across the map ---------- */
// Each site in W.sites: {i, type, name, tx, ty, x, y, seed, seen, cleared, back} plus fields of its kind, read through its class (below).
// Sites stay hidden until your scouts see them. Clearing a cave or hideout, or searching ruins, empties it until day `back`.
// spots: stands on the map's fixed CAMP_SPOTS (places.js), in plain sight (known once its ground is explored), instead of
// scattered at random and hidden until your scouts find it (how many of each: the world's DENSITY, data/world.js)
const SITE_TYPES={
  camp:{n:'Bandit camp',ico:'sword',spots:true,col:'#e0605a',respawn:10,d:'A big camp in plain sight: raiders and their chieftain, and the roving bands that shelter here by night.'},
  cave:{n:'Cave',ico:'cave',col:'#c58af0',respawn:25,d:'A monster lair cut into a hill or mountain. Beat its beasts for their trophies and a treasure chest.'},
  // (the camps where people live (world/encampments.js Encampment): each kind as many as the world's land gives, placed by kind: place)
  travelers:{n:'Camp',ico:'fire',col:'#78c474',place:sites=>Encampment.genAll(sites),d:'A camp where people live: travellers, hunters, pilgrims, refugees. Trade, hire, rest by the fire and hear news. Some move on after a few days.'},
  hideout:{n:'Bandit hideout',ico:'sword',col:'#e0605a',respawn:10,d:'Bandits and their chieftain, guarding their plunder.'},
  ruins:{n:'Ruins',ico:'ruin',col:'#e8d8a0',respawn:40,d:'Old treasure, found only once, and guardians that may wake. Once searched, others move in.'},
  shrine:{n:'Shrine',ico:'altar',col:'#7fd8e8',d:'Pray once a week to recover and gain insight.'},
  // (goblins' camps: placed only while GOBLINS.on, from their own random stream, so the world's Math.random is as it was: genSites)
  goblins:{n:'Goblin camp',ico:'sword',col:GOBLINS.col,respawn:GOBLINS.respawn,d:GOBLINS.d,on:()=>GOBLINS.on,stream:'goblins'},
  // (crypts: the restless dead's (data/undead.js), placed last, only while UNDEAD.on, from their own stream: the sites before them as they were)
  crypt:{n:'Crypt',ico:'ruin',col:'#9a8ab8',respawn:30,on:()=>UNDEAD.on,stream:'crypts',d:'A tomb of the old dead: a mausoleum, a barrow or a dungeon’s stair. The dead do not rest there, and a Necromancer keeps them. Beat them for their grave goods.'}
};
const CAVE_NAMES=['Wolfden','Bonehollow','Darkmaw','Echo Cave','Gloomhole','Dripstone Cave','Old Burrow','Frostmaw','Sunken Grotto','Ashpit','Howling Cave','Mossy Hollow','Black Cleft','Glittercave'];
// a crypt's name by its look (engine/buildmodels.js crypt: 0 a mausoleum, 1 a barrow, 2 a dungeon's stair)
const CRYPT_NAMES=[['Old Mausoleum','Silent Tomb','Kings’ Crypt','Pale Sepulchre','Hollow Tomb','Weeping Vault'],['Grey Barrow','Howe of Bones','Long Barrow','Raven Howe','Cold Mound','Witch Barrow'],
  ['Deep Dungeon','Black Stair','Forgotten Oubliette','Iron Dungeon','Lost Catacombs','Old Gaol']];
const RUIN_NAMES=['Fallen Tower','Old Watchfort','Sunken Temple','Broken Arch','Kingsgrave','Ruined Abbey','Lost Hall','Crumbled Keep','Elder Barrow','Shattered Gate'];
// (what each is the ruin of: its picture's form (buildmodels.js ruins, PX.RUIN_FORMS; the owner, 2026-12-26: a named Old Watchfort
// was one broken arch: a tower's stump and broken wall lines fit the name))
// (the tiles under a ruin's picture, from its own: [left, top, across, deep])
const RUIN_FOOT=[-2,-3,5,4];
// (its ground on the map's picture (gfx/worldart.js): r, amt: its worn earth's half-sizes (px) and strength; clear: nothing grows within)
const RUIN_YARD={r:[34,32],amt:.3,clear:[42,40]};
const RUIN_FORM={'Fallen Tower':'fort','Old Watchfort':'fort','Crumbled Keep':'fort','Broken Arch':'gate','Shattered Gate':'gate','Ruined Abbey':'hall','Lost Hall':'hall','Sunken Temple':'temple','Kingsgrave':'barrow','Elder Barrow':'barrow'};
const SHRINE_NAMES={grass:'Standing Stones',forest:'Moon Grove',frost:'Frost Altar',desert:'Sun Obelisk',swamp:'Bog Idol'};
const HIDEOUT_NAMES={bandits:'Bandit hideout',raiders:'Raider den',bog:'Bog raider camp'};
const COMPASS=['east','southeast','south','southwest','west','northwest','north','northeast'];
const compass=(dx,dy)=>COMPASS[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];

/* ---------- the kinds of site: one class each over the plain data in W.sites (saved as it is; siteOf puts the class back).
   Site has what every place shares: where it may stand (static: ground, clear, fits; its point), whether you know of it,
   walking in, the day's change, its click area and tooltip; on the map it is a world object (parties.js WorldObject). Each
   kind adds what it does. ---------- */
const nearTile=(tx,ty,type,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(tAt(tx+i,ty+j)===type)return true;return false};
// A cave is cut into the front of a hill or mountain: it stands on that rock tile, drawn over the hill or peak painted there,
// and its mouth opens onto the ground in front (any you can walk but a road: its picture covers that tile too), where parties
// reach it. Its point (x, y) is that mouth, CAVE_MOUTH pixels into the tile in front.
const CAVE_MOUTH=2;
// a camp's tiles, from its picture: [left, top] from its own tile, then [across, deep]
const CAMP_FOOT={};
const campFoot=type=>CAMP_FOOT[type]||(CAMP_FOOT[type]=(c=>[(8-c.ax)/TILE,1-c.ay/TILE,c.width/TILE,c.height/TILE])(campSprite(1,type)));
// open ground round a camp: its own tiles open ground, the ring round them open or road, nothing built on any
function campClear(type,tx,ty){const [x0,y0,w,h]=campFoot(type);
  for(let j=y0-1;j<=y0+h;j++)for(let i=x0-1;i<=x0+w;i++){const t=tAt(tx+i,ty+j),own=i>=x0&&i<x0+w&&j>=y0&&j<y0+h;if(occAt(tx+i,ty+j)||t!==T_OPEN&&(own||t!==T_ROAD))return false}return true}
/* a site's picture, or one of its places', into the scene (Site draw, Hideout's places): pic() its picture, drawn k of its size about
   (x, y) (its foot 8 below), at its own size made finer (drawFine), its yard under it (made finer with it: structures.js buildFine),
   its shadow; its fire and flag (flagOf()) at their own; dim() (cleared): faded, no fire, no flag */
/* (in the 3D view (the owner, 2026-12-15: "Make sites into 3d") its model stands in its picture's place and its yard lies flat
   (gfx/world3d.js World3D model, yard; buildings3d.js Stood3D). Its fire and its flag are then entries of their own, each where
   the model has it (Stood3D spot), and what of its picture is not its model (rest: an outpost's standard
   beside its tower, its piece: world/outposts.js outpostSprite) a picture alone. Until its model
   is made, and in 2D, all as before) */
function siteEnt(ents,cam,pic,x,y,ly,k,dim,flagOf,seed){const sp0=pic(),x0=x-sp0.ax*k,y0=y+8-sp0.ay*k,laid=typeof World3D!=='undefined'&&World3D.laid(sp0,x0,y0,k);
  ents.push({st:true,x,y,ly,sh:sp0.sh?[scaledPic(sp0.sh,k),Math.round(x-cam.x-sp0.ax*k),Math.round(y-cam.y+8-sp0.ay*k)]:null,f:()=>{const sp=pic(),X=Math.round(x-cam.x-sp.ax*k),Y=Math.round(y-cam.y+8-sp.ay*k),d=dim();
    const W3=typeof World3D!=='undefined'?World3D:null,q=sp.piece,a=d?.5:1,m3=!!W3&&(W3.model(sp,X,Y,k,a)||!!q&&W3.model(q.cv,X+q.x*k,Y+q.y*k,k,a)),gr=sp.gr&&(sp._fg&&sp._fr===sceneRes()*Math.round(k)?sp._fg:sp.gr);
    if(gr&&!(W3&&W3.yard(gr,X,Y,sp.gr.width*k,sp.gr.height*k)))ctx.drawImage(gr,X,Y,sp.gr.width*k,sp.gr.height*k);
    if(d)ctx.globalAlpha=.5;if(!m3){drawFine(sp,X,Y,k);if(!d)depthPic(scaledPic(sp,k),X,Y)}else if(sp.rest)ctx.drawImage(sp.rest,X,Y,sp.width*k,sp.height*k);
    if(!laid){if(sp.fire&&!d)drawFire(X+sp.fire[0]*k,Y+sp.fire[1]*k,seed);if(sp.flag&&!d)drawPoleBanner(flagOf(),X+sp.flag[0]*k,Y+sp.flag[1]*k,seed)}ctx.globalAlpha=1}});
  if(!laid||dim())return;
  for(const [mark,draw] of [[sp0.fire,(X,Y)=>drawFire(X,Y,seed)],[sp0.flag,(X,Y)=>drawPoleBanner(flagOf(),X,Y,seed)]]){const q=mark&&World3D.stood.spot(sp0,mark[0],mark[1]);if(!q)continue;
    const wx=x0+q[0]*k,wy=y0+q[2]*k;ents.push({st:true,x:wx,y:wy,lx:x,ly,f:()=>{
      if(mark===sp0.fire&&World3D.now)World3D.fires.camp(wx,World3D.now.up+q[1]*k+.2,wy,seed);
      else draw(Math.round(wx-cam.x),Math.round(wy-cam.y-World3D.high(q[1]*k)))}})}}// (its flag as the parties' banners are drawn: render.js drawPoleBanner, the owner, 2026-11-30: "fix bandit lair flag to match with new flag looks")
const unusedName=(list,sites)=>{const free=list.filter(n=>!sites.some(o=>o.name===n));return free.length?free[rint(0,free.length-1)]:list[rint(0,list.length-1)]};

// scouting a cave, a camp or a hideout (Site scout): the chance your scouts get a close look unseen: Scouting and Agility, the
// night; a big band is hard to hide
const scoutChance=()=>clamp(.4+.05*skill('scout')+.02*skill('athl')+(darkness()>.5?.1:0)-(partySize()>20?.1:0),.15,.95);
// a rough count, and how strong they look against you, from outside (Lair guess)
const roughly=n=>n<6?'a handful':n<10?'fewer than ten':n<14?'about a dozen':n<18?'fifteen or so':n<26?'about a score':'dozens';
const looks=r=>r<.5?['They look far weaker than your band','good']:r<.8?['They look weaker than your band','good']:r<1.2?['They look about your match','gold']:r<1.8?['They look stronger than your band','bad']:['They look far too strong for you','bad'];
const LAIR_SAY={bandits:'Bandits',raiders:'Desert raiders',bog:'Bog raiders',goblins:'Goblins'};
class Site extends Fixture{
  get mapKind(){return 'site'}
  here(){return W.sites.includes(this)}
  get meetsAnyTime(){return true}
  chaseable(){return super.chaseable()&&this.pickable()}
  // met: clicked beside it, or reached after a click on it (its window, or a fight); the one you last left (G.lastSite)
  meet(){G.lastSite=this;this.enter()}
  get T(){return SITE_TYPES[this.type]}
  get label(){return this.name+' ('+this.T.n.toLowerCase()+')'}
  // where one may stand: its ground; open ground round it (so nothing painted stands over its picture); anything else
  static ground(tx,ty){return tAt(tx,ty)!==T_ROAD}
  static clear(tx,ty){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const t=tAt(tx+i,ty+j);if(t!==T_OPEN&&t!==T_ROAD||occAt(tx+i,ty+j))return false}return true}
  static fits(tx,ty){return true}
  // its point (where parties reach it, where it is drawn from), and the tile row parties reach it on
  static point(tx,ty){return[(tx+.5)*TILE,(ty+.5)*TILE]}
  static reachRow(ty){return ty}
  // a tile to try for one (siteSpot): anywhere on the map
  static pick(){return[rint(3,MW-4),rint(3,MH-4)]}
  // filled in when made (sites: the others made so far)
  setup(sites,clim){}
  // put its point back from its tile (after a load)
  placed(){[this.x,this.y]=this.constructor.point(this.tx,this.ty)}
  // its classes back over what it holds as plain data (siteOf, after a load); the saved JSON stays as it is
  restore(){}
  // do you know it is there; can your scouts find it; what they say
  known(){return this.seen}
  get scoutable(){return true}
  scoutLine(){return 'the '+this.label}
  // does clearing it leave it empty for a while; is its page shown then (lies empty), or nothing opens
  get empties(){return true}
  get emptyPage(){return false}
  // met (clicked: meet): a fight, or its window; false if nothing opened. What you have had of it today (vis: note) is still so
  // when you come back the same day (the owner, 2026-12-27: "Make sure that entering the buildings or structures are working and
  // cannot be exploit. Like keeping enter and exit the building etc."): your scouts' look and what they saw, the carvings, the
  // hermit's word, a surrender refused were all a visit's, had again by leaving and walking back in
  enter(){
    if(this.cleared&&this.empties&&!this.emptyPage){log('The '+this.name+' lies empty. Come back in '+Math.max(1,this.back-G.day)+' days.');return false}
    G.site=this;G.siteMsg='';G.siteTab=null;G.siteSolo=null;G.siteSpy=this.recall();G.mode='site';showSite();return true}
  // (y: more had of it: on this visit's record (G.siteSpy {s, ...}) and kept with it for the day, in the save)
  note(y){const {s,...v}=G.siteSpy=Object.assign(G.siteSpy&&G.siteSpy.s===this?G.siteSpy:{s:this},y);this.vis={...v,day:G.day}}
  recall(){const v=this.vis;if(!v||v.day!==G.day){delete this.vis;return null}const {day,...y}=v;return{s:this,...y}}
  // its window (showSite): a place with rooms to walk between (its screen RAIL_SCREEN: the travellers) has its areas down the
  // rail: what it is (about: its overview), its places (each {k, n, short, ico, note (a few words on what is there, for the
  // overview), body (its window: people as cards, things as rows: window.js)}; one by default, its whole panel); a place with
  // nothing to walk between (PAGE_SCREEN: a shrine, ruins, a cave, a camp) is one page (window.js PageScreen): page(r, step)
  // gives {title, body (what it is, what you know of it), acts, note, back, close} (step: G.siteTab, a step inside it: a camp's parley), under its banner (view). Its actions: act (done(m):
  // show the result)
  about(r){return '<p class="muted">'+this.T.d+'</p>'}
  places(r){return [{k:'main',n:this.T.n,ico:this.T.ico,body:this.panel(r)}]}
  get screen(){return RAIL_SCREEN}
  page(r){return{body:this.about(r)}}
  // its banner on its page (window.js PageScreen banner): it as it stands on the map, its trampled ground, shadow, sprite, fire and
  // flag (render.js drawWorld's way), faded while it lies empty
  view(){const s=this,sp=siteSprite(s),X=s.x-sp.ax,Y=s.y+8-sp.ay,on=!s.cleared,fl=sp.fire&&on&&campFlame(),fg=sp.flag&&on&&flagSprite(s.flag(),0);
    return{key:'site:'+s.type+':'+s.seed+':'+(s.kind??'')+':'+(on?1:0),x:s.x,y:s.y+8,alt:s.name,ps:[sp.gr&&[sp.gr,X,Y],sp.sh&&[sp.sh,X,Y,SHADOW.a],[sp,X,Y,on?1:.5],
      fl&&[fl.img,X+sp.fire[0]-fl.ax,Y+sp.fire[1]-fl.ay],fg&&[fg,X+sp.flag[0]-fg.ax,Y+sp.flag[1]-fg.ay]].filter(Boolean)}}
  panel(r){return ''}
  act(a,arg,done){if(a==='site-scout'&&this.scouts&&!this.cleared){this.scout(done);return true}return false}
  /* scouting (a cave, a camp or a hideout: scouts), once a day: a Scouting check (scoutChance). Seen, they come for you (alarm).
     Unseen, your scouts see what is there exactly (spyLine): the rolls its fight would make are made now and kept for it (spyRoll:
     its foes, its level), so the fight is the one they saw; Scouting is trained either way, more for a look. G.siteSpy {s, ok,
     ...spyRoll}: today's (note); spied(): what they saw, if they got a look */
  get scouts(){return false}
  spied(){const y=G.siteSpy;return y&&y.s===this&&y.ok?y:null}
  scout(done){if(G.siteSpy&&G.siteSpy.s===this)return;const ok=Math.random()<scoutChance();train('scout',ok?6:2);this.note({ok});
    if(!ok)return this.alarm();this.note(this.spyRoll());done(this.spyLine())}
  spyRoll(){return{}}
  spyLine(){return ''}
  alarm(){}
  // its Scout key action (railKeyActions)
  scoutDeed(){const tried=G.siteSpy&&G.siteSpy.s===this,ch=scoutChance();return{icon:'eye',label:'Scout',act:'site-scout',facts:[insight(['they may spot your scouts',oddsWord(ch)+' to go unseen',Math.round(ch*100)+'% unseen'],'know the odds'),'once a day'],why:tried?'Your scouts have had their look today':'',
    tip:'Send your scouts for a close look: unseen, they see exactly what is there. Seen, it comes for you. Scouting and Agility help, and the night; a big band is harder to hide.'}}
  // the day's change: back after being cleared, and whatever its kind does
  day(){if(this.cleared&&G.day>=this.back){this.cleared=false;this.returned()}}
  returned(){}
  // the treasure it may hold (siteChest): extra gold, the chance of gear, and its valuables (VALUE_FINDS: a cave's)
  get chest(){return{gold:0,gear:.7,finds:'cave'}}
  // (its door: where its own come out to a fight on the map that catches you scouting or searching it (worldbattle.js DoorOut): its
  // point, a cave's mouth)
  door(){return{x:this.x,y:this.y}}
  // (what stands in the way, world px rects: its picture's model as the map stands it (march.js picModelFooting, Footings); and what
  // that is made of, pushed on out: its picture while you know it (a grid over it stale when it differs))
  footing(){const sp=siteSprite(this),k=siteK(this);return picModelFooting(sp,d=>siteModel(this,d),this.x-sp.ax*k,this.y+8-sp.ay*k,k)}
  footSig(out){out.push(this,this.known()?siteSprite(this):null)}
  footReach(){return MARCH_FOOT.near}// (px from its point its footing may lie)
  bodyFooting(){return this.footing()}// (its own building's, which its entrance is found by: lotdoors.js LotDoors site)
  // (where you stand to enter it: at that door, or out from it where something stands there: world/lotdoors.js LotDoors site)
  entry(){return LotDoors.site(this)}
  // its beasts beaten (engage.js ON_WIN.cave): its chest, and it lies empty; withdrawn from or beaten by them: those left (worn)
  lairWon(){const x=siteChest(this);clearPlace(this,this.T.respawn);return x}
  lairLost(e){this.worn(e)}
  // (a camp or a hideout you withdrew from or lost to: its fighters left (not its chieftain), for CAMP_WORN.days, as each attack takes
  // them (keep): it was at full strength again at once, and a free withdrawal could be had again and again)
  worn(e){if(!CAMP_WORN.on||!e||!e.list)return;const n=e.list.filter(k=>k!=='chief').length;this.wear={n:Math.max(1,n),until:G.day+CAMP_WORN.days};
    if(this.vis?.list)this.vis.list=this.keep(this.vis.list)}// (and your scouts' count is of those)
  keep(list){const w=this.wear;if(!w||!list)return list;if(G.day>=w.until){this.wear=null;return list}const ch=list.filter(k=>k==='chief'),rest=list.filter(k=>k!=='chief');return rest.slice(0,w.n).concat(ch)}
  // on the map: its banner's colour, a banner of its own (travellers), clicked where (its yard under it: structures.js siteSprite gr)
  // (its flag on the map (structures.js flagSprite): an outlaw's black rag, its skull)
  flag(){return{k:'rag',col:'#2a1e14',dev:'skull'}}
  banner(){return null}
  pickable(){return this.known()}
  pick(at){if(this.pickable())this.box(at.box,at.camp)}
  box(box,camp){box(this,this.x-8,this.y-8,this.x+8,this.y+8)}
  // its footprint, what is drawn of it (structures.js siteSprite: its picture's opaque box, set as Site draw sets it), reached from
  // your army's ring (march.js ringReach)
  reachRadius(){const b=sitePicBox(this,siteSprite(this));return boxReach(this,{x0:b[0],y0:b[1],x1:b[2],y1:b[3]})}
  // drawn once you know of it (as you last saw it, outside your sight: a building, render.js drawWorld), no words (its name in its tip); dotted
  // on the minimap in its kind's colour (grey, cleared)
  inView(V){return this.known()}
  // (at WORLD_VIEW.house, as the holdings' buildings: its picture k of its size about its point; lifted by the land at its foot, as a
  //  building is at its front, a cave at its mouth: siteEnt)
  draw(ents,cam,V){if(!this.inView(V))return;const s=this;siteEnt(ents,cam,()=>siteSprite(s),s.x,s.y,s.type==='cave'?s.y:s.y+7,siteK(s),()=>s.cleared,()=>s.flag(),s.seed)}
  mapDot(V){return this.known()?[this.cleared?'#555':this.T.col,2]:null}
  tip(){return '<b>'+Discovery.nameOf(this)+'</b>'+(this.cleared?'':chiefTip(this))+'<small>'+this.T.n+(this.cleared?', empty for now':'')+'</small><span class="act">Click: go there</span>'}
  // a job to clear it (quests.js)
  get clearJob(){return false}
}

// a cave: a monster lair in a hill or a lone cliff, never in the massif (map.js massifAt: its foot's hills, doc/MOUNTAINS_DESIGN.md
// §2.3); its beasts fight harder than in the open, and guard a chest. From outside only
// tracks and bones: how big, how many, roughly; your scouts can find out what lairs there (Scout)
const beastSize=u=>ST[u].hp<40?'small':ST[u].hp<120?'big':'huge',fewSay=n=>n<=2?'one or two':n<=4?'a few':n<=7?'several':'many';
// a lair's band as cards, one a kind (its leader first): the first with facts, the last with a note
const lairCards=(list,role,facts,note)=>{const ks=Object.entries(countsOf(list)).sort(([a],[b])=>!!ST[b].special-!!ST[a].special);
  return railCards(ks.map(([k,n],i)=>({pic:portrait(k),name:ST[k].n,role,n,facts:i?[]:facts,note:i===ks.length-1?note:''})))};
class Cave extends Site{
  get screen(){return PAGE_SCREEN}
  static ground(tx,ty){const t=tAt(tx,ty);return t===T_HILL||t===T_MOUNT&&!massifAt(ty*MW+tx)}
  // (its picture covers its tile, the one beside it and the two over them: none a road)
  static clear(tx,ty){const m=tAt(tx,ty+1);if(occAt(tx,ty)||!passable(m)||m===T_ROAD||occAt(tx,ty+1))return false;
    for(let j=-1;j<=0;j++)for(let i=0;i<=1;i++)if(tAt(tx+i,ty+j)===T_ROAD)return false;return true}
  static point(tx,ty){return[(tx+.5)*TILE,(ty+1)*TILE+CAVE_MOUTH]}
  static reachRow(ty){return ty+1}
  setup(sites){this.name=unusedName(CAVE_NAMES,sites);this.id=caveMonster(this.x,this.y);this.undeadIn(seeded(this.seed*7919>>>0))}
  returned(){this.id=caveMonster(this.x,this.y);this.undeadIn(seeded((this.seed*7919+G.day*104729)>>>0))}// (something new moves in)
  // (or the restless dead, by its climate's chance (data/undead.js UNDEAD.cave), a Necromancer at their head by UNDEAD.lead.cave; R:
  //  its own seeded draws, never the world's)
  undeadIn(R){const U=UNDEAD;delete this.lead;if(!U.on||R()>=(U.cave[climAt(this.x,this.y)]??U.cave.any))return;this.id='undead';this.lead=R()<U.lead.cave}
  get mouth(){return true}
  get scouts(){return true}
  box(box){box(this,this.x-8,this.y-16-CAVE_MOUTH,this.x+8,this.y+2)}
  // (what lairs there: its host, its kind, how many, and who (monList: a host's kinds mixed, its leader among them))
  get lairN(){return MONSTERS[this.id].count[1]+1}
  get lair(){const M=MONSTERS[this.id],n=this.lairN;return{M,U:ST[M.unit],n,list:this.keep(monList(M,n,this.lead))}}
  // (how fierce they are today, whoever looks in or walks out again: rolled once a day; a look in and out rolled it anew)
  dayLv(){return(this.lvd?.day===G.day?this.lvd:this.lvd={day:G.day,lv:monLevel()+1}).lv}
  // (from outside, by Insight (window.js insight): bones and tracks; how big and how many; what lairs there, at about what level)
  get lvAbout(){return monLevel0()+1}
  about(r){const {M,n,list}=this.lair;return '<p>'+this.where(r)+(this.spied()?M.n+' lair here, more than you would meet in the open.':
    this.sign+insight([', going in and out.',': '+beastSize(M.unit)+' tracks, '+fewSay(n)+' of them, going in and out.',': '+monSay(list)+' by their sign, level '+this.lvAbout+' or '+(this.lvAbout+1)+'.'],'know what lairs there'))+'</p>'+(this.within?'':'<p class="muted">'+this.T.d+'</p>')}
  where(r){return this.within?'Deep in the cellars of the '+this.within+'. ':'A cave mouth in the '+r.name.toLowerCase()+'. '}
  get sign(){return 'Bones and tracks litter the ground'}
  lairWon(){if(!this.within)return super.lairWon();clearPlace(this,this.T.respawn);return ''}
  // (their leader slain, he is not back with those left)
  lairLost(e){const M=MONSTERS[this.id];if(M.lead&&e.list&&!e.list.includes(M.lead))this.lead=false;super.lairLost(e)}
  // (its fight's level, rolled now and kept for it: caveFight)
  spyRoll(){return{lv:this.dayLv()}}
  spyLine(){return 'Your scouts creep to the mouth and back unseen: '+monSay(this.lair.list)+', level '+this.spied().lv+'.'}
  alarm(){G.site=null;log('A stone rolls under a scout’s boot. Something wakes in the dark.','bad');caveFight(this,null,null,true)}
  power(lv){return rating(this.lair.list,lv)}
  page(r){const {M,U,n,list}=this.lair,y=this.spied(),loot=y&&['trophy: '+MATS[M.mat].n.toLowerCase(),...M.gear.map(([it,ch])=>ITEMS[it].n+' ('+Math.round(Math.min(1,ch*(1+.1*(y.lv-1)))*100)+'%)'),'a chest'].join(', ');
    return{body:this.about(r)+(y?'<div class="lab">What your scouts saw</div>'+lairCards(list,'Lairing in the '+this.T.n.toLowerCase(),['Level '+y.lv,['Stronger than usual','bad'],'Power '+this.power(y.lv)+' vs your '+partyPower()],'Likely loot: '+loot+'.'):
        pageFacts([insight(['tracks and bones',cap1(fewSay(n))+', '+beastSize(M.unit),n+' × '+U.n.toLowerCase()+', power '+this.power(this.lvAbout)+' vs your '+partyPower()],'know what lairs there'),!this.within&&'a chest, they say'])),
      acts:[this.scoutDeed(),{icon:'cave',label:'Enter',act:'site-ask',facts:[y?'power '+this.power(y.lv)+' vs '+partyPower():insightLv()===2?'power about '+this.power(this.lvAbout)+' vs '+partyPower():'what lairs there: unknown',!this.within&&'a chest'],tip:'Go in and fight whatever lairs there. It asks you first.'}],
      note:'Whatever lairs here fights harder than in the open.'}}
  act(a,arg,done){if(super.act(a,arg,done))return true;if(this.cleared)return false;const y=this.spied(),{list}=this.lair;
    if(a==='site-ask'&&INTERIOR.on){Interior.show(this,y&&y.lv);return true}// (who goes in with you: battle/interior.js)
    if(a==='site-ask'){railConfirm({title:'Enter the '+this.name+'?',sub:this.T.n,text:y?monSay(list)+' (level '+y.lv+') wait in the dark. Once inside, you fight.':'Something lairs in the dark. Once inside, you fight.',
      facts:[y?'Power '+this.power(y.lv)+' vs your '+partyPower():'You do not know what you will meet'],confirm:['site-fight',null,'Enter'],back:['site-tab','home','Back']});return true}
    if(a==='site-fight'){G.site=null;caveFight(this,y&&y.lv);return true}return false}
  get clearJob(){return true}
}

/* ruins (doc/CONDUCT_RUINS_DESIGN.md §3, §4): a treasure found once (looted: searched, never refilled), and guardians that wake at
   RUIN.wake of searches. Three checks, shown by Insight (window.js insight), may spare you the fight: Awareness before you search
   (Scouting and Agility: you hear them stir, and may still leave; stirs: kept until it is searched), Stealth as you search
   (Agility, the night, a band of RUIN.small or fewer: you take it unheard) and Lore (Intellect: the carvings tell what guards it,
   its rolls made then and kept for the fight, as a scout's are; once a day). Woken, they come out at you at once (fought on the
   map, DoorOut; they barred the way out, no leaving, till the owner, 2026-12-04: "bar the way out, remove it");
   beaten, their treasure is yours; withdrawn from or beaten by, the ruin remembers them (guard: kind, count, level): Attack or
   Leave, no new roll. Woken as you search, they come out on the map as a band of beasts of their own (Ruins#rouse; the owner,
   2026-12-05: "When alert and fight such as search ruin it should keep the monster state in the world right now it just
   disappears. Also it should treat like other monster battle"): fought as any beast is, they stay about the ruin after, as many
   as are left; slain by you, the treasure is yours; gone otherwise, it lies unguarded. Searched, after its cooldown others move in (occ: chosen from RUIN_OCC by its climate and land, seeded by
   the ruin and its cycle, cyc), each a cooldown long; cleared, it lies empty a cooldown; theirs is their own loot or bounty,
   never the ruin's treasure. Those that are a site of their own (bandits: a hideout's page; creatures: a cave's; travellers: the
   travellers' rail) are one (occ.s), shown and acted on through it; the others' pages are RUIN_OCC's. Its picture never changes.
   RUIN: wake, chest (the share of quiet searches with a chest), aware [base, a Scouting level, an Agility point], stealth [base,
   an Agility point, the night, a small band (−: a bigger one)], lore [base, an Intellect point], the hermit's prices and XP, a
   map's price, drop (the cultists' and robbers' chance of gear), fight (how many of them: [from, to]), home (how near its door its woken guardians go back in, px), late (s on the
   way home after which they slip in where they stand: a band the walls kept from its door) */
const RUIN={wake:.3,chest:.75,aware:[.25,.05,.03],stealth:[.2,.03,.2,.15],small:12,lore:[.2,.06],hermit:{rumour:5,lore:10,xp:25},map:30,drop:.25,fight:[5,9],home:4,late:40};
const awareChance=()=>{const A=RUIN.aware;return clamp(A[0]+A[1]*skill('scout')+A[2]*skill('athl'),.05,.95)};
const stealthChance=()=>{const S=RUIN.stealth;return clamp(S[0]+S[1]*skill('athl')+(darkness()>.5?S[2]:0)+(partySize()<=RUIN.small?S[3]:-S[3]),.05,.9)};
const loreChance=()=>clamp(RUIN.lore[0]+RUIN.lore[1]*attrCheck('int'),.05,.95);
// the people of the land round it (its holding's, or the nearest), and the realm that cares what you do to them
const ruinHold=s=>landHold(s.x,s.y)||Spatial.nearestHolding(s.x,s.y);
const ruinRealm=s=>{const h=ruinHold(s);return h&&h.owner&&h.owner!=='player'?h.owner:null};
/* who moves into searched ruins: w (its weight), × clim (by the climate there), × land (held: on a holding's land; wild: off
   it); line (what you see); make(s, o, R): what they are (R: the ruin's cycle's seeded draws); page(s, o, r): their page
   ({body, acts}); act(s, o, a, arg, done): their actions (true: handled). Those with a site of their own (o.s) have neither */
const RUIN_OCC={
  refugees:{w:3,clim:{frost:1.4},land:{held:1.6,wild:.6},line:'Homeless folk shelter among the stones, thin faces round a smoky fire.',
    make:(s,o,R)=>{const h=ruinHold(s);o.n=6+Math.floor(R()*9);o.race=h?h.races[Math.floor(R()*h.races.length)]:'human'},
    page:(s,o)=>{const C=CONDUCT.helpRefugees,f=ruinRealm(s);
      return{body:railCards([{pic:personPic('folk',o.race,3),name:'The homeless',role:'Sheltering in the ruins',n:o.n,facts:[['Hungry','bad'],'Nowhere else to go']}])+
          pageFacts([f?'The '+FACS[f].n+' will hear how you treat them':'Nobody will hear how you treat them']),
        acts:[{icon:'gold',label:'Give',act:'site-help',arg:'gold',facts:[C.gold+'g',f?'honor +'+C.honor:'kindness'],why:P.gold<C.gold?'Not enough gold':'',tip:'Give them '+C.gold+' gold to find a new home.'},
          {icon:'food',label:'Feed',act:'site-help',arg:'food',facts:[C.food+' food',f?'honor +'+C.honor:'kindness'],why:foodN()<C.food?'Not enough food':'',tip:'Share '+C.food+' of your food with them.'},
          {icon:'sword',label:'Chase off',act:'site-chase',facts:[f?'honor −'+CONDUCT.chaseRefugees.honor:'cruelty','the ruins yours'],tip:'Drive them out into the cold. It asks you first.'}]}},
    act:(s,o,a,arg,done)=>{const C=CONDUCT.helpRefugees,f=ruinRealm(s);
      if(a==='site-help'){if(arg==='gold'?P.gold<C.gold:foodN()<C.food)return true;if(arg==='gold')P.gold-=C.gold;else foodTake(C.food);if(f)addHonor(f,C.honor,true);mood('kind');s.occGone();
        done('They bless you, gather their bundles and set off for a new home.'+(f?' The '+FACS[f].n+' hears of it (honor +'+C.honor+').':''));return true}
      if(a==='site-chase'){railConfirm({title:'Chase them off?',sub:s.name,text:'Your soldiers drive the homeless out of the ruins and into the cold.',facts:[f?'Honor with the '+FACS[f].n+' −'+CONDUCT.chaseRefugees.honor:'Nobody will know'],confirm:['site-chased',null,'Chase off'],back:['site-tab','home','Back']});return true}
      if(a==='site-chased'){if(f)addHonor(f,-CONDUCT.chaseRefugees.honor,true);mood('cruel');s.occGone();done('They stumble off into the wilds.'+(f?' The '+FACS[f].n+' will hear of it (honor −'+CONDUCT.chaseRefugees.honor+').':''));return true}
      return false}},
  travellers:{w:2,land:{held:1.4,wild:.6},line:'Travellers have pitched their camp among the broken walls.',
    make:(s,o,R)=>{const c=occupantSite(s,'travelers',{kind:Math.floor(R()*ENCAMP.travellers)});c.stockUp();c.until=s.back;o.s=c}},
  hermit:{w:1.5,clim:{frost:1.3,swamp:1.3},land:{held:.6,wild:1.5},line:'A hermit has made his home in the old cellars, alone with his books and bones.',
    make:(s,o,R)=>{const h=ruinHold(s);o.race=h?h.races[0]:'human';o.v=Math.floor(R()*6)},
    page:(s,o)=>{const H=RUIN.hermit,y=G.siteSpy,told=y&&y.s===s&&y.told,why=told?'He has said his piece for today':'';
      return{body:railCards([{pic:personPic('priest',o.race,o.v),name:'The hermit',role:'Living in the ruins',facts:['Knows the land','Knows the old kings']}]),
        acts:[{icon:'region',label:'Ask',act:'site-hermit',arg:'rumour',facts:['rumours: a place you have not found',H.rumour+'g'],why:why||(P.gold<H.rumour?'Not enough gold':''),tip:'Pay him for what he has heard of the land. Once a day.'},
          {icon:'book',label:'Listen',act:'site-hermit',arg:'lore',facts:['lore of the old kings','+'+H.xp+' XP, '+H.lore+'g'],why:why||(P.gold<H.lore?'Not enough gold':''),tip:'Pay him to tell of the old kings. Once a day.'}],note:'Once a day: rumours or lore.'}},
    act:(s,o,a,arg,done)=>{const H=RUIN.hermit,y=G.siteSpy;if(a!=='site-hermit'||y&&y.s===s&&y.told)return false;const c=arg==='lore'?H.lore:H.rumour;if(P.gold<c)return true;
      P.gold-=c;s.note({told:true});
      if(arg==='lore'){gainXp(H.xp,'lore');done('By his fire the hermit tells of the old kings and the wars that broke them. (+'+H.xp+' XP)');return true}
      const far=W.sites.filter(x=>!x.seen&&x.scoutable).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(far)far.seen=true;
      const it=rumourFrom(rumourSource('hermit',s.tx+','+s.ty,s)).today[0];// (and a rumour of the land round his ruin, one a day: news.js)
      done([far?'He tells of the '+far.label+' to the '+compass(far.x-s.x,far.y-s.y)+'. It is on your map now.':'',it?'He has heard: “'+rumourText(it)+'”':''].filter(Boolean).join(' ')||'He knows nothing you have not heard.');return true}},
  hunters:{w:1.5,clim:{desert:1.5},line:'Rival treasure hunters pick over the rubble, maps spread on a stone.',
    make:(s,o,R)=>{const b=Object.keys(BASES);o.find=gearId(b[Math.floor(R()*b.length)],Math.min(MATERIALS.length-1,gearTop()))},
    page:(s,o)=>{const y=G.siteSpy,talked=y&&y.s===s&&y.told,c=gearPrice(o.find),map=ruinMap(s);
      return{body:railCards([{pic:personPic('merchant','human',4),name:'Treasure hunters',role:'Your rivals here',facts:[o.sold?'They have sold you their find':'A find to sell',o.map?'They have sold you their map':'A map of the old places']}]),
        acts:[{icon:'mug',label:'Talk',act:'site-hunt',arg:'talk',facts:['what they know of the ruins','once a day'],why:talked?'They have told you what they know':''},
          {icon:'crate',label:'Trade',act:'site-hunt',arg:'find',facts:[o.sold?'sold':ITEMS[o.find].n,c+'g'],why:o.sold?'They have sold it':P.gold<c?'Not enough gold':'',tip:'Buy what they dug up: '+ITEMS[o.find].n+'.'},
          {icon:'scroll',label:'Buy',act:'site-hunt',arg:'map',facts:['their map: ruins you have not found',RUIN.map+'g'],why:o.map?'You have their map':!map?'They have no map you lack':P.gold<RUIN.map?'Not enough gold':'',tip:'Buy their map: it shows ruins you have not found.'}]}},
    act:(s,o,a,arg,done)=>{if(a!=='site-hunt')return false;const y=G.siteSpy;
      if(arg==='talk'&&!(y&&y.s===s&&y.told)){s.note({told:true});const r=W.sites.filter(x=>x instanceof Ruins&&x!==s&&x.seen&&!x.looted).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
        done(r?'They swear the '+r.name+' to the '+compass(r.x-s.x,r.y-s.y)+' still hides its treasure, and that something guards it.':'They grumble that every ruin they know of is picked clean.')}
      else if(arg==='find'&&!o.sold){const c=gearPrice(o.find);if(P.gold>=c&&invAdd('gear',o.find,1)){P.gold-=c;o.sold=true;done('You buy their find: the '+ITEMS[o.find].n+', for '+c+' gold.')}}
      else if(arg==='map'&&!o.map&&P.gold>=RUIN.map){const r=ruinMap(s);if(r){P.gold-=RUIN.map;o.map=true;r.seen=true;done('Their map shows the '+r.name+' to the '+compass(r.x-s.x,r.y-s.y)+'. It is on your map now.')}}
      return true}},
  bandits:{w:2,land:{held:.8,wild:1.4},line:'Bandits have made the ruins their den.',make:(s,o)=>{o.s=occupantSite(s,'hideout')}},
  creatures:{w:1.5,clim:{frost:1.4,swamp:1.4},land:{held:.5,wild:1.6},line:'Something has made its lair in the deep cellars.',make:(s,o)=>{o.s=occupantSite(s,'cave')}},
  // (the restless dead risen in the cellars: a cave's lair of them, a Necromancer by UNDEAD.lead.ruin; none while the undead are off)
  restless:{get w(){return UNDEAD.on?1.2:0},clim:{swamp:1.4},land:{held:.6,wild:1.4},line:'Cold air breathes from the cellars, and something shuffles in the dark below.',
    make:(s,o,R)=>{const c=o.s=occupantSite(s,'cave');c.id='undead';c.lead=R()<UNDEAD.lead.ruin}},
  cultists:{w:1,clim:{swamp:2,desert:1.3},land:{held:.6,wild:1.4},line:'Robed cultists chant by torchlight in the old hall.',say:['robed figures by torchlight','cultists'],foes:['hedge','militia','militia'],make:(s,o,R)=>ruinFoes(o,R)},
  robbers:{w:1,land:{held:1.4,wild:.8},line:'Grave robbers dig in the old barrows by lantern light.',say:['figures digging by lantern light','grave robbers'],foes:['militia','archer'],make:(s,o,R)=>ruinFoes(o,R)},
  empty:{w:2,line:'Only wind in the stones.',page:s=>({body:pageFacts(['Nobody lives here now','others may come in '+Math.max(1,s.back-G.day)+' days'])})}
};
// a band of cultists or grave robbers (their kinds in turn); their page (what you can tell of them, Attack), and their fight
function ruinFoes(o,R){const F=RUIN_OCC[o.k].foes,n=RUIN.fight[0]+Math.floor(R()*(RUIN.fight[1]-RUIN.fight[0]+1));o.list=Array.from({length:n},(_,i)=>F[(i+Math.floor(R()*F.length))%F.length])}
const ruinFoesPage=(s,o)=>{const O=RUIN_OCC[o.k],pw=rating(o.list),pp=partyPower(),lk=looks(pw/Math.max(1,pp)),cs=Object.entries(countsOf(o.list)).map(([k,n])=>n+' × '+ST[k].n.toLowerCase()).join(', ');
  return{body:pageFacts([insight([O.say[0],cap1(roughly(o.list.length))+' '+O.say[1]+', <span class="'+lk[1]+'">'+lk[0].replace('They','they')+'</span>',cs+', power '+pw+' vs your '+pp],'know their strength'),'a purse and maybe a find, if you drive them out']),
    acts:[{icon:'attack',label:'Attack',act:'site-ask',facts:[insight(['what they are: unknown',lk[0].replace('They look ',''),'power '+pw+' vs '+pp],'know their strength')],tip:'Drive them out of the ruins. It asks you first.'}]}};
for(const k of ['cultists','robbers'])Object.assign(RUIN_OCC[k],{page:ruinFoesPage,
  act:(s,o,a,arg,done)=>{const O=RUIN_OCC[o.k];
    if(a==='site-ask'){railConfirm({title:'Attack the '+O.say[1]+'?',sub:s.name,text:'You drive them out of the ruins: '+roughly(o.list.length)+' of them.',facts:[insightLv()===2?'Power '+rating(o.list)+' vs your '+partyPower():looks(rating(o.list)/Math.max(1,partyPower()))[0]],confirm:['site-attack',null,'Attack'],back:['site-tab','home','Back']});return true}
    if(a==='site-attack'){G.site=null;startEncounter({kind:'ruin',mine:true,ref:s,list:o.list.slice(),allies:[],foes:[],word:O.say[1],title:cap1(O.say[1])+' in the '+s.name});return true}
    return false}});
// a ruin you have not found, the nearest (the hunters' map)
const ruinMap=s=>W.sites.filter(x=>x instanceof Ruins&&x!==s&&!x.seen).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0]||null;
// who comes this cycle: drawn by weight, seeded by the ruin and its cycle (never Math.random)
function ruinOccupant(s){const R=seeded((s.seed*7919+(s.cyc||0)*104729)>>>0),c=climAt(s.x,s.y),land=landHold(s.x,s.y)?'held':'wild',ks=Object.keys(RUIN_OCC),
    w=ks.map(k=>{const O=RUIN_OCC[k];return O.w*((O.clim||{})[c]??1)*((O.land||{})[land]??1)});
  let r=R()*w.reduce((a,b)=>a+b,0),k=ks[ks.length-1];for(let i=0;i<ks.length;i++){r-=w[i];if(r<0){k=ks[i];break}}
  const o={k};if(RUIN_OCC[k].make)RUIN_OCC[k].make(s,o,R);return o}
// occupants that are a site of their own: one of its kind on the ruin's point, of the ruin (within: its name, set before its setup
// reads it: a hideout's band), made as genSites makes one
// (where a place's own come out to a fight on the map, and a ruin's guardians go back in: its door; a ruin's, and theirs who lie
// within one, its entrance (lotdoors.js LotDoors site): a ruin's point lies among its walls and fallen stones (2026-12-26, ruins
// 64 px), where they could not walk, so its guardians never went back in)
const doorOutOf=s=>{const r=s instanceof Ruins?s:s.within?W.sites.find(x=>x instanceof Ruins&&x.x===s.x&&x.y===s.y):null,e=r&&r.entry();return e?{x:e.x,y:e.y}:s.door()};
function occupantSite(s,type,more){const o=Object.assign(Object.create(SITE_CLASS[type].prototype),{i:s.i,type,tx:s.tx,ty:s.ty,x:s.x,y:s.y,seed:s.seed,seen:true,cleared:false,back:0,within:s.name},more);o.setup(W.sites,climAt(s.x,s.y));return o}
class Ruins extends Site{
  // (its picture 64 px since 2026-12-26 (buildmodels.js ruins): the tiles under it (RUIN_FOOT) all open ground with nothing built on
  // them, so no wood's trees, no water and no road stand in its walls; the row before it open or road)
  static clear(tx,ty){const [x0,y0,w,h]=RUIN_FOOT;for(let j=y0;j<=y0+h;j++)for(let i=x0;i<x0+w;i++){const t=tAt(tx+i,ty+j);if(occAt(tx+i,ty+j)||t!==T_OPEN&&(j<y0+h||t!==T_ROAD))return false}return true}
  get screen(){const s=this.occSite;return s?s.screen:PAGE_SCREEN}
  setup(sites){this.name=unusedName(RUIN_NAMES,sites)}
  get form(){return RUIN_FORM[this.name]||'fort'}
  restore(){if(this.occ&&this.occ.s)siteOf(this.occ.s)}
  get chest(){return{gold:40,gear:.9,finds:'ruin'}}
  // its occupants that are a site of their own, while they hold it
  get occSite(){const o=this.occ;return this.looted&&!this.cleared&&o&&o.s&&!o.s.cleared?o.s:null}
  // the day: occupants gone (beaten, paid, chased off, helped: their site cleared, or gone) leave it empty a cooldown; then
  // (or when their cooldown is up) the next cycle's move in
  day(){this.settle();if(this.looted&&G.day>=this.back&&G.site!==this){this.cleared=false;this.cyc=(this.cyc||0)+1;this.back=G.day+this.T.respawn;this.occ=ruinOccupant(this)}}
  settle(){const o=this.occ;if(this.looted&&o&&!this.cleared&&(o.gone||o.s&&o.s.cleared)){this.cleared=true;this.back=G.day+this.T.respawn}}
  occGone(){this.occ.gone=true;this.settle()}
  enter(){this.settle();return super.enter()}
  about(r){const s=this.occSite;if(s&&s.screen===RAIL_SCREEN)return '<p>'+RUIN_OCC[this.occ.k].line+'</p>'+s.about(r);
    return '<p>Broken walls in the '+r.name.toLowerCase()+', older than any kingdom on your maps.</p><p class="muted">'+this.T.d+'</p>'}
  places(r){return this.occSite.places(r)}
  page(r,step){this.settle();const o=this.occ;
    if(this.cleared)return{body:this.about(r)+'<p>Only wind in the stones.</p>'+pageFacts(['Others may shelter here in '+Math.max(1,this.back-G.day)+' days'])};
    if(this.woke&&!this.looted){const m=this.awake();if(m)return this.wokePage(r,m);delete this.woke;this.free=true}
    if(this.guard)return this.guardPage(r);
    if(!this.looted)return this.treasurePage(r);
    const s=this.occSite,K=RUIN_OCC[o&&o.k||'empty'];if(s){const p=s.page(r,step);return{...p,body:'<p>'+K.line+'</p>'+p.body}}
    const p=K.page(this,o,r,step);return{...p,body:'<p>'+K.line+'</p>'+p.body}}
  // the treasure, its guardians asleep (what the carvings told: lore), the three checks as Insight shows them
  treasurePage(r){const y=this.lore(),w=this.stirs,aw=awareChance(),st=stealthChance(),lc=loreChance();
    return{body:this.about(r)+(w?'<p class="bad">Something stirs below… whatever guards the treasure is waking.</p>':'')+(y?'<div class="lab">What the carvings say</div>'+this.guardCards(y,'Asleep below, guarding the treasure'):'')+
        pageFacts(['A treasure, found only once',y?'guarded by '+monSay(this.guardList(y)):'guardians that may wake']),
      acts:[{icon:'ruin',label:w?'Search anyway':'Search',act:'site-search',facts:[w?'<span class="bad">they are stirring</span>':insight(['you may hear them stir',oddsWord(aw)+' to hear them stir',pct(aw)+' to hear them stir'],'know the odds'),insight(['you may go unheard',oddsWord(st)+' to go unheard',pct(st)+' unheard'],'know the odds')],
          tip:'Search the ruins for their treasure. Its guardians may wake: Scouting and Agility may warn you first, and you may still leave; Agility, the night and a band of '+RUIN.small+' or fewer help you take it unheard. Woken, they come out at you at once.'},
        {icon:'book',label:'Read',act:'site-lore',facts:[insight(['the old carvings',oddsWord(lc)+' to read them',pct(lc)+' to read them'],'know the odds'),'once a day'],why:this.loreTried()?(y?'You have read what guards it':'The carvings are too worn'):'',
          tip:'Read the carvings on its walls (Intellect): they tell what guards the treasure, how many and how strong.'}]}}
  // guardians you met and left: Attack or Leave, as you found them
  guardPage(r){const g=this.guard;
    return{body:this.about(r)+'<div class="lab">Guardians</div>'+this.guardCards(g,'Awake inside, guarding the treasure, not alert to you')+pageFacts(['Guardians: '+monSay(this.guardList(g))+', level '+g.lv]),
      acts:[{icon:'attack',label:'Attack',act:'site-ask',facts:['power '+this.guardPower(g)+' vs '+partyPower(),'the treasure beyond'],tip:'Go in and fight the guardians: awake, but not alert to you. Beaten, their treasure is yours. It asks you first.'}]}}
  // (its guardians {id, n, lv, lead}: who they are, monList)
  guardList(g){return monList(MONSTERS[g.id],g.n,g.lead)}
  guardPower(g){return rating(this.guardList(g),g.lv)}
  guardCards(g,role){return lairCards(this.guardList(g),role,['Level '+g.lv,'Power '+this.guardPower(g)+' vs your '+partyPower()])}
  // what the carvings told today (G.siteSpy: its rolls, kept for the fight); read them already
  lore(){const y=G.siteSpy;return y&&y.s===this&&y.ok&&y.id?y:null}
  loreTried(){const y=G.siteSpy;return !!(y&&y.s===this&&y.lore)}
  // (the restless dead guard the old treasure (the owner, 2026-12-03: "replace dire boar in ruins"), a Necromancer at their head by
  //  UNDEAD.lead.ruin; with the undead off, a beast of the land as before)
  guardRoll(){const U=UNDEAD.on,id=U?'undead':caveMonster(this.x,this.y);return{id,n:MONSTERS[id].count[1]+1,lv:monLevel()+1,lead:U&&Math.random()<UNDEAD.lead.ruin}}
  /* (woken as you search: out of its door onto the map, a band of beasts as any (W.monsters; ruin: this ruin's name; lead: their
     leader), fought there as any beast is (kind monster, from its door: worldbattle.js DoorOut); after, as many as are left stay
     about the ruin (its home) as beasts do, at you again as beasts are. Slain by you (monster:slain): the treasure (guardsSlain);
     gone otherwise: it lies unguarded (free); nothing to fight, back in at its door (walkHome) */
  rouse(g){G.site=null;delete this.guard;const d=doorOutOf(this),m=asMonster({id:g.id,x:d.x,y:d.y,hx:this.x,hy:this.y,lv:g.lv,n:this.guardList(g).length,t:0,a:0,cool:0,ruin:this.name,...(g.lead?{lead:true}:{})});
    W.monsters.push(m);this.woke=true;delete this.stirs;startEncounter({kind:'monster',ref:m,lv:m.lv,list:monsterTroops(m),door:d})}
  awake(){return W.monsters.find(m=>m.ruin===this.name&&m.n>0)||null}
  // (its guardians inside, awake but not alert to you (the owner, 2026-12-05: "you can go in if not alert and fight in there"): you
  // go in and fight them there; beaten, the treasure (lairWon); left, they are as many as are left (lairLost)
  guardFight(g){G.site=null;this.id=g.id;this.lv=g.lv;startEncounter({kind:'cave',ref:this,lv:g.lv,list:this.guardList(g),inside:Interior.pick(Interior.menOf(this))})}
  static of(m){return m?.ruin?W.sites.find(s=>s instanceof Ruins&&s.name===m.ruin)||null:null}
  /* (its guardians out with nothing to fight (BEAST_MIND): back to its door and in (the owner, 2026-12-05: "for monsters outside it
     should walk back inside"), far from you at once (farStep); inside, awake but not alert (guard: Attack, guardFight). Its door is its entrance (doorOutOf);
     a band the walls keep from it slips in after RUIN.late s on the way (homing). By the router's way (Router.travel), as every walker
     goes: straight at it, a band with water between stood at the bank till then (the Ruined Abbey's pond, 2026-12-28); no way at
     all, in at once. It faces as it walks. True once in */
  walkHome(m,d){const o=doorOutOf(this),x0=m.x,y0=m.y,r=Math.hypot(o.x-x0,o.y-y0);m.homing=(m.homing||0)+d;
    if(r<=RUIN.home||m.homing>RUIN.late||!Router.travel(m,o,Math.min(r,moveStep(Speed.pace('beastWander'),d))))return this.goIn(m);
    if(Math.hypot(m.x-x0,m.y-y0)>.01)m.a=Math.atan2(m.y-y0,m.x-x0);return false}
  goIn(m){W.monsters=W.monsters.filter(x=>x!==m);delete this.woke;if(!this.looted&&m.n>0)this.guard={id:m.id,n:m.n,lv:m.lv,...(m.lead?{lead:true}:{})};return true}
  guardsSlain(){delete this.woke;if(this.looted)return;const x=this.lairWon();worldEmit('site:cleared',{site:this});log('In '+this.name+','+x.replace(/<[^>]+>/g,''),'good')}
  // (its guardians out about it: who and how many; Leave, or meet them on the map)
  wokePage(r,m){return{body:this.about(r)+'<p class="bad">Its guardians are awake and about the ruins: '+monSay(monsterTroops(m))+', level '+m.lv+'. Beat them and the treasure is yours.</p>'+pageFacts(['Power '+monPower(m)+' vs your '+partyPower()])}}
  // searching: woken (unless you hear them first: stirs, or go unheard), the fight at once; else the chest or the old lore; its
  // guardians gone (free), the chest
  search(done){const r=Math.random(),wake=!this.free&&(this.stirs||r<RUIN.wake);if(this.free)return this.loot(done,'Its guardians gone, the treasure lies unguarded: under a fallen slab you find a sealed chest.',true);
    if(wake&&!this.stirs&&Math.random()<awareChance()){this.stirs=true;train('scout',3);return done('Something stirs below… Your scouts hear it first: whatever guards the treasure is waking. Search anyway, or leave.')}
    if(wake&&Math.random()>=stealthChance()){log('Stones shift in the dark. The guardians wake!','bad');return this.rouse(this.lore()||this.guardRoll())}
    if(wake)return this.loot(done,'Soft-footed, your people slip past the guardians and lift a sealed chest from under their noses.',true);
    if(r<RUIN.chest)return this.loot(done,'Under a fallen slab you find a sealed chest.',true);
    gainXp(30,'lore');P.renown+=2;this.loot(done,'No treasure, but the carvings tell of the old kings. You learn much. (+30 XP, +2 renown)')}
  // (searched: its treasure taken (chest: a chest found), the ruin empty a cooldown)
  loot(done,say,chest){delete this.stirs;delete this.free;this.looted=true;this.cleared=true;this.back=G.day+this.T.respawn;chest?KnackPlay.chest(this,say,done):done(say)}
  // the guardians beaten (engage.js ON_WIN.cave): their treasure, for sure; left or beaten by them, it remembers them
  lairWon(){delete this.guard;delete this.stirs;this.looted=true;const x=' Beyond them lies the treasure.'+siteChest(this);clearPlace(this,this.T.respawn);return x}
  lairLost(e){const M=MONSTERS[this.id];if(!this.looted)this.guard={id:this.id,n:Math.max(1,e.list.length),lv:e.lv,lead:!!M.lead&&e.list.includes(M.lead)}}
  // the cultists or grave robbers beaten (ON_WIN.ruin): their purse, and the ruins empty
  occWon(e){const g=rint(10,25)+3*e.list.length;P.gold+=g;this.occGone();return ' They leave behind a purse of '+g+' gold.'}
  act(a,arg,done){
    if(this.guard){if(a==='site-ask'){const g=this.guard;railConfirm({title:'Attack the guardians?',sub:this.name,text:monSay(this.guardList(g))+' (level '+g.lv+') stand between you and the treasure.',
        facts:['Power '+this.guardPower(g)+' vs your '+partyPower()],confirm:['site-fight',null,'Attack'],back:['site-tab','home','Back']});return true}
      if(a==='site-fight'){this.guardFight(this.guard);return true}return false}
    if(!this.looted){if(this.woke&&this.awake())return false;
      if(a==='site-search'){this.search(done);return true}
      if(a==='site-lore'&&!this.loreTried()){const ok=Math.random()<loreChance(),g=ok&&(this.lore()||this.guardRoll());this.note({lore:true,ok,...(g||{})});
        done(ok?'The carvings warn of what sleeps below: '+monSay(this.guardList(g))+', level '+g.lv+'.':'The carvings are too worn to read.');return true}
      return false}
    if(this.cleared)return false;const s=this.occSite;if(s)return s.act(a,arg,done);
    const o=this.occ,K=o&&RUIN_OCC[o.k];return !!(K&&K.act&&K.act(this,o,a,arg,done))}
}
// (a ruin's guardians, out on the map, slain by you: its treasure, Ruins#guardsSlain)
worldOn('monster:slain',d=>{const m=d?.monster;if(m?.ruin)W.sites.find(s=>s instanceof Ruins&&s.name===m.ruin)?.guardsSlain()});

/* a crypt (the owner, 2026-12-03: undead "in the ruins or caves or dugeons, crypts"): the restless dead's own (data/undead.js), a
   mausoleum, a barrow or a dungeon's stair by its seed (look: seed % 3, as engine/buildmodels.js crypt draws it; its name by it,
   CRYPT_NAMES), on open ground as ruins stand. Inside a cave's ways (fought in its cellars, battle/interior.js), a Necromancer
   always at their head and UNDEAD.crypt.more more of them than a cave holds; its grave goods a ruin's chest. (Tomb: world/lineage.js
   Crypt is a great house's.) */
class Tomb extends Cave{
  static ground(tx,ty){return tAt(tx,ty)===T_OPEN}
  // (its picture two tiles wide and deep, structures.js siteSprite: no road on the tiles round it it may stand on)
  static clear(tx,ty){if(!Site.clear(tx,ty))return false;for(let j=-1;j<=0;j++)for(let i=-1;i<=1;i++)if(tAt(tx+i,ty+j)===T_ROAD)return false;return true}
  static point(tx,ty){return Site.point(tx,ty)}
  static reachRow(ty){return ty}
  get look(){return(this.seed%3+3)%3}
  setup(sites){this.name=unusedName(CRYPT_NAMES[this.look],sites);this.stir()}
  returned(){this.stir()}
  stir(){this.id='undead';this.lead=true}
  get mouth(){return false}
  box(box){box(this,this.x-12,this.y-16,this.x+12,this.y+8)}
  get lairN(){return super.lairN+UNDEAD.crypt.more}
  get chest(){return{gold:30,gear:.85,finds:'ruin'}}
  where(r){return ['A stone mausoleum','A grassed barrow','A dungeon’s stair'][this.look]+' in the '+r.name.toLowerCase()+'. '}
  get sign(){return 'The air is cold at its door, and old bones lie about it'}
  alarm(){G.site=null;log(UNDEAD.meet,'bad');caveFight(this,null,null,true)}
}

// a shrine: pray once a week to recover, or leave an offering (its two choices: story/choice.js Choices, s the shrine; its
// page's key actions send site-pray with their place, 0 or 1)
const SHRINE_CHOICES=Choice.list([
  {icon:'altar',label:'Pray',need:s=>s.prayWait(),tip:'Kneel at the altar: your stamina and mana come back, some health, morale +6. Once a week.',
    out:s=>({vitals:'rest',morale:{n:6,min:0,max:100},say:'You kneel at the '+s.name+'. Your strength returns.'})},
  {icon:'gold',label:'Offer 25g',need:s=>s.prayWait()||(P.gold<25?'Not enough gold':''),tip:'Leave 25 gold on the offering stone: fully restored, morale +10, +40 XP. Once a week.',
    out:s=>({gold:-25,vitals:'full',morale:{n:10,min:0,max:100},xp:40,say:'You leave 25 gold at the '+s.name+'. Warmth runs through you. (+40 XP)'})}]);
class Shrine extends Site{
  get screen(){return PAGE_SCREEN}
  setup(sites,clim){this.name=SHRINE_NAMES[terrAt(this.x,this.y)===T_FOREST?'forest':clim]}
  get empties(){return false}
  about(r){return '<p>The '+this.name+' stands alone in the '+r.name.toLowerCase()+'. Old offerings lie at its foot.</p><p class="muted">'+this.T.d+'</p>'}
  // (why you may not pray yet: '' once a week has passed)
  prayWait(){return G.day>=this.back?'':'Wait '+(this.back-G.day)+' more days'}
  page(r){const ready=G.day>=this.back;
    return{body:this.about(r)+'<ul class="tnotes"><li>Pray at the altar: your stamina and mana restored, some health, morale +6.</li><li>Leave 25 gold on the offering stone: fully restored, morale +10, +40 XP.</li><li>'+(ready?'You may pray: once a week.':'<span class="gold">You may pray again in '+(this.back-G.day)+' days.</span>')+'</li></ul>',
      acts:CHOICE_PAGE.buttons(SHRINE_CHOICES,this,'site-pray')}}
  // (arg 1: the offering, anything else the prayer; then a week before the next. Its page closes on the map, where its light flows
  // into your men (gfx/blessing.js BlessFx; the owner, 2026-11-13: "make a cool animations flow into the units"), its words in the log)
  act(a,arg,done){
    if(a!=='site-pray'||G.day<this.back)return false;const offer=arg==='1';
    if(offer&&P.gold<25)return true;const m=SHRINE_CHOICES[offer?1:0].perform(this);this.back=G.day+7;
    G.site=null;G.siteHire=null;G.siteMsg='';G.mode='world';hidePanel();log(m.replace(/<[^>]+>/g,''));updateHUD(true);BlessFx.start(this);saveGame(true);return true}
}

/* a bandit lair, a hideout or a camp: a chieftain and his raiders. Clicked, it opens its page: what you can see from outside
   (guess: about how many, how strong they look, the talk of their loot; its chieftain is known by name), Scout for the truth
   (the fight's foes rolled then: the fight is the one they saw), Attack (it asks first: the fight as walking in always made it),
   Parley (pay them to break camp, or make them yield if they fear you: parley.js lairPay, lairYield, lairFate), Leave. Cleared,
   it lies empty. A new chief takes it when it returns */
class Lair extends Site{
  get screen(){return PAGE_SCREEN}
  get scouts(){return true}
  get emptyPage(){return true}
  get bandKind(){return this.band||'bandits'}
  // (its band's own rag, as its bands carry on the road: sprites.js BAND_FLAG)
  flag(){return{k:'rag',col:BAND_FLAG[this.bandKind]||BAND_FLAG.bandits,dev:'skull'}}
  returned(){this.ld=newChief(this.bandKind,this.newLv()+Math.floor(G.day/30));this.hoard=null}
  // whether band b may shelter here by night (world.js campNear): a bandit camp takes any band but goblins
  shelters(b){return b.kind!=='goblins'}
  // a new chieftain's level (before the days add theirs); its plunder past every camp's (engage.js ON_WIN camp): none, a line
  // for the victory panel; what your scouts say of its loot (n: how many they saw)
  newLv(){return rint(1,3)}
  plunder(res){return ''}
  lootSay(n){return 'about '+(n*4+25)+' gold in their purses, likely a piece of gear (4 in 5)'}
  box(box,camp){camp(this,siteSprite(this))}
  // (who lives here (LAIR_LIFE: a bandit camp's, a hideout's; null where none live, its fighters rolled at the fight); its first
  //  count, by its seed (its residents' first count: world/sitelife.js ensure), and how many it holds now, filling up as the days go)
  get life(){return null}
  lifeBase(){const L=this.life,R=seeded((this.seed||1)*997+71);return L.n[0]+Math.floor(R()*(L.n[1]-L.n[0]+1))}
  lifeTarget(){const L=this.life;return Math.min(L.most,this.lifeBase()+Math.floor(G.day/L.grow))}
  // (how many live here: its residents as SiteLife keeps them, read only (none made for the drawing: they are made when you come
  //  near, SiteLife.ensure), else how many it holds; where none live, as scouts would count them (its size0, more as the days go))
  get people(){const L=this.life;if(!L)return this.size0+Math.floor(G.day/15);const b=this.residents;
    return b&&b.people.length?b.people.filter(p=>p.hp>0&&!p.away&&p.fighter!==false).length:this.lifeTarget()}
  // (their tents: a tent for every LAIR_TENTS.per of them, as many as its layout holds)
  get tents(){const T=LAIR_TENTS,L=this.life;return Math.max(1,Math.min(L?L.tents:T.most,Math.ceil(this.people/T.per)))}
  // the bands sheltering here are parties (a save keeps them as plain counts)
  restore(){if(this.bands)this.bands.forEach(asParty)}
  // the bands sheltering here tonight, as one list
  sheltering(){return (this.bands||[]).flatMap(b=>b.troops)}
  // everyone you would fight: its own (as scouted, or rolled for a parley) and those sheltering; their power
  all(own){return own.concat(this.sheltering())}
  power(list){return rating(list,chiefLv(this))}
  // from outside: about how many (the middle of what they may be, and the bands sheltering), how strong they look (that many
  // middling raiders and their chieftain, at its level)
  guess(){const list=Array(this.life?Math.max(0,this.people-1):this.size0+Math.floor(G.day/15)).fill('militia').concat('chief',this.sheltering());return{n:list.length,pw:this.power(list)}}
  spyRoll(){return{list:this.foes()}}
  spyLine(){const l=this.all(this.spied().list);return 'Your scouts crawl back unseen: '+l.length+' of them, power '+this.power(l)+'.'}
  alarm(){log('A sentry shouts: your scouts are seen. They come out for you!','bad');this.fight(false,null,null,true)}
  // the fight (mine: you started it, and may still call it off), its own fighters as scouted, or rolled now as walking in did (out:
  // they come out at you, fought on the map from its door)
  fight(mine,own,inside,out){if(this.residents)delete this.residents.spare;G.site=null;G.youAttack=mine;this.deal=null;this.attack(own,inside,out)}
  page(r,step){const s=this,y=s.spied(),g=s.guess(),ld=s.ld,band=LAIR_SAY[s.bandKind];
    if(s.cleared){const h=s.hoardNow,full=h&&(h.gold||h.gear);return{body:'<p>The '+s.T.n.toLowerCase()+' lies empty: cold fires and trampled ground.'+(s.back>G.day?' Others will gather here again in '+Math.max(1,s.back-G.day)+' days.':'')+'</p>'+(full?'<p>Their stash still holds their hoard.</p>':''),
      acts:full?[{icon:'gold',label:'Take their hoard',act:'site-hoard',facts:[h.gold+' gold',h.gear?h.gear+' gear':'no gear'],tip:'Empty their stash before others gather here: their gold and the gear they took on the roads.'}]:[]}}
    const yl=G.siteSpy&&G.siteSpy.s===s&&G.siteSpy.yielded;
    if(yl){const n=yl.length,tb=CONDUCT.takeBrigands;
      return{title:'They yield',msg:'',body:'<p>They throw down their weapons'+(ld?', '+ld.name+' with them':'')+'. What becomes of them?</p><p class="muted">Brigands in your ranks lower morale and every realm’s opinion of you. Setting them free is merciful, but the roads stay dangerous.</p>',
        acts:[{icon:'prisoners',label:'Take them prisoner',act:'site-fate',arg:'cage',facts:[Math.min(n,Math.max(0,prisonCap()-prisonerCount()))+' fit','and their plunder'],why:prisonerCount()>=prisonCap()?'No room for prisoners':''},
          {icon:'troops',label:'Into your band',act:'site-fate',arg:'join',facts:[Math.min(n,Math.max(0,partyRoom()))+' join','morale −'+tb.morale+', honor −'+tb.honorAll],why:partyRoom()<1?'Your band is full':''},
          {icon:'truce',label:'Let them go',act:'site-fate',arg:'free',facts:['disarmed','renown +1']}],close:['site-fate','free','Let them go']}}
    if(LairDeal.open(s))return LAIR_DEAL.places[step]?LairDeal.page(s,step):LairDeal.home(s);// (you are in to deal: world/lairdeal.js)
    if(step==='parley'){const pw=y?s.power(s.all(y.list)):g.pw,afraid=stance(pw)==='afraid',ch=Math.round(yieldChance({power:()=>pw},'band')*100),tb=tribute(s);
      return{title:'Parley',body:'<p>You ride up with a white rag on a spear. '+(ld?ld.name+' steps out':'Their chieftain steps out')+' to hear you, '+roughly(g.n)+' at '+pr(ld).his+' back.</p>'+(s.bandKind==='goblins'?'<p class="muted">'+(goblinTongueSay(true)||'They jabber at you in their own tongue; no one with you understands a word.')+'</p>':''),
        acts:[{icon:'gold',label:'Pay them to go',act:'site-pay',facts:[tb+'g','they break camp'],why:goblinTongueWhy(s.bandKind==='goblins')||(P.gold<tb?'Not enough gold':''),tip:'Buy them off: '+tb+' gold and they break camp and ride away, any bands sheltering with them. No fight, no loot, no bounty; the place lies empty for a while.'},
          LairDeal.can(s)&&{icon:'sack',label:'Come to deal',act:'site-deal',facts:[LairDeal.toll(s)+'g','their fence, men and cage, '+LAIR_DEAL.hours+' hours'],why:P.gold<LairDeal.toll(s)?'Not enough gold':'',tip:'Pay their toll and they let you in to deal: a fence for your loot, men for hire, buyers for your prisoners. Nobody comes for you while you are in.'},
          {icon:'prisoners',label:'Demand surrender',act:'site-yield',facts:[afraid?insight(['they might yield, or not',oddsWord(ch/100)+' they yield',ch+'% they yield'],'know the odds'):'they do not fear you','else they fight'],why:goblinTongueWhy(s.bandKind==='goblins')||(G.siteSpy?.s===s&&G.siteSpy.refused?'They have given you their answer today':afraid?'':'They do not fear you: it takes about twice their strength'),tip:'Call on them to yield, as a cornered band would. If they do, you choose their fate: prisoners, recruits or let go. If not, they fight.'}],
        note:'They '+(afraid?'eye your band warily.':'laugh at your band.'),back:['site-tab','home','Back']}}
    const all=y&&s.all(y.list),pw=all?s.power(all):g.pw,lk=looks(pw/Math.max(1,partyPower()));
    return{body:'<p class="muted">'+s.T.d+'</p>'+Prisons.siteNote(s)+(y?'<div class="lab">What your scouts saw</div>'+railCards(Object.entries(countsOf(all)).map(([k,n])=>({pic:portrait(k),name:k==='chief'&&ld?chiefLabel(ld):ST[k].n,role:k==='chief'?'Their chieftain, bounty '+bountyOf(ld)+'g':'Tier '+ST[k].tier,n})))+
        '<ul class="tnotes"><li>Power <b>'+pw+'</b> vs your '+partyPower()+'.</li><li>Loot: '+s.lootSay(all.length)+', and '+(ld?ld.name:'their chieftain')+' to take captive ('+bountyOf(ld)+'g bounty).</li></ul>':
        pageFacts([insight([band+' in their tents',cap1(roughly(g.n))+' '+band.toLowerCase(),g.n+' '+band.toLowerCase()+' and their chieftain'],'know their numbers')+(s.sheltering().length?', bands among them sheltering for the night':''),
          insight([null,'<span class="'+lk[1]+'">'+lk[0].replace('They','they')+'</span>','power '+g.pw+' vs your '+partyPower()],'know their strength')])+
        '<ul class="tnotes"><li>Led by '+(ld?chiefLabel(ld)+', '+bountyOf(ld)+' gold on '+pr(ld).his+' head':'a chieftain')+'.</li><li>Talk of plunder piled in the tents.</li></ul>'),
      acts:[s.scoutDeed(),{icon:'attack',label:'Attack',act:'site-ask',facts:[y?'power '+pw+' vs '+partyPower():insight(['what waits inside: unknown',lk[0].replace('They look ',''),'power about '+pw+' vs '+partyPower()],'know their strength')],tip:'Storm it: its fighters, its chieftain and any band sheltering there. It asks you first.'},
        {icon:'truce',label:'Parley',act:'site-tab',arg:'parley',facts:['pay them off','or make them yield'],tip:'Talk: pay them to break camp, or, if they fear you, demand their surrender.'}]}}
  act(a,arg,done){if(super.act(a,arg,done))return true;if(a==='site-hoard'&&this.cleared&&this.hoardNow){KnackPlay.stash((k,say)=>done(this.takeHoard(k)+say));return true}if(this.cleared)return false;const s=this,y=s.spied();if(LairDeal.act(s,a,arg,done))return true;
    if(a==='site-ask'&&INTERIOR.on&&s instanceof Hideout&&(s.tunnel||s.within)){Interior.show(s);return true}// (a bandit lair, or a den in ruins, is stormed inside: who goes in with you, battle/interior.js)
    if(a==='site-ask'){const g=s.guess(),all=y&&s.all(y.list);railConfirm({title:'Attack the '+s.T.n.toLowerCase()+'?',sub:s.name,text:'You storm it: '+(all?all.length+' fighters':roughly(g.n)+' of them, as far as you can tell')+', their chieftain at their head.',
      facts:[all?'Power '+s.power(all)+' vs your '+partyPower():insight([null,looks(g.pw/Math.max(1,partyPower()))[0],'Power about '+g.pw+' vs your '+partyPower()],'know their strength'),'You may still call it off before the first blow'],confirm:['site-attack',null,'Attack'],back:['site-tab','home','Back']});return true}
    if(a==='site-attack'){s.fight(true,y&&y.list);return true}
    if((a==='site-pay'||a==='site-yield')&&goblinTongueWhy(s.bandKind==='goblins'))return true;
    if(a==='site-pay'){const m=lairPay(s);if(m){G.siteTab=null;done(m)}return true}
    if(a==='site-yield'){const m=lairYield(s);if(m){G.siteTab='yield';done(m)}return true}
    if(a==='site-fate'){const yl=G.siteSpy&&G.siteSpy.s===s&&G.siteSpy.yielded;if(yl){G.siteTab=null;G.site=null;G.siteHire=null;lairFate(s,yl,arg)}return true}// (their fate's end: the spoils window, the page left)
    return false}
}
/* where a hideout stands (the owner, 2026-10-23: "bandit and raider hideouts should spawn far away from holdings, mostly found in
   wilderness areas"): on the wild land (wildLand), far tiles or more from every holding and road from every road, track and
   ford (an estate's too), a hamlet's hamlet tiles (its few folk keep them back less far); of draw tiles drawn from it, one on clear ground and wild (wildGround) first. Wild: woods, hills or
   peaks rough of the tiles within near of it (a clearing in the wilds), or deep in the swamp or the desert (its climate deep
   tiles out every way). Another hideout 20 tiles off at least (SITE_GAP). How many: by the wild land (data/world.js DENSITY) */
const HIDEOUT_PLACE={far:22,hamlet:18,road:8,draw:48,near:10,rough:.2,deep:6};
// the wild land of the world in: at (a byte a tile: 1 on it), list (its tiles), n; kept on the map till its holdings or roads
// change (an estate's track laid or lifted: as data/world.js worldRoads; never on its lists or hashes)
function wildLand(){const m=WM,R=m.roads||[],key=TOWNS.length+' '+R.length+' '+R.reduce((n,r)=>n+r.path.length,0);if(m._wild&&m._wild.key===key)return m._wild;
  const H=HIDEOUT_PLACE,at=new Uint8Array(MW*MH),stamp=(x,y,r)=>{for(let j=1-r;j<r;j++)for(let i=1-r;i<r;i++)if(i*i+j*j<r*r&&x+i>=0&&y+j>=0&&x+i<MW&&y+j<MH)at[(y+j)*MW+x+i]=2};
  for(let i=0;i<at.length;i++)if(tiles[i]===T_ROAD||tiles[i]===T_FORD)stamp(i%MW,(i-i%MW)/MW,H.road);
  for(const t of TOWNS)stamp(t.tx,t.ty,t.T.tier<=1?H.hamlet:H.far);// (a hamlet's few folk keep the wilds back less far)
  const list=[];for(let i=0;i<at.length;i++){if(at[i]){at[i]=0;continue}const k=tiles[i];if(k===T_OPEN||k===T_FOREST||k===T_HILL){at[i]=1;list.push(i)}}
  Object.defineProperty(m,'_wild',{value:{key,at,list,n:list.length},configurable:true,writable:true});return m._wild}
// (a clearing in the wilds, or deep in the swamp or the desert: HIDEOUT_PLACE)
function wildGround(tx,ty){const H=HIDEOUT_PLACE,c=climate[ty*MW+tx];let n=0,r=0;
  for(let j=-H.near;j<=H.near;j++)for(let i=-H.near;i<=H.near;i++)if(i*i+j*j<=H.near*H.near){const k=tAt(tx+i,ty+j);n++;if(k===T_FOREST||k===T_HILL||k===T_MOUNT)r++}
  if(r>=n*H.rough)return true;if(c!==CLIM.swamp&&c!==CLIM.desert)return false;
  for(let a=0;a<8;a++){const x=tx+Math.round(Math.cos(a*Math.PI/4)*H.deep),y=ty+Math.round(Math.sin(a*Math.PI/4)*H.deep);if(x<0||y<0||x>=MW||y>=MH||climate[y*MW+x]!==c)return false}
  return true}
/* a hideout: deep in the wilds (HIDEOUT_PLACE), its raiders by the climate; it keeps clear of the estates (lots.js). Its band
   (HIDEOUT_BAND, the owner, 2026-10-23: finding one is an expedition): den, a hideout of its own: a bigger garrison, a stronger
   chieftain, richer plunder; ruin, bandits in searched ruins (within): as a hideout was. size0: how many its look counts on;
   foes: [from, to] (+1 every 15 days); chief: its chieftain's level [from, to]; gold: its plunder's gold x; gear: the chance
   of another piece of gear past a camp's (4 in 5; the den's 1.5 x: 1.2 a fight) */
// (a bandit lair: the share of hideouts that are (salt: its hash's), the hills or peaks within r tiles of it that make its mouth a cave; its type's words)
const HIDEOUT_LAIR={share:.45,salt:7171,r:3,hills:4,names:{bandits:'Bandit lair',raiders:'Raider tunnels',bog:'Bog raider warren'},T:{n:'Bandit lair',ico:'cave',col:'#e0605a',respawn:10,d:'Bandits and their chieftain, dug in underground, their plunder deep in its tunnels.'}};
const CAMP_WORN={on:true,days:7};// (a camp's losses kept after you withdrew: Lair worn, keep)
/* a bandit camp's or a hideout's tents by how many live there (the owner, 2026-11-25: "The bandit camps or hideout should be scale based on
   their population"; Lair tents): a tent for every per of them, at least one, at most most (the hideout's layout holds six) */
const LAIR_TENTS={per:3,most:6};
/* who lives at a bandit camp and a hideout (the owner, 2026-11-25: "Hideout should be the same as camp, while camp is smaller around
   1-6 men, hideout is bigger and more stationed with more population"; world/sitelife.js): its residents, each one a person kept
   (their wounds, their routines, the raids they ride out on; the bands shelter in both by night). n: how many it starts with
   (its chieftain one of them), by its seed; grow: days for each one more who joins, to most; tents: as many as its layout holds;
   ring: where they live round its point [dx, dy, rx, ry] (its fire). A hideout in old ruins, or the goblins' camp, keeps the
   fighters rolled at the fight */
/* a hideout spread over its ground as a little holding of its own (the owner, 2026-11-25: "Can hideout spread more? Not just a fixed
   space, just like a mini holding for bandit factions with smaller area"; Hideout layout): round its stockade its places, each on
   its own two by two tiles of open ground r tiles from it (between the two), gap tiles apart: its lookout on the highest of them, its
   pen, its cage and its stash (kinds: their pictures, engine/buildmodels.js); worn ground under them and paths to them (gfx/worldart.js
   worldArtPlan: yard, path). Its people keep to them (world/sitelife.js post). A hideout dug in (a lair), or in old ruins, has none */
/* find: where a place looks for its ground, in turn: [how far out, among the trees too]: open ground within r, then a clearing cut in
   the woods there (nothing grows on its ground: worldart.js), then further out. (2026-12-31: a hideout in a small glade or among
   streams was left without its cage and stash, so with no prisoners and no plunder) */
/* strong: a hideout of at least at people (its first count, or grown to it: Hideout grade, built) a stronghold (n): a second lookout
   (places) and a gate over its stockade's way in (gate: its point off the hideout's); its places kept should it lose men */
const LAIR_SPREAD={on:true,places:['look','pen','cage','stash'],r:[3,6],find:[[6,false],[6,true],[9,true]],gap:1,kinds:{look:'banditlook',look2:'banditlook',pen:'banditpen',cage:'banditcage',stash:'banditstash',gate:'banditgate'},
  strong:{at:14,places:['look2'],gate:[8,1],n:'Bandit stronghold'},
  yard:{r:[30,22],amt:.45,clear:[36,30]},place:{r:[14,10],amt:.5,clear:[18,15]},path:{r:3,amt:.4,step:5}};
const LAIR_LAYOUT=new WeakMap();
/* a hideout's hoard (the owner, 2026-11-25: the stash holding the real plunder; Hideout hoardNow, takeHoard, atStash; StashSpot): its
   gold and pieces of gear in its stash (LAIR_SPREAD's place), its first by its seed (gold, gear) and its people (per a head), more
   as its raiders come home (raid: gold, the chance of a piece), at most most. Beaten, they have only their purses on them; the
   hoard is yours while the place lies empty. Taken while they are there: unseen by any of them awake, yours, found gone by day
   (find: hours after, at the earliest; the camp roused); seen, they come for you. Paid off, they take it with them */
const LAIR_HOARD={on:true,gold:[40,90],per:6,gear:[1,2],raid:{gold:[15,40],gear:.3},most:{gold:800,gear:6},find:1,near:600};
const LAIR_LIFE={camp:{n:[1,4],grow:30,most:6,tents:2,ring:[8,0,14,7]},hideout:{n:[10,14],grow:15,most:16,tents:6,ring:[8,-16,18,9]}};
const HIDEOUT_BAND={den:{size0:8,foes:[7,9],chief:[2,5],gold:1.5,gear:.4},ruin:{size0:6,foes:[5,7],chief:[1,3],gold:1,gear:0}};
// (hills or peaks within HIDEOUT_LAIR.r tiles of a tile, HIDEOUT_LAIR.hills of them at least: a lair's mouth a cave in the hillside)
function hillyAt(tx,ty){let n=0;const r=HIDEOUT_LAIR.r;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=tAt(tx+i,ty+j);if(k===T_HILL||k===T_MOUNT)n++}return n>=HIDEOUT_LAIR.hills}
class Hideout extends Lair{
  // (wild ground first (wildGround), for half of siteSpot's tries: its pick's best of a few draws, once the gaps to the other sites
  // took it, fell back to plain clear ground, so barely more than half stood in the wilds)
  static wildFirst=true;
  static ground(tx,ty){return wildLand().at[ty*MW+tx]===1}
  static clear(tx,ty){return campClear('hideout',tx,ty)}
  static fits(tx,ty){return !estateNear(tx,ty,BANDIT_GAP)}
  // (of HIDEOUT_PLACE draw tiles of the wild land: the first clear and wild, else the first clear, else the last)
  static pick(){const L=wildLand().list;if(!L.length)return super.pick();let best=null,bs=-1;
    for(let k=0;k<HIDEOUT_PLACE.draw&&bs<3;k++){const i=L[rint(0,L.length-1)],tx=i%MW,ty=(i-tx)/MW,c=this.clear(tx,ty),sc=c?wildGround(tx,ty)?3:2:1;if(sc>bs){bs=sc;best=[tx,ty]}}
    return best}
  get tune(){return HIDEOUT_BAND[this.within?'ruin':'den']}
  /* (the owner, 2026-11-06: two kinds of hideout) a bandit hideout, a camp of tents in a ring of stakes, fought on the map as a
     camp; or a bandit lair (HIDEOUT_LAIR.share of them, by a hash of its tile: no draw, never saved), its mouth a cave in the
     hillside where hills or peaks stand by it, else a timbered tunnel dug into the ground, fought inside (battle/interior.js) */
  get lairLook(){if(this.within||hash(this.tx,this.ty,HIDEOUT_LAIR.salt)>=HIDEOUT_LAIR.share)return null;return this.hilly?'cave':'tunnel'}
  // (hills or peaks round it: HIDEOUT_LAIR.hills of them within r tiles)
  get hilly(){return hillyAt(this.tx,this.ty)}
  get tunnel(){return !!this.lairLook}
  get T(){return this.tunnel?HIDEOUT_LAIR.T:SITE_TYPES[this.type]}
  // (a lair its own name: HIDEOUT_LAIR.names)
  setup(sites,clim){this.band=clim==='desert'?'raiders':clim==='swamp'?'bog':'bandits';this.name=(this.tunnel?HIDEOUT_LAIR.names:HIDEOUT_NAMES)[this.band];this.bands=[];this.ld=newChief(this.band,this.newLv(),sites)}
  newLv(){return rint(...this.tune.chief)}
  get size0(){return this.tune.size0}
  // (its residents: a den's in the wilds; none in old ruins, nor a goblin camp's)
  get life(){return this.within?null:LAIR_LIFE.hideout}
  // (its grade: 1 a stronghold, by its first count (its seed) or once it grew to LAIR_SPREAD.strong.at (built, kept with it))
  get grade(){return this.built||this.life&&!this.tunnel&&this.lifeBase()>=LAIR_SPREAD.strong.at?1:0}
  get T(){const t=this.tunnel?HIDEOUT_LAIR.T:SITE_TYPES[this.type];return this.grade&&!this.tunnel?{...t,n:LAIR_SPREAD.strong.n}:t}
  // (grown to a stronghold's count: built one, its places laid again and the ground under them painted again)
  strengthen(){if(this.grade||!this.life||this.tunnel)return;const b=this.residents;if(!b||b.people.filter(p=>p.hp>0).length<LAIR_SPREAD.strong.at)return;
    this.built=1;LAIR_LAYOUT.delete(this);if(typeof WorldArt!=='undefined')WorldArt.invalidate({x:this.tx-8,y:this.ty-8,w:17,h:17});
    if(this.known())log('The '+this.name+' has grown into a stronghold: a second lookout, a gate over its way in.','bad')}
  // (its stash (LAIR_HOARD): the place of its hoard; none for a lair, a den in ruins, or one its ground had no room for)
  stashAt(){return LAIR_HOARD.on&&this.life&&!this.tunnel?this.layout().find(q=>q.k==='stash')||null:null}
  // (its hoard {gold, gear}: made by its seed and its people the first time it is asked, again for each band that takes it)
  get hoardNow(){if(!this.stashAt())return null;if(!this.hoard){const H=LAIR_HOARD,R=seeded((this.seed||1)*983+(this.back|0)*7+11);
    this.hoard={gold:H.gold[0]+Math.floor(R()*(H.gold[1]-H.gold[0]+1))+H.per*this.lifeBase(),gear:H.gear[0]+Math.floor(R()*(H.gear[1]-H.gear[0]+1))}}return this.hoard}
  // (its raiders home: what they took on the road into the hoard, by its seed and the day)
  addHoard(){const h=this.hoardNow;if(!h)return;const H=LAIR_HOARD,R=seeded((this.seed||1)*977+G.day*31+(h.gold|0));
    h.gold=Math.min(H.most.gold,h.gold+H.raid.gold[0]+Math.floor(R()*(H.raid.gold[1]-H.raid.gold[0]+1)));if(R()<H.raid.gear)h.gear=Math.min(H.most.gear,h.gear+1)}
  // (what is in it, in words)
  hoardSay(h=this.hoardNow){return h.gold+' gold'+(h.gear?' and '+h.gear+' piece'+(h.gear>1?'s':'')+' of gear':'')}
  // (its hoard into your purse and your bag (your Looting's share, as a fight's spoils), the stash bare; a line)
  takeHoard(k=1){const h=this.hoardNow;if(!h||!h.gold&&!h.gear)return 'Their stash is bare.';const g=Math.round(h.gold*(1+tm('loot'))*k),got=[];let left=0;
    P.gold+=g;for(let i=0;i<h.gear;i++){const id=randomGear(0,gearTop());if(invAdd('gear',id,1))got.push('<span style="color:'+RARITY[ITEMS[id].r]+'">'+ITEMS[id].n+'</span>');else left++}
    this.hoard={gold:0,gear:0};return 'You empty their stash: '+g+' gold'+(got.length?', '+got.join(', '):'')+'.'+(left?' '+BAG_FULL+': you leave '+left+' behind.':'')}
  // (they ride off with it: paid to go)
  emptyStash(){if(this.stashAt())this.hoard={gold:0,gear:0}}
  /* (you at its stash (StashSpot met): empty, its hoard yours; while they are there, yours if none of them awake sees you (SiteLife
     detects: the night, your cover, a man up at the lookout), found gone by day and the camp roused (SiteLife.hour); seen, they come) */
  atStash(){const h=this.hoardNow;if(!h)return false;if(!h.gold&&!h.gear){log('Their stash is bare.');return true}
    if(this.cleared){KnackPlay.stash((k,say)=>{log(this.takeHoard(k)+say,'good');updateHUD(true)});return true}
    const eye=()=>SiteLife.fighters(this).some(p=>SiteLife.detects(this,p,P)),seen=()=>{log('A shout goes up: you are seen at their stash! They come for you.','bad');SiteLife.alarm(this);this.fight(false,null,null,true)};
    // (seen at its lock: the same)
    if(eye())seen();else KnackPlay.stash((k,say)=>{const m=this.takeHoard(k)+say;this.residents.robbed=Clock.hours();log(m.replace('You empty','Unseen, you empty'),'good');updateHUD(true)},{holds:()=>!eye(),drop:()=>{if(G.mode==='world')seen()}});return true}
  // its places round its stockade (LAIR_SPREAD): [{k, tx, ty (the left of its two columns, the lower of its two rows), x, y (its point:
  // its foot 8 below)}], worked out from the land once (the same in a painter worker: no draw, nothing saved); none for a lair
  layout(){const SP=LAIR_SPREAD;if(!SP.on||!this.life||this.tunnel||this instanceof GoblinCamp)return [];let L=LAIR_LAYOUT.get(this);if(L)return L;L=[];
    const [x0,y0,w,h]=campFoot('hideout'),busy=new Set(),key=(x,y)=>x+','+y,LV=WM.lv||(WM.lv=reliefOf(WM));
    for(let j=y0-1;j<=y0+h;j++)for(let i=x0-1;i<=x0+w;i++)busy.add(key(this.tx+i,this.ty+j));
    const free=(tx,ty,wood)=>{for(let j=-1;j<=0;j++)for(let i=0;i<=1;i++){const x=tx+i,y=ty+j,g=tAt(x,y);if(busy.has(key(x,y))||g!==T_OPEN&&!(wood&&g===T_FOREST)||occAt(x,y))return false}return true};
    const cand=[],far=Math.max(...SP.find.map(f=>f[0]));for(let dy=-far;dy<=far;dy++)for(let dx=-far;dx<=far;dx++){const d=Math.hypot(dx,dy);if(d>=SP.r[0]&&d<=far)cand.push({tx:this.tx+dx,ty:this.ty+dy,d})}
    const dry=c=>!brookNear(c.tx*TILE,(c.ty-1)*TILE,(c.tx+2)*TILE,(c.ty+1)*TILE);// (none on a stream: data/world.js STREAM_KEEP)
    const strong=this.grade>0;SP.places.concat(strong?SP.strong.places:[]).forEach((k,n)=>{let best=null,bs=-1e9;for(const [r,wood] of SP.find){if(best)break;for(const c of cand){if(c.d>r||!free(c.tx,c.ty,wood)||!dry(c))continue;const lv=LV[Math.max(0,Math.min(MH-1,c.ty))*MW+Math.max(0,Math.min(MW-1,c.tx))],
        sc=(k.startsWith('look')?lv*4-c.d*.2:-Math.abs(c.d-SP.r[0]-1))+hash(c.tx,c.ty,this.seed*7+n)*1.5;if(sc>bs){bs=sc;best=c}}}
      if(!best)return;L.push({k,tx:best.tx,ty:best.ty,x:(best.tx+1)*TILE,y:(best.ty+.5)*TILE});
      for(let j=-1-SP.gap;j<=SP.gap;j++)for(let i=-SP.gap;i<=1+SP.gap;i++)busy.add(key(best.tx+i,best.ty+j))});
    // (a stronghold's gate over its stockade's way in)
    if(strong){const x=this.x+SP.strong.gate[0],y=this.y+SP.strong.gate[1];L.push({k:'gate',tx:Math.floor(x/TILE)-1,ty:Math.floor(y/TILE),x,y})}
    LAIR_LAYOUT.set(this,L);return L}
  // (its stockade's footing and each of its places', as it is drawn: its lookouts, pen, cage and stash stood as pictures and were
  // walked through; a stronghold's gate is a gate: no wall (march.js modelFooting))
  footing(){const k=siteK(this);return super.footing().concat(this.layout().flatMap(q=>{const sp=lairPlaceSprite(this,q.k);return picModelFooting(sp,sp.mk,q.x-sp.ax*k,q.y+8-sp.ay*k,k)}))}
  footSig(out){super.footSig(out);out.push(this.known()?this.layout().length:0)}
  footReach(){return Math.max(MARCH_FOOT.near,(Math.max(...LAIR_SPREAD.find.map(f=>f[0]))+2)*TILE)}
  bodyFooting(){return super.footing()}// (its stockade's alone: its way in is the stockade's, not its outworks')
  // its stockade, then its places (structures.js lairPlaceSprite), each lifted by the land at its own foot
  draw(ents,cam,V){super.draw(ents,cam,V);if(!this.inView(V))return;const s=this,k=siteK(s);
    for(const q of this.layout())siteEnt(ents,cam,()=>lairPlaceSprite(s,q.k),q.x,q.y,q.y+7,k,()=>s.cleared,()=>s.flag(),s.seed+q.tx)}
  // its raiders and chieftain: its residents (SiteLife), else rolled (makeEnemies, as startEncounter makes them from n); the fight
  // with them and any bands sheltering here tonight
  foes(){return this.life?SiteLife.roster(this):makeEnemies(this.garrison(),true,this.band)}
  garrison(){return rint(...this.tune.foes)+Math.floor(G.day/15)}
  // (inside: who goes in with you, battle/interior.js; none chosen, the best of your band)
  attack(own,inside,out){const I=out?{door:doorOutOf(this)}:{inside:inside||Interior.pick()},L=this.keep(own||this.foes()),bands=this.bands||[];
    startEncounter({kind:'camp',ref:this,n:L.length-1,list:L.concat(...bands.map(b=>b.troops)),band:this.band,title:this.name+(bands.length?', '+bands.length+' band'+(bands.length>1?'s':'')+' sheltering inside':''),...I})}
  // (its plunder: the gold x tune's, and maybe another piece of gear)
  plunder(res){if(this.hoardNow)return ' Their hoard is not on them: it lies in their stash ('+this.hoardSay()+'). Take it while the place lies empty.';
    const T=this.tune;res.gold=Math.round(res.gold*T.gold);if(!T.gear||Math.random()>=T.gear)return '';const id=randomGear(0,gearTop());
    return invAdd('gear',id,1)?' Among their plunder: a <span style="color:'+RARITY[ITEMS[id].r]+'">'+ITEMS[id].n+'</span>.':' '+BAG_FULL+'. You leave a '+ITEMS[id].n+' behind.'}
  lootSay(n){if(this.hoardNow)return 'about '+(n*4+25)+' gold in their purses, likely a piece of gear (4 in 5); their hoard in their stash';
    const T=this.tune;return T.gold===1&&!T.gear?super.lootSay(n):'about '+Math.round((n*4+25)*T.gold)+' gold in their plunder, likely a piece of gear (4 in 5) and maybe another'}
  get clearJob(){return true}
}
// a bandit camp: on its fixed spot, in plain sight once you have seen its ground; the roving bands shelter in it by night
class BanditCamp extends Lair{
  setup(sites){this.name='Bandit camp';this.bands=[];this.ld=newChief('bandits',rint(2,4),sites)}
  known(){return seenAt(this.x,this.y)}
  get scoutable(){return false}
  get size0(){return 8}
  get life(){return LAIR_LIFE.camp}
  // its own raiders and chieftain, as campFight makes them (the bands sheltering join at the fight: world.js campFight)
  foes(){return SiteLife.roster(this)}
  attack(own){campFight(this,this.keep(own||this.foes()))}
  pickable(){return this.known()&&!this.cleared}
  tip(){return '<b>Bandit camp</b>'+(this.cleared?'':chiefTip(this))+'<small>'+(this.cleared?'Cleared':'Its bands shelter here by night')+'</small>'+(this.cleared?'':'<span class="act">Click: ride up to it</span>')}
}

/* a hideout's stash on the map (LAIR_HOARD; Hideout atStash): clicked, you go to it: cleared, you take its hoard; else you try to take
   it unseen. Shown while its hideout is known and the stash holds something (Stashes.all: one kept a hideout) */
class StashSpot extends Fixture{
  constructor(h){super();this.h=h;const q=h.stashAt();this.x=q.x;this.y=q.y}
  get mapKind(){return 'stash'}
  here(){const h=W.sites.includes(this.h)&&this.h.known()&&this.h.hoardNow;return !!h&&(h.gold>0||h.gear>0)}
  get meetsAnyTime(){return true}
  inView(V){return this.h.inView(V)}
  pick(at){if(this.here())at.add(this,14,6)}
  meet(){this.h.atStash()}
  get label(){return 'Stash of the '+this.h.name}
  tip(){return '<b>Their stash</b><small>'+this.h.name+'</small><span class="act">Click: '+(this.h.cleared?'take their hoard':'try to take it unseen')+'</span>'}
}
const Stashes={of:new WeakMap(),
  all(){const L=[];for(const s of W.sites||[]){if(!(s instanceof Hideout)||!s.known())continue;const q=s.stashAt();if(!q)continue;let o=this.of.get(s);if(!o){o=new StashSpot(s);this.of.set(s,o)}o.x=q.x;o.y=q.y;L.push(o)}return L}};
/* a goblin camp (data/goblins.js GOBLINS): a hideout of the goblins' own, on the same wild land, never a timbered tunnel; the Ashgor
   Horde's yurts in a ring of stakes (structures.js SITE_CULTURE); or, among hills (hilly: the owner, 2026-11-08, "add goblin warrens
   near hills"), a warren, its mouth a cave in the hillside, stormed inside as a bandit lair is (battle/interior.js; GOBLINS.warren).
   A bigger, weaker garrison (GOBLINS.camp) under a boss, a pile of stolen goods in its plunder; its own warbands (world/goblins.js)
   shelter in it by night and ride out from it */
class GoblinCamp extends Hideout{
  get lairLook(){return GOBLINS.warren.on&&this.hilly?'cave':null}
  get life(){return null}// (its goblins rolled at the fight, as ever: goblinList)
  get T(){return this.tunnel?GOBLINS.warren.T:SITE_TYPES[this.type]}
  get tune(){return GOBLINS.camp}
  // (GOBLINS.warren.share of its picks a tile of the wild land among hills, clear for a camp, if one turns up in HIDEOUT_PLACE.draw
  // looks; else a hideout's pick. By the hideouts' pick alone few camps stood by hills, a warren seldom made: 2026-11-17)
  static pick(){const X=GOBLINS.warren,H=X.on?GoblinCamp.hills(wildLand()):[];
    if(H.length&&Math.random()<X.share)for(let k=0;k<HIDEOUT_PLACE.draw;k++){const i=H[rint(0,H.length-1)],tx=i%MW,ty=(i-tx)/MW;if(this.clear(tx,ty))return[tx,ty]}
    return super.pick()}
  // (the wild land's tiles among hills (hillyAt) clear for a camp, once for each wild land)
  static hills(L){const C=GoblinCamp.hillTiles;if(C&&C.of===L)return C.list;const list=L.list.filter(i=>{const x=i%MW,y=(i-x)/MW;return hillyAt(x,y)&&this.clear(x,y)});GoblinCamp.hillTiles={of:L,list};return list}
  // (its name in its own word: a warren's Warren, a camp's Camp; a name taken in either word taken; one draw, as before)
  setup(sites){this.band='goblins';const camp=n=>n.replace(/ Warren$/,' Camp'),used=new Set(sites.map(o=>camp(o.name))),free=GOBLINS.names.filter(n=>!used.has(camp(n))),spare=free.length?free:GOBLINS.spare.filter(n=>!used.has(camp(n))),
    n=camp(unusedName(spare.length?spare:GOBLINS.names,[]));this.name=this.tunnel?n.replace(/ Camp$/,' Warren'):n;this.ld=newChief('goblins',this.newLv(),sites)}
  shelters(b){return b.camp===this.i}
  // (stormed: its own, as scouted or rolled now, and its warbands sheltering in it tonight, as a bandit camp's: world.js campFight)
  attack(own,inside,out){startEncounter({kind:'camp',ref:this,list:this.keep(own||this.foes()).concat(this.sheltering()),band:this.band,...(out?{door:doorOutOf(this)}:{inside:inside||Interior.pick()})})}
  flag(){return{k:'rag',col:GOBLINS.col,dev:'skull'}}
  // (a hideout's plunder, and their pile of stolen goods: one of GOBLINS.loot)
  plunder(res){const L=GOBLINS.loot,g=L.goods[rint(0,L.goods.length-1)],n=invAdd('good',g,rint(L.n[0],L.n[1]));
    return super.plunder(res)+(n?' In their pile of stolen goods: '+n+' '+GOODS[g].n.toLowerCase()+'.':'')}
  lootSay(n){return super.lootSay(n)+', and a pile of stolen goods'}
}
// (the travellers' camps: world/encampments.js Encampment, set there)
const SITE_CLASS={camp:BanditCamp,cave:Cave,hideout:Hideout,ruins:Ruins,shrine:Shrine,goblins:GoblinCamp,crypt:Tomb};
// a site of its kind again (from a save)
const siteOf=s=>{if(s instanceof Site)return s;Object.setPrototypeOf(s,SITE_CLASS[s.type].prototype);s.restore();return s};
const camps=()=>W.sites.filter(s=>s instanceof BanditCamp);
// the camps bands shelter in by night (world.js campNear, campEmpty): the bandit camps, the hideouts (not one in old ruins) and the goblins' camps
const nightCamps=()=>W.sites.filter(s=>s instanceof BanditCamp||s instanceof Hideout&&!s.within);

/* placement */
// the least distance (tiles) between two kinds of site, past siteSpot's gap, never relaxed (the owner's play-test, 2026-10-22:
// "too many pilgrim and wanderer camps"): a travellers' camp far from another, and from the outlaws' camps and hideouts (no
// traders' fire beside a bandits' den; a bandit camp stands on its spot first, a hideout keeps the gap to the travellers before it);
// a hideout far from another and from the bandit camps (the owner, 2026-10-23: deep in the wilds, each its own stretch of them)
const SITE_GAP={travelers:{travelers:ENCAMP.gap,camp:16,hideout:16},hideout:{travelers:16,camp:16,hideout:20},goblins:{travelers:16,camp:16,hideout:16,goblins:20}};
// (either way round: a kind placed first (SITE_SPACE.first) keeps its gap from those after it)
const siteGap=(a,b)=>Math.max(SITE_GAP[a]&&SITE_GAP[a][b]||0,SITE_GAP[b]&&SITE_GAP[b][a]||0);
// a free tile for a site of this kind: reachable from the roads, on its ground, its kind's tiles from every holding (C.away, else
// data/world.js SITE_AWAY) and SITE_SPACE.lots from any holding's lots, clear of other sites by gap (the camps among
// them; SITE_GAP's kinds farther; past half its tries SITE_SPACE.relax of gap); each try a tile its kind picks (Site pick).
// Never within a planned city's curtain nor CASTLE_PLANS.fit ring tiles of it (world/cityplan.js: its curtain reaches far
// from its holding's tile; a bandit lair stood within Sunreach's walls)
let ROAD_TILES=null;onWorld(()=>{ROAD_TILES=null});
// (a holding's lot within r tiles of a tile: occAt above 0, its estates, fields and walls)
function nearLot(tx,ty,r){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r&&occAt(tx+i,ty+j)>0)return true;return false}
function siteSpot(type,sites,gap,C=SITE_CLASS[type]){
  const from=startHolding(),walled=TOWNS.filter(t=>CityPlan.on(t)).map(t=>CityPlan.of(t)).filter(Boolean),R=CASTLE_PLANS.fit.ring[0];
  for(let k=0;k<5000;k++){
    const g=k<2500?gap:gap*SITE_SPACE.relax,[tx,ty]=C.pick(),fy=C.reachRow(ty);// where parties reach it
    if(tx<3||ty<3||tx>MW-4||ty>MH-4)continue;
    if(!passable(tAt(tx,fy))||!Router.reach(from,{x:(tx+.5)*TILE,y:(fy+.5)*TILE})||!C.ground(tx,ty)||!C.clear(tx,ty)||!C.fits(tx,ty))continue;
    if(k<2500&&Object.hasOwn(C,'wildFirst')&&!wildGround(tx,ty))continue;// (a hideout on wild ground while one is to be had: Hideout.wildFirst)
    if(k<2500&&!EDGE_PLACE.free.includes(type)){const [px,py]=C.point(tx,ty),[rx,ry]=C.edgeR||EDGE_PLACE.r;if(edgeNear(px-rx,py-ry,px+rx,py+4))continue}// (off a hill's edge while a spot is to be had: data/world.js EDGE_PLACE)
    if(k<4500&&brookUnder(type,...C.point(tx,ty)))continue;// (no stream through it: data/world.js STREAM_KEEP)
    if(TOWNS.some(t=>Math.hypot(t.tx-tx,t.ty-ty)<(C.away||SITE_AWAY[type]||SITE_AWAY.any))||nearLot(tx,ty,SITE_SPACE.lots)||walled.some(p=>p.near(ty*MW+tx,R))||sites.some(s=>Math.hypot(s.tx-tx,s.ty-ty)<Math.max(g,siteGap(type,s.type))))continue;
    return[tx,ty];
  }
  return null;
}
// which beasts lair here: monsters whose habitat matches the spot, the rare ones less often
function caveMonster(x,y){
  const tags=[...habitatAt(x,y),climAt(x,y)],ids=Object.keys(MONSTERS).filter(id=>MONSTERS[id].where.some(w=>tags.includes(w)));
  if(!ids.length)return'bear';let r=Math.random()*ids.reduce((a,id)=>a+MONSTERS[id].w,0);for(const id of ids){r-=MONSTERS[id].w;if(r<=0)return id}return ids[0];
}
function makeSite(type,tx,ty,sites,more){
  const C=SITE_CLASS[type],[x,y]=C.point(tx,ty),s=Object.assign(Object.create(C.prototype),{i:sites.length,type,tx,ty,x,y,seed:rint(1,99999),seen:false,cleared:false,back:0},more);
  s.setup(sites,climAt(x,y));return s;
}
// a world's sites: a camp on each of its camp spots, then of each other kind as many as the world holds (density(WM), data/world.js)
function genSites(){
  const sites=[],N=density(WM).sites;for(const c of CAMP_SPOTS)if(!CityPlan.walls(c.ty*MW+c.tx))sites.push(makeSite('camp',c.tx,c.ty,sites));
  // (SITE_SPACE.first's kinds first; a kind with a switch (on) only while it is on; one with its own stream (stream: core/rng.js) placed from it)
  const F=SITE_SPACE.first.filter(k=>k in SITE_TYPES);
  for(const type of F.concat(Object.keys(SITE_TYPES).filter(k=>!F.includes(k)))){const T=SITE_TYPES[type];if(T.spots||T.on&&!T.on())continue;if(T.place){T.place(sites);continue}
    const place=()=>{for(let n=0;n<(N[type]||0);n++){const p=siteSpot(type,sites,SITE_SPACE.own[type]??SITE_SPACE.gap);if(p)sites.push(makeSite(type,p[0],p[1],sites))}};if(T.stream)Rng.use(T.stream,place);else place()}
  return sites;
}

/* on the map */
// spot sites in view, and forget the one you last left once you are well away from it (G.lastSite: REACH past where your army
// reaches it). A site opens only when you clicked or tapped it (the owner, 2026-10-22): a click beside it opens it at once, one
// further off walks you there and opens it on arrival (world.js clickAt, the chase: marchStep meets it); walking past one, or
// stopping by one you did not click, opens nothing. Never opens anything itself (false). SITE_SPOT: px round a site your scouts
// spot whose ground becomes known with it (fog.js revealDisk); SPOT_SHARE: how far into their sight it must be
const SITE_SPOT=40,SPOT_SHARE=.9;
// (site s spotted by your scouts, or by army p's: no practice for yours then)
function spotSite(s,p){s.seen=true;revealDisk(s.x,s.y,SITE_SPOT);if(!p)train('scout',4);log((p?COMPS[p.cid].short+'’s':'Your')+' scouts spot '+s.scoutLine()+'.')}
function updateSites(){
  const S=yourSight();Discovery.check();
  for(const s of W.sites){
    const dd=Math.hypot(P.x-s.x,P.y-s.y);
    // (spotted: its ground known too, so it shows on the map past the fog of land you never saw (the owner, 2026-11-16: "why I cannot
    //  see cave but in the map and scout can see"): SITE_SPOT px round it)
    if(!s.seen&&s.scoutable&&S.sees(s.x,s.y,SPOT_SHARE))spotSite(s)
    if(G.lastSite===s&&dd>worldBattleReach(s)+REACH)G.lastSite=null;
  }
  return false;
}
const enterSite=s=>s.enter();
// the day's changes: emptied places fill again, travellers pack up and move on
function siteDay(){for(const s of W.sites)s.day()}
// a cave or ruin's chest: gold that grows with the days, usually a piece of gear, and maybe valuables
// (a chest's gold: its own, more each day (day a day, at most most), × its cave's size (a hollow's less, a great cave's more: interior.js
// INTERIOR.sizes; the 2026-11-13 balance: a hollow of 4 men paid as a great cave of 12))
const SITE_CHEST={day:2,most:120,size:{hollow:.6,small:.8,cave:1,great:1.5}};
// (k: times its gold: a lock well picked, ui/knackplay.js)
function siteChest(s,k=1){
  const C=s.chest,top=Math.min(MATERIALS.length-1,1+Math.floor(G.day/20)),X=SITE_CHEST,sz=s instanceof Cave&&INTERIOR.on?X.size[Interior.sizeOf(s)]||1:1,gold=Math.round((rint(30,70)+Math.min(X.most,G.day*X.day)+C.gold)*sz*k);P.gold+=gold;
  let x=' The chest holds <strong class="gold">'+gold+' gold</strong>';
  if(Math.random()<C.gear){const id=randomGear(Math.max(0,top-1),Math.min(MATERIALS.length-1,top+1));
    x+=invAdd('gear',id,1)?' and a <span style="color:'+RARITY[ITEMS[id].r]+'">'+ITEMS[id].n+'</span>':'. '+BAG_FULL+': you leave the '+ITEMS[id].n;}
  return x+'.'+valuablesFound(C.finds);
}
/* valuables found (doc/ITEMS_DESIGN.md §4b) where: a cave's or a ruin's chest, a bandit camp's plunder, a beaten chieftain's or
   lord's purse (VALUE_FINDS: the chance of any, how many, of which rarities, each by its weight). Drawn from the stream
   'valuables' (core/rng.js: so the world's Math.random stays as it was), into your bag (or onto the loot pile): in words ('' none); who: whose purse it is (a lord's or a chief's: his or hers) */
function valuablesFound(where,who){
  const F=VALUE_FINDS[where],r=rngOf('valuables');if(!F||!r.chance(F.p))return '';
  const ids=Object.keys(VALUABLES).filter(k=>F.r.includes(VALUABLES[k].r)),got={};
  for(let i=r.int(F.n[0],F.n[1]);i>0;i--){const id=r.weighted(ids,k=>VALUE_RARITY[VALUABLES[k].r]);got[id]=(got[id]||0)+1}
  const said=Object.entries(got).map(([id,n])=>{const k=invAdd('val',id,n),w=VALUABLES[id].n.toLowerCase();return k?k>1?k+' × '+w:an(w):''}).filter(Boolean);
  return said.length?' '+(where==='lord'||where==='chief'?pr(who).His+' purse holds ':where==='camp'?'Among their plunder: ':'Among the gold: ')+said.join(', ')+'.':' '+BAG_FULL+': you leave their valuables.';
}
// (lv: its level as your scouts saw it; else rolled now)
// (inside: who went in with you, battle/interior.js Interior.pick; none chosen, the best of your band; out: they come out at you,
// fought on the map from its door (your scouts seen: Site door))
function caveFight(s,lv,inside,out){
  s.lv=lv||(s.dayLv?s.dayLv():monLevel()+1);
  startEncounter({kind:'cave',ref:s,lv:s.lv,list:s.lair.list,...(out?{door:doorOutOf(s)}:{inside:inside||Interior.pick(Interior.menOf(s))})});
}

/* the window (window.js): a page (PAGE_SCREEN: the site's page, G.siteTab a step inside it), or the site's areas down the rail,
   the chosen one's window beside it (G.siteTab; none: its overview, what it is and what is in each area); the last result
   (G.siteMsg) under whichever is open */
function showSite(){
  const s=G.site,r=regionAt(s.x,s.y),where=s.under?.(r)||s.T.n+', '+r.name;
  if(s.screen===PAGE_SCREEN){const p=s.page(r,G.siteTab);return PAGE_SCREEN.show({ico:s.T.ico,title:p.title||s.name,sub:p.title?s.name:where,banner:s.view(),body:p.body,acts:p.acts,note:p.note,msg:p.msg??G.siteMsg,
    back:p.back||null,close:p.close||['site-leave',null,'Leave']},'site:'+s.i+':'+(G.siteTab||''))}
  const ps=s.places(r).filter(Boolean),p=ps.find(x=>x.k===G.siteTab);if(!p)G.siteTab=null;
  // (one service opened alone (a camp's icon or one of its people: encampments.js solo): that place's window only, Leave its way out)
  if(p&&G.siteSolo===p.k)return showRail({head:{act:['site-tab',p.k],on:true,ico:p.ico,name:p.n,sub:s.name,back:false},label:'',gold:true,items:[],
    title:p.n,sub:s.name,body:p.body+(G.siteMsg?'<p class="gold">'+G.siteMsg+'</p>':''),back:null,close:['site-leave',null,'Leave']},'site:'+s.i+':solo:'+p.k);
  showRail({head:{act:['site-tab','home'],on:!p,ico:s.T.ico,name:s.name,sub:where,back:!!p},label:'Places',gold:true,
    items:ps.map(x=>({act:'site-tab',arg:x.k,ico:x.ico,n:x.n,short:x.short,on:x===p})),
    title:p?p.n:s.name,sub:p?s.name:where,
    body:(p?p.body:s.about(r)+s.screen.overview(ps.map(x=>({...x,act:'site-tab',arg:x.k}))))+
      (G.siteMsg?'<p class="gold">'+G.siteMsg+'</p>':''),
    back:p?['site-tab','home','Back']:null,close:['site-leave',null,'Leave']},'site:'+s.i+':'+(G.siteTab||''));
}
function siteAct(a,arg){
  if(!a.startsWith('site-'))return false;
  const s=G.site;if(G.mode!=='site'||!s)return true;
  const done=m=>{G.siteMsg=m;log(m.replace(/<[^>]+>/g,''));updateHUD(true);showSite();railFocus(a,arg)};
  if(a==='site-leave'){G.site=null;G.siteHire=null;G.siteSolo=null;G.mode='world';hidePanel();saveGame(true);return true}
  if(a==='site-tab'){G.siteTab=arg==='home'?null:arg;G.siteMsg='';if(G.siteHire)G.siteHire.info=null;showSite();return true}// (a place on the rail, or home: the overview)
  s.act(a,arg,done);return true;
}
onAct('site-',siteAct);
// its work in the world's day and frame (core/systems.js)
Systems.add({name:'sites',order:{day:70,frame:60},day:siteDay,frame:updateSites,ends:true});
