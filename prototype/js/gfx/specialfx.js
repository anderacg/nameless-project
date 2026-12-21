'use strict';
/* ---------- the special units' looks in battle (battle/specials.js; data/specials.js SPECIALS): in skillfx.js's way, crisp pixels,
   drawn only: FXP particles by the real clock and the stream fxr (never Math.random), told by the battle's events (cast, bond),
   nothing kept by the battle. What you must see to fight it is drawn in Light too: a rune on the ground, the tamer's chain, a net or
   vines on the pinned; the rest (a howl's waves, a blessing's motes, a hart called, a pack scattering) none with Battle effects
   Light (skOn). What each leaves (SPECIAL_FX its numbers):
     rune: a ring on the ground in the rune's glow, its rim turning (spin), glyphs round it lit by turns, a faint field inside, fading
       in its last second; where it is struck, dust and a ring;
     chain: from the tamer's fist to the bear's neck, links of two tones (link px), sagging by its length (sag);
     net: a mesh over the pinned man's body, weighted at its foot; vines: tendrils winding up his legs, leaves on them, swaying;
     howl: his howl's waves out from his head (a War Cry's), a flare over each wolf spurred;
     bless: a ring of light out to its reach, motes rising off each man warded;
     call: leaves and green dust where the hart comes; vines: leaves burst up round the rooted;
     bond: a pack scattering, dust at each beast's feet; a beast breaking loose, its chain's links flung off;
     raise: a Necromancer's risen, a violet ring and motes where they stand up (data/undead.js) ---------- */
const SPECIAL_FX={rune:{col:'255,150,60',glyphs:8,spin:.6},chain:{sag:.18,most:8,link:2,col:['#b8bec8','#6a707c']},net:{col:'#d8ccb0',knot:'#8a7a58'},
  vines:{col:['#4a9a5a','#2e6a40'],leaf:'#8cd590'},howl:{waves:3,life:.8,flare:.9},bless:{motes:3,ring:.8},call:{leaves:10},
  chant:{howl:'255,176,112',bless:'255,242,176',rune:'255,150,60',call:'168,232,144',vines:'140,220,120',raise:'200,160,255'}};
Object.assign(SKILL_FX.chant.col,SPECIAL_FX.chant);
// (leaves thrown up round (x, y), n of them)
const spLeaves=(x,y,n)=>{const V=SPECIAL_FX.vines;for(let i=0;i<n;i++){const b=fxr()*6.283,v=30+fxr()*40;fxp({k:'skBit',x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.4,z:1,vz:30+fxr()*40,g:200,col:fxr()<.5?V.col[0]:V.leaf,life:.8,area:true})}};
// what each cast leaves (d: its event, with what its cast told: battle/specials.js SPECIAL_CAST)
const SPECIAL_LOOK={
  howl(u,d){const S=SPECIAL_FX.howl;for(let i=0;i<S.waves;i++)fxp({k:'skShout',x:u.x+fxUp((u.face||1)*3),y:bodyY(u,.9),fol:u,f:u.face||1,del:i*.12,life:S.life+i*.12});
    for(const o of d.men||[])if(o!==u)fxp({k:'skFlare',x:o.x,y:bodyY(o,1)-fxUp(2),fol:o,del:fxr()*.25,life:S.flare})},
  bless(u,d){const S=SPECIAL_FX.bless;waRing(u.x,u.y,d.r||fxUp(60),'255,240,180');
    for(const o of d.men||[])for(let i=0;i<S.motes;i++){const del=fxr()*.4;fxp({k:'skMote',x:o.x+fxUp((fxr()-.5)*8),y:o.y-fxUp(fxr()*4),fol:o,rise:16+fxr()*10,del,life:.7+del,col:'255,244,200'})}},
  rune(u,d){const z=d.z;if(!z)return;waRing(z.x,z.y,z.r,SPECIAL_FX.rune.col);skDust(z.x,z.y,6,'170,140,100',14);waBits(z.x,z.y,6,['#8a7458','#5e4c38'],50,40)},
  call(u,d){for(const h of d.men||[]){skDust(h.x,h.y,5,'150,190,120',12);spLeaves(h.x,h.y,SPECIAL_FX.call.leaves)}},
  vines(u,d){const e=d.e;if(!e)return;spLeaves(e.x,e.y,8);waRing(e.x,e.y,fxUp(10),'140,220,120')},
  // (a Necromancer's Raise Dead: a violet ring where the fallen lay, dust and motes rising off the risen: data/undead.js)
  raise(u,d){for(const o of d.men||[]){waRing(o.x,o.y,fxUp(12),'168,120,232');skDust(o.x,o.y,6,'150,140,120',14);for(let i=0;i<4;i++){const del=fxr()*.4;fxp({k:'skMote',x:o.x+fxUp((fxr()-.5)*8),y:o.y-fxUp(fxr()*4),fol:o,rise:18+fxr()*10,del,life:.8+del,col:'200,160,255'})}}}};
battleOn((type,d)=>{if(!skOn()||!d||!d.u)return;if(type==='cast'&&SPECIAL_LOOK[d.id])SPECIAL_LOOK[d.id](d.u,d);
  if(type==='bond')for(const b of d.men||[]){skDust(b.x,b.y,4,'170,150,120',14);if(d.how==='loose')waBits(b.x,bodyY(b,.7),6,SPECIAL_FX.chain.col,60,50)}});
/* ---------- on the ground: the runes lying on the field (B.specials zones), drawn in Light too, as the War Banner's reach is; a circle
   of its reach (vfx.js GROUND_MARK) ---------- */
function specialFxGround(){const F=B&&B.specials;if(!F||!F.zones.length)return;const S=SPECIAL_FX.rune,sq=GROUND_MARK.sq,t=performance.now()/1000,lite=fxLite(),k=Math.max(1,Math.round(worldEffectScale()));ctx.save();
  for(const z of F.zones){const f=Math.max(0,Math.min(1,z.t,(z.T-z.t)*4+.3)),r=z.r,L=fieldLift(z.x,z.y),A=v=>Math.max(0,Math.min(1,v*f)).toFixed(2);ctx.save();ctx.translate(0,-L);ctx.globalCompositeOperation=lite?'source-over':'lighter';
    ctx.fillStyle='rgba('+S.col+','+A(.08)+')';ctx.beginPath();ctx.ellipse(z.x,z.y,r,r*sq,0,0,6.283);ctx.fill();
    // (the rim: dashes turning slowly)
    const n=Math.max(16,Math.round(r*1.5));ctx.fillStyle='rgba('+S.col+','+A(.75)+')';for(let i=0;i<n;i++){if(i%5===4)continue;const b=i/n*6.283+t*S.spin;ctx.fillRect(Math.round(z.x+Math.cos(b)*r),Math.round(z.y+Math.sin(b)*r*sq),k,k)}
    // (the glyphs: little runes of 3 × 3 by their hash, the one lit turning round)
    const lit=Math.floor(t*4)%S.glyphs;for(let i=0;i<S.glyphs;i++){const b=i/S.glyphs*6.283-t*S.spin*.5,gx=Math.round(z.x+Math.cos(b)*r*.68),gy=Math.round(z.y+Math.sin(b)*r*.68*sq);
      ctx.fillStyle=i===lit?'rgba(255,240,200,'+A(1)+')':'rgba('+S.col+','+A(.6)+')';for(let j=0;j<9;j++)if(PX.hash(i,j,77)>.45)ctx.fillRect(gx+(j%3-1)*k,gy+(Math.floor(j/3)-1)*k,k,k)}
    ctx.restore()}
  ctx.restore()}
/* ---------- in the air: a tamer's chain to each beast he leads (drawn in Light too) ---------- */
function specialFxAir(){const F=B&&B.specials;if(!F||!F.bonds.length)return;const S=SPECIAL_FX.chain,k=Math.max(1,Math.round(worldEffectScale()));ctx.save();
  for(const x of F.bonds){if(x.state!=='led'||!x.K||x.K.lose!=='loose'||x.m.hp<=0)continue;const m=x.m,f=m.face||1,ax=m.x+fxUp(3)*f,ay=bodyY(m,FX_BODY.swing)-fieldLift(m.x,m.y);
    for(const b of x.live()){const bf=b.face||1,bx=b.x+fxUp(6)*bf,by=bodyY(b,.75)-fieldLift(b.x,b.y),d=Math.hypot(bx-ax,by-ay),sag=Math.min(d*S.sag,fxUp(S.most)),n=Math.max(2,Math.ceil(d/k));
      for(let i=0;i<=n;i++){const q=i/n,px=ax+(bx-ax)*q,py=ay+(by-ay)*q+Math.sin(Math.PI*q)*sag;ctx.fillStyle=S.col[Math.floor(i/S.link)%2];ctx.fillRect(Math.round(px),Math.round(py),k,k)}}}
  ctx.restore()}
/* ---------- on a pinned man (skillfx.js skillMark, in his figure's pixels): a net over him, or vines round his legs; drawn in Light too ---------- */
function specialMark(u,x,y,h){const p=u.art.pin;if(!p||u.hp<=0)return;const X=Math.round(x),Y=Math.round(y),t=performance.now()/1000,id=u.id|0;ctx.save();
  if(p.k==='net'){const S=SPECIAL_FX.net,w=Math.max(4,Math.round(h*.32)),top=Y-Math.round(h*.85);ctx.fillStyle=S.col;
    for(let yy=top;yy<=Y;yy++)for(let xx=-w;xx<=w;xx++){const a=xx+yy,b=xx-yy;if((a%3+3)%3===0||(b%3+3)%3===0)if(Math.abs(xx)<=w-Math.max(0,top+2-yy))ctx.fillRect(X+xx,yy,1,1)}
    ctx.fillStyle=S.knot;for(const dx of [-w,-Math.round(w/3),Math.round(w/3),w])ctx.fillRect(X+dx,Y,1,1)}
  else if(p.k==='vines'){const S=SPECIAL_FX.vines,hh=Math.round(h*.45);for(let s=0;s<3;s++)for(let i=0;i<hh;i++){const sw=Math.sin(i*.7+s*2.1+t*2+id)*2.5;ctx.fillStyle=S.col[(i+s)%2];ctx.fillRect(Math.round(X+sw+(s-1)*2),Y-i,1,1);
      if(i%4===2){ctx.fillStyle=S.leaf;ctx.fillRect(Math.round(X+sw+(s-1)*2+(s%2?1:-1)),Y-i,1,1)}}}
  ctx.restore()}
