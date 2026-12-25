'use strict';

// Every crop a model in the 3D view (the owner, 2026-12-24: "Fix the field models"; gfx/crops3d.js).
Kit.suite(({ok,info})=>{
  const t=T,PX=t.PX;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.world();
  const V={scene:new THREE.Scene(),veiled:m=>m,tex:()=>null},crops=new t.Crops3D(V),C=t.CROPS3D,kinds=Object.keys(PX.CROP_PLANTS);
  const plotOf=(kind,stage,o={})=>{
    const variant=o.variant??1,{roots}=PX.worldCrop(kind,'grass',variant,{fine:2,stage,soilOnly:true});
    return {kind,variant,stage,roots,mask:o.mask||new Uint8Array(1024).fill(1),tx:40,ty:40,fine:2,snow:o.snow||0,clim:'grass'}
  };
  const names=bed=>[...new Set(bed.map(b=>b[0].split(':')[0]))];
  ok(kinds.every(k=>C[k])&&!crops.plot({kind:'orchard'}),'each of the '+kinds.length+' crops is in the table; an orchard keeps its trees');
  const bad=[],heavy=[];let most=0;
  for(const kind of kinds)for(const stage of new Set(Object.values(t.FARM.grow[kind])))for(const variant of [0,1,2,3]){
    const p=plotOf(kind,stage,{variant}),bed=crops.bed(p),plants=bed.filter(b=>b[0]!=='furrow');
    if(!bed.length||!bed.flat().every(v=>typeof v==='string'||Number.isFinite(v)))bad.push(kind+' '+stage+' not finite');
    if((stage==='bare'&&kind!=='vines')!==!plants.length)bad.push(kind+' '+stage+' '+plants.length+' plants');
    if(bed.some(([,x,y,z])=>x<640||x>656||z<640||z>656))bad.push(kind+' '+stage+' off its plot');
    const n=bed.reduce((a,b)=>a+t.Crops3D.prototype.build.call({},b[0]).geo.index.count/3,0);most=Math.max(most,n);if(n>3200)heavy.push(kind+' '+stage+' '+n)
  }
  ok(!bad.length,'every crop stands in every season, on its own plot; bare fields are ploughed earth'+(bad.length?': '+bad.slice(0,6).join('; '):''));
  ok(!heavy.length,'no plot over 3200 triangles (most '+most+')'+(heavy.length?': '+heavy.join('; '):''));
  const grain=crops.bed(plotOf('wheat','ripe')),half=new Uint8Array(1024).fill(1);for(let i=0;i<1024;i++)if(i%32<16)half[i]=0;
  ok(grain.length>40&&crops.bed(plotOf('wheat','ripe',{mask:half})).every(b=>b[1]>=648)&&grain.every(b=>b[6]>5),'ripe wheat fills its plot, waist high, and keeps to the field\'s own edge');
  ok(['cabbage','leek','carrot'].every(k=>names(crops.bed(plotOf('veg','full'))).includes(k))&&names(crops.bed(plotOf('vines','fruit'))).includes('grapes')&&names(crops.bed(plotOf('vines','bare'))).includes('cane'),'vegetables stand a row of a kind; the vines bear grapes and stand bare in winter');
  ok(JSON.stringify(crops.bed(plotOf('wheat','ripe')))===JSON.stringify(grain),'a plot is planted the same each time');
  // ---- its buffers are filled again only when other plots show
  const a=plotOf('wheat','ripe'),b=plotOf('vines','fruit');
  const pass=(...P)=>{crops.begin();for(const p of P)crops.plot(p);crops.end();return [...crops.groups.values()].reduce((n,g)=>n+(g.mesh.visible?g.mesh.count:0),0)};
  const n1=pass(a,b),ver=()=>[...crops.groups.values()].map(g=>g.mesh.instanceMatrix.version).join(),v1=ver(),n2=pass(a,b),v2=ver(),n3=pass(a),v3=ver();
  ok(n1===a.beds3.length+b.beds3.length&&n2===n1&&v1===v2&&n3===a.beds3.length&&v3!==v2&&pass()===0,'its buffers are sent again only when other plots show');
  const flex=key=>[...crops.build(key).geo.attributes.flex.array];
  ok(flex('ears:wheat').some(v=>v>0)&&flex('cut:wheat').every(v=>v===0)&&flex('furrow').every(v=>v===0),'ripe grain sways; cut stalks and earth stay still');
  // ---- sheaves stand once the grain is cut
  {
    const town=t.TOWNS.find(q=>t.bldLv(q,'farm')>0),kd=t.fieldCrop,se=t.FARM.season,n=season=>{
      let c=0;t.FARM.season=season;
      for(let i=0;i<24;i++){const ups=[];t.farmPlot(town,30+i,30,'grass',0,(x,y)=>Math.min(x,y,15-x,15-y),()=>{},2,()=>{},ups);c+=ups.length}
      return c
    };
    try{window.fieldCrop=()=>'wheat';const su=n('summer'),au=n('autumn');ok(!su&&au>4,'no sheaf among standing wheat ('+su+'), sheaves on the stubble ('+au+')')}finally{window.fieldCrop=kd;t.FARM.season=se}
  }
  // ---- the gardens by the houses: their plants models, none left on the 3D view's flat part
  {
    let gardens=0,plants=0;const miss=[],kindsOf=new Set();
    for(const town of t.TOWNS)for(const d of t.lotDress(town)){
      if(d.kind!=='garden')continue;
      const L=d.cv.plants||[];if(L.length)gardens++;plants+=L.length;
      for(const [key,x,y] of L){kindsOf.add(key.split(':')[0]);if(x<-1||y<-1||x>d.w+1||y>d.h+1)miss.push(town.name+' '+key+' '+x+','+y)}
    }
    ok(gardens>10&&!miss.length&&[...kindsOf].every(k=>typeof t.CropModel3D.prototype[k]==='function'),gardens+' gardens, '+plants+' plants, each a model on its own plot'+(miss.length?': '+miss.slice(0,5).join('; '):''));
  }
  // ---- some human gardens have a clipped hedge for their fence (the owner, 2026-12-24: "Yes add it"), none in the desert
  {
    const all=t.TOWNS.flatMap(q=>t.lotDress(q).filter(d=>d.kind==='garden').map(d=>[t.holdingCulture(q),d])),of=c=>all.filter(([k])=>c===['vale','league'].includes(k)).map(([,d])=>d);
    const men=of(true),hedged=men.filter(d=>d.cv.hedge),dry=men.filter(d=>d.dry),rest=of(false);
    ok(hedged.length&&hedged.length<men.length-dry.length&&!dry.some(d=>d.cv.hedge)&&!rest.some(d=>d.cv.hedge),hedged.length+' of '+men.length+' human gardens in a hedge, none of '+dry.length+' in the desert, none of another people\'s');
    ok(men.every(d=>!d.cv.hedge!==!d.cv.fence)&&hedged.every(d=>d.cv.plants.some(p=>p[0]==='hedge')),'a hedge or a fence round each, never both; the hedge a model');
    const row=(y,x)=>t.dressPic({kind:'garden',w:2,h:1,dry:x},(a,b)=>a===7?y:.5,0);
    ok(row(0).hedge&&!row(0,true).hedge&&!row(.9).hedge,'by its chance, but not where it is dry');
    const d=hedged[0],q=d.cv.hedge,was=[t.WORLD3D.on,t.World3D.state];
    try{
      t.WORLD3D.on=true;t.World3D.state='ready';const F=t.dressFooting(d),hit=(x,y)=>F.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h),mx=d.x+(q[0]+q[2])/2,my=d.y+(q[1]+q[3])/2;
      ok(hit(mx,d.y+q[1])&&hit(d.x+q[0],my)&&hit(d.x+q[2],my)&&!hit(mx,d.y+q[3]),'it stands in the way at its back and sides, open to the front')
    }finally{[t.WORLD3D.on,t.World3D.state]=was}
  }
  ok(!ERR.length,'no runtime errors')
});
