'use strict';
// The world map's figures (doc/WORLD_DESIGN.md §10.1, Phase 1): its people the battle's figures, none outlined in navy (the owner,
// 2026-12-04); the beasts, the herds, the caravan and the ships each at its size, every one in a power-of-two cell with its pixels
// well inside it. The click targets keep their size for touch (the rings and REACH).
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m);
try{
 const t=T,G=t.G,P=t.P,W=t.W,OUT=[0x1a,0x1c,0x26];t.act('begin','soldier');G.quietEvents=true;
 // a picture's drawn box: [x0, y0, x1, y1]; its width and height; the height over the outline under its feet (fh); its outline
 // pixels that are not the silhouette's (inner: not joined through the outline to the ground round it) and its edge pixels not of
 // the outline (open)
 const look=s=>{const d=s.getContext('2d', { willReadFrequently: true }).getImageData(0,0,s.width,s.height).data,W0=s.width,H0=s.height,a=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0&&d[(y*W0+x)*4+3]>0,
   out=(x,y)=>{if(!a(x,y))return false;const i=(y*W0+x)*4;return d[i]===OUT[0]&&d[i+1]===OUT[1]&&d[i+2]===OUT[2]};let inner=0,open=0;
   const N=[[1,0],[-1,0],[0,1],[0,-1]],seen=new Set(),q=[];
   for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(out(x,y)&&N.some(([i,j])=>!a(x+i,y+j))){seen.add(y*W0+x);q.push([x,y])}
   while(q.length){const [x,y]=q.pop();for(const [i,j] of N){const X=x+i,Y=y+j;if(out(X,Y)&&!seen.has(Y*W0+X)){seen.add(Y*W0+X);q.push([X,Y])}}}
   for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){if(!a(x,y))continue;const edge=N.some(([i,j])=>!a(x+i,y+j));if(out(x,y)&&!seen.has(y*W0+x))inner++;if(edge&&!out(x,y))open++}
   const b=t.opaqueBox(s);return{w:b[2]-b[0]+1,h:b[3]-b[1]+1,fh:b[3]-b[1],bottom:b[3],cell:s.width,inner,open}};
 const cell=s=>s.width===s.height&&[8,16,32,64].includes(s.width);
 // ---- people: the map's own small figures, outlined in navy, are gone (the owner, 2026-12-04: "remove those old sprite that have
 // outer line completely"): a follower (people and band), a worker (loaded or not), a refugee, one of the road's and a sailor are
 // the battle's figures (people.js figFollower and the rest), with no navy pixel in any of them; the card's worker the same
 {const navy=s=>{const d=s.getContext('2d',{willReadFrequently:true}).getImageData(0,0,s.width,s.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i]===OUT[0]&&d[i+1]===OUT[1]&&d[i+2]===OUT[2])n++;return n};
  const ps=[];for(const r of ['human','elf','dwarf','orc'])for(let v=0;v<6;v++){ps.push(['follower '+r+v,t.figFollower('#3d74d6',v,r,false,t.figPose(v,v%2===1))]);ps.push(['band '+r+v,t.figFollower('#8a4a3a',v,r,true,0)])}
  for(const j of ['farmer','herder','woodcutter','miner','fisher','builder'])ps.push(['worker '+j,t.figWorker(j,'human',1,0)],['loaded '+j,t.figWorker(j,'human',0,2,true)]);
  for(let v=0;v<4;v++)ps.push(['refugee '+v,t.figRefugee(v,'human',0)]);ps.push(['pilgrim',t.figRoad('pilgrim','human',1,0)],['kneeling',t.figKneel('pilgrim','human',1)],['down',t.figDown('traveller','human',0,1)]);
  ps.push(['sailor',t.figCrew({...t.folkLook('folk','human',3),robe:false,helm:'cap',helmC:'leather',weapon:null})]);
  const bad=ps.filter(([n,s])=>!s||navy(s));
  ok(ps.length>=60&&!bad.length,'every person on the map is the battle\'s figure, none of them outlined in navy ('+ps.length+')'+(bad.length?': '+bad.slice(0,4).map(([n,s])=>n+' '+(s?navy(s):'none')).join(', '):''));
  ok(['followerSprite','workerSprite','refugeeSprite','mapPerson','mapFigure','partySprite','banditSprite','roadPerson'].every(k=>typeof window[k]==='undefined'),'the old small figures\' makers are gone');
  const u=t.workerPic('herder','human',1);ok(/^data:image\/png/.test(u)&&u===t.spritePic('wk:herder:human:1',()=>null),'a worker\'s card picture is made once, from the battle\'s figure (ui/battlehud.js workerPic)')}
 // ---- banners: each party its own (on its card since 2026-11-01: tests/bannercard.js), none for a beast or a herd
 {const tw=t.townBy('Ashford'),L=W.lords.find(l=>!l.dead);t.spawnBandit(true);const b=t.bandits[0];
  const pt=t.asParty({pt:true,watch:'day',home:tw.name,fac:tw.owner,troops:['hum_spear'],x:0,y:0,cool:0,dir:1}),cv=t.asParty({cv:true,fac:tw.owner,from:tw.name,to:tw.name,x:0,y:0,goods:{},guards:2,cool:0,dir:1});
  const rd=t.asParty({x:0,y:0,n:3,kind:'raiders',list:['militia','militia','militia'],t:0,a:0,cool:0}),cp=t.asParty({cid:'brann',troops:['hum_levy'],x:0,y:0,order:'stay'});
  const want=[[L,'banner',t.FACS[L.fac].col,L.fac],[P,'banner',t.FACS.player.col,'crown'],[cp,'banner',t.FACS.player.col,'star'],[pt,'pennant',t.FACS[tw.owner].col,tw.owner],[b,'rag',t.BAND_FLAG[b.kind],'skull'],[rd,'rag',t.BAND_FLAG.raiders,'skull'],[cv,'trade',t.caravanCol(cv),'coin']];
  const wrong=want.filter(([q,k,c,d])=>{const B=q.banner();return !B||B.k!==k||B.col!==c||B.dev!==d}).map(([q])=>q.mapKind);
  ok(!wrong.length,'each kind its banner: a realm\'s lord its colour and emblem, you a crown on your colour, a companion a star, guards their realm\'s pennant, bands a tattered rag (raiders\' ochre), a caravan a trade pennant'+(wrong.length?': '+wrong.join(', '):''));
  const beasts=[t.asMonster({id:'wolf',x:0,y:0,lv:1,n:1}),t.asMonster({id:'dragon',x:0,y:0,lv:1,n:1}),t.asHerd({crit:true,id:'deer',x:0,y:0,n:2}),t.asRefugees({rf:true,from:tw.name,to:tw.name,n:4,x:0,y:0})];
  ok(beasts.every(q=>!(q.banner&&q.banner())&&!t.bannerAt(q,0)),'a beast, the dragon, a herd and refugees fly none');
  const sp=[];for(const [q] of want)for(const f of [0,1])sp.push([q.mapKind,look(t.bannerSprite(q.banner(),f)),t.bannerSprite(q.banner(),f)]);
  // (the owner, 2026-10-31: more detailed, its folds shaded, a finial, its device clear: a 32 cell, at most BANNER's grid)
  // (2026-11-07, the owner: "align flags in all places": outlined inside as every figure is, no ring of the outline's colour)
  const navyIn=s=>{const d=s.getContext('2d',{willReadFrequently:true}).getImageData(0,0,s.width,s.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i]===OUT[0]&&d[i+1]===OUT[1]&&d[i+2]===OUT[2])n++;return n};
  const bb=sp.filter(([n,q,s])=>s.width!==32||q.h>t.BANNER.h||q.w>t.BANNER.w||navyIn(s));info('banners: '+sp.filter((x,i)=>!(i%2)).map(([n,q])=>n+' '+q.w+'x'+q.h).join(', '));
  ok(!bb.length&&t.bannerSprite(L.banner(),0)!==t.bannerSprite(L.banner(),1),'each banner in a 32 cell, at most '+t.BANNER.w+' x '+t.BANNER.h+', outlined inside (no ring), fluttering in two frames'+(bb.length?': '+bb.slice(0,3).map(([n,q,s])=>n+' '+q.w+'x'+q.h+' '+navyIn(s)).join(', '):''));
  // (drawn: none over any party now, the owner, 2026-11-01: "remove a floating banner, show the banner detail only when you
  // inspect them along with the detail window")
  t.bandits.length=0;W.lords.forEach(l=>{l.x=-9999;l.y=-9999});W.monsters=[];W.critters=[];W.caravans=[];W.refugees=[];W.folk=[];W.patrols=[];G.mode='world';G.modal=false;t.hidePanel();G.clock=t.DAY*.3;
  let spot=null;for(let ty=12;ty<t.MH-12&&!spot;ty++)for(let tx=12;tx<t.MW-12&&!spot;tx++){const x=(tx+.5)*16,y=(ty+.5)*16;if(t.tAt(tx,ty)===t.T_OPEN&&!t.hiddenAt(x,y)&&t.TOWNS.every(z=>Math.hypot(z.x-x,z.y-y)>200)&&W.sites.every(z=>Math.hypot(z.x-x,z.y-y)>80))spot=[x,y]}
  P.x=spot[0];P.y=spot[1];P.stay=null;t.reveal();Object.assign(L,{x:P.x+40,y:P.y,inside:null,fight:null,dead:false});
  const c=t.ctx,orig=c.drawImage;let drawn=[];c.drawImage=function(img,...a){drawn.push(img);return orig.call(c,img,...a)};const sees=()=>{drawn=[];t.drawWorld();return drawn};
  try{const fl=s=>[0,1].map(f=>t.bannerSprite(s.banner(),f)),has=(d,q)=>fl(q).some(s=>d.includes(s));
   const d1=sees();
   ok(!has(d1,L)&&!has(d1,P)&&L.inView(t.vis()),'a lord in sight flies no banner over his army, nor you');L.inside=null}
  finally{c.drawImage=orig}
  // (his ring still picks him; out of sight, nothing does)
  ok(t.pickAt(L.x+6,L.y-4)===L,'his ring still picks him');L.x=P.x+t.vis()*1.5;ok(t.pickAt(L.x+6,L.y-4)!==L,'out of sight he answers no click');L.x=-9999}
 // ---- beasts, herds, the caravan and the ships: their sizes and cells
 // (E: no outline (the paper dolls' style): each figure 2 px less each way than it was with the navy one round it)
 {const E=2;
  // (the wolf and the tiger the owner's approved art, 97fbe68 and d8a04a7: the wolf larger, the tiger in a 32 cell)
  const sz={wolf:[16,12],boar:[9,6],bear:[11,8],tiger:[17,9],spider:[9,6],scorpion:[10,7],slime:[7,5],troll:[9,13],wyrm:[15,7],griffin:[12,9]},rows=[],bad=[];
  const men=[];/* (the undead march as men, man by man: no beast's figure of theirs) */for(const id of Object.keys(t.MONSTERS)){const M=t.MONSTERS[id];if(!M.mythic&&!(t.ST[M.unit]||{}).beast){men.push(id);continue}for(const f of [0,1]){const s=t.monsterMapSprite(id,f),q=look(s),z=sz[M.unit];
    if(M.mythic){if(s.width!==32)bad.push(id+' cell '+s.width);continue}
    if(!z||s.width!==(M.unit==='slime'?8:M.unit==='tiger'?32:16)||Math.abs(q.w-z[0]+E)>1||Math.abs(q.h-z[1]+E)>1)bad.push(id+' '+q.w+'x'+q.h+' in '+s.width+(q.inner||q.open?' outline '+q.inner+'/'+q.open:''));if(!f)rows.push(M.unit+' '+q.w+'x'+q.h)}}
  info('beasts: '+rows.join(', ')+'; the dragon in a 32 cell; as men: '+men.join(', '));ok(men.join()==='undead,risen'&&t.WORLD_BATTLE.on,'only the undead are drawn as men, by the march');
  ok(!bad.length&&rows.length>=10,'every beast on the map has its own small figure in a 16 cell (a slime in 8, the tiger in 32) at its size (the dragon its drake, 32: it should look huge)'+(bad.length?': '+bad.join('; '):''));
  ok(t.monsterMapSprite('wolf',0)!==t.unitSprite('wolf',1,false,0,2)&&t.monsterMapSprite('wolf',0)!==t.monsterMapSprite('wolf',1),'not the battle\'s figures, two steps each');
  // (the small ones drawn in more detail, f9b70d2: a sheep, pig, goat or hare in a 16 cell now, a hen, fowl or rabbit larger in its 8)
  const csz={cow:[11,7,16],sheep:[9,7,16],pig:[9,6,16],goat:[9,7,16],deer:[9,8,16],stag:[9,9,16],reindeer:[9,9,16],ibex:[9,8,16],gazelle:[9,8,16],hen:[7,7,8],rabbit:[8,7,8],hare:[9,8,16],fowl:[7,8,8],camel:[12,9,16],buffalo:[11,7,16],tamereindeer:[9,9,16]},cr=[],cb=[];
  for(const id of Object.keys(t.CRITTERS))for(const f of [0,1]){const s=t.critterSprite(id,f),q=look(s),z=csz[id];if(!z||s.width!==z[2]||Math.abs(q.w-z[0]+E)>1||Math.abs(q.h-z[1]+E)>1)cb.push(id+' '+q.w+'x'+q.h+' in '+s.width);if(!f)cr.push(id+' '+q.w+'x'+q.h)}
  info('herds: '+cr.join(', '));
  ok(!cb.length,'every animal of the herds at its size: a cow or a water buffalo 11 x 7 in 16, a camel 12 x 9, a sheep, pig, goat or hare in 16, deer and their kin some 9 x 8 in 16, a hen, fowl or rabbit in 8'+(cb.length?': '+cb.join('; '):''));
  // (the caravan in the battle figures' style (the owner, 2026-11-01): at their density, a soldier 16 high, its cart a man and a half;
  // built once a picture (spr); drawn on the map as big as its guards: caravans.js caravanSprite, drawCaravanArt)
  {const A=t.CARAVAN_ART,man=look(t.unitSprite('militia',0,false,0,0)),cv=[0,1,2,3,4].map(f=>look(t.caravanSprite('#c74453',f,f%A.turns))),k=cv[0].h/man.h,alone=['left','burnt'].map(h=>look(t.caravanSprite('#8a7a5a',0,0,h)));
   ok(cv.every(q=>q.cell===64&&q.w>=54&&q.w<=62&&q.h>=24&&q.h<=28)&&k>=1.3&&k<=1.85&&alone.every(q=>q.cell===32&&q.w>=26&&q.w<=31&&q.h>=24&&q.h<=28),/* (k: to 1.85 since 2026-11-06: a soldier a paper doll, its 15 rows unoutlined, the template's 16 with its outline) */'a caravan (cart, ox, drover) at the battle figures\' density: '+cv[0].w+' x '+cv[0].h+' in a 64 cell, its cart '+k.toFixed(2)+' times a soldier\'s height ('+man.h+'); the cart alone, left behind or burnt, '+alone.map(q=>q.w+' x '+q.h).join(', ')+' in a 32');
   const keys=()=>Object.keys(t.spr).filter(q=>q.startsWith('cv#')).length,n0=keys(),same=[0,1,2,3,4].every(f=>[0,1,2].every(w=>t.caravanSprite('#c74453',f,w)===t.caravanSprite('#c74453',f,w))),n1=keys();
   ok(same&&n1-n0<=(A.steps+1)*A.turns&&keys()===n1&&new Set([0,1,2,3,4].map(f=>t.caravanSprite('#c74453',f,0))).size===A.steps+1&&new Set([0,1,2].map(w=>t.caravanSprite('#c74453',1,w))).size===A.turns,'each of its pictures built once and kept (spr: '+n1+' of them), the same one each time it is drawn: '+(A.steps+1)+' of its walk, '+A.turns+' of its wheel\'s turn');
   for(let i=0;i<30&&!W.caravans.length;i++)t.sendCaravan(t.TOWNS[i%t.TOWNS.length]);const c=W.caravans[0];
   if(c){c.x=P.x+30;c.y=P.y+12;c.dir=1;const ctx=t.ctx,di=ctx.drawImage,seen=[],unmarch=Kit.watchMarch(),pics=new Set();
     // (the grass a man wades in, drawn over his feet as he is drawn: not his picture, worldterrain.js grassOver)
     ctx.drawImage=function(img,...a){if(Kit.marching&&img!==t.GRASS_OVER.cv)seen.push([img,Math.abs(this.getTransform().a)]);return di.call(this,img,...a)};try{t.drawWorld()}finally{ctx.drawImage=di;unmarch()}
     Object.keys(t.spr).filter(q=>q.startsWith('cv#')).forEach(q=>pics.add(t.spr[q]));const a=seen.filter(q=>pics.has(q[0])).map(q=>q[1]),b=seen.filter(q=>!pics.has(q[0])).map(q=>q[1]);
     ok(a.length&&b.length&&a.concat(b).every(v=>Math.abs(v-b[0])<1e-9),'on the map it is drawn as big as its guards marching round it ('+a.length+' cart, '+b.length+' guards, at '+(b[0]||0).toFixed(2)+' screen px to its pixel'+(a.concat(b).some(v=>Math.abs(v-b[0])>1e-9)?', the cart at '+[...new Set(a.map(v=>v.toFixed(2)))].join('/')+', its guards at '+[...new Set(b.map(v=>v.toFixed(2)))].join('/'):'')+')');W.caravans.length=0}
   // (its legs at the march's cadence while it moves (its own time walked, not the ground it covers), still once it stands)
   const q={},T0=1e6;let now=T0,fr=[];performance.now=()=>now;try{t.WALKED.set(q,0);t.caravanGait(q);for(let i=0;i<20;i++){now+=50;t.WALKED.set(q,i+1);fr.push(t.caravanGait(q))}now+=400;fr.push(t.caravanGait(q))}finally{delete performance.now}
   const walk=fr.slice(0,-1),flips=walk.filter((f,i)=>i&&f!==walk[i-1]).length,want=Math.floor(walk.length*.05*t.MARCH_MOVE.cadence);
   ok(walk.every(f=>f>=1&&f<=A.steps)&&new Set(walk).size===A.steps&&Math.abs(flips-want)<=1&&fr[fr.length-1]===0,'its ox and drover walk at the march\'s cadence ('+flips+' steps in '+(walk.length*.05)+' s, its guards\' '+t.MARCH_MOVE.cadence+' a second), and stand still when it stops ('+fr.join('')+')')}
  const cog=look(t.shipSprite({seed:1,big:true,col:'#c74453'})),boat=look(t.shipSprite({seed:1,big:false})),mc=t.shipSprite({seed:1,big:true,moored:true}),mb=t.shipSprite({seed:1,big:false,moored:true});
  ok(cog.cell===32&&Math.abs(cog.w-26)<=2&&Math.abs(cog.h-20)<=2&&boat.cell===16&&Math.abs(boat.w-14)<=2&&boat.h<=9,'a cog some 26 x 20 in a 32 cell ('+cog.w+' x '+cog.h+'), a rowing boat some 12 x 8 in 16 ('+boat.w+' x '+boat.h+')');
  ok(mc.width===32&&mb.width===16&&t.opaqueBox(mc)[3]===31&&t.opaqueBox(mb)[3]===15&&mc.hull>0&&mc.top>mc.hull,'moored, they keep their cells and waterlines (the pier reads their hull and castles: hull '+mc.hull+', top '+mc.top+')')}
 // ---- click targets keep their size: each kind's ring, the reach; a lord, a caravan still answer on their figures
 {const rings={};const at={x:0,y:0,V:1e9,add:(q,r,dy)=>{rings[q.mapKind]=[r,dy||0]},box(){},fig(){},camp(){}};
  const tw=t.townBy('Ashford'),L=W.lords.find(l=>!l.dead);t.spawnBandit(true);
  const things=[L,t.bandits[0],t.asParty({pt:true,watch:'day',home:tw.name,fac:tw.owner,troops:['hum_spear'],x:0,y:0,cool:0,dir:1}),t.asParty({cv:true,fac:tw.owner,from:tw.name,to:tw.name,x:0,y:0,goods:{},guards:2,cool:0,dir:1}),
   t.asMonster({id:'wolf',x:0,y:0,lv:1,n:1}),t.asHerd({crit:true,id:'deer',x:0,y:0,n:2}),t.asRefugees({rf:true,from:tw.name,to:tw.name,n:4,x:0,y:0}),t.asWorker({folk:true,home:tw.name,x:0,y:0,st:'out'})];
  for(const q of things){q.inside=null;q.dead=false;q.pick(at)}
  const want={lord:[10,4],band:[10,4],patrol:[10,4],caravan:[t.marchInteractRadius(things[3]),5]/* (a caravan's guards march round it: its army's ring, world/march.js) */,monster:[11,6],refugee:[10,4],worker:[6,4]};
  const herd=rings.critter,ks=Object.keys(rings).map(k=>k+' '+rings[k][0].toFixed(1)).join(', ');delete rings.critter;/* (a herd: each animal its own, round its figure as drawn, since 2026-12: critters.js pick) */
  ok(JSON.stringify(rings)===JSON.stringify(want)&&herd&&herd[0]>=9&&herd[0]<=16&&t.REACH===14,'every kind keeps its click ring for touch ('+ks+') and you reach what is 14 px off');
  // (a click 9 px from a lord's ring centre still meets him; on his horse's banner, away from the ring, too)
  t.bandits.length=0;W.lords.forEach(l=>{l.x=-9999;l.y=-9999});W.monsters=[];W.critters=[];W.caravans=[];W.refugees=[];W.folk=[];W.patrols=[];
  Object.assign(L,{x:P.x+40,y:P.y,inside:null,fight:null,dead:false});ok(t.pickAt(L.x+9,L.y-4)===L&&t.pickAt(L.x,L.y-4)===L,'a click on a lord\'s ring picks him, as wide as before (9 px off)')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
