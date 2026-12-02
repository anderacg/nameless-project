'use strict';
// New quest-created enemies use geographic bands; existing real targets keep their identity and strength.
Kit.suite(({ok})=>{const t=T,P=t.P,G=t.G;Kit.begin('soldier',23);Kit.world();Kit.clear();
 const town=t.townBy('Ashford'),day=G.day;P.quests=[];
 const beast=d=>{G.day=d;return Kit.stubStream('quests',t.seeded(731),()=>t.makeQuest('beast',town))};
 const a=beast(1),b=beast(200);ok(a&&b,'the regional beast contract can be staged on this world');
 if(a&&b){const area=t.MonsterRegions.at(a.mx,a.my);ok(a.mon===b.mon&&a.n===b.n&&a.lv===b.lv&&a.mx===b.mx&&a.my===b.my,'resting through the calendar does not strengthen or relocate an otherwise identical contract');ok(a.lv>=area.lo&&a.lv<=area.hi&&t.MonsterRegions.allows(a.mon,area),'quest beasts obey the actual area level and species limits');ok(t.EncounterSites.walk(a.mx,a.my,3)&&t.Router.reach(town,{x:a.mx,y:a.my}),'the actual returned quest spawn point is clear and reachable from its giver')}
 const home=t.TOWNS.find(z=>t.Troubles.lairs(z).length),bounty=d=>{G.day=d;return Kit.stubStream('quests',t.seeded(49),()=>t.makeQuest('bounty',home))};
 if(home){const x=bounty(1),y=bounty(200);ok(x&&y&&x.n===y.n,'a hideout-generated bounty uses regional strength instead of elapsed days')}
 G.day=day;ok(!ERR.length,'regional quest checks produce no runtime errors');
});
