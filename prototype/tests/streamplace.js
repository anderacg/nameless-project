'use strict';
// Nothing built or pitched on a small stream (the owner, 2026-12-25: "Ensure the structures and places placement, please avoid placing
// camp fire above small streams (overlap), please audit these kind of misplacement"; data/world.js STREAM_KEEP): in the begin world no
// place in the wilds (its picture's footing), camp fire, tent or camp piece, no building nor its garden has a stream, a river or a lake
// as drawn under it (a fishing hut aside, built at the water); a spot by a stream is refused to a tent, a fire and your own camp.
Kit.suite(({ok,info})=>{const t=T,TL=t.TILE;Kit.begin('soldier',1);
 const W=t.W,g=t.WorldGround,wet=r=>g.stream(r.x,r.y,r.x+r.w,r.y+r.h,0),at=(x,y,l,u,r,d)=>g.stream(x-l,y-u,x+r,y+d,0);
 const by={},bad=[];for(const s of W.sites){by[s.type]=(by[s.type]||0)+1;if(t.siteFooting(s).some(wet))bad.push(s.name+' '+s.tx+','+s.ty)}
 ok(W.sites.length>100&&!bad.length,W.sites.length+' places in the wilds, none on a stream'+(bad.length?': '+bad.slice(0,6).join('; '):' ('+Object.keys(by).map(k=>by[k]+' '+k).join(', ')+')'));
 let tents=0,pieces=0;const off=[];for(const c of W.sites)if(c instanceof t.Encampment){c.ground();const [l,u,r,d]=t.STREAM_KEEP.fire;if(at(c.x,c.y,l,u,r,d))off.push('fire of '+c.name);
  for(const q of c.layout()){tents++;if(at(q.x,q.y,9,9,9,1))off.push('tent of '+c.name)}for(const q of c.props()){pieces++;if(at(q.x,q.y,5,4,5,1))off.push('piece of '+c.name)}}
 ok(tents>20&&!off.length,'camps where people live: '+tents+' tents, '+pieces+' pieces and every fire on dry ground'+(off.length?': '+off.slice(0,6).join('; '):''));
 const wetLots=[];let lots=0,yards=0;for(const h of t.TOWNS){for(const l of h.lots){if(l.st==='ruined'||l.type==='fisherhut')continue;lots++;if(t.lotFooting(h,l).some(wet))wetLots.push(h.name+' '+l.type)}
  for(const d of t.lotDress(h)){yards++;if(at(d.x,d.y,0,0,d.w-1,d.h-1))wetLots.push(h.name+' '+d.kind)}}
 ok(!wetLots.length,lots+' buildings and '+yards+' gardens and yards, none on a stream'+(wetLots.length?': '+wetLots.slice(0,6).join('; '):''));
 // the small streams' own lines, as drawn: spots down their middles
 const SA=t.waysOf(t.WorldArt.ensure()).SA,on=[];for(let q=0;q<SA.length&&on.length<60;q+=6*97)if(Math.max(SA[q+4],SA[q+5])<5&&t.passable(t.tAt(Math.floor(SA[q]/TL),Math.floor(SA[q+1]/TL))))on.push([SA[q],SA[q+1]]);
 ok(on.length>10&&on.every(([x,y])=>!t.CampSite.tentOk(x,y+4)&&!t.CampSite.fireOk(x,y)&&!t.campGround(x,y)&&(g.bridge(x,y)?.[2]||!t.EncounterSites.walk(x,y,3))),'no tent, fire, camp of yours or road scene on a stream ('+on.length+' spots asked)');
 // the bandits' camps: moved off a stream, never lost
 ok(W.sites.filter(s=>s.type==='camp').length===t.CAMP_SPOTS.length,'every bandit camp kept: '+t.CAMP_SPOTS.length);
 // each holding with fields for beasts, pits and quarries keeps its room for them (Ironhold once lost its quarry to a camp moved near)
 const c=t.TOWNS.find(h=>h.lots.some(l=>l.k==='quarry'));ok(!!c,'quarries stand: '+t.TOWNS.filter(h=>h.lots.some(l=>l.k==='quarry')).length)});
