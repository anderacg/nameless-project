'use strict';
/* ---------- letters of state: their numbers (world/dispatches.js Dispatches; doc/LETTERS_DESIGN.md; the owner, 2026-12-19: "Once
   you encounter a lord you can send a message to them for declare a war etc. same goes for them … the message should take time to
   travel like base on distance") ---------- */
const DISPATCH={
  // a courier: a rider's pace (worldlog.js WORLD_LOG.tiles a day), road times the straight way (the roads wind), at least minHours;
  // cost in gold
  courier:{cost:12,road:1.3,minHours:3},
  // a messenger bird: pace times a rider's, straight, at least minHours; from a loft (a holding of tier loft or more) within reach
  // tiles of you, to a loft (the realm's court); cost in gold
  bird:{cost:4,pace:3,minHours:1,loft:3,reach:4},
  // war declared by a free company (by letter, or to a lord's face): honour lost with the realm, its hostility in days
  war:{honor:5,days:60},
  // peace offered by a free company: their odds (base, + honour with them × honor, + siege while you besiege one of theirs), in min..max
  peace:{base:.3,honor:.005,siege:.2,min:.05,max:.9},
  // their offers wait for your answer this many days
  answer:5,
  // the realms' own letters, a day's chance each: war on a free company you are honor or worse with; peace once at war (or hostile
  // with that many days left) after days; an alliance to the realm you rule from one at peace with a foe in common
  ai:{war:{honor:-30,chance:.05},peace:{after:8,chance:.06},ally:{chance:.04}},
  // the words of each kind (a letter's line in the Letters page and the log)
  says:{war:'a declaration of war',peace:'an offer of peace',ally:'an offer of alliance',yes:'an acceptance',no:'a refusal'}
};
