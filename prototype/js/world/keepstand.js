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
   it, or no keep (no walls): it falls with its walls, as before. G.keepStand = {l, t, auto: the walls' fight was the dice's, kept:
   the garrison's men, list: his stormers, fresh: its page not yet shown}; not saved: a game loaded there finds him still at the
   walls. He starves no keep of yours out: he storms it the same day. KEEP_STAND.on false: none of it ---------- */
const KEEP_STAND={on:true,sealed:'the keep is surrounded',least:3,most:10,odds:1.25,storm:[6,22],mood:-5};
class KeepStand{
  // (the walls of e.walls lost in a fight you fought on them: its keep takes you in; false: it falls with them)
  static takes(e){const K=KEEP_STAND,t=e&&e.walls,l=e&&e.ref;if(!K.on||!INTERIOR.on||!t||e.kind!=='lord'||!walled(t)||!P.stay||P.stay.town!==t.name||l.dead||l.state!=='siege'||l.tgt!==t.name)return false;
    return 1+Interior.count(Interior.pick())+KeepStand.kept(t).length>=K.least}
  // (the garrison's men who shut themselves in with you: its best still standing)
  static kept(t){return KeepFight.best(garList(t)).slice(0,KEEP_STAND.most)}
  // (those he sends up the stair: his best, odds for each of the n who hold it)
  static stormers(l,n){const [a,b]=KEEP_STAND.storm;return KeepFight.best(l.troops).slice(0,clamp(Math.round(n*KEEP_STAND.odds),a,b))}
  // (you fall back: you in the keep, not where the fight left you on its walls; its lines for the fight's page)
  static back(e){const l=e.ref,t=e.walls,kept=KeepStand.kept(t),n=1+Interior.count(Interior.pick())+kept.length;
    G.keepStand={l,t,auto:!!e.auto,kept,list:KeepStand.stormers(l,n),fresh:true};P.x=t.x;P.y=t.y;P.tx=null;
    log('The walls of '+t.name+' are lost. You fall back to its '+KeepFight.name(t)+'.','bad','war');
    return '<h2>The walls are lost</h2><p>'+lordName(l)+' has the walls of '+t.name+'. You fall back to its '+KeepFight.name(t)+' with what is left of your band'+
      (kept.length?', and '+kept.length+' of its garrison shut '+(kept.length>1?'themselves':'himself')+' in with you':'')+'. '+cap1(pr(l).he)+' comes for the hall.</p>'}
  // (after that page: straight to the keep's)
  static due(){return !!(G.keepStand&&G.keepStand.fresh)}
  static open(){delete G.keepStand.fresh;KeepStand.show()}
  // ---- its page
  static show(){const w=G.keepStand,{l,t}=w,nm=KeepFight.name(t),f=FACS[l.fac],n=w.list.length,g=w.kept.length;G.mode='dialog';P.tx=null;
    showPanel('<div class="top"><h2>The '+nm+' of '+t.name+'</h2><span class="muted">The walls are lost</span></div>'+
      '<p>'+lordName(l)+' of the <span style="color:'+f.col+'">'+f.n+'</span> holds the walls and the court with '+l.troops.length+' soldiers. The stair is narrow: '+pr(l).he+' leads '+pr(l).his+' best '+n+' up it, power <strong>'+rating(w.list)+'</strong>.</p>'+
      '<p>Up to '+INTERIOR.men+' of your band hold the hall with you, power <strong>'+rating(Interior.list(Interior.pick()))+'</strong>'+(g?', and '+g+' of the garrison, power <strong>'+rating(w.kept)+'</strong>':'')+'.</p>'+
      '<div class="btns">'+dlgBtn('ks-hold',null,'Hold the hall','',true)+dlgBtn('ks-auto',null,'Hold (auto)')+'</div>'+
      '<p class="muted" style="font-size:13px">You stand behind a barricade of tables and they come in by the door; there is no way out. Throw them back, and the siege is broken. Lose, or abandon the '+nm+', and '+t.name+' falls: you are taken, or get away in the rout.</p>'+
      nav(null,['ks-leave',null,'Abandon the '+nm,null,true]))}
  // (who holds it with you: as into a cave)
  static party(){const w=G.keepStand,t=w.t,max=INTERIOR.men,I=G.inside&&G.inside.stand===t?G.inside:(G.inside={stand:t,k:Interior.pick(max)}),c=I.k,n=Interior.count(c),r=partyRoster(P),row=Interior.row;
    const comps=compsInBand().map(id=>row(COMPS[id].n,'companion',c.comps.includes(id)?1:0,'ks-c',id,!c.comps.includes(id)&&n<max)).join('');
    const men=r.groups.filter(g=>g.count>0&&ST[g.type]).map(g=>{const have=c.g[g.id]||0;return row(htmlText(r.nameOf(g.id)||ST[g.type].n),ST[g.type].n+', '+g.count+' in your band'+(ST[g.type].mounted?', on foot inside':''),have,'ks-g',g.id,have<g.count&&n<max)}).join('');
    showPanel('<div class="top"><h2>Hold the '+KeepFight.name(t)+' of '+t.name+'</h2><span class="muted">up to '+max+' stand with you; the hall has room for no more</span></div>'+
      '<p>The door will not hold long. A barricade of tables bars the hall but for its gap: stand behind it. Riders fight on foot.</p>'+
      '<div class="in-list">'+(comps+men||'<p class="muted">None of your band is left to stand with you.</p>')+'</div>'+
      '<p class="muted">Holding it: you and '+n+' of '+max+(w.kept.length?', and '+w.kept.length+' of the garrison':'')+'. Power '+rating(Interior.list(c).concat(w.kept))+' vs '+rating(w.list)+'.</p>'+
      nav(['ks-back',null,'Back'],['ks-go',null,'Hold the hall']));panel.classList.add('picker','inside')}
  // ---- the fight
  // (the encounter: his, as on the walls, in its hall (hall); c: who stands with you (Interior.pick); the kept men a part of its garrison, its fallen its own)
  static enc(c){const {l,t,list,kept}=G.keepStand;
    return{kind:'lord',ref:l,list:list.slice(),mine:false,hall:t,inside:c,btype:false,sealed:KEEP_STAND.sealed,foes:[],
      allies:kept.length?[{kind:'garrison',src:t,name:'the garrison of '+t.name,fac:t.owner,troops:kept.slice(),part:kept.length}]:[]}}
  static fight(auto,c){G.inside=null;const e=G.enc=KeepStand.enc(c);if(auto)return autoResolve();startBattle({enemies:e.list,tournament:false,lv:1})}
  // (abandoned: the walls' defeat, no fight and no more of his slain)
  static leave(){G.inside=null;G.enc=KeepStand.enc({g:{},comps:[]});log('You abandon the '+KeepFight.name(G.keepStand.t)+' of '+G.keepStand.t.name+'.','bad','war');concludeEncounter(false,{},0,false,[])}
  // (its fight, or its abandoning, over: what the walls' own end does, by how they were fought: world/wallstand.js won, lost)
  static over(e,won){const w=G.keepStand,x={ref:e.ref,walls:e.hall,auto:!!(w&&w.auto)};G.keepStand=null;if(won)WallStand.won(x);else WallStand.lost(x)}
}
onAct('ks-',(a,arg)=>{const w=G.keepStand;if(!w)return false;
  if(a==='ks-leave'){KeepStand.leave();return true}
  if(a==='ks-hold'){KeepStand.party();return true}
  if(a==='ks-back'){G.inside=null;KeepStand.show();return true}
  if(a==='ks-auto'){KeepStand.fight(true,Interior.pick());return true}
  const I=G.inside;if(!I||I.stand!==w.t)return false;
  if(a==='ks-go'){KeepStand.fight(false,I.k);return true}
  if(!Interior.adjust(I.k,a.slice(3),arg,INTERIOR.men))return false;
  KeepStand.party();return true});
