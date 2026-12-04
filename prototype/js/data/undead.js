'use strict';
/* ---------- data: the undead (the owner, 2026-12-03: "Add undeads like skeletons, necromancer etc. They should be randomly in the
   ruins or caves or dugeons, crypts. Also replace dire boar in ruins"). The restless dead lie in the old places, never on the open
   map: a ruin's guardians are theirs (the beasts that stood guard, the dire boars of the grasslands among them, no more), a cave's
   lair may be (cave: the chance by its climate), and the crypts are theirs alone (world/sites.js Crypt: a mausoleum, a barrow or a
   dungeon's stair, engine/buildmodels.js crypt). One host of them (MONSTERS.undead: its kinds mixed, monList), a Necromancer
   leading it by chance (lead: by the place; a crypt's always), who raises the fallen as skeletons (raise). They never break and
   run (battle/morale.js steady), bleed nothing (gfx/vfx.js undead), are taken by nobody (battle/resolution.js), and their faces
   are their figures (ui/faces.js). gfx/people.js draws them (the doll's races skeleton, ghoul, wraith: engine/doll.js).
     on: false, none of it: a ruin's guardians, a cave's lair as before, no crypt placed.
     cave: the chance a cave's lair is theirs, by its climate (any: elsewhere); seeded by the cave (never the world's draws).
     lead: the chance a Necromancer leads them, by the place (ruin, cave; a crypt's always).
     raise: the Necromancer's Raise Dead: a fallen man (none big, no beast) within near px of him raised as a skeleton where he
       lies, at most max of them standing at once, most in a fight; his death: theirs (they crumble).
     drain: the share of a Wraith's blow it heals itself by.
     crypt: more (how many more of them lie in a crypt than in a cave) ---------- */
const UNDEAD={on:true,cave:{any:.12,swamp:.3,frost:.2,desert:.15},lead:{ruin:.35,cave:.2},
  raise:{near:150,max:4,most:8},drain:.5,crypt:{more:2},
  meet:'The air turns cold and still. Pale shapes stir among the stones: the dead do not rest here.'};
// their troops: [id, name, tier, hp, dmg, spd, reach, range, cd, armour, damage type, race (the doll's: its figure)]; resist: by damage type, physical too (data/
// matchups.js typeMul): bare bones let arrows through and break under a hammer; a wraith half there, a blade passing through it
[['skeleton','Skeleton',1,26,6,32,11,0,1.05,'leather','slash','skeleton'],['skel_archer','Skeleton Archer',1,18,5,32,0,320,1.7,'none','pierce','skeleton'],
 ['ghoul','Ghoul',2,42,8,46,10,0,.8,'none','slash','ghoul'],['wraith','Wraith',3,54,9,40,12,0,1.1,'none','frost','wraith'],
 ['necromancer','Necromancer',3,44,10,30,0,160,1.9,'none','arcane','human']
].forEach(([id,n,tier,hp,dmg,spd,reach,range,cd,armor,dt,race])=>{ST[id]={n,tier,hp,dmg,spd,reach,range,cd,armor,dt,race,undead:true,charge:false,home:[]}});
Object.assign(ST.skel_archer,{bow:true});
Object.assign(ST.wraith,{drain:UNDEAD.drain,magic:false});
Object.assign(ST.necromancer,{magic:true,bolt:'#9a6ad8',actives:['raise'],special:true});
Object.assign(RESIST,{skeleton:{pierce:.5,slash:.8,blunt:1.5,frost:.5,fire:1.2},skel_archer:{pierce:.5,slash:.8,blunt:1.5,frost:.5,fire:1.2},
  ghoul:{frost:.6,fire:1.4},wraith:{slash:.6,pierce:.5,blunt:.6,frost:.2,fire:1.4,arcane:1.3},necromancer:{arcane:.6}});
// the host: its kinds mixed by share (mix), a Necromancer at its head by chance (lead); where: [] and w 0, never on the open map
MONSTERS.undead={n:'The restless dead',unit:'skeleton',mix:[['skeleton',.4],['skel_archer',.25],['ghoul',.2],['wraith',.15]],lead:'necromancer',undead:true,
  count:[5,6],where:[],w:0,aggro:true,xp:14,mat:'bonedust',gear:[['bonering',.08],['deathshroud',.06],['gravemask',.05]],
  d:'Bare skeletons, ghouls and the odd wraith, raised from the old graves. They never flee, and arrows pass through their bones: bring hammers.'};
/* the risen dead abroad (the owner, 2026-12-04: "Is there a skeleton wandering around as well?", then "Yes all"): bands of skeletons and
   their archers (MONSTERS.risen; never born as a beast is: where [] and w 0) walking the map three ways (world/monsters.js RisenDead),
   each on its own stream ('risen'), its level and size by the region as a beast's:
     night: at nightfall (at.dusk, the hour) by chance, n bands rise in the wilds near you (near: px from you), and at dawn (at.dawn)
       those not fighting sink back into the earth;
     haunt: at dawn, by each crypt and undead cave not cleared with none of its own about, by chance a band wanders out of it (near: px
       from it), keeping near it, up to cap at once;
     roam: at dawn, by chance a band anywhere in the wilds, far from you and the holdings, up to cap at once.
   They take no beast's place (world/monsters.js monsterDay counts the beasts alone). on: false, none */
UNDEAD.roam={on:true,at:{dusk:12,dawn:0},night:{chance:.35,n:[1,2],near:[260,560]},haunt:{chance:.25,near:[40,110],cap:6},roam:{chance:.2,cap:2}};
MONSTERS.risen={n:'Risen dead',unit:'skeleton',mix:[['skeleton',.65],['skel_archer',.35]],undead:true,count:[2,4],where:[],w:0,aggro:true,xp:10,mat:'bonedust',gear:[['bonering',.05]],
  meet:'Bones rattle in the cold air. The dead walk here, in the open.',
  d:'Skeletons risen from old graves, walking the wilds by night or near the crypts they left. They never flee: bring hammers.'};
// a host's troops, n of them: its one kind (unit), or its kinds by their shares (mix: parted by largest remainder, the earlier kind first
// on a tie, so a host and its n are the same band every time), its leader one of the n (lead: true, and the host has one)
function monList(M,n,lead){if(!M.mix)return Array(n).fill(M.unit);const k=lead&&M.lead?n-1:n,q=M.mix.map(([u,w],i)=>[u,w*k,i]),L=[];
  for(const [u,x] of q)for(let i=0;i<Math.floor(x);i++)L.push(u);
  const rest=q.slice().sort((a,b)=>(b[1]-Math.floor(b[1]))-(a[1]-Math.floor(a[1]))||a[2]-b[2]);for(let i=0;L.length<k;i++)L.push(rest[i%rest.length][0]);
  if(lead&&M.lead)L.push(M.lead);return L}
// one of a host's (its kind, one of its mix, its leader); a band in words (3 × skeleton, 2 × ghoul)
const monKin=(M,k)=>k===M.unit||!!M.mix&&M.mix.some(([u])=>u===k)||!!M.lead&&k===M.lead;
const monSay=list=>Object.entries(countsOf(list)).map(([k,n])=>n+' × '+ST[k].n.toLowerCase()).join(', ');
MATS.bonedust={n:'Bone Dust',v:8,icon:'vial',col:'#d8d0b8'};
Object.assign(ITEMS,{
  bonering:{n:'Ring of Bone',slot:'ring',r:'common',d:'+6 health. Crits 2% more often.',m:{hp:6,crit:.02},v:45,icon:'ring',col:'#e0d8c0'},
  deathshroud:{n:'Gravecloth Shroud',slot:'cape',r:'rare',d:'+14 health. See 10% farther on the map.',m:{hp:14,vis:.1},v:190,icon:'cloak',col:'#4a4656'},
  gravemask:{n:'Necromancer’s Mask',slot:'face',r:'rare',d:'+1 Spellcraft. +10 health.',m:{hp:10,sk:{spell:1}},v:230,icon:'mask',col:'#cfc6b0'}});
GEAR_SETS.named.grave={n:'Gravewalker',items:['bonering','deathshroud','gravemask'],at:{2:{hp:10,regen:.3},3:{hp:16,regen:.6,crit:.03}}};
// the Necromancer: a special (data/specials.js: his card's what and counter), his risen bound to him (battle/specials.js Bond),
// crumbling when he falls (lose 'crumble'); never brought by a lord nor a band, never for hire
SPECIALS.kinds.necromancer={call:{type:'skeleton',word:'risen'},lose:'crumble',
  what:'Raises the fallen, friend or foe, as skeletons that fight for him; shoots bolts of dark magic.',counter:'Kill him first: his risen crumble to dust when he falls.'};
SPECIALS.chant.raise={t:1.2,look:'chant'};
TROOP_SKILLS.raise={kind:'troop',n:'Raise Dead',cd:6,mp:0,sp:0,magic:true,get d(){return 'Raises a fallen man near him as a skeleton that fights for him ('+UNDEAD.raise.max+' at once at most). They crumble when he falls. Takes '+SPECIALS.chant.raise.t+' s to chant.'}};
ABILITIES.raise=TROOP_SKILLS.raise;
