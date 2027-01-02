'use strict';
/* ---------- a person's body in 3D (Rig3D): his joints, his body, clothes and gear as low-poly pieces in flat colours, each piece
   on one joint, and how he stands, walks and strikes (pose). Dressed from the look his sprite is dressed from: his clothes and
   his helm are the paper doll's parts (dollfigs.js dollParts), each with a shape here (RIG_WEAR, RIG_HEAD), so what the sprite
   wears the model wears; his body armour and his helm each in a shape of its own besides (RIG_SUIT, RIG_HELM: a kind's, a named
   piece's). Your hero's own (hero3d.js) and everyone else's (unit3d.js, fewer faces). The bind pose faces +Z ---------- */
/* builds: a body beside your hero's, by part [across, up, deep]: hips and legs, trunk, head, arms; gear: what he holds. man: a
   soldier's (his sprite is broader than your hero's); your hero's own is all ones, an elf's drawn out as an elf's build is beside
   a man's, a stouter people's its soldiers' (rigOwn). A dwarf stands .78 of a man (2026-12-30: the dwarves' height shows): his
   legs and his trunk short, as broad as he was, his head a man's, his arms long (both hands must reach a haft in every blow,
   tests/blows3d.js). stoop: how far bent forward he goes (rad)
   stands: how tall a people stands beside a man, bare-headed: what its build's numbers up come to (tests/armourshapes.js holds
   them to it); hemClear: how far over the ground a long cape ends at the lowest (a dwarf's would drag)
   rest: how his weapon leans in his hand, by its kind of hold (weapons.js holdKind; 0 upright, a quarter turn level before him)
   long: a pole's reach over his hand and under it (the owner, 2026-12-23: "The spear should be longer": a man and a half long, a
   pike near two men); blade: a blade's, an axe's or a hammer's
   detail: what a piece's rings are cut to at each level: corners across a trunk or a head, across a limb, most rings */
const RIG3D={
  builds:{
    human:{leg:[1.26,.97,1.16],body:[1.3,.98,1.18],head:[1.32,1.16,1.24],arm:[1.26,.98,1.16]},
    elf:{leg:[1.1,1.05,1.06],body:[1.14,1,1.08],head:[1.22,1.1,1.16],arm:[1.1,1.02,1.06]},
    dwarf:{leg:[1.46,.6,1.32],body:[1.5,.84,1.4],head:[1.42,1.1,1.32],arm:[1.42,.96,1.28]},
    orc:{leg:[1.36,.95,1.24],body:[1.48,1.02,1.34],head:[1.36,1.08,1.28],arm:[1.48,1.06,1.34],stoop:.1},
    goblin:{leg:[1,.68,.96],body:[1.04,.76,.98],head:[1.38,1.06,1.26],arm:[.98,.84,.94],gear:.82,stoop:.12},
    hobgoblin:{leg:[1.24,.96,1.14],body:[1.34,.98,1.22],head:[1.34,1.1,1.24],arm:[1.3,1.02,1.12],stoop:.06},
    skeleton:{leg:[.62,1,.6],body:[1,1,.82],head:[1.12,1.1,1.12],arm:[.6,1,.6]},
    ghoul:{leg:[.84,.86,.84],body:[1,.86,.92],head:[1.14,1.02,1.1],arm:[.84,1.08,.84],stoop:.3},
    wraith:{leg:[1,1,1],body:[1.08,1.02,1.04],head:[1.2,1.12,1.16],arm:[1,1.04,1]},
    // (a troll, drawn 1.5 of a man: beast3d.js TROLL)
    troll:{leg:[2.1,.82,2.2],body:[2,1.06,2.5],head:[1.85,1.2,1.75],arm:[2.1,1.22,2],gear:1.2,stoop:.36}
  },
  rest:{blade:2.3,hafted:.42,heavy:.3,pole:.16,lance:.2,club:1.72},
  long:{spear:[14.8,6],pike:[21.5,7],javelin:[9,4.2],lance:[16.4,4.6],staff:[8.6,5.4],hoe:[8,4.6],pick:[6,4.6],crook:[9.6,5],rod:[10.6,4.6]},
  blade:{dagger:2.98,sword:6.52,great:9.6,cleaver:4.6,club:7,axe:6.2,bigaxe:7.8,hammer:6.2},
  stands:{dwarf:.78},hemClear:1.3,
  detail:[[8,8,9],[6,4,9],[4,4,3]],legs:7,joints:24
};
/* a step's numbers, walking and running (Rig3D stride; the owner, 2026-12-22: "Can you design movement animations to be more
   fluid? Like running animations"): lengths in his leg's, turns in rad, shares of a stride. len: how far a foot is carried on the
   ground from before him to behind him; down: the share of a stride it is down (under half, a runner: off the ground between his
   feet); lift: how high it is lifted on its way forward, early: how soon (under 1, his heel up behind him first), kick: how far
   it goes on behind him as it leaves the ground and reaches before him ere it comes back to land; sit: how far his hips ride
   under his legs' full length (enough that his leg reaches the ground where his foot lands), bob: how they rise over a planted
   foot (a walker's), dip: how they sink on it and hop: how they rise off the ground between two (a runner's), sway: to the
   planted foot's side, in: his feet set nearer the line he goes along; twist: his
   hips turned with his forward leg, counter: his shoulders against them; lean: forward, nod: his trunk dipped as a foot lands;
   heel, toe: his foot turned up as it lands and down as it leaves; arm: a free arm's swing, armed: the share of it an arm with a
   weapon or a shield keeps, elbow: its bend, pump: more bent as it comes forward; hem: his cloak's toss */
const GAIT={
  walk:{len:.8,down:.62,lift:.12,early:1,kick:0,sit:.06,bob:.032,dip:0,hop:0,sway:.035,in:.15,twist:.12,counter:.1,lean:.03,nod:.015,heel:.3,toe:.45,arm:.42,armed:.45,elbow:.28,pump:.12,hem:.04},
  run:{len:.78,down:.36,lift:.42,early:.72,kick:.14,sit:.08,bob:0,dip:.06,hop:.035,sway:.02,in:.45,twist:.2,counter:.2,lean:.22,nod:.04,heel:.1,toe:.8,arm:.85,armed:.5,elbow:1.25,pump:.35,hem:.1},
  // (setting off and pulling up: his step grown to its full and back in t s, in n shares (a soldier's: a stance each, 'walk:1'))
  ease:{t:.16,n:2}
};
const RIG_GOLD='#e9b950',RIG_SLIT='#161a27',RIG_BONE='#ece4cc',RIG_RUNE='#8cf1eb',RIG_WHOLE={leg:[1,1,1],body:[1,1,1],head:[1,1,1],arm:[1,1,1]};
// (a build made stouter, by part: b, a table's (gfx/spritebake.js SPRITE_BAKE.bold))
const rigBold=(B,b)=>{const q={...B};for(const k of ['leg','body','head','arm'])q[k]=B[k].map((v,i)=>v*b[k][i]);return q};
/* (your hero's own build, of his people: a man's his own slender cut, all ones; an elf's that cut drawn out as an elf's build is
   beside a man's, slighter and taller; a dwarf's, an orc's and any other's as its soldiers', stout as they are) */
const rigOwn=race=>{const B=RIG3D.builds,H=B.human,E=B[race];if(race&&race!=='human'&&race!=='elf')return E||H;const q={...(E||H)};for(const k of ['leg','body','head','arm'])q[k]=(E||H)[k].map((v,i)=>v/H[k][i]);return q};
// (a material's colour between its ramp's tones, light to dark: t 0 to 3)
function rigTone(m,t){const R=pal(m),i=Math.max(0,Math.min(3,Math.floor(t))),f=t-i;if(f<=0||i>2||R[i][0]!=='#'||R[i+1][0]!=='#')return R[i];
  const v=(c,k)=>parseInt(c.slice(1+k*2,3+k*2),16);return'#'+[0,1,2].map(k=>Math.round(v(R[i],k)*(1-f)+v(R[i+1],k)*f).toString(16).padStart(2,'0')).join('')}

// (what of a look his body is built from, as one string; armorStyle, helmStyle: a named piece's own, RIG_SUIT, RIG_HELM)
const RIG_KEYS=['race','skin','hair','hairStyle','shortHair','beard','beardStyle','helm','helmStyle','helmC','hood','outer','inner','team','armor','armorStyle','harness','robe','surcoat','tabard','outlaw','sleeves','cape','band','legs','legsC','feetC','handsC','beltC','bareTop','weapon','weaponStyle','wand','temper','tome','offTorch','offShield','offWeapon','offStyle','shield','quiver','slung','load'];
const rigKey=L=>{let s='';for(const k of RIG_KEYS){const v=L[k];s+=(v==null||v===false?'':typeof v==='object'?JSON.stringify(v):v)+'|'}return s+(L.cloth?JSON.stringify(L.cloth):'')+(L.sig?JSON.stringify(L.sig):'')+(L.mount&&L.cloth?.cut?'|rider':'')};

/* what each of the doll's parts on his body does here: to w, what covers him by region (trunk, hips, thigh, shin, foot, upper and
   fore arm, hand: a material each) and how it is made (weave: the trunk's; pauldron, cuff, long), or a piece of its own (later: laid
   when his body is). m its material, x its extras (dark: a tone darker; rows, cover: how far it reaches, as the doll has them) */
const RIG_WEAR={
  shoes(w,m){w.foot=m},
  boots(w,m){w.foot=w.boot=m},
  hose(w,m,x){if(x?.cover==='k')w.greave=m;else w.hips=w.thigh=w.shin=m},
  gauntlets(w,m){w.hand=w.gaunt=m},
  shirt(w,m){w.trunk=w.upper=w.fore=m},
  vest(w,m){w.trunk=w.vest=m},
  tunic(w,m,x){w.trunk=w.hem=m;if(!x)w.upper=m},
  mail(w,m){w.trunk=w.upper=w.hem=m;w.weave='mail'},
  scale(w,m){w.trunk=w.upper=w.hem=m;w.weave='scale';w.pauldron=m},
  plate(w,m){w.trunk=w.upper=w.fore=w.hand=w.gaunt=w.greave=m;w.weave='plate';w.pauldron=m},
  robe(w,m){w.trunk=w.upper=w.fore=m;w.robe=m},
  belt(w,m){w.belt=m},
  sash(w,m){w.sash=m},
  strap(w,m){w.strap=m},
  // (the side's colour: a skirt under his armour's hem, a panel on his chest, a knight's surcoat to his knees)
  tabard(w,m,x){const [a,b]=x?.rows||[4,8];if(a>=9)w.skirt=m;else w.panel=[m,b>8]},
  cross(w,m){w.cross=m},
  loin(w,m){w.loin=m},
  cloak(w,m){w.cloak=m},
  armband(w,m){w.band=m},
  mantle(w,m){w.mantle=m},scarf(w,m){w.scarf=m},satchel(w,m){w.satchel=m}
};
/* what is on his head: each of the doll's parts as pieces on his head's joint (r the rig, M its material, L his look). HIDES: which
   cover his hair, and which his face */
const RIG_HEAD={
  // (a cap of steel or cloth: a low bowl and its band)
  cap(r,M){const b=r.head;r.round(b,M,.6,[[14.95,2.35,2.44],[15.72,2.27,2.4],[16.3,1.4,1.66],[16.5,.5,.7]]);r.round(b,M,1.5,[[14.8,2.42,2.52],[15.12,2.44,2.54]])},
  // (a kettle hat: its bowl on a broad brim)
  kettle(r,M){const b=r.head;r.round(b,M,.5,[[15.1,2.3,2.4],[15.85,2.15,2.3],[16.5,1.1,1.3],[16.62,.3,.4]]);r.round(b,M,1.3,[[14.86,3.5,3.6],[15.2,2.4,2.5]]);r.round(b,M,2.3,[[13.6,2.05,1.5,0,-.4],[15,2.2,1.8,0,-.3]])},
  // (a great helm: his whole head in it, its slit, its breaths and the cross piece before it)
  great(r,M){
    const b=r.head,crown=r.troop&&r.detail===1?[[16.44,1.48,1.68]]:[[16.3,1.7,1.9],[16.44,.7,.9]];
    r.round(b,M,.7,[[13.3,1.9,2.1,0,.1],[14.3,2.4,2.6,0,.06],[15.7,2.42,2.56],...crown]);
    r.box(b,'#161a27',0,14.93,1.16,1.86,.34,.36);r.fine(()=>{r.box(b,rigTone(M,0),0,14.35,1.32,.24,1.6,.16);for(const s of [-1,1])r.box(b,'#161a27',s*.55,14.1,1.26,.2,.5,.16)});r.round(b,M,1.6,[[15.3,2.5,2.64],[15.52,2.5,2.64]])},
  // (mail over his head and shoulders, his face out of it)
  coif(r,M){const b=r.head;r.round(b,M,1.4,[[13.1,2.7,2.3,0,-.05],[13.9,2.3,2.05,0,-.22],[15.1,2.35,2.15,0,-.2],[16.05,2,2.1,0,-.04],[16.42,1,1.2]]);r.round(b,M,.8,[[15.35,2.38,2.4,0,-.02],[15.7,2.3,2.34]])},
  hood(r,M){const b=r.head;r.round(b,M,1.4,[[12.9,2.9,2.4,0,-.1],[13.9,2.35,2.1,0,-.3],[15.2,2.5,2.3,0,-.22],[16.1,2.05,2.3,0,-.12],[16.72,.8,1.2,0,-.5]]);r.round(b,M,.7,[[15.35,2.5,2.62],[15.95,2.1,2.5,0,.02]]);
    for(const s of [-1,1])r.box(b,rigTone(M,1),s*1.02,14.5,.52,.34,1.7,.7);r.fine(()=>r.round(b,M,2.2,[[15.6,1,.9,0,-1.3],[16.5,.4,.4,0,-1.7]]))},
  bandana(r,M){const b=r.head;r.round(b,M,.7,[[15.1,2.3,2.42],[15.9,2.2,2.36],[16.34,1.3,1.6]]);r.box(b,rigTone(M,2),.3,14.7,-1.3,.5,1,.3)},
  bandage(r,M){r.round(r.head,M,.6,[[14.98,2.28,2.38],[15.62,2.3,2.4]])},
  circlet(r,M){r.round(r.head,M,.7,[[15.12,2.36,2.5],[15.42,2.36,2.5]]);r.box(r.head,rigTone(M,0),0,15.5,1.24,.4,.5,.2)},
  crown(r,M){const b=r.head;r.round(b,M,.8,[[15.3,2.36,2.48],[15.75,2.4,2.52]]);for(const [x,z] of [[0,1.15],[1.05,0],[-1.05,0],[0,-1.15]])r.box(b,rigTone(M,0),x,16.05,z,.42,.7,.42)},
  // (a wizard's: a broad brim, a tall crown bent back)
  wizard(r,M){const b=r.head;r.round(b,M,2,[[15.1,3.9,4],[15.36,2.5,2.6]]);r.round(b,M,1.1,[[15.3,2.4,2.5],[16.9,1.6,1.7,0,-.12],[18.1,.9,.9,0,-.5],[18.9,.25,.25,0,-1.1]]);r.round(b,RIG_GOLD,0,[[15.36,2.5,2.6],[15.66,2.36,2.46]])},
  hat(r,M){const b=r.head;r.round(b,M,1.6,[[15.2,3.5,3.7],[15.42,2.5,2.6]]);r.round(b,M,.8,[[15.4,2.3,2.4],[16.6,2,2.1]])},
  // (a shaman's skull of a beast over his brow)
  skull(r,M){const b=r.head;r.round(b,M,.5,[[14.9,2.2,2.3,0,.15],[15.7,2.4,2.6,0,.1],[16.4,1.6,1.9]]);r.form(b,rigTone(M,1),[[14.55,.9,1,0,1.4],[15.3,1.4,1.1,0,1.1]]);for(const s of [-1,1])r.box(b,'#1a1c26',s*.55,15.35,1.36,.42,.42,.16)},
  /* (a pelt with the beast's own head over his: a wolf's long muzzle and pricked ears, a bear's broad head, short muzzle and round
     ears. ear: how tall, ew: how broad; mw, md: its muzzle across and forward; g: its head broader) */
  peltWolf(r,M){RIG_HEAD.pelt(r,M,.9,.62,1.1,1.7,0)},peltBear(r,M){RIG_HEAD.pelt(r,M,.42,.95,1.7,1,.35)},
  pelt(r,M,ear,ew,mw,md,g){const b=r.head;r.round(b,M,1.3,[[12.8,3.1,2.4,0,-.4],[14,2.5,2,0,-.5],[15.3,2.5+g,2.4+g,0,-.15],[16.5,2+g,2.1+g,0,.05]]);r.form(b,rigTone(M,.7),[[15.4,mw+.2,md,0,.7+md/2],[16.1,mw-.1,md-.2,0,.7+md/2]]);r.box(b,'#1a1c26',0,15.9,.76+md,.4,.3,.2);
    for(const s of [-1,1])r.form(b,rigTone(M,.4),[[16.2,ew,.4,s*(.8+g/2),-.1],[16.4+ear,ew*.26,.16,s*(.95+g/2),-.1]],0)},
  // (a crest over a helm: the side's colour, front to back)
  crest(r,M){r.form(r.head,rigTone(M,1),[[16.1,.46,2.3,0,-.2],[17.1,.4,2.7,0,-.35],[17.7,.24,1.7,0,-.6]],0);r.fine(()=>r.form(r.head,rigTone(M,2),[[14.4,.34,.5,0,-1.7],[16.9,.4,.8,0,-1.5]],0))},
  horns(r,M){for(const s of [-1,1]){r.form(r.head,rigTone(M,1.4),[[15.35,.42,.62,s*1.15],[15.85,.5,.5,s*1.75]],0);r.form(r.head,rigTone(M,.5),[[15.65,.5,.5,s*1.72],[16.5,.36,.36,s*2],[17.25,.1,.1,s*1.86]],0)}},
  feather(r,M){r.form(r.head,rigTone(M,1),[[15.7,.2,.5,1.05,-.4],[17.2,.16,.6,1.25,-1],[18,.06,.1,1.3,-1.4]],0)},
  mohawk(r,M){r.form(r.head,rigTone(M==='hair'?r.L.hair:M,.8),[[15.9,.5,2.2,0,-.2],[16.9,.36,2.3,0,-.3]],0)},
  braid(r,M){const c=M==='hair'?r.L.hair:M;r.form(r.head,rigTone(c,1.6),[[11.2,.34,.34,0,-1.5],[12.4,.6,.55,0,-1.45],[15,.8,.6,0,-1.1]],0)},
  jaw(r,M){r.form(r.head,rigTone(M,1),[[13.5,1.5,1.2,0,.55],[14.35,2.05,1.5,0,.45]])}
},HIDES={hair:/^(cap|kettle|great|coif|hood|bandana|skull|peltWolf|peltBear|wizard|hat)$/,back:/^(great|coif|hood|peltWolf|peltBear)$/,face:/^great$/};

/* a helm in a shape of its own, by its key: a look's kind of helm (L.helm) where two kinds were one shape of the doll's parts (a
   plumed helm, a dragon's and a griffin's were a great helm crested or horned; a horned one a kettle hat; a straw hat a cap; an
   antlered hood a hood), and each named helm (L.helmStyle: data/gear.js ARMOR_STYLES head, a beast's piece). M its material, C its
   second part's (a crest's cloth, its horns). A key not here is its doll's parts (RIG_HEAD): a cap, a kettle hat, a great helm,
   a coif. A helm is still told by the doll's part it stands for (HIDES): one that is a great helm there shows no face here.
   rigBascinet: a closed bascinet's pointed skull and the mail hung from it, under a visor */
const rigBascinet=(r,M)=>{const b=r.head;r.round(b,M,.6,[[14.9,2.4,2.5],[15.9,2.25,2.4,0,-.05],[16.7,1.4,1.6,0,-.2],[17.3,.3,.3,0,-.4]]);r.round(b,M,1.9,[[12.9,3.1,2.7,0,-.25],[14,2.5,2.3,0,-.3],[15,2.44,2.44,0,-.1]])};
const RIG_HELM={
  // (a padded arming cap: a roll at his brow, flaps over his ears, tied under his chin)
  'arming-cap'(r,M){const b=r.head;r.round(b,M,[1,1,1.6],[[14.9,2.36,2.46],[15.7,2.3,2.42],[16.25,1.5,1.7],[16.42,.6,.8]]);r.round(b,M,2.1,[[14.8,2.5,2.6],[15.16,2.5,2.6]]);for(const s of [-1,1])r.box(b,rigTone(M,1.7),s*1.06,14.3,.1,.36,1.3,1.2);r.near(()=>r.box(b,rigTone(M,2.5),0,13.62,.75,1.5,.2,.5))},
  // (a nasal helm: a pointed skull, a bar down his nose)
  nasal(r,M){const b=r.head;r.round(b,M,.6,[[15,2.36,2.46],[15.75,2.2,2.3],[16.6,1.2,1.3],[17.25,.24,.24]]);r.round(b,M,1.6,[[14.82,2.44,2.54],[15.14,2.46,2.56]]);r.box(b,rigTone(M,.3),0,14.5,1.24,.36,1.3,.2)},
  // (a sallet: a round skull drawn out to a tail over his neck, its keel)
  sallet(r,M){const b=r.head;r.round(b,M,.6,[[15,2.6,3,0,-.2],[15.5,2.46,2.7,0,-.1],[16.1,2,2.2],[16.45,.9,1.1]]);r.round(b,M,1.2,[[14.1,1.9,1.2,0,-2],[15.05,2.5,1.6,0,-1.35]]);r.near(()=>r.round(b,M,1.6,[[14.9,2.68,3.08,0,-.2],[15.16,2.64,3.04,0,-.2]]));r.fine(()=>r.form(b,rigTone(M,.1),[[16,.24,2,0,-.1],[16.6,.16,1.4,0,-.1]],0))},
  // (an open bascinet: a tall pointed skull, mail hung from it to his shoulders, his face out of it)
  'open-bascinet'(r,M){const b=r.head;r.round(b,M,.6,[[15,2.4,2.5],[15.9,2.25,2.4,0,-.05],[16.7,1.4,1.6,0,-.2],[17.3,.3,.3,0,-.4]]);r.round(b,M,1.9,[[12.9,3.1,2.7,0,-.25],[14,2.5,2.3,0,-.38],[15.05,2.44,2.4,0,-.3]])},
  // (a dwarf's forge helm: a flat pot, its rim, plates down his cheeks, a comb)
  'forge-helm'(r,M){const b=r.head;r.round(b,M,.8,[[14.95,2.5,2.6],[16.05,2.5,2.6],[16.35,1.9,2]],.22);r.round(b,M,1.8,[[14.8,2.6,2.7],[15.2,2.6,2.7]],.22);for(const s of [-1,1])r.box(b,rigTone(M,1.2),s*1.1,14.2,.35,.34,1.5,1.3);r.form(b,rigTone(M,.2),[[16.2,.4,2.5],[16.75,.3,2]],0)},
  // (a knight's closed helm: a round skull, its visor a snout under the sight, a rim at his throat)
  'closed-knight-helm'(r,M){const b=r.head;r.round(b,M,.7,[[13.35,2.1,2.2,0,.1],[14.2,2.45,2.6,0,.08],[15.5,2.45,2.6],[16.2,1.8,2],[16.5,.7,.9]]);r.round(b,M,.3,[[14.15,1.6,1,0,1.15],[14.7,1.7,1.7,0,1.15],[15.3,1.6,1,0,1.02]]);r.box(b,RIG_SLIT,0,15.47,1.27,1.6,.22,.16);r.near(()=>r.round(b,M,1.6,[[13.3,2.5,2.5,0,.1],[13.7,2.3,2.4,0,.1]]))},
  'great-helm'(r,M){RIG_HEAD.great(r,M)},
  // (a barrel helm: a tall drum, flat and wide at its top, its cross piece and its breaths)
  'barrel-great-helm'(r,M){const b=r.head;r.round(b,M,.8,[[13.2,2.3,2.45,0,.06],[14.6,2.55,2.7,0,.04],[16.35,2.66,2.8],[16.5,2.1,2.25]],.3);r.box(b,RIG_SLIT,0,15,1.3,1.9,.3,.3);r.box(b,rigTone(M,.1),0,14.6,1.4,.28,2.6,.16);r.near(()=>{r.round(b,M,1.7,[[16.1,2.72,2.86],[16.4,2.72,2.86]],.3);for(const s of [-1,1])for(const y of [13.9,14.3])r.box(b,RIG_SLIT,s*.6,y,1.34,.2,.2,.16)})},
  // (a banded helm: a sugarloaf, a bright band riveted round it at his brow and his chin, another over its crown)
  'rivet-banded-helm'(r,M){const b=r.head;r.round(b,M,1.1,[[13.3,2,2.2,0,.1],[14.4,2.45,2.62,0,.05],[15.6,2.4,2.56],[16.45,1.5,1.7],[16.95,.4,.5]]);r.box(b,RIG_SLIT,0,14.98,1.2,1.8,.26,.3);for(const y of [14.35,15.45])r.round(b,M,.1,[[y,2.58,2.74,0,.04],[y+.26,2.56,2.72,0,.04]]);r.near(()=>r.form(b,rigTone(M,.1),[[15.6,.3,2.7],[16.9,.24,.8]],0))},
  // (a fluted helm: three ridges fanned over its skull, its visor in two folds)
  'fluted-knight-helm'(r,M){const b=r.head;r.round(b,M,[.3,.8,1],[[13.35,2.1,2.2,0,.1],[14.2,2.45,2.6,0,.08],[15.5,2.45,2.6],[16.2,1.8,2],[16.5,.7,.9]]);for(const y of [14.05,14.6])r.round(b,M,.2,[[y,1.5,.8,0,1.2],[y+.27,1.7,1.5,0,1.2],[y+.54,1.5,.8,0,1.2]]);r.box(b,RIG_SLIT,0,15.47,1.27,1.6,.2,.16);
    for(const x of [-.7,0,.7])r.form(b,rigTone(M,.1),[[15.9-Math.abs(x)*.3,.2,2.2,x,-.1],[16.75-Math.abs(x)*.5,.14,1.3,x,-.1]],0)},
  // (an elf's leaf helm: tall and leaning back to a point, its visor a leaf over his face, a gold vein up it)
  'leaf-visor-helm'(r,M){const b=r.head;r.round(b,M,.5,[[13.5,1.9,2.1,0,.1],[14.5,2.34,2.45,0,.05],[15.8,2.2,2.4,0,-.1],[16.9,1.2,1.6,0,-.45],[17.7,.3,.5,0,-1]]);r.form(b,rigTone(M,0),[[13.8,.4,.4,0,1.25],[14.75,1.7,.7,0,1.25],[15.7,.5,.4,0,1.1]],0);r.box(b,RIG_SLIT,0,14.95,1.5,1.3,.18,.3);r.near(()=>r.form(b,RIG_GOLD,[[15.7,.2,.3,0,1.2],[17,.16,1.6,0,-.3],[17.9,.1,.6,0,-1.1]],0))},
  // (an orc's tusked helm: squat, its jaw thrust out, a brow over its sight, two tusks up from the jaw)
  'tusked-closed-helm'(r,M){const b=r.head;r.round(b,M,1.1,[[13.3,2.4,2.6,0,.4],[14.1,2.6,3,0,.32],[15.3,2.5,2.62],[16.15,1.9,2.1],[16.4,1,1.2]],.3);r.box(b,RIG_SLIT,0,15,1.22,1.9,.26,.3);r.round(b,M,.4,[[15.25,2.6,2.8,0,.1],[15.6,2.56,2.7,0,.05]],.3);
    for(const s of [-1,1])r.form(b,'#ffe3ad',[[13.7,.44,.44,s*.85,1.7],[14.5,.3,.3,s*1.05,1.95],[15.3,.08,.08,s*1.15,1.9]],0)},
  // (a visored bascinet: the pointed skull and its mail, a round visor before his face, its sight and its breaths)
  'visored-bascinet'(r,M){const b=r.head;rigBascinet(r,M);r.round(b,M,.2,[[13.7,1.7,1.2,0,.75],[14.5,1.7,1.9,0,.8],[15.3,1.7,1.2,0,.7]]);r.box(b,RIG_SLIT,0,14.9,1.66,1.3,.2,.2);r.near(()=>{for(const s of [-1,1])r.box(b,RIG_SLIT,s*.4,14.2,1.62,.18,.18,.2)})},
  // (a closed sallet: the sallet and its tail over a bevor round his chin, the dark of its sight between them)
  'closed-sallet'(r,M){const b=r.head;r.round(b,M,1,[[13.2,2.3,2.3,0,.15],[14.2,2.6,2.6,0,.2],[14.55,2.4,2.4,0,.15]]);r.box(b,RIG_SLIT,0,14.7,.05,2,.5,2.1);r.round(b,M,.6,[[14.85,2.7,3,0,-.15],[15.4,2.5,2.75,0,-.1],[16.1,2,2.2],[16.45,.9,1.1]]);r.round(b,M,1.2,[[14.1,1.9,1.2,0,-2],[14.95,2.5,1.6,0,-1.35]])},
  // (a beaked bascinet: its visor drawn out to a long snout)
  'beaked-bascinet'(r,M){const b=r.head;rigBascinet(r,M);r.form(b,rigTone(M,.2),[[13.8,1.7,.9,0,.85],[14.55,.7,2.5,0,1.55],[15.3,1.7,.9,0,.8]]);r.box(b,RIG_SLIT,0,15.05,1.3,1.3,.18,.2)},
  // (an orc's war mask: a flat plate before his face, slit for his eyes and his breath, on a cap spiked along its ridge)
  'slit-mask-helm'(r,M){const b=r.head;r.round(b,M,1.2,[[13.6,2.2,2.3,0,.05],[14.6,2.5,2.6],[15.8,2.4,2.5],[16.4,1.4,1.6]]);r.form(b,rigTone(M,.4),[[13.4,1.5,.3,0,1.3],[14.3,2.2,.34,0,1.36],[15.7,2.3,.34,0,1.3]],.2);for(const y of [14.2,14.6,15])r.box(b,RIG_SLIT,0,y,1.5,y>14.8?1.7:.9,.16,.12);
    r.near(()=>{for(const z of [.6,-.2,-1])r.form(b,rigTone(M,.2),[[16.2,.3,.5,0,z],[17,.06,.1,0,z-.2]],0)})},
  // (a dwarf's horned helm: a round cap, its rim, a bar down his nose, plates down his cheeks, his horns)
  'dwarf-horned-helm'(r,M,C='linen'){const b=r.head;r.round(b,M,.7,[[14.95,2.4,2.5],[15.8,2.3,2.4],[16.35,1.5,1.7],[16.5,.6,.8]]);r.round(b,M,1.6,[[14.8,2.5,2.6],[15.15,2.5,2.6]]);r.near(()=>{r.box(b,rigTone(M,.3),0,14.45,1.24,.36,1.2,.2);for(const s of [-1,1])r.box(b,rigTone(M,1.2),s*1.08,14.25,.4,.3,1.3,1.1)});RIG_HEAD.horns(r,C)},
  // (a horned helm: a dwarf's and a man's as the dwarves'; an orc's a low iron cap, spiked along its ridge, its horns out and forward)
  horned(r,M,C='linen'){const b=r.head;if(r.L.race!=='orc')return RIG_HELM['dwarf-horned-helm'](r,M,C);r.round(b,M,1,[[14.95,2.4,2.5],[15.7,2.3,2.4],[16.2,1.4,1.6]]);r.round(b,M,2,[[14.8,2.48,2.58],[15.1,2.48,2.58]]);
    for(const s of [-1,1])r.form(b,rigTone(C,.8),[[15.2,.6,.6,s*1.2,.2],[15.6,.44,.44,s*1.9,.7],[16.3,.1,.1,s*2.1,1.5]],0);r.near(()=>{for(const z of [.5,-.5])r.form(b,rigTone(M,.3),[[16,.3,.5,0,z],[16.8,.06,.1,0,z]],0)})},
  // (a dwarf's rune helm: square and closed, a gold band of runes round its brow, a sight and a breath cut in a T, a comb)
  'dwarf-rune-helm'(r,M){const b=r.head,q=.2;r.round(b,M,.9,[[13.9,2.4,2.5,0,.06],[15,2.6,2.76,0,.04],[16,2.5,2.6],[16.35,1.7,1.9]],q);r.round(b,RIG_GOLD,.5,[[15.4,2.68,2.84,0,.03],[15.7,2.66,2.8,0,.02]],q);r.box(b,RIG_SLIT,0,14.95,1.32,1.7,.24,.2);r.box(b,RIG_SLIT,0,14.4,1.3,.24,.9,.2);r.form(b,rigTone(M,.2),[[16.2,.5,2.4],[16.8,.4,1.8]],0);r.studs(b,RIG_RUNE,[[0,15.55,1.46]],.24)},
  // (an elf's winged helm: a tall cone, a wing swept up and back from each side)
  'elf-winged-helm'(r,M){const b=r.head;r.round(b,M,.4,[[13.5,1.9,2.1,0,.1],[14.5,2.34,2.45,0,.05],[15.8,2.2,2.35],[16.7,1.3,1.4],[17.4,.3,.3]]);r.box(b,RIG_SLIT,0,14.95,1.2,1.5,.2,.16);r.box(b,RIG_SLIT,0,14.35,1.2,.2,1,.16);for(const s of [-1,1])r.form(b,rigTone(M,0),[[15.2,.2,.9,s*1.2,-.2],[16.7,.16,1.4,s*1.5,-.7],[18,.06,.3,s*1.75,-1.4]],0)},
  // (a closed helm under horns: round, a bar down before its sight)
  closedHorned(r,M,C='linen'){const b=r.head;r.round(b,M,.9,[[13.6,2.3,2.4,0,.08],[14.6,2.55,2.7,0,.05],[15.8,2.45,2.56],[16.3,1.6,1.8],[16.45,.7,.9]],.3);r.box(b,RIG_SLIT,0,14.95,1.3,1.8,.26,.2);r.form(b,rigTone(M,.3),[[13.6,.5,.3,0,1.3],[14.8,.4,.3,0,1.42]],0);RIG_HEAD.horns(r,C)},
  'horned-closed-helm'(r,M,C){RIG_HELM.closedHorned(r,M,C)},
  // (a plumed helm: the knight's closed helm, a plume of his side's colour up from its crown and down his back)
  plume(r,M,C='red'){RIG_HELM['closed-knight-helm'](r,M);r.form(r.head,rigTone(C,1),[[16.3,.5,.6,0,-.3],[17.3,.8,1.5,0,-.9],[18,.5,1.3,0,-1.7],[18.25,.16,.4,0,-2.2]],0);r.fine(()=>r.form(r.head,rigTone(C,2),[[15,.4,.6,0,-2.2],[17.6,.5,1,0,-1.9]],0))},
  // (a dragon helm: a muzzle before his face, horns swept back, spines along its crown)
  dragon(r,M,C='bone'){const b=r.head;r.round(b,M,.8,[[13.35,2.1,2.2,0,.1],[14.2,2.45,2.6,0,.08],[15.5,2.45,2.6],[16.2,1.8,2],[16.5,.7,.9]]);r.round(b,M,.4,[[14,1.6,1,0,1.2],[14.5,1.2,2.1,0,1.5],[15.2,1.7,1,0,1.05]]);r.box(b,RIG_SLIT,0,15.4,1.27,1.5,.2,.16);
    for(const s of [-1,1])r.form(b,rigTone(C,.5),[[15.8,.56,.56,s,-.2],[16.7,.4,.44,s*1.55,-1],[17.5,.1,.1,s*1.7,-2.1]],0);r.near(()=>{for(const z of [.3,-.5,-1.3])r.form(b,rigTone(M,.2),[[16.3,.26,.6,0,z],[17,.06,.1,0,z-.3]],0)})},
  // (a griffin helm: a gold beak hooked down before his face, a crest and a feather swept back from each side)
  griffin(r,M,C='blue'){const b=r.head;r.round(b,M,.7,[[13.35,2.1,2.2,0,.1],[14.2,2.45,2.6,0,.08],[15.5,2.45,2.6],[16.2,1.8,2],[16.5,.7,.9]]);r.form(b,RIG_GOLD,[[13.7,.3,.5,0,1.75],[14.4,1.1,1.7,0,1.5],[15.1,1.7,1,0,1.05]]);r.box(b,RIG_SLIT,0,15.4,1.27,1.5,.2,.16);RIG_HEAD.crest(r,C);
    for(const s of [-1,1])r.form(b,rigTone(C,.6),[[15.4,.16,.8,s*1.25,-.3],[16.6,.12,1,s*1.5,-1],[17.4,.05,.3,s*1.6,-1.6]],0)},
  // (a straw hat: a broad shallow cone, its band)
  straw(r,M){const b=r.head;r.round(b,M,[1.9,1.9,2.4],[[15,4.3,4.4],[15.5,2.3,2.4],[16.2,1.3,1.4],[16.4,.4,.5]]);r.near(()=>r.round(b,M,3,[[15.45,2.36,2.46],[15.7,2.1,2.2]]))},
  // (an antlered hood: a stag's beams up from it, a tine forward and one out from each)
  antlered(r,M,C='#9a6a3a'){RIG_HEAD.hood(r,M);for(const s of [-1,1]){r.form(r.head,rigTone(C,1.2),[[15.5,.44,.44,s*.9,-.1],[16.9,.34,.34,s*1.7,-.3],[18.3,.1,.1,s*2,-.6]],0);r.form(r.head,rigTone(C,.6),[[16.8,.26,.26,s*1.6,-.2],[17.7,.08,.08,s*1.3,.6]],0);r.near(()=>r.form(r.head,rigTone(C,.6),[[17.4,.22,.22,s*1.85,-.45],[18.2,.08,.08,s*2.5,-.2]],0))}}
};
// (how many of a look's doll parts are its helm's, the last of them: dollfigs.js dollParts)
const rigHelmN=L=>{const h=L.helm==='hood'?1:DOLL_HELM[L.helm];return !h?0:Array.isArray(h[0])?h.length:1};

/* a body armour in a shape of its own, by its key: his armour's kind (rigSuit: cloth, leather, mail, scale, plate, a robe), and
   each named armour (L.armorStyle: data/gear.js ARMOR_STYLES body, a beast's or a boss's piece), which were its kind's shape in
   the item's colour. r the rig, w what he wears (RIG_WEAR: a suit may change his sleeves), m his trunk's material. Each lays his
   trunk and what hangs from his belt (Rig3D torso, bands, hang), its collar and its shoulders (collar, shoulders: its own, for
   the pauldrons limbs lays), and its own pieces: the small ones for a near man only (near, studs) */
const RIG_TRUNK=[[8.46,2.91,2.07],[9.46,2.78,2.04],[11.88,3.87,2.63],[12.83,3.75,2.24],[13.29,1.81,1.8]];
const RIG_SUIT={
  // (cloth: a shirt, a vest, rags)
  cloth(r,w,m){r.torso(m,.5)},
  // (a robe: its cowl, a dark band at its foot)
  robe(r,w,m){r.torso(m,.8);r.near(()=>{r.collar(m,1.8,3.1,13.5,12.4);r.round(r.hip,m,2.1,[[.5,4.76,4.06],[1.2,4.56,3.88]])})},
  // (a leather jerkin: its skirt, a darker yoke over his shoulders)
  leather(r,w,m){r.torso(m,.5);r.hang(m,1.1);r.near(()=>r.round(r.body,m,1.6,[[11.95,3.97,2.72],[12.86,3.85,2.33]]))},
  // (a hauberk: its rings in bands, a long skirt split before him, a collar of mail)
  mail(r,w,m){r.bands(m,5,[.85,1.75]);r.hang(m,1.7,5.9,3.95,3.05);r.near(()=>{r.collar(m,2.1,2.9);r.form(r.hip,rigTone(m,2.9),[[5.95,.36,.2,0,1.5],[7.7,.2,.2,0,1.3]],0)})},
  // (scales: rows that flare over the next, two more below his belt)
  scale(r,w,m){r.bands(m,4,[.6,1.1],.42);r.hang(m,1.7,6.4,3.9,3.05);r.near(()=>r.round(r.hip,m,.8,[[7.5,3.8,2.95],[8.9,3.05,2.24]]))},
  // (plate: a breastplate bright before him, its keel, a gorget, a band at his waist, a fauld and tassets under it)
  plate(r,w,m){r.round(r.body,m,[.5,.9,1.1],[[8.5,3,2.2],[9.5,2.95,2.3],[11.2,4,3.1,0,.1],[12.5,4.05,2.75],[13.3,2.1,2]]);
    r.near(()=>{r.hang(m,1.3,7.3,3.75,2.95);r.collar(m,.4,2.7,13.55,12.86);r.box(r.body,rigTone(m,.2),0,11,1.62,.3,2.6,.22);r.round(r.body,m,1.7,[[9.1,3.05,2.4],[9.4,3.02,2.4]]);r.tassets(m,1)})},
  // (a padded jack: three fat rolls of quilting, a roll at his hips and on each shoulder, a thick collar)
  'padded-jack'(r,w,m){w.upper=m;r.bands(m,3,[.6,1.5],0,.3,.3);r.hang(m,1.6,7.2,3.9,3);r.collar(m,1.4,2.7,13.75);r.shoulders(m,.9,[[11.7,1.6,2,.1],[12.5,1.7,2.2,.1],[13.1,1.2,1.5,-.2]])},
  // (a gambeson: a long quilted coat, four rolls to his belt and a skirt to his knees, its sleeves padded to his wrists)
  gambeson(r,w,m){w.upper=w.fore=m;r.bands(m,4,[.7,1.5],0,.22,.18);r.hang(m,[.9,1.2,1.6],5.2,4.3,3.4);r.collar(m,1.5,2.5,13.9);r.near(()=>r.round(r.hip,m,2,[[5.2,4.36,3.46],[5.6,4.24,3.36]]))},
  // (a laced vest: open before him over his shirt, laced across, no skirt)
  'orc-leather-vest'(r,w,m){const c=rigTone(m,1);r.form(r.body,[rigTone(w.upper,.6),c,c],RIG_TRUNK.map(([y,a,d])=>[y,a+.12,d+.12]));r.near(()=>{for(const y of [9.6,10.5,11.4,12.2])r.box(r.body,rigTone(m,2.5),0,y,1.2+(y-9.6)*.07,1.5,.16,.12)})},
  // (studded leather: dark, iron studs in rows on his chest and round its skirt, a cap on each shoulder)
  'orc-studded-leather'(r,w,m){w.upper=m;r.torso(m,1.4,.1);r.hang(m,1.9,6.3,3.8,3);r.shoulders(m,1,[[11.9,1.6,1.9,.05],[12.7,1.7,2.05,.05],[13.1,1,1.4,-.2]]);
    r.studs(r.body,rigTone('iron',0),[-.8,0,.8].flatMap(x=>[[x,10.2,1.26],[x,11.6,1.44]]));r.near(()=>r.round(r.hip,'iron',.4,[[6.5,3.84,3.02],[6.76,3.78,2.98]]))},
  // (layered hide: three ragged tiers, each over the next, a great flap of it on his left shoulder)
  'orc-layered-hide'(r,w,m){r.bands(m,3,[1,1.9],.6);r.hang(m,2.1,6.1,4.1,3.3);r.shoulders(m,.6,[[11.2,1.7,2.4,.25],[12.6,1.7,2.6,.3],[13.35,1.1,1.6,-.1]],1)},
  // (a leather shoulder guard: a jerkin, two great lames of leather on his weapon arm's shoulder, a boss on them)
  'orc-leather-guard'(r,w,m){w.upper=m;r.torso(m,.7);r.hang(m,1.4,6.6);r.shoulders(m,1.6,[[10.8,1.7,2.2,.15],[11.9,1.7,2.4,.2]],-1);r.shoulders(m,.6,[[11.7,1.7,2.5,.2],[12.8,1.7,2.6,.2],[13.5,1,1.6,-.15]],-1);r.near(()=>r.shoulders('iron',.2,[[12.2,.5,.5,.95],[12.7,.5,.5,.95]],-1))},
  // (a fur mantle coat: a long coat, a mantle of fur over his shoulders, fur at its foot)
  fur(r,w,m){w.upper=w.fore=m;r.torso(m,1.2,.25);r.hang(m,1.5,5,4.3,3.4);r.round(r.body,'fur',.4,[[11.9,5,3.4],[12.7,4.7,3.1],[13.5,2.3,2.2]]);r.near(()=>r.round(r.hip,'fur',.7,[[4.9,4.4,3.5],[5.5,4.25,3.38]]))},
  // (a cross harness: two straps crossed over his shirt, before and behind, a broad band at his waist, a gold ring where they cross)
  'orc-cross-harness'(r,w,m){const c=rigTone(m,1.2);r.torso(w.upper,.6);for(const s of [-1,1])r.form(r.body,c,[[9.1,.5,2.5,-1.5*s],[12.7,.5,2.95,1.5*s]],0);r.round(r.body,m,1.7,[[8.5,3.05,2.2],[9.7,2.95,2.2]]);r.near(()=>r.form(r.body,RIG_GOLD,[[10.6,.7,3.1],[11.2,.7,3.1]],.3))},
  // (a ring harness: an iron ring on his chest, a strap from it over each shoulder and one down to his belt, a pad on each shoulder)
  'orc-ring-harness'(r,w,m){const c=rigTone(m,1.2);r.torso(w.upper,.6);for(const s of [-1,1])r.form(r.body,c,[[11,.5,2.9],[12.9,.5,2.7,1.5*s]],0);r.near(()=>r.form(r.body,c,[[8.6,.5,2.5],[11,.5,2.9]],0));
    r.round(r.body,'iron',.3,[[10.5,1.2,3.1],[11.5,1.2,3.1]],.3);r.shoulders(m,1,[[12,1.6,1.9,.05],[12.8,1.7,2,.05],[13.2,1,1.4,-.2]])},
  // (a brigandine: panels of cloth over plates, their seams up and down him, rivets in rows, a short skirt, a cap on each shoulder)
  brigandine(r,w,m){r.round(r.body,m,[1.6,1.6,.8],RIG_TRUNK.map(([y,a,d])=>[y,a+.15,d+.15]));r.hang(m,[1.7,1.7,.9],6.7,3.8,3);r.shoulders(m,1.2,[[12,1.6,1.9,.05],[12.9,1.7,2.05,.05],[13.2,1,1.4,-.2]]);
    r.studs(r.body,rigTone(m,0),[-.7,.7].flatMap(x=>[9.6,10.7,11.8].map(y=>[x,y,1.2+(y-9.6)*.1])),.24)},
  // (a coat of plates: three rows of broad square plates, each over the next, a long skirt of them, a seam down his front)
  'coat-of-plates'(r,w,m){r.bands(m,3,[.5,1.4],.2,0,.22,.2);r.hang(m,1.7,5.6,4.1,3.2);r.near(()=>{r.round(r.hip,m,.8,[[6.9,3.95,3.1],[8.9,3.2,2.4]],.2);r.box(r.body,rigTone(m,2.7),0,10.6,1.38,.2,4.2,.3)})},
  // (elven silver scale: six fine rows, slender, a leaf's point before and behind him, a high collar, a point up from each shoulder)
  'elf-silver-scale'(r,w,m){r.bands(m,6,[.4,1],.2,0,-.06);r.hang(m,1.2,6.8,3.5,2.7);r.collar(m,.5,2.3,13.95);r.shoulders(m,.3,[[12,1.5,1.8,.05],[12.8,1.6,1.9,.1],[13.8,.3,.5,.55]]);
    r.near(()=>{for(const s of [1,-1])r.form(r.hip,rigTone(m,.5),[[5.1,.3,.3,0,s*1.5],[6.9,1.7,.4,0,s*1.42],[8.7,2.3,.4,0,s*1.16]],0)})},
  // (leaf mail: mail in bands, four leaves hung from his belt, a leaf on each shoulder, its point down his arm)
  'elf-leaf-mail'(r,w,m){r.bands(m,5,[.85,1.75]);r.collar(m,.9,2.6,13.6);for(const [x,z] of [[0,1],[0,-1],[1,0],[-1,0]])if(!x||r.detail<2)r.form(r.hip,rigTone(m,x?1.2:.6),[[5.5,.3,.3,x*1.9,z*1.6],[6.9,x?.4:1.8,x?1.6:.4,x*1.8,z*1.5],[8.8,x?.4:2.3,x?1.7:.4,x*1.5,z*1.15]],0);
    r.shoulders(m,.4,[[11.2,.4,.5,.1],[12.2,1.6,2,.1],[13.2,1.1,1.5,-.15]])},
  // (a knight's cuirass: a round breastplate and its keel, a gorget, two faulds and tassets, great pauldrons, a guard up by his neck on each)
  'steel-cuirass'(r,w,m){r.round(r.body,m,[.4,.9,1.1],[[8.5,2.9,2.15],[9.4,2.85,2.3],[10.9,4.05,3.3,0,.14],[12.4,4.1,2.8],[13.3,2.1,2]]);r.hang(m,1.4,6.9,3.9,3.05);r.collar(m,.4,2.7,13.6,12.86);
    r.shoulders(m,.6,[[11.3,1.7,2.3,.1],[12.64,1.7,2.5,.12],[13.3,1.1,1.6,-.2]]);r.near(()=>{r.round(r.hip,m,.8,[[7.7,3.6,2.8],[8.9,3.1,2.3]]);r.shoulders(m,.2,[[13.1,.3,1.9,-.35],[13.9,.24,1.5,-.4]],0,0);r.box(r.body,rigTone(m,.1),0,10.9,1.74,.3,2.7,.22);r.round(r.body,m,1.8,[[9,3,2.4],[9.35,2.98,2.4]]);r.tassets(m,.9)})},
  // (runic plate: square and heavy, a gold band of runes across his chest, a broad gorget, flat pauldrons, a long fauld in two)
  'dwarf-runic-plate'(r,w,m){const q=.2;r.round(r.body,m,[.7,1,1.2],[[8.4,3.3,2.5],[9.6,3.3,2.6],[11.4,4.1,3.15,0,.05],[12.7,4.1,2.8],[13.3,2.4,2.2]],q);r.round(r.body,RIG_GOLD,.6,[[11.2,4.14,3.2,0,.05],[11.7,4.16,3.18,0,.05]],q);
    r.hang(m,1.5,6.2,4.2,3.3);r.near(()=>r.round(r.hip,m,.9,[[7.4,3.9,3.05],[8.9,3.35,2.55]],q));r.collar(m,.5,3.1,13.7,12.8);r.shoulders(m,.8,[[11.9,1.7,2.5,.2],[12.9,1.7,2.6,.2],[13.2,1.5,2.2]],0,q);
    r.studs(r.body,RIG_RUNE,[[-.9,11.45,1.68],[0,11.45,1.7],[.9,11.45,1.68]],.26)},
  // (forge plate: thicker yet, a dark belly plate under its breast, a bevor up to his chin, great domed pauldrons spiked in gold, bosses)
  'dwarf-forge-plate'(r,w,m){const q=.25;r.round(r.body,m,[.6,1,1.2],[[8.4,3.3,2.5],[9.9,3.6,2.9,0,.05],[11.5,4.3,3.3,0,.1],[12.7,4.2,2.9],[13.2,2.6,2.3]],q);r.round(r.body,m,1,[[12.9,2.9,2.7,0,.1],[14.2,2.5,2.4,0,.15]],q);
    r.hang(m,2,6.8,4.1,3.2);r.near(()=>{r.round(r.body,m,1.9,[[8.4,3.44,2.66],[10,3.7,3]],q);r.round(r.hip,m,1.1,[[7.7,3.9,3],[8.9,3.4,2.6]],q)});r.shoulders(m,.7,[[11.6,1.7,2.6,.25],[12.7,1.7,2.9,.3],[13.6,1.2,1.9,.1]]);
    r.studs(r.body,rigTone(m,0),[[-1.1,11.9,1.74],[1.1,11.9,1.74],[-1.1,10.7,1.64],[1.1,10.7,1.64]]);r.near(()=>r.shoulders(RIG_GOLD,1,[[13.3,.6,.6,.15],[13.95,.14,.14,.15]],0,0))},
  // (a leaf cuirass: slender, a leaf's point below his belt before and behind, a leaf at each hip, its pauldrons swept up to a point, a gold vein)
  'elf-leaf-cuirass'(r,w,m){r.round(r.body,m,[.3,.8,1],[[8.5,2.7,2],[9.5,2.6,2.05],[11.4,3.8,2.8,0,.08],[12.6,3.8,2.5],[13.3,2,1.9]]);r.collar(m,.3,2.3,13.9);
    for(const s of [1,-1])r.form(r.hip,rigTone(m,.5),[[6,.3,.3,0,s*1.4],[7.6,1.5,.4,0,s*1.32],[9,2.4,.4,0,s*1.1]],0);r.near(()=>{for(const s of [-1,1])r.form(r.hip,rigTone(m,1),[[6.4,.3,.5,s*1.7],[7.7,.4,1.5,s*1.72],[8.9,.4,1.8,s*1.5]],0)});
    r.shoulders(m,.2,[[12,1.4,1.8,.1],[12.9,1.6,2,.2,-.1],[14.2,.2,.5,.8,-.6]]);r.near(()=>r.box(r.body,RIG_GOLD,0,10.9,1.5,.22,3,.2))},
  // (a bear's hide: shaggy tiers, long and ragged, its ruff thick about his neck)
  bearcoat(r,w,m){w.upper=m;r.bands(m,3,[1.1,1.8],.5,0,.3);r.hang(m,2.1,5.4,4.4,3.5);r.round(r.body,m,.4,[[12.2,4.6,3.2],[13,4,2.9],[13.7,2.4,2.3]])},
  // (a spider silk vest: close and pale, bright before him, the web's strands across it, a high neck)
  silkvest(r,w,m){r.round(r.body,m,[.1,.5,1.1],RIG_TRUNK.map(([y,a,d])=>[y,a+.05,d+.05]));r.collar(m,.3,2.2,13.7);r.near(()=>{const c=rigTone(m,2.3);for(const [x,k] of [[0,0],[.8,.5],[-.8,-.5]])r.form(r.body,c,[[9.2,.12,.12,x+k,1.14],[12.6,.12,.12,x-k*.4,1.38]],0)})},
  // (scorpion plate: five lames like its tail's, its pauldrons a claw's point up from each shoulder)
  scorpplate(r,w,m){r.bands(m,5,[.5,1.4],.3,0,.1);r.hang(m,1.5,6.6,3.6,2.9);r.shoulders(m,.4,[[11.8,1.6,2,.1],[12.8,1.7,2.2,.15],[14.3,.2,.3,.7]])},
  // (a troll's hide: thick and dark at its sides, patched, its skirt ragged, a bone spike on his weapon arm's shoulder)
  trollhide(r,w,m){r.torso(m,[.9,1.2,1.7],.32,.3);r.hang(m,2,6.3,4.1,3.3);r.shoulders(m,.7,[[11.6,1.7,2.3,.2],[12.8,1.7,2.5,.25],[13.3,1.2,1.7]],-1);r.shoulders(RIG_BONE,.5,[[13.2,.5,.5,.3],[14.4,.12,.12,.6]],-1,0);
    r.studs(r.body,rigTone(m,2.6),[[-.9,11.6,1.52],[.6,10.4,1.44],[-.3,9.4,1.32]],.6)},
  // (a troll chieftain's hide: longer, a spike on both shoulders, its tusks hung in a row on his chest)
  chiefhide(r,w,m){r.torso(m,[.9,1.2,1.7],.36,.3);r.hang(m,2,5.6,4.3,3.5);r.shoulders(m,.7,[[11.5,1.7,2.4,.25],[12.8,1.7,2.6,.3],[13.4,1.2,1.7]]);r.shoulders(RIG_BONE,.5,[[13.3,.5,.5,.35],[14.6,.12,.12,.7]],0,0);
    r.near(()=>{for(const x of [-1.2,-.4,.4,1.2])r.form(r.body,RIG_BONE,[[11.5,.1,.1,x*.9,1.66],[12.5,.34,.3,x,1.54]],0)})},
  // (dragon scale: three rows of great scales, a skirt of them, a horn swept back from each pauldron, spines down his back)
  dragonscale(r,w,m){r.bands(m,3,[.5,1.4],.6,0,.1);r.hang(m,1.6,6,4.1,3.2);r.shoulders(m,.4,[[11.7,1.7,2.3,.15],[12.8,1.7,2.5,.2],[13.3,1.1,1.6,-.1]]);r.shoulders('#e8dcc0',.6,[[13.1,.5,.5,.3,-.3],[14.5,.1,.1,.8,-.9]],0,0);
    r.near(()=>{r.round(r.hip,m,.7,[[7.3,3.9,3.05],[8.9,3.1,2.3]]);for(const y of [10,11.2,12.4])r.form(r.body,rigTone(m,2),[[y,.3,.6,0,-1.5],[y+.9,.08,.1,0,-1.95]],0)})},
  // (wyrm scale: five fine rows, a long skirt in two, a fin swept back from each shoulder)
  wyrmscale(r,w,m){r.bands(m,5,[.4,1.2],.3);r.hang(m,1.5,5.4,4.1,3.2);r.near(()=>r.round(r.hip,m,.6,[[6.6,3.95,3.1],[7.9,3.5,2.7]]));r.shoulders(m,.3,[[12,1.6,2,.1],[12.8,1.7,2.1,.15],[13.2,1,1.4,-.2]]);r.shoulders(m,1.3,[[12.4,.24,1.2,.5,-.9],[13.6,.16,.5,.7,-1.7]],0,0)}
};
// (a look's suit: in a robe, a robe; a named armour's own; else his armour's kind, by what the doll's parts made of him, w)
const rigSuit=(L,w)=>w.robe?'robe':RIG_SUIT[L.armorStyle]?L.armorStyle:w.weave||(w.hem?'leather':'cloth');

// A body of joints and flat-coloured pieces, each piece on one joint: a person's (Rig3D), a beast's (beastrig3d.js).
class RigParts{
  constructor(L,o={}){
    this.L=L;this.detail=o.detail||0;
    this.tile=0;this.textured=false;
    this.tint=new THREE.Color();this.points=[];this.colors=[];this.joints=[];this.bones=[];this.soft=new Map()
  }
  joint(parent,x,y,z,part){
    const b=new THREE.Bone(),p=parent?.userData;
    b.position.set(x-(p?.x||0),y-(p?.y||0),z-(p?.z||0));
    b.userData={x,y,z,i:this.bones.length,part};this.bones.push(b);parent?.add(b);
    return b
  }
  // (b, c: the joint it is on and its colour, or one for each of its corners; n: a rounded one's, the way each corner faces)
  tri(b,c,a,d,e,n){
    const B=Array.isArray(b)?b:null,C=Array.isArray(c)?c:null;let p=C||this.tint.set(c);
    // Before packing, the second joint slot travels with each vertex through gear edits.
    const tile=this.detail>=2?0:c===RIG_GOLD?UnitAtlas.gold:this.tile;
    if(tile)this.textured=true;
    if(n)this.soft.set(this.points.length/9,n);this.points.push(...a,...d,...e);
    for(let i=0;i<3;i++){if(C)p=this.tint.set(C[i]);this.colors.push(p.r,p.g,p.b);this.joints.push((B?B[i]:b).userData.i,tile,0,0)}
  }
  /* Horizontal rings from bottom to top, with clipped corners for cloth and metal. c: its colour, or three: its front's, its back's
     and its sides' (a breastplate bright before him: no more faces for it) */
  form(b,c,rows,cut=.43){
    if(this.stows&&c===SHEATH3D.leather)this.tile=UnitAtlas.hide;
    if(this.stows&&c===SHEATH3D.metal)this.tile=UnitAtlas.steel;
    const D=RIG3D.detail[this.detail];
    if(rows.length>D[2])rows=[rows[0],rows.reduce((a,r)=>r[1]>a[1]?r:a),rows.at(-1)].filter((r,i,q)=>q.indexOf(r)===i);
    let last,n=0;const top=rows.length-1,wide=rows.reduce((a,r)=>Math.max(a,r[1]),0),side=cut?wide>1.7?D[0]:D[1]:4,t=1-cut,C=Array.isArray(c)?c:null,e=C?C[2]:c;
    const ring=side===8?[[t,1],[1,t],[1,-t],[t,-1],[-t,-1],[-1,-t],[-1,t],[-t,1]]:side===6?[[.52,1],[1,0],[.52,-1],[-.52,-1],[-1,0],[-.52,1]]:[[1,1],[1,-1],[-1,-1],[-1,1]];
    const face=C&&ring.map(([,v],i)=>{const f=v+ring[(i+1)%side][1];return C[f>1.2?0:f<-1.2?1:2]});
    for(const [y,w,d,x=0,z=0] of rows){
      const a=w/2,h=d/2,r=ring.map(([u,v])=>[x+a*u,y,z+h*v]);
      if(last)for(let i=0;i<side;i++){
        const j=(i+1)%side,g=C?face[i]:c;
        this.tri(b,g,last[i],last[j],r[i]);this.tri(b,g,last[j],r[j],r[i])
      }
      // (its ends closed; a soldier's lower ends, seen by nobody, left open)
      if(!last&&!this.detail||n===top)for(let i=2;i<side;i++)this.tri(b,e,r[0],r[last?i-1:i],r[last?i:i-1]);
      last=r;n++
    }
  }
  box(b,c,x,y,z,w,h,d){this.form(b,c,[[y-h/2,w,d,x,z],[y+h/2,w,d,x,z]],0)}
  // (a form in a material, its tone t; three tones: its front's, its back's and its sides')
  round(b,m,t,rows,cut){this.form(b,Array.isArray(t)?t.map(v=>rigTone(m,v)):rigTone(m,t),rows,cut)}
  // (a flat shape, its corners [across, up] about (x, y), z0 to z1 thick; side: cut from the side, its corners [up, forward] and its thickness across)
  slab(b,c,pts,z0,z1,x=0,y=0,side=false){
    const n=pts.length,A=pts.reduce((s,p,i)=>{const q=pts[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0),P=A<0?pts.slice().reverse():pts,at=side?([u,v],w)=>[x+w,y+u,v]:([u,v],w)=>[x+u,y+v,w];
    for(let i=0;i<n;i++){
      const p=P[i],q=P[(i+1)%n];
      this.tri(b,c,at(p,z0),at(q,z0),at(q,z1));this.tri(b,c,at(p,z0),at(q,z1),at(p,z1));
      if(i>1){this.tri(b,c,at(P[0],z1),at(P[i-1],z1),at(p,z1));this.tri(b,c,at(P[0],z0),at(p,z0),at(P[i-1],z0))}
    }
  }
  fine(f){if(this.detail<1)f()}
  near(f){if(this.detail<2)f()}
  /* A piece along a line of its own in the plane up and forward: rows [up, forward, across, deep], a ring square to the way it goes at
     each. c: one colour, or [its back's, its side's, its belly's] (the back: what lies up on a trunk or a tail, ahead on a neck rising
     forward is its throat). A row's sixth: a joint of its own for its ring. corners: a ring's, at each detail (rows past five of a
     far one left out) */
  tube(b,c,rows,x=0,corners=[8,6,4]){
    const n=corners[this.detail],m=rows.length,R=this.detail>1&&m>4?rows.filter((r,i)=>i===0||i===m-1||!(i&1)):rows,q=R.length,C=Array.isArray(c)?c:null,ring=n===4?[[.92,-.72],[.92,.72],[-.92,.72],[-.92,-.72]]:n===6?[[.5,-1],[1,-.1],[.6,1],[-.6,1],[-1,-.1],[-.5,-1]]:[[.42,-1],[1,-.45],[1,.4],[.45,1],[-.45,1],[-1,.4],[-1,-.45],[-.42,-1]];
    let last=null,was=null;
    for(let k=0;k<q;k++){
      const [y,z,w,d,dx=0,j=b]=R[k],a=R[Math.max(0,k-1)],e=R[Math.min(q-1,k+1)],ty=e[0]-a[0],tz=e[1]-a[1],l=Math.hypot(ty,tz)||1,ny=-tz/l,nz=ty/l;
      const r=ring.map(([u,v])=>[x+dx+u*w/2,y+ny*v*d/2,z+nz*v*d/2]);
      if(last)for(let i=0;i<n;i++){
        const e=(i+1)%n,v=(ring[i][1]+ring[e][1])/2,g=C?C[v<-.6?0:v>.6?2:1]:c;
        this.tri([was,j,was],g,last[i],r[i],last[e]);this.tri([was,j,j],g,last[e],r[i],r[e])
      }
      if(k===0||k===q-1){const g=C?C[1]:c;for(let i=2;i<n;i++)k?this.tri(j,g,r[0],r[i],r[i-1]):this.tri(j,g,r[0],r[i-1],r[i])}
      last=r;was=j
    }
  }
  /* A thin piece along a path through space, its points [up, forward, across], w0 thick at its root and w1 at its end: a horn, a
     tine, a tusk, a claw, a spider's leg. n corners */
  rope(b,c,pts,w0,w1=w0,n=this.detail>1?3:4){
    const T=THREE,P=pts.map(([y,z,x])=>new T.Vector3(x,y,z)),m=P.length,way=P[m-1].clone().sub(P[0]),t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),q=Math.abs(way.x)<Math.abs(way.y)?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
    let last=null;
    for(let k=0;k<m;k++){
      t.copy(P[Math.min(m-1,k+1)]).sub(P[Math.max(0,k-1)]).normalize();u.crossVectors(t,q).normalize();v.crossVectors(t,u);
      const w=(w0+(w1-w0)*k/(m-1))/2,r=[];for(let i=0;i<n;i++){const a=(i+.5)*2*Math.PI/n,c=Math.cos(a)*w,s=Math.sin(a)*w;r.push([P[k].x+u.x*c+v.x*s,P[k].y+u.y*c+v.y*s,P[k].z+u.z*c+v.z*s])}
      if(last)for(let i=0;i<n;i++){const j=(i+1)%n;this.tri(b,c,last[i],last[j],r[i]);this.tri(b,c,last[j],r[j],r[i])}
      last=r
    }
    if(w1>.3)for(let i=2;i<n;i++)this.tri(b,c,last[0],last[i-1],last[i])
  }
  // (a skin with two sides, its corners [x, y, z] round it from the first, over and under: colours a and b, on joint j)
  skin(j,a,b,P){for(let i=2;i<P.length;i++){const J=Array.isArray(j)?[j[0],j[i-1],j[i]]:j,K=Array.isArray(j)?[j[0],j[i],j[i-1]]:j;this.tri(J,a,P[0],P[i-1],P[i]);this.tri(K,b,P[0],P[i],P[i-1])}}
  // (its geometry, for a mesh of its own)
  pack(){
    const T=THREE,g=this.geo=new T.BufferGeometry();
    const tiles=this.own?new Uint8Array(this.points.length/3):null;
    for(let i=1;i<this.joints.length;i+=4){
      if(tiles)tiles[i>>2]=this.joints[i];
      this.joints[i]=0
    }
    if(tiles)g.setAttribute('unitTile',new T.BufferAttribute(tiles,1));
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.joints,4));
    const weights=new Float32Array(this.joints.length);
    for(let i=0;i<weights.length;i+=4)weights[i]=1;
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    g.computeVertexNormals();for(const [t,n] of this.soft)n.forEach((v,i)=>g.attributes.normal.setXYZ(t*3+i,...v));
    this.points=this.colors=this.joints=null
  }
}

// Each half of the hem, from the centre to the outside edge. Lift is a fraction of the lower panel.
const RIG_CAPES={
  dragoncloak:{width:3.48,low:2.35,lift:[0,.33,.18,.55,.39],trim:'#e89446'},
  griffcharm:{width:3.15,low:3.52,lift:[.28,0,.34,.19,.8],trim:'#fde7b9'},
  widowcloak:{width:3.42,low:2.29,lift:[0,.12,.3,.25,.48],trim:'#cd93a2'},
  deathshroud:{width:2.79,low:2.6,lift:[.34,.04,.45,0,.28],trim:'#b2c6be'},
  motherpelt:{width:2.93,low:3.94,lift:[0,.16,.04,.48,.4],trim:'#778b9c'},
  bearcoat:{width:3.28,low:4.82,lift:[.07,0,.23,.16,.44],trim:'#c58d53'},
  cloak:{width:3.05,low:2.69,lift:[0,.02,.04,.09,.18]}
};

class Rig3D extends RigParts{
  /* L his look; o: torch, one burning in his off hand; detail 0 (your hero), 1 (a soldier near), 2 (far off, or his shadow); own:
     your hero's own cut (his people's: rigOwn; his coat, collar and strap as they are drawn for him, in no armour that has a
     shape of its own: plain) */
  constructor(L,o={}){
    super(L,o);this.own=!!o.own;this.stows=!!o.stow;
    this.troop=this.detail>0&&!this.own&&L.race==='human';
    this.build=this.own?rigOwn(L.race):RIG3D.builds[L.race]||RIG3D.builds.human;
    // (a troll is broad as he is)
    if(this.bold=L.race==='troll'?null:o.bold)this.build=rigBold(this.build,this.bold);
    this.skeleton();
    const w=this.worn(L);this.fabric=UnitAtlas.suit(L,w);
    this.plain=this.own&&!w.weave&&!w.robe&&!L.harness&&!RIG_SUIT[L.armorStyle];
    if(this.plain)this.coat(L);else this.dress(L,w);
    this.tile=UnitAtlas.skin(L);
    this.face(L);
    for(const s of [-1,1])this.limbs(L,s,w);
    // The sprite and combat rules still use staff for a magic shot.
    this.weapon=L.wand&&L.weapon==='staff'?'wand':L.weapon;
    this.equip(L,!!(o.torch||L.offTorch),!!o.empty);
    this.fit();
    if(!o.bare)this.pack()
  }
  // (every rig the same joints in the same order, his hips and legs the first RIG3D.legs: a table of poses serves them all, unit3d.js)
  skeleton(){
    const hip=this.hip=this.joint(null,0,8.2,0,'leg');
    this.arms=[];this.legs=[];
    for(const s of [-1,1]){
      const x=s*.85,thigh=this.joint(hip,x,8.2,0,'leg'),shin=this.joint(thigh,x,4.35,0,'leg'),foot=this.joint(shin,x,.74,0,'foot');
      this.legs.push({s,thigh,shin,foot})
    }
    const body=this.body=this.joint(hip,0,8.7,0,'body');
    this.head=this.joint(body,0,13.75,.08,'head');
    this.cloak=this.joint(body,0,13,-1.05,'body');this.hem=this.joint(this.cloak,0,7.4,-1.66,'body');
    this.strap=this.joint(body,0,10.91,1.23,'body');
    for(const s of [-1,1]){
      const a=s*2.08,upper=this.joint(body,a,12.64,0,'arm'),elbow=this.joint(upper,a,9.66,0,'arm'),hand=this.joint(elbow,a,6.84,0,'arm');
      this.arms.push({s,upper,elbow,hand})
    }
    const [r,l]=this.arms;
    this.grip=this.joint(r.hand,-2.08,6.84,0,'gear');this.hold=this.joint(l.hand,2.08,6.84,0,'gear');this.lamp=this.joint(l.hand,2.08,10.84,0,'gear')
  }

  // (what unit3d.js keeps his stances by, his clips, and his places in each: his weapon's hand, his lamp, his shoulders)
  get stanceKey(){return [this.L.race,this.hold3,this.pole?1:0,this.shield?1:0,this.flame?1:0,this.tome?'book':this.off||'',this.weapon||this.stowed||'',this.L.mount?1:0].join()}
  get clips(){return RIG_CLIPS}
  marks(S,k){
    for(const b of [this.grip,this.lamp,this.cloak]){const e=b.matrixWorld.elements;S[k++]=e[12];S[k++]=e[13];S[k++]=e[14]}
    // (and his weapon's point, up it from his hand)
    const e=this.grip.matrixWorld.elements,n=Motion3D.tip(this);for(let i=0;i<3;i++)S[k+i]=e[12+i]+e[4+i]*n
  }
  /* What covers him, by region, from the doll's parts; what is on his head apart (crown: [the doll's part, its material], and for a
     helm with a shape of its own, RIG_HELM, that shape and its second part's material in the place of its parts, the doll's last) */
  worn(L){
    const S=L.skin||'skin',w={trunk:S,hips:S,thigh:S,shin:S,foot:S,upper:S,fore:S,hand:S},mat=m=>m==='team'?L.team||'blue':m;this.crown=[];
    const P=L.race==='troll'?[['loin',L.outer],['belt',L.outer],...(L.band?[['armband',L.band]]:[])]:dollParts(L),H=RIG_HELM[L.helmStyle]||RIG_HELM[L.helm],n=H?rigHelmN(L):0,at=P.length-n;
    P.forEach(([p,m,x],i)=>{
      const M=mat(m);
      if(RIG_WEAR[p])RIG_WEAR[p](w,M,x);
      else if(RIG_HEAD[p]&&(!n||i<=at))this.crown.push(n&&i===at?[p,M,H,P[i+1]&&mat(P[i+1][1])]:[p,M])
    });
    if(L.handsC)w.hand=w.gaunt=L.handsC;
    return w
  }
  /* ---- a suit's pieces (RIG_SUIT). m a material; t its tone, or three: its front's, its back's and its sides' ----
     torso: his trunk whole (g: thicker by that). bands: n bands up it, light and dark by turns (tones), each flared over the next
     (flare) or swollen at its middle (puff: quilting); far off, his trunk whole. hang: what hangs from his belt, down to low, wide
     and deep there. collar: a ring at his neck. shoulders: a piece on each upper arm, rows [up, across, deep, out, forward] (only:
     -1 his weapon arm's, 1 the other's), in the place of the pauldrons limbs lays. tassets: a plate before each thigh. studs: small
     square ones at [across, up, forward]. A collar and studs are a near man's only */
  torso(m,t,g=0,cut){this.round(this.body,m,t,g?RIG_TRUNK.map(([y,a,d])=>[y,a+g,d+g]):RIG_TRUNK,cut)}
  bands(m,n,[lit,dark],flare=0,puff=0,g=0,cut){
    const wide=y=>g+(y<9.46?2.85:y<11.88?2.85+1.07*(y-9.46)/2.42:3.92-.2*(y-11.88)),deep=y=>g+(y<9.46?2.1:y<11.88?2.1+.6*(y-9.46)/2.42:2.7-.4*(y-11.88));
    if(this.detail>1)return this.torso(m,(lit+dark)/2-.1,g,cut);
    for(let i=0;i<n;i++){
      const y=8.3+i*4.55/n,z=y+4.55/n,h=(y+z)/2;
      this.round(this.body,m,i%2?dark:lit,[[y,wide(y)+flare,deep(y)+flare],...(puff?[[h,wide(h)+puff,deep(h)+puff]]:[]),[z,wide(z),deep(z)],...(i===n-1?[[13.36,1.9+g,1.86+g]]:[])],cut)
    }
  }
  hang(m,t,low=6.5,wide=3.72,deep=2.9,cut){this.round(this.hip,m,t,[[low,wide,deep],[8.9,3.05,2.24]],cut)}
  collar(m,t,wide=2.7,top=13.55,low=12.86){this.near(()=>this.round(this.body,m,t,[[low,wide,wide-.3],[top,wide-.6,wide-.65]]))}
  shoulders(m,t,rows,only=0,cut){this.pads=true;for(const {s,upper} of this.arms)if(!only||only===s)this.round(upper,m,t,rows.map(([y,a,d,x=0,z=0])=>[y,a,d,s*(2.08+x),z]),cut)}
  tassets(m,t){for(const s of [-1,1])this.form(this.hip,rigTone(m,t),[[6.3,1.5,.5,s*1.25,1.35],[8.7,1.2,.5,s*.8,1.15]],0)}
  studs(b,c,pts,size=.3){this.near(()=>{for(const [x,y,z] of pts)this.box(b,c,x,y,z,size,size,.16)})}
  // Your hero's own coat, collar, strap and long cape.
  coat(L){
    this.tile=UnitAtlas.cloth(L.outer,L);
    const b=this.body,A=pal(L.outer),g=RIG_GOLD;
    this.form(this.hip,A[2],[[6.67,3.58,2.66],[8.19,3.03,2.19],[9.06,2.78,1.97]]);
    this.form(b,A[1],[[8.46,2.91,2.07],[9.46,2.78,2.04],[11.88,3.87,2.63],[12.83,3.75,2.24],[13.29,1.81,1.8]]);
    this.tile=UnitAtlas.hide;
    this.form(b,'#38212a',[[8.63,3.12,2.28],[9.23,3,2.21]]);
    this.box(b,L.beltC||g,0,8.93,1.16,.88,.61,.17);
    this.box(b,'#563521',0,8.93,1.26,.48,.31,.09);
    this.sling('#824123');
    this.tile=UnitAtlas.skin(L);
    this.form(b,pal(L.skin)[2],[[12.98,1.36,1.37],[14.13,1.11,1.29,0,.12]]);
    this.cape(L.cloth||{cloth:'#921f30',hem:g});
    this.load(L)
  }
  sling(c){this.box(this.strap,c,0,10.91,1.23,.45,4.64,.19);this.near(()=>this.box(this.strap,RIG_GOLD,0,11.24,1.36,.58,.32,.13))}
  // Shared vertices along the waist keep the two moving panels sewn together.
  mantle({cut,cloth},pattern){
    const {width,low,lift}=pattern,C=pal(cloth),trim=pattern.trim||C[0],D=this.detail;
    const down=Math.max(low,8.2+(RIG3D.hemClear-.74-7.46*this.build.leg[1])/this.build.body[1]);
    const fur=cut==='motherpelt'||cut==='bearcoat',wide=fur||cut==='griffcharm'||cut==='dragoncloak';
    const b=this.body,u=this.cloak,h=this.hem,step=D===2?2:1;
    this.form(b,C[1],[[12.02,wide?5.36:3.9,3.06],[12.89,wide?4.75:3.61,2.93],[13.52,2.04,2.18]]);
    if(!D)for(const s of [-1,1])this.box(b,trim,s*1.14,12.65,1.47,.42,.48,.22);
    const riding=!!this.L.mount;
    const edge=i=>{
      const a=Math.abs(i),x=i/4,z=a%2?-.18:.03,dy=lift[a];
      const y=down+(7.4-down)*dy,top=[2.02*x,12.98,-1.39+.2*x*x];
      if(riding)return {top,mid:[width*.85*x,8.17-.69*x*x,-2.16+z],tip:[width*x,7.48-1.32*x*x-z,-2.68-(7.4-y)*.93]};
      return {top,mid:[width*.85*x,7.4,-2.1+z+.22*x*x],tip:[width*x,y,-2.69+z+.26*x*x]}
    };
    const band=!D&&!fur&&cut!=='deathshroud',border=p=>p.tip.map((v,k)=>v+(p.mid[k]-v)*.085);
    let a=edge(-4);
    for(let i=-4;i<4;i+=step){
      const q=edge(i+step),c=C[i/step%2?2:1];
      const l=band?border(a):a.tip,r=band?border(q):q.tip;
      this.skin(u,c,C[3],[a.top,q.top,q.mid,a.mid]);
      this.skin([u,u,h,h],c,C[3],[a.mid,q.mid,r,l]);
      if(band)this.skin(h,trim,C[2],[l,r,q.tip,a.tip]);
      a=q
    }
    if(D===2)return;
    const hide=this.L.cape&&cut!=='bearcoat';
    if(hide&&!fur)this.ruff(pal(this.L.cape),true);
    if(fur)this.ruff(C,false);
    else if(cut==='widowcloak')this.web(trim,riding);
    else if(cut==='deathshroud'){
      this.skin(u,trim,trim,[[-.15,11.7,-1.86],[.15,11.7,-1.86],[.15,8.34,-2.58],[-.15,8.34,-2.58]]);
      for(const y of [10.6,11.36])this.box(u,trim,0,y,-1.95-(11.7-y)*.14,y<11?1.94:1.18,.21,.12)
    }else if(wide)this.plumes(cut==='dragoncloak',C,trim)
  }
  ruff(C,collar){
    for(const s of [-1,1]){
      if(!collar)this.form(this.body,C[1],[[11.68,1.6,2.39,s*2.14],[12.65,2.37,3.16,s*1.78],[13.38,1.38,2.03,s*1.21]]);
      for(let i=0;i<3;i++){
        const x=s*(.78+.76*i),y=12.86-.16*i;
        const z=collar?1.76:1.64,w=i%2?.61:.54,tip=[x+s*.3,y-1.42-i%2*.51,z+.24];
        this.skin(this.body,C[i%2?1:0],C[2],[[x-w,y,z],tip,[x+w,y,z]]);
        if(collar)continue;
        this.skin(this.cloak,C[i%2?0:1],C[2],[[x-.87,y,-1.74],[x+.85,y,-1.74],[x+s*.27,9.1+.76*i,-2.33]])
      }
    }
  }
  plumes(scale,C,trim){
    const b=this.cloak,n=scale?3:2;
    for(const s of [-1,1]){
      this.form(this.body,C[2],[[11.92,1.77,2.41,s*2.23],[12.68,2.11,2.66,s*1.83],[13.38,1.22,2.05,s*1.37]]);
      for(let j=0;j<n;j++)for(let i=0;i<3;i++){
        const x=s*(.44+i*.85),y=12.78-j*1.49-i*.22,z=-2.13+.08*j+.1*i;
        const tip=[x+s*(scale?.12:.77),y-(scale?1.96:3.54)+i*.29,z-.84],k=[x,y-.71,z-.37];
        const c=scale?['#c6492a','#a53523'][j%2]:i===2?trim:C[0];
        const left=[x-.55,y,z],right=[x+.55,y,z];
        this.skin(b,c,C[2],[left,right,k]);
        this.skin(b,C[1],C[2],[left,k,tip]);
        this.skin(b,c,C[2],[k,right,tip])
      }
    }
  }
  web(trim,riding){
    const point=(x,y)=>riding?[x,10.6+(y-10.28)*.83,-1.74-(13-y)*.14+.026*x*x]:[x,y,-1.71-(13-y)*.13+.026*x*x];
    const thread=(x,y,X,Y)=>{
      const t=.065/Math.hypot(Y-y,X-x),a=(Y-y)*t,b=(x-X)*t;
      this.skin(this.cloak,trim,trim,[point(x+a,y+b),point(X+a,Y+b),point(X-a,Y-b),point(x-a,y-b)])
    };
    const spoke=(i,k)=>[Math.sin(i*Math.PI/4)*k,10.28+Math.cos(i*Math.PI/4)*k];
    for(let i=0;i<8;i++){
      thread(0,10.28,...spoke(i,2.41));
      for(const k of [1,1.98])thread(...spoke(i,k),...spoke(i+1,k))
    }
    const gem=[point(0,10.88),point(.44,10.28),point(0,9.68),point(-.44,10.28)];
    for(const p of gem)p[2]-=.14;
    this.skin(this.cloak,'#ea344f','#ea344f',gem)
  }
  // (a cape of cloth, its collar and its clasps; short, to his hips; a pelt without its hem; a long one ends RIG3D.hemClear over
  //  the ground on a short people, a dwarf's)
  cape(spec){
    this.tile=UnitAtlas.cape(spec.cut);
    if(RIG_CAPES[spec.cut])return this.mantle(spec,RIG_CAPES[spec.cut]);
    const {cloth,hem,len,fur}=spec;
    const b=this.body,B=this.build,C=pal(cloth),g=RIG_GOLD,low=len==='short'?5.6:Math.max(2.29,8.2+(RIG3D.hemClear-.74-7.46*B.leg[1])/B.body[1]),D=this.detail,cols=D?D>1?[0]:[-1,0,1]:[-2,-1,0,1,2],w=D?D>1?5:1.68:1;
    this.form(b,C[1],[[12.29,2.98,2.48],[12.95,3.73,2.61],[13.51,1.89,1.91]]);
    this.near(()=>this.form(b,C[0],[[13.01,3.35,2.56],[13.28,2.73,2.31]]));
    if(!fur)this.near(()=>{for(const s of [-1,1])this.box(b,g,s*1.14,12.68,1.21,.42,.43,.26)});
    for(const i of cols){
      const x=i*1.01*w,z=Math.abs(i)*.13+(i%2?-.21:0),y=low+.23*Math.abs(i);
      const c=C[i%2?2:1],W=1.16*w;
      this.form(this.cloak,c,[[7.15,W,.36,x,-1.72+z],[13.08,W*.74,.44,i*.75*w,-1.01+z]],0);
      this.form(this.hem,c,[[y,W*1.17,.36,x*1.22,-2.32+z],[7.58,W,.39,x,-1.68+z]],0);
      if(!fur&&hem)this.near(()=>this.box(this.hem,hem,x*1.22,y+.27,-2.29+z,W*1.155,.24,.42))
    }
  }
  /* everyone else's body: his trunk in his suit, a shape of its own for each (RIG_SUIT: his armour's kind, a named armour), his
     skirt, his belt, his cloak and what hangs on him */
  dress(L,w){
    const b=this.body,h=this.hip,bone=L.race==='skeleton'||L.race==='ghoul',m=w.trunk;
    this.tile=UnitAtlas.cloth(w.robe||w.hips,L);
    if(w.robe)this.round(h,w.robe,1.1,[[.5,4.7,4],[3.4,3.9,3.3],[8.2,3.1,2.3],[9.06,2.8,2]]);
    else this.round(h,w.hips,1.8,[[6.67,3.3,2.4],[8.19,3.03,2.19],[9.06,2.78,1.97]]);
    this.tile=this.fabric;
    if(bone&&!w.weave&&m===L.skin&&this.detail<2){
      // (bones and hide: his ribs, light and dark)
      this.round(b,L.race==='skeleton'?'#241f22':m,L.race==='skeleton'?0:2,[[8.46,1.9,1.4],[12.8,2.8,1.8]]);
      for(let i=0;i<3;i++)this.round(b,m,.7,[[9.9+i,2.5+i*.4,1.9+i*.2],[10.5+i,2.8+i*.4,2.1+i*.15]]);
      this.round(b,m,.9,[[12.7,3.7,1.6],[13.2,2.2,1.3]])
    }else RIG_SUIT[this.suit=rigSuit(L,w)](this,w,m);
    if(w.vest&&!bone&&w.weave==null)this.near(()=>this.box(b,rigTone(w.upper,1),0,12.3,1.18,.9,1.5,.3));
    this.tile=UnitAtlas.skin(L);
    this.form(b,pal(L.skin)[2],[[12.98,1.36,1.37],[14.13,1.11,1.29,0,.12]]);
    this.tile=UnitAtlas.linen;
    if(w.skirt)this.round(h,w.skirt,.9,[[4.9,4.1,3.2],[w.hem?6.6:8.9,3.4,2.6]]);
    if(w.panel){
      const [c,long]=w.panel;
      for(const s of [1,-1]){this.form(b,rigTone(c,.6),[[8.6,2.5,.24,0,s*1.2],[11.9,2.7,.24,0,s*1.46],[13,2.1,.24,0,s*1.2]],0);if(long)this.form(h,rigTone(c,.7),[[4.6,2.9,.26,0,s*1.72],[8.9,2.5,.24,0,s*1.2]],0)}
    }
    if(w.cross)this.near(()=>{const c=rigTone(w.cross,1.4);this.box(b,c,0,11.1,1.6,.5,2.9,.16);this.box(b,c,0,11.5,1.62,1.9,.55,.16)});
    if(w.loin)for(const s of [1,-1])this.form(h,rigTone(w.loin,1),[[4.9,1.7,.3,0,s*1.45],[8.8,2.6,.34,0,s*1.12]],0);
    this.tile=w.sash?UnitAtlas.linen:UnitAtlas.hide;
    if(w.belt||w.sash){const c=w.sash||w.belt;this.round(b,c,w.sash?1.4:2.2,[[8.63,3.2,2.36],[9.23,3.08,2.29]]);this.near(()=>this.box(b,RIG_GOLD,0,8.93,1.2,.7,.55,.17));if(w.sash)this.near(()=>this.form(h,rigTone(c,1.6),[[5.6,.7,.3,.9,1.6],[8.9,.8,.3,.8,1.2]],0))}
    this.tile=UnitAtlas.hide;
    if(w.strap)this.sling(rigTone(w.strap,1.6));
    if(L.cloth)this.cape(L.cloth);
    else if(w.cloak)this.cape({cloth:w.cloak,len:'long'});
    this.tile=UnitAtlas.linen;
    if(w.mantle)this.round(b,w.mantle,1,[[11.7,5.3,3.5],[12.6,5,3.2],[13.6,2.2,2.2]]);
    if(w.scarf){this.round(b,w.scarf,1,[[12.75,2.5,2.4],[13.6,2.1,2.1]]);this.box(b,rigTone(w.scarf,1.5),.7,11.6,1.4,.6,2.2,.3)}
    this.tile=UnitAtlas.hide;
    if(w.satchel)this.box(h,rigTone(w.satchel,1),2.1,7.4,.1,.9,1.7,1.8);
    this.load(L)
  }
  /* what is on his back: a quiver and its arrows, a bolt case at his hip, a bow put away, a load (figures.js GearRig gearOf's; a
     load's shape by its kind, LOADS) */
  load(L){
    this.tile=UnitAtlas.hide;
    const b=this.body,W=PPAL.wood,le=PPAL.leather;
    const bow=/^(bow|longbow)$/.test(L.weapon||L.slung||'');
    if(bow&&this.troop){
      // The rolled hood and fletching stay above the shoulder when seen from behind.
      if(L.hood&&L.helm!=='hood')this.round(b,L.hood,1.3,[[12,4.4,3.3,0,-.18],[13.72,2.58,2.53,0,-.23]]);
      this.form(b,le[2],[[8.6,1,.92,.94,-1.42],[13.64,1.32,1.08,-1.53,-1.77]],0);
      this.tile=UnitAtlas.feathers;
      const feather=(x,h,c)=>this.skin(b,c,c,[[x-.21,13.5,-1.7],[x+.3,13.5,-1.92],[x-.65,h,-2.08],[x-1.12,h-.32,-1.84]]);
      feather(-1.71,15.76,PPAL.linen[0]);
      this.near(()=>{feather(-1.16,15.22,PPAL.linen[1]);feather(-2.08,15.08,PPAL.linen[1])})
    }else if(L.quiver||bow){this.form(b,le[1],[[9.2,1,.8,.6,-1.7],[13.2,1.2,1,-.9,-1.8]],0);this.near(()=>this.form(b,PPAL.linen[0],[[13.2,.9,.7,-.9,-1.8],[14.3,1.1,.8,-1.2,-1.8]],0))}
    else if((L.weapon||L.slung)==='xbow')this.box(this.hip,le[1],1.9,7.6,-.4,.7,1.9,1.1);
    this.tile=UnitAtlas.wood;
    if(L.slung&&/bow|xbow/.test(L.slung))this.form(b,W[1],[[6.4,.34,.3,1.9,-1.7],[10.6,.4,.36,.3,-2.3],[15,.34,.3,-1.9,-1.7]],0);
    if(L.load){
      const [k,col]=LOADS[L.load]||LOADS.farmer,c=t=>rigTone(rampOf(col),t);
      this.tile=k==='logs'||k==='planks'?UnitAtlas.wood:k==='pack'?UnitAtlas.hide:UnitAtlas.linen;
      if(k==='logs'||k==='planks')for(const [y,z] of [[10,-2.2],[11.3,-2.2],[10.6,-3.2]])this.slab(b,c(k==='logs'?1.2:.8),[[y-.55,z-.5],[y-.55,z+.5],[y+.55,z+.5],[y+.55,z-.5]],-3,3,0,0,true);
      else if(k==='pack'){this.form(b,c(1),[[8.6,3.2,1.9,0,-2.2],[13,3,1.8,0,-2.1]],.3);this.form(b,c(.4),[[13,3.6,1.1,0,-2.1],[14,3.6,1.1,0,-2.1]],.3)}
      else{this.form(b,c(k==='basket'?1.4:.9),[[8.3,2.5,1.8,0,-2.1],[10.4,3.5,2.5,0,-2.5],[12.4,2.9,2.1,0,-2.3],[13.2,1.4,1.2,0,-2.1]]);if(k==='basket')this.form(b,'#9ab8c8',[[12.4,2.4,1.6,0,-2.3],[13.6,1.6,.9,0,-2.3]])}
    }
  }
  face(L){
    const b=this.head,S=pal(L.skin),H=pal(L.hair),on=this.crown,has=re=>on.some(([p])=>re.test(p)),closed=has(HIDES.face);
    if(!closed){
      this.form(b,S[1],[[13.71,1.21,1.45,0,.27],[14.34,1.88,1.93,0,.13],[15.59,1.92,1.96]]);
      if(L.race==='skeleton'||L.race==='ghoul'||L.race==='wraith')this.near(()=>{for(const s of [-1,1])this.box(b,'#17141c',s*.46,14.92,1.02,.52,.5,.2);this.box(b,'#17141c',0,14.2,1.04,.9,.2,.16)});
      // (taken for a small picture: two eyes, under his hair's edge)
      else if(this.bold)this.near(()=>{const [y,w,h,x]=this.bold.eyes;for(const s of [-1,1])this.box(b,'#1c1618',s*x,y,1.08,w,h,.1)})
      else if(this.detail===1)this.box(b,'#2a2226',0,14.98,1.04,1.24,.24,.12);
      for(const s of [-1,1]){
        if(this.detail<1||L.ears||L.race==='goblin'||L.race==='hobgoblin'){const far=L.race==='goblin'||L.race==='hobgoblin';this.near(()=>this.form(b,S[2],[[14.38,.26,.32,s*.94],L.ears&&!far?[14.9,.5,.46,s*1.14,-.05]:[14.81,.37,.42,s*.96],[far?15.7:L.ears?15.85:14.99,.14,.23,s*(far?2.3:L.ears?1.84:1.02),far?-.4:L.ears?-.42:-.09]],0))}
        if(L.tusk&&L.race!=='troll')this.near(()=>this.form(b,'#ffe3ad',[[13.95,.32,.28,s*.45,1.1],[14.64,.08,.1,s*.56,1.27]],0))
      }
    }
    if(L.race==='troll'){
      // (a troll's: a great nose under a heavy brow, tusks up from a jutting jaw, ears out and back, a tuft)
      this.form(b,S[2],[[13.3,1.5,1.3,0,.75],[14,2,1.7,0,.5]],.3);this.form(b,S[1],[[13.9,1.05,.9,0,1.45],[14.5,.95,1.1,0,1.5],[15.2,.5,.6,0,1.1]],.2);this.box(b,S[2],0,15.35,.95,1.7,.4,.5);
      for(const s of [-1,1]){this.rope(b,S[1],[[14.9,0,s*.9],[15.5,-.5,s*1.7],[16.1,-1.1,s*2.5]],.9,.15);this.near(()=>{this.rope(b,'#ece4cc',[[13.6,1.35,s*.6],[14.4,1.55,s*.72]],.4,.1);this.box(b,'#e0c050',s*.5,14.95,1.12,.34,.3,.2)})}
      this.near(()=>this.form(b,'#3e3a36',[[15.7,1,1.6,0,-.3],[16.8,.3,.5,0,-.8]],0));return
    }
    if(L.beard){
      const c=pal(L.beard),long=/Braid|F$/.test(L.beardStyle||'')||L.race==='dwarf'&&!this.own;
      if(!closed||long)this.form(b,c[2],long?[[11.6,.7,.5,0,1.45],[12.9,1.7,.9,0,1.25],[13.99,2,1.3,0,.7],[14.4,2,1.1,0,.7]]:[[13.24,.61,.5,0,.98],[13.99,1.7,1.23,0,.64],[14.3,1.85,1.02,0,.68]]);
      if(!closed)this.near(()=>this.box(b,c[1],0,13.85,long?1.42:1.22,long?.7:.34,.73,.19))
    }
    if(!closed&&!this.detail&&!has(HIDES.back))this.form(b,S[1],[[14.39,.34,.33,0,1.12],[14.87,.21,.18,0,1.02]],0);
    if(!has(HIDES.hair))this.hair(L,b,S,H);
    else if(!has(HIDES.back)&&L.hairStyle!=='bald'&&/Long|Mid|long/.test(L.hairStyle||(L.shortHair===false?'long':'')))this.tail(b,H,/Mid/.test(L.hairStyle)?13.61:12.28);
    for(const [p,M,f,C] of on){this.tile=UnitAtlas.helm(p,M,L);f?f(this,M,C):RIG_HEAD[p](this,M)}
  }
  tail(b,H,h){this.form(b,H[2],[[h,1.75,.73,0,-1.18],[15.02,2.05,.99,0,-.84]]);this.fine(()=>this.box(b,H[1],-.24,(15+h)/2,-1.47,.53,15-h,.26))}
  hair(L,b,S,H){
    if(L.hairStyle==='bald'||this.crown.some(([p])=>p==='mohawk')){this.form(b,S[1],[[15.29,1.97,2.16],[15.91,1.78,1.94],[16.15,1.17,1.29]]);return}
    if(L.hairStyle==='cropBun')this.form(b,H[1],[[15.16,.8,.69,0,-1.05],[15.8,1.09,1.19,0,-1.22],[16.47,.73,.89,0,-1.1]]);
    const long=L.hairStyle?/Long|Mid/.test(L.hairStyle):L.shortHair===false;
    if(long)this.tail(b,H,L.hairStyle==='cropMid'?13.61:12.28);
    this.form(b,H[1],[[14.99,2.17,2.33,0,-.07],[15.8,2.24,2.47,0,-.08],[16.27,1.51,1.81,-.09,-.16]]);
    this.near(()=>this.form(b,H[2],[[13.96,1.58,.87,0,-.63],[15.38,2.17,1.39,0,-.52]]));
    this.fine(()=>{
      for(const s of [-1,1]){
        this.box(b,H[2],s*.88,14.96,.66,.31,.93,.42);
        this.box(b,H[0],s*.55,15.92,.27,.59,.36,1.34);
        this.box(b,H[2],s*.68,15.24,-.89,.32,1.09,.32)
      }
      this.form(b,H[1],[[14.79,.32,.26,-.45,1.03],[15.76,1.29,.91,-.16,.77],[16.32,.93,1.4,.14,.19]],0)
    })
  }
  // (a leg and an arm, s his side: -1 his weapon's; w what covers them. Your hero's own: his coat's sleeves under iron pauldrons)
  limbs(L,s,w){
    const {thigh,shin,foot}=this.legs[s<0?0:1],{upper,elbow,hand}=this.arms[s<0?0:1],x=s*.85,a=s*2.08,own=this.plain;
    if(own)Object.assign(w,{thigh:L.legsC||L.legs||w.thigh,boot:L.feetC||'leather',shin:L.feetC||'leather',foot:L.feetC||'leather',hand:L.handsC||'leather',gaunt:0});
    const long=w.robe&&this.detail;
    const troop=this.troop,far=troop&&this.detail===2;
    const plate=troop&&w.greave&&!w.robe;
    this.tile=UnitAtlas.cloth(w.thigh,L);
    if(!long&&(far||plate))this.form(thigh,pal(w.thigh)[1],[[3.92,1.15,1.32,x],[8.39,1.56,1.93,x]]);
    else if(!long)this.form(thigh,pal(w.thigh)[1],[[3.92,1.09,1.22,x],[6.21,1.46,1.74,x],[8.39,1.56,1.93,x]]);
    // The greave itself forms the shin. Keep the knee and ankle on their original joints.
    this.tile=UnitAtlas.cloth(w.greave||w.shin,L);
    if(plate&&far)this.form(shin,rigTone(w.greave,1.4),[[.46,1.01,1.12,x],[4.65,1.36,1.56,x,.1]]);
    else if(plate)this.form(shin,rigTone(w.greave,.93),[[.46,1.01,1.12,x],[3.25,1.37,1.56,x,.03],[4.65,1.25,1.56,x,.1]]);
    else if(!long)this.form(shin,pal(w.shin)[1],[[.44,.91,.98,x],[2.73,1.24,1.37,x,-.14],[4.49,1.04,1.22,x]]);
    this.tile=UnitAtlas.cloth(w.boot||w.foot,L);
    if(own)this.form(shin,pal(w.boot)[0],[[3.43,1.24,1.48,x],[3.82,1.31,1.52,x]]);
    else if(w.boot&&!w.robe&&!w.greave)this.near(()=>this.form(shin,rigTone(w.boot,2.3),[[.5,1.15,1.3,x],[2.1,1.36,1.55,x,-.04]]));
    if(!plate&&w.greave&&!w.robe)this.near(()=>this.form(shin,rigTone(w.greave,.8),[[1,1.2,1.3,x,.08],[3,1.4,1.6,x,.08],[4.7,1.3,1.6,x,.12]]));
    this.tile=UnitAtlas.cloth(w.foot,L);
    if(far)this.form(foot,rigTone(w.foot,2.6),[[0,1.11,2.09,x+s*.05,.38],[.94,.96,1.28,x,.08]]);
    else this.form(foot,own?pal(w.foot)[2]:rigTone(w.foot,2.6),[[0,1.13,2.09,x+s*.055,.39],[.34,1.12,2.01,x+s*.055,.38],[.94,.97,1.15,x,.02]],.54);
    this.tile=own?UnitAtlas.cloth(L.outer,L):w.upper===w.trunk?this.fabric:UnitAtlas.cloth(w.upper,L);
    const A=pal(own?L.outer:w.upper),M=pal('iron');
    if(troop&&w.pauldron&&!this.pads){
      this.form(upper,rigTone(w.upper,1.7),[[9.29,1,1.12,a],[12,1.42,1.7,a]]);
      this.round(upper,w.pauldron,.72,[[11.51,1.8,2.04,a+s*.19],[12.62,2.18,2.38,a+s*.13],[13.43,1.15,1.56,a-s*.31]]);
      this.near(()=>this.round(upper,L.team||w.pauldron,1.48,[[11.48,1.87,2.1,a+s*.19],[11.84,2,2.22,a+s*.17]]))
    }else this.form(upper,own?A[2]:rigTone(w.upper,w.weave?1.2:1.1),w.robe?[[9.29,1.2,1.3,a],[12.82,1.4,1.7,a]]:[[9.29,.99,1.1,a],[11.98,1.43,1.58,a+s*.05],[13.01,1.15,1.38,a-s*.14]]);
    this.tile=own?UnitAtlas.steel:this.fabric;
    if(own||(!troop&&w.pauldron&&!this.pads)){
      const c=own?M:pal(w.pauldron),k=own?0:.32;
      this.form(upper,own?c[1]:rigTone(w.pauldron,.7),[[11.65,1.49+k,1.81+k,a+s*.11],[12.58,1.79+k,2.16+k,a+s*.08],[13.35,.89+k,1.34,a-s*.28]],.51);
      this.near(()=>this.form(upper,own?c[0]:rigTone(w.pauldron,1.5),[[11.61,1.55+k,1.87+k,a+s*.11],[11.93,1.68+k,1.99+k,a+s*.1]],.51))
    }
    this.tile=UnitAtlas.linen;
    if(w.band)this.near(()=>this.form(upper,rigTone(w.band,1),[[10.6,1.35,1.5,a],[11.2,1.4,1.56,a]]));
    // The near gauntlet covers the wrist. At distance the sleeve reaches the hand.
    this.tile=UnitAtlas.cloth(own?L.outer:w.fore,L);
    if(plate&&w.gaunt){
      const wrist=far?[6.97,.94,1.04,a]:[8.1,1.04,1.18,a];
      this.form(elbow,rigTone(w.fore,1.3),[wrist,[9.91,1.05,1.14,a]])
    }else this.form(elbow,own?A[3]:rigTone(w.fore,1.3),w.robe?[[6.5,1.7,1.9,a],[9.91,1.05,1.2,a]]:[[6.97,.88,.99,a],[8.97,1.08,1.21,a],[9.91,1.01,1.09,a]]);
    this.tile=UnitAtlas.cloth(w.gaunt||w.hand,L);
    if(own)this.form(elbow,'#cf9139',[[7.36,1,1.14,a],[7.65,1.05,1.18,a]]);
    else if(w.gaunt)this.near(()=>this.form(elbow,rigTone(w.gaunt,.6),[[7,1.15,1.25,a],[8.2,1.3,1.42,a]]));
    const held=s<0?L.weapon:shieldLook(L)||L.offWeapon||L.offTorch||L.tome;
    const {y}=hand.userData,knuckles=[y-.52,.78,held?.92:.73,a,held?.06:.14],wrist=[y+.46,.87,.93,a];
    const palm=[y-.06,held?1.01:.9,held?1.09:.85,a,.08];
    this.form(hand,pal(w.hand)[1],troop?[knuckles,wrist]:[knuckles,palm,wrist],.53);
    if(held)this.fine(()=>this.form(hand,rigTone(w.hand,1.45),[
      [y-.24,.29,.42,a-s*.36,.22],[y+.22,.32,.44,a-s*.38,.02]
    ],0))
  }
  // (torch: one burning in his off hand; empty: his weapon left off, held as if it were there)
  equip(L,torch,empty){
    if(shieldLook(L))this.shieldOn(L);
    this.tile=UnitAtlas.wood;
    if(torch){
      const h=this.flame=this.lamp,{x,y}=this.hold.userData,oak='#834526';
      this.box(h,oak,x,y+1.61,0,.34,4.44,.34);
      this.form(h,L.offTorch?pal(L.offTorch)[1]:'#442028',[[y+3,.54,.54,x],[y+4,.91,.91,x]]);
      if(L.offTorch)this.box(h,'#37252a',x,y+4,0,.64,.52,.64)
    }
    if(this.stows)Sheath3D.stow(this,L);
    if(empty)return;
    if(this.weapon)this.arm(L,this.weapon);
    if(this.stowed&&!L.tome||!(L.tome||L.offWeapon)||torch||this.shield||this.bow||this.weapon==='staff'||this.hold3==='heavy')return;
    if(L.tome){this.tome=true;this.book(L.tome)}
    else if(L.offWeapon&&!RIG3D.long[L.offWeapon]&&!/bow$/.test(L.offWeapon)){
      this.off=L.offWeapon==='wand'?'wand':'blade';this.arm(L,L.offWeapon,this.hold)
    }
  }
  // Closed codex, with its spine under the thumb and the page block between the boards.
  book(col){
    this.tile=UnitAtlas.hide;
    const b=this.hold,{x,y}=b.userData,c=pal(col),board='#5d3040',u=x+.64,h=y+.56;
    const face=(tone,w,d,z,diamond=false)=>{
      const [a,q,e,f]=diamond?[[u,h+d,z],[u-w,h,z],[u,h-d,z],[u+w,h,z]]:[[u-w,h-d,z],[u+w,h-d,z],[u+w,h+d,z],[u-w,h+d,z]];
      this.tri(b,tone,a,q,e);this.tri(b,tone,a,e,f)
    };
    if(this.detail>1){
      this.box(b,board,u,h,.74,2.58,3.32,.92);
      face('#edd1a0',1.11,1.46,1.21);
      face(c[2],.98,1.35,1.23)
    }else{
      for(const z of [.36,1.08])this.box(b,board,u,h,z,2.58,3.32,.18);
      this.box(b,'#edd1a0',u,h,.72,2.36,3.04,.58);
      this.box(b,c[2],u-1.1,h,.72,.47,3.38,.98);
      for(const s of [-1,1])this.box(b,c[1],u-1.1,h+s*1.09,.74,.53,.21,1.01);
      this.box(b,c[1],u+1.13,h,.79,.43,.52,.99)
    }
    face(c[0],.64,.94,1.25,true);
    this.near(()=>face(c[2],.36,.55,1.28,true))
  }
  readBook(lift,wave){
    this.reach(this.arms[1],.31+.31*lift+.06*wave,.25,1.25+.16*lift);
    this.hold.rotation.set(-.41-.37*lift,.16,-.12)
  }
  pointWand(draw,attack,wave){
    const fire=Math.sin(attack*Math.PI),ready=attack?1-attack:draw;
    this.reach(this.arms[0],.31+.7*ready+.87*fire+.09*wave,.21+.1*ready,1.03+.28*ready-.89*fire);
    this.grip.rotation.set(.46-.24*ready+.89*fire,.08,.28*(1-fire))
  }
  // One bevelled shell. The paint meets the rim and the boss shares the centre of the face.
  soldierShield(m,team,x,y){
    const b=this.hold,round=m==='wood',near=this.detail===1,n=near?10:8;
    const edge=round?Array.from({length:n},(_,i)=>[3.03*Math.cos(i*2*Math.PI/n),3.03*Math.sin(i*2*Math.PI/n)]):
      [[-2.5,2.65],[-2.4,-.55],[-1.62,-2.48],[0,-4],[1.62,-2.48],[2.4,-.55],[2.5,2.65],[0,2.95]];
    const ring=(k,z)=>edge.map(([u,v])=>[x+k*u,y+k*v,z]);
    const rim=ring(1,.88),field=ring(.85,1.18),back=[x,y,.52],boss=[x,y,1.59];
    const light=rigTone(team,.55),dark=rigTone(team,1.58),trim=rigTone(m,round?1.11:.46),inside=rigTone('wood',2);
    const hub=round&&near?ring(.235,1.48):null;
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length,paint=round?(i%2?dark:light):(i<3||i===7?dark:light);
      this.tri(b,inside,back,rim[j],rim[i]);
      this.tri(b,trim,rim[i],rim[j],field[i]);this.tri(b,trim,field[i],rim[j],field[j]);
      if(hub){
        this.tri(b,paint,field[i],field[j],hub[i]);this.tri(b,paint,hub[i],field[j],hub[j]);
        this.tri(b,PPAL.iron[0],hub[i],hub[j],[x,y,2.04])
      }else this.tri(b,paint,field[i],field[j],boss)
    }
    if(!round&&near){
      const c=PPAL.linen[0];
      for(const s of [-1,1]){
        const a=[x,y+.55,1.59],d=[x+s*1.92,y-.5,1.29],e=[x+s*1.92,y+.36,1.29],f=[x,y+1.42,1.45];
        this.tri(b,c,a,s>0?d:f,e);this.tri(b,c,a,e,s>0?f:d)
      }
    }
  }
  /* his shield on his fist (figures.js ShieldGear's kinds and colours): a goblin's planks and their iron bands; a wooden one round, its
     boss iron; any other a heater. A soldier's face his side's colour, its rim his kind's; one you equip its own, its rim iron */
  shieldOn(L){
    const m=shieldLook(L),mine=!L.shield&&!!L.offShield,g=RIG_GOLD,{x,y}=this.hold.userData,a=this.guard=this.hold;this.shield=m;
    this.tile=m==='wood'||m==='plank'?UnitAtlas.wood:UnitAtlas.steel;
    if(m==='plank'){
      for(const i of [-1,0,1])this.box(a,rigTone('wood',i?1:1.7),x+i*1.15,y+.1+(i?0:.35),.95,1.08,6.2-(i<0?.6:0),.3);
      this.tile=UnitAtlas.steel;
      for(const h of [-1.6,1.7])this.near(()=>this.box(a,rigTone('iron',1),x,y+h,1.14,3.5,.5,.14));return
    }
    if(this.troop&&L.shield&&(m==='wood'||m==='steel'))return this.soldierShield(m,L.team||'blue',x,y);
    const face=mine?m:L.team||'blue',rim=mine?'iron':m,ring=(n,r,o=0)=>Array.from({length:n},(q,i)=>[Math.cos((i+o)*2*Math.PI/n)*r,Math.sin((i+o)*2*Math.PI/n)*r]);
    if(m==='wood'&&!mine||m==='wood'){
      const n=this.detail?6:10;this.slab(a,rigTone(rim,1),ring(n,2.75,.5),.76,1,x,y);this.slab(a,rigTone(face,.6),ring(n,2.3,.5),.95,1.12,x,y);
      this.near(()=>this.form(a,pal('iron')[0],[[y-.62,.5,.4,x,1.2],[y,1.3,.8,x,1.25],[y+.62,.5,.4,x,1.2]]));return
    }
    const H=(k,w=1)=>[[-2.08,2.34],[2.08,2.34],[2,-.6],[1.2,-2.2],[0,-3.4],[-1.2,-2.2],[-2,-.6]].map(([u,v])=>[u*k*w,v*k]);
    if(this.own){
      // (your hero's own shield, its cross of gold)
      const C=pal(face);
      this.form(a,g,[[y-3.15,.57,.39,x,.84],[y-1.01,3.79,.44,x,.84],[y+2.34,4.16,.43,x,.84]]);
      this.form(a,C[1],[[y-2.68,.49,.29,x,1.05],[y-.91,3.36,.33,x,1.1],[y+2.08,3.71,.33,x,1.1]]);
      this.box(a,g,x,y+.13,1.3,.36,3.85,.14);this.box(a,g,x,y+.88,1.3,3.67,.36,.14);return
    }
    this.slab(a,rigTone(rim,1),H(1),.76,1,x,y);this.slab(a,rigTone(face,.6),H(.82),.95,1.12,x,y);
    this.near(()=>{const lum=this.tint.set(rigTone(face,1)),d=lum.r*.3+lum.g*.59+lum.b*.11>.4?3:0;this.box(a,rigTone(face,d),x,y+.2,1.16,.5,2.6,.12);this.box(a,rigTone(face,d),x,y+.7,1.16,1.9,.5,.12)})
  }
  // A blade's sections are [height, sweep, half width]. The two bevels meet at the ridge.
  blade(b,rows,spine,edge,depth){
    const {x,y}=b.userData;
    let last;
    for(const [h,z,w] of rows){
      const t=Math.min(depth,w),ring=[[x,y+h,z+w],[x+t,y+h,z],[x,y+h,z-w],[x-t,y+h,z]];
      if(!last){this.tri(b,spine,ring[0],ring[2],ring[1]);this.tri(b,spine,ring[0],ring[3],ring[2])}
      else for(let i=0;i<4;i++){
        const j=(i+1)%4,c=i===0||i===3?edge:spine;
        this.tri(b,c,last[i],last[j],ring[i]);this.tri(b,c,ring[i],last[j],ring[j])
      }
      last=ring
    }
    this.tri(b,edge,last[0],last[1],last[2]);this.tri(b,edge,last[0],last[2],last[3])
  }
  namedArm(b,id,bar){
    const {x,y}=b.userData,bone='#e9c992',ivory='#fff5db',gold='#e9ae39',wrap='#562e24',far=this.detail===2;
    const band=(c,h,l,w)=>this.box(b,c,x,y+h,0,w,l,w);
    switch(id){
      case 'trollclub':this.tile=UnitAtlas.bone;
        bar(wrap,-.4,5.6,.61);
        this.tube(b,['#a57b53',bone,ivory],[[y+1.7,0,.78,.78],[y+4.8,.2,1.32,1.32],[y+6.35,.08,2.21,2.85],[y+7.1,.13,1.8,2.1]],x,[6,6,4]);
        this.near(()=>{band('#7a4932',2.3,.52,1.04);this.tube(b,[bone,ivory,bone],[[y+5.16,.58,1.02,1.06],[y+6.48,1.06,1.59,1.72],[y+7.05,1.18,.95,1.04]],x,[4,4,4])});
        return true;
      case 'wyrmspear':{this.tile=UnitAtlas.bone;
        const [h,foot]=RIG3D.long.spear;this.pole=true;
        bar('#394745',(h-foot)/2,h+foot,.48);
        band(gold,h-.55,.85,.76);
        this.blade(b,[[h-.3,0,.32],[h+.36,.12,.84],[h+1.56,.21,.44],[h+2.55,-.28,.04]],bone,ivory,.3);
        this.near(()=>{for(const n of [0,1])this.blade(b,[[h-.4+n*.63,-1.19+n*.22,.04],[h+.18+n*.63,-.42,.27]],'#a96b37',ivory,.14)});
        return true
      }
      case 'fangdagger':this.tile=UnitAtlas.bone;
        bar(wrap,0,2,.44);band('#a3723a',.86,.38,.9);
        this.blade(b,[[.96,0,.54],[2.15,.16,.45],[3.3,-.01,.26],[4.15,-.58,.035]],bone,ivory,.24);
        this.near(()=>band(bone,-.94,.39,.56));return true;
      case 'clawblade':
        bar('#362331',0,2.2,.46);this.box(b,'#ba6228',x,y+.9,0,.7,.48,1.96);
        this.blade(b,[[.97,0,.41],[3.6,.47,.65],[5.77,.49,.9],[6.95,-.02,.58],[7.7,-1.17,.04]],'#d77829','#ffe19b',.22);
        this.near(()=>{for(const h of [-.86,.51])band('#e99537',h,.24,.52)});return true;
      case 'kingsblade':
        bar('#41202b',0,2.28,.38);this.box(b,gold,x,y+.8,0,.55,.34,2.16);
        this.rope(b,gold,[[y+.86,.95,x],[y-.42,1.03,x],[y-1.15,0,x]],.34,.27,3);
        this.blade(b,[[.92,0,.4],[3.5,0,.36],[5.76,-.35,.42],[6.94,-.92,.37],[7.75,-1.94,.04]],'#90afc6','#fff2c3',.17);
        this.near(()=>band(gold,-1.07,.48,.57));return true;
      case 'dragonfang':
        bar(wrap,-.79,3.52,.47);
        for(const s of [-1,1]){
          this.rope(b,'#de8535',[[y+.95,0,x],[y+1.54,s*1.32,x],[y+.74,s*2.27,x]],.96,.21,4);
          this.near(()=>this.rope(b,'#be4826',[[y+1.39,s*1.28,x],[y+1.83,s*1.96,x]],.67,.09,3))
        }
        this.blade(b,[[.83,0,.56],[2.13,0,1.02],[8.36,0,.67],[10.84,0,.045]],'#542b35','#eb873e',.29);
        if(!far){
          band(gold,-2.42,.52,.69);
          for(const s of [-1,1]){
            const a=[x+s*.30,y+1.3,0],d=[x+s*.30,y+2.31,s*.23],e=[x+s*.30,y+8.48,0],f=[x+s*.30,y+2.31,-s*.23];
            this.tri(b,'#ffcb51',a,e,d);this.tri(b,'#ffcb51',a,f,e)
          }
        }
        return true
    }
    return false
  }
  /* what he holds, along his grip from its joint: up from his hand, its edge before him. Tempered (L.temper: data/buffs.js), its
     blade, haft, guard and rune their own */
  arm(L,w,b=this.grip){
    const {x,y}=b.userData,style=b===this.grip?L.weaponStyle:L.offStyle;
    this.tile=UnitAtlas.steel;
    const thick=this.bold?.haft||1,bar=(c,h,l,d=.35)=>this.box(b,c,x,y+h,0,d*thick,l,d*thick);
    if(style&&style[0]!=='#'&&this.namedArm(b,style,bar))return;
    const Tp=L.temper&&typeof WEAPON_TIERS!=='undefined'?BUFFS[WEAPON_TIERS[L.temper-1]]?.temper:null;
    const metal=style?.[0]==='#'?pal(style):null,W=Tp?.haft||PPAL.wood,M=metal||Tp?.blade;
    const g=metal?metal[1]:Tp?.guard?.[1]||'#dfaa4e',oak=metal?metal[2]:Tp?.haft?W[1]:'#834526',steel=M?M[1]:'#aec6d7',edge=M?M[0]:'#edfaff';
    const S=(c,pts,t=.3)=>this.slab(b,c,pts.map(([u,v])=>[u,v]),-t/2,t/2,x,y,true),rune=h=>Tp?.rune&&this.box(b,Tp.rune,x,y+h,0,.5,.6,.5);
    this.tile=w==='net'?UnitAtlas.linen:w==='sling'?UnitAtlas.hide:UnitAtlas.wood;
    if(w==='wand'){
      this.form(b,'#623928',[[y-.91,.47,.47,x],[y+2.5,.32,.32,x]],0);
      this.tile=UnitAtlas.steel;
      this.form(b,steel,[[y+2.35,.43,.43,x],[y+2.98,.86,.86,x]],0);
      this.blade(b,[[2.82,0,.21],[3.52,0,.68],[4.56,0,.04]],steel,edge,.59);
      this.near(()=>bar(edge,-.8,.35,.57));return
    }
    if(/bow$/.test(w)){
      this.bow=true;const k=w==='longbow'?1.55:1.3;
      if(w==='xbow'){
        this.box(b,oak,x,y,.9,.56,.6,5.4);this.box(b,metal?.[0]||PPAL.iron[1],x,y+.1,3.2,.62,.5,.5);
        for(const s of [-1,1]){this.slab(b,metal?.[1]||PPAL.steel[2],[[s*.2,3.5],[s*2.9,2.2],[s*2.9,1.8],[s*.2,3]].map(([u,v])=>[y+u,v]),-.18,.18,x,0,true)}
        this.near(()=>this.box(b,'#cfb599',x,y,1.8,.1,5.6,.1));return
      }
      if(this.troop){
        const reach=k*3.85;
        for(const s of [-1,1]){
          const p=[[y,0,x],[y+s*reach*.55,-.36,x],[y+s*reach*.87,-1.38,x],[y+s*reach,-2.08,x]];
          this.rope(b,oak,p,.64,.31,3)
        }
        this.rope(b,PPAL.linen[1],[[y-reach,-2.08,x],[y+reach,-2.08,x]],.14,.14,3);return
      }
      for(const s of [-1,1]){
        this.form(b,oak,[[y+s*2.1*k,.4,.45,x,-.45],[y,.57,.48,x]].sort((a,b)=>a[0]-b[0]),0);
        this.form(b,g,[[y+s*3.55*k,.24,.31,x,-1.66],[y+s*2.1*k,.4,.48,x,-.45]].sort((a,b)=>a[0]-b[0]),0)
      }
      this.box(b,'#cfb599',x,y,-1.66,.1,7.1*k,.1);
      return
    }
    if(w==='sling'){this.near(()=>{this.box(b,rigTone('leather',1),x,y-1.7,0,.14,2.8,.14);this.form(b,rigTone('leather',2),[[y-3.6,.5,.6,x],[y-3.1,.9,.9,x],[y-2.8,.4,.4,x]])});return}
    if(w==='whip'){bar(oak,.4,2.2,.34);this.near(()=>{const c=rigTone('leather',2);for(const [h,z,l] of [[2,.5,1.4],[2.2,1.8,1.6],[1.2,3,1.8],[-.6,3.7,2.2]])this.box(b,c,x,y+h,z,.2,h<2?l:.24,h<2?.24:l)});return}
    if(w==='net'){this.form(b,PPAL.hemp[1],[[y-5,1.7,1.7,x],[y-2.6,1.4,1.4,x],[y,.5,.5,x]]);this.near(()=>this.form(b,PPAL.hemp[2],[[y-4.2,1.9,1.9,x],[y-3.8,1.8,1.8,x]]));return}
    if(w==='lute'){this.form(b,W[1],[[y-1.6,1.7,.9,x,.6],[y-.2,2.1,1,x,.6],[y+.9,.9,.7,x,.6]]);this.box(b,W[2],x,y+2.6,.6,.4,3.6,.3);return}
    if(RIG3D.long[w]){
      this.pole=true;const [h,foot]=RIG3D.long[w];
      bar(oak,(h-foot)/2,h+foot,.42);
      this.tile=/^(hoe|pick|spear|lance|pike)$/.test(w)?UnitAtlas.steel:UnitAtlas.wood;
      if(w==='staff'){this.near(()=>bar(g,h-.1,.69,.65));this.form(b,metal?.[0]||Tp?.rune||(L.race==='orc'||L.race==='goblin'?'#8ce07a':L.race==='human'?'#b0a0f0':'#8cf1eb'),[[y+h,.5,.5,x],[y+h+.9,1.45,1.3,x],[y+h+2.2,.2,.2,x]],0)}
      else if(w==='hoe')this.form(b,PPAL.steel[1],[[y+h-.5,.3,1.9,x,.9],[y+h+.1,1.1,2.1,x,.8]],0);
      else if(w==='pick'){S(PPAL.steel[2],[[h-.9,-2.6],[h+.1,-1.2],[h+.4,0],[h+.1,1.2],[h-.9,2.6],[h-.4,0]],.5)}
      else if(w==='crook'){this.box(b,oak,x,y+h+.1,.8,.42,.42,1.9);this.box(b,oak,x,y+h-.7,1.6,.42,1.7,.42)}
      else if(w==='rod')this.near(()=>this.box(b,'#d8dce4',x,y+h-2.6,.3,.1,5.2,.1));
      else{
        this.near(()=>bar(g,h-.1,.69,.65));this.form(b,edge,[[y+h,.38,.47,x],[y+h+.81,.5,1.2,x],[y+h+2.54,.12,.1,x]],0);
        if(w==='lance'&&L.team&&this.troop){
          this.tile=UnitAtlas.linen;
          const top=[x,y+h-.38,-.15],foot=[x,y+h-2.85,-.15],notch=[x+.36,y+h-1.63,-3.12],c=rigTone(L.team,.88);
          this.skin(b,c,c,[top,foot,notch]);
          this.skin(b,c,c,[top,notch,[x-.32,y+h-.88,-5.1]]);
          this.skin(b,PPAL.linen[0],PPAL.linen[1],[foot,notch,[x-.32,y+h-3.26,-4.86]])
        }else if(w==='lance'&&L.team)this.near(()=>S(rigTone(L.team,1),[[h-.4,-.2],[h-2.2,-.2],[h-1.3,-3.4]],.16))
      }
      rune(h-1.4);return
    }
    const n=RIG3D.blade[w]||6.52;
    if(/axe|hammer/.test(w)){
      // (a great one's haft runs on under his hands)
      const low=w==='axe'?1.55:3.2;bar(oak,(n+.3-low)/2,n+.3+low,.42);
      this.tile=UnitAtlas.steel;
      if(w==='hammer'){this.box(b,steel,x,y+n,.2,1.3,1.5,3.1);this.near(()=>this.box(b,edge,x,y+n,1.8,1.5,1.7,.3))}
      else{
        const k=w==='bigaxe'?1.35:1,blade=s=>[[n+.6*k,s*.2],[n+1.5*k,s*1.9*k],[n,s*2.35*k],[n-1.6*k,s*1.9*k],[n-.6*k,s*.2]];
        S(steel,blade(1),.36);if(w==='bigaxe')S(steel,blade(-.8),.36);
        this.near(()=>S(edge,[[n+1.55*k,1.9*k],[n+.1,2.6*k],[n-1.65*k,1.9*k],[n,2.05*k]],.24))
      }
      rune(n-1.8);return
    }
    if(w==='club'){const W=pal('#7a5a3a');this.form(b,W[1],[[y-1.4,.5,.5,x],[y+1.6,.7,.7,x],[y+n-1.4,1.6,1.6,x],[y+n,1.2,1.2,x]],.3);this.near(()=>{for(const [h,u,v] of [[n-1.6,.8,.3],[n-2.8,-.7,.4],[n-2,.1,-.85]])this.box(b,W[0],x+u,y+h,v,.5,.5,.5)});return}
    this.tile=UnitAtlas.steel;
    if(w==='cleaver'){bar(oak,0,1.9,.4);S(steel,[[.9,-.3],[n+.6,-.4],[n+.2,1.3],[.9,.9]],.24);return}
    bar('#3e2622',0,1.99,.31);bar(g,-1.04,.39,.51);
    this.box(b,g,x,y+.83,0,2.1,.32,.41);
    this.form(b,steel,[[y+.96,.68,.28,x],[y+n,.45,.19,x],[y+n+1.24,.06,.06,x]],0);
    this.near(()=>this.form(b,edge,[[y+.98,.19,.3,x-.25],[y+n,.13,.21,x-.16],[y+n+1.24,.05,.07,x]],0));
    rune(n*.5)
  }
  // His build: each joint moved and each piece drawn out about its joint as its part of him is (RIG3D.builds).
  fit(){
    const B=this.build,g=B.gear||1,k=this.bold?.gear||RIG_WHOLE.arm,H=k.map(v=>v*g),K=p=>p==='gear'?H:p==='foot'?[B.leg[0],1,B.leg[2]]:B[p],at=this.bones.map(b=>({...b.userData}));
    for(const b of this.bones){
      const u=b.userData,o=at[u.i],p=b.parent?.userData;
      if(!p){u.y=.74+(o.y-.74)*B.leg[1];b.position.y=u.y;continue}
      const q=at[p.i],k=K(p.part),n=[p.x+(o.x-q.x)*k[0],p.y+(o.y-q.y)*(u.part==='body'&&p.part==='leg'?1:k[1]),p.z+(o.z-q.z)*k[2]];
      [u.x,u.y,u.z]=n;b.position.set(n[0]-p.x,n[1]-p.y,n[2]-p.z)
    }
    const P=this.points,J=this.joints;
    for(let i=0,v=0;i<P.length;i+=3,v+=4){
      const u=this.bones[J[v]].userData,o=at[u.i],k=u.part==='leg'&&u.i===0?[B.body[0],1,B.body[2]]:K(u.part);
      P[i]=u.x+(P[i]-o.x)*k[0];P[i+1]=u.y+(P[i+1]-o.y)*k[1];P[i+2]=u.z+(P[i+2]-o.z)*k[2]
    }
    // (a robe or a skirt hung on his hips as long as his legs: none under his feet)
    if(B.leg[1]<1){const y=at[0].y;for(let i=0,v=0;i<P.length;i+=3,v+=4)if(J[v]===0&&P[i+1]<this.hip.userData.y)P[i+1]=this.hip.userData.y+(P[i+1]-this.hip.userData.y)*(this.hip.userData.y-.3)/(y-.3)}
  }
  /* how he stands now, p: phase (his step, rad), move and run (0 to 1), time (s, his breath), attack (0 to 1 through a blow) and its
     style, block, hit, draw (a shot's, 0 to 1) */
  pose(p,clip=false){
    const {phase,time,move,run,attack,style,block,hit,draw}=p;
    const wave=Math.sin(phase)*move,breath=Math.sin(time*2.7),st=attack>0?Math.sin(attack*Math.PI):0;
    const thrust=style==='thrust'||this.pole,high=style==='overhead';
    const cut=st&&!thrust&&!high&&!this.bow?Math.sin(attack*2*Math.PI):0;
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle;
    // (going: his hips and legs his step's, and what his trunk does with it; standing: straight under him)
    const G=move>0?this.stride(phase,move,run):null,stoop=this.build.stoop||0,lean=G?G.lean:0,yaw=G?G.yaw:0;
    if(!G){this.hip.rotation.set(0,0,0);this.hip.position.set(0,ankle+leg,0);for(const {s,thigh,shin,foot} of this.legs){thigh.rotation.set(0,0,0);shin.rotation.set(0,0,0);foot.rotation.set(0,s*.12,0)}}
    for(const l of this.legs)l.thigh.position.z=-l.s*st*.51;
    this.body.position.y=.5+.08*breath-.24*block-.18*st;
    this.body.rotation.set(stoop+.035+lean+.17*st-.31*hit+.06*block,(G?G.turn:0)-.77*cut,(G?G.roll:0)-.08*hit);
    this.strap.rotation.set(.07,0,-.68);
    this.head.rotation.set(-stoop-.08-.45*lean+.18*hit,-yaw*.8+.77*.76*cut+.1*Math.sin(time*1.29)*(1-move),0);
    this.cloak.rotation.set(.053+.15*move+.07*run*move+.04*st+.028*breath,0,0);
    this.hem.rotation.set(.045+.08*move+(G?G.hem:0)+.037*Math.cos(time*3.1),0,.09*wave);
    const sw=G?G.arm:0,eb=G?G.elbow:0,pump=G?G.pump:0,armed=G?G.armed:1;
    for(const {s,upper,elbow,hand} of this.arms){
      const right=s<0,guard=right?0:block,k=(right?this.weapon:this.shield||this.flame)?armed:1;
      const reach=right&&!this.bow?st:0,aim=this.bow?Math.max(draw,attack>0?1-attack:0):0;
      upper.rotation.set(sw*k*s*wave*(1-aim)-reach*(high?1.86:1.06)-.84*guard-(right?1.33:.43)*aim,0,s*(.063+.18*reach)-aim*(right?-.48:.71)-.42*guard);
      elbow.rotation.set(-.23-(eb+pump*Math.max(0,-s*wave))*k*move-.61*guard-.27*reach-(right?.04:1.05)*aim-(!right&&(this.shield||this.flame)?.52:0),0,0);
      hand.rotation.set(-elbow.rotation.x-upper.rotation.x,0,-upper.rotation.z)
    }
    if(this.guard){
      this.guard.rotation.set(0,.74-.69*block,0);
      this.guard.position.x=-block*.6
    }
    const blade=.36+.12*wave+(thrust?1.2*st:1.01*st-1.12*Math.sin(attack*2*Math.PI));
    const pitch=this.bow?.12:this.pole?.08+1.47*st:blade;
    this.grip.rotation.set(pitch,.7*cut,this.weapon==='xbow'?0:(this.bow||this.pole?.13:.46)*(1-st));
    this.grip.position.set(0,0,0);
    if(this.off)this.hold.rotation.set(.36-.12*wave,0,-.46);
    const cast=this.weapon==='wand';
    if(cast&&!clip)this.pointWand(draw,attack,wave);
    if(this.tome&&!clip)this.readBook(cast?(attack?1-attack:draw):0,wave)
  }
  /* his hips and legs in his step (GAIT; phase: his left foot lands at a quarter turn, his right half a stride after; move 0 to
     1, how much of a step it is: a man setting off or pulling up; run 0 to 1). Each foot is on the ground for its share of the
     stride, carried back under him at the pace he goes, then lifted and swung forward, his knee bent to reach it (limb): so his
     feet plant and roll, and a runner is off the ground between them. What his trunk does with it, into G: lean, turn (to his
     hips), yaw (to the way he goes), roll, hem, and his arms' swing (arm, armed, elbow, pump) */
  stride(phase,move,run){
    const W=GAIT.walk,R=GAIT.run,g=this.gait||(this.gait={}),G=this.gaitG||(this.gaitG={});for(const k in W)g[k]=W[k]+(R[k]-W[k])*run;
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle,tau=2*Math.PI,c=phase/tau-.25,wl=c-Math.floor(c),d=g.down,K=Motion3D.kit;
    const on=Math.cos(tau*(wl-d/2)),beat=Math.cos(2*tau*(wl-d/2)),fore=Math.cos(tau*wl),tw=-g.twist*move*fore,ct=Math.cos(tw),sn=Math.sin(tw);
    const u=wl%.5,air=u<d?-g.dip*Math.sin(Math.PI*u/d):g.hop*Math.sin(Math.PI*(u-d)/(.5-d));
    const hx=leg*g.sway*move*on,hy=ankle+leg*(1-move*(g.sit-g.bob*beat-air)),a=.5*g.len*leg*move;
    this.hip.rotation.set(0,tw,0);this.hip.position.set(hx,hy,0);
    for(const {s,thigh,shin,foot} of this.legs){
      let w=wl+(s>0?0:.5);w-=Math.floor(w);let z,y=0,pitch;
      if(w<d){const u=w/d,t=(u-.65)/.35;z=a*(1-2*u);pitch=u<.25?-g.heel*(1-u*4):t>0?g.toe*.6*t*t:0}
      else{const v=(w-d)/(1-d);z=-a*Math.cos(Math.PI*v)-g.kick*leg*move*Math.sin(2*Math.PI*v);y=g.lift*leg*move*Math.sin(Math.PI*Math.pow(v,g.early));pitch=g.toe*(.6+.4*Math.sin(Math.PI*v))*(1-v)-g.heel*v*v}
      const o=thigh.position.x,X=o*(1-g.in*move)-hx;
      this.limb(thigh,shin,foot,X*ct-z*sn-o,ankle+y-hy,X*sn+z*ct,-1);
      foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.y,s*(.12-.08*move))).multiply(K.q.setFromAxisAngle(K.x,pitch*move))
    }
    G.yaw=g.counter*move*fore;G.turn=G.yaw-tw;G.lean=move*(g.lean+g.nod*Math.cos(2*tau*wl));G.roll=-.6*g.sway*move*on;G.hem=move*(g.hem*(beat+air*8)+.07*fore);
    G.arm=g.arm;G.armed=g.armed;G.elbow=g.elbow-.23*run;G.pump=g.pump;return G
  }
  // (an arm set: raised (up, rad: 0 hanging, a quarter turn level before him), out from his side, bent at the elbow; its hand kept level)
  reach(a,up,out,bend){
    a.upper.rotation.set(-up,0,a.s*out);a.elbow.rotation.set(-bend,0,0);a.hand.rotation.set(up+bend,0,-a.s*out)
  }
  /* a limb's end (a hand, a foot) put at (x, y, z) from its top joint, in the frame that joint hangs in: top its upper joint, mid
     its elbow or knee; way 1, an arm (its elbow bent forward), -1, a leg (its knee). What it reached, and how far short it fell (over) */
  limb(top,mid,end,x,y,z,way){
    const a=mid.position.length(),b=end.position.length(),lo=Math.abs(a-b)+.05,hi=(a+b)*.999,O=this.at||(this.at={x:0,y:0,z:0,over:0});
    let d=Math.hypot(x,y,z);if(d<1e-6){y=-lo;d=lo}
    const k=Math.max(lo,Math.min(hi,d))/d;O.over=Math.max(0,d-hi);x*=k;y*=k;z*=k;d*=k;
    const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b)))),A=a+b*Math.cos(bend),C=way*b*Math.sin(bend),g=Math.asin(Math.max(-1,Math.min(1,x/Math.max(A,1e-6))));
    top.rotation.set(Math.atan2(z,y)-Math.atan2(C,-A*Math.cos(g)),0,g);mid.rotation.set(-way*bend,0,0);
    O.x=x;O.y=y;O.z=z;return O
  }
  // (a limb's end put at (x, y, z) from its top joint as limb puts it, its knee or its elbow out to the side (px, py, pz) of the line to it)
  limbOut(top,mid,end,x,y,z,px,py,pz){
    const {h,d,s,q}=this.tools,K=Motion3D.kit,a=mid.position.length(),b=end.position.length();h.set(x,y,z);
    const n=Math.max(Math.abs(a-b)+.05,Math.min((a+b)*.999,h.length())),f=(a*a-b*b+n*n)/(2*n);h.setLength(n);d.copy(h).normalize();
    s.set(px,py,pz).addScaledVector(d,-d.x*px-d.y*py-d.z*pz).setLength(Math.sqrt(Math.max(0,a*a-f*f))).addScaledVector(d,f);
    top.quaternion.setFromUnitVectors(K.y,d.copy(s).normalize().negate());
    mid.quaternion.setFromUnitVectors(K.y,h.sub(s).normalize().negate().applyQuaternion(q.copy(top.quaternion).invert()))
  }
  // (how he stands now, kept: his joints' turns and where his hips are; mix: w of the way back to one kept)
  keep(S=[]){this.bones.forEach((b,i)=>(S[i]||(S[i]=new THREE.Quaternion())).copy(b.quaternion));(S.grip||(S.grip=new THREE.Vector3())).copy(this.grip.position);S.hip=(S.hip||new THREE.Vector3()).copy(this.hip.position);return S}
  mix(S,w){if(w<=0)return;this.bones.forEach((b,i)=>b.quaternion.slerp(S[i],w));this.hip.position.lerp(S.hip,w);if(S.grip)this.grip.position.lerp(S.grip,w)}
  /* the ground a stride of his covers, figure px, walking and running (the owner, 2026-12-23: "characters in the world map do a
     weird jiggle movement or moonwalking"): each foot down for its share of the stride and carried back under him its len (GAIT),
     so a man drawn a stride on each so far he goes keeps his feet to the ground he treads; a stride each 16 px, as his sprite's
     four frames go, his feet slid on under him (his legs' stride is 9.3: a man's, shorter a dwarf's) */
  get strides(){return this.strode||(this.strode=[GAIT.walk,GAIT.run].map(g=>g.len*(this.hip.userData.y-this.legs[0].foot.userData.y)/g.down))}
  /* at ease (STAND; the owner, 2026-12-23: "fix the idle animation or non-combat stance for all characters"), t through one round of
     it (0 to 1): his weight on one leg, its hip up and out over it, the other knee loose, his shoulders level over them; over to
     the other leg and back, breathing, a look to each side. His feet stay where they stand (limb) */
  ease(t){
    const S=STAND,K=Motion3D.kit,turn=2*Math.PI*t,over=a=>Math.tanh(S.dwell*Math.sin(a))/Math.tanh(S.dwell),w=over(turn);
    const glance=Math.sin(turn-S.after),look=glance**5*(glance<0?.62:1);
    const breath=Math.sin(turn*2+.24*Math.sin(turn*2));
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle,hx=leg*S.sway*w,hy=ankle+leg*(1-S.sit),rz=S.hip*w,c=Math.cos(rz),s=Math.sin(rz);
    this.hip.position.set(hx,hy,0);this.hip.rotation.set(0,0,rz);
    for(const l of this.legs){
      const {thigh,shin,foot}=l,o=thigh.position.x,X=o+l.s*S.apart*leg-hx,Y=ankle-hy;thigh.position.z=0;
      this.limb(thigh,shin,foot,X*c+Y*s-o,Y*c-X*s,l.s*S.fore*leg,-1);
      foot.quaternion.copy(this.hip.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.y,l.s*S.toes))
    }
    this.body.rotation.x+=S.slouch-.018*breath;this.body.rotation.y=.06*look;
    this.body.rotation.z=-1.25*rz;this.body.position.y+=.055*breath;
    this.head.rotation.set(this.head.rotation.x-S.slouch*.6+.03*breath,S.look*look,.25*rz-.035*look);this.hem.rotation.x=.045+.03*Math.cos(turn*2-.45)
  }
  /* his pole's foot on the ground beside him, his hand on its haft (the owner, 2026-12-23: "when idle or non combat the pole should
     touch the groud"): it stands at one place (peg: by his hand as his round at ease begins) while he sways, and slides in his hand
     to reach it, whatever his build */
  plant(t){
    const {m,h,d,s,q,e,up}=this.tools;if(!this.peg&&t){this.act('idle',0);return this.act('idle',t)}
    this.trunk(m);for(const b of [this.arms[0].upper,this.arms[0].elbow,this.arms[0].hand]){b.updateMatrix();m.multiply(b.matrix)}
    m.decompose(h,q,s);const [x,z]=this.peg||(this.peg=[h.x-STAND.pole[0],h.z+STAND.pole[1]]);
    d.set(h.x-x,h.y,h.z-z).normalize();e.setFromUnitVectors(up,d);this.grip.quaternion.copy(q.invert()).multiply(e);
    this.grip.position.set(x,0,z).addScaledVector(d,RIG3D.long[this.weapon][1]*(this.build.gear||1)).applyMatrix4(m.invert())
  }
  // (his trunk's place, his hips' with it, into m; and what plant, lean and both reckon with)
  trunk(m){this.hip.updateMatrix();this.body.updateMatrix();return m.multiplyMatrices(this.hip.matrix,this.body.matrix)}
  get tools(){const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();return this.kit3||(this.kit3={m:new THREE.Matrix4(),h:V(),d:V(),s:V(),q:Q(),e:Q(),up:new THREE.Vector3(0,1,0)})}
  /* a two-handed weapon (the owner, 2026-12-23: "Two handed should have different movement like using both arm"): held in both his
     hands, however he goes (CARRY); a great sword, a big axe, a hammer, and a pole with no shield by it */
  get twice(){const k=this.hold3;return !this.shield&&!this.flame&&!this.off&&!this.tome&&!this.L.mount&&(k==='heavy'?'heavy':/^(spear|pike|lance)$/.test(this.weapon)?'pole':null)}
  // (his left hand put on his weapon, far along it from his right (rig px); short of it, his right brings it to him: both keep it)
  both(far){
    const [R,L]=this.arms,{h,d,s,q}=this.tools,g=this.build.gear||1;
    q.copy(R.upper.quaternion).multiply(R.elbow.quaternion).multiply(R.hand.quaternion).multiply(this.grip.quaternion);
    // (short arms, or broad shoulders: his hands closer together on it)
    for(let k=1;k>.2;k-=.2){
      Motion3D.hand(R,h);d.set(0,far*g*k,0).applyQuaternion(q).add(h).add(R.upper.position).sub(L.upper.position);this.limb(L.upper,L.elbow,L.hand,d.x,d.y,d.z,1);
      if(Motion3D.hand(L,s).sub(d).lengthSq()<.06)break
    }
    if(s.lengthSq()>.01){this.limb(R.upper,R.elbow,R.hand,h.x+s.x,h.y+s.y,h.z+s.z,1);Motion3D.level(R)}Motion3D.level(L)
  }
  // (held in both hands as CARRY says: how, or on his way from it to how (u of it, 0 to 1); wave: his step's swing)
  carry(a,b=a,u=0,wave=0){
    const C=CARRY[this.twice],A=C[a],Z=C[b],p=i=>A[i]+(Z[i]-A[i])*u;
    this.reach(this.arms[0],p(0)+p(7)*wave,p(1),p(2));this.grip.rotation.set(p(3),p(4),p(5));this.both(p(6))
  }
  /* at ease with a great weapon: its point (or its head) on the ground before him, both hands on its hilt: it stands still while he
     sways. Too long to stand upright under his hands, its point is further from him; too short to reach (a hammer), he has it by the end
     of its haft */
  prop(){
    const {m,h,d,q,e}=this.tools,[R]=this.arms,n=Motion3D.tip(this),arm=R.elbow.position.length()+R.hand.position.length(),z=arm*STAND.prop[1];
    this.trunk(m);q.setFromRotationMatrix(m);const sh=h.copy(R.upper.position).applyMatrix4(m).y,y=Math.max(sh-arm*.64,Math.min(n,sh-arm*.3)),slip=Math.max(0,y-n);
    h.set(-STAND.prop[0],y,z).applyMatrix4(m.invert()).sub(R.upper.position);this.limb(R.upper,R.elbow,R.hand,h.x,h.y,h.z,1);Motion3D.level(R);
    e.setFromAxisAngle(d.set(1,0,0),Math.PI-Math.acos(Math.min(1,y/n)));this.grip.quaternion.copy(q.invert()).multiply(e);
    if(slip)this.grip.position.set(0,slip,0).applyQuaternion(this.grip.quaternion);this.both(CARRY.heavy.guard[6])
  }
  // (his legs about a mount's back, his hips where he stands: gfx/beast3d.js puts him there)
  straddle(){
    this.hip.rotation.set(0,0,0);this.hip.position.set(0,0,0);
    for(const {s,thigh,shin,foot} of this.legs){thigh.rotation.set(-.95,0,s*.7);thigh.position.z=0;shin.rotation.set(1.05,0,-s*.5);foot.rotation.set(-.2,0,0)}
  }
  // (how he holds what he holds: 'none', 'bow', 'xbow', 'low' (a whip, a sling, a net), 'pole' or weapons.js holdKind)
  get hold3(){const w=this.weapon;return !w?'none':w==='wand'?'wand':/bow$/.test(w)?w==='xbow'?'xbow':'bow':/^(staff|crook|rod|hoe|pick)$/.test(w)?'pole':/^(whip|net|sling|lute)$/.test(w)?'low':holdKind(w)}
  /* at his rest or his work on the map, round and round (unit3d.js figure; the owner, 2026-12-24: "I still see some animations like
     sit, etc that still have ani 3d model or animation"; "I see some scavenger or people that still in 2d sprite when playing in
     3d"). rests: seated on the ground, his knees up and his arms on them ('cross', his legs crossed; 'warm', his hands out to the
     fire): his breath, his weight from side to side, a look about him. His feet stay where they are put (limb) */
  rests(how,turn){
    const [R,L]=this.arms,B=this.body.rotation,H=this.hip,ankle=this.legs[0].foot.userData.y,leg=H.userData.y-ankle,cross=how==='cross',warm=how==='warm',hy=ankle+leg*(cross?.1:.07),
      over=a=>Math.tanh(1.8*Math.sin(a))/Math.tanh(1.8),w=over(turn),look=over(turn+1.1),breath=Math.sin(turn*3);
    H.position.set(0,hy,0);H.rotation.set(0,0,0);
    for(const {s,thigh,shin,foot} of this.legs){
      const o=thigh.position.x;thigh.position.z=0;
      // (crossed: his knees out to his sides, his feet under them before him)
      if(cross){this.limbOut(thigh,shin,foot,-s*leg*.08-o,ankle-hy+leg*.03,leg*(.3+s*.05),s,-.12,.3);foot.rotation.set(.4,0,0)}
      else{this.limb(thigh,shin,foot,s*leg*.05,ankle-hy,leg*(.6+s*.04),-1);foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert()}
    }
    B.set((cross?.16:.3)+.025*breath,.07*look,.05*w);this.body.position.y+=.05*breath;
    this.head.rotation.set(-.14+.03*breath,.42*look,0);this.hem.rotation.x=.3;
    for(const a of this.arms){
      if(a===R?this.weapon:this.shield||this.flame)continue;
      if(warm)this.reach(a,1.12+.05*Math.sin(turn*4+a.s),-.06,.28);else if(cross)this.reach(a,.42+.02*breath,.3,.7);else this.reach(a,.82+.02*breath,.1,.5)
    }
  }
  /* crouches: kneeling at his work, one knee down, his hands busy on the ground before him ('pray': still, his hands together and
     his head bowed; 'search': rummaging, bent low over it, a look over his shoulder now and then). Down by his own legs' length:
     a dwarf's feet stay on the ground */
  crouches(how,turn){
    const [R,L]=this.arms,[r,l]=this.legs,B=this.body.rotation,pray=how==='pray',search=how==='search',beat=Math.sin(turn*(pray?1:search?4:2)),breath=Math.sin(turn*2),look=search?Math.max(0,Math.sin(turn))**8:0;
    this.hip.position.y-=3.2*(this.hip.userData.y-r.foot.userData.y)/7.46;r.thigh.rotation.x=.25;r.shin.rotation.x=1.45;r.foot.rotation.x=.6;l.thigh.rotation.x=-1.45;l.shin.rotation.x=1.5;l.foot.rotation.x=0;
    const free=!this.weapon,left=!this.shield&&!this.flame;
    if(pray){B.x+=.2+.02*breath;this.head.rotation.x=.42+.04*breath;if(free)this.reach(R,.95,-.45,1.55);if(left)this.reach(L,.95,-.45,1.55);return}
    B.x+=(search?.62:.42)+.08*beat-.3*look;B.y=.08*beat;this.head.rotation.set(.3-.4*look,.9*look,0);
    const far=search?1:.78,by=search?.35:.28;
    if(free)this.reach(R,far+by*beat,.06,.4-.15*beat);if(left)this.reach(L,far-by*beat,.06,.4+.15*beat)
  }
  /* plays: on his feet at the music, swaying to it: his lute across him, his left hand on its neck and his right at its strings;
     with none, clapping to the tune */
  plays(turn){
    const [R,L]=this.arms,beat=Math.sin(turn*4),clap=Math.max(0,beat);
    this.ease(turn/(2*Math.PI));this.hip.position.y-=.1*Math.abs(beat);this.head.rotation.x+=.07*beat;
    if(this.weapon==='lute'){this.reach(R,.5,-.22,1.3+.1*beat);this.grip.rotation.set(-.35,0,-1.15);this.reach(L,1.02,-.06,1.25)}
    else if(!this.weapon&&!this.shield&&!this.flame){this.reach(R,.95,-.18-.24*clap,1.3);this.reach(L,.95,-.18-.24*clap,1.3)}
  }
  /* tends: on his feet at a horse's side, a hand on it, the other brushing it down, long strokes with a rest between (world/quarters.js) */
  tends(turn){
    const [R,L]=this.arms,s=Math.sin(turn*3),rub=Math.min(1,Math.max(0,1.5+2*Math.sin(turn)));
    this.ease(turn/(2*Math.PI));this.body.rotation.x+=.12+.05*s*rub;this.head.rotation.x+=.1;
    this.reach(L,1.25,.12,.5);this.reach(R,1.12+.34*s*rub,-.05+.1*s*rub,.62-.2*s*rub)
  }
  /* lies: on his back on the ground, alive: his breath, his head from side to side, a knee drawn up, a hand on his hurt; 'borne':
     carried stiff and straight, at his bearers' shoulders */
  lies(how,turn){
    const [R,L]=this.arms,[r,l]=this.legs,H=this.hip,B=this.body.rotation,borne=how==='borne',breath=Math.sin(turn*2),w=borne?0:Math.sin(turn);
    H.rotation.set(-Math.PI/2,0,0);H.position.set(0,borne?R.upper.userData.y-1:1.25*this.build.body[2],8-H.userData.y);
    B.set(borne?0:-.05+.03*breath,0,0);this.head.rotation.set(borne?0:-.08,.4*w,0);
    for(const q of this.legs){q.thigh.position.z=0;q.thigh.rotation.set(0,0,q.s*.05);q.shin.rotation.x=0;q.foot.rotation.set(-.3,0,0)}
    if(borne){this.reach(R,0,.04,.1);this.reach(L,0,.04,.1);return}
    l.thigh.rotation.x=-.55-.08*w;l.shin.rotation.x=1+.12*w;r.shin.rotation.x=.12;
    this.reach(R,.5+.03*breath,-.35,1.5);this.reach(L,.12,.4,.3);this.grip.rotation.set(1.6,0,.6)
  }
  // The shoulders take the hit first. The boots trail, then swing past the hips as the rider lands.
  unseat(how,t,E){
    const side=how==='side'?1:how==='side~'?-1:0,front=how==='face',way=side?0:front?1:-1;
    const hit=RIDING3D.contact,H=this.hip,[R,L]=this.arms;
    const turn=E(0,hit),release=E(0,.33),flail=E(.03,.42)-E(.45,.9);
    const tuck=E(.12,.51)-E(.53,1),give=E(.63,hit)-E(hit,1);
    this.act('seat',0);this.straddle();
    if(!t)return;
    if(release<1)this.seated=this.keep(this.seated);
    H.position.set(0,(side?2.35:1.98)*this.build.body[2]*turn-.16*give,way*1.6*turn);
    H.rotation.set(way*Math.PI/2*turn,side?.25*tuck:.32*tuck,side*Math.PI/2*turn);
    this.body.rotation.set(way*(.43*flail-.25*give),(side?.12:.32)*flail+(front?0:.1)*turn,side*(.37*flail-.15*give)-(side?0:.17)*tuck);
    this.head.rotation.set(-.23*way*flail+.26*give,.35*turn-.24*tuck,-.22*side*flail);
    const cloth=E(.36,.67);
    this.cloak.rotation.x+=.44*tuck*(1-cloth)-(front?0:.18)*cloth;
    this.hem.rotation.x+=.35*flail*(1-cloth)-.14*cloth;
    this.hem.rotation.z=side*.54*cloth;
    for(const {s,thigh,shin,foot} of this.legs){
      const high=side?s===side:s>0,bend=high?1.05:.38;
      const kick=high?E(.12,.49)-E(.69,1):E(0,.32)-E(.45,.83);
      const knee=front?.1:side?.38:high?.44:.13;
      thigh.rotation.set(-knee*turn+(front?.32:-bend)*kick,0,s*(side?.025:.14)*turn+s*.32*flail);
      shin.rotation.set((front?.42:knee*1.8)*turn+bend*1.25*kick+.38*give,0,0);
      foot.rotation.set((front?.72:-.22)*turn-.42*kick,s*.16,0)
    }
    for(const a of this.arms){
      const high=side&&a.s===side,up=side?(high?.4:2.5):front?-.17*give:.06;
      const swing=front?flail*(1-E(.46,.68)):flail;
      const out=side?(high?-.23:-.08):.81,bend=front?.05:a===R?1:.68;
      this.reach(a,up*turn+(a===L?1.43:.88)*swing,out*turn+.55*flail,.14+bend*tuck);
      a.hand.rotation.set(.34*tuck,0,0)
    }
    this.grip.rotation.set(.31+.48*tuck,0,.39+(front?-.49:.76)*turn);
    if(release<1){
      this.mix(this.seated,1-release);
      const snap=.28*Math.sin(Math.PI*t/.33);
      this.body.rotation.x+=way*snap;this.body.rotation.z+=side*snap
    }
    if(t>.5)this.clearWeapon()
  }
  // Gather the feet under the body, push off one knee, then straighten the back.
  rise(how,t,E){
    if(t<=0)return this.act('unseat:'+how,1);
    const gather=E(0,.54),stand=E(.46,1),push=E(.08,.51)-E(.6,1);
    const H=this.hip,k=H.userData.y-.74,low=1-stand;
    if(gather<1){
      this.act('unseat:'+how,1);this.prone=this.keep(this.prone);
      for(const l of this.legs){
        const v=l.landed||(l.landed=new THREE.Vector3());
        v.copy(l.foot.position).applyQuaternion(l.shin.quaternion).add(l.shin.position).applyQuaternion(l.thigh.quaternion).add(l.thigh.position).applyQuaternion(H.quaternion).add(H.position)
      }
    }
    this.act('idle',0);
    if(t>=1)return;
    H.position.y-=k*.46*low;H.position.z=-.7*low;
    this.body.rotation.x+=.1*low+.8*push;this.body.rotation.y+=.25*low;this.body.rotation.z-=.2*push;
    this.head.rotation.x+=.28*low-.32*push;
    const a=this.arms[1];
    a.upper.rotation.x-=.91*push;a.upper.rotation.z+=.12*low;a.elbow.rotation.x-=.1*low;
    this.cloak.rotation.x+=.28*push;
    if(gather<1)this.mix(this.prone,1-gather);
    this.hem.rotation.x+=.76*push;
    if(how==='back')this.hem.rotation.x-=1.65*Math.sin(Math.PI*gather);
    else if(how.startsWith('side'))this.hem.rotation.z+=(how==='side'?1:-1)*.38*Math.sin(Math.PI*gather);
    this.clearWeapon();
    const {h,q}=this.tools;
    q.copy(H.quaternion).invert();
    for(const l of this.legs){
      const lead=l.s>0,heel=(lead?0:.86*low);
      h.set(l.thigh.position.x,.74+heel,H.position.z+(lead?.55:-.52)*k*low);
      if(gather<1){
        h.lerp(l.landed,1-gather);
        if(how==='face')h.y+=1.5*Math.sin(Math.PI*gather)
      }
      h.sub(H.position).applyQuaternion(q).sub(l.thigh.position);
      this.limb(l.thigh,l.shin,l.foot,h.x,h.y,h.z,-1);
      l.foot.rotation.set(-l.thigh.rotation.x-l.shin.rotation.x+heel,l.s*.12,0);
      if(gather<1)l.foot.quaternion.slerp(this.prone[l.foot.userData.i],1-gather)
    }
  }
  // Keep the blade above the ground even when the weapon arm lands underneath.
  clearWeapon(){
    if(!this.weapon)return;
    const {q,d,h,up,e}=this.tools;
    q.identity();
    for(let b=this.grip;b;b=b===this.hip?null:b.parent)q.premultiply(b.quaternion);
    d.copy(up).applyQuaternion(q);
    if(d.y>=0)return;
    h.set(d.x,0,d.z);
    if(h.lengthSq()<.001)h.set(0,0,1);
    h.normalize().applyQuaternion(q.invert());
    this.grip.quaternion.multiply(e.setFromUnitVectors(up,h))
  }
  // The near boot takes the weight first. The free leg clears the rump before he sits.
  mount(side,t,E){
    this.act('idle',0);
    const hand=E(.04,.31),step=E(.12,.39),push=E(.36,.73),over=E(.46,.68)-E(.68,.9),sit=E(.75,1);
    const turn=side*RIDING3D.turn*(1-E(.32,.74)),c=Math.cos(turn),sn=Math.sin(turn);
    const out=side*RIDING3D.flank*(1-E(.47,.86));
    const load=step*(1-push),H=this.hip;
    if(hand<1)this.waiting=this.keep(this.waiting);
    H.position.y=H.userData.y*(1-push)-.52*load+1.32*over;
    const seat=RIDING3D.seat*(1-push)-H.position.y;
    this.body.rotation.set(.23*hand+.32*over,-side*.24*hand,side*(.16*hand+.26*over));
    this.head.rotation.set(.24*hand-.49*push,side*(.44*push-.18*hand),-side*.18*over);
    this.cloak.rotation.x+=.38*over;this.hem.rotation.z+=side*.29*over;
    const {m,h}=this.tools;
    this.trunk(m).invert();
    for(const a of this.arms){
      const x=side*1.45-out,z=a.s===side?1.84:-1.35;
      h.set(c*x+sn*z,seat+H.position.y+.52,c*z-sn*x).applyMatrix4(m).sub(a.upper.position);
      this.limbOut(a.upper,a.elbow,a.hand,h.x,h.y,h.z,a.s,-1,-.3);
      Motion3D.level(a)
    }
    this.grip.position.set(0,0,0);this.grip.rotation.set(.1,0,.23);
    for(const {s,thigh,shin,foot} of this.legs){
      if(s===side){
        const x=s*3.68-out,z=1.25,ground=foot.userData.y-H.position.y;
        this.limbOut(thigh,shin,foot,(c*x+sn*z-thigh.position.x)*step,ground+(seat-5.68-ground)*step,(c*z-sn*x)*step,s*.42,.18,1);
        foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert()
      }else{
        thigh.rotation.set(-.42*load+1.31*over,0,s*(.16*push+1.13*over));
        shin.rotation.set(.85*load+.32*over,0,0);
        foot.rotation.set(-.43*load+.62*over,0,0)
      }
    }
    if(hand<1)this.mix(this.waiting,1-hand);
    if(sit>0){
      this.crossing=this.keep(this.crossing);
      this.act('seat',0);this.straddle();this.mix(this.crossing,1-sit)
    }
  }
  /* a soldier's stance (unit3d.js bakes them): clip, what he does (RIG_CLIPS), t how far through it (0 to 1; round and round for a
     step). His weapon held by its kind (holdKind), leaning as his sprite holds it (RIG3D.rest) */
  act(clip,t){
    const [R,L]=this.arms,k=this.hold3;
    const turn=2*Math.PI*t,p={phase:0,time:0,move:0,run:0,attack:0,style:'',block:0,hit:0,draw:0},[what,how]=clip.split(':');
    const pole=k==='pole'||k==='lance',two=k==='heavy'||pole&&!this.shield&&!this.flame&&!this.tome&&!this.off,twice=this.twice,E=(a,b,v=t)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
    if(what==='mount')return this.mount(how==='left'?1:-1,t,E);
    if(what==='unseat')return this.unseat(how,t,E);
    if(what==='rise')return this.rise(how,t,E);
    if(what==='ledge'){const q=clip.split(':');return Ledge3D.act(this,how,+q[2],+q[3],t)}// (over an edge by its height: ledge3d.js)
    // (on his way: 'walk:1', a share of a step, setting off or pulling up, GAIT.ease)
    if(/^(walk|run|climb|down|march)$/.test(what)){p.phase=turn;p.move=how&&(what==='walk'||what==='run')?+how/GAIT.ease.n:1;p.run=what==='run'?1:0}
    else if(what==='idle'||what==='guard')p.time=turn*(what==='idle'?2:1)/2.7;
    else if(what==='aim')p.draw=t;
    else if(what==='loose')p.draw=1-t;
    this.pose(p,true);
    const wave=Math.sin(p.phase)*p.move,g=this.grip.rotation,B=this.body.rotation,rest=RIG3D.rest[this.weapon==='club'?'club':k]??.36,arm=(up,out,bend,pitch,yaw=0,roll=0)=>{this.reach(R,up,out,bend);g.set(pitch,yaw,roll)};
    // (at rest, and on his way)
    // (a free arm on his way: back as its own leg comes forward, bent more as it comes forward itself)
    const Gw=GAIT.walk,Gr=GAIT.run,sw=Gw.arm+(Gr.arm-Gw.arm)*p.run,eb=Gw.elbow+(Gr.elbow-Gw.elbow)*p.run,pm=Gw.pump+(Gr.pump-Gw.pump)*p.run;
    const free=a=>this.reach(a,.05-sw*a.s*wave,.08,p.move?eb+pm*Math.max(0,-a.s*wave):.25);
    const hold=()=>{
      const w=(.1+.12*p.run)*wave;
      if(k==='none')free(R);
      else if(k==='wand')this.pointWand(0,0,wave);
      else if(k==='bow')arm(.55+w,.12,.75,.3,.25);
      else if(k==='xbow')arm(.45+w,.02,1.15,.12);
      else if(k==='low')arm(.2+w,.12,.5,.05);
      else if(pole)arm(what==='run'?.35:.42+w,.55,what==='run'?1.15:.95,what==='run'?1.35:rest,0,what==='run'?0:.2);
      else if(k==='heavy')arm(.3+w,.1,1.05,rest,0,.3);
      else arm(.22+w,.14,k==='hafted'?.95:.6,what==='run'&&k==='blade'?.6:rest,0,k==='blade'?0:.34);
      if(k==='heavy'||k==='xbow')this.reach(L,.45+w,-.38,1.15);
      else if(!this.shield&&!this.flame)free(L);
      if(this.flame)this.reach(L,.5,.3,.9);
      if(this.off)this.hold.rotation.set(this.off==='wand'?.48:what==='run'?.6:2.1,0,-.34)
    };
    if(this.guard)this.guard.rotation.set(0,.4,0);
    hold();
    // (his guard: his knees bent, his weapon ready before him)
    const guard=()=>{
      B.x+=.12;for(const l of this.legs){l.thigh.rotation.x+=l.s*.28-.1;l.shin.rotation.x+=.24;l.foot.rotation.x-=l.s*.28+.14}this.hip.position.y-=.25;
      if(twice)this.carry('guard');
      else if(pole){arm(.35,.1,1.05,1.5);if(two)this.reach(L,.8,-.3,.55)}
      else if(k==='heavy'){arm(.7,-.15,.95,.55);this.reach(L,.75,-.42,1)}
      else if(k==='none'){this.reach(R,.75,-.1,1.5);this.reach(L,.95,-.1,1.3)}
      else if(k==='blade'||k==='hafted')arm(.6,.1,.95,.85);
      if(this.shield)this.reach(L,.7,-.05,.95);
      else if(this.off){this.reach(L,.46,.17,.96);this.hold.rotation.set(.69,-.28,-.22)}
    };
    // (standing: at ease; a pole stood on the ground by him, his hand on it: a pick is too short to)
    if(what==='idle'){this.ease(t);if(pole&&this.weapon!=='pick'&&!this.L.mount){this.reach(R,.3,.3,1.15);this.plant(t)}else if(twice==='heavy')this.prop()}
    // (on his way with a two-handed weapon: in both hands)
    if(twice&&/^(walk|run|march|down)$/.test(what))this.carry(what==='run'||what==='march'&&pole?what:'walk',undefined,0,wave);
    else if(what==='march'&&pole){arm(.35,.05,1.75,-.62);if(!this.shield&&!this.flame)free(L)}
    else if(what==='guard'){guard();const w=Math.sin(turn);this.hip.position.y+=.07*w;B.x+=.02*w;g.x+=.05*w}
    // (a blow: from his guard and back to it, gfx/blows3d.js)
    else if(what==='atk'){guard();Blow3D.act(this,how,t)
    }else if(what==='draw')Sheath3D.act(this,t,guard);// (his weapon drawn, or put away: gfx/sheath3d.js)
    else if(what==='aim'||what==='loose'){
      const d=what==='aim'?t:0,snap=what==='loose'?1-E(0,.5):0;
      if(k==='wand')this.pointWand(p.draw,what==='loose'?t:0,0);
      else if(k==='xbow'){arm(1.05+.06*snap,-.12,.62,1.57-1.57);g.x=-.1*snap;this.reach(L,1.15,-.42,.5);this.head.rotation.x=.12}
      else if(k==='bow'&&this.L.mount){
        const pull=what==='aim'?d:snap;
        B.y=.94;B.x=-.07*pull;this.head.rotation.y=-.91;
        this.reach(R,1.49,1,.12);Motion3D.level(R);g.set(0,-.94,.08);
        this.reach(L,1.48,-.64+.42*pull,.25+1.95*pull)
      }else if(k==='bow'){B.y=.9;this.head.rotation.y=-.8;arm(1.5,.9,.05,0,-.9);this.reach(L,1.45,-.75+.4*d,.3+1.75*d)}
      else if(k==='low'){B.y=.4;arm(2.6-1.4*(what==='loose'?t:0),.3,.5,.2)}
      else Motion3D.play(this,(MOTION3D.shots[this.weapon]||MOTION3D.shots.throw)[what],t)// (a spell cast, a javelin thrown: motion3d.js)
    }else if(what==='load'){
      const u=Math.sin(Math.PI*t);
      if(k==='xbow'){B.x=.35*u;arm(.35,-.05,.9,.7*u+.12);this.reach(L,.5+.5*u,-.35,.9-.5*u)}
      else if(k==='bow'){arm(.8,.05,.6,.2,.4);this.reach(L,1.2+1.5*u,.25,1.1+.9*u)}
      else arm(.5+1.6*u,.3,1.2,1.3)
    }else if(what==='cover'||what==='parry'){
      guard();Guard3D.play(this,clip,t,!this.L.mount)
    }else if(what==='block'){
      const low=how==='low';B.x+=.06;
      if(this.L.mount&&this.shield){
        B.x+=.09;B.y=-.16;this.reach(L,low?.72:1.44,-.43,.72);
        Motion3D.level(L);this.guard.rotation.set(low?.16:-.22,.16,0)
      }else if(this.shield)this.reach(L,low?.55:1.25,-.35,low?.75:.95);
      if(k!=='none'&&!/bow$/.test(k))arm(low?.55:1.25,-.35,low?.6:1,low?2:.5,0,low?.3:1.15);else if(k==='none'){this.reach(R,1.3,-.3,1.7);this.reach(L,1.3,-.3,1.7)}
      if(twice)this.both(-Math.abs(CARRY[twice].guard[6]))
    // (struck, thrown back on his feet, or dodging: from his guard and back to it, by the way it goes, motion3d.js MOTION3D.hit, reel, dodge)
    }else if(what==='hit'||what==='reel'||what==='dodge'){guard();const M=MOTION3D[what];Motion3D.play(this,M[how]||M.front||M.back,t)}
    else if(what==='stun'){const w=Math.sin(turn);B.x=.32;B.z=.12*w;this.head.rotation.set(.3,.2*w,.15*w);this.reach(L,.5,.2,1.6);if(k!=='none')arm(.1,.2,.2,2.4)}
    else if(what==='climb'){B.x+=.26;this.head.rotation.x-=.2;for(const l of this.legs){const u=Math.max(0,l.s*Math.cos(turn));l.thigh.rotation.x-=.35*u+.1;l.shin.rotation.x+=.45*u;l.foot.rotation.x-=.1*u}}
    else if(what==='down'){B.x-=.2;this.head.rotation.x+=.2;for(const l of this.legs){l.thigh.rotation.x-=.16;l.shin.rotation.x+=.22;l.foot.rotation.x-=.06}this.hip.position.y-=.12}
    else if(what==='cliff'){
      // (up a cliff: face to the rock, hand over hand)
      B.x=.1;this.head.rotation.x=-.45;const w=Math.sin(turn);
      this.reach(R,2.5+.45*w,.15,.5-.35*w);this.reach(L,2.5-.45*w,.15,.5+.35*w);g.set(-2.6,0,0);
      for(const l of this.legs){const u=.6+.5*l.s*w;l.thigh.rotation.set(-u-.2,0,0);l.shin.rotation.x=u+.5;l.foot.rotation.x=-.2;l.foot.rotation.y=0}
    }else if(what==='ride')this.straddle();
    else if(what==='seat'||what==='saddle'){
      // (in the saddle: his weapon as he bears it on the march, his other hand at the reins)
      B.x+=.06;if(pole)arm(.55,.5,1.45,-.12);if(!this.shield&&!this.flame)this.reach(L,.78+.05*Math.sin(turn*2),-.12,.62);
      if(k==='none')this.reach(R,.78+.05*Math.sin(turn*2),-.12,.62);
      if(what==='saddle')Motion3D.play(this,RIDING3D[how||'right'],t,false);
      else{
        const sway=.032*Math.sin(turn),rise=.034*Math.sin(2*turn);
        B.z-=sway;B.x-=rise;this.head.rotation.z+=sway*.65;this.head.rotation.x+=rise*.8
      }
    }else if(what==='kneel'||what==='sit'){
      const u=E(0,1),[r,l]=this.legs,sit=what==='sit';this.hip.position.y+=(sit?1.3-this.hip.userData.y:-3.2*(this.hip.userData.y-r.foot.userData.y)/7.46)*u;
      if(sit)for(const q of this.legs){q.thigh.rotation.x=-1.5*u;q.shin.rotation.x=.25*u;q.foot.rotation.x=0}
      else{r.thigh.rotation.x=.25*u;r.shin.rotation.x=1.45*u;r.foot.rotation.x=.6*u;l.thigh.rotation.x=-1.45*u;l.shin.rotation.x=1.5*u;l.foot.rotation.x=0}
      B.x+=.18*u;this.head.rotation.x=.25*u
    }else if(what==='rest')this.rests(how,turn);
    else if(what==='crouch')this.crouches(how,turn);
    else if(what==='play')this.plays(turn);
    else if(what==='tend')this.tends(turn);
    else if(what==='lie')this.lies(how,turn);
    else if(what==='fall'){
      /* (struck down: on his back, on his face, or round and onto his side; from his feet to the ground over the first of it, his
         arms flung out and his knees giving) */
      const u=E(0,.8),v=u*u,way=how==='face'?1:-1,H=this.hip,low=1.25*this.build.body[2];
      H.rotation.set(how==='side'?-.25*v:way*Math.PI/2*v,how==='side'?1.2*v:0,how==='side'?Math.PI/2*v:0);
      H.position.y+=(low-H.position.y)*v;H.position.z=how==='side'?0:way*2.4*v;
      B.x=(how==='face'?.12:-.1)*u;B.y=.2*u;this.head.rotation.set(way*-.1*u,.5*u,.1*u);
      for(const l of this.legs){const b=Math.sin(Math.PI*u)*.9+(l.s>0?.35:.08)*v;l.thigh.rotation.set(-b*.8*(way<0?1:-.2),0,l.s*.14*v);l.shin.rotation.x=b*(way<0?1.1:.4);l.foot.rotation.x=way<0?-.2*v:.9*v}
      this.reach(R,.6*u+(way>0?1.3*v:0),.55*v,.5);this.reach(L,.5*u,.75*v,.4);R.hand.rotation.set(0,0,0);L.hand.rotation.set(0,0,0);g.set(1.2*v+.4,0,.6*v)
    }
    if(this.tome&&what!=='fall')this.readBook(p.draw,wave)
  }
}
/* a man at ease (Rig3D ease): t: s to one round of it, from one leg to the other and back; dwell: how long he stays on each (1, always
   on his way over; 3, he shifts at once); in his leg's lengths, sway: his hips over the leg he stands on, sit: his knees' give,
   apart and fore: his feet apart, one before the other; in rad, hip: his hips' tilt, toes: his feet turned out, slouch: his back,
   look: how far he looks about, after: that much behind his weight; pole: where its foot stands from his hand, out and
   ahead, px; prop: a great weapon's hilt before him, to his right (px) and ahead (his arm's lengths) */
const STAND={t:7,dwell:1.8,sway:.075,sit:.022,apart:.05,fore:.07,hip:.055,toes:.3,slouch:.03,look:.46,after:.46,pole:[.15,.35],prop:[.35,.62]};
/* a two-handed weapon in both hands (Rig3D carry), on his guard, walking, running and on the march: his right arm raised, out from
   his side and bent, the weapon tilted, turned and leaned in it (rad), his left hand along it from his right (rig px), its swing in step */
const CARRY={
  heavy:{guard:[.7,-.15,.95,.55,0,0,-1.15,0],walk:[.5,-.12,1.72,-.72,-.1,.12,-1.15,.05],run:[.12,.02,1.12,.62,.5,0,-1.15,.1]},
  pole:{guard:[.35,.1,1.05,1.5,0,0,3.4,0],walk:[.3,.12,1.1,.62,.75,0,3.2,.06],run:[.2,.16,1.1,1.32,.12,0,3.4,.1],march:[.42,-.05,1.75,-.62,0,.05,-3,.04]}
};
/* his stances: each how many pictures it is baked in and whether it goes round (a step, a breath). atk: a blow's, by its style; aim,
   loose and load: a shooter's; hit, reel and dodge: struck, thrown back on his feet, out of a blow's way, by the way it goes; fall: struck down, by
   the way he goes; rest, crouch, play, tend and lie: the map's people at their rest and their work (Rig3D rests, crouches, plays,
   tends, lies) */
const RIG_CLIPS={idle:[32,1],guard:[8,1],walk:[16,1],run:[16,1],march:[16,1],climb:[16,1],down:[16,1],cliff:[8,1],ledge:[20,0],atk:[16,0],aim:[6,0],loose:[4,0],draw:[12,0],load:[8,0],block:[1,0],cover:[11,0],parry:[11,0],hit:[12,0],reel:[8,0],dodge:[8,0],stun:[6,1],kneel:[5,0],sit:[5,0],ride:[1,0],seat:[8,1],saddle:[14,0],mount:[24,0],unseat:[19,0],rise:[15,0],fall:[10,0],rest:[32,1],crouch:[16,1],play:[16,1],tend:[24,1],lie:[12,1]};
