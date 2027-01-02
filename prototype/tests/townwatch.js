'use strict';
// The watch of a holding without walls and its estates' guards (world/townwatch.js TownWatch, data/wallwatch.js TOWN_WATCH; the
// owner, 2026-12-21: "Can you make guards/garrison visible unit on the world"): a share of the garrison of a hamlet, a village or a
// town without walls, to its caps, none with none; pairs where its roads come in past its houses, a sentry
// walking a road between them; fewer at night, with torches; none behind walls (theirs are on them); two before the lord's
// door of every holding, walled or not (2026-12-27: "Make sure that there also the guards at lords house or castle"); each estate built its own
// guards before its building, as many as a raid would face, the fallen missing; on open ground; near you only; drawn among the
// map's figures; never drawing on the world's Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.TOWN_WATCH,TW=t.TownWatch,TILE=t.TILE,MW=t.MW;
 const r0=Math.random;let draws=0;const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 Kit.begin('soldier',3);Kit.clear();Kit.world();
 const day=()=>{G.clock=t.DAY*.4},night=()=>{G.clock=t.DAY*.95};
 const watch=(z,n=0,d=.25)=>counted(()=>{const w=new TW(z);w.step(0);for(let i=0;i<n;i++)w.step(d);return w});
 const open=t.TOWNS.filter(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()),walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&z.lots);
 const want=(z,sh)=>(z.gar|0)<=0?0:Math.min(X.most[z.kind]||X.most.other,Math.max(1,Math.round(z.gar*sh)));
 const hold=w=>w.men.filter(m=>m.kind!=='estate'&&!TW.household(m)),hall=w=>w.men.filter(m=>m.kind==='hall'),ests=w=>w.men.filter(m=>m.kind==='estate');
 ok(open.length&&walled.length,'holdings without walls ('+open.length+': '+[...new Set(open.map(z=>z.kind))]+') and with ('+walled.length+')');
 // ---- how many: a share of its garrison, to its kind's cap; none with none, none behind walls
 day();const D=new Map(open.map(z=>[z,watch(z)]));
 {const short=open.filter(z=>hold(D.get(z)).length<want(z,X.share.day)),over=open.filter(z=>hold(D.get(z)).length>want(z,X.share.day));
  ok(!over.length,'by day never more than a share of its garrison ('+X.share.day+'; '+Object.entries(X.most).map(([k,v])=>k+' '+v).join(', ')+' at most): '+open.slice(0,6).map(z=>z.name+' '+z.gar+' → '+hold(D.get(z)).length).join(', '));
  ok(short.length<=open.length/4,'and as many as that wherever its ground has room ('+(open.length-short.length)+' of '+open.length+(short.length?'; short: '+short.map(z=>z.name+' '+hold(D.get(z)).length+'/'+want(z,X.share.day)).join(', '):'')+')')}
 {const z=open.find(z=>z.kind==='village')||open[0],g0=z.gar,ns=[];try{for(const g of [0,1,3,6,12,40]){z.gar=g;ns.push(hold(watch(z)).length)}}finally{z.gar=g0}
  ok(ns[0]===0&&ns[1]===1&&ns.every((n,i)=>!i||n>=ns[i-1])&&ns[5]<=(X.most[z.kind]||X.most.other),'the count follows the garrison at '+z.name+' ('+z.kind+'): '+[0,1,3,6,12,40].map((g,i)=>g+' → '+ns[i]).join(', '))}
 ok(walled.every(z=>!hold(watch(z)).length),'behind walls none of these: its garrison is on its walls (wallwatch.js)');
 // ---- where: pairs at its ways past its houses, before its centre, a sentry on a road; all on open ground
 {const all=open.flatMap(z=>hold(D.get(z)).map(m=>[z,m])),k=s=>all.filter(([,m])=>m.kind===s).length;
  ok(k('way')&&k('beat'),'guards at its ways ('+k('way')+'), sentries on its roads ('+k('beat')+')');
  const bad=all.filter(([z,m])=>{const x=Math.floor(m.x/TILE),y=Math.floor(m.y/TILE),i=y*MW+x;return !t.walkTile(i)||t.isWater(x,y)||m.kind!=='beat'&&m.kind!=='round'&&t.lotOf(x,y)});
  ok(!bad.length,'each on open ground, those who stand off every building\'s lot'+(bad.length?': '+bad.slice(0,4).map(([z,m])=>z.name+' '+m.kind+' '+Math.round(m.x)+','+Math.round(m.y)).join('; '):''));
  const box=z=>{const H=z.lots.filter(l=>!t.ESTATES[l.k]&&!t.openYard(l));return[Math.min(...H.map(l=>l.x)),Math.min(...H.map(l=>l.y)),Math.max(...H.map(l=>l.x+l.n)),Math.max(...H.map(l=>l.y+l.n))]},
   inside=all.filter(([z,m])=>{if(m.kind!=='way')return false;const [x0,y0,x1,y1]=box(z),x=m.x/TILE,y=m.y/TILE;return x>x0&&x<x1&&y>y0&&y<y1});
  ok(!inside.length,'a way\'s pair stands out past its houses, where the road comes in'+(inside.length?': '+inside.map(([z])=>z.name).join(', '):''))}
 // ---- before the lord's door (the owner, 2026-12-27: "Make sure that there also the guards at lords house or castle"): two men at every
 // keep, citadel, stronghold and hall, walled or not, day and night, one to either side of the door, in nothing that stands there
 {const lords=t.TOWNS.filter(z=>z.lots&&!z.ruined()&&(z.gar|0)>=2&&t.WatchPosts.lord(z)),none=t.TOWNS.filter(z=>z.lots&&!lords.includes(z)),W=new Map(lords.map(z=>[z,hall(D.get(z)||watch(z))]));
  const few=lords.filter(z=>W.get(z).length!==2);ok(lords.some(z=>t.wallOf(z)>0)&&lords.some(z=>t.wallOf(z)<=0)&&!few.length,'two guards before the lord\'s door at each of '+lords.length+' holdings ('+[...new Set(lords.map(z=>t.lotCentre(z).type))]+')'+(few.length?': '+few.map(z=>z.name+' '+W.get(z).length).join(', '):''));
  const off=lords.filter(z=>{const c=t.lotCentre(z),d=t.LotDoors.at(z,c),x=d&&d.ny>0?d.x:t.lotMid(c).x,[a,b]=W.get(z).map(m=>m.x).sort((a,b)=>a-b),y=(c.y+c.n)*TILE;return !(a<x-6&&b>x+6&&a>x-24&&b<x+24)||W.get(z).some(m=>m.y<y||m.y>y+14)});
  ok(!off.length,'one to either side of its door, clear of the way in'+(off.length?': '+off.map(z=>z.name).join(', '):''));
  const inside=lords.filter(z=>W.get(z).some(m=>t.FootGrid.at(m.x,m.y)||t.lotOf(Math.floor(m.x/TILE),Math.floor(m.y/TILE))));ok(!inside.length,'in nothing that stands there'+(inside.length?': '+inside.map(z=>z.name).join(', '):''));
  {const Q=t.NIGHT_LIGHTS.brazier,hot=lords.filter(z=>{const l=t.WatchPosts.lord(z),mx=t.lotMid(l).x,y=(l.y+l.n)*t.TILE+Q.down;return t.WatchPosts.hall(z).some(p=>[-1,1].some(s=>Math.hypot(p.x-mx-s*Q.apart,p.y-y)<t.TOWN_WATCH.hall.fire))});
   ok(!hot.length,'none in a brazier of its gate'+(hot.length?' (in one: '+hot.map(z=>z.name)+')':''))}
 night();const dark=lords.filter(z=>hall(watch(z)).length!==2);day();ok(!dark.length,'both there at night');
  ok(none.every(z=>!hall(watch(z)).length),'none where there is no lord\'s hall ('+[...new Set(none.map(z=>z.kind))]+')');
  const z=lords.find(z=>t.wallOf(z)>0),g0=z.gar;try{z.gar=1;const one=hall(watch(z)).length;z.gar=0;ok(one===2&&!hall(watch(z)).length,'his own household, beside the garrison: two with one man in it, none once '+z.name+' has none')}finally{z.gar=g0}}
 // ---- his house garrisoned (the owner, 2026-12-27: "having guared patrol around mansion or multi layer floor or structure like balcony
 // or tower top"): men on a round of it and men up on it (world/lorddecks.js), each on a level floor with room for him, open to the sky,
 // whatever the culture and the kind; a chimney, a prop or a tree's crown never one; beside the garrison as the pair at his door
 {const H=X.hall,LD=t.LordDecks,Q=t.LORD_DECKS,lords=t.TOWNS.filter(z=>z.lots&&!z.ruined()&&(z.gar|0)>0&&t.WatchPosts.lord(z)),W=new Map(lords.map(z=>[z,D.get(z)||watch(z)])),of=(z,k)=>W.get(z).men.filter(m=>m.kind===k),kd=z=>t.WatchPosts.lord(z).type;
  const kinds=[...new Set(lords.map(z=>z.races[0]+' '+kd(z)))],bare=lords.filter(z=>!of(z,'deck').length);
  ok(!bare.length,'a man up on every lord\'s house: '+lords.reduce((a,z)=>a+of(z,'deck').length,0)+' at '+lords.length+' ('+kinds.length+' kinds)'+(bare.length?'; none: '+bare.map(z=>z.name+' '+z.races[0]+' '+kd(z)).join(', '):''));
  ok(lords.every(z=>of(z,'deck').length<=H.up[kd(z)]&&of(z,'about').length<=H.round[kd(z)]),'never more than its kind has');
  const still=lords.filter(z=>!of(z,'about').length);ok(still.length<=lords.length*.1,'a round of the house walked at '+(lords.length-still.length)+' of '+lords.length+(still.length?' (no way round: '+still.map(z=>z.name).join(', ')+')':''));
  const off=[],low=[];for(const z of lords){const l=t.WatchPosts.lord(z),b=LD.box(l);for(const m of of(z,'deck')){if(m.x<b.x0||m.x>b.x1||m.y<b.y0||m.y>b.y1)off.push(z.name);if(!(m.up>=Q.from&&m.z>0&&!m.afoot))low.push(z.name+' '+m.up)}}
  ok(!off.length&&!low.length,'each over the house itself, '+Q.from+' px up or more, never coming down after you'+(off.length||low.length?': '+off.concat(low).join(', '):''));
  const z=lords.find(z=>kd(z)==='citadel')||lords[0],w=watch(z),ab=w.men.filter(m=>m.kind==='about'),dk=w.men.filter(m=>m.kind==='deck'),l=t.WatchPosts.lord(z),b=LD.box(l),bad=[],went=new Set();
  const near=()=>dk.every(m=>m.x>=b.x0&&m.x<=b.x1&&(!m.deck.pts||Math.min(...[0,.25,.5,.75,1].map(u=>Math.hypot(m.x-m.deck.pts[0].x-(m.deck.pts[1].x-m.deck.pts[0].x)*u,m.y-m.deck.pts[0].y-(m.deck.pts[1].y-m.deck.pts[0].y)*u)))<=m.b.len/8+1));let kept=true;
  counted(()=>{for(let i=0;i<1200;i++){w.step(.25);kept=kept&&near();for(const m of ab){went.add(m.key+(m.x<(b.x0+b.x1)/2?'w':'e')+(m.y<(b.y0+b.y1)/2?'n':'s'));if(m.x>b.x0+4&&m.x<b.x1-4&&m.y>b.y0+4&&m.y<b.y1-4&&t.FootGrid.at(m.x,m.y)===2)bad.push(Math.round(m.x)+','+Math.round(m.y))}}});
  ok(went.size===ab.length*4&&!bad.length,'at '+z.name+' '+ab.length+' walk all round it, through no wall of it'+(bad.length?': '+bad.slice(0,3).join(' '):''));
  ok(kept,'those up on it keep to their own floors\' edge');
  const g0=z.gar;try{z.gar=0;ok(!watch(z).men.some(m=>TW.household(m)),'none once it has no garrison')}finally{z.gar=g0}}
 // ---- a sentry walks his road, stands at its ends and turns
 {const z=open.find(z=>hold(D.get(z)).some(m=>m.kind==='beat'));if(z){const w=watch(z),m=w.men.find(m=>m.kind==='beat'),x0=m.x,y0=m.y,ws=[];let turned=false,v=m.v;
   counted(()=>{for(let i=0;i<600;i++){w.step(.25);ws.push(m.walking);if(m.v!==v){turned=true;v=m.v}}});const bad=[];
   for(let i=0;i<40;i++){w.step(.5);const x=Math.floor(m.x/TILE),y=Math.floor(m.y/TILE);if(!t.walkTile(y*MW+x)||t.isWater(x,y))bad.push(x+','+y)}
   ok(Math.hypot(m.x-x0,m.y-y0)>0&&ws.includes(true)&&ws.includes(false)&&turned,'the sentry of '+z.name+' walks his road ('+Math.round(m.b.len)+' px), stands a while at an end and turns back');
   ok(!bad.length,'never off open ground on it'+(bad.length?': '+bad.slice(0,4).join(' '):''))}else info('no holding without walls has a road watched')}
 // ---- one goes round it on his rounds (the owner, 2026-12-21: "They also patrol around the area as well"): a loop round its houses,
 // on its people's open ground, standing a while at its stops, never back the way he came
 {const rz=open.filter(z=>hold(D.get(z)).some(m=>m.kind==='round'));ok(rz.length>=open.filter(z=>hold(D.get(z)).length>=2).length*.6,'a guard on his rounds at '+rz.length+' of '+open.length+' holdings without walls');
  const z=rz.find(z=>z.kind==='town')||rz[0];if(z){const w=watch(z),m=w.men.find(m=>m.kind==='round'),b=m.b,H=z.lots.filter(l=>!t.ESTATES[l.k]),cx=H.reduce((a,l)=>a+(l.x+l.n/2),0)/H.length*TILE,cy=H.reduce((a,l)=>a+(l.y+l.n/2),0)/H.length*TILE;
   let turn=0,a0=Math.atan2(m.y-cy,m.x-cx),back=0,stood=0;const bad=[],Wk=new t.TownWalk(z);
   counted(()=>{for(let i=0;i<2400;i++){const s0=m.s;w.step(.25);if(!m.walking)stood++;else if(m.s<s0&&s0-m.s<b.len/2)back++;const a=Math.atan2(m.y-cy,m.x-cx);let da=a-a0;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;turn+=da;a0=a;
     if(!Wk.okAt(m.x,m.y))bad.push(Math.round(m.x)+','+Math.round(m.y))}});
   ok(b.loop&&b.stops.length>=3&&Math.abs(turn)>=2*Math.PI*.9&&!back&&stood>0,'at '+z.name+' he goes all the way round it ('+Math.round(Math.abs(turn)/Math.PI*180)+'° in 10 min, a loop of '+Math.round(b.len/TILE)+' tiles, '+b.stops.length+' stops), the one way, standing at its stops');
   ok(!bad.length,'never through a building, a field or water'+(bad.length?': '+bad.slice(0,4).join(' '):''))}}
 // ---- at night fewer, with torches
 night();{const N=new Map(open.map(z=>[z,watch(z)])),fewer=open.filter(z=>hold(N.get(z)).length>hold(D.get(z)).length),lit=open.flatMap(z=>N.get(z).men).every(m=>m.torch);
  ok(!fewer.length&&open.some(z=>hold(N.get(z)).length<hold(D.get(z)).length),'at night fewer ('+X.share.night+': '+open.slice(0,6).map(z=>z.name+' '+hold(N.get(z)).length).join(', ')+')');
  ok(lit,'each with a torch')}day();
 // ---- each estate built its own guards before its building: as a raid would face them, the fallen missing
 {const ex=open.concat(walled).flatMap(z=>z.lots.filter(l=>t.ESTATES[l.k]&&l.st==='built'&&t.bldLv(z,l.k)).map(l=>[z,l]));
  const own=(z,k)=>Math.min(X.estate.most,Math.max(0,t.GUARDS.base+t.GUARDS.per*t.bldLv(z,k)-t.estatePick(z,k).guardsDown()));
  const W=new Map(),wof=z=>{let w=W.get(z);if(!w)W.set(z,w=watch(z));return w},off=ex.filter(([z,l])=>ests(wof(z)).filter(m=>m.post0.est===l.k).length!==own(z,l.k));
  ok(ex.length&&off.length<=ex.length/10,'each estate built its own guards, base + one a level ('+t.GUARDS.base+'+'+t.GUARDS.per+'/lv, '+X.estate.most+' at most): '+(ex.length-off.length)+' of '+ex.length+(off.length?'; no room for all at '+off.map(([z,l])=>z.name+' '+l.k).join(', '):''));
  ok(walled.some(z=>ests(wof(z)).length),'a walled holding\'s estates too');
  const far=ex.filter(([z,l])=>ests(wof(z)).filter(m=>m.post0.est===l.k).some(m=>{const x0=l.x*TILE,y0=l.y*TILE,x1=x0+l.n*TILE,y1=y0+l.n*TILE;return Math.hypot(Math.max(x0-m.x,0,m.x-x1),Math.max(y0-m.y,0,m.y-y1))>X.front+1}));
  ok(!far.length,'each by its own building (within '+X.front+' px of its lot: before it, beside it or behind it)'+(far.length?': '+far.slice(0,3).map(([z,l])=>z.name+' '+l.k).join(', '):''));
  const [z,l]=ex.find(([z,l])=>own(z,l.k)>=2)||ex[0],e=t.estatePick(z,l.k),n0=ests(watch(z)).filter(m=>m.post0.est===l.k).length,keep={pop:z.pop,gar:z.gar,gd:JSON.stringify(z.gd||{})};
  try{e.guardsBeaten();const n1=ests(watch(z)).filter(m=>m.post0.est===l.k).length;
   ok(n1<n0,'its guards beaten in a raid: missing until their places are filled ('+z.name+' '+l.k+': '+n0+' → '+n1+')')}
  finally{z.pop=keep.pop;z.gar=keep.gar;z.gd=JSON.parse(keep.gd)}
  const sh=ests(watch(z)).filter(m=>m.post0.est===l.k),rc=(z.races||[]).map(r=>t.RACES[r]);
  ok(sh.every(m=>rc.some(c=>c.melee===m.type||c.ranged===m.type)),'of the holding\'s own people, as they fight ('+sh.map(m=>m.type)+')')}
 // ---- near you only, drawn among the map's figures; none in a fight
 {const z=open.find(z=>hold(D.get(z)).length)||open[0];Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();counted(()=>{for(let i=0;i<5;i++)TW.step(.1)});
  ok(TW.of.has(z)&&TW.men(z).length,'near '+z.name+': watched ('+TW.men(z).length+')');
  const cam={x:P.x-t.VW/2,y:P.y-t.VH/2},E=[];t.WallWatch.cam=null;TW.ents(z,E,cam);
  ok(E.length&&E.every(e=>typeof e.f==='function'),'among the map\'s figures, those in your sight ('+E.length+')');
  let err=null;try{for(const e of E)e.f()}catch(x){err=x.message}ok(!err,'each drawn as the wall watch\'s men are'+(err?': '+err:''));
  Kit.goTo(z.x+X.forget+400,z.y);counted(()=>TW.step(.1));ok(!TW.of.has(z),'far from it: forgotten')}
 ok(draws===0,'never a draw on the world\'s Math.random ('+draws+')');
 ok(!ERR.length,'no runtime errors');
});
