'use strict';
/* ---------- defend from the walls (the owner, 2026-12-17: "Defend from the walls. An assault on a holding you are inside is
   fought at its walls"). You stay in a holding (world/stay.js) whose walls stand on the map, and a lord's siege of it comes to
   its assault (world/realms.js: the day CastlePlan.siegeDays is up). Not the dice at once (resolveSiege) but a window: defend
   the walls, or leave it to the garrison (the dice as ever; you thrown out with the defeated if it falls, stay.js stayFall).
   The defence is the one siege battle with the sides turned (battle/ringworks.js RingWorks atk 1): an encounter with the lord
   (kind 'lord', e.walls the holding), its garrison and the lords inside beside you at their posts (battle/wallgarrison.js), your
   shooters on the wall-walk and your foot in the court, his men at the ladders and the ram, no way out (sealed).
   Won: the lord is beaten and the siege broken, as any besieger beaten in the field (realms.js lordWon). Lost: the holding falls
   to him (realms.js siegeFalls), your stay over, and what becomes of you is any defeat's (world/captivity.js).
   Not yours to fight: a holding with no ring on the map, a lord of the realm you serve (the dice). on false: the dice ---------- */
/* WALL_STAND, the one table. on; sealed: why there is no way out of the fight; ram, crew: his ram on a gate you defend, its pace
   a share of yours on one you storm, and no more than crew men counted at it (every man of his foot is at it from the first
   moment, where yours come to it as you order them: at your pace a great wall's gate stood 5 s against 14 men and 1 s against
   70, no time for the wall-walk to count; now it stands 50 s, a stone wall's 33 s, whatever his numbers); lull: with no blow struck, no
   ram at a gate and none of his over the wall for this long, s, he draws off beaten (a fight with no way out must end); banner: his
   men hold the holding's banner this many times as long to take it as you do one you storm (8 s: 24), time to come to it */
const WALL_STAND={on:true,sealed:'the walls are surrounded',ram:.15,crew:8,lull:45,banner:3};
class WallStand{
  // (lord l's assault on holding t yours to fight: you inside it, its ring on the map, he not your employer's man)
  static yours(l,t){return WALL_STAND.on&&!!P.stay&&P.stay.town===t.name&&!!RingWorks.of({walls:t})&&!(P.fac&&P.fac===l.fac)}
  // (what he brings by his siege's days: the ram and the trebuchets, as yours by your camp's, world/siege.js)
  static arms(l){return{ram:(l.sd|0)>=RAM_DAYS,engines:enginesBy(l.sd|0,SIEGE_ENGINE.lord)}}
  // (the day's work: his assault held for your stay's next moment, a window not the day's to open; true: held, no dice)
  static call(l,t){if(!WallStand.yours(l,t))return false;G.wallStand={l,t};return true}
  // (your stay's moment: the held assault's window; true: opened. He gone, turned away or of another game since: none, the day's work asks again)
  static tick(){const w=G.wallStand;if(!w||w.open)return false;const {l,t}=w;if(l.dead||!W.lords.includes(l)||l.state!=='siege'||l.tgt!==t.name||!WallStand.yours(l,t)){G.wallStand=null;return false}w.open=true;WallStand.show(l,t);return true}
  static show(l,t){G.mode='dialog';P.tx=null;const ls=Host.besiegers(l,t),f=FACS[l.fac],A=WallStand.arms(l),n=A.engines;ls.forEach(o=>KNOWLEDGE.sight(o));
    showPanel('<div class="top"><h2>'+lordName(l)+' storms '+t.name+'</h2><span class="muted">You are inside</span></div>'+
      '<p>'+ls.map(o=>lordName(o)+' ('+o.troops.length+' soldiers, power '+o.power()+')').join(' and ')+' of the <span style="color:'+f.col+'">'+f.n+'</span> '+(ls.length>1?'come':'comes')+' at the walls with ladders'+(A.ram?' and a ram':'')+(n?', '+(n>1?n+' trebuchets':'a trebuchet')+' behind them':'')+'. Your power <strong>'+partyPower()+'</strong>, the garrison '+t.gar+'.</p>'+
      '<div class="btns" style="flex-direction:column;align-items:stretch">'+dlgBtn('wall-defend','','Defend the walls'+(hostileTo(l.fac)?'':' (the '+f.n+' turns hostile)'),'',true)+'</div>'+
      '<p class="muted" style="font-size:13px">On the walls your archers hold the wall-walk and your foot the court, beside the garrison, and there is no way out: lose, and '+t.name+' falls with you. Left to the garrison, the assault is settled without you; if '+t.name+' falls you are thrown out with the defeated and a quarter of your soldiers are lost.</p>'+
      nav(null,['wall-leave',null,'Leave it to the garrison',null,true]))}
  static act(a){const w=G.wallStand;G.wallStand=null;if(!w){closeDialog();return}const {l,t}=w;
    if(a==='wall-leave'){G.mode='world';hidePanel();log('Your band keeps to its lodgings while '+l.name+' storms the walls of '+t.name+'.');resolveSiege(l,t);return}
    if(a==='wall-defend'){realmOf(l.fac).provoke('sally');log('You lead your band to the walls of '+t.name+' against '+l.name+'.','','war');startEncounter({kind:'lord',ref:l,list:l.troops.slice(),mine:false,walls:t,btype:false,sealed:WALL_STAND.sealed})}}
  // (his assault beaten off: you back in your lodgings, not where the fight left you in its court)
  static won(e){const t=e.walls;if(e.auto)Scars.storm(t,e.ref,WallStand.arms(e.ref).engines,false);if(P.stay&&P.stay.town===t.name){P.x=t.x;P.y=t.y;P.tx=null}}
  // (beaten on the walls: the holding falls to him and your stay is over, you at its gate for what a defeat does with you)
  static lost(e){const l=e.ref,t=e.walls,n=WallStand.arms(l).engines,from={x:l.x,y:l.y};if(P.stay&&P.stay.town===t.name){P.stay=null;CampSite.strike('you');heroAtGate(t);G.lastTown=t}if(!l.dead&&l.state==='siege'&&l.tgt===t.name){siegeFalls(l,t);if(e.auto)Scars.storm(t,from,n,true)}}
}
onAct('wall-',WallStand.act);
