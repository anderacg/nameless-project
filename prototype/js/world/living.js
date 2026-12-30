'use strict';
/* ---------- the family of what is on the map (the owner, 2026-12-25: "Can you just make a global class of things spawn in the
   game? ... living things >> human, monsters, etc."). One base, WorldObject (worldobject.js: where it is, seen, picked, met,
   drawn), and under it two branches:
     Living    whatever lives and moves: its kind of life (kin), whether it is on the wing (flies), its step by the map's rules
               (stride: world.js walk, which asks the one list of what stands, footgrid.js FootWalk)
       Person    one man or woman afoot: a worker, a townsman, a camp's dweller, a guard, a giver, the watch on a wall or a round
       Party     a band under one point (parties.js): people, or Monster (monsters.js): beasts and monsters
       Herd      animals of one kind (critters.js); HunterBand, Refugees: people on the road
     Fixture   what stands or lies where it is: a holding, an estate, a house, a site, a spot, a carcass, remains
   Left on the base, neither: a ship (a hull on the water by its own rule), a fight and a happening (events, not things), a
   fighter's figure in a fight on the map (worldcombat.js WorldFigure: its unit's, the battle's own classes under it).
   Not of the family, on purpose: what is only drawn (the view's hares, birds, butterflies and fish, gfx/ambient.js; your pets,
   world/pets.js: a list of records drawn round you): never met, never in the way, nothing of theirs to own.
   Adding a kind: extend the branch it belongs to; give it mapKind, here, and what differs. No Math.random */
class Living extends WorldObject{
  // its kind of life: 'people', 'beast' or 'monster'
  get kin(){return 'people'}
  get living(){return true}
  /* whose he is, asked of anyone the same way (the owner, 2026-12-30: "make sure that each unit in cluding guards use the same class
     and link to the same faction logics"): ofHolding: the holding he is of, if any; faction: his realm (fac, his own or his army's,
     else that holding's owner; null: no realm's); isFoe: whether he is your enemy now: a holding's man by his holding (siege.js foeAt:
     its realm hostile, or its free folk angry), the rest by their realm (realms.js hostileTo); bands and beasts always */
  get ofHolding(){return null}
  get faction(){return this.fac??this.ofHolding?.owner??null}
  get isFoe(){const t=this.ofHolding;return t?foeAt(t):hostileTo(this.faction)}
  // (on the wing: over what stands, rock and ledges; world.js walk, footgrid.js FootWalk.minds)
  get flies(){return false}
  // a step of dist px toward (dx, dy) by the map's rules of a step; ok: a rule of its own beside them; foot: its goal for the way
  // round a thing (false: not held to the list). True: stepped
  stride(dx,dy,dist,ok,foot){return walk(this,dx,dy,dist,ok,foot)}
}
class Person extends Living{
  // (his realm: his holding's owner; one of an army's men, that army's: wallwatch.js WatchMan)
  get fac(){return this.ofHolding?.owner??null}
}
class Fixture extends WorldObject{
  get living(){return false}
}
