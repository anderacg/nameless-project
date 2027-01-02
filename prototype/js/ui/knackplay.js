'use strict';
/* ---------- where the mini games are played, outside a cage (the owner, 2027-01-01: "or any other circumstances like lock picking etc.",
   "Go all"; the games: ui/knack.js; out of a cage: world/captivity.js breakOut; doc/KNACKS_DESIGN.md) ----------
   A chest in a ruin or a crypt and a hideout's stash: a lock to pick (well done, more in it is whole; else it is broken open, as it always was),
   and of the chests trap of them a trap (set off, it hurts, never kills). The smithy: strike the iron of what you have made and part of
   the fee comes back; or a day's blows at the anvil for a wage. A runaway horse to calm. The tavern's table: dice, or an arm to wrestle, a
   few a day. How easy each is: your skills (ENC_STAT, as the road's checks). Where no game can be shown nothing here differs from before ---------- */
const KNACK_USE={chest:{trap:1/3,more:.4,hurt:[.15,.25]},stash:{more:.25},smith:{back:.4},anvil:{wage:[6,16]},table:{games:3,stakes:[10,25,50]}};
Object.assign(ENC_STAT,{'chk:lock':{base:.4,parts:[['thief',.05],['scout',.07],['athl',.03]],cap:.9},'chk:trap':{base:.4,parts:[['thief',.05],['eng',.06],['scout',.05]],cap:.9},
  'chk:forge':{base:.4,parts:[['smith',.06],['eng',.05],['twoh',.03]],cap:.85},'chk:arm':{base:.42,parts:[['fist',.03],['twoh',.02]],cap:.7}});
class KnackPlay{
  static rng(){return rngOf('knacks')}
  static odds(k){return statOdds('chk:'+k)}
  // a check of ours as a game's own asking
  static o(k,label,more){return{p:this.odds(k),label,draw:()=>this.rng().next(),bonus:statPart('chk:'+k),...more}}
  // ---- a chest of place s, found (say): done(the words of it and what it held); more: holds, drop, while its people are about
  static chest(s,say,done,more={}){const X=KNACK_USE.chest;if(!Knack.can())return done(say+siteChest(s));
    if(this.rng().chance(X.trap))return Knack.ask('trap',this.o('trap','Disarm the trap',{note:'A wire runs under the chest’s lid.',...more}),won=>{if(won){gainXp(10,'lore');return done(say+' You let the trap under its lid down, and all in it is whole.'+siteChest(s,1+X.more))}
      const n=Math.min(P.hp-1,Math.round(vitals()[0]*(X.hurt[0]+this.rng().next()*(X.hurt[1]-X.hurt[0]))));P.hp=Math.max(1,P.hp-n);return done(say+' A blade springs from its lid: <span class="bad">you lose '+Math.max(0,n)+' health</span>.'+siteChest(s))});
    const L=KnackGrow.lock(s,this.rng());return Knack.ask('lock',{ease:this.odds('lock')-L.hard,chanceSay:'Break it open',look:{lock:'chest'},note:L.n,...more},(won,by)=>done(say+(won?' The lock gives clean, and all in it is whole.':by==='chance'?' You break it open.':' Your last pick snaps, and you break it open.')+siteChest(s,won?1+X.more*L.more:1)))}
  // a hideout's stash: done(how much of its gold, a word of how); more: holds, drop while its people are about
  static stash(done,more={}){if(!Knack.can())return done(1,'');
    return Knack.ask('lock',{ease:this.odds('lock'),chanceSay:'Break it open',look:{lock:'chest'},back(){},...more},(won,by)=>done(won?1+KNACK_USE.stash.more:1,won?' The lock gives clean, with a purse under its false floor.':''))}
  // ---- the smithy: what you have made, its iron struck by you (fee: what you paid): part of it back by how well
  static forged(t,fee){if(!Knack.can()||fee<5)return;return Knack.ask('iron',{ease:this.odds('forge'),chanceSay:'Leave it to the smith',title:'Lend a hand at the anvil',look:{hero:this.hero()}},(won,by,q)=>{if(by==='chance'||!won)return;const g=Math.round(fee*KnackGrow.back*(q.score||0));if(g<1)return;P.gold+=g;log('The smith looks your work over, and gives you '+g+' gold of the fee back.','gold')})}
  // (a wage for your blows, once a day at each smithy)
  static anvilRow(t){if(!KNACK.on)return '';const w=this.wage();return '<div class="lab">Work</div><div class="row"><div class="info"><strong>Strike for the smith</strong><small>Five blows at the anvil, '+w[0]+' to '+w[1]+' gold by how clean they are. Once a day.</small></div><div class="acts">'+railBtn('anvil-work',t.name,'Strike',this.anvilWhy(t))+'</div></div><div class="row"><div class="info"><strong>Old locks to practise on</strong><small>A box of them under the bench. No gold in it, only practice in Thievery. Once a day.</small></div><div class="acts">'+railBtn('anvil-locks',t.name,'Try one',this.locksWhy(t))+'</div></div>'}
  // (what five clean blows and three pay, by your Smithing)
  static wage(){return KNACK_USE.anvil.wage.map(w=>Math.round(w*KnackGrow.wage))}
  // (the smith's old locks, once a day at each: practice, nothing else)
  static locksWhy(t){return !Knack.can()?'Only in the 3D view':P.locks?.[t.name]===G.day?'Come back tomorrow':''}
  static locks(t){if(this.locksWhy(t))return;return Knack.ask('lock',{ease:this.odds('lock'),chance:false,drill:true,note:'Only for practice.',back(){},begin:()=>{(P.locks=P.locks||{})[t.name]=G.day}},()=>{})}
  static anvilWhy(t){return !Knack.can()?'Only in the 3D view':P.anvil?.[t.name]===G.day?'Come back tomorrow':''}
  static anvil(t){if(this.anvilWhy(t))return;return Knack.ask('iron',{ease:this.odds('forge'),chance:false,title:'Strike for the smith',look:{hero:this.hero()},back(){},begin:()=>{(P.anvil=P.anvil||{})[t.name]=G.day}},(won,by,q)=>{const [a,b]=this.wage(),g=won?Math.round(a+(b-a)*(q.score||0)):0;if(!g)return log('The smith takes the hammer back from you. Nothing for that.');P.gold+=g;log('The smith pays you '+g+' gold for your work at the anvil.','gold')})}
  // ---- the road: a horse to calm (done(won)); Back: it grazes on
  static horse(e,done){if(!Knack.can())return done();return Knack.ask('horse',{p:catchOdds(),label:'Catch it',draw:()=>roadRng().next(),bonus:statPart('horse'),back(){},look:{hero:this.hero(),horse:{...this.hero(),mount:e.coat||'horse'}}},won=>done(won))}
  static hero(){return lookOf('hero',0,true,0,null,null,P.gear)}
  // ---- the tavern's table: a stake on dice or an arm; so many a day in all
  static left(){return P.games?.day===G.day?Math.max(0,KNACK_USE.table.games-P.games.n):KNACK_USE.table.games}
  static card(t,race){if(!KNACK.on)return null;const n=this.left(),acts=k=>KnackGrow.stakes(k).map(s=>['table-'+k,s,s+'g',n<1?'They have had enough of you today':KnackGrow.stakeWhy(k,s)||(P.gold<s?'Not enough gold':'')]),m=n+(n===1?' game':' games')+' left today',big=k=>{const s=KNACK_GROW.masters.stake,w=KnackGrow.stakeWhy(k,s);return w&&s+'g: '+w};
    return[{pic:personPic('merchant',race,2),name:'Dice in the corner',role:'Three dice, the most wins the stake',facts:[m,big('dice')].filter(Boolean),acts:acts('dice')},
      {pic:portrait(RACES[race]?.melee||'militia'),name:'An arm to wrestle',role:'Your hand down or theirs, for the stake',facts:[m,big('arm')].filter(Boolean),acts:acts('arm')}]}
  static table(kind,s,t){s=+s;if(!KnackGrow.stakes(kind).includes(s)||KnackGrow.stakeWhy(kind,s)||P.gold<s||this.left()<1)return;const arm=kind==='arm',race=t.races[0],hard=KnackGrow.hard(kind,s),q=arm?this.o('arm','An arm to wrestle'):null;if(q)q.p=Math.max(.05,q.p-hard);
    return Knack.ask(kind,{...(q||{p:statOdds('dice'),label:'Dice',draw:()=>this.rng().next(),bonus:statPart('dice')}),note:s+' gold on it.'+(hard?' They send for their best.':''),back(){},roll:()=>this.rng().int(1,6),
      look:{hero:this.hero(),foe:lookOf(RACES[race]?.melee||'militia',1,false,5)},begin:()=>{P.games={day:G.day,n:KNACK_USE.table.games-this.left()+1}}},won=>{
        if(won==null)return log('Level: the stakes go back.');P.gold=Math.max(0,P.gold+(won?s:-s));log(won?'You win '+s+' gold at the tavern’s table.':'You lose '+s+' gold at the tavern’s table.',won?'gold':'bad')})}
}
