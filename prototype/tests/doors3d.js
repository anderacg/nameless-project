'use strict';
// Doors and gates that open (the owner, 2027-01-02: "make animations for buildings like door opening when someone get in? Same goes for
// wall and gates. The characters should also move to the door", "for mount units there should be a place for dismount"): gfx/doors3d.js,
// gates3d.js, hitch3d.js, world/doorstep.js. Every people's buildings have their doors hung, each found from where one stands before it;
// a leaf turns in about its hinge and is back as it was; a door opens for one who comes and shuts behind him; a gate the same, and stays
// shut to one it turns away, and for a guard who only stands there; you walk in before what is inside opens, your mount tied outside.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,V3=t.World3D,X=t.DOORS3D,Y=t.DOOR_STEP,D3=t.Door3D,DS=t.DoorStep;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GATES.on=false;G.encCool=1e9;
 if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
 const view={scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:m=>m,veilU:{}},lots=new t.Lots3D(view),was={on:t.WORLD3D.on,V:V3.V,state:V3.state,near:V3.near,lots:V3.lots,walls:V3.walls},m0=P.gear.mount,tr0=P.troops;
 const built=h=>(h.lots||[]).filter(l=>l.st==='built'&&!['field','pasture','nook'].includes(l.k)),lay=(h,l)=>{const o=lots.make(h,l,'one',0,t.Lots3D.own(h,l));if(o?.mesh){lots.lots.set(l,o);o.mesh.updateMatrixWorld(true)}return o};
 const on=()=>{V3.V=view;V3.state='ready';V3.near=true;V3.lots=lots;t.WORLD3D.on=true},off=()=>{t.WORLD3D.on=was.on;V3.V=was.V;V3.state=was.state;V3.near=was.near;V3.lots=was.lots},frames=(s,f=()=>{},dt=1/30)=>{for(let i=0;i<s/dt;i++){f();DS.step(dt);D3.step(dt)}};
 try{G.clock=t.DAY*.45;
  // ======== every people's buildings: doors hung, and found
  const by=new Map();for(const h of t.TOWNS){const c=t.cultureOf?t.cultureOf(h):h.races[0];if(['town','village','city'].includes(h.kind)&&!by.has(c))by.set(c,h)}
  // (whether its model paints a door whole on one flat wall that way, low enough to step up to: not a stable's yard, a forge's mouth, an open stall, a yurt's round wall, the board wall at an open shed's back)
  const thick=(F,f)=>{const q=F.filter(g=>g.part===f.part&&g.cls==='wall').flatMap(g=>g.P.map(p=>p[0]*f.n[0]+p[1]*f.n[1]));return Math.max(...q)-Math.min(...q)};
  const flat=(h,l,e)=>!t.Lots3D.own(h,l)&&(t.lotModel(h,l,2)?.px?.F||[]).some((f,i,F)=>f.cls==='wall'&&!f.ghost&&f.n&&f.n[0]*e.nx+f.n[1]*e.ny>.7&&f.O[2]<=X.rise.foot&&(f.dec||[]).some(d=>X.rise.kinds.test(d.kind)&&d.v0<=X.rise.up&&Math.hypot(f.P[1][0]-f.P[0][0],f.P[1][1]-f.P[0][1])>=d.w)&&thick(F,f)>6);let no=0;
  let n=0,none=[],lost=[],great=[],back=[],open=[],still=[],hides=0,barred=0,pair=0;on();
  for(const [c,h] of by){const seen=new Set();for(const l of built(h)){const k=l.k+'/'+(l.type||'');if(seen.has(k))continue;seen.add(k);const o=lay(h,l),tag=c+' '+k,L=o?.mesh?.geometry.userData.doors;Kit.progress(tag);n++;const e=t.LotDoors.at(h,l);if(!L){if(e?.model&&flat(h,l,e))none.push(tag);else{n--;no++}continue}
    if(e?.model){const q=D3.at(e.foot.x,e.foot.y,6);if(!q||q.lot!==l){if(L.some(D=>{const x=o.mesh.position.x+D.x-e.foot.x,y=o.mesh.position.z+D.z-e.foot.y;return D.nx*e.nx+D.nz*e.ny>.7&&Math.abs(x*e.ny-y*e.nx)<8&&Math.abs(x*e.nx+y*e.ny)<20}))lost.push(tag);else barred++}else if(!D3.way(e.x,e.y)){const c=DS.court(e);if(c&&l.k==='centre')great.push(c);else barred++}}
    for(const D of L){D.mesh=o.mesh;if(D.leaves.length===2)pair++;if(D.hide)hides++;const A=o.mesh.geometry.attributes.position.array,A0=A.slice(),mine=new Set(D.leaves.flatMap(f=>f.v));D.a=1;D.turn();
     let out=-9,moved=0;for(const f of D.leaves)for(const i of f.v)moved=Math.max(moved,Math.hypot(A[i*3]-A0[i*3],A[i*3+2]-A0[i*3+2])),out=Math.max(out,(A[i*3]-D.x)*D.nx+(A[i*3+2]-D.z)*D.nz);
     if(moved<D.w/D.leaves.length*.45||out>1.6)open.push(tag+' '+moved.toFixed(1)+' '+out.toFixed(1));for(let i=0;i<A.length/3;i++)if(!mine.has(i)&&(A[i*3]!==A0[i*3]||A[i*3+2]!==A0[i*3+2])){still.push(tag);break}
     D.a=0;D.turn();if(A.some((v,i)=>Math.abs(v-A0[i])>1e-4))back.push(tag)}
    if(h!==by.values().next().value)lots.drop(l)}}
  ok(n>15&&by.size>=4&&!none.length,(n-none.length)+' of '+n+' kinds of building, '+by.size+' peoples, that paint a door have it hung'+(none.length?' (not: '+none.slice(0,8)+')':'')+', '+no+' have no such door');
  ok(!lost.length,'each found from where one stands before it'+(lost.length?' (not: '+lost.slice(0,6)+')':'')+', '+barred+' entered at a mouth or with something in the way');
  for(const c of great)ok(Math.hypot(c.court.at(-1).x-c.front.x,c.court.at(-1).y-c.front.y)<=6,'a great door '+c.deep.toFixed(0)+' px over its court: a way there');
  ok([...lots.lots.values()].length>0&&D3.step3({door:{up:4},x:0,y:0,nx:0,ny:1},0,-1)===4&&D3.step3({door:{up:4},x:0,y:0,nx:0,ny:1},0,9)===0,'up its steps to a sill over the ground, flat before them');
  ok(!open.length,'opened, a leaf\'s far edge swings in, none out into the way'+(open.length?' ('+open.slice(0,6)+')':''));ok(!still.length,'nothing else of the building moves'+(still.length?' ('+still.slice(0,6)+')':''));
  ok(!back.length,'shut again, every corner is back where it was'+(back.length?' ('+back.slice(0,6)+')':''));info(pair+' doors of two leaves, '+hides+' hung with hide');
  ok(X.hollow.hide.test('doorFur')&&!X.hollow.hide.test('DoorAsh'),'only a hide is drawn aside; the orcs\' plank doors swing');
  // ======== open and shut in time
  const h=by.values().next().value,obj=e=>t.worldObjects().find(o=>{const q=o.entry?.();return q&&q.x===e.x&&q.y===e.y}),l=built(h).find(l=>{const e=lots.lots.has(l)&&t.LotDoors.at(h,l);return e&&obj(e)&&D3.way(e.x,e.y)&&t.Hitch3D.spot(D3.way(e.x,e.y))});
  ok(!!l,'a building to go in to, with room for a mount ('+h.name+(l?' '+l.k:'')+')');if(!l)return;
  const e=t.LotDoors.at(h,l),w=D3.way(e.x,e.y),D=w.door,far={x:w.x+w.nx*(X.lead+4),y:w.y+w.ny*(X.lead+4)};
  D3.coming(far,w);frames(.5);ok(!D.a,'one still '+(X.lead+4)+' px off: shut');D3.coming(e,w);frames(X.opens+.05,()=>D3.coming(e,w));ok(D.a===1,'one at it: open after '+X.opens+' s');
  frames(X.hold*.5);ok(D.a===1,'held for him');frames(X.hold+X.shuts+.1);ok(!D.a&&!D3.live.size,'and shut behind him');
  ok(D3.way(w.x-w.nx*5,w.y-w.ny*5)===null&&D3.way(w.x+w.nx*(X.barred[0]+4),w.y+w.ny*(X.barred[0]+4))===null,'no way in from behind it, nor from a place kept far off by what stands before it');
  // ======== you, in at the door
  const o=obj(e);
  const come=mount=>{DS.drop();Kit.world();P.stay=P.camp=null;P.troops={};P.gear.mount=mount;t.MARCH_ARMIES.delete(P);P.x=e.x+w.nx*6;P.y=e.y+w.ny*6;P.tx=P.ty=null;G.chase=null;const a=t.MarchArmy.of(P);for(let i=0;i<20;i++)a.step(1/30);return a.units.find(u=>u.type==='hero')},inside=()=>G.mode!=='world'||!!G.modal;
  ok(!!o,'the building answers as itself');if(!o)return;
  {const u=come('');t.interact(o);ok(!!DS.now&&!inside(),'on foot: he walks up first, nothing opened yet');let a=0,s=0;frames(3,()=>{a=Math.max(a,D.a);if(!inside())s+=1/30});
   ok(a===1&&inside()&&s<=Y.most+.5,'the door opened for him and then what is inside ('+s.toFixed(1)+' s)');ok(u.out,'he is in there, not in his place');
   Kit.world();frames(.4);ok(DS.now?.stage==='out','done: out again');frames(Y.last);ok(!DS.now&&!u.out&&!D.a,'he is back in his place, the door shut')}
  {const u=come('m_horse');ok(!!t.marchLook(u,P).mount,'mounted');t.interact(o);let tied=null,seen=0;frames(4,()=>{const N=DS.now;if(N?.tied){tied=tied||{x:N.tied.x,y:N.tied.y};if(N.stage==='in'&&Math.hypot(N.m.x-w.inn.x,N.m.y-w.inn.y)<2&&!N.m.afoot)seen++}});
   const q=t.Hitch3D.spot(w);ok(inside()&&tied&&Math.hypot(tied.x-q.x,tied.y-q.y)<1&&DS.now.m.afoot&&!seen,'he gets down at the place beside the door, ties his mount there and goes in on foot'+(q.rail?q.rail.ring?' (a ring)':' (a rail)':''));
   Kit.world();let shut=1;frames(Y.last+.5,()=>{const N=DS.now;if(N&&!N.tied&&N.stage==='out'&&!N.m.afoot&&D.till>D3.clock+X.hold*.9)shut=0});ok(!DS.now&&!u.out&&!u.afoot&&shut,'and mounts again after; the door is not opened as he rides off')}
  {come('');t.interact(o);frames(.2);P.tx=P.x+200;P.ty=P.y;frames(.1);ok(!DS.now&&!inside(),'another order: he is back in his place, nothing opened');P.tx=P.ty=null;come('');t.interact(o);frames(.2);t.interact(o);ok(inside()&&!DS.now,'tapped again: in at once');
   come('');Y.on=false;t.interact(o);ok(inside(),'off: in at once, as before');Y.on=true;come('');off();t.interact(o);ok(inside()&&!DS.now,'no 3D view: in at once');on()}
  // ======== a ring's gates
  {off();const TW=t.TOWN_WALL,on0=TW.on;let A=null,hold=null;TW.on=true;try{for(const z of t.TOWNS){const r=t.TownWall.of(z),a=r&&t.TownWall.art(z,r);if(a&&a.some(q=>q.mod?.R?.detail?.gate&&q.mod.R.detail.arch&&!q.mod.R.detail.broken)){A=a;hold=z;break}}
   if(!A){info('no walled holding here');return}
   const ring=t.Walls3D.prototype.make.call({mod:()=>null,V:{}},A),W={V:view,U:{},rings:new Map([[hold,ring]]),laid:new Set(A)},Q=new t.Gate3D(W),K=t.GATES3D;ring.A=ring.A||A;Kit.world();P.x=10;P.y=10;t.MARCH_ARMIES.delete(P);Q.step(.05);
   const O=Q.of.get(hold),g=O&&O.ways[0];ok(!!g&&O.ways.every(w=>w.leaves.length===2),hold.name+': '+(O?O.ways.length:0)+' ways, two leaves each');if(!g)return;
   const sp=w=>w.leaves.map(m=>new THREE.Vector3(w.r/2,0,0).applyEuler(m.rotation).add(m.position));const s=sp(g);ok(Math.hypot(s[0].x-s[1].x,s[0].z-s[1].z)<.2,'shut, they meet in the middle');
   const going=(y0,y1,stop)=>{let a=0;const N=60;for(let i=0;i<N;i++){const y=stop?y0:y0+(y1-y0)*i/N;P.x=g.x-g.ax*y;P.y=g.y-g.ay*y;Q.step(1/20);a=Math.max(a,g.a)}return a},idle=()=>{P.x=P.y=10;for(let i=0;i<90;i++)Q.step(1/20)},stops=t.Gates.stops;
   t.MARCH_ARMIES.delete(P);idle();ok(!g.a,'no one about: shut');ok(going(K.lead-8,K.lead-8,true)===0,'one who only stands before it: shut');idle();window.__bar=false;
   t.GATES.on=true;P.renown=0;P.home=null;P.fac=null;P.quests=[];const no=!!t.Gates.stops(hold),bar=going(K.lead+4,g.half+g.r/2+3);if(no)ok(bar===0,'its guards turn you away: shut to you');else info(hold.name+' turns nobody away');t.GATES.on=false;idle();
   ok(going(K.lead+4,0)===1,'let in: it opens before you');const e=sp(g);ok(Math.hypot(e[0].x-e[1].x,e[0].z-e[1].z)>g.r*.8,'its leaves drawn back along the passage');idle();ok(!g.a,'and shuts behind you');
   Q.drop(hold);ok(!view.scene.children.some(m=>g.leaves.includes(m)),'its ring gone from the view: no leaf left')}finally{TW.on=on0}}
 }finally{DS.drop();off();V3.walls=was.walls;Y.on=true;P.gear.mount=m0;P.troops=tr0;for(const l of [...lots.lots.keys()])lots.drop(l);Kit.world()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
