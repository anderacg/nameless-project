'use strict';
// A village's mill on the map (the owner, 2026-12-26: "Ok" to "place windmills and watermills in the world (windmills at farm
// villages, watermills at river villages), and fix the watermill's wheel so it hangs on the mill's wall"; their models stood in no
// holding, a watermill's wheel before its corner with its axle past the wall): world/lots.js MILL_LOT, Layout#mill and millBank;
// engine/buildmodels.js millWheel (side). tests/rotors3d.js measures the wheel and the sails themselves.
Kit.suite(({ok,info})=>{const t=T,TL=t.TILE,M=t.MILL_LOT,id=z=>z,flat=t.Round3D.flat,CULT=['vale','league','karn','ashgor','sylvan'];Kit.begin('soldier',1);Kit.clear();Kit.world();
  if(!window.THREE){const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)}
  const in3D=fn=>{const on=t.WORLD3D.on,st=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='ready';try{return fn()}finally{t.WORLD3D.on=on;t.World3D.state=st}};
  const of=h=>(h.lots||[]).filter(l=>l.k==='mill'),rural=t.TOWNS.filter(h=>h.T.rural&&t.bldLv(h,'farm')),mills=t.TOWNS.flatMap(h=>of(h).map(l=>[h,l])),
    water=mills.filter(([,l])=>l.type===M.water.type),wind=mills.filter(([,l])=>l.type===M.wind.type),tiles=l=>{const o=[];for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++)o.push([l.x+i,l.y+j]);return o};
  // ---- who has one
  {const two=t.TOWNS.filter(h=>of(h).length>1).map(h=>h.name),town=t.TOWNS.filter(h=>!h.T.rural&&of(h).length).map(h=>h.name),none=rural.filter(h=>!of(h).length).map(h=>h.name);
   ok(!two.length&&!town.length&&water.length+wind.length===mills.length,'a mill is a rural holding\'s, one each, a windmill or a watermill'+(two.length?': two at '+two:'')+(town.length?': one at '+town:''));
   ok(rural.length>0&&none.length<=rural.length/4,mills.length+' of '+rural.length+' farming villages and hamlets have their mill'+(none.length?' (no room at '+none+')':''));
   ok(water.length>0&&wind.length>0,'this world has both: '+water.length+' watermills, '+wind.length+' windmills')}
  // ---- where it stands: its own dry tiles, off every brook; a watermill's wheel side all water, near its centre; a windmill on
  //      open ground out by its farm (or past its houses)
  {const bad=[];
   for(const [h,l] of mills){const tag=h.name+'\'s '+l.type;
     for(const [x,y] of tiles(l)){const k=t.tAt(x,y);if(t.lotOf(x,y)!==l)bad.push(tag+': tile '+x+','+y+' is not its own');if(k===t.T_WATER||k===t.T_FORD||k===t.T_ROAD||k===t.T_MOUNT)bad.push(tag+': stands on '+k+' at '+x+','+y)}
     for(let j=-t.LOT_BROOK;j<l.n+t.LOT_BROOK;j++)for(let i=-t.LOT_BROOK;i<l.n+t.LOT_BROOK;i++)if(t.brookAt(l.x+i,l.y+j)){bad.push(tag+': a brook by it');i=j=99}
     if(l.n!==t.lotSize(l.type)||l.st!=='built')bad.push(tag+': '+l.n+' tiles, '+l.st)}
   for(const [h,l] of water){const [dx,dy]=M.wheel[l.yaw]||[0,0],[cx,cy]=t.centreMid(h),d=Math.hypot(l.x+l.n/2-.5-cx,l.y+l.n/2-.5-cy);
     for(let i=0;i<l.n;i++){const x=dx?l.x+(dx>0?l.n:-1):l.x+i,y=dy?l.y+(dy>0?l.n:-1):l.y+i;if(t.tAt(x,y)!==t.T_WATER)bad.push(h.name+'\'s watermill: no water by its wheel at '+x+','+y)}
     if(d<M.water.r[0]||d>M.water.r[1])bad.push(h.name+'\'s watermill: '+d.toFixed(1)+' tiles from its centre')}
   for(const [h,l] of wind){const f=t.lotAt(h,'farm'),[cx,cy]=t.centreMid(h),mx=l.x+l.n/2-.5,my=l.y+l.n/2-.5,df=f?Math.hypot(mx-(f.x+f.n/2-.5),my-(f.y+f.n/2-.5)):99,dc=Math.hypot(mx-cx,my-cy),R=M.wind.r;
     if(!(df>=R[0]&&df<=R[1])&&!(dc>=h.T.ring&&dc<=h.T.ring+R[1]))bad.push(h.name+'\'s windmill: '+df.toFixed(1)+' tiles from its farm, '+dc.toFixed(1)+' from its centre');
     if(tiles(l).some(([x,y])=>t.tAt(x,y)===t.T_FOREST))bad.push(h.name+'\'s windmill: in the woods')}
   ok(!bad.length,'each mill on dry ground its own, off the brooks and the roads; a watermill\'s wheel side all water, within '+M.water.r[1]+' tiles of its centre; a windmill on open ground by its farm'+(bad.length?': '+bad.slice(0,6).join('; '):''))}
  // ---- what it is not: nobody's house, no trade's building, not within the walls' reckoning; a new world lays the same
  {const bad=[];
   for(const [h,l] of mills){if(Object.values(t.HoldSpots.assign(h)).includes(l))bad.push(h.name+': a trade keeps its mill');if(t.MapPlan.inner(l)||t.lotBuilt(l))bad.push(h.name+': its mill counts as a house');if(t.ESTATES[l.k])bad.push(h.name+': an estate')}
   const was=mills.map(([h,l])=>[h.name,l.type,l.x,l.y,l.yaw,l.seed].join());Kit.begin('soldier',1);Kit.clear();Kit.world();
   const now=t.TOWNS.flatMap(h=>of(h).map(l=>[h.name,l.type,l.x,l.y,l.yaw,l.seed].join()));
   ok(!bad.length,'a mill houses nobody, holds no trade and is no estate'+(bad.length?': '+bad.slice(0,4).join('; '):''));
   ok(was.join('|')===now.join('|'),'the same world begun again lays the same mills')}
  // ---- reached and blocked as any building: a footing in both views, a door on land to stand at
  {const bad=[],L=t.TOWNS.flatMap(h=>of(h).map(l=>[h,l]));
   for(const v of [2,3])(v===3?in3D:f=>f())(()=>{for(const [h,l] of L){const F=t.lotFooting(h,l),d=t.LotDoors.at(h,l),tag=h.name+'\'s '+l.type+' ('+v+'D)';
     if(!F.length||F.some(r=>!(r.w>0&&r.h>0)))bad.push(tag+': no footing');
     if(!d)bad.push(tag+': no door');else{const k=t.tAt(Math.floor(d.x/TL),Math.floor(d.y/TL));if(k===t.T_WATER||F.some(r=>d.x>r.x&&d.x<r.x+r.w&&d.y>r.y&&d.y<r.y+r.h))bad.push(tag+': its door stands '+(k===t.T_WATER?'in the water':'in its footing'))}
     if(!t.marchFootings(l.x*TL,l.y*TL,(l.x+l.n)*TL,(l.y+l.n)*TL).length)bad.push(tag+': not in the march\'s list')}});
   ok(!bad.length,L.length+' mills in both views: each blocks by its model\'s footing and is entered at a door on land'+(bad.length?': '+bad.slice(0,6).join('; '):''))}
  // ---- the wheel on its wall: every people's watermill, every look, turned each way: its wheel stands side on to a wall of the
  //      mill, the wall behind its hub, its axle's shaft (ROTORS3D.wheel.shaft) reaching it; out the way MILL_LOT.wheel says
  {const bad=[],K=t.ROTORS3D.wheel;let n=0;
   for(const culture of CULT)for(const seed of [1,2,3,4])for(const yaw of [0,2,4,6]){const m=t.PX.buildingModel({type:'watermill',culture,seed,env:'grass',yaw}),F=m.px.F,R=t.Rotor3D.parts(m,F,id)[0],tag=culture+' '+seed+' yaw '+yaw;n++;
     if(!R||R.kind!=='wheel'){bad.push(tag+': no wheel');continue}
     const G=F.filter(f=>f.ghost&&f.sm&&f.sm.k==='rotor'),b=t.Round3D.box(G),half=Math.min(b.a,b.b),hub=flat(R.hub),[ax,ay]=R.axle,w=M.wheel[yaw];
     if(Math.hypot(ax-w[0],ay-w[1])>.01)bad.push(tag+': its wheel looks '+[ax,ay].map(v=>v.toFixed(1))+', not '+w);
     // (the walls square to its axle that pass behind its hub: how far back each stands, the nearest of them)
     const d=Math.min(...F.filter(f=>!f.ghost&&!f.sm&&f.cls==='wall'&&f.P&&f.P.length>2).map(f=>f.P.map(flat).map(p=>[(hub[0]-p[0])*ax+(hub[1]-p[1])*ay,(p[0]-hub[0])*ay-(p[1]-hub[1])*ax]))
       .filter(P=>P.every(p=>Math.abs(p[0]-P[0][0])<.1)&&P[0][0]>=half-.01&&Math.min(...P.map(p=>p[1]))<0&&Math.max(...P.map(p=>p[1]))>0).map(P=>P[0][0]));
     if(!(d-half<=K.shaft+.01))bad.push(tag+': '+(d<1e9?'its wheel '+(d-half).toFixed(1)+' px off the wall, its shaft '+K.shaft:'no wall behind its hub'));
     if(Math.abs(hub[0]*ax+hub[1]*ay)<m.cell/2-5)bad.push(tag+': its wheel '+(m.cell/2-Math.abs(hub[0]*ax+hub[1]*ay)).toFixed(1)+' px in from its cell\'s edge')}
   ok(!bad.length,n+' watermills: the wheel hangs on a wall of the mill, its axle into it, at its cell\'s edge on the side its lot turns to the water'+(bad.length?': '+bad.slice(0,6).join('; '):''))}
  // ---- a wheel drawn into the model (PX.ROTORS off) stands the same way (a seed no model above was made with: models are kept)
  {const on=t.PX.ROTORS.on;let thin=null;t.PX.ROTORS.on=false;try{const m=t.PX.buildingModel({type:'watermill',culture:'vale',seed:11,env:'grass',yaw:0}),F=m.px.F.filter(f=>f.sm&&f.sm.k==='wheel'&&f.P&&f.P.length>2).flatMap(f=>f.P.map(flat));
     if(F.length){const xs=F.map(p=>p[0]),ys=F.map(p=>p[1]);thin=[Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]}}finally{t.PX.ROTORS.on=on}
   ok(thin&&thin[0]<thin[1],'with the rotors off the wheel is built into the model side on too ('+(thin?thin.map(v=>v.toFixed(0)).join(' by '):'no wheel')+' px)')}
});
