'use strict';
/* ---------- data: the special units (doc/SPECIAL_UNITS_DESIGN.md; the owner, 2026-12-01: "Add special units for each race or
   factions? Or even bosses or special enemy. Like wolf tamer or beast tamer"; "Work on all of your suggestions (units)"; "Hold on
   the new sprite"): one for each people and two for the outlaws and goblins, each a new way to fight with a counter you can read,
   built of what is there (the beasts and their kinds, the charged skills, a weapon art's pin, the War Banner's ward, a War Cry's
   spur). battle/specials.js fights them, gfx/specialfx.js draws what they do, gfx/people.js their looks.
     on: false, none of it: no special in any fight, none for hire, every battle as before.
     kinds: each special's own: people (whose: hired at its towns, brought by its lords), band (the outlaws' or goblins' kind that
       brings it: never for hire), beasts {type, n: [least, most]} brought to the fight bound to him (word: what his group is called), lose (his death: 'scatter', his
       pack routs off the field; 'loose', his beast breaks its chain), call {type, word} (the beast he calls in the fight), what and counter (its
       card's words and the wiki's).
     hire: a town of its people's barracks: cap (the most in your band), lv (your level at least), renown (at least), and its price
       (data/units.js HIRE, below).
     enemy: who brings one to a fight, decided as it begins from the fight's own seed (the same fight each time that day, no
       Math.random drawn): a lord of its people (lord: lv his level at least, men his army's at least, chance; a second from big's
       level); a band of outlaws or goblins (band: men at least, chance, a second from big men; by: its kinds by the band's). Only in
       the fight: never in a world's armies, so no world moves.
     bond: bound beasts at his side: heel px behind him (all px × a man's size on the map: battle/worldbattle.js meleeK), near px
       from it they keep to, engage px a foe of his may stand from him to be set on, leash px the farthest they go from him (back to
       him at a run beyond it), run px from his heel they run back, think s between looks.
     loose: a beast broken free: near px it looks for anyone to fall on, either side's, rage s it fights, then it runs.
     howl: the Warg Master's Howl: he and his wolves within r px spurred t s (a War Cry's: 30% harder, 25% faster); cast within near
       px of a foe.
     bless: the War Priest's Blessing: his men within r px warded t s (a War Banner's: 25% less damage); cast with min of them unwarded
       near, a foe within near px.
     rune: the Runesmith's Rune of Binding: r px round where his foes stand thickest (min of them, reach px off at most), t s; a foe
       in it slowed (half pace) and weakened (weak more damage taken, as cracked armour), each moment he stands in it.
     call: the Beastcaller's call: a hart at his side, max of them at once, a foe within near px.
     vines: the Beastcaller's Vines: the foe nearest his aim (at px round it) within reach px rooted t s, a rider first.
     chant: their charged skills' times and looks; troops: the beasts called in the fight (made when first called).
     net: the Netter's net: thrown at a foe min to reach px off, mult of his blow, pinned t s; a friend within free px of the pinned
       cuts him loose cut times as fast ---------- */
const SPECIALS={on:true,
  kinds:{
    warg_master:{people:'orc',beasts:{type:'wolf',n:[2,3],word:'pack'},lose:'scatter',hire:{cap:2,lv:6,renown:50},
      what:'Brings two or three wolves that fight round him as a pack; his charged Howl spurs them, faster and harder, for a few seconds.',
      counter:'Kill him: his wolves lose heart and scatter.'},
    war_priest:{people:'human',hire:{cap:2,lv:5,renown:40},
      what:'Chants Healing Light over his men, and a Blessing that wards those near him.',counter:'Stun him mid-chant, or shoot him: he is frail.'},
    runesmith:{people:'dwarf',hire:{cap:2,lv:6,renown:50},
      what:'Hammers a rune into the ground where foes stand thickest: in it they are slowed and weakened for a few seconds.',counter:'Step out of the rune, or rush him.'},
    beastcaller:{people:'elf',call:{type:'hart',word:'harts'},lose:'scatter',hire:{cap:2,lv:6,renown:50},
      what:'Calls a wild hart that harries archers, and roots a foe in vines a moment.',counter:'Cavalry reach him fast: he is frail, and his harts run when he falls.'},
    band_tamer:{band:'bandits',beasts:{type:'bear',n:[1,1],word:'bear'},lose:'loose',
      what:'A cave bear on a chain fights beside him.',counter:'Kill the tamer: the bear breaks loose, turns on anyone near, then runs.'},
    band_netter:{band:'bandits',what:'Throws nets that pin a man where he stands.',counter:'Stand by the pinned to cut them free; bring the netter down.'},
    gob_tamer:{band:'goblins',beasts:{type:'bear',n:[1,1],word:'bear'},lose:'loose',
      what:'A cave bear on a chain fights beside him.',counter:'Kill the tamer: the bear breaks loose, turns on anyone near, then runs.'},
    gob_netter:{band:'goblins',what:'Throws webbed nets that pin a man where he stands.',counter:'Stand by the pinned to cut them free; bring the netter down.'}},
  enemy:{lord:{lv:4,men:12,chance:.6,big:8},band:{men:12,chance:.5,big:24,by:{bandits:['band_tamer','band_netter'],goblins:['gob_tamer','gob_netter']}},salt:6151},
  // (their charged skills, as data/abilities.js SKILL_CHANT's (data/abilities.js chantOf reads both): t s standing, look)
  chant:{howl:{t:.6,look:'raise'},bless:{t:.9,look:'chant'},rune:{t:.8,look:'raise'},call:{t:1.2,look:'chant'},vines:{t:.5,look:'chant'}},
  // (the beasts called in the fight, made when first called as a hunt's game is (battle/hunting.js wildTroop), so no world nor
  // roll of beasts holds them: a wild hart, drawn as the map's stag (engine/wildlife.js); a beast, it never breaks)
  troops:{hart:{n:'Wild Hart',tier:2,hp:40,dmg:7,spd:70,reach:12,range:0,cd:1,beast:true,wildlife:'stag',home:['forest'],dt:'pierce'}},
  bond:{heel:14,near:16,engage:90,leash:150,run:40,think:.3},
  loose:{near:70,rage:8},
  howl:{r:110,t:5,near:120},
  bless:{r:70,t:8,min:3,near:160},
  rune:{r:30,t:6,min:2,reach:150,weak:.2,hold:.25},
  call:{max:2,near:220},
  vines:{t:2.5,at:24,reach:130},
  net:{t:2,min:18,reach:90,mult:.5,free:16,cut:3}};
// (the special kind of a unit type, or null: none, or the switch off)
const specialOf=k=>SPECIALS.on&&SPECIALS.kinds[k]||null;
/* their soldiers (data/units.js ST): numbers within today's troops' (no bar of a unit card moves: ui/unitcard.js ucMax), a unit of
   size, look: gfx/people.js PEOPLE_LOOK; actives: their own skills (below), cast as every caster's (battle/abilities.js); mpRegen:
   their mana back (charmind.js CHAMP.mana a second); special: never taken prisoner, never in a world's armies */
Object.assign(ST,{
  warg_master:{n:'Warg Master',race:'orc',tier:3,hp:62,dmg:11,spd:40,reach:14,range:0,cd:1,size:2,armor:'leather',dt:'slash',actives:['howl'],special:true},
  war_priest:{n:'War Priest',race:'human',tier:3,hp:40,dmg:6,spd:34,reach:12,range:0,cd:1.1,size:2,armor:'leather',dt:'blunt',actives:['heal','bless'],mpRegen:1,special:true},
  runesmith:{n:'Runesmith',race:'dwarf',tier:3,hp:58,dmg:10,spd:30,reach:12,range:0,cd:1,size:2,armor:'mail',dt:'blunt',actives:['rune'],special:true},
  beastcaller:{n:'Beastcaller',race:'elf',tier:3,hp:36,dmg:7,spd:42,reach:12,range:0,cd:.9,size:2,armor:'leather',dt:'pierce',actives:['call','vines'],special:true},
  band_tamer:{n:'Beast Tamer',race:'human',tier:2,hp:44,dmg:8,spd:38,reach:14,range:0,cd:1,size:1,armor:'leather',dt:'slash',special:true},
  band_netter:{n:'Netter',race:'human',tier:2,hp:30,dmg:5,spd:40,reach:11,range:0,cd:.9,size:1,armor:'leather',dt:'blunt',actives:['net'],special:true}});
ST.gob_tamer={...ST.band_tamer,race:'goblin',hp:36,spd:42,morale:GOBLINS.bossMorale};ST.gob_netter={...ST.band_netter,race:'goblin',hp:24,spd:44,morale:GOBLINS.bossMorale};
for(const [k,c] of [['warg_master',170],['war_priest',150],['runesmith',160],['beastcaller',160]])HIRE[k]=c;
/* their skills (kind 'troop': a troop's own, cast in battle as a caster's: battle/abilities.js castAbility; never a character's to
   learn, so no skill tree nor skill slot lists them: battle/combat.js HSKILLS is the 'active' ones). cd s, breath sp and mana mp;
   magic: a spell. Charged ones (SPECIALS.chant): t s standing, a stun breaks it */
const TROOP_SKILLS={
  howl:{kind:'troop',n:'Howl',cd:14,mp:0,sp:0,get d(){return 'He throws back his head and howls: he and his wolves within reach hit 30% harder and run 25% faster for '+SPECIALS.howl.t+' s.'}},
  bless:{kind:'troop',n:'Blessing',cd:16,mp:0,sp:0,magic:true,get d(){return 'A blessing over the men near him: they take 25% less damage for '+SPECIALS.bless.t+' s.'}},
  rune:{kind:'troop',n:'Rune of Binding',cd:12,mp:0,sp:0,get d(){return 'A rune hammered into the ground where foes stand thickest: for '+SPECIALS.rune.t+' s those in it are slowed to half pace and take '+Math.round(SPECIALS.rune.weak*100)+'% more damage.'}},
  call:{kind:'troop',n:'Call the Hart',cd:20,mp:0,sp:0,get d(){return 'Calls a wild hart to his side that runs down archers first ('+SPECIALS.call.max+' at most). It runs when he falls.'}},
  vines:{kind:'troop',n:'Vines',cd:9,mp:0,sp:0,magic:true,get d(){return 'Vines burst up round a foe, a rider first, and hold him where he stands for '+SPECIALS.vines.t+' s.'}},
  net:{kind:'troop',n:'Throw Net',cd:8,mp:0,sp:0,get d(){return 'A weighted net thrown at a foe: he is pinned where he stands for '+SPECIALS.net.t+' s, cut loose sooner with a friend beside him.'}}};
// (its time in its description: a charged one's)
for(const id in TROOP_SKILLS){const S=TROOP_SKILLS[id],W=SPECIALS.chant[id],g=Object.getOwnPropertyDescriptor(S,'d').get;if(W)Object.defineProperty(S,'d',{get:()=>g()+' Takes '+W.t+' s to '+(W.look==='chant'?'chant':'ready')+'.'})}
Object.assign(ABILITIES,TROOP_SKILLS);
