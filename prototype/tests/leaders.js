'use strict';
// Leaders: lords and bandit chieftains grow by experience (level x 60 to the next); your hero and companions by their
// proficiencies (doc/PROFICIENCY_DESIGN.md). Chieftains are named, grow only by winning battles, harden their band,
// carry a bounty that is yours when you hand them over, and the taverns talk of the most wanted.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W;Kit.begin();
 const done=()=>Kit.done(),world=()=>Kit.world();
 // one rule for every kind
 const L=W.lords[0];t.lordStats(L);L.lv=1;L.xp=0;P.comps={brann:{ap:0,role:''}};const c=t.compInit('brann');c.lv=1;c.xp=0;
 const ch=t.newChief('bandits',1);t.bandits.push(t.asParty({x:-999,y:-999,n:4,kind:'bandits',list:['militia'],t:0,a:0,cool:0,ld:ch}));
 const ups=[t.leaderOf(L),t.leaderOf(ch)].map(x=>x.gainXp(59)+x.gainXp(1));
 ok(ups.every(u=>u===1)&&L.lv===2&&ch.lv===2,'a lord and a chieftain reach level 2 at 60 experience ('+ups.join(', ')+')');
 {const H=t.leaderOf(P),C=t.leaderOf(c,'brann'),l0=P.level,c0=c.lv;H.train('tact',400,true);C.train('oneh',400,true);ok(P.level>l0&&c.lv>c0,'your hero and a companion level by the experience their proficiencies\' levels give ('+l0+' \u2192 '+P.level+', '+c0+' \u2192 '+c.lv+')')}
 ok([t.leaderOf(P),t.leaderOf(L),t.leaderOf(c),t.leaderOf(ch)].map(x=>x.role).join()==='hero,lord,companion,chieftain'&&[P,L,c,ch].every(o=>t.charOf(o) instanceof t.Character&&t.charOf(o) instanceof t.Unit),'each one Character (a Unit), in its own role');
 {const tot=s=>s.lv*1e3+s.xp,s0=tot(P.sk.lead),l0=tot(L.sk.lead);t.train('lead',1);t.lordTrain(L,'lead',1);ok(t.leaderOf(P).learn('lead')>t.leaderOf(L).learn('lead')&&tot(P.sk.lead)>s0&&tot(L.sk.lead)>l0,'you learn faster than a lord, by your knacks')}
 {const C=t.leaderOf(c,'brann');for(const k in c.sk)c.sk[k]={lv:0,xp:0};c.lv=0;c.xp=0;c.perkPend=0;let n=0;while(c.lv<3&&n++<200)C.train('oneh',5,true);ok(c.lv===3&&c.perkPend===1,'a companion still earns a perk every third level ('+c.lv+', '+c.perkPend+')')}
 {const l0=P.level,H=t.leaderOf(P);let n=0;while(P.level===l0&&n++<500)H.train('eng',5,true);ok(P.level===l0+1&&t.talentsOf(P).points().left>=1,'and you a skill point a level')}
 // chieftains
 t.bandits.length=0;for(let i=0;i<6;i++)t.spawnBandit(true);const lairs=W.sites.filter(s=>s.type==='camp'||s.type==='hideout');
 ok(t.bandits.every(b=>b.ld&&b.ld.name||b.n===1&&!b.ld)&&lairs.every(s=>s.ld&&s.ld.name),'every band, bandit camp and hideout has a named chieftain (but an outlaw alone: tests/lone.js; '+t.bandits.filter(b=>!b.ld).length+' of '+t.bandits.length+')');
 {const names=t.allChiefs().map(x=>x.name);ok(new Set(names).size===names.length,'no two share a name ('+names.length+')')}
 {const b=t.bandits[0];b.ld.lv=1;b.pw=0;const p1=b.power();b.ld.lv=7;b.pw=0;const p7=b.power();ok(p7>p1&&t.bountyOf(b.ld)>t.bountyOf({lv:1}),'a stronger chieftain makes a stronger band, and a bigger bounty ('+p1+' → '+p7+', '+t.bountyOf(b.ld)+' gold)');b.ld.lv=1;b.pw=0}
 {const b=t.bandits[0];ok(/Led by .+ \(level \d+\), bounty \d+ gold/.test(t.tipFor(b)),'its tooltip names the chieftain, level and bounty');
  const s=lairs[0];ok(/Led by/.test(t.tipFor(s)),'and so does a camp or hideout’s')}
 // it grows only by winning
 {const b=t.bandits[0],x0=b.ld.xp+b.ld.lv*1000;t.updateWorld&&0;ok(b.ld.wins===0,'a new chieftain has won nothing');
  t.chiefWins(b,8);ok(b.ld.wins===1&&b.ld.xp+b.ld.lv*1000>x0,'a won battle makes it grow')}
 // beating you
 {world();P.troops={hum_levy:2};const b=t.bandits[0];b.x=P.x+8;b.y=P.y;const w0=b.ld.wins;t.startEncounter({kind:'party',ref:b,n:b.n,list:b.troops.slice(),band:'bandits'});
  ok(G.enc.lv===t.chiefLv(b),'its band fights at the level its chieftain gives ('+G.enc.lv+')');t.concludeEncounter(false,{},0,true,[]);t.act('cont');done();
  ok(b.ld.wins===w0+1,'when it beats you, it grows')}
 // the bounty
 {world();P.troops={hum_levy:20};const b=t.bandits[1];b.x=P.x+8;b.y=P.y;const bo=t.bountyOf(b.ld),g0=P.gold;t.startEncounter({kind:'party',ref:b,n:b.n,list:b.troops.slice(),band:'bandits'});
  const ld=b.ld;t.concludeEncounter(true,{},0,true,[]);const cap=(P.captives||[]).findIndex(c=>c.ld===ld);ok(cap>=0&&new RegExp('take '+ld.name).test(document.getElementById('panel').innerHTML),'break its band and its chieftain is your captive');t.act('cont');done();
  const g1=P.gold;t.act('ct-hand',String(cap));ok(P.gold-g1===bo&&!(P.captives||[]).some(c=>c.ld===ld),'hand him over and the bounty is yours ('+bo+' gold)')}
 // the taverns
 {world();const top=t.mostWanted(1)[0];top.c.lv=9;G.lastTown=null;t.enterTown(t.townBy('Ashford'));t.act('tab','tavern');
  ok(new RegExp('most wanted is '+top.c.name+' \\(level 9\\)').test(document.getElementById('panel').innerHTML),'the taverns talk of the most wanted: '+top.c.name);t.act('leave');done()}
 // a camp that returns has a new chieftain
 {const s=W.sites.find(x=>x.type==='camp'),old=s.ld.name;t.clearPlace(s,10);G.day=s.back;t.siteDay();ok(!s.cleared&&s.ld&&s.ld!==null&&s.ld.lv>=1,'a cleared camp returns under a new chieftain ('+old+' → '+s.ld.name+')')}
 // saves
 {world();const b=t.bandits[0],n=b.ld.name,lv=b.ld.lv;t.saveGame(true);t.loadGame();const b2=t.bandits.find(x=>x.ld&&x.ld.name===n);ok(b2&&b2.ld.lv===lv&&t.leaderOf(b2.ld).role==='chieftain','a save keeps the chieftains')}
});
