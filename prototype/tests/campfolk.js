'use strict';
// Your camp's people (the owner, 2026-11-28: "recheck the player camps sprites whether one man vs many people in army sprite make
// sense"): alone, you alone by your fire and one lean-to; a band, you and a few of yours; an army, more of them and more tents,
// never a crowd; the first round the fire, the rest by their tents; by night only the watch; none before the fire burns, none
// while a fight has them, nor you while you stay in a holding.
// The watch counts (the owner, 2026-11-29): the men up are in a fight that finds the camp from its first moment, and raise the alarm.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,C=t.CampSite,F=t.CAMP_SITE.folk;Kit.begin('soldier',1);Kit.clear();Kit.world();
 const [x,y]=Kit.field(t.TOWNS[0]);
 const camp=(troops,lv)=>{if(P.camp){P.camp=null;C.strike('you')}Kit.goTo(x,y);P.troops=troops;P.level=lv||1;for(let i=0;i<6;i++)t.updateWorld(1/30);t.drawWorld();t.pitchCamp();const h=P.camp.up-P.camp.at;P.camp.up=P.camp.at;
  const c=C.yours(P.x,P.y),L=C.layoutOf(c);return{c,L,h,who:C.folkOf(c,L)}};
 const day=fn=>{const k=window.darkness;window.darkness=()=>0;try{return fn()}finally{window.darkness=k}},night=fn=>{const k=window.darkness;window.darkness=()=>1;try{return fn()}finally{window.darkness=k}};
 const rows=[];
 day(()=>{
  // ---- alone
  {const {c,L,who}=camp({});rows.push('alone: '+L.length+' tent, '+who.length+' up');
   ok(C.humble()&&L.length===1&&who.length===1&&who[0].type==='hero'&&Math.hypot(who[0].x-c.x,(who[0].y-c.y)/t.CAMP_SITE.squash)<=F.seat+1,'alone: one makeshift tent, and you alone by your fire')}
  // ---- a band and an army: more tents, more of yours about, never more than the most
  {const a=camp({hum_levy:12}),b=camp({hum_levy:40,hum_foot:20},6),d=camp({hum_levy:100,hum_foot:60,hum_knight:40},9);
   rows.push('12 men: '+a.L.length+' tents, '+a.who.length+' up','60 men: '+b.L.length+' tents, '+b.who.length+' up','200 men: '+d.L.length+' tents, '+d.who.length+' up');
   ok(a.who.length===1+Math.ceil(12/F.per)&&b.who.length===1+F.most&&d.who.length===1+F.most&&a.L.length<b.L.length&&b.L.length<d.L.length,'a band shows you and a man for every '+F.per+' of yours, an army '+F.most+' at most, its tents more with its men ('+[a,b,d].map(z=>z.L.length+' tents/'+z.who.length+' up').join(', ')+')');
   const seats=d.who.slice(0,F.seats),rest=d.who.slice(F.seats);
   ok(seats.every(u=>Math.hypot(u.x-d.c.x,(u.y-d.c.y)/t.CAMP_SITE.squash)<=F.seat+1)&&rest.length>0&&rest.every(u=>d.L.some(q=>Math.abs(u.x-q.x)<=F.door[0]&&u.y-q.y===F.door[1])),'the first '+F.seats+' stand round the fire, the rest each by a tent\'s door');
   ok(d.who[0].type==='hero'&&d.who.every(u=>u.campMan&&!u.walking)&&new Set(d.who.map(u=>u.x+','+u.y)).size===d.who.length&&C.folkOf(d.c,d.L)===d.who,'each stands in his own place, kept from frame to frame');
   // ---- on the frame: an entry a man, drawn
   const ents=[];C.draw(ents,{x:P.x-200,y:P.y-100},d.c);const mine=ents.filter(e=>e.own),bad=ents.filter(e=>Object.keys(e).some(k=>!(k in t.WORLD_ENT)));
   let err='';try{for(let i=0;i<3;i++)t.drawWorld()}catch(e){err=e.message}
   ok(mine.length===d.who.length+(t.Drill.of(d.c,d.L)?.men.length||0)+t.CampGuard.on(d.c.key).length&&!bad.length&&!err,'the camp puts each of them on the map\'s list ('+mine.length+', those at drill and on guard among them), and the map draws'+(err?' ('+err+')':''));
   // ---- not you while you stay in a holding; none while a fight has them
   const away=C.folkOf({...d.c,heroAway:true,key:'zz1'},d.L),none=C.folkOf({...d.c,folk:false,key:'zz2'},d.L);C.men.delete('zz1');C.men.delete('zz2');
   ok(away.length===F.most&&away.every(u=>u.type!=='hero')&&!none.length,'while you stay in a holding your men are by the fire without you; a camp a fight caught shows none (they are on the field)');
   // ---- none before the fire burns
   P.camp.up=t.Clock.hours()+1;const e2=[];C.draw(e2,{x:P.x-200,y:P.y-100},d.c);P.camp.up=P.camp.at;
   ok(!e2.some(e=>e.own),'while the camp goes up none stands in it yet (your men stand by, as marchers)')}});
 // ---- by night: the watch
 night(()=>{const d=camp({hum_levy:100,hum_foot:60},9);rows.push('200 men by night: '+d.who.length+' up');
  ok(d.who.length===1+Math.ceil(F.most/F.watch),'by night only the watch is up: you and '+Math.ceil(F.most/F.watch)+' of '+F.most)});
 info(rows.join('; '));
 // ---- the watch counts (the owner, 2026-11-29: "make watch count"; CAMP_WAKE.watch, alarm): the men up in your camp fight from the
 // first moment, where they stood, and raise the alarm: the morale's loss by its share; by night only the watch is up
 {const X=t.CAMP_WAKE,S=t.SUPPLY,loss=Math.round(S.camp.caught*X.alarm),logs=[],log0=window.log;
  const caught=lit=>{camp({hum_levy:30,hum_foot:18});if(!lit)P.camp.up=t.Clock.hours()+1;P.morale=60;G.encCool=0;logs.length=0;
    const c=C.yours(P.x,P.y),L=C.layoutOf(c),W=C.watch(c,L).map(u=>({x:u.x,y:u.y,type:u.type}));G.enc={kind:'party',ref:{cool:0,x:P.x+60,y:P.y},list:['militia','militia']};t.startBattle({enemies:['militia','militia'],tournament:false});
    const b=t.B;for(const u of b.units)if(u.team===1){u.cd=99;u.s={...u.s,spd:0}}t.updateBattle(.001);const mine=b.units.filter(u=>u.team===0&&!u.hero&&u.sourceArmy===P),up=mine.filter(u=>!u.waiting),at=W.every(m=>{const f=b.world.field(m);return up.some(u=>u.type===m.type&&Math.hypot(u.x-f.x,u.y-f.y)<=2*b.world.scale)});
    const r={W:W.length,up:up.length,at,all:mine.length,wake:b.campWake?.men.length,morale:P.morale,said:logs.filter(m=>/watch raises the alarm/.test(m)).length,old:logs.filter(m=>/in camp, unready/.test(m)).length,n:t.CampWake.up,alive:up.every(u=>u.hp>0&&!u.left)};
    b.over=true;b.endT=0;window.eval('B=null');t.fieldDone();Kit.world();return r};
  window.log=(m,...a)=>{logs.push(m);return log0(m,...a)};
  try{const d=day(()=>caught(true)),n=night(()=>caught(true)),cold=day(()=>caught(false));
   ok(d.W===Math.min(F.most,Math.ceil(d.all/F.per))&&d.n===d.W&&d.up===d.W&&d.at&&d.alive&&d.wake===d.all-d.n,'a fight finds your camp by day: the men about it are in it from its first moment, each where he stood ('+d.n+' of '+d.all+' up, '+d.wake+' in the tents)');
   ok(n.n===Math.ceil(d.n/F.watch)&&n.up===n.n&&n.at&&n.wake===n.all-n.n,'by night only the watch is up ('+n.n+' of '+n.all+')');
   ok(d.morale===60-loss&&loss<S.camp.caught&&d.said===1&&!d.old&&n.morale===60-loss,'the watch raises the alarm: morale −'+loss+', not −'+S.camp.caught);
   ok(cold.n===0&&cold.up===0&&cold.morale===60-S.camp.caught&&cold.old===1&&!cold.said,'found before its fire burns, no watch is set: all in the tents, morale −'+S.camp.caught);
   X.watch=false;const off=day(()=>caught(true));X.watch=true;ok(off.n===0&&off.up===0&&off.morale===60-S.camp.caught,'CAMP_WAKE.watch off: as before')}
  finally{window.log=log0;X.watch=true}}

 // ---- what they are at (rest, step 4: REST.ease): seated round the fire and turned to it; by night the last on his feet, looking out
 {const to=(u,c)=>Math.cos(u.dir-Math.atan2(c.y-u.y,c.x-u.x)),of=d=>C.folkOf(d.c,d.L);
  const d=day(()=>camp({hum_levy:30})),D=of(d),fire=D.slice(0,4).filter(u=>u.stance.startsWith('rest'));
  ok(D.length>1&&fire.length>0&&fire.every(u=>to(u,d.c)>.7),'by day '+fire.length+' of '+D.length+' sit round the fire, turned to it');
  const n=night(()=>{const d=camp({hum_levy:30},22);return{c:d.c,N:of(d)}}),w=n.N[n.N.length-1];
  ok(n.N.length>1&&w.type!=='hero'&&w.stance===''&&to(w,n.c)<0&&n.N.slice(0,-1).every(u=>u.stance),'by night one of the '+n.N.length+' keeps watch on his feet, his back to the fire')}
 // ---- the tents it was pitched with (the owner, 2026-12-03: "make players tents stay the same until upgrades. Tents also increase
 // based on the army numbers which may take longer time if big army"): kept while it stands, more for a bigger band the next time,
 // and the longer to put up
 {const a=day(()=>camp({hum_levy:12},6)),k0=a.L.length,h0=a.h,m0=P.camp.men;P.troops={hum_levy:100,hum_foot:60};
  const L1=C.layoutOf(C.yours(P.x,P.y));ok(L1.length===k0&&C.yours(P.x,P.y).n===m0&&m0<20,'more men join the camp: its '+k0+' tents stay as they were pitched');
  const b=day(()=>camp({hum_levy:100,hum_foot:60},6)),h1=b.h;
  ok(b.L.length>k0&&h1>h0&&Math.abs(h1*60-Math.min(t.SUPPLY.camp.pitch.max,t.SUPPLY.camp.pitch.base+t.SUPPLY.camp.pitch.tent*b.L.length))<1e-6,'camped again: '+b.L.length+' tents for 160 men, up in '+Math.round(h1*60)+' game minutes (12 men: '+k0+' tents, '+Math.round(h0*60)+')');
  P.camp.up=P.camp.at+1;P.camp.at-=.5;ok(C.pitching('you',t.partySize())&&!C.burning(b.c,b.L)&&Math.abs(t.campPitchProgress()-1/3)<1e-6,'while they go up: on the game clock, no fire yet');P.camp.up=P.camp.at}
 // ---- packed (the owner, 2026-12-03: "when destroy camp it should follow the current characters position and make them walk and
 // manage their tent like store or dismiss the tent"): your men walk from where they stand to the tents and strike them in turn,
 // then gather at the fire, put out
 day(()=>{const d=camp({hum_levy:100,hum_foot:60},9),who=C.folkOf(d.c,d.L).filter(u=>u.type!=='hero'),cam={x:P.x-200,y:P.y-100};t.breakCamp();
  const at=f=>{const p=P.camp.pack;t.G.clock=t.G.clock0+((p.at+(p.until-p.at)*f)-p.at)*t.DAY/24;const e=[];C.draw(e,cam,d.c);return{w:C.packWalk(d.c,d.L),e}};
  t.G.clock0=t.G.clock;const s=at(0),full=t.CAMP_SITE.pole+t.CAMP_SITE.rise;
  ok(s.w.men.length>=who.length&&who.every(u=>s.w.men.some(m=>m.x===u.x&&m.y===u.y))&&s.w.tent.every(p=>p===full)&&!s.w.out,'packing begins where they stand: '+s.w.men.length+' of yours, every tent still up');
  const m=at(.1),moving=m.w.men.filter(u=>u.walking);ok(moving.length>0&&m.e.filter(e=>e.own).length===m.w.men.length,'then they walk to the tents ('+moving.length+' walking)');
  const h=at(.5),down=h.w.tent.filter(p=>p<=0).length,part=h.w.tent.filter(p=>p>0&&p<full).length;
  ok(down>0&&down<d.L.length&&h.w.tent[0]===full&&h.w.tent[d.L.length-1]<=0,'halfway: '+down+' of '+d.L.length+' struck, '+part+' coming down, the last pitched first');
  const g=at(.999);ok(g.w.out&&g.w.tent.every(p=>p<=0)&&g.w.men.every(u=>Math.hypot(u.x-d.c.x,u.y-d.c.y)<=12),'all struck, they gather at the fire, put out');
  t.G.clock=t.G.clock0;t.cancelCampPack();delete t.G.clock0})
 // ---- off
 {F.on=false;try{const d=day(()=>camp({hum_levy:12}));ok(!d.who.length,'CAMP_SITE.folk.on false: an empty camp, as before')}finally{F.on=true}}
});
