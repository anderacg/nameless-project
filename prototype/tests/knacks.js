'use strict';
// The mini games (the owner, 2027-01-01: "Add mini game for breaking the prison or any other circumstances like lock picking etc.", "Go
// all"; ui/knack.js, knackgames.js, knackplay.js, world/sneak.js; doc/KNACKS_DESIGN.md): each played by a plain bot, easier by your
// skills; left to chance, the roll as it was; where they are asked and what comes of each; the sneak out on the map. No scene is drawn.
window.RUN=async()=>{const r=Kit.report(),ok=r.ok,
 t=T,P=t.P,G=t.G,W=t.W,Q=t.Knack,N=t.KNACK,C=t.Captivity,S=t.Sneak,X=t.KNACK_USE,U=t.KnackPlay;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const can=Q.can,scenes=t.Knack3D.scenes,rnd=Math.random,panel=()=>document.getElementById('panel'),el=()=>document.getElementById('knack');
 class Still{draw(){}free(){}}
 const on=()=>{N.on=true;Q.can=()=>true;t.Knack3D.scenes=new Proxy({},{get:()=>Still})},off=()=>{N.on=false;Q.can=can};
 // (the open game ended by hand: won or not; its score)
 const end=(won,score)=>{const q=Q.now;q.start();if(score!=null)q.score=score;q.finish(won,'x');q.t+=1;q.close()},soon=()=>new Promise(r=>setTimeout(r,0));
 const btn=(a,arg)=>[...panel().querySelectorAll('[data-act="'+a+'"]')].find(b=>arg==null||b.dataset.arg===String(arg));
 // ---- a bot for each (the joust's: tests/joust.js): plain rules, react s behind what it sees
 const back=(m,v,s)=>{(m.q=m.q||[]).push(v);return m.q[Math.max(0,m.q.length-1-Math.round(s*60))]},bot={
  lock(q,m){if(!m.st){m.st='move';m.goal=q.aim;m.seen=[]}if(m.st==='move'){const d=m.goal-q.aim;if(Math.abs(d)>.015)return q.drag(Math.sign(d)*Math.min(Math.abs(d),1/30));m.st='hold';m.late=0;return q.hold(true)}
   if(m.st==='hold'){if(q.stuck)m.late+=1/60;if(m.late>.42||!q.held){m.seen.push([q.aim,q.turn]);q.hold(false);m.seen.sort((a,b)=>b[1]-a[1]);const [b0,r0]=m.seen[0],far=r0<=.05?null:.42*(1-Math.pow(Math.min(1,r0/.88),1/2.1))+.07,un=x=>Math.min(...m.seen.map(s=>Math.abs(s[0]-x))),A=b0+far,B=b0-far;
     m.goal=Math.max(-1,Math.min(1,far==null?m.seen.length%2?b0+(b0>0?-1:1)*.46*m.seen.length:-b0:(Math.abs(A)>1?B:Math.abs(B)>1?A:un(A)>un(B)?A:B)+(Math.random()-.5)*.08));m.st='rest';m.r=.25}return}if((m.r-=1/60)<=0)m.st='move'},
  bars(q,m){q.hold(back(m,q.is,.42)==='away')},
  keys(q,m){if(q.rest<=0&&q.out==null&&q.got==null){m.at??=(Math.random()-.5)*.24-.12;if(q.off>=m.at){q.hold(true);q.hold(false);m.at=null}}},
  trap(q,m){const s=back(m,[q.n+q.v*.18,q.mid],.25);q.hold(s[0]<s[1])},
  iron(q,m){if(q.fire>0||q.blow!=null)return m.at=null;m.at??=q.k.hot+(Math.random()-.5)*.24/q.cool;if(q.heat<=m.at){q.hold(true);q.hold(false);m.at=null}},
  horse(q,m){const s=back(m,q.b+q.v*.3+(q.way||0)*.15,.36);q.lean=Math.abs(s)<.08?0:-Math.sign(s)},
  arm(q,m){q.hold(back(m,q.is==='tire',.42))},
  dice(q){if(q.wait<=0&&q.button()){if(q.stage==='mine')q.keep=q.mine.map(v=>v>=4);q.press()}}};
 const play=(k,p)=>{const q=new Q.kinds[k]({p});q.paint=()=>{};q.keys={};q.begun=true;const m={};for(let i=0;i<60*90&&!q.over;i++){bot[k](q,m);if(!q.over){q.t+=1/60;q.step(1/60)}}return q};
 const say=window.sfx;
 try{
  window.sfx=()=>{};
  for(const k of Object.keys(Q.kinds)){if(k==='joust')continue;const R=p=>{let w=0,s=0,done=0;for(let i=0;i<60;i++){const q=play(k,p);done+=!!q.over;w+=q.over?.won===true;s+=q.t}return{w:w/60,s:s/60,done}},a=R(.15),b=R(.85);
   ok(a.done===60&&b.done===60&&a.s<30&&b.s<30,k+': it always ends, in about '+a.s.toFixed(0)+' s hard, '+b.s.toFixed(0)+' s easy');
   if(k==='dice')ok(a.w>.25&&a.w<.65,'dice: fair, '+Math.round(a.w*100)+'% won by plain play');else ok(b.w>a.w+.1&&b.w>.55,k+': your skills count ('+Math.round(a.w*100)+'% won hard, '+Math.round(b.w*100)+'% easy)')}
  // ---- asked where no game can be shown: the roll as it was, at once
  {off();let r=null;Kit.stub(0,()=>Q.ask('lock',{p:.5,label:'x',draw:Math.random},(w,by)=>{r=[w,by]}));ok(r&&r[0]===true&&r[1]==='chance'&&!Q.now,'no game to show: the roll, at once')}
  on();
  // ---- the panel: Back and the roll until you begin, then Give up; a tap on Continue ends it
  {Kit.world();let r=null,bk=0,bg=0;const ask=()=>Q.ask('lock',{p:.4,label:'x',draw:()=>0,back(){bk++},begin(){bg++}},(w,by)=>{r=[w,by]});ask();
   ok(el()&&/Leave it to chance \(40%\)/.test(el().textContent)&&el().querySelector('[data-act="kn-back"]')&&document.querySelectorAll('#knack').length===1,'the panel: what to do, its button, Back and “Leave it to chance (40%)”');
   el().querySelector('[data-act="kn-back"]').click();ok(bk===1&&!Q.now&&!el()&&r===null&&bg===0,'Back before you begin: nothing counted');
   ask();Q.now.start();ok(bg===1&&el().querySelector('[data-act="kn-quit"]')&&el().querySelector('[data-act="kn-back"]').hidden,'begun: no Back, and Give up in the roll’s place');t.act('kn-chance');ok(Q.now&&!r,'(and no roll to fall back on)');
   t.act('kn-quit');Q.now.t+=1;Q.now.close();await soon();ok(r&&r[0]===false&&r[1]==='hand'&&!el(),'given up: lost');
   r=null;ask();el().querySelector('[data-act="kn-chance"]').click();await soon();ok(r&&r[0]===true&&r[1]==='chance'&&!Q.now,'left to chance: the roll');
   G.speed=4;ask();ok(G.speed===1,'on the running map it goes at 1×');Q.now.drop();ok(G.speed===4,'and as before after');G.speed=1}
  // ---- a chest: a lock, or a trap under its lid
  {const ruin=W.sites.find(s=>s instanceof t.Ruins&&!s.within),rng=U.rng,hurt=()=>P.hp=t.vitals()[0];let trap=false;U.rng=()=>({chance:()=>trap,next:()=>.5,int:(a,b)=>a});
   const chest=(won,by)=>Kit.stub(.5,()=>{const g=P.gold;let m='';hurt();U.chest(ruin,'A chest.',x=>{m=x});const k=Q.now.kind;by==='chance'?t.act('kn-chance'):end(won);return{g:P.gold-g,m,k,hp:P.hp}});
   const a=chest(true),b=chest(false),c=chest(null,'chance');ok(a.k==='lock'&&b.g>0&&c.g===b.g&&Math.abs(a.g/b.g-1-X.chest.more)<.05,'a chest: its lock picked, '+a.g+' gold; your picks broken or “Break it open”, '+b.g+' as it always held');
   trap=true;const d=chest(true),e=chest(false);ok(d.k==='trap'&&d.g===a.g&&d.hp===t.vitals()[0]&&e.g===b.g&&e.hp<d.hp&&e.hp>=d.hp*(1-X.chest.hurt[1])-1,'a trapped one: let down, whole; set off, '+(d.hp-e.hp)+' health and the chest all the same');
   Kit.stub(.5,()=>{P.hp=3;U.chest(ruin,'',()=>{});end(false)});ok(P.hp>=1,'it never kills');hurt();U.rng=rng;
   off();{const g=P.gold;let m='';Kit.stub(.5,()=>U.chest(ruin,'A chest.',x=>{m=x}));ok(P.gold-g===b.g&&/^A chest\. The chest holds/.test(m),'no game to show: the chest as it always was')}on()}
  // ---- a hideout's stash: picked, more of it; seen at its lock, they come
  {const h=W.sites.find(s=>s instanceof t.Hideout&&s.stashAt());Kit.world();h.cleared=true;const take=won=>{h.hoard={gold:200,gear:0};const g=P.gold;h.atStash();end(won);return P.gold-g},a=take(true),b=take(false);ok(b===Math.round(200*(1+t.tm('loot')))&&Math.abs(a/b-1-X.stash.more)<.02,'their stash: picked '+a+' gold, broken open '+b);
   h.hoard={gold:200,gear:0};h.atStash();t.act('kn-back');ok(h.hoard.gold===200&&!Q.now,'Back: it stays shut and full');h.cleared=false;h.hoard=null}
  // ---- the smithy: part of the fee back by your blows; a day's work at the anvil
  {const town=t.TOWNS.find(x=>x.T.smith!==false&&!x.gone),g0=P.gold=500;U.forged(town,100);ok(Q.now?.kind==='iron','what you have made: lend a hand at the anvil');end(true,1);ok(P.gold===g0+Math.round(100*X.smith.back),'five clean blows: '+Math.round(100*X.smith.back)+' of a 100 gold fee back');
   U.forged(town,100);end(false,.2);ok(P.gold===g0+40,'poor work: the fee as it was');U.forged(town,100);t.act('kn-chance');ok(P.gold===g0+40&&!Q.now,'left to the smith: the same');
   delete P.anvil;ok(!U.anvilWhy(town),'work at the anvil');U.anvil(town);t.act('kn-back');ok(!U.anvilWhy(town),'Back: still to do');const g=P.gold;U.anvil(town);end(true,1);ok(P.gold===g+X.anvil.wage[1]&&/tomorrow/.test(U.anvilWhy(town)),'done: '+X.anvil.wage[1]+' gold, and no more there today');G.day++;ok(!U.anvilWhy(town),'the next day again')}
  // ---- the tavern's table: in its window, so many a day, the stake won or lost, level back
  {const town=t.TOWNS.find(x=>x.T.broker)||t.TOWNS[0];P.gold=300;delete P.games;t.enterTown(town);t.act('tab','tavern');ok(btn('table-dice',10)&&btn('table-arm',50),'the tavern: dice and an arm to wrestle, 10 to 50 gold');
   t.act('table-dice','25');ok(Q.now?.kind==='dice'&&P.gold===300,'a stake on the dice');end(true);await soon();ok(P.gold===325&&U.left()===X.table.games-1,'won: '+(P.gold-300)+' gold, '+U.left()+' games left today');
   t.act('table-arm','50');ok(Q.now?.kind==='arm','an arm');end(false);await soon();ok(P.gold===275,'lost: the stake gone');t.act('table-dice','10');end(null);await soon();ok(P.gold===275&&U.left()===0&&btn('table-dice',10).disabled,'level: the stake back; three played, no more today');
   t.act('table-dice','10');ok(!Q.now,'(nor by asking)');G.day++;ok(U.left()===X.table.games,'the next day again');Kit.world()}
  // ---- a runaway horse
  {let r='no';const e={mk:'horse',coat:'horse'};P.gear.mount=null;U.horse(e,w=>{r=w});ok(Q.now?.kind==='horse','a runaway horse: calm it yourself');end(true);ok(r===true,'calmed');U.horse(e,w=>{r=w});end(false);ok(r===false,'thrown')}
  // ---- out of a cage: the way you chose, then the sneak; where you come out you stay
  {const lair=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within),hold=()=>{Kit.world();t.bandits.length=0;P.stay=null;P.hp=t.vitals()[0];C.held={k:'band',band:'bandits',name:'the bandits',since:G.day,from:t.Clock.hours(),ransom:100,tried:[],away:[],with:[],at:{k:'site',i:lair.i,seed:lair.seed}};P.x=lair.x;P.y=lair.y;C.open();t.act('held-refuse')};
   hold();const c=C.held;t.act('held-break','lock');ok(Q.now?.kind==='lock','“Pick the lock”');end(true);await soon();const s=S.now;ok(s&&G.mode==='world'&&C.held===c&&s.G.length>=t.SNEAK.men[0]&&s.G.length<=t.SNEAK.men[1],'the door open: out on the map, '+s?.G.length+' guards on their rounds, still held');
   ok(t.UNDERWAY.find(r=>r.k==='sneak').on()&&!t.UNDERWAY.find(r=>r.k==='held').on(),'the box under the minimap says so');
   {const g=s.G[0];for(const o of s.G)if(o!==g){o.x=s.q.x+900;o.y=s.q.y}g.x=P.x+40;g.y=P.y;g.dir=0;g.sure=0;s.t=5;const look=(d,a)=>{g.sure=0;g.dir=a;let T=0;while(g.sure<1&&T<5){S.look(s,g,1/30);g.dir=a;T+=1/30}return T};
    g.x=P.x+S.farOf(s)*.5;const seen=look(0,Math.PI),past=look(0,0);ok(past>=5&&(seen<2||S.ray(g.x,g.y,Math.PI,40)<40),'before him he is sure of you in '+seen.toFixed(1)+' s; behind him never')}
   const x=s.q.x+(t.SNEAK.far+1)*t.TILE;P.x=x;P.y=s.q.y;S.step(.1);ok(!S.now&&!C.held&&/broke|slip past/i.test(panel().textContent)&&Math.abs(P.x-x)<t.TILE*3,'past the ring: free, where you walked to');t.act('dlg-ok');
   hold();t.act('held-break','bars');end(true);await soon();{const q=S.now,g=q.G[0];S.seen(q,g,'x');ok(q.on&&S.state()==='seen'&&t.Speech.list.has(g)&&!!t.wuiBox(g),'seen: one shouts, and they come');g.x=P.x+2;g.y=P.y;const hp=P.hp;S.step(.05);ok(!S.now&&C.held&&P.hp<hp&&/run you down/.test(panel().textContent),'caught: beaten, and still held')}
   hold();t.act('held-break','keys');end(false);await soon();ok(!S.now&&C.held&&C.held.prison.tried,'the keys missed: caught at it, as a failed try always was');
   C.held=null;Kit.world()}
 }catch(e){r.exc(e)}finally{window.sfx=say;Math.random=rnd;Q.now?.drop();Q.can=can;N.on=false;t.Knack3D.scenes=scenes;S.now=null;C.held=null;r.out()}};
