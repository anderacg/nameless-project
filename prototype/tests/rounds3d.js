'use strict';
// Round and slanted parts in the 3D view (the owner, 2026-12-23: "Fix some building that has a weird blocky looking for circle or
// arch e.g. wheels, windmill"): Round3D (gfx/rounds3d.js) lays wheels, beams, barrel roofs and archways as themselves; and the start
// screen's windmill (gfx/menuart.js).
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
  {const seen={wheel:0,beam:0},bad=[];
   for(const culture of ['vale','karn','sylvan','ashgor','league'])for(const type of ['crane','minehead','smithy','granary','stable','lumbershed'])for(const seed of [1,2,3]){
     let m;try{m=t.PX.buildingModel({culture,type,seed,env:'grass',detail:2})}catch(e){continue}
     const F=m.px.F,sm=new Set(F.map(f=>f.sm).filter(Boolean));if(!sm.size)continue;for(const s of sm)seen[s.k]++;
     const R=t.Round3D.faces(m,F,id);if(R.some(f=>f.sm))bad.push(culture+' '+type+' steps left');
     const ext=(L,k)=>{const v=L.flatMap(f=>f.P.map(p=>p[k]));return[Math.min(...v),Math.max(...v)]};
     for(const k of [0,1,2]){const a=ext(F,k),b=ext(R,k);if(Math.abs(a[0]-b[0])>1.6||Math.abs(a[1]-b[1])>1.6)bad.push(culture+' '+type+' '+k+' '+[a,b].flat().map(v=>v.toFixed(1)))}
     if(R.some(f=>f.P.some(p=>p.some(v=>!isFinite(v)))))bad.push(culture+' '+type+' no number')
   }
   info(JSON.stringify(seen));
   ok(seen.wheel>0&&seen.beam>0&&!bad.length,'wheels and slanted beams of the peoples\' buildings laid whole, within what their steps took up ('+bad.slice(0,4).join('; ')+')')}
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
     const F=m.px.F,R=t.Round3D.faces(m,F,id),n=(L,on)=>L.reduce((s,f)=>s+(f.cls==='wall'&&!f.round&&!f.gable?(f.dec||[]).filter(d=>t.Round3D.arches.has(d.kind)===on).length:0),0);
     arches+=n(F,true);left+=n(R,true);lost+=n(F,false)-n(R,false);if(R===F)plain++
   }
   ok(arches>0&&!left&&!lost,arches+' painted archways cut and framed, none left as paint, nothing else taken off a wall');
   ok(plain>0,'a building with nothing round is laid as it was, not copied ('+plain+')')}
  // ---- the start screen's windmill: its sails turn, and leave its tower to be seen
  {const S=new t.MenuArt.MenuScene(480,240,0),c=t.PX.canvas(480,240),g=c.getContext('2d'),M=S.mill,at=s=>{S.draw(g,s);return g.getImageData(M.x-16,M.y-16,33,33).data.join()};
   ok(!!M&&at(1)!==at(1+1/(4*.05)/2),'the start screen\'s windmill turns its sails')}
});
