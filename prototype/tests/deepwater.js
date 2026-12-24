'use strict';
// Who keeps out of deep water (the owner, 2026-12-24: "Make sure some units or siege weapons cannot cross the water"; battle/terrain.js
// deepShy, battle/ringworks.js placeEngines, world/map.js armySwims): in a fight on the map men in heavy armour, on foot or on a
// horse, set no foot in water waist deep or in a moat, ordered over it or knocked at it, and go round by dry ground, a bridge or a
// ford; light men and beasts wade as ever; one already in it walks out; the broken go through. Trebuchets and mantlets stand on dry
// ground. On the map an army half in heavy armour, yours or a lord's, swims no river. A field of its own: none of this.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on];
 const shy=Object.keys(t.ST).filter(k=>t.deepShy(t.ST[k]));
 ok(['hum_guard','hum_knight','dw_iron','orc_black'].every(k=>shy.includes(k))&&!['hum_foot','archer','bear','troll','wolf'].some(k=>shy.includes(k)),'heavy men keep out of deep water, light men, bears and trolls do not ('+shy.join(', ')+')');
 {const a=t.asParty({troops:['hum_guard','hum_guard','archer']}),b=t.asParty({troops:['hum_guard','archer','archer']});ok(!t.armySwims(a)&&t.armySwims(b),'an army half or more in heavy armour swims no river; a lighter one does')}
 // (a wet cell with dry open ground d cells off it on both sides, along x or y; [here, over])
 const banks=(Tr,a,pick)=>{const {C,R,cs}=Tr;for(let r=4;r<R-4;r++)for(let c=4;c<C-4;c++)for(const [dx,dy] of [[1,0],[0,1]]){const i=r*C+c;if(!Tr.wet[i]||Tr.solid[i])continue;let p=-1,q=-1,ok2=true;
   for(let k=1;k<14&&(p<0||q<0);k++){const u=i-k*(dx+dy*C),v=i+k*(dx+dy*C);if(c-k*dx<2||r-k*dy<2||c+k*dx>C-3||r+k*dy>R-3)break;if(p<0){if(Tr.solid[u])ok2=false;else if(!Tr.wet[u])p=u-2*(dx+dy*C)}if(q<0){if(Tr.solid[v])ok2=false;else if(!Tr.wet[v])q=v+2*(dx+dy*C)}}
   if(!ok2||p<0||q<0)continue;const at=n=>({x:(n%C+.5)*cs,y:(Math.floor(n/C)+.5)*cs}),A=at(p),Z=at(q);let clear=true;for(let k=0;k<=20;k++){const n=t.tIx(Tr,A.x+(Z.x-A.x)*k/20,A.y+(Z.y-A.y)*k/20);if(Tr.solid[n]||Tr.wall[n])clear=false}
   if(clear&&!Tr.wet[p]&&!Tr.wet[q]&&a.inside(A,20)&&a.inside(Z,20)&&(!pick||pick(A,Z)))return[A,Z]}return null};
 // (one man of type put at A in a group of his own, sent to Z: the most he stood in shut water, and how near he came)
 const send=(type,A,Z,s=40)=>{const b=B(),Tr=b.terrain,u=b.units.find(o=>o.team===0&&!o.hero&&o.type===type&&o.hp>0&&!o.left);if(!u)return null;const g=b.groups[u.grp];for(const o of b.units)if(o!==u&&o.team===0&&!o.hero&&o.grp===u.grp){o.hp=0;o.left=true}
  u.x=A.x;u.y=A.y;u.dodge=1e9;t.setAuto&&t.setAuto(false,true);for(const o of b.units)if(o.team!==0){o.x=o.y=-900;o.oX=o.oY=-900;o.s={...o.s,spd:0,range:0}}
  g.standAt(Z.x,Z.y);let wet=0,near=1e9;for(let i=0;i<s*20&&B()===b;i++){t.updateBattle(.05);if(u.hp<=0)break;if(Tr.wet[t.tIx(Tr,u.x,u.y)])wet++;near=Math.min(near,Math.hypot(u.x-Z.x,u.y-Z.y))}return{wet,near,u,who:t.routeWho(u.s)}};
 try{
  t.TOWN_WALL.on=t.FIELD_SIZES.on=t.TERRAIN.on=t.RING_FIGHT.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('hum_foot',6);r.add('hum_guard',6);r.add('archer',4)}t.Router.holdings();
  // ---- a siege at a moat
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.TownWall.of(z)&&t.TownWall.of(z).plan.moat&&!t.TownWall.of(z).plan.moat.dry);
  if(!h)info('no moated holding on this world');else{
   const p=t.TownWall.of(h).plan,assault=(gs,days=20)=>{const [gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2),d={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[gs.side];t.Timed.of(P,'hostile').extend(h.owner,60);Kit.world();Kit.goTo(gx+d[0]*56,gy+d[1]*56);P.siege={town:h.name,days};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');Kit.engage();return B()},done=()=>{t.B=null;t.fieldDone();P.siege=null;Kit.world()};
   let eng=0,man=0,bad=[];for(const gs of p.gates){const b=assault(gs);if(!b||!b.works){done();continue}const T2=b.terrain,w=b.works,W=q=>{const k=T2.kind[t.tIx(T2,q.x,q.y)];return k===t.TKIND.ford||k===t.TKIND.deep};
    for(const e of w.engines){eng++;if(W(e)||[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>W({x:e.x+i*t.SIEGE_ENGINE.dry*w.k,y:e.y+j*t.SIEGE_ENGINE.dry*w.k})))bad.push(gs.side+' engine')}for(const m of w.mantlets){man++;if(W(m))bad.push(gs.side+' mantlet')}done()}
   ok(eng>0&&!bad.length,h.name+': '+eng+' trebuchets and '+man+' mantlets, a siege at each of its '+p.gates.length+' gates, none in its moat or a river ('+bad.join(', ')+')');
   let b=assault(p.gates[0]),Tr=b.terrain,n=0,no=0;for(const v of p.moat.water){const [x,y]=p.spot(v);b.works.cells(x,y,c=>{if(!b.works.up[c]){n++;if(!Tr.wet[c]||Tr.kind[c]!==t.TKIND.ford)no++}})}
   ok(n>0&&!no,'its moat: waded by the light, shut to heavy men ('+n+' cells, '+no+' not)');
   const far=t.TownWall.of(h),bk=banks(Tr,b.world);
   if(!bk)info('no two banks over the moat here');else{const g=send('hum_guard',...bk);done();b=assault(p.gates[0]);const f=send('hum_foot',...bk);
    ok(g&&f&&g.who==='heavy'&&!g.wet&&f.wet>0&&f.near<40,'over its moat: a light man wades it ('+(f&&f.wet)+' steps in it, to '+(f&&f.near.toFixed(0))+' px), a guard sets no foot in it ('+(g&&g.wet)+' steps; to '+(g&&g.near.toFixed(0))+' px)');
    // (one knocked at the water: his step refused; one standing in it as the fight begins gets out)
    const b2=B(),T3=b2.terrain,u=b2.units.find(o=>o.type==='hum_guard'&&o.team===0&&o.hp>0),wi=T3.wet.indexOf(1),wx={x:(wi%T3.C+.5)*T3.cs,y:(Math.floor(wi/T3.C)+.5)*T3.cs};
    const di=[1,-1,T3.C,-T3.C].map(d=>[...T3.wet.keys()].find(i=>T3.wet[i]&&T3.wet[i+d]===0&&!T3.solid[i]&&!T3.solid[i+d]&&!T3.wall[i]&&!T3.wall[i+d]?1:0)).find(i=>i!=null),dj=[1,-1,T3.C,-T3.C].map(d=>di+d).find(i=>!T3.wet[i]&&!T3.solid[i]),xy=i=>[(i%T3.C+.5)*T3.cs,(Math.floor(i/T3.C)+.5)*T3.cs];
    const go=(a,z)=>t.holdOk(T3,u,...xy(a),...xy(z));u.rout=false;const inn=go(dj,di),out=go(di,dj);u.rout=1;const run=go(dj,di);u.rout=false;
    ok(!inn&&out&&run,'knocked at the water he is held on the bank ('+inn+'), out of it he may step ('+out+'), broken he goes through it ('+run+')')}
   done()}
  // ---- a garrison and a lord's men of more kinds than an army has groups: measured whole, so their holding can be stormed (found here, 2026-12-24)
  {const K=Object.keys(t.ST).filter(k=>t.ST[k].n&&!t.ST[k].big&&!t.ST[k].beast).slice(0,14),l=K.flatMap(k=>[k,k]);let r=0;try{r=t.marchOuter(t.marchMade(l))}catch(e){r=e.message}
   ok(K.length===14&&r>0&&t.marchMade(l).troops.length===28&&t.marchOuter(t.marchMade(K.slice(0,9)))===t.marchOuter(t.asParty({troops:K.slice(0,9)})),'defenders of 14 kinds have their room ('+(r>0?r.toFixed(0)+' px':r)+'), those of 9 as ever')}
  // ---- a river in a fight in the open
  {const m=t.WM;let q=null;const own=t.TOWNS;for(let i=0;i<m.kind.length&&!q;i++){if(m.kind[i]!==t.T_WATER||t.waterBand(i)<3||!(m.river[i]&3))continue;const x=(i%t.MW+.5)*t.TILE,y=(Math.floor(i/t.MW)+.5)*t.TILE;if(own.some(o=>Math.hypot(o.x-x,o.y-y)<240))continue;
    for(const [dx,dy] of [[1,0],[0,1]])if([-4,-3,3,4].every(k=>{const j=i+k*(dx+dy*t.MW);return m.kind[j]===t.T_OPEN}))q=[x-dx*3.5*t.TILE,y-dy*3.5*t.TILE,x+dx*3.5*t.TILE,y+dy*3.5*t.TILE]}
   if(!q)info('no river with open banks');else{const fight=()=>{Kit.world();Kit.goTo(q[0],q[1]);t.frame();const e=t.asParty({kind:'bandits',troops:['militia','militia','archer'],x:q[0]+30,y:q[1]+30,cool:0,n:3});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();return b};
    let b=fight();const bk=banks(b.terrain,b.world);if(!bk)info('no two banks over the river in reach');else{const g=send('hum_guard',...bk);t.B=null;t.fieldDone();b=fight();const f=send('hum_foot',...bk);t.B=null;t.fieldDone();
     ok(g&&f&&!g.wet&&(f.wet>0||f.near<60),'over a river: a guard sets no foot in its deep water ('+(g&&g.wet)+' steps, to '+(g&&g.near.toFixed(0))+' px); a light man '+(f&&f.wet)+' steps, to '+(f&&f.near.toFixed(0))+' px')}t.B=null}}
  Kit.world();
 }finally{[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on]=keep}
});
