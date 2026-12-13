'use strict';
// The hillfort (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, step T5c; the owner, 2026-12-12: "Can we also have a design for
// multi-layered walls?", "Go"): a fort of the Horde or the elves on a rise is a hillfort (CASTLE_PLANS fort G): its palisade the
// main line, a whole circuit within bare lists; round them an earth bank (DEFENCES.kits bank: its walk turf, crowned with stakes,
// the elves' a hedge; stake platforms for towers, timber gates); outside the bank a dry ditch (TOWN_WALL.ditch; MapPlan#ditch dry),
// a plank bridge over it at each gate, shut on the map as a moat is, earth to its painter, crossed as a marsh is in a fight.
// (worlds the test world's size: LINES 12's Linmere an elves' one, LINES 15's Dustmaw the Horde's; LINES 13's Elderdell another)
const HILL_WORLDS=[['LINES 12','Linmere','sylvan'],['LINES 15','Dustmaw','ashgor']];
Kit.suite(({ok,info})=>{const t=T,G=t.G,K=t.CASTLE_PLANS,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,t.WALL_GARRISON.on];
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;t.FIELD_SIZES.on=true;t.TERRAIN.on=true;t.RING_FIGHT.on=true;t.WALL_GARRISON.on=true;
  for(const [seed,name,cul] of HILL_WORLDS){
   const R=t.genWorld(t.normSettings({preset:'custom',w:448,h:320,holdings:34,seed}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);G.quietEvents=true;
   const z=t.townBy(name),P=z&&t.CastlePlan.fit(z);ok(!!P&&P.key==='G'&&z.kind==='fort'&&t.holdingCulture(z)===cul,seed+': '+name+', a fort of the '+cul+', is a hillfort ('+(P?P.key:'no plan')+')');if(!P||P.key!=='G')continue;
   const p=t.TownWall.of(z).plan,M=P.main,b=P.box,S=p.S,MW=t.MW,mo=p.moat,L=t.CastlePlan.land(z);
   info(name+': rise '+Math.round(L.rise)+', box '+(b.x1-b.x0+1)+' x '+(b.y1-b.y0+1)+', lists '+P.lists+', gate '+P.at+', main gate '+P.mgate);
   // ---- the plan: on a rise; its lists, its main line past them; its gates out of line
   ok(L.rise>=K.land.rise[0]&&K.fort.G.folk.includes(cul),'it stands on a rise ('+Math.round(L.rise)+', '+K.land.rise[0]+' at least), a fort of a hillfort\'s folk');
   ok(P.lists>=K.fort.G.lists[0]&&P.lists<=K.fort.G.lists[1]&&M.x0===b.x0+P.lists+1&&M.y1===b.y1-P.lists-1&&!P.ward,'its lists '+P.lists+' tiles across, its palisade past them all round, its keep in no ward of its own');
   {const f=P.f,ns=!(f&1),[gx,gy]=P.at,[mx,my,ms]=P.mgate,a=ms===f?Math.abs(ns?mx-gx:my-gy):Infinity;ok(a>=K.lines.turn,'its palisade\'s gate out of line with its bank\'s ('+(a===Infinity?'on the next side round':a+' tiles along')+')')}
   ok(t.CastlePlan.extra(z)===1&&t.CastlePlan.siegeDays(z)===Math.ceil((2+t.wallOf(z))*K.lines.days),'a lord\'s siege of it takes '+t.CastlePlan.siegeDays(z)+' days, a line beyond its main one');
   // ---- its lines: the palisade a whole circuit, the bank its curtain
   {const [I]=p.lines;let n=0;for(let i=0;i<S*S;i++)if(I&&I.full[i])n++;const per=I?2*(I.rim.x1-I.rim.x0)+2*(I.rim.y1-I.rim.y0):0;
    ok(p.lines.length===1&&I.main&&!I.ends.length&&n===per-2&&I.gates.length===1,'its palisade is its one line within, a whole circuit open only at its gate ('+n+' of '+per+' half tiles)')}
   {const rows=p.pieces.map(q=>[q.k,p.def.type(q)]),w=rows.filter(r=>r[0]==='wall'),tw=rows.filter(r=>r[0]==='tower'),R0=p.def.wallRow({k:'wall'}),I0=p.lines[0].def.wallRow({k:'wall'});
    ok(p.def.kit===t.DEFENCES.kits.bank&&w.length&&w.every(r=>r[1]==='bank')&&tw.length&&tw.every(r=>r[1]==='stake'),'its curtain an earth bank: '+w.length+' stretches of bank, '+tw.length+' stake platforms');
    ok(R0.mat==='soil'&&R0.top==='moss'&&R0.crownMat===(cul==='sylvan'?'leaf':'log')&&R0.z<I0.z,'its bank earth, its walk turf, crowned with '+(cul==='sylvan'?'a hedge':'stakes')+' ('+R0.crownMat+'), lower than its palisade ('+R0.z+' px, '+I0.z+')')}
   // ---- in the desert its turf dried: a bank's moss and the outline shaded from it in the dry turf's tones, not green
   {const N=3,D=new Uint8ClampedArray(N*N*4).fill(255),I={fi:new Int32Array(N*N).fill(-1),F:[{mat:'moss',cls:'top'}],b:new Uint8Array(N*N),z:new Uint8Array(N*N)},green=o=>D[o+1]>D[o]+4&&D[o+1]>D[o+2]+30;
    I.fi[4]=0;D.set([122,148,66,255],16);D.set([86,112,54,255],12);t.DefenceArt.dress(D,I,N,'desert');
    ok(!green(16)&&!green(12)&&t.WALL_DRESS.desert.turf,'in the desert a bank\'s turf is dried, and its outline with it (no green: '+[...D.slice(12,15)]+', '+[...D.slice(16,19)]+')')}
   // ---- its ditch: dry, a tile out of its bank, a bridge at each gate; shut on the map, earth to its painter
   const D=mo?mo.water:[],line=new Set(p.shut.concat(p.open)),by=v=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(line.has(v+i+j*MW))return true;return false};
   ok(!!mo&&mo.dry&&mo.width===t.TOWN_WALL.ditch.width&&!mo.fill.length&&D.length>40&&D.every(v=>p.side(v)>0&&by(v)),'a dry ditch round it, a tile out of its bank ('+D.length+' tiles)');
   {const ways=mo?mo.ways:[];ok(ways.length>=1&&ways.every(q=>q.k===mo.width)&&p.gates.every(g=>ways.some(q=>{const v=q.w;return v%MW>=p.ox+(g.x>>1)-1&&v%MW<=p.ox+(g.x+g.w>>1)+1&&(v-v%MW)/MW>=p.oy+(g.y>>1)-1&&(v-v%MW)/MW<=p.oy+(g.y+g.h>>1)+1})),'a bridge across it before each of its gates ('+ways.length+' of '+p.gates.length+')')}
   {const sh=new Set(t.TownWall.of(z).shut),at=t.TownWall.moats().at;ok(D.every(v=>sh.has(v))&&mo.bridge.every(v=>!sh.has(v))&&D.every(v=>at[v]!==1),'on the map its ditch is shut but at its bridges, and no water to the painter')}
   {const q=t.MoatArt.ditch(p),A=new Set(D.concat(mo.bridge,mo.span)),run=v=>A.has(v-MW)&&A.has(v+MW)||A.has(v-1)&&A.has(v+1),at=new Set(q.map(o=>o.px+','+o.py)),
     R=[...A].filter(run),miss=R.filter(v=>{const [hx,hy]=p.spot(v);return!at.has(hx*t.TILE+','+hy*t.TILE)}),
     cut=q.filter(o=>{const d=o.img.getContext('2d').getImageData(0,0,o.img.width,o.img.height).data;for(let i=3;i<d.length;i+=4)if(!d[i])return true;return false}).length;
    ok(q.every(o=>o.part==='ditch')&&!miss.length&&(!(p.diags||[]).length||cut>=4),'its earth drawn a piece a tile, whole on its runs ('+R.length+'), '+cut+' cut aslant at its '+(p.diags||[]).length+' cut corners (not in steps)')}
   // ---- its court's light: within its walls the land's light damped (a hillfort's court on its rise smeared with dark bands)
   {const C=t.TownWall.courts();let n=0,a=0;for(let y=M.y0+1;y<M.y1;y++)for(let x=M.x0+1;x<M.x1;x++){a++;n+=C[y*MW+x]}
    ok(a>0&&n===a&&D.every(v=>!C[v])&&t.TILE_ATLAS.light.court<1,'its court within its walls, the land\'s light a '+t.TILE_ATLAS.light.court+' share there ('+n+' of '+a+' tiles within its palisade; none of its ditch)')}
   // ---- the walked town: its ditch no way, its bridges one; its keep reached from its gate
   {const TL=t.TILE,walk=o=>{G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.P.x=o.x;t.P.y=o.y;t.enterTown(o);t.enterScene(o);t.sceneCv(G.scene);return G.scene};
    const Sc=walk(z),Ly=Sc.lay,W=Sc.W,ds=new Set(D),bs=new Set(mo.bridge),bad=[];let nd=0,nb=0;
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=Ly.world(x,y),k=Ly.tiles[y*W+x];if(ds.has(v)){nd++;if(k!==t.S_SOLID)bad.push('ditch '+x+','+y)}else if(bs.has(v)){nb++;if(k!==t.S_PIER)bad.push('bridge '+x+','+y)}}
    const sx=Math.floor(Sc.start.x/TL),sy=Math.floor((Sc.start.y-1)/TL),kp=Ly.keep;if(kp&&!t.scenePath(Sc,sx,sy,kp.door[0],kp.door[1]))bad.push('its keep not reached');
    ok(!bad.length&&nd>0,'in the walked town its ditch is no way ('+nd+' tiles), its bridges one ('+nb+'), its keep reached from its gate'+(bad.length?': '+bad.slice(0,4).join('; '):''));
    t.exitScene();G.mode='world';G.modal=false;t.hidePanel()}
   // ---- the fight: its ditch crossed as a marsh is, no water; its palisade the line behind its bank
   if(cul!=='sylvan')continue;
   {const g0=p.gates[0],[ax,ay]=p.px(g0.x+g0.w/2,g0.y+g0.h/2),[ox,oy]=t.WG_OUT[g0.side],Pp=t.P;{const r=t.partyRoster(Pp);r.add('hum_foot',10);r.add('archer',4)}t.Router.holdings();
    delete z.scar;z.gar=30;t.Timed.of(Pp,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(ax+ox*56,ay+oy*56);Pp.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');Kit.engage();
    const w=B()&&B().works,ks=[];if(w)for(const v of D){const [hx,hy]=p.spot(v);w.cells(hx,hy,c=>ks.push(w.T.kind[c]))}
    const marsh=ks.filter(k=>k===t.TKIND.marsh).length,dry=w&&D.every(v=>{const [hx,hy]=p.spot(v);return !w.wet(hx,hy)});
    ok(!!w&&ks.length&&marsh>=ks.length*.8&&!ks.includes(t.TKIND.ford)&&dry,'in the assault its ditch is crossed as a marsh is ('+marsh+' of '+ks.length+' cells), never water');
    ok(!!w&&w.lined()&&w.rows[0].length===1&&w.rows[0][0].I.main&&!w.rows.slice(1).some(r=>r.length),'in the fight its palisade the one line behind its bank, held as a concentric castle\'s main line (no keep\'s ward behind it)')}
  }
 }finally{[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,t.WALL_GARRISON.on]=keep}
});
