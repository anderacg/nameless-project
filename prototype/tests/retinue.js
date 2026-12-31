'use strict';
// Who goes in with you (world/retinue.js Retinue, data/world.js RETINUE; the owner, 2026-12-06: "when player have big army, they
// wont let you go in, you need to select only up to 5 companions"; "or with your unit up to five (mount not allowed)"): a holding
// not your own takes you and at most five of your band, companions or soldiers on foot; riders and the rest wait outside. The
// choice is asked once, at the first gate where there is one to make, kept from gate to gate and changed on the holding's page.
// On the map (the owner, 2026-12-25) your band makes camp outside a ring's gate as you step in, and you walk on in with those who
// come; out of the ring again the camp is struck and they fall in behind you.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.RETINUE,R=t.Retinue,GT=t.GATES,TW=t.TOWN_WALL,keep={g:GT.on,tw:TW.on},TILE=t.TILE,MW=t.MW,panel=()=>document.getElementById('panel').innerHTML;
 try{
  GT.on=true;TW.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();P.renown=1000;P.troops={};P.army={nextId:1,groups:[]};P.comps={};P.retinue=null;
  const r=t.partyRoster(P),rider=Object.keys(t.ST).find(k=>t.ST[k].mounted&&/^hum_/.test(k)),town=t.TOWNS.find(h=>t.TownWall.of(h)&&h.owner!=='player'&&!t.foeAt(h)&&!t.closedNow(h)&&t.Gates.admits(h).ok);
  const at=()=>{Kit.world({town:null,lastTown:null,gate:null,retinue:null});Kit.goTo(town.x,town.y);t.approachHolding(town,null)};
  // ---- a small band: nobody is asked
  r.add('hum_foot',3);ok(X.max===5&&R.band()===3&&R.waits(town)===0&&!R.asks(town)&&R.note(town)===null,'a band of '+R.band()+' at '+town.name+': all of it goes in, nobody is asked');
  at();ok(G.mode==='town'&&!/rt-change/.test(panel())&&!/Your band waits/.test(panel()),'its page opens as before, with no word of who waits');
  // ---- an army: the first gate asks who comes
  r.add('hum_foot',8);r.add(rider,3);P.comps.brann={ap:0,role:''};t.compInit('brann');const foot=r.groups.find(g=>g.type==='hum_foot'),rid=r.groups.find(g=>g.type===rider),band=R.band();
  ok(band===15&&R.asks(town)&&R.room()===12&&R.waits(town)===band-X.max,'an army of '+band+' (a companion, 11 on foot, 3 riders): '+R.room()+' may come, '+X.max+' at most, '+R.waits(town)+' wait');
  at();const h0=panel();ok(G.mode==='gate'&&G.gate===town&&/up to 5 go in with you, on foot/.test(h0)&&/data-act="gt-leave"/.test(h0)&&/data-act="rt-go"/.test(h0)&&/Brann/.test(h0),'the gate asks: up to five, on foot; Leave on the left, Enter on the right');
  const k0=P.retinue;ok(k0.comps.join()==='brann'&&t.Interior.count(k0)===X.max&&!k0.g[rid.id]&&Object.values(k0.g).reduce((a,b)=>a+b,0)===4,'offered first: your companion and four of your foot');
  t.act('rt-g+',String(rid.id));ok(!P.retinue.g[rid.id]&&/riders wait outside/.test(panel()),'a rider cannot be chosen: riders wait outside');
  t.act('rt-g+',String(foot.id));ok(t.Interior.count(P.retinue)===X.max,'no sixth');
  t.act('rt-c-','brann');t.act('rt-g+',String(foot.id));ok(!P.retinue.comps.length&&t.Interior.count(P.retinue)===X.max&&/Going in: you and 5 of 5\. 10 wait outside/.test(panel()),'your companion left out, a soldier more: five soldiers, ten wait');
  t.act('rt-c+','brann');ok(!P.retinue.comps.length,'full: nobody more');t.act('rt-g-',String(foot.id));t.act('rt-c+','brann');ok(P.retinue.comps.join()==='brann'&&t.Interior.count(P.retinue)===X.max,'a soldier fewer, your companion back');
  t.act('rt-go');const h1=panel();ok(G.mode==='town'&&G.town.ref===town&&/Your band waits at the \w* ?gate \(10\)\. With you: Brann[^,]*, [^<]*\u00d74\./.test(h1)&&/data-act="rt-change"/.test(h1),'Enter: its page says who waits at the gate and who is with you: '+(h1.match(/Your band waits[^<]*/)||[''])[0]);
  t.act('rt-change');const h2=panel();ok(G.mode==='town'&&/in-list/.test(h2)&&/data-nav="back" data-act="rt-go"/.test(h2)&&!/gt-leave/.test(h2),'changed on its page: the same chooser, Back on the left');
  t.act('rt-g-',String(foot.id));t.act('rt-go');ok(G.mode==='town'&&/\(11\)\. With you: Brann[^,]*, [^<]*\u00d73\./.test(panel()),'one fewer with you: eleven wait');
  // ---- kept from gate to gate; cut to who is still with you; your own holding takes all of you
  at();ok(G.mode==='town'&&t.Interior.count(R.now())===4,'the next gate does not ask again');
  P.retinue.g[foot.id]=99;P.retinue.comps=['brann','nobody'];ok(t.Interior.count(R.now())===X.max&&R.now().comps.join()==='brann','a choice of men you no longer have is cut to those you do');
  const own=town.owner;town.owner='player';ok(!R.on(town)&&R.waits(town)===0&&!R.asks(town)&&R.note(town)===null,'your own holding: nobody waits');town.owner=own;
  GT.on=false;ok(R.waits(town)===0&&!R.asks(town),'the gates\' rules off: this one too');GT.on=true;
  // ---- on the map (the owner, 2026-12-25: you and your chosen men walk in while the rest camp at the gate): stepping into the ring
  // with men who must wait, your band makes camp outside that gate and you walk on in with those who come
  {const rg=t.TownWall.of(town),free=gi=>{const x0=gi%MW,y0=(gi-x0)/MW;return [[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x0+a,y0+b]).find(([x,y])=>!R.ringAt(x,y)&&!t.TownWall.at(x,y)&&t.passable(t.tAt(x,y))&&R.ringAt(2*x0-x,2*y0-y)===town)},gi=rg.gates.find(free),gx=gi%MW,gy=(gi-gx)/MW,out=free(gi);
   const o=[(out[0]+.5)*TILE,(out[1]+.5)*TILE],inn=[(gx+.5)*TILE+(gx-out[0])*TILE,(gy+.5)*TILE+(gy-out[1])*TILE],away=[o[0]+(out[0]-gx)*2*TILE,o[1]+(out[1]-gy)*2*TILE],tile=q=>[Math.floor(q.x/TILE),Math.floor(q.y/TILE)],inRing=()=>R.ringAt(...tile(P))===town,army=()=>{const A=t.MarchArmy.of(P);A.sync();return A};
   const start=()=>{Kit.world({town:null,lastTown:null,gate:null,retinue:null,ringIn:null,ringOut:null});R.strike(true);t.GateFile.list=[];Kit.goTo(o[0],o[1]);Kit.frames(2);P.tx=inn[0];P.ty=inn[1]},walk=until=>Kit.frames(900,.05,null,()=>G.mode!=='world'||until());
   // (the men of file f as they walk: none on a wall's tile, each facing the way he goes; f let go once all are in their places)
   const watch=(file,max=1600)=>{let wall=0,back=0,far=0,n=0;const last=new Map();
    for(let i=0;i<max&&t.GateFile.list.includes(file());i++){Kit.frames(1);const f=file();if(!f)break;for(const u of f.men){const q=last.get(u.id);n++;if(t.TownWall.at(...tile(u)))wall++;
      if(q){const dx=u.x-q[0],dy=u.y-q[1],l=Math.hypot(dx,dy);far=Math.max(far,l);if(u.walking&&l>.05&&dx*Math.cos(u.dir)+dy*Math.sin(u.dir)<0)back++}last.set(u.id,[u.x,u.y])}}
    return{wall,back,far,n,done:!t.GateFile.list.includes(file())}};
   const wb=t.WORLD_BATTLE.on;t.WORLD_BATTLE.on=true;try{
   const with0=t.Interior.count(R.now()),all=army().units.length;
   start();const full=army().units.length;walk(inRing);Kit.frames(2);const C=P.gateCamp,c=R.camp();
   ok(!!out&&G.mode==='world'&&R.by(town)&&G.ringIn===town&&!G.town&&!!C&&C.town===town.name,'riding in by its gate with an army of '+band+': not stopped, no window; your band makes camp at its gate');
   ok(!!C&&!R.within(town,...tile(C))&&!t.TownWall.at(...tile(C))&&Math.hypot(C.x-o[0],C.y-o[1])<=t.CAMP_SITE.spot.r*t.CAMP_SITE.spot.step+X.camp.off,'the camp stands outside the ring, '+(C?Math.round(Math.hypot(C.x-o[0],C.y-o[1])):'?')+' px from where your band last stood outside');
   ok(full===band+1&&army().units.length===with0+1&&army().units.every(u=>!t.ST[u.type]?.mounted||u.type==='hero'),'your march is you and the '+with0+' who come ('+army().units.length+' of '+full+'), no rider among them');
   ok(c&&c.key===X.camp.key&&c.n===R.waits(town)&&c.heroAway&&c.o.size===band-with0-0&&c.o.faction==='player','its camp is the men who wait: '+(c&&c.n)+' ('+(c&&c.o.size)+' soldiers)');
   // (seen: your men walk to it, round the walls, facing the way they go)
   {const file=()=>t.GateFile.list.find(f=>f.o===P&&!f.a),f=file(),k=f?f.men.length:0,w=f?watch(file):null;
    ok(k===full-with0-1&&w&&w.done&&!w.wall&&!w.back,'the '+k+' who leave your march walk to the camp: none through a wall ('+(w&&w.wall)+'), none facing backward ('+(w&&w.back)+'), all there in the end')}
   // (drawn: its tents, its fire, its people about it once it is lit, its riders' mounts on their line)
   {t.CampSite.t0.delete(X.camp.key);const ents=[];R.draw(ents,G.cam);const L=t.CampSite.layoutOf(c),folk=t.CampSite.folkOf(c,L),mounts=t.Picket.of(c,L).flatMap(l=>l.mounts),mine=new Set(army().units);
    ok(L.length>0&&ents.length>L.length,'drawn: '+L.length+' tents, its fire and banner ('+ents.length+' things)');
    ok(folk.length>0&&folk.every(u=>u.type!=='hero'&&!mine.has(u)&&u.afoot!==false)&&mounts.length>0&&mounts.length<=3,'about its fire '+folk.length+' of the men who wait, on foot; '+mounts.length+' of its 3 riders\' mounts on their line')}
   // ---- its window: who waits, who is with you; changed there, your march changes on the map
   t.approachHolding(town);const h3=panel();ok(G.mode==='town'&&new RegExp('Your band waits at the \\w* ?gate \\('+(band-with0)+'\\)').test(h3)&&/data-act="rt-change"/.test(h3),'its window says who waits: '+(h3.match(/Your band waits[^<]*/)||[''])[0]);
   t.act('rt-change');t.act('rt-g-',String(foot.id));t.act('rt-go');Kit.world({town:null});ok(army().units.length===with0&&R.camp().n===band-with0+1&&R.camp().o.size===band-with0+1,'one fewer chosen there: '+(army().units.length-1)+' walk with you, '+R.camp().n+' in the camp');
   t.approachHolding(town);t.act('rt-change');t.act('rt-g+',String(foot.id));t.act('rt-go');Kit.world({town:null,lastTown:town});ok(army().units.length===with0+1,'and back again');
   // ---- staying the night: the stay's camp is the gate's, one camp
   {P.gold=999;const why=t.stayWhy(town);if(!why){const at={...P.gateCamp};t.startStay(town);const ents=[];t.stayCampEnts(ents,G.cam);const g=[];R.draw(g,G.cam);
     ok(P.stay&&P.stay.camp&&P.stay.camp.x===at.x&&P.stay.camp.y===at.y&&R.at(town)&&ents.length>0&&!g.length&&!t.CampSite.t0.has('you'),'staying the night: the stay\'s camp is the gate\'s own, drawn once');
     t.leaveStay();ok(!P.stay&&(inRing()?R.at(town)&&P.gateCamp.x===at.x:!P.gateCamp),'leaving your lodgings '+(inRing()?'inside the ring: the camp still at the gate':'outside the ring: the camp gone, your band with you'))}else info('no stay at '+town.name+' ('+why+'): not tried')}
   // ---- kept in a save
   {start();walk(inRing);Kit.frames(2);const d=JSON.parse(JSON.stringify(t.saveRecord()));ok(d.P.gateCamp&&d.P.gateCamp.town===town.name&&d.P.gateCamp.x===P.gateCamp.x,'saved with you: the camp at the gate of '+d.P.gateCamp?.town);
    const keepC=P.gateCamp;R.c=null;R.rest=null;G.ringIn=null;G.ringOut=null;Kit.frames(3);ok(P.gateCamp===keepC&&inRing()&&R.camp()&&R.camp().n===R.waits(town)&&army().units.length===with0+1,'come back to (nothing but the saved camp kept): still inside with your '+with0+', the camp where it was')}
   // ---- out of the ring again: the camp struck, your band falls in behind you
   {P.tx=away[0];P.ty=away[1];walk(()=>!P.gateCamp);const file=()=>t.GateFile.list.find(f=>f.o===P&&f.a),f=file(),k=f?f.men.length:0,hid=f?f.men.filter(u=>u.ref.out).length:0;
    ok(G.mode==='world'&&!inRing()&&!P.gateCamp&&army().units.length===full&&!!R.gone,'walking out by the gate: the camp is struck (its tents coming down), your march whole again ('+army().units.length+')');
    P.tx=null;const w=f?watch(file):null;ok(k===full-with0-1&&hid===k&&w&&w.done&&!w.wall&&!w.back&&army().units.every(u=>!u.out),'the '+k+' who waited walk from their tents to their places: none through a wall ('+(w&&w.wall)+'), none facing backward ('+(w&&w.back)+'), each in his place in the end')}
   // ---- out far from the camp (by another gate): none walks through the town; they fade at the camp and come up behind you
   {start();walk(inRing);Kit.frames(2);t.GateFile.list=[];const C={...P.gateCamp};
    const spot=[C.x+(X.camp.walk+60),C.y],open=t.Router.open(spot[0],spot[1],{x:o[0],y:o[1]})||{x:spot[0],y:spot[1]};t.MarchArmy.jump(P,open.x,open.y);P.tx=null;
    if(!R.ringAt(...tile(P))&&Math.hypot(P.x-C.x,P.y-C.y)>X.camp.walk){Kit.frames(2);const f=t.GateFile.list.find(f=>f.o===P&&f.a),at=f?f.men.map(u=>[u.x,u.y]):[];
     ok(!P.gateCamp&&f&&f.still&&f.men.length===full-with0-1&&f.men.every(u=>Math.hypot(u.x-C.x,u.y-C.y)<=t.CAMP_SITE.ring*2),'out of the ring '+Math.round(Math.hypot(P.x-C.x,P.y-C.y))+' px from the camp: the '+(f?f.men.length:0)+' who waited are seen at the camp, not with you yet');
     Kit.frames(60);ok(f&&f.men.every((u,i)=>u.gone||Math.hypot(u.x-at[i][0],u.y-at[i][1])<1)&&!t.GateFile.list.includes(f)&&army().units.length===full&&army().units.every(u=>!u.out),'none of them walks: they fade there, and each is in his place behind you')}
    else info('no open ground '+X.camp.walk+' px from the camp outside the ring: not tried')}
   // ---- no choice made yet: asked at the gate; Enter, and you walk on in to where you were going
   {P.retinue=null;start();walk(inRing);const h4=panel();ok(G.mode==='gate'&&G.gate===town&&!inRing()&&Math.hypot(P.x-o[0],P.y-o[1])<TILE&&/in-list/.test(h4)&&/data-act="gt-leave"/.test(h4)&&/data-act="rt-go"/.test(h4),'no choice made yet: asked at the gate, outside it');
    t.act('rt-go');ok(G.mode==='world'&&!G.town&&!!P.retinue&&P.tx===inn[0]&&P.ty===inn[1],'Enter: no window; on your way in again');
    walk(inRing);Kit.frames(2);ok(G.mode==='world'&&R.by(town)&&R.at(town),'and in, your band camped at the gate');
    P.retinue=null;start();walk(inRing);t.act('gt-leave');Kit.frames(3);ok(G.mode==='world'&&!inRing()&&!P.gateCamp&&P.tx==null,'Leave: you stay outside, no camp')}
   // ---- a fight on the map while you are inside: the camp struck, its men in your march again where they camped
   {P.retinue=null;R.now();P.retinue=R.now();start();walk(inRing);Kit.frames(2);const at={...P.gateCamp},was=new Set(army().units),n0=was.size,b={world:{},units:[]};R.toArms(b);const A=army(),far=A.units.filter(u=>!was.has(u)&&Math.hypot(u.x-at.x,u.y-at.y)<=t.CAMP_SITE.ring*2);
    ok(!P.gateCamp&&A.units.length===full&&far.length===full-n0&&t.CampWake.camp&&t.CampWake.camp.x===at.x,'a fight on the map: the camp is struck, the '+(full-n0)+' who waited are in your march again, by their tents ('+far.length+')');t.CampWake.camp=null}
   // ---- a band of five or fewer rides in as before
   P.troops={};P.army={nextId:1,groups:[]};t.partyRoster(P).add('hum_foot',3);delete P.comps.brann;start();walk(inRing);
   ok(G.mode==='world'&&inRing()&&!P.gateCamp&&army().units.length===4,'a band of three rides in as before, no camp');
   // ---- set down inside a ring with an army: you stay there, your band camped at its gate
   {t.partyRoster(P).add('hum_foot',9);Kit.world({town:null,lastTown:null,ringIn:null,ringOut:null});R.strike(true);G.ringOut=[o[0]+40*TILE,o[1]];P.x=inn[0];P.y=inn[1];R.setDown();const at=[P.x,P.y];
    ok(!R.halt()&&P.x===at[0]&&P.y===at[1]&&G.ringIn===town&&R.at(town)&&!R.within(town,...tile(P.gateCamp))&&!t.GateFile.list.some(f=>f.o===P),'set down inside its ring with an army of 12: you stay where you were put, your band camped at its gate at once');
    {const ow=town.owner;town.owner='player';R.setDown();ok(!P.gateCamp,'your own holding: no camp');town.owner=ow}
    // (none left to wait: the camp gone)
    R.setDown();const had=R.at(town);P.troops={};P.army={nextId:1,groups:[]};t.partyRoster(P).add('hum_foot',4);army();R.camp();Kit.frames(2);ok(had&&!P.gateCamp&&army().units.length===5,'your band cut to four while inside: all with you, the camp gone')}
   }finally{t.WORLD_BATTLE.on=wb;R.strike(true);t.GateFile.list=[]}}
 }finally{GT.on=keep.g;TW.on=keep.tw;P.retinue=null}
});
