'use strict';
// Recorded effects and music share a master limiter. The first gesture starts playback.
// the sounds' own dice: never Math.random, so a seeded battle draws the same numbers with sound or without
function mkRng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const AUDIO={on:true,ctx:null,bus:null,rng:mkRng(0xA5B1),
  vol:{master:.8,music:.5,sfx:.8},muted:false,// (the settings' values, 0–1; ui.js PREFS keeps them: audioPrefs)
  fxBoost:1.5,// the effects bus over its setting (about +3.5 dB: the cues sit above the music; the limiter holds the peaks. Was 2: the owner, 2026-12-22, "reduce sound effect a bit")
  voices:24,// at most this many effects at once: past it a new one takes the place of the oldest less important one, or is dropped
  live:[],last:{},duckUntil:0,stats:{played:0,limited:0,capped:0,stolen:0,errors:0,err:''},
  ear:null};// sfxAt's listener: a function → {x, y, w} (the point heard from, the width of the view), else the battle camera
const quiet=p=>{if(p&&p.catch)p.catch(()=>{})};
// a setting's volume (0–1) as a gain: squared, so the steps sound even
const volGain=v=>{v=Math.max(0,Math.min(1,+v||0));return v*v};

/* ---------- the context ---------- */
// made on the first gesture (audioUnlock); a test may hand one in (an OfflineAudioContext). null: off, or no WebAudio
function audioStart(given){
  if(!AUDIO.on)return null;if(AUDIO.ctx)return AUDIO.ctx;
  try{const C=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!given&&!C)return null;
    const c=given||new C({latencyHint:'interactive'});
    const master=c.createGain(),music=c.createGain(),fx=c.createGain(),comp=c.createDynamicsCompressor(),clip=c.createWaveShaper();
    // the compressor, a light limiter: untouched below -14 dB, held firmly above it; then a soft clip for what slips past it
    comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=12;comp.attack.value=.002;comp.release.value=.18;
    const n=1024,curve=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;curve[i]=Math.abs(x)<.7?x:Math.sign(x)*(.7+.3*Math.tanh((Math.abs(x)-.7)/.3))}clip.curve=curve;
    const score=c.createGain();music.connect(score);score.connect(master);fx.connect(master);master.connect(comp);comp.connect(clip);clip.connect(c.destination);
    // Quiet, filtered early reflection shared by the orchestra. No feedback or per-note effects.
    const room=c.createDelay(.1),wall=c.createBiquadFilter(),wet=c.createGain();
    room.delayTime.value=.061;wall.type='lowpass';wall.frequency.value=3600;wet.gain.value=.13;
    music.connect(room);room.connect(wall);wall.connect(wet);wet.connect(score);
    AUDIO.ctx=c;AUDIO.bus={master,music,fx,comp,clip,score};AUDIO.primed=false;AUDIO.live=[];AUDIO.last={};AUDIO.duckUntil=0;audioPrefs(true);
    if(typeof musicWake==='function')musicWake();// (the mood already wanted starts now)
    return c}catch(e){AUDIO.ctx=null;AUDIO.bus=null;AUDIO.stats.errors++;AUDIO.stats.err='start: '+e.message;return null}}
// the context let go (tests; a fresh start)
function audioStop(){const c=AUDIO.ctx;if(typeof musicHalt==='function')musicHalt();AUDIO.ctx=null;AUDIO.bus=null;AUDIO.live=[];AUDIO.last={};
  try{if(c&&c.close&&c.state!=='closed')quiet(c.close())}catch(e){}}
// a key, click or touch: the context made, or woken (browsers start it suspended); the first also plays a silent sample (iOS)
function audioUnlock(){if(!AUDIO.on)return;const c=AUDIO.ctx||audioStart();if(!c)return;
  try{if((c.state==='suspended'||c.state==='interrupted')&&!(typeof document!=='undefined'&&document.hidden)&&c.resume)quiet(c.resume());
    if(!AUDIO.primed){AUDIO.primed=true;const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}}catch(e){}}
if(typeof window!=='undefined'){
  for(const ev of ['pointerdown','keydown','touchend'])window.addEventListener(ev,audioUnlock,{capture:true,passive:true});
  // a hidden tab is silent, and costs nothing: the context sleeps until the tab comes back
  document.addEventListener('visibilitychange',()=>{const c=AUDIO.ctx;if(!c)return;
    try{if(document.hidden){if(c.state==='running'&&c.suspend)quiet(c.suspend())}else if(AUDIO.on&&(c.state==='suspended'||c.state==='interrupted')&&c.resume)quiet(c.resume())}catch(e){}})}
// the buses follow the settings (AUDIO.vol, AUDIO.muted); AUDIO.level: the gains set, for a look
function audioVolumes(initial=false){const b=AUDIO.bus,c=AUDIO.ctx,L={master:AUDIO.muted?0:volGain(AUDIO.vol.master),music:volGain(AUDIO.vol.music),sfx:volGain(AUDIO.vol.sfx)*AUDIO.fxBoost};AUDIO.level=L;if(!b)return;
  const t=c.currentTime,set=(g,v)=>{try{if(initial)g.gain.value=v;else{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.03)}}catch(e){g.gain.value=v}};
  set(b.master,L.master);set(b.music,L.music);set(b.fx,L.sfx)}
// the settings read (ui.js PREFS; the sound gallery has none and sets AUDIO.vol itself) and put on the buses
function audioPrefs(initial=false){if(typeof PREFS!=='undefined'&&PREFS.mute){AUDIO.muted=!!PREFS.mute.v;AUDIO.vol.master=PREFS.volmaster.v;AUDIO.vol.music=PREFS.volmusic.v;AUDIO.vol.sfx=PREFS.volsfx.v}audioVolumes(initial===true)}

// Headerless IMA ADPCM. Keep the original sample rate across devices and reuse decoded takes.
class SampleBank{
  static steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
  static change=[-1,-1,-1,-1,2,4,6,8];
  static cache=new Map();
  static buffer(c,key){
    if(this.cache.has(key))return this.cache.get(key);
    const bytes=atob(RECORDINGS[key]),buf=c.createBuffer(1,bytes.length*2,32000),out=buf.getChannelData(0);
    let value=0,index=0;
    for(let i=0;i<out.length;i++){
      const b=bytes.charCodeAt(i>>1),n=i&1?b&15:b>>4,step=this.steps[index];
      const diff=(step>>3)+(n&1?step>>2:0)+(n&2?step>>1:0)+(n&4?step:0);
      value=Math.max(-32768,Math.min(32767,value+(n&8?-diff:diff)));
      index=Math.max(0,Math.min(88,index+this.change[n&7]));
      out[i]=value/32768
    }
    this.cache.set(key,buf);return buf
  }
  static play(V,key,amp=1,at=0,rate=1,length=Infinity,offset=0){
    const c=V.c,buf=this.buffer(c,key),src=c.createBufferSource(),gain=c.createGain(),start=V.t+at;
    rate*=V.p;
    const dur=Math.min(length,(buf.duration-offset)/rate),end=start+dur;
    const attack=Math.min(V.attack||(offset ? .012 : .002),dur*.24),release=Math.min(V.release||.18,dur*.38);
    src.buffer=buf;src.playbackRate.value=rate;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(amp,start+attack);
    gain.gain.setValueAtTime(amp,end-release);
    gain.gain.linearRampToValueAtTime(0,end);
    src.connect(gain);gain.connect(V.out);src.start(start,offset);src.stop(end+.005);
    return at+dur
  }
}

// Draw every option once before refilling. Keep the last draw out of the next opening.
function audioCycle(options,first=false){
  const bag=[];
  let last;
  return rng=>{
    if(!bag.length){
      bag.push(...options);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]]
      }
      const end=bag.length-1;
      if(first||bag[end]===last){
        const i=first?bag.indexOf(options[0]):Math.floor(rng()*end);
        [bag[i],bag[end]]=[bag[end],bag[i]]
      }
      first=false
    }
    last=bag.pop();return last
  }
}
// Each layer is [take or alternative takes, gain, delay, rate, length, offset].
function foley(...layers){
  const parts=layers.map(([key,...args])=>[Array.isArray(key)?audioCycle(key):()=>key,args]);
  return V=>{
    let end=0;
    for(const [take,args] of parts)end=Math.max(end,SampleBank.play(V,take(V.r),...args));
    return end
  }
}
function arrangements(...recipes){
  const draw=audioCycle(recipes);
  return V=>draw(V.r)(V)
}
// The boot and ground stay in sync. Vary the balance between a firm landing and a scuff.
function footfalls(ground,level,rate,length,boot){
  const sole=audioCycle(['step','step2','step3']),surface=audioCycle(ground);
  const weight=audioCycle([.78,1,1.13]);
  return V=>{
    const w=weight(V.r);
    return Math.max(
      SampleBank.play(V,sole(V.r),boot*(1.36-.36*w),0,.96,.19),
      SampleBank.play(V,surface(V.r),level*w,.012+V.r()*.026,rate,length)
    )
  }
}
const SFX={
  click:{g:'ui',n:'Wooden toggle',pri:2,gap:.06,vol:.15,vary:.035,play:foley([['bag','wood2'],.66,0,1.08,.12],['leather',.19,.018,1.22,.13,.09])},
  confirm:{g:'ui',n:'Latch fastened',pri:2,gap:.1,vol:.21,vary:.025,play:foley(['catch',.55,0,.91],['lock',.36,.084,1.03])},
  back:{g:'ui',n:'Leather flap',pri:2,gap:.08,vol:.21,vary:.04,play:foley(['leather',.48,0,1.09,.25],['bag',.72,.104])},
  refused:{g:'ui',n:'Bolt stuck',pri:2,gap:.22,vol:.32,play:foley(['lever',.72,0,.79,.184],['catch',.62,.137,.83])},
  coin:{g:'ui',n:'Coins changing hands',pri:2,gap:.14,vol:.32,vary:.05,play:foley(['coins',.76],['coin',.53,.132,.93])},
  levelup:{g:'ui',n:'Promotion',pri:3,gap:1,vol:.42,play:foley(['harp1',.63],['solo1',.52,.044,1,1.26],['harp5',.59,.23],['highDrum',.28,.24])},
  notify:{g:'ui',n:'Messenger bell',pri:2,gap:.38,vol:.24,play:foley(['gem',.42],['bell2',.5,.028,1.23,.8])},
  pages:{g:'ui',n:'Map and journal',gap:.23,max:1,vol:.26,vary:.04,play:foley([['page','page2'],.81])},
  pack:{g:'ui',n:'Pack opened',gap:.25,max:1,vol:.26,vary:.05,play:foley(['strap',.44],['leather',.68,.051],['bag',.75,.17])},
  equip:{g:'ui',n:'Equipment fastened',gap:.25,max:1,vol:.33,vary:.04,play:foley([['mail','strap'],.57],['lever',.71,.117,1.1,.24])},
  unequip:{g:'ui',n:'Equipment put away',gap:.25,max:1,vol:.26,play:foley(['leather',.77],['mail',.41,.1,.81],['bag',.73,.23])},
  contract:{g:'ui',n:'New quest',pri:2,gap:.9,vol:.33,play:foley(['page',.66],['wood',.61,.35,.87],['gem',.38,.37])},
  reward:{g:'ui',n:'Quest reward',pri:2,gap:1,vol:.38,play:foley(['coins',.54],['harp3',.72,.06],['harp4',.64,.19],['solo2',.32,.24,1,1.28])},

  distantbattle:{g:'world',n:'Distant skirmish',gap:2,max:1,vol:.35,vary:.04,play:foley([['crowd','crowdB'],.39,0,.89,2.7],['axe',.29,.26],['swordB',.32,.62,.85],['yell',.16,1.16,.9])},
  encounter:{g:'world',n:'Blades drawn',pri:3,gap:1,vol:.49,play:foley([['draw','drawB'],.77],['mail2',.32,.094,.87],['skin',.39,.21,.81])},
  town:{g:'world',n:'Through the town gate',pri:2,gap:3,vol:.39,play:foley(['mail2',.34,0,.77],['close',.68,.27,.61],['bell2',.58,.51,.58],['bell',.37,1.44,.54])},
  door:{g:'world',n:'A door opened',gap:.25,max:2,vol:.2,vary:.06,play:foley(['lever',.5,0,.9,.16],['wood2',.42,.05,.72],['wood',.3,.2,.6])},
  gate:{g:'world',n:'The gates drawn back',gap:.8,max:1,vol:.3,vary:.04,play:foley(['lock',.5,0,.7],['wood',.62,.1,.5],['close',.5,.34,.52])},
  day:{g:'world',n:'Dawn bells',gap:3,max:1,vol:.24,play:foley(['bell2',.66,0,.83],['bell',.41,.58,1.17])},
  boots:{g:'world',n:'Leather boots',gap:.26,max:2,vol:.19,vary:.036,play:footfalls(['sand','sand2','gravel'],.24,.86,.18,.72)},
  paving:{g:'world',n:'Footsteps on stone',gap:.25,max:2,vol:.19,vary:.038,play:footfalls(['road','road2'],.45,.85,.21,.62)},
  sand:{g:'world',n:'Footsteps in sand',gap:.27,max:2,vol:.20,vary:.045,play:footfalls(['sand','sand2'],.71,.94,.29,.32)},
  woodland:{g:'world',n:'Forest floor',gap:.28,max:2,vol:.19,vary:.048,play:footfalls(['leaf','leaves'],.44,.85,.24,.57)},
  trot:{g:'world',n:'Hooves and tack',gap:.72,max:1,vol:.31,vary:.038,play:arrangements(
    foley([['horse','horseB'],.91,0,1,.72],['leather',.22,.083,1.31]),
    foley(['horseB',.86,0,.96,.71,.52],['strap',.26,.18,.93]),
    foley(['horse',.88,0,1.04,.72,.62],['mail',.13,.32,1.11]))},
  wade:{g:'world',n:'Wading',gap:.32,max:2,vol:.21,vary:.055,play:foley([['splash','splash2'],.78,0,.94,.42],['river',.18,.048,.92,.34])},
  lark:{g:'world',n:'Birdsong',gap:6,max:1,vol:.17,vary:.023,play:foley([['bird','birdB','birdC'],.84])},
  crickets:{g:'world',n:'Night insects',gap:2.4,max:2,vol:.11,vary:.028,play:foley([['cricket','cricketB'],.76])},
  shower:{g:'world',n:'Rain on the road',gap:2.5,max:2,vol:.21,vary:.025,play:foley([['rain','rainB'],.66])},
  wind:{g:'world',n:'Wind on the ridge',gap:4,max:2,vol:.19,vary:.045,play:arrangements(
    foley(['wind',.65]),
    foley(['wind',.57,0,.96,5.24,.4],['leaves',.13,1.85,.63]),
    foley(['wind',.64,0,.89,5.38,.67],['wind',.15,.85,1.16,2.82,1.62]))},
  thunder:{g:'world',n:'Distant thunder',gap:12,max:1,vol:.34,vary:.065,play:foley(['thunder',.76])},
  stream:{g:'world',n:'Running water',gap:2,max:2,vol:.15,vary:.028,play:arrangements(
    foley(['river',.54,0,.89],['river',.51,1.64,.96]),
    foley(['river',.52,0,.94],['river',.48,1.55,.84],['splash2',.11,2.34,.87]),
    foley(['river',.49,0,.85],['river',.55,1.84,.94],['splash',.09,.74,1.19]))},
  tent:{g:'world',n:'Pitching camp',gap:2,max:1,vol:.31,play:foley(['leather',.76],['hammer',.73,.19,.74],['wood',.56,.49,.86],['hammer',.74,.84,.85])},
  hearth:{g:'world',n:'Campfire',gap:2.3,max:2,vol:.25,vary:.036,play:arrangements(
    foley(['fire',.69]),
    foley(['fire',.61,0,.95],['wood2',.11,.67,.82],['crack',.065,1.91,1.39]),
    foley(['fire',.65,0,.93,3.48,.22],['leaf',.13,2.03,.7]))},
  market:{g:'world',n:'Market stall',gap:4,max:1,vol:.22,vary:.04,play:arrangements(
    foley(['bag',.65],['coins',.5,.17,.92],['wood2',.21,.45,.71]),
    foley(['wood',.35,0,.81],['leather',.47,.14],['coin',.49,.42],['coin',.31,.57,1.16]),
    foley(['coins',.56],['bag',.62,.34],['strap',.31,.54,.85]))},
  forge:{g:'world',n:'Hammer on the anvil',gap:4,max:1,vol:.26,vary:.035,play:arrangements(
    foley(['fire',.36],['hammer',.64,.21,.87],['sword',.54,.22,.73],['hammer',.54,.87,.93],['sword2',.4,.88,.8]),
    foley(['hammer',.58,0,.92],['swordB',.41,.012,.89,.46],['fire',.38,.24],['hammer',.51,1.12,1.07],['sword',.39,1.13,.96]),
    foley(['fire',.34],['hammer',.59,.34,.83],['sword2',.46,.35,.71],['hammer',.33,.64,1.18],['mail2',.25,.96,.86]))},
  stable:{g:'world',n:'Stable yard',gap:5,max:1,vol:.25,vary:.035,play:arrangements(
    foley([['horse','horseB'],.63],['strap',.29,.31,.9],['horseCall',.21,.46,.95]),
    foley(['strap',.54],['horseB',.52,.24,.88],['leather',.29,.68]),
    foley(['horseCall',.34,0,.91],['horse',.56,.57,1.07],['mail',.17,.82]))},
  tavern:{g:'world',n:'Tavern door and hearth',gap:5,max:1,vol:.25,vary:.03,play:arrangements(
    foley(['leather',.35,0,.72],['close',.48,.29,.8],['fire',.62,.16],['wood',.31,1.08,.82]),
    foley(['fire',.53],['crowd',.13,0,.87,1.8,.24],['wood2',.46,.37,.77],['coin',.24,.69]),
    foley(['close',.46,0,.73],['fire',.54,.054],['step3',.42,.39],['step',.39,.78]))},
  drills:{g:'world',n:'Barracks practice',gap:5,max:1,vol:.22,vary:.045,play:arrangements(
    foley(['swing',.38],['wood',.65,.22,.8],['mail',.24,.28],['swing2',.29,.76],['block2',.57,.99,.9,.38]),
    foley(['step3',.41],['swing3',.44,.16],['block',.56,.36,.86,.37],['mail2',.34,.48,.83]),
    foley(['wood2',.58],['swing',.41,.33,.88],['axe',.46,.58],['step2',.34,.78],['step',.31,1.09]))},
  found:{g:'world',n:'New location',gap:4,max:1,vol:.26,play:foley(['harp3',.7],['harp4',.58,.16],['gem',.25,.18])},
  rustle:{g:'world',n:'Game in the brush',gap:.7,max:1,vol:.37,vary:.065,play:foley(['leaf',.68],['leaves',.84,.21,.79],['gravel',.32,.44])},
  harvest:{g:'world',n:'Spoils collected',gap:.8,max:1,vol:.32,play:foley(['bag',.8],['leather',.52,.076],['strap',.42,.32])},

  march:{g:'unit',n:'Infantry steps off',gap:.78,max:1,pri:1,vol:.4,vary:.045,play:arrangements(
    foley(['step',.65],['gravel',.33,.02],['step2',.52,.12],['mail',.25,.19],['road',.68,.43],['step3',.55,.55]),
    foley(['step3',.63],['road2',.45,.077],['step',.53,.17],['strap',.34,.19],['step2',.63,.47],['gravel',.35,.56]),
    foley(['step2',.66],['sand',.36,.047],['step3',.5,.14],['mail2',.27,.21],['step',.65,.39],['leather',.41,.54]))},
  gear:{g:'unit',n:'Armoured soldier falls',gap:.52,max:2,vol:.34,vary:.064,play:foley(['hit',.51,0,.8],[['mail2','mail'],.57,.046,.8],['rattle',.46,.119,.65])},
  fall:{g:'unit',n:'Soldier falls',gap:.74,max:2,vol:.29,vary:.066,play:foley([['grunts','gruntsB'],.48,0,.96],['hit',.49,.21,.83],['gravel',.39,.24])},
  growl:{g:'unit',n:'Beast warning',gap:1.37,max:1,vol:.43,vary:.07,play:foley([['bear','growl'],.64,0,.86],['snarl',.4,.36,.81])},
  whinny:{g:'unit',n:'Mount and saddle',gap:2,max:1,vol:.36,vary:.042,play:foley(['horseCall',.62,0,.92],['strap',.59,.054],['horse',.43,.34,1,.72])},
  dismount:{g:'unit',n:'Dismount',gap:.8,max:1,vol:.32,vary:.042,play:foley(['leather',.75],['strap',.55,.09],['step',.74,.25],['step2',.53,.33])},
  cry:{g:'unit',n:'War cry',gap:1.5,max:1,pri:1,vol:.43,vary:.055,play:foley([['yell','yell2'],.63,0,.91],[['crowdB','crowd'],.38,.115,1,1.53])},
  withdraw:{g:'unit',n:'Withdrawal',gap:1.8,max:1,pri:2,vol:.35,play:foley(['brass2',.52,0,1,.44],['brass1',.55,.37,1,.83],['skin2',.62,.57])},
  signal:{g:'unit',n:'Scout signal',gap:1.2,max:1,vol:.36,play:foley(['skin',.61],['skin2',.57,.152,1.09],['strap',.26,.16])},
  reinforcement:{g:'unit',n:'Reinforcements arrive',gap:2,max:1,pri:2,vol:.38,play:foley(['skin',.77],['skin2',.63,.14],['brass1',.41,.2,1,.53],['brass2',.38,.65,1,.89],['horseB',.36,.25])},
  ambush:{g:'unit',n:'Ambush sprung',gap:2,max:1,pri:2,vol:.46,play:foley(['leaf',.74],['drawB',.68,.034],['yell2',.48,.123,.79],['crowd',.43,.191,1.04,1.49])},
  leader:{g:'unit',n:'Leader lost',gap:3,max:1,pri:2,vol:.36,play:foley(['drum2',.64],['brass1',.46,.13,.79,1.29],['sheath',.34,.29])},

  horn:{g:'battle',n:'Battle horn',pri:3,gap:2,vol:.43,play:foley(['brass1',.49,0,.99,1.64],['brass2',.25,.27,1,1.17],['skin',.47,.1,.79])},
  charge:{g:'battle',n:'Charge signal',pri:3,gap:1.5,vol:.38,play:foley(['brass1',.47,0,1,.31],['brass1',.51,.28,1,.28],['brass2',.62,.53,1,1.1],['crowdB',.45,.34,.95,1.53])},
  clash:{g:'battle',n:'Blade on blade',gap:.078,max:4,vol:.44,vary:.061,play:foley([['sword','sword2','sword3','swordB'],.91,0,.94,.59])},
  hit:{g:'battle',n:'Body impact',gap:.073,max:3,vol:.39,vary:.084,play:foley([['hit2','hit3'],.84,0,.81],['hit',.29,.012,.86,.248],[['leather','bag','strap'],.21,.02,1.37,.19])},
  block:{g:'battle',n:'Shield block',gap:.089,max:3,vol:.38,vary:.065,play:foley([['block','block2','blockB'],.73,0,.92,.37],[['wood','axe'],.54,.011,.77],[['mail','strap','mail2'],.13,.046])},
  swipe:{g:'battle',n:'Weapon swing',gap:.16,max:2,vol:.24,vary:.079,play:foley([['swing','swing2','swing3'],.81],[['strap','leather','mail'],.16,0,1.16])},
  loose:{g:'battle',n:'Bowstring release',gap:.083,max:3,vol:.43,vary:.047,play:foley([['loose','loose2','looseB'],.87,0,1,.4],[['fly','bowPass'],.22,.065,1.12])},
  bolt:{g:'battle',n:'Crossbow release',gap:.12,max:2,vol:.43,vary:.039,play:foley([['bolt','boltB'],.92],[['lever','catch','lock'],.43,.009,1.13,.2])},
  arrowhit:{g:'battle',n:'Arrow strikes',gap:.063,max:3,vol:.36,vary:.095,play:foley([['wood','wood2','hammer'],.78],['crack',.33,.02,1.06],[['quiver','leaf','gravel'],.16,.052,1.18,.16])},
  volley:{g:'battle',n:'Massed volley',gap:1.3,max:1,vol:.45,play:arrangements(
    foley(['quiver',.46],['looseB',.78,.105],['loose2',.67,.17],['boltB',.44,.29],['bowPass',.47,.35]),
    foley(['quiver',.39],['loose',.7,.058],['looseB',.62,.19,.94],['loose2',.46,.23],['fly',.42,.37]),
    foley(['loose2',.74],['quiver',.44,.02],['bolt',.49,.095],['loose',.56,.22,1.04],['bowPass',.49,.31,.89]))},
  chant:{g:'battle',n:'Spell gathering',gap:.75,max:1,vol:.31,play:foley(['solo1',.42,0,1,1.14],['solo2',.25,.15,1,1],['harp4',.46,.24])},
  cast:{g:'battle',n:'Spell released',gap:.33,max:2,vol:.42,vary:.044,play:foley(['drawB',.46,0,.74],['harp5',.61,.087,1.25],['bowPass',.49,.12,.79])},
  arcane:{g:'battle',n:'Magic impact',gap:.21,max:2,vol:.46,vary:.062,play:foley(['highDrum',.55,0,.74],['rock2',.62,.013,.89],['bell2',.42,.055,.74])},
  flame:{g:'battle',n:'Flames catch',gap:1,max:2,vol:.44,vary:.07,play:foley(['swing',.65,0,.8],['crack',.31,.17],['fire',.66,.04,1.43,1.46])},
  heal:{g:'battle',n:'Healing and blessings',gap:1,max:1,vol:.36,play:foley(['harp2',.66],['harp3',.62,.15],['harp5',.56,.33],['solo2',.31,.36,1,1.41])},
  ward:{g:'battle',n:'Protective ward',gap:1,max:1,vol:.36,play:foley(['bell2',.52,0,1.4],['mail',.44,.07],['solo3',.37,.06,1,.87])},
  slam:{g:'battle',n:'Heavy blow',gap:.28,max:2,vol:.49,vary:.068,play:foley(['hit',.53,0,.69],['axe',.69,.012,.84],['highDrum',.54,.021,.71])},
  lance:{g:'battle',n:'A lance breaks',pri:2,gap:.2,max:2,vol:.52,vary:.05,play:foley(['crack',.9,0,1.12],[['block','block2'],.72,.006,.8],['axe',.42,.02,1.2],['wood2',.4,.12,1.3],['mail2',.24,.05])},
  brace:{g:'battle',n:'Spears brace',gap:.5,max:2,vol:.39,vary:.065,play:foley(['axe',.61],['block2',.54,.081],['wood2',.64,.152,.78],['mail',.3,.16])},
  gallop:{g:'battle',n:'Cavalry gallop',gap:.59,max:2,vol:.42,vary:.048,play:arrangements(
    foley(['horse',.74,0,1.27],['horseB',.56,.093,1.2],['mail2',.23,.15,1.07]),
    foley(['horseB',.73,0,1.23],['horse',.51,.18,1.34,.88,.22],['strap',.31,.28]),
    foley(['horse',.77,0,1.18,1.02,.21],['horseB',.51,.068,1.31],['leather',.34,.37,1.14]))},
  rout:{g:'battle',n:'Unit breaks',pri:2,gap:1.5,vol:.38,play:foley(['gruntsB',.39,0,.9],['brass1',.47,.143,.74,1.23],['crowdB',.42,.15,.9,1.74])},
  rally:{g:'battle',n:'Rally',pri:2,gap:1.4,vol:.4,play:foley(['skin',.56],['brass2',.49,.065,1,.45],['brass3',.51,.419,1.12,1.08],['cheers',.27,.53])},
  ram:{g:'battle',n:'Ram against a gate',gap:.41,max:2,vol:.58,vary:.036,play:arrangements(
    foley(['axe',.64,0,.59],['drum',.64,0,.82],['crack',.63,.061,.72],['mail2',.34,.22,.67]),
    foley(['wood',.51,0,.55],['drum2',.56,0,.8],['axe',.54,.04,.68],['rattle',.34,.24,.71]),
    foley(['drum',.63,0,.73],['hammer',.63,.012,.64],['crack',.5,.15,.65],['gravel',.29,.29,.8]))},
  rubble:{g:'battle',n:'Siege stone impact',gap:.44,max:2,vol:.5,vary:.087,play:arrangements(
    foley(['drum',.67],['rock',.7,.022,.67],['gravel',.52,.24,.87],['rock2',.33,.49]),
    foley(['drum2',.55,0,.8],['rock2',.66,.02,.75],['rock',.4,.24,.88],['gravel',.48,.48]),
    foley(['rock',.72,0,.68],['drum',.58,.01,.75],['rock2',.49,.14,.79],['gravel',.41,.31,.81]))},
  breach:{g:'battle',n:'Defences collapse',gap:1.5,max:1,pri:2,vol:.59,vary:.048,play:foley(['crack',.74,0,.58],['drum2',.55,.11,.71],['collapse',.72,.047],['rock',.55,.58,.7],['rock2',.42,1.81,.66])},
  boss:{g:'battle',n:'Monster enraged',gap:2,max:1,pri:2,vol:.45,vary:.05,play:foley(['bear',.64,0,.68],['howl',.41,.25,.68],['highDrum',.53,.38,.58])},
  victory:{g:'battle',n:'Victory fanfare',pri:3,gap:2,vol:.41,play:foley(['brass1',.63,0,1,.57],['brass2',.5,.4,1,.63],['brass3',.57,.93,1.122,1.79],['skin',.47,.33],['cheers',.39,.85])},
  defeat:{g:'battle',n:'Defeat',pri:3,gap:2,vol:.42,play:foley(['highDrum',.6,0,.72],['solo1',.49,0,1,1.61],['cello2',.54,1.12,1,2.11],['sheath',.39,.31,.73])},
  cheer:{g:'battle',n:'Crowd cheers',pri:2,gap:.48,max:2,vol:.37,vary:.047,play:foley(['cheers',.62],['crowdB',.28,.073,1.16,1.49])},
  roar:{g:'battle',n:'Crowd roars',pri:3,gap:2,vol:.48,play:foley(['crowdB',.63,0,.97],['cheers',.55,.14,1.04],['crowd',.31,.69,1.1])}
};

function connectSound(c,node,dest,pan){
  if(!pan||!c.createStereoPanner){node.connect(dest);return}
  const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));node.connect(p);p.connect(dest)
}

// Leave space for orders even when the same weapons strike in quick succession.
const COMBAT_FOLEY=new Set(['clash','hit','block','swipe','loose','bolt','arrowhit','gear','fall']);
function duckScore(now,until){
  const level=AUDIO.bus.score.gain;
  AUDIO.duckUntil=Math.max(AUDIO.duckUntil,until);
  level.cancelScheduledValues(now);level.setTargetAtTime(.61,now,.05);
  level.setTargetAtTime(1,AUDIO.duckUntil,.35)
}

/* ---------- playing them ---------- */
// is anything heard (the battle's hooks ask first, so a cue that needs reckoning costs nothing with sound off)
const sfxOn=()=>AUDIO.on&&!!AUDIO.ctx&&!AUDIO.muted&&AUDIO.vol.master>0&&AUDIO.vol.sfx>0;
// a cue, now (opts: vol, pan -1..1, pitch, delay s); false when it does not play (off, muted, unknown, held by its limit)
function sfx(name,o){
  if(!sfxOn())return false;const S=SFX[name];if(!S)return false;
  try{const c=AUDIO.ctx,now=c.currentTime,L=AUDIO.live;o=o||{};
    if(S.gap&&AUDIO.last[name]!=null&&now-AUDIO.last[name]<S.gap){AUDIO.stats.limited++;return false}
    for(let i=L.length-1;i>=0;i--)if(L[i].end<=now){voiceEnd(L[i]);L.splice(i,1)}
    if(S.max){let k=0;for(const v of L)if(v.name===name)k++;if(k>=S.max){AUDIO.stats.limited++;return false}}
    const pri=S.pri||0;
    if(L.length>=AUDIO.voices){// the cap: the oldest of the least important gives way, if less important than this one
      let k=-1;for(let i=0;i<L.length;i++)if(L[i].pri<pri&&(k<0||L[i].pri<L[k].pri||L[i].pri===L[k].pri&&L[i].t0<L[k].t0))k=i;
      if(k<0){AUDIO.stats.capped++;return false}voiceEnd(L[k],now);L.splice(k,1);AUDIO.stats.stolen++}
    const t=now+.01+(o.delay||0),out=c.createGain();
    let volume=(S.vol??1)*(o.vol??1);
    if(COMBAT_FOLEY.has(name)){
      let recent=0;
      for(const v of L)if(now-v.t0<.24&&COMBAT_FOLEY.has(v.name))recent++;
      volume*=(.94+.06*AUDIO.rng())/Math.sqrt(1+recent*.28)
    }
    out.gain.value=volume;
    if(o.distance>1){
      const filter=c.createBiquadFilter();filter.type='lowpass';
      filter.frequency.value=9000/(1+(o.distance-1)*1.6);
      out.connect(filter);connectSound(c,filter,AUDIO.bus.fx,o.pan)
    }else connectSound(c,out,AUDIO.bus.fx,o.pan)
    const r=AUDIO.rng,len=S.play({c,t,out,r,p:(o.pitch||1)*(S.vary?1+(r()*2-1)*S.vary:1)},o)||.5;
    if(pri>=2&&S.g!=='ui'&&name!=='cheer'){
      duckScore(now,t+Math.min(len,1.35))
    }
    L.push({name,pri,t0:now,end:t+len+.05,out});AUDIO.last[name]=now;AUDIO.stats.played++;return true
  }catch(e){AUDIO.stats.errors++;AUDIO.stats.err=name+': '+e.message;return false}}
// a voice over: let go (its sources have stopped), or (now given: stolen) faded out at once
function voiceEnd(v,now){try{if(now!=null){v.out.gain.cancelScheduledValues(now);v.out.gain.setTargetAtTime(0,now,.012)}else v.out.disconnect()}catch(e){}}
// where sfxAt listens from: AUDIO.ear, else the middle of the battle camera (camera.js), else nowhere (sfxAt plays it as sfx)
function audioEar(){if(AUDIO.ear)return AUDIO.ear();
  if(typeof B!=='undefined'&&B&&B.cam&&typeof BVW!=='undefined'){const c=B.cam,w=BVW/c.z;return{x:c.x+w/2,y:c.y+BVH/c.z/2,w,yaw:typeof World3D!=='undefined'&&World3D.turns()?World3D.V.yaw:0}}return null}
// a cue from a point of the field: panned toward its side of the view, quieter the farther it is from the middle (at the
// view's edge about three quarters as loud), and not played at all three half-views away
function sfxAt(name,x,y,o){if(!sfxOn()||!SFX[name])return false;
  try{const e=audioEar();if(!e)return sfx(name,o);const half=Math.max(1,e.w/2),dx=x-e.x,dy=y-e.y,
      a=e.yaw||0,side=dx*Math.cos(a)-dy*Math.sin(a),depth=dx*Math.sin(a)+dy*Math.cos(a),d=Math.hypot(side,depth*1.2)/half;if(!(d<=3))return false;
    return sfx(name,Object.assign({},o,{distance:d,pan:Math.max(-1,Math.min(1,side/half))*.75,vol:(o&&o.vol!=null?o.vol:1)/(1+d*d*.35)}))}catch(e){AUDIO.stats.errors++;AUDIO.stats.err=name+' at: '+e.message;return false}}
