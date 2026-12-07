'use strict';
// Scenes: every holding has a walkable map of its own (scene/settlement.js SettlementLayout; the owner, 2026-12-05), laid out from
// its seed (the same each time): a ring (walls with towers and cut corners, else a fence), a gate on each side a road leaves it by,
// streets to a square, its keep or hall, and the buildings of everyone whose service it offers; every door and person can be reached
// from the gate, and the ring lets you out only by its gates. You walk in from the panel by the gate on your side, can't walk
// through buildings, talk to people (which opens their tab, then back to the street), pray at the temple, hear gossip, pause and
// save inside, and walk out of a gate and down its road onto the map on that gate's side. Its look (gfx/scenedraw.js): a walled
// holding's ring stands (DefenceArt: shared models a wall tile, each on its own ground line), the country round it (roads, trees),
// nothing built hidden behind a south wall. Its defences are pieces (doc/FORTIFICATIONS_DESIGN.md: stretches, towers, gates), each
// with a type of the one table (data/defences.js DEFENCES, world/defences.js Defences), built as its culture builds it (DEFENCE_STYLE: the
// owner's sheet of the five cultures' holdings), one of its towers its great tower.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
try{
 const t=T,G=t.G,P=t.P,W=t.W;try{localStorage.clear()}catch(e){}
 t.act('begin','soldier');t.bandits.length=0;G.quietEvents=true;
 const panel=()=>document.getElementById('panel').innerHTML,towns=t.TOWNS.filter(x=>x.kind==='town'),all=t.TOWNS,L=t.SettlementLayout,X=t.SETTLEMENT;
 const esc=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));
 // ---- layouts
 const bad=[];
 for(const tw of all){const S=t.genTown(tw),sx=Math.floor(S.start.x/16),sy=Math.floor((S.start.y-1)/16);
   const reach=(x,y)=>!!t.scenePath(S,sx,sy,x,y)||x===sx&&y===sy;
   const roles=t.townRoles(tw),miss=roles.filter(r=>!S.npcs.some(n=>n.role===r));
   const far=S.npcs.filter(n=>!reach(Math.floor(n.x/16),Math.floor((n.y-1)/16)));
   const doors=S.blds.filter(b=>!reach(b.door[0],b.door[1]));
   if(miss.length||far.length||doors.length||!S.blds.some(b=>b.k==='hall'))bad.push(tw.name+(miss.length?' missing '+miss:'')+(far.length?' '+far.length+' people out of reach':'')+(doors.length?' '+doors.length+' doors out of reach':''));
   if(tw.style==='port'&&!(S.pier&&S.tiles.includes(t.S_WATER)))bad.push(tw.name+' has no harbour')}
 ok(!bad.length,'all '+all.length+' holdings lay out with everyone at work and every door and person reachable from the gate'+(bad.length?': '+bad.join('; '):''));
 const a=t.genTown(towns[0]),b=t.genTown(towns[0]);ok(a.tiles.join()===b.tiles.join()&&a.blds.length===b.blds.length,'the same town always gets the same layout');
 ok(new Set(towns.map(x=>t.genTown(x).tiles.join())).size===towns.length,'and no two towns look the same');
 // ---- the plan: its size by kind, its gates on its roads' sides, the ring shut but at them, the keep on a side with no gate
 {const off=[];for(const tw of all){const lay=L.of(tw),sides=L.sides(tw),S2=lay.S,open=(x,y)=>{const v=lay.tiles[y*S2+x];return v===t.S_GROUND||v===t.S_PATH||v===t.S_PIER},gate=(x,y)=>lay.gates.some(g=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h);
   if(lay.core!==t.Trace.core(tw,lay.trace)||lay.core>X.size[tw.kind]||S2!==lay.core+2*X.land)off.push(tw.name+' size '+S2);if(lay.gates.map(g=>g.side).join()!==sides.join()||!sides.length||sides.length>X.gates)off.push(tw.name+' gates '+lay.gates.map(g=>g.side)+' for roads '+sides);
   if(sides.includes(lay.keepSide)||!lay.keep)off.push(tw.name+' keep on '+lay.keepSide);
   // (flood from the square with its gates shut: nothing outside its ring is reached; and every gate's tiles are open)
   const seen=new Uint8Array(S2*S2),q=[(lay.square.y+1)*S2+lay.square.x+1];seen[q[0]]=1;for(let h=0;h<q.length;h++){const i=q[h],x=i%S2,y=(i/S2)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,j=ny*S2+nx;if(nx>=0&&ny>=0&&nx<S2&&ny<S2&&!seen[j]&&open(nx,ny)&&!gate(nx,ny)){seen[j]=1;q.push(j)}}}
   let leak=0,through=0;for(let y=0;y<S2;y++)for(let x=0;x<S2;x++){if(seen[y*S2+x]&&!lay.inside(x,y))leak++;if(gate(x,y)&&open(x,y))through++}
   if(leak||through!==lay.gates.length*X.gateW*2)off.push(tw.name+' ring: '+leak+' leaks, '+through+' gate tiles');
   if(t.wallOf(tw)>0?!((t.TRACES[lay.trace].corners?lay.cut>0:lay.cut===0)&&lay.towers.length>=(t.TRACES[lay.trace].corners?(lay.port?5:8)+2*lay.gates.length-2:(lay.port?2:4)+2*lay.gates.length)):lay.towers.length||lay.cut)off.push(tw.name+' towers '+lay.towers.length+' cut '+lay.cut)}
  ok(!off.length,'each plan: its kind\'s size, a gate on each side its roads leave by (3 at most), its keep on a side with none, its ring shut but at its gates, walls with towers (a cut square\'s corners cut)'+(off.length?': '+off.slice(0,4).join('; '):''))}
 // ---- its shape and ways (scene/trace.js TRACES, STREETS; data/scenes.js SETTLEMENT.trace): a yard, round, a port open to its water
 {const TRS=t.TRACES,by={},off=[];for(const tw of all){const lay=L.of(tw),cu=t.holdingCulture(tw),k=(X.trace[cu]||{})[tw.kind]||X.trace.any[tw.kind]||'cut',S2=lay.S,lo=lay.lo,hi=lay.hi;by[lay.trace]=(by[lay.trace]||0)+1;
   if(lay.trace!==k||lay.dirt!==!!t.STREETS[t.Trace.streets(k)].dirt)off.push(tw.name+' is '+lay.trace);
   const corner=lay.inside(lo,lo)&&lay.inside(hi,lo)&&lay.inside(lo,hi),mids=lay.inside(lo,S2>>1)&&lay.inside(S2>>1,lo)&&lay.inside(S2>>1,hi);
   if(!mids||(k==='yard'?!corner:k==='round'?corner:corner!==(lay.cut===0)))off.push(tw.name+' shape');
   if(lay.port){let wall=0,dry=0;for(let y=0;y<S2;y++)for(let x=lay.east;x<S2;x++){if(lay.ring[y*S2+x])wall++;const pr=lay.pier,on=pr&&x>=pr.x&&x<pr.x+pr.w&&y>=pr.y&&y<pr.y+pr.h;if(lay.tiles[y*S2+x]!==t.S_WATER&&!on)dry++}
    const ends=lay.towers.filter(q=>q.x===lay.east-1&&!lay.ring[q.y*S2+q.x+1]).length;if(wall||dry||(lay.wall>0&&ends!==2))off.push(tw.name+' shore: '+wall+' wall, '+dry+' dry, '+ends+' end towers')}
   if(TRS[k].back&&lay.wall>0){const opp={N:'S',S:'N',E:'W',W:'E'}[lay.gate.side],can=X.keep.includes(opp)&&!lay.sides.includes(opp)&&!(lay.port&&opp==='E'),Y=t.SETTLE_YARD[cu],things=lay.deco.filter(d=>d.k==='obj');
    if(!lay.yard||!lay.keep||lay.keep.type!==t.PX.MODEL_LOOK[cu].hall||(can&&lay.keepSide!==opp))off.push(tw.name+' hall '+(lay.keep&&lay.keep.type)+' on '+lay.keepSide);
    if(!Y||things.length<1||!things.every(d=>Y.objs.some(o=>o[0]===d.type)&&lay.tiles[d.y*S2+d.x]===t.S_SOLID&&lay.inside(d.x,d.y))||(tw.kind!=='fort'&&(Y.blds||[]).some(b=>!lay.blds.some(q=>q.k==='yard'&&q.type===b))))off.push(tw.name+' yard '+things.map(d=>d.type))}// (a fort's yard may have no room for a building more)
   else if(lay.yard||lay.deco.some(d=>d.k==='obj'))off.push(tw.name+' dressed')}
  ok(!off.length&&by.yard>0&&by.round>0&&by.cut>0,'each holding\'s shape is its kind\'s and culture\'s ('+Object.keys(by).map(k=>by[k]+' '+k).join(', ')+'): a yard square to its corners, a round one without them; a port\'s wall ends at its shore in two towers, the sea on to the plan\'s edge; a walled yard\'s hall its culture\'s own, across from its main gate where that side is free, its yard dressed as its culture\'s'+(off.length?'; not: '+off.slice(0,5).join('; '):''));
  const yd=all.find(x=>L.of(x).trace==='yard'&&L.of(x).wall>0),cs=all.find(x=>L.of(x).trace==='cut'&&L.of(x).wall>0),ly=L.of(yd);
  ok(ly.core<X.size[yd.kind]&&L.of(cs).core===X.size[cs.kind]&&ly.towers.some(q=>q.x===ly.lo-1&&q.y===ly.lo-1),'a yard is tight ('+yd.name+': '+ly.core+' tiles of a '+yd.kind+'\'s '+X.size[yd.kind]+'), a tower at its corners');
  const types=[...new Set(Object.values(t.SETTLE_YARD).flatMap(y=>y.objs.map(o=>o[0])))],none=types.filter(ty=>{try{return !t.PX.objectModel({type:ty,people:'human',culture:'vale',seed:1,yaw:0,env:'grass'}).img}catch(e){return true}});
  ok(!none.length&&Object.values(t.SETTLE_YARD).every(y=>(y.blds||[]).every(b=>t.PX.MODEL_SIZES.types[b])),'every thing of a yard is one the builders make ('+types.join(', ')+')'+(none.length?'; not: '+none:''))}
 {const kinds=[...new Set(all.map(x=>x.kind))],multi=all.filter(x=>L.of(x).gates.length>1).length,rural=all.filter(x=>x.T.rural),fields=rural.filter(x=>L.of(x).deco.some(d=>d.k==='field')).length;
  ok(kinds.length>=5&&multi>0,'every kind of holding has one ('+kinds.join(', ')+'); '+multi+' of '+all.length+' have more than one gate');
  ok(fields>=rural.length*.8,'villages and hamlets have their fields ('+fields+' of '+rural.length+')');
  const c=all.find(x=>t.wallOf(x)>0),lay=L.of(c),r=lay.rot(lay.gates[lay.gates.length-1].side),g=lay.gates[lay.gates.length-1],gr=r.rect(g);
  ok(gr.x===lay.o&&gr.w===2&&gr.h===X.gateW&&r.gate===gr.y,'turned for a siege, the gate stormed faces west ('+g.side+' gate at rows '+gr.y+'–'+(gr.y+gr.h-1)+')');
  ok(L.of(c)===lay,'a plan is kept while its holding stays as it is')}
 const sizes=towns.map(x=>t.genTown(x).blds.length);ok(Math.min(...sizes)>=8,'each town has a hall, its trades and houses ('+Math.min(...sizes)+'–'+Math.max(...sizes)+' buildings)');
 // ---- in from the panel
 const tw=t.townBy('Ashford');G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.enterTown(tw);
 ok(/Walk the streets/.test(panel()),'the town panel offers to walk the streets');
 const castle=t.TOWNS.find(x=>x.kind==='castle');G.mode='world';G.lastTown=null;t.enterTown(castle);ok(/Walk the streets/.test(panel()),'a castle has its streets too');
 G.mode='world';G.lastTown=null;t.enterTown(tw);t.act('scene-enter');const S=G.scene;
 ok(G.mode==='scene'&&S&&S.ref==='Ashford'&&!G.modal,'walking in opens the town');
 t.frame();ok(true,'and draws it');
 // ---- walking
 const p=S.p,y0=p.y;G.keys.w=true;for(let i=0;i<10;i++)t.updateScene(.05);G.keys.w=false;{const y1=p.y;G.keys.w=true;G.keys.shift=true;for(let i=0;i<10;i++)t.updateScene(.05);G.keys.w=G.keys.shift=false;ok(Math.abs(y1-p.y-t.Speed.scene('sprint')*.5)<.5,'Shift: a sprint ('+(y1-p.y).toFixed(1)+' px in half a second)');p.y=y1}/* (at a soldier's run, the one ladder's, on a scene's scale: core/speed.js Speed.scene; it was 64 px a second) */ok(Math.abs(y0-p.y-t.Speed.scene('run')*.5)<.5,'WASD walks, at a run ('+(y0-p.y).toFixed(1)+' px up the street in half a second)');
 const hb=S.blds[0];p.x=(hb.door[0]+.5)*16;p.y=(hb.door[1]+1)*16-3;G.keys.w=true;for(let i=0;i<30;i++)t.updateScene(.05);G.keys.w=false;
 ok(p.y>=(hb.y+hb.h)*16-1,'buildings are solid: you stop at the door');
 // ---- talking: click someone, walk there, and their tab opens
 const inn=S.npcs.find(n=>n.role==='innkeeper');p.x=S.start.x;p.y=S.start.y;const c=t.sceneCam(S);t.sceneClick((inn.x-c.x)*t.SCENE_ZOOM,(inn.y-6-c.y)*t.SCENE_ZOOM);
 let i=0;for(;i<400&&G.mode==='scene';i++)t.updateScene(.05);
 ok(G.mode==='dialog'&&G.town.tab==='tavern'&&document.getElementById('panel').classList.contains('talkbox')&&/Innkeeper/.test(panel()),'clicking the innkeeper walks you over: they speak in the dialogue box, over the tavern ('+i+' steps)');
 t.act('talk-keeper-wares','tavern');ok(G.mode==='town'&&/Back to the streets/.test(panel()),'their wares: the tavern\'s page, Back to the streets');
 t.act('tab','trade');ok(G.town.inScene&&/Trade|Buy/.test(panel()),'the other tabs stay at hand');
 t.act('leave');ok(G.mode==='scene'&&!G.modal&&G.scene===S,'Back to the streets returns to the town');
 const cap=S.npcs.find(n=>n.role==='captain');p.x=cap.x;p.y=cap.y;t.sceneUse();ok(G.town.tab==='recruit'&&G.mode==='dialog','the captain of the guard speaks, over the recruiting');esc();ok(G.mode==='town'&&G.town.tab==='recruit','Esc: the recruiting');esc();ok(G.mode==='scene','Esc again closes it back to the street');
 // ---- the temple and the townsfolk
 const pr=S.npcs.find(n=>n.role==='priest');const m0=P.morale=50;p.x=pr.x;p.y=pr.y;t.sceneUse();ok(P.morale===m0+t.BLESSING.morale&&/Morale/.test(panel())&&document.getElementById('panel').classList.contains('talkbox'),'the priest blesses you, in the dialogue box');t.act('scene-back');
 t.sceneUse();ok(P.morale===m0+t.BLESSING.morale&&/prayed here today/.test(panel()),'once a day');esc();ok(G.mode==='scene'&&!G.modal,'Esc closes the talk');
 const f=S.folk[0];p.x=f.x;p.y=f.y;S.npcs.forEach(n=>{n.x+=999});t.sceneUse();ok(/&ldquo;|“/.test(panel()),'townsfolk share gossip');S.npcs.forEach(n=>{n.x-=999});
 const job=t.makeQuest('courier',tw),count=P.quests.length;P.jobs[tw.name]={day:G.day,list:[job]};
 t.act('talk-work','folk');ok(panel().includes('data-act="talk-job-info"'),'asking a townsperson about work lists the local board offer');
 t.act('talk-job-take','0');ok(P.quests.length===count,'the job must be viewed before accepting it');
 t.act('talk-job-info','0');ok(panel().includes('data-act="talk-job-take"')&&panel().includes('Accept '),'the villager explains the job and offers it directly');
 t.act('talk-job-take','0');t.act('talk-job-take','0');
 ok(P.quests.length===count+1&&P.quests.includes(job)&&!t.jobsAt(tw).includes(job),'accepting in conversation adds the same job once and removes it from the board');
 // ---- its defences in pieces (doc/FORTIFICATIONS_DESIGN.md, step 1): every tile of its ring a stretch's or a tower's, each with its type
 {const DF=t.DEFENCES,off=[];let np=0;
  for(const tw of all){const lay=L.of(tw),D=t.Defences.of(tw),S2=lay.S,P=D.pieces,w=t.wallOf(tw),names=P.map(p=>p.name),sig=q=>q.map(p=>p.name+':'+p.tiles.length).join();np+=P.length;
   let un=0;for(let i=0;i<S2*S2;i++)if(lay.ring[i]&&lay.pieceAt[i]<0)un++;
   const cover=P.reduce((a,p)=>a+p.tiles.length,0),want=lay.ring.reduce((a,b)=>a+b,0)+lay.gates.length*X.gateW*2;
   if(un||cover!==want)off.push(tw.name+' tiles '+un+', '+cover+' of '+want);
   if(new Set(names).size!==names.length)off.push(tw.name+' names '+names);
   if(P.filter(p=>p.k==='tower').length!==lay.towers.length||P.filter(p=>p.k==='gate').map(p=>p.name).join()!==lay.gates.map(g=>'g'+g.side).join())off.push(tw.name+' towers, gates');
   const ends=p=>{const s=new Set();for(const i of p.tiles){const x=i%S2,y=(i/S2)|0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const q=D.at(x+k,y+j);if(q&&q.k!=='wall')s.add(q.name)}}return s.size};
   if(w>0&&!P.filter(p=>p.k==='wall').every(p=>ends(p)===2))off.push(tw.name+' ends');
   const typeOf=p=>p.k==='tower'?(p.great?DF.base.great:DF.base.at[p.place]||DF.base.tower)[w]:p.k==='gate'?p.of.road&&DF.base.road[w]||DF.base.gate[w]:DF.base.wall[w];
   if(!P.every(p=>D.type(p)===typeOf(p)&&D.row(p)&&D.row(p).id===D.type(p)&&D.piece(p.name)===p&&(p.k!=='tower'||['gate','road','end','corner','mid'].includes(p.place))))off.push(tw.name+' types');
   if(sig(new L(tw,L.sides(tw)).pieces)!==sig(P))off.push(tw.name+' laid out again')}
  ok(!off.length,'every holding\'s defences are pieces ('+np+' in the '+all.length+'): each tile of its ring a stretch\'s or a tower\'s, its gates\' tiles their gate\'s, a walled one\'s stretches each between two towers or gates, every name its own, each of its wall level\'s type (a tower\'s by its place on the ring), the same laid out again'+(off.length?'; not: '+off.slice(0,4).join('; '):''));
  const c=all.find(x=>t.wallOf(x)>=2),D=t.Defences.of(c),lay=L.of(c),g0=lay.gates[0],q0=lay.towers[0],st=D.pieces.find(p=>p.k==='wall'),W2=DF.wall;
  ok(D.at(g0.x,g0.y)===D.piece('g'+g0.side)&&D.at(q0.x,q0.y).k==='tower'&&D.at(st.tiles[0]%lay.S,(st.tiles[0]/lay.S)|0)===st&&D.at(0,0)===null&&D.at(-1,0)===null,'a tile\'s piece: '+c.name+'\'s gate '+D.at(g0.x,g0.y).name+', a tower '+D.at(q0.x,q0.y).name+', a stretch '+st.name+' ('+st.tiles.length+' tiles); none off its ring');
  ok(D.wallRow(D.at(q0.x,q0.y))===D.row(st)&&D.wallRow(st)===D.row(st)&&W2.fence.z===0&&W2.palisade.z<W2.stone.z&&W2.stone.z<W2.great.z&&[1,2,3].every(w=>W2[DF.base.wall[w]].lv===w),'a tower stands in its wall; the walls\' types rise with their level ('+['palisade','stone','great'].map(k=>W2[k].n+' '+W2[k].z).join(', ')+' px)');
  ok(Object.values(DF.tower).every(r=>t.DefenceArt.towers[r.look])&&Object.values(DF.gate).every(r=>!r.look||t.DefenceArt.gates[r.look])&&['wall','tower','gate'].every(k=>DF.base[k].every(id=>id==null||DF[k][id]))&&[DF.base.great,...Object.values(DF.base.at)].every(a=>a.every(id=>id==null||DF.tower[id]))&&DF.base.road.every(id=>DF.gate[id]),'every type is a row, and every tower\'s and gate\'s look a recipe');
  // (a tower's type by its place, the owner, 2026-12-06: where the wall turns a corner tower, along a stretch a smaller one; a piece's own type before its level's)
  {const n={},kinds=new Set();for(const tw of all)if(t.wallOf(tw)>0)for(const p of t.Defences.of(tw).pieces)if(p.k==='tower'){n[p.place]=(n[p.place]||0)+1;kinds.add(t.Defences.of(tw).type(p))}
   ok(n.corner>0&&n.gate>0&&kinds.size>=4,'a tower\'s type follows its place on the ring: '+Object.keys(n).map(k=>n[k]+' '+k).join(', ')+'; '+kinds.size+' types standing ('+[...kinds].join(', ')+')');
   const tw=all.find(x=>t.wallOf(x)>=2),D2=t.Defences.of(tw),p=D2.pieces.find(q=>q.k==='tower'&&!q.great),was=D2.type(p),k0=D2.ownKey,def0=tw.def;
   try{tw.def={[p.name]:'great'};const own=D2.type(p),k1=D2.ownKey,rec=tw.saveRec();tw.def={[p.name]:'no such'};const lost=D2.type(p);tw.loadRec(rec);
    ok(own==='great'&&k1!==k0&&lost===was&&tw.def&&tw.def[p.name]==='great','a piece of a type of its own ('+tw.name+'\'s '+p.name+': '+was+', now '+own+'): before its level\'s, kept with its holding; one that is no type: its level\'s')}
   finally{if(def0)tw.def=def0;else delete tw.def}}
  ok(t.RingArt===t.DefenceArt,'the drawing\'s old name still answers');
  // (its one great tower: a corner tower, none of a gate's, north of its middle; the Great tower's type)
  const bad=all.filter(x=>{const l=L.of(x),g=l.pieces.filter(p=>p.great);return t.wallOf(x)>0?g.length!==1||g[0].k!=='tower'||g[0].of.gate||g[0].of.y>l.S/2||t.Defences.of(x).type(g[0])!==DF.base.great[t.wallOf(x)]:g.length>0}).map(x=>x.name);
  ok(!bad.length,'every walled holding has one great tower, a corner tower in its northern half; one with no wall none'+(bad.length?'; not: '+bad.slice(0,5).join(', '):''));
  // (a culture's style: its own say laid over the type's row; every row it names a type, every look a recipe; every holding's culture has one)
  const ST=t.DEFENCE_STYLE,kr=t.Defences.styled('karn','tower','square'),vr=t.Defences.styled('vale','tower','square');
  ok(kr.look==='round'&&kr.id==='square'&&kr.key==='karn.square'&&kr.out===DF.tower.square.out&&vr.key==='square'&&vr.look===DF.tower.square.look&&t.Defences.styled('karn','tower','square')===kr,'a culture builds a type its own way: Karn\'s '+kr.n+' is round, the Vale\'s the type\'s own');
  const odd=[];for(const cu in ST)for(const k in ST[cu])for(const id in ST[cu][k]){const r=t.Defences.styled(cu,k,id);if(!DF[k][id]||(k==='tower'&&!t.DefenceArt.towers[r.look])||(k==='gate'&&r.look&&!t.DefenceArt.gates[r.look]))odd.push(cu+' '+k+' '+id)}
  ok(!odd.length&&all.every(x=>ST[t.holdingCulture(x)]),'every culture\'s style names types there are and looks that have a recipe ('+Object.keys(ST).join(', ')+')'+(odd.length?'; not: '+odd.join(', '):''))}
 // ---- its look (gfx/scenedraw.js DefenceArt, sceneGround): walls that stand, the country round them
 {const c=all.find(x=>t.wallOf(x)>=2),S2=t.genTown(c),lay=S2.lay,cv=t.sceneCv(S2),A=lay.art,T2=16,ringN=lay.ring.reduce((a,b)=>a+b,0);
  ok(!!A&&A.pieces.length>=ringN&&A.pieces.every(q=>q.img&&q.img.width>0&&q.y>0)&&S2.props.length>=A.pieces.length,'a walled holding\'s ring stands: '+A.pieces.length+' pieces for its '+ringN+' wall tiles, its towers and gatehouses');
  const feet=new Set(A.pieces.map(q=>Math.floor(q.y/T2)));ok(feet.size>=lay.core-2,'each stands on its own ground line, drawn with the people by it ('+feet.size+' lines)');
  const n0=t.DefenceArt.kept.size,S3=t.genTown(all.find(x=>x!==c&&t.wallOf(x)===t.wallOf(c)&&t.holdingCulture(x)===S2.cul&&(x.clim||t.climAt(x.x,x.y))===S2.clim)||c);t.sceneCv(S3);
  ok(t.DefenceArt.kept.size<n0+12,'its wall tiles are shared models, not one picture a holding ('+n0+' kinds, '+t.DefenceArt.kept.size+' after another holding of that stone)');
  ok(A.sentries.length>0&&A.sentries.every(q=>lay.ring[Math.floor((q.y-1)/T2)*lay.S+Math.floor(q.x/T2)]),'its watch walks the wall ('+A.sentries.length+')');
  // (a battlement; the owner, 2026-12-06: "is it a battlement and there should be a battlement instead of just a wall?")
  {const cr=A.pieces.filter(q=>q.part==='crest'),SA=t.SETTLE_ART,wall=q=>A.pieces.find(o=>!o.part&&!o.piece&&o.px===q.px&&o.py===q.py&&o.y===q.y-SA.crest),row=lay.def.wallRow({k:'wall'});
   const part=q=>{const W=wall(q);if(!W||W.img.width!==q.img.width||W.img.height!==q.img.height)return false;const d=q.img.getContext('2d').getImageData(0,0,q.img.width,q.img.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n>0&&n<q.img.width*q.img.height/2};
   ok(cr.length>0&&cr.every(part)&&A.sentries.every(s=>s.z===row.z+SA.back&&s.y<(Math.floor((s.y-1)/T2)+1)*T2+SA.crest),'a battlement: each south parapet a piece of its own, '+SA.crest+' px before its wall ('+cr.length+'), so the watch on the walk stands behind it, '+SA.back+' px inside its face')}
  ok(t.DefenceArt.of(S2)===A,'kept while its look holds');
  // (a gate in parts, each by its own ground line (the owner, 2026-12-06: "the gate beam etc can be above player"): a gatehouse's
  // arch a hole, its passage's dark under you and a veil of it over you deep in it; a side gate's doors, a gatehouse over its way, its doorway toward you, the wall's end over its way thinned)
  {const stone=all.filter(x=>t.wallOf(x)>=2),art=(x,f)=>{const g=L.of(x).gates.find(f);if(!g)return null;const S4=t.genTown(x);t.sceneCv(S4);return{g,S4,P:S4.lay.art.pieces}},ns=stone.map(x=>art(x,g=>g.side==='N'||g.side==='S')).find(Boolean),ew=stone.map(x=>art(x,g=>g.side==='W'||g.side==='E')).find(Boolean);
   if(ns){const {g,P}=ns,ry=g.side==='N'?g.y+1:g.y,mx=(g.x+g.w/2)*T2,inX=q=>q.px<=mx&&q.px+q.img.width>mx&&Math.abs(q.y-(ry+.5)*T2)<T2,fl=P.find(q=>q.part==='floor'&&inX(q)),ve=P.find(q=>q.part==='veil'&&inX(q)),ov=P.find(q=>q.part==='over'&&inX(q));
    const a=(x,y)=>ov.img.getContext('2d').getImageData(Math.round(x-ov.px),Math.round(y-ov.py),1,1).data[3];
    ok(!!fl&&!!ve&&!!ov&&fl.y<ve.y&&ve.y<ov.y&&fl.y===ry*T2-3&&a(mx,(ry+1)*T2-3)===0&&a(mx,(ry+1)*T2-28)===255,'a gatehouse in parts: its passage\'s dark by its far line, a veil of it mid way, the house by its near line, its arch a hole through its picture');
    const fa=fl.img.getContext('2d').getImageData(0,0,fl.img.width,fl.img.height).data;let fm=0;for(let i=3;i<fa.length;i+=4)fm=Math.max(fm,fa[i]);
    ok(fm>0&&fm<128,'a gate\'s passage is seen through (the owner, 2026-12-06: "transparent not dark"): its floor\'s dark at most '+fm+' of 255, the road and whoever stands in it showing')}
   if(ew){const {g,P,S4}=ew,D4=S4.lay.def,wz=D4.wallRow(D4.at(g.x,g.y)).z,AH=D4.row(D4.at(g.x,g.y)).arch[1],rx=g.side==='W'?g.x+g.w-1:g.x,far=g.y*T2,near=(g.y+g.h)*T2,inY=q=>q.y>=far&&q.y<=near&&Math.abs(q.px-rx*T2)<2*T2,lf=P.filter(q=>q.part==='leaf'&&inY(q)),ov=P.find(q=>q.part==='over'&&q.y>=far&&q.y<=near+3&&Math.abs(q.px-rx*T2)<2*T2),fd=P.filter(q=>q.fade&&q.fade.y0===far),mid=[(g.x+g.w/2)*T2,(far+near)/2];
    const cx=ov?ov.px+ov.img.width/2:0,a=(x,y)=>ov.img.getContext('2d').getImageData(Math.round(x-ov.px),Math.round(y-ov.py),1,1).data[3];
    ok(lf.length===2&&lf[0].y<mid[1]&&lf[1].y>mid[1]&&!!ov&&ov.y>near&&ov.y<near+3&&a(cx,near-3-wz)===0&&a(cx,near+2-wz+4)===255&&a(cx,near+2-wz-AH-3)===255,'a side gate in parts: a door by each jamb, a gatehouse over its way by its near line, so over whoever stands in it, its doorway a hole toward you, its sill at the walk\'s height ('+wz+' px) (the owner, 2026-12-06: "The tower at side should have door way facing forward the camera"; 2026-12-07: "it should connect to the battlements the ground still passable")');
    {const op=(q,x,y)=>{const i=Math.round(x-q.px),j=Math.round(y-q.py);return i>=0&&j>=0&&i<q.img.width&&j<q.img.height?q.img.getContext('2d').getImageData(i,j,1,1).data[3]:0},hid=fd.filter(q=>op(q,cx,near-3-wz)||op(q,cx,near-14-wz));
     ok(fd.length>0&&!hid.length,'its doorway seen through the wall\'s end before it: none of its '+fd.length+' pieces over the doorway'+(hid.length?' (not: '+hid.length+')':''))}
    ok(fd.length>0&&fd.every(q=>q.y>near&&q.fade.x0<mid[0]&&q.fade.x1>mid[0]&&q.fade.y1>mid[1])&&t.SETTLE_ART.fade>0&&t.SETTLE_ART.fade<1,'the wall\'s end south of it stands over its way: '+fd.length+' pieces thinned while you stand in it')}
   ok(!!ns&&!!ew,'a gatehouse and a side gate among the stone holdings')}
  // (the country: out of every gate a road to the edge; trees, none on a road or against the wall)
  const road=lay.gates.every(g=>{for(let d=-lay.o;d<0;d++){const [x,y]=lay.edge(g.side,g.a,d);if(lay.tiles[y*lay.S+x]!==t.S_PATH)return false}return true}),woods=lay.deco.filter(d=>d.k==='wood');
  ok(lay.o===X.land&&road&&woods.length>4&&woods.every(d=>!lay.inside(d.x,d.y)&&!lay.ring[d.y*lay.S+d.x]),'the country round it: '+lay.o+' tiles on every side, a road on from each gate to the edge, '+woods.length+' trees');
  // (nothing built in the shadow of a south wall; who comes in by a south gate stands clear of it)
  const hid=all.filter(x=>t.wallOf(x)>0).flatMap(x=>{const l=L.of(x);return l.blds.filter(b=>{for(let j=b.y+b.h;j<=b.y+b.h+X.deep;j++)for(let i=b.x;i<b.x+b.w;i++)if(l.ring[j*l.S+i])return true;return false}).map(b=>x.name+' '+b.k)});
  ok(!hid.length,'no building stands hidden behind a south wall'+(hid.length?': '+hid.slice(0,4).join(', '):''));
  const sg=all.map(x=>L.of(x)).find(l=>l.wall>0&&l.gates.some(g=>g.side==='S'));if(sg){const g=sg.gates.find(q=>q.side==='S'),at=sg.inAt(g);ok(at.y<(g.y-X.deep+1)*T2,'in by a south gate, you stand '+X.deep+' rows in, clear of its gatehouse')}
  // (each culture's own walls: the great tower of a holding of each, at stone walls, no two the same picture; its standard on its top;
  // a palisade's lookout an open deck, nothing of another culture's kept for it)
  {const by={};for(const x of all){const cu=t.holdingCulture(x);if(!by[cu]||t.wallOf(x)>t.wallOf(by[cu]))by[cu]=x}
   const sig=im=>{const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let h=im.width*131+im.height;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]*7+d[i+1]*3+d[i+2])|0;return h};
   const look=(x,w)=>{const was=x.wall,kept=L.kept.get(x);x.wall=w;try{const s5=t.genTown(x);t.sceneCv(s5);const l=s5.lay,g=l.pieces.find(p=>p.great),a=l.art;return{g:sig(a.pieces.find(q=>q.piece===g.name).img),flag:a.pieces.filter(q=>q.flag).length,lamp:s5.lights.some(q=>q.col===l.def.row(g).lamp&&!!q.col)}}finally{x.wall=was;if(kept)L.kept.set(x,kept)}};// (its own plan back: the walk below holds its gates)
   const cus=Object.keys(by).sort(),at2=cus.map(cu=>look(by[cu],2)),at1=cus.map(cu=>look(by[cu],1));
   ok(cus.length>=5&&new Set(at2.map(q=>q.g)).size===cus.length&&at2.every(q=>q.flag===1),'each culture\'s great tower is its own ('+cus.join(', ')+': '+cus.length+' pictures), the holder\'s standard on its top');
   ok(at2[cus.indexOf('sylvan')].lamp&&!at2[cus.indexOf('vale')].lamp,'the elves\' spire has a light in it by night');
   const va=cus.indexOf('vale'),sy=cus.indexOf('sylvan');ok(at1[va].flag===1&&at1[sy].flag===1&&!t.DEFENCES.tower.lookout.roof,'a palisade\'s lookout is an open deck (the owner, 2026-12-07: no flat roof), no roof kept for another culture, the holder\'s standard on it')}
  let err='';for(const tw2 of all)try{const s4=t.genTown(tw2);t.sceneCv(s4);if(!s4.cv||!s4.props)err+=tw2.name+' '}catch(e){err+=tw2.name+': '+e.message+' '}ok(!err,'all '+all.length+' holdings paint'+(err?': '+err.slice(0,200):''))}
 t.act('scene-back');
 const fx=S.folk.map(q=>q.x+','+q.y).join();for(let k=0;k<60;k++)t.updateScene(.1);ok(S.folk.map(q=>q.x+','+q.y).join()!==fx,'townsfolk walk the streets');
 // ---- pause and save inside; night
 esc();ok(G.mode==='esc'&&!/Finish what/.test(panel()),'Esc pauses inside, and you may save');t.act('esc-save');ok(t.readSave(),'saved');esc();ok(G.mode==='scene','resume');
 G.clock=t.DAY*.8;t.frame();G.clock=t.DAY*.25;ok(S.lights.length>4,'windows and lamps light up at night ('+S.lights.length+')');
 // ---- out through the gate
 for(const g of S.gates){G.mode='world';G.lastTown=null;P.x=tw.x;P.y=tw.y;t.enterTown(tw);t.enterScene(tw,g.side);const S3=G.scene,q=S3.p,key={N:'w',S:'s',W:'a',E:'d'}[g.side],near=Math.hypot(q.x-(g.x+g.w/2)*16,q.y-(g.y+g.h/2)*16);
  G.keys[key]=true;let k=0;for(;k<400&&G.mode==='scene';k++)t.updateScene(.05);G.keys[key]=false;
  const dx=P.x-tw.x,dy=P.y-tw.y,on={N:dy<0&&Math.abs(dy)>=Math.abs(dx),S:dy>0&&Math.abs(dy)>=Math.abs(dx),W:dx<0&&Math.abs(dx)>=Math.abs(dy),E:dx>0&&Math.abs(dx)>=Math.abs(dy)}[g.side];
  ok(S3.in===g&&near<(X.deep+3)*16&&G.mode==='world'&&!G.scene&&!G.town&&on,'in by the '+t.SIDE_N[g.side]+' gate, you stand inside it; out of it and down its road, you are on the map on that side of '+tw.name+' ('+Math.round(dx/16)+', '+Math.round(dy/16)+' tiles off)')}
 G.mode='world';G.lastTown=null;P.x=tw.x-80;P.y=tw.y;t.enterTown(tw);t.act('scene-enter');ok(G.scene&&G.scene.in.side===S.lay.gateOn('W').side,'walking in from the west of it: by the gate on that side, else the nearest ('+G.scene.in.side+')');
 t.act('scene-exit');ok(G.mode==='town'&&!G.scene,'the action out: back to its panel');t.act('leave');ok(G.mode==='world','and Leave goes back to the map');
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
