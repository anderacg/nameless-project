'use strict';
// Wounds stay (world/wounds.js; the owner, 2026-12-29: "The attacked guards or units on the world casualties should remain." "The
// casualties also include the health etc."): a fight on the map you leave, or win, leaves the slain dead and each man who lives the
// health he had at its end, on his figure, on his band (kept in the save) and, a holding's guard, on his post; he comes into the
// next fight with it, and heals WOUNDS.heal of his health a day. Yours too.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,WD=t.Wounds,X=t.WOUNDS,GT=t.GuardTalk,GF=t.GuardFigure,TW=t.TownWatch,WW=t.WallWatch;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,tw0=t.TOWN_WALL.on,d0=G.day;try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;t.TOWN_WALL.on=true;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;t.Captivity.held=null};
 const end=won=>{const b=t.B;b.over=true;b.win=!!won;if(!won)b.retreat=true;t.finishBattle();world()};
 const theirs=()=>t.B.units.filter(u=>u.team!==0&&!u.leader),mine=()=>t.B.units.filter(u=>u.team===0&&!u.hero&&!u.comp);
 const slay=u=>{for(let i=0;i<400&&u.hp>0;i++)t.hit(t.B.hero,u,60);return u.hp<=0},share=u=>(u.left?u.hpLeft:u.hp)/u.max,near=(a,b)=>Math.abs(a-b)<.03;
 const open=t.TOWNS.filter(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&(z.gar|0)>=5&&z.owner!==P.fac);
 const calm=z=>{world();delete z.gp;delete z.gw;z.crime=null;z.gar=Math.max(z.gar,8);W.patrols=[];for(const l of W.lords){l.x=9;l.y=9;l.inside=null}t.bandits.length=0;W.monsters=[]};
 // ---- a band on the road, fought and left: its dead dead, its wounded wounded, yours too
 calm(open[0]);P.troops={hum_knight:6};delete P.hurt;Kit.goTo(open[0].x+12,open[0].y+220);
 const band=t.asParty({kind:'bandits',list:t.makeEnemies(5,false,'bandits'),x:P.x+34,y:P.y,t:0,a:0,idle:false,cool:0,ld:null});t.bandits.push(band);t.MarchArmy.of(band);t.MarchArmy.of(P);
 const fight=o=>{t.startEncounter({kind:'party',ref:o,list:o.troops.slice(),mine:true});return !!t.B?.world};
 if(fight(band)){const L=theirs(),me=mine()[0],kind=L[2].type;ok(L.length===5&&L.every(u=>u.marchUnit),'a band of five met on the map, each man his own figure');
  ok(slay(L[0])&&slay(L[1]),'two of them slain');L[2].hp=L[2].max*.4;me.hp=me.max*.3;end(false);
  const a=t.MARCH_ARMIES.get(band),hurt=a.units.filter(u=>!u.dead&&u.hp<u.max-.01);
  ok(band.troops.length===3&&t.bandits.includes(band),'left: the band is still on the map, three of it ('+band.troops.length+')');
  ok(hurt.length===1&&hurt[0].type===kind&&near(hurt[0].hp/hurt[0].max,.4),'its wounded man wounded on the map: '+hurt.map(u=>Math.round(100*u.hp/u.max)+'%').join());
  ok(band.hurt?.length===1&&band.hurt[0][0]===kind&&band.hurt[0][1]===40,'and on his band: '+JSON.stringify(band.hurt));
  ok(P.hurt?.length===1&&P.hurt[0][1]===30,'your own wounded man too: '+JSON.stringify(P.hurt));
  {const back=t.asParty(JSON.parse(JSON.stringify(band)));ok(back.hurt?.length===1&&back.hurt[0][1]===40&&Math.abs(back.hurtAt-band.hurtAt)<.06,'kept in the save: '+JSON.stringify(back.hurt)+' as at day '+back.hurtAt)}
  // (met again: three come, the one as he was left; yours as he was left)
  band.cool=0;if(fight(band)){const L2=theirs(),w=L2.filter(u=>share(u)<.99),m2=mine().filter(u=>share(u)<.99);
   ok(L2.length===3&&w.length===1&&w[0].type===kind&&near(share(w[0]),.4),'met again: three of them, the wounded one at '+w.map(u=>Math.round(100*share(u))+'%').join()+' of his health');
   ok(m2.length===1&&near(share(m2[0]),.3),'and yours at '+m2.map(u=>Math.round(100*share(u))+'%').join());end(false)}else info('no second fight on the map');
  // (a day on: healed WOUNDS.heal of their health, by the hour; figures made again are dealt the band's wounds)
  for(let h=0;h<24;h++)WD.hour();{const f=a.units.find(u=>!u.dead&&u.hp<u.max-.01);ok(f&&near(f.hp/f.max,.4+X.heal)&&near(band.hurt[0][1]/100,.4+X.heal),'a day on he has healed '+X.heal+' of his health: '+Math.round(100*f.hp/f.max)+'%')}
  t.MARCH_ARMIES.delete(band);G.day+=1;const a2=t.MarchArmy.of(band),f2=a2.units.filter(u=>u.hp!=null&&u.hp<u.max-.01);
  ok(f2.length===1&&f2[0].type===kind&&near(f2[0].hp/f2[0].max,.4+2*X.heal),'his band\'s figures made again a day later: one of them wounded still, at '+f2.map(u=>Math.round(100*u.hp/u.max)+'%').join());
  for(let h=0;h<24;h++)WD.hour();ok(!band.hurt&&!a2.units.some(u=>u.hp<u.max),'whole again in time');G.day=d0;
  // (beaten, those who got away a band of their own: their wounds with them)
  band.cool=0;if(fight(band)){const L3=theirs();slay(L3[0]);L3[1].hp=L3[1].max*.5;const k3=L3[1].type;t.bandits.length=0;end(true);const r=t.bandits.filter(b=>!b.gone);
   ok(r.length===1&&r[0]!==band&&r[0].troops.length===2&&r[0].hurt?.length===1&&r[0].hurt[0][0]===k3&&r[0].hurt[0][1]===50,'beaten, one more slain: the two who got away a band still, the wounded one wounded: '+JSON.stringify(r[0]?.hurt))}
 }else info('no fight on the map with a band');
 // ---- a pack's blows in the fights of others are not its wounded (the two once shared a field, and its figures could not be made)
 {const m=t.asMonster({id:'wolf',x:P.x+90,y:P.y,n:4});m.takeLoss(m.fightPower()/8);ok(m.n===4&&WD.list(m)===null,'a pack half a wolf down: four wolves still, none on its wounded list');m.takeLoss(m.fightPower()/8+1e-6);ok(m.n===3,'the other half: one down')}
 // ---- a holding's guards: each his own wounds, on his post
 {const z=open.find(z=>{calm(z);Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();for(let i=0;i<4;i++){TW.step(.1);WW.step(.1)}return GF.all().some(f=>f.t===z&&!f.up()&&!f.m.post0?.est&&!TW.household(f.m))});
  const at=()=>{Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();for(let i=0;i<4;i++){TW.step(.1);WW.step(.1)}return GF.all().find(f=>f.t===z&&!f.up()&&!f.m.post0?.est&&!TW.household(f.m))};
  if(z){P.troops={hum_knight:6};GT.attack(at());const L=t.B.units.filter(u=>u.post),u=L[0],key=u?.post.key,g0=z.gar;ok(L.length>0,'the guards of '+z.name+' attacked where they stand: '+L.length+' of them');
   if(u){u.hp=u.max*.45;end(false);ok(z.gar===g0&&near(WD.post(z,key),.45),'left, none slain: the one wounded is wounded at his post ('+Math.round(100*WD.post(z,key))+'%)');
    {const rec=JSON.parse(JSON.stringify(z.saveRec()));delete z.gw;z.loadRec(rec);ok(near(WD.post(z,key),.45),'kept in the save')}
    world();const f=GF.all().find(f=>f.t===z&&f.m.key===key)||at();if(f){GT.attack(f);const v=t.B?.units.find(v=>v.post?.key===key);
     if(v){ok(near(share(v),.45),'attacked again: he comes at '+Math.round(100*share(v))+'% of his health');slay(v);end(false);ok(WD.post(z,key)===1&&GT.vacant(z,key),'slain: his post empty, its wound gone with him')}else{info('he is not in the second fight');end(false)}}
    z.gw={k:[.5,WD.now()]};G.day+=1;ok(near(WD.post(z,'k'),.5+X.heal),'a guard heals '+X.heal+' of his health a day');G.day+=2;ok(WD.post(z,'k')===1&&!WD.posts(z),'and is whole in time: nothing to keep');G.day=d0;delete z.gw}}
  else info('no holding with its guards out')}
 ok(!ERR.length,'no runtime errors');
 }finally{G.day=d0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0;t.TOWN_WALL.on=tw0}
});
