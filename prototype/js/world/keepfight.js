'use strict';
/* ---------- the fight inside the keep (doc/COMMANDER_DESIGN.md "The fight inside the keep"; the owner, 2026-12-30: "Go commander
   mode") ----------
   A walled holding you besiege does not fall with its walls. As you storm them (siege.js startAssault) its garrison keeps its best
   back in the keep: a share of the defenders (KEEP_FIGHT.share, most at most), not on the walls that day (reserve). The walls won,
   these, whoever of the walls' men lived and any lord inside shut themselves in (siege.js siegeWon: holders, shut): fewer than
   least of them and no lord, they yield at once and the holding is yours as before. Else the siege goes on against the keep:
   P.siege.keep = {list: their kinds, the best first, day: when they shut the door, asked: the day you last called on them}, saved
   with your siege, gone with it. Its page (siege.js showSiege) is the keep's then (show):
     Storm the keep  you and up to INTERIOR.men of your band go in, chosen as for a cave (party; battle/interior.js Interior pick,
                     row, adjust): a fight in its hall (an interior fight, kind 'keep', style 'hall': tables, a barricade, hearths)
                     against the holders and the lord himself (captives.js battleLeaders). Won: its lords beaten, the holding
                     yours to decide (showCapture). Beaten inside: your men in the court drag you out, no one's captive, and the
                     siege goes on, the holders fewer by those you slew (held). You may walk out of it freely (engage.js fleeOdds).
     Storm (auto)    the same by the dice (engage.js autoResolve).
     Call on them    once a day: the odds by the days shut in, by hunger, and by a lord who will not hear of it (odds, ask).
     Wait in camp    hunger thins them as it did the garrison (siege.js siegeHunger: t.gar is their count; day keeps the list to it).
   None is made up: the holders are the garrison's own, those slain stay slain. Only assaults you lead: an army's or a lord's
   storm takes a holding whole, as before. The numbers: KEEP_FIGHT (lv: how strong the hall makes each of them; names: what its
   keep is called, by the holding's kind). KEEP_FIGHT.on false: none of it ---------- */
const KEEP_FIGHT={on:true,share:.2,least:3,most:12,lv:2,names:{castle:'keep',fort:'keep',city:'citadel'},name:'hall',
  yield:{base:.15,day:.1,hungry:.35,lord:.5,most:.9}};
class KeepFight{
  static name(t){return KEEP_FIGHT.names[t.kind]||KEEP_FIGHT.name}
  // (the keep of t as you besiege it; null: none holds one)
  static of(t){const s=t&&mySiege(t);return s&&s.keep||null}
  // (a list of kinds the best first; and less those of out, one for one)
  static best(list){return list.slice().sort((a,b)=>(ST[b].tier||0)-(ST[a].tier||0))}
  static less(list,out){const a=list.slice();for(const k of out){const i=a.indexOf(k);if(i>=0)a.splice(i,1)}return a}
  // ---- the walls stormed
  // (those of t's defenders kept back in its keep as you storm its walls: none where you lay no siege of your own, or it has no walls)
  static reserve(t,list){const K=KEEP_FIGHT;if(!K.on||!mySiege(t)||!walled(t))return[];return this.best(list).slice(0,Math.min(K.most,Math.round(list.length*K.share)))}
  // (the walls of e.ref won: who shuts himself in, their kinds (those kept back, and the walls' men who did not fall); null: it falls)
  static holders(e,slain){const K=KEEP_FIGHT,t=e.ref;if(!K.on||e.kind!=='siege'||!mySiege(t)||!walled(t))return null;
    const list=this.best([...(e.kept||[]),...this.less(e.list||[],e.felled||slain||[])]).slice(0,K.most);
    return list.length>=((e.lords||[]).some(l=>!l.dead)?1:K.least)?list:null}
  // (they shut the door: a lord's own men are of them now; its line for the victory's page)
  static shut(e,list){const t=e.ref,ls=(e.lords||[]).filter(l=>!l.dead),n=list.length;mySiege(t).keep={list,day:G.day,asked:-1,fresh:true};t.gar=n;for(const l of ls)l.troops=[];
    return ' The walls of '+t.name+' are yours, but '+(ls.length?ls.map(l=>lordName(l)).join(' and ')+' and ':'')+n+' of its defenders have shut themselves in the '+this.name(t)+'. Storm it, call on them to yield, or starve them out.'}
  // (after that victory's page: straight to the keep's)
  static due(){return !!(P.siege&&P.siege.keep&&P.siege.keep.fresh&&townBy(P.siege.town))}
  static open(){delete P.siege.keep.fresh;openSiege(townBy(P.siege.town))}
  // (a day of the siege: hunger took of them, the worst first)
  static day(t){const k=this.of(t);if(k)k.list.length=Math.min(k.list.length,Math.max(0,t.gar))}
  // ---- its page
  static show(msg){const t=G.bes,k=this.of(t),K=KEEP_FIGHT,s=mySiege(t),nm=this.name(t),ls=lordsInside(t),n=k.list.length,asked=k.asked===G.day;delete k.fresh;
    const btn=(act,label,why,primary)=>'<button class="btn'+(primary?' primary':'')+'" type="button" data-act="'+act+'"'+(why?' disabled title="'+why+'"':'')+'>'+label+(why?', '+why:'')+'</button>';
    let btns=btn('kp-storm','Storm the '+nm,'',true)+btn('kp-auto','Storm (auto)')+btn('kp-yield','Call on them to yield',asked?'Asked today':'')+btn('kp-lift','Lift the siege');
    if(t.owner&&hostileTo(t.owner)){const q=Prisons.of(t.name).length+Prisons.quests(t).length;btns+=btn('sg-prison','The prison'+(q?' ('+q+' held)':''))}
    showPanel('<div class="top"><h2>The '+nm+' of '+t.name+'</h2><span class="muted">'+cap1(t.label)+', day '+s.days+' of the siege</span></div>'+
      '<p class="muted">The walls are yours. '+(ls.length?ls.map(l=>lordName(l)).join(' and ')+' and ':'')+n+(n===1?' defender holds':' defenders hold')+' the '+nm+', day '+(G.day-k.day+1)+'.'+
      (foodStock(t)<=0?' They are starving.':' Food inside for about '+foodDays(t)+' more days.')+'</p>'+
      '<p>Their power <strong>'+rating(k.list,K.lv)+'</strong>'+(ls.length?', and '+(ls.length>1?'their lords':'their lord')+' with them':'')+'. The stair is narrow: up to '+INTERIOR.men+' of your band go in with you, power <strong>'+rating(Interior.list(Interior.pick()))+'</strong>.</p>'+
      SupplyLines.page(s,t)+(msg?'<p class="gold">'+msg+'</p>':'')+'<div class="btns">'+btns+'</div>'+nav(null,['kp-wait',null,'Wait in camp']))}
  // (who goes in with you: as into a cave)
  static party(){const t=G.bes,k=this.of(t),max=INTERIOR.men,I=G.inside&&G.inside.keep===t?G.inside:(G.inside={keep:t,k:Interior.pick(max)}),c=I.k,n=Interior.count(c),r=partyRoster(P),row=Interior.row;
    const comps=compsInBand().map(id=>row(COMPS[id].n,'companion',c.comps.includes(id)?1:0,'kp-c',id,!c.comps.includes(id)&&n<max)).join('');
    const men=r.groups.filter(g=>g.count>0&&ST[g.type]).map(g=>{const have=c.g[g.id]||0;return row(htmlText(r.nameOf(g.id)||ST[g.type].n),ST[g.type].n+', '+g.count+' in your band'+(ST[g.type].mounted?', on foot inside':''),have,'kp-g',g.id,have<g.count&&n<max)}).join('');
    showPanel('<div class="top"><h2>Into the '+this.name(t)+' of '+t.name+'</h2><span class="muted">up to '+max+' go in with you; the rest hold the court</span></div>'+
      '<p>The door is broken in and the stair is narrow. Riders go on foot. A barricade of tables bars the hall, and they wait behind it.</p>'+
      '<div class="in-list">'+(comps+men||'<p class="muted">You go in alone.</p>')+'</div>'+
      '<p class="muted">Going in: you and '+n+' of '+max+'. Power '+Math.round(RankWorth.mine(c))+' (ranks and gear counted) vs '+rating(k.list,KEEP_FIGHT.lv)+'.</p>'+
      nav(['kp-back',null,'Back'],['kp-go',null,'Storm']));panel.classList.add('picker','inside')}
  // ---- the fight
  // (c: who goes in (Interior.pick); held: the holders as it began, for held)
  static fight(t,auto,c){const K=KEEP_FIGHT,k=this.of(t),list=k.list.slice();G.capWith=null;G.inside=null;
    G.enc={kind:'keep',ref:t,list,lv:K.lv,lords:lordsInside(t),inside:c,held:k.list.slice(),allies:[],foes:[]};
    if(auto)return autoResolve();startBattle({enemies:list,tournament:false,lv:K.lv})}
  // (won: engage.js ON_WIN keep)
  static won(e){const t=e.ref,s=mySiege(t);(e.lords||[]).forEach(l=>{if(!l.dead){defeatLord(l,true);log(lordName(l)+' is beaten in the '+this.name(t)+' of '+t.name+'.','good','war')}});
    if(s)delete s.keep;t.gar=0;G.capture=t;return ' The '+this.name(t)+' of '+t.name+' is taken. Decide its fate.'}
  // (walked out of, or beaten inside: those of them you slew, own, are gone from it)
  static held(e,own){const t=e.ref,k=this.of(t);if(!k)return;k.list=this.less(e.held||k.list,own||[]);t.gar=k.list.length}
  // (beaten inside, world/captivity.js defeat: no one's captive)
  static beaten(e){const t=e.ref;return{how:'keep',text:'Your men in the court drag you out of the '+this.name(t)+' of '+t.name+', badly hurt. The siege goes on.'}}
  // ---- called on to yield
  static odds(t){const Y=KEEP_FIGHT.yield,k=this.of(t);return Math.min(Y.most,(Y.base+Y.day*(G.day-k.day)+(foodStock(t)<=0?Y.hungry:0))*(lordsInside(t).length?Y.lord:1))}
  static ask(t){const k=this.of(t);if(k.asked===G.day)return showSiege();k.asked=G.day;const won=Dice.check(this.odds(t),'Call on them to yield');
    return Dice.after(()=>{if(!won)return showSiege('They answer from the windows: they will not yield today.');
      log('The '+this.name(t)+' of '+t.name+' yields to you.','good','war');this.won({ref:t,lords:lordsInside(t)});showCapture()})}
}
onAct('kp-',(a,arg)=>{const t=G.bes,k=KeepFight.of(t);if(G.mode!=='besiege'||!k)return false;
  if(a==='kp-wait'){G.inside=null;G.mode='world';hidePanel();return true}
  if(a==='kp-lift'){P.siege=null;G.inside=null;log('You lift the siege of '+t.name+'.',undefined,'war');G.mode='world';hidePanel();return true}
  if(a==='kp-storm'){KeepFight.party();return true}
  if(a==='kp-back'){G.inside=null;showSiege();return true}
  if(a==='kp-auto'){KeepFight.fight(t,true,Interior.pick());return true}
  if(a==='kp-yield'){KeepFight.ask(t);return true}
  const I=G.inside;if(!I||I.keep!==t)return false;
  if(a==='kp-go'){KeepFight.fight(t,false,I.k);return true}
  if(!Interior.adjust(I.k,a.slice(3),arg,INTERIOR.men))return false;
  KeepFight.party();return true});
