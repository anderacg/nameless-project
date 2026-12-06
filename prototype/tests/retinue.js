'use strict';
// Who goes in with you (world/retinue.js Retinue, data/world.js RETINUE; the owner, 2026-12-06: "when player have big army, they
// wont let you go in, you need to select only up to 5 companions"; "or with your unit up to five (mount not allowed)"): a holding
// not your own takes you and at most five of your band, companions or soldiers on foot; riders and the rest wait outside. The
// choice is asked once, at the first gate where there is one to make, kept from gate to gate and changed on the holding's page.
// On the map an army stops outside a ring's gate and the holding opens there. In its streets your five walk behind you.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.RETINUE,R=t.Retinue,GT=t.GATES,TW=t.TOWN_WALL,keep={g:GT.on,tw:TW.on},TILE=t.TILE,MW=t.MW,panel=()=>document.getElementById('panel').innerHTML;
 try{
  GT.on=true;TW.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();P.renown=1000;P.troops={};P.army={nextId:1,groups:[]};P.comps={};P.retinue=null;
  const r=t.partyRoster(P),rider=Object.keys(t.ST).find(k=>t.ST[k].mounted&&/^hum_/.test(k)),town=t.TOWNS.find(h=>t.TownWall.of(h)&&h.owner!=='player'&&!t.foeAt(h)&&!t.closedNow(h)&&t.Gates.admits(h).ok&&t.hasScene(h));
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
  // ---- in its streets: your five walk behind you, in your footsteps
  at();t.act('scene-enter');const S=G.scene,E=S&&S.esc||[];ok(G.mode==='scene'&&E.length===X.max&&E.every(o=>o.x===S.p.x&&o.y===S.p.y),'into its streets: '+E.length+' come in behind you');
  if(S){const far=S.walk.map(w=>[w,Math.hypot((w[0]+.5)*TILE-S.p.x,(w[1]+.5)*TILE-S.p.y)]).sort((a,b)=>b[1]-a[1]).find(w=>t.scenePath(S,Math.floor(S.p.x/TILE),Math.floor(S.p.y/TILE),w[0][0],w[0][1]))[0];
   S.p.path=t.scenePath(S,Math.floor(S.p.x/TILE),Math.floor(S.p.y/TILE),far[0],far[1]);let bad=0,walked=0;
   for(let i=0;i<4000&&S.p.path&&S.p.path.length&&G.scene===S;i++){t.updateScene(.05);walked++;if(i>200)for(const o of E)if(!t.sceneOpen(S,Math.floor(o.x/TILE),Math.floor((o.y-1)/TILE)))bad++}
   const d=E.map((o,i)=>Math.round(Math.hypot(o.x-(i?E[i-1].x:S.p.x),o.y-(i?E[i-1].y:S.p.y))));
   ok(G.scene===S&&walked>100&&!bad&&d.every(v=>v>=X.gap-6&&v<=X.gap+X.step+1),'they follow you across it in a file, each about '+X.gap+' px behind the one before, none ever on a wall (gaps '+d.join(', ')+')');
   for(let i=0;i<40;i++)t.updateScene(.05);ok(E.every(o=>!o.moving),'you stop: they stop');
   let err=null;try{t.drawScene()}catch(e){err=e}ok(!err,'drawn with the people of the place'+(err?': '+err.message:''));t.exitScene()}
  // ---- on the map: an army stops outside the ring's gate, and its holding opens there
  {const rg=t.TownWall.of(town),free=gi=>{const x0=gi%MW,y0=(gi-x0)/MW;return [[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x0+a,y0+b]).find(([x,y])=>!R.ringAt(x,y)&&!t.TownWall.at(x,y)&&t.passable(t.tAt(x,y))&&R.ringAt(2*x0-x,2*y0-y)===town)},gi=rg.gates.find(free),gx=gi%MW,gy=(gi-gx)/MW,out=free(gi);
   const start=()=>{Kit.world({town:null,lastTown:null,gate:null,retinue:null,ringIn:null,ringOut:null,scene:null});Kit.goTo((out[0]+.5)*TILE,(out[1]+.5)*TILE);Kit.frames(2);P.tx=(gx+.5)*TILE+(gx-out[0])*TILE;P.ty=(gy+.5)*TILE+(gy-out[1])*TILE;Kit.frames(600,.05,null,()=>G.mode!=='world')};
   start();ok(!!out&&G.mode==='town'&&G.town.ref===town&&!R.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE))&&!G.town.except&&!G.town.only,'riding in by its gate with an army: stopped outside it, its page open there with all its places');
   P.troops={};P.army={nextId:1,groups:[]};t.partyRoster(P).add('hum_foot',3);delete P.comps.brann;Kit.world({town:null,lastTown:null,ringIn:null,ringOut:null});Kit.goTo((out[0]+.5)*TILE,(out[1]+.5)*TILE);Kit.frames(2);P.tx=(gx+.5)*TILE+(gx-out[0])*TILE;P.ty=(gy+.5)*TILE+(gy-out[1])*TILE;Kit.frames(600,.05,null,()=>G.mode!=='world'||R.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE))===town);
   ok(G.mode==='world'&&R.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE))===town,'a band of three rides in as before')}
 }finally{GT.on=keep.g;TW.on=keep.tw;P.retinue=null}
});
