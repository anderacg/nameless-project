'use strict';
// The fallen of a fight on the map: a hunt's kills lie where they fell, their meat and trophies on them, not in your bag; a click
// opens the window of all near, beside your bag; what you leave stays on them; they rot; saved.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,C=t.Carcass;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.paused=false;G.speed=1;
 const home=Kit.goHome('Ashford');Kit.goTo(home.x+350,home.y+300);const tx=Math.floor(P.x/t.TILE),ty=Math.floor(P.y/t.TILE);for(let y=ty-25;y<=ty+25;y++)for(let x=tx-25;x<=tx+25;x++){const i=y*t.MW+x;t.tiles[i]=t.T_OPEN;t.WM.edge[i]=0}
 P.troops={hum_bow:4};C.list=[];const herd=t.asHerd({crit:true,id:'deer',n:3,x:P.x+30,y:P.y,hx:P.x+30,hy:P.y,dir:1,t:5,a:0,cool:0,idle:true});W.critters=[herd];t.frame();
 const meat0=t.goodN('meat');t.hunt(herd);const b=t.B,a=b?.hunt;if(!a){ok(false,'the hunt begins');return}
 {const u=a.animals[2],seen=t.BattleSight.seen;t.BattleSight.seen=()=>false;try{u.unseen=t.OPEN_FIGHT.lost;a.turn(u,.05)}finally{t.BattleSight.seen=seen}ok(u.left&&u.fled,'a deer none of yours has seen for '+t.OPEN_FIGHT.lost+' s has got away, the field open round it')}
 const prey=a.animals.slice(0,2);for(const u of prey){u.hp=0;const cp={x:u.x,y:u.y,team:u.team,face:u.face,wait:true};b.corpses.push(cp);t.vfxDeath(u,cp)}b.kills=(b.kills||0)+prey.length;
 const at=prey.map(u=>a.world(u));a.end();
 ok(C.list.length===2&&C.list.every((c,i)=>Math.hypot(c.x-at[i].x,c.y-at[i].y)<.2&&c.wild==='deer'),'each deer killed lies where it fell ('+C.list.length+' carcasses)');
 const on=C.list.reduce((n,c)=>n+c.items.reduce((m,s)=>m+(s.id==='meat'?s.n:0),0),0);
 ok(on===2*t.CRITTERS.deer.meat&&t.goodN('meat')===meat0,'their meat lies on them ('+on+'), none in your bag till you take it');
 ok(G.mode==='world'&&!G.loot&&!G.lootView&&t.ov.hidden,'the hunt returns to the world without a summary; the fallen hold their loot');
 // (walked to, met: the window of all near)
 const c=C.list[0];ok(c.inView(t.vis())&&t.pickAt(c.x,c.y-1)===c,'a carcass on the map is clicked like anything else');
 t.interact(c);ok(G.mode==='dialog'&&G.lootView?.keep&&G.loot.pile.some(s=>s.id==='meat'&&s.n===on),'met: the window holds what lies on all the fallen near ('+G.loot.pile.map(s=>s.n+' '+s.id).join(', ')+'), beside your bag');
 ok(/Look each over and take what you want/.test(Kit.text())&&document.querySelector('[data-act="lt-take"]')&&document.querySelector('[data-act="lt-all"]'),'each thing its own tile to take, and Take all');
 const i=G.loot.pile.findIndex(s=>s.id==='meat');G.loot.pile[i].n-=1;t.invAdd('good','meat',0);t.act('lt-take',String(i));
 ok(t.goodN('meat')>meat0&&t.goodN('meat')-meat0===on-1,'taken: into your bag ('+(t.goodN('meat')-meat0)+' meat)');
 G.loot.pile.push({k:'good',id:'meat',n:1});t.act('lt-leave');
 ok(G.mode==='world'&&!G.loot&&c.items.some(s=>s.id==='meat'&&s.n===1)&&C.list.filter(o=>o!==c).every(o=>o.empty()),'left: what you leave stays on the one you clicked, the others picked clean');
 // (a band near the fallen you cannot see sets out for them, searches them and picks them over (world/carcasses.js seek, which
 // BandBrain runs): its plunder yours if you beat it)
 {const o=C.list.find(c=>!c.empty())||C.list[0];if(o.empty())o.items.push({k:'good',id:'meat',n:2});const n=o.items.reduce((a,s)=>a+s.n,0),band=t.asParty({kind:'bandits',troops:['militia'],x:o.x+30,y:o.y,cool:0});t.bandits.push(band);
  const home=[P.x,P.y];Kit.goTo(o.x>t.MW*t.TILE/2?o.x-1500:o.x+1500,o.y);const f=t.CARCASS.find;t.CARCASS.find=1;try{ok(t.Death.unseenAt(o.x,o.y),'(far from them: out of your sight)');C.hour();for(let i=0;i<4000&&band.corpse;i++)C.seek(band,.1)}finally{t.CARCASS.find=f;Kit.goTo(home[0],home[1])}
  ok(o.empty()&&band.plunder?.items.reduce((a,x)=>a+x[2],0)===n&&/picked clean by/.test(o.tip()),'a band near the fallen you cannot see picks them over ('+n+' things), the carcass "'+o.what()+'"');
  // (all of it, whatever it is: a beast's carcass its hide as well as its meat, world/carcasses.js)
  const its=[...new Set(band.plunder.items.map(x=>x[0]+':'+x[1]))].map(s=>s.split(':')),had=its.map(([k,id])=>t.invCount(k,id)),want=its.map(([k,id])=>band.plunder.items.reduce((a,x)=>a+(x[0]===k&&x[1]===id?x[2]:0),0));
  t.Remains.beaten(band);const got=its.map(([k,id],i)=>t.invCount(k,id)-had[i]);ok(got.every((g,i)=>g===want[i])&&got.reduce((a,g)=>a+g,0)===n,'beaten, its plunder is yours ('+its.map(([k,id],i)=>got[i]+'/'+want[i]+' '+id).join(', ')+')');o.items.push({k:'good',id:'meat',n:1})}
 // (saved; rotted)
 t.saveGame(true);C.list=[];t.loadGame();ok(C.list.length===2&&C.list.some(o=>o.items.some(s=>s.id==='meat'))&&C.list.every(o=>o instanceof C&&!o.corpse),'the fallen are saved (their picture a plain one after a load)');
 // (every body rots the same way (BODY_ROT, world/carcasses.js BodyRot): fresh, rotting, bones, then gone; yours too (Remains))
 {const d=G.day,R=t.BODY_ROT,BR=t.BodyRot,c=C.list[0],at=k=>{G.day=d+k;return BR.stage(c.day)},r=t.asRemains({rm:1,x:P.x,y:P.y,who:'you',day:G.day,fell:c.day,type:'militia',v:0,face:1,gold:0,items:[]});
  ok(at(0)==='fresh'&&at(R.rot+.01)==='rot'&&at(R.bones+.01)==='bones','each lies fresh, rots after '+R.rot+' day, is bones after '+R.bones);
  let bad=null;for(const k of [0,R.rot+.01,R.bones+.01]){G.day=d+k;try{for(const o of [c,r])BR.draw(o,40,40,o===r?r.fell:o.day,g=>o.paint(g),o.beast,1)}catch(e){bad=e.message}}
  const pic=(BR.pics.get(c)||{})[0];ok(!bad&&pic&&pic.w>=6&&BR.BONES.size>=1&&BR.pics.get(r),'drawn at each, the fallen and your remains alike: as they fell, rotted, bones'+(bad?' ('+bad+')':''));
  // (its blood and its body apart (the owner, 2026-11-26: "Carcass or dead body is draw over unit", "highlight only body not blood"):
  //  each on the ground under everyone standing, the blood first; the body alone outlined while something is on it)
  G.day=d;const ents=[];BR.ents(ents,c,{x:0,y:0},c.day,(g,part)=>c.paint(g,part),c.beast,1,true,9);for(const e of ents)e.f();const lay=ents.map(e=>e.lay).join();
  const fig={y:c.y-4},order=[...ents,fig].sort(t.byLay);
  ok(lay==='0,1'&&!ents[0].loot&&ents[1].loot&&order[2]===fig,'its blood and its body drawn apart, both under one standing just behind it ('+lay+'), the body alone outlined');
  const P2=BR.pics.get(c);ok(P2&&P2[2]&&!P2[2].none&&P2[1],'kept as two pictures, its body\'s and its blood\'s'+(P2&&P2[1]&&P2[1].none?' (no blood under it: a plain one)':''));
  G.day=d+R.bones+.01;C.day();ok(C.list.length===2,'as bones they still lie there, picked clean or not');G.day=d+R.gone+.01;C.day();ok(!C.list.length,'gone after '+R.gone+' days');G.day=d}
 // (a quest item the fight gave stays in its window, yours: never left on the fallen to rot)
 {const q=Object.keys(t.QUEST_ITEMS)[0];G.loot={from:t.lootSnap(),pile:[{k:'quest',id:q,n:1,by:'quest:0'},{k:'good',id:'meat',n:2}],capture:false};G.lootView={head:'<h2>x</h2>',next:'cont'};
  const n0=C.list.length;C.lay([{x:P.x,y:P.y,type:'militia',wild:null,mon:null,bst:false,face:1}]);const c=C.list[C.list.length-1];
  ok(C.list.length===n0+1&&c.items.some(s=>s.id==='meat')&&!c.items.some(s=>s.k==='quest')&&G.loot.pile.length===1&&G.loot.pile[0].k==='quest','a quest item the fight gave stays in its window, the rest on the fallen');t.lootEnd();t.hidePanel();G.mode='world';C.list.pop()}
 {const was=t.CARCASS.on;t.CARCASS.on=false;ok(t.Carcass.from({world:{},corpses:[]})===null,'CARCASS off: none laid, the window as before');t.CARCASS.on=was}
 // (outlined with something on it, the fallen alone: not the ground in front of it, drawn again over it where a slope nearer hides it,
 //  which came out a box round it (the owner, 2026-11-30: "when i hunt and carcass laying on the floor but the floor got highlighted");
 //  gfx/worldterrain.js liftDraw, depth.js ghostOver)
 {const lf=window.liftFront,bo=window.bridgeOver,n={f:0,b:0};window.liftFront=(...a)=>{n.f++;return lf(...a)};window.bridgeOver=(...a)=>{n.b++;return bo(...a)};
  try{const e={x:P.x,y:P.y,f:()=>{}};t.drawMover(e);const plain={...n};n.f=n.b=0;t.ghostOver(e,0,0,8,8,t.LOOT_GLOW.outline);
   ok(plain.f+plain.b>0&&n.f===0&&n.b===0&&!t.WDEPTH.ghosting,'drawn, the ground in front of it put back over it; outlined, it alone (ground '+plain.f+'/'+n.f+', bridge '+plain.b+'/'+n.b+')')}
  finally{window.liftFront=lf;window.bridgeOver=bo}}
});
