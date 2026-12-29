'use strict';
// Orders to the lords who serve you (doc/COMMANDER_DESIGN.md step 2; world/lordorders.js LordOrders): who takes them (the lords of the
// realm you rule), the letter, its hours, called back; read and obeyed: the march, the siege, lords sent at one holding storming it
// together, the holding taken, a siege beaten off; refused: his regard for you, his losses, his own siege, the walls too strong;
// Defend; the days up; Join me and Release, at once in your sight; a lord no longer yours; save and load; the markers, the bar, the
// taps and the list.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,LO=t.LordOrders,H=t.HighCommand,R=t.LORD_ORDERS,pn=performance.now;
 window.requestAnimationFrame=()=>0;t.TOWN_WALL.on=t.GATES.on=t.TERRAIN.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;const L=[],log0=window.log,toast0=window.toast;window.log=(m,...a)=>{L.push(m);return log0(m,...a)};window.toast=m=>{L.push('T:'+m)};const rnd=Math.random;
 try{
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null;G.capture=null};
 W.monsters=[];W.critters=[];W.patrols=[];W.caravans=[];W.fights=[];t.bandits.length=0;P.food=900;W.lords.forEach(l=>{l.fight=null;l.inside=null;l.dead=true;l.back=1e9});world();t.seenArr().fill(1);
 const HS=t.DAY/24,CK=t.DAY/t.DAY_SECONDS/t.WORLD_PACE,hours=h=>{G.clock+=h*HS;LO.hour()},said=re=>L.some(m=>re.test(m)),
   run=(ls,s,until,d=.2)=>{for(let i=0;i<s/d;i++){now+=d*1000;G.clock+=d*CK;for(const l of ls)l.brain.think(l,d);if(until&&until())return true}return !until};
 // a realm with three lords to rule, a foe with walled holdings its lords can walk to
 const f=t.FIDS.find(x=>W.lords.filter(l=>l.fac===x).length>=3&&t.fiefsOf(x).length>1),mine=W.lords.filter(l=>l.fac===f),[a,b,c]=mine,D=t.fiefsOf(f)[0],at=(z,dx,dy=0)=>t.Router.open(z.x+dx,z.y+dy,P);
 const lord=(l,x,y,n)=>{Object.assign(l,{dead:false,gone:false,held:null,inside:null,fight:null,follow:null,with:null,campaign:null,defend:null,aid:null,waylay:null,x,y,state:'rest',tgt:null,cool:0,sd:0});
   l.troops=Array(n||Math.ceil(t.lcapOf(l)*.9)).fill('hum_knight');P.lrel=P.lrel||{};P.lrel[l.id]=30;delete LO.on[l.id];return l};
 const walled=g=>t.TOWNS.filter(z=>z.owner===g&&t.TownWall.of(z)&&!z.gone&&t.Router.reach(at(D,60),t.gateGoal(z))),
   g=t.FIDS.find(x=>x!==f&&walled(x).length>=2)||t.FIDS.find(x=>x!==f&&walled(x).length),[A,B=A]=walled(g);
 ok(f&&a&&b&&c&&D&&A,'a realm to rule and a foe to send its lords at: '+[f,g,A&&A.name,B&&B.name,D&&D.name,mine.length].join(', '));
 const pa=at(A,260,40),pb=at(A,300,-40),far=()=>{P.x=t.clamp(A.x+(A.x>t.MW*t.TILE/2?-1:1)*1500,40,t.MW*t.TILE-40);P.y=A.y};lord(a,pa.x,pa.y);lord(b,pb.x,pb.y);far();
 // ---- who takes your orders
 ok(!LO.all().length&&!LO.serves(a)&&!LO.give(a,'besiege',A)&&said(/takes no orders from you/),'you rule nothing: no lord takes your orders');
 t.Crown.rules=f;P.fac=f;G.day=Math.max(G.day,20);t.setRel(f,g,'peace');
 ok(LO.all().includes(a)&&LO.all().includes(b)&&!LO.all().includes(c)&&LO.serves(a),'the realm yours: its lords in the field take them, a beaten one none ('+LO.all().length+')');
 ok(LO.kindFor(A)===null&&LO.kindFor(D)==='defend'&&!LO.give(a,'besiege',A)&&said(/is no foe of your realm/),'at peace: '+A.name+' is none to besiege; '+D.name+' is the realm\'s to defend');
 t.setRel(f,g,'war');ok(LO.kindFor(A)==='besiege'&&!LO.give(a,'defend',A),'at war: Besiege; a foe\'s holding is none to defend');
 // ---- the letter: on its way, called back, read, answered
 L.length=0;const r0=t.relWith(a),s0=a.state+a.tgt;t.ensureEcon(A);A.gar=4;
 ok(!LO.heard(a)&&LO.give(a,'besiege',A)&&LO.pending(a)&&!LO.of(a)&&a.state+a.tgt===s0&&/letter on its way/.test(LO.status(a))&&LO.eta(a)>0&&said(/Your letter to .* is on its way: to besiege/),
   'out of your sight a letter takes it: '+LO.status(a)+', '+t.ArmyOrders.long(LO.eta(a)));
 ok(LO.recall(a)&&!LO.pending(a)&&!LO.recall(a),'called back before it is read');
 LO.give(a,'besiege',A);const h=LO.next(a).due-t.Clock.hours();hours(h-.5);ok(LO.pending(a)&&!LO.of(a),'not read before its hours ('+h.toFixed(1)+' h)');
 hours(1);ok(!LO.pending(a)&&LO.of(a)?.k==='besiege'&&LO.of(a).tgt===A.name&&a.state==='march'&&a.tgt===A.name&&t.relWith(a)===r0-R.cost&&LO.back.length===1,
   'read: he obeys and marches on it; it costs a little of his regard ('+a.state+' '+a.tgt+', '+r0+' to '+t.relWith(a)+')');
 L.length=0;hours(LO.back[0].due-t.Clock.hours()+.1);ok(!LO.back.length&&said(/^A bird from .*: s?he rides to besiege /),'his answer flies back: '+L.find(m=>/A bird/.test(m)));
 // ---- his aim: the march, the siege
 ok(/^Marching on .* to besiege it/.test(LO.status(a))&&LO.way(a)&&LO.col(a)===R.kinds.besiege.col,'on the map: '+LO.status(a)+', his way drawn');
 a.state='home';a.tgt=D.name;t.lordThink(a);ok(a.state==='march'&&a.tgt===A.name,'thinking again, your order is still his aim');
 ok(run([a],900,()=>a.state==='siege')&&a.tgt===A.name&&/^Besieging .*, day 0/.test(LO.status(a))&&!LO.way(a)&&t.besieged(A),'he lays siege: '+LO.status(a));
 // ---- two sent at one holding storm it together; it falls
 P.x=b.x+20;P.y=b.y;L.length=0;ok(LO.heard(b)&&LO.give(b,'besiege',A)&&!LO.pending(b)&&LO.of(b)&&b.state==='march'&&said(/ rides to besiege /)&&!said(/A bird/),'in your sight he has it at once, and answers to your face');
 far();ok(!t.Host.besiegers(a,A).includes(b),'the second not there yet: the first is alone before the walls');
 ok(run([b],900,()=>b.state==='siege')&&t.Host.besiegers(a,A).includes(b)&&t.Host.besiegers(b,A).includes(a),'both before the walls: they storm as one');
 L.length=0;Math.random=()=>.5;t.resolveSiege(a,A);Math.random=rnd;
 ok(A.owner===f&&!LO.of(a)&&!LO.of(b)&&L.filter(m=>/^L.* has done as you ordered: .* is taken/.test(m)).length===2&&a.state!=='siege'&&b.state!=='siege','it falls: both orders done ('+L.filter(m=>/^L.*as you ordered/.test(m)).join(' | ')+')');
 A.owner=g;
 // ---- a siege beaten off
 lord(a,pa.x,pa.y);lord(b,pb.x,pb.y);P.x=a.x+20;P.y=a.y;B.gar=4;LO.give(a,'besiege',B);LO.give(b,'besiege',B);far();a.state=b.state='siege';a.tgt=b.tgt=B.name;L.length=0;t.siegeFails(a,B);
 ok(!LO.of(a)&&!LO.of(b)&&said(/is beaten off from the walls of /)&&said(/falls back from .* with h/)&&b.state!=='siege'||B===A&&!LO.of(a),'beaten off: his order is over, and his who stormed with him');
 // ---- he refuses
 const ask=(l,k,z)=>{L.length=0;delete LO.on[l.id];P.x=l.x+20;P.y=l.y;const s=LO.give(l,k,z);far();return s&&!LO.of(l)&&!l.follow&&L.find(m=>/will not/.test(m)&&!/^T:/.test(m))};
 lord(a,pa.x,pa.y);P.lrel[a.id]=R.refuse.rel-5;let w=ask(a,'besiege',A);ok(w&&/owes you no such service/.test(w),'no regard for you: '+w);
 lord(a,pa.x,pa.y,5);w=ask(a,'besiege',A);ok(w&&/men are too few: 5 of/.test(w),'his losses: '+w);
 P.x=a.x+20;P.y=a.y;ok(LO.give(a,'defend',D)&&LO.of(a)?.k==='defend','too few to besiege, he will still defend');far();
 lord(a,pa.x,pa.y);a.state='siege';a.tgt=B.name;w=B!==A&&ask(a,'besiege',A);ok(B===A||w&&/will not raise h(is|er) siege of/.test(w),'his own war: '+w);
 P.x=a.x+20;P.y=a.y;ok(B===A||LO.give(a,'besiege',B)&&LO.of(a)?.tgt===B.name&&a.state==='siege','told to besiege what he besieges: he obeys and stays');far();
 lord(a,pa.x,pa.y);lord(b,pb.x,pb.y);{const pw=t.power(a.troops),hold=()=>t.siegeHold(A);A.gar=4;let n=0;while(hold()*R.refuse.odds<=pw*1.3&&n++<400)A.gar+=3;
   w=ask(a,'besiege',A);ok(w&&/has not the strength for the walls of/.test(w),'the walls too strong for him alone: '+w+' ('+Math.round(pw)+' against '+Math.round(hold())+')');
   LO.on[b.id]={k:'besiege',tgt:A.name,since:G.day,until:G.day+9};P.x=a.x+20;P.y=a.y;ok(LO.give(a,'besiege',A)&&LO.of(a),'with another sent there already, he goes');far();A.gar=4}
 // ---- Defend
 const pd=at(D,220,30);lord(a,pd.x,pd.y);P.x=a.x+20;P.y=a.y;L.length=0;ok(LO.give(a,'defend',D)&&a.state==='home'&&a.tgt===D.name&&/^Riding to defend /.test(LO.status(a))&&said(/rides to defend /),'Defend: '+LO.status(a));far();
 ok(run([a],900,()=>LO.there(a,D)&&a.state==='rest')&&a.tgt===D.name,'he rides to it and rests there ('+(a.inside?'inside':'by its gate')+'): '+LO.status(a));
 {const ins=a.inside;t.lordThink(a);run([a],2);ok(a.tgt===D.name&&a.inside===ins&&(!ins||a.state==='rest'),'and stays: thinking again he does not leave it')}
 lord(b,pd.x,pd.y);LO.on[b.id]={k:'defend',tgt:D.name,since:G.day,until:G.day+9};lord(c,D.x+30,D.y+30,12);c.fac=g;c.state='siege';c.tgt=D.name;t.lordThink(b);ok(b.state==='relieve'&&b.tgt===D.name,'it besieged while he is outside: he rides to its relief');c.fac=f;c.dead=true;c.state='rest';
 // ---- the days up; lost; no longer yours
 L.length=0;const d0=G.day;G.day=LO.of(a).until+1;LO.check();ok(!LO.of(a)&&said(/has kept .* days and goes h(is|er) own way again/),'his days up: '+L.find(m=>/has kept/.test(m)));G.day=d0;
 LO.on[a.id]={k:'defend',tgt:D.name,since:G.day,until:G.day+9};D.owner=g;L.length=0;LO.check();ok(!LO.of(a)&&said(/could not hold .*: it is lost/),'the holding lost: his order over');D.owner=f;
 LO.on[a.id]={k:'defend',tgt:D.name,since:G.day,until:G.day+9};a.fac=g;L.length=0;LO.check();ok(!LO.on[a.id]&&!L.length&&!LO.serves(a),'a lord no longer yours: his order dropped, nothing said');a.fac=f;
 // ---- Join me, Release
 lord(a,pa.x,pa.y);P.x=a.x+30;P.y=a.y;L.length=0;ok(LO.give(a,'join')&&a.follow&&/^Rides with you/.test(LO.status(a))&&!LO.give(a,'join')&&said(/rides with you already/),'Join me: he rides with your host');
 L.length=0;ok(LO.give(a,'free')&&!a.follow&&said(/goes h(is|er) own way again/)&&!LO.give(a,'free')&&said(/has no order of yours/),'Release: he goes his own way');
 // ---- saved and loaded
 far();lord(a,pa.x,pa.y);lord(b,pb.x,pb.y);LO.on[b.id]={k:'besiege',tgt:A.name,since:G.day,until:G.day+9};LO.give(a,'besiege',A);
 {const s=JSON.parse(JSON.stringify(LO.save()));LO.clear();ok(LO.save()===undefined,'none of it: nothing saved');LO.load(s);ok(LO.pending(a)&&LO.of(b)?.tgt===A.name,'saved and loaded: the letter on its way and the order kept')}
 // ---- seen from above: markers, the bar, the taps, the list
 {const C=t.MapCam,bar=document.getElementById('armyBar'),q=k=>bar.querySelector('[data-army="'+k+'"]'),pass=ms=>{for(let i=0;i<ms/20;i++){now+=20;t.frame()}};G.paused=true;
  ok(H.armies().includes(a)&&H.keyOf(a)==='l:'+a.id&&H.of('l:'+a.id)===a&&H.cmd(a)===LO&&H.short(a)&&!/ /.test(H.short(a)),'a marker for each: '+H.short(a)+' for '+a.name);
  LO.recall(a);P.x=a.x+60;P.y=a.y+40;world();H.select(a);H.bar(true);
  ok(!bar.hidden&&q('join')&&q('free')&&q('cancel')&&q('cancel').disabled&&!q('hold')&&bar.querySelector('strong').textContent.startsWith(a.name)&&/Tap a holding to send h/.test(bar.querySelector('small').textContent),'his bar: '+bar.textContent);
  const pick=window.pickAt,afar=C.afar;window.pickAt=()=>A;try{const k=H.lordTarget(A.x,A.y);ok(afar||k&&k.k==='besiege'&&k.aim===A,'a tap on a foe\'s holding: '+(k&&k.k));
    window.pickAt=()=>D;const m=H.lordTarget(D.x,D.y);ok(afar||m&&m.k==='defend','a tap on the realm\'s: '+(m&&m.k));
    window.pickAt=()=>null;L.length=0;ok(afar||!H.lordTarget(A.x+90,A.y)&&said(/^T:Tap a holding/),'a tap on the land: he is told nothing')}finally{window.pickAt=pick}
  ok(H.order('besiege',A)&&LO.of(a)?.tgt===A.name,'the order given from the map');H.bar(true);ok(/Marching on .* to besiege it, about/.test(bar.querySelector('small').textContent),'his bar then: '+bar.querySelector('small').textContent);
  far();LO.give(a,'defend',D);H.bar(true);ok(!q('cancel').disabled,'a letter on its way: Cancel calls it back');H.act('cancel');H.bar(true);ok(!LO.pending(a)&&q('cancel').disabled,'called back from the bar');
  const html=H.listHtml();ok(/The lords who serve you/.test(html)&&html.includes('data-arg="l:'+a.id+'"')&&html.includes(a.name),'the list names them under your armies');
  let err='';try{pass(200)}catch(e){err=String(e)}ok(!err,'drawn without a fault'+(err?': '+err:''));H.drop()}
 }finally{performance.now=pn;window.log=log0;window.toast=toast0;Math.random=rnd}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
