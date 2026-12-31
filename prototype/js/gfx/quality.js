'use strict';
/* ---------- graphics quality applied (data/quality.js QUALITY; Settings → Graphics: PREFS gfx, ui.js) ----------
   Graphics quality is a preset: apply() writes the preset's settings (QUALITY.presets: each applies itself, at once, no reload), as
   the quality is chosen and as the game loads; Custom writes none. preset(v) the preset a quality means here (Auto: the phone test,
   the weak phone remembered: pick; Custom: none). detail() puts Effects detail's level in force (PREFS detail): Quality.level
   ('low', 'medium', 'high'), Quality.now its numbers; watch(now) Auto's first frames on a phone (main.js paintIdle); note() the line Settings shows under the choice */
const Quality={
  base:null,level:'high',now:null,testAuto:false,W:null,
  phone(){try{return typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<QUALITY.auto.short}catch(e){return false}},
  weak(){try{return localStorage.getItem('ashmark.gfxweak')==='1'}catch(e){return false}},
  setWeak(on){try{if(on)localStorage.setItem('ashmark.gfxweak','1');else localStorage.removeItem('ashmark.gfxweak')}catch(e){}},
  pick(v){if(QUALITY.levels[v])return v;const A=QUALITY.auto;if(!this.testAuto&&typeof location!=='undefined'&&/[?&]test=/.test(location.search))return A.desk;return this.phone()?(this.weak()?A.weak:A.phone):A.desk},
  preset(v=prefGet('gfx')){return v==='custom'?null:this.pick(v)},
  apply(){const p=this.preset();if(p)for(const k in QUALITY.presets[p])if(prefGet(k)!==QUALITY.presets[p][k])prefSet(k,QUALITY.presets[p][k]);this.detail();this.W=null;return p},
  detail(){const B=this.base||(this.base={fine:WORLD_VIEW.fine,fxCap:FXP_CAP,vfx:VFX.max,ambient:AMBIENT.density,mist:[MIST.res,WFOG.mistEvery],mini:[MINIMAP.world,MINIMAP.refresh]});
    const lv=prefGet('detail'),Q=QUALITY.levels[lv],o=(k,d)=>Q[k]===undefined?d:Q[k];
    this.level=lv;this.now={fine:o('fine',B.fine),grass:o('grass',1),fxCap:o('fxCap',B.fxCap)};
    VFX.max=o('vfx',B.vfx);AMBIENT.density=o('ambient',B.ambient);[MIST.res,WFOG.mistEvery]=o('mist',B.mist);[MINIMAP.world,MINIMAP.refresh]=o('mini',B.mini);
    RENDER.fine=this.now.fine;renderCaps();return lv},
  // (Auto on a phone: the work of its first frames on the map (from the frame's start to its spare time), once play has gone on
  //  after ms; their median over slow ms: the weak phone's level, remembered for the next game)
  watch(now){const A=QUALITY.auto;if(prefGet('gfx')!=='auto'||this.level!==A.phone||this.weak())return;
    const W=this.W||(this.W={t0:now,f:[]});if(now-W.t0<A.after||W.done)return;W.f.push(performance.now()-now);if(W.f.length<A.frames)return;
    W.done=true;const m=W.f.slice().sort((a,b)=>a-b)[W.f.length>>1];W.median=m;if(m>A.slow){this.setWeak(true);this.apply();if(typeof toast==='function')toast('Graphics set to '+QUALITY.names[this.level]+' for this device (Settings → Graphics).')}},
  note(){const v=prefGet('gfx'),n=QUALITY.names;return 'A preset: it sets the eight settings below. '+(v==='auto'?'Auto picks one for this device: '+n[this.preset()]+' here. ':v==='custom'?'Custom: the eight are as you set them. ':'')+'Change any of the eight and this reads Custom.'}};
Quality.apply();
