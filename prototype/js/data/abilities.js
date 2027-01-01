'use strict';
/* ---------- data: abilities, one list for every unit (characters.js: Unit.traits, Unit.actives; battle/abilities.js uses them).
   kind 'active': cast in battle, paid in breath (sp) and mana (mp), then a cooldown (cd). Every character learns each on its own
   skill trees (learn: its node, in a proficiency's tree: data/tree.js PROF_TREE) and puts it in a slot (characters.js). melee: not for a fighter with a bow; needs: 'bow' (and arrows); magic: spell power makes it stronger.
   kind 'trait': what a unit is, always on: a troop's by its kind (has: from its numbers and tags), a monster's by its ability.
   d: what it does (a function where it reads the game's numbers). ---------- */
const HERO_SKILLS={
  whirl:{kind:'active',n:'Whirlwind',learn:'oneh_whirl',melee:true,cd:6,mp:15,sp:20,d:'Spin and hit every enemy around you for 1.3× damage.'},
  leap:{kind:'active',n:'Leap Slam',learn:'twoh_leap',melee:true,cd:9,mp:20,sp:25,d:'Leap onto a knot of enemies: every one where you land takes 1.5× damage and is stunned for 1 second.'},
  quake:{kind:'active',n:'Earthquake',learn:'twoh_quake',cd:10,mp:20,sp:20,d:'Slam the ground: every enemy around you takes 1.6× damage and is stunned for 1 second.'},
  dash:{kind:'active',n:'Blade Dash',learn:'oneh_dash',melee:true,cd:7,mp:0,sp:25,d:'Dash toward your aim, cutting every enemy you pass for 1.6× damage. You cannot be hit while dashing.'},
  volley:{kind:'active',n:'Rain of Arrows',learn:'arch_volley',cd:14,mp:10,sp:15,needs:'bow',d:'Loose eight arrows that fall around your aim. Needs a bow and 4 arrows.'},
  fireball:{kind:'active',n:'Fireball',learn:'spell_fireball',cd:8,mp:25,sp:0,magic:true,d:'Hurl a ball of fire that bursts where you aim, or on the first body in its way, over a wide area. Ignores armor.'},
  nova:{kind:'active',n:'Frost Nova',learn:'spell_nova',cd:11,mp:25,sp:0,magic:true,d:'A freezing burst: every enemy around you takes 1.4× damage and moves at half speed for 3 seconds.'},
  heal:{kind:'active',n:'Healing Light',learn:'med_heal',cd:20,mp:30,sp:0,magic:true,d:'Mend 30% of your health, and 20% of your nearby troops’.'},
  cry:{kind:'active',n:'War Cry',learn:'lead_cry',cd:18,mp:30,sp:0,d:'Nearby troops hit 30% harder and move 25% faster for 6 seconds. Nearby enemies flinch.'},
  banner:{kind:'active',n:'War Banner',learn:'lead_banner',cd:20,mp:20,sp:10,d:'Plant your banner for 10 seconds: your troops take 25% less damage while they stand near it, those who come up later too. One banner a side.'},
  // the weapon arts (WEAPON_ARTS): wpn, the weapon each needs in hand; shots, the arrows or bolts it takes
  flurry:{kind:'active',n:'Flurry',learn:'oneh_flurry',wpn:['sword'],cd:7,mp:0,sp:20,d:'Three quick cuts at the foe in front, the last likelier to crit. Needs a sword.'},
  rend:{kind:'active',n:'Rending Chop',learn:'oneh_rend',wpn:['axe'],cd:9,mp:0,sp:22,d:'A heavy chop: the foe bleeds, and his armour cracks and lets more damage through. Needs an axe.'},
  shadow:{kind:'active',n:'Shadowstep',learn:'oneh_shadow',wpn:['dagger'],cd:10,mp:0,sp:25,d:'Blink behind the nearest foe, unhurt, and stab him in the back: a sure crit. Needs a dagger.'},
  impale:{kind:'active',n:'Impale',learn:'twoh_impale',wpn:['spear'],cd:8,mp:0,sp:20,d:'A thrust down a line through every foe in it; the first is pinned where he stands. Needs a spear, in either grip.'},
  crescent:{kind:'active',n:'Crescent Cleave',learn:'twoh_crescent',wpn:['greatsword'],cd:8,mp:0,sp:22,d:'A wide arc in front, past your reach, throwing back all it hits. Needs a greatsword.'},
  skull:{kind:'active',n:'Skull Crack',learn:'twoh_skull',wpn:['warhammer'],cd:10,mp:0,sp:25,d:'One crushing overhead blow: the foe stunned, his armour cracked. Needs a warhammer.'},
  rush:{kind:'active',n:'Shield Charge',learn:'block_rush',wpn:['shield'],cd:12,mp:0,sp:25,d:'Rush forward behind your shield, stunning and pushing aside the foes in your way; you take half damage meanwhile. Needs a shield.'},
  pierceshot:{kind:'active',n:'Piercing Shot',learn:'arch_pierce',wpn:['bow'],shots:1,cd:8,mp:0,sp:15,d:'An arrow loosed flat and hard that flies through up to four foes. Needs a bow and an arrow.'},
  heavybolt:{kind:'active',n:'Heavy Bolt',learn:'arch_bolt',wpn:['crossbow'],shots:1,cd:10,mp:0,sp:15,d:'A heavy bolt that throws its mark back and staggers him. Needs a crossbow and a bolt.'}};
/* the weapon arts' numbers (the owner, 2026-12-01: "add more physical skill based in weapon types", in today's trees: data/tree.js
   TREE_ARTS; battle/weaponarts.js). × damage is his blow's; an upgrade node tunes each (A.dmg, A.r, A.stun, A.dur, A.cd: core/talents.js)
     flurry: cuts blows gap s apart at the foe in front, each mult, the last crit more likely by crit;
     rend: a chop of mult; the foe bleeds bleed of his health a second for bleedT s, his armour cracked (crack more damage taken) crackT s;
     shadow: a blink behind the nearest foe within r px (unhurt inv s), a backstab of mult, a sure crit;
     impale: a thrust len px down a line wid px wide, mult to each in it, the first pinned (held where he stands) pin s;
     crescent: a sweep arc radians either side of his aim, his reach + reach px, mult, thrown back kb;
     skull: a smash of mult, crushing; stunned stun s, armour cracked crack for crackT s;
     rush: dist px in dur s, those in the way mult, down (stunned) stun s and pushed kb; he takes taken × damage the while;
     pierceshot: an arrow flat through n foes, mult each; heavybolt: a bolt of mult, thrown back kb, staggered stun s.
   ai (the owner, 2026-12-01: "Also let companions and lords use weapon skills"): a companion, a lord or a chieftain knows the art of
   the weapon it holds (and a shield's, with a slot free) from its level lv[art], its own trees' points untouched (battle/weaponarts.js
   artKnown); on: false, none of it, and battles go as before the arts */
const WEAPON_ARTS={flurry:{cuts:3,gap:.12,mult:.7,crit:.25},rend:{mult:1.4,bleed:.03,bleedT:5,crack:.15,crackT:6},shadow:{r:70,inv:.3,mult:2},
  impale:{len:40,wid:6,mult:1.2,pin:1.5},crescent:{arc:1.57,reach:10,mult:1.4,kb:22},skull:{mult:1.8,stun:2,crack:.15,crackT:8},
  rush:{dist:60,dur:.3,mult:.5,stun:.7,kb:26,taken:.5},pierceshot:{n:4,mult:1.5},heavybolt:{mult:2.2,kb:30,stun:1},
  ai:{on:true,lv:{flurry:3,rend:3,crescent:3,rush:4,pierceshot:3,heavybolt:3,shadow:6,impale:6,skull:6}}};
/* the traits (doc/UNIT_KITS_DESIGN.md §4): what a unit is, always on, several a unit: a troop's by its kind (has: from its numbers
   and tags), a monster's by its ability; first on its unit card (battle/unitkit.js UnitKit traits). A troop type may add or take
   one away (ST[type].traits: an id, or '-' and an id). Anti-cavalry and Anti-large (§4, KITS.traits2): mul, against riders and
   against the big (data/matchups.js matchup); Anti-large's from tier (pikes and spear-armed veterans). The braced front is the
   Brace stance's with KITS.brace (data/kits.js STANCES) */
// (what plate does to a man on foot at a ledge: the heavy trait's, and a line of its own on the unit card, a phone having no tooltips)
const plateNote=()=>'climbs a ledge at '+Math.round(PLATE_WALK.up*100)+'% of its pace and lowers itself down.';
const TRAITS={
  // traits: troops'
  antiCav:{kind:'trait',n:'Anti-cavalry',mul:1.6,has:s=>KITS.traits2&&unitClass(s)==='spear',d:()=>'×'+TRAITS.antiCav.mul+' damage against mounted units.'},
  antiLarge:{kind:'trait',n:'Anti-large',mul:1.4,tier:2,has:s=>KITS.traits2&&unitClass(s)==='spear'&&(s.tier||1)>=TRAITS.antiLarge.tier,d:()=>'×'+TRAITS.antiLarge.mul+' damage against large beasts.'},
  brace:{kind:'trait',n:'Braced front',has:s=>!KITS.brace&&unitClass(s)==='spear',d:'Braced against a charge on its front: riders who hit it there get no charge bonus and no shock. Its thrusts carry on into the enemy behind for half damage.'},
  charge:{kind:'trait',n:'Cavalry charge',has:s=>unitClass(s)==='cav',d:()=>'Its first blow after a full run hits '+Math.round(CHARGE.cav*100)+'% harder, knocks the one it hits back and shakes their morale.'},
  runcharge:{kind:'trait',n:'Running charge',has:s=>unitClass(s)==='foot'&&!s.range,d:()=>'Running in, its first blow hits up to '+Math.round(CHARGE.foot*100)+'% harder.'},
  shield:{kind:'trait',n:'Shield',has:s=>tagsOf(s).includes('shield')&&!s.mounted,d:'Takes 30% less from arrows, bolts and javelins that hit it from the front (not from spells).'},
  heavy:{kind:'trait',n:'Heavy armour',has:s=>tagsOf(s).includes('heavy'),d:s=>'Plate armour: slashing blows and arrows do little; crushing blows, armour-piercing ones and magic still bite. Too heavy to swim or wade deep water: they cross by a bridge or a ford.'+(platedFoot(s)?' On foot it '+plateNote():'')},
  pierce:{kind:'trait',n:'Armour-piercing',has:s=>tagsOf(s).includes('pierce'),d:'Armour stops only half as much of its blows (heavy armour, hides and scales included).'},
  shock:{kind:'trait',n:'Shock troops',has:s=>tagsOf(s).includes('shock'),d:'+40% against archers and casters.'},
  mobile:{kind:'trait',n:'Shoots on the move',has:s=>!!s.range&&!s.magic&&(tagsOf(s).includes('mobile')||s.race==='elf'),d:'Draws and looses while moving, skirmishing or marching; other shooters must stand still to shoot.'},
  ward:{kind:'trait',n:'Warded',has:s=>tagsOf(s).includes('ward'),d:'Takes 40% less from magic.'},
  bolts:{kind:'trait',n:'Magic bolts',has:s=>!!s.magic,d:'Slow bolts that splash, ignore armour (+25% against heavy), fly through trees and are only half blocked.'},
  elvenaim:{kind:'trait',n:'Elven aim',has:s=>!!s.bow&&s.race==='elf',d:'Outranges everyone, and its arrows scatter half as much.'},
  longshot:{kind:'trait',n:'Longshot',has:s=>!!s.bow&&s.race!=='elf',d:'Bows outrange every other weapon: arrows lob over the lines.'},
  direct:{kind:'trait',n:'Direct fire',has:s=>!!s.flat,d:'Bolts fly flat and fast instead of lobbing: they hit the first in their way.'},
  few:{kind:'trait',n:'Few missiles',has:s=>!!s.ammo&&s.ammo<12,d:s=>'Only '+(s?s.ammo:'a few')+' to throw; then it fights hand to hand.'},
  wedge:{kind:'trait',n:'Wedge',has:s=>!!s.charge,d:'Formed cavalry: +5% charge at 6 riders, +2.5 percentage points per additional rider, capped at +30% at 16. Scattered and routing riders do not count.'},
  horsebow:{kind:'trait',n:'Horse archer',has:s=>!!(s.mounted&&s.range),d:'Shoots from the saddle: fast enough to keep away from foot and loose as it goes.'},
  shieldwall:{kind:'trait',n:'Shield wall',has:s=>tagsOf(s).includes('shield')&&!s.range&&!s.mounted&&!s.charge,d:'B toggles shield wall for eligible shield infantry. Nearby active, aligned shields provide 35% less frontal damage and 40% slower movement. Alone: personal shield blocking only. Charge/run lowers shields.'},
  // traits: monsters'
  pounce:{kind:'trait',n:'Pounce',has:s=>s.ability==='pounce',d:'Pounces on a fighter 24–110 px away for 1.6× damage, then waits 4.5 s.'},
  web:{kind:'trait',n:'Web',has:s=>s.ability==='web',d:'Spits webs (range 60) that halve the target’s speed for 2 s.'},
  regen:{kind:'trait',n:'Regenerate',has:s=>s.ability==='regen',d:'Regenerates 4 health per second.'},
  huge:{kind:'trait',n:'Huge',has:s=>!!s.big,d:'Takes up more room and ignores battleground rules.'}
};
/* the skills charged or chanted before they go off (the owner, 2026-12-01: "Can you make some of the skill charging/chanting time
   instead of instant"): t s of standing still, paid and cooled down as it begins (battle/abilities.js castAbility, chantStep); a
   stun or a knockdown meanwhile breaks it, lost with what it cost. look, what it shows the while (gfx/skillfx.js): chant, a spell's
   words (runes turning at his feet, motes drawn into his hand); draw, a bow or a crossbow drawn; raise, a weapon raised high; plant,
   a banner lifted to be planted. The quick ones (a cut, a leap, a dash, a cry, the weapon arts but the heavy bolt) stay instant.
   on: false, every one instant as before */
const SKILL_CHANT={on:true,fireball:{t:.7,look:'chant'},nova:{t:.8,look:'chant'},heal:{t:1.1,look:'chant'},volley:{t:.6,look:'draw'},
  quake:{t:.5,look:'raise'},banner:{t:.6,look:'plant'},heavybolt:{t:.45,look:'draw'}};
const chantOf=id=>SKILL_CHANT.on&&(SKILL_CHANT[id]||SPECIALS.chant[id])||null;// (and a special unit's: data/specials.js)
/* the charged skills a lord or a chieftain brings to a fight (the owner, 2026-12-01: "Also make enemy lords use the charged skills";
   none knew one: every lord a rider, his own points on dashes and his weapon's art): his first by his people from level lv, a second
   from big.lv, each in a free slot of his own, his trees' points untouched (battle/weaponarts.js lordChant, as a weapon art comes
   with his weapon); a chieftain's by none (chief). Cast as anyone's: when it fits (battle/abilities.js ABILITY_WHEN), its charge
   first. on: false, none of it */
/* the skills' rules (the owner, 2026-12-21: "now build batch C, the skill fixes"):
   banner: a War Banner's ground (battle/abilities.js Banners), one a side, a new one in place of its side's old; every friend of
     its side within its ring warded while it stands, his ward kept at linger s, so one who walks in later is warded too;
   bleed: a bleed's share of health a second against a boss or a big beast, × big (Rending Chop's 3% took a boss 15-24% a chop);
   stun: a boss or a big beast stunned again within decay s stunned for less, 1/(1 + dr × the stuns before), and a big one × big;
   tell: a foe's weapon art (not your side's) shows itself t s before it lands (by id, the heavy ones longest), raised high and its
     bar filling, broken by a stun as a chant is (castAbility); on: false, they land at once as before */
const SKILL_RULES={banner:{linger:.3},bleed:{big:1/3},stun:{dr:.6,decay:5,big:.4},
  tell:{on:true,look:'raise',t:{skull:.35,shadow:.3,rend:.25,impale:.25,crescent:.25,rush:.25,flurry:.2}}};
const LORD_CHANT={on:true,lv:3,lord:{human:'banner',dwarf:'quake',elf:'heal',orc:'quake'},chief:'quake',big:{lv:7,human:'heal',dwarf:'banner',elf:'nova',orc:'fireball',chief:'fireball'}};
// (its time in its description, from the table: the skill tree, the slots, a companion's page)
for(const id in SKILL_CHANT)if(HERO_SKILLS[id])HERO_SKILLS[id].d+=' Takes '+SKILL_CHANT[id].t+' s to '+(SKILL_CHANT[id].look==='chant'?'chant':'ready')+'.';
// (the old name: the characters' skills and the traits, one list)
const ABILITIES={...HERO_SKILLS,...TRAITS};
const abilityText=(id,s)=>{const d=ABILITIES[id].d;return typeof d==='function'?d(s):d};
// a unit's traits (by its numbers)
const traitsOf=s=>{const x=s.traits||[];return [...Object.keys(TRAITS).filter(id=>TRAITS[id].has(s)&&!x.includes('-'+id)),...x.filter(id=>TRAITS[id]&&!TRAITS[id].has(s))]};
