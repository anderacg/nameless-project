'use strict';
// The crown (world/crown.js Crown, world/invasion.js Invasion, ui/crown.js; doc/AMBITION_DESIGN.md; the owner, 2026-12-04: "Add
// ambition, become a ruler where you make everyone respect you and let you become the ruler"; "Both paths", "Depends on support",
// "War and peace, Lords answer you, Taxes and fiefs, Duties and risk", "After that you will face the army of monsters and beasts"):
// each realm has a ruler; a claim wins its crown, the ruler yielding with most lords behind you, civil war with fewer; a realm of your
// own proclaimed, lords swearing to it; ruling: grants, taxes, war and peace, your lords called, their regard and their plots; and
// once you rule, the beasts' tides.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,C=t.CROWN,Cr=t.Crown,rnd=Math.random;
 const setup=()=>{Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});G.quietEvents=true;t.GUIDE.on=false;P.lrel=P.lrel||{}};
 const live=f=>W.lords.filter(l=>l.fac===f&&!l.gone),won=(f,n)=>{const r=Cr.ruler(f);live(f).filter(l=>l!==r).forEach((l,i)=>{P.lrel[l.id]=i<n?80:-20})};
 const ready=f=>{P.renown=400;P.honor[f]=60;t.TOWNS.filter(x=>x.owner===f).forEach(x=>{P.rep[x.name]=80})};
 try{
  // ---- rulers
  setup();
  {const f='vale',r=Cr.ruler(f);ok(r&&r.fac===f&&r.id===live(f).sort((a,b)=>(b.renown||0)-(a.renown||0)||String(a.id).localeCompare(String(b.id)))[0].id,'each realm has a ruler, its most renowned lord ('+(r&&r.name)+', '+Cr.titleOf(r)+')');
   ok(t.FIDS.every(g=>Cr.ruler(g)),'every realm a ruler: '+t.FIDS.map(g=>Cr.titleOf(Cr.ruler(g))+' '+Cr.ruler(g).name).join('; '));
   ok(new t.LordSpeaker(r).sub().startsWith(Cr.titleOf(r)+' of the'),'his talk names him by his title: "'+new t.LordSpeaker(r).sub().slice(0,40)+'..."');
   r.gone=true;Cr.day();const r2=Cr.ruler(f);ok(r2&&r2!==r&&Cr.rulers[f]===r2.id,'his gone, the next rules ('+r2.name+')');r.gone=false}
  // ---- a claim: steps, then most lords behind you, the ruler yields
  setup();
  {const q=t.Campaign.start('heroambition');ok(q&&q.choose('ruler')&&q.stage==='recognition','the hero\'s ambition: Become a Ruler ('+(q&&q.todo())+')');
   const f='vale',old=Cr.ruler(f);ok(/Renown/.test(Cr.claimWhy(f)),'no renown, no claim: "'+Cr.claimWhy(f)+'"');
   ready(f);won(f,0);ok(/lords/.test(Cr.claimWhy(f)),'no lords behind you: "'+Cr.claimWhy(f)+'"');
   won(f,99);const o=live(f).find(l=>l!==old);W.lrel[t.lordKey(o,old)]=200;ok(Cr.backing(f).loyal.includes(o),'a lord who loves his ruler more than you stands with the ruler ('+o.name+')');delete W.lrel[t.lordKey(o,old)];
   const b=Cr.backing(f);ok(b.share===1&&Cr.claimHow(f)==='yield'&&Cr.claimWhy(f)==='','every lord behind you: the ruler would yield');
   ok(Cr.claim(f)&&P.fac===f&&Cr.rules===f&&!Cr.ruler(f)&&Cr.rulers[f]==='you'&&!old.gone&&old.fac===f&&t.relWith(old)<80,'claimed: you rule the '+t.FACS[f].n+', '+old.name+' yields and stays its lord, thinking less of you ('+Math.round(t.relWith(old))+')');
   ok(Cr.yourTitle()==='King','you are its '+Cr.yourTitle());ok(q&&!P.quests.includes(q),'Become a Ruler fulfilled by a crown taken ('+(q&&q.fate)+')')}
  // ---- with fewer: civil war, the loyalists break off with the holdings nearest them; fallen, their lords bend the knee
  setup();
  {const f='karn',old=Cr.ruler(f),n=live(f).length-1,k=Math.ceil(C.claim.war*n);ready(f);won(f,k);const own0=t.TOWNS.filter(x=>x.owner===f).length;
   ok(k/n<C.claim.peace&&Cr.claimHow(f)==='war'&&Cr.claimWhy(f)==='',k+' of '+n+' lords behind you: civil war ('+Cr.claimWhy(f)+')');
   Cr.claim(f);const id=Object.keys(t.FACS).find(g=>t.FACS[g].rebelOf===f),loy=live(id),mine=t.TOWNS.filter(x=>x.owner===f).length,theirs=t.TOWNS.filter(x=>x.owner===id).length;
   ok(id&&Cr.rules===f&&loy.includes(old)&&loy.length===n-k+1&&t.atWar(f,id)&&t.FIDS.includes(id),'the '+(id&&t.FACS[id].n)+' ('+loy.map(l=>l.name).join(', ')+') at war with you');
   ok(theirs>=1&&mine>=1&&mine+theirs===own0,'its holdings split: '+mine+' yours, '+theirs+' theirs');
   ok(Cr.ruler(id)===old&&Cr.titleOf(old)===Cr.title(f,t.genderOf(old)==='f'),'their ruler '+old.name+', titled as the realm they left');
   t.fallFaction(id);ok(loy.every(l=>l.fac===f&&!l.gone),'the loyalists fallen, their lords bend the knee to your realm')}
  // ---- a realm of your own; a lord swears to it; grants, taxes, regard
  setup();
  {const [a,b]=t.TOWNS.filter(x=>x.owner==='vale').slice(0,2);P.renown=100;a.owner='player';ok(/Hold/.test(Cr.proclaimWhy()),'one holding: "'+Cr.proclaimWhy()+'"');
   b.owner='player';ok(/Renown/.test(Cr.proclaimWhy()),'renown short: "'+Cr.proclaimWhy()+'"');P.renown=300;P.home=a.name;
   const id=Cr.proclaim(),R=t.realmOf(id);ok(id&&P.fac===id&&Cr.rules===id&&t.FIDS.includes(id)&&t.FACS[id].n==='Kingdom of '+a.name,'proclaimed: the '+(id&&t.FACS[id].n));
   ok(R.fiefs().includes(a)&&R.fiefs().includes(b)&&a.owner==='player'&&R.holds(b),'your own holdings are its land, still yours to run');
   ok(t.Legacy.save().realms[id],'kept with the realms made in play');
   const l=live('karn').find(o=>!Cr.isRuler(o));ok(Cr.swearWhy(l)&&/esteem/.test(Cr.swearWhy(l)),'a stranger will not swear: "'+Cr.swearWhy(l)+'"');
   ok(!new t.LordSpeaker(l).replies().some(r=>r&&r.act==='cr-swear'&&!r.why),'his talk: Ask him to swear, greyed');
   P.lrel[l.id]=90;const seat=Cr.seatOf(l,'karn');ok(Cr.swearWhy(l)===''&&new t.LordSpeaker(l).replies().some(r=>r&&r.act==='cr-swear'&&!r.why),'esteeming you: he may swear');
   Cr.swear(l);ok(l.fac===id&&(!seat||seat.owner===id&&t.atWar('karn',id))&&t.honorWith('karn')<0,'sworn: '+l.name+' yours'+(seat?', bringing '+seat.name+', the Karn at war with you':'')+' (honour with them '+t.honorWith('karn')+')');
   const v0=t.relWith(l);ok(Cr.grant(b,l)&&b.owner===id&&Cr.fiefsOfLord(l).includes(b)&&t.relWith(l)>v0,'granted '+b.name+': the realm\'s, his ('+Math.round(v0)+' → '+Math.round(t.relWith(l))+')');
   {P.lrel[l.id]=50;const v=t.relWith(l);Cr.moods();ok(t.relWith(l)>v,'a day under your rule: a lord with a holding thinks better of you')}
   {t.ensureEcon(b);W.treas[id]=1000;const g0=P.gold,got=Cr.taxes();ok(got>0&&P.gold===g0+got&&W.treas[id]===1000-got,'your share of its taxes: '+got+' gold from its treasury')}
   // ---- war and peace; your lords called
   {const g='sylvan';ok(Cr.declare(g)&&t.atWar(id,g)&&t.honorWith(g)<0,'war declared on the Sylvan Court (honour '+t.honorWith(g)+')');
    {const D=t.Dispatches;Math.random=()=>0;try{D.arrive({k:'peace',from:'you',to:g,by:'courier'})}finally{Math.random=rnd}const a=D.list.find(d=>d.from===g&&d.k==='yes');
     ok(a&&t.atWar(id,g),'peace offered by letter (world/dispatches.js): their yes rides back, the war on till it comes');D.list=D.list.filter(d=>d!==a);if(a)D.arrive(a);ok(!t.atWar(id,g),'their answer come: peace')}
    {const h=t.FIDS.find(x=>x!==id&&!W.dead[x]&&t.relOf(id,x).s==='peace'),okA=Cr.allyOk(h);
     ok(okA?Cr.ally(h)&&t.relOf(id,h).s==='ally':!!Cr.diploWhy(h,'ally')&&!Cr.ally(h),'an alliance with the '+t.FACS[h].n+(okA?': a foe in common, allied':': none in common, nor a friend for its ruler, refused ("'+Cr.diploWhy(h,'ally')+'")'))}}
   {l.x=P.x+30;l.y=P.y;l.dead=false;l.state='rest';l.inside=null;l.troops=t.armyOf('vale',12);const ls=Cr.summon();ok(ls.includes(l)&&l.follow&&t.Host.lords().includes(l)&&t.Host.most()===C.summon.max,'Call your lords: '+ls.map(o=>o.name).join(', ')+' ride with you (up to '+C.summon.max+')')}
   // ---- plots: two lords who hate your rule rise with a holding
   {const two=t.TOWNS.filter(x=>x.owner==='horde').slice(0,2),ls=live('horde').filter(o=>!Cr.isRuler(o)).slice(0,2);ls.forEach(o=>{P.lrel[o.id]=90;Cr.swear(o)});
    ls.forEach((o,i)=>{o.follow=null;two[i].owner='player';Cr.grant(two[i],o);P.lrel[o.id]=-60});Math.random=()=>0;try{Cr.plots()}finally{Math.random=rnd}
    const rb=Object.keys(t.FACS).find(g=>t.FACS[g].rebelOf===id);ok(rb&&ls.every(o=>o.fac===rb)&&two.every(x=>x.owner===rb)&&t.atWar(id,rb),'two lords plotting rise: the '+(rb&&t.FACS[rb].n)+' with '+two.map(x=>x.name).join(', '))}
   // ---- saved and loaded
   {const s=JSON.parse(JSON.stringify(t.Saves.part('crown').save()));Cr.clear();t.Saves.part('crown').load(s);ok(Cr.rules===id&&Cr.grants[b.name]===l.id,'saved and loaded: your rule and its grants')}
   // ---- the beasts' tide
   {Cr.next=G.day;const n0=W.monsters.length;t.Invasion.day();const bs=t.Invasion.live(t.Invasion.on);
    ok(bs.length>=C.invade.bands[0]&&W.monsters.length===n0+bs.length&&Cr.next>G.day,'the first tide comes: '+bs.map(m=>m.n+' '+m.id+' Lv'+m.lv+' on '+m.tgt).join('; '));
    ok(bs.every(m=>m.tgt&&t.realmOf(id).holds(t.townBy(m.tgt))||!m.tgt),'each band marches on a holding of your realm');
    const m=bs[0],h0=t.townBy(m.tgt),d0=Math.hypot(m.x-h0.x,m.y-h0.y);P.x=-9e3;for(let i=0;i<20;i++)t.Invasion.step(m,.5);const d1=Math.hypot(m.x-h0.x,m.y-h0.y);ok(d1<d0,'on its way ('+Math.round(d0)+' → '+Math.round(d1)+' px)');
    {const h=h0;h.gar=0;m.n=40;m.pw=0;t.Invasion.assault(m,h);ok(t.Timed.of(h).has('sacked')&&m.n<40,'at weak walls it breaks in and ravages '+h.name)}
    W.monsters=W.monsters.filter(x=>!x.inv);const r0=P.renown;t.Invasion.day();ok(!t.Invasion.on&&P.renown===r0+C.invade.reward.renown,'its bands gone: the tide turned (renown +'+C.invade.reward.renown+')')}
   // ---- the Journal's Crown
   {t.openJournal('crown');const pn=document.getElementById('panel'),tx=pn.textContent;ok(/Your rule/.test(tx)&&pn.querySelector('[data-act="cr-summon"]')&&pn.querySelector('[data-act="cr-grantpg"]')&&pn.querySelector('[data-act="cr-war"],[data-act="cr-peace"]'),'the Journal\'s Crown: your rule, Call your lords, grants, war and peace');
    t.KNOWLEDGE.lord(live('salt')[0]);t.act('cr-war','salt');ok(t.journalOn('letters')&&/Declare war: Salt League/.test(pn.textContent)&&pn.querySelector('[data-act="dp-send"]')&&/Back/.test(pn.querySelector('.nav').textContent),'Declare war: its letter\'s page (the Journal\'s Letters), Back on its bar');
    t.act('dp-back');ok(t.journalOn('crown')&&!G.letPg&&!t.atWar(id,'salt'),'Back: to the Crown, nothing sent');
    const scr=document.getElementById('screen'),css=scr.style.cssText;scr.style.cssText+=';width:844px;height:390px';t.renderJournal();const b2=pn.querySelector('.fb-scroll');ok(b2&&b2.scrollWidth<=b2.clientWidth+1,'at 844 x 390 nothing sideways');scr.style.cssText=css;t.act('journal-close')}
  }
  // ---- not ruling: the Journal's ambition and a realm's page
  setup();
  {t.openJournal('crown');const pn=document.getElementById('panel');ok(/Proclaim your realm/.test(pn.textContent)&&pn.querySelector('[data-act="cr-proclaim"][disabled]'),'not ruling: your ambition, Proclaim greyed');
   const f=t.FIDS.find(g=>pn.querySelector('[data-act="cr-realm"][data-arg="'+g+'"]'));if(f){t.act('cr-realm',f);ok(/Press your claim/.test(pn.textContent)&&/Its lords/.test(pn.textContent),'a realm\'s page: its steps, its lords, Press your claim');t.act('cr-back')}else info('no realm known yet');t.act('journal-close')}
 }finally{Math.random=rnd}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
