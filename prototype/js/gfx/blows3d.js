'use strict';
/* ---------- blows in 3D (the owner, 2026-12-22: "design a better animation for each weapon's moveset"). Every blow of every
   moveset (battle/combat.js COMBOS: its step's blow) its own motion, and a soldier's by the look of his blow (battle/duel.js) and
   how he holds his weapon. A blow is a keyed motion (motion3d.js: its keys and their channels, and how a body is bent to them).
   Drawn only, and in time with the rules (the owner, 2027-01-02: "Can you ensure the animation and damage sync together?"): the
   weapon is at its contact (Blow3D.contact) as the blow lands (battle/landing.js).
   ---------- */
const BLOW3D={
  // (a hard attack: wound up (battle/attacks.js windUp), he is brought to its blow's first key in ready s, and strikes from there)
  ready:.3,
  // (which of a look's two blows: by when he strikes, s × this)
  turn:7,
  // a moveset's blows, step by step (battle/combat.js COMBOS, by its id; Blows marks which he strikes)
  sets:{one:['slash','riposte','cleave'],dagger:['stab','slice','gut'],dual:['left','right','twin'],axe:['chop','hack','rend'],heavy:['hcleave','hreverse','whirl'],
    hammer:['pound','hswing','crush'],thrust:['pike','sweep','lunge'],phalanx:['poke','pokehigh','drive'],fists:['jab','hook','kick']},
  /* the blows, each a motion (motion3d.js: s, back, k; hit: its contact, else its second key). Its strike comes early and what is
     left is its follow-through: a heavy blow's weight is in how long he is carried by it */
  blows:{
    // the sword: a backhand cut from his left shoulder out to his right, a thrust, a great forehand cut round to his left
    slash:{s:.5,k:[[.1,'out',{rx:-.5,ry:.2,rz:.4,wt:.6,wh:2.3,by:.55,bx:0,hf:-.06}],[.2,'in',{rx:-.1,ry:-.05,rz:.88,wt:1.45,wh:.5,by:.1,bx:.18,hf:.12,fl:.36}],
      [.27,'lin',{rx:.6,ry:-.2,rz:.6,wt:1.6,wh:-.9,by:-.5,bx:.22,hf:.2,fl:.42,hd:.12}],[.5,'out',{rx:.8,ry:-.3,rz:.2,wt:1.7,wh:-1.6,by:-.75,bx:.2,hf:.2,fl:.42,hd:.12}]]},
    riposte:{s:.48,k:[[.1,'out',{rx:.25,ry:-.35,rz:-.05,wt:1.5,wh:.1,by:-.65,hf:-.05}],[.24,'in',{rx:0,ry:-.12,rz:.97,wt:1.55,wh:0,by:.55,bx:.26,hf:.28,fl:.5,hd:.14,lx:.5,ly:-.5,lz:-.35}],
      [.52,'out',{rx:0,ry:-.14,rz:.97,wt:1.57,wh:0,by:.6,bx:.28,hf:.3,fl:.5,hd:.15,lx:.55,ly:-.45,lz:-.45}]]},
    cleave:{s:.85,k:[[.09,'out',{rx:.7,ry:.25,rz:-.2,wt:1.2,wh:-2.4,by:-.85,hf:-.1,hd:.1}],[.17,'in',{rx:.2,ry:-.1,rz:.9,wt:1.5,wh:-.3,by:.2,bx:.2,hf:.2,fl:.4}],
      [.22,'lin',{rx:-.6,ry:-.2,rz:.55,wt:1.6,wh:1.4,by:.85,bx:.25,hf:.28,fl:.5,hd:.16}],[.46,'out',{rx:-.75,ry:-.1,rz:.15,wt:1.3,wh:2.3,by:1.1,bx:.2,hf:.28,fl:.5,hd:.16,lx:.5,ly:-.6,lz:-.2}]]},
    // (a cut at his legs: a soldier's low blow)
    lowcut:{s:.52,hit:.225,k:[[.1,'out',{rx:.6,ry:-.5,rz:0,wt:1.9,wh:-2,by:-.7,hd:.14}],[.25,'in',{rx:-.3,ry:-.6,rz:.75,wt:2,wh:.8,by:.55,bx:.35,hd:.22,hf:.15,fl:.36}],
      [.5,'out',{rx:-.55,ry:-.6,rz:.4,wt:2,wh:1.6,by:.8,bx:.35,hd:.22,hf:.15,fl:.36}]]},
    // the dagger: a quick stab, a slice across, and a thrust up from below that holds him on it
    stab:{s:.4,k:[[.1,'out',{rx:.2,ry:-.6,rz:0,wt:1.5,wh:0,by:-.5}],[.24,'in',{rx:-.05,ry:-.3,rz:.9,wt:1.55,wh:0,by:.45,bx:.2,hf:.18,fl:.4}],[.5,'out',{rx:-.05,ry:-.3,rz:.92,wt:1.55,wh:0,by:.5,bx:.22,hf:.2,fl:.4}]]},
    slice:{s:.4,hit:.215,k:[[.1,'out',{rx:.55,ry:-.05,rz:.3,wt:1.4,wh:-1.4,by:-.5}],[.25,'in',{rx:-.45,ry:-.1,rz:.7,wt:1.5,wh:1.2,by:.6,bx:.15,hf:.12}],[.5,'out',{rx:-.6,ry:-.15,rz:.4,wt:1.5,wh:1.8,by:.8,bx:.15,hf:.12}]]},
    gut:{s:.8,k:[[.1,'out',{rx:.25,ry:-.85,rz:-.15,wt:1.2,wh:0,by:-.6,bx:.3,hd:.2}],[.2,'in',{rx:-.05,ry:-.35,rz:.85,wt:.9,wh:0,by:.6,bx:.25,hf:.3,fl:.5,hd:.12,lx:0,ly:-.2,lz:.8}],
      [.55,'out',{rx:-.05,ry:-.25,rz:.85,wt:.8,wh:0,by:.6,bx:.2,hf:.3,fl:.5,hd:.06,lx:0,ly:-.2,lz:.8}]]},
    // two weapons: the left's cut, the right's, then both driven in together
    left:{s:.48,hit:.235,k:[[.1,'out',{lx:.65,ly:0,lz:.1,vt:1.3,vh:2,by:.7}],[.25,'in',{lx:-.4,ly:-.15,lz:.75,vt:1.5,vh:-.9,by:-.6,bx:.15,hf:.12}],
      [.5,'out',{lx:-.55,ly:-.2,lz:.4,vt:1.5,vh:-1.6,by:-.8,bx:.15,hf:.12,rx:.5,ry:-.1,rz:.1,wt:1.3,wh:-1.6}]]},
    right:{s:.48,hit:.225,k:[[.1,'out',{rx:.65,ry:0,rz:.1,wt:1.3,wh:-2,by:-.7}],[.25,'in',{rx:-.4,ry:-.15,rz:.75,wt:1.5,wh:.9,by:.6,bx:.15,hf:.12}],
      [.5,'out',{rx:-.55,ry:-.2,rz:.4,wt:1.5,wh:1.6,by:.8,bx:.15,hf:.12,lx:.4,ly:-.4,lz:.1,vt:1.3,vh:1.2}]]},
    twin:{s:.85,k:[[.1,'out',{rx:.3,ry:-.55,rz:-.15,wt:1.5,wh:-.2,lx:.3,ly:-.55,lz:-.15,vt:1.5,vh:.2,by:0,bx:.25,hd:.16,hf:-.08}],
      [.2,'in',{rx:.1,ry:-.15,rz:.95,wt:1.55,wh:-.28,lx:.1,ly:-.15,lz:.95,vt:1.55,vh:.28,by:0,bx:.35,hf:.3,fl:.5,hd:.16}],
      [.55,'out',{rx:.12,ry:-.15,rz:.95,wt:1.55,wh:-.34,lx:.12,ly:-.15,lz:.95,vt:1.55,vh:.34,by:0,bx:.38,hf:.32,fl:.5,hd:.18}]]},
    // the axe: a chop down, a hack across, and a wide reaping cut
    chop:{s:.55,k:[[.1,'out',{rx:.2,ry:.75,rz:-.05,wt:-.7,wh:0,ws:-1.57,by:-.35,bx:-.1,hf:-.05}],[.24,'in',{rx:.05,ry:-.45,rz:.8,wt:2,wh:0,ws:-1.57,by:.35,bx:.4,hf:.2,hd:.16,fl:.42}],
      [.5,'out',{rx:.05,ry:-.6,rz:.7,wt:2.2,wh:0,ws:-1.57,by:.4,bx:.45,hf:.2,hd:.18,fl:.42}]]},
    hack:{s:.55,hit:.225,k:[[.1,'out',{rx:.7,ry:.1,rz:0,wt:1.2,wh:-2,ws:0,by:-.7}],[.25,'in',{rx:-.35,ry:-.15,rz:.8,wt:1.5,wh:.8,ws:0,by:.6,bx:.15,hf:.14,fl:.36}],
      [.5,'out',{rx:-.6,ry:-.2,rz:.4,wt:1.5,wh:1.7,ws:0,by:.85,bx:.15,hf:.14,fl:.36}]]},
    rend:{s:.9,k:[[.09,'out',{rx:-.55,ry:.25,rz:.35,wt:.7,wh:2.4,ws:3.14,by:.75,hf:-.08,hd:.1}],[.17,'in',{rx:-.05,ry:-.1,rz:.9,wt:1.5,wh:.3,ws:3.14,by:.1,bx:.2,hf:.2,fl:.4}],
      [.22,'lin',{rx:.7,ry:-.25,rz:.55,wt:1.6,wh:-1.2,ws:3.14,by:-.7,bx:.25,hf:.28,fl:.5,hd:.16}],[.46,'out',{rx:.85,ry:-.2,rz:.05,wt:1.4,wh:-2.2,ws:3.14,by:-1,bx:.2,hf:.28,fl:.5,hd:.16}]]},
    // a two-hander: a great cut out to his right, back again to his left, then all the way round
    hcleave:{s:.8,k:[[.1,'out',{rx:-.45,ry:.15,rz:.4,wt:.6,wh:2.3,ws:3.14,by:.7,hf:-.1,hd:.1}],[.19,'in',{rx:0,ry:-.2,rz:.8,wt:1.5,wh:.3,ws:3.14,by:.1,bx:.2,hf:.12,fl:.36}],
      [.25,'lin',{rx:.5,ry:-.3,rz:.55,wt:1.6,wh:-1.1,ws:3.14,by:-.6,bx:.25,hf:.22,hd:.18,fl:.45}],[.5,'out',{rx:.6,ry:-.35,rz:.25,wt:1.5,wh:-1.9,ws:3.14,by:-.9,bx:.22,hf:.22,hd:.18,fl:.45}]]},
    hreverse:{s:.8,k:[[.1,'out',{rx:.55,ry:.05,rz:.1,wt:1.2,wh:-2.2,ws:0,by:-.8,hf:-.08,hd:.1}],[.19,'in',{rx:0,ry:-.2,rz:.8,wt:1.5,wh:-.2,ws:0,by:0,bx:.2,hf:.12,fl:.36}],
      [.25,'lin',{rx:-.4,ry:-.3,rz:.6,wt:1.6,wh:1.2,ws:0,by:.7,bx:.25,hf:.22,hd:.18,fl:.45}],[.5,'out',{rx:-.5,ry:-.3,rz:.35,wt:1.5,wh:2,ws:0,by:.95,bx:.22,hf:.22,hd:.18,fl:.45}]]},
    whirl:{s:1,hit:.135,back:.74,k:[[.08,'out',{rx:-.4,ry:-.2,rz:.4,wt:1.5,wh:1.8,ws:3.14,by:.8,hd:.14,ht:.5}],[.15,'in',{rx:.45,ry:-.2,rz:.65,wt:1.55,wh:-.9,ws:3.14,by:-.3,ht:-1.2,hd:.2,fw:2}],
      [.42,'lin',{rx:.45,ry:-.2,rz:.65,wt:1.55,wh:-.9,ws:3.14,by:-.3,ht:-5.6,hd:.2,fw:2}],[.52,'out',{rx:.5,ry:-.25,rz:.5,wt:1.55,wh:-1.2,ws:3.14,by:-.6,ht:-6.2832,hd:.18,fw:1.9}],
      [.7,'io',{rx:.55,ry:-.3,rz:.3,wt:1.5,wh:-1.7,ws:3.14,by:-.8,ht:-6.2832,hd:.16,fw:1.8}]]},
    // the hammer: brought down from over his head, swung up from low on his left, then down again with all of him
    pound:{s:.8,k:[[.1,'out',{rx:-.05,ry:.85,rz:.05,wt:-.5,wh:0,ws:-1.57,by:0,bx:-.15,hd:.02,hf:-.05}],[.22,'in',{rx:-.05,ry:-.55,rz:.75,wt:1.9,wh:0,ws:-1.57,by:0,bx:.45,hd:.22,hf:.15,fl:.4}],
      [.5,'out',{rx:-.05,ry:-.6,rz:.72,wt:2.1,wh:0,ws:-1.57,by:0,bx:.48,hd:.26,hf:.15,fl:.4}]]},
    hswing:{s:.8,k:[[.1,'out',{rx:-.4,ry:-.5,rz:.3,wt:2,wh:2.2,ws:3.14,by:.7,hd:.14}],[.19,'in',{rx:0,ry:-.4,rz:.8,wt:1.7,wh:.2,ws:3.14,by:.05,bx:.2,hf:.12,hd:.14}],
      [.25,'lin',{rx:.5,ry:-.1,rz:.5,wt:1.3,wh:-1.2,ws:3.14,by:-.7,bx:.1,hf:.18,hd:.08}],[.5,'out',{rx:.5,ry:.2,rz:.2,wt:.9,wh:-2,ws:3.14,by:-.95,bx:0,hf:.18,hd:.04}]]},
    crush:{s:1.05,back:.76,k:[[.12,'out',{rx:-.05,ry:.9,rz:-.1,wt:-.9,wh:0,ws:-1.57,by:0,bx:-.25,hop:.1,ul:.1,ur:.1,hd:-.02}],[.2,'in',{rx:-.05,ry:-.65,rz:.7,wt:2,wh:0,ws:-1.57,by:0,bx:.6,hd:.34,hf:.18,fl:.45,fw:1.9}],
      [.62,'out',{rx:-.05,ry:-.68,rz:.68,wt:2.15,wh:0,ws:-1.57,by:0,bx:.62,hd:.36,hf:.18,fl:.45,fw:1.9}]]},
    // a spear in both hands: a thrust, its shaft slid through his leading hand; a sweep; a lunge, his back foot brought through
    pike:{s:.55,k:[[.1,'out',{rx:.2,ry:-.6,rz:-.4,wt:1.5,wh:.15,by:-.75,hf:-.08}],[.24,'in',{rx:-.05,ry:-.45,rz:.8,wt:1.52,wh:0,lg:1.7,by:.4,bx:.26,hf:.32,fl:.52,hd:.16}],
      [.5,'out',{rx:-.05,ry:-.45,rz:.82,wt:1.52,wh:0,lg:1.7,by:.44,bx:.28,hf:.33,fl:.52,hd:.17}]]},
    sweep:{s:.6,hit:.21,k:[[.1,'out',{rx:0,ry:-.6,rz:.1,wt:1.55,wh:1,by:.4}],[.25,'in',{rx:-.05,ry:-.55,rz:.35,wt:1.6,wh:-.85,lg:1.7,by:-.5,bx:.15,hf:.1,hd:.12}],[.5,'out',{rx:0,ry:-.55,rz:.3,wt:1.6,wh:-1.05,lg:1.5,by:-.65,bx:.15,hf:.1,hd:.12}]]},
    lunge:{s:.9,k:[[.1,'out',{rx:.25,ry:-.5,rz:-.6,wt:1.5,wh:.1,by:-.9,hf:-.14,hd:.12}],[.2,'in',{rx:-.1,ry:-.35,rz:.9,wt:1.5,wh:0,lg:1.2,by:.7,bx:.4,hf:.42,hd:.22,fr:.55,fl:.05}],
      [.58,'out',{rx:-.1,ry:-.35,rz:.92,wt:1.52,wh:0,lg:1.2,by:.72,bx:.42,hf:.44,hd:.24,fr:.55,fl:.05}]]},
    // a spear and a shield: a jab from under his arm, one from over it, then his weight driven in behind both
    poke:{s:.48,k:[[.1,'out',{rx:.2,ry:-.7,rz:-.3,wt:1.5,wh:.05,by:-.55}],[.24,'in',{rx:0,ry:-.55,rz:.85,wt:1.52,wh:0,by:.3,bx:.12,hf:.14,fl:.36}],[.5,'out',{rx:0,ry:-.55,rz:.87,wt:1.52,wh:0,by:.34,bx:.14,hf:.15,fl:.36}]]},
    pokehigh:{s:.5,k:[[.1,'out',{rx:.3,ry:.3,rz:-.25,wt:1.65,wh:.05,by:-.6}],[.25,'in',{rx:.05,ry:.15,rz:.9,wt:1.75,wh:0,by:.35,bx:.15,hf:.14,fl:.36}],[.5,'out',{rx:.05,ry:.12,rz:.92,wt:1.78,wh:0,by:.4,bx:.17,hf:.15,fl:.36}]]},
    drive:{s:.85,k:[[.1,'out',{rx:.25,ry:-.7,rz:-.5,wt:1.5,wh:.05,by:-.8,hd:.16,hf:-.1}],[.2,'in',{rx:-.05,ry:-.5,rz:.95,wt:1.52,wh:0,by:.55,bx:.35,hf:.4,fr:.4,fl:.05,hd:.2,lx:.1,ly:-.3,lz:.85,vh:0}],
      [.56,'out',{rx:-.05,ry:-.5,rz:.96,wt:1.52,wh:0,by:.58,bx:.37,hf:.42,fr:.4,fl:.05,hd:.22,lx:.1,ly:-.3,lz:.85,vh:0}]]},
    // bare hands: a jab with his left, a cross with his right, a kick, and a man seized and thrown
    jab:{s:.36,k:[[.1,'out',{lx:.15,ly:-.2,lz:.4,by:-.2}],[.26,'in',{lx:-.05,ly:-.08,lz:.98,by:-.65,bx:.1,hf:.1}],[.5,'out',{lx:-.05,ly:-.08,lz:.98,by:-.68,bx:.1,hf:.1}]]},
    hook:{s:.42,k:[[.1,'out',{rx:.3,ry:-.2,rz:.1,by:-.6}],[.26,'in',{rx:-.25,ry:-.08,rz:.95,by:.7,bx:.15,hf:.16,fl:.35}],[.5,'out',{rx:-.3,ry:-.1,rz:.9,by:.78,bx:.15,hf:.16,fl:.35}]]},
    kick:{s:.75,k:[[.12,'out',{ur:.36,fr:.2,hd:0,bx:-.1,hf:-.04}],[.24,'in',{ur:.46,fr:.92,hd:0,bx:-.28,hf:.06}],[.5,'out',{ur:.44,fr:.9,hd:0,bx:-.26,hf:.06}]]},
    grapple:{s:.75,k:[[.14,'out',{rx:.1,ry:-.15,rz:.85,lx:.1,ly:-.15,lz:.85,by:0,bx:.2,hf:.15,fl:.36}],[.34,'in',{rx:-.5,ry:-.5,rz:.5,lx:.6,ly:-.5,lz:.3,by:.9,bx:.3,hd:.15,hf:.15,fl:.36}],
      [.6,'out',{rx:-.55,ry:-.6,rz:.4,lx:.65,ly:-.55,lz:.2,by:1,bx:.32,hd:.16,hf:.15,fl:.36}]]},
    // (his shield driven into a man, his shoulder behind it; with none, his open hand)
    bash:{s:.55,k:[[.1,'out',{lx:.05,ly:-.35,lz:.3,by:.15}],[.25,'in',{lx:-.1,ly:-.25,lz:.95,vh:.6,by:-.7,bx:.2,hf:.2,fl:.45,hd:.12}],[.5,'out',{lx:-.1,ly:-.25,lz:.95,vh:.64,by:-.74,bx:.22,hf:.22,fl:.45,hd:.13}]]}
  },
  /* a soldier's blows (the owner, 2026-12-22: "Apply animations to relevant unit types"): his moveset by how he holds his weapon
     (holds: motion3d.js hold), or his weapon's own for that hold (arms: a dagger's, a hammer's, a staff's, a tool's), and from it a
     blow for each look of his blow (battle/duel.js; a weapon art's, a combo step's with no blow of its own). Two for a look: one or
     the other, by when he strikes. hard: his hard attack's (battle/attacks.js hardBlow), wound up first: his moveset's finisher */
  holds:{blade:'one',hafted:'axe',heavy:'heavy',pole:'phalanx',pole2:'thrust',none:'fists',dual:'dual'},
  arms:{blade:{dagger:'dagger',cleaver:'axe'},heavy:{hammer:'hammer'},pole2:{staff:'staff',crook:'staff',rod:'staff',hoe:'tool',pick:'tool'}},
  looks:{
    one:{swing:['slash','cleave'],low:'lowcut',overhead:'chop',thrust:'riposte',high:'riposte',hard:'cleave'},
    dagger:{swing:['slice','stab'],low:'gut',overhead:'stab',thrust:'stab',high:'slice',hard:'gut'},
    dual:{swing:['right','left'],low:'left',overhead:'right',thrust:'twin',high:'twin',hard:'twin'},
    axe:{swing:['hack','chop'],low:'lowcut',overhead:'chop',thrust:'hack',high:'chop',hard:'rend'},
    heavy:{swing:['hreverse','hcleave'],low:'hswing',overhead:'hcleave',thrust:'hreverse',high:'hcleave',hard:'whirl'},
    hammer:{swing:['hswing','pound'],low:'hswing',overhead:'pound',thrust:'pound',high:'pound',hard:'crush'},
    thrust:{swing:'sweep',low:'sweep',overhead:'pike',thrust:['pike','lunge'],high:'pike',hard:'lunge'},
    phalanx:{swing:'poke',low:'poke',overhead:'pokehigh',thrust:['poke','pokehigh'],high:'pokehigh',hard:'drive'},
    fists:{swing:'hook',low:'kick',overhead:'hook',thrust:['jab','hook'],high:'jab',hard:'kick'},
    // (a staff, a crook: swept and jabbed; a hoe, a pick: brought down as they are at work)
    staff:{swing:'sweep',low:'sweep',overhead:'sweep',thrust:['pike','sweep'],high:'pike',hard:'lunge'},
    tool:{swing:['pound','hswing'],low:'hswing',overhead:'pound',thrust:'pound',high:'pound',hard:'pound'}
  }
};
class Clash3D{
  static moves=new Map();
  static special(id){return /^(rebound|deflect|answer)/.test(id)}
  static id(u,r){
    const stopped=Clash.stopped.get(u);
    if(stopped&&stopped.at===u.atkAt){
      const parry=stopped.kind==='parry';
      return (parry?'deflect':'rebound')+(stopped.low?'Low':'')+(stopped.heavy||r.hold3==='heavy'?'+':'')
    }
    const reply=Clash.returns.get(u);
    if(reply&&reply.swing===u.atkAt)return reply.kind==='block'?'answerShield':'answerBlade';
    return null
  }
  static motion(id){
    let d=this.moves.get(id);if(d)return d;
    const heavy=id.endsWith('+'),low=id.includes('Low'),side=id.startsWith('deflect');
    const step={fl:.24,hf:.06,hd:.09,bx:.08};
    const meet={rx:.19,ry:low?-.46:.02,rz:.59,wt:low?1.66:side?1.26:1.52,wh:side?.39:.83,by:-.11};
    if(id.startsWith('answer')){
      const shield=id==='answerShield';
      const ready=shield?{lx:-.19,ly:-.12,lz:.74,rx:.26,ry:-.3,rz:.35,by:-.35}:
        {rx:.54,ry:-.05,rz:.52,wt:.88,wh:.54,by:-.46};
      d={s:.42,back:.61,k:[[.1,'out',ready,{hd:.12}],[.27,'in',step,meet,{rz:.98,hf:.28,fl:.48,by:.28,wh:-.22}],
        [.43,'out',step,meet,{rz:.81,by:.32,wh:-.26}],[.61,'io',{rx:.21,ry:-.34,rz:.52,wt:1.18,hd:.1,fl:.22}]]}
    }else{
      const recoil=side?{rx:.73,ry:low?-.49:.04,rz:.4,wh:-1.03,wt:low?1.62:1.14,by:-.54,bz:.1}:
        {rx:.32,ry:low?-.34:.15,rz:.39,wt:low?1.14:.62,wh:-.38,by:-.35};
      const peak=heavy?.12:.17;
      d={s:heavy?.58:.41,back:.68,k:[[peak,'out',step,meet],[peak+.055,'lin',step,meet,{rz:.56}],
        [.42,'out',recoil,{fl:.33,hd:heavy?.17:.11,hf:heavy?-.15:-.04,bx:heavy?-.22:-.07,nod:.13}],
        [.68,'io',{rx:.39,ry:-.21,rz:.47,wt:.94,wh:side?-.67:-.09,by:-.42,hd:.11,fl:.23}]]}
    }
    this.moves.set(id,d);return d
  }
  static play(r,id,t,legs,from){
    Motion3D.play(r,this.motion(id),t,legs&&!r.L.mount,from);
    if(r.twice)r.both(CARRY[r.twice].guard[6])
  }
}

class Blow3D{
  // (the moveset a body's blows are from: his weapon's own for his hold, else his hold's)
  static set(r){const B=BLOW3D,h=Motion3D.hold(r),a=B.arms[h];return a&&a[r.weapon]||B.holds[h]}
  // (the blow a body strikes for a look: its own by name, else his moveset's for that look, else its cut; n: which, of two)
  static id(r,how,n=0){const B=BLOW3D;if(B.blows[how])return how;const L=B.looks[Blow3D.set(r)],v=L[how]||L.swing;return typeof v==='string'?v:v[n%v.length]}
  // (the blow a hard attack will be: a soldier's his moveset's hard one, a character's their moveset's last)
  static hard(u){if(!isChar(u))return 'hard';if(u.hero&&unarmed())return 'grapple';const C=u.hero?heroCombo():champCombo(u);return BLOW3D.sets[C.id]?.[C.length-1]||'overhead'}
  // (how far through a motion its weapon is at its foe: a blow's second key, a blow stopped short its first)
  static contact(D){return D.hit??D.k[1][0]}
  /* how far through a motion of s, its contact at c, u's blow is: brought to its contact as it lands (battle/landing.js), then on
     at its own pace. One struck at once (no landing known) runs from its beginning */
  static through(u,s,c){
    const age=B.t-u.atkAt,L=Landing.of(u);
    return !L?age/s:age<L.s?c*age/L.s:c+(age-L.s)/s
  }
  // (a hard attack wound up: brought to k0 in ready s, held, then down to its contact c as it lands, W: u.wind)
  static winding(W,k0,c,s){
    const down=(c-k0)*s;
    return W.t>down?k0*Math.min(1,(W.H.wind-W.t)/BLOW3D.ready):k0+(c-k0)*(1-Math.max(0,W.t)/down)
  }
  /* what u does with his weapon now, for his body r: {id: the blow, t: how far through it, at: when it began}, or null (none). A
     blow he strikes (look, a big one's; else the one marked for him; else his look's: battle/duel.js atkLook, or his style's), or a
     hard attack he winds up: held at its first key, and down as it lands */
  static of(u,r,look=null){
    const N=Blow3D.now||(Blow3D.now={}),W=u.wind;
    if(W){const id=N.id=Blow3D.id(r,look||Blow3D.hard(u)),D=BLOW3D.blows[id];N.at=-1;N.t=Blow3D.winding(W,D.k[0][0],Blow3D.contact(D),D.s);return N}
    if(u.atkAt==null)return null;
    const m=Blows.now(u);
    if(!m?.wound&&r.weapon){
      const clash=Clash3D.id(u,r);
      if(clash&&!reducedMotion()){
        const C=Clash3D.motion(clash),t=Blow3D.through(u,C.s,clash.startsWith('answer')?C.k[1][0]:C.k[0][0]);
        const L=Landing.of(u),met=u.atkAt+(L?L.s:0);// (struck after his own blow met theirs, he is flung off it)
        if(t<0||t>=1||u.hitAt>met||u.reelAt>met)return null;
        N.at=u.atkAt;N.id=clash;N.t=t;return N
      }
    }
    const id=Blow3D.id(r,look||(m?BLOW3D.sets[m.id]?.[m.step]||m.id:u.atkLook||u.atkStyle||'swing'),Math.round(u.atkAt*BLOW3D.turn)),D=BLOW3D.blows[id],c=Blow3D.contact(D),t=m&&m.wound?c+(B.t-u.atkAt)/D.s:Blow3D.through(u,D.s,c);
    if(t>=1)return null;N.id=id;N.t=t;N.at=u.atkAt;return N
  }
  // (a body's blow how (a blow's name or a look) at t (0 to 1); legs and from as any motion's: motion3d.js play)
  static act(r,how,t,legs=true,from=null){
    if(Clash3D.special(how))return Clash3D.play(r,how,t,legs,from);
    Motion3D.play(r,BLOW3D.blows[Blow3D.id(r,how)],t,legs,from)
  }
}

// Saddle motions use the same keys as foot blows. Positive yaw reaches over the shield side.
const RIDING3D={
  stepOff:.94,flank:5.6,weight:.048,turn:1.12,seat:14,
  impact:.38,horse:.085,recoil:.32,shift:1.24,contact:.75,arc:4,slide:5.5,roll:.48,
  couch:{back:1,k:[
    [1,'io',{rx:.32,ry:-.55,rz:.36,wt:1.29,wh:.08,by:-.08,bx:.32,bz:.06,lx:-.2,ly:-.49,lz:.66}]]},
  // (at the joust: level under his arm and over his horse's neck to the left, at a rider's shield across the tilt)
  tilt:{back:1,k:[
    [1,'io',{rx:.34,ry:-.42,rz:.3,wt:1.47,wh:.5,by:.16,bx:.14,bz:.04,lx:-.2,ly:-.42,lz:.5}]]},
  thrust:{k:[
    [.09,'out',{rx:.3,ry:-.46,rz:.08,wt:1.47,wh:.24,by:-.24,bx:.1}],
    [.28,'in',{rx:.2,ry:-.46,rz:.84,wt:1.62,wh:-.18,by:.19,bx:.31}],
    [.53,'out',{rx:.22,ry:-.52,rz:.69,wt:1.6,wh:-.14,by:.14,bx:.24}]]},
  right:{k:[
    [.1,'out',{rx:-.45,ry:.27,rz:.56,wt:.96,wh:1.6,by:.39,bx:.08}],
    [.27,'in',{rx:.11,ry:-.36,rz:.9,wt:1.75,wh:.05,by:-.08,bx:.24,bz:.14}],
    [.54,'out',{rx:.68,ry:-.44,rz:.48,wt:1.78,wh:-1.14,by:-.48,bx:.2,bz:.24}]]},
  left:{k:[
    [.1,'out',{rx:.56,ry:.36,rz:.23,wt:1.1,wh:-1.6,by:-.41,bx:.05}],
    [.27,'in',{rx:-.19,ry:-.27,rz:.92,wt:1.78,wh:-.19,by:.2,bx:.26,bz:-.14}],
    [.54,'out',{rx:-.63,ry:-.4,rz:.61,wt:1.7,wh:.91,by:.59,bx:.21,bz:-.22}]]},
  chop:{k:[
    [.13,'out',{rx:.48,ry:.64,rz:-.06,wt:.5,wh:-2.1,by:-.33,bx:-.09}],
    [.33,'in',{rx:.24,ry:-.42,rz:.86,wt:1.84,wh:-.11,by:.14,bx:.31}],
    [.55,'out',{rx:.1,ry:-.69,rz:.65,wt:1.99,wh:.19,by:.24,bx:.31}]]},
  heavy:{back:.64,k:[
    [.15,'out',{rx:.24,ry:.77,rz:-.19,wt:.91,wh:-2.38,by:-.5,bx:-.15}],
    [.34,'in',{rx:.15,ry:-.2,rz:.95,wt:1.69,wh:-.07,by:.08,bx:.33}],
    [.6,'out',{rx:-.41,ry:-.61,rz:.65,wt:1.94,wh:.56,by:.51,bx:.36}]]}
};

class MountedCombat3D{
  static impacts=new WeakMap();
  static sides=new WeakMap();
  static impact(u,m){this.impacts.set(u,{at:B.t,m})}
  static recoil(t,m){
    return t>=0&&t<1&&!reducedMotion()?m*Math.sin(t*Math.PI)*(1-t)*1.65:0
  }
  static strike(u,w,twist){
    if(POLE(w))return 'saddle:thrust';
    if(holdKind(w)==='heavy')return 'saddle:heavy';
    if(w==='axe')return 'saddle:chop';
    if(!/^(sword|cleaver|dagger)$/.test(w))return null;
    // Keep the cut on its starting side while the horse passes the target.
    let side=this.sides.get(u);
    if(!side||side.at!==u.atkAt||side.wind!==!!u.wind){
      side={at:u.atkAt,wind:!!u.wind,clip:twist<-.08?'saddle:left':'saddle:right'};
      this.sides.set(u,side)
    }
    return side.clip
  }
  static select(p,u,L,dir,moved){
    const w=heldWeapon(L),g=u.tgt,attack=p.clip.startsWith('atk:')&&p.clip!=='atk:bash';
    const hit=this.impacts.get(u),age=hit?(B.t-hit.at)/RIDING3D.impact:1;
    p.recoil=hit?this.recoil(age,hit.m):0;
    if(p.clip.startsWith('cover:')||p.clip.startsWith('parry:')||p.clip.startsWith('block:')&&Defence.now(u)){
      p.twist=Guard3D.turn(u,dir,p.twist,FOOTING.seat,p.t);
      if(p.clip.endsWith('+'))p.recoil+=this.recoil((p.t-.16)/.84,.58)
    }else if(attack&&Clash3D.special(p.clip.slice(4))){
      if(p.clip.endsWith('+'))p.recoil+=this.recoil((p.t-.12)/.88,.45)
    }else if(hit&&age>=0&&hit.at>=(u.atkAt??-1)&&POLE(w)&&(attack||age<1&&(p.clip==='seat'||p.clip==='guard'))){
      p.clip='saddle:couch';p.t=Math.max(0,Math.min(1,(1-age)*1.8))
    }else if(attack){
      // (the saddle's own stroke, its contact at the same moment as the one on foot)
      const s=this.strike(u,w,p.twist),from=BLOW3D.blows[p.clip.slice(4)];
      if(s){
        const c=from&&Blow3D.contact(from),q=Blow3D.contact(RIDING3D[s.slice(7)]);
        if(c)p.t=p.t<c?p.t/c*q:q+(p.t-c)/(1-c)*(1-q);
        p.clip=s
      }
    }else if(p.clip==='seat'&&moved&&(u.s.charge||u.hero)&&!u.s.range){
      let level=0;
      if(g?.hp>0){
        const dx=g.x-u.x,dy=g.y-u.y,d=Math.hypot(dx,dy);
        if(d<BEAST3D.charge&&dx*Math.cos(dir)+dy*Math.sin(dir)>.45*d)
          level=Math.min(1,2*(u.hero?(u.spdNow||0)/u.s.spd:momentum(u)),2*(1-d/BEAST3D.charge))
      }else if(u.hero&&Math.cos(B.aim-dir)>.7)level=Math.min(1,Math.max(0,(u.spdNow/u.s.spd-.55)*2.5));
      if(POLE(w)&&level>0){p.clip='saddle:couch';p.t=level}
      else if(level>0)p.lean=(p.lean||0)+level*.2
    }
  }
}
