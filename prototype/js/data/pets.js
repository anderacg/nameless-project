'use strict';
/* ---------- data: pets (the owner, 2026-12-03: "Can you make a pet system? Like having birds flying around you, you can capture them in
   a wild as well"; world/pets.js Pets, gfx/pets.js PetFlock) ----------
   The birds of the map's ambient life (gfx/ambient.js) are the ones you can catch: a pecking flock's sparrows, a wood's pigeons, the
   frost's ravens, an owl gliding by at night. Held on the action ring near one, Lure it: a bait from your stores (bait: a good), a roll
   (odds: base, + hunt × your Hunting, most at most; one roll of the content's stream 'pets'), and it is yours, or the flock scatters.
   PETS[species]: n its name, ambient: the ambient kinds it is caught from, bait the good it takes, odds, perk: what it gives while it
   flies with you (fx: stat bonuses as a tree node's, summed into state.js tmOf for your hero; lead: hours more that game trails read as
   leads, world/huntleads.js), d its words. names: the names it may be given (by the same stream) */
const PETS={
  sparrow:{n:'Sparrow',ambient:['peck'],bait:'grain',odds:{base:.45,hunt:.004,most:.9},fx:{morale:1},perk:'Its chatter keeps spirits up: morale never falls below 1 more.',
    d:'A small brown bird of the fields and hedges. Bold once fed.',names:['Pip','Wren','Tuck','Fenn','Chip','Bramble']},
  pigeon:{n:'Wood pigeon',ambient:['peck'],bait:'grain',odds:{base:.4,hunt:.004,most:.88},fx:{travel:.02},perk:'It finds the way home: your band travels 2% faster.',
    d:'A grey pigeon of the woods. It always knows where it came from.',names:['Ash','Dove','Mossy','Slate','Coo','Pebble']},
  raven:{n:'Raven',ambient:['peck'],bait:'meat',odds:{base:.25,hunt:.005,most:.8},fx:{vis:.03},lead:6,perk:'Sharp eyes: you see 3% farther, and game trails stay leads 6 hours longer.',
    d:'A black raven of the cold lands, clever and watchful. It follows hunters for the scraps.',names:['Huginn','Soot','Corvin','Morrow','Ink','Rook']},
  owl:{n:'Owl',ambient:['owl'],bait:'meat',odds:{base:.2,hunt:.005,most:.75},fx:{vis:.04},lead:3,perk:'Eyes for the dark: you see 4% farther, and game trails stay leads 3 hours longer.',
    d:'A pale owl of the night woods. Silent on the wing.',names:['Moth','Hush','Pale','Ember','Sable','Willow']}};
/* the rules: reach px from your band a bird may be lured (its flock beyond its scare reach, so it has not flown), most pets kept,
   out at once (those flying with you: the rest wait in their cage, giving nothing), release: a pet let go flies off.
   fly (gfx/pets.js): each pet out circles your band r px round it [from, to], alt px up, spin radians a second, at most speed px a
   second as it catches up; land: s your band stands still before they come down round you (perch r px), the owl keeps circling */
const PET_RULES={reach:110,most:8,out:3,
  fly:{r:[12,22],alt:[14,26],spin:[.9,1.4],speed:70},land:{after:3,r:[6,12]}};
