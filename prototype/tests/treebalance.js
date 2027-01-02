'use strict';
// The skill trees' balance (data/tree.js PROF_TREE, TREE_COST, TREE_GATE, PATH_RUN, PATH_FADE; core/talents.js; doc/PROFICIENCY_DESIGN.md
// §11c; the owner, 2026-12-01: "Redesign the skill tree to make more progression and more upgrade choices for all paths, rebalance
// bonus points for each node, nerf them a bit since we will add more nodes, I want to make active skills or passive ones to get harder,
// the bonus points to attributes and certain stats to be more filler for progression"; and "There should be no permanent lock node,
// just you'll take more time to complete each branch"): more tiers and nodes in every tree, every active with two upgrades or more,
// actives and keystones dearer and deeper than the filler, the filler lighter further out, no node locking another, the budget of four
// builds at levels 10, 20 and 30 against the trees before, AI characters' builds sound, an older save's tree made sound as it loads.
Kit.suite(({ok,info})=>{
 const t=T,TR=t.TREE,PT=t.PROF_TREE,C=t.TREE_COST;
 Kit.begin('soldier');
 // (the trees before 2026-12-01: tiers each, and their nodes: two a tier, a run of 2 between tiers, 2 past the last)
 const OLD_TIERS={oneh:5,twoh:5,block:4,archery:5,spell:5,fist:5,athl:4,lead:5,tact:4,med:4,eng:4,pers:4,scout:4,ride:4,wood:4,hunt:4,surv:4,trade:4,stew:4,smith:0,thief:0};// (smith, thief: new, 2027-01-02)
 const nodesOf=k=>Object.keys(TR).filter(id=>TR[id].prof===k&&!TR[id].art),profs=Object.keys(PT);
 ok(profs.every(k=>PT[k].length>OLD_TIERS[k]&&nodesOf(k).length>4*OLD_TIERS[k]),'every tree deeper and fuller than before: '+profs.map(k=>k+' '+OLD_TIERS[k]+'→'+PT[k].length+' tiers, '+4*OLD_TIERS[k]+'→'+nodesOf(k).length+' nodes').join('; '));
 // every active: unlocked on its tree's third tier or deeper, with two upgrades or more after it in the same tree (wider, harder, sooner…)
 const H=t.HSKILLS,acts=Object.keys(H).filter(id=>!H[id].wpn),ups=id=>Object.keys(TR).filter(n=>TR[n].t==='u'&&Object.keys(TR[n].m).some(q=>q!==id&&q.startsWith(id)&&/^(R|Dmg|Cd|Cost|Stun|Dur)$/.test(q.slice(id.length))));
 ok(acts.every(id=>{const N=TR[H[id].learn];return N.t==='a'&&N.tier>=2&&ups(id).length>=2&&ups(id).every(n=>TR[n].prof===N.prof&&TR[n].tier>N.tier)}),'every active a milestone (the third tier or deeper) with upgrades after it: '+acts.map(id=>H[id].n+' '+ups(id).map(n=>TR[n].n).join('/')).join('; '));
 // dearer and deeper: actives, notables and keystones against the small and bonus nodes; keystones on a tree's last tier
 const all=Object.keys(TR).filter(id=>TR[id].prof&&!TR[id].art),avg=f=>{const L=all.filter(id=>f(TR[id].t));return L.reduce((n,id)=>n+TR[id].tier,0)/L.length};
 ok(C.a>C.s&&C.k>C.n&&C.n>C.s&&C.a>C.u&&C.u>C.b&&all.filter(id=>TR[id].t==='a').every(id=>TR[id].tier>=2)&&profs.every(k=>PT[k][0].some(([,kind])=>kind==='s'||kind==='n'))&&avg(k=>k==='k')>avg(k=>k==='a')&&avg(k=>k==='a')>avg(k=>k==='s')&&all.filter(id=>TR[id].t==='k').every(id=>TR[id].tier===PT[TR[id].prof].length-1),
  'costs '+JSON.stringify(C)+'; every active on a third tier or deeper, every tree\'s filler from its first; mean tier: small '+avg(k=>k==='s').toFixed(1)+', actives '+avg(k=>k==='a').toFixed(1)+', keystones '+avg(k=>k==='k').toFixed(1)+' (each on its tree\'s last tier); gates '+t.TREE_GATE.join(', '));
 // the filler lighter further out: a bonus node past the third tier gives less than the same bonus near the middle
 const hubs=all.filter(id=>TR[id].hub),val=id=>{const m=TR[id].m,k=Object.keys(m).find(q=>q!=='learn');return [k,Math.abs(m[k])]};
 ok(profs.every(k=>{const L=hubs.filter(id=>TR[id].prof===k),near={};for(const id of L.filter(id=>TR[id].tier<=1)){const [q,v]=val(id);near[q]=Math.max(near[q]||0,v)}
   return L.filter(id=>TR[id].tier>=4).every(id=>{const [q,v]=val(id);return !near[q]||v<near[q]})})&&t.PATH_FADE.slice(3).every((f,i,a)=>f<1&&(!i||f<=a[i-1])),
  hubs.length+' bonus nodes, runs of '+t.PATH_RUN.join(', ')+' between tiers, each × '+t.PATH_FADE.join(', ')+' by its tier: lighter further out');
 // no node locks another (the owner, 2026-12-01: "There should be no permanent lock node"): a tree grown whole, every node taken
 {const o={lv:1999,sk:{},tree:['start']};for(const k of profs)o.sk[k]={lv:150,xp:0};const S=t.talentsOf(o);let left=[];
  for(const k of profs){for(const id of nodesOf(k))S.pathTo(id).forEach(x=>S.take(x));left=left.concat(nodesOf(k).filter(id=>!S.has(id)))}
  ok(!left.length&&o.tree.length-1===all.length,'every tree can be grown whole, nothing locked ('+all.length+' nodes, '+all.reduce((n,id)=>n+S.cost(id),0)+' points)'+(left.length?': '+left.join(' '):''))}
 // the budget: four builds at levels 10, 20, 30 (their proficiencies as shown), each point spent the AI's way (the way to its aims, then
 // its strongest tree's lowest tier); what their trees give, a score summed over the stats (each in units of KEYS), with and without
 // keystones, against the trees before (OLD: the same builds on the code of 2026-12-01 before the redesign, scratchpad probe budget.js)
 const KEYS={hp:10,hpPct:.05,dmg:.5,dmgPct:.05,dr:.03,crit:.03,block:.03,spd:.03,cd:-.03,reach:1,sp:10,spRegen:.1,mp:10,mpPct:.05,mpRegen:.1,regen:.2,tHp:.03,tDmg:.03,morale:2,slots:.5,travel:.02,vis:.03,food:.03,loot:.03,hire:.02,train:.03,prison:2,fistPct:.05,fistCd:-.03,kick:.1,dodgeCost:.1,dodgeCd:.1,
  // (the mini games' own: ui/knackgrow.js)
  kLock:.15,kPick:1,kGive:.15,kHush:.15,kTrap:.15,kTry:1,kThrow:1,kHeat:.15,kMark:.15,smithy:.05,kSeat:.25,kGrip:.1,kBreath:.25,kLance:.25,kSpur:.25,kTilt:.25,kPurse:.5};
 const BUILDS=[['Swordsman',['oneh_whirl','oneh_dash','oneh_duel'],[[10,{oneh:30,athl:12,block:8,lead:5}],[20,{oneh:55,athl:25,block:20,lead:15}],[30,{oneh:80,athl:40,block:35,lead:25}]]],
  ['Archer',['arch_volley','arch_marks','arch_eagle'],[[10,{archery:30,athl:12,scout:10,wood:5}],[20,{archery:55,athl:25,scout:25,wood:15}],[30,{archery:80,athl:40,scout:40,wood:30}]]],
  ['Battle mage',['spell_fireball','spell_nova','med_heal'],[[10,{spell:30,med:12,athl:5,tact:5}],[20,{spell:55,med:30,athl:15,tact:10}],[30,{spell:80,med:45,athl:25,tact:20}]]],
  ['Captain',['lead_cry','lead_banner','tact_yard'],[[10,{lead:25,tact:20,oneh:15,pers:10}],[20,{lead:50,tact:40,oneh:30,pers:20}],[30,{lead:75,tact:60,oneh:45,pers:35}]]]];
 const OLD={Swordsman:{10:[0.83,0.83],20:[4.92,4.92],30:[11.78,8.72]},Archer:{10:[2.82,2.82],20:[8,8],30:[18.94,12.27]},'Battle mage':{10:[1.94,1.94],20:[12.52,5.37],30:[20.72,11.54]},Captain:{10:[1.71,1.71],20:[9.58,9.58],30:[15.38,12.94]}};
 const build=(lv,sk,want)=>{const o={lv,sk:{},tree:['start']};for(const k in sk)o.sk[k]={lv:sk[k],xp:0};const S=t.talentsOf(o);
  for(let i=0;i<200;i++){const open=all.filter(id=>o.sk[TR[id].prof]&&S.canTake(id));if(!open.length)break;const L=id=>o.sk[TR[id].prof].lv,aim=want.map(w=>S.pathTo(w)[0]).find(id=>id&&S.canTake(id));
   if(!S.take(aim||open.sort((a,b)=>L(b)-L(a)||TR[a].tier-TR[b].tier)[0]).ok)break}return o};
 const score=o=>{let s=0;for(const k in KEYS)s+=t.tmOf(o,k)/KEYS[k];for(const k of profs)s+=t.treeSkOf(o,k);return s};
 const sum={};for(const [n,want,at] of BUILDS)for(const [lv,sk] of at){const o=build(lv,sk,want),noK={...o,tree:o.tree.filter(id=>!TR[id]||TR[id].t!=='k')},s=score(o),q=score(noK),[s0,q0]=OLD[n][lv];
  const S=sum[lv]||(sum[lv]={s:0,q:0,s0:0,q0:0});S.s+=s;S.q+=q;S.s0+=s0;S.q0+=q0;
  info(n+' level '+lv+': '+s0+' → '+s.toFixed(2)+' ('+Math.round(100*(s/s0-1))+'%), without keystones '+q0+' → '+q.toFixed(2)+'; '+['hp','dmg','dmgPct','dr','crit','block','spd','sp','mp','mpPct','tHp','tDmg','morale'].map(k=>[k,t.tmOf(o,k)]).filter(([,v])=>v).map(([k,v])=>k+' '+(+v.toFixed(3))).join(', ')+'; actives '+o.tree.filter(id=>TR[id]&&TR[id].m.unlock).map(id=>TR[id].m.unlock).join(',')+'; keystones '+(o.tree.filter(id=>TR[id]&&TR[id].t==='k').length))}
 const pc=(a,b)=>Math.round(100*(a/b-1));
 ok([10,20,30].every(l=>{const S=sum[l];return S.s<=S.s0*1.1&&S.q>=S.q0*.7&&S.q<=S.q0*1.1}),'the budget: four builds\' trees together at level 10, 20, 30: '+[10,20,30].map(l=>pc(sum[l].s,sum[l].s0)+'%').join(', ')+
  ' against before (no keystone by level 30 now); without keystones '+[10,20,30].map(l=>pc(sum[l].q,sum[l].q0)+'%').join(', ')+' (within -30% and +10%)');
 // a tree grown whole at proficiency 100: near what it gave before, for twice the points or so (OLD_FULL: the same on the code before)
 const OLD_FULL={oneh:14.1,twoh:11.22,block:13.04,archery:22.64,spell:24.38,fist:20.52,athl:22.22,lead:17.4,tact:19.9,med:13.5,eng:15.96,pers:15.5,scout:18.4,ride:15.18,wood:17.18,hunt:12.4,surv:16.72,trade:14.8,stew:13.8,smith:0,thief:0};
 // (its two paths: the side branches of 2026-12-03 apart, data/tree.js TREE_BRANCH, each tree's own shape: they add a little, at most
 // BR_MOST more)
 const full=(k,br)=>score({sk:{[k]:{lv:100}},tree:nodesOf(k).filter(id=>br||!TR[id].branch)}),BR_MOST=.3;
 // (a tree that is new has no before: between the least and the most of the rest)
 const aged=profs.filter(k=>OLD_FULL[k]),fl=aged.map(k=>full(k)),fresh=profs.filter(k=>!OLD_FULL[k]);ok(fresh.every(k=>full(k)>=Math.min(...fl)*.9&&full(k)<=Math.max(...fl)),'the new trees as strong as the rest: '+fresh.map(k=>k+' '+full(k).toFixed(1)).join(', ')+' ('+Math.min(...fl).toFixed(1)+' to '+Math.max(...fl).toFixed(1)+')');
 ok(aged.every(k=>full(k)>OLD_FULL[k]*.95&&full(k)<OLD_FULL[k]*1.5),'a tree grown whole at 100 near before: '+aged.map(k=>k+' '+pc(full(k),OLD_FULL[k])+'%').join(', '));
 ok(profs.every(k=>t.TREE_BRANCH[k]&&full(k,1)>full(k)&&full(k,1)<=full(k)*(1+BR_MOST)),'its side branches add a little to a tree grown whole (at most '+BR_MOST*100+'%): '+profs.map(k=>k+' +'+pc(full(k,1),full(k))+'%').join(', '));
 // AI characters: their trees (spent by world/characters.js autoTree) hold only nodes that can stand, never a weapon art's
 {for(const id in t.COMPS)P.comps[id]=P.comps[id]||{ap:0,role:''};const recs=[...t.W.lords.filter(Boolean).slice(0,12),...Object.keys(t.COMPS).map(id=>t.compInit(id))].filter(Boolean);let bad=[];
  for(const o of recs){const c=t.charOf(o);c.kit();const dropped=t.talentsOf(o).settle();bad=bad.concat(dropped,o.tree.filter(id=>!TR[id]||TR[id].art||TR[id].branch))}
  ok(recs.length&&!bad.length,recs.length+' lords and companions: every node of theirs valid and reached, none a weapon art\'s or a side branch\'s'+(bad.length?': '+bad.join(' '):'')+' (e.g. '+recs[0].tree.slice(1).join(' ')+')')}
 // an older save: its tree made sound as it loads, a node unknown or out of reach dropped and its points given back
 {P.level=3;P.sk.oneh.lv=0;P.tree=[P.origin,'oneh_whirl','an_old_node','oneh_third','oneh_p1'];t.saveGame();P.tree=[P.origin];t.act('load');
  const S=t.talentsOf(P);ok(P.tree.join()===[P.origin,'oneh_third','oneh_p1'].join()&&S.points().left===0,'an older save loads: an unknown node and one out of reach (Whirlwind, deeper now) dropped, their points back ('+P.tree.join(' ')+')');
  P.level=1;P.tree=[P.origin,'oneh_third'];t.saveGame();t.act('load');ok(P.tree.join()===P.origin,'a node dearer than the points saved dropped too ('+S.points().left+' left)')}
});
