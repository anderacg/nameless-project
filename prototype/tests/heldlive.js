'use strict';
// Time lived, never skipped (the owner, 2027-01-01: "When you in the prison you should in the prison and the game run in real time, the text
// choices should use the same dialogue system. Same goes for walk with some days etc. there should be no skipping time"): held, you are
// in the cage on the map while it runs (world/captive.js), its talk in the dialogue box; a choice's hours pass on the map (world/bide.js).
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,C=t.Captivity,X=t.CAPTIVITY,K=t.Captive,V=t.CAPTIVE,BD=t.Bide;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const rnd=Math.random,sells=C.sells,pass0=t.Clock.passHours,watch0=C.watch;C.sells=()=>false;(0,eval)('BIDE.on=true');
 const box=()=>document.getElementById('panel').innerHTML,hrs=()=>t.Clock.hours(),run=(s,d=1/20)=>{for(let i=0;i<s/d;i++)t.updateWorld(d)};
 const toH=h=>{const k=t.DAY/24;G.clock+=h*k;run(.1)};let skips=0;t.Clock.passHours=function(h){skips++;return pass0.call(this,h)};
 const hold=(o={})=>{Kit.world();t.bandits.length=0;P.stay=null;G.road=null;BD.now=null;C.scattered=[];P.quests=[];P.troops={};P.gold=400;P.hp=t.vitals()[0];P.fac=null;C.cv=null;
  C.held={k:'band',band:'bandits',name:'the bandits',since:G.day,from:hrs(),ransom:100,tried:[],away:[],with:[],at:null,...o}};
 try{
  // ---- the cage: on the map, the clock running, you in it
  const lair=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);
  hold({at:{k:'site',i:lair.i,seed:lair.seed}});P.x=lair.x;P.y=lair.y;C.open();ok(/tbx|dialog/.test(document.getElementById('panel').className+document.getElementById('panel').outerHTML)&&t.DialogueBox.now!==null,'their terms in the dialogue box');
  t.act('held-refuse');const c=C.held,q=c.prison;ok(q&&G.mode==='dialog'&&/Your guard/.test(box()),'refused: your guard speaks with you, in the same box');
  const h0=hrs(),d0=G.day;t.act('held-wait');ok(G.mode==='world'&&!G.modal&&C.held===c&&hrs()===h0,'Wait: the talk shut, no time skipped, still held');
  run(3);ok(hrs()>h0&&hrs()-h0<1&&C.held===c&&G.mode==='world','the clock runs on as on any march ('+((hrs()-h0)*60|0)+' min in 3 s)');
  ok(Math.hypot(P.x-c.cell.x,P.y-c.cell.y)<1&&Math.hypot(P.x-lair.x,P.y-lair.y)<(V.cell.r[1]+4)*t.TILE,'you are in the cage at '+lair.name+', '+(Math.hypot(P.x-lair.x,P.y-lair.y)/t.TILE).toFixed(1)+' tiles off its middle');
  ok(t.heroKept()&&t.heroStill()&&!P.onMap(),'not your own master: nobody hunts you, no army of yours marches');
  // (drawn: you seated, a guard by it, and the cage unless it is the place's own)
  {const e=[];K.ents(e,G.cam);ok(e.length===(c.cell.own?2:3)&&K.hero.stance==='rest'&&Math.abs(K.hero.x-c.cell.x-V.cell.dx)<.01,'drawn: you seated in it, a guard by it'+(c.cell.own?' (the hideout\u2019s own cage)':', the cage round you'))}
  // (an order to march, a chase: neither moves you)
  P.tx=P.x+300;P.ty=P.y;G.chase=lair;run(1);ok(P.tx===null&&!G.chase&&Math.hypot(P.x-c.cell.x,P.y-c.cell.y)<1,'an order to march does not move you');
  // (Talk under the minimap, and a tap on yourself)
  {const row=t.UNDERWAY.find(r=>r.k==='held');ok(row.on()===c&&/Captive/.test(row.line(c))&&/next guard/.test(row.line(c)),'under way: '+row.line(c).replace(/<[^>]+>/g,' '));
   t.act('uw-held');ok(G.mode==='dialog'&&/Your guard/.test(box()),'its Talk opens the box');t.act('held-wait');K.tap(P.x,P.y);ok(G.mode==='dialog','so does a tap on yourself');t.act('held-wait');K.tap(P.x+400,P.y);ok(G.mode==='world'&&P.tx===null,'a tap on the land: no march')}
  // (the guard changes: on the map, no page popped)
  {const n=q.n,o=q.offer,a=q.next;ok(Math.abs(a-h0-V.watch)<.1,'the guard changes every '+V.watch+' hours');window.Math.random=()=>.99;toH(a-hrs()+.05);window.Math.random=rnd;ok(C.held===c&&q.n===n+1&&q.offer<o&&G.mode==='world'&&q.next>a,'the guard changed: their ask lower ('+o+' → '+q.offer+'g), the map not stopped for it')}
  {window.Math.random=()=>.99;let n=0;while(C.held&&n++<60)toH(V.watch+.01);window.Math.random=rnd;ok(!C.held&&n<=X.prison.watches+1&&G.mode==='dialog'&&/turn you out/.test(box())&&/Free, near/.test(box()),'after '+n+' watches they turn you out, told in the same box');t.act('dlg-ok');ok(G.mode==='world'&&!t.heroKept(),'and you are your own master')}
  // ---- a holding's: on clear ground, off its buildings, streets and walls
  {let bad=[],n=0;for(const x of t.TOWNS.slice(0,14)){n++;const s=C.spot({k:'holding',town:x.name}),a=K.find(s),i=Math.floor(a.x/t.TILE),j=Math.floor(a.y/t.TILE);
    for(const [dx,dy] of [[-1,-1],[0,-1],[-1,0],[0,0]])if(t.occAt(i+dx,j+dy)>0||t.tAt(i+dx,j+dy)===t.T_ROAD||!t.walkAt(a.x+(dx+.5)*t.TILE,a.y+dy*t.TILE))bad.push(x.name)}ok(!bad.length,n+' holdings: a cage set up on clear ground by each'+(bad.length?' (not '+[...new Set(bad)].join(', ')+')':''))}
  // ---- their service: with a band of theirs near, you go behind it; its hours up, let go where you are
  {hold();const b=t.asParty({kind:'bandits',troops:Array(6).fill('militia'),x:P.x+200,y:P.y,cool:0});t.bandits.push(b);C.open();t.act('held-serve');const w=C.held?.work;
   ok(w&&w.lead?.k==='band'&&K.lead()===b&&G.mode==='world'&&!K.still(),'riding with the band: behind one of theirs near you, for '+Math.round(w.until-hrs())+' hours');
   const x0=P.x,y0=P.y;let n=0;while(C.held&&Math.hypot(P.x-x0,P.y-y0)<30&&n++<40)run(.5);ok(C.held&&Math.hypot(P.x-x0,P.y-y0)>=30,'you walk after it ('+(Math.hypot(P.x-x0,P.y-y0)|0)+' px)');
   C.open();ok(/hours|h more|day/.test(box())&&!document.querySelector('[data-act="held-persuade"]')&&document.querySelector('.nav [data-act="held-wait"]'),'its talk while you ride: how long is left');t.act('held-wait');
   const at=[P.x,P.y];w.until=hrs()+.01;run(1);ok(!C.held&&G.mode==='dialog'&&/let you go/.test(box())&&Math.hypot(P.x-at[0],P.y-at[1])<t.TILE*(X.release.loose.near+4),'its hours up: let go where you are');t.act('dlg-ok');
   hold();t.bandits.push(b);b.gone=b.dead=false;b.x=P.x+60;b.y=P.y;C.open();t.act('held-serve');b.dead=true;run(.2);ok(!C.held&&/beaten and scattered/.test(box()),'the band beaten: nobody holds you any more');t.act('dlg-ok')}
  {hold({at:{k:'site',i:lair.i,seed:lair.seed}});C.open();t.act('held-serve');const w=C.held?.work;run(1);const e=[];K.ents(e,G.cam);ok(w&&!w.lead&&K.still()&&K.hero.stance==='tend'&&e.length===1,'none of theirs near: you work at their place, no cage');C.held=null}
  // (a save in the cage)
  {hold({at:{k:'site',i:lair.i,seed:lair.seed}});C.open();t.act('held-refuse');t.act('held-wait');run(.5);const cell=[C.held.cell.x,C.held.cell.y],d=JSON.parse(JSON.stringify(t.saveRecord()));t.applySave(d);ok(C.held?.prison&&C.held.cell.x===cell[0]&&C.held.cell.y===cell[1]&&/Your guard/.test(box()),'saved in the cage: loaded, you are in the same one');C.held=null;t.hidePanel();Kit.world()}
  // ---- hours spent: lived on the map, then the rest of the outcome, then its page again
  {const e={settle(){this.gone=1}};let got=null;G.mode='road';G.road=e;const a=hrs();BD.spend(2,{label:'Resting'}).then(()=>{got=G.mode});
   ok(G.mode==='world'&&BD.now&&hrs()===a&&/Resting/.test(t.UNDERWAY.find(r=>r.k==='bide').line(BD.now)),'two hours of rest: on the map, none skipped');run(1);ok(BD.now&&hrs()>a&&hrs()<a+1,'and the clock runs');
   toH(2);ok(!BD.now&&G.mode==='road','the hours up: its page is back');G.road=null;G.mode='world'}
  {const e={settle(){this.gone=1}};G.mode='road';G.road=e;let done=0;BD.spend(3,{label:'Helping'}).then(()=>{done=1});run(.2);P.tx=P.x+200;P.ty=P.y;run(.2);ok(!BD.now&&e.gone&&!G.road&&P.tx!==null&&!done,'an order to march breaks it off: nothing gained, and you march');P.tx=P.ty=null}
  {const o={x:P.x+120,y:P.y,end:hrs()+.1},x0=P.x;G.mode='world';BD.spend(4,{label:'Walking with pilgrims',with:o});ok(o.end>hrs()+4,'who you walk with stays as long');let n=0;while(Math.hypot(P.x-o.x,P.y-o.y)>t.BIDE.by+6&&n++<60)run(.5);ok(BD.now&&P.x-x0>60,'you walk along with them');BD.stop()}
  // (a real one: pilgrims on the road; 'Walk and pray with them' lived beside them, then its page with what it gave)
  {Kit.world();G.road=null;const far=t.vis()+t.ENC_SPAWN.near[1]+30;let e=null;// (on a road, their shrine too far to be at it: tests/encounters.js)
   for(const s of t.W.sites){if(e)break;if(s.type==='shrine')for(let j=-24;j<=24&&!e;j++)for(let i=-24;i<=24&&!e;i++){const tx=Math.floor(s.x/t.TILE)+i,ty=Math.floor(s.y/t.TILE),x=(tx+.5)*t.TILE,y=(ty+j+.5)*t.TILE;
    if(t.tAt(tx,ty+j)!==t.T_ROAD||Math.hypot(s.x-x,s.y-y)<far||t.climAt(x,y)==='desert')continue;P.x=x;P.y=y;t.W.road=null;const q=t.roadSpawn('pilgrims',x+10,y);if(q&&!q.pray)e=q}}
   if(!e)info('no pilgrims in this world: their walk not checked');
   else{const PL=t.ENC_TUNE.pilgrims;P.morale=50;t.invAdd('good','grain',20);t.roadMeet(e);const i=e.D.acts.findIndex(a=>/Walk and pray/.test(a.label)),a=hrs();t.act('enc-do',String(i));
    ok(G.mode==='world'&&BD.now?.with===e&&hrs()===a&&P.morale===50,'Walk and pray with pilgrims: the page shuts, you walk with them, nothing skipped or given yet');
    {const T0=t.TOWNS[0],x=P.x,y=P.y;P.x=T0.x;P.y=T0.y;ok(!t.arriveStep()&&G.mode==='world','no gate you pass on the way opens');P.x=x;P.y=y}
    let n=0;while(BD.now&&n++<400)run(.25);ok(!BD.now&&hrs()-a>=PL.walk-.05&&Math.hypot(e.x-P.x,e.y-P.y)<t.TILE*3,Math.round((hrs()-a)*60)+' min on, beside them still');
    info('their page: '+G.mode+', '+!!G.road+', morale '+P.morale);window.__pil=e}}
  // (every choice that takes hours goes by this: its own hours never at once)
  ok(skips===0,'no hour skipped in any of it ('+skips+')');
  {const src=[...document.querySelectorAll('script[src*="js/"]')].map(s=>s.getAttribute('src').split('?')[0]).filter(s=>/\/(world|story)\//.test(s)),bad=[];for(const s of src){const r=new XMLHttpRequest();r.open('GET',s,false);r.send();if(/Clock\.passHours\(/.test(r.responseText)&&!/bide\.js|outcome\.js/.test(s))bad.push(s)}ok(!bad.length,'no other way of skipping hours in the world and story scripts'+(bad.length?': '+bad.join(', '):''))}
  // ---- left for dead: you lie there, on the map, till you come round
  {Kit.world();const m=t.asMonster({id:'wolf',n:2,lv:1,x:P.x+30,y:P.y,cool:0});BD.spend(t.DEATH.wake,{label:'Left for dead',lie:true});run(1);P.tx=P.x+200;P.ty=P.y;const x0=P.x;run(1);ok(BD.now&&t.heroKept()&&P.x===x0,'left for dead: you lie where you fell, nobody\u2019s prey ('+[!!BD.now,t.heroKept(),P.x-x0,G.mode,G.modal]+')');const e=[];K.ents(e,G.cam);ok(e.length===1&&K.hero.stance==='lie','drawn lying');toH(t.DEATH.wake);ok(!BD.now&&!t.heroKept(),'after '+t.DEATH.wake+' hours you come round')}
 }finally{window.Math.random=rnd;C.sells=sells;t.Clock.passHours=pass0;C.held=null;BD.now=null;G.road=null;(0,eval)('BIDE.on=false')}
 ok(!ERR.length,'no runtime errors');
});
