'use strict';
/* ---------- PX engine: a holding's defences (its walls, towers and gates) ----------
   The game cuts a holding's ring into pieces and gives each a type (prototype data/defences.js DEFENCES, world/defences.js
   Defences), and draws each as a small model (prototype gfx/defenceart.js DefenceArt). What a type's shape is, and how each
   culture builds it, is here, as the buildings' plans and styles are in buildmodels.js and build-*.js:
   - PX.DEFENCE.towers[look](c, box, parts, decals), PX.DEFENCE.gates[look](c, box): a tower's and a gate's recipes, by their
     rows' look: each fills its model's parts. c: {T (a tile, px), row, wall: the row of the wall it stands in, z: its height
     (px), out: a tower's reach out of the wall, doors: its doors (the game's, prototype gfx/defenceart.js DefenceArt.fit: {side, to,
     x0}; its slit goes under a walk door on its front, none over one on the ground), mat, walk: its own material and its wall's walk's, gw: a gate's width (px), deck: the walk's height of a wide wall its gate
     stands in (px; a timber gate's planks across from tower to tower at it, 2026-12-06: its beam alone read as a gap), ban:
     a tower with the holder's banner, look: its culture's materials (PX.MODEL_LOOK), crown(box, name, x0, x1, y0, y1, z): a
     parapet of its wall's, cut: [west, east, north-west, north-east] its corners cut at 45 deg this many px along each side over
     its walk's height (0: square; a back one only where a cut corner's wall meets it, J1), low: the same under it (0 at a
     landing), land: {W, E: {k, d, kind, pt, ph, clear}} its landings, bay: [west, east] their bays ([k, d] or 0), ways: {E, W: [y0, y1]} the band of its wall's walk that
     comes into it from that side (with no landing: the wall under its cut corner, as high as the walk: wallBand), hut: a
     lookout's hut's front (y, px), edge(L, box, name, x0, x1, y0, y1, z, skip): its wall's south parapet or rail along a strip
     (skip(a, b): no merlon there)}; box(name, x0, x1, y0, y1, z0, z1, more): a box of the model, px about its tile's corner
     (more.cut: its corners cut so, [west, east, north-west, north-east] or one for both front ones (cutPts), a prism; more.bay:
     its bays, the game's convex pieces of it (pieces));
     box.prism(name, pts, z0, z1, more): a prism on that plan ([[x, y], ...]).
     Cut front corners (the owner, 2026-12-08: "Can you improve the door frame of wooden or other types of tower to have a door at
     east and south like the octa one? I mean all tower should have door in many variants. And the door should have the same size
     as well"; asked how to show a door east or west, "Cut front corners"): every square tower's south-east and south-west corners
     cut at 45 deg, its parapet, merlons, gallery and floor along the cut (cpara, chamfer), a pyramid roof over it as before; a
     round one's drum as it is. Doors reached (the owner, 2026-12-09: "the door should connected to the path or battlements.
     Design and make rules so that the generation always follow this rule"; the rules, prototype gfx/defenceart.js DefenceArt.fit):
     where a walk comes in from the east or west its corner is a bay cut square over the walk's height only (D9, the owner,
     2026-12-09: "Make sure the angle of door and path is correct": it was cut at 45 deg, its door aslant to the walk), whole
     under it, its top a landing of the walk's floor (body2), its wall's south parapet run on round its outer edges (lands), its
     door on the bay's back, square to the walk; its top's parapet, a gallery's deck, rails and posts round the bay (cpara,
     gallery); the walk before a door on its front (sBand). PX.DEFENCE.body: where a look's doors go, its head (px over the door's
     frame to its top: a gallery's floor, a lower tier, a roof's eaves), jut (a deck's: the head that much more, twice on a cut)
     and inset (px in from its sides: the Horde's lookout, a log hut on its walk under its deck, its front back from the wall's
     south parapet, its door in it, 2026-12-09).
     Joins (the owner, 2026-12-09: "recheck the wall and battlement placement whether they are correctly place and align with
     tower especially the diagonal ones"; the rules J1-J5, prototype gfx/defenceart.js DefenceArt.fit): where a cut corner's wall
     meets a square tower, the tower's corner toward it is cut at 45 deg from its foot to its top, a tile along each side, so the
     wall aslant runs flush into that face, as into an octa's (a back corner too: cut's third and fourth).
     The cultures' own (the owner's sheet, 2026-12-05): roofed, a square tower under a pointed roof (the League's, teal); round,
     a drum, its top a paved floor in a ring parapet, merlons standing on it (Karn's; model.js crownRing); spire, a slender round one under a tall leaf cone (the elves'); legs, a
     deck on four posts under a hide roof (the Horde's lookout). By a tower's place (2026-12-06): hoard, a timber tower with a
     jettied gallery under its roof (a palisade's corner); log, the same with its gallery flush (gallery: the owner, 2026-12-07,
     "Can you fix other tower and walls, battlement to have the same quality as stone one?": a box of logs under a roof read as
     a flat roof; now a gallery of boards on posts round a dark inside, a rail at its foot, the roof over it); tiers, a great tower in two tiers, the upper set back (the plain great
     tower). A square one as deep as it is wide (dv 2: the plan's depth is drawn at half its px, DefenceArt.raw), its foot on its
     wall's (the owner, 2026-12-06: "fix any tower that not reach the ground"). A square top's parapet and a gatehouse's are as thick as their wall's (its row's thick, c.gap: the parapet's top between merlons that many tones deeper; the owner, 2026-12-06:
     "Redesign the buildings and structures to be more detailed and like the reference": a battlement of blocks read from the
     map's height), a drum's merlons bigger with it; the game draws them at the fine grain (model.js PX.MODEL_GRAIN).
   - A wall's walk of boards (the material 'boards', a top: planks across, their seams and butt joints; model.js), a palisade's.
   - PX.DEFENCE.debris(c, box): what a stretch brought down leaves on its tile, a low heap of the wall's own stones or stakes
     (c: {T, z: the wall's height, v: which of its heaps}).
   - PX.registerDefenceStyle(culture, rows): a culture's own look, {wall, tower, gate: {a type: what it changes of the type's
     row}}; kept in PX.DEFENCE.styles. What it says of a type is laid over the type's row (Defences.styled), so a culture's style
     is the rows it changes; none: the plain one.
   Loaded after the cultures' style files and before model.js (its materials are theirs, or given to PX.MODEL_EXTRA here) ---------- */
(function(PX){
  // (a roofed tower's roof: its row's form and rise, in its own material, else its culture's)
  const roof=c=>({form:c.row.roof[0],rise:c.row.roof[1],mat:c.row.roof[2]||c.look.roof||'thatch'});
  // (a square top's parapet round its four edges, a to b each way at h, as thick as its wall's)
  /* (a timber tower's gallery: its body of logs, over it a floor of boards jutting jut px each way, a post at each corner. Roofed
     (its row's roof): a rail round it, a post at the middle of its front too, the dark of its inside between them, its roof on top;
     else open, as the owner's board of an oak tower: a deck of boards in its wall's parapet (of stakes), its posts over it) */
  const gallery=(c,box,parts,decals,jut)=>{const T=c.T,g=c.out,z=c.z,at=[T/2,T],w=T+2*g,G=w+2*jut,a=(T-G)/2,b=a+G,kf=grow(ks(c.cut),jut),[fw,fe,fnw,fne]=kf,bay=c.bay&&c.bay.map(q=>q&&[q[0]+jut,q[1]+jut]),[bw,be]=bay||[0,0],pl={wall:'plank',topMat:c.walk},lg={wall:c.mat,topMat:'logend'},rf=!!c.row.roof;
    body2(c,box,'tb',z-9,{wall:c.mat,topMat:c.mat});box('tf',a,b,a,b,z-9,z-7,{...pl,cut:kf,bay});wallBand(c,box);lands(c,box);sBand(c,box);slitOn(c,decals,'tb',Math.round((z-9)*.5));
    // (its posts: at its four corners or, cut, at each end of each cut; at a bay's three corners)
    const posts=[...(fnw?[[a+fnw,a],[a,a+fnw]]:[[a,a]]),...(fne?[[b-fne-2,a],[b-2,a+fne]]:[[b-2,a]]),...(bw?[[a,b-bw[1]-2],[a+bw[0],b-2],[a+bw[0],b-bw[1]-2]]:fw?[[a+fw,b-2],[a,b-fw-2]]:[[a,b-2]]),
      ...(be?[[b-2,b-be[1]-2],[b-be[0]-2,b-2],[b-be[0]-2,b-be[1]-2]]:fe?[[b-fe-2,b-2],[b-2,b-fe-2]]:[[b-2,b-2]])];
    if(!rf){cpara(c,box,'tm',a,b,z-7,kf,bay);const cr=c.wall.crown||[2,3,2],h=z-7+(c.wall.para||2)+cr[1]+2;for(const [x,y] of posts)box('tp',x,x+2,y,y+2,z-7,h,lg);return}
    box('tc',2-g,T+g-2,2-g,T+g-2,z-8,z-2,{wall:'dark',topMat:'dark',cut:grow(ks(c.cut),-2),bay:c.bay});
    box('tr',a+(bw?bw[0]:fw),b-(be?be[0]:fe),b-1,b,z-7,z-5,pl);box('tr',a+fnw,b-fne,a,a+1,z-7,z-5,pl);box('tr',a,a+1,a+Math.max(1,fnw),bw?b-bw[1]-1:b-1-fw,z-7,z-5,pl);box('tr',b-1,b,a+Math.max(1,fne),be?b-be[1]-1:b-1-fe,z-7,z-5,pl);
    if(bw){box('tr',a,a+bw[0]+1,b-bw[1]-1,b-bw[1],z-7,z-5,pl);box('tr',a+bw[0],a+bw[0]+1,b-bw[1],b-1,z-7,z-5,pl)}if(be){box('tr',b-be[0]-1,b,b-be[1]-1,b-be[1],z-7,z-5,pl);box('tr',b-be[0]-1,b-be[0],b-be[1],b-1,z-7,z-5,pl)}if(fw||fe||fnw||fne)chamfer(box,'tr',a,b,kf,1,z-7,z-5,pl);
    for(const [x,y] of posts)box('tp',x,x+2,y,y+2,z-7,z-2,lg);box('tp',T/2-1,T/2+1,b-2,b,z-7,z-2,lg);
    parts.push({k:'tower',name:'t',c:at,w:G+2,dv:2,z:[z-2,z],wall:'plank',roof:roof(c)})};
  /* (a cut square's outline (x0..x1 by y0..y1, its south-west corner cut k px, its south-east ke, its north-west nw, its
     north-east ne; 0: square there): its faces from its north one round by the east, N, the north-east cut, E, the south-east
     cut, S, the south-west cut, W, the north-west cut, each it has) */
  const cutPts=(x0,x1,y0,y1,k,ke=k,nw=0,ne=0)=>{const P=[[x0+Math.max(0,nw),y0]];if(ne>0)P.push([x1-ne,y0],[x1,y0+ne]);else P.push([x1,y0]);if(ke>0)P.push([x1,y1-ke],[x1-ke,y1]);else P.push([x1,y1]);
    if(k>0)P.push([x0+k,y1],[x0,y1-k]);else P.push([x0,y1]);if(nw>0)P.push([x0,y0+nw]);return P};
  /* (its bays (c.bay, [west, east]: [w, d] or none; a landing's, D9): its corner there cut square over its walk's height, w px along
     its front and d deep, its floor the landing's, its door on its back face, square to the walk it opens onto; the same size at
     every outline of it in or out (its faces moved along their own normals). pieces: a plan x0..x1 by y0..y1 cut k with its
     bays as convex pieces, [x0, x1, y0, y1, cut, tag] (tag: '' its middle, 'W' or 'E' the part behind a bay)) */
  const bays=c=>c.bay||[0,0];
  const pieces=(x0,x1,y0,y1,k,bay)=>{const [bw,be]=bay||[0,0],[kw,ke,nw,ne]=ks(k),out=[[x0+(bw?bw[0]:0),x1-(be?be[0]:0),y0,y1,[bw?0:kw,be?0:ke,bw?0:nw,be?0:ne],'']];
    if(bw)out.push([x0,x0+bw[0],y0,y1-bw[1],[0,0,nw,0],'W']);if(be)out.push([x1-be[0],x1,y0,y1-be[1],[0,0,0,ne],'E']);return out};
  // (its cuts, [west, east, north-west, north-east] (or one for both front ones), grown d px out each way (in: d < 0), its faces moved out along their own normals)
  const grow=(k,d)=>Array.isArray(k)?k.map(q=>grow(q,d)):k>0?Math.max(1,Math.round(k+d*(2-Math.SQRT2))):0;
  const ks=k=>Array.isArray(k)?[k[0]|0,k[1]|0,k[2]|0,k[3]|0]:[k|0,k|0,0,0];
  /* (a band p px thick along each cut corner of a..b, in from its outer edge, z0 to z1; t0..t1 its share along the cut (a
     merlon's)) */
  const chamfer=(box,n,a,b,k,p,z0,z1,more,t0=0,t1=1)=>{const q=p*(Math.SQRT2-1),L=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],[kw,ke,nw,ne]=ks(k);
    for(const [k,fx,fy] of [[ke,0,0],[kw,1,0],[ne,0,1],[nw,1,1]]){if(!k)continue;const P=[[b-k,b],[b,b-k],[b-p,b-k-q],[b-k-q,b-p]].map(([x,y])=>[fx?a+b-x:x,fy?a+b-y:y]);box.prism(n,[L(P[0],P[1],t0),L(P[0],P[1],t1),L(P[3],P[2],t1),L(P[3],P[2],t0)],z0,z1,more)}};
  /* (a cut square top's parapet: its straight edges as para's, along each cut a parapet as thick, a merlon on its middle a block
     square to the map (as a wall's aslant, prototype gfx/defenceart.js DefenceArt.aslant: one along it read as a slab)) */
  const cpara=(c,box,n,a,b,h,k,bay=c.bay)=>{const [kw,ke,nw,ne]=ks(k),[bw,be]=bay||[0,0];if(!kw&&!ke&&!nw&&!ne&&!bw&&!be)return para(c,box,n,a,b,h);const w=c.wall,p=w.thick||2,ph=w.para||2,mh=(w.crown||[2,3,2])[1],cm=w.crownMat?{wall:w.crownMat,topMat:w.crownMat}:{};
    c.crown(box,n,a+nw,b-ne,a,a+p,h);c.crown(box,n,a+(bw?bw[0]:kw),b-(be?be[0]:ke),b-p,b,h);c.crown(box,n,a,a+p,a+Math.max(p,nw),bw?b-bw[1]-p:b-kw,h);c.crown(box,n,b-p,b,a+Math.max(p,ne),be?b-be[1]-p:b-ke,h);
    // (round a bay: along its back over its door, and along its side to the front)
    if(bw){c.crown(box,n,a,a+bw[0]+p,b-bw[1]-p,b-bw[1],h);c.crown(box,n,a+bw[0],a+bw[0]+p,b-bw[1],b-p,h)}if(be){c.crown(box,n,b-be[0]-p,b,b-be[1]-p,b-be[1],h);c.crown(box,n,b-be[0]-p,b-be[0],b-be[1],b-p,h)}
    chamfer(box,n,a,b,k,p,h,h+ph,{topShade:c.gap|0,...cm});for(const [q,s,t] of [[kw,-1,1],[ke,1,1],[nw,-1,-1],[ne,1,-1]])if(q){const m=b-q/2-p*.35,x=s>0?m:a+b-m,y=t>0?m:a+b-m;box(n,x-p/2-.5,x+p/2+.5,y-1,y+1,h+ph,h+ph+mh,cm)}};
  /* (the walk that comes into a cut tower from its east or west (c.ways): its wall's band under the cut corner, as high as its
     walk, from the tower's middle out (inside it but where the cut is): the wall stands before the cut face's foot there, its
     walk runs up to it, as on the octa's) */
  const wallBand=(c,box)=>{const T=c.T,g=c.out;for(const [s,y] of Object.entries(c.ways||{}))if(!(c.land&&c.land[s]))box('tw',s==='E'?T/2:-g,s==='E'?T+g:T/2,Math.max(y[0],T/2),y[1],0,c.wall.z)};
  /* (a square body, 0 to z1: its corners cut c.cut over its walk's height and c.low under it, a landing's corner whole there, its
     top the walk's floor; one part where the two are the same. J3 under a landing (the owner, 2026-12-09: "Below a cut or
     landing, a tower's lower body is one flat face in each direction, its logs or courses running unbroken. Nothing reads as
     stairs"): the base first, the body cut from its foot too, so where the two meet the base's face wins and over the walk the
     body's courses run on in step with the base's, both counted from the foot) */
  const split=c=>{const a=ks(c.cut),b=ks(c.low!=null?c.low:c.cut),[bw,be]=bays(c);return !!(bw||be)||a.some((k,i)=>k!==b[i])};
  const body2=(c,box,n,z1,more)=>{const T=c.T,g=c.out,wz=c.wall.z;if(!split(c)||wz>=z1){box(n,-g,T+g,-g,T+g,0,z1,{...more,cut:c.cut});return}
    box(n+'0',-g,T+g,-g,T+g,0,wz,{...more,cut:c.low,topMat:c.walk});box(n,-g,T+g,-g,T+g,0,z1,{...more,cut:c.cut,bay:c.bay})};
  /* (a landing's parapet (c.land[side]: its wall's south one's kind, pt thick): from where the wall's ends at the tower's face
     round its outer edges, west or east and then south, to its bay's side (D9: along its door's sill); no merlon before its door (clear), nor on its
     short side, whose would stand before the door's first columns) */
  const lands=(c,box)=>{const T=c.T,g=c.out,wz=c.wall.z;for(const [s,L] of Object.entries(c.land||{})){const k=L.k,p=L.pt,W=s==='W',cl=L.clear||[0,0],skip=(a,b)=>a<cl[1]&&b>cl[0];
    c.edge(L,box,'tl',W?-g:T+g-p,W?-g+p:T+g,T-p,T+g,wz,()=>true);c.edge(L,box,'tl',W?-g:T+g-k,W?-g+k:T+g,T+g-p,T+g,wz,skip)}};
  // (the walk before a walk door on its front, from its face's foot (band [x0, x1, y0]) a few px out, its wall's own drawn over it beyond)
  const sBand=(c,box)=>{for(const d of c.doors||[])if(d.band)box('tw',d.band[0],d.band[1],d.band[2],c.T+c.out+3,0,c.wall.z)};
  // (the front's face of a part cut k: its slit's)
  const front=(n,k)=>{const [w,e,nw,ne]=ks(k);return n+'.'+(w>0||e>0||nw>0||ne>0?2+(e>0?1:0)+(ne>0?1:0):'S')};
  // (an arrow slit on its front at z: under a walk door there, at half the walk's height; none over a door on the ground, nor a banner)
  const slitOn=(c,decals,n,z)=>{const d=(c.doors||[]).find(d=>d.side==='S');if(c.ban||d&&d.to==='ground')return;if(d)z=Math.round(c.wall.z*.5);
    const lo=split(c)&&z<c.wall.z,b=bays(c);decals.push({wall:front(lo?n+'0':n,lo?c.low:ks(c.cut).map((q,i)=>b[i%2]?0:q)),kind:'Slit',at:.5,z})};
  // (a gate's horns over its middle, a Horde's: their material's)
  const horns=(c,box,y)=>{const h={wall:c.row.horns,topMat:c.row.horns},mx=c.gw/2;box('gh',mx-2,mx+2,y-2,y+1,c.z,c.z+3,h);for(const s of [-1,1]){box('gh',mx+s*4-1,mx+s*4+1,y-2,y,c.z,c.z+2,h);box('gh',mx+s*6-1,mx+s*6+1,y-2,y,c.z+1,c.z+5,h)}};
  const para=(c,box,n,a,b,h)=>{const p=c.wall.thick||2;c.crown(box,n,a,b,a,a+p,h);c.crown(box,n,a,b,b-p,b,h);c.crown(box,n,a,a+p,a+p,b-p,h);c.crown(box,n,b-p,b,a+p,b-p,h)};
  /* (the parts of a wall's section, doc/CASTLE_PARTS_DESIGN.md §3.2 (P2, 2026-12-12). batter: a stone tower's foot sloped out,
     its wall's [high, out] (c.wall.batter), its lowest high px out px wider all round, a round one's flared; none of timber, nor
     on one with a door on the ground (its foot would stand before the door's sill)) */
  const timber=c=>c.mat==='log'||c.mat==='stakes'||c.wall.mat==='stakes';
  const batter=(c,box,parts)=>{const b=c.wall.batter;if(!b||timber(c)||(c.doors||[]).some(d=>d.to==='ground'))return;const T=c.T,g=c.out+b[1],h=Math.min(b[0],c.wall.z);
    if(PX.DEFENCE.body[c.row.look]&&PX.DEFENCE.body[c.row.look].round){parts.push({k:'tower',round:true,name:'tb',c:[T/2,T],r:T/2+g,dv:2,z:[0,h],wall:c.mat});return}
    box('tb',-g,T+g,-g,T+g,0,h,{cut:grow(ks(c.low!=null?c.low:c.cut),b[1]),...(c.row.mat?{wall:c.mat}:{})})};
  /* (machicolations: its top's parapet out px on corbels high px tall, 3 px wide with a 2 px dark gap between, under a floor
     a px thick (c.row.mach; 'wall': its wall's, a great wall's corner and great towers); null: none. None over a bay (bay: its
     [west, east] [wide, deep], cut up through its top over a walk door: they would hang before the door)) */
  const machOf=c=>{const m=c.row.mach==='wall'?c.wall.mach:c.row.mach;return Array.isArray(m)&&!timber(c)?m:null};
  const corbels=(box,x0,x1,y0,y1,z,m,cm,bay)=>{const [h,o]=m,d={wall:'dark',topMat:'dark'},[bw,be]=bay||[0,0];
    for(const [a,b,e,s] of [[x0+(bw?bw[0]:0),x1-(be?be[0]:0),y1,1],[x0,x1,y0,-1]]){box('tk',a,b,s>0?e:e-1,s>0?e+1:e,z-1-h,z-1,d);for(let x=a+1;x+3<=b-1;x+=5)box('tk',x,x+3,s>0?e:e-o,s>0?e+o:e,z-1-h,z-1,cm)}
    for(const [e,s,q] of [[x1,1,be],[x0,-1,bw]]){const Y=y1-(q?q[1]:0);box('tk',s>0?e:e-1,s>0?e+1:e,y0,Y,z-1-h,z-1,d);for(let y=y0+1;y+3<=Y-1;y+=5)box('tk',s>0?e:e-o,s>0?e+o:e,y,y+3,z-1-h,z-1,cm)}};
  // (a square top at z with its parapet, a to b each way, cut k: on corbels where it has machicolations, its floor out with it)
  const top=(c,box,n,a,b,z,k)=>{const m=machOf(c);if(!m)return cpara(c,box,n,a,b,z,k);const o=m[1],bay=c.bay&&c.bay.map(q=>q&&[q[0]+o,q[1]+o]),K=grow(ks(k),o);
    corbels(box,a,b,a,b,z,m,c.row.mat?{wall:c.mat}:{},c.bay);box(n+'f',a-o,b+o,a-o,b+o,z-1,z,{cut:K,bay,topMat:c.walk});cpara(c,box,n,a-o,b+o,z,K,bay)};
  // (turrets: n small ones on a top's corners, r px in radius, up px over its parapet, each crowned (c.row.turrets))
  const turrets=(c,box,a,b,z)=>{const t=c.row.turrets;if(!t||timber(c))return;const [n,r,up]=t,ph=c.wall.para||2,h=z+ph+up,p=Math.min(2,r);
    for(const [x,y] of [[a+r,b-r],[b-r,b-r],[a+r,a+r],[b-r,a+r]].slice(0,n)){box('tt',x-r,x+r,y-r,y+r,z,h);for(const [y0,y1] of [[y-r,y-r+p],[y+r-p,y+r]])c.crown(box,'tt',x-r,x+r,y0,y1,h)}};
  /* (a stone tower's ledges in the 3D view (c.relief; the owner, 2026-12-26: "current castle looks so flat"): a course a px out all
     round it at its walk's height, one with its wall's, and one under its top or its eaves; none of timber, none over a bay) */
  const ledges=(c,box,parts,z,k=c.cut)=>{if(!c.relief||timber(c))return;const T=c.T,g=c.out+1,wz=c.wall.z,m=c.row.mat?{wall:c.mat}:{};
    if(PX.DEFENCE.body[c.row.look]?.round){for(const h of [wz,z])parts.push({k:'tower',round:true,name:'tj',c:[T/2,T],r:T/2+g,dv:2,z:[h-2,h],wall:c.mat,roof:{form:'lid',mat:c.mat}});return}
    box('tj',-g,T+g,-g,T+g,wz-2,wz,{...m,cut:grow(ks(c.low!=null?c.low:k),1)});if(!machOf(c))box('tj',-g,T+g,-g,T+g,z-2,z,{...m,cut:grow(ks(k),1),bay:c.bay&&c.bay.map(q=>q&&[q[0]+1,q[1]+1])})};
  const towers={
    log(c,box,parts,decals){gallery(c,box,parts,decals,0)},
    // (cut: its body a prism to its eaves, the roof on a px of the square over it)
    roofed(c,box,parts,decals){const k=ks(c.cut).some(q=>q>0)||bays(c).some(Boolean);batter(c,box,parts);if(k)body2(c,box,'t',c.z-1,{wall:c.mat});wallBand(c,box);lands(c,box);sBand(c,box);
      parts.push({k:'tower',name:k?'tq':'t',c:[c.T/2,c.T],w:c.T+2*c.out,dv:2,z:[k?c.z-1:0,c.z],wall:c.mat,roof:roof(c)});ledges(c,box,parts,c.z-2);slitOn(c,decals,'t',Math.round(c.z*.6))},
    round(c,box,parts){const w=c.wall,cr=w.crown||[5,3,3];batter(c,box,parts);parts.push({k:'tower',round:true,name:'t',c:[c.T/2,c.T],r:c.T/2+c.out,dv:2,z:[0,c.z],wall:c.mat,
      roof:{form:'crown',tip:c.relief?w.merlon:null,ph:w.para||2,t:w.thick||2,ml:cr[0],mh:cr[1],gap:cr[2],ts:c.gap|0,mat:c.walk,open:c.back}});ledges(c,box,parts,c.z-1);wallBand(c,box);sBand(c,box)},
    spire(c,box,parts){const T=c.T,r=T/2+c.out,at=[T/2,T];batter(c,box,parts);parts.push({k:'tower',round:true,name:'t',c:at,r,dv:2,z:[0,c.z],wall:c.mat,roof:Object.assign(roof(c),c.row.roof[2]==='verdigris'?{leaf:true,prof:'spire',needle:true}:null,{o:2})});
      if(c.row.lamp)parts.push({k:'tower',round:true,name:'tl',c:at,r:r+.6,dv:2,z:[c.z-5,c.z-2],wall:'glow'});ledges(c,box,parts,c.z-6);wallBand(c,box);sBand(c,box)},
    /* (a hut of logs on its walk under its deck (body.legs.inset px in from its posts), its front at c.hut, back from its wall's
       south parapet so the walk passes before it, its door in it) */
    legs(c,box,parts){const T=c.T,g=c.out,z=c.z,m={wall:c.mat,topMat:c.mat},d=body.legs.inset;
      for(const [x,y] of [[-g,-g],[T+g-3,-g],[-g,T+g-3],[T+g-3,T+g-3]])box('tp',x,x+3,y,y+3,0,z-7,m);if(c.hut)box('th',-g+d,T+g-d,-g+d,c.hut,c.wall.z,z-8,m);
      box('td',-g-1,T+g+1,-g-1,T+g+1,z-8,z-6,{wall:'plank',topMat:'plank'});parts.push({k:'tower',name:'t',c:[T/2,T],w:T+g,dv:2,z:[z-6,z],wall:c.look.felt||'hide',roof:roof(c)})},
    hoard(c,box,parts,decals){gallery(c,box,parts,decals,2)},
    tiers(c,box,parts,decals){const T=c.T,g=c.out,z=c.z,z1=z-11,i=(c.wall.thick||2)+2,k=ks(c.cut),ku=grow(k,-i);
      batter(c,box,parts);body2(c,box,'t',z1,{});ledges(c,box,parts,z1-1);cpara(c,box,'tm',-g,T+g,z1,k);box('tu',-g+i,T+g-i,-g+i,T+g-i,z1,z,{cut:ku,bay:c.bay});top(c,box,'tn',-g+i,T+g-i,z,ku);turrets(c,box,-g+i,T+g-i,z);wallBand(c,box);lands(c,box);sBand(c,box);
      slitOn(c,decals,'t',Math.round(z1*.55));if(!c.ban)decals.push({wall:front('tu',ku),kind:'Slit',at:.5,z:z1+5})},
    square(c,box,parts,decals){const T=c.T,g=c.out,z=c.z;batter(c,box,parts);body2(c,box,'t',z,c.row.mat?{wall:c.mat}:{});ledges(c,box,parts,z-1);top(c,box,'tm',-g,T+g,z,ks(c.cut));wallBand(c,box);lands(c,box);sBand(c,box);
      slitOn(c,decals,'t',Math.round(z*.5))}
  };
  /* (where each look's doors go: head, px from the top of its door's frame to its own top at least (a gallery's floor, a lower
     tier, a roof's eaves; none: its parapet's foot); jut, its deck's out over its body (the head that much more, twice over a
     cut's door); inset, its hut px in from its posts (the Horde's lookout); round, a drum) */
  const body={log:{head:9},hoard:{head:9,jut:2},legs:{head:8,inset:2},tiers:{head:11},roofed:{head:1},round:{round:true},spire:{round:true},square:{}};
  const gates={
    posts(c,box){const T=c.T,m={wall:c.row.mat,topMat:c.row.mat};for(const x of [-3,c.gw-1])box('g',x,x+4,T-4,T+2,0,c.z,m);box('g',-3,c.gw+3,T-3,T+1,c.z-4,c.z,m);if(c.deck)box('gd',-3,c.gw+3,0,T-3,c.deck-2,c.deck,{wall:'plank',topMat:'plank'});
      if(c.row.horns)horns(c,box,T+1)},
    /* (machicolations along its front and back (c.row.mach): its parapets out on corbels, as a tower's) */
    house(c,box){const T=c.T,p=c.wall.thick||2,m=c.row.mach,o=m?m[1]:0;box('g',-3,c.gw+3,-3,T+2,0,c.z);
      if(m){const d={wall:'dark',topMat:'dark'};for(const [e,s] of [[T+2,1],[-3,-1]]){box('gk',-3,c.gw+3,s>0?e:e-1,s>0?e+1:e,c.z-1-m[0],c.z-1,d);for(let x=-2;x+3<=c.gw+2;x+=5)box('gk',x,x+3,s>0?e:e-o,s>0?e+o:e,c.z-1-m[0],c.z-1)}
        box('gf',-3,c.gw+3,-3-o,-3,c.z-1,c.z);box('gf',-3,c.gw+3,T+2,T+2+o,c.z-1,c.z)}
      c.crown(box,'gm',-3,c.gw+3,-3-o,p-3-o,c.z);c.crown(box,'gm',-3,c.gw+3,T+2-p+o,T+2+o,c.z);if(c.row.horns)horns(c,box,T+2+o)}
  };
  // (a breach's heap: lumps of the wall's own material, the tallest a third of the wall; [x0, x1, y0, y1, its share of that])
  const HEAP=[[1,6,2,7,1],[5,11,6,12,.6],[9,15,3,8,.8],[2,7,9,14,.5],[8,13,10,15,.9],[12,16,7,11,.35],[0,4,6,10,.3]];
  const debris=(c,box)=>{const h=Math.max(2,Math.round(c.z*.3)),n=HEAP.length;HEAP.forEach((q,i)=>box('db',q[0],q[1],q[2],q[3],0,Math.max(1,Math.round(h*HEAP[(i+2*c.v)%n][4]))))};
  PX.DEFENCE={styles:{},skins:{},towers,gates,roof,debris,body,cutPts,grow,pieces};
  // (a walk's boards: a plank's colours (model.js), a top's texture of its own)
  PX.MODEL_EXTRA.materials.boards=PX.ramp?PX.ramp('#8f6c49'):['#ad8a5c','#8f6c49','#6c5040','#52403a'];
  /* (the elves' timber (the owner, 2026-12-26: "their own pale timber wall with green caps and slim posts"): silver wood, each
     kind a brown one's texture (model.js TEX). skins: a wall row's face (its picture's material; its mat still what it is to the
     rules) that names one has every timber part of its models in that wood, its towers' and gates' too (prototype
     gfx/defenceart.js DefenceArt.raw)) */
  Object.assign(PX.MODEL_EXTRA.materials,{elflog:['#ece5d2','#d0c6aa','#a69b80','#6e6652'],elfstakes:['#ece5d2','#d0c6aa','#a69b80','#6e6652'],
    elfplank:['#e2d9c0','#c4b998','#998e72','#66604c'],elfboards:['#dcd2b8','#bdb190','#93886c','#625c48']});
  Object.assign(PX.MODEL_EXTRA.textures,{elflog:'log',elfstakes:'stakes',elfplank:'plank',elfboards:'boards'});
  PX.DEFENCE.skins.elfstakes={log:'elflog',stakes:'elfstakes',logend:'elflog',plank:'elfplank',boards:'elfboards'};
  PX.registerDefenceStyle=(name,rows)=>{if(PX.DEFENCE.styles[name])throw new Error('the defences of '+name+' are registered already');PX.DEFENCE.styles[name]=rows;return rows};
  // ---- the cultures (the owner's sheet of the five cultures' holdings, 2026-12-05; the Horde's roofs steeper, 2026-12-07: a low
  // pyramid as wide as its tower read from above as a flat square)
  // (the parts of a wall's section by culture (doc/CASTLE_PARTS_DESIGN.md §5): the League's batter lower, Karn's tall as if cut
  // from the rock, none on the elves' or the Horde's; no machicolations on theirs either, a gallery the great walls' alone; a
  // hillfort's bank, the elves' a hedge along its crest, not stakes; the elves' palisade of their silver wood, its points capped
  // in green copper, its log towers roofed in it)
  const white={mat:'leagueStone',batter:[4,2]},pale={mat:'sylvanStone',crown:[3,6,5],thick:3,batter:null,mach:null},dark={crown:[11,4,5],batter:[8,3]},
    stakes={mat:'stakes',top:'boards',crownMat:'log',crown:[3,6,0,2],para:4,thick:3,kerb:2,rail:[2,3,4],slit:0,bind:[.3,.72],batter:null,mach:null,gallery:null};
  PX.registerDefenceStyle('vale',{});
  PX.registerDefenceStyle('league',{wall:{stone:white,great:white},tower:{square:{look:'roofed',roof:['pyramid',9,'leagueTeal']},great:{look:'roofed',roof:['pyramid',17,'leagueTeal']},
    gatetower:{look:'roofed',roof:['pyramid',11,'leagueTeal']},corner:{look:'roofed',up:4,roof:['pyramid',13,'leagueTeal']},mid:{look:'roofed',roof:['pyramid',6,'leagueTeal']}}});
  PX.registerDefenceStyle('karn',{wall:{stone:dark,great:dark},tower:{square:{look:'round'},great:{look:'round'},gatetower:{look:'round'},corner:{out:7,up:1},mid:{look:'round',out:3}}});
  PX.registerDefenceStyle('sylvan',{wall:{stone:pale,great:pale,bank:{crownMat:'leaf',crown:[9,5,0],para:3},palisade:{face:'elfstakes',crownMat:'verdigris'}},
    tower:{log:{roof:['pyramid',9,'verdigris']},hoard:{roof:['pyramid',11,'verdigris']},lookout:{roof:['pyramid',14,'verdigris']},square:{look:'spire',out:2,roof:['cone',15,'verdigris']},great:{look:'spire',out:5,up:12,roof:['cone',26,'verdigris'],lamp:'150,230,244'},
    gatetower:{look:'spire',out:3,roof:['cone',19,'verdigris'],mach:null},corner:{look:'spire',out:4,up:4,roof:['cone',22,'verdigris']},mid:{look:'spire',out:1,up:-2,roof:['cone',11,'verdigris']}},
    gate:{gatehouse:{mach:null},greatgate:{mach:null}}});
  PX.registerDefenceStyle('ashgor',{wall:{stone:stakes,great:stakes},tower:{square:{look:'log',mat:'log',roof:['pyramid',16]},great:{look:'legs',mat:'log',up:10,roof:['pyramid',16]},
      gatetower:{look:'log',mat:'log',roof:['pyramid',18]},corner:{look:'legs',mat:'log',up:6,roof:['pyramid',14]},mid:{look:'log',mat:'log',roof:['pyramid',12]}},
    gate:{gatehouse:{look:'house',rise:16,arch:[22,26,'sq'],horns:'bone',mach:null},greatgate:{look:'house',rise:20,arch:[24,30,'sq'],horns:'bone',mach:null}}});
  /* ---- a culture's walls in more than one style (the owner, 2026-12-26: "Re design wall styles a variations", "Also wall textures"): what a
     holding's walls may be built as, one of each list by its place (prototype world/defences.js Defences.look), so two of one culture's
     differ and each is still its culture's. The first of every list its plain one. PX.registerDefenceLooks(culture, {stone, timber: {face:
     its material (null: as its row says), merlon: its merlons' tops (block, cap, saddle, point, tail, step), course: the course under
     its parapet (corbel, bracket, arcade, string), butt: its buttresses (step, slope, round, none)}, towers: what it changes of
     its towers' rows, by type}). Only its look: never its height, its parapet's or its strength */
  const KG=['#a6a8b0','#7c7e88','#5a5c66','#3c3e48'];// (the Clans' granite, build-karn.js)
  Object.assign(PX.MODEL_EXTRA.materials,{valeCoursed:['#c9c4b8','#aaa498','#7f7a74','#55515a'],leagueCoursed:['#fcf9f0','#e6e0d2','#bcb4a6','#827a70'],sylvanSmooth:['#f6f3ea','#dcd9ce','#b1aea6','#74736f'],valeRubble:['#b8a98f','#9b8c73','#7c6f5a','#5b5144'],valeField:['#b9bab6','#9d9f9e','#7e8084','#5c5e68'],valeMortar:['#c4bba6','#aaa28f','#8c8577','#6f695f'],
    leagueLaced:['#fcf9f0','#e6e0d2','#bcb4a6','#827a70'],leagueBrick:['#d99a7c','#ba725a','#904f43','#633836'],karnBlock:KG,karnStrapped:KG,
    sylvanSlab:['#f6f3ea','#dcd9ce','#b1aea6','#74736f'],sylvanInlaid:['#f3f5f4','#d8dbd9','#acb0af','#6f7473'],
    hewnwall:['#a5825a','#876745','#684d34','#493523'],logwall:['#9a7048','#7e5a38','#644428','#4a321e'],wattlewall:['#b0935f','#917547','#6f5735','#4d3c27'],
    elfhewn:['#ece5d2','#d0c6aa','#a69b80','#6e6652'],elfwattle:['#e6dcbd','#c9bd97','#9c9070','#696049']});
  Object.assign(PX.MODEL_EXTRA.textures,{valeCoursed:'coursed',leagueCoursed:'coursed',sylvanSmooth:'smooth',valeRubble:'rubble',valeField:'field',leagueLaced:'laced',leagueBrick:'brick',karnBlock:'block',karnStrapped:'strapped',sylvanSlab:'slab',sylvanInlaid:'inlaid',
    hewnwall:'hewn',logwall:'laidlog',wattlewall:'wattle',elfhewn:'hewn',elfwattle:'wattle'});
  PX.DEFENCE.skins.elfhewn=PX.DEFENCE.skins.elfwattle=PX.DEFENCE.skins.elfstakes;
  // (what else a kind of masonry shows than its own stone: prototype gfx/buildings3d.js Walls3D.other)
  PX.DEFENCE.inlay={valeField:['valeMortar'],leagueLaced:['leagueBrick'],karnStrapped:['iron'],sylvanInlaid:['verdigris'],sylvanSlab:['moss'],hewnwall:['iron'],elfhewn:['iron']};
  PX.DEFENCE.looks={};PX.registerDefenceLooks=(name,L)=>{if(PX.DEFENCE.looks[name])throw new Error('the looks of '+name+' are registered already');PX.DEFENCE.looks[name]=L;return L};
  // (a tower's look never gives it a roof or takes it, nor sets it further out: archers stand on an open top and shoot through slits in a roofed one)
  const cones=(...L)=>Object.fromEntries(L.map(([k,h])=>[k,{look:'spire',roof:['cone',h,'leagueTeal']}]));
  PX.registerDefenceLooks('vale',{stone:{face:['valeCoursed','valeRubble','valeField'],merlon:['cap','block','saddle'],course:['corbel','arcade','string'],butt:['step','slope','round']},
    timber:{face:[null,'logwall','hewnwall'],merlon:['point','block']},towers:[null,{square:{look:'round'},mid:{look:'round'}},{corner:{look:'square'}}]});
  PX.registerDefenceLooks('league',{stone:{face:['leagueCoursed','leagueLaced','leagueBrick'],merlon:['tail','cap'],course:['arcade','bracket'],butt:['none','round','step']},
    timber:{face:[null,'hewnwall'],merlon:['point','block']},towers:[null,cones(['corner',20]),cones(['corner',20],['square',15],['mid',11])]});
  PX.registerDefenceLooks('karn',{stone:{face:['karnBlock','karnStrapped'],merlon:['saddle','step','cap'],course:['bracket','string'],butt:['slope','step']},
    timber:{face:[null,'logwall'],merlon:['point']},towers:[null,{mid:{look:'square'},gatetower:{look:'square'}}]});
  PX.registerDefenceLooks('sylvan',{stone:{face:['sylvanSmooth','sylvanSlab','sylvanInlaid'],merlon:['point','saddle'],course:['arcade','bracket'],butt:['round','none']},
    timber:{face:[null,'elfhewn','elfwattle'],merlon:['point']},towers:[null,{square:{look:'roofed',roof:['pyramid',12,'verdigris']},mid:{look:'roofed',roof:['pyramid',9,'verdigris']}}]});
  PX.registerDefenceLooks('ashgor',{stone:{},timber:{face:[null,'wattlewall','hewnwall'],merlon:['point']},towers:[null,{corner:{look:'log'}}]});
})(window.PX=window.PX||{});
