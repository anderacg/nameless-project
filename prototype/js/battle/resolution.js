'use strict';
/* ---------- field results and campaign settlement ---------- */
// after a battle: Medicine brings some of the fallen straight back; of the rest, some live but are wounded (more with Medicine):
// they leave the ranks and ride with the band until they heal (woundedDay)
// (one of yours hurt, of group id: he rides with the band till he heals)
function layWounded(k,id){P.wounded=P.wounded||{};P.wounded[k]=(P.wounded[k]||0)+1;if(id){const wg=P.woundedGroups||(P.woundedGroups=[]),g=wg.find(g=>g.id===id&&g.type===k);if(g)g.count++;else wg.push({id,type:k,count:1})}}
function heal(lost,groups){
  let saved=0,total=0,hurt=0;const ch=.07*skill('med'),wc=Math.min(.7,.25+.04*skill('med'));P.wounded=P.wounded||{};
  const rows=groups||Object.keys(lost).map(type=>({type,count:lost[type]}));
  for(const row of rows){const k=row.type,n=row.count;total+=n;for(let i=n;i>0;i--){if(Math.random()<ch){lost[k]--;row.count--;saved++;row.saved=(row.saved||0)+1}else if(ST[k]&&!ST[k].beast&&Math.random()<wc){layWounded(k,row.id);hurt++;row.wounded=(row.wounded||0)+1}}}
  train('med',total*2);if(hurt)log(hurt+' of your fallen live, wounded: they ride with the band until they heal.','gold','war');return saved;
}
// (your army all down at its end: your hero and every man of yours fallen, none standing nor withdrawn alive; the owner,
// 2026-11-04: "if your army is all downed I think you should not take a prisoner", unless a quest asks for one taken (a quest's
// takesAlive(e); none does yet). No prisoners, no captive: a chieftain or a lord gets away. The spoils, experience and renown
// are shared by each army's part as ever)
function armyDown(b){return !!b&&!b.units.some(u=>u.team===0&&(u.hero||u.sourceArmy===P)&&u.hp>0)}
const takesAlive=e=>P.quests.some(q=>Quest.as(q).takesAlive?.(e));
const noneTake=(b,e)=>armyDown(b)&&!takesAlive(e);
const NONE_TAKEN=' With none of your army left standing, no prisoners are taken.';
// (the men of the army you met who fell in fight b, their kinds: none of a helper's; what a place loses, won or not (engage.js ON_WIN,
// siege.js siegeFallen): e.felled)
function ownFallen(b,e){const r=b.sides?.byOwner.get(armySource(e?.ref)),own=r?u=>r.groups.includes(u.grp):u=>String(u.grp||'').startsWith('e0_');
  return b.units.filter(u=>u.team!==0&&u.hp<=0&&!u.left&&!u.leader&&own(u)).map(u=>u.type)}
// (those of them who got away, or were still standing, in a fight b on the map you won, each where he was: they are still out there (the
// owner, 2026-12-28: "he ran away success fully but he's disappeared once the battle ends"); its chief is dealt with apart; null: fought elsewhere)
function ownAway(b,e){if(!b.world)return null;const r=b.sides?.byOwner.get(armySource(e?.ref)),own=r?u=>r.groups.includes(u.grp):u=>String(u.grp||'').startsWith('e0_');
  return b.units.filter(u=>u.team!==0&&(u.hp>0||u.left)&&!u.leader&&u.type!=='chief'&&own(u)).map(u=>({type:u.type,hp:Wounds.out(u),...b.world.world(u)}))}
// (the men of posts of their own who fought in b (world/worldbattle.js place: a holding's guards), how each fared: his post's key, slain
// or not, whether he yielded (highpost.js), and where he is; null: none had one)
function postFates(b){const L=b.units.filter(u=>u.post);return L.length?L.map(u=>({key:u.post.key,slain:u.hp<=0&&!u.left,yields:!!u.yields,hp:Wounds.out(u),...b.world.world(u)})):null}
// (won: what it brought and cost, told in the log and the chronicle (the owner, 2026-12-24: "The guard or garrison consequences is not
// recorded after battle"): a fight on the map closes with no window, worldcombat.js WorldCombat.complete)
function tellWon(b,O,say){const s=O.tell&&b&&WorldCombat.live(b)?String(say||'').replace(/<[^>]+>/g,'').trim():'';if(s)log(s,undefined,'war');return say||''}
const getsAway=n=>' '+cap1(n)+' gets away while your men lie on the field.';
function takePrisoners(slain){
  let n=0;const pool=slain.filter(k=>ST[k].tier<4&&!ST[k].beast&&!ST[k].special&&!ST[k].undead),want=Math.round(pool.length*.35);
  while(n<want&&pool.length&&prisonerCount()<prisonCap()){const k=pool.splice(rint(0,pool.length-1),1)[0];P.prisoners[k]=(P.prisoners[k]||0)+1;n++}
  return n;
}
// can a party's soldiers be laid out as formations? Not when it holds kinds with no formation yet and too few free slots for
// them: ArmyRoster.groups throws then (army.js). A party that took the field was laid out by BattleSetup, so it always can
const formsFit=o=>{const r=partyRoster(o),gs=o.army?.groups||[],ks=Object.keys(r.counts).filter(k=>r.count(k));return ks.every(k=>gs.some(g=>g.type===k&&g.count>0))||ks.length+r.reserved<=ARMY_LIMIT};
// retreat: you withdrew from the battle ({caught}: the rearguard cut down), neither a victory nor a rout
/* the band's morale after a fight: its outcome (base), then how it went (a battle fought, not resolved): MOOD.loss for all of the
   band lost (a share of it, its share), up to MOOD.shaken more as the men ended shaken (their morale at the end against its
   start), MOOD.rout for an enemy broken and fled. A line for the summary: from what, to what, and why */
let BATTLE_MOOD=null;
const MOOD={loss:20,shaken:15,rout:3,retreat:8,renown:2,runDown:5};
function battleMood(base,why){
  const bm=BATTLE_MOOD;BATTLE_MOOD=null;why=why?[why]:[];let d=base;
  if(bm){if(bm.share>0){d-=MOOD.loss*bm.share;if(bm.share>=.2)why.push('heavy losses')}const sk=bm.shaken-1;if(sk<-.1){d+=MOOD.shaken*sk;why.push('the men shaken')}if(bm.broke){d+=MOOD.rout;why.push('the enemy broke and fled')}}
  const m0=P.morale;P.morale=clamp(P.morale+Math.round(d),0,100);
  return '<p class="'+(P.morale<m0?'bad':P.morale>m0?'good':'muted')+'">Your band\u2019s morale: '+Math.round(m0)+' \u2192 '+Math.round(P.morale)+(why.length?' ('+why.join(', ')+')':'')+'.</p>'}
/* the battle report's armies (ui/loot.js battleArmiesHtml), read off the field before it goes: each army that took the field, yours
   first, with how many of it fought (reinforcements that never came on not counted), fell, withdrew off the field, fled (routing,
   on it or off it), still stand, and the kills it is credited with; a world battle's armies as its sides know them (sides.js),
   else your band, its allies and the enemy. And what your army earned: the gold, renown, experience and prisoners settling the
   battle gave (or took), from the campaign as it was (mark) to as it is (since) */
class ArmyReport{
 constructor(b){this.armies=ArmyReport.armies(b);this.mark=ArmyReport.tally()}
 // (score: its performance, the harm it did its foes (sides.js damage); share: won, its part of the spoils by it (shares); none
 // where the field kept no sides)
 static row(name,stance,colour,us,kills,score=null,share=null){return {name,stance,colour,score,share,start:us.length,fallen:us.filter(u=>u.hp<=0&&!u.left&&!u.taken).length,taken:us.filter(u=>u.taken).length,withdrew:us.filter(u=>u.left&&!u.rout).length,
  fled:us.filter(u=>u.rout&&(u.hp>0||u.left)).length,standing:us.filter(u=>u.hp>0&&!u.left&&!u.rout).length,kills}}
 static armies(b){const S=b.sides,fought=u=>!u.waiting,row=ArmyReport.row;
  if(S){const me=S.records.find(r=>r.owner===P),stance=r=>r===me?'Your army':S.pair(me,r)>0?'Ally':S.pair(me,r)<0?'Hostile':'Neutral',sh=b.win&&me?S.shares():null;
   return S.records.filter(r=>r.joined).sort((x,y)=>(y===me)-(x===me)).map(r=>row(r===me?bandName():S.label(r),stance(r),S.colour(r.team),b.units.filter(u=>r.groups.includes(u.grp)&&fought(u)),r.kills.length,Math.round(r.damage),sh&&sh.has(r)?sh.get(r):null))}
  const mine=b.units.filter(u=>u.team===0&&fought(u)&&!(u.grp&&b.groups[u.grp]?.ally)),allies=b.units.filter(u=>u.team===0&&fought(u)&&u.grp&&b.groups[u.grp]?.ally),foes=b.units.filter(u=>u.team!==0&&fought(u));
  return [row(bandName(),'Your army',SIDE.own.ui,mine,b.kills||0),...(allies.length?[row('Allies','Ally',SIDE.ally.ui,allies,0)]:[]),row('Enemy','Hostile',SIDE.foe.ui,foes,b.units.filter(u=>u.team===0&&fought(u)&&u.hp<=0&&!u.left).length)]}
 // (your hero's experience all told: every level's and the present one's, so a level gained in between counts whole)
 static tally(){const xp=HERO_XP_ALL(P.level,P.xp);// (its experience all told: characters.js)
  return {gold:P.gold,renown:P.renown,xp,prisoners:prisonerCount()}}
 since(){const n=ArmyReport.tally(),m=this.mark;return {gold:n.gold-m.gold,renown:n.renown-m.renown,xp:Math.round(n.xp-m.xp),prisoners:n.prisoners-m.prisoners}}// (experience a whole number: the owner, 2026-11-08)
 // (added to the report its settlement showed)
 present(){const V=G.lootView;if(!V?.report)return;V.report.armies=this.armies;V.report.rewards=this.since();renderLoot()}
}
// A short-lived coordinator carries the finished field into campaign settlement. It is never attached to saved state.
class BattleResolution{
  constructor(battle=null){this.battle=battle}
  finish(){
    const b=this.battle;Surrender.settle(b);if(b.world)b.world.finish(b);if(b.wild)b.wild.finishHerds(b);
    this.primaryLossesApplied=!!b.primaryLossesApplied;
    const groupLosses=[];
    // Preserve the original settlement/medicine traversal; sort only the finished report for presentation.
    if(!b.opts.tournament)for(const g of Object.values(b.groups).filter(g=>g.player&&g.sourceGroupId)){
      const members=b.units.filter(u=>u.grp===g.id),fallen=members.filter(u=>u.hp<=0&&!u.left&&!u.taken).length;
      groupLosses.push({id:g.sourceGroupId,type:g.type,name:g.name,start:members.length,count:fallen,taken:members.filter(u=>u.taken).length,saved:0,wounded:0,rearguard:0,
        slot:(b.playerOrder||Object.keys(b.groups)).indexOf(g.id)});
      const source=partyRoster(P).groups.find(s=>s.id===g.sourceGroupId);if(source){source.form=g.form;source.files=g.files}Dismount.settle(members,source);// (its horses: the dead lost, battle/dismount.js)
    }
    this.ranksUp=b.ranksUp=b.opts.tournament?[]:groupRanks(b,b.win);if(!b.opts.tournament)aiBattleRanks(b);// (each of your groups' experience from its men's, before the losses: core/ranks.js)
    const o=b.opts,win=b.win,retreat=!!b.retreat,caught=b.caught||0,got=b.withdrawn||0,standing=b.units.filter(u=>u.team===1&&u.hp>0).length,fallen=Object.values(b.lost).reduce((a,n)=>a+n,0);bbar.hidden=true;G.mode='dialog';lootStart();
    const lost=o.tournament?{}:b.lost,kills=b.kills,slain=b.slain,h=b.hero,X=b.hx;this.ambush=b.surprise?.report;
    if(b.bestCombo>=3&&!b.casual)toast('Your longest chain of blows: '+b.bestCombo+' hits.');
    // carry the hero's condition out of the fight; a knocked-out hero comes to at 10% health
    if(h.hp>0||h.left)P.hp=(h.left?h.hpLeft:h.hp)/FIELD_HP;else{P.hp=Math.max(1,Math.round(h.max/FIELD_HP*.1));log('You come to after the fight, badly wounded.','bad','war')}
    if(X){P.sp=X.sp;P.mp=X.mp}
    {const m=b.units.filter(u=>u.team===0&&!u.hero&&!u.lord&&!u.leader&&!u.comp&&u.mor0);
      BATTLE_MOOD=o.tournament||!m.length?null:{share:fallen/m.length,shaken:m.filter(u=>u.hp>0||u.left).reduce((a,u)=>a+clamp((u.rout?0:u.mor)/u.mor0,0,1),0)/Math.max(1,m.filter(u=>u.hp>0||u.left).length),broke:b.routed===1}}
    if(!o.tournament)this.characterReport=Object.values(b.groups).filter(g=>g.player&&!g.sourceGroupId).map(g=>{
      const u=b.units.find(u=>u.grp===g.id);return{id:g.id,name:g.name,status:u?.left?'Withdrawn':u?.hp>0?'Standing':'Wounded'};
    });
    // the unit of the battle: your troop group with the most kills (then the most damage dealt); none if none of them fought
    if(!o.tournament){const K=b.grpKills||{};this.unitOfBattle=Object.values(b.groups).filter(g=>g.player&&g.sourceGroupId).map(g=>({id:g.sourceGroupId,name:g.name,kills:K[g.id]||0,damage:Math.round(g.resolve?.damageDealt||0)}))
      .filter(x=>x.kills||x.damage).sort((x,y)=>y.kills-x.kills||y.damage-x.damage)[0]||null}
    const armies=o.tournament?null:new ArmyReport(b);// (read off the field before it goes)
    const fell=Carcass.from(b);// (the foes fallen on the map, laid there once the fight is settled: world/carcasses.js)
    const own=ownFallen(b,G.enc);if(G.enc&&!o.tournament){G.enc.felled=own;if(b.win)G.enc.ran=ownAway(b,G.enc);const F=postFates(b);if(F)G.enc.fates=F}this.wallsFell=own.length;// (the walls' own men slain: siege.js siegeFallen)
    B=null;fieldDone();updateHint();// (the field back to today's height: setup.js)
    if(o.tournament){
      let html;if(win){P.gold+=45;P.renown+=6;gainXp(25,'tourney');if(G.town)addRep(G.town.ref.name,8);html='<h2>Champion</h2><p>The crowd chants your name. You take <strong class="gold">45 gold</strong> and gain renown.</p>';log('You win the tournament.','good')}
      else{html='<h2>Beaten</h2><p>The champion takes your entry fee and sends you off with a bruised pride.</p>';log('You lose the tournament.','bad')}
      lootShow(html,null,0,'back-town');return;
    }
    let settled;
    if(b.sides?.active){WorldCombat.wildlifeRewards(b);settled=b.sides.settle(b,lost,groupLosses)}
    else if(b.hunt)settled=b.hunt.settle(b,lost,groupLosses);
    else{WorldCombat.wildlifeRewards(b);settled=this.conclude(win,lost,kills,false,slain,retreat&&{caught,got,standing,fallen,blocked:!!b.stalemate,calm:!!b.delve?.calmOut,carried:h.hp<=0&&!h.left},groupLosses)}
    return Dice.wait(settled,()=>{armies?.present();Carcass.lay(fell);WorldCombat.complete(b)});
  }
  conclude(...args){return Dice.sequence(this.concludeSteps(...args))}
  // (beaten: by the dice you come out of it hurt; only the experience earned, sides.js BATTLE_SPOILS)
  beaten(auto,kills){if(auto){vitals();P.hp=Math.max(1,Math.round(P.hp*.5))}if(kills)gainXp(WorldCombat.remaining(this.battle,kills*BATTLE_SPOILS.lostXp))}
  // (what beating you cost lord l: by the dice a share of his men; fought, those of his slain not yet off his roll)
  lordLosses(l,auto,slain){if(auto)cull(l,.3);else if(!this.primaryLossesApplied)for(const k of slain)l.remove(k,1)}
  *concludeSteps(win,lost,kills,auto,slain,retreat,groupLosses){
    if(auto)BATTLE_MOOD=null;
    lootStart();const e=G.enc;if(e)reinfAfter(e,win);let html,escaped=false,back=false;const saved=heal(lost,groupLosses);
    if(groupLosses){for(const g of groupLosses)if(g.count)partyRoster(P).remove(g.type,g.count,g.id)}else applyLosses(lost);
    if(win){
      const O=ON_WIN[e.kind]||ON_WIN.party,big=!!O.big,res={gold:0,fame:O.fame};let bounty='';slain=slain||[];
      const beasts=slain.filter(k=>ST[k].beast).length,F=this.battle&&DROPS.on&&DROPS.loot?BattleDrops.of(this.battle).tally:null;for(let i=0;i<kills-beasts;i++)res.gold+=rint(2,6);
      if(F){res.gold=Math.max(0,res.gold-F.gold);if(e)e.field=F}// (what the field gave already, off the spoils: battle/drops.js)
      const furs=invAdd('good','furs',Math.floor(slain.filter(k=>k==='wolf').length/2));if(furs>0)bounty+=' You skin '+furs+' furs from the wolves.';
      if(big)res.gold+=25;if(auto)res.gold=Math.floor(res.gold*.8);res.gold=Math.round(res.gold*(1+tm('loot')));
      P.renown+=Math.ceil(kills*(big?1.5:1)*reinfRenown(e));const moodLine=battleMood(4,'victory');gainXp(WorldCombat.remaining(this.battle,kills*8)+(big?30:0));
      if(troopCount()>0)train('lead',3+kills*.5);train('tact',auto?6:2);
      const down=noneTake(this.battle,e),taken=Surrender.bind(this.battle,down)+(down?0:takePrisoners(Surrender.fell(this.battle,slain))),drop=O.drop&&!(F&&F.gear)&&O.drop();res.down=down;if(down&&slain.some(k=>!ST[k].beast))bounty+=NONE_TAKEN;
      if(drop&&!invAdd('gear',drop,1))log(BAG_FULL+'. You leave a '+ITEMS[drop].n+' behind.','bad');
      bounty+=spoilsWon(e);// (valuables: a lord's or chieftain's purse, a camp's plunder: captives.js)
      {const c=(e.kind==='party'||e.kind==='camp')&&e.ref&&e.ref.ld;if(c&&down){chiefEscapes(c);e.ref.ld=null;bounty+=getsAway(chiefLabel(c))}else if(c){captureChief(c);e.ref.ld=null;bounty+=' You take '+chiefLabel(c)+' captive: hand '+pr(c).him+' over for '+bountyOf(c)+' gold, or let '+pr(c).him+' go (Hero, Party).'}}
      bounty=tellWon(this.battle,O,O.won(e,slain,res))+Bosses.spoils(e)+bounty;// (a boss's piece: battle/bosses.js)
      bounty+=reinfCut(e,res,this.battle?.sides);// (the lords and watches beside you take their share of the gold, and of the renown: engage.js)
      P.gold+=res.gold;
      const fame=res.fame==null?Math.max(2,Math.round(kills/2)):res.fame;if(fame)repNear(P.x,P.y,fame);
      html='<h2>Victory</h2><p>You defeated '+(e.kind==='monster'?(kills>1?kills+' ':'the ')+monOf(e.ref).n.toLowerCase():kills+' '+(e.kind==='lord'?(kills===1?'soldier':'soldiers'):(kills===1?'foe':'foes')))+(taken?' and took '+taken+' prisoner'+(taken>1?'s':''):'')+'.'+bounty+'</p>'+moodLine;
      log('Victory. +'+res.gold+' gold, renown now '+P.renown+'.','good','war');mood('win');
    }else if(retreat){
      if(G.capWith)G.capWith=null;// (a storm you joined and left: its realm leads no later taking of yours, world/siege.js showCapture)
      // as fleeing on the map (fleeOdds): a fight you started you simply leave; else a race. Got away, they lose your trail for a
      // while; run down, your rearguard pays and you must face them again. The foes you slew stay dead either way.
      const o=e.ref;slain=slain||[];if(!this.primaryLossesApplied&&o&&(e.kind==='lord'||e.kind==='patrol'||e.kind==='party'))for(const k of slain)if(formsFit(o))o.remove(k,1);
      if(e.kind==='siege'||e.kind==='raid')siegeFallen(e.ref,this.wallsFell);
      if(e.list)for(const k of slain){const i=e.list.indexOf(k);if(i>=0)e.list.splice(i,1)}
      mood('flee');if(kills)gainXp(WorldCombat.remaining(this.battle,kills*BATTLE_SPOILS.lostXp));
      const calm=retreat.calm,free=retreat.blocked||calm,od=free?{leave:true,ch:1}:fleeOdds(e),away=od.leave||od.ch>0&&(yield Dice.afterRoll(od.ch,'Escape from battle')),rear={};
      // (a retreat costs, as in Total War: the band's morale and your renown; run down, more)
      const moodLine=battleMood(free?0:-MOOD.retreat-(away?0:MOOD.runDown),free?calm?'back out':'disengaged':away?'a retreat':'run down in the retreat');P.renown=Math.max(0,P.renown-(free?0:MOOD.renown));
      if(away){if(o&&o.x!=null&&!calm){escapeStep(o,40)}if(o&&e.kind!=='camp')o.cool=ESCAPE_GRACE.foe}
      else{const n=P.size?Math.max(1,Math.round(P.size*.1*(has('rearguard')?.5:1))):0;
        const before=groupLosses&&new Map(partyRoster(P).groups.map(g=>[g.id,g.count]));
        Object.assign(rear,countsOf(P.removeAny(n)));for(const k in rear)lost[k]=(lost[k]||0)+rear[k];
        if(before){const after=new Map(partyRoster(P).groups.map(g=>[g.id,g.count]));for(const row of groupLosses)row.rearguard=(before.get(row.id)||0)-(after.get(row.id)||0)}
        e.noFlee=true;e.foes=[];e.allies=[];G.encAgain=e}
      const n=troopCount(),rn=Object.values(rear).reduce((a,x)=>a+x,0);
      html='<h2>'+(away?'Withdrawn':'Run down')+'</h2><p>'+(retreat.carried?'You fall in the fight, and your men carry you off the field. ':'')+'You pull your band out of the fight'+(kills?', leaving '+kills+' of them dead':'')+'. '+(retreat.caught?retreat.caught+' '+(retreat.caught>1?'were':'was')+' cut down before reaching the edge of the field.':'Everyone who withdrew got clear of the field.')+'</p>'+
        '<p class="'+(away?'good':'bad')+'">'+(od.leave?'They let you go.':away?'You get away ('+Math.round(od.ch*100)+'% chance): they lose your trail.':(od.ch<=0?od.why+': ':'')+'They run you down'+(rn?': your rearguard loses '+lossText(rear):'')+'. You must face them again.')+' You ride on with '+n+' soldier'+(n===1?'':'s')+'.</p>'+
        '<div class="lab">The battle</div><div class="loot-stats">'+[['Enemies slain',kills,'good'],['Your fallen',retreat.fallen||0,retreat.fallen?'bad':''],['Got away',retreat.got||0,''],['Enemies still standing',retreat.standing||0,'']].map(([k,v,c])=>'<span><b>'+k+'</b><span class="'+c+'">'+v+'</span></span>').join('')+'</div>'+moodLine+'<p class="bad">Renown −'+MOOD.renown+' for the retreat.</p>';
      if(retreat.blocked)html='<h2>Disengaged</h2><p>Impassable ground blocks every route through the battle area. Both armies break contact; neither side claims victory.</p>'+moodLine;
      // (walked out of a dungeon with none of them on your heels: battle/delve.js)
      if(calm)html='<h2>Back outside</h2><p>You come out of '+htmlText(o.name)+' the way you went in'+(kills?', leaving '+kills+' of them dead':'')+'. '+(retreat.standing?'Those left are still down there.':'')+'</p>'+moodLine;
    }else if(KeepStand.takes(e)){// (the walls you defended lost, its keep holds yet: no defeat's cost till its hall falls, world/keepstand.js)
      back=true;this.beaten(auto,kills);this.lordLosses(e.ref,auto,slain);html=KeepStand.back(e)+battleMood(KEEP_STAND.mood,'the walls lost');
    }else{
      const moodLine=battleMood(-15,'defeat');this.beaten(auto,kills);
      if(e.kind!=='keep'){if(prisonerCount()){P.prisoners={};log('Your prisoners escape in the chaos.','bad','war')}
        captivesEscape()}// (beaten inside a keep, your camp holds them still: world/keepfight.js)
      if(e.kind==='siege'||e.kind==='raid'){if(auto)Scars.storm(e.ref,P,siegeEngines(e.ref),false);P.siege=null;G.capWith=null;siegeFallen(e.ref,auto?Math.round((e.list||[]).length*(e.fell??.25)):this.wallsFell??0)}// (those slain: siege.js)
      if(e.walls)WallStand.lost(e);// (beaten on the walls of a holding you defended: it falls, world/wallstand.js)
      if(e.hall)KeepStand.over(e,false);// (or in the hall of its keep, your last stand: world/keepstand.js)
      if(e.kind==='patrol'){const h=townBy(e.ref.home);if(h)h.crime=null}
      if(e.kind==='party'||e.kind==='camp')chiefWins(e.ref,partySize()+1);// the chieftain who beat you grows
      // (taken captive, or away in the rout, or left for dead by beasts: world/captivity.js)
      const fate=yield Captivity.defeat(e,this.battle);escaped=fate.how==='escaped';if(e.kind!=='camp'&&e.ref)e.ref.cool=escaped?ESCAPE_GRACE.foe:8;
      if(e.kind==='lord'){this.lordLosses(e.ref,auto,slain);lordWins(e.ref,partySize())}
      html='<h2>Defeat</h2><p>Your band was routed. '+fate.text+'</p>'+moodLine;
      log('Defeat. '+fate.text,'bad','war');
    }
    // your groups' experience (core/ranks.js): a fought battle's from its men (finish, groupRanks); auto-resolved, each group the
    // same share of the fight
    {const up=auto?groupRanksAuto(win,kills):this.ranksUp||[];html+=rankUpHtml(up);if(auto&&e?.ref)aiFightRanks(e.ref,!win)}
    if(this.battle&&DROPS.on)html+=BattleDrops.of(this.battle).fieldLine();// (what the field gave: battle/drops.js)
    // (withdrawn or beaten, the beasts holding the field: the spoils stay there, a quest to take them back: world/fieldloot.js)
    if(!win&&e.kind==='monster'){const at=this.battle?.world||e.ref,q=leaveFieldLoot(at.x,at.y,slain||[],e.ref);if(q)html+=fieldLootLine(q)}
    if(!win)encLost(e,slain);// (withdrawn or beaten: what that costs or leaves behind, engage.js ON_WIN lost)
    // (how it went, on the world's bus: an encounter fought on the road ends with it, passengers are lost with a defeat; run down,
    // it is to be faced again: story/encounter.js, world/escort.js)
    worldEmit('battle:ended',{enc:e,how:win?'won':back?'fellback':!retreat?'lost':G.encAgain===e?'rundown':'withdrawn'});// (fellback: the walls lost, the keep yet to fight for)
    G.encCool=retreat||escaped?ESCAPE_GRACE.world:3;G.enc=null;G.mode='dialog';
    const report=groupLosses?{groups:groupLosses.slice().sort((a,b)=>a.slot-b.slot).map(row=>({id:row.id,type:row.type,name:row.name,start:row.start,
      fit:row.start-row.count-row.rearguard-(row.taken||0),taken:row.taken||0,wounded:row.wounded,killed:row.count-row.wounded+row.rearguard,saved:row.saved,rearguard:row.rearguard})),characters:this.characterReport||[],...(this.unitOfBattle?{best:this.unitOfBattle}:{}),...(this.ambush?{ambush:this.ambush}:{})}:null;
    lootShow(html,lost,saved,'cont',report);
  }
}
// Existing callers (simulation, auto-resolve, encounters and tests) keep the same entry points.
// (a place's own still at its door: back, unhurt, worldbattle.js DoorOut settle)
function finishBattle(){if(B&&B.opts.sandbox)return BattleLab.finish();if(B?.delve?.quit)return B.delve.home();if(B&&DROPS.on)BattleDrops.of(B).end(B);B?.doorOut?.settle();B?.gateOut?.settle();const live=WorldCombat.live();G.worldSettlement=live;try{const result=new BattleResolution(B).finish();if(result&&typeof result.then==='function')return result.finally(()=>{G.worldSettlement=false});G.worldSettlement=false;return result}catch(e){G.worldSettlement=false;throw e}}// (won: the field's drops gathered, battle/drops.js)
function concludeEncounter(win,lost,kills,auto,slain,retreat){return new BattleResolution().conclude(win,lost,kills,auto,slain,retreat)}
// each of your troop groups that fought: its men's average experience (attacks.js u.xp), and TROOP_XP.fight and, won, .win;
// Leadership 5% more a level. Its ranks gained (core/ranks.js), for the report
function groupRanks(b,win){const r=partyRoster(P),up=[],lead=1+.05*skill('lead');
  for(const g of Object.values(b.groups)){if(!g.player||!g.sourceGroupId)continue;const men=b.units.filter(u=>u.grp===g.id&&!u.hero&&!u.comp&&!u.lord&&!u.leader),rec=r.groups.find(x=>x.id===g.sourceGroupId);if(!men.length||!rec)continue;
    const m0=masteryOf(rec),k=rankGain(rec,(men.reduce((a,u)=>a+(u.xp||0),0)/men.length+TROOP_XP.fight+(win?TROOP_XP.win:0))*lead);if(k||masteryOf(rec)>m0)up.push({id:rec.id,type:rec.type,rank:rankOf(rec),mastery:masteryOf(rec)>m0&&masteryOf(rec)})}
  return up}
// (auto-resolved: each group the same, TROOP_XP.auto of a fought one's, the kills shared among your men)
function groupRanksAuto(win,kills){const r=partyRoster(P),n=troopCount(),each=TROOP_XP.auto*(TROOP_XP.fight+(win?TROOP_XP.win:0)+(n?kills*TROOP_XP.kill*2/n:0))*(1+.05*skill('lead')),up=[];
  for(const g of r.groups){const m0=masteryOf(g),k=rankGain(g,each);if(k||masteryOf(g)>m0)up.push({id:g.id,type:g.type,rank:rankOf(g),mastery:masteryOf(g)>m0&&masteryOf(g)})}return up}
// (the report's line, and the messages: each group that ranked up, its badge)
// (a rank's word, its name with RANKS.statsOnly (Seasoned, rank 3); a mastery level's name (Adept; step 1, Bronze mastery))
const rankUpWord=x=>x.mastery?masteryWord(x.mastery):RANKS.statsOnly?rankWord(x.rank)+' (rank '+x.rank+')':'rank '+x.rank;
function rankUpHtml(up){for(const x of up)log(armyGroupLabel(x.id)+' reach '+rankUpWord(x)+(x.mastery?': choose an improvement in the Army window.':'.'),'good','band');
  return up.length?'<p class="gold rank-flash">Ranked up: '+up.map(x=>rankBadge(x.type,x.rank,14,x.mastery||0)+' '+htmlText(armyGroupLabel(x.id))+' '+rankUpWord(x)).join(', ')+'.</p>':''}
