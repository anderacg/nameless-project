'use strict';
// Scenes: every holding has a walkable map of its own (scene/settlement.js SettlementLayout; the owner, 2026-12-05), laid out from
// its seed (the same each time): a ring (walls with towers and cut corners, else a fence), a gate on each side a road leaves it by,
// streets to a square, its keep or hall, and the buildings of everyone whose service it offers; every door and person can be reached
// from the gate, and the ring lets you out only by its gates. You walk in from the panel by the gate on your side, can't walk
// through buildings, talk to people (which opens their tab, then back to the street), pray at the temple, hear gossip, pause and
// save inside, and walk out of a gate onto the map on that gate's side.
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
 {const off=[];for(const tw of all){const lay=L.of(tw),sides=L.sides(tw),S2=lay.S,open=(x,y)=>{const v=lay.tiles[y*S2+x];return v===t.S_GROUND||v===t.S_PATH||v===t.S_PIER};
   if(S2!==X.size[tw.kind])off.push(tw.name+' size '+S2);if(lay.gates.map(g=>g.side).join()!==sides.join()||!sides.length||sides.length>X.gates)off.push(tw.name+' gates '+lay.gates.map(g=>g.side)+' for roads '+sides);
   if(sides.includes(lay.keepSide)||!lay.keep)off.push(tw.name+' keep on '+lay.keepSide);
   // (flood from the square: the only tiles of the two outer rings reached are the gates')
   const seen=new Uint8Array(S2*S2),q=[(lay.square.y+1)*S2+lay.square.x+1];seen[q[0]]=1;for(let h=0;h<q.length;h++){const i=q[h],x=i%S2,y=(i/S2)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,j=ny*S2+nx;if(nx>=0&&ny>=0&&nx<S2&&ny<S2&&!seen[j]&&open(nx,ny)){seen[j]=1;q.push(j)}}}
   let leak=0,through=0;for(let y=0;y<S2;y++)for(let x=0;x<S2;x++)if(seen[y*S2+x]&&!lay.inside(x,y)){if(lay.gates.some(g=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h))through++;else leak++}
   if(leak||through!==lay.gates.length*X.gateW*2)off.push(tw.name+' ring: '+leak+' leaks, '+through+' gate tiles');
   if(t.wallOf(tw)>0?!(lay.cut>0&&lay.towers.length>=8+2*lay.gates.length-2):lay.towers.length||lay.cut)off.push(tw.name+' towers '+lay.towers.length+' cut '+lay.cut)}
  ok(!off.length,'each plan: its kind\'s size, a gate on each side its roads leave by (3 at most), its keep on a side with none, its ring shut but at its gates, walls with cut corners and towers'+(off.length?': '+off.slice(0,4).join('; '):''))}
 {const kinds=[...new Set(all.map(x=>x.kind))],multi=all.filter(x=>L.of(x).gates.length>1).length,rural=all.filter(x=>x.T.rural),fields=rural.filter(x=>L.of(x).deco.some(d=>d.k==='field')).length;
  ok(kinds.length>=5&&multi>0,'every kind of holding has one ('+kinds.join(', ')+'); '+multi+' of '+all.length+' have more than one gate');
  ok(fields>=rural.length*.8,'villages and hamlets have their fields ('+fields+' of '+rural.length+')');
  const c=all.find(x=>t.wallOf(x)>0),lay=L.of(c),r=lay.rot(lay.gates[lay.gates.length-1].side),g=lay.gates[lay.gates.length-1],gr=r.rect(g);
  ok(gr.x===0&&gr.w===2&&gr.h===X.gateW&&r.gate===gr.y,'turned for a siege, the gate stormed faces west ('+g.side+' gate at rows '+gr.y+'–'+(gr.y+gr.h-1)+')');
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
 t.act('scene-back');
 const fx=S.folk.map(q=>q.x+','+q.y).join();for(let k=0;k<60;k++)t.updateScene(.1);ok(S.folk.map(q=>q.x+','+q.y).join()!==fx,'townsfolk walk the streets');
 // ---- pause and save inside; night
 esc();ok(G.mode==='esc'&&!/Finish what/.test(panel()),'Esc pauses inside, and you may save');t.act('esc-save');ok(t.readSave(),'saved');esc();ok(G.mode==='scene','resume');
 G.clock=t.DAY*.8;t.frame();G.clock=t.DAY*.25;ok(S.lights.length>4,'windows and lamps light up at night ('+S.lights.length+')');
 // ---- out through the gate
 for(const g of S.gates){G.mode='world';G.lastTown=null;P.x=tw.x;P.y=tw.y;t.enterTown(tw);t.enterScene(tw,g.side);const S3=G.scene,q=S3.p,key={N:'w',S:'s',W:'a',E:'d'}[g.side],near=Math.hypot(q.x-(g.x+g.w/2)*16,q.y-(g.y+g.h/2)*16);
  G.keys[key]=true;let k=0;for(;k<60&&G.mode==='scene';k++)t.updateScene(.05);G.keys[key]=false;
  const dx=P.x-tw.x,dy=P.y-tw.y,on={N:dy<0&&Math.abs(dy)>=Math.abs(dx),S:dy>0&&Math.abs(dy)>=Math.abs(dx),W:dx<0&&Math.abs(dx)>=Math.abs(dy),E:dx>0&&Math.abs(dx)>=Math.abs(dy)}[g.side];
  ok(S3.in===g&&near<4*16&&G.mode==='world'&&!G.scene&&!G.town&&on,'in by the '+t.SIDE_N[g.side]+' gate, you stand inside it; out of it, you are on the map on that side of '+tw.name+' ('+Math.round(dx/16)+', '+Math.round(dy/16)+' tiles off)')}
 G.mode='world';G.lastTown=null;P.x=tw.x-80;P.y=tw.y;t.enterTown(tw);t.act('scene-enter');ok(G.scene&&G.scene.in.side===S.lay.gateOn('W').side,'walking in from the west of it: by the gate on that side, else the nearest ('+G.scene.in.side+')');
 t.act('scene-exit');ok(G.mode==='town'&&!G.scene,'the action out: back to its panel');t.act('leave');ok(G.mode==='world','and Leave goes back to the map');
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
