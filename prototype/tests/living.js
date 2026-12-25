'use strict';
// The family of what is on the map (js/world/living.js; the owner, 2026-12-25: "Can you just make a global class of things spawn
// in the game? ... living things >> human, monsters, etc."): one base, WorldObject, and under it Living (people, beasts,
// monsters: Person, Party, Herd and theirs) and Fixture (what stands or lies). Run: Ashmark.html?test=living
Kit.suite(({ok,info})=>{const t=T,W=t.W;Kit.begin('soldier',1);Kit.world({encCool:1e9});
 const is=(C,B)=>C.prototype instanceof B,names=a=>a.map(C=>C.name).join(', ');
 // (each kind's branch)
 const living=[t.Party,t.LordParty,t.CompanionParty,t.PatrolParty,t.BandParty,t.GarrisonParty,t.PlayerParty,t.CaravanParty,t.GateBand,t.ResidentForce,t.Monster,t.Herd,t.HunterBand,t.Refugees],
  people=[t.EstateWorker,t.TownDweller,t.CampDweller,t.GiverFigure,t.GuardFigure,t.ResidentFigure,t.TownMan,t.WallMan],
  fixed=[t.HoldingObject,t.Estate,t.House,t.HoldSpot,t.Site,t.Encampment,t.Outpost,t.Cave,t.Ruins,t.Shrine,t.Lair,t.RestSite,t.StashSpot,t.CampSpot,t.LairSpot,t.Carcass,t.Remains],
  neither=[t.Ship,t.Fight,t.Happening,t.WorldFigure];
 {const badL=living.filter(C=>!is(C,t.Living)||is(C,t.Fixture)),badP=people.filter(C=>!is(C,t.Person)),badF=fixed.filter(C=>!is(C,t.Fixture)||is(C,t.Living)),badN=neither.filter(C=>!is(C,t.WorldObject)||is(C,t.Living)||is(C,t.Fixture));
  ok(!badL.length,'every band, herd and traveller is a Living thing ('+living.length+' kinds)'+(badL.length?': not '+names(badL):''));
  ok(!badP.length&&is(t.Person,t.Living),'every one man or woman afoot is a Person, a Living thing: workers, townsfolk, camp folk, givers, guards, the watch on a round and on a wall ('+people.length+' kinds)'+(badP.length?': not '+names(badP):''));
  ok(!badF.length,'every holding, estate, house, site, spot, carcass and remains is a Fixture ('+fixed.length+' kinds)'+(badF.length?': not '+names(badF):''));
  ok(!badN.length,'a ship, a fight, a happening and a fight\'s figure stay on the base, neither ('+neither.length+' kinds)'+(badN.length?': '+names(badN):''))}
 // (a begun game: what is on the map says what it is)
 {const L=[...W.parties,...W.monsters,...W.critters,...W.folk,...t.TownFolk.all(),t.P],F=[...t.TOWNS,...W.sites],kin={},badL=L.filter(o=>!(o instanceof t.Living)||o.living!==true||!['people','beast','monster'].includes(o.kin)),badF=F.filter(o=>!(o instanceof t.Fixture)||o.living!==false);
  for(const o of L)kin[o.kin]=(kin[o.kin]||0)+1;
  ok(L.length>50&&!badL.length&&kin.people>0&&kin.beast>0&&kin.monster>0,'in a begun game all '+L.length+' bands, beasts, herds, workers and townsfolk are Living, each of a kind of life ('+Object.entries(kin).map(([k,n])=>k+' '+n).join(', ')+')'+(badL.length?'; not: '+badL.length:''));
  ok(F.length>20&&!badF.length,'and all '+F.length+' holdings and sites are Fixtures'+(badF.length?'; not: '+badF.length:''));
  ok(W.critters.every(c=>c.kin==='beast')&&W.monsters.every(m=>m.kin==='monster')&&W.folk.every(f=>f.kin==='people')&&t.P.kin==='people','a herd is beasts, a monster band monsters, a worker and you people')}
 // (on the wing: a winged beast's, by its wings and whether it is up; no one else's)
 {const M=W.monsters,up=M.filter(m=>m.flies),bad=M.filter(m=>m.flies!==t.beastFlies(m));
  ok(M.length>0&&!bad.length&&!t.P.flies&&W.folk.every(f=>!f.flies)&&W.critters.every(c=>!c.flies),'on the wing is the winged beasts\' alone, as monsters.js beastFlies says ('+up.length+' of '+M.length+' monster bands now)')}
 // (its step is the map's: stride is walk)
 {const f=[...W.folk,...W.critters,...W.parties].find(o=>o!==t.P&&t.walkAt(o.x+2,o.y)&&t.walkAt(o.x,o.y)),S=t.FOOT_WALK.on;
  if(!f)ok(false,'a Living thing on open ground to step (none found)');
  else{const x=f.x,y=f.y;
   try{t.FOOT_WALK.on=false;const a=f.stride(1,0,.5),ax=f.x,ay=f.y;f.x=x;f.y=y;const b=t.walk(f,1,0,.5);
    ok(a===true&&b===true&&ax>x&&Math.abs(ax-f.x)<1e-9&&Math.abs(ay-f.y)<1e-9,'a Living thing\'s stride is the map\'s own step (world.js walk): by either a '+f.mapKind+' stands at the same spot, '+(ax-x).toFixed(2)+' px on')}
   finally{t.FOOT_WALK.on=S;f.x=x;f.y=y}}}
});
