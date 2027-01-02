'use strict';
// Trees, buildings and your hero beside a man in the 3D view, and a building's sides (the owner, 2026-12-23: "recheck trees and
// building portion comparing to units", "Why hero seems to smaller than most of units?", "Check building material textures and
// shading"): WORLD3D.tall, tallOf, sideFace (gfx/buildings3d.js), WORLD3D.hero, PX.faceTexel's one tone on every side.
Kit.suite(({ok,info})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const K=t.WORLD3D.tall,man=16.4*t.WORLD_BATTLE.sprite/t.WORLD_BATTLE.scale,view={scene:new THREE.Scene(),tex:()=>null,veiled:m=>m};
  // ---- heights: one rising line, so what met still meets
  {let up=true;for(let z=0;z<60;z+=.25)if(!(t.tallOf(z+.25)>t.tallOf(z)))up=false;
   ok(up&&t.tallOf(0)===0&&t.tallOf(-2)===-2&&Math.abs(t.tallOf(K.floor)-K.floor*K.low)<1e-9,'a building\'s heights rise in one unbroken line from its foot, what is under the ground left there')}
  // ---- every people's houses: a door over a man's head, the ground they stand on the same
  const doors=[],same=[],box=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox};
  for(const culture of ['vale','karn','sylvan','ashgor','league'])for(const type of ['cottage','townhouse']){
    const m=t.PX.buildingModel({culture,type,seed:3,env:'grass',detail:2}),q=.5,n=m.cell*q;
    for(const f of m.px.F)for(const d of f.dec||[])if(/door/i.test(d.kind)){const top=t.tallOf((d.v0+d.h)*q);if(top<man)doors.push(culture+' '+type+' '+top.toFixed(1))}
    const a=box(t.modelMesh(view,m,0,0,n)),b=box(t.modelMesh(view,m,0,0,n,undefined,t.Fort3D,t.tallOf));
    if([a.min.x-b.min.x,a.max.x-b.max.x,a.min.z-b.min.z,a.max.z-b.max.z].some(d=>Math.abs(d)>.31)||Math.abs(b.max.y-t.tallOf(a.max.y*t.trueHeight(m)))>.02+(K.high*t.trueHeight(m)-1)*(t.BUILD3D.ridge.w+t.BUILD3D.ridge.up))same.push(culture+' '+type)// (its ridge's cap stands its true size on the raised roof, and a wall raised enough for one gets a trim board, .3 px out: gfx/build3d.js)
  }
  info('a man '+man.toFixed(1)+' map px');
  ok(!doors.length,'every house door stands over a man\'s head: '+(doors.join()||'five peoples'));
  // ---- every building and cluster of every people: its doors and arches over his head, and any roof on posts (a stall's awning, a shade
  //      before a door, a well's roof) over your hero's (gfx/headroom3d.js), its posts still reaching it
  {const low=new Set(),short=new Set(),q=.5,part=(F,re)=>F.filter(f=>re.test(String(f.part)));let n=0,k=0;
   for(const culture of ['vale','karn','sylvan','ashgor','league'])for(const env of ['grass','desert'])for(const type of [...t.PX.BUILDING_TYPES,...t.PX.CLUSTER_MODELS])for(const seed of [3,4]){
     const spec={culture,seed,env,detail:2},m=t.PX.CLUSTER_MODELS.includes(type)?t.PX.clusterModel({...spec,kind:type}):t.PX.buildingModel({...spec,type}),hi=t.trueHeight(m),F=m.px.F.filter(f=>f.P&&!f.ghost).map(f=>hi>1?t.taller(f,hi):f),name=culture+' '+env+' '+type;
     for(const f of F)for(const d of f.dec||[])if(/^(Door|Arch|Gate)/.test(d.kind)){n++;const h=t.tallOf((d.v0+d.h)*q);if(h<man)low.add(name+' '+d.kind+' '+h.toFixed(1))}
     const up=t.Headroom3D.faces(F,q,z=>t.tallOf(z*q)/q);if(up===F)continue;
     const moved=new Set(up.filter((f,i)=>f!==F[i]).map(f=>f.part));k+=moved.size;
     for(const p of moved){const a=t.Headroom3D.box(up.filter(f=>f.part===p)),b=t.Headroom3D.box(F.filter(f=>f.part===p));if(b.z0<1?a.z0!==b.z0||!(a.z1>b.z1):!(t.tallOf(a.z0*q)>man))short.add(name+' '+p)}
     if(type==='stall'&&![...moved].some(p=>/aw/.test(p))||type==='well'&&![...moved].some(p=>/wr/.test(p)))short.add(name+' not raised')}
   ok(n>200&&!low.size,'every door and arch of every building stands over a man\'s head: '+([...low].slice(0,8).join('; ')||n));
   ok(k>40&&!short.size,'every awning and well\'s roof hangs over it, on posts from the ground: '+([...short].slice(0,8).join('; ')||k+' parts raised'))}
  // ---- the barracks and the stable, models of their own: the leaves of their doors over his head too, under their eaves (the owner,
  //      2026-12-27: "Make sure structure building is in correct proportion")
  {const low=[],top=(C,name,tier)=>{const S=Object.assign(Object.create(C.prototype),{tier}),oak=[];S.box=(x0,x1,y0,y1,z0,z1,mat)=>{if(mat==='oak'&&x1-x0>1.5)oak.push(z1)};S.out=[];S.face=(P,mat)=>{S.out.push({});if(mat==='oak')oak.push(Math.max(...P.map(p=>p[2])))};S.beam=S.solid=S.window=()=>{};S[name](11);const h=Math.max(...oak);if(!(h>man))low.push(C.name+' '+h);return h};
   const b=top(t.Barracks3D,'door',0),r=top(t.Stable3D,'rear',0);ok(!low.length,'a barracks\' door ('+b+') and a stable\'s back door ('+r+') stand over a man\'s head: '+(low.join()||'both'))}
  ok(!same.length,'raised, a house keeps its ground: '+(same.join()||'ten houses'));
  // ---- its sides: windows and doors their own size, stones too, whichever way a wall runs
  {const m=t.PX.buildingModel({culture:'vale',type:'townhouse',seed:3,env:'grass',detail:2}),D=t.PX.MODEL_CAMERA.depth,F=m.px.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
   const side=F.filter(f=>f.cls==='wall'&&Math.abs(f.eu[1])>.9&&!f.round),front=F.filter(f=>f.cls==='wall'&&Math.abs(f.eu[0])>.9);
   ok(side.length&&front.length&&front.every(f=>t.sideFace(f)===f),'a front is laid as its picture has it');
   ok(side.every(f=>{const g=t.sideFace(f);return g!==f&&Math.abs(g.fw*D-f.fw)<1e-6&&Math.abs(g.su*D-f.su)<1e-9}),'a side wall has a texel each px of its true length');
   let bad=0,n=0;for(const f of side){const g=t.sideFace(f);(f.dec||[]).forEach((d,i)=>{n++;const e=g.dec[i];if(e.w!==d.w||Math.abs((e.u0+e.w/2)/g.fw-(d.u0+d.w/2)/f.fw)>1/g.fw)bad++})}
   ok(n>0&&!bad&&side.every(f=>!(f.dec||[]).some(d=>d===t.sideFace(f).dec[0])),'its windows keep their size, and their places along it: '+n)}
  // ---- its material the same tone on every side: the sun lights it, not the picture's
  {const light={};for(const culture of ['vale','karn','sylvan','ashgor','league'])for(let seed=1;seed<5;seed++){const m=t.PX.buildingModel({culture,type:'cottage',seed,env:'grass',detail:2});
     for(const f of m.px.F){if(f.ghost||!f.P||f.cls!=='wall'||f.sh||f.gable||f.round||!f.tn)continue;const e=f.tn[0];if(Math.abs(e)<.7)continue;let s=0,k=0;
       for(let u=1;u<9;u++)for(let v=1;v<7;v++){const c=t.PX.faceTexel(m,f,u+.5,v+.5);if(c[3]===254)continue;s+=.3*c[0]+.59*c[1]+.11*c[2];k++}
       if(k){const a=light[culture]||(light[culture]={e:[0,0],w:[0,0]}),b=e>0?a.e:a.w;b[0]+=s/k;b[1]++}}}
   const bad=[],all=Object.entries(light);for(const [c,{e,w}] of all){const r=(e[0]/e[1])/(w[0]/w[1]);info(c+': an east wall '+r.toFixed(2)+' of a west one');if(!(r>.8&&r<1.25))bad.push(c)}
   ok(all.length===5&&!bad.length,'east and west walls are painted alike: '+(bad.join()||'five peoples'))}
  // ---- a forge's fire burns in its model's own hearth (the owner, 2026-12-23: "can you actually fix blacksmith forge or fire not like
  //      a flat picture"): a hollow in its wall with a bed of embers, inside the building's own ground, room for a flame over it; the fire
  //      laid there is coals and a flame, not a card of the painted one
  {let n=0;const bad=[],q=.5,D=.5,id=z=>z;for(const town of t.TOWNS)for(const l of town.lots||[]){if(!/smithy|forge/.test(l.type)||l.st!=='built')continue;const m=t.lotModel(town,l,2),
       laid=t.Build3D.faces(m,t.Yard3D.faces(m,m.px.F,id),id),at=([X,gs,zz])=>[X*q,zz*q,gs*q/D],H=t.Build3D.hearthsOf(laid,at),A=laid.flatMap(f=>f.P.map(p=>at(p))),ext=k=>[Math.min(...A.map(p=>p[k])),Math.max(...A.map(p=>p[k]))],[x0,x1]=ext(0),[z0,z1]=ext(2);
     n++;const h=H.find(h=>isFinite(h.room));// (a brazier's and a fire pit's stand under the sky: no roof over them)
     if(!h||!(h.w>0&&h.d>0)||h.x<x0||h.x>x1||h.z<z0||h.z>z1||h.y<=.2||!(h.room>.5))bad.push(town.name+' '+l.type+' '+JSON.stringify(h||H))}
   ok(n>0&&!bad.length,'a forge\'s hearth is a hollow with a bed of embers and room for its flame: '+(bad.slice(0,3).join('; ')||n+' smithies'))}
  {const src=String(t.Hearths.burn);ok(typeof t.Hearths.burn==='function'&&/hearth\(/.test(src)&&!t.Hearths.stand&&!t.HEARTHS.out&&t.HEARTHS.solid,'its fire in the 3D view: coals and a flame in each hearth of its model (no card stood before its wall)')}
  // ---- trees and the hero
  {const trees=new t.Trees3D(view.scene,{...view}),src=String(t.Trees3D.prototype.add);ok(!!trees&&/K\.tree/.test(src)&&K.tree*13>=2*man,'an oak of the usual height stands twice a man or more ('+(K.tree*13/man).toFixed(1)+')')}
  {const h=Object.create(t.Hero3D.prototype);h.rig={strides:[10,16]};
   ok(t.WORLD3D.hero>1&&t.WORLD3D.hero<=1.15&&Math.abs(h.stride(0)-10*t.WORLD3D.hero)<1e-9&&Math.abs(h.stride(1)-16*t.WORLD3D.hero)<1e-9,'your hero is a little larger than his men, and his stride with him')}
});
