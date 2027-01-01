'use strict';
/* ---------- your stand in the keep (doc/COMMANDER_DESIGN.md "The stand in your keep"; the owner, 2026-12-30: "Go", to "Defend
   your own keep ... This gives the defence the same stages: walls, inner ward, then the keep") ----------
   The mirror of the fight inside the keep (world/keepfight.js). You defend a walled holding from inside (world/wallstand.js) and
   the walls are lost: it does not fall with them. You, what is left of your band and the best of the garrison still standing
   (KEEP_STAND.most at most) fall back to its keep, and no defeat's cost is paid yet (battle/resolution.js concludeSteps: takes,
   back). The lord storms the hall at once; its page (show):
     Hold the hall   you and up to INTERIOR.men of your band, chosen as for a cave (party), the garrison's kept men beside you: an
                     interior fight in its hall with the sides turned (battle/interior.js: e.hall, B.stormer). You stand in its
                     deep rooms behind the barricade; he comes in by the door with his best (list: odds for each of yours, storm
                     [least, most]) and leads them himself. No way out (sealed).
     Hold (auto)     the same by the dice (engage.js autoResolve).
     Abandon it      the walls' defeat, as it was before: the holding falls and what becomes of you is any defeat's.
   Won: he is beaten as a lord beaten anywhere, the siege broken, you back in your lodgings (over; engage.js ON_WIN lord). Lost: the
   holding falls and you are his to take or lose in the rout (over; WallStand.lost, world/captivity.js). Fewer than least to hold
   it, or no keep (no walls): it falls with its walls, as before.
   He may not come at once (the owner, 2026-12-30: "Fix", to "He does not starve your keep out over days"): his best too weak
   for the stair (dares: their power under dare of the hall's), he sits down to starve you. Its page then: Sally out (sally: his
   whole army before the gate, as a ride out of any besieged holding, no calling it off), Abandon it, or Wait in the keep: your
   stay goes on, shut in. Each day of his siege (day, by world/keephold.js): past food days one of the garrison slips away and
   your band loses heart (hungry), and he thinks again; on day days he comes whatever the odds. Whoever beats him at the walls
   frees you (tick). The lords of the holding inside stand in the hall with you, each with house of his household (lords, house:
   a force of a few, its fallen his army's: fights.js syncForces sent). G.keepStand = {l, t, auto: the walls' fight was the dice's,
   day: you fell back, list: his stormers, storm: he is on the stair, fresh: its page not yet shown}, saved (save, load: a game
   loaded there opens its page again). The holding's garrison is those shut in with you from then (t.gar), and its keep one that
   holds (KeepHold.mark). KEEP_STAND.on false: none of it ---------- */
const KEEP_STAND={on:true,sealed:'the keep is surrounded',out:'his army fills the court',least:3,most:10,odds:1.25,storm:[6,22],mood:-5,
  dare:.8,food:3,days:6,hungry:8,house:3};
class KeepStand{
  // (your stand in the keep of t; null: none)
  static at(t){const w=G.keepStand;return w&&w.t===t&&P.stay&&P.stay.town===t.name?w:null}
  // (the walls of e.walls lost in a fight you fought on them: its keep takes you in; false: it falls with them)
  static takes(e){const K=KEEP_STAND,t=e&&e.walls,l=e&&e.ref;if(!K.on||!INTERIOR.on||!t||e.kind!=='lord'||!walled(t)||!P.stay||P.stay.town!==t.name||l.dead||l.state!=='siege'||l.tgt!==t.name)return false;
    return 1+Interior.count(Interior.pick())+Math.min(t.gar,K.most)+KeepStand.lords(t).length>=K.least}
  // (the garrison's men shut in with you, the best first; the lords inside, and each one's few)
  static kept(t){return KeepFight.best(garList(t))}
  static lords(t){return lordsInside(t).filter(o=>!hostileTo(o.fac))}
  static house(o){return KeepFight.best(o.troops).slice(0,KEEP_STAND.house)}
  // (how many hold the hall, and their power)
  static men(t){return 1+Interior.count(Interior.pick())+t.gar+KeepStand.lords(t).reduce((a,o)=>a+1+KeepStand.house(o).length,0)}
  static power(t){return rating(Interior.list(Interior.pick()).concat(KeepStand.kept(t),...KeepStand.lords(t).map(KeepStand.house)))}
  // (those sent up the stair of troops: the best, odds for each of the n who hold it)
  static stormers(troops,n){const [a,b]=KEEP_STAND.storm;return KeepFight.best(troops).slice(0,clamp(Math.round(n*KEEP_STAND.odds),a,b))}
  // (he comes up the stair: his stormers a match for the hall)
  static dares(w){return rating(w.list)>=KEEP_STAND.dare*KeepStand.power(w.t)}
  // (you fall back: you in the keep, not where the fight left you on its walls; its lines for the fight's page)
  static back(e){const K=KEEP_STAND,l=e.ref,t=e.walls,nm=KeepFight.name(t),g=t.gar=Math.min(t.gar,K.most),ls=KeepStand.lords(t);KeepHold.mark(t);
    const w=G.keepStand={l,t,auto:!!e.auto,day:G.day,list:KeepStand.stormers(l.troops,KeepStand.men(t)),fresh:true};w.storm=KeepStand.dares(w);P.x=t.x;P.y=t.y;P.tx=null;
    log('The walls of '+t.name+' are lost. You fall back to its '+nm+'.','bad','war');
    return '<h2>The walls are lost</h2><p>'+lordName(l)+' has the walls of '+t.name+'. You fall back to its '+nm+' with what is left of your band'+
      (g?', and '+g+' of its garrison shut '+(g>1?'themselves':'himself')+' in with you':'')+'. '+(ls.length?ls.map(o=>lordName(o)).join(' and ')+' '+(ls.length>1?'stand':'stands')+' with you. ':'')+
      cap1(pr(l).he)+(w.storm?' comes for the hall.':' holds back from the stair: '+pr(l).he+' means to starve you out.')+'</p>'}
  // (after that page: straight to the keep's)
  static due(){return !!(G.keepStand&&G.keepStand.fresh)}
  static open(){delete G.keepStand.fresh;KeepStand.show()}
  // ---- shut in
  // (lord l's day before the keep of t, world/keephold.js: yours to meet where you hold it; true: no dice)
  static call(l,t){const w=KeepStand.at(t);if(!w)return false;if(w.l!==l&&!KeepStand.gone(w))return true;w.l=l;KeepStand.day();return true}
  static gone(w){const l=w.l;return l.dead||l.state!=='siege'||l.tgt!==w.t.name}
  // (a day of it: hunger past its food, then his mind; he comes on day days at the latest)
  static day(){const w=G.keepStand,K=KEEP_STAND,{l,t}=w,d=G.day-w.day,nm=KeepFight.name(t);if(w.storm)return;
    if(d>K.food){if(t.gar>0)t.gar--;P.morale=Math.max(0,P.morale-K.hungry);log('Hunger in the '+nm+' of '+t.name+'.'+(t.gar?' '+t.gar+' of its garrison left.':''),'bad','war')}
    w.list=KeepStand.stormers(l.troops,KeepStand.men(t));if(d<K.days&&!KeepStand.dares(w))return;
    w.storm=w.fresh=true;log(lordName(l)+' comes for the '+nm+' of '+t.name+'.','bad','war')}
  // (your stay's moment, world/stay.js: its page due (he comes, or a game loaded there); he gone from the walls: another besieger's
  // it is, or you are free)
  static tick(){const w=G.keepStand;if(!w)return false;const t=w.t;if(!KeepStand.at(t)){G.keepStand=null;return false}
    if(KeepStand.gone(w)){const o=siegeLordsAt(t).find(o=>!(P.fac&&P.fac===o.fac));
      if(!o){G.keepStand=null;log('The siege of '+t.name+' is broken. You come out of its '+KeepFight.name(t)+'.','good','war');return false}
      Object.assign(w,{l:o,storm:false,list:KeepStand.stormers(o.troops,KeepStand.men(t))})}
    if(!w.fresh)return false;KeepStand.open();return true}
  // ---- its page: he on the stair, or waiting for hunger
  static show(){const w=G.keepStand,K=KEEP_STAND,{l,t}=w,nm=KeepFight.name(t),f=FACS[l.fac],n=w.list.length,kept=KeepStand.kept(t),g=kept.length,ls=KeepStand.lords(t),d=G.day-w.day,left=K.food-d,he=pr(l).he;G.mode='dialog';P.tx=null;ls.forEach(o=>KNOWLEDGE.lord(o));
    const top=sub=>'<div class="top"><h2>The '+nm+' of '+t.name+'</h2><span class="muted">'+sub+'</span></div><p>'+lordName(l)+' of the <span style="color:'+f.col+'">'+f.n+'</span> holds the walls and the court with '+l.troops.length+' soldiers. ',
      who='<p>Up to '+INTERIOR.men+' of your band hold the hall with you, power <strong>'+rating(Interior.list(Interior.pick()))+'</strong>'+(g?', and '+g+' of the garrison, power <strong>'+rating(kept)+'</strong>':'')+
        ls.map(o=>', and '+lordName(o)+(KeepStand.house(o).length?' with '+KeepStand.house(o).length+' of '+pr(o).his+' household':'')).join('')+'.</p>';
    if(w.storm)return showPanel(top('The walls are lost')+'The stair is narrow: '+he+' leads '+pr(l).his+' best '+n+' up it, power <strong>'+rating(w.list)+'</strong>.</p>'+who+
      '<div class="btns">'+dlgBtn('ks-hold',null,'Hold the hall','',true)+dlgBtn('ks-auto',null,'Hold (auto)')+'</div>'+
      '<p class="muted" style="font-size:13px">You stand behind a barricade of tables and they come in by the door; there is no way out. Throw them back, and the siege is broken. Lose, or abandon the '+nm+', and '+t.name+' falls: you are taken, or get away in the rout.</p>'+
      nav(null,['ks-leave',null,'Abandon the '+nm,null,true]));
    showPanel(top('Shut in, day '+(d+1))+cap1(he)+' will not pay the stair’s price yet: '+he+' waits for hunger.</p>'+who+
      '<p class="'+(left>0?'muted':'bad')+'">'+(left>0?'The '+nm+' has food for '+left+' more '+(left>1?'days':'day')+'.':'The stores are gone. Each day one of the garrison slips away and your band loses heart.')+'</p>'+
      '<div class="btns">'+dlgBtn('ks-sally',null,'Sally out against '+lordName(l),'',true)+dlgBtn('ks-leave',null,'Abandon the '+nm)+'</div>'+
      '<p class="muted" style="font-size:13px">Wait, and '+he+' storms the hall when '+he+' thinks you weak enough, in '+Math.max(1,K.days-d)+(K.days-d>1?' days':' day')+' at the latest. Whoever beats '+pr(l).him+' at the walls frees you. Sally out, and you fight '+pr(l).his+' whole army before the gate with no way back.</p>'+
      nav(null,['ks-wait',null,'Wait in the '+nm]))}
  // (who holds it with you: as into a cave)
  static party(){const w=G.keepStand,t=w.t,g=t.gar,max=INTERIOR.men,I=G.inside&&G.inside.stand===t?G.inside:(G.inside={stand:t,k:Interior.pick(max)}),c=I.k,n=Interior.count(c),r=partyRoster(P),row=Interior.row;
    const comps=compsInBand().map(id=>row(COMPS[id].n,'companion',c.comps.includes(id)?1:0,'ks-c',id,!c.comps.includes(id)&&n<max)).join('');
    const men=r.groups.filter(g=>g.count>0&&ST[g.type]).map(g=>{const have=c.g[g.id]||0;return row(htmlText(r.nameOf(g.id)||ST[g.type].n),ST[g.type].n+', '+g.count+' in your band'+(ST[g.type].mounted?', on foot inside':''),have,'ks-g',g.id,have<g.count&&n<max)}).join('');
    showPanel('<div class="top"><h2>Hold the '+KeepFight.name(t)+' of '+t.name+'</h2><span class="muted">up to '+max+' stand with you; the hall has room for no more</span></div>'+
      '<p>The door will not hold long. A barricade of tables bars the hall but for its gap: stand behind it. Riders fight on foot.</p>'+
      '<div class="in-list">'+(comps+men||'<p class="muted">None of your band is left to stand with you.</p>')+'</div>'+
      '<p class="muted">Holding it: you and '+n+' of '+max+(g?', and '+g+' of the garrison':'')+'. Power '+Math.round(RankWorth.mine(c)+power(KeepStand.kept(t)))+' vs '+Math.round(RankWorth.army(w.l,w.list))+' (ranks and gear counted).</p>'+
      nav(['ks-back',null,'Back'],['ks-go',null,'Hold the hall']));panel.classList.add('picker','inside')}
  // ---- the fight
  // (the encounter: his, as on the walls, in its hall (hall); c: who stands with you (Interior.pick); beside you those shut in: a part of
  // its garrison, its fallen its own, and each lord inside with his few)
  static enc(c){const {l,t,list}=G.keepStand,kept=KeepStand.kept(t),hs=KeepStand.lords(t).map(o=>{const h=KeepStand.house(o);return{kind:'household',src:o,name:lordName(o)+'’s household',fac:o.fac,troops:h,sent:h.slice()}});
    return{kind:'lord',ref:l,list:list.slice(),mine:false,hall:t,inside:c,btype:false,sealed:KEEP_STAND.sealed,foes:[],
      allies:[...(kept.length?[{kind:'garrison',src:t,name:'the garrison of '+t.name,fac:t.owner,troops:kept.slice(),part:kept.length}]:[]),...hs]}}
  static fight(auto,c){G.inside=null;const e=G.enc=KeepStand.enc(c);if(auto)return autoResolve();startBattle({enemies:e.list,tournament:false,lv:1})}
  // (abandoned: the walls' defeat, no fight and no more of his slain)
  static leave(){G.inside=null;G.enc=KeepStand.enc({g:{},comps:[]});log('You abandon the '+KeepFight.name(G.keepStand.t)+' of '+G.keepStand.t.name+'.','bad','war');concludeEncounter(false,{},0,false,[])}
  // (out at him: his whole army before the gate, as a ride out of any besieged holding (stay.js), and no calling it off)
  static sally(){const {l,t}=G.keepStand;G.keepStand=null;realmOf(l.fac).provoke('sally');leaveStay('You sally out of the '+KeepFight.name(t)+' of '+t.name+' against '+l.name+'.');G.encCool=0;
    startEncounter({kind:'lord',ref:l,list:l.troops.slice(),mine:false,sally:true,sealed:KEEP_STAND.out})}
  // (its fight, or its abandoning, over: what the walls' own end does, by how they were fought: world/wallstand.js won, lost. Won, and
  // another lord before the walls yet: shut in still, against him)
  static over(e,won){const w=G.keepStand,t=e.hall,x={ref:e.ref,walls:t,auto:!!(w&&w.auto)},o=won&&w&&siegeLordsAt(t).find(o=>o!==e.ref&&!(P.fac&&P.fac===o.fac));
    G.keepStand=o?{l:o,t,auto:w.auto,day:w.day,list:[],storm:false}:null;if(won)WallStand.won(x);else WallStand.lost(x)}
  static save(){const w=G.keepStand;return w?{l:w.l.id,t:w.t.name,auto:w.auto,day:w.day,list:w.list,storm:!!w.storm}:undefined}
  static load(v){const l=v&&W.lords.find(o=>o.id===v.l),t=v&&townBy(v.t);G.keepStand=l&&t?{l,t,auto:!!v.auto,day:v.day|0,list:v.list||[],storm:!!v.storm,fresh:true}:null}
}
onAct('ks-',(a,arg)=>{const w=G.keepStand;if(!w)return false;
  if(a==='ks-leave'){KeepStand.leave();return true}
  if(!w.storm){if(a==='ks-wait'){G.mode='world';hidePanel();log('You wait in the '+KeepFight.name(w.t)+' of '+w.t.name+'.')}else if(a==='ks-sally')KeepStand.sally();return true}
  if(a==='ks-hold'){KeepStand.party();return true}
  if(a==='ks-back'){G.inside=null;KeepStand.show();return true}
  if(a==='ks-auto'){KeepStand.fight(true,Interior.pick());return true}
  const I=G.inside;if(!I||I.stand!==w.t)return false;
  if(a==='ks-go'){KeepStand.fight(false,I.k);return true}
  if(!Interior.adjust(I.k,a.slice(3),arg,INTERIOR.men))return false;
  KeepStand.party();return true});
Saves.add({key:'keepStand',order:349.5,defaults:null,save:()=>KeepStand.save(),load:v=>KeepStand.load(v)});
