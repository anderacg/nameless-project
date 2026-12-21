'use strict';
// The holding's men ride out, the bands keep off (the owner, 2026-12-21: "guards, lords in town should rush and fight bandits near
// holdings. otherwise please make bandit not near the holding too much, especially a well guarded with walls. Outpost sohuld be for
// way from holding a bit and should not spawn in water"; world/defence.js LandDefence sally, lodged; world/brains.js BandBrain
// keepOff; world/outposts.js Outposts ringed; data/factions.js SALLY, data/outlaws.js BAND_KEEP, data/outposts.js OUTPOST_PLACE):
// a band near a holding's homes that its watch cannot beat brings a sortie of its garrison out, the fewest men who beat it, home
// again after; a lord lodged there rides out first; none against a band too strong for all it can spare; a band wandering by a
// holding turns away, further from a walled one, and rides down no caravan there; no outpost by a walled holding's ring or in its moat.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m);
try{
 const t=T,G=t.G,P=t.P,W=t.W,S=t.SALLY,K=t.BAND_KEEP;try{localStorage.clear()}catch(e){}
 t.act('begin','soldier');G.quietEvents=true;G.encCool=1e9;
 t.WORLD_LOD.on=false;
 const clear=()=>{G.mode='world';G.modal=false;t.hidePanel();t.bandits.length=0;W.monsters=[];W.fights=[];W.patrols=[];W.caravans=[];
   W.lords.forEach(l=>{l.x=-9000;l.y=-9000;l.inside=null;l.fight=null;l.defend=null;l.aid=null;l.defT=0});P.x=-9999;P.y=-9999;P.tx=null;t.LandDefence.grid=null};
 const band=(x,y,list)=>{const b=t.asParty({x,y,n:list.length,kind:'bandits',list,t:9,a:0,idle:true,cool:0});t.bandits.push(b);return b};
 const look=()=>{t.LandDefence.check=0;t.LandDefence.look(.05)};
 // (a walled holding with a watch, and open ground on its land d px from its homes)
 const h=t.TOWNS.find(q=>q.owner&&t.wallOf(q)>0&&q.T.patrol.size>0&&!t.besieged(q)),spot=d=>{for(let a=0;a<64;a++){const x=h.x+Math.cos(a/64*6.283)*d,y=h.y+Math.sin(a/64*6.283)*d;
   if(t.passable(t.terrAt(x,y))&&t.landHold(x,y)===h&&Math.abs(t.LandDefence.homeDist(h,x,y)-d)<20)return{x,y}}return null};
 const at=spot(60);ok(!!h&&!!at,'the stage: '+(h&&h.name)+', walled, open ground 60 px from its homes');
 if(h&&at){const gar0=h.gar=60;
  // ---- the garrison sallies: the fewest it needs, out of the gate, set on the band
  {clear();h.gar=gar0;const b=band(at.x,at.y,Array(14).fill('militia'));look();const q=W.patrols.find(p=>p.sally&&p.home===h.name);
   ok(!!q&&q.hunt===b.uid&&h.gar===gar0-q.troops.length&&t.LandDefence.canBeat(t.rating(q.troops),b),'a band of 14 by '+h.name+' its watch cannot beat: its garrison sallies out against it ('+(q?q.troops.length:0)+' of '+gar0+' men)');
   ok(!!q&&q.troops.length<=Math.floor(gar0*S.share)&&(q.troops.length<=S.min||!t.LandDefence.canBeat(t.rating(t.garList({...h,gar:q.troops.length-S.step})),b)),'the fewest that beat it, no more than '+S.share+' of the garrison');
   look();ok(W.patrols.filter(p=>p.sally).length===1,'one sortie at a time');
   if(q){let i=0;for(;i<6000&&!q.gone;i++){t.movePatrols(.05);t.updateFights(.05)}
    ok(!t.bandits.includes(b)&&q.gone&&h.gar>gar0-q.sent&&h.gar<=gar0,'it beats the band and comes home, its men back in the garrison ('+i+' steps; '+h.gar+' of '+gar0+')')}}
  // ---- a lord lodged there rides out first, on no war business
  {clear();h.gar=gar0;const l=W.lords.find(q=>!q.dead&&q.fac===h.owner);
   if(l){Object.assign(l,{troops:Array(20).fill('hum_knight'),x:h.x,y:h.y,inside:h.name,state:'visit',cool:0});const b=band(at.x,at.y,Array(14).fill('militia'));look();
    ok(l.defend===b.uid&&!W.patrols.some(p=>p.sally),l.name+', lodged in '+h.name+', rides out at the band himself; no sortie')}
   else info('no lord of '+h.owner)}
  // ---- none against a band too strong for all it can spare; none with SALLY off
  {clear();h.gar=gar0;band(at.x,at.y,Array(60).fill('hum_knight'));look();ok(!W.patrols.some(p=>p.sally),'a band of 60 knights: none sallies; it holds its walls')}
  {clear();h.gar=gar0;band(at.x,at.y,Array(14).fill('militia'));S.on=false;try{look();ok(!W.patrols.some(p=>p.sally),'SALLY off: none, as before')}finally{S.on=true}}
  // ---- a band keeps off: further from a walled holding than from an open one
  {clear();const v=t.TOWNS.find(q=>q.owner&&!t.wallOf(q)&&!t.ruined(q)),r=d=>K.r+K.wall*d;
   ok(t.BandBrain.keepOff(at.x,at.y)===h&&r(t.wallOf(h))>K.r,'within '+r(t.wallOf(h))+' px of '+h.name+'\'s homes (walls '+t.wallOf(h)+'): a band keeps off it');
   if(v){let p=null;for(let a=0;a<32&&!p;a++){const x=v.x+Math.cos(a/32*6.283)*(K.r+20),y=v.y+Math.sin(a/32*6.283)*(K.r+20);if(t.LandDefence.homeDist(v,x,y)>K.r+5&&t.LandDefence.homeDist(v,x,y)<K.r+K.wall&&t.Spatial.nearestHolding(x,y)===v)p={x,y}}
    if(p)ok(!t.BandBrain.keepOff(p.x,p.y),'past '+K.r+' px of '+v.name+' (no walls) it may go')}
   const b=band(at.x,at.y,['militia','militia','militia']);b.t=0;b.idle=true;b.a=0;const far=()=>Math.hypot(b.x-h.x,b.y-h.y),d0=far();for(let i=0;i<40;i++){b.t=Math.min(b.t,.04);t.BRAINS.band.think(b,.05,false)}
   ok(far()>d0+10,'one wandering there walks away from it ('+Math.round(d0)+' → '+Math.round(far())+' px from its middle)')}
  // ---- nor rides a caravan down there
  {clear();const f=h.owner,b=band(at.x+30,at.y,Array(10).fill('hum_knight')),c=t.asParty({x:at.x,y:at.y,cv:true,fac:f,troops:['militia'],guards:1,from:h.name,to:h.name,goods:{grain:1},dir:1,cool:0});W.caravans.push(c);
   ok(!t.BRAINS.band.hunt(b,1),'a caravan by '+h.name+'\'s homes: the band leaves it be');
   K.on=false;try{ok(t.BRAINS.band.hunt(b,1),'BAND_KEEP off: it rides it down, as before')}finally{K.on=true}}
 }
 // ---- no outpost by a walled holding's ring or in its moat
 {const L=t.W.sites.filter(s=>s instanceof t.Outpost);t.Outposts.rings=null;
  const bad=L.filter(s=>t.Outposts.ringed(s.tx,s.ty));t.Outposts.rings=null;
  ok(L.length>5&&!bad.length,L.length+' outposts, none with a tile within '+t.OUTPOST_PLACE.ring+' tiles of a walled ring nor in a moat'+(bad.length?' ('+bad.map(s=>s.name).join(', ')+')':''));
  const far=L.every(s=>t.TOWNS.every(q=>Math.hypot(q.tx-s.tx,q.ty-s.ty)>=t.OUTPOST_PLACE.town-t.OUTPOST_PLACE.wide));ok(far,'each well off every holding')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
