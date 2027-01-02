'use strict';
/* ---------- growing by the mini games (the owner, 2027-01-02: "Add skills and progression relevant to these minigames allow growing and
   etc"; doc/KNACKS_DESIGN.md "Growing") ----------
   Each game practises one proficiency (craft): Thievery and Smithing are the games' own, Riding and Unarmed grow elsewhere too. Practice is
   given once, as a game ends, and shown on its last page; a harder one teaches more, a lost one some, the roll a little, one given up nothing.
   What that proficiency's tree gives a game (data/tree.js, the k… effects) the game reads by Knack#gift.
   locks: how good the lock on a chest is, by how dangerous its place: hard off your odds, more in it, n its words, odds its share (by danger 0 and 1)
   masters: the tavern's big stake, from lv of its proficiency (arm, dice), against a better hand (hard off your odds)
   lists: your name in the jousting lists, by wins: what a win there pays (purse), how good the rider they send (best, of 0 to 1: at least so much) ---------- */
const KNACK_GROW={on:true,
  craft:{lock:'thief',bars:'thief',keys:'thief',trap:'thief',dice:'thief',iron:'smith',horse:'ride',arm:'fist',joust:'ride'},
  pay:{lock:16,bars:18,keys:16,trap:16,dice:4,iron:12,horse:8,arm:6,joust:10},
  lost:.4,chance:.2,harder:.8,drill:.35,
  locks:[{n:'A plain lock.',hard:0,more:1,odds:[.75,.3]},{n:'A good lock: harder, and more behind it.',hard:.12,more:1.75,odds:[.2,.45]},{n:'A master’s lock: the hardest, and the most behind it.',hard:.24,more:2.75,odds:[.05,.25]}],
  masters:{stake:100,lv:25,hard:{arm:.12,dice:0}},
  lists:[{n:'Unknown in the lists',wins:0,purse:1,best:0},{n:'Known in the lists',wins:3,purse:1.3,best:.25},{n:'A favourite of the lists',wins:8,purse:1.7,best:.5},{n:'Champion of the lists',wins:15,purse:2.2,best:.75}],
  // the smithy: wage and fee back more by Smithing (a level's power), back no more than most of it
  smith:{wage:.25,back:.04,most:.7}};

class KnackGrow{
  static prof(kind){return KNACK_GROW.craft[kind]}
  // how much a game teaches: its pay, more the harder it was for you (ease e), all of it won, some lost; drill: one only for practice
  static worth(kind,won,e=.5,drill=false){const G=KNACK_GROW;return (G.pay[kind]||0)*(1+G.harder*(.5-e))*(won===false?G.lost:1)*(drill?G.drill:1)}
  // practice of proficiency k: {k, lv0, lv, n what it came to, at how far it is to the next level now}; null: none
  static give(k,n){if(!KNACK_GROW.on||!k||!(n>0)||!P.sk[k])return null;const s=P.sk[k],sum=()=>{let a=s.xp;for(let i=lv0;i<s.lv;i++)a+=SK_XP(i);return a},lv0=s.lv,was=s.xp;train(k,n);return{k,lv0,lv:s.lv,n:sum()-was,at:s.xp/SK_XP(s.lv)}}
  // (the last page's line of it)
  static html(g){if(!g||!(g.n>=.05))return '';const up=g.lv>g.lv0;return '<div class="kn-grow'+(up?' up':'')+'">'+icon(skillIconName(g.k),30)+'<span><b>'+SKILLS[g.k].n+' '+g.lv+'</b><small>'+(up?'A level gained':'+'+(g.n<10?g.n.toFixed(1).replace(/\.0$/,''):Math.round(g.n))+' practice')+'</small></span><i role="progressbar" aria-label="To the next level" aria-valuenow="'+Math.round(g.at*100)+'"><u style="width:'+Math.round(g.at*100)+'%"></u></i></div>'}
  // the lock on a chest in place s (rng: its stream)
  static lock(s,rng){const L=KNACK_GROW.locks;if(!KNACK_GROW.on)return L[0];const d=this.danger(s);let r=rng.next();for(const l of L){r-=l.odds[0]+(l.odds[1]-l.odds[0])*d;if(r<0)return l}return L[0]}
  // (how dangerous it is, 0 to 1: a crypt or a big cave the most; later in the game more)
  static danger(s){const z={great:1,cave:.5,small:.3,hollow:0}[s instanceof Cave&&INTERIOR.on?Interior.sizeOf(s):'cave']??.5;return Math.min(1,Math.max(0,z*.6+(s instanceof Tomb?.3:0)+Math.min(.4,G.day/150)))}
  // ---- the smithy: what your Smithing makes of its wage and of the fee that comes back; the smiths' price for you (your tree's smithy)
  static get wage(){return 1+KNACK_GROW.smith.wage*skill('smith')}
  static get back(){return Math.min(KNACK_GROW.smith.most,KNACK_USE.smith.back+KNACK_GROW.smith.back*skill('smith'))}
  static get price(){return 1-Math.min(.35,Math.max(0,tm('smithy')))}
  // ---- the tavern: the stakes it plays you for at game k (arm, dice), and whether s is the masters'
  static stakes(k){const M=KNACK_GROW.masters;return KNACK_GROW.on?[...KNACK_USE.table.stakes,M.stake]:KNACK_USE.table.stakes}
  static stakeWhy(k,s){const M=KNACK_GROW.masters,q=this.prof(k);return s===M.stake&&P.sk[q].lv<M.lv?SKILLS[q].n+' '+M.lv+' first':''}
  static hard(k,s){return s===KNACK_GROW.masters.stake?KNACK_GROW.masters.hard[k]||0:0}
  // ---- the lists: your name there by wins n, and the next one
  static name(n=P.joustWins||0){return KNACK_GROW.lists.reduce((a,l)=>KNACK_GROW.on&&n>=l.wins?l:a)}
  static next(n=P.joustWins||0){return KNACK_GROW.lists.find(l=>l.wins>n)||null}
}
