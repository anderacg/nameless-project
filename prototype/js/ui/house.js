'use strict';
/* ---------- a house's page (world/houses.js House; the frame of PAGE_SCREEN: its header, its banner (the house on its ground),
   what it is, its actions, its bottom bar): its kind, its households and people, its state, its holding's homes; your quests
   that lead to it, and a delivery's Deliver; Back to map (no Visit: its holding is a place of its own on the map, the owner,
   2026-11-04) ---------- */
function houseMeet(o){if(!o?.holding)return;G.house=o;G.mode='dialog';P.tx=null;G.chase=null;showHouse()}
function showHouse(){const o=G.house,t=o.holding,l=o.lot,s=lotSprite(t,l),qs=o.quests(),name=qs.find(q=>q.to.label)?.to.label;
  // (a delivery to this house: handed over here, at its door: story/steps.js DeliverQuest byHand)
  const give=qs.map(q=>Quest.as(q)).filter(q=>q.byHand).map(q=>({act:'house-give',arg:q.id,icon:'sack',label:'Deliver '+q.what(),facts:[q.title],why:q.ready()?'':'You carry '+q.progress()}));
  if(o.barracks&&!foeAt(t))give.unshift({act:'house-recruit',icon:'barracks',label:'Visit barracks',facts:['Hire and train troops']});
  if(o.stable&&!foeAt(t))give.unshift({act:'house-stable',icon:'shoe',label:'Visit stable',facts:['Buy mounts and horses for riders']});
  const ps=[[s,l.x*TILE,l.y*TILE]],B=PAGE_BANNER,cy=(l.y+l.n/2)*TILE-B.h/2+B.foot;// (as the map draws it: structures.js holdingEnts; the house in the middle)
  const state=l.st==='built'?'':l.st==='ruined'?'<p class="bad">Burnt out: no one lives here now.</p>':'<p class="muted">Still being built.</p>';
  const homes=Layout.of(t).housing(),pop=Math.round(t.pop||0);
  PAGE_SCREEN.show({ico:o.barracks?'barracks':o.stable?'shoe':'house',title:name?cap1(name):o.kindN(),sub:(name?o.kindN()+', a':'A')+' house of '+t.name+(t.owner&&FACS[t.owner]?', '+FACS[t.owner].n:''),
    banner:{key:'house:'+t.name+':'+l.id+':'+l.st,x:o.x,y:cy,ps,alt:o.kindN()+' in '+t.name},
    body:state+pageFacts([l.st==='built'?o.households()+' household'+(o.households()>1?'s':'')+', about '+o.people()+' people':'',t.name+': '+pop+' people, homes for '+homes])+
      // (who lives here: its townsfolk you may meet about the holding (world/townfolk.js), each where he is now)
      (()=>{const R=l.st==='built'?TownFolk.residents(t,l):[];return R.length?'<div class="lab">Living here</div>'+R.map(p=>'<p>'+htmlText(p.name)+'<small class="muted">, '+htmlText(p.role)+', '+htmlText(p.where())+'</small></p>').join(''):''})()+
      (qs.length?'<div class="lab">Your quests here</div>'+qs.map(q=>'<p class="gold">'+htmlText(q.title)+'<small class="muted">, '+htmlText(q.todo?q.todo():'')+'</small></p>').join(''):''),
    acts:give,close:['house-close',null,'Back to map']},'house:'+l.id)}
onAct('house-',(a,arg)=>{const house=G.house;G.house=null;hidePanel();G.mode='world';
  if(a==='house-recruit'&&house?.barracks)return approachHolding(house.holding,'recruit');
  if(a==='house-stable'&&house?.stable)return approachHolding(house.holding,'stable');
  if(a==='house-give'){const q=P.quests.find(x=>x.id===+arg),Q=q&&Quest.as(q);if(Q&&Q.byHand&&Q.ready())Q.reached()}});
