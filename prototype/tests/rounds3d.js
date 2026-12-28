'use strict';
// Round and slanted parts in the 3D view (the owner, 2026-12-23: "Fix some building that has a weird blocky looking for circle or
// arch e.g. wheels, windmill"): Round3D (gfx/rounds3d.js) lays wheels, beams, barrel roofs and archways as themselves; and the start
// screen's windmill (gfx/menuart.js). And the things of a yard and a roof's ornaments (the owner, 2026-12-23: "Fix all of them"): Yard3D
// (gfx/yard3d.js) lays horns, curls, lanterns, anchors, anvils, skulls, log piles and barrels as themselves.
Kit.suite(({ok,info})=>{
  const t=T,id=z=>z,flat=t.Round3D.flat;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const laid=(build,h=id)=>{const Q=t.PX.model({cell:32,parts:build,seed:3,yaw:0,env:'grass'}),F=Q.px.F;return{m:Q,F,R:t.Round3D.faces(Q,F,h)}};
  // the parts, as the buildings' kit makes them
  const cut=(rows,z0,mat)=>{const sm={k:'wheel',mat},parts=[];rows.forEach((r,i)=>{const z=z0+rows.length-1-i;[...r].forEach((c,j)=>{if(c!=='.')parts.push({k:'box',name:'w'+i+'_'+j,u:[j-3.5,j-2.5],v:[0,1],z:[z,z+1],wall:mat,thin:true,fine:true,top:true,sm})})});return parts};
  const wheel=['..www..','.w.s.w.','w..s..w','wsssssw','w..s..w','.w.s.w.','..www..'];
  // ---- a wheel: its rim all one distance from its middle, on the ground, and no cube of the old one left
  for(const [mat,z0] of [['timber',0],['stone',0],['iron',9]]){
    const {R}=laid(cut(wheel,z0,mat)),P=R.flatMap(f=>f.P.map(flat)),zs=P.map(p=>p[2]),lo=Math.min(...zs),hi=Math.max(...zs),r=(hi-lo)/2,c=(hi+lo)/2,
      xs=P.map(p=>p[0]),x=(Math.min(...xs)+Math.max(...xs))/2,rim=P.filter(p=>Math.hypot(p[0]-x,p[2]-c)>r*.97),
      turns=new Set(rim.map(p=>Math.round(Math.atan2(p[2]-c,p[0]-x)*100)));
    ok(R.length&&!R.some(f=>f.sm)&&turns.size>=t.ROUNDS.rim&&Math.abs(lo-z0)<.05&&Math.abs((Math.max(...xs)-Math.min(...xs))/2-r)<.1,mat+' wheel: a true circle, '+turns.size+' corners round, standing where it stood ('+lo.toFixed(2)+')')
  }
  // ---- buildings with slanted timbers: straight ones, ends where the steps ended
  // (and the yard's things and the ornaments: every kind met on some building, none left as steps, none grown past its steps by more
  //  than a curl's tip or a wheel's foot (2.2 model px); a part the model left no room for, of no points, is passed on;
  //  the elves' needles and crystals (2026-12-24) are drawn taller than their steps on purpose: measured below;
  //  a living tree is laid before them, by gfx/crowns3d.js)
  {const seen={},bad=[],TALL=['needle','crystal'],kinds=['wheel','beam','horn','crossed','skull','pole','bone','needle','portal','crystal','anchor','anvil','logs','barrel','coal','finial','guy','lamp'];
   for(const culture of ['vale','karn','sylvan','ashgor','league'])for(const type of ['crane','minehead','smithy','forge','granary','stable','lumbershed','citadel','hidehall','elfhall','yurt','cart','woodpile','barrels','cottage'])for(const seed of [1,2,3]){
     let m;try{m=t.PX.buildingModel({culture,type,seed,env:'grass',detail:2})}catch(e){continue}
     const F=m.px.F.filter(f=>!(f.sm&&f.sm.k==='crown')),sm=new Set(F.filter(f=>f.sm&&f.P.length>2).map(f=>f.sm));if(!sm.size)continue;for(const s of sm)seen[s.k]=(seen[s.k]||0)+1;
     let R;try{R=t.Yard3D.faces(m,F,id)}catch(e){bad.push(culture+' '+type+' '+seed+' '+e.message);continue}
     if(R.some(f=>f.sm&&f.P.length>2))bad.push(culture+' '+type+' steps left');
     const S=t.Yard3D.faces(m,F.filter(f=>!TALL.includes(f.sm&&f.sm.k)),id),ext=(L,k)=>{const v=L.flatMap(f=>f.P.map(p=>p[k]));return[Math.min(...v),Math.max(...v)]};
     for(const k of [0,1,2]){const a=ext(F.filter(f=>!TALL.includes(f.sm&&f.sm.k)),k),b=ext(S,k);if(Math.abs(a[0]-b[0])>2.2||Math.abs(a[1]-b[1])>2.2)bad.push(culture+' '+type+' '+k+' '+[a,b].flat().map(v=>v.toFixed(1)))}
     if(R.some(f=>f.P.some(p=>p.some(v=>!isFinite(v)))))bad.push(culture+' '+type+' no number')
   }
   // (a tent's guy ropes, 2026-12-25, "Make sure sling or rope at tent is a sling not a blocky looking": the picture's three steps and
   //  a block laid as one thin rope from the cloth's eave down to a peg, each of a camp's tents that has them)
   {const K=t.YARD3D.guy,thin=[];let n=0;
    for(const type of ['ridge','bell','pavilion','pup','marquee','porch'])for(const seed of [0,5]){const m=t.PX.buildingModel({type:'camp_'+type,seed,env:'temperate',snow:0,lv:t.PX.campLv('#d8ccb0','#b03a2a',0),detail:2}),F=m.px.F,sms=[...new Set(F.filter(f=>f.sm&&f.sm.k==='guy'&&f.P.length>2).map(f=>f.sm))];
      for(const s of sms){const k=m.detail||1,G=F.filter(f=>f.sm===s&&f.P.length>2),R=t.Yard3D.faces(m,G,id),rope=R.filter(f=>f.mat==='rope'),peg=R.filter(f=>f.mat!=='rope'),z=L=>{const v=L.flatMap(f=>f.P.map(p=>p[2]));return[Math.min(...v),Math.max(...v)]};n++;seen.guy=(seen.guy||0)+1;
        if(!rope.length||!peg.length||R.some(f=>f.sm)||rope.some(f=>Math.min(f.fw,f.fh)>K.r*k*3)||z(rope)[1]<s.z-.5||z(rope)[0]>K.peg.h*k||z(peg)[1]>(K.peg.h+.15)*k)thin.push(type+' '+seed+' '+rope.length+'/'+peg.length+' '+z(rope).map(v=>v.toFixed(1)))}}
    ok(n>=20&&!thin.length,'a tent\'s guy ropes: each one thin rope (under '+(K.r*3).toFixed(2)+' map px across) from its eave to a low peg, no stair of blocks ('+n+' ropes'+(thin.length?'; '+thin.slice(0,3).join('; '):'')+')')}
   // (any other rope that is a thin rod of blocks, 2026-12-25, "Can you audit the structures and remove blocky looking things?": a
   //  mine head's hoist rope and a crane's are laid round and thin; a coil of rope is no rod and stays as it is)
   {const K=t.YARD3D.cord,of=o=>{const m=t.PX.buildingModel(Object.assign({seed:1,env:'grass',detail:2},o)),k=m.detail||1,raw=m.px.F.filter(f=>f.mat==='rope'&&f.P.length>2),R=t.Yard3D.faces(m,m.px.F,id).filter(f=>f.mat==='rope');return{k,raw:raw.length,n:R.length,kept:raw.filter(f=>R.includes(f)).length,w:Math.max(0,...R.map(f=>Math.min(f.fw,f.fh)))}},
     mine=of({culture:'karn',type:'minehead'}),crane=of({culture:'karn',type:'crane'}),coil=of({type:'camp_sacks',env:'temperate',lv:t.PX.campLv('#d8ccb0','#b03a2a',0)});
    ok(mine.raw>0&&mine.n>4&&mine.w<=K.r*mine.k*3&&crane.raw>0&&crane.n>4&&crane.w<=K.r*crane.k*3,'a hoist\'s rope is one thin round rope, not a rod of blocks (mine head '+mine.n+' faces, widest '+mine.w.toFixed(2)+'; crane '+crane.n+', '+crane.w.toFixed(2)+'; under '+(K.r*mine.k*3).toFixed(2)+')');
    ok(coil.raw>0&&coil.kept===coil.raw,'a coil of rope is no rod: left as it is ('+coil.kept+' of '+coil.raw+' faces; the rest the sacks\' ties)')}
   info(JSON.stringify(seen));const none=kinds.filter(k=>!seen[k]);
   ok(!none.length&&!bad.length,'wheels, slanted beams, yard things and ornaments of the peoples\' buildings laid whole, within what their steps took up ('+[...none.map(k=>'no '+k),...bad.slice(0,4)].join('; ')+')');
   ok(kinds.every(k=>typeof t.Yard3D.prototype[k+'Of']==='function'),'a maker for each kind of round part')}
  // ---- the elves' (2026-12-24, "redesign the elves buildings"): a needle a slim gilded point far over its bead, a crystal a gem in gold on
  // its stem, a portal two shafts and a pointed arch in one piece, open between them
  {const m=t.PX.buildingModel({culture:'sylvan',type:'tavern',seed:1,env:'grass',detail:2}),F=m.px.F,of=k=>{const sm=(F.find(f=>f.sm&&f.sm.k===k&&f.P.length>2)||{}).sm,G=F.filter(f=>f.sm===sm&&f.P.length>2);return{G,R:t.Yard3D.faces(m,G,id)}},
     ext=(L,k)=>{const v=L.flatMap(f=>f.P.map(p=>p[k]));return[Math.min(...v),Math.max(...v)]},size=(L,k)=>{const e=ext(L,k);return e[1]-e[0]},
     N=of('needle'),C=of('crystal'),P=of('portal'),wide=(L,z)=>{const x=L.flatMap(f=>f.P).filter(p=>Math.abs(p[2]-z)<.4).map(p=>p[0]);return Math.max(...x)-Math.min(...x)};
   ok(size(N.R,2)>size(N.G,2)*1.5&&size(N.R,2)>size(N.R,0)*3&&wide(N.R,ext(N.R,2)[1])<.3,'an elf roof\'s needle: '+size(N.R,2).toFixed(1)+' px high, '+size(N.R,0).toFixed(1)+' wide, to a point');
   ok(['gold','crystal'].every(k=>C.R.some(f=>f.mat===k))&&Math.abs(ext(C.R,2)[0]-ext(C.G,2)[0])<.6&&wide(C.R,ext(C.R,2)[1])<.4,'an elf lantern: a crystal cut to a point, held in gold, its stem on the ground');
   const mid=(ext(P.R,0)[0]+ext(P.R,0)[1])/2,low=ext(P.R,2)[0]+size(P.R,2)*.3;
   ok(P.R.length>40&&!P.R.some(f=>f.P.every(p=>p[2]<low)&&f.P.some(p=>Math.abs(p[0]-mid)<size(P.R,0)*.25))&&size(P.R,0)<size(P.G,0)+2,'an elf door\'s portal: shafts and a pointed arch, the way through it open ('+P.R.length+' faces)')}
  // ---- a barrel: round, bellied in the middle, standing where its box stood; a log pile's ends are log ends
  {const of=type=>{const m=t.PX.buildingModel({culture:'vale',type,seed:1,env:'grass',detail:2}),F=m.px.F;return{F,R:t.Yard3D.faces(m,F,id)}},
     B=of('barrels'),P=B.R.filter(f=>f.mat!=='iron').flatMap(f=>f.P.map(flat)),zs=P.map(p=>p[2]),lo=Math.min(...zs),hi=Math.max(...zs),
     wide=z=>{const x=P.filter(p=>Math.abs(p[2]-z)<(hi-lo)*.08).map(p=>p[0]);return Math.max(...x)-Math.min(...x)},mid=wide((lo+hi)/2),foot=wide(lo),top=wide(hi),
     z0=Math.min(...B.F.flatMap(f=>f.P.map(p=>p[2])));
   ok(B.R.length>B.F.length*2&&!B.R.some(f=>f.sm&&f.P.length>2)&&mid>foot+.2&&mid>top+.2&&Math.abs(lo-z0)<.6,'barrels: round and bellied (as wide as '+mid.toFixed(1)+' at the middle, '+foot.toFixed(1)+' at the foot), standing where they stood, '+B.R.length+' faces for '+B.F.length);
   // (the owner, 2026-12-28, of a mill's sacks: "What is this white barrel? I see a lot of them")
   {const m=t.PX.buildingModel({culture:'vale',type:'granary',seed:1,env:'grass',detail:2}),F=m.px.F.filter(f=>f.sm&&f.sm.k==='sack'&&f.P.length>2),sms=[...new Set(F.map(f=>f.sm))],G=F.filter(f=>f.sm===sms[0]),
      parts=[...new Set(G.map(f=>f.part))],K=t.Yard3D.faces(m,G.filter(f=>f.part===parts[0]),id),Z=K.flatMap(f=>f.P.map(flat)),z1=Math.max(...Z.map(p=>p[2])),z2=Math.min(...Z.map(p=>p[2])),
      wide=(a,b)=>{const x=Z.filter(p=>{const s=(p[2]-z2)/(z1-z2);return s>=a&&s<=b}).map(p=>p[0]);return x.length?Math.max(...x)-Math.min(...x):-1},belly=wide(.1,.55),neck=Math.min(...[.6,.65,.7,.75,.8,.85].map(a=>wide(a,a+.1)).filter(v=>v>0));
    ok(sms.length>0&&K.length>=30&&K.some(f=>f.mat==='burlap')&&!K.some(f=>f.mat==='linen')&&neck<belly*.6,'a granary\'s sacks: coarse cloth, slumped, tied at the neck ('+belly.toFixed(1)+' wide, '+neck.toFixed(1)+' at the neck), no white barrels')}
   const L=of('woodpile').R;ok(L.some(f=>f.mat==='logend')&&!L.some(f=>f.sm&&f.P.length>2),'a log pile: round logs with their ends to be seen')}
  // ---- a barrel roof: more strips, every corner on the same half ellipse
  {const {F,R}=laid([{k:'box',name:'h',u:[-8,8],v:[-5,5],z:[0,8],wall:'plank'},{k:'roof',on:'h',form:'vault',ridge:'u',rise:6,mat:'thatch',o:1,ov:1}]),
     strip=L=>L.filter(f=>f.cls==='roof'&&f.rf&&f.rf.form==='vault'&&f.P.length===4),a=strip(F),b=strip(R),
     z0=Math.min(...a.flatMap(f=>f.P.map(p=>p[2]))),top=Math.max(...a.flatMap(f=>f.P.map(p=>p[2])))-z0,w=Math.max(...a.flatMap(f=>f.P.map(p=>Math.abs(p[1])))),
     off=Math.max(...b.flatMap(f=>f.P.map(p=>Math.abs(Math.hypot(p[1]/w,(p[2]-z0)/top)-1))));
   ok(a.length>0&&b.length===a.length*t.ROUNDS.vault&&off<.03,'a barrel roof in '+b.length+' strips for '+a.length+', all on one curve ('+off.toFixed(3)+' off)')}
  // ---- painted archways: cut and framed; a house's wall keeps all else that is on it
  {let arches=0,left=0,lost=0,plain=0;
   for(const type of ['townhouse','cottage','tavern','warehouse','market'])for(const seed of [1,2,3,4])for(const culture of ['vale','league']){
     let m;try{m=t.PX.buildingModel({culture,type,seed,env:'grass',detail:2})}catch(e){continue}
     const F=m.px.F,R=t.Yard3D.faces(m,F,id),n=(L,on)=>L.reduce((s,f)=>s+(f.cls==='wall'&&!f.round&&!f.gable?(f.dec||[]).filter(d=>t.Round3D.arches.has(d.kind)===on).length:0),0);
     arches+=n(F,true);left+=n(R,true);lost+=n(F,false)-n(R,false);if(R===F)plain++
   }
   ok(arches>0&&!left&&!lost,arches+' painted archways cut and framed, none left as paint, nothing else taken off a wall');
   ok(plain>0,'a building with nothing round is laid as it was, not copied ('+plain+')')}
  // ---- the start screen's windmill: its sails turn, and leave its tower to be seen
  {const S=new t.MenuArt.MenuScene(480,240,0),c=t.PX.canvas(480,240),g=c.getContext('2d'),M=S.mill,at=s=>{S.draw(g,s);return g.getImageData(M.x-16,M.y-16,33,33).data.join()};
   ok(!!M&&at(1)!==at(1+1/(4*.05)/2),'the start screen\'s windmill turns its sails')}
});
