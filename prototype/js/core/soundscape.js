'use strict';

// Field sounds share the effects bus and the same limits as weapons and commands.
Object.assign(SFX,{
  boots:{g:'world',n:'Boots on the trail',gap:.26,max:2,vol:.42,vary:.13,play:V=>{
    AU.noise(V,{f:430,f1:170,q:.8,d:.19,amp:.58});
    AU.noise(V,{f:2700,f1:1250,at:.032,a:.018,d:.18,amp:.17});
    AU.tone(V,{f:106,f1:72,d:.12,amp:.13});return .24}},
  trot:{g:'world',n:'Hooves and tack',gap:.36,max:2,vol:.45,vary:.09,play:V=>{
    for(const at of [0,.13]){
      AU.tone(V,{type:'triangle',f:197+V.r()*45,f1:94,at,d:.13,amp:.31});
      AU.noise(V,{f:940+320*V.r(),q:2,at,d:.092,amp:.43})
    }
    AU.bell(V,{f:2180,parts:CHIME,at:.17,d:.12,amp:.035});return .33}},
  wade:{g:'world',n:'Steps through a ford',gap:.29,max:2,vol:.55,vary:.14,play:V=>{
    AU.noise(V,{f:480,f1:2300,q:.7,a:.04,d:.38,amp:.48});
    for(let i=0;i<4;i++)AU.tone(V,{f:490+V.r()*425,f1:1520,at:.04+V.r()*.18,d:.067,amp:.055});return .45}},
  lark:{g:'world',n:'Birdsong',gap:7,max:1,vol:.37,vary:.14,play:V=>{
    for(const [at,f,f1,d] of [[0,1820,2940,.18],[.18,2550,1630,.24],[.52,2090,3470,.15],[.65,2600,1850,.27]]){
      AU.tone(V,{f,f1,at,a:.037,d,amp:.098});AU.tone(V,{f:f*2,f1:f1*2,at,a:.025,d,amp:.016})
    }
    return 1}},
  crickets:{g:'world',n:'Night insects',gap:5,max:1,vol:.35,vary:.07,play:V=>{
    const f=3310+V.r()*530;
    for(const start of [0,.44,1.18])for(let i=0;i<4;i++)AU.tone(V,{f,f1:f*1.03,at:start+i*.048,a:.009,d:.052,amp:.078});return 1.45}},
  shower:{g:'world',n:'Rain on leaves',gap:2,max:2,vol:.52,play:V=>{
    AU.noise(V,{f:2150,f1:2930,q:.66,a:.54,d:3.2,amp:.18});
    AU.noise(V,{f:490,f1:800,q:.8,a:.8,d:3,amp:.25});
    for(let i=0;i<8;i++)AU.tek(V,{f:1400+V.r()*2400,q:4,at:V.r()*2.8,amp:.13,d:.11});return 3.85}},
  rustle:{g:'world',n:'Brush stirred by game',gap:.55,max:1,vol:.6,vary:.1,play:V=>{
    for(const at of [0,.13,.33])AU.noise(V,{f:1250+V.r()*1350,f1:4200,q:.8,at,a:.06,d:.34,amp:.26});return .76}},
  march:{g:'unit',n:'Infantry steps off',gap:.75,max:1,pri:1,vol:.62,vary:.08,play:V=>{
    for(const at of [0,.07,.31,.36]){
      AU.noise(V,{f:650,f1:230,at,d:.24,amp:.4});
      AU.tone(V,{f:123,f1:78,at,d:.14,amp:.27})
    }
    AU.metal(V,{f:1520,at:.23,d:.22,amp:.042});return .64}},
  gear:{g:'unit',n:'Armour falls',gap:.48,max:2,vol:.55,vary:.15,play:V=>{
    AU.noise(V,{ft:'lowpass',f:690,d:.36,amp:.72});
    AU.metal(V,{f:970,at:.05,d:.36,amp:.083});AU.metal(V,{f:1680,at:.16,d:.2,amp:.055});return .46}},
  growl:{g:'unit',n:'Great beast winds up',gap:1.3,max:1,vol:.62,vary:.15,play:V=>{
    for(const f of [86,93])AU.tone(V,{type:'sawtooth',f,f1:f*.55,a:.095,d:.62,amp:.21,lp:670});
    AU.noise(V,{f:740,f1:290,q:1.5,a:.14,d:.7,amp:.52});return .86}},
  swipe:{g:'battle',n:'Weapon swing',gap:.16,max:2,vol:.56,vary:.18,play:V=>{
    AU.noise(V,{f:360,f1:2780,q:1.35,a:.074,d:.18,amp:.55});
    AU.noise(V,{f:2800,f1:870,q:2,at:.069,d:.16,amp:.19});return .27}},
  bolt:{g:'battle',n:'Crossbow release',gap:.1,max:2,vol:.56,vary:.08,play:V=>{
    AU.noise(V,{f:790,q:1.5,d:.12,amp:.61});AU.metal(V,{f:1460,d:.09,amp:.093});
    AU.pluck(V,{f:130,type:'triangle',at:.018,d:.26,amp:.34,bright:9});return .31}},
  cast:{g:'battle',n:'Spell released',gap:.33,max:2,vol:.53,vary:.06,play:V=>{
    AU.noise(V,{f:470,f1:3900,q:2,a:.12,d:.45,amp:.37});
    for(const f of [220,330,441])AU.tone(V,{f,f1:f*3,at:.03,a:.115,d:.5,amp:.097});return .68}},
  arcane:{g:'battle',n:'Magic impact',gap:.18,max:2,vol:.52,vary:.12,play:V=>{
    AU.drum(V,{f:81,d:.43,amp:.5});AU.noise(V,{f:2300,f1:370,q:.7,d:.41,amp:.33});
    AU.bell(V,{f:932,parts:CHIME,d:.58,amp:.094});return .62}},
  slam:{g:'battle',n:'Heavy blow',gap:.27,max:2,vol:.66,vary:.12,play:V=>{
    AU.drum(V,{f:64,d:.5,amp:.66,skin:.5});AU.noise(V,{f:1280,f1:260,d:.33,amp:.49});
    AU.tone(V,{type:'triangle',f:188,f1:69,d:.29,amp:.27});return .55}},
  ram:{g:'battle',n:'Ram against a gate',gap:.41,max:2,vol:.74,vary:.07,play:V=>{
    AU.drum(V,{f:61,d:.7,amp:.74});AU.noise(V,{f:420,q:1.5,d:.52,amp:.8});
    for(const f of [178,302,437])AU.tone(V,{type:'triangle',f,f1:f*.91,at:.023,d:.42,amp:.14});
    AU.metal(V,{f:740,d:.3,at:.08,amp:.055});return .75}},
  rubble:{g:'battle',n:'Siege stone impact',gap:.36,max:2,vol:.71,vary:.12,play:V=>{
    AU.drum(V,{f:57,d:.71,amp:.72});AU.noise(V,{f:780,f1:140,q:.6,d:.83,amp:.75});
    for(let i=0;i<6;i++)AU.tek(V,{at:.03+V.r()*.44,f:730+V.r()*1740,amp:.38,d:.15});return .88}},
  breach:{g:'battle',n:'Defences collapse',gap:1.1,max:1,pri:2,vol:.78,vary:.08,play:V=>{
    AU.noise(V,{ft:'lowpass',f:1300,f1:120,a:.17,d:2.3,amp:.95});
    for(const at of [0,.19,.43,.79])AU.drum(V,{at,f:51+V.r()*43,d:.72,amp:.58,skin:.61});
    for(let i=0;i<12;i++)AU.tek(V,{at:V.r()*1.16,f:390+V.r()*1480,amp:.42,d:.29});return 2.52}}
});

class Soundscape{
  static travel(active,night){
    if(!active||!sfxOn()){this.walk=null;return}
    const now=AUDIO.ctx.currentTime,d=WALKED.get(P)||0;
    if(this.walk==null||this.ctx!==AUDIO.ctx||this.walk>d){
      this.ctx=AUDIO.ctx;this.walk=d;this.next=now+1
    }
    if(now>=this.next){
      const sky=Weather.grid&&Weather.at(P.x,P.y),rain=sky==='rain'||sky==='storm';
      if(!['blizzard','sandstorm','snow'].includes(sky)){
        sfx(rain?'shower':night?'crickets':'lark',{pan:(AUDIO.rng()-.5)*.86})
      }
      this.next=now+(rain?2.5:8+AUDIO.rng()*9)
    }
    if(d-this.walk<5)return;
    const m=mountDef(),terrain=terrAt(P.x,P.y);
    this.walk=d;
    if(m?.fly||P.camp||P.stay||terrain===T_WATER)return;
    const hoof=['horse','ram','stag'].includes(m?.fig?.[0]);
    sfx(terrain===T_FORD?'wade':hoof?'trot':'boots',{pitch:terrain===T_ROAD?1.12:1})
  }
  static move(group){
    const u=group.units.find(u=>u.hp>0&&!u.left);
    if(u)sfxAt(u.s.mounted?'trot':'march',u.x,u.y)
  }
  static shot(u,src){
    const cue=src.magic?'cast':src.flat?'bolt':'loose';
    if(u.hero||sndTurn(cue))sfxAt(cue,u.x,u.y)
  }
  static event(type,d){
    if(!sfxOn())return;
    const u=d?.u;
    if(!u)return;
    if(type==='swing')sfxAt(d.c.shape==='slam'?'slam':'swipe',u.x,u.y);
    else if(type==='blow')blowSound(u,d.e,false,false);
    else if(type==='land')sfxAt('slam',u.x,u.y);
    else if(type==='down'&&u.s&&!u.wildlife&&!u.s.beast&&/^(mail|plate)$/.test(armorOf(u.s)))sfxAt('gear',u.x,u.y)
  }
}
