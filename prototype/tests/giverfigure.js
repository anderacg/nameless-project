'use strict';
// Quest givers where they stand (world/giverfigure.js; the owner, 2026-12-21: "Make quest giver appear on the map or at least make
// the quest actually go to the giver. The board is just the place to find job or quest but still have to go to the one who posted
// it"): each of a holding's givers stands by their trade's building, on open ground; the board's papers send you to them (Go to);
// you take the work in their talk, the quest points you back to them, and you report it to them there; their arrow while work of
// theirs is posted; GIVER_FIG.on false: the board's Accept as before.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,q=Kit.q,qa=Kit.qa;Kit.begin('soldier',1);Kit.world();Kit.clear();t.GUIDE.on=false;t.TalkMemory.all={};P.quests=[];P.gold=0;
 const said=()=>qa('#panel .talk-lines>*').map(e=>e.textContent).join(' | ');
 // (a friendly holding with work posted by a giver of its own)
 const home=t.TOWNS.find(x=>!x.gone&&x.owner&&!t.hostileTo(x.owner)&&!t.besieged(x)&&x.lots&&t.jobsAt(x).some(j=>t.Quest.as(j).state==='available'&&t.Quest.as(j).person&&!t.Quest.as(j).handsOver&&j.type!=='message'));
 if(!home){info('no holding with a giver\'s work: not tried');ok(true,'skipped');return}
 t.heroAtGate(home);
 const F=t.GiverFigure.of(home),gs=t.Givers.of(home);
 ok(F.length===gs.length&&F.every((f,i)=>f.g.key===gs[i].key),home.name+': each of its '+gs.length+' givers stands on the map ('+gs.map(g=>g.n).join(', ')+')');
 // ---- where they stand: open ground by their trade's building, not in one, each on a tile of their own
 const tile=f=>[Math.floor(f.x/t.TILE),Math.floor(f.y/t.TILE)],inLot=(x,y)=>(home.lots||[]).some(l=>x>=l.x&&y>=l.y&&x<l.x+l.n&&y<l.y+l.n);
 const bad=F.filter(f=>{const [x,y]=tile(f);return !t.passable(t.tiles[y*t.MW+x])||t.occAt(x,y)>0||inLot(x,y)});
 ok(!bad.length,'all on open ground, none in a building'+(bad.length?': '+bad.map(f=>f.g.n).join(', '):''));
 ok(new Set(F.map(f=>tile(f).join(','))).size===F.length,'each on a tile of their own');
 const far=F.filter(f=>{const l=t.GiverFigure.lot(home,f.g);if(!l)return false;const [dx,dy]=t.lotDoor(l),[x,y]=tile(f);return Math.hypot(x-dx,y-dy)>t.GIVER_FIG.ring*1.5});
 ok(!far.length,'each by the door of their trade\'s building (within '+t.GIVER_FIG.ring+' tiles): '+F.map(f=>f.g.n+' at '+(t.GIVERS[f.g.role].stand)).join(', '));
 ok(t.GiverFigure.of(home)===F||t.GiverFigure.of(home)[0]===F[0],'kept: the same figures asked again');
 ok(t.worldObjects().filter(o=>o instanceof t.GiverFigure&&o.t===home).length===F.length&&F.every(f=>f.here()&&f.mapKind==='giver'),'on the map: world objects of kind giver, clickable');
 const sp=F[0].sprite();ok(sp&&sp.width>0&&sp.height>0,'drawn in their trade\'s clothes ('+sp.width+'x'+sp.height+')');
 const ents=[];t.GiverFigure.draw(ents,{x:P.x-t.VW/2,y:P.y-t.VH/2},t.vis());info('drawn this frame: '+ents.length);
 // ---- the board sends you to them
 t.enterTown(home);t.act('tab','jobs');
 const offers=t.jobsAt(home),i=offers.findIndex(j=>{const Q=t.Quest.as(j);return Q.state==='available'&&Q.person&&!Q.handsOver&&j.type!=='message'}),job=offers[i],J=t.Quest.as(job),g=J.person;
 const go=q('#panel .nb-note [data-act="gv-go"][data-arg="o'+i+'"]');
 ok(go&&go.textContent==='Go to '+g.name&&!q('#panel .nb-note [data-act="q-accept"]'),'the board: "Go to '+g.name+'" on '+job.title+', no Accept on it');
 const f=t.GiverFigure.find(home,g.key);ok(f&&t.GiverFigure.posts(f).includes(job),'their arrow: work of theirs posted on a board you have read');
 go.click();ok(!G.town&&G.mode==='world'&&(G.chase===f||t.DialogueBox.shown()),'Go to: out of the holding, walking to '+g.name);
 Kit.frames(3000,.05,null,()=>t.DialogueBox.shown());
 ok(t.DialogueBox.shown()&&q('.talk-head h2')?.textContent===g.name&&said().includes(t.GIVER_FIG.say.offer.split(' {')[0]),'met where they stand: a talk with '+g.name+', who speaks of their notice');
 const take=qa('#panel [data-act="gvt-take"]').find(b=>b.dataset.arg===String(t.jobsAt(home).indexOf(job)));
 ok(take&&take.textContent.includes('Take on: '+J.title),'their talk: "Take on: '+J.title+'"');
 take.click();
 ok(P.quests.includes(job)&&!t.jobsAt(home).includes(job)&&said().includes(t.GIVER_FIG.say.taken)&&said().includes('New quest: '+J.title),'taken in the talk: a quest of yours, off the board, their word to come back');
 t.act('gvt-leave');ok(!t.Conversation.now&&G.mode==='world'&&!t.DialogueBox.shown(),'Leave: back to the map');
 // ---- the quest marks pick them out (the owner, 2026-12-23: "Can you make quest marker also highlight the character givers?"): a ring
 //      at the feet of the one whose work you carry and an arrow over them; none for one with nothing of yours and nothing posted
 {const put=window.wuiRing,arrow=window.wuiDrawArrow,cam={x:f.x-t.VW/2,y:f.y-t.VH/2},seen=[];let rings=0;
  Kit.goTo(f.x+6,f.y+10);const Y=t.GiverFigure.yours(),H=t.GIVER_FIG.hi;
  try{window.wuiRing=(rx,ry,col)=>{if(rx===H.rx&&ry===H.ry)rings++;return put(rx,ry,col)};window.wuiDrawArrow=(x,y,k)=>{seen.push([Math.round(x+cam.x),Math.round(y+cam.y),k])};
   t.GiverFigure.marks(cam,0,new Set(),0)}finally{window.wuiRing=put;window.wuiDrawArrow=arrow}
  const over=seen.filter(a=>Math.abs(a[0]-f.x)<2&&Math.abs(a[1]-(t.liftY(f.x,f.y)-H.up))<2),marked=t.GiverFigure.of(home).filter(x=>Y.has(x.g.key)||t.GiverFigure.posts(x).length).length;
  ok(Y.has(g.key)&&rings>=1&&over.length===1,'the one whose work you carry is picked out: a ring at their feet, an arrow over their head ('+rings+' rings, '+seen.length+' arrows)');
  ok(rings===seen.length&&rings<=marked,'and only those in your sight with work of yours or posted work ('+rings+' of '+marked+' such, '+t.GiverFigure.of(home).length+' givers)')}
 // ---- done, it points you back to them; reported to them there
 job.done=true;const gl=J.goal();ok(gl&&gl.giver===g.key&&Math.hypot(gl.x-f.x,gl.y-f.y)<1,'done: it points you to '+g.name+' where they stand ('+(gl&&gl.name)+')');
 t.enterTown(home);t.act('tab','jobs');const rb=q('#panel .qw-ready [data-act="gv-go"]');
 ok(rb&&rb.textContent==='Go to '+g.name&&!q('#panel [data-act="q-turnall"]'),'the board: "Go to '+g.name+'" to report it, no Report all');
 const g0=P.gold;rb.click();Kit.frames(3000,.05,null,()=>t.DialogueBox.shown());
 const r1=q('#panel [data-key="1"]');ok(r1&&r1.dataset.act==='qtalk-hand'&&/You are back/.test(said()),'met: they ask, your report the first choice');
 t.Conversation.key('1');ok(!P.quests.includes(job)&&P.gold>g0,'reported to them where they stand: paid '+(P.gold-g0)+' gold');
 t.QuestReward.close?.();t.act('gvt-leave');
 // ---- far, foe's or off: none
 P.x=home.x+t.HoldSpots.reach(home)+20*t.TILE;ok(!t.GiverFigure.all().some(o=>o.t===home),'far from the holding: none of its givers on the map');t.heroAtGate(home);
 t.GIVER_FIG.on=false;try{ok(!t.GiverFigure.all().length&&!t.GiverFigure.goalFor(J,home),'GIVER_FIG.on false: none on the map, no goal at a giver');
  t.enterTown(home);t.act('tab','jobs');ok(!q('#panel [data-act="gv-go"]')&&(!t.jobsAt(home).length||q('#panel [data-act="q-accept"]')),'and the board\'s Accept as before');t.act('leave')}
 finally{t.GIVER_FIG.on=true}
});
