'use strict';
/* ---------- encampments: camps where people live (doc/ENCAMPMENTS_DESIGN.md; the owner, 2026-11-14: "make a camp or location like
   actual places", "some people standing there have their life", "camp can be more larger area or have more tents etc based on
   people live there") ----------
   A camp (a site of type travelers, W.sites) is a kind of people (data/encampments.js ENCAMP_KINDS: merchants, prospectors,
   pilgrims, hunters, a hermit, refugees...) and how many live there (pop). Its tents follow them (CampSite: a tent for every
   ENCAMP.tents.per, round its fire, where the ground lets each stand); its people (CampFolk) live their day within your sight. A
   settled camp stays; a seasonal or wandering one moves on after its days, while you cannot see it (phase 1: doc §5). What you do
   there is its page: their wares, their sellswords or levies, their fire (a blessing, a song, a hermit's counsel, alms for
   refugees, news, rest) ---------- */
const travPrice=g=>Math.max(2,Math.ceil(GOODS[g].base*1.1*(1-.015*skillSafe('trade'))));
// (a sellsword a tier up costs his training too)
const mercCost=(k,u)=>Math.round((hireCost(u||k)+(u&&u!==k?trainCost(k):0))*1.3);
const SWORD_BYNAMES=['the Tall','Redhand','Ashfoot','the Quiet','Longstride','of the Marches','Two-Blades','the Grey','Stonefist','the Lucky','Crowfeather','Half-Ear'];
// where each kind pitches (ENCAMP_KINDS ground), by its tile: road (2-4 tiles off one, never by its side), a wood's edge, under the
// mountains, the desert, the wilds (sites.js wildLand: far from holdings and roads, out of the trees), by water near a road
const ENCAMP_GROUND={
  road:(tx,ty)=>tAt(tx,ty)===T_OPEN&&!nearTile(tx,ty,T_ROAD,1)&&nearTile(tx,ty,T_ROAD,4),
  wood:(tx,ty)=>tAt(tx,ty)===T_OPEN&&nearTile(tx,ty,T_FOREST,2)&&!nearTile(tx,ty,T_ROAD,1),
  hills:(tx,ty)=>(tAt(tx,ty)===T_OPEN||tAt(tx,ty)===T_HILL)&&nearTile(tx,ty,T_MOUNT,5)&&!nearTile(tx,ty,T_ROAD,1),
  desert:(tx,ty)=>tAt(tx,ty)===T_OPEN&&climAt((tx+.5)*TILE,(ty+.5)*TILE)==='desert'&&!nearTile(tx,ty,T_ROAD,1),
  wild:(tx,ty)=>tAt(tx,ty)!==T_FOREST&&wildLand().at[ty*MW+tx]===1,
  water:(tx,ty)=>tAt(tx,ty)===T_OPEN&&nearTile(tx,ty,T_WATER,3)&&!nearTile(tx,ty,T_ROAD,1)&&nearTile(tx,ty,T_ROAD,7)
};
// (room for its tents: 5 tiles by 3 round it with no water, peak, ford, road or lot, and few trees)
function encampClear(tx,ty){let wood=0;for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){const t=tAt(tx+i,ty+j);if(t===T_WATER||t===T_MOUNT||t===T_FORD||t===T_ROAD||occAt(tx+i,ty+j))return false;if(t===T_FOREST)wood++}return wood<=4}
class Encampment extends Site{
  // (the old travellers' rules, for a kind not given: by a road)
  static ground(tx,ty){return ENCAMP_GROUND.road(tx,ty)}
  static pick(){return Encampment.spec(0).pick()}
  static clear(tx,ty){return encampClear(tx,ty)}
  // (the rules siteSpot places kind i by: its ground; a tile to try (by a road, or in the wilds, among those tiles; else anywhere))
  static spec(i){const K=ENCAMP_KINDS[i],g=ENCAMP_GROUND[K.ground]||ENCAMP_GROUND.road;
    const pick=K.ground==='road'||K.ground==='water'?()=>{const R=ROAD_TILES||(ROAD_TILES=tiles.reduce((a,k,i)=>(k===T_ROAD&&a.push(i),a),[]));if(!R.length)return Site.pick();const j=R[rint(0,R.length-1)];return[j%MW+rint(-4,4),(j-j%MW)/MW+rint(-4,4)]}:
      K.ground==='wild'?()=>{const L=wildLand().list;if(!L.length)return Site.pick();const j=L[rint(0,L.length-1)];return[j%MW,(j-j%MW)/MW]}:()=>Site.pick();
    return{pick,ground:g,clear:encampClear,fits:()=>true,reachRow:ty=>ty,point:Site.point,away:K.away||SITE_AWAY.travelers,edgeR:[CAMP_SITE.ring+12,CAMP_SITE.ring*CAMP_SITE.squash+18]}}// (edgeR: its ring of tents clear of a hill's edge, siteSpot)
  // (how many of kind i world m holds: its count grown by the land, at least one (the owner: "at least one for each and scale based
  // on the world"); no world: the base)
  static count(i,m){const K=ENCAMP_KINDS[i];return m?Math.max(1,Math.round(K.count*Math.pow(worldMeasures(m).land,ENCAMP.count.pow))):K.count}
  // (a world's camps, kind by kind; a kind whose ground the world lacks (no desert) has none)
  static genAll(sites){ENCAMP_KINDS.forEach((K,i)=>{for(let n=Encampment.count(i,WM);n>0;n--){const p=siteSpot('travelers',sites,SITE_SPACE.gap,Encampment.spec(i));if(p)sites.push(makeSite('travelers',p[0],p[1],sites,{kind:i}))}})}
  get TR(){return ENCAMP_KINDS[this.kind]||ENCAMP_KINDS[0]}
  // (their people: the kind's, or those of the land it stands in (pilgrims, minstrels, refugees: race, set when made))
  get folkRace(){return this.TR.race||this.race||'human'}
  setup(){if(this.kind==null)this.kind=rint(0,ENCAMP_KINDS.length-1);this.settle();this.stockUp()}
  // (who lives here: how many, and the people of the land for a kind of no people of its own: the nearest holding's)
  settle(){const T=this.TR;this.pop=rint(T.pop[0],T.pop[1]);if(!T.race){const t=TOWNS.reduce((a,b)=>!a||Math.hypot(b.x-this.x,b.y-this.y)<Math.hypot(a.x-this.x,a.y-this.y)?b:a,null);this.race=t&&t.races?t.races[0]:'human'}}
  // (a camp from an older save: its people as many as the middle of its kind's)
  restore(){const T=this.TR;if(this.pop==null)this.pop=Math.round((T.pop[0]+T.pop[1])/2)}
  get settled(){return this.TR.life==='settled'}
  // who they are this time: their goods, their sellswords (or levies: refugees), and the days until they move on (none: settled)
  stockUp(){const T=this.TR,race=this.folkRace,st=ENCAMP.stay[T.life];this.name=T.n;this.until=st?G.day+rint(st[0],st[1]):null;this.stock=Object.fromEntries(T.goods.map(g=>[g,rint(8,20)]));
    this.unit=T.levy?peasantLevy(race):T.mercs?(Math.random()<.5?RACES[race].melee:RACES[race].ranged):null;this.mercs=this.unit?rint(2,4):0;this.news=false;this.special=false;this.fire=0;delete this.hired}
  // its sellswords (mercs: how many are still willing), each someone, seeded from the camp (its seed) and their place in line: a
  // name of their people, a look, and one in three a tier higher (dearer). Those hired leave the fire (hired: their places, kept
  // only once one is: the save is as it was until then)
  swords(){const u=this.unit,h=this.hired||[];if(!u)return [];const R=seeded(this.seed*977+31),N=FOLK_NAMES[this.folkRace]||FOLK_NAMES.human,used=new Set(),out=[];
    for(let i=0;i<this.mercs+h.length;i++){const k=R()<.34&&UP[u]&&UP[u][0]||u;let nm='';for(let j=0;j<20&&(!nm||used.has(nm));j++)nm=N[Math.floor(R()*N.length)]+' '+SWORD_BYNAMES[Math.floor(R()*SWORD_BYNAMES.length)];used.add(nm);
      const v=Math.floor(R()*6);if(!h.includes(i))out.push({i,k,name:nm,v,c:mercCost(k,u)})}return out}
  scoutLine(){return this.TR.see||'a camp of '+this.name.toLowerCase()}
  get empties(){return false}
  // (a seasonal or wandering camp moves on at its time, unseen (in your sight, it waits): the same people, to their kind's ground
  // elsewhere, new wares)
  day(){super.day();if(this.until==null||G.day<this.until||G.site===this||yourSight().sees(this.x,this.y,1.3))return;
    // (elsewhere: where it stood one of the others, so it goes SITE_SPACE.gap tiles off at least, never back onto its own spot)
    const p=siteSpot('travelers',W.sites.filter(o=>o!==this).concat({tx:this.tx,ty:this.ty,type:this.type}),SITE_SPACE.gap,Encampment.spec(this.kind));if(p){this.tx=p[0];this.ty=p[1];this.placed()}
    this.seen=false;this.stockUp();CampFolk.forget(this);if(G.lastSite===this)G.lastSite=null}
  // (its flag: a travelling band's pennant in its colour, its people's device (figures.js SHIELD_ART))
  flag(){return{k:'pennant',col:this.TR.col,dev:SHIELD_ART.dev[this.folkRace]||null}}
  banner(){return this.TR.col}
  /* on the map: its tents round its fire (CampSite), as many as its people need; its people about them within your sight. Its
     ground: the box its tents may take (tents: the ring CampSite lays them in) */
  get key(){return 'enc'+this.i+':'+this.seed}
  get tents(){const T=ENCAMP.tents;return clamp(Math.ceil(this.pop/T.per),1,T.most)}
  area(){const X=CAMP_SITE,r=this.tents>1?X.ring:4;return[this.x-r-8,this.y-r*X.squash-14,this.x+r+8,this.y+r*X.squash+3]}
  box(box){const a=this.area();box(this,a[0],a[1],a[2],a[3])}
  // (no click answers on its ground (the owner, 2026-11-18: "I click at the area and it seems pointing to the camp tent"): a tap in it
  // walks you there; its services answer on their icons (CampSpots) and its people on themselves (CampDweller))
  pick(at){}
  // (one of its services opened alone, from its icon or one of its people: its window that service's, Leave its way out; met any
  // other way (the keyboard, a quest, the dev console) it opens whole, as before)
  solo(k){G.lastSite=this;if(!this.enter())return;if(!this.places(regionAt(this.x,this.y)).some(p=>p&&p.k===k))return;G.siteTab=k;G.siteSolo=k;showSite()}
  reachRadius(){const a=this.area();return boxReach(this,{x0:a[0],y0:a[1],x1:a[2],y1:a[3]})}
  /* (what stands in the way: its tents and its pieces, each off its own model where the map stands it (march.js picModelFooting; the
     owner, 2026-12-25: "Recheck all obstacles of buildings and object. Make sure all using the same framework": a bandit camp's
     tents stood solid and a travellers' camp's, the same cloth, were walked through). Its own people keep clear of the pictures'
     whole boxes besides (CampFolk blocks: a draw rule, a tent drawn back over a man within it)) */
  footing(){const clim=CLIMS[climate[Math.floor(this.y/TILE)*MW+Math.floor(this.x/TILE)]]||'grass',look=this.look(0),at=(q,pic)=>picModelFooting(pic,pic.mk,Math.round(q.x-pic.ax),Math.round(q.y-pic.ay+1));
    return this.layout().flatMap((q,i)=>at(q,this.tentPic(q,i,clim))).concat(this.props().flatMap(q=>at(q,propPic(q,clim,look))))}
  footSig(out){if(this.known())out.push(this,this.x,this.y,this.tents,this.props().length);else out.push(this,null)}
  entry(){return null}// (and no door: met at its ground's edge, its services on their badges)
  inView(V){return this.known()}
  // (its tents round its fire: CampSite's, a tent for every ENCAMP.tents.per of its people, within ENCAMP.tents.rings rings)
  layout(){const T=ENCAMP.tents;return CampSite.layout(this.key,this.x,this.y,this.pop,T.per,T.most,T.rings)}
  /* (its fire's ground, once, when it is first drawn: where it was placed, if enough of its tents may stand round it (CAMP_SITE.spot
     need); else the spot ENCAMP.ground.step px apart within ground.r of it, on ground a tent may take (no road: CampSite.tentOk), reachable from it, where the most do (trees and rocks
     the generator does not see, worldart.js); a stream through its rings: only where they all do, so it takes no tent. Kept with it (grounded) */
  ground(){if(this.grounded)return;this.grounded=true;const G=ENCAMP.ground,k=this.tents,R=ENCAMP.tents.rings*CAMP_SITE.ring,
      need=WorldGround.stream(this.x-R,this.y-R,this.x+R,this.y+R)?k:Math.ceil(k*CAMP_SITE.spot.need),count=(x,y)=>CampSite.place(x,y,k,ENCAMP.tents.rings).length;
    const dry=CampSite.fireOk(this.x,this.y);let best={x:this.x,y:this.y,n:dry?count(this.x,this.y):-1};if(best.n>=need)return;
    const c=[];for(let j=-G.r;j<=G.r;j+=G.step)for(let i=-G.r;i<=G.r;i+=G.step)if(i||j)c.push([Math.hypot(i,j),this.x+i,this.y+j]);c.sort((a,b)=>a[0]-b[0]);
    for(const [,x,y] of c){if(!passable(tAt(Math.floor(x/TILE),Math.floor(y/TILE)))||!CampSite.tentOk(x,y+4)||!CampSite.fireOk(x,y)||!Router.reach(this,{x,y}))continue;const n=count(x,y);if(n>best.n)best={x,y,n};if(n>=need)break}
    if(best.x!==this.x||best.y!==this.y){CampSite.strike(this.key);ENC_PROPS.delete(this.key);this.x=best.x;this.y=best.y;this.tx=Math.floor(best.x/TILE);this.ty=Math.floor(best.y/TILE)}}
  draw(ents,cam,V){if(!this.inView(V))return;const a=this.area();if(a[2]<cam.x-16||a[0]>cam.x+VW+16||a[3]<cam.y-16||a[1]>cam.y+VH+40)return;this.ground();
    CampSite.draw(ents,cam,{key:this.key,x:this.x,y:this.y,n:this.pop,per:ENCAMP.tents.per,most:ENCAMP.tents.most,rings:ENCAMP.tents.rings,seed:this.seed,makeshift:!!this.TR.poor,pic:(q,i,clim)=>this.tentPic(q,i,clim)});this.drawProps(ents,cam);CampFolk.draw(this,ents,cam,V)}
  /* its pieces (ENCAMP_KINDS props: wagons, carts, crates, a shrine, drying racks, charcoal mounds), each where the ground lets it
     stand round its tents (CampSite.tentOk), ENCAMP_PROPS.gap from a tent and from one another, laid once from its seed */
  props(){const s=this,c=ENC_PROPS.get(s.key);if(c&&c.x===s.x&&c.y===s.y)return c.p;const X=ENCAMP_PROPS,sq=CAMP_SITE.squash,R=seeded(s.seed*131+71),out=[],
      L=s.layout(),r0=Math.max(10,...L.map(q=>Math.hypot(q.x-s.x,(q.y-s.y)/sq)))+X.ring,
      free=(x,y)=>Math.hypot(x-s.x,y-s.y)>=X.gap&&L.every(q=>Math.hypot(q.x-x,q.y-y)>=X.gap)&&out.every(q=>Math.hypot(q.x-x,q.y-y)>=X.gap)&&CampSite.tentOk(x,y);
    // (a piece that stacks: one heap of all of it; else each its own)
    for(const [type,n] of s.TR.props||[])for(let k=0,m=X[type].stack?1:n;k<m;k++){const a0=R()*Math.PI*2;let put=null;
      for(let r=r0-X.ring*.6;r<=r0+X.ring&&!put;r+=6)for(let j=0;j<16&&!put;j++){const a=a0+j/16*Math.PI*2,x=Math.round(s.x+Math.cos(a)*r),y=Math.round(s.y+Math.sin(a)*r*sq);if(free(x,y))put={type,x,y,s:Math.floor(R()*9),n:X[type].stack?n:1}}
      if(put)out.push(put)}
    ENC_PROPS.set(s.key,{x:s.x,y:s.y,p:out});return out}
  drawProps(ents,cam){const clim=CLIMS[climate[Math.floor(this.y/TILE)*MW+Math.floor(this.x/TILE)]]||'grass';
    const look=this.look(0);for(const q of this.props()){const pic=propPic(q,clim,look);ents.push({x:q.x,y:q.y,nf:1,st:true,f:()=>{const x=Math.round(q.x-cam.x-pic.ax),y=Math.round(q.y-cam.y-pic.ay+1);
      CampArt.put(pic,x,y);if(ENCAMP_PROPS[q.type].smoke)propSmoke(x+(pic.width>>1),y+pic.height-7,q.s)}})}}// (at the lab's scale: gfx/campart.js)
  // (its tents' look (ENCAMP_KINDS tents): tent i's style, cloth and trim; its biggest, the first, in the first style)
  look(i,seed=0){const T=this.TR.tents||{styles:['ridge'],cloth:CAMP_ART.canvas,trim:['#8a6a4a']},h=(this.seed+seed*7+i*13)>>>0;
    return{style:i===0?T.styles[0]:T.styles[h%T.styles.length],cloth:T.cloth[(h>>2)%T.cloth.length],trim:T.trim[(h>>4)%T.trim.length]}}
  tentPic(q,i,clim){const L=this.look(i,q.s);return CampArt.tent(L.style,L,this.seed+i,clim)}
  // (its tents' and pieces' pictures made ahead while you near it (structures.js lotsAhead), one at a time while the frame's ms last
  // from t0: true once all are made)
  warm(t0,ms){if(!this.known())return false;const clim=CLIMS[climate[Math.floor(this.y/TILE)*MW+Math.floor(this.x/TILE)]]||'grass',look=this.look(0),L=this.layout();
    const made=cv=>{const f=CampArt.fine(cv);return f!==cv||!cv.mk||sceneRes()<=1};// (CampArt's own budget spent: not made yet)
    for(let i=0;i<L.length;i++){if(performance.now()-t0>ms||!made(this.tentPic(L[i],i,clim)))return false}
    for(const q of this.props()){if(performance.now()-t0>ms||!made(propPic(q,clim,look)))return false}return true}
  // (its picture on its page: its tents and fire as they stand)
  view(){const s=this,L=s.layout(),clim=CLIMS[climate[Math.floor(s.y/TILE)*MW+Math.floor(s.x/TILE)]]||'grass',fl=campFlame();
    if(!L.length)return super.view();
    const all=[...L.map((q,i)=>[q,s.tentPic(q,i,clim)]),...s.props().map(q=>[q,propPic(q,clim,s.look(0))])].sort((a,b)=>a[0].y-b[0].y);
    return{key:'enc:'+s.seed+':'+s.kind+':'+all.length,x:s.x,y:s.y,alt:s.name,ps:[...all.map(([q,p])=>[p,q.x-p.ax,q.y-p.ay+1]),fl&&[fl.img,s.x-fl.ax,s.y-fl.ay]].filter(Boolean)}}
  about(r){const T=this.TR;return '<p>'+T.d+'</p><p class="muted">'+(this.pop>1?'About '+this.pop+' people live here, in '+this.tents+' tent'+(this.tents>1?'s':'')+'.':'He lives here alone.')+
    (this.until!=null?' They break camp in '+Math.max(1,this.until-G.day)+' days.':' They stay.')+'</p>'}
  get stayLine(){return this.until!=null?'They move on in '+Math.max(1,this.until-G.day)+' days':'They stay here'}
  // their wagons (the traders: their goods, your trophies) and their campfire (each sellsword, the pilgrims or minstrels, whoever
  // has news, and the fire to rest by)
  // (its sellswords at the hiring desk, as a town's barracks (ui/hiredesk.js, acts site-rec-*): a row for each kind, those of it
  // by name; hired, the first in line of that kind take your coin. The order (G.siteHire) belongs to this visit)
  deskOf(){const s=this,sw=s.swords(),of=k=>sw.filter(w=>w.k===k),lv=s.TR.levy;
    return new HireDesk('site-rec-',{state:G.siteHire||(G.siteHire={}),kinds:[...new Set(sw.map(w=>w.k))],cost:k=>mercCost(k,s.unit),avail:k=>of(k).length,willing:s.mercs,
      line:k=>of(k).map(w=>w.name).join(', '),note:lv?'They will follow you for bread and a little coin, and the hope of a home. Too few for a unit of their own, they can still refill yours.':
        'Sellswords need no standing, only coin. Too few for a unit of their own, they can still refill yours. '+(s.until!=null?'They move on with the camp in '+Math.max(1,s.until-G.day)+' days.':''),
      hire:(k,n,tgt)=>{const ws=of(k).slice(0,n),cost=ws.reduce((a,w)=>a+w.c,0);
        if(ws.length<n)return {ok:false,why:'Not that many willing'};if(P.gold<cost)return {ok:false,why:'Not enough gold'};if(partySize()+n>partyCap())return {ok:false,why:'No room in your band'};
        if(partyRoster(P).add(k,n,tgt)!==n)return {ok:false,why:'No room in a group for more '+ST[k].n};
        P.gold-=cost;s.mercs-=n;s.pop=Math.max(1,s.pop-(lv?n:0));(s.hired=s.hired||[]).push(...ws.map(w=>w.i));log(ws.map(w=>w.name).join(', ')+(n>1?' take':' takes')+' your coin and '+(n>1?'join':'joins')+' you as '+(n>1?n+' × '+ST[k].n:an(ST[k].n.toLowerCase()))+'.');return {ok:true,cost}}})}
  places(r){const TR=this.TR,s=this,left=Object.keys(s.stock).filter(g=>s.stock[g]>0).length,race=s.folkRace,u=s.unit,lv=TR.levy,sp=TR.special;
    return [TR.goods.length&&{k:'trade',n:'Wagons',ico:'stall',note:left?left+' goods for sale':'sold out',
      body:railCards([{pic:personPic('merchant',race),name:'The traders',role:TR.n,facts:[left?left+' goods for sale':['Sold out','bad'],s.stayLine]}])+'<div class="lab">Goods</div>'+
        Object.keys(s.stock).map(g=>{const p=travPrice(g),n=s.stock[g],k=Math.min(5,n);return railRow(GOODS[g].n,p+'g each, '+n+' left, you have '+goodN(g)+(k?', '+k+' for '+p*k+'g':''),railBtn('site-buy',g,'Buy',!k?'Sold out':P.gold<p*k?'Not enough gold':goodRoom(g)<k?'No room in your bag':''))}).join('')+
        (P.inv.some(x=>x&&x.k==='mat')?railRow('Your trophies','They pay a little less than a town market: '+Math.round(P.inv.reduce((a,x)=>a+(x&&x.k==='mat'?matPrice(x.id)*x.n:0),0)*.85)+'g for all',railBtn('site-sellpick',null,'Sell')):'')},
      u&&{k:'hire',n:lv?'Volunteers':'Sellswords',short:'Hire',ico:'shield',note:s.mercs?s.mercs+(lv?' willing to follow you':' sellsword'+(s.mercs>1?'s':'')+' willing'):lv?'no one else will go':'no sellswords left',
        body:'<div class="top rec-top"><span class="lab">'+RACES[race].n+(lv?' volunteers, ':' sellswords, ')+unitsLine()+'</span><span class="lab">'+s.mercs+' willing</span></div>'+
          (s.mercs?s.deskOf().body():'<p class="muted">'+(lv?'No one else is fit or willing to go.':'No one is left to hire: the sellswords went with their pay.')+'</p>')},
      {k:'fire',n:'Campfire',short:'Fire',ico:'fire',note:[sp&&!s.special&&{bless:'a blessing',song:'a song',counsel:'counsel',alms:'alms'}[sp],sp==='counsel'||s.news===G.day?'':'news',s.fire===G.day?'rested today':'rest'].filter(Boolean).join(', '),
      body:railCards([
        sp==='bless'&&{pic:personPic('priest',race),name:'The pilgrims',role:'Robed, singing softly',facts:[s.special?'They have blessed you':'A blessing: your mana restored, morale +8'],acts:[['site-bless',null,'Kneel',s.special?'They have blessed you already':'']]},
        sp==='song'&&{pic:personPic('innkeeper',race,2),name:'The minstrels',role:'A fiddle and painted wagons',facts:[s.special?'They sing of you already':'15 gold: renown +3, morale +5'],acts:[['site-song',null,'Pay 15g',s.special?'They already sing of you':P.gold<15?'Not enough gold':'']]},
        sp==='counsel'&&{pic:personPic('priest',race,3),name:'The hermit',role:'Has watched these lands for years',facts:[s.counsel&&G.day-s.counsel<7?'He has counselled you this week':'His counsel: the places nearest you have not found, Survival practice, morale +4'],acts:[['site-counsel',null,'Ask his counsel',s.counsel&&G.day-s.counsel<7?'Come back in '+(7-(G.day-s.counsel))+' days':'']]},
        sp==='alms'&&{pic:personPic('folk',race,4),name:'An elder of the refugees',role:'Fled the fighting with her kin',facts:[s.alms===G.day?'You gave them alms today':'20 gold for food: renown +1, morale +3'],acts:[['site-alms',null,'Give 20g',s.alms===G.day?'You gave today':P.gold<20?'Not enough gold':'']]},
        sp!=='counsel'&&{pic:personPic('folk',race,5),name:'A greybeard by the fire',role:'Knows the roads',facts:[s.news===G.day?'You have heard his news today':s.news?'Tells what he hears on the roads':'Tells of places you have not found'],acts:[['site-news',null,'Ask for news',s.news===G.day?'You have heard their news today':'']]}])+
        '<div class="lab">The fire</div>'+railRow('Share their fire','Recover half your missing health, stamina and mana. Morale +5',railBtn('site-fire',null,'Rest',s.fire===G.day?'You rested here today':''))}].filter(Boolean)}
  // (the places nearest it you have not found (not a camp): n of them, now on your map)
  unfound(n){const s=this;return W.sites.filter(o=>!o.seen&&o.scoutable&&!(o instanceof Encampment)).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)).slice(0,n)}
  act(a,arg,done){const s=this,tell=far=>far.length?'the '+far.map(o=>o.label+' to the '+compass(o.x-s.x,o.y-s.y)).join(', and the ')+'. '+(far.length>1?'Both are':'It is')+' on your map now.':'';
    if(a==='site-buy'){const g=arg,p=travPrice(g),k=Math.min(5,s.stock[g]||0);if(k&&P.gold>=p*k&&goodRoom(g)>=k){P.gold-=p*k;s.stock[g]-=k;invAdd('good',g,k);train('trade',k*p/40);done('You buy '+k+' '+GOODS[g].n.toLowerCase()+' for '+p*k+' gold.')}}
    // (Sell chooses first: which trophies; its Confirm sends site-sell with the bag's slots)
    else if(a==='site-sellpick'){const it=P.inv.map((x,i)=>[x,i]).filter(([x])=>x&&x.k==='mat');if(it.length)railPicker({title:'Sell trophies',sub:s.name,total:'They pay',unit:'g',confirm:['site-sell','Sell'],back:['site-tab','trade','Back'],encode:sel=>Object.keys(sel).filter(i=>sel[i]).join(','),
      items:it.map(([x,i])=>({id:i,name:MATS[x.id].n+' ×'+x.n,sub:Math.round(matPrice(x.id)*x.n*.85)+'g',max:1,unit:Math.round(matPrice(x.id)*x.n*.85)}))});return true}
    else if(a==='site-sell'){let g=0;const pick=arg?String(arg).split(',').map(Number):null;P.inv.forEach((x,i)=>{if(x&&x.k==='mat'&&(!pick||pick.includes(i))){g+=matPrice(x.id)*x.n;P.inv[i]=null}});g=Math.round(g*.85);if(g){P.gold+=g;train('trade',g/20);done('The travellers buy your trophies for '+g+' gold.')}}
    // (the hiring desk's acts: drawn again where it was, the focus back on the button pressed, or the list where you left it)
    else if(a.startsWith('site-rec-')){const d=s.deskOf();if(!d.act(a,arg))return true;updateHUD(true);const keep=panelScroll();showSite();panelScroll(keep);if(!d.focus(a))railFocus(a,arg);return true}
    else if(a==='site-fire'&&s.fire!==G.day){const m=vitals();s.fire=G.day;P.hp+=(m[0]-P.hp)/2;P.sp+=(m[1]-P.sp)/2;P.mp+=(m[2]-P.mp)/2;P.morale=clamp(P.morale+5,0,100);done('You share their fire and their stew. Everyone sleeps well.')}
    else if(a==='site-news'&&s.news!==G.day){const first=!s.news;s.news=G.day;
      const far=first?s.unfound(2):[];far.forEach(o=>o.seen=true);const it=rumourFrom(rumourSource('camp',s.tx+','+s.ty,s)).today[0];
      done([far.length?'They tell you of '+tell(far):'',it?'“'+rumourText(it)+'”':''].filter(Boolean).join(' ')||'They have no news you have not heard.')}
    else if(a==='site-counsel'&&!(s.counsel&&G.day-s.counsel<7)){s.counsel=G.day;const far=s.unfound(2);far.forEach(o=>o.seen=true);train('surv',6);P.morale=clamp(P.morale+4,0,100);
      done(far.length?'The hermit draws in the ash with a stick: '+tell(far):'The hermit talks of weather, roots and old roads. You learn more than you expected.')}
    else if(a==='site-alms'&&s.alms!==G.day&&P.gold>=20){s.alms=G.day;P.gold-=20;P.renown+=1;s.helped=(s.helped||0)+1;P.morale=clamp(P.morale+3,0,100);done('They buy bread with your coin. The children stare at your banner. (+1 renown)')}
    else if(a==='site-bless'&&!s.special){s.special=true;vitals();P.mp=maxMP();P.morale=clamp(P.morale+8,0,100);done('The pilgrims pray over you. Your mind is clear.')}
    else if(a==='site-song'&&!s.special&&P.gold>=15){s.special=true;P.gold-=15;P.renown+=3;P.morale=clamp(P.morale+5,0,100);done('By the next town, children are singing of you. (+3 renown)')}
    return true}
}
const TravellersCamp=Encampment;// (the old name)
const ENC_PROPS=new Map();onWorld(()=>ENC_PROPS.clear());
// (a piece's picture (gfx/campart.js), a heap of n for one that stacks, in its camp's colours, of the ground's climate)
const propPic=(q,clim,L)=>CampArt.prop(q.type,q.n||1,q.s,clim,L);
// (a mound's thin smoke, rising and fading on the real clock: puffs of fine px (the lab's scale), a px growing to two as they rise)
function propSmoke(x,y,s){const t=performance.now()/1000,w=1/WORLD_VIEW.fine,f=v=>Math.round(v/w)*w;ctx.save();ctx.fillStyle='#bdb6a8';
  for(let k=0;k<5;k++){const u=(t*.4+k/5+s*.1)%1,d=u<.4?w:2*w;ctx.globalAlpha=.45*(1-u);ctx.fillRect(f(x+Math.sin(u*5+s+k)*2),f(y-u*14),d,d)}ctx.restore()}
/* a camp's person on the map (CampFolk makes them): a world object you can click within your sight, to talk to him: the camp's page
   opens at his place there (ENCAMP_ROLES at), his greeting over it */
class CampDweller extends Person{
  get mapKind(){return 'dweller'}
  here(){const C=CampFolk.of.get(this.site);return !!C&&C.ppl.includes(this)&&!SiteLife.busy(this)}
  get meetsAnyTime(){return true}
  inView(V){return !this.hid&&yourSight(V).sees(this.x,this.y,1.2)}
  pick(at){if(this.inView(at.V))at.add(this,6,4)}
  meet(){CampFolk.meet(this)}
  get calling(){return this.role==='folk'?'one of the '+this.site.name.toLowerCase():an(this.role)}
  // (what he is at now, for his card: his chore; none told otherwise)
  get doing(){return this.chore?this.chore.name:''}
  tip(){const d=this.doing;return '<b>'+this.name+'</b><small>'+cap1(this.calling)+', of the '+this.site.name.toLowerCase()+(d?': '+d:'')+'</small><span class="act">Click: '+(this.chore?'busy':'talk')+'</span>'}
}
onAct('cf-',a=>CampFolk.act(a));
SITE_CLASS.travelers=Encampment;

/* ---------- a camp's people (doc §4): made from its seed when it comes near you (ENCAMP.folk.near), with saved identities and health in SiteLife; their routine figures are recreated near you, as the estates'
   workers are (world/folk.js); each where the hour says (ENCAMP.day.parts): asleep in his tent by night (the watch by the fire,
   another walking the ring), round the fire at its meals and in the evening, at his work by day (ENCAMP_ROLES: the fire, the ring,
   the wares, his tent's door, out to the woods or the rocks and back, a prayer at midday, music, children at play) with the camp's
   chores between and in their own hour (CampChore). A band or a beast near sends them into their tents,
   the guards to the fire. Drawn only within your sight. Their own seeded draws: the world's Math.random untouched ---------- */
/* ---------- a camp's chores (the owner, 2026-11-29: "make them have chore to do not just sitting only at the camp fire, give them
   some schedule"; data/encampments.js CAMP_CHORES, ENCAMP.chores) ----------
   One person's chore under way: its legs in turn, each a place in his camp and what he does there (plan: every leg's place found,
   AT; a chore one of whose places the camp lacks: null). CampFolk walks him to a leg's place; standing there, step: first he is at
   it for its time (his act and tool seen: CampFolk.draw), then he takes up or puts down its load and is off to the next leg's;
   false: it is done. His own seeded stream (R2): nothing of the world's ---------- */
class CampChore{
  constructor(k,legs){this.k=k;this.legs=legs;this.i=0;this.there=false}
  get name(){return CAMP_CHORES[this.k].n}
  // (off to its first place, whatever he held or bore put down)
  begin(p){const L=this.legs[0];p.tx=L.x;p.ty=L.y;p.wait=0;p.tool=L.tool||null;p.act=null;p.load=null;return this}
  step(p){const L=this.legs[this.i];if(!this.there){this.there=true;p.act=L.act||null;p.wait=L.time;return true}
    this.there=false;p.act=null;if(L.take!==undefined)p.load=L.take;const N=this.legs[++this.i];if(!N){p.tool=null;return false}
    p.tx=N.x;p.ty=N.y;p.tool=N.tool||null;return true}
  static plan(C,p,k){const D=CAMP_CHORES[k],R=p.R2,legs=[];if(!D)return null;
    for(const l of D.legs){const q=this.AT[l.at](C,p,R);if(!q)return null;legs.push({x:q.x,y:q.y,act:l.act,tool:l.tool,time:l.time[0]+R()*(l.time[1]-l.time[0]),take:l.take})}
    return new CampChore(k,legs)}
  // (ground a chore may be done on: he can stand there, off the road and the ford, dry, on no bridge's deck nor on anything the
  //  map's art keeps clear (worldart.js plan.clear: a road's band, a bridge's head, a gate))
  static ground(x,y){const t=tAt(Math.floor(x/TILE),Math.floor(y/TILE));return passable(t)&&t!==T_ROAD&&t!==T_FORD&&t!==T_WATER&&!WorldGround.wet(x,y)&&!WorldGround.bridge(x,y)&&!campKeptClear(x-3,y-3,x+3,y+3)}
  // (a place he walks straight to from the fire over dry ground: none across the water, by a bridge or round a lake)
  static dry(C,q){const s=C.s,d=Math.hypot(q.x-s.x,q.y-s.y);if(!this.ground(q.x,q.y))return false;for(let k=2;k<d-1;k++)if(WorldGround.wet(s.x+(q.x-s.x)*k/d,s.y+(q.y-s.y)*k/d))return false;return true}// (every px of the way: a brook is a px or two wide)
  // (one of the camp's pieces of these kinds: the first, or any by his stream; none: null)
  static piece(C,kinds,R){const a=C.P.filter(q=>kinds.includes(q.type));return a.length?a[R?Math.floor(R()*a.length):0]:null}
  /* (the nearest bank of water, or wood, he can walk to within ENCAMP.chores.reach tiles of the fire, found once for a camp: a
     water's bank the land beside a water tile, from its middle toward the water to 3 px short of the water as painted
     (WorldGround.wet), and only one he walks straight to over dry ground; none: null) */
  static near(C,kind){const K=C.near||(C.near={});if(kind in K)return K[kind];const s=C.s,r=ENCAMP.chores.reach,cx=Math.floor(s.x/TILE),cy=Math.floor(s.y/TILE),c=[];
    for(let ty=cy-r;ty<=cy+r;ty++)for(let tx=cx-r;tx<=cx+r;tx++){const t=tAt(tx,ty);
      if(kind==='wood'){if(t===T_FOREST)c.push({x:(tx+.5)*TILE,y:(ty+.5)*TILE});continue}
      if(t!==T_WATER)continue;
      for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=tAt(tx+i,ty+j);if(u===T_WATER||u===T_FORD||!passable(u))continue;
        const ax=(tx+i+.5)*TILE,ay=(ty+j+.5)*TILE;let k=0;while(k<TILE&&!WorldGround.wet(ax-i*(k+1),ay-j*(k+1)))k++;k=Math.max(0,k-3);c.push({x:ax-i*k,y:ay-j*k})}}
    c.sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y));
    let got=null;for(const q of c.slice(0,24))if(Math.hypot(q.x-s.x,q.y-s.y)>14&&CampChore.dry(C,q)&&Router.reach({x:s.x,y:s.y},q)){got=q;break}return K[kind]=got}
  // (the places of a camp a leg may be at: where one stands there, by the camp, the man and his stream; null: the camp has none)
  static AT={
    fire:(C,p,R)=>({x:C.s.x+(p.i%2?9:-9)+R()*2-1,y:C.s.y+4+R()*2}),
    pot:(C,p,R)=>({x:C.s.x+(p.i%2?6:-6)+R()*3-1.5,y:C.s.y+3+R()*2}),
    pile:(C,p,R)=>{const q=CampChore.piece(C,['woodpile']);return q?{x:q.x+(p.i%2?9:-9)+R()*4-2,y:q.y+2+R()*2}:{x:C.s.x+(p.i%2?16:-16)+R()*4-2,y:C.s.y+8+R()*2}},
    water:(C,p,R)=>{const w=CampChore.near(C,'water'),q=w||CampChore.piece(C,['barrels']);return q?{x:q.x+(w?R()*6-3:p.i%2?8:-8),y:q.y+(w?0:3)}:null},
    wood:(C,p,R)=>{const w=CampChore.near(C,'wood'),q=w||CampChore.piece(C,['woodpile']);return q?{x:q.x+(w?R()*8-4:p.i%2?-9:9),y:q.y+(w?R()*6-3:3)}:null},
    tents:(C,p,R)=>{const q=C.L[Math.floor(R()*C.L.length)];return{x:q.x+(R()<.5?-1:1)*(CAMP_SITE.tent[0]+3),y:q.y+2}},
    door:(C,p)=>({x:p.door.x+4,y:p.door.y+1}),
    goods:(C,p,R)=>{const q=CampChore.piece(C,['wagon','cart','crates','sacks','barrels','stall'],R);return q?{x:q.x+(p.i%2?9:-9)+R()*4-2,y:q.y+4+R()*2}:null},
    beasts:(C,p,R)=>{const b=C.beasts[Math.floor(R()*C.beasts.length)];return b?{x:b.hx+7,y:b.hy+2}:null},
    grass:(C,p,R)=>{for(let j=0;j<6;j++){const a=R()*Math.PI*2,r=C.ring+8+R()*26,x=C.s.x+Math.cos(a)*r,y=C.s.y+Math.sin(a)*r*CAMP_SITE.squash;if(CampChore.dry(C,{x,y}))return{x,y}}return null},
    shrine:(C,p,R)=>{const q=CampChore.piece(C,['shrine']);return q?{x:q.x+(p.i%3-1)*6+R()*4-2,y:q.y+5+p.i%2*2+R()*2}:null},
    rack:(C,p,R)=>{const q=CampChore.piece(C,['rack'],R);return q?{x:q.x+(p.i%2?8:-8)+R()*4-2,y:q.y+3+R()*2}:null}};
}
class CampFolk{
  static of=new Map();
  static forget(s){this.of.delete(s)}
  // (the i-th of n seats at the fire: round it but for the far side (ENCAMP.folk.open of the ring, behind the fire as you look at it:
  //  whoever sat there was drawn under its frame, his head over its bar; the owner, 2026-11-28: "Character behind fire sprite seems weird");
  //  more than row[0] of them in two rows, every other one row[1] px further out)
  static seatAngle(i,n){const o=ENCAMP.folk.open;return (o-.5)*Math.PI+(i+.5)/n*2*Math.PI*(1-o)}
  // (who lives there: pop people (most at most), their roles filled in the kind's order and shares, each his tent, his seat at the
  // fire, his look, his own stream)
  static make(s){s.ground();const T=s.TR,F=ENCAMP.folk,n=Math.min(s.residents?.slots||s.pop,F.most),L=s.layout().slice(),R=seeded(s.seed*7919+13),roles=[];
    for(const [r,sh] of T.roles){const k=Math.max(1,Math.round(sh*n));for(let j=0;j<k&&roles.length<n;j++)roles.push(r)}while(roles.length<n)roles.push(T.roles[0][0]);
    const bare=!L.length;if(bare)L.push({x:s.x+10,y:s.y-4});
    const N=FOLK_NAMES[s.folkRace]||FOLK_NAMES.human,ppl=roles.map((role,i)=>{const a=CampFolk.seatAngle(i,n),sr=F.seat+(n>F.row[0]&&i%2?F.row[1]:0),q=L[i%L.length];return Object.assign(new CampDweller(),{site:s,name:N[folkHash(s.seed+'|'+i)%N.length],role,R:ENCAMP_ROLES[role],i,v:Math.floor(R()*7),door:{x:q.x+3,y:q.y+3},seat:{x:s.x+Math.cos(a)*sr,y:s.y+3+Math.sin(a)*sr*CAMP_SITE.squash},
      x:s.x,y:s.y,tx:s.x,ty:s.y,wait:0,walked:0,dir:R()<.5?-1:1,mode:null,hid:false,R2:seeded(s.seed*31+i*977+5)})});
    const watch=ppl.filter(p=>p.R.watch);watch.forEach((p,j)=>p.watch=j===0?'fire':j===1?'ring':null);
    const C={s,L,bare,ppl,P:s.props(),beasts:this.herd(s,L,s.props()),ring:Math.max(...L.map(q=>Math.hypot(q.x-s.x,(q.y-s.y)/CAMP_SITE.squash)),8)+F.ring};this.of.set(s,C);this.seats(C);
    // (placed where the hour has them: as if you had watched all along)
    for(const p of ppl){this.aim(C,p,this.mode(C,p),true);this.clear(C,p);p.x=p.tx;p.y=p.ty;p.wait=p.R2()*2;if(p.mode==='sleep')p.hid=true}
    SiteLife.attachCamp(C);return C}
  // (the seats under a tent's or a piece's picture (a tent before the fire stands with its roof up to it: one seated there was drawn
  //  under it), each moved round its ring from its place to the nearest free one on the fire's open side and clear of the others
  //  (ENCAMP.folk.gap px), else so a row (row[1]) further out, up to 7; the rest where they were)
  static seats(C){const F=ENCAMP.folk,s=C.s,sq=CAMP_SITE.squash,n=C.ppl.length,lo=(F.open-.5)*Math.PI,span=2*Math.PI*(1-F.open),
      bad=C.ppl.filter(p=>this.inBlock(C,p.seat.x,p.seat.y)),taken=C.ppl.filter(p=>!bad.includes(p)).map(p=>p.seat);
    for(const p of bad){const a0=this.seatAngle(p.i,n),r0=Math.hypot(p.seat.x-s.x,(p.seat.y-s.y-3)/sq);let put=null;
      for(let k=0;k<8&&!put;k++)for(let d=0;d<=span&&!put;d+=.05)for(const a of [a0+d,a0-d]){if(a<lo||a>lo+span)continue;
        const x=s.x+Math.cos(a)*(r0+k*F.row[1]),y=s.y+3+Math.sin(a)*(r0+k*F.row[1])*sq;if(!this.inBlock(C,x,y)&&taken.every(q=>Math.hypot(q.x-x,q.y-y)>=F.gap)){put={x,y};break}}
      if(put){p.seat=put;taken.push(put)}}}
  // (what he does now: sleep, watch (by the fire), ring (walking it), seat (at the fire), work, hide (in his tent: danger))
  static mode(C,p){const m=this.mode0(C,p);return m==='sleep'&&C.bare?'seat':m}// (no tent stands: they sleep round the fire)
  // (the part of the camp's day it is, ENCAMP.day.parts: meal, work, chores, fire; after them night)
  static part(f=Clock.frac){for(const [till,k] of ENCAMP.day.parts)if(f<till)return k;return 'night'}
  static mode0(C,p){const k=this.part(),danger=C.danger;
    if(danger)return p.R.watch||p.role==='guard'?'seat':'sleep';
    if(k==='night')return p.watch==='fire'?'seat':p.watch==='ring'?'ring':'sleep';
    if(k==='fire')return 'seat';
    // (a meal: the cook on his feet at the pot, one guard still walking the ring, the rest seated)
    if(k==='meal')return p.R.work==='fire'?'work':p.watch==='ring'?'ring':'seat';
    return k}
  // (a chore for him now, begun: at a meal the cook's cooking; in the hour of chores, or between his own work, by his work's share
  //  (ENCAMP.chores hour, share), one of his role's the camp has the places for; none: null)
  static chore(C,p,mode){const X=ENCAMP.chores,w=p.R.work,R=p.R2,list=p.R.chores||X.any;
    if(this.part()==='meal')return w==='fire'?CampChore.plan(C,p,'cook'):null;
    if(!list.length||R()>=(mode==='chores'?X.hour[w]??1:X.share[w]??0))return null;
    for(let j=0;j<X.tries;j++){const c=CampChore.plan(C,p,list[Math.floor(R()*list.length)]);if(c)return c}return null}
  // (its animals (ENCAMP_KINDS beasts: the prospectors' goats, the nomads' camels and goats): each tethered past the tents on ground
  // it may stand (not water, rock or a road, clear of tents and pieces), grazing round it)
  static herd(s,L,P){const G=ENCAMP.folk.graze,R=seeded(s.seed*577+29),out=[],r0=Math.max(10,...L.map(q=>Math.hypot(q.x-s.x,(q.y-s.y)/CAMP_SITE.squash)))+G.out;
    const ok=(x,y)=>{const t=tAt(Math.floor(x/TILE),Math.floor(y/TILE));return passable(t)&&t!==T_ROAD&&t!==T_FORD&&[...L,...P,...out].every(q=>Math.hypot(q.x-x,q.y-y)>=10)};
    for(const [id,n] of s.TR.beasts||[]){if(!CRITTERS[id])continue;const a0=R()*Math.PI*2;for(let k=0;k<n;k++){let put=null;
      for(let j=0;j<24&&!put;j++){const a=a0+(k*.35+j/24)*Math.PI*2,x=s.x+Math.cos(a)*r0,y=s.y+Math.sin(a)*r0*CAMP_SITE.squash;if(ok(x,y))put={id,x,y,hx:x,hy:y,tx:x,ty:y,wait:R()*G.pause[1],walked:0,dir:R()<.5?-1:1,v:Math.floor(R()*5),R:seeded(s.seed*13+out.length*101+7)}}
      if(put)out.push(put)}}
    return out}
  // (an animal's moment: by day it grazes, a few px at a time round its tether; by night, or with danger near, it stands)
  static graze(C,b,d){const G=ENCAMP.folk.graze,f=Clock.frac;b.moving=false;if(f>=ENCAMP.day.dusk||C.danger)return;if(b.wait>0){b.wait-=d;return}
    const dx=b.tx-b.x,dy=b.ty-b.y,dd=Math.hypot(dx,dy);
    if(dd>.5){const st=Math.min(dd,moveStep(Speed.pace('graze'),d));b.x+=dx/dd*st;b.y+=dy/dd*st;b.walked+=st;if(Math.abs(dx)>.2)b.dir=dx>0?1:-1;b.moving=true;return}
    const a=b.R()*Math.PI*2,r=b.R()*G.r,x=b.hx+Math.cos(a)*r,y=b.hy+Math.sin(a)*r*.7;if(passable(tAt(Math.floor(x/TILE),Math.floor(y/TILE)))&&!this.inBlock(C,x,y)){b.tx=x;b.ty=y}b.wait=G.pause[0]+b.R()*(G.pause[1]-G.pause[0])}
  // (where he goes next for that, from where he is; fresh: placed there at once)
  static aim(C,p,mode,fresh){const s=C.s,F=ENCAMP.folk,X=ENCAMP.chores,R=p.R2,w=p.R.work,f=Clock.frac,pray=w==='pray'&&f>=ENCAMP.day.pray[0]&&f<ENCAMP.day.pray[1],busy=mode==='work'||mode==='chores';
    // (a chore under way goes on through his work and the hour of chores; anything else calls him from it, what he held put down)
    if(p.chore&&busy&&!pray&&!fresh){p.mode=mode;return}
    p.mode=mode;p.kneel=false;p.play=false;p.chore=null;p.act=null;p.tool=null;p.load=null;
    const go=(x,y,wait)=>{p.tx=x;p.ty=y;p.wait=wait||0};
    if(mode==='sleep')return go(p.door.x,p.door.y);
    if(mode==='seat'){p.play=w==='play';return go(p.seat.x,p.seat.y)}
    const ring=()=>{p.wi=((p.wi??Math.floor(R()*8))+1)%8;const a=p.wi/8*Math.PI*2;go(s.x+Math.cos(a)*C.ring,s.y+Math.sin(a)*C.ring*CAMP_SITE.squash,R()*1.2)};
    if(mode==='ring')return ring();
    if(w==='ring')return ring();
    if(pray){p.kneel=true;return go(p.seat.x,p.seat.y,F.pause[1])}
    // (one who works out on his ground: home first from it, what he got there on his back; home, it is put down)
    if(w==='out'&&!fresh){if(p.leg==='at'||p.leg==='go'&&mode==='chores'){p.load=p.leg==='at'&&!p.R.unit&&X.out[p.R.to]?.load||null;p.leg='back';return go(p.door.x,p.door.y)}if(p.leg==='back')p.leg=null}
    // (a chore: in the hour of chores, or between his own work)
    if(!(fresh&&w==='out'&&mode==='work')){const c=this.chore(C,p,mode);if(c){p.chore=c.begin(p);return}}
    if(w==='fire')return go(s.x+(p.i%2?7:-7),s.y+2+R()*2,F.pause[0]);
    // (by the wares: a wagon, a stall or the crates; about the carts and barrels; a burner at his mound; else by the first tent)
    const by=ks=>C.P.find(q=>ks.includes(q.type));
    if(w==='goods'){const q=by(['stall','wagon','crates'])||C.L[0];return go(q.x-8+R()*4,q.y+5,F.pause[0]+R()*F.pause[1])}
    if(w==='tend'){const q=by(['wagon','cart','barrels'])||C.L[0];return go(q.x-12+R()*10,q.y+6+R()*3,F.pause[0]+R()*F.pause[1])}
    // (at his own work by his tent, or a burner at his mound: seen at it, ENCAMP_ROLES act)
    if(w==='tent'){const q=p.role==='burner'&&by(['mound']);if(p.R.act){p.act=p.R.act[0];p.tool=p.R.act[1]}if(q)return go(q.x+(p.i%2?9:-9),q.y+2,F.pause[1]);return go(p.door.x+4,p.door.y,F.pause[1])}
    if(w==='pray')return go(p.door.x+R()*6-3,p.door.y+2,F.pause[0]+R()*F.pause[1]);
    if(w==='play'){p.play=true;return go(p.seat.x+R()*4-2,p.seat.y,F.pause[1])}
    if(w==='run'){const q=C.L[Math.floor(R()*C.L.length)];return go(q.x+R()*10-5,q.y+4+R()*4,R()*F.pause[0])}
    if(w==='out'){// (out to his day's spot on his ground and back, again and again; fresh: at it)
      if(!p.spot||p.spotDay!==G.day){p.spot=this.spot(C,p);p.spotDay=G.day}
      p.leg='go';return go(p.spot.x,p.spot.y,fresh?0:F.pause[0]+R()*F.pause[1])}
    const q=C.L[Math.floor(R()*C.L.length)];return go(q.x+R()*16-8,q.y+6+R()*6,F.pause[0]+R()*F.pause[1])}
  // (his work spot: a tile of his kind of ground (to) out ENCAMP.folk.out tiles, one he can walk to (Router.reach: round water and rock
  // by the router's ways, step); drawn from the ring's own tiles of it, so a small grove is found as well as a forest; none: near the camp)
  static spot(C,p){const s=C.s,F=ENCAMP.folk,R=p.R2,to=p.R.to,ok=k=>to==='wood'?k===T_FOREST:to==='rock'?k===T_HILL||k===T_MOUNT:to==='grass'?k===T_OPEN:k!==T_WATER&&k!==T_ROAD&&k!==T_FORD;
    const o=F.out[1]+1,cx=Math.floor(s.x/TILE),cy=Math.floor(s.y/TILE),L=[];
    for(let ty=cy-o;ty<=cy+o;ty++)for(let tx=cx-o;tx<=cx+o;tx++){const t=tAt(tx,ty);if(!ok(t)||t===T_MOUNT&&!nearTile(tx,ty,T_HILL,0)||!passable(t))continue;
      const x=(tx+.2+R()*.6)*TILE,y=(ty+.2+R()*.6)*TILE,d=Math.hypot(x-s.x,y-s.y)/TILE;if(d>=F.out[0]&&d<=F.out[1])L.push({x,y})}
    for(let k=0;k<40&&L.length;k++){const q=L.splice(Math.floor(R()*L.length),1)[0];if(Router.reach({x:s.x,y:s.y},q))return q}
    return{x:s.x+(R()<.5?-1:1)*TILE*2,y:s.y+TILE}}
  // (everyone out of his tent, for a click: world.js worldObjects)
  static all(){const out=[];for(const C of this.of.values())for(const p of C.ppl)if(!p.hid&&!SiteLife.busy(p))out.push(p);return out}
  // (talked to: his camp's page, at his place in it if it has one (no wares: its fire), his greeting over it)
  /* a talk with him (the owner, 2026-12-04: "all living like town folks should interact the same as NPC, bring dialogue system"):
     what he does as you come up, then his place in the camp's page (his reply: cf-go); at a chore, his words over his head instead
     (ui/speech.js), and nothing more from him a while however often he is clicked */
  static at(p){const s=p.site;return p.R.at==='trade'&&!s.TR.goods.length||p.R.at==='hire'&&!s.unit?'fire':p.R.at}
  static meet(p){if(Speech.busy(p))return;const s=p.site,B=DIALOGUE.busy;
    if(p.chore||G.mode!=='world'||G.modal)return Speech.say(p,B[(p.said=(p.said||0)+1)%B.length]);
    G.campTalk=p;new Conversation(new PieceSpeaker({role:'camper',o:p,key:'camp:'+s.seed+':'+p.i,name:p.name,sub:cap1(p.calling)+', of the '+s.name.toLowerCase(),
      replies:[{act:'cf-go',arg:this.at(p),label:DIALOGUE.camp[this.at(p)]||'Show me.',primary:true}]})).say(htmlText(p.name)+' '+p.R.say+'.',true).show({close:['cf-leave',null,'Leave']})}
  // (his reply: the camp's page at his place, his greeting over it; Leave: back to the map)
  static act(a){const p=G.campTalk;G.campTalk=null;Conversation.now=null;hidePanel();if(a!=='cf-go'||!p)return;const s=p.site;s.solo(this.at(p));if(G.site!==s)return;
    G.siteMsg=htmlText(p.name)+', '+p.calling+', '+p.R.say+'.';showSite()}
  // each moment: the camps near you have their people, those far forget them; each walks to where he is going, stops a while, and
  // goes on to the next; going to sleep, he goes into his tent at its door (unseen), and out of it again when he wakes
  static step(d){const F=ENCAMP.folk;if(!W.sites)return;
    for(const [s] of this.of)if(!W.sites.includes(s)||s.cleared||Math.hypot(s.x-P.x,s.y-P.y)>F.near+120)this.of.delete(s);
    for(const s of W.sites){if(!(s instanceof Encampment)||s.cleared||!s.known()||Math.hypot(s.x-P.x,s.y-P.y)>F.near)continue;
      const C=this.of.get(s)||this.make(s);C.danger=folkThreat(s.x,s.y,F.danger);for(const b of C.beasts)this.graze(C,b,d);
      for(const p of C.ppl){if(SiteLife.busy(p)){p.moving=false;continue}const m=this.mode(C,p);if(m!==p.mode){if(p.hid&&m!=='sleep'){p.hid=false;p.x=p.door.x;p.y=p.door.y}this.aim(C,p,m)}
        if(p.hid){p.moving=false;continue}
        if(p.wait>0){p.wait-=d;p.moving=false;continue}
        this.clear(C,p);const dx=p.tx-p.x,dy=p.ty-p.y,dd=Math.hypot(dx,dy);
        // (a long walk, out to his work or home from it, by the router's ways (WAY.folk: a worker's); within the camp, or none found,
        //  straight, round the tents and pieces in his way (via); never by the router while within the camp's grid, its ways not round them)
        if(dd>1){const st=Math.min(dd,footStep(C.danger?'hurry':F.gait,d)*(p.R.child?F.run:1)),x0=p.x,y0=p.y,v=this.via(C,p);
          if(v){const vx=v.x-x0,vy=v.y-y0,vd=Math.hypot(vx,vy),s=Math.min(st,vd);p.x=x0+vx/vd*s;p.y=y0+vy/vd*s}
          else if(!(dd>F.route*TILE&&!this.within(C,p.x,p.y)&&Router.travel(p,{x:p.tx,y:p.ty,road:WAY.folk},st)&&Math.hypot(p.x-x0,p.y-y0)>st*.2)){p.x=x0+dx/dd*st;p.y=y0+dy/dd*st}
          const m=Math.hypot(p.x-x0,p.y-y0);p.walked+=m;if(Math.abs(p.x-x0)>.05)p.dir=p.x>x0?1:-1;p.moving=true;continue}
        p.moving=false;if(p.mode==='sleep'){p.hid=true;continue}
        // (at his chore's place: at it a while, then on to its next; done: what is next for him)
        if(p.chore){if(p.chore.step(p))continue;p.chore=null}
        // (there: at work out on his ground a while, seen at it (ENCAMP.chores.out); else on to the next of his round)
        if(p.R.work==='out'&&p.mode==='work'&&p.leg==='go'){const O=!p.R.unit&&ENCAMP.chores.out[p.R.to];p.wait=F.work[0]+p.R2()*(F.work[1]-F.work[0]);p.leg='at';p.act=O?O.act:null;p.tool=O&&O.tool||null;continue}
        this.aim(C,p,p.mode)}}}
  /* (what they walk round: each tent's and piece's picture on the map, its drawn box from its top down to its foot, made once for
     the camp. A tent stands whole at its foot (gfx/depth.js depthPic): one whose feet were within it had it drawn back over him, and
     he walked over its roof cut off (the owner, 2026-12-03: "When unit walking over roofs of the buildings or structure, the sprite
     get cut-off"); ENCAMP.folk.clear: px kept from it at its sides, and over and under it; null: none, they walk straight) */
  static blocks(C){if(!ENCAMP.folk.clear)return [];if(C.B)return C.B;const s=C.s,[m,v]=ENCAMP.folk.clear,clim=CLIMS[climate[Math.floor(s.y/TILE)*MW+Math.floor(s.x/TILE)]]||'grass',out=[];
    const add=(q,pic)=>{const b=opaqueBox(pic);if(b[2]<=b[0])return;const X=Math.round(q.x-pic.ax),Y=Math.round(q.y-pic.ay+1);out.push([X+b[0]-m,Y+b[1]-v,X+b[2]+1+m,Y+pic.height+v])};
    if(!C.bare)C.L.forEach((q,i)=>add(q,s.tentPic(q,i,clim)));for(const q of C.P)add(q,propPic(q,clim,s.look(0)));return C.B=out}
  static inside(b,x,y){return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]}
  static inBlock(C,x,y){return this.blocks(C).some(b=>this.inside(b,x,y))}
  // (a place out of any block: to its nearest side that is clear ground and in none; a few times over, blocks touching)
  static out(C,x,y){for(let k=0;k<4;k++){const b=this.blocks(C).find(b=>this.inside(b,x,y));if(!b)break;
      [x,y]=[[b[0]-1,y],[b[2]+1,y],[x,b[1]-1],[x,b[3]+1]].map(([u,v])=>[u,v,Math.hypot(u-x,v-y)+(this.free(C,u,v)?0:1e4)]).sort((a,b)=>a[2]-b[2])[0]}
    return{x,y}}
  // (his goal out of any block, once as it is set)
  static clear(C,p){if(p.ck===p.tx+','+p.ty)return;p.path=null;const q=this.out(C,p.tx,p.ty);p.tx=q.x;p.ty=q.y;p.ck=p.tx+','+p.ty}
  static free(C,x,y){return !this.inBlock(C,x,y)&&passable(tAt(Math.floor(x/TILE),Math.floor(y/TILE)))}
  // (a straight way from a to b in no block, half a px at a time)
  static see(C,ax,ay,bx,by){const n=Math.ceil(2*Math.hypot(bx-ax,by-ay));for(let k=1;k<=n;k++)if(this.inBlock(C,ax+(bx-ax)*k/n,ay+(by-ay)*k/n))return false;return true}
  // (the camp's ground in cells of ENCAMP.folk.cell px round its blocks, each shut if its middle is in one or on ground he may not
  //  stand on; made once for the camp; no blocks: null)
  static grid(C){if(C.G!==undefined)return C.G;const B=this.blocks(C);if(!B.length)return C.G=null;const c=ENCAMP.folk.cell,m=2*c,
      x0=Math.min(...B.map(b=>b[0]))-m,y0=Math.min(...B.map(b=>b[1]))-m,w=Math.ceil((Math.max(...B.map(b=>b[2]))+m-x0)/c),h=Math.ceil((Math.max(...B.map(b=>b[3]))+m-y0)/c),shut=new Uint8Array(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)shut[j*w+i]=this.free(C,x0+(i+.5)*c,y0+(j+.5)*c)?0:1;
    return C.G={x0,y0,w,h,c,shut}}
  static within(C,x,y){const G=this.grid(C);return !!G&&x>=G.x0&&x<G.x0+G.w*G.c&&y>=G.y0&&y<G.y0+G.h*G.c}
  /* (his way to (tx, ty) round the camp's tents and pieces, its corners: in a block, out of it first by its nearest side; then none
     if he sees his goal from there; else the fewest cells over the camp's grid from the open cell by him to the open cell by it,
     never into a shut one nor cutting one's corner, drawn tight (each corner the furthest he sees on it). A goal past the grid: the
     way to its edge toward it, on from there as before. No way: none, straight) */
  static path(C,x,y,tx,ty){const G=this.grid(C);if(!G)return [];const pre=[];if(this.inBlock(C,x,y)){const q=this.out(C,x,y);pre.push(q);x=q.x;y=q.y}
    if(this.see(C,x,y,tx,ty))return pre;const {x0,y0,w,h,c,shut}=G,inG=this.within(C,tx,ty),from=new Int32Array(w*h).fill(-1),
      mid=a=>({x:x0+(a%w+.5)*c,y:y0+(Math.floor(a/w)+.5)*c}),
      // (the open cell nearest a place, 4 cells round its own at most (one by a block's edge has its middle in it), one he sees from
      //  it first)
      near=(x,y)=>{const gi=Math.floor((x-x0)/c),gj=Math.floor((y-y0)/c);let n=-1,nd=1e9;
        for(let j=Math.max(0,gj-4);j<=Math.min(h-1,gj+4);j++)for(let i=Math.max(0,gi-4);i<=Math.min(w-1,gi+4);i++){const a=j*w+i,m=mid(a),d=(m.x-x)**2+(m.y-y)**2+(this.see(C,x,y,m.x,m.y)?0:1e6);if(!shut[a]&&d<nd){nd=d;n=a}}return n},
      gx=Math.max(x0,Math.min(x0+w*c-1,tx)),gy=Math.max(y0,Math.min(y0+h*c-1,ty)),S=near(x,y);let T=near(gx,gy);
    if(S<0)return pre;from[S]=S;const Q=[S];let R=S,rd=1e9;
    for(let k=0;k<Q.length&&!(T>=0&&from[T]>=0);k++){const a=Q[k],i=a%w,j=(a-i)/w,m=mid(a),d=(m.x-gx)**2+(m.y-gy)**2;if(d<rd){rd=d;R=a}
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj,b=jj*w+ii;if((!di&&!dj)||ii<0||jj<0||ii>=w||jj>=h||from[b]>=0)continue;
        if(shut[b]||di&&dj&&(shut[j*w+ii]||shut[jj*w+i]))continue;from[b]=a;Q.push(b)}}
    // (his goal not to be reached round them (in a gap too narrow, shut in): the cell nearest it he can reach his goal instead, or
    //  one past the grid's edge his way to it from there)
    let to=null;if(T<0||from[T]<0){T=R;if(inG){to=mid(T);tx=to.x;ty=to.y}}
    const pts=[];for(let a=T;;a=from[a]){pts.push(mid(a));if(a===S)break}pts.reverse();if(inG)pts.push({x:tx,y:ty});
    const way=[];let ax=x,ay=y;for(let k=0;k<pts.length;){let f=k;while(f+1<pts.length&&this.see(C,ax,ay,pts[f+1].x,pts[f+1].y))f++;way.push(pts[f]);ax=pts[f].x;ay=pts[f].y;k=f+1}
    if(inG)way.pop();const all=pre.concat(way);all.to=to;return all}
  // (the corner he walks to next on his way (path, made as his goal is set, again if he was put off it: the next corner, or his goal,
  //  out of his sight, while he or it is within the camp); none: null)
  static via(C,p){const q0=p.path&&(p.path[0]||{x:p.tx,y:p.ty});if(!p.path||(p.path.length||this.within(C,p.tx,p.ty)||this.within(C,p.x,p.y))&&!this.inBlock(C,p.x,p.y)&&!this.see(C,p.x,p.y,q0.x,q0.y)){p.path=this.path(C,p.x,p.y,p.tx,p.ty);const q=p.path.to;if(q){p.tx=q.x;p.ty=q.y;p.ck=q.x+','+q.y}}
    while(p.path.length&&Math.hypot(p.path[0].x-p.x,p.path[0].y-p.y)<.5)p.path.shift();return p.path[0]||null}
  // (its people within your sight, each by his feet: a soldier of their people for a guard, a hunter or a ranger, else in their dress
  // (people.js folkLook); sitting or kneeling at the fire: his legs drawn short under him (ENCAMP.folk.sit: his figure's sit[0] rows
  //  of legs in sit[1], his body as much lower; they were cut off flat: "and got cut off"); a child smaller; the players bob to
  //  their tune)
  static figure(s,p,pose){const race=s.folkRace;return p.R.unit?unitSprite(RACES[race][p.R.unit],0,false,p.v,pose,false,false,s.TR.col):personAt(p.R.look,race,p.v+p.i,pose,p.tool,p.load)}
  // (that figure standing, as its camp's weather dresses him: his portrait's, data/dialogue.js TALK_FIG)
  static fig(p){const s=p.site;return dressedIn(dressClimAt(s.x,s.y),()=>this.figure(s,p,0))}
  static draw(s,ents,cam,V){const C=this.of.get(s);if(!C)return;const cl=dressClimAt(s.x,s.y),S=yourSight(V),k0=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,race=s.folkRace,now=performance.now()/1000;
    // (its animals as the herds are drawn (critters.js, gfx/sprites.js critterArt): their battle figure at the marchers' scale)
    // (each, man and beast, through its coming into your sight and going, a man into his tent and out of it: marchdraw.js SeenFade)
    for(const b of C.beasts){const fade=SeenFade.of(b,S.sees(b.x,b.y,1.2));if(fade<=0)continue;ents.push({x:b.x,y:b.y,f:SeenFade.wrap(fade,()=>{const A0=critterArt(b.id,0,b.v),N=PX.MAP_STEPS,fr=b.moving?Math.floor(b.walked/Math.max(4,A0.w)*N)%N:0,A=critterArt(b.id,fr,b.v),sx=Math.round(b.x-cam.x),sy=Math.round(b.y-cam.y),w=Math.max(4,A.w-2),cut=herdWade(b,A);
      if(critterModel(b,b.id,b.v,{go:!!b.moving},cut,b.dir,A,sx,sy,b.x,b.y))return;ctx.save();subT(b);if(!cut){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(sx-(w>>1),sy-1,w,2)}wadeDraw(A.s,sx,sy,b.dir<0?-A.k:A.k,A.k,-(A.s.width>>1),-A.s.height+(A.k<1?2:1),cut,b.v,b.moving,b.x,b.y);ctx.restore()})})}// (in water wading as a herd's: critters.js herdWade)
    for(const p of C.ppl){const fade=SeenFade.of(p,!p.hid&&!SiteLife.busy(p)&&S.sees(p.x,p.y,1.2));if(fade<=0)continue;
      // (at a chore or his own work, standing where it is done: chopping or hammering (a blow's three frames, ENCAMP.chores.beat a
      //  second), kneeling; a tool in his hand, a load on his back (gfx/people.js personAt); a soldier's own figure bears none)
      ents.push({x:p.x,y:p.y,f:SeenFade.wrap(fade,()=>dressedIn(cl,()=>{const act=!p.moving&&Math.hypot(p.tx-p.x,p.ty-p.y)<=1.5?p.act:null,blow=p.R.unit?0:act==='chop'?ATK_BASE.overhead:act==='work'?ATK_BASE.swing:0,
        pose=p.moving?2+footFrame(p.walked,p.v):blow?blow+Math.floor(now*ENCAMP.chores.beat+p.i*.37)%3:0,sp=this.figure(s,p,pose),
        k=k0*(p.R.child?.72:1),low=!p.moving&&(p.kneel||act==='kneel'||p.mode==='seat'&&!p.R.watch&&!p.play),[L,l]=ENCAMP.folk.sit,bob=p.play&&!p.moving&&Math.floor(now*3+p.i)%2?1:0,sx=Math.round(p.x-cam.x),sy=Math.round(p.y-cam.y),W2=sp.width,H=sp.height;
        // (placed to a part of a px as a marching man is, render.js subT: a camp's people walked a whole map px at a time)
        // (standing in water: wading as the map's folk do, no shadow, people.js drawFig; one sitting or kneeling never there)
        // (in the 3D view a model of him at what he is at (model3; a player his lute in his hands): no shadow painted under it, the
        //  view lays its own; not made yet, his picture as ever)
        const M3=sp.who&&ctx.__tape?.units?.on?this.model3(s,p,act,low,blow):null,sc=p.R.child?.72:1,s3=M3&&M3[0]==='play'&&p.role==='player'?personAt(p.R.look,race,p.v+p.i,0,'lute'):sp;
        const wd=low?0:wadeAt(p.x,p.y);if(!wd&&!(sp.who&&ctx.__tape?.units?.on)){ctx.save();subT(p);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(sx-2,sy-1,5,2);ctx.restore()}
        if(!low){ctx.save();subT(p);drawFig(s3,sx,sy-(M3?0:bob),p.dir,sc,wd,p.x,p.y,p.i,p.moving,M3?.[0],M3?.[1]);ctx.restore();return}
        if(M3){ctx.save();subT(p);const ok=ctx.__tape.units.figure(sp,sx,sy,p.dir,sc,0,p.x,p.y,p.i,M3[0],M3[1]);ctx.restore();if(ok)return}
        ctx.save();subT(p);ctx.translate(sx,sy-bob);ctx.scale(p.dir<0?-k:k,k);const X0=-Math.floor(W2/2),F0=H-1-L;/* (F0: the row his legs begin at, the sprite's last row empty under his feet) */
        ctx.drawImage(sp,0,0,W2,F0,X0,-H+2+L-l,W2,F0);ctx.drawImage(sp,0,F0,W2,L,X0,1-l,W2,l);ctx.restore()}))})}}
  /* (what his model is at in the 3D view and the way it faces there, [act, dir] (gfx/unit3d.js figure; the owner, 2026-12-24: "I
     still see some animations like sit, etc that still have ani 3d model or animation"): seated at the fire and turned to it, each
     his own way of sitting (ENCAMP.folk.rest); kneeling at a chore, or at his prayer; at the music, turned to the fire; a chore's
     blows one after another; null: as his picture, standing or walking) */
  static model3(s,p,act,low,blow){const O=this.m3||(this.m3=[null,null]),R=ENCAMP.folk.rest;O[1]=undefined;if(p.moving)return null;
    if(low){const sits=!p.kneel&&act!=='kneel';O[0]=sits?R[p.i%R.length]:p.kneel?'crouch:pray':'crouch';if(sits)O[1]=Math.atan2(s.y+3-p.y,s.x-p.x);return O}
    if(blow){O[0]=blow===ATK_BASE.overhead?'atk:overhead':'atk:swing';return O}
    if(p.play){O[0]='play';O[1]=Math.atan2(s.y+3-p.y,s.x-p.x);return O}
    return null}
}
Systems.add({name:'camp folk',order:{frame:141},frame:d=>CampFolk.step(d)});
onWorld(()=>CampFolk.of.clear());
/* ---------- a camp's services on the map (the owner, 2026-11-18: "Can we have an interactable icons instead for each camp sites and you
   make them separated each menu around the actual camp site in the world map"; "icons when close"): a badge for each of its places
   (its wagons: trade, its sellswords or volunteers: hire, its fire), over what it stands at (the wares, a tent, the fire), shown
   while you are within ENCAMP.icons.near of the camp and in your sight; a tap walks you to it, and there opens that service alone
   (Encampment#solo). At the screen's own size (CSS px, as the holdings' plaques), kept apart from one another and off your hero.
   Drawn only: nothing of them is saved, the world's draws untouched ---------- */
class CampSpot extends Fixture{
  constructor(site,k){super();this.site=site;this.k=k;this.x=site.x;this.y=site.y;this.box=null}
  get mapKind(){return 'campspot'}
  here(){return W.sites.includes(this.site)&&!this.site.cleared}
  get meetsAnyTime(){return true}
  inView(V){return !!this.box}
  // (its badge as last drawn, in the ground's px, a finger's slack round it)
  pick(at){const b=this.box;if(b)at.box(this,b[0],b[1],b[2],b[3])}
  meet(){this.site.solo(this.k)}
  get label(){return CampSpots.name(this.site,this.k)}
  tip(){return '<b>'+this.label+'</b><small>'+this.site.name+'</small><span class="act">Click: go to it</span>'}
}
/* badges over places on the map at the screen's own size (a camp's services; a holding's places: world/holdspots.js): each over its
   spot (a: x, y, up), its foot there, a thin stalk down to it; one on another moved aside; one on your hero over his head. Each one's
   box, in the ground's px with a finger's slack (I.tap), kept on it (o.box) for a tap (world.js pickAt), none for one not drawn;
   I: css (its size), gap, tap; name(o): its picture (ui/icons.js).
   In the 3D view (the owner, 2026-12-15: "The ui navigator such as path quest encounter etc. is a bit off when in 3d") each is laid
   out where the turned camera has its spot (worldui.js wuiSeen: its foot, up over it) and left where it is drawn (sprites3d.js
   layStill); its box as far from its spot as it is on the screen (p.dx, p.dy taken off: world.js pickAt's aim).
   Each only near you (MAP_BADGES: the owner, 2026-12-19, "Can you make these icon shown when near buildings?"; a whole holding's
   came up as you came within 170 px of its centre), fading in as you come; a round badge, the HUD's buttons' gilt ring round its
   picture ("make their frame in circle like ui buttons": ui/icons.js uiCanvasMarker).
   On a PC the one the mouse is on, or on whose building (worldui.js wuiHover), is hot: grown from its foot, glowing gold, over the
   rest, which dim (MAP_BADGES.hot; the owner, 2026-12-21: "make buttons more focus than the building"); its box grown with it */
const MapBadges={
  hot:null,
  isBadge(o){return !!o&&(o.mapKind==='holdspot'||o.mapKind==='campspot')},
  // (how much of a badge shows by how far you are from its spot: 1 within near (or its own: a.near), 0 past near + fade)
  seen(a){const M=MAP_BADGES;return M.on?Math.max(0,Math.min(1,((a.near||M.near)+M.fade-Math.hypot(a.x-P.x,a.y-P.y))/M.fade)):1},
  draw(items,cam,I,name,mark){const m=ctx.getTransform(),sc=Math.hypot(m.a,m.b)||1,dpr=dprOf(),k=sc/dpr,V=vis(),S=yourSight(V),put=[],snap=v=>Math.round(v*dpr)/dpr;
    for(const {o,a} of items){o.box=null;o.x=a.x;o.y=a.y;const al=this.seen(a);if(al<=0||!S.sees(a.x,a.y,1.2))continue;
      const lf=typeof liftAt==='function'?liftAt(a.x,a.y):0,[wx,wy]=wuiSeen(a.x-cam.x,a.y-a.up-lf-cam.y,cam,a.up);put.push({o,a,lf,al,dx:wx-(a.x-cam.x),dy:wy-(a.y-a.up-lf-cam.y),cx:(m.a*wx+m.c*wy+m.e)/dpr,cy:(m.b*wx+m.d*wy+m.f)/dpr})}
    if(!put.length)return;const w=I.css,h=I.css,[Hx,Hy]=wuiSeen(P.x-cam.x,P.y-(typeof liftAt==='function'?liftAt(P.x,P.y):0)-cam.y,cam),hx=(m.a*Hx+m.e)/dpr,hy=(m.d*Hy+m.f)/dpr,hw=8*k,hh=24*k;
    // (their places on the screen: each over its spot, its foot there; one on another moved aside; one on your hero over his head)
    put.sort((p,q)=>p.cx-q.cx);for(let i=0;i<put.length;i++){const p=put[i];p.x0=p.cx-w/2;p.y0=p.cy-h;
      if(Math.abs(p.cx-hx)<w/2+hw+I.gap&&p.y0<hy&&p.y0+h>hy-hh)p.y0=hy-hh-h-I.gap;
      for(let j=0;j<i;j++){const q=put[j];if(p.x0<q.x0+w+I.gap&&p.x0+w+I.gap>q.x0&&p.y0<q.y0+h+I.gap&&p.y0+h+I.gap>q.y0)p.x0=q.x0+w+I.gap}}
    // (hot or not, each eased toward it by its own clock (hk), the others dimmed while one is (dk); its size in whole CSS px, the
    //  art kept a picture a size: ui/icons.js uiIconAt)
    const H=MAP_BADGES.hot,rm=reducedMotion(),now=performance.now(),hot=this.hot,lay=[];
    for(const p of put){const o=p.o,nm=name(o);if(!uiMarkerReady(nm))continue;
      const e=rm?1:1-Math.exp(-Math.max(0,Math.min(.1,(now-(o.ht??now))/1000))*H.ease);o.ht=now;o.hk=(o.hk||0)+((o===hot?1:0)-(o.hk||0))*e;o.dk=(o.dk||0)+((hot&&o!==hot?1:0)-(o.dk||0))*e;
      const s=Math.round(w*(1+(H.scale-1)*o.hk)),x0=p.x0+(w-s)/2,y0=p.y0+h-s;
      const T=I.tap,gx=x=>(x*dpr-m.e)/m.a+cam.x-p.dx,gy=y=>(y*dpr-m.f)/m.d+cam.y+p.lf-p.dy;o.box=[gx(x0-T),gy(y0-T),gx(x0+s+T),gy(p.y0+h+T)];
      lay.push({p,nm,s,x0,y0,al:p.al*(1-(1-H.dim)*o.dk)})}
    lay.sort((a,b)=>a.p.o.hk-b.p.o.hk);// (the hot one over the rest)
    for(const {p,nm,s,x0,y0,al} of lay){const k=p.o.hk;
      // (put to the screen's own px, a device px, not a whole CSS px: the map glides a device px at a time (core.js VS), and a badge
      //  snapped to CSS px stood still for dpr - 1 of its steps and then jumped dpr, shaking against its building on a phone
      //  (dpr 3); the owner, 2026-11-28: "These icons around buildings are shaking")
      const sx=snap(x0),sy=snap(y0),by=snap(p.y0+h);layStill(()=>{ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=al;
      // (a thin stalk down to what it stands at, gold while hot)
      ctx.fillStyle=k>.05?'rgba('+H.glow+','+(.75+.25*k)+')':'rgba(30,24,16,.75)';ctx.fillRect(snap(p.x0+w/2-1),by,2,Math.max(0,snap(p.cy)-by));
      if(k>.02){const cx=sx+s/2,cy=sy+s/2,r=s*.85,gl=ctx.createRadialGradient(cx,cy,s*.3,cx,cy,r);gl.addColorStop(0,'rgba('+H.glow+','+(.6*k)+')');gl.addColorStop(1,'rgba('+H.glow+',0)');
        ctx.fillStyle=gl;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill()}
      ctx.translate(sx,sy);campBadge(ctx,nm,s,s);ctx.restore()});
      const q=mark&&mark(p.o);if(q)layStill(()=>questOverBadge(x0+s/2,y0,q,dpr,al))}}
};
const CampSpots={
  of:new Map(),
  // (a camp's services as its places() offers them, without making their pages: trade with goods, hire with sellswords or volunteers)
  keys(s){return[s.TR.goods.length&&'trade',s.unit&&'hire','fire'].filter(Boolean)},
  name(s,k){return k==='trade'?'Wagons':k==='hire'?(s.TR.levy?'Volunteers':'Sellswords'):'Campfire'},
  list(s){let L=this.of.get(s);const ks=this.keys(s);if(!L||L.map(o=>o.k).join()!==ks.join()){L=ks.map(k=>(L||[]).find(o=>o.k===k)||new CampSpot(s,k));this.of.set(s,L)}return L},
  // (what each stands at: the wares (a stall, a wagon, the crates) or the first tent; a tent past it for the hire; the fire)
  anchor(s,k){const U=ENCAMP.icons.up,L=s.layout(),P0=s.props(),by=ks=>P0.find(q=>ks.includes(q.type));
    if(k==='fire')return{x:s.x,y:s.y,up:U.fire};
    if(k==='trade'){const q=by(['stall','wagon','crates']);return q?{x:q.x,y:q.y,up:U.prop}:L[0]?{x:L[0].x,y:L[0].y,up:U.tent}:{x:s.x-14,y:s.y,up:U.prop}}
    const q=L[L.length>2?2:L.length-1];return q&&L.length>1?{x:q.x,y:q.y,up:U.tent}:{x:s.x+14,y:s.y,up:U.prop}},
  shown(s){return s instanceof Encampment&&!s.cleared&&s.known()&&Math.hypot(s.x-P.x,s.y-P.y)<=ENCAMP.icons.near},
  all(){const out=[];for(const L of this.of.values())out.push(...L);return out},
  // each frame: the camps near you, their badges laid out on the screen, then drawn (render.js drawWorld, over the land and its
  // people); their boxes kept for a tap (pickAt), none for one not drawn
  draw(cam){
    for(const [s,L] of this.of){if(!W.sites.includes(s)||!this.shown(s)){for(const o of L)o.box=null;if(!W.sites.includes(s))this.of.delete(s)}}
    const items=[];for(const s of W.sites){if(!this.shown(s))continue;for(const o of this.list(s))items.push({o,a:this.anchor(s,o.k)})}
    MapBadges.draw(items,cam,ENCAMP.icons,o=>ENCAMP.icons.ico[o.k])}
};
// Shared painted artwork; recruitment retains a readable plus rather than becoming a Rally symbol.
const campBadge=(g,name,w,h)=>uiCanvasMarker(g,name,w,h,name==='recruit');
onWorld(()=>CampSpots.of.clear());
