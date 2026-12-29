'use strict';
/* ---------- PX engine: the Sylvan Court's buildings (the elves; buildmodels.js PX.registerBuildStyle) ---------- */
// The Court redesigned (the owner, 2026-12-24: "Can you redesign the elves buildings?", with a picture for its mood: pale carved stone,
// green copper, pointed arches, slim spires, domes, crystals on mossy ledges; our own designs, after the Sylvan Court High of the
// architecture boards too, doc/concepts/holding-architecture). Before: squat houses of living wood under round-backed leaf roofs.
// Its language now: walls of dressed pale stone (K.wall; the towers' and the ring's own, so a town is one stone), moss at their
// foot; steep roofs of sheet copper gone green (model.js: prof 'sweep', easing out to curled eaves, standing seams, a gold verge),
// slender spires (spire()) and ribbed domes, each ending in a gold needle; slim pinnacles at the corners; pointed arches: doors
// under a carved portal (portal()), tall lancets of blue crystal, a rose in a gable; crystals on stone stems for lanterns; stone
// steps up mossy ledges; banners of moon lavender. Living wood (K.wood) stays for what is built in trees, on stilts or for work:
// treehouses, the swamp's houses, decks, barns, stalls. Living trees stand by the houses, white and rose in blossom on the grass.
// The detail kit (B2, 2026-12-09; doc/BUILDINGS_DESIGN.md): each building's roofs green, sea blue or mossed (a city's bright new
// copper too) by its look, its stone white, moonlit or honeyed; a house's roof steeper or flatter; a lesser wing at its side; a young
// tree or a hedge and a crystal beside it, flower planters at its stair.
(function(PX){
  const {curtain,crag,piece,made,prop:P,watchTurret,detail:DK,yard:YARD,stableYard,herdYard,railPen,stallsAt}=PX.planKit,{Detail,BUILD_DETAIL:BD}=DK;
  // the Court's say (look.sylvan, by climate): its houses' walls, its living wood, its verge, its lantern (a decal) and its crystals'
  // light, its shades (the desert's canvas); a living tree's crown by the climate's species (the map's: grass oak, frost pine, desert
  // palm, swamp willow)
  const SY0={wall:'sylvanStone',wood:'elfwood',vmat:'gold',cloth:'moon',lamp:'LampLeaf',glow:'crystal',shade:null},SY=o=>o.look.sylvan||SY0;
  const CROWN={grass:'oak',frost:'pine',desert:'palm',swamp:'willow'},ST='sylvanStone';
  // a round part under a slender copper spire (rise high; the 3D view's half as high again), a gold needle on its tip; x: prof 'dome' a
  // ribbed dome, and any more of its roof's
  const spire=(Q,o,n,c,r,z,wall,rise,x,p)=>Q.round(n,c,r,z,wall,Object.assign({form:'cone',leaf:true,prof:'spire',tall:1.35,needle:true,rise,mat:o.roofMat},x),p);
  // a pinnacle: a slim shaft of stone and its own little spire (at a corner, by a stair)
  const pinnacle=(Q,o,n,c,z,h)=>spire(Q,o,n,c,1.2,z,ST,h||4,{o:.6,curl:0,lip:0,nh:2},{n:8,fine:true});
  // a door's portal: two shafts and a pointed arch carved over them, standing out of the wall's front (at u, the wall's face v), w wide
  // and z high, a needle on its point
  const portal=(Q,n,u,v,w,z)=>{const h=Math.ceil(w/2),W=w+2,rows=Array.from({length:z+h},(_,i)=>{const y=z+h-1-i,k=y<z?0:Math.min(h,y-z+1);let t='';for(let c=0;c<W;c++){const e=Math.min(c,W-1-c);t+=e===k||e===k-1&&y>=z?'s':'.'}return t});
    Q.cut(n,u-W/2,v,0,rows,{s:ST},{sm:{k:'portal',w,z}})};
  // a pod, the Court's house: dressed stone under a swept copper roof (its verge gold, a needle on its peak), its gable (ax 'v') or its
  // eaves (ax 'u') to the front; an arched door, a lantern by it, tall lancets on every side and a rose in a front gable. s: {n, c, w,
  // d, z, R, ax, sweep, o, wall, roof, dw, door (at, or false), wins (the front's), back (a door), lamp, curl (its needle), pins (a
  // pinnacle at each front corner), tall (its roof that much steeper in the 3D view: the picture's cell has no room for it), portal, grow (its roof by its look's rise: a house's), k (its look's step: a cluster's C.n)}.
  // Returns its plan {u, v, z, R} and its look D (the detail kit's: the next pod of a plan the next look)
  function pod(Q,o,s){const K=SY(o),D=new Detail(o,(s.k|0)+(Q.pk=(Q.pk|0)+1)-1),n=s.n||'h',[cu,cv]=s.c||[0,0],w=s.w,d=s.d,z=s.z||11,ax=s.ax||'v',S=s.sweep!=null?s.sweep:1,
      R0=s.R||Math.round((ax==='v'?w:d)*.85),R=s.grow&&D.on?Math.max(4,Math.round(R0*D.rise)):R0,dk=s.doorKind||'DoorElf',tall=z>=9,
      u=[cu-w/2,cu+w/2],v=[cv-d/2,cv+d/2],at=s.door==null?.5:s.door,win=tall?'WinElf':'WinElfS';
    Q.box(n,u,v,[0,z],s.wall||K.wall,{dw:s.dw});Q.roof(n,'leaf',ax,R,s.roof||o.roofMat,{o:s.o!=null?s.o:2,ov:1,lip:1,sweep:S,curl:1,vmat:K.vmat,prof:'sweep',tall:s.tall,needle:s.curl===false?null:ax==='v'?'f':'b'});
    if(at!==false){Q.dec(n+'.S',dk,at);if(s.portal)portal(Q,n+'po',u[0]+at*w,v[1],PX.modelKit.DECAL[dk][0].length+1,PX.modelKit.DECAL[dk].length-2);
      if(s.lamp!==false&&w>=12)Q.dec(n+'.S',K.lamp,at+(at>.5?-1:1)*(s.portal?7:6)/w,5)}
    const dl=at===false?0:PX.modelKit.DECAL[dk][0].length,clear=x=>at===false||Math.abs(x-at)*w>=(dl+4)/2+1;for(const x of s.wins||(w>=18?[.17,.83]:w>=15?[.2,.8]:[]))if(clear(x))Q.dec(n+'.S',win,x,2);
    if(ax==='v'&&R>=7)Q.dec(n+'.S','WinElfRose',.5,z+(s.portal?3:1),true);
    if(s.back)Q.dec(n+'.N','DoorElf',.5);else Q.dec(n+'.N',win,.5,2);
    for(const k of ['E','W'])for(const x of d>=14?[.3,.7]:[.5])Q.dec(n+'.'+k,win,x,2);
    if(s.pins)for(const e of [0,1])pinnacle(Q,o,n+'pn'+e,[u[e],v[1]],[0,z+1],5);
    return{u,v,z,R,D}}
  // a ledge H high under a plan (u, v): stone, moss along its foot; steps down from it to the front at du between two low blocks
  function plinth(Q,n,u,v,H,du){Q.box(n,[u[0]-1,u[1]+1],[v[0]-1,v[1]+1],[0,H],ST,{top:true});
    for(let i=0;i<H;i++)Q.box(n+'s'+i,[du-3,du+3],[v[1]+1,v[1]+1+(H-i)*1.5],[i,i+1],ST,{top:true});
    for(const s of [-1,1])Q.box(n+'r'+s,[du+s*4-1,du+s*4+1],[v[1]+1,v[1]+3],[0,H],ST,{top:true,topMat:'moss'})}
  // a deck of planks at z over (u, v) and its thin railing of pale wood (a rail on balusters) along the sides named (S, N, E, W); a
  // gap in the front's for a stair ([a, b] along u), and in the west side's (vgap, along v)
  function deck(Q,o,n,u,v,z,sides,gap,vgap,mat){const K={wood:mat||SY(o).wood};Q.box(n,u,v,[z-1,z],mat||'plank',{top:true,thin:true});
    const rows=(L,a0,gp)=>{const top=[],bal=[];for(let i=0;i<L;i++){const g=gp&&a0+i>=gp[0]&&a0+i<gp[1];top.push(g?'.':'r');bal.push(g||!(i%3===0||i===L-1)?'.':'r')}return[top.join(''),bal.join('')]};
    for(const k of sides){const L=Math.round(k==='S'||k==='N'?u[1]-u[0]:v[1]-v[0]);
      if(k==='S'||k==='N')Q.cut(n+k,u[0],k==='S'?v[1]-1:v[0],z,rows(L,u[0],k==='S'&&gap),{r:K.wood});else Q.cut(n+k,v[0],k==='E'?u[1]-1:u[0],z,rows(L,v[0],k==='W'&&vgap),{r:K.wood},{alongV:true})}}
  // a curved brace of bark from a (low) to b (high), rising steeply first, then out (a branch)
  const brace=(Q,n,a,b,mat)=>{const m=[a[0]+(b[0]-a[0])*.3,a[1]+(b[1]-a[1])*.3,a[2]+(b[2]-a[2])*.7];Q.beam(n+'a',a,m,mat||'bark');Q.beam(n+'b',m,b,mat||'bark')};
  // a crystal for a lantern (look.sylvan.glow: blue, the swamp's moon lavender) held in gold on a slender stem of stone h high
  const lantern=(Q,o,n,c,h)=>{const sm={k:'crystal'};Q.box(n,[c[0]-1,c[0]+1],[c[1]-1,c[1]+1],[0,h],ST,{top:true,sm});Q.box(n+'l',[c[0]-1.5,c[0]+1.5],[c[1]-1.5,c[1]+1.5],[h,h+4],SY(o).glow,{top:true,sm})};
  // roots spread over the ground from a trunk's foot at c (r its trunk's radius): a mossed flare, k roots out to L
  function roots(Q,n,c,r,L,k,rot){Q.round(n+'f',c,r+1.6,[0,1.5],'bark',{form:'lid',mat:'moss'});
    for(let i=0;i<k;i++){const a=(rot||0)+i*2*Math.PI/k+(i%2?.3:-.2),l=L*(i%2?.8:1),ca=Math.cos(a),sa=Math.sin(a);Q.beam(n+i,[c[0]+ca*r*.8,c[1]+sa*r*.8,1],[c[0]+ca*l,c[1]+sa*l*.9,0],'bark')}}
  // a living tree at c: a slightly twisted trunk of bark (r) to z, its crown by the climate's species (CROWN) at z0 up, cr wide;
  // its crown leafy (canopy; the frost's snow settles on it), lumps under cones, or flat (tiers of lumps, no cone: a castle's,
  // whose cones are its roofs); bloom: in blossom (a garden's, on the grass); sm:
  // the 3D view stands a tree of the forest's in its place (gfx/crowns3d.js)
  function tree(Q,o,n,c,r,z0,z,cr,flat,bloom){const sp=CROWN[o.env]||'oak',rs=o.seed|0,[cu,cv]=c,m=bloom&&sp==='oak'?'blossom':'canopy',sm={k:'crown',sp,bloom:m==='blossom'},lump=(k,at,rr,za,zb,rise)=>{if(!flat)return Q.round(n+k,at,rr,[za,zb],m,{form:'cone',rise,mat:m,o:0,lip:0},{rough:.5,rs,sm});
      for(let i=0;i<3;i++)Q.round(n+k+'_'+i,at,rr*(1-i*.28),[i?zb+(i-1)*rise/2:za,zb+i*rise/2],m,{form:'lid',mat:m},{rough:.5,rs:rs+i,sm})};
    Q.round(n+'t0',[cu-.4,cv],r,[0,z*.4],'bark',null,{sm});Q.round(n+'t1',[cu+.4,cv-.4],r*.9,[z*.4,z*.75],'bark',null,{sm});Q.round(n+'t2',[cu,cv-.8],r*.8,[z*.75,z],'bark',null,{sm});
    const bv=cv-cr*.12;if(sp==='pine'){lump('c0',[cu,bv],cr*.44,z0,z0+2,Math.round(cr*.4));lump('c1',[cu,bv],cr*.32,z0+5,z0+6,Math.round(cr*.35));lump('c2',[cu,bv],cr*.2,z0+9,z0+10,Math.round(cr*.3))}
    else if(sp==='palm'){lump('c0',[cu,cv-1],cr*.2,z0+2,z0+4,2);for(let i=0;i<6;i++){const a=i*Math.PI/3+.4,ca=Math.cos(a),sa=Math.sin(a);Q.beam(n+'fr'+i,[cu+ca*2,cv-1+sa*2,z0+4],[cu+ca*cr*.5,cv-1+sa*cr*.4,z0],m,0,sm)}}
    else if(sp==='willow'){lump('c0',[cu,bv],cr*.44,z0,z0+3,Math.round(cr*.18));for(let i=0;i<7;i++){const a=i*2*Math.PI/7+.2,ca=Math.cos(a),sa=Math.sin(a);if(sa>.3)continue;Q.box(n+'w'+i,[cu+ca*cr*.4-1,cu+ca*cr*.4+1],[bv+sa*cr*.4-1,bv+sa*cr*.4+1],[z0-5+(i%2),z0],m,{top:true,sm})}}
    else{lump('c0',[cu,cv-5],cr*.3,z0+2,z0+4,Math.round(cr*.12));for(const k of [-1,1]){lump('c'+k,[cu+k*cr*.3,cv-1.5],cr*.2,z0-1,z0+1,Math.round(cr*.1));Q.beam(n+'b'+k,[cu+k,cv-1,z-4],[cu+k*cr*.25,cv-1.5,z0],'bark',0,sm)}}}
  // the ground a house stands on, its plan (u, v), its door at du: a root plinth and its root stair; in the swamp (o.stilts) posts of
  // bark, a deck round it and a boardwalk stepping down from the front. Sets Q.lift to the floor
  function footing(Q,o,n,u,v,du){if(!o.stilts){plinth(Q,n,u,v,2,du);Q.lift=2;return}const H=4;
    for(const [a,b] of [[u[0],v[0]],[u[1]-2,v[0]],[u[0],v[1]-2],[u[1]-2,v[1]-2]])Q.box(n+'p'+a+b,[a,a+2],[b,b+2],[0,H],'bark',{top:true});
    Q.box(n+'d',[u[0]-1,u[1]+1],[v[0]-1,v[1]+3],[H-1,H],'plank',{top:true,thin:true});for(let i=0;i<H-1;i++)Q.box(n+'w'+i,[du-2,du+2],[v[1]+3+(H-2-i)*1.6,v[1]+4.6+(H-2-i)*1.6],[i,i+1],'plank',{top:true});Q.lift=H}
  // a shade (the desert's): a leaf's arch of canvas (look.sylvan.shade) on four posts of bark over (u, v), z high
  function shade(Q,o,n,u,v,z){const K=SY(o);for(const a of [u[0],u[1]-1])for(const b of [v[0],v[1]-1])Q.box(n+a+'_'+b,[a,a+1],[b,b+1],[0,z],'bark',{top:true});
    Q.box(n,u,v,[z,z+1],K.shade,{thin:true,keep:1});Q.roof(n,'leaf','u',3,K.shade,{o:1,ov:0,lip:1,sweep:1,curl:1,vmat:K.vmat})}
  // a plan's materials swapped (the generic plans in the Court's: timber to bark...)
  const tint=(Q,map)=>{for(const p of Q.parts){if(p.k==='rotor')for(const k in p.mats)if(map[p.mats[k]])p.mats[k]=map[p.mats[k]];if(map[p.wall])p.wall=map[p.wall];if(p.topMat&&map[p.topMat])p.topMat=map[p.topMat];if(p.k==='roof'&&map[p.mat])p.mat=map[p.mat]}};
  // castle walls round a plan (planKit.curtain) in the Court's way: their towers under spires, moss along the walls' tops,
  // banners of moon lavender on the front towers
  const walls=(Q,...a)=>{curtain(Q,...a);for(const p of Q.parts){if(p.k==='tower'&&p.roof&&p.roof.form==='cone'&&!p.rough&&!p.roof.leaf)p.roof=Object.assign({},p.roof,{leaf:true,prof:'spire',tall:1.35,needle:true});if(/^cw/.test(p.name))p.topMat='moss'}
    for(const n of ['tSW','tSE'])Q.dec(n+'.S','Banner',.5,3)};
  // (the kit's say on a house (h: its plan {u, v, D}, its stair to the front), from its look: its wing, a lesser pod on the ground at
  // its side s (wing; a cross-gable's chance); on its side t (none where the wing is) a young living tree on a mossed ring, or a living
  // hedge along it and a lantern (a hedge's chance, and where the tree would leave the cell); flower planters either side of its
  // stair (a porch's); free but the wing; all within 14 px of its middle, so a cluster's piece keeps to its cluster). No hedge in the
  // desert (D.green): the tree there, a palm (CROWN), or where it would leave the cell the lantern alone
  function sdress(Q,o,h,s,dw,wing,t){const D=h.D,w=h.u[1]-h.u[0],cu=(h.u[0]+h.u[1])/2;if(!D.on)return;let side=t;
    if(wing&&!o.stilts&&D.may('gable')){pod(Q,o,{n:'xw',c:[cu+s*(w/2+1),(h.v[0]+h.v[1])/2-1],w:7,d:9,z:9,ax:'u',R:6,dw,door:false,wins:[.5],lamp:false,curl:false});if(side===s)side=0}
    const k0=Q.parts.length,e=cu+side*(w/2+4);
    if(side&&Math.abs(e)<=12.5){const edge=Math.abs(e)>11.5;if((edge||D.d.chance(BD.dress.hedge))&&(D.green||edge)){if(D.green)DK.hedge(Q,'kh',[[e,h.v[0]+1],[e,h.v[1]-1]],(o.seed|0)+7);lantern(Q,o,'kl',[e,h.v[1]+2],6)}
      else{Q.round('kr',[e,h.v[1]-3],1.8,[0,1],ST,{form:'lid',mat:'moss'});tree(Q,o,'kt',[e,h.v[1]-3],.9,9,11,8,false,D.v%2)}}
    if(D.may('porch'))for(const a of [-1,1])Q.box('kp'+a,[cu+a*6.5-1.5,cu+a*6.5+1.5],[h.v[1]+1.5,h.v[1]+3.5],[0,2],ST,{top:true,topMat:'flower'});
    DK.free(Q,k0,'ks')}
  // (every plan's last word: the kit's (Detail.finish), then its leaf roofs on walls of their own their building's colour and an
  // eave's shade under them, as finish does a gable)
  function done(Q,o){Detail.finish(Q,o);if(!BD.on||!o.look.detail)return Q;const boxes={},by=new Map(),grp=n=>{const i=n.indexOf('.');return i<0?'':n.slice(0,i)};
    for(const p of Q.parts)if(p.k==='box')boxes[p.name]=p;
    for(const p of Q.parts){if(p.k!=='roof'||p.ak||p.keep||p.form!=='leaf')continue;p.ak=1;const b=boxes[p.on];if(!b||b.thin||b.keep)continue;
      const g=grp(p.on);if(!by.has(g))by.set(g,new Detail(o,by.size));const a=by.get(g).alt(p.mat);if(a)p.alt=a;p.es=BD.eave}
    // (its round parts as its square ones: one stone, one copper)
    for(const p of Q.parts){if(p.k!=='tower'||p.ak||p.rough||/^c?w|^t[SN][EW]/.test(p.name))continue;p.ak=1;const g=grp(p.name);if(!by.has(g))by.set(g,new Detail(o,by.size));const D=by.get(g),
      w=(Q.parts.find(b=>b.k==='box'&&b.wall===p.wall&&b.alt&&grp(b.name)===g)||{alt:D.tint(p.wall)}).alt,a=p.roof&&p.roof.leaf&&D.alt(p.roof.mat);if(w)p.alt=w;if(a)p.roof=Object.assign({},p.roof,{alt:a})}return Q}
  const fin=f=>(Q,o,base)=>{f(Q,o,base);return done(Q,o)},finC=f=>(C,base)=>{f(C,base);done(C.Q,C.o)},
    finAll=(T,cl)=>Object.fromEntries(Object.entries(T).map(([k,f])=>[k,cl?finC(f):fin(f)])),
    finOwn=T=>Object.fromEntries(Object.entries(T).map(([k,t])=>[k,Object.assign({},t,{plan:fin(t.plan)})]));
  // a little pod (a shed, a store): living wood under a copper roof along it, a small arched door
  const hut=(Q,o,n,c,w,d,dw)=>pod(Q,o,{n,c,w,d,z:8,ax:'u',R:6,dw,wall:SY(o).wood,doorKind:'DoorElfPod',lamp:false,wins:[],curl:false});
  // a row of the Court's town houses about (u0, v0) (a cluster's): two of two storeys either side of a narrower pod, their upper
  // floors linked by plank bridges with rope rails
  function rowOf(C,u0,v0){piece(C,'townhouse',[u0-20,v0+13],0);piece(C,'townhouse',[u0+20,v0+13],0);
    made(C,[u0,v0+13],0,Q=>{const dw=Q.home('house','home',1,2);plinth(Q,'pl',[-6,6],[-6,6],2,0);Q.lift=2;pod(Q,Q.o,{w:12,d:12,z:11,ax:'v',R:10,dw,lamp:false,k:C.n,portal:true});Q.lift=0});
    for(const s of [-1,1])made(C,[u0+s*10,v0+13],0,Q=>{Q.box('bd',[-3,3],[-2,2],[12,13],ST,{top:true,thin:true});for(const b of [-2,1])Q.cut('br'+b,-3,b,13,['ssssss','s.ss.s'],{s:ST})})}
  // the Court's stable (a cluster's): stalls of planks under a leaf roof, a trough, hay
  const stableOf=(C,at,w=24,d=10)=>made(C,at,0,Q=>{const K=SY(Q.o),dw=Q.home('stable','stable');Q.box('s',[-w/2,w/2],[-d/2,d/2],[0,w>24?11:10],K.wood,{dw,foot:ST,keep:1});
    Q.roof('s','leaf','u',7,Q.o.roofMat,{o:2,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'b'});for(const a of stallsAt(w))Q.dec('s.S','Barn',a);if(w>24)return;Q.prop('trough',[0,8]);Q.prop('hay',[-9,8],0,1)});

  /* its other openings (the owner, 2026-12-26: "Can you add more variations of roof windows, doors etc to the structures for each theme,
     races, cultures?"; look.detail.kinds), fine pictures (their coarse rows the kit's half): a lancet of one tall light, a gold vein
     branching up it as a leaf's (WinElfL); twin lights side by side under round heads (WinElfT); a door under a pointed head, a
     gold vine climbing its leaves (DoorElfV); a round-headed door, a crescent of moon glass set in it (DoorElfM). Each has lit glass
     (the letter a: the 2D view's night lights it, gfx/nightlights.js nightGlass, as the windows it stands for; the owner, 2026-12-26:
     "Check the new windows lit at night"): a pane at the vein's heart, one in each twin light, the vine's buds, a star by the moon */
  const MORE=(()=>{const rows=(w,h,f)=>Array.from({length:h},(_,r)=>Array.from({length:w},(_,c)=>f(c,r,Math.abs(c-(w-1)/2))).join('')),
      door=(head,leaf)=>rows(14,20,(c,r,x)=>{const t=r<8?(8-r)/8:0,hw=7.2*head(t);return x>hw?'.':x>hw-1.6||r<1?'σ':leaf(c,r,x)});
    return{WinElfL:['....σσ....','...σΧχσ...','..σΧχχξσ..','.σΧχyyχξσ.','.σχχyyξξσ.','σΧχyχχyξξσ','σχyχχχχyξσ','σχχχyyχχξσ','σχχχaaξξξσ','σχχyaayξξσ','σχyχχξξyξσ','σχχχyyξξξσ','σσσσσσσσσσ','.σσσσσσσσ.'],
      WinElfT:['.σσσ..σσσ.','σΧχχσσχχξσ','σΧχχσσχξξσ','σχχχσσχχξσ','σχaaσσaaξσ','σχaaσσaaξσ','σχχχσσχχξσ','σχχξσσχξξσ','σχχξσσχξξσ','σχξξσσχχξσ','σχχξσσχξξσ','σχξξσσξξξσ','σσσσσσσσσσ','.σσσσσσσσ.'],
      DoorElfV:door(t=>1-t**1.6,(c,r)=>c===6||c===7?(r%6>3?'a':r%2?'y':'k'):r>3&&(r%6===1&&(c===4||c===5)||r%6===2&&c===4||r%6===4&&(c===8||c===9)||r%6===5&&c===9)?'y':c%2?'ε':'δ'),
      DoorElfM:door(t=>Math.sqrt(1-t*t),(c,r)=>{const a=Math.hypot(c-6.5,r-8.5),b=Math.hypot(c-8.4,r-7.6);return a<4.1&&b>3.4?'j':(r===6||r===7)&&(c===8||c===9)?'a':r===15&&c===9?'k':c%2?'ε':'δ'})}})();
  PX.registerBuildStyle('sylvan',{
    // the style table (buildmodels.js LOOK0 its shape)
    look:{people:'elf',
      turret:{round:true,w:10,slit:'WinElfS'},roof:'verdigris',rural:null,walls:[ST],frame:null,stone:ST,fort:ST,fieldstone:ST,wood:'plank',boards:['batten','flush'],silo:'plank',felt:null,
      trim:'moon',accent:'moon',ground:null,
      forms:['gable','gable','front','hip'],cones:true,hall:'elfhall',door:'DoorElf',win:'WinElf',finial:'gold',
      // a village's hall of pale stone under a swept copper roof, no chimney, arched door and windows, a lantern by its door
      village:{form:'leaf',prof:'sweep',door:'DoorElf',wall:ST,fmat:'gold',chim:false,foot:false,pick:['WinElf'],win:'WinElf',vmat:'gold',lamp:['LampLeaf',.6,5],goods:['sacks','crate']},
      elfhall:{wall:ST,vmat:'gold'},treehouse:{leafy:true},
      sylvan:SY0,
      // the desert: its stone honeyed, canvas shades; the frost: ice crystals, the snow on the copper; the swamp: houses of living wood on
      // stilts, boardwalks, crystals of moon lavender
      desert:{sylvan:{shade:'canvas'}},swamp:{sylvan:{wall:'elfwood',glow:'moon'}},frost:{sylvan:{lamp:'LampSylvanIce',glow:'ice'}},
      // the detail kit's say (buildmodels.js Detail): copper roofs by look (green, sea blue, mossed; a city's bright new copper too),
      // the stone white, moonlit or honeyed; no jetty, no chimneys, its own signs
      detail:{roofs:[{verdigris:['','sea','mossed']},{verdigris:['','sea','mossed']},{verdigris:['','sea','mossed','new']}],
        walls:{[ST]:['','moon','honey'],elfwood:['','moon','honey']},kinds:{WinElf:['','WinElfL','WinElfT'],DoorElf:['','DoorElfV','DoorElfM']},tops:[1,1,1].map(()=>({gable:[{},{},{clip:.35}],hip:[{},{gablet:.4}]})),jetty:false,chimneys:false,signs:null,hedges:true}},
    // its own types (any culture can build them; their plan the generic)
    own:{types:finOwn({
      // a treehouse (the owner's plan, 2026-10-22): the tree its spine, a thick, slightly twisted trunk from the middle of the cell,
      // big roots spread at its foot, a broad crown on top by the climate's species; a pod wrapping the trunk at mid-height (its own
      // look: the Court's pale living wood under a leaf roof tucked under the crown, an arched window, a warm door; another culture's
      // its wall and roof) on a round deck with a thin railing, held by curved branch braces; root steps winding up round the trunk,
      // a moon lantern hanging from the crown; the pod on the trunk's east or west by the seed. One model turned: the trunk stays, the
      // pod and the stair turn round it
      // (2026-11-08, the owner: as the sites, in three looks by its dice: this; a round pod ringing the trunk under a leaf cone, on a
      // ring deck held by braces all round, a stair up the front, a lantern; or two younger trees, a pod slung between them on a deck
      // with its railing and planters, a rope ladder down, a lantern hanging from each crown)
      treehouse:{cell:32,dwellings:2,look:{leafy:false},plan(Q,o){const dw=Q.home('treehouse','home'),leafy=o.look.treehouse.leafy,K=SY(o),H=8,rw=leafy?K.wood:'timber',L=o.d.chance(.5)?1:-1,U=(a,b)=>L>0?[a,b]:[-b,-a],lk=o.d.int(0,2);
        if(lk===1){const c=[0,-1];roots(Q,'rt',c,2.6,9,6,.5);for(let i=0;i<4;i++){const a=Math.PI*(.25+i*.5),ca=Math.cos(a),sa=Math.sin(a);brace(Q,'bf'+i,[ca*2.5,-1+sa*2.5,1],[ca*7.5,-1+sa*7,H-1],rw)}
          Q.round('dk',c,9,[H-1,H],'plank',{form:'lid',mat:'plank'});Q.round('rl',c,9,[H+1,H+2],rw,null);Q.lift=H;
          Q.round('h',c,6,[0,10],leafy?K.wood:o.wall,Object.assign({form:'cone',rise:leafy?7:4,mat:o.roofMat},leafy?{leaf:true,prof:'spire',tall:1.2}:null),{dw});Q.dec('h.S',leafy?'DoorElfPod':'Door',.5);if(leafy)for(const a of [.15,.85])Q.dec('h.S','WinElf',a,3);for(const k of ['E','W','N'])Q.dec('h.'+k,leafy?'WinElf':o.look.win,.5,3);
          Q.lift=0;tree(Q,o,'tr',c,2.4,23,26,22);for(let i=0;i<H-1;i++)Q.box('st'+i,[-2,2],[8+(H-2-i)*1.4,9.4+(H-2-i)*1.4],[i,i+1],'bark',{top:true,topMat:i?null:'moss'});
          lantern(Q,o,'ln',[8,10],6);Q.dec('trt0.S','Ivy',.5,0);return}
        if(lk===2){for(const s of [-1,1]){const c=[s*8,-4];roots(Q,'r'+s,c,1.8,5,4,s);tree(Q,o,'t'+s,c,1.8,18,20,15);brace(Q,'bf'+s,[s*7,-3,2],[s*4,1,H-1],rw);
            Q.box('lr'+s,[s*11-.5,s*11+.5],[-1.5,-.5],[13,18],'rope',{thin:true});Q.box('ln'+s,[s*11-1,s*11+1],[-2,0],[10,13],K.glow,{top:true,topMat:'gold',sm:{k:'lamp'}})}
          deck(Q,o,'dk',[-10,10],[-4,5],H,['S','E','W'],[-2,2]);for(const s of [-1,1])Q.box('pt'+s,[s*7.5-1.5,s*7.5+1.5],[2,4],[H,H+1.5],'bark',{top:true,topMat:'flower'});
          Q.lift=H;if(leafy)pod(Q,o,{w:10,d:7,c:[0,-1],z:8,ax:'u',R:6,wall:K.wood,dw,wins:[],lamp:false,doorKind:'DoorElfPod',curl:false});
          else{Q.box('h',[-5,5],[-4.5,2.5],[0,8],o.wall,{dw});Q.roof('h','gable','u',5,o.roofMat,{lip:1,o:2,ov:1});Q.dec('h.S','Door',.5);for(const k of ['E','W','N'])Q.dec('h.'+k,o.look.win,.5,3)}
          Q.lift=0;Q.cut('ld',-1.5,5,0,Array.from({length:H-1},(_,i)=>i%2?'r.r':'rbr'),{r:'rope',b:'bark'},{dv:1});lantern(Q,o,'lp',[5,10],6);Q.prop('crate',[-5,9],0,1.2);return}
        roots(Q,'rt',[0,-1],2.6,8,5,.9);
        for(const b of [-3,5.5])brace(Q,'bf'+b,[2*L,b<0?-2:0,1],[10*L,b,H-1],rw);
        deck(Q,o,'dk',U(-1,11.5),[-4.5,7.5],H,['S',L>0?'E':'W']);
        Q.lift=H;if(leafy)pod(Q,o,{w:9,d:9,c:[6*L,1],z:9,ax:'v',R:8,wall:K.wood,dw,wins:[],lamp:false,doorKind:'DoorElfPod'});
        else{Q.box('h',U(1.5,10.5),[-3.5,5.5],[0,9],o.wall,{dw});Q.roof('h','gable','v',5,o.roofMat,{lip:1,o:2,ov:2});Q.dec('h.S','Door',.5);for(const k of ['E','W','N'])Q.dec('h.'+k,o.look.win,.5,3)}
        Q.lift=0;tree(Q,o,'tr',[0,-1],2.6,19,22,26);
        // (root steps winding up round the trunk's other side to the deck)
        for(let i=0;i<8;i++){const a=Math.PI*(.55+i*.135),u=L*Math.cos(a)*3.7,v=-1+Math.sin(a)*3.7;Q.box('st'+i,[u-1.2,u+1.2],[v-1.2,v+1.2],[i,i+1],'bark',{top:true,topMat:'moss'})}
        Q.box('lr',U(-10.5,-9.5),[1.5,2.5],[15,19],'rope',{thin:true});Q.box('ln',U(-11,-9),[1,3],[12,15],K.glow,{top:true,topMat:'gold',sm:{k:'lamp'}})}},
      // an elves' hall (W5; redesigned 2026-12-24): a tall gabled hall of pale stone on a ledge, buttresses with pinnacles along it, a
      // swept copper roof with a gold needle at each end, a carved portal, lancets of blue crystal and a rose in its gable, banners.
      // look.elfhall: its wall, its verge (the Court's: pale stone, gold; another culture's: its own wall, no verge)
      // (in three looks by its dice (the owner, 2026-11-08): this; a broad hall crossed by a taller gabled wing at its door; or a
      // round hall under a ribbed copper dome, a slender spire at its shoulder, a banner either side)
      elfhall:{cell:32,dwellings:3,look:{wall:null,vmat:null},plan(Q,o){const dw=Q.home('elfhall','home'),K=o.look.elfhall,wall=K.wall||o.wall,H=2,lk=o.d.int(0,2),cloth=SY(o).cloth,
          roof=(n,ax,r,x)=>Q.roof(n,'leaf',ax,r,o.roofMat,Object.assign({o:2,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'b'},x)),
          stair=(v0,mat)=>{Q.box('s0',[-3,3],[v0,v0+2],[0,1],ST,{top:true});Q.box('s1',[-3,3],[v0,v0+1],[1,2],ST,{top:true});
            for(const s of [-1,1])Q.box('pt'+s,[s*5.5-1.5,s*5.5+1.5],[v0,v0+2],[0,2],ST,{top:true,topMat:mat})};
        if(lk===1){Q.box('pl',[-11,11],[-7,5],[0,H],ST,{top:true});Q.box('pl2',[-6,6],[5,9],[0,H],ST,{top:true});Q.lift=H;
          Q.box('h',[-10,10],[-6,4],[0,9],wall,{dw});roof('h','u',8);Q.box('x',[-4.5,4.5],[-4,8],[0,12],wall,{dw});roof('x','v',11,{o:1,needle:'f'});
          Q.dec('x.S','DoorElf',.5);portal(Q,'po',0,8,8,8);Q.dec('x.S','WinElfRose',.5,14,true);Q.dec('x.N','WinElfRose',.5,13,true);for(const a of [.13,.87])Q.dec('h.S','WinElf',a,1);Q.dec('h.N','WinElf',.3,1);Q.dec('h.N','WinElf',.7,1);
          for(const k of ['E','W']){Q.dec('h.'+k,'WinElf',.5,1);Q.dec('x.'+k,'Banner',.75,4)}
          for(const s of [-1,1])pinnacle(Q,o,'pn'+s,[s*10,4],[0,10],5);Q.lift=0;stair(9,'flower');for(const s of [-1,1])lantern(Q,o,'ln'+s,[s*9,9],6);return}
        if(lk===2){Q.round('pl',[0,-1],9.5,[0,H],ST,{form:'lid',mat:ST});Q.lift=H;
          spire(Q,o,'h',[0,-1],7.5,[0,11],wall,9,{prof:'dome',tall:1.15},{dw});spire(Q,o,'t',[-6,-6],2.6,[0,17],wall,8,null,{dw});Q.dec('t.S','WinElfS',.5,12);
          Q.box('en',[-3.5,3.5],[4,8],[0,9],wall,{dw});roof('en','v',7,{o:1,needle:'f'});Q.lift=0;
          Q.dec('en.S','DoorElfPod',.5);for(const k of ['E','W','N'])Q.dec('h.'+k,'WinElf',.5,2);for(const k of ['E','W'])Q.dec('h.'+k,'Banner',.35,4);
          stair(8.5,'flower');for(const s of [-1,1])lantern(Q,o,'ln'+s,[s*9,6],6);return}
        const D=new Detail(o,0),w=12,v1=7,z=11,R=D.on&&o.look.sylvan?Math.round(12*D.rise):12;
        Q.box('pl',[-w/2-1,w/2+1],[-v1-1,v1+1],[0,H],ST,{top:true});Q.lift=H;
        Q.box('h',[-w/2,w/2],[-v1,v1],[0,z],wall,{dw});roof('h','v',R);
        for(const a of [-1,1])for(const b of [-1,1])pinnacle(Q,o,'pn'+a+b,[a*(w/2+.4),b*v1],[0,z+2],5);
        Q.dec('h.S','DoorElf',.5);portal(Q,'po',0,v1,8,8);Q.lift=0;Q.dec('h.S','LampLeaf',.87,7);Q.dec('h.S','WinElfRose',.5,z+5,true);Q.dec('h.N','WinElfRose',.5,z+4,true);Q.dec('h.N','WinElf',.5,3);
        for(const k of ['E','W']){Q.dec('h.'+k,'WinElf',.2,3);Q.dec('h.'+k,'WinElf',.8,3);Q.dec('h.'+k,'Banner',.5,3)}
        Q.box('s0',[-3,3],[v1+1,v1+3],[0,1],ST,{top:true});Q.box('s1',[-3,3],[v1+1,v1+2],[1,2],ST,{top:true});
        for(const s of [-1,1])Q.box('rt'+s,[s*4.5-1,s*4.5+1],[v1+1,v1+3],[0,2],ST,{top:true,topMat:'moss'});
        if(o.look.sylvan)sdress(Q,o,{u:[-w/2,w/2],v:[-v1,v1],D},D.v%2?1:-1,dw,true,D.v%2?-1:1)}},
      // a spire (the elves', W5; redesigned 2026-12-24; 64 px since 2026-12-26: it stood two men tall): a slender round tower of
      // pale stone on a mossed foot, three men to its gallery with four pinnacles, a narrower drum of lancets over that and a tall
      // copper spire, a gold needle on its tip
      spire:{cell:64,dwellings:0,plan(Q,o){const dw=Q.home('spire','worship');Q.round('rf',[0,0],9,[0,3],ST,{form:'lid',mat:'moss'});
        Q.round('s',[0,0],6.5,[0,24],ST,{form:'lid',mat:ST},{dw});Q.round('bal',[0,0],8.5,[22.5,24],ST,{form:'lid',mat:ST});for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])pinnacle(Q,o,'pn'+a+b,[a*5.6,b*5.6],[24,27],5);
        spire(Q,o,'dr',[0,0],4.5,[24,32],ST,13,{tall:1.5},{dw});Q.dec('s.S','DoorElf',.5);for(const k of ['E','W','N']){Q.dec('s.'+k,'WinElf',.5,5);Q.dec('s.'+k,'WinElf',.5,14)}
        Q.dec('s.S','WinElf',.5,14);for(const k of ['S','E','W','N'])Q.dec('dr.'+k,'WinElfS',.5,2)}},
    })},
    // its plans for the shared types, clusters and centres: (Q, o, base), (C, base), {tier: {type} or {kind}}
    types:finAll({
      // --- the 16 px objects: the Court's posts of bark; a stall under a leaf-shaped awning, a tent under a leaf arch of canvas ---
      well(Q,o,base){base(Q,o);tint(Q,{timber:'elfwood'})},
      signpost(Q,o,base){base(Q,o);tint(Q,{timber:'bark',plank:SY(o).wood})},
      cart(Q,o,base){base(Q,o);tint(Q,{timber:'bark'})},
      wagon(Q,o,base){base(Q,o);tint(Q,{timber:'bark'})},
      // a market stall: a counter of pale wood and its goods under an awning shaped as a leaf (moon lavender, leaf or canvas) on posts
      // of bark, a crate or sacks by it
      stall(Q,o){const d=o.d,K=SY(o),dw=Q.home('stall','trade'),aw=K.shade||d.pick(['moon','leaf','moon']);
        Q.box('ct',[-5,5],[0,3],[0,3],K.wood,{dw,top:true,topMat:d.pick(['crop','linen','gold','flower']),keep:1});
        for(const [a,b] of [[-6,-3],[5,-3],[-6,3],[5,3]])Q.box('po'+a+b,[a,a+1],[b,b+1],[0,6],'bark',{top:true});
        Q.box('aw',[-6,6],[-3.5,4],[6,7],aw,{thin:true,keep:1});Q.roof('aw','leaf','u',4,aw,{o:1,ov:0,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep'});Q.dec('ct.S','Goods',.5,0);
        Q.prop(d.pick(['crate','sacks','barrel']),[-3,-1],0,1)},
      // a tent: cloth under a leaf's arch, its verge moon lavender, its flap to the front
      tent(Q,o){const d=o.d,K=SY(o),c=d.pick(['canvas','canvas','linen']),dw=Q.home('tent','home');
        Q.box('t',[-5.5,5.5],[-4.5,4.5],[0,2],c,{dw,keep:1});Q.roof('t','leaf','v',8,c,{o:0,ov:0,lip:1,sweep:1,curl:1,vmat:'moon',prof:'sweep',needle:'f'});Q.dec('t.S','Flap',.5,2,true);Q.prop('crate',[5.5,4.5],0,1)},

      // --- 32 px: the houses ---
      // a residence (2 households), in three looks by its dice: a tall gable to the front, a pinnacle at each corner and a carved portal;
      // its eaves to the front, a slim gabled bay with the door in it; or a round house under a spire, a low wing at its side. All of
      // pale stone on a mossy ledge under swept copper; better levels a crystal on its stem and herb beds; the desert's a canvas
      // shade; the swamp's of living wood on stilts
      cottage(Q,o){const d=o.d,lv=o.lv,dw=Q.home('cottage','home',lv>=3?2:1),k=d.int(0,2),K=SY(o);let h;
        if(k===2&&!o.stilts){Q.round('pl',[-2,0],8,[0,2],ST,{form:'lid',mat:ST});Q.lift=2;const D=new Detail(o,0);
          spire(Q,o,'h',[-2,0],6.5,[0,10],K.wall,Math.round(11*(D.on?D.rise:1)),null,{dw});
          pod(Q,o,{n:'xw',c:[6,-1],w:9,d:9,z:8,ax:'u',R:7,dw,door:false,wins:[.6],lamp:false});
          Q.box('en',[-5.5,1.5],[4,7.5],[0,8],K.wall,{dw});Q.roof('en','leaf','v',7,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'f'});Q.dec('en.S','DoorElfPod',.5);
          for(const a of ['W','N'])Q.dec('h.'+a,'WinElf',.5,2);Q.lift=0;for(let i=0;i<2;i++)Q.box('st'+i,[-4.5,.5],[7.5,7.5+(2-i)*1.5],[i,i+1],ST,{top:true});h={u:[-8.5,10],v:[-6.5,6.5],D}}
        else if(k===1){footing(Q,o,'pl',[-9,9],[-6,6],0);h=pod(Q,o,{w:18,d:12,z:10,ax:'u',R:9,dw,door:false,wins:[.14,.86],lamp:false,grow:true});
          const v1=8;Q.box('en',[-4,4],[-1,v1],[0,11],K.wall,{dw});Q.roof('en','leaf','v',9,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'f'});Q.dec('en.S','DoorElf',.5);Q.dec('en.S','WinElfRose',.5,11,true);Q.lift=0}
        else{footing(Q,o,'pl',[-6.5,6.5],[-7.5,7.5],0);h=pod(Q,o,{w:13,d:15,z:11,ax:'v',R:12,dw,portal:!o.stilts,pins:!o.stilts,grow:true});Q.lift=0}
        if(K.shade)shade(Q,o,'sh',[8,14],[3,13],7);
        if(lv>=2){lantern(Q,o,'ln',[-11,11],6);if(k!==2)Q.bed([-14,-10],[-6,4],'crop')}
        // (its wing to the east but beside a shade, the tree or hedge on its free side)
        sdress(Q,o,h,1,dw,k===0&&!K.shade,k===2?0:K.shade?(lv>=2?0:-1):lv>=2?1:-1)},
      // a house of two storeys (3 households): pale stone on a mossy ledge, an arched door below, lancets over it, a balcony of stone
      // on brackets before the upper door, a steep copper gable; a round stair turret at its back corner under a spire
      townhouse(Q,o){const K=SY(o),d=o.d,dw=Q.home('townhouse','home',2),w=15,dd=13,e=d.pick([-1,1]),da=e<0?.68:.32;footing(Q,o,'pl',[-w/2,w/2],[-dd/2,dd/2],(da-.5)*w);const L=Q.lift;
        const h=pod(Q,o,{w,d:dd,z:19,ax:'v',R:8,tall:1.35,dw,door:da,lamp:false,wins:[1-da],grow:true});Q.dec('h.S','DoorElfPod',.5,11);for(const x of [.16,.84])Q.dec('h.S','WinElfS',x,12);for(const k of ['E','W','N'])for(const x of [.3,.7])Q.dec('h.'+k,'WinElfS',x,12);
        for(const s of [-1,1])brace(Q,'bc'+s,[s*3.5,dd/2,7],[s*3.5,dd/2+2.5,10],ST);deck(Q,o,'bc',[-4.5,4.5],[dd/2,dd/2+3],11,['S','E','W'],null,null,ST);
        if(!o.stilts)spire(Q,o,'tu',[e*(w/2),-dd/2+.8],2.8,[0,21],K.wall,8,null,{dw});Q.lift=0;
        sdress(Q,o,{u:[-w/2,w/2],v:[-dd/2,dd/2],D:h.D},1,dw,false,0)},
      // a fisher's hut: a pod on bark stilts, its deck round the front with a railing and a boardwalk down; its net on a rack beside
      fisherhut(Q,o){const K=SY(o),dw=Q.home('fisherhut'),H=4;for(const [a,b] of [[-7,-6],[5,-6],[-7,6],[5,6]])Q.box('p'+a+b,[a,a+2],[b,b+2],[0,H],'bark',{top:true});
        deck(Q,o,'dk',[-8,8],[-7,10],H,['S','E','W'],[-2.5,2.5]);Q.lift=H;pod(Q,o,{w:12,d:9,c:[0,-2.5],z:10,ax:'u',R:7,tall:1.15,wall:K.wood,dw,wins:[]});Q.lift=0;
        for(let i=0;i<H-1;i++)Q.box('bw'+i,[-2,2],[10+(H-2-i)*1.6,11.6+(H-2-i)*1.6],[i,i+1],'plank',{top:true});
        for(const b of [-4,4])Q.beam('np'+b,[11,b,0],[11,b,8],'bark');Q.cut('nt',-3,10.5,1,['nnnnnnn','n.n.n.n','nnnnnnn','n.n.n.n','nnnnnnn','n.n.n.n','.nnnnn.'],{n:'net'},{alongV:true});lantern(Q,o,'ln',[-11,8],7)},
      // a moon shrine (the Court's chapel): a slender hall of pale stone on a ledge, buttressed, under a tall copper roof, a round bell
      // turret over its front under a spire, a rose under it, banners of moon lavender; crystals at its stair
      chapel(Q,o){const K=SY(o),dw=Q.home('chapel','worship'),w=11,dd=15,z=11,R=11;plinth(Q,'pl',[-w/2,w/2],[-dd/2,dd/2],2,0);Q.lift=2;
        pod(Q,o,{w,d:dd,z,ax:'v',R,dw,lamp:false,curl:false,wins:[],portal:true,pins:true});for(const k of ['E','W']){Q.dec('h.'+k,'Banner',.5,3);for(const e of [.02,.5])pinnacle(Q,o,'bt'+k+e,[(k==='E'?1:-1)*(w/2+.6),-dd/2+e*dd],[0,z],3)}
        spire(Q,o,'bc',[0,dd/2-3],2.2,[z+R-7,z+R],K.wall,7,null,{dw});Q.dec('bc.S','WinElfS',.5,1);
        Q.lift=0;for(const s of [-1,1])lantern(Q,o,'l'+s,[s*8,dd/2+4],6)},
      // a warden's lookout (the Court's tower; the owner, 2026-12-26: twice as tall, a base, a middle and a top): a slender round tower
      // of pale stone on a mossed foot, a broader base with its door, a ring course midway up the shaft, a gallery on brackets round
      // its top with its railing, an open lantern of slim columns over it under a copper spire
      tower(Q,o){const K=SY(o),dw=Q.home('tower','defence'),H=o.low?22:30,g=o.low?10.6:6.6;Q.flag=true;Q.round('rf',[0,0],7,[0,2],ST,{form:'lid',mat:'moss'});
        Q.round('tb',[0,0],5.6,[0,9],ST,{form:'lid',mat:ST},{dw});Q.round('t',[0,0],4.6,[9,H],ST,{form:'lid',mat:ST},{dw});Q.round('mr',[0,0],5.1,[H-12,H-11],ST,{form:'lid',mat:ST});Q.round('cr',[0,0],5.6,[H-2,H-1],ST,{form:'lid',mat:ST});Q.round('gl',[0,0],g,[H-1,H],ST,{form:'lid',mat:ST});Q.round('rl',[0,0],g,[H+2,H+3],ST,null);
        for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,c=Math.cos(a),q=Math.sin(a);Q.round('bl'+i,[c*(g-.3),q*(g-.3)],.5,[H,H+2],ST,null,{n:4,fine:true});if(i%2===0||i<4)Q.round('co'+i,[c*3.6,q*3.6],.7,[H,H+6],ST,null,{n:6,fine:true})}
        spire(Q,o,'lk',[0,0],4.2,[H+6,H+7],ST,9,{o:1});Q.dec('tb.S','DoorElf',.5);for(const k of ['E','W','N'])Q.dec('t.'+k,'WinElfS',.5,4);for(const z of [3,H-17])Q.dec('t.S','WinElfS',.5,z);Q.box('st0',[-2.5,2.5],[5.5,8.5],[0,1],ST,{top:true})},
      // a warden's flet (the Court's watchtower; the owner, 2026-12-26: "their own pale timber ... with green caps and slim posts"): a
      // round deck on four slim posts of silver wood, braced, a baluster rail round it, slim columns over it under a copper cap, a
      // ladder up its front (the shared log platform is the Horde's)
      watchtower(Q,o){const dw=Q.home('watchtower','defence'),W='elfwood',H=8;Q.flag=true;Q.round('wf',[0,0],6,[0,1],ST,{form:'lid',mat:'moss'});
        for(const [a,b] of [[-3.5,-3.5],[3.5,-3.5],[-3.5,3.5],[3.5,3.5]])Q.round('wp'+a+b,[a,b],.8,[0,H],W,null,{n:6,fine:true,dw});
        brace(Q,'xs',[-3.5,3.5,2],[3.5,3.5,H-1],W);brace(Q,'xn',[3.5,-3.5,2],[-3.5,-3.5,H-1],W);brace(Q,'xe',[3.5,3.5,2],[3.5,-3.5,H-1],W);brace(Q,'xw',[-3.5,-3.5,2],[-3.5,3.5,H-1],W);
        Q.round('dk',[0,0],6.2,[H,H+1],W,{form:'lid',mat:W},{dw});Q.round('rl',[0,0],6.2,[H+3,H+3.6],W,null);
        for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,c=Math.cos(a),q=Math.sin(a);Q.round('bl'+i,[c*5.8,q*5.8],.45,[H+1,H+3],W,null,{n:4,fine:true});if(i%2===0)Q.round('co'+i,[c*4.4,q*4.4],.6,[H+1,H+6],W,null,{n:6,fine:true})}
        spire(Q,o,'cp',[0,0],5.4,[H+6,H+6.6],W,5,{o:1,mat:'verdigris'});Q.cut('ld',-1.5,6.4,0,Array.from({length:H},(_,i)=>i%2?'t.t':'ttt'),{t:W},{dv:2});
        // (the way up: a wicket in the rail at the ladder's head; the owner, 2026-12-26: "make sure structure can bee climbed or access")
        Q.box('wg',[-3,3],[5.3,6],[H+1,H+6],W,{dw});Q.dec('wg.S','Hatch',.5)},
      // a smithy: pale living wood under a leaf roof, its forge open to the front in a stone arch, a great chimney of fieldstone; a leaf
      // awning on bark posts over the anvil, coal and a quenching trough
      smithy(Q,o){const K=SY(o),dw=Q.home('smithy','work');
        Q.box('f',[-11,4],[-8,4],[0,13],K.wall,{dw});Q.roof('f','leaf','u',5,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',tall:1.3,needle:'b'});
        Q.dec('f.S','ForgeS',.64);Q.dec('f.N','DoorElf',.5);Q.dec('f.W','WinElf',.3,3);Q.dec('f.W','WinElf',.7,3);
        Q.chim([6.5,-2],0,20,5);Q.box('aw',[-11,4],[4,7],[12,13],'bark',{thin:true});Q.roof('aw','shed','u',1,o.roofMat,{o:1,ov:0,hi:'b0'});
        for(const a of [-11,3])Q.box('po'+a,[a,a+1.5],[5.5,7],[0,12],'bark',{top:true});Q.prop('anvil',[-9,8]);Q.prop('coal',[7,7])},
      // a garden barn: planks on a bark footing under a tall leaf roof, its great braced doors, a round window in the gable, herb beds
      barn(Q,o){const K=SY(o),g=(o.big|0)/2,h=g?2:0,dw=Q.home('barn','store');Q.box('b',[-9-g,9+g],[-8-g/2,8+g/2],[0,11+h],K.wood,{dw,foot:ST});Q.roof('b','leaf','v',12+(g>>1),o.roofMat,{o:2,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'f'});
        Q.dec('b.S','Barn',.5);Q.dec('b.S','WinElfRose',.5,13+h,true);Q.dec('b.N','DoorElf',.5);for(const k of ['E','W']){Q.dec('b.'+k,'Hatch',.3,4);Q.dec('b.'+k,'WinElf',.7,3)}
        if(o.plain)return;Q.bed([-14-g,-10-g],[-4,10],'crop');Q.prop('hay',[10,11+g/2],0,1.2)},
      // a dry store (the Court's granary): a pavilion raised on posts of bark, moon-lavender guards on them against damp and vermin, a
      // store of pale wood under a leaf roof (or round under a leaf cone), a lantern under its eaves, a stair up to its door
      granary(Q,o){const K=SY(o),d=o.d,dw=Q.home('granary','store'),H=7;
        for(const [a,b] of [[-6,-5],[6,-5],[-6,5],[6,5]]){Q.round('ps'+a+b,[a,b],1.1,[0,H],'bark',null);Q.round('rg'+a+b,[a,b],2.2,[H-2,H-1],K.vmat,{form:'lid',mat:K.vmat})}
        Q.box('fl',[-8,8],[-7,7],[H-1,H],'plank',{top:true,thin:true});Q.lift=H;
        if(o.seed%2){pod(Q,o,{w:13,d:11,z:8,ax:'v',R:10,wall:K.wood,dw,doorKind:'DoorElfPod',lamp:false,wins:[]});Q.dec('h.S',K.lamp,.85,5)}
        else{spire(Q,o,'g',[0,0],6.5,[0,9],K.wood,10,null,{dw});Q.dec('g.S','DoorElfPod',.5);Q.dec('g.S',K.lamp,.85,6);for(const k of ['E','W','N'])Q.dec('g.'+k,'Hatch',.5,4)}
        Q.lift=0;for(let i=0;i<H-1;i++)Q.box('s'+i,[-2,2],[7+(H-2-i)*1.5,8.5+(H-2-i)*1.5],[i,i+1],'plank',{top:true});Q.prop('sacks',[8,10])},
      // a windmill (64 px, 2026-12-26): a round tower of pale living wood four men tall on a mossed root flare under a leaf dome,
      // its sails on the front round the hub
      windmill(Q,o){const K=SY(o),dw=Q.home('windmill','work');Q.round('rf',[0,0],10,[0,2],ST,{form:'lid',mat:'moss'});
        spire(Q,o,'m',[0,0],7.5,[0,25],K.wall,12,{prof:'dome'},{dw});Q.dec('m.S','DoorElf',.5);for(const k of ['N','E','W']){Q.dec('m.'+k,'WinElf',.5,8);Q.dec('m.'+k,'WinElf',.5,16)}
        Q.box('hub',[-1.5,1.5],[6.5,9.5],[20.5,23.5],'bark',{top:true});PX.planKit.sails(Q,0,8,22,18);tint(Q,{timber:'bark'});Q.prop('sacks',[-12,4])},
      // a watermill: a hall of pale living wood under a leaf roof, its wheel turning on its east wall in the race along it, fed by a
      // flume on a post (the flume no further back than the hall: one out at the cell's edge cost the mill a tenth of its height, the fit's)
      watermill(Q,o){const K=SY(o),dw=Q.home('watermill','work');pod(Q,o,{w:14,d:16,c:[3,-3],z:11,ax:'v',R:9,tall:1.2,dw,door:.5});
        Q.bed([11,16],[-15,15],'water');Q.millWheel('wh',12,-3,5,5,K.wood,2,true);Q.box('fl',[11.5,14.5],[-12,-5],[11,12],'plank',{top:true,topMat:'water'});Q.box('fp',[12,14],[-12,-10],[0,11],'bark',{top:true})},
      // a store hall (the Court's warehouse): long, pale living wood under a leaf roof, its wide arched doors, a loft with its hatch and
      // a hoist of bark, a crate on the rope
      warehouse(Q,o){const K=SY(o),dw=Q.home('warehouse','store');Q.box('w',[-11,11],[-8,8],[0,12],K.wall,{dw});Q.roof('w','leaf','u',8,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',tall:1.25,needle:'b'});
        Q.dec('w.S','DoorElfWide',.28);Q.dec('w.S','WinElf',.88,3);Q.dec('w.N','DoorElf',.5);for(const k of ['E','W'])for(const a of [.3,.7])Q.dec('w.'+k,a<.5?'Hatch':'WinElf',a,4);
        Q.box('lf',[2,8],[2,8],[11,16],K.wall,{});Q.roof('lf','leaf','v',4,o.roofMat,{o:1,ov:0,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',tall:1.4});Q.dec('lf.S','Hatch',.5,1);
        Q.box('ho',[4,6],[7,11],[16,18],'bark',{top:true});Q.box('rp',[4.5,5.5],[9.5,10.5],[10,16],'rope',{thin:true});Q.box('hc',[3.5,6.5],[8.5,11.5],[7,10],'plank',{top:true});
        Q.prop('crate',[-9,10]);Q.prop('barrel',[10,10])},

      // --- 64 px ---
      // a tavern: a hall of two storeys of pale living wood on a root plinth under a great leaf roof, its sign and lantern by the door;
      // a terrace of planks before it with its railing, benches and lantern posts; a back wing; a yard in a fence, a shed
      tavern(Q,o){const K=SY(o),dw=Q.home('tavern','inn',2);Q.box('pl',[-28,4],[-2,14],[0,2],ST,{top:true});deck(Q,o,'tr',[-28,4],[14,21],2,['S','E','W'],[-15,-9],null,ST);
        for(const a of [-27,-15,-9,3])Q.box('tp'+a,[a,a+1],[19.5,20.5],[0,1],ST,{top:true});for(const s of [0,1])Q.box('ts'+s,[-15,-9],[21+s*1.5,22.5+s*1.5],[1-s,2-s],ST,{top:true});
        Q.lift=2;pod(Q,o,{n:'h',w:30,d:16,c:[-12,6],z:19,ax:'u',R:8,tall:1.4,dw,door:.5,wins:[.1,.3,.7,.9],portal:true,pins:true});for(const x of [.1,.3,.86])Q.dec('h.S','WinElfS',x,12);spire(Q,o,'tu',[4,-1],3.2,[0,22],K.wall,9,{tall:1.35},{dw});Q.dec('h.S','Sign',.62,11);
        Q.prop('bench',[-22,17]);Q.prop('bench',[-2,17]);Q.lift=0;pod(Q,o,{n:'bw',w:14,d:12,c:[-20,-10],z:11,ax:'v',R:10,dw,door:.5,lamp:false});
        for(const a of [-28,4])lantern(Q,o,'l'+a,[a+(a<0?-1:1),22],7);if(K.shade)shade(Q,o,'sd',[-6,4],[14,21],8);
        Q.fence([[8,18],[28,18],[28,-14]],[[14,20,0]],3);PX.planKit.shed(Q,'sh',[18,-19],16,10,9,o.roofMat);tint(Q,{timber:'bark'});
        Q.prop('trough',[22,-3]);Q.prop('barrel',[25,4]);Q.prop('barrel',[11,-6]);Q.prop('bench',[18,8])},
      // a temple (the Court's church): a long nave of pale stone on a mossy ledge under a steep copper roof, buttresses with pinnacles
      // down its sides, a tall slender tower at its front end, a gallery round it and a needle of a spire over that, a round apse under a
      // ribbed dome; lancets of blue crystal, a rose high in the tower, crystals along the front
      church(Q,o){const K=SY(o),dw=Q.home('church','worship');Q.box('pl',[-24,21],[-11,11],[0,2],ST,{top:true});Q.lift=2;
        Q.box('n',[-9,14],[-8,8],[0,14],K.wall,{dw});Q.roof('n','leaf','u',13,o.roofMat,{o:2,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'f'});
        spire(Q,o,'ap',[14,0],6.5,[0,12],K.wall,9,{prof:'dome'},{dw});
        Q.round('tw',[-16,0],6.2,[0,22],K.wall,{form:'lid',mat:ST},{dw});Q.round('bal',[-16,0],7.6,[21,22],ST,{form:'lid',mat:ST});for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])pinnacle(Q,o,'bp'+a+b,[-16+a*4.9,b*4.9],[22,25],4);
        spire(Q,o,'dr',[-16,0],4.4,[22,29],K.wall,16,{tall:1.4},{dw});for(const k of ['S','E','W','N'])Q.dec('dr.'+k,'WinElfS',.5,1);
        Q.dec('tw.S','DoorElf',.5);Q.dec('tw.S','WinElfRose',.5,13);for(const k of ['E','W','N'])Q.dec('tw.'+k,'WinElf',.5,8);
        for(const k of ['S','N']){for(const a of [.17,.39,.61,.83])Q.dec('n.'+k,'WinElf',a,3);for(let i=0;i<5;i++)pinnacle(Q,o,'bt'+k+i,[-7+i*5,k==='S'?8.7:-8.7],[0,14],4)}
        for(const k of ['E','S','N'])Q.dec('ap.'+k,'WinElf',.5,3);
        Q.lift=0;for(const s of [0,1])Q.box('ts'+s,[-19,-13],[11+s*1.5,12.5+s*1.5],[1-s,2-s],ST,{top:true});for(const u of [-3,10])lantern(Q,o,'l'+u,[u,14],7)},
      // a long hall (4 households): long and low, pale living wood on a root plinth under a leaf roof swept up to its curled ends, its
      // door in the middle and one at the back; a pod of its own beside it, herb beds, a woodpile
      longhouse(Q,o){const K=SY(o),dw=Q.home('longhouse','home');footing(Q,o,'pl',[-24,20],[-2,16],-2);pod(Q,o,{n:'h',w:44,d:18,c:[-2,7],z:16,ax:'u',R:8,tall:1.4,dw,door:.5,back:true,wins:[.1,.28,.72,.9],portal:!o.stilts,pins:!o.stilts});
        Q.lift=0;pod(Q,o,{n:'an',w:10,d:10,c:[-14,-17],z:9,ax:'v',R:9,dw,door:.5,lamp:false,doorKind:'DoorElfPod'});
        Q.bed([4,18],[-24,-14],'crop');Q.prop('woodpile',[24,-16],0);lantern(Q,o,'ln',[-27,20],7);if(K.shade)shade(Q,o,'sh',[22,30],[4,16],8)},
      // a warden's keep (straight on; the Court's castle): a tall hall of pale stone between two slender towers under spires, bridges of
      // stone from them to the great living tree that stands behind it, its roots round its foot; a carved portal, pinnacles, banners;
      // a pool and crystals before it; walls by its fortification, their towers under spires
      keep(Q,o){const K=SY(o),f=o.fort|0,dw=Q.home('keep','hall',3);Q.flag=true;
        roots(Q,'gr',[0,-18],4.5,12,6,.3);tree(Q,o,'gt',[0,-18],4.2,27,31,36,true);
        pod(Q,o,{n:'hl',w:20,d:12,c:[0,-5],z:15,ax:'v',R:13,dw,door:.5,wins:[.16,.84],portal:true,pins:true});Q.dec('hl.S','Banner',.3,8);Q.dec('hl.S','Banner',.7,8);
        for(const s of [-1,1]){spire(Q,o,'t'+s,[s*16,-10],4.2,[0,24],K.wall,13,null,{dw});Q.round('tb'+s,[s*16,-10],5.4,[18,19],ST,{form:'lid',mat:ST});Q.dec('t'+s+'.S','WinElf',.5,10);Q.dec('t'+s+'.S','DoorElfPod',.5);for(const k of ['E','W','N'])Q.dec('t'+s+'.'+k,'WinElfS',.5,12);
          Q.box('bd'+s,s<0?[-13,-4]:[4,13],[-14,-11],[18,19],ST,{top:true,thin:true});Q.cut('br'+s,s<0?-13:4,-11,19,['sssssssss','s..s..s.s'],{s:ST})}
        Q.round('pool',[-12,9],4,[0,1],ST,{form:'water'});for(const s of [-1,1])lantern(Q,o,'ln'+s,[s*7,6],7);tree(Q,o,'yt',[13,8],1.2,8,10,12,false,true);watchTurret(Q,'wt',[21,18],20,o.look.turret);
        if(f)walls(Q,-27,27,-30,26,f,true,1)},
      // a gate (straight on): an arch of pale stone under a copper roof between two warden towers under spires, a walkway with
      // its railing linking their tops over the gate, banners; walls either side
      gatehouse(Q,o){const K=SY(o),st=o.look.fort,dw=Q.home('gatehouse','defence');Q.flag=true;
        Q.box('g',[-9,9],[-6,6],[0,17],K.wall,{dw});Q.roof('g','leaf','u',10,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'b'});Q.dec('g.S','Gate',.5);
        deck(Q,o,'wk',[-10,10],[6,9],17,['S'],null,null,ST);for(const s of [-1,1])brace(Q,'wb'+s,[s*7,6,12],[s*7,8.5,16],ST);
        for(const s of [-1,1]){spire(Q,o,'t'+s,[s*16,0],6.4,[0,25],K.wall,16,null,{dw});Q.round('tb'+s,[s*16,0],7.6,[20,21],ST,{form:'lid',mat:ST});Q.dec('t'+s+'.S','WinElf',.5,12);Q.dec('t'+s+'.S','Banner',.5,3);
          Q.box('w'+s,s<0?[-30,-23]:[23,30],[-4,4],[0,16],st,{top:true,topMat:'moss'})}Q.marks.gate=[0,6,0]},
      // a village's centre (straight on): the hall and green as every culture's (look.village: the Court's hall of pale living wood),
      // moon lanterns by the path; fortified, a hedge of living green round it all (in the desert a low wall of sun-baked adobe), its
      // gate between two lantern posts
      village(Q,o,base){const f=(o.fort|0)>0;base(Q,Object.assign({},o,{fort:0}));tint(Q,{timber:'bark'});for(const s of [-1,1])lantern(Q,o,'lp'+s,[s*5,20],6);
        if(f){const e=29,b=27;for(const [n,u,v] of [['hN',[-e,e],[-b-3,-b]],['hW',[-e,-e+3],[-b-3,b]],['hE',[e-3,e],[-b-3,b]],['hS0',[-e,-6],[b-3,b]],['hS1',[6,e],[b-3,b]]])Q.box(n,u,v,o.env==='desert'?[0,4]:[0,6],o.env==='desert'?'adobe':'canopy',{top:true});
          for(const s of [-1,1])lantern(Q,o,'gp'+s,[s*7.5,b-1.5],9);Q.marks.gate=[0,b,0]}if(SY(o).shade)Q.round('pool',[12,-1],3.5,[0,1],'stone',{form:'water'})},
      // the star court (straight on; a town's centre at 64, a city's or capital's at 128): a great hall of pale stone, its tall gable and
      // carved portal to the front, the star spire rising behind it from a gallery of pinnacles, a lesser spire either side, wings with
      // lancets between them; before it two pools, a crystal in each, trees in blossom, lanterns; walls by its fortification. (Before
      // 2026-12-24 a hall at the foot of a great living tree: the castle's keep still has it)
      citadel(Q,o){const K=SY(o),k=o.capital?2:1,kz=o.capital?1.6:1,Z=z=>Math.round(z*kz),f=o.fort|0,dw=Q.home('citadel','hall',3),tv=-15*k;Q.flag=true;
        Q.box('pl',[-22*k,22*k],[tv-7*k,tv+18*k],[0,2],ST,{top:true});Q.lift=2;
        Q.round('st',[0,tv],6*k,[0,Z(25)],ST,{form:'lid',mat:ST},{dw});Q.round('sg',[0,tv],7.4*k,[Z(24),Z(25)],ST,{form:'lid',mat:ST});for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2;spire(Q,o,'sp'+i,[Math.cos(a)*6.2*k,tv+Math.sin(a)*6.2*k],1.3*k,[Z(25),Z(29)],ST,Z(5),{o:.6,curl:0,lip:0,nh:2},{n:8})}
        spire(Q,o,'sd',[0,tv],4.4*k,[Z(25),Z(31)],ST,Z(17),{tall:1.5,nh:4},{dw});for(const q of ['S','E','W','N']){Q.dec('sd.'+q,'WinElf',.5,1);Q.dec('st.'+q,'WinElf',.5,Z(17))}
        pod(Q,o,{n:'hl',w:14*k,d:16*k,c:[0,tv+9*k],z:Z(14),ax:'v',R:Z(14),dw,door:.5,wins:o.capital?[.15,.85]:[],portal:true,pins:true});for(const x of o.capital?[.32,.68]:[.14,.86])Q.dec('hl.S','Banner',x,Z(8));
        for(const s of [-1,1]){pod(Q,o,{n:'w'+s,w:14*k,d:8*k,c:[s*13*k,tv+3*k],z:Z(9),ax:'u',R:Z(8),dw,door:false,lamp:false,curl:false,wins:o.capital?[.2,.4,.6,.8]:[.35,.7]});
          spire(Q,o,'t'+s,[s*19*k,tv+4*k],3.8*k,[0,Z(20)],ST,Z(13),null,{dw});Q.round('tb'+s,[s*19*k,tv+4*k],4.8*k,[Z(15),Z(15)+1],ST,{form:'lid',mat:ST});for(const q of ['S','E','W','N'])Q.dec('t'+s+'.'+q,'WinElf',.5,Z(8))}
        Q.lift=0;for(let i=0;i<2;i++)Q.box('ss'+i,[-4*k,4*k],[tv+18*k,tv+18*k+(2-i)*1.5],[i,i+1],ST,{top:true});
        for(const s of [-1,1]){Q.round('po'+s,[s*14*k,tv+25*k],4*k,[0,1],ST,{form:'water'});lantern(Q,o,'pc'+s,[s*14*k,tv+25*k],Z(4));lantern(Q,o,'ln'+s,[s*6*k,tv+23*k],Z(6));tree(Q,o,'bt'+s,[s*21*k,tv+33*k],1.3*k,Z(8),Z(10),12*k,false,true)}
        if(o.capital)for(const s of [-1,1])pod(Q,o,{n:'cq'+s,w:14,d:12,c:[s*42,24],z:12,ax:'v',R:12,dw,door:.5,lamp:false,portal:true});
        if(f||o.capital&&!o.ring)walls(Q,-27*k,27*k,(o.capital?-56:-30),27*k,f||3,true,k)},
      // --- 32 px: work places ---
      // a mine: a careful mouth into the hillside (rough rock, its crown mossed), framed by a portal of curved bark posts under a little
      // leaf roof, moon lanterns either side; rails out of it with a cart of ore, spoil
      minehead(Q,o){const K=SY(o),rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',moss=o.env==='desert'?0:.45,dw=Q.home('minehead','work');
        crag(Q,'h',[0,-10],10,7,10,rk,moss,o.seed);crag(Q,'h2',[-10,-2],6,4,6,rk,moss,o.seed+1);crag(Q,'h4',[10,-3],5.5,3,6,rk,moss,o.seed+3);Q.box('a',[-5,5],[-2,4],[0,12],rk,{dw,top:true,topMat:moss?'moss':rk});Q.dec('a.S','Adit',.5,0);
        for(const s of [-1,1])brace(Q,'po'+s,[s*5.5,5,0],[s*4,5,10]);Q.box('lt',[-6.5,6.5],[3.5,6.5],[10,11],K.wood,{top:true});Q.roof('lt','leaf','u',4,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep',needle:'b'});
        for(const s of [-1,1])lantern(Q,o,'ln'+s,[s*9,7],6);Q.rails('r',6,13,0,false);Q.prop('minecart',[0,13],0,1.5);Q.prop('spoil',[-10,10],0,2)},
      // a lumber yard: a fallen tree on the ground, its cut end pale, a work platform beside it under a leaf roof on bark posts, the
      // tool hut, and a careful nursery of saplings in a bed (never a clear-cut: no stumps)
      // (2026-11-08, the owner: as the sites, in three looks by its dice: this; a woodwright's hall, its tall gable and wide doors to
      // the front, boards seasoning in stacks under a leaf lean-to at its side, a log on trestles, the nursery bed; or a round store
      // under a leaf cone (a gold curled leaf), boards seasoning in a stepped stack on bark stickers beside it, logs in a cradle of
      // bark posts, a chopping block, the nursery bed, a lantern)
      lumbershed(Q,o){const K=SY(o),dw=Q.home('lumbershed','work'),lk=o.d.int(0,2),
          nursery=(u0,v0,n)=>{for(let i=0;i<n;i++){const u=u0+(i%2)*4,v=v0+(i>>1)*4;Q.box('sk'+i,[u-.5,u+.5],[v-.5,v+.5],[0,1],'bark',{top:true});Q.round('sa'+i,[u,v],1.5,[1,2],'canopy',{form:'cone',rise:2,mat:'canopy',o:0,lip:0})}};
        if(lk===1){pod(Q,o,{w:13,d:14,c:[-6,-3],z:11,ax:'v',R:11,wall:K.wood,dw,doorKind:'DoorElfWide',lamp:false,wins:[]});Q.dec('h.S','WinElf',.5,11,true);
          for(const [a,b] of [[1,-9],[9,-9],[1,2],[9,2]])Q.box('wp'+a+b,[a,a+1],[b,b+1],[0,8],'bark',{top:true});Q.box('ws',[1,10],[-9,3],[8,9],'bark',{thin:true});Q.roof('ws','leaf','u',3,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat});
          for(let i=0;i<4;i++)Q.box('bd'+i,[2.5,8.5],[-7,1],[i*1.5,i*1.5+1],i%2?K.wood:'plank',{top:true});Q.dec('bd0.S','Logs',.5,0);
          for(const a of [4,11])Q.box('tr'+a,[a,a+1],[6,9],[0,3],'bark',{top:true});Q.box('lg',[3,13],[6.5,8.5],[3,5],'bark',{top:true,topMat:'moss'});Q.box('le',[13,14],[6.5,8.5],[3,5],K.wood,{top:true});
          Q.bed([-14,-8],[7,13],'crop');nursery(-12.5,8.5,4);lantern(Q,o,'ln',[1,8],6);return}
        if(lk===2){spire(Q,o,'h',[7,-4],6,[0,10],K.wood,10,null,{dw});Q.dec('h.S','DoorElfPod',.5);for(const k of ['E','W','N'])Q.dec('h.'+k,'WinElf',.5,4);Q.dec('h.S',K.lamp,.85,5);
          for(let i=0;i<5;i++){const a=i>2?1:0;Q.box('rb'+i,[-13+a,-1-a],[-9,-4],[2*i,2*i+1],K.wood,{top:true});for(const u of [-12.5+a,-7.5,-2.5-a])Q.box('rs'+i+'_'+u,[u,u+1],[-9,-4],[2*i+1,2*i+2],'bark',{top:true})}
          Q.box('ls',[-12,-1],[0,5],[0,4],'log',{top:true,topMat:'logend'});Q.dec('ls.S','Logs',.3,0);Q.dec('ls.S','Logs',.75,0);for(const u of [-13,-1.5])Q.box('lc'+u,[u,u+1.5],[0,5],[0,6],'bark',{top:true});
          Q.bed([3,13],[6,12],'crop');nursery(5,7.5,4);Q.prop('block',[-9,9],0,1.5);lantern(Q,o,'ln',[0,9],6);return}
        Q.box('lg',[-13,4],[5,10],[0,5],'bark',{top:true,topMat:'moss'});Q.box('le',[4,5],[5,10],[0,5],K.wood,{top:true});Q.beam('lb',[-8,7,4],[-11,12,7],'bark');
        deck(Q,o,'wp',[-12,4],[-8,2],2,['W','N']);for(const [a,b] of [[-12,-8],[3,-8],[-12,1],[3,1]])Q.box('sp'+a+b,[a,a+1],[b,b+1],[2,10],'bark',{top:true});
        Q.box('sr',[-12,4],[-8,2],[10,11],'bark',{thin:true});Q.roof('sr','leaf','u',4,o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep'});Q.prop('logs',[-5,-4],0,1,2);Q.prop('stump',[0,-1],0,1,2);
        pod(Q,o,{n:'h',w:8,d:8,c:[10,-4],z:9,ax:'v',R:8,wall:K.wood,dw,doorKind:'DoorElfPod',lamp:false});
        Q.bed([7,14],[4,13],'crop');for(let i=0;i<4;i++){const u=8.5+(i%2)*4,v=6+(i>>1)*4;Q.box('sk'+i,[u-.5,u+.5],[v-.5,v+.5],[0,1],'bark',{top:true});Q.round('sa'+i,[u,v],1.5,[1,2],'canopy',{form:'cone',rise:2,mat:'canopy',o:0,lip:0})}},
      // a quarry's crane in the Court's woods: the crane's mast and jib of bark and pale wood, its hut under a leaf roof
      crane(Q,o,base){base(Q,o);tint(Q,{timber:'bark',plank:SY(o).wood})}}),

    // its layouts (laid out for a south street, turned whole): the Court's grounds earth and moss, never cobbles
    clusters:finAll({
      // a town row: houses of two storeys either side of a narrower pod, their upper floors linked by plank bridges with rope rails;
      // gardens, a shed and a washing line behind
      row(C){rowOf(C,0,0);C.Q.ground=null;const R=C.d;made(C,[R.pick([-16,14]),-20],0,Q=>hut(Q,Q.o,'s',[0,0],12,8,Q.home('shed','store')));
        C.Q.parts.push({k:'bed',name:'g',u:[R.pick([2,-28]),R.pick([2,-28])+14],v:[-30,-24]});P(C,'washing',[R.pick([-6,4]),-12])},
      // a town quarter (128): four rows round a green, its living tree on a mossed plinth with moon lanterns, benches, gardens
      quarter(C){C.Q.ground=null;for(const u of [-32,32])for(const v of [-38,38])rowOf(C,u,v);
        made(C,[0,0],0,Q=>{Q.round('pl',[0,0],7,[0,1],ST,{form:'lid',mat:'moss'});tree(Q,Q.o,'t',[0,0],2.2,15,17,22,false,true);for(const s of [-1,1])lantern(Q,Q.o,'l'+s,[s*11,6],7)});
        P(C,'bench',[-14,12],1);P(C,'bench',[14,12],3);C.Q.parts.push({k:'bed',name:'g1',u:[-60,-44],v:[4,12]},{k:'bed',name:'g2',u:[44,60],v:[-12,-4]})},
      // a hamlet's yard: two pods in a fenced garden, beds, a woodpile, a young living tree, a lantern by the gate
      yard(C,base){base(C);made(C,[18,-17],0,Q=>tree(Q,Q.o,'t',[0,0],1.6,13,15,16));made(C,[8,25],0,Q=>lantern(Q,Q.o,'l',[0,0],6))},
      // a forest garden (the Court's farm): the farmer's pod and a garden barn; terraces of raised beds stepping down to the path,
      // a pergola of hanging baskets, herb beds, two little orchard platforms each round its fruit tree; the desert's water channels
      farmstead(C){const K=SY(C.o),des=!!K.shade;piece(C,'cottage',[-15,-21],0,{lv:1,cut:['prop']});piece(C,'barn',[17,-9],1,{cut:['prop'],big:6});
        made(C,[-18,12],0,Q=>{for(let i=0;i<3;i++)Q.box('t'+i,[-12,12],[-8+i*5,-3+i*5],[0,3-i],'bark',{top:true,topMat:'crop'});
          if(des)for(let i=0;i<2;i++)Q.box('ch'+i,[-12,12],[-3.5+i*5,-2.5+i*5],[0,2.5-i],'stone',{top:true,topMat:'water'})});
        made(C,[2,6],0,Q=>{for(const s of [-1,1])Q.box('pp'+s,[s*5-.5,s*5+.5],[-.5,.5],[0,8],'bark',{top:true});Q.box('pb',[-6,6],[-.5,.5],[8,9],K.wood,{top:true});
          for(const a of [-3,0,3]){Q.box('br'+a,[a-.5,a+.5],[-.5,.5],[6,8],'rope',{thin:true});Q.box('bk'+a,[a-1,a+1],[-1,1],[4,6],'plank',{top:true,topMat:'flower'})}});
        for(const [u,v] of [[10,26],[22,26]])made(C,[u,v],0,Q=>{Q.round('dk',[0,0],4.5,[1,2],'plank',{form:'lid',mat:'plank'});Q.round('rl',[0,0],4.5,[3,4],K.wood,null);tree(Q,Q.o,'t',[0,0],1,7,9,12)});
        C.Q.parts.push({k:'bed',name:'h1',u:[-6,4],v:[18,27]});P(C,'sacks',[-2,0]);made(C,[0,0],0,Q=>{YARD.pail(Q,'p0',[-7,-4]);YARD.trough(Q,'tr',[26,13],7)})},
      // an inn: its hall of two storeys on a root plinth under a leaf roof, the sign and lantern by the door; the stable across the
      // yard (stalls under a leaf roof), barrels, a cart, lanterns
      inn(C){C.Q.ground=null;made(C,[-14,17],0,Q=>{const K=SY(Q.o),dw=Q.home('inn','inn',2);plinth(Q,'pl',[-14,14],[-6.5,6.5],2,0);Q.lift=2;
          pod(Q,Q.o,{n:'h',w:28,d:13,z:18,ax:'u',R:11,dw,door:.5,wins:[.12,.32,.68,.88],portal:true,pins:true});for(const x of [.12,.88])Q.dec('h.S','WinElfS',x,11);Q.dec('h.S','Sign',.68,10);Q.lift=0});
        stableOf(C,[16,-20]);piece(C,'barrels',[-22,-14],0);piece(C,'cart',[22,4],0);made(C,[-24,26],0,Q=>lantern(Q,Q.o,'l',[0,0],7))},
      // a herd's shelter: stalls under a leaf roof on bark posts, a paddock in its fence, a trough, a haystack, a lantern
      pasture(C){piece(C,'barn',[-15,-17],0,{cut:['prop'],plain:true,big:6});stableOf(C,[15,-22],26,11);railPen(C,[[0,28],[30,28],[30,-9],[0,-9],[0,28]],[[6,13,3]]);herdYard(C);piece(C,'haystack',[-20,15],0);made(C,[-4,24],0,Q=>lantern(Q,Q.o,'l',[0,0],6))},
      // a stable's yard: the stalls and the barn under leaf roofs, a lantern on the lane
      stable(C){stableYard(C,stableOf,railPen);made(C,[37.5,33],0,Q=>lantern(Q,Q.o,'l',[0,0],7))},
      // a lumber yard: the fallen tree's work platform, the woodcutter's pod, a second nursery bed of saplings, a woodpile, a cart;
      // never a clear-cut (no stumps)
      lumber(C){piece(C,'lumbershed',[-12,12],0);piece(C,'cottage',[16,-18],0,{lv:1,cut:['prop']});piece(C,'woodpile',[22,10],0);piece(C,'cart',[-20,-4],0);
        made(C,[-16,-20],0,Q=>{Q.bed([-8,8],[-4,4],'crop');for(let i=0;i<6;i++){const u=-6+(i%3)*6,v=-2+(i>>1>0?4:0)*(i>2?1:0);Q.round('sa'+i,[u,v],1.5,[1,2],'canopy',{form:'cone',rise:2,mat:'canopy',o:0,lip:0});Q.box('sk'+i,[u-.5,u+.5],[v-.5,v+.5],[0,1],'bark',{top:true})}})},
      // a weavers' workshop: the weavers' hall, an open weaving porch under a leaf roof with its loom, lines of dyed cloth, dye vats,
      // a bridge of planks with rope rails from the hall to a pod across the yard
      workshop(C){C.Q.ground=null;piece(C,'warehouse',[-12,-6],0);piece(C,'cottage',[18,-20],0,{lv:1,cut:['prop']});
        made(C,[14,12],0,Q=>{const K=SY(Q.o);for(const [a,b] of [[-10,-5],[9,-5],[-10,5],[9,5]])Q.box('p'+a+b,[a,a+1],[b,b+1],[0,9],'bark',{top:true});Q.box('r',[-10,10],[-5,6],[9,10],'bark',{thin:true});
          Q.roof('r','leaf','u',4,Q.o.roofMat,{o:1,ov:1,lip:1,sweep:1,curl:1,vmat:K.vmat,prof:'sweep'});for(const s of [-1,1])Q.box('lp'+s,[s*4-.5,s*4+.5],[-.5,.5],[0,6],'bark',{top:true});
          Q.cut('lm',-4,0,1,['bbbbbbbb','m.m.m.m.','.m.m.m.m','m.m.m.m.','mmmmmmmm'],{b:'bark',m:K.cloth})});
        made(C,[-14,20],0,Q=>{for(const s of [-1,1])Q.box('cp'+s,[s*8-.5,s*8+.5],[-.5,.5],[0,8],'bark',{top:true});Q.box('cl',[-8,8],[-.5,.5],[7,8],'rope',{thin:true});
          ['moon','canvasB','flower','awningG','gold'].forEach((m,i)=>Q.box('c'+i,[-6.5+i*3,-4.5+i*3],[-.5,.5],[3+(i%2),7],m,{thin:true}));
          for(const [u,m] of [[-5,'moon'],[0,'canvasB'],[5,'flower']])Q.round('v'+u,[u,6],1.8,[0,2],'plank',{form:'lid',mat:m})});
        made(C,[5,-14],0,Q=>{Q.box('bd',[-8,8],[-1.5,1.5],[7,8],'plank',{top:true,thin:true});for(const s of [-1,1]){Q.box('bp'+s,[s*4-.5,s*4+.5],[-.5,.5],[0,7],'bark',{top:true});Q.cut('br'+s,-8,s<0?-1.5:.5,8,['rrrrrrrrrrrrrrrr'],{r:'rope'})}})},
      // a market: stalls under leaf-shaped awnings round a green with its living tree on a mossed plinth, moon lanterns, carts, crates
      market(C){C.Q.ground=null;piece(C,'stall',[-18,-18],0);piece(C,'stall',[0,16],0);piece(C,'stall',[18,-18],0);piece(C,'stall',[-24,14],3);piece(C,'stall',[24,14],1);
        made(C,[0,0],0,Q=>{Q.round('pl',[0,0],5.5,[0,1],ST,{form:'lid',mat:'moss'});tree(Q,Q.o,'t',[0,0],1.4,11,13,13,false,true);for(const s of [-1,1])lantern(Q,Q.o,'l'+s,[s*8,5],6);if(SY(Q.o).shade)Q.round('pool',[0,9],3,[0,1],'stone',{form:'water'})});
        piece(C,'cart',[-14,22],0);piece(C,'crates',[14,22],0);piece(C,'barrels',[24,-4],0)},
      // a brewhouse: two storeys of pale living wood under a leaf roof, a rack of drying herbs, its dry store, casks
      brewery(C){made(C,[-8,15],0,Q=>{const dw=Q.home('brewery','work',2);plinth(Q,'pl',[-12,12],[-6.5,6.5],2,-2);Q.lift=2;pod(Q,Q.o,{n:'h',w:24,d:13,z:17,ax:'u',R:11,dw,door:.42,wins:[.12,.8]});Q.dec('h.S','WinElf',.2,10);Q.dec('h.S','WinElf',.8,10);Q.lift=0});
        piece(C,'granary',[16,-16],0,{cut:['prop']});piece(C,'barrels',[20,12],0);piece(C,'barrels',[-20,-16],0);
        made(C,[-4,-16],0,Q=>{for(const s of [-1,1])Q.box('hp'+s,[s*6-.5,s*6+.5],[-.5,.5],[0,8],'bark',{top:true});Q.box('hb',[-6,6],[-.5,.5],[7,8],SY(Q.o).wood,{top:true});for(let i=0;i<4;i++)Q.box('hh'+i,[-4.5+i*3,-3.5+i*3],[-.5,.5],[4,7],'crop',{thin:true})})},
      // a fishery: the fishers' huts on stilts, their nets, a boardwalk pier out over the water with lantern posts, barrels
      fishery(C,base){base(C);C.Q.parts.push({k:'bed',name:'wt',u:[-30,30],v:[22,30],topMat:'water'});
        made(C,[16,20],0,Q=>{Q.box('pr',[-2,2],[-6,9],[1,2],'plank',{top:true,thin:true});for(const v of [-4,2,8])for(const s of [-1,1])Q.box('pp'+v+s,[s*2-.5,s*2+.5],[v-.5,v+.5],[0,1],'bark',{top:true});lantern(Q,Q.o,'l',[3,8],6)})},
      // a camp: tents under leaf arches of cloth round the fire, a moon lantern on its post
      camp(C,base){base(C);made(C,[-10,10],0,Q=>lantern(Q,Q.o,'l',[0,0],6))}},true),
    // the holdings' centres by tier: the generic table (a camp, a hamlet's yard, the village, the town's citadel, the city's at 128,
    // the castle's keep), each the Court's own plan: the great tree hall for a town and a city, the warden's keep for a castle
    centres:{},
    // its own materials, decal letters and decals (model.js, through PX.MODEL_EXTRA): silver birch (the frost's wood), ice lanterns
    textures:{sylvanStone:'ashlar',verdigris:'copper',blossom:'canopy',elfdoor:'plank'},
    // (dressed pale stone (the towers', the walls' and the houses'), copper gone green, crystals, blossom, their sea-green doors)
    materials:{sylvanStone:['#f6f3ea','#dcd9ce','#b1aea6','#74736f'],verdigris:['#a9dcc6','#6ab39d','#437f78','#2b5350'],crystal:['#eafcff','#a2e2f4','#56a6dc','#2f63a8'],
      blossom:['#ffe3ee','#f3b4cc','#cf7fa4','#86506f'],elfdoor:['#6cb4b0','#3f8a8c','#2c6068','#1d3f48']},
    // (the kit's copper roofs and stone by look: look.detail)
    alts:{verdigris:{sea:['#a8d2e0','#6ba3bc','#446f8c','#2b4860'],mossed:['#c0d8a0','#86ae78','#587e5a','#365040'],new:['#f0c49a','#cc8f64','#96603f','#5c3a2c']},
      sylvanStone:{moon:['#f3f5f4','#d8dbd9','#acb0af','#6f7473'],honey:['#fbf2dc','#e8dbbd','#bfb095','#7f735f']},
      elfwood:{moon:['#f1efe6','#d8d5c8','#adaa9d','#787569'],honey:['#fbf1d8','#e8d6aa','#bca880','#837658']}},
    letters:{'λ':['ice',0],'ι':['ice',2],'σ':[ST,0],'ς':[ST,2],'δ':['elfdoor',1],'ε':['elfdoor',2],'χ':['crystal',1],'Χ':['crystal',0],'ξ':['crystal',2]},
    // (a door of two leaves under a pointed head, its fanlight blue crystal, gold on it; a lancet of two lights, a short one, a rose;
    // its other openings: MORE)
    fine:MORE,decals:{...Object.fromEntries(Object.entries(MORE).map(([k,f])=>[k,DK.half(f)])),LampSylvanIce:['uu.','.u.','ιλι','.λ.','.ι.'],DoorElf:['...σ...','..σχσ..','.σχΧχσ.','.σσyσσ.','σδεaδεσ','σδεaδεσ','σδkakεσ','σδεaδεσ','σδεaδεσ','σδεaδεσ'],
      DoorElfPod:['..σ..','.σχσ.','σχΧχσ','σσyσσ','σδaεσ','σδkεσ','σδaεσ','σδaεσ'],
      DoorElfWide:['....σ....','..σσχσσ..','.σχχΧχχσ.','σσσσyσσσσ','σδεδyδεδσ','σδεδyδεδσ','σδεδkδεδσ','σδεδyδεδσ','σδεδyδεδσ','σδεδyδεδσ'],
      WinElf:['..σ..','.σΧσ.','σχσξσ','σΧσχσ','σχσaσ','σξσχσ','σσσσσ'],WinElfS:['.σ.','σΧσ','σaσ','σξσ','σσσ'],WinElfRose:['.σσσ.','σΧσχσ','σσyσσ','σχσξσ','.σσσ.']}});
})(window.PX=window.PX||{});
