'use strict';
// Recorded effects and music share a master limiter. The first gesture starts playback.
// the sounds' own dice: never Math.random, so a seeded battle draws the same numbers with sound or without
function mkRng(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const AUDIO={on:true,ctx:null,bus:null,rng:mkRng(0xA5B1),
  vol:{master:.8,music:.5,sfx:.8},muted:false,// (the settings' values, 0–1; ui.js PREFS keeps them: audioPrefs)
  fxBoost:2,// the effects bus over its setting (about +6 dB: the cues sit above the music; the limiter holds the peaks)
  voices:24,// at most this many effects at once: past it a new one takes the place of the oldest less important one, or is dropped
  live:[],last:{},stats:{played:0,limited:0,capped:0,stolen:0,errors:0,err:''},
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
    music.connect(master);fx.connect(master);master.connect(comp);comp.connect(clip);clip.connect(c.destination);
    AUDIO.ctx=c;AUDIO.bus={master,music,fx,comp,clip};AUDIO.primed=false;AUDIO.live=[];AUDIO.last={};audioPrefs();
    if(typeof musicWake==='function')musicWake();// (the mood already wanted starts now)
    return c}catch(e){AUDIO.ctx=null;AUDIO.bus=null;AUDIO.stats.errors++;AUDIO.stats.err='start: '+e.message;return null}}
// the context let go (tests; a fresh start)
function audioStop(){const c=AUDIO.ctx;if(typeof musicHalt==='function')musicHalt();AUDIO.ctx=null;AUDIO.bus=null;AUDIO.live=[];AUDIO.last={};
  try{if(c&&c.close&&c.state!=='closed')quiet(c.close())}catch(e){}}
// a key, click or touch: the context made, or woken (browsers start it suspended); the first also plays a silent sample (iOS)
function audioUnlock(){if(!AUDIO.on)return;const c=AUDIO.ctx||audioStart();if(!c)return;
  try{if(c.state==='suspended'&&!(typeof document!=='undefined'&&document.hidden)&&c.resume)quiet(c.resume());
    if(!AUDIO.primed){AUDIO.primed=true;const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}}catch(e){}}
if(typeof window!=='undefined'){
  for(const ev of ['pointerdown','keydown','touchend'])window.addEventListener(ev,audioUnlock,{capture:true,passive:true});
  // a hidden tab is silent, and costs nothing: the context sleeps until the tab comes back
  document.addEventListener('visibilitychange',()=>{const c=AUDIO.ctx;if(!c)return;
    try{if(document.hidden){if(c.state==='running'&&c.suspend)quiet(c.suspend())}else if(AUDIO.on&&c.state==='suspended'&&c.resume)quiet(c.resume())}catch(e){}})}
// the buses follow the settings (AUDIO.vol, AUDIO.muted); AUDIO.level: the gains set, for a look
function audioVolumes(){const b=AUDIO.bus,c=AUDIO.ctx,L={master:AUDIO.muted?0:volGain(AUDIO.vol.master),music:volGain(AUDIO.vol.music),sfx:volGain(AUDIO.vol.sfx)*AUDIO.fxBoost};AUDIO.level=L;if(!b)return;
  const t=c.currentTime,set=(g,v)=>{try{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.03)}catch(e){g.gain.value=v}};
  set(b.master,L.master);set(b.music,L.music);set(b.fx,L.sfx)}
// the settings read (ui.js PREFS; the sound gallery has none and sets AUDIO.vol itself) and put on the buses
function audioPrefs(){if(typeof PREFS!=='undefined'&&PREFS.mute){AUDIO.muted=!!PREFS.mute.v;AUDIO.vol.master=PREFS.volmaster.v;AUDIO.vol.music=PREFS.volmusic.v;AUDIO.vol.sfx=PREFS.volsfx.v}audioVolumes()}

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
    src.buffer=buf;src.playbackRate.value=rate;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(amp,start+(offset ? .012 : .002));
    gain.gain.setValueAtTime(amp,end-Math.min(.18,dur*.32));
    gain.gain.linearRampToValueAtTime(0,end);
    src.connect(gain);gain.connect(V.out);src.start(start,offset);src.stop(end+.005);
    return at+dur
  }
}

// Each layer is [take or alternative takes, gain, delay, rate, length, offset].
function foley(...layers){
  const last=[];
  return V=>{
    let end=0;
    for(let i=0;i<layers.length;i++){
      const [key,...settings]=layers[i];let take=key;
      if(Array.isArray(key)){
        const k=last[i]==null?Math.floor(V.r()*key.length):(last[i]+1+Math.floor(V.r()*(key.length-1)))%key.length;
        last[i]=k;take=key[k]
      }
      end=Math.max(end,SampleBank.play(V,take,...settings))
    }
    return end
  }
}
const SFX={
  click:{g:'ui',n:'Wooden toggle',pri:2,gap:.03,vol:.19,vary:.025,play:foley(['wood2',.8,0,1.55,.083])},
  confirm:{g:'ui',n:'Latch fastened',pri:2,gap:.05,vol:.26,play:foley(['lock',.54],['close',.68,.035,1.16])},
  back:{g:'ui',n:'Leather flap',pri:2,gap:.05,vol:.21,play:foley(['leather',.7,0,1.24,.23],['wood',.55,.09,1.2])},
  refused:{g:'ui',n:'Locked',pri:2,gap:.15,vol:.35,play:foley(['close',.74,0,.7],['lock',.6,.1,.65])},
  coin:{g:'ui',n:'Coin dropped',pri:2,gap:.06,vol:.34,vary:.055,play:foley(['coin'])},
  levelup:{g:'ui',n:'Promotion',pri:3,gap:.5,vol:.54,play:foley(['harp1',.7],['harp5',.61,.11],['harp1',.48,.26,2],['fiddle2',.44,.2,1,1.65])},
  notify:{g:'ui',n:'Small bell',pri:2,gap:.3,vol:.25,play:foley(['bell',.74,0,1.5])},
  distantbattle:{g:'world',n:'Distant battle cries',gap:1.5,max:2,pri:1,vol:.36,vary:.045,play:foley(['crowd',.55,0,.82],['sword2',.27,.33,.79],['horn',.26,.69,.96,1.6])},
  encounter:{g:'world',n:'Blade drawn',pri:3,gap:1,vol:.6,play:foley(['draw',.74],['drum',.6,.21,.9])},
  town:{g:'world',n:'Gate and bells',pri:3,gap:2,vol:.49,play:foley(['lock',.53],['close',.6,.16,.71],['bell',.65,.48,.52],['bell',.54,1.29,.39])},
  day:{g:'world',n:'Dawn chime',pri:1,gap:2,vol:.34,play:foley(['harp5',.63],['bell',.48,.12,.67])},
  boots:{g:'world',n:'Leather boots',gap:.26,max:2,vol:.32,vary:.07,play:foley([['step','step2','step3'],.79],['leaves',.28,.013,1.03,.21])},
  trot:{g:'world',n:'Hooves and tack',gap:.72,max:1,vol:.35,vary:.045,play:foley(['horse',.92,0,1,.7],['strap',.25,.18])},
  wade:{g:'world',n:'Splashing through a ford',gap:.29,max:2,vol:.29,vary:.08,play:foley([['splash','splash2'],.91],['step2',.32])},
  lark:{g:'world',n:'Birdsong',gap:7,max:1,vol:.22,vary:.035,play:foley([['bird','birdB'],.72])},
  crickets:{g:'world',n:'Night insects',gap:5,max:1,vol:.14,vary:.035,play:foley(['cricket',.68])},
  shower:{g:'world',n:'Passing shower',gap:2,max:2,vol:.28,vary:.04,play:foley(['rain',.59])},
  rustle:{g:'world',n:'Game in the brush',gap:.55,max:1,vol:.39,vary:.07,play:foley(['leaves',.86,0,.72],['leaves',.69,.31,.9],['step3',.32,.45])},
  march:{g:'unit',n:'Infantry steps off',gap:.75,max:1,pri:1,vol:.46,vary:.04,play:foley(['step',.74],['step3',.59,.09],['leather',.37,.13],['step2',.74,.39],['step',.55,.47,.92])},
  gear:{g:'unit',n:'Armour falls',gap:.48,max:2,vol:.4,vary:.07,play:foley(['hit',.52,0,.7],['rattle',.59,.046,.59],['keys',.4,.2,.71])},
  growl:{g:'unit',n:'Beast warning',gap:1.3,max:1,vol:.56,vary:.09,play:foley(['growl',.83,0,.64],['snarl',.67,.29,.81])},
  horn:{g:'battle',n:'Battle horn',pri:3,gap:2,vol:.54,play:foley(['horn',.48,0,1,2.46],['drum',.52,.06])},
  charge:{g:'battle',n:'Charge signal',pri:3,gap:1.5,vol:.43,play:foley(['brass1',.72,0,1,.43],['brass2',.76,.34,1,1.36],['crowd',.45,.38,.91,1.65])},
  clash:{g:'battle',n:'Blade on blade',gap:.06,max:4,vol:.43,vary:.05,play:foley([['sword','sword2','sword3'],.91])},
  hit:{g:'battle',n:'Body impact',gap:.06,max:3,vol:.43,vary:.1,play:foley([['hit2','hit3'],.81,0,.83],['hit',.32,.007,.93,.27])},
  block:{g:'battle',n:'Shield block',gap:.08,max:3,vol:.42,vary:.065,play:foley([['block','block2'],.79],['wood',.56,.013,.8])},
  swipe:{g:'battle',n:'Weapon swing',gap:.16,max:2,vol:.25,vary:.09,play:foley([['swing','swing2','swing3'],.89])},
  loose:{g:'battle',n:'Bowstring release',gap:.08,max:3,vol:.42,vary:.05,play:foley([['loose','loose2'],.9],['fly',.27,.077,1.28])},
  bolt:{g:'battle',n:'Crossbow release',gap:.1,max:2,vol:.42,vary:.055,play:foley(['bolt',.92],['lock',.29,.016,.78])},
  arrowhit:{g:'battle',n:'Arrow strikes',gap:.06,max:3,vol:.35,vary:.08,play:foley([['wood','wood2'],.79],['crack',.34,.01,1.19])},
  cast:{g:'battle',n:'Spell released',gap:.33,max:2,vol:.49,vary:.06,play:foley(['fly',.59,0,.63],['harp5',.55,.12,1.5],['bell',.46,.22,1.33])},
  arcane:{g:'battle',n:'Magic impact',gap:.18,max:2,vol:.52,vary:.07,play:foley(['drum2',.72],['rock',.58,0,1.43],['bell',.56,.03,.84])},
  slam:{g:'battle',n:'Heavy blow',gap:.27,max:2,vol:.6,vary:.08,play:foley(['hit',.56,0,.69],['block2',.66,.024,.77],['drum',.51])},
  brace:{g:'battle',n:'Spears brace',gap:.4,max:2,vol:.47,vary:.08,play:foley(['wood',.76],['block2',.6,.07],['wood2',.59,.17,.86])},
  gallop:{g:'battle',n:'Cavalry gallop',gap:.49,max:3,vol:.49,vary:.045,play:foley(['horse',.82,0,1.27],['horse',.43,.14,1.17],['keys',.25,.37,.7])},
  rout:{g:'battle',n:'Unit breaks',pri:2,gap:1,vol:.49,play:foley([['yell','yell2'],.59,0,.81],['brass1',.6,.2,.74,1.42],['crowd',.4,.15,.87,1.67])},
  rally:{g:'battle',n:'Rally',pri:2,gap:1,vol:.57,play:foley(['brass2',.66,0,1,.52],['brass3',.63,.42,1.12,1.07],['cheers',.33,.5])},
  ram:{g:'battle',n:'Ram against a gate',gap:.41,max:2,vol:.63,vary:.042,play:foley(['wood',.76,0,.56],['drum',.69,0,.83],['crack',.57,.067,.65])},
  rubble:{g:'battle',n:'Siege stone impact',gap:.36,max:2,vol:.58,vary:.09,play:foley(['drum',.73],['rock',.65,.014,.76],['rock2',.51,.23,.69])},
  breach:{g:'battle',n:'Defences collapse',gap:1.1,max:1,pri:2,vol:.68,play:foley(['crack',.67,0,.49],['drum2',.71,.13,.67],['rock',.77,.14,.48],['rock2',.57,.61,.69],['rock',.41,1.18,.67])},
  victory:{g:'battle',n:'Victory fanfare',pri:3,gap:2,vol:.57,play:foley(['brass1',.76,0,1,.54],['brass2',.73,.4,1,.52],['brass3',.67,.8,1.122,1.95],['drum2',.5,.81])},
  defeat:{g:'battle',n:'Defeat',pri:3,gap:2,vol:.57,play:foley(['drum2',.64],['cello2',.65,0,1,1.2],['cello1',.71,.94,1.122,2.45])},
  cheer:{g:'battle',n:'Crowd cheers',pri:2,gap:.35,max:2,vol:.47,vary:.05,play:foley(['cheers',.73])},
  roar:{g:'battle',n:'Crowd roars',pri:3,gap:2,vol:.62,play:foley(['crowd',.64,0,.98],['cheers',.58,.18,.92])}
};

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
    const t=now+.01+(o.delay||0),out=c.createGain();out.gain.value=(S.vol==null?1:S.vol)*(o.vol==null?1:o.vol);
    if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));out.connect(p);p.connect(AUDIO.bus.fx)}else out.connect(AUDIO.bus.fx);
    const r=AUDIO.rng,len=S.play({c,t,out,r,p:(o.pitch||1)*(S.vary?1+(r()*2-1)*S.vary:1)},o)||.5;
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
    return sfx(name,Object.assign({},o,{pan:Math.max(-1,Math.min(1,side/half))*.75,vol:(o&&o.vol!=null?o.vol:1)/(1+d*d*.35)}))}catch(e){AUDIO.stats.errors++;AUDIO.stats.err=name+' at: '+e.message;return false}}
