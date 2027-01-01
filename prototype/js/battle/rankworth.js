'use strict';
/* ---------- what ranks, mastery and bought upgrades are worth in a fight settled by Auto-resolve (the owner, 2027-01-01: "Count",
   and "Yes" to the upgrades; its numbers data/ranks.js RANKS.auto): a group's men against new ones of their kind (of: 1, the same),
   from its kit (battle/unitkit.js): its rank's and drills' damage and health, morale and, for shooters, aim; each mastery pick its own share; and its upgrades from a
   holding's smith or workshop (gear: world/buffs.js), yours alone: no one else buys them. Yours from your roster, an
   army's on the map from its own groups (world/armyranks.js, its picks by its kinds' order); a list no army stands behind (a garrison,
   a lair) is of new men, as in the fought battle. Characters and beasts have no rank. Read by autoResolve and by the odds its window
   tells (battle/engage.js encOdds); who attacks or flees whom still goes by kinds and numbers (engage.js power, rating) ---------- */
class RankWorth{
  static of(g,ai){const X=RANKS.auto,s=g.type==='hero'?heroStats():ST[g.type];if(!X.on||!s)return 1;const w=ai?1:this.gear(g.buffs,g.type,s);if(s.beast||g.type==='hero'||COMPS[g.type])return w;
    if(ai&&!aiOf(g))AI_OF.set(g,{lv:0});// (an army's: its picks by its kinds' order, as in battle: rankskills.js battleRec)
    const K=UnitKit.of(g),S=K.stats;let pick=0;for(const id of [...(K.picks||[]),...(K.kept||[])])if(id!=='drill')pick+=X.picks[id]??X.pick;
    return Math.sqrt((1+S.dmg)*(1+S.hp))*(1+S.mor*X.mor)*(s.range?1+S.aim*X.aim:1)*(1+pick)*w}
  // (its upgrades, [{id}], those that fit kind k of numbers s: how much more it deals and takes, its armour by what it lets
  // through, a morale point as a rank's, a skill taught a pick's share)
  static gear(list,k,s){if(!list?.length)return 1;const X=RANKS.auto,n=Buffs.apply(s,list,k),thru=q=>1-armorValue(q)/100*X.pen;
    return Math.pow(n.hp/s.hp*(n.dmg/s.dmg)*(s.cd/n.cd)*(thru(s)/thru(n)),X.gear)*(1+(unitMoraleOf(n)-unitMoraleOf(s))*X.mor)*(1+Buffs.skills(list,k,s).length*X.pick)}
  // (a list's strength, its men of these groups at their worth: rows, [group, how many of them]; no more of a kind than the list has)
  static list(list,rows,ai){const left=countsOf(list);let n=power(list);
    for(const [g,c] of rows){const k=Math.min(c,left[g.type]||0);if(k>0){left[g.type]-=k;n+=k*power([g.type])*(this.of(g,ai)-1)}}return n}
  // you and your band, or only those who went in with you (k: Interior.pick)
  static mine(k){const own=(id,type)=>[{type,buffs:Buffs.list(id)},1];
    return this.list(k?Interior.list(k):playerList(),[own('hero','hero'),...Object.keys(P.comps).map(id=>own('comp_'+id,id)),...partyRoster(P).groups.map(g=>[g,k?Math.min(g.count,k.g?.[g.id]|0):g.count])])}
  // an army's men (list: those of it that fight; none, all), by its own groups (a force's: its army's, fights.js forceOf)
  static army(o,list=o.troops){const a=o?.src instanceof Party?o.src:o;return this.list(list,aiGroups(a).map(g=>[g,g.count]),true)}
  static armies(ls){return ls.reduce((n,l)=>n+this.army(l),0)}
}
