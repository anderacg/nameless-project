'use strict';
/* ---------- fire (the owner, 2026-11-01: "can you change a fire effect to be more realistic?"): one look for every flame: a camp's
   and a site's fire (structures.js drawFire), a marching man's torch (marchgear.js torchSprite), a fire arrow in flight and a
   spell's blaze (vfx.js vfxAir) and the light they cast in the dark (render.js drawWorld: fireLights). A flame is the engine's
   (pieces.js PX.fireFlame: a white-yellow heart, orange, deep red tips, its tongues licking unevenly), each frame by kind and
   lean drawn once and kept (FIRE_PICS); which frame shows is layered noise of the clock and the fire's id (fireFrameAt), so two
   fires never keep step and none blinks on a beat. Round a camp fire embers rise and fade and thin smoke drifts up; a light
   pulses unevenly, warm, with a pool of it on the ground beneath; a fire arrow streams its flame behind it, a short trail of
   smoke after, and throws sparks where it strikes. A camp's fire at the world lab's scale (engine/worldlab.js: a sprite's px a fine
   px): its flame made the scene's times finer (render.js sceneRes, 2) at its own size, its smoke and embers in fine px. Drawing only: never Math.random nor the story's streams (a hash of the
   clock and the id), and nothing off the screen. FLAMES.on false: every fire drawn as it was (PX.flame, the torch's two frames,
   the round glow with its own small flame).
   Redrawn (the owner, 2026-12-20: "redesign the fire effect to be more realistic"): the flame a body of rising noise, its tongues
   whipped by a wave that climbs them, their tips breaking up and bits of them parting and rising, twelve frames a loop that joins
   (pieces.js PX.fireFlame); a camp's flame leaned by the wind (FLAMES.wind); a bed of coals glowing under it; its smoke dark as it
   leaves the flame and paler and wider as it climbs, carried off by the wind; its embers rising faster as they go, drifting on the
   wind and winking out. In the 3D view the same flame stands on a card (fire3d.js FlameCards3D) ---------- */
/* FLAMES, the one table. on: this look (false: the old); frames: a flame's frames; fps: their pace; wander: how far (frames) the
   noise pushes a fire off its pace; ramp: its colours, hottest first; size: a flame's [w, h] px by kind (a torch's in a
   marcher's own pixels, drawn at the map's half scale); lean: px a carried torch's tips trail; embers: a camp fire's rising at
   once, rise: px they climb, emberLife: s each; smoke: its puffs, up: px they climb, smokeLife: s each, drift: px east they go;
   glow: a light's colour at its heart and rim, pulse (the share of its reach that wavers), pool (its light on the ground beneath:
   the share, flattened to flat), steps (its rings of strength, each edge on a game pixel); light: a camp fire's reach (px);
   trail: a fire arrow's puffs of smoke; sparks: thrown where it strikes; cull: px past the screen's edge a fire still shows;
   lights: the most lights a frame; camp: when a camp's fire burns (campFireLit): lit, the parts of its day (CampFolk.part:
   ENCAMP.day.parts) it burns in; stagger: how far (a share of the day) each camp's hours are pushed by its seed, either way; wisp:
   the smoke of a banked fire, a share of a lit one's; wind: a camp's flame leans up to lean px with the wind, from its strength from
   up (Wind.now); smokeCols: its smoke's shades as it climbs, darkest first; coals: the glow of its bed (reach px, strength) */
const FLAMES={on:true,frames:12,fps:12,wander:2.5,ramp:['#fff8d8','#ffe27a','#ffb444','#f27a2c','#cc4026','#7e2420'],
  size:{camp:[7,9],torch:[3,5],arrow:[3,4],blaze:[9,12]},lean:2,embers:4,rise:15,emberLife:1.3,smoke:4,up:17,smokeLife:2.6,drift:5,
  glow:{heart:[255,204,116],rim:[255,124,44],pulse:.14,pool:.7,flat:.4,steps:8},light:24,trail:4,sparks:5,cull:24,lights:96,
  camp:{lit:['meal','fire','night'],stagger:.008,wisp:.55},wind:{lean:2,from:.3},smokeCols:['#3f3a37','#5e5854','#86817c'],coals:{r:4,a:.4}};
// (the wind where the fire burns, -1..1, west to east: Wind.now, read once a frame; none, still air)
const fireWind=()=>{const N=typeof Wind!=='undefined'&&Wind.now;return N&&N.s?N.s*N.d:0};
// (a camp's flame's lean by the wind: none in light air)
const fireLean=()=>{const w=fireWind(),W=FLAMES.wind,s=(Math.abs(w)-W.from)/(1-W.from);return s>0?Math.sign(w)*Math.round(Math.min(1,s)*W.lean):0};
// (layered value noise of time and an id, 0..1: three rates over each other, so it never repeats on a beat)
const fireN1=(x,id)=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return PX.hash(i,id,71)*(1-s)+PX.hash(i+1,id,71)*s};
const fireNoise=(t,id)=>.5*fireN1(t*1.7,id)+.3*fireN1(t*4.3+11,id)+.2*fireN1(t*9.1+29,id);
// (the frame a fire of id shows at t s: its pace pushed on and held back by the noise; its start by its id)
const fireFrameAt=(t,id)=>{const n=FLAMES.frames;return((Math.floor(t*FLAMES.fps+FLAMES.wander*4*fireNoise(t*.5,id)+PX.hash(id|0,5,73)*n)%n)+n)%n};
const fireTime=()=>performance.now()/1000;
// a flame's picture by kind, frame and lean, r times finer than its size (r px a game px: none, 1), drawn once and kept: {img, ax, ay}
const FIRE_PICS=new Map(),FIRE_SEED={camp:197,torch:23,arrow:134,blaze:281};
function fireFlame(kind,f,lean,r=1){lean=lean|0;const key=kind+f+','+lean+','+r;let s=FIRE_PICS.get(key);if(s)return s;const [w,h]=FLAMES.size[kind];
  s=PX.fireFlame({w:w*r,h:h*r,n:FLAMES.frames,f,lean:lean*r,seed:FIRE_SEED[kind],ramp:FLAMES.ramp});FIRE_PICS.set(key,s);return s}
// (a camp fire's flame still, for a page's banner: the new look's first frame, or the old PX.flame's)
const campFlame=()=>FLAMES.on?fireFlame('camp',0,0):spr.flm0||(spr.flm0=PX.flame(0));
// a camp's or a site's fire, its foot at (x, y) in ctx's pixels (structures.js drawFire), game px: its bed of coals glowing, thin
// smoke behind, its flame (leaned by the wind), embers rising over it, and its light queued (LIGHTQ, with its pool on the ground);
// at the scene's finer scale (r) its flame r times finer at its own size, its smoke and embers in fine px
function fireCamp(x,y,seed){x=Math.round(x);y=Math.round(y);const m=FLAMES.cull;if(x<-m||y<-m||x>VW+m||y>VH+m)return;
  const t=fireTime(),id=seed|0,r=sceneRes(),s=fireFlame('camp',fireFrameAt(t,id),fireLean(),r),ay=s.ay/r;fireCoals(x,y,t,id);fireSmoke(x,y-ay+3,t,id,r);
  ctx.drawImage(s.img,x-s.ax/r,y-ay,s.img.width/r,s.img.height/r);fireEmbers(x,y-3,t,id,r);
  if(LIGHTQ.length<FLAMES.lights)LIGHTQ.push({x,y:y-4,r:FLAMES.light,id,g:3})}
// (a camp's fire lit at f of the day (the owner, 2026-12-13: "camp fire should mostly on in night, in days only when there some
//  cooking"): through the evening and the night, and by day at a meal, when its cook is at the pot (CampFolk.part); its hours pushed
//  by its seed (FLAMES.camp.stagger), so the camps' fires do not all go out at once)
const campFireLit=(seed,f=Clock.frac)=>{const C=FLAMES.camp;return C.lit.includes(CampFolk.part(((f+(PX.hash(seed|0,7,79)-.5)*2*C.stagger)%1+1)%1))};
// a banked fire by day, its foot at (x, y): no flame and no light, a thin wisp of smoke, a coal or two glowing in its ashes
function fireBanked(x,y,seed){x=Math.round(x);y=Math.round(y);const m=FLAMES.cull;if(x<-m||y<-m||x>VW+m||y>VH+m)return;
  const t=fireTime(),id=seed|0,r=sceneRes(),R=FLAMES.ramp,a=ctx.globalAlpha;ctx.globalAlpha=a*FLAMES.camp.wisp;fireSmoke(x,y-1,t,id,r);ctx.globalAlpha=a;
  for(let k=0;k<2;k++){ctx.fillStyle=R[fireNoise(t*.8,id+k)>.5?4:5];ctx.fillRect(x+(2*k-1)/r,y-1/r,1/r,1/r)}}
// a torch's flame alone, its foot at (x, y), at the map's own scale (a party's torch when its men are not drawn: parties.js)
function fireTorchAt(x,y,id){const s=fireFlame('torch',fireFrameAt(fireTime(),id|0),0);ctx.drawImage(s.img,Math.round(x)-s.ax,Math.round(y)-s.ay)}
// (a fire's bed of coals: a flattened glow at its foot, breathing on the noise of its id)
function fireCoals(x,y,t,id){const C=FLAMES.coals,g=fireGlow(C.r,true);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=C.a*(.6+.6*fireNoise(t*1.1,id+5));
  ctx.drawImage(g,x-C.r,y-(g.height>>1)-1);ctx.restore()}
// (smoke over a fire: FLAMES.smoke puffs (r times as many at r px a game px) on their own loops, dark as they leave the flame and
// paler as they climb (FLAMES.smokeCols), a pixel growing to a rounded puff of three (four fine px), carried off the way the wind
// blows (still air: a little east) and rising less in a strong one, curling, fading, each on the fine px grid)
function fireSmoke(x,y,t,id,r=1){const a=ctx.globalAlpha,n=FLAMES.smoke*r,f=v=>Math.round(v*r)/r,C=FLAMES.smokeCols,w=fireWind(),wd=w||.3;
  for(let k=0;k<n;k++){const q=(t/FLAMES.smokeLife+k/n+PX.hash(id,k,74))%1,d=(r>1?q<.2?1:q<.45?2:q<.75?3:4:q<.35?1:q<.75?2:3)/r,e=1/r;
    ctx.fillStyle=C[Math.min(C.length-1,Math.floor(q*C.length))];ctx.globalAlpha=a*.38*(1-q)*Math.min(1,q*5);
    const cx=f(x+Math.pow(q,1.3)*FLAMES.drift*wd+Math.sin(t*1.3+k*2.1+id)*1.2*q-d/2),cy=f(y-q*FLAMES.up*(1-.3*Math.abs(w))-d/2);
    if(d>2*e){ctx.fillRect(cx,cy+e,d,d-2*e);ctx.fillRect(cx+e,cy,d-2*e,d)}else ctx.fillRect(cx,cy,d,d)}
  ctx.globalAlpha=a}
// (embers: each on its own loop, some loops none; rising faster as they go, drifting on the wind, now and then winking out; yellow
// as they leave the fire, red as they die; a fine px each, r times as many)
function fireEmbers(x,y,t,id,r=1){const R=FLAMES.ramp,f=v=>Math.round(v*r)/r,w=fireWind();
  for(let k=0;k<FLAMES.embers*r;k++){const c=t/FLAMES.emberLife+PX.hash(id,k,75),n=Math.floor(c),q=c-n;if(q>.92||PX.hash(n,k,id+76)<.3||PX.hash(Math.floor(t*14),k,id+78)<.18)continue;
    ctx.fillStyle=R[Math.min(R.length-2,1+Math.floor(q*4))];ctx.fillRect(f(x+(PX.hash(n,k,id+77)-.5)*5+Math.sin(q*7+k)*1.4*q+w*q*q*8),f(y-(q*.55+q*q*.45)*FLAMES.rise),1/r,1/r)}}
// an ember's colour by its life left (a: 1 new, 0 gone): vfx.js's fire embers, marked so (fireMark: the vfx itself unchanged, so
// the battle's own state holds whether fire burns or not)
const FIRE_EMBERS=new WeakSet(),fireMark=p=>{if(p)FIRE_EMBERS.add(p);return p};
const fireAge=a=>FLAMES.ramp[Math.min(FLAMES.ramp.length-1,1+Math.floor((1-a)*(FLAMES.ramp.length-1)))];
/* the lights (render.js drawWorld, over the night's dark): each a glow, its reach and strength wavering on the noise of its id, with a
   flattened pool on the ground under it (g: px from the light down to the ground); light only, each fire draws its own flame.
   A steady light gives its own noise (k) and pulse (p), and its strength (s: 1 a fire's); a lit building its windows (w:
   nightlights.js nightWindows). a: the darkness. Under the light map (nightlights.js NightMap) only the halo: its reach haloR and
   strength halo of it (NIGHT_SKY.map), the pool its */
function fireLights(cam,a){const t=fireTime(),G=FLAMES.glow,M=NightMap.on()?NIGHT_SKY.map:null,hr=M?M.haloR:1,ha=M?M.halo:1;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const L of LIGHTQ){const id=L.id??L.x,k=L.k??fireNoise(t*1.4,id),r=Math.max(2,Math.round(L.r*hr*(1+(L.p??G.pulse)*(2*k-1))));
    if(L.w&&inSight(L.x+cam.x,L.y+cam.y))nightWindows(L,a);
    if(L.x+r<0||L.y-r>VH+1||L.x-r>VW+1||L.y+r+(L.g||0)<0||!inSight(L.x+cam.x,L.y+cam.y))continue;
    const al=(.12+.28*a)*(.8+.5*k)*(L.s??1)*ha,s=fireGlow(r,false);ctx.globalAlpha=Math.min(1,al);ctx.drawImage(s,L.x-r,L.y-r);
    if(L.g!=null&&!M){const p=fireGlow(r,true);ctx.globalAlpha=Math.min(1,al*G.pool);ctx.drawImage(p,L.x-r,L.y+L.g-(p.height>>1))}}
  ctx.restore()}
// (a light's picture by reach, drawn once and kept: round, or flattened for its pool; in G.steps crisp rings of strength, its
// heart yellower than its rim)
const FIRE_GLOWS=new Map();
function fireGlow(r,pool){const key=(pool?'p':'g')+r;let c=FIRE_GLOWS.get(key);if(c)return c;const G=FLAMES.glow,w=2*r+1,h=pool?Math.max(3,Math.round(w*G.flat)|1):w,cy=h>>1;
  c=mkc(w,h,g=>{const im=g.createImageData(w,h),d=im.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=Math.max(0,1-Math.hypot((x-r)/r,(y-cy)/(cy||1))),v=Math.floor(q*G.steps);if(!v)continue;
      const i=4*(y*w+x),u=v/G.steps;for(let j=0;j<3;j++)d[i+j]=Math.round(G.rim[j]+(G.heart[j]-G.rim[j])*u);d[i+3]=Math.round(255*Math.pow(u,1.5))}
    g.putImageData(im,0,0)});
  FIRE_GLOWS.set(key,c);return c}
/* fire arrows in flight (vfx.js vfxAir, over the fighters): at each one's head a flame streaming back from the way it flies, a
   little light round it, and a short trail of smoke behind; drawn where render.js drawBattle draws the arrow (an arc's at its
   height, a bolt's flat) */
const FIRE_IDS=new WeakMap();let FIRE_N=0;
const fireId=a=>{let i=FIRE_IDS.get(a);if(i==null)FIRE_IDS.set(a,i=++FIRE_N);return i};
function fireArrows(){if(!FLAMES.on||!B||!B.arrows||!B.arrows.length)return;const t=fireTime(),T=ctx.getTransform(),k=B.world?WORLD_BATTLE.sprite:1,cw=ctx.canvas.width,ch=ctx.canvas.height;
  for(const a of B.arrows){if(!a.src||!a.src.fireArrow||!(a.life>0))continue;
    const z=a.arc?Math.max(0,a.z):0,vx=a.vx,vy=a.arc?a.vy-a.vz:a.vy,ang=a.arc?Math.atan2(vy,vx):a.a,hx=Math.round(a.x)+Math.cos(ang)*4*k,hy=Math.round(a.y-arrowUp(a)-fieldLift(a.x,a.y))+Math.sin(ang)*4*k;
    const sx=T.a*hx+T.c*hy+T.e,sy=T.b*hx+T.d*hy+T.f;if(sx<-40||sy<-40||sx>cw+40||sy>ch+40)continue;
    const id=fireId(a),sp=Math.hypot(vx,vy)||1,ux=vx/sp,uy=vy/sp;ctx.save();ctx.fillStyle='#4e4a48';
    for(let i=0;i<FLAMES.trail;i++){const d=(3+i*3)*k,j=(PX.hash(Math.floor(t*20)+i,id,78)-.5)*2*k,s=(i>1?2:1)*k;ctx.globalAlpha=.42*(1-i/FLAMES.trail);
      ctx.fillRect(Math.round(hx-ux*d-uy*j),Math.round(hy-uy*d+ux*j-i*k),s,s)}
    const f=fireFlame('arrow',fireFrameAt(t,id),Math.max(-3,Math.min(3,Math.round(-ux*3)))),gl=fireGlow(4,false);
    ctx.translate(Math.round(hx),Math.round(hy));ctx.scale(k,k);ctx.globalAlpha=1;ctx.drawImage(f.img,-f.ax,-f.ay+2);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45;ctx.drawImage(gl,-4,-5);ctx.restore()}}
// (where a fire arrow strikes, or lands: FLAMES.sparks sparks thrown up and out and a flash, drawn only (vfx.js fxp: off the
// battle's own effects, aged by the real clock), by a count of their own, never Math.random)
let FIRE_SPARK=0;
function fireSparks(x,y,n){if(!FLAMES.on||!B)return;n=n??FLAMES.sparks;
  for(let i=0;i<n;i++){const h=++FIRE_SPARK,b=-Math.PI/2+(PX.hash(h,1,79)-.5)*2.6,v=40+PX.hash(h,2,79)*80;fxp({k:'spark',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:.2+PX.hash(h,3,79)*.25,col:FLAMES.ramp[1+i%3]})}
  fxp({k:'flash',x,y,r:6,life:.12,col:'255,180,68'})}
// (a spell's explosion leaves a blaze a moment where it burst (vfx.js vfxExplode), dying down: drawn only, as the sparks)
const fireBlazeAt=(x,y)=>fxp({k:'blaze',x,y,life:.7});
function fireBlazes(){if(!FLAMES.on||!B||FXP.b!==B)return;for(const p of FXP)if(p.k==='blaze')fireBlaze(p,1-p.age/p.life)}
// (one blaze, p, a its life left)
function fireBlaze(p,a){const k=worldEffectScale(),f=fireFlame('blaze',fireFrameAt(fireTime(),fireId(p)),0);ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,a*2.5));ctx.translate(Math.round(p.x),Math.round(p.y-fieldLift(p.x,p.y)));ctx.scale(k,k);
  ctx.drawImage(f.img,-f.ax,-f.ay+3);ctx.restore()}
/* the dragon's breath (the owner, 2026-11-30: "Now enhance effects to be more cool looking"): a jet of fire from its jaws to its mark
   (battle/attacks.js Actor#breathe, on the ground or from the wing), drawn only, by the real clock, never Math.random (a hash of
   its count). puffs of fire leave its jaws through emit s, each flying travel s to its mark, growing from r[0] to r[1] px and
   wavering up to wob px across the way: a crisp ball of pixels in the flame's colours (firePuff), white-hot at heart while young,
   cooling a step at each heat of the way (orange, then red), a faint glow under it (glow, added); then splashing out over the
   ground where it lands, splash px its own way (flat), orange then red, shrinking over linger s; a flash flash px at its jaws while it breathes; where it lands blazes (fireBlaze) spread px about the
   mark burning blazeLife s, sparks, a scorch on the ground (scorch: r px, life s, fading over its last fade s, embers glowing in it
   the first glow s) and, once each blaze dies down, smoke puffs rising rise px over smokeLife s; its sparks (B.parts, the
   battle's own) drawn as embers, white-hot to red as they die. Lite graphics (fxLite): half the puffs, no blazes. FLAMES.on
   false: as before */
const BREATH={puffs:18,emit:.3,travel:.22,linger:.2,splash:18,r:[2,7],wob:4,glow:.22,heat:[.2,.5,.8],flash:9,blazes:4,blazeLife:[1,1.7],spread:14,
  scorch:{r:12,life:6,fade:2.5,glow:2},smoke:2,smokeLife:1.8,rise:20};
const BREATHS=[],BREATH_EMBERS=new WeakSet();let BREATH_N=0;
const breathList=()=>{if(BREATHS.b!==B){BREATHS.length=0;BREATHS.b=B}return BREATHS};
const breathH=(j,i,s)=>PX.hash(j.id,i,s);
// a breath from (x0, y0) to (x1, y1) on the ground; a: the way it faces its mark; parts: its sparks in B.parts, drawn as embers
function breathFire(x0,y0,x1,y1,a,parts){if(!FLAMES.on||!B)return;for(const p of parts||[])BREATH_EMBERS.add(p);breathList().push({x0,y0,x1,y1,a,id:++BREATH_N,t0:fireTime(),land:null})}
// (it lands: its blazes about the mark, its sparks)
function breathLand(j){const S=BREATH,k=worldEffectScale(),n=fxLite()?0:S.blazes,ca=Math.cos(j.a),sa=Math.sin(j.a);j.land=[];
  for(let i=0;i<n;i++){const al=(breathH(j,i,81)-.25)*S.spread*k,pe=(breathH(j,i,82)-.5)*S.spread*k,x=j.x1+ca*al-sa*pe,y=j.y1+2+(sa*al+ca*pe)*.5,life=S.blazeLife[0]+breathH(j,i,83)*(S.blazeLife[1]-S.blazeLife[0]);
    fxp({k:'blaze',x,y,life});j.land.push({x,y,life})}
  fireSparks(j.x1,j.y1+2,8)}
// the ground layer (vfx.js vfxGround, under the fighters): each breath's scorch, embers glowing in it while it is fresh
function breathFxGround(){if(!FLAMES.on||!B||BREATHS.b!==B||!BREATHS.length)return;const S=BREATH.scorch,t=fireTime(),R=FLAMES.ramp;
  for(let i=BREATHS.length-1;i>=0;i--)if(t-BREATHS[i].t0>BREATH.travel+S.life)BREATHS.splice(i,1);
  for(const j of BREATHS){const e=t-j.t0-BREATH.travel,a=Math.min(1,e*6,(S.life-e)/S.fade);if(e<0||a<=0)continue;const x=j.x1,y=j.y1+2;
    ctx.save();effectTransform(x,y);ctx.fillStyle='rgba(28,18,12,'+(.42*a).toFixed(2)+')';ctx.beginPath();ctx.ellipse(x,y,S.r,S.r*.42,0,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(14,9,7,'+(.4*a).toFixed(2)+')';ctx.beginPath();ctx.ellipse(x+1,y,S.r*.55,S.r*.24,0,0,6.283);ctx.fill();
    if(e<S.glow){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-e/S.glow;
      for(let q=0;q<6;q++){const f=(Math.floor(t*6)+q)&7;if(f>5)continue;ctx.fillStyle=R[2+(f&1)];ctx.fillRect(Math.round(x+(breathH(j,q,84)-.5)*S.r*1.6),Math.round(y+(breathH(j,q,85)-.5)*S.r*.7),1,1)}}
    ctx.restore()}}
// the air layer (vfx.js vfxAir, over the fighters): smoke off its blazes as they die down, the flash at its jaws, its puffs of fire
function breathFxAir(){if(!FLAMES.on||!B||BREATHS.b!==B||!BREATHS.length)return;const S=BREATH,t=fireTime(),n=fxLite()?S.puffs>>1:S.puffs;
  for(const j of BREATHS){const age=t-j.t0;if(age>=S.travel&&!j.land)breathLand(j);
    if(j.land)j.land.forEach((b,i)=>{for(let q=0;q<S.smoke;q++){const e=age-S.travel-b.life*.5-q*.35;if(e<0||e>S.smokeLife)continue;const f=e/S.smokeLife;
      ctx.save();effectTransform(b.x,b.y);ctx.fillStyle='rgba(70,64,62,'+(.38*(1-f)*Math.min(1,f*6)).toFixed(2)+')';ctx.beginPath();ctx.arc(b.x+Math.sin(e*2+i)*2,b.y-6-f*S.rise,1.5+f*4,0,6.283);ctx.fill();ctx.restore()}});
    if(age>S.emit+S.travel+S.linger)continue;
    const dx=j.x1-j.x0,dy=j.y1-j.y0,L=Math.hypot(dx,dy)||1,px=-dy/L,py=dx/L;ctx.save();ctx.globalCompositeOperation='lighter';
    if(age<S.emit+.05){const r=Math.round(S.flash*(.8+.3*fireNoise(t*3,j.id)));ctx.save();effectTransform(j.x0,j.y0);ctx.globalAlpha=.8;ctx.drawImage(fireGlow(r,false),Math.round(j.x0-r),Math.round(j.y0-r));ctx.restore()}
    for(let i=0;i<n;i++){const e=age-i/n*S.emit,f=e/S.travel,o=(f-1)*S.travel/S.linger;if(e<0||o>1)continue;const s=Math.min(1,f),q=s*(2-s),w=(breathH(j,i,86)-.5)*2*S.wob*Math.sin(Math.PI*q),
        b=breathH(j,i,88)*6.283,sp=o>0?Math.pow(o,.4)*S.splash*(.4+.6*breathH(j,i,89)):0,
        x=j.x0+dx*q+px*w+Math.cos(b)*sp,y=j.y0+dy*q+py*w+Math.sin(b)*sp*.45,r=Math.max(1,Math.round(S.r[0]+(S.r[1]-S.r[0])*q-(o>0?o*6:0))),a=o>0?1-o*o:1;
      const h=o>0?(o<.5?2:3):S.heat.filter(v=>q>=v).length,g=Math.round(r*1.6),pf=firePuff(r,h,i%3);
      ctx.save();effectTransform(x,y);ctx.globalAlpha=S.glow*a*(o>0?.4:1);ctx.drawImage(fireGlow(g,false),Math.round(x-g),Math.round(y-g));
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.min(1,a*1.5);ctx.drawImage(pf,Math.round(x)-r-1,Math.round(y)-r-1);ctx.restore()}
    ctx.restore()}}
// (a puff of fire: a ball r px round, its edge ragged (eight bumps by its variant v), in three rings of the flame's colours from
// heat h (0 white-hot .. 3 red), its heart the hottest; drawn once each and kept)
const PUFF_PICS=new Map();
function firePuff(r,h,v){const key=r+','+h+','+v;let c=PUFF_PICS.get(key);if(c)return c;const R=FLAMES.ramp,w=2*r+3,m=r+1;
  c=mkc(w,w,g=>{for(let y=0;y<w;y++)for(let x=0;x<w;x++){const dx=x+.5-m-.5,dy=y+.5-m-.5,d=Math.hypot(dx,dy)/Math.max(1,r),s=((Math.atan2(dy,dx)/6.283+1)*8|0)%8,e=1+.28*(PX.hash(s,v,87)-.5);
    if(d>e)continue;g.fillStyle=R[Math.min(R.length-1,h+(d<.4*e?0:d<.75*e?1:2))];g.fillRect(x,y,1,1)}});
  PUFF_PICS.set(key,c);return c}
