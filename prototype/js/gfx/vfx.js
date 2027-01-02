'use strict';
/* ---------- battle effects: a small particle system (B.vfx), drawn in two layers, the ground (dust, shockwaves, stains, the
   falling dead) under the fighters and the air (sparks, glows, embers, flying blood) over them. Emitters for each moment:
   a blow landing (sparks off steel, dust off a heavy blow, blood, a flash for a big one), a charge's impact (a shockwave of
   dust, a moment of slow motion), a death (the body falls, a puff of dust). Glowing things are drawn added to what is under
   them ('lighter'), so they shine. ---------- */
const VFX={max:700,slow:.35,grav:260};
/* (an effect born on a man (inside vfxOn, or fxAt) is drawn by FX_AT, beside it: dz, how far over the ground under him it was born,
   so on a hill in a fight on the map it is lifted by that ground, not the ground up the screen where it is drawn on his body; up, how
   much higher than its own point it is drawn, so it is born on his figure as drawn (a rider's, his height on the map: bodyY) while
   its point stays the one the battle has always kept (the battle fingerprints hash B.vfx, B.rings, B.slashes); zs, blood's height
   by his: effectTransform, fxEach. Drawing only, beside the effect, never in it) */
const FX_AT=new WeakMap();let FX_ON=null;
const fxAt=(o,dz,up=0,zs)=>{FX_AT.set(o,{dz,up,zs});return o};
function vfxOn(u,f,up=0,zs){const was=FX_ON;FX_ON={u,up,zs};try{return f()}finally{FX_ON=was}}
// (born with the list full: the oldest let go, as ever, by shift (V8 trims the list's front in place), not splice (a copy of the
// list for each one born: 2.6 µs at 700; the owner, 2026-12-20: "Shall we enhance and optimize them?"))
function vfx(o){if(!B)return;const L=B.vfx||(B.vfx=[]);while(L.length&&L.length>=VFX.max)L.shift();o.age=0;o.max=o.life;if(FX_ON&&!FX_AT.has(o))fxAt(o,FX_ON.u.y-o.y,FX_ON.up,FX_ON.zs);L.push(o);return o}
const fxA=p=>FX_AT.get(p)||p;
const rnd=(a,b)=>a+Math.random()*(b-a);
// a blow lands on t from src (a unit, or a missile's point): its direction, how hard, what kind of hit
function vfxHit(src,t,dm,o){
  if(!B||!t||!src)return;
  if(src.hero&&src.s?.mounted&&!o?.arrow&&!o?.magic&&src.spdNow>src.s.spd*.75&&src.atkAt===B.t)
    MountedCombat3D.impact(src,Math.min(1,src.spdNow/src.s.spd));
  if(!o?.arrow&&!o?.magic)UniqueFx.hit(src,t,dm>=14||o?.crit);// (a named weapon's own: uniquefx.js)
  return vfxOn(t,()=>vfxHitOn(src,t,dm,o),t.y-7-bodyY(t,FX_BODY.hit),bodyZ(t,FX_BODY.hit)/7)}
function vfxHitOn(src,t,dm,o){
  o=o||{};const a=Math.atan2(t.y-src.y,t.x-src.x),x=t.x,y=t.y-7,big=dm>=14||o.crit,beast=!!(t.s&&(t.s.beast||t.s.big));
  if(o.magic){vfx({k:'glow',x,y,r:10+dm*.4,life:.25,col:o.col||'#8fb8ff'});for(let i=0;i<8;i++){const b=rnd(0,6.283),v=rnd(30,90);vfx({k:'ember',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-30,life:rnd(.3,.6),col:o.col||'#8fb8ff'})}return}
  if(o.arrow&&tagsOf(t.s||{}).includes('shield')&&B&&sideOf(t,src)==='front'){for(let i=0;i<4;i++){const b=a+Math.PI+rnd(-.8,.8),v=rnd(30,80);vfx({k:'spark',x:x-Math.cos(a)*fxUp(3),y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-20,life:rnd(.15,.3),col:'#c8945a'})}return}// (into the shield: splinters)
  const blunt=!o.arrow&&src.s&&(src.s.big||/hammer|club|bigaxe/.test((PEOPLE_LOOK[src.type]||{}).weapon||''));
  // steel on steel: sparks thrown back past the one hit; a heavy blow: dust
  if(!blunt&&!beast)for(let i=0;i<3+Math.min(6,dm/3|0);i++){const b=a+rnd(-.7,.7),v=rnd(70,170);vfx({k:'spark',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-rnd(10,50),life:rnd(.12,.26),col:i%3?'#ffe9a8':'#ffffff'})}
  if(blunt||big)for(let i=0;i<4;i++){const b=a+rnd(-1,1),v=rnd(20,60);vfx({k:'dust',x:x+Math.cos(b)*fxUp(3),y:t.y-fxUp(2),vx:Math.cos(b)*v,vy:Math.sin(b)*v*.4,r:rnd(2,4),grow:10,life:rnd(.35,.6),col:'200,184,150'})}
  if(BLOOD.on&&!undead(t))for(let i=0;i<(big?5:2);i++){const b=a+rnd(-.5,.5),v=rnd(15,big?60:40);vfx({k:'blood',x,y:t.y,z:7,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.5,vz:rnd(25,55),life:1.2})}
  // (the blow itself: a flash where it lands, bigger for a big one)
  vfx({k:'glow',x:x-Math.cos(a)*fxUp(3),y,r:big?13:7,life:big?.14:.08,col:big?'#ffffff':'#fff4d0'});
}
// a charge strikes home: a ring of dust on the ground, dust thrown out, a jolt, a moment of slow motion
function vfxCharge(u,t,m){
  if(!B)return;MountedCombat3D.impact(u,m);
  const x=(u.x+t.x)/2,y=(u.y+t.y)/2;vfx({k:'shock',x,y,r:14+22*m,life:.45,col:'220,200,160'});
  for(let i=0;i<10;i++){const b=rnd(0,6.283),v=rnd(40,110)*m;vfx({k:'dust',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.45,r:rnd(3,5),grow:14,life:rnd(.5,.9),col:'196,180,140'})}
  B.slow=Math.max(B.slow||0,.08+.14*m);shakeIt(2+3*m)}
/* screen shake, drawn only: a jolt of the whole view (frame, render.js) when a strong charge strikes home (a rider or a big beast,
   momentum over SHAKE.charge) and, lighter, when a group of yours routs; with it the small shake of every blow (G.shake). A wobble
   by the clock, never a random draw; the jolt fades over SHAKE.life seconds of real time and never moves the camera (B.cam).
   Seen only up close (the owner, 2026-10-31: "only if we zoom in very near; only from skills that has epic range or power, or
   when fought with numerous monster"; screenFx): the view zoomed in very near (an arena field's camera at SHAKE.near or more; a
   world battle's map zoom at its closest step), and an epic skill just now (epicShake: Quake, a leap's landing; for SHAKE.epic
   s) or a horde of beasts against you (SHAKE.horde or more standing). The finisher's flash and zoom-punch keep the same rule
   (herofx.js heroFinisher). Off: SHAKE.on false (Settings, Screen shake: PREFS bshake), or the system asks for reduced motion */
const SHAKE={world:.2,charge:.6,amp:4,rout:1.5,max:5,life:.45,hz:38,near:2.5,horde:30,epic:.6};
Object.defineProperty(SHAKE,'on',{get:()=>prefGet('bshake'),set:v=>{PREFS.bshake.v=!!v},enumerable:true});
// (asked of the browser once: its answer kept up to date by the query itself)
const REDUCED_Q=(()=>{try{return window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null}catch(e){return null}})();
function reducedMotion(){return !!(REDUCED_Q&&REDUCED_Q.matches)}
const shakeOn=()=>SHAKE.on&&!reducedMotion();
// (zoomed in very near; a horde of beasts on the other side; an epic skill's moment)
const viewNear=()=>!!B&&(B.world?MAPZOOM.hi>MAPZOOM.lo&&VS>=MAPZOOM.hi:bcam().z>=SHAKE.near);
function hordeFight(){if(!B)return false;let n=0;for(const u of B.units)if(u.team&&u.hp>0&&ST[u.type]?.beast&&++n>=SHAKE.horde)return true;return false}
const epicNow=()=>!!B&&B.epicAt!=null&&performance.now()/1000-B.epicAt<SHAKE.epic;
const screenFx=epic=>shakeOn()&&viewNear()&&(!!epic||epicNow()||hordeFight());
function epicShake(n){shakeIt(n);if(B)B.epicAt=performance.now()/1000}
// a jolt of n pixels, unless a stronger one is still going (lt: its clock restarts on the next frame)
function jolt(n){if(!B||!(n>0)||!shakeOn())return;const J=B.jolt||(B.jolt={a:0,t:0,lt:0});if(n<joltAmp())return;J.a=Math.min(SHAKE.max,n);J.t=SHAKE.life;J.lt=0}
const joltAmp=()=>{const J=B&&B.jolt;return J&&J.t>0?J.a*J.t/SHAKE.life:0};
function joltStep(rt){const J=B&&B.jolt;if(!J||!(J.t>0))return;J.t=Math.max(0,J.t-rt);if(!J.t)J.a=0}
// (a charge's impact: chargeMul, morale.js)
function chargeJolt(u,m){if(m>SHAKE.charge&&(u.s.charge||u.s.big))jolt(SHAKE.amp*m)}
// each drawn frame: the jolt runs down on real time; the offset to draw at, or null (paused: no blow's shake, only a jolt fading)
function shakeView(bat){
  const now=performance.now()/1000,J=bat&&B&&B.jolt;if(J){joltStep(J.lt?Math.min(.1,now-J.lt):0);J.lt=now}
  if(!bat){G.shake=0;return null}// (only a battle shakes: a blow's shake left over must never shake the map)
  if(!shakeOn()||!screenFx())return null;const a=Math.max(B.paused?0:G.shake/2,joltAmp())*(B.world?SHAKE.world:1);if(a<.5)return null;
  return{x:Math.round(Math.sin(now*SHAKE.hz)*a),y:Math.round(Math.cos(now*SHAKE.hz*1.3)*a)}}
// one falls: the body tips over (drawCorpses), lies, and bleeds; a puff of dust. Its weapon drops beside it. DEATH_OF: who lies
// there, for his death (sprites.js deathOf; kept apart from the corpse, whose fields stay as they were); deathFor: his death, kept
const DEATH_OF=new WeakMap(),DEATH_REC=new WeakMap();
const deathFor=c=>{let V=DEATH_REC.get(c);if(!V&&DEATH_OF.has(c))DEATH_REC.set(c,V=deathOf(DEATH_OF.get(c)));return V||null};
function vfxDeath(t,corpse){
  if(!B)return;vfx({k:'fall',x:t.x,y:t.y,life:GORE.fall+.1,corpse});
  if(corpse){const S=corpseOf(t),big=!!(S.beast||S.mount);Object.assign(corpse,{sp:S,face:t.face||1,td:B.t,dry:undead(t),pool:big?rnd(8,11):rnd(6,8.5),seed:Math.random()*4|0,
    wi:S.wk?[0,1,WEAPON_STEPS-1,WEAPON_STEPS/2,WEAPON_STEPS/2+1][Math.random()*5|0]:0,wx:rnd(3,10),wy:rnd(1,4),skin:PPAL.wood[2]});DEATH_OF.set(corpse,t)}
  for(let i=0;i<5;i++){const b=rnd(0,6.283),v=rnd(10,40);vfx({k:'dust',x:t.x,y:t.y-1,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.4,r:rnd(2,3),grow:8,life:rnd(.4,.7),col:'190,176,140'})}}
/* ---------- the fallen and their blood. A man falls (GORE.fall seconds, turning about his feet), lies where he fell with his
   weapon dropped by him, and bleeds a pool that spreads for GORE.pool seconds; then he is painted into the field's own layer
   (B.gore), once, and costs nothing more to show. Blood that lands leaves a splash in that layer too. BLOOD off (ui.js): no
   blood, and the layer is painted again without it. The undead and the made (skeletons, golems) do not bleed. ---------- */
// (tile: the blood layer's tiles, px)
// (DYING: how far through his fall (q) each frame of a man's dying lasts: the stagger, to his knees, the landing a pixel up)
const DYING={stagger:.25,kneel:.6,land:.75};
const GORE={fall:.65,pool:2.5,col:['#4a0c0c','#68140f','#7e1c14'],tile:256};
// (a fight on the map: a pool drawn as ground, among the living by its far edge, top of its size and pad field px above his feet: render.js)
const CORPSE_POOL={top:.5,pad:4};
const undead=u=>!!(u&&(breedOf(u.type)==='slime'||u.s&&(u.s.undead||u.s.race==='undead')||/skel|ghoul|wraith|golem|zomb/.test(u.type||'')));
/* the blood layer (B.gore, R16): by tiles of GORE.tile px, each made only where blood falls or one of the fallen is painted in, and
   kept for the battle (blood is never painted twice; the ground's tiles come and go apart from it). each(x0,y0,x1,y1,f): f(g) for
   every tile the box touches, g in field px; drawView: those in view; getContext('2d', { willReadFrequently: true }): read as one picture (getImageData), cleared
   (clearRect) */
class GoreLayer{
  constructor(W,H){this.width=W;this.height=H;this.n=GORE.tile;this.cols=Math.ceil(W/this.n);this.tiles=new Map()}
  each(x0,y0,x1,y1,f){const n=this.n;for(let ty=Math.max(0,Math.floor(y0/n));ty<=Math.min(Math.ceil(this.height/n)-1,Math.floor(y1/n));ty++)for(let tx=Math.max(0,Math.floor(x0/n));tx<=Math.min(this.cols-1,Math.floor(x1/n));tx++){
    const k=ty*this.cols+tx;let t=this.tiles.get(k);if(!t)this.tiles.set(k,t=mkc(Math.min(n,this.width-tx*n),Math.min(n,this.height-ty*n),()=>{}));const g=t.getContext('2d', { willReadFrequently: true });g.setTransform(1,0,0,1,-tx*n,-ty*n);f(g)}}
  clear(){this.tiles.clear()}
  drawView(g,x0,y0,x1,y1){const n=this.n;x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(this.width,Math.ceil(x1)+2);y1=Math.min(this.height,Math.ceil(y1)+2);
    for(const [k,t] of this.tiles){const X=(k%this.cols)*n,Y=Math.floor(k/this.cols)*n,sx=Math.max(x0,X),sy=Math.max(y0,Y),sw=Math.min(x1,X+t.width)-sx,sh=Math.min(y1,Y+t.height)-sy;if(sw>0&&sh>0)g.drawImage(t,sx-X,sy-Y,sw,sh,sx,sy,sw,sh)}}
  bytes(){let b=0;for(const t of this.tiles.values())b+=t.width*t.height*4;return b}
  getContext(){const L=this;return{clearRect(){L.clear()},getImageData(x,y,w,h){const out=new ImageData(w,h),n=L.n;
    for(const [k,t] of L.tiles){const X=(k%L.cols)*n,Y=Math.floor(k/L.cols)*n,sx=Math.max(x,X),sy=Math.max(y,Y),sw=Math.min(x+w,X+t.width)-sx,sh=Math.min(y+h,Y+t.height)-sy;if(sw<=0||sh<=0)continue;
      const d=t.getContext('2d', { willReadFrequently: true }).getImageData(sx-X,sy-Y,sw,sh).data;for(let r=0;r<sh;r++)out.data.set(d.subarray(r*sw*4,(r+1)*sw*4),((sy-y+r)*w+sx-x)*4)}return out}}}
}
function goreLayer(){if(!B.gore){B.gore=new GoreLayer(BW,BH);B.goreOn=BLOOD.on}return B.gore}
// a splash where a drop lands: two or three pixels, dark, a little see-through, so many of them darken the ground as a fight goes on
function splat(x,y){if(!B||!BLOOD.on)return;const X=Math.round(x),Y=Math.round(y),col=GORE.col[Math.random()*3|0],p=[[X,Y]];
  if(Math.random()<.7)p.push([X+(Math.random()<.5?-1:1),Y]);if(Math.random()<.4)p.push([X,Y+(Math.random()<.5?-1:1)]);
  goreLayer().each(X-1,Y-1,X+1,Y+1,g=>{g.fillStyle=col;g.globalAlpha=.55;for(const [a,b] of p)g.fillRect(a,b,1,1);g.globalAlpha=1})}
// a pool r pixels across (flattened: the ground seen at a slant), ragged at its edge; a few shapes, made once each. bl: its kind's
// blood (sprites.js bloodOf: its tones, a fleck), red if none given
const POOLS={};
function poolSprite(r,seed,bl){const red=!bl||bl.key==='red',key=r+'_'+seed+(red?'':'_'+bl.key),C=red?GORE.col:bl.col;if(POOLS[key])return POOLS[key];const ry=Math.max(1,r*.5),h=seed*2.4+1,H=Math.ceil(ry);
  return POOLS[key]=mkc(r*2+3,H*2+3,g=>{for(let y=-H-1;y<=H+1;y++)for(let x=-r-1;x<=r+1;x++){
    const d=Math.hypot(x/(r+.5),y/(ry+.5)),n=Math.sin(x*1.7+h)*Math.cos(y*2.3+h*.3)*.18;if(d>1+n)continue;g.fillStyle=bl&&bl.fleck&&d<.8&&(x*5+y*3+seed)%7===0?bl.fleck:d<.45?C[0]:d<.8?C[1]:C[2];g.fillRect(x+r+1,y+H+1,1,1)}})}
// one of the fallen on g: q, how far through his fall (0-1); k, how far his pool has spread (0-1)
/* how a man falls (the owner, 2026-10-30: "more ways to fall"; drawn only, from where he lies): over (forward, head the way he
   faced), back (over backwards, he lies the other way), knees (to his knees, then over); his weapon flung from his hand as he goes,
   turning, to where it lands (fly: its arc, px high, turns over its flight); a paper doll's thin, as he held it */
const FALLS=['over','back','knees'],FALL_FLY={h:9,turns:1.5};
const fallOf=c=>c.fall||(c.fall=FALLS[(Math.round(c.x)*7+Math.round(c.y)*3)%3]);
function drawBody(g,c,q,k,part){const V=DEATHS.on?c.sp?.horse?horseDeathOf(c):deathFor(c):null;if(V&&!V.beast&&!V.horse)return drawFallen(g,c,V,q,k,part);const S=V||c.sp,X=Math.round(c.x),Y=Math.round(c.y),how=S.beast||S.mount?'over':fallOf(c),bk=how==='back'?-1:1;if(B?.world){g.save();g.translate(X,Y);g.scale(WORLD_BATTLE.sprite,WORLD_BATTLE.sprite);g.translate(-X,-Y)}
  const bl=V?V.blood===undefined?{key:'red'}:V.blood:undefined;// (his kind's blood: sprites.js bloodOf; null none)
  if(part!==2&&k>0&&BLOOD.on&&(V?bl:!c.dry)){const r=Math.max(1,Math.round(c.pool*Math.sqrt(k))),p=poolSprite(r,c.seed,bl),px=S.beast?0:S.mount?2*c.face:7*c.face*bk,py=S.beast||S.mount?2:3;g.globalAlpha=.85;g.drawImage(p,X+px-(p.width>>1),Y+py-(p.height>>1));g.globalAlpha=1}
  if(part===1){if(B?.world)g.restore();return}// (part 1: his pool alone, the ground under the living; 2: him alone: render.js, a fight on the map)
  g.save();g.translate(X,Y);if(c.face<0)g.scale(-1,1);
  // (a beast, a mount: slumped low where it stood; its rider thrown forward of it)
  if(S.beast){const sp=S.beast,w=sp.width,h=sp.height,x0=-Math.floor(w/2),Q=q*q;
    if(S.frames)g.drawImage(S.frames[Math.min(7,Math.floor(q*8))],x0,-h+2);
    else if(S.down&&q>=.6)g.drawImage(S.down,x0,-h+2);// (down: lying dead, engine/beasts.js)
    else if(S.how==='over'||S.how==='tip'){g.rotate((S.how==='tip'?-1:1)*Q*Math.PI/2);g.drawImage(sp,x0,-h+2)}// (tip: over backwards)
    else if(S.how==='back'){const s=1-1.7*Q;if(s<0)g.translate(0,Math.round((h-2)*s*.5));g.scale(1,Math.abs(s)<.05?.05:s);g.drawImage(sp,x0,-h+2)}
    else{const s=1-(S.how==='melt'?.75:.5)*Q;g.drawImage(sp,x0,Math.round((-h+2)*s),w,Math.max(1,Math.round(h*s)))}}
  else{if(S.mount){if(q<1){const m=S.mount,s=1-.5*q*q;g.drawImage(m,-Math.floor(m.width/2),Math.round(1-(m.height-1)*s),m.width,Math.max(1,Math.round(m.height*s)))}else g.drawImage(S.down,-Math.floor(S.down.width/2),3-S.down.height);g.translate(4,7)}
    if(S.horse){g.restore();if(B?.world)g.restore();return}// (a horse killed under its rider, who fought on: battle/dismount.js)
    if(S.wk){const F=FALL_FLY,w0=q>=1?c.wi:(c.wi+Math.round(q*F.turns*WEAPON_STEPS))%WEAPON_STEPS,w=weaponSprite(S.wk,S.team,c.skin,w0,undefined,DOLL_FIGS.on),x=q>=1?c.wx:3+(c.wx-3)*q,y=q>=1?c.wy:-9+(c.wy+9)*q-F.h*Math.sin(Math.PI*q);g.drawImage(w,Math.round(x)-w.R,Math.round(y)-w.R)}// (flung as he falls)
    if(q<1){g.translate(0,1);if(how==='knees'){const a=q<.5?0:((q-.5)/.5)**2,s=q<.5?1-.28*q/.5:.72;g.rotate(a*Math.PI/2);g.scale(1,s)}else g.rotate(bk*q*q*Math.PI/2);g.drawImage(S.stand,-12,-18)}
    else{if(bk<0)g.scale(-1,1);g.drawImage(S.body,-S.ax,1-S.ay)}}
  g.restore();if(B?.world)g.restore()}
/* one of the fallen as his death says (sprites.js deathOf): he goes down into it (over: forward; back: over backwards; knees: to
   his knees, there to stay), his weapon flung the side it drops (wd), his shield and his helm by him once he lies; a rider's mount
   sinks (on its side or its belly) and he lies clear of it, across it or pinned under it (at: from its middle) */
function drawFallen(g,c,V,q,k,part){const X=Math.round(c.x),Y=Math.round(c.y),M=V.mount,at=M?V.at:[0,0],f=c.face;fallOf(c);
  if(B?.world){g.save();g.translate(X,Y);g.scale(WORLD_BATTLE.sprite,WORLD_BATTLE.sprite);g.translate(-X,-Y)}
  if(part!==2&&k>0&&BLOOD.on&&V.blood){const r=Math.max(1,Math.round(c.pool*Math.sqrt(k))),p=poolSprite(r,c.seed,V.blood);g.globalAlpha=.85;g.drawImage(p,X+(at[0]+V.pool[0])*f-(p.width>>1),Y+at[1]+V.pool[1]-(p.height>>1));g.globalAlpha=1}
  if(part===1){if(B?.world)g.restore();return}
  g.save();g.translate(X,Y);if(f<0)g.scale(-1,1);
  const mount=()=>{if(q<1){const s=1-.5*q*q;g.drawImage(M,-Math.floor(M.width/2),Math.round(1-(M.height-1)*s),M.width,Math.max(1,Math.round(M.height*s)))}else g.drawImage(V.down,-Math.floor(V.down.width/2),3-V.down.height)};
  if(M&&V.ride!=='under')mount();
  g.save();g.translate(at[0],at[1]);
  if(V.wk){const F=FALL_FLY,w0=q>=1?c.wi:(c.wi+Math.round(q*F.turns*WEAPON_STEPS))%WEAPON_STEPS,w=weaponSprite(V.wk,V.team,c.skin,w0,undefined,DOLL_FIGS.on),wx=c.wx*V.wd,x=q>=1?wx:3+(wx-3)*q,y=q>=1?c.wy:-9+(c.wy+9)*q-F.h*Math.sin(Math.PI*q);g.drawImage(w,Math.round(x)-w.R,Math.round(y)-w.R)}
  // (his dying in frames (DYING): staggering, then on his knees (none for a fall backwards), then his death, a pixel up as he lands)
  const D=DYING,fr=!V.stagger||q>=1?'dead':q<D.stagger?'stagger':V.fall!=='back'&&q<D.kneel?'kneel':'dead';
  // (a skeleton's bones coming apart after his flinch: sprites.js boneDeath)
  if(V.bones&&fr!=='stagger'&&q<1)for(const b of V.bones){const [s,x,y]=boneAt(b,(q-D.stagger)/(1-D.stagger));g.drawImage(s,x,y)}
  else if(fr==='stagger'||fr==='kneel'){g.translate(0,1);g.drawImage(fr==='stagger'?V.stagger:V.kneel,-12,-18)}
  else{if(q>=1)for(const [s,x,y] of V.bits)g.drawImage(s,x-(s.width>>1),y-(s.height>>1));g.drawImage(V.body,-V.ax,1-V.ay-(q<D.land?1:0))}
  g.restore();if(M&&V.ride==='under')mount();
  g.restore();if(B?.world)g.restore()}
// all of them: the settled painted into the layer once (into each of its tiles the body reaches), and the layer drawn; those still
// falling or bleeding drawn as they are
function drawCorpses(){
  // (on the world map each is drawn among the living, by its feet: corpseEnts)
  if(!B.corpses||B.world)return;const L=goreLayer(),bake=c=>{const X=Math.round(c.x),Y=Math.round(c.y),S=c.sp,r=Math.max(48,S&&S.beast?Math.max(S.beast.width,S.beast.height)+12:0)*(B.world?WORLD_BATTLE.sprite:1);L.each(X-r,Y-r,X+r,Y+r,g=>drawBody(g,c,1,1))};
  if(B.goreOn!==BLOOD.on){B.goreOn=BLOOD.on;L.clear();for(const c of B.corpses)if(c.baked)bake(c)}// (blood switched: painted again)
  const live=[];
  for(const c of B.corpses){if(c.baked||!c.sp)continue;const t=B.t-(c.td||0),q=Math.min(1,t/GORE.fall),k=Math.min(1,Math.max(0,(t-GORE.fall)/GORE.pool));
    if(k>=1||q>=1&&(!BLOOD.on||c.dry)){bake(c);c.baked=true}else live.push([c,q,k])}
  drawLayer(L);for(const [c,q,k] of live)drawBody(ctx,c,q,k)}
/* the fallen of a fight on the world map (B.world), each drawn by its feet among the living, so the map's trees and buildings in front
   of one are drawn back over it (depth.js worldOverdraw; nf: none fades for a body behind it), never a body over a crown behind
   which it lies (the owner, 2026-11-16: "Recheck dead, corpse layer when draw near tree"); its fall and its pool as drawCorpses' */
function corpseEnts(v){if(!B.corpses)return [];const out=[],x0=v.x-48,x1=v.x+v.w+48,y0=v.y-48,y1=v.y+v.h+48;
  for(const c of B.corpses){if(!c.sp||c.x<x0||c.x>x1||c.y<y0||c.y>y1)continue;const t=B.t-(c.td||0),q=Math.min(1,t/GORE.fall),k=Math.min(1,Math.max(0,(t-GORE.fall)/GORE.pool));
    out.push({x:c.x,y:c.y-.5,corpse:c,q,k})}return out}
/* ---------- C: movement. Feet kick up dust as they run (riders and big beasts a cloud), the colour of the ground; arrows stay
   where they strike, in the ground or in a man (in his shield, with splinters, when it takes them from the front) ---------- */
const dustCol=()=>({desert:'214,190,140',frost:'232,238,244',swamp:'118,118,92'}[B&&B.env&&B.env.c]||'170,152,112');
function footDust(u,dt){
  u.dustT=(u.dustT??Math.random()*.2)-dt;if(u.dustT>0)return;const m=!!(u.s.mounted||u.s.big),f=u.face||1;u.dustT=m?.07:.22;
  vfx({k:'dust',x:u.x-f*(m?6:2)+rnd(-2,2),y:u.y,vx:-f*rnd(5,15),vy:rnd(-4,0),r:m?rnd(2,3.5):rnd(1,2),grow:m?9:5,life:m?rnd(.5,.8):rnd(.3,.45),col:dustCol()})}
// (sunk in, slanting down the way it flew: a stub of shaft and a fletch, never mistaken for a weapon in his hand)
function stickArrow(e,a){if(!e||e.hp<=0)return;const ang=Math.atan2(a.vy||0,a.vx||1);e.stuckA=(e.stuckA||[]).filter(x=>B.t-x.t<5).slice(-2);e.stuckA.push({dx:rnd(-2,2),dy:-rnd(5,10),a:ang+(Math.cos(ang)>=0?.5:-.5),f:e.face||1,t:B.t})}
// (drawn on him, turning as he turns, for a while)
function drawStuck(u,x,y){if(!u.stuckA||!u.stuckA.length)return;for(const s of u.stuckA){const age=B.t-s.t;if(age>5)continue;const a=s.f===(u.face||1)?s.a:Math.PI-s.a,dx=s.f===(u.face||1)?s.dx:-s.dx;
  ctx.save();ctx.translate(x+dx,y+s.dy);ctx.rotate(a);ctx.globalAlpha=Math.min(1,(5-age)/1.5);ctx.fillStyle='#6a4a2a';ctx.fillRect(-3,0,3,1);ctx.fillStyle='#f2efe6';ctx.fillRect(-4,-1,1,1);ctx.fillRect(-4,1,1,1);ctx.restore()}}
/* ---------- D: the skills, each its own: helpers ---------- */
// (how far up an arrow in flight is drawn over its point: from the bowman's hand, 4 of a man's px, and its arc's rise; render.js,
// fire.js, unitabilities.js)
const arrowUp=a=>a.arc?fxUp(4)+Math.max(0,a.z):0;
function vfxRing(x,y,r,col,life){vfx({k:'shock',x,y,r,life:life||.45,col,area:true})}
// (fire: a fire's embers, coloured as they cool: marked so (fire.js fireMark), each vfx itself as it was)
function vfxBurst(x,y,n,col,v0,v1,k,up,fire){for(let i=0;i<n;i++){const b=rnd(0,6.283),v=rnd(v0,v1),p=vfx({k:k||'ember',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v*(k==='spark'?.6:1)-(up||0),life:rnd(.3,.7),col});if(fire)fireMark(p)}}
function vfxCracks(x,y,n,len){for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.3,.3);vfx({k:'crack',x,y,a,len:len*rnd(.6,1.1),br:rnd(-.6,.6),life:rnd(1.2,1.8)})}}
function vfxSmoke(x,y,n){for(let i=0;i<n;i++)vfx({k:'dust',x:x+rnd(-6,6),y:y+rnd(-4,2),vx:rnd(-8,8),vy:rnd(-22,-10),r:rnd(3,5),grow:10,life:rnd(.7,1.1),col:'120,116,110'})}
function vfxGhost(u){const sp=actorSprite(u,0,true),z=u.z||0;vfxOn(u,()=>vfx({k:'ghost',x:u.x,y:u.y-z,face:u.face||1,sp,life:.22,col:sideCol(u,'say')}),fxUp(z)-z)}
// a spell's explosion: a flash, a ring of fire, embers and smoke; as fire burns (FLAMES.on), its embers cooling from yellow to red
// and a blaze left a moment where it burst (fire.js fireBlazeAt: drawn only, off the battle's own effects; the same draws of
// Math.random either way)
function vfxExplode(x,y,r,col){vfx({k:'glow',x,y,r:r*1.1,area:true,life:.3,col:col||'#ffb050'});vfxRing(x,y+4,r,'255,150,70',.4);vfxBurst(x,y,16,'#ffd070',40,130,'ember',30,FLAMES.on);if(FLAMES.on){fireBlazeAt(x,y);skillBurst(x,y,r)}vfxBurst(x,y,6,'#ff7a30',20,70,'spark');vfxSmoke(x,y,5);shakeIt(3)}
// each moment: they move, slow, fall, fade (blood that lands leaves a stain that fades)
function vfxStep(dt){VFX_T+=dt;// (the sparks' clock: sparks.js)
  const L=B&&B.vfx;if(!L)return;
  for(const p of L){p.age+=dt;p.life-=dt;
    if(p.k==='spark'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=VFX.grav*.6*dt;p.vx*=1-3*dt}
    else if(p.k==='dust'){p.x+=p.vx*dt;p.y+=p.vy*dt;const d=1-4*dt;p.vx*=d;p.vy*=d;p.r+=p.grow*dt}
    else if(p.k==='ember'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2*dt;p.vy-=20*dt}
    else if(p.k==='blood'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=VFX.grav*dt;if(p.z<=0){p.life=0;splat(p.x,p.y)}}
    else if(p.k==='swirl')p.a+=dt*22}
  for(const p of L)if(p.k==='fall'&&p.life<=0&&p.corpse)p.corpse.wait=false;
  B.vfx=L.filter(p=>p.life>0)}
// Cosmetic geometry grows around its own origin, never moving the effect or changing combat radii.
const worldEffectScale=()=>B?.world?WORLD_BATTLE.sprite:1;
/* (a point on a man as he is drawn, in field px, where an effect on him is born: f of his figure's height up from his feet (his
   mount's with him), up by his leap; and n of his figure's px in field px. In a battle on the map each man is drawn WORLD_BATTLE.sprite
   times his size round his feet, so a blow's flash 7 px up on him is 21 there, on his body, not at his knees. His figure's height: as
   last drawn (render.js drawUnitAt: u._fh), else by his kind (FX_BODY.fig). FX_BODY: where on him each effect is born, of his height:
   a foot soldier's 16 px gives the classic field's old offsets, a rider and a beast their own) */
const FX_BODY={hit:.44,swing:.375,chest:.5,cast:.625,star:.5,banner:.875,lying:.4,fig:{foot:16,mounted:24,big:30,beast:12}};
const fxUp=n=>n*worldEffectScale();
const FX_FIG=new WeakMap();
function fxFig(u){const h=FX_FIG.get(u);if(h>0)return h;const F=FX_BODY.fig,S=u.s||{};return S.mounted?F.mounted:S.big?F.big:S.beast?F.beast:F.foot}
const bodyZ=(u,f)=>(u.z||0)+f*fxFig(u);
const bodyY=(u,f)=>u.y-fxUp(bodyZ(u,f));
// (in a battle on the map, field px up the screen at field px (x, y): the lift of its ground, as each man there is drawn (render.js
// drawUnit), so what is drawn on him or at his feet stays on him on a hill; 0 on a field of its own)
// (groundRise: the same whatever is being drawn; fieldLift none on the 3D view's sheet of the ground, a plan of it: GROUND3)
function groundRise(x,y){const w=B?.world;if(!w||typeof liftAt!=='function')return 0;return liftAt(w.x0+x/w.scale,w.y0+y/w.scale)*w.scale}
const fieldLift=(x,y)=>GROUND3.plan?0:groundRise(x,y);
// (the field y of the ground drawn at field point (x, y) of the screen: up the lift there, the land's own (a tap means the ground it
// lands on); y itself on a field of its own)
function fieldGround(x,y){if(!B?.world)return y;let g=y;for(let i=0;i<4;i++)g=y+groundRise(x,g);return g}
/* (each of list drawn by f, up by the lift at its x, y; those sized(p) says are on a man (not a reach over the ground) also drawn at
   his size round their point, as vfxAir's are: effectTransform. want(p): those the pass draws, the rest skipped before anything is
   set up. Each one's frame set whole on the pass's own (fxFrame), the pass's own set back once at its end, never a save and a
   restore round each (the owner, 2026-12-20: "Shall we enhance and optimize them?": 1,200 of them a frame in a fight of skills, over
   half its drawing); so f sets what it paints with, its alpha too) */
function fxEach(list,f,sized,want){const k=worldEffectScale(),T=ctx.__tape,mh=T?T.m[3]:0;let M=null,moved=false;
  try{for(const p of list){if(want&&!want(p))continue;const s=k!==1&&!!sized&&sized(p),L=fxRaise(p);if(T){const A=fxA(p);layHigh(mh*((A.up||0)+(A.dz||0)+(p.z||0)*(s?k:1)))}// (in the 3D view kept so high over its ground however the view is turned)
    if(!L&&!s){if(moved){ctx.setTransform(M);moved=false}f(p);continue}
    fxFrame(M||(M=ctx.getTransform()),p.x,p.y,s?k:1,L);moved=true;f(p)}}finally{if(T)layHigh(0);if(moved)ctx.setTransform(M)}}
const fxOnMan=p=>!p.area;
function effectTransform(x,y,k=worldEffectScale(),dz=0,up=0){ctx.translate(x,y-(up||0)-fieldLift(x,y+(dz||0)));ctx.scale(k,k);ctx.translate(-x,-y)}
// (effectTransform's frame on M, set whole: k round (x, y), up by L)
function fxFrame(M,x,y,k,L){const tx=x-k*x,ty=y-L-k*y;ctx.setTransform(M.a*k,M.b*k,M.c*k,M.d*k,M.a*tx+M.c*ty+M.e,M.b*tx+M.d*ty+M.f)}
const fxRaise=p=>{const A=fxA(p);return(A.up||0)+fieldLift(p.x,p.y+(A.dz||0))};
/* a soft light (a blow's flash, a cast's, a crit's star): its picture made once and kept (glowPic: a radial gradient from c0 at its
   heart to c1 at its rim, through mid [at, colour] if given, by colour and r px, r a whole px up to GLOW.fine, then in steps of
   GLOW.step), drawn by drawImage at alpha a, ry high (flattened on the ground) (the owner, 2026-12-20: a gradient made anew for
   each, each frame, was; at most GLOW.keep kept, then begun again) */
const GLOW={fine:12,step:4,keep:256},GLOWS=new Map();
function glowPic(c0,c1,r,mid){const R=r<=GLOW.fine?Math.max(1,Math.ceil(r)):GLOW.step*Math.ceil(r/GLOW.step),k=R+'|'+c0+'|'+c1+(mid?'|'+mid.join():'');let c=GLOWS.get(k);if(c)return c;
  if(GLOWS.size>=GLOW.keep)GLOWS.clear();c=mkc(2*R,2*R,g=>{const gr=g.createRadialGradient(R,R,0,R,R,R);gr.addColorStop(0,c0);if(mid)gr.addColorStop(mid[0],mid[1]);gr.addColorStop(1,c1);g.fillStyle=gr;g.beginPath();g.arc(R,R,R,0,6.283);g.fill()});
  GLOWS.set(k,c);return c}
// (no c1 given: it fades to nothing of its own colour. It faded through black, which the picture over the 3D view showed as a dark ring)
const GLOW_OUT=new Map(),glowOut=c=>{let o=GLOW_OUT.get(c);if(!o){const v=/^#[0-9a-f]{6}$/i.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):(c.match(/[\d.]+/g)||[]).slice(0,3);
  GLOW_OUT.set(c,o=v.length===3?['rgba('+v+',0)',[.5,'rgba('+v+',.26)']]:['rgba(0,0,0,0)',null])}return o};
function fxGlow(x,y,r,a,c0,c1=null,mid=null,ry=r){if(!(r>0)||!(a>0))return;if(c1==null){const o=glowOut(c0);c1=o[0];mid=mid||o[1]}const p=glowPic(c0,c1,r,mid),a0=ctx.globalAlpha,s0=ctx.imageSmoothingEnabled;
  ctx.globalAlpha=Math.min(1,a);ctx.imageSmoothingEnabled=true;ctx.drawImage(p,x-r,y-ry,2*r,2*ry);ctx.globalAlpha=a0;ctx.imageSmoothingEnabled=s0}
const vfxA=p=>Math.max(0,Math.min(1,p.life/p.max));
// the ground layer: under the fighters (its kinds: VFX_GROUND; dust, frost and a man's shockwave at his size round their point)
const VFX_GROUND=new Set(['crack','frost','shock','dust']),VFX_AIR=new Set(['ember','swirl','ghost','glow']);
function vfxGround(){
  breathFxGround();const L=B&&B.vfx;if(!L)return;const k=worldEffectScale(),sq=GROUND_MARK.sq;// (a dragon's scorch: fire.js)
  fxEach(L,p=>{const a=vfxA(p);
    if(p.k==='crack'){const al=Math.min(1,a*2)*.7;ctx.strokeStyle='rgba(58,40,24,'+al.toFixed(2)+')';ctx.lineWidth=k;const mx=p.x+Math.cos(p.a)*p.len*.55,my=p.y+Math.sin(p.a)*p.len*.55*sq;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.lineTo(p.x+Math.cos(p.a+p.br*.4)*p.len,p.y+Math.sin(p.a+p.br*.4)*p.len*sq);ctx.moveTo(mx,my);ctx.lineTo(mx+Math.cos(p.a+p.br)*p.len*.35,my+Math.sin(p.a+p.br)*p.len*.35*sq);ctx.stroke()}
    else if(p.k==='frost'){ctx.fillStyle='rgba(200,230,255,'+(.5*Math.min(1,a*2)).toFixed(2)+')';fxChip(p.x,p.y,.9,p.x*7+p.y,'rgba(244,252,255,'+(.6*Math.min(1,a*2)).toFixed(2)+')')}
    else if(p.k==='shock'){const q=1-a,r=p.r*(.3+.9*q);ctx.strokeStyle='rgba('+p.col+','+(a*.8).toFixed(2)+')';ctx.lineWidth=(2+2*a)*(p.area?k:1);ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*sq,0,0,6.283);ctx.stroke()}
    else if(p.k==='dust')fxPuff(p.x,p.y,p.r,p.col,a*.5)},
  p=>p.k==='dust'||p.k==='frost'||p.k==='shock'&&!p.area,p=>VFX_GROUND.has(p.k))}
// the air layer: over the fighters, glowing
// (first the fire arrows in flight, burning (fire.js fireArrows), and a blaze left where a spell burst, drawn as they are, not added;
// a dragon's breath, its fire and its smoke: fire.js breathFxAir)
// (its kinds: VFX_AIR, each on a man at his size round its point but a swirl and a reach's glow; the sparks, splinters and blood last:
// sparks.js Sparks)
function vfxAir(){
  fireArrows();fireBlazes();breathFxAir();const L=B&&B.vfx;if(!L)return;const k=worldEffectScale(),G3=laid3();// (a reach's glow on the 3D ground: render.js areaGround)
  ctx.save();ctx.globalCompositeOperation='lighter';
  fxEach(L,p=>{const a=vfxA(p);
    if(p.k==='ember'){ctx.fillStyle=FLAMES.on&&FIRE_EMBERS.has(p)?fireAge(a):p.col;const al=a*(Math.random()<.2?.4:1),r=.4+.5*a;ctx.globalAlpha=al*.3;fxDot(p.x,p.y,r*2.2);ctx.globalAlpha=al;fxDot(p.x,p.y,r)}
    else if(p.k==='swirl'){ctx.lineWidth=2*k;for(let k=0;k<3;k++){const b=p.a+k*2.094;ctx.strokeStyle=k?p.col:'#ffffff';ctx.globalAlpha=a*(k?.6:.9);ctx.beginPath();fxArc(p.x,p.y,p.r*(.7+.3*(1-a)),b,b+1.1);ctx.stroke()}}
    else if(p.k==='ghost'){ctx.globalAlpha=a*(SKILL_FX.on?.6:.5);ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));if(p.face<0)ctx.scale(-1,1);ctx.drawImage(SKILL_FX.on&&p.col?skTint(p.sp,p.col):whiteOf(p.sp),-Math.floor(p.sp.width/2),-p.sp.height+2);ctx.restore()}
    else if(p.k==='glow')fxGlow(p.x,p.y,p.r*(1.2-.4*a),a*(p.area&&SKILL_FX.on?SKILL_FX.areaGlow:1),p.col)},
  p=>p.k!=='swirl'&&!p.area,p=>VFX_AIR.has(p.k)&&!(G3&&p.area&&p.k==='glow'));
  ctx.restore();Sparks.draw()}
/* one shape for every reach on the ground (the owner, 2026-12-20: "audit ... skill designs and effects"): the field is seen from above,
   a px down it a px across it, and every blow, buff and ward of a skill is reckoned in a true circle (Math.hypot: battle/abilities.js
   withinOf, a banner's reach (B.banners)), so each mark of a reach (a shockwave, a War Cry's or a nova's ring, a landing's wave, the volley's mark,
   the banner's reach, a rune's, a scorch, the rime, the ground torn by a quake) is drawn a circle of it: sq, its depth over its width
   (they were flattened to .42-.45, under half the depth they strike to, where B.rings were circles). A man's own ring at his feet
   (stateAura, heroAura, a chant's runes) keeps its footprint's shape */
const GROUND_MARK={sq:1};
/* in the 3D view every reach lies on the ground itself (the owner, 2027-01-02: "Make sure all skills range indicators or effect areas
   are locate in 3d"). What lies flat on a fight's ground (render.js fieldFlat) is drawn on a sheet that is a plan of it, the ground seen from
   straight above (plan: nothing lifted there, terrain3d.js Marks3D), and the land, and a bridge's deck, read it at the point they
   are at, so a circle drapes over a slope, turns with the camera and lies under the men and behind what stands before it. On it
   too then, not over the finished picture where a circle faces the screen: what a skill leaves of its reach (render.js areaGround), the
   rings at a man's feet. laid3: this fight's ground is so drawn. In 2D all as it was */
const GROUND3={on:true,plan:false,foot:.78,band:.5};
const laid3=()=>GROUND3.on&&!!B&&typeof World3D!=='undefined'&&World3D.live()&&!!(B.world?World3D.marks?.on:World3D.F3?.on);
// (a circle's depth over its width where it was painted foreshortened, k: the 3D view's camera foreshortens it itself)
const fxTilt=k=>laid3()?1:k;
// (the same for what is drawn on the plan, or flat under a man up on a wall: fxLie)
const fxLie=k=>GROUND3.plan?1:k;
// (f drawn on a sheet that is a plan of the ground)
function onPlan(f){const was=GROUND3.plan;GROUND3.plan=GROUND3.on;try{return f()}finally{GROUND3.plan=was}}
// (a ring at a man's feet, r px: painted sq as deep as wide; on the 3D ground a true circle, foot of it, so no bigger to the eye)
function fxFoot(x,y,r,sq){const t=GROUND3.plan,R=t?r*GROUND3.foot:r;ctx.ellipse(x,y,R,t?R:r*sq,0,0,6.2832)}
// (an arc in the air over the ground: in the 3D view put down point by point, so it lies level and does not face the screen)
function fxArc(x,y,r,a0,a1){if(!ctx.__tape){ctx.arc(x,y,r,a0,a1);return}const n=Math.max(4,Math.ceil(Math.abs(a1-a0)*4));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}}
// (a reach on the ground, r px: a band brightening to its rim, its rim, a light line in that; a of it left, k a px of it)
function fxReach(x,y,r,col,a,k){if(!(r>1)||!(a>0))return;const g=ctx.createRadialGradient(x,y,r*GROUND3.band,x,y,r);g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(1,'rgba('+col+','+(a*.3).toFixed(3)+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill();ctx.strokeStyle='rgba('+col+','+(a*.85).toFixed(3)+')';ctx.lineWidth=2.2*k;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,'+(a*.4).toFixed(3)+')';ctx.lineWidth=.7*k;ctx.stroke()}
/* one colour for each school of skills (the owner, 2026-12-20): a cast's light and marks, its chant, and the ring it leaves on the men
   it lifts (STATE_FX.col, unitGlow) all its school's. of: the abilities (data/abilities.js), the command powers (stand) and a rally in
   it. The battle's own effects (B.rings, B.vfx: battle/abilities.js CAST) keep their colours, which are these */
const SKILL_SCHOOL={
  lead:{col:'232,185,74',of:['cry','banner','stand','rally']},
  fire:{col:'255,140,60',of:['fireball']},
  frost:{col:'170,220,255',of:['nova']},
  life:{col:'140,240,140',of:['heal']},
  earth:{col:'214,176,120',of:['quake','leap']},
  bow:{col:'255,224,138',of:['volley','bolt','pierceshot','heavybolt']},
  steel:{col:'255,236,170',of:['whirl','dash','flurry','rend','shadow','impale','crescent','skull','rush']}};
const SCHOOL_OF=new Map(Object.entries(SKILL_SCHOOL).flatMap(([s,o])=>o.of.map(id=>[id,s])));
const schoolCol=(id,d=null)=>{const s=SCHOOL_OF.get(id);return s?SKILL_SCHOOL[s].col:d};
/* ---------- the fighters' states, shown on them (the owner, 2026-10-30: "highlight on units" when morale falls or buffs; Wave 1 of
   a livelier battle). Drawn only: their marks kept off the battle (STATE_MARKS, by unit and resolve; FXP, their own particles,
   aged by the real clock) and their randomness a stream of its own (fxr), so no fight goes otherwise and no fingerprint moves.
   On each man (stateAura, under him; statePic, his sprite; stateShake, a pixel's tremble; stateAir, over him):
     a ring at his feet: War Cry's (cry, its heart: buffT), the War Banner's (banner, within its reach), Stand Fast!'s (stand),
     pulsing every pulse s; a rally's flare (rally) for flare s after one; each in its school's colour (SKILL_SCHOOL: all of them
     leadership's gold, as the cry, the banner and the rally are cast; were orange-red, blue, amber and yellow);
     wavering (morale under MORALE.waver): his colours dim and flicker, now and then a tremble; routing: pale (pale), dust kicked
     up behind him as he runs; his group shattered: grey;
     stunned: small stars circling his head; spent (fatigue.js): a drop of sweat now and then.
   On a moment (battle events): a group breaking, a shudder through it (shock s) and a grey ring; rallying (on its own or Rally the
   Line), a gold burst from its men; flanked, a red flash on the side it is struck from; its leader down, a ring of shock round
   him and his men shaken. Light (Settings, Battle effects: fxLite): the rings, colours and stars only, no particles */
const STATE_FX={on:true,pulse:1.6,flare:1.4,shock:.45,col:{cry:schoolCol('cry'),banner:schoolCol('banner'),stand:schoolCol('stand'),rally:schoolCol('rally')},pale:.35,grey:.1};
const fxLite=()=>prefGet('bfx')==='light',FX_LITE=new Set(['ring','flash','trail','streak','wave','star']);
const STATE_MARKS=new WeakMap(),FXP=[],FXP_CAP=300;let FXR=1,FXT=0;// (FXP_CAP: its particles at once, the graphics level's at most: gfx/quality.js)
const fxr=()=>(FXR=(FXR*1103515245+12345)%2147483648)/2147483648;
const stateMark=o=>{let m=STATE_MARKS.get(o);if(!m){m={};STATE_MARKS.set(o,m)}return m};
// (a moment's own particle: k ring, spark (rising), dust, flash, and the hero's (herofx.js); drawn in the air but rings and dust,
// which lie on the ground. Light keeps FX_LITE's only. fol: the man it is on, whom it goes with as he moves, is thrown, leaps (fxpStep);
// area: a reach over the ground (a group's ring, a landing's wave), drawn at the field's size, the rest at the men's: fxOnMan)
// (FX_MEN: those an art is between while its look is made (artfx.js): what is born over one of them is up on him by that)
let FX_MEN=null;
function fxp(o){if(FXP.b!==B){FXP.length=0;FXP.b=B}if(fxLite()&&!FX_LITE.has(o.k))return;{const cap=typeof Quality!=='undefined'?Quality.now.fxCap:FXP_CAP;if(FXP.length>cap)fxpTrim(cap)}o.age=0;if(o.fol){o.fx=o.fol.x;o.fy=o.fol.y-fxUp(o.fol.z||0)}const g=o.on||o.fol||FX_MEN&&FX_MEN.find(m=>m&&m.x===o.x&&m.y>=o.y);if(g&&o.dz==null)o.dz=g.y-o.y;FXP.push(o)}
/* (over its cap: a block of them let go at once (FXP_TRIM.block of the cap: one pass, in place, now and then, not a shift for each one
   born), those with the least of their life left (they would be gone soonest: sparks, motes, a ring near its end), so a burst of
   them neither wipes a scorch, a crater or the rime still lying on the ground nor cuts a flash just begun short (the oldest first
   among those as near their end)) */
const FXP_TRIM={block:.125};
function fxpTrim(cap){let n=FXP.length-cap+Math.ceil(cap*FXP_TRIM.block);if(n<=0)return;const left=p=>p.life-p.age,cut=FXP.map(left).sort((a,b)=>a-b)[n-1];
  let w=0;for(const p of FXP){if(n>0&&left(p)<=cut){n--;continue}FXP[w++]=p}FXP.length=w}
// (his rings: what lifts him now)
function stateRings(u){const C=STATE_FX.col,out=[],r=resolveOf(u);if(u.buffT>0)out.push(C.cry);
  if(u.wardT>0)out.push(C.banner);if(r&&r.standing&&r.standing())out.push(C.stand);return out}
function stateAura(u,x,y,big){if(!STATE_FX.on||u.hp<=0)return;const rs=stateRings(u),r=resolveOf(u),m=r&&STATE_MARKS.get(r),t=performance.now()/1000;
  if(m&&m.rally!=null&&B.t-m.rally<STATE_FX.flare)rs.push(STATE_FX.col.rally);if(!rs.length)return;
  ctx.save();ctx.globalCompositeOperation='lighter';rs.forEach((c,i)=>{const p=.5+.5*Math.sin((t/STATE_FX.pulse+(u.id||0)*.13+i*.3)*6.283),R=(6+i*1.5)*big;
    ctx.strokeStyle='rgba('+c+','+(.35+.3*p).toFixed(2)+')';ctx.lineWidth=1;ctx.beginPath();fxFoot(x,y,R,.38);ctx.stroke();
    ctx.fillStyle='rgba('+c+','+(.08+.08*p).toFixed(2)+')';ctx.beginPath();fxFoot(x,y,R-1,.38);ctx.fill()});ctx.restore()}
// (a pale or grey copy of a sprite: a routing man, a shattered group's; kept with it)
function paleOf(src,s){const k=s<.2?'_grey':'_pale';if(src[k])return src[k];const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const l=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=l+(p[i]-l)*s+12;p[i+1]=l+(p[i+1]-l)*s+12;p[i+2]=l+(p[i+2]-l)*s+18}g.putImageData(d,0,0);
  for(const q of ['cw','ch','hand','fh'])if(src[q]!=null)c[q]=src[q];return src[k]=c}
function statePic(u,sp){if(!STATE_FX.on||B.noMorale||u.mor==null)return sp;const r=resolveOf(u);if(r&&r.shattered)return paleOf(sp,STATE_FX.grey);if(u.rout)return paleOf(sp,STATE_FX.pale);return sp}
// (wavering: dimmed and flickering; any of a breaking group's men, a shudder: px across, and the alpha to draw him at)
function stateShake(u){if(!STATE_FX.on||B.noMorale||u.mor==null)return[0,1];const r=resolveOf(u),m=r&&STATE_MARKS.get(r),t=performance.now()/1000;let dx=0,a=1;
  if(m&&m.shock!=null&&B.t-m.shock<STATE_FX.shock)dx=(Math.floor(t*30+(u.id||0))%2?1:-1);
  else if(!u.rout&&u.mor<MORALE.waver){a=.78+.22*(Math.floor(t*5+(u.id||0)*.7)%2);if(Math.floor(t*3+(u.id||0)*.31)%7===0)dx=Math.floor(t*24)%2?1:-1}
  return[dx,a]}
// (over him: a stunned man's stars (over him lying, knocked down: FX_BODY.lying of his height), a spent man's sweat, a router's dust
// behind him. x, y his drawn point (y up by his leap), h his figure's height, in his own px: drawn in his figure's own frame (k times the
// field's on the map), the particles born in the field's, where his own px land: k of them each)
function stateAir(u,x,y,h){if(!STATE_FX.on||u.hp<=0)return;const t=performance.now()/1000,lie=u.stun>0&&typeof physDownPose==='function'&&physDownPose(u)!=null,sh=lie?h*FX_BODY.lying:h;
  if(u.stun>0)for(let i=0;i<3;i++){const a=t*5+i*2.094;ctx.fillStyle=i?'#ffe08a':'#ffffff';fxGlint(x+Math.cos(a)*4,y-sh-1+Math.sin(a)*1.5,1.5,a,.3)}
  if(fxLite())return;const k=worldEffectScale(),z=Math.round(u.z||0),fy=y+z-z*k;
  if(staOf(u)<FATIGUE.spent&&fxr()<.012)fxp({k:'sweat',on:u,x:x+(u.face<0?-2:2)*k,y:fy-(h-4)*k,life:.7});
  if(u.rout&&!u.left&&u.spdNow>5&&fxr()<.15)fxp({k:'dust',x:x-(u.face||1)*3*k,y:fy+z*k,vx:-(u.face||1)*(6+fxr()*8),r:1.5,life:.5})}
// (a moment: a group breaks, rallies, is flanked, its leader falls; marks and particles only)
battleOn((type,d)=>{if(!STATE_FX.on||!B)return;const men=r=>r?B.units.filter(u=>u.hp>0&&resolveOf(u)===r):[];
  if(type==='rout'){const m=stateMark(d.r);m.shock=B.t;const ms=d.m||men(d.r);if(ms.length){const c=ms.reduce((a,u)=>[a[0]+u.x/ms.length,a[1]+u.y/ms.length],[0,0]);fxp({k:'ring',x:c[0],y:c[1],r:24,col:'190,190,200',life:.6,area:true})}}
  if(type==='rally'){stateMark(d.r).rally=B.t;for(const u of men(d.r))for(let i=0;i<2;i++)fxp({k:'spark',on:u,x:u.x+fxUp((fxr()-.5)*6),y:u.y-fxUp(4+fxr()*6),vy:-(14+fxr()*16),col:'#ffd76a',life:.6+fxr()*.4})}
  if(type==='flank'&&d.u&&d.src){const a=Math.atan2(d.src.y-d.u.y,d.src.x-d.u.x);fxp({k:'flash',x:d.u.x+fxUp(Math.cos(a)*4),y:bodyY(d.u,FX_BODY.swing)+fxUp(Math.sin(a)*2),r:7,col:'255,80,60',life:.25,fol:d.u})}
  if(type==='leader'&&d.u){const r=resolveOf(d.u);if(r)stateMark(r).shock=B.t;fxp({k:'ring',x:d.u.x,y:d.u.y,r:36,col:'255,120,100',life:.8,area:true})}
  if(type==='power'&&d.id==='rally')for(const g of d.gs||[])if(g.resolve)stateMark(g.resolve).rally=B.t});
// (their particles, by the real clock: rings and dust on the ground (stateGround), the rest in the air (stateFxAir))
function fxpStep(){const now=performance.now()/1000,dt=FXT?Math.min(.1,now-FXT):0;FXT=now;for(const p of FXP){p.age+=dt;if(p.fol){const u=p.fol,nx=u.x,ny=u.y-fxUp(u.z||0),dx=nx-p.fx,dy=ny-p.fy;if(dx||dy){p.x+=dx;p.y+=dy;if(p.tx!=null){p.tx+=dx;p.ty+=dy}p.fx=nx;p.fy=ny}}if(p.g){p.vz-=p.g*dt;p.z=Math.max(0,p.z+p.vz*dt);if(!p.z&&p.vz<0)p.vx=p.vy=0}if(p.vy)p.y+=p.vy*dt;if(p.vx)p.x+=p.vx*dt}for(let i=FXP.length-1;i>=0;i--)if(FXP[i].age>=FXP[i].life)FXP.splice(i,1)}
function stateGround(){if(!B||!FXP.length)return;fxpStep();fxEach(FXP,p=>{const a=1-p.age/p.life;
  if(p.k==='ring'){const r=p.r*(.3+.8*p.age/p.life);ctx.strokeStyle='rgba('+p.col+','+(a*.7).toFixed(2)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*GROUND_MARK.sq,0,0,6.283);ctx.stroke()}
  else if(p.k==='dust')fxPuff(p.x,p.y,p.r+p.age*4,'196,180,140',a*.45)},fxOnMan,p=>p.k==='ring'||p.k==='dust')}
function stateFxAir(){if(!B||!FXP.length)return;ctx.save();ctx.globalCompositeOperation='lighter';fxEach(FXP,p=>{const a=1-p.age/p.life;
  if(p.k==='spark'){ctx.fillStyle=p.col;ctx.globalAlpha=a*.3;fxDot(p.x,p.y,1.4);ctx.globalAlpha=a;fxSpindle(p.x-(p.vx||0)*.035,p.y-(p.vy||0)*.035,p.x,p.y,.8)}
  else if(p.k==='flash')fxGlow(p.x,p.y,p.r,a,'rgb('+p.col+')','rgba('+p.col+',0)')},fxOnMan,p=>p.k==='spark'||p.k==='flash');
  ctx.globalCompositeOperation='source-over';for(const p of FXP)if(p.k==='sweat'){ctx.globalAlpha=1-p.age/p.life;ctx.fillStyle='#8fc4ea';fxDrop(p.x,p.y+p.age*8-fxRaise(p),0,20,.5*worldEffectScale(),'#e8f6ff')}ctx.restore()}
/* fine armour's glint (the owner, 2026-11-30: "Make unit upgrade looks more interesting, like having a shiny effects"): a man in steel
   plate or finer (from: data/buffs.js ARMOUR_TIERS step, u.armour) catches the light now and then, a little star on his breast (at of
   his height, r px its arms, the last suit's a pixel longer) in his suit's glow, white at its heart, for life s every every s, each on
   his own beat; drawn only, by the real clock and his id, never Math.random; none for reduced motion */
// (and a weapon tempered Gilded or finer (WEAPON_TIERS, u.temper) at its point (weapons.js weaponSprite c.tip), on a beat of its own)
const ARMOUR_GLINT={on:true,from:4,every:2.6,life:.22,r:2,at:.62,weapon:{from:4,every:1.9}};
function armourGlint(u,x,y,h){const G=ARMOUR_GLINT;if(!G.on||!(u.armour>=G.from)||u.hp<=0||reducedMotion())return;glintAt(u,G.every,3,Math.round(x+(PX.hash(u.id|0,4,91)-.5)*4),Math.round(y-h*G.at),u.armour>=6,BUFFS[ARMOUR_TIERS[u.armour-1]].glow)}
function weaponGlint(u,x,y,w){const G=ARMOUR_GLINT;if(!G.on||!(u.temper>=G.weapon.from)||!w?.tip||u.hp<=0||reducedMotion())return;glintAt(u,G.weapon.every,5,Math.round(x+w.tip[0]),Math.round(y+w.tip[1]),u.temper>=6,BUFFS[WEAPON_TIERS[u.temper-1]].glow)}
// (one star at (gx, gy) on his own beat (every s, seed s0), its arms a pixel longer for the finest (big), in col, white at its heart)
function glintAt(u,every,s0,gx,gy,big,col){const G=ARMOUR_GLINT,q=((performance.now()/1000/every+PX.hash(u.id|0,s0,91))%1)*every/G.life;if(q>=1)return;
  const r=G.r+(big?1:0);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(q*Math.PI);
  ctx.fillStyle=col;fxGlint(gx+.5,gy+.5,r+1,0,.16);ctx.fillStyle='#ffffff';fxGlint(gx+.5,gy+.5,r*.55,0,.3);ctx.restore()}
/* ---------- the battle's words (B.floats: a blow's number, a cast's name, Block, Crit), laid out as they are drawn (the owner, 2026-12-20:
   "skill designs and effects"; on a phone's 844 x 390 they piled up over each other and over the groups' plates). A cast's name
   (castSay, battle/abilities.js: its caster kept by sayOf) one a caster, his newest; the same name in the same colour cast by several
   within merge CSS px of each other one, "× n"; the newest casts of them at most; each lifted clear of the groups' plates (B.icons:
   ui/moraleicons.js; below one at the top of the screen) and of each other. The rest (numbers, Block, Crit) stacked: the newest at its
   own place, the older lifted over it (pad px apart), stack deep at most at one place, the rest not drawn. Drawing only: B.floats as
   the battle keeps it ---------- */
const FLOAT_LAY={casts:4,merge:60,stack:4,pad:1,tries:6};
const SAID=new WeakMap(),FLOAT_W=new Map();
const sayOf=(f,u)=>{SAID.set(f,u);return f};
// (where each is drawn, in the canvas's px (M: the field's frame now; scr: the screen's, the plates'): [{s, X, Y, c, pop}], casts first)
function floatPlan(M,scr=new DOMMatrix()){const F=FLOAT_LAY,L=B&&B.floats;if(!L||!L.length)return [];
  const n=floatTxtPx(),d=n/8,css=cv.width/((FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth)||cv.width),
    at=f=>{const y=f.y-fieldLift(f.x,f.y);return[M.a*f.x+M.c*y+M.e,M.b*f.x+M.d*y+M.f]},
    wide=s=>{const k=n+'|'+s;let w=FLOAT_W.get(k);if(w==null){if(FLOAT_W.size>400)FLOAT_W.clear();ctx.save();ctx.font=n+'px Silkscreen, "Courier New", monospace';w=ctx.measureText(s).width;ctx.restore();FLOAT_W.set(k,w)}return w},
    box=o=>{const w=wide(o.s)+d;o.x0=o.X-w/2;o.x1=o.X+w/2;o.y0=o.Y-n;o.y1=o.Y+d;return o},
    hit=(o,b)=>o.x0<b.x1+F.pad&&b.x0<o.x1+F.pad&&o.y0<b.y1+F.pad&&b.y0<o.y1+F.pad,
    pop=f=>{const a=f.age||0;return a<.12?1+(1-a/.12)*.6:1};
  const last=new Map(),rest=[];for(const f of L){const u=SAID.get(f);if(u)last.set(u,f);else rest.push(f)}
  const groups=[];for(const f of [...last.values()].sort((a,b)=>(a.age||0)-(b.age||0))){const [X,Y]=at(f),g=groups.find(g=>g.t===f.t&&g.c===f.c&&Math.hypot(g.X-X,g.Y-Y)<F.merge*css);if(g)g.n++;else groups.push({t:f.t,c:f.c,X,Y,n:1,f})}
  const plates=(B.icons||[]).map(r=>({x0:scr.a*r.x+scr.e,y0:scr.d*r.y+scr.f,x1:scr.a*(r.x+(r.bw||r.w))+scr.e,y1:scr.d*(r.y+r.h)+scr.f})),placed=[];
  for(const g of groups.slice(0,F.casts)){const o=box({s:g.n>1?g.t+' \u00d7'+g.n:g.t,X:g.X,Y:g.Y,c:g.c,pop:pop(g.f),cast:true});let b,k=0;
    while((b=plates.find(b=>hit(o,b))||placed.find(b=>hit(o,b)))&&k++<F.tries){o.Y=b.y0-F.pad-d;if(o.Y-n<0)o.Y=b.y1+F.pad+n;box(o)}placed.push(o)}
  for(let i=rest.length-1;i>=0;i--){const f=rest[i],[X,Y]=at(f),o=box({s:f.t,X,Y,c:f.c,pop:pop(f)});let b,k=0;
    while((b=placed.find(b=>hit(o,b)))&&k++<F.stack){o.Y=b.y0-F.pad-d;box(o)}if(!b)placed.push(o)}
  return placed}
function drawFloats(scr){const M=ctx.getTransform(),P=floatPlan(M,scr);if(!P.length)return;const I=M.inverse();
  for(const o of P)floatTxt(o.s,I.a*o.X+I.c*o.Y+I.e,I.b*o.X+I.d*o.Y+I.f,o.c,o.pop)}
