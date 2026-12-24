'use strict';
/* ---------- each skill's own look (the owner, 2026-12-01: "Can you also check how other skills effect works and can we improve
   that?"): over today's rings and sparks (battle/abilities.js CAST, herofx.js), a signature for each, in crisp pixels, not more rings.
   Drawn only, as herofx.js is: FXP particles by the real clock, the stream fxr (never Math.random), told by the battle's events
   (cast, land) and a fireball's burst (vfx.js vfxExplode), so no fight goes otherwise and no fingerprint moves.
     whirl: blade crescents spinning round him (arcs of them, r × his reach), grass and dirt flung out (bits);
     leap: where he lands, a crater pressed into the ground (crater r px, life s) and dust thrown up (dust);
     quake: fissures torn out from him, glowing a moment (fissures, life s), spikes of earth heaved up round him (spikes, h px);
     dash: a cut across each foe on his line (cut s, w px);
     volley: a mark on the ground where the arrows will fall (r px, life s);
     fireball: a comet of fire in flight (trail, its puffs), and where it bursts a ring of fire (boom puffs), a scorch (life s), smoke;
     nova: shards of ice burst out of the ground round him (shards, life s), rime left on it (rime life s), the slowed frosted;
     heal: a column of light on him (beam w × h px), a rune round his feet, motes rising from each he mends (motes);
     cry: his shout, arcs out the way he faces (waves), and a flare over each he heartens (flare s);
     banner: the War Banner itself, planted where he stood (h px its pole, cloth px its flag, hang px it hung from its crossbar in the 3D view, wave its flutter, drop s to plant), its
       reach a ring on the ground (was a flat disc in the HUD's frame, off the field on the map).
   With them: a glow over a reach (a nova's) at areaGlow of its strength, and the after-images of a leap or a dash in the man's side's
   colour, not white (vfx.js), so the men in them are not whited out.
   Light (Settings, Battle effects): none of it but the banner, which is the skill itself. Reduced motion: no flutter.
   Each in its school's colour (vfx.js SKILL_SCHOOL: the cry's shout and flares, the banner's reach, the volley's mark, heal's light, a
   chant's), each reach on the ground a circle of it (GROUND_MARK) (the owner, 2026-12-20) */
const SKILL_FX={on:true,areaGlow:.4,
  whirl:{arcs:3,r:1.15,life:.42,bits:10,col:['255,236,170','255,170,140']},
  leap:{crater:{r:15,life:3},dust:8},
  quake:{fissures:7,life:1.8,spikes:12,spikeLife:1,h:[4,8]},
  dash:{cut:.32,w:10},
  volley:{r:30,life:1},
  fireball:{trail:7,boom:12,scorch:{life:4},smoke:5},
  nova:{shards:16,life:1,rime:{life:3.2}},
  heal:{beam:{w:6,h:36,life:.9},rune:1.1,motes:4},
  cry:{waves:3,life:.7,flare:.9},
  banner:{h:26,cloth:[11,8],hang:{w:9,h:12},wave:1.2,drop:.2,back:6,trim:'#e8b94a'},
  wake:{core:.2,wisps:4,fan:1.1,wl:24,amp:.45,run:14,motes:6,drift:1.5},
  chant:{bar:[14,2],runes:12,ring:10,motes:8,reach:14,spin:1.5,col:{}}};
// (particles of these kinds are drawn by solid paint, the rest by light added)
const SKILL_SOLID=new Set(['skBit','skSpike','skChip','skSmoke','skShard']);
const skOn=()=>SKILL_FX.on&&!!B&&!fxLite();
// (a crisp line of w px squares from (x0, y0) to (x1, y1))
function pxLine(x0,y0,x1,y1,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)ctx.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w)}
// (a ragged patch on the ground: r px across, flattened, its edge bumped by the hash of its seed)
function skPatch(x,y,r,seed,fill){ctx.fillStyle=fill;ctx.beginPath();for(let i=0;i<32;i++){const b=i/32*6.283,e=r*(.78+.22*PX.hash(i>>1,seed,61)+.12*PX.hash(i,seed,62));ctx.lineTo(x+Math.cos(b)*e,y+Math.sin(b)*e*GROUND_MARK.sq)}ctx.closePath();ctx.fill()}
// (a puff of smoke or dust: n of them, rising)
const skDust=(x,y,n,col,up=14)=>{for(let i=0;i<n;i++){const b=fxr()*6.283;fxp({k:'skSmoke',x:x+Math.cos(b)*4,y:y+Math.sin(b)*2,sv:[Math.cos(b)*(8+fxr()*14),-(up*.3+fxr()*up*.3)],r:2+fxr()*2,col,life:.8+fxr()*.5,area:true})}};
// a wake of speed (a dash's, a shield's rush; the owner, 2026-12-01: "too straight, can we make it slightly cooler?"): a bright core
// tapering to the head, wisps rippling off it and fanning out toward the tail, sparks shed behind. (x0,y0) the tail, (x1,y1) the head,
// w wide, col at strength f, t the clock (s) its ripple runs by, sd its own (0..1); in the composite 'lighter' (SKILL_FX.wake)
function speedWake(x0,y0,x1,y1,w,col,f,t,sd){const W=SKILL_FX.wake,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<1||f<=0)return;const nx=-dy/L,ny=dx/L,n=Math.max(2,Math.ceil(L/2)),A=v=>Math.max(0,Math.min(1,v)).toFixed(2);
  // (the wisps, each a smooth ripple from its own tail to the head, the outer ones fanning wider behind)
  for(let k=0;k<W.wisps;k++){const side=k/(W.wisps-1)*2-1,h=(sd*7.13+k*.618)%1,inner=Math.abs(side)<.5;let px=null,py=null;
    for(let i=Math.floor(n*(.05+.35*h));i<=n;i++){const u=i/n,back=1-u,off=side*w*.5*(.3+W.fan*back)+Math.sin(u*L/W.wl*6.283-t*W.run+k*1.9+sd*6.283)*w*W.amp*Math.sqrt(back),x=x0+dx*u+nx*off,y=y0+dy*u+ny*off;
      if(px!=null){ctx.fillStyle='rgba('+(inner?'255,255,255':col)+','+A(f*Math.pow(u,.9)*(inner?.6:.85))+')';pxLine(px,py,x,y)}px=x;py=y}}
  // (the core: a thin bright line, thickening to a white head)
  for(let i=0;i<=n;i++){const u=i/n,x=x0+dx*u,y=y0+dy*u,c=u>1-W.core?1:0;ctx.fillStyle='rgba(255,255,255,'+A(f*u*u)+')';for(let j=-c;j<=c;j++)ctx.fillRect(Math.round(x+nx*j),Math.round(y+ny*j),2,1)}
  // (sparks shed behind, drifting out and up)
  for(let k=0;k<W.motes;k++){const h=(sd*3.7+k*.381)%1,u=.1+.6*h,dr=(t*W.drift+h)%1,off=(k%2?1:-1)*w*(.4+dr*1.2);ctx.fillStyle='rgba('+col+','+A(f*(1-dr)*.9)+')';ctx.fillRect(Math.round(x0+dx*u+nx*off),Math.round(y0+dy*u+ny*off-dr*3),1,1)}}
// what each cast leaves (u the caster; d the cast: at, where it aims; st, its state; A, the ability as it casts it, r its reach)
const SKILL_CAST={
  whirl(u){const S=SKILL_FX.whirl,r=((u.s.reach||12)+12)*S.r,c=u.team?S.col[1]:S.col[0];for(let i=0;i<S.arcs;i++)fxp({k:'skArc',x:u.x,y:u.y-fxUp(6),fol:u,r,a:i/S.arcs*6.283,col:c,life:S.life});
    for(let i=0;i<S.bits;i++){const b=fxr()*6.283,v=40+fxr()*60;fxp({k:'skBit',x:u.x+Math.cos(b)*r*.5,y:u.y+Math.sin(b)*r*.2,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.4,z:1,vz:30+fxr()*40,g:220,col:fxr()<.6?'#5a7a2e':'#7a6040',life:.7,area:true})}},
  quake(u,d){const S=SKILL_FX.quake,R=50*d.A.r;
    for(let i=0;i<S.fissures;i++){const b=i/S.fissures*6.283+fxr()*.5,pts=[[0,0]];let x=0,y=0;const L=R*(.6+fxr()*.4);for(let s=1;s<=5;s++){const d=L*s/5,j=(fxr()-.5)*.5;x=Math.cos(b+j)*d;y=Math.sin(b+j)*d*GROUND_MARK.sq;pts.push([x,y])}
      fxp({k:'skFissure',x:u.x,y:u.y,pts,life:S.life,area:true})}
    for(let i=0;i<S.spikes;i++){const b=fxr()*6.283,d=R*(.35+fxr()*.6);fxp({k:'skSpike',x:u.x+Math.cos(b)*d,y:u.y+Math.sin(b)*d*GROUND_MARK.sq,h:S.h[0]+fxr()*(S.h[1]-S.h[0]),del:d/R*.25,life:S.spikeLife+d/R*.25,area:true})}
    skDust(u.x,u.y,6,'170,150,120',18)},
  dash(u,d){const S=SKILL_FX.dash,D=d.st&&d.st.dash;if(!D)return;const dx=D.tx-D.sx,dy=D.ty-D.sy,L=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
    // (the foes on his line, as they stand now: read, never touched)
    for(const e of foesOf(u)){const t=((e.x-D.sx)*dx+(e.y-D.sy)*dy)/L/L;if(t<0||t>1)continue;const off=Math.abs((e.y-D.sy)*dx-(e.x-D.sx)*dy)/L;if(off>16)continue;
      fxp({k:'skCut',x:e.x,y:bodyY(e,FX_BODY.swing),fol:e,a:a+(fxr()<.5?.9:-.9),w:S.w,del:t*D.dur,life:S.cut+t*D.dur})}},
  volley(u,d){const S=SKILL_FX.volley,c=d.at||(u.hero?aimPoint(130):null);if(c)fxp({k:'skMark',x:c.x,y:c.y,r:S.r*d.A.r,life:S.life,area:true})},
  nova(u,d){const S=SKILL_FX.nova,R=60*d.A.r;
    for(let i=0;i<S.shards;i++){const b=i/S.shards*6.283+fxr()*.3,d=R*(.3+fxr()*.65),x=u.x+Math.cos(b)*d,y=u.y+Math.sin(b)*d*GROUND_MARK.sq,del=d/R*.2;
      fxp({k:'skShard',x,y,h:5+fxr()*6,lean:Math.round(Math.cos(b)*1.5),del,life:S.life+del,area:true});
      for(let k=0;k<3;k++){const c=b+(fxr()-.5)*1.6,v=20+fxr()*30;fxp({k:'skChip',x,y,cv:[Math.cos(c)*v,Math.sin(c)*v*.45,30+fxr()*40],del:del+S.life*.6,life:del+S.life*.6+.5,area:true})}}
    fxp({k:'skRime',x:u.x,y:u.y,r:R*.6,seed:fxr()*99|0,life:S.rime.life,area:true})},
  heal(u,d){const S=SKILL_FX.heal,R=90*d.A.r;fxp({k:'skBeam',x:u.x,y:u.y,fol:u,w:S.beam.w,h:S.beam.h,life:S.beam.life});fxp({k:'skRune',x:u.x,y:u.y,fol:u,r:13,life:S.rune});
    for(const o of [u,...alliesOf(u).filter(o=>Math.hypot(o.x-u.x,o.y-u.y)<R)])for(let i=0;i<S.motes;i++){const del=fxr()*.4;fxp({k:'skMote',x:o.x+fxUp((fxr()-.5)*8),y:o.y-fxUp(fxr()*4),fol:o,rise:16+fxr()*10,del,life:.7+del,col:fxr()<.7?schoolCol('heal'):'255,240,160'})}},
  cry(u){const S=SKILL_FX.cry;for(let i=0;i<S.waves;i++)fxp({k:'skShout',x:u.x+fxUp((u.face||1)*3),y:bodyY(u,.8),fol:u,f:u.face||1,del:i*.12,life:S.life+i*.12});
    for(const o of B.units)if(o!==u&&o.hp>0&&battleFriend(o,u)&&o.buffT>0)fxp({k:'skFlare',x:o.x,y:bodyY(o,1)-fxUp(2),fol:o,del:fxr()*.25,life:S.flare})},
  banner(u){const S=SKILL_FX.banner,pb=Banners.of(u);if(pb)BANNER_AT.set(pb,performance.now()/1000);for(let i=0;i<6;i++){const b=fxr()*6.283;fxp({k:'skSmoke',x:u.x+Math.cos(b)*3,y:u.y+Math.sin(b),sv:[Math.cos(b)*(14+fxr()*10),-3],r:2,col:'190,170,130',del:S.drop,life:S.drop+.6,area:true})}}};
// a leap's landing: the crater, dust
function skillLand(u,r){const S=SKILL_FX.leap;fxp({k:'skCrater',x:u.x,y:u.y,r:Math.max(S.crater.r,(r||30)*.45),seed:fxr()*99|0,life:S.crater.life,area:true});skDust(u.x,u.y,S.dust,'180,160,120',20)}
// a fireball's burst (vfx.js vfxExplode): its ring of fire, its scorch, smoke
function skillBurst(x,y,r){if(!skOn()||!FLAMES.on)return;const S=SKILL_FX.fireball;for(let i=0;i<S.boom;i++)fxp({k:'skBoom',x,y,b:i/S.boom*6.283+fxr()*.3,r:r*(.7+fxr()*.4),v:fxr()*4|0,life:.45+fxr()*.15,area:true});
  fxp({k:'skScorch',x,y,r:r*.6,seed:fxr()*99|0,life:S.scorch.life,area:true});skDust(x,y-2,S.smoke,'90,84,78',22)}
battleOn((type,d)=>{if(!skOn()||!d||!d.u)return;if(type==='cast'&&SKILL_CAST[d.id]&&d.A)SKILL_CAST[d.id](d.u,d);if(type==='land')skillLand(d.u,d.r)});
/* ---------- drawing ---------- */
// (each with what is left of its life (a) and how far through it (q), past its delay (del); null before it shows)
function skAge(p){const s=p.age-(p.del||0),L=p.life-(p.del||0);return s<0?null:[1-s/L,s/L,s]}
// on the ground, under the fighters: fissures, crater, scorch, rime, the rune, the volley's mark, the banner's reach
const SK_GROUND=new Set(['skFissure','skCrater','skScorch','skRime','skRune','skMark']),SK_AIR=new Set(['skArc','skBit','skSmoke','skSpike','skShard','skChip','skBoom','skCut','skBeam','skMote','skShout','skFlare']);
function skillFxGround(){if(!B)return;skillBannerGround();specialFxGround();if(!FXP.length||!SKILL_FX.on)return;const sq=GROUND_MARK.sq;ctx.save();fxEach(FXP,p=>{const g=skAge(p);if(!g)return;const [a,q]=g;
  if(p.k==='skFissure'){const n=Math.min(1,q*5)*(p.pts.length-1);ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(46,32,20,'+(Math.min(1,a*2)*.75).toFixed(2)+')';skPath(p,n,2);
    if(q<.5){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,140,50,'+((1-q*2)*.9).toFixed(2)+')';skPath(p,n,1)}}
  else if(p.k==='skCrater'){ctx.globalCompositeOperation='source-over';const f=Math.min(1,a*2.5);skPatch(p.x,p.y,p.r,p.seed,'rgba(60,44,28,'+(.32*f).toFixed(2)+')');skPatch(p.x,p.y,p.r*.55,p.seed+1,'rgba(40,28,18,'+(.3*f).toFixed(2)+')')}
  else if(p.k==='skScorch'){ctx.globalCompositeOperation='source-over';const f=Math.min(1,a*2.5);skPatch(p.x,p.y,p.r,p.seed,'rgba(30,22,16,'+(.4*f).toFixed(2)+')');if(q<.25){ctx.globalCompositeOperation='lighter';skPatch(p.x,p.y,p.r*.5,p.seed+2,'rgba(255,110,40,'+((1-q*4)*.5).toFixed(2)+')')}}
  else if(p.k==='skRime'){ctx.globalCompositeOperation='source-over';const f=Math.min(1,a*2,q*6);skPatch(p.x,p.y,p.r,p.seed,'rgba(214,236,250,'+(.16*f).toFixed(2)+')');skPatch(p.x,p.y,p.r*.6,p.seed+3,'rgba(235,248,255,'+(.14*f).toFixed(2)+')');ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(230,248,255,'+(.8*f).toFixed(2)+')';
    for(let i=0;i<14;i++){const b=PX.hash(i,p.seed,7)*6.283,d=PX.hash(i,p.seed,9)*p.r*.9;if(Math.floor(performance.now()/180+i)%5)ctx.fillRect(Math.round(p.x+Math.cos(b)*d),Math.round(p.y+Math.sin(b)*d*sq),1,1)}}
  else if(p.k==='skRune'){ctx.globalCompositeOperation='lighter';const f=Math.min(1,a*2,q*5),r=p.r*(.8+.2*Math.min(1,q*3)),t=q*2;ctx.fillStyle='rgba('+schoolCol('heal')+','+(.8*f).toFixed(2)+')';
    for(let i=0;i<36;i++){if(i%6===5)continue;const b=i/36*6.283+t;ctx.fillRect(Math.round(p.x+Math.cos(b)*r),Math.round(p.y+Math.sin(b)*r*sq),1,1)}
    for(let i=0;i<6;i++){const b=i/6*6.283-t;ctx.fillRect(Math.round(p.x+Math.cos(b)*r*.6),Math.round(p.y+Math.sin(b)*r*.6*sq),2,1)}}
  else if(p.k==='skMark'){ctx.globalCompositeOperation='lighter';const f=Math.min(1,a*2),r=p.r*(1+.5*Math.max(0,1-q*2.5)),c='rgba('+schoolCol('volley')+','+(.75*f).toFixed(2)+')';ctx.fillStyle=c;
    for(let i=0;i<48;i++){if(i%12>8)continue;const b=i/48*6.283+.13;ctx.fillRect(Math.round(p.x+Math.cos(b)*r),Math.round(p.y+Math.sin(b)*r*sq),1,1)}
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])pxLine(p.x+dx*r*.75,p.y+dy*r*.75*sq,p.x+dx*r*1.08,p.y+dy*r*1.08*sq);ctx.fillRect(Math.round(p.x)-1,Math.round(p.y),3,1)}
  ctx.globalCompositeOperation='source-over'},fxOnMan,p=>SK_GROUND.has(p.k));ctx.restore();artFxGround()}// (the weapon arts': artfx.js)
// (a fissure's path, n of its steps opened, in w px)
function skPath(p,n,w){for(let i=0;i<Math.floor(n);i++){const [x0,y0]=p.pts[i],[x1,y1]=p.pts[i+1],f=Math.min(1,n-i);pxLine(p.x+x0,p.y+y0,p.x+x0+(x1-x0)*f,p.y+y0+(y1-y0)*f,i<2?w:Math.max(1,w-1))}}
// in the air, over the fighters: the rest (light added, but what is solid: SKILL_SOLID)
function skillFxAir(){if(!B)return;if(FXP.length&&SKILL_FX.on){ctx.save();fxEach(FXP,p=>{const g=skAge(p);if(!g)return;const [a,q,s]=g;ctx.globalCompositeOperation=SKILL_SOLID.has(p.k)?'source-over':'lighter';
  if(p.k==='skArc'){const b0=p.a+q*14,R=p.r/worldEffectScale(),N=Math.ceil(1.5*R);for(let i=0;i<N;i++){const t=i/N,b=b0-t*1.5,w=Math.max(1,Math.round(3*(1-t))),r=R*(.75+.25*Math.min(1,q*3));ctx.fillStyle=t<.12?'rgba(255,255,255,'+a.toFixed(2)+')':'rgba('+p.col+','+(a*(1-t)).toFixed(2)+')';
      for(let j=0;j<w;j++)ctx.fillRect(Math.round(p.x+Math.cos(b)*(r-j)),Math.round(p.y+Math.sin(b)*(r-j)*.45),1,1)}}
  else if(p.k==='skBit'){ctx.globalAlpha=Math.min(1,a*2);ctx.fillStyle=p.col;ctx.fillRect(Math.round(p.x),Math.round(p.y-p.z),1,1)}
  else if(p.k==='skSmoke'){ctx.globalAlpha=Math.min(1,a*1.5)*.32;ctx.fillStyle='rgb('+p.col+')';const r=p.r*(1+s*1.2),x=p.x+p.sv[0]*s,y=p.y+p.sv[1]*s;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()}
  else if(p.k==='skSpike'){const up=q<.2?q/.2:q>.75?Math.max(0,1-(q-.75)/.25):1,h=Math.round(p.h*up);if(!h)return;const X=Math.round(p.x),Y=Math.round(p.y);ctx.fillStyle='rgba(30,20,10,.35)';ctx.fillRect(X-2,Y,5,1);
    for(let i=0;i<h;i++){const hw=Math.round((1-i/h)*1.6);ctx.fillStyle='#9a7a54';ctx.fillRect(X-hw,Y-i,hw+1,1);ctx.fillStyle='#5e4630';ctx.fillRect(X+1,Y-i,hw,1)}ctx.fillStyle='#c8a878';ctx.fillRect(X,Y-h,1,1)}
  else if(p.k==='skShard'){const up=q<.15?q/.15:1;if(q>.6)return;const h=Math.round(p.h*up),X=Math.round(p.x),Y=Math.round(p.y);ctx.fillStyle='rgba(40,70,110,.3)';ctx.fillRect(X-1,Y,4,1);
    for(let i=0;i<h;i++){const t=i/h,hw=t<.6?1:0,x=X+Math.round(p.lean*t);ctx.fillStyle='#7cc0ec';ctx.fillRect(x-hw,Y-i,1,1);ctx.fillStyle='#dff4ff';ctx.fillRect(x,Y-i,1,1);if(hw){ctx.fillStyle='#4a90c8';ctx.fillRect(x+1,Y-i,1,1)}}ctx.fillStyle='#ffffff';ctx.fillRect(X+p.lean,Y-h,1,1)}
  else if(p.k==='skChip'){const [vx,vy,vz]=p.cv,z=Math.max(0,vz*s-130*s*s);ctx.globalAlpha=Math.min(1,a*3);ctx.fillStyle=s<.1?'#ffffff':'#bfe6ff';ctx.fillRect(Math.round(p.x+vx*s),Math.round(p.y+vy*s-z),1,1)}
  else if(p.k==='skBoom'){const d=p.r*(.15+.85*Math.sqrt(q)),r=Math.max(1,Math.round(4*(1-q)+1)),pf=firePuff(r,Math.min(3,Math.floor(q*4)),p.v),x=p.x+Math.cos(p.b)*d,y=p.y+Math.sin(p.b)*d*GROUND_MARK.sq-q*6;
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.min(1,a*1.8);ctx.drawImage(pf,Math.round(x)-r-1,Math.round(y)-r-1)}
  else if(p.k==='skCut'){const L=p.w*Math.min(1,q/.25),f=q<.25?1:1-(q-.25)/.75,cx=Math.cos(p.a),cy=Math.sin(p.a);ctx.fillStyle='rgba(255,236,190,'+(f*.8).toFixed(2)+')';pxLine(p.x-cx*L/2,p.y-cy*L/2,p.x+cx*L/2,p.y+cy*L/2,2);
    ctx.fillStyle='rgba(255,255,255,'+f.toFixed(2)+')';pxLine(p.x-cx*L/2,p.y-cy*L/2,p.x+cx*L/2,p.y+cy*L/2)}
  else if(p.k==='skBeam'){const up=Math.min(1,q/.2),f=q<.5?1:1-(q-.5)/.5,h=Math.round(p.h*up),X=Math.round(p.x),Y=Math.round(p.y);
    for(let dx=-p.w;dx<=p.w;dx++){const e=1-Math.abs(dx)/(p.w+1);ctx.fillStyle='rgba('+schoolCol('heal')+','+(f*e*e*.55).toFixed(2)+')';ctx.fillRect(X+dx,Y-h,1,h)}ctx.fillStyle='rgba(255,255,230,'+(f*.7).toFixed(2)+')';ctx.fillRect(X,Y-h,1,h)}
  else if(p.k==='skMote'){const y=Math.round(p.y-p.rise*q),x=Math.round(p.x),f=Math.min(1,a*2);ctx.fillStyle='rgba('+p.col+','+f.toFixed(2)+')';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}
  else if(p.k==='skShout'){const d=4+26*q,f=a;ctx.fillStyle='rgba('+schoolCol('cry')+','+(f*.85).toFixed(2)+')';for(let i=-6;i<=6;i++){const b=i/6*.7;ctx.fillRect(Math.round(p.x+p.f*Math.cos(b)*d),Math.round(p.y+Math.sin(b)*d*.8),1,1)}}
  else if(p.k==='skFlare'){const y=Math.round(p.y-q*6),x=Math.round(p.x);ctx.fillStyle='rgba('+schoolCol('cry')+','+a.toFixed(2)+')';ctx.fillRect(x-2,y+2,1,1);ctx.fillRect(x-1,y+1,1,1);ctx.fillRect(x,y,1,1);ctx.fillRect(x+1,y+1,1,1);ctx.fillRect(x+2,y+2,1,1);ctx.fillStyle='rgba(255,255,220,'+a.toFixed(2)+')';ctx.fillRect(x,y,1,1)}
  ctx.globalAlpha=1},fxOnMan,p=>SK_AIR.has(p.k));ctx.restore();artFxAir()}// (the weapon arts': artfx.js)
  skillBannerAir();specialFxAir();skillChantAir()}
/* ---------- the War Banners (B.banners, one a side, battle/abilities.js Banners: each its point, reach r, time left t, side) ---------- */
const BANNER_AT=new WeakMap();
// (since it was planted, s, by the real clock; and how it fades in its last second)
function bannerNow(b){let t0=BANNER_AT.get(b);if(t0==null)BANNER_AT.set(b,t0=performance.now()/1000-1);return[performance.now()/1000-t0,Math.min(1,Math.max(0,b.t))]}
// its reach on the ground: a faint field and a rim of dashes turning slowly
function skillBannerGround(){for(const b of B.banners||[])bannerGround(b)}
function bannerGround(b){const [s,f]=bannerNow(b),S=SKILL_FX.banner;if(s<S.drop)return;const L=fieldLift(b.x,b.y),pu=.5+.5*Math.sin(s*3),r=b.r*Math.min(1,(s-S.drop)/.3+.2),sq=GROUND_MARK.sq,col=schoolCol('banner');
  ctx.save();ctx.translate(0,-L);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba('+col+','+((.05+.03*pu)*f).toFixed(3)+')';ctx.beginPath();ctx.ellipse(b.x,b.y,r,r*sq,0,0,6.283);ctx.fill();
  ctx.fillStyle='rgba('+col+','+((.45+.25*pu)*f).toFixed(2)+')';const n=Math.round(r/2);for(let i=0;i<n;i++){if(i%4===3)continue;const a=i/n*6.283+s*.2;ctx.fillRect(Math.round(b.x+Math.cos(a)*r),Math.round(b.y+Math.sin(a)*r*sq),1,1)}ctx.restore()}
// the banner itself: a pole a step behind where he stood (back px), its crossbar and finial, and its flag in its side's colour,
// bordered in gold with a boss at its heart, swallow-tailed, fluttering
/* ---------- a charge or a chant under way (battle/abilities.js chantStep; data/abilities.js SKILL_CHANT): a bar over him filling,
   seen in Light too (the foe's, so you see what is coming); and its look (SKILL_FX.chant): chant, runes turning at his feet and motes
   drawn into his hand round a growing light; draw, a light gathering at his bow hand; raise, a glint on the weapon held high, dust
   stirring as it comes; plant, motes of gold rising round him. Drawn by the clock, nothing kept by the battle ---------- */
const CHANTS=[];
battleOn((type,d)=>{if(type==='chant'&&d&&d.c)CHANTS.push({u:d.u,c:d.c,id:d.id,b:B})});
function skillChantAir(){for(let i=CHANTS.length-1;i>=0;i--){const E=CHANTS[i];if(E.c.done||E.b!==B||E.u.hp<=0)CHANTS.splice(i,1)}if(!CHANTS.length)return;
  const S=SKILL_FX.chant,t=performance.now()/1000,fx=skOn();ctx.save();
  for(const {u,c,id} of CHANTS){const q=Math.max(0,Math.min(1,c.t/c.T)),col=S.col[id]||schoolCol(id,'255,236,170'),f=u.face||1,A=v=>Math.max(0,Math.min(1,v)).toFixed(2);
    if(fx){ctx.globalCompositeOperation='lighter';const hx=u.x+fxUp(4)*f,hy=bodyY(u,FX_BODY.cast);
      if(c.look==='chant'){const R=fxUp(S.ring)*(.6+.4*q);ctx.fillStyle='rgba('+col+','+A(.3+.55*q)+')';
        for(let k=0;k<S.runes;k++){const b=k/S.runes*6.283+t*S.spin,x=Math.round(u.x+Math.cos(b)*R),y=Math.round(u.y+Math.sin(b)*R*.45);k%2?ctx.fillRect(x,y,2,1):ctx.fillRect(x,y-1,1,2)}
        ctx.fillStyle='rgba('+col+','+A(.15+.3*q)+')';for(let k=0;k<24;k++){const b=k/24*6.283-t*S.spin*.6;ctx.fillRect(Math.round(u.x+Math.cos(b)*R*.6),Math.round(u.y+Math.sin(b)*R*.27),1,1)}}
      if(c.look!=='raise'){const n=c.look==='plant'?S.motes+4:S.motes;for(let k=0;k<n;k++){const ph=(t*1.3+k/n)%1;
        if(c.look==='plant'){const b=k*2.4,r=fxUp(10);ctx.fillStyle='rgba('+col+','+A((1-ph)*.9*(.4+.6*q))+')';ctx.fillRect(Math.round(u.x+Math.cos(b)*r*(1-ph*.4)),Math.round(u.y-fxUp(20)*ph+Math.sin(b)*r*.3),1,1);continue}
        const b=k*2.4+ph*3,rr=fxUp(S.reach)*(1-ph)*(c.look==='draw'?.6:1);ctx.fillStyle='rgba('+col+','+A(ph*(.5+.5*q))+')';ctx.fillRect(Math.round(hx+Math.cos(b)*rr),Math.round(hy+Math.sin(b)*rr*.6),1,1)}}
      // (the light gathering: at his hand, or a glint over his raised weapon)
      const gx=c.look==='raise'?u.x+fxUp(2)*f:hx,gy=c.look==='raise'?bodyY(u,1.25):hy;fxGlow(gx,gy,fxUp(2+5*q),.35+.5*q,'#ffffff','rgba('+col+',0)',[.4,'rgba('+col+',.78)']);
      if(c.look==='raise'||c.look==='draw'){const L=Math.round(1+fxUp(4)*q*(.8+.2*Math.sin(t*20)));ctx.fillStyle='rgba(255,255,255,'+A(.4+.6*q)+')';ctx.fillRect(Math.round(gx)-L,Math.round(gy),2*L+1,1);ctx.fillRect(Math.round(gx),Math.round(gy)-L,1,2*L+1)}
      if(c.look==='raise'&&q>.5){ctx.fillStyle='rgba('+col+','+A((q-.5)*.8)+')';for(let k=0;k<6;k++){const b=k/6*6.283+t;ctx.fillRect(Math.round(u.x+Math.cos(b)*fxUp(8)),Math.round(u.y+Math.sin(b)*fxUp(3)),2,1)}}}
    // (the bar: over his head, filling)
    ctx.globalCompositeOperation='source-over';const w=Math.round(fxUp(S.bar[0])),h=Math.max(1,Math.round(fxUp(S.bar[1])/2)),x=Math.round(u.x-w/2),y=Math.round(bodyY(u,1.18));
    ctx.fillStyle='rgba(10,12,18,.65)';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle='rgb('+col+')';ctx.fillRect(x,y,Math.round(w*q),h);if(q>0){ctx.fillStyle='#fff';ctx.fillRect(x+Math.max(0,Math.round(w*q)-1),y,1,h)}}
  ctx.restore()}
// (in the 3D view (map or field) each stands as a model instead: a hung banner on a tall pole, gold-trimmed, in its side's colour, yours with your
//  device (gfx/flags3d.js); G the scene's flags, at(x, y) a fight's point there, [x, y, z, k a px of it]; dropped in, gone down as it fades)
function warBanners3D(G,at){if(!B?.banners||!FLAGS3D.on)return;const S=SKILL_FX.banner;
  for(const b of B.banners){const [s,f]=bannerNow(b),side=sideKey({team:b.team}),[x,y,z,k]=at(b.x-fxUp(S.back),b.y-fxUp(2)),drop=s<S.drop?(1-s/S.drop)*24:0;
    G.stand({k:'banner',col:(SIDE[side]||SIDE.own).plate[0],dev:side==='own'?armyFlag().dev:null},{hang:S.hang},S.h,x,y+(drop-(1-f)*S.h)*k,z,k)}}
const bannerSolid=()=>typeof World3D!=='undefined'&&FLAGS3D.on&&!!World3D.fightP();
function skillBannerAir(){if(!bannerSolid())for(const b of B.banners||[])bannerAir(b)}
function bannerAir(b){const [s,f]=bannerNow(b),S=SKILL_FX.banner,k=worldEffectScale(),drop=s<S.drop?Math.round((1-s/S.drop)*24):0,[cw,ch]=S.cloth,H=S.h,pl=(SIDE[sideKey({team:b.team})]||SIDE.own).plate,still=reducedMotion(),bx=b.x-fxUp(S.back),by=b.y-fxUp(2);
  ctx.save();ctx.globalAlpha=f;ctx.translate(Math.round(bx),Math.round(by-fieldLift(bx,by)));ctx.scale(k,k);ctx.translate(0,-drop);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-2,0,5,1);ctx.fillStyle='#4a3018';ctx.fillRect(0,-H,1,H+1);ctx.fillStyle='#7a5430';ctx.fillRect(-1,-H,1,H-2);
  ctx.fillStyle='#4a3018';ctx.fillRect(-1,-H+1,cw+2,1);ctx.fillStyle=S.trim;ctx.fillRect(-1,-H-2,3,1);ctx.fillRect(0,-H-3,1,3);
  const mx=Math.floor((cw-3)/2),my=Math.floor(ch/2);
  for(let x=0;x<cw;x++){const w=still?0:Math.round(Math.sin(s*6-x*.7)*S.wave*(x/cw)),cut=x>=cw-3?x-(cw-4):0,top=-H+2+w;
    for(let y=0;y<ch;y++){if(cut&&Math.abs(y-(ch-1)/2)<cut)continue;const edge=y===0||y===ch-1||x===0,boss=Math.abs(x-mx)+Math.abs(y-my)<=1;
      ctx.fillStyle=edge?S.trim:boss?(x===mx&&y===my?'#fff2c0':S.trim):w<0?pl[2]:w>0?pl[1]:pl[0];ctx.fillRect(x+1,top+y,1,1)}}
  ctx.restore()}
// (an after-image of a man (vfx.js ghost): his figure in his side's colour, kept with it)
function skTint(src,col){const k='_t'+col;if(src[k])return src[k];const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return src[k]=c}
// (a fireball in flight: a comet of fire puffs behind its head; true if drawn so (render.js, its magic bolts))
const BOLT_TRAIL=new WeakMap();
function skillBolt(a){if(!SKILL_FX.on||!FLAMES.on||!(a.src&&a.src.splash>=28))return false;let T=BOLT_TRAIL.get(a);if(!T)BOLT_TRAIL.set(a,T=[]);T.unshift([a.x,a.y]);T.length=Math.min(T.length,SKILL_FX.fireball.trail);
  const fl=Math.floor(performance.now()/70)%4;ctx.save();effectTransform(a.x,a.y);for(let i=T.length-1;i>=0;i--){const r=Math.max(1,4-Math.round(i*.6)),pf=firePuff(r,Math.min(3,1+Math.floor(i/2)),(fl+i)%4);ctx.globalAlpha=1-i/T.length*.6;ctx.drawImage(pf,Math.round(T[i][0])-r-1,Math.round(T[i][1])-r-1)}
  ctx.globalAlpha=1;const pf=firePuff(4,0,fl);ctx.drawImage(pf,Math.round(a.x)-5,Math.round(a.y)-5);ctx.fillStyle='#ffffff';ctx.fillRect(Math.round(a.x)-1,Math.round(a.y)-1,2,2);ctx.restore();return true}
// (on a man slowed by frost: rime at his feet, a glint now and then; render.js drawUnit, with the armour's glint)
// (and a weapon art's marks: artfx.js artMark; a net or vines on the pinned: specialfx.js specialMark)
function skillMark(u,x,y,h){if(u.art){artMark(u,x,y,h);if(u.art.pin&&u.art.pin.k)specialMark(u,x,y,h)}if(!SKILL_FX.on||!(u.slow>0)||u.hp<=0||fxLite())return;const t=performance.now()/1000,id=u.id|0;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(170,220,255,.55)';
  ctx.fillRect(Math.round(x)-3,Math.round(y),2,1);ctx.fillRect(Math.round(x)+2,Math.round(y),2,1);if(Math.floor(t*4+id)%6===0){ctx.fillStyle='#ffffff';ctx.fillRect(Math.round(x)+(id%5)-2,Math.round(y-h*.5),1,1)}ctx.restore()}
