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
  /* ---- a holding's own style (the owner, 2026-12-26: "Re design wall styles a variations", "Also wall textures"): one of each of its
     people's lists by its place, over its rows, the same each time; its look only */
  {const L=PX.DEFENCE.looks,look=(c,x,y)=>t.Defences.look(c,{tx:x,ty:y}),N=[];for(let i=0;i<400;i++)N.push([i*7%193,i*13%211]);
   for(const c of ['vale','league','karn','ashgor','sylvan']){const got=N.map(([x,y])=>look(c,x,y)),q=L[c],miss=[];
    for(const m of ['stone','timber'])for(const k of ['face','merlon','course','butt'])for(const v of q[m][k]||[])if(!got.some(g=>(g[m][k]||null)===v))miss.push(m+' '+k+' '+v);
    const n=new Set(got.map(g=>JSON.stringify(g))).size,faces=['stone','timber'].flatMap(m=>q[m].face||[]).filter(Boolean);
    ok(!miss.length&&n>=3,c+': every kind of its list on some holding, '+n+' ways together'+(miss.length?' (never: '+miss.join(', ')+')':''));
    ok(faces.every(f=>PX.MODEL_MAT.includes(f)&&PX.MASONRY[PX.MODEL_EXTRA.textures[f]])&&(q.timber.face||[]).filter(Boolean).every(f=>DA.wooden(f))&&(q.stone.face||[]).filter(Boolean).every(f=>!DA.wooden(f)),c+': its faces drawn, timber as timber and stone as stone ('+faces.join(', ')+')')}
   {const flip=[];for(const c in L)for(const T of L[c].towers||[])for(const k in T||{}){const r=t.Defences.styled(c,'tower',k),n={...r,...T[k]};if(!!r.roof!==!!n.roof||r.out!==n.out||!PX.DEFENCE.towers[n.look])flip.push(c+' '+k)}
    ok(!flip.length,'no style gives a tower a roof or takes it, or sets it further out (where its archers stand)'+(flip.length?'; not: '+flip.join(', '):''))}
   ok(JSON.stringify(look('vale',12,30))===JSON.stringify(look('vale',12,30))&&t.Defences.look('vale',null)===null,'the same place, the same style; a wall of no holding plain');
   const bad=[],set=new Set(),same=['z','over','para','thick','mat','up'];for(const z of t.TOWNS.filter(z=>t.wallOf(z)>0)){const d=t.MapPlan.of(z).def,lk=d.look,b=d.wallRow({k:'wall'});d.look=null;const a=d.wallRow({k:'wall'});d.look=lk;set.add(d.cul+JSON.stringify(d.look));if(same.some(k=>a[k]!==b[k]))bad.push(z.name)}
   ok(!bad.length&&set.size>=8,'its look only, never its height, parapet or strength; '+set.size+' styles on the map'+(bad.length?' (not: '+bad.join(', ')+')':''))}
  // ---- no stone of its masonry as dark as the joints round it
  {const M=PX.MASONRY,dark=['coursed','smooth','rubble','brick'].filter(k=>{let n=0;for(let y=4;y<60;y++)for(let x=0;x<16;x++)n+=M[k]('stone',x,y,1,7,.5)[1]>=2;return n<56*16*.12||n>56*16*.65});
   ok(!dark.length,Object.keys(M).length+' kinds of masonry; the joints of the plain ones show'+(dark.length?' (not: '+dark.join(', ')+')':''))}
  /* ---- a corner that turns in a true curve ("Are threre a circle?"): between its two walls its band is as deep all along, its walk open
     from end to end, no building in it, and a long one has towers along it */
  {const MP=t.MapPlan,arcs=[],bad=[];for(const z of t.TOWNS.filter(z=>t.wallOf(z)>0)){const p=MP.of(z);for(const d of p.diags.filter(d=>d.arc)){arcs.push(z.name+' '+d.c);const c=d.c*T0,r=c+T0;
     for(let i=1;i<24;i++){const a=Math.PI/2*i/24,at=q=>[c-q*Math.cos(a),c-q*Math.sin(a)];
      if(!MP.turnOn(d,...at(r))||MP.turnOn(d,...at(c-3))||MP.turnOn(d,...at(c+2*T0+3)))bad.push(z.name+' '+d.k+' at '+Math.round(a*57)+' deg')}
     if(d.c<t.TOWN_WALL.turn.min||d.c>t.TOWN_WALL.turn.most)bad.push(z.name+' '+d.k+' depth '+d.c)}
     if(p.inLine().length)bad.push(z.name+' a building in its line')}
   ok(arcs.length>=8&&!bad.length,arcs.length+' curved corners, each a band as deep all along ('+arcs.join(', ')+')'+(bad.length?'; not: '+bad.slice(0,5).join(', '):''));
   // (its wall brought down in part: a gap cut straight across it, whole steps round the curve, none left standing alone)
   {const DA=t.DefenceArt;let n=0;const lone=[];for(const z of t.TOWNS.filter(z=>t.wallOf(z)>0)){const p=MP.of(z);for(const d of p.diags||[]){if(!d.arc)continue;n++;
       if(!DA.arcStands(d,p,new Set()).some(s=>s))lone.push(z.name+' '+d.k+' none stands');
       for(const f of [.3,.5,.7]){const a=f*Math.PI/2,i=MP.cell(d,Math.floor(d.c-(d.c+.5)*Math.cos(a)),Math.floor(d.c-(d.c+.5)*Math.sin(a)),p.S),st=DA.arcStands(d,p,new Set([i]));
         if(i>=0&&p.full[i]&&st.every(s=>s))lone.push(z.name+' '+d.k+' whole with a tile down');if(st.some((s,j)=>s&&j&&j<st.length-1&&!st[j-1]&&!st[j+1]))lone.push(z.name+' '+d.k+' one alone')}}}
     ok(n>=8&&!lone.length,n+' curves with a tile down: a gap across the wall, no sliver of it left in it'+(lone.length?'; not: '+lone.slice(0,5).join(', '):''))}
   ok(MP.mids(9).length===0&&MP.mids(15).length===1&&MP.mids(27).length===2,'a tower at the middle of a long curve, two on the longest')}
  // ---- the wall's height carries the rest
  ok(W.palisade.z<W.mantle.z&&W.mantle.z<W.stone.z&&W.stone.z<W.great.z,'palisade, outer, stone and great wall in order: '+[W.palisade,W.mantle,W.stone,W.great].map(w=>w.z).join(', '));
  for(const k of ['gatehouse','greatgate']){const g=D.gate[k],w=k==='greatgate'?W.great:W.stone;ok(g.arch[1]<w.z+g.rise-4&&g.arch[1]>=30,g.n+': its arch '+g.arch[1]+' px clears a rider and fits under its deck at '+(w.z+g.rise))}
  /* ---- the main gate plainly the main one (the owner, 2026-12-28, of a postern: "Is this the main gate? Make sure the main gate is big
     enough"): in every people's style its opening twice a small gate's or more and within its one tile's jambs, taller, its house over it;
     a rider and a cart through it (its lane as wide as its opening less half a px each side); its front in the holder's colours */
  {const row=(c,id)=>t.Defences.styled(c,'gate',id),bad=[],small=['wicket','postern'],mains=[['posts','wicket'],['gatehouse','postern'],['greatgate','postern']];
   for(const c of ['vale','league','karn','ashgor','sylvan']){for(const [m,s] of mains){const a=row(c,m),b=row(c,s);if(!(a.arch[0]>=2*b.arch[0]&&a.arch[0]<=2*T0-4&&a.arch[1]>=D.rider+3&&a.rise>b.rise))bad.push(c+' '+m+' '+a.arch.slice(0,2)+' beside '+b.arch.slice(0,2))}
    if(!(row(c,'gatehouse').arch[1]>=row(c,'postern').arch[1]&&row(c,'greatgate').arch[1]>row(c,'gatehouse').arch[1]))bad.push(c+' heights')}
   ok(!bad.length,'every people\'s main gates twice as wide as their small ones ('+mains.map(([m,s])=>m+' '+D.gate[m].arch[0]+' to '+D.gate[s].arch[0]).join(', ')+' px), a rider under each'+(bad.length?'; not: '+bad.join(', '):''));
   const was=t.WORLD3D.on;t.WORLD3D.on=true;try{let n=0;const off=[],lanes=[];for(const z of t.TOWNS.filter(z=>t.wallOf(z)>0)){const r=t.TownWall.of(z),p=r.plan,A=new DA(...t.TownWall.specs(z,r)[0]);
     for(const g of p.gates){if(g.postern)continue;n++;const ns=g.side==='N'||g.side==='S',a=(ns?g.x:g.y)*T0,b=a+(ns?g.w:g.h)*T0,m=(ns?g.y:g.x)*T0;
      // (no tower drawn over its opening: each stands back from its way)
      for(const c of A.towers){if(!c.drawn||!c.q.gate)continue;const x0=(ns?c.x*T0+c.dx:c.y*T0+c.dy)-c.out,y0=(ns?c.y*T0+c.dy:c.x*T0+c.dx)-c.out,w=c.T+2*c.out;if(x0<b-.01&&x0+w>a+.01&&y0<m+2*T0&&y0+w>m)off.push(z.name+' '+g.side)}
      const L=t.gateLanes({...p,gates:[g],lines:[],px:(...q)=>p.px(...q)},[]),w=Math.min(...L.map(q=>ns?q.w:q.h));if((ns?g.w:g.h)===2&&w<t.WORLD_WAYS.bridge.body*2+8)lanes.push(z.name+' '+g.side+' '+w)}}
    ok(n>=15&&!off.length&&!lanes.length,n+' main gates on the map: no tower over an opening, a cart\'s and a rider\'s lane through each'+(off.length||lanes.length?'; not: '+off.concat(lanes).slice(0,6).join(', '):''))}finally{t.WORLD3D.on=was}}
  // ---- each people's keep and citadel: broad, tall, of many parts
  for(const c of ['vale','league','karn','ashgor','sylvan'])for(const k of ['keep','citadel']){const s=PX.buildingModelSpec({type:k,culture:c,seed:3,ring:true,yaw:0});
   const U=s.parts.flatMap(q=>q.k==='box'&&q.u?q.u:q.k==='tower'&&q.c?[q.c[0]-(q.r||q.w/2||0),q.c[0]+(q.r||q.w/2||0)]:[]),w=Math.max(...U)-Math.min(...U),h=Math.max(...s.parts.map(q=>q.z?q.z[1]:0));
   ok(s.parts.length>=25&&w>=40&&h>=24,c+' '+k+': '+s.parts.length+' parts, '+Math.round(w)+' px broad, its walls '+Math.round(h)+' high')}
 }catch(e){ok(false,'threw: '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}finally{t.WORLD3D.on=on}
});
