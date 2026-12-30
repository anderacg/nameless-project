'use strict';
/* ---------- leaders in battle, and what becomes of them. A lord or a bandit chieftain fights at the head of his men as you do:
   one fighter, far tougher than his soldiers, the more so the higher his level. Beat his army and he is yours: a lord to ransom
   to his realm or to let go, a chieftain to hand over for the bounty on his head or to let go. Either way he is back in time,
   with a new army or band. Broken by anyone else, he gets away and rebuilds. Your companions are never killed: knocked down,
   they are wounded for a few days. Lose a battle, and your captives slip away. ---------- */
// P.captives: [{k:'lord', id, name, fac, lv} | {k:'chief', ld}]; W.exiles: [{ld, back}] chieftains rebuilding a band
// (a leader's numbers: his own, as every character's: Character.base, characters.js)
const captives=()=>P.captives=P.captives||[];
const lordUnit=l=>{const rs=facRaces(l.fac),r=RACES[rs[0]]||RACES.human;return r.horse||r.melee};
// the leaders fighting in this encounter, each with the side it fights on (team 1: against you)
function battleLeaders(e){
  const a=[],lord=(l,team,force)=>{if(l&&W.lords.includes(l)&&!l.dead)a.push({type:lordUnit(l),team,lv:lordStats(l).lv,name:l.name,ref:l,force})};
  if(e.kind==='lord')lord(e.ref,1);
  if(e.kind==='keep')(e.lords||[]).forEach(l=>lord(l,1));// (the lords who hold a keep's hall: world/keepfight.js)
  if((e.kind==='party'||e.kind==='camp')&&e.ref&&e.ref.ld)a.push({type:'chief',team:1,lv:e.ref.ld.lv,name:e.ref.ld.name,ref:e.ref.ld});
  const reinforcement=(l,team)=>{lord(l,team);if(l.kind==='household')lord(l.src,team,l);/* (a lord in the hall with his few, force: whose group he leads, world/keepstand.js) */if(l.kind==='cparty'&&l.src&&P.comps[l.src.cid])a.push({type:l.src.cid,comp:l.src.cid,team,lv:compInit(l.src.cid).lv,name:COMPS[l.src.cid].n,ref:l})};
  (e.allies||[]).forEach(l=>reinforcement(l,0));(e.foes||[]).forEach(l=>reinforcement(l,1));
  return a;
}
// The main enemy's preview uses the same leader list as battle setup. A chief already in its troop list is reused there.
function encounterMainFighters(e){const leaders=battleLeaders({...e,allies:[],foes:[]});return e.list.length+leaders.filter(l=>!(l.type==='chief'&&e.list.includes('chief'))).length}
// his fighter: his kind's soldier, made a leader by his level

/* taken, freed, escaped */
function captureLord(l){
  captives().push({k:'lord',id:l.id,name:l.name,fac:l.fac,lv:lordStats(l).lv});l.shame=(l.shame||0)+1;// (taken often enough, he is disgraced: recruitWhy)
  l.inside=null;l.dead=true;l.held=true;l.troops=[];l.back=1e9;l.state='rest';// (back when ransomed or let go)
}
function captureChief(ld){if(ld)captives().push({k:'chief',ld})}
// the valuables a won fight brings (doc/ITEMS_DESIGN.md §4b; world/sites.js valuablesFound): a beaten lord's purse, a chieftain's
// (asked before he is taken: resolution.js), a bandit camp's plunder
function spoilsWon(e){
  if(!e)return '';
  return (e.kind==='lord'?valuablesFound('lord',e.ref):'')+((e.kind==='party'||e.kind==='camp')&&e.ref&&e.ref.ld?valuablesFound('chief',e.ref.ld):'')+(e.kind==='camp'?valuablesFound('camp'):'');
}
// a chieftain who got away: back with a new band in a few days
function chiefEscapes(ld,days){if(!ld)return;W.exiles.push({ld,back:G.day+(days||rint(4,8))})}
// a captive let go (or slipped away): a lord rides home to raise a new army, a chieftain to gather a new band
function freeCaptive(c,days){
  if(c.k==='lord'){const l=W.lords.find(x=>x.id===c.id);if(l){l.held=false;l.back=G.day+(days||5)}}
  else chiefEscapes(c.ld,days);
}
const lordRansom=c=>80+30*c.lv;
// (a quick deal where you hold him: a share of it, PRISON.field; locked in a prison of yours, his realm offers the whole)
const fieldRansom=c=>Math.round(lordRansom(c)*PRISON.field/5)*5;
// once a day: chieftains who got away come back with a new band
function chiefDay(){
  const ex=W.exiles;for(const x of ex.filter(x=>G.day>=x.back)){spawnBandit(false,x.ld);x.done=true}
  W.exiles=ex.filter(x=>!x.done);
}
// your band is routed: the captives slip away in the chaos
function captivesEscape(){const cs=captives();if(!cs.length)return;cs.forEach(c=>freeCaptive(c,3));P.captives=[];log('Your captives slip away in the chaos.','bad')}

/* the other way round: one of yours carried off when your band is routed (a story's passenger: world/escort.js Escort.lost; the
   owner, 2026-10-23), and who holds him, as a record his story keeps (story/wounded.js; his rescue: story/steps.js HeldQuest):
   {k: 'band', cap, kind, chief} the band that beat you carries him (its carry: [{cap, n}], saved with it; one of the road's put
   on the map, roving); {k: 'lair', site, sseed, lair, kind} the hideout or camp you stormed keeps him; {k: 'holding', town, fac} a
   realm's men (a lord, the watch, a caravan's guards, a holding's militia) take him to their realm's holding nearest (their
   own); {k: 'none'} beasts and the like take no captives. cap: his mark (the quest he rode in), n: his name */
function carryOff(e,cap,n){
  const r=e&&e.ref;
  if(!r)return {k:'none'};
  if(e.kind==='party'&&r instanceof BandParty){
    if(!bandits.includes(r)&&!W.sites.some(s=>(s.bands||[]).includes(r))){Object.assign(r,{t:0,a:0,idle:false,cool:Math.max(r.cool||0,8)});bandits.push(r)}
    (r.carry=r.carry||[]).push({cap,n});
    return {k:'band',cap,kind:r.kind||'bandits',chief:r.ld?r.ld.name:''};
  }
  if(e.kind==='camp'&&r instanceof Lair)return {k:'lair',site:r.i,sseed:r.seed,lair:r.name,kind:r.bandKind};
  const own=e.kind==='siege'||e.kind==='raid'?r:e.kind==='patrol'?townBy(r.home):e.kind==='estate'||e.kind==='villagers'?townBy(r.town):null;
  const fac=own&&own.owner||r.fac||((e.foes||[]).find(o=>o&&o.fac)||{}).fac,t=own&&!own.gone?own:FACS[fac]&&fac!=='player'?Spatial.nearest(fiefsOf(fac),r.x!=null?r.x:P.x,r.y!=null?r.y:P.y):null;
  return t?{k:'holding',town:t.name,fac:t.owner}:{k:'none'};
}
// (does b carry the captive cap; the band that does, roving or sheltering in a camp, or null; letting him go)
const carries=(b,cap)=>!!b&&!!b.carry&&b.carry.some(c=>c.cap===cap);
const bandCarrying=cap=>bandits.concat(...W.sites.map(s=>s.bands||[])).find(b=>carries(b,cap))||null;
function uncarry(b,cap){if(!b||!b.carry)return;b.carry=b.carry.filter(c=>c.cap!==cap);if(!b.carry.length)delete b.carry}

/* recruiting: a captive may join your band as a companion, a character as he was (his level, his skill tree as he grew it,
   his skills and gear), yours to grow from then on. A bandit chieftain right away, if your honor allows (an outlaw in your
   band costs RECRUIT.honor with every realm, and a realm you serve will not stand for it if it takes your honor with it below
   0). A lord only when his realm has fallen, or once he is disgraced: taken by you RECRUIT.shame times. */
const RECRUIT={honor:5,shame:3};
// '' if this captive may join you, else why not
function recruitWhy(c){
  if(partySize()>=partyCap())return 'No room in your band';
  if(c.k==='chief')return P.fac&&honorWith(P.fac)-RECRUIT.honor<0?'The '+FACS[P.fac].n+' will not stand for an outlaw in your band (your honor with them: '+honorWith(P.fac)+')':'';
  const l=W.lords.find(x=>x.id===c.id),fallen=!!W.dead[c.fac]||!fiefsOf(c.fac).length,shame=l&&l.shame||0;
  return !l?'Gone':fallen||shame>=RECRUIT.shame?'':'Sworn to the '+FACS[c.fac].n+': only when '+pr(l).his+' realm falls, or once '+pr(l).he+' is disgraced (taken '+RECRUIT.shame+' times; '+shame+' so far)'}
// a recruit's companion entry and its kind (made again on loading: P.recruits keeps them)
function registerRecruit(id,r){
  COMPS[id]={n:r.n,short:r.n.split(' ')[0],look:r.kind,recruit:r.from,
    d:r.from==='chief'?'Once a bandit chief; now '+pr(r.n).he+' rides with you.':'Once a '+lordWord(r.n)+' of the '+(FACS[r.fac]?FACS[r.fac].n:'old realms')+'; now '+pr(r.n).he+' rides with you.',
    react:r.from==='chief'?{win:1,ransom:1,cruel:1,mercy:-1,flee:-1}:{win:1,mercy:1,release:1,cruel:-2,flee:-1}};
  ST[id]={...ST[r.kind],n:r.n,look:typeof PEOPLE_LOOK!=='undefined'&&PEOPLE_LOOK[r.kind]?r.kind:ST[r.kind].look||r.kind}}
function registerRecruits(){for(const id in P.recruits||{})registerRecruit(id,P.recruits[id])}
function recruitCaptive(i){
  const cs=captives(),c=cs[i];if(!c||recruitWhy(c))return false;
  const src=c.k==='chief'?c.ld:W.lords.find(x=>x.id===c.id),C=charOf(src);charKit(C);// (grown as he grew, by his class)
  const id='rc_'+(P.recN=(P.recN||0)+1),r=(P.recruits=P.recruits||{})[id]={n:c.k==='chief'?c.ld.name:c.name,kind:C.key,from:c.k,fac:c.k==='lord'?c.fac:null};
  registerRecruit(id,r);
  const sk={};for(const k in COMP_SK)sk[k]={lv:0,xp:0};for(const k in src.sk||{})sk[k]={...src.sk[k]};
  P.comps[id]={ap:c.k==='chief'?-1:1,role:'',lv:C.lv,xp:0,sk,gear:{...src.gear},perks:[],perkPend:0,party:null,hurt:0,tree:src.tree.slice(),slots:src.slots.slice(),own:{...(src.own||{})},kit:2,grow:c.k==='chief'?'chieftain':'lord'};
  cs.splice(i,1);
  // (a lord who rides with you: gone from his house, the next of it to take up his place: world/lineage.js Houses.away)
  if(c.k==='lord'){const l=W.lords.find(x=>x.id===c.id);Houses.away(l,'left the house to ride with you');Object.assign(l,{gone:true,held:false,recruited:true,dead:true,back:1e9})}
  else for(const f of FIDS)if(!W.dead[f])addHonor(f,-RECRUIT.honor,true);
  log(r.n+' joins your band as a companion'+(c.k==='chief'?' (the realms think less of you for it)':'')+'.','gold');return true}

/* the Army window's Passengers: your captives, and what to do with them */
function captivesHtml(){
  const cs=captives(),b=(act,i,label,why)=>'<button class="btn sm" type="button" data-act="'+act+'" data-arg="'+i+'"'+(why?' disabled title="'+why+'"':'')+'>'+label+'</button>';
  return '<div class="lab" style="margin-top:6px">Captives ('+cs.length+')</div>'+(cs.length?cs.map((c,i)=>c.k==='lord'
    ?'<div class="row"><div class="info"><strong>'+c.name+' <span class="muted">Lv '+c.lv+'</span></strong><small>'+cap1(lordWord(c))+' of the '+FACS[c.fac].n+'. Ransomed or let go, '+pr(c).he+' rides home to raise a new army. Ransomed now, '+pr(c).his+' realm\'s envoy pays '+fieldRansom(c)+'g; locked in a prison of yours, they offer the whole '+lordRansom(c)+'g in days.</small></div><div class="acts">'+
      b('ct-ransom',i,'Ransom now, '+fieldRansom(c)+'g',fiefsOf(c.fac).length?'':pr(c).His+' realm has fallen: no one will pay')+b('ct-recruit',i,'Recruit',recruitWhy(c))+b('ct-free',i,'Let go')+'</div></div>'
    :'<div class="row"><div class="info"><strong>'+c.ld.name+' <span class="muted">Lv '+c.ld.lv+'</span></strong><small>Bandit chief. Handed over, '+pr(c.ld).he+' hangs; let go, '+pr(c.ld).he+' gathers a new band; or '+pr(c.ld).he+' may join you.</small></div><div class="acts">'+
      b('ct-hand',i,'Hand over '+bountyOf(c.ld)+'g')+b('ct-recruit',i,'Recruit',recruitWhy(c))+b('ct-free',i,'Let go')+'</div></div>').join(''):'<p class="muted">None. Beat a lord or a bandit chief in battle to take one captive.</p>');
}
function captiveAct(a,arg){
  const cs=captives(),c=cs[+arg];if(!c)return;
  // (ransomed where you hold him: his realm's envoy pays a share of it at once (PRISON.field), if their treasury holds it)
  if(a==='ct-ransom'&&c.k==='lord'&&fiefsOf(c.fac).length){const g=fieldRansom(c);if(!payRealm(c.fac,g)){log('The '+FACS[c.fac].n+' cannot raise '+g+' gold now.','bad','war');updateHUD(true);if(G.mode==='char')renderChar();return}P.gold+=g;addHonor(c.fac,-3,true);
    const l=W.lords.find(x=>x.id===c.id);if(l)changeRel(l,RELATION.ransom,'you held them for ransom');freeCaptive(c);cs.splice(+arg,1);log('The '+FACS[c.fac].n+' pays '+g+' gold for '+c.name+'.','gold')}
  else if(a==='ct-hand'&&c.k==='chief'){const g=bountyOf(c.ld);P.gold+=g;P.renown+=2;repNear(P.x,P.y,4);cs.splice(+arg,1);log('You hand '+c.ld.name+' over to justice: '+g+' gold.','gold')}
  else if(a==='ct-recruit')recruitCaptive(+arg);
  else if(a==='ct-free'){if(c.k==='lord'){addHonor(c.fac,8,true);const l=W.lords.find(x=>x.id===c.id);if(l)changeRel(l,RELATION.letGo,'you let them go')}else repNear(P.x,P.y,-3);
    freeCaptive(c);cs.splice(+arg,1);mood('release');log('You let '+(c.k==='lord'?c.name:c.ld.name)+' go.')}
  updateHUD(true);if(G.mode==='char')renderChar();
}
onAct('ct-',captiveAct);
// its work in the world's day and frame (core/systems.js)
Systems.add({name:'chieftains',order:{day:170},day:chiefDay});
