'use strict';
// Actual generated terrain, without the cleared-ground fixture used by worldbattleplay.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,seed=Number(new URLSearchParams(location.search).get('seed'))||1;
 for(const [name,kind] of [['road',t.T_ROAD],['forest',t.T_FOREST],['hills',t.T_HILL]]){
  Kit.begin('soldier',seed);Kit.clear();Kit.world();t.WORLD_BATTLE.on=true;t.PHYSICS.on=true;t.FOG.on=true;t.GUIDE.on=false;
  const home=t.townBy('Ashford');let tile=-1,best=Infinity;for(let i=0;i<t.WM.kind.length;i++){if(t.WM.kind[i]!==kind)continue;const x=(i%t.MW+.5)*t.TILE,y=(Math.floor(i/t.MW)+.5)*t.TILE,d=Math.hypot(x-home.x,y-home.y);if(d>=100&&d<best){tile=i;best=d}}
  Kit.goTo((tile%t.MW+.5)*t.TILE,(Math.floor(tile/t.MW)+.5)*t.TILE);P.troops={hum_foot:6,hum_bow:4};t.frame();
  const e=t.asParty({kind:'bandits',troops:['militia','militia','militia','archer'],x:P.x+70,y:P.y,cool:0,n:4});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();t.setAuto(true,true);let frames=0;
  for(;frames<18000&&t.B===b;frames++){t.updateBattle(1/30);if(t.B===b&&frames%120===0)t.frame()}
  ok(t.B===null&&b.over&&G.mode==='world'&&!G.lootView,name+' battle on untouched generated terrain reaches a campaign result (settled on the map, no results window: worldcombat.js complete)');
  info(name+': '+frames+' frames, '+(b.stalemate?'disengaged':b.win?'victory':'defeat')+', '+b.kills+' kills');
 }
 // (the owner, 2026-12-16: "When battle, it seems they can walk through walls and strucutres": a fight on the map across a walled
 //  holding's corner: its walls and its buildings' footings solid on the fight's ground, as the map's march has them)
 const keep=t.TOWN_WALL.on,shutTo=t.TownWall.shutTo;
 try{t.TOWN_WALL.on=true;Kit.begin('soldier',seed);Kit.clear();Kit.world();t.WORLD_BATTLE.on=true;t.PHYSICS.on=true;t.GUIDE.on=false;t.Router.holdings();
  const z=t.TOWNS.find(h=>{const r=t.TownWall.of(h);return r&&t.walkAt((r.x1+1)*t.TILE+40,(r.y1+1)*t.TILE-50)&&t.walkAt((r.x1+1)*t.TILE-60,(r.y1+1)*t.TILE+40)}),r=z&&t.TownWall.of(z);
  ok(!!r&&r.plan.shut.length>0&&r.gates.length>0,'a walled holding with open ground at its south-east corner');
  if(r){const x1=(r.x1+1)*t.TILE,y1=(r.y1+1)*t.TILE,wall=new Set(r.plan.shut),tileOf=q=>Math.floor(q.y/t.TILE)*t.MW+Math.floor(q.x/t.TILE);
   Kit.goTo(x1+40,y1-50);P.troops={hum_foot:8,hum_bow:4};t.frame();
   const e=t.asParty({kind:'bandits',troops:['militia','militia','militia','militia','militia','militia','archer','archer'],x:x1-60,y:y1+40,cool:0,n:8});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};
   t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B,A=b.world,Tr=b.terrain;for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();t.setAuto(true,true);
   const at=i=>A.world({x:t.routeX(Tr,i),y:t.routeY(Tr,i)}),box=A.box(),foots=t.marchFootings(box.x,box.y,box.x+box.w,box.y+box.h),inFoot=q=>foots.some(R=>q.x>=R.x&&q.x<R.x+R.w&&q.y>=R.y&&q.y<R.y+R.h);
   let wc=0,ws=0,fc=0,fs=0;for(let i=0;i<Tr.solid.length;i++){const q=at(i);if(wall.has(tileOf(q))){wc++;if(Tr.solid[i])ws++}if(inFoot(q)){fc++;if(Tr.solid[i])fs++}}
   ok(wc>100&&ws===wc,'every cell of the fight\'s ground on the ring\'s walls is solid ('+ws+' of '+wc+')');
   ok(fc>0&&fs===fc,'every cell on a building\'s footing is solid, not only its picture\'s front strip ('+fs+' of '+fc+')');
   // (its gates: open, walked through; shut to its foes (TownWall.shutTo), solid too. The ring being stormed is left to its own works, battle/ringworks.js)
   const g=r.gates[0],gx=(g%t.MW+.5)*t.TILE,gy=(Math.floor(g/t.MW)+.5)*t.TILE,span=A.span,grid=ring=>t.worldGrid(gx-span/2,gy-span/2,span*A.scale,span*A.scale,A.scale,A.env,ring),
    on=(W,set)=>{let n=0,m=0;for(let i=0;i<W.built.length;i++){const q={x:gx-span/2+(i%W.C+.5)*W.cs/A.scale,y:gy-span/2+(Math.floor(i/W.C)+.5)*W.cs/A.scale};if(set.has(tileOf(q))&&!inAny(q)){n++;if(W.built[i]===1)m++}}return[n,m]},
    near=t.marchFootings(gx-span/2,gy-span/2,gx+span/2,gy+span/2),inAny=q=>near.some(R=>q.x>=R.x-3&&q.x<R.x+R.w+3&&q.y>=R.y-3&&q.y<R.y+R.h+3),gates=new Set(r.gates);
   const o=on(grid(null),gates),w0=on(grid(null),wall),st=on(grid(z),wall);
   ok(!t.HOLD_SHUT.ring.get(z).closed&&o[0]>0&&o[1]===0,'an open gate\'s cells stay open ('+o[1]+' built of '+o[0]+')');
   ok(w0[0]>0&&w0[1]===w0[0]&&st[1]===0,'the ring being stormed is left to its own works ('+st[1]+' of '+st[0]+' built; any other ring '+w0[1]+' of '+w0[0]+')');
   t.TownWall.shutTo=h=>h===z||shutTo.call(t.TownWall,h);t.Router.holdings();const c=on(grid(null),gates);
   ok(!!t.HOLD_SHUT.ring.get(z).closed&&c[1]===c[0],'its gates shut to its foes are solid too ('+c[1]+' of '+c[0]+')');
   t.TownWall.shutTo=shutTo;t.Router.holdings();
   let frames=0,inW=0,inF=0,looks=0;for(;frames<18000&&t.B===b;frames++){t.updateBattle(1/30);if(t.B!==b)break;if(frames%120===0)t.frame();if(frames%10)continue;
    for(const u of b.units){if(u.hp<=0||u.dead)continue;const q=A.world(u);looks++;if(wall.has(tileOf(q)))inW++;if(inFoot(q))inF++}}
   ok(looks>200&&inW===0,'no man stands in the walls during the fight ('+inW+' of '+looks+' looks)');
   ok(inF===0,'nor in a building ('+inF+' of '+looks+' looks)');
   ok(t.B!==b&&frames<18000&&!b.stalemate,'the fight by the walls is fought to its end, not broken off ('+frames+' frames)');
   info(z.name+': '+frames+' frames, '+(b.stalemate?'disengaged':b.win?'victory':'defeat')+', '+b.kills+' kills')}}
 finally{t.TownWall.shutTo=shutTo;t.TOWN_WALL.on=keep;t.Router.holdings()}
});
