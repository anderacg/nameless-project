'use strict';
// Castles that do not look flat (doc/BUILDINGS_DESIGN.md §2.13; the owner, 2026-12-26: "Redesign the castles buildings and structure
// since current castle looks so flat"): in the 3D view a stone wall has a course on corbels, buttresses and piers, a timber wall rails
// and posts, a stone tower ledges; none of it in the 2D pictures. The wall's height carries its towers and gates; each people's keep
// fills its plot.
Kit.suite(({ok,info})=>{const t=T,PX=t.PX,DA=t.DefenceArt,D=t.DEFENCES,A=t.SETTLE_ART,on=t.WORLD3D.on;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  const rec=f=>{const B=[];f((n,x0,x1,y0,y1,z0,z1,m)=>B.push({n,x0,x1,y0,y1,z0,z1,m}));return B},W=D.wall,T0=t.TILE;
  // ---- a stone wall's faces: toward the south country, its court north
  {const X=A.relief,z=W.stone.z,o=[false,true,false,false],kb=[true,false,false,false],B=rec(b=>DA.relief(b,z,o,kb,2,true,true)),S=B.filter(q=>q.y1>T0-2&&q.y0>T0/2),N=B.filter(q=>q.y0<0),plain=rec(b=>DA.relief(b,z,o,kb,2,false,false));
   ok(B.length>0&&B.every(q=>q.z0>=0&&q.z1<=z),'its relief stays between the ground and the walk ('+B.length+' boxes)');
   ok(S.some(q=>q.z1===z&&q.x1-q.x0===T0)&&S.filter(q=>q.x1-q.x0===X.corbel[0]).length>=4,'toward the country a course under the walk on a row of corbels');
   ok(S.filter(q=>q.z0===0).length===1&&B.length-plain.length===3,'a buttress in two steps there, a pier toward the court ('+N.length+' boxes north)');
   ok(S.every(q=>q.y1<=T0-2+Math.max(X.course[1],X.butt[1])+.01),'none stands further out than a buttress')}
  // ---- a timber wall's rails and posts; the elves' own stakes are timber too
  {const X=A.palings,z=W.palisade.z,B=rec(b=>DA.palings(b,z,[false,true,false,false],[true,false,false,false],true,{wall:'log'})),p=B.filter(q=>q.z0===0);
   ok(B.filter(q=>q.x1-q.x0===T0).length===2*X.rails.length&&p.length===2,'a palisade: '+X.rails.length+' rails and a post on each face');
   ok(p.some(q=>q.z1===z+X.post[2])&&p.some(q=>q.z1===z),'the country post over the walk, the court one no higher than it')}
  {const mats=['vale','league','karn','ashgor','sylvan'].map(c=>[c,t.Defences.styled(c,'wall','palisade').mat]);
   ok(mats.every(([,m])=>DA.wooden(m)),'every people\'s palisade is known as timber ('+mats.map(q=>q.join(' ')).join(', ')+')');ok(!DA.wooden('stone')&&!DA.wooden('granite'),'stone is not')}
  // ---- a tower's ledges: stone in the 3D view only
  {const st=t.Defences.styled,led=(look,row,wall,relief)=>{const B=[],P=[],box=(n,...a)=>B.push([n,...a]);box.prism=()=>{};
     PX.DEFENCE.towers[look]({T:16,out:row.out||4,z:wall.z+wall.over+(row.up||0),row,wall,look:{},mat:row.mat||wall.mat||'stone',walk:'x',cut:0,low:0,crown:()=>{},edge:()=>{},relief},box,P,[]);return B.filter(q=>q[0]==='tj').length+P.filter(q=>q.name==='tj').length};
   const m=st('vale','tower','mid'),l=st('vale','tower','log');
   ok(led('square',m,W.stone,true)>=2,'a square stone tower: a ledge at its wall\'s walk and one under its top');
   ok(led('square',m,W.stone,false)===0,'none in its 2D picture');ok(led('round',{...m,look:'round'},W.stone,true)===2,'two round a round one');
   ok(led(l.look,l,W.palisade,true)===0,'none on a tower of logs')}
  // ---- on the map: the relief in the 3D view's rings, not in the 2D view's
  {const z=t.TOWNS.find(q=>q.kind==='castle'&&t.wallOf(q)>1&&t.TownWall.of(q)),was=DA.relief;let k=0;DA.relief=(...a)=>{k++;return was(...a)};
   const n=v=>{t.WORLD3D.on=v;k=0;const L=DA.of(...t.TownWall.specs(z,t.TownWall.of(z))[0]).pieces.length;return[k,L]};
   try{const flat=n(false),deep=n(true);ok(deep[0]>0&&flat[0]===0&&deep[1]>0&&flat[1]>0,z.name+'\'s ring: '+deep[0]+' wall pieces shaped in the 3D view, '+flat[0]+' in the 2D one')}finally{DA.relief=was;t.WORLD3D.on=on}}
  // ---- the wall's height carries the rest
  ok(W.palisade.z<W.mantle.z&&W.mantle.z<W.stone.z&&W.stone.z<W.great.z,'palisade, outer, stone and great wall in order: '+[W.palisade,W.mantle,W.stone,W.great].map(w=>w.z).join(', '));
  for(const k of ['gatehouse','greatgate']){const g=D.gate[k],w=k==='greatgate'?W.great:W.stone;ok(g.arch[1]<w.z+g.rise-4&&g.arch[1]>=30,g.n+': its arch '+g.arch[1]+' px clears a rider and fits under its deck at '+(w.z+g.rise))}
  // ---- each people's keep and citadel: broad, tall, of many parts
  for(const c of ['vale','league','karn','ashgor','sylvan'])for(const k of ['keep','citadel']){const s=PX.buildingModelSpec({type:k,culture:c,seed:3,ring:true,yaw:0});
   const U=s.parts.flatMap(q=>q.k==='box'&&q.u?q.u:q.k==='tower'&&q.c?[q.c[0]-(q.r||q.w/2||0),q.c[0]+(q.r||q.w/2||0)]:[]),w=Math.max(...U)-Math.min(...U),h=Math.max(...s.parts.map(q=>q.z?q.z[1]:0));
   ok(s.parts.length>=25&&w>=40&&h>=24,c+' '+k+': '+s.parts.length+' parts, '+Math.round(w)+' px broad, its walls '+Math.round(h)+' high')}
 }catch(e){ok(false,'threw: '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}finally{t.WORLD3D.on=on}
});
