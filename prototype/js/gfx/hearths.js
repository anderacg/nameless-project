'use strict';
/* ---------- a building's fire burning (the owner, 2026-12-04: "The blacksmith building need more detail, especially that anvil
   looking and fire in the building"): the fire painted in a building's model (its pixels of flame: a smithy's hearth, engine/model.js
   FORGE's o O f F; a forge hall's or a yurt's bed of embers) burns. Each of its pixels' heat wanders on the noise of the clock and its
   place, so its flames lick and its coals breathe; a tongue now and then over its top; sparks leap from it and die; a warm glow over
   its mouth; at night its light queued with the windows' (nightlights.js nlPush: their cap). Drawing only: never Math.random (a hash
   of the lot and the clock); only in your sight, built, on the screen. HEARTHS its numbers; on false (or FLAMES off): the fire as
   painted ---------- */
/* HEARTHS: on; rate: how fast a pixel's heat wanders; swing: how far (steps of FLAMES.ramp) either way; heat: each letter's own step
   on the ramp (ember: a bed of embers, no letter); tongue: the share of the time a tongue stands over a column's top; sparks: a fire's
   at once, life s each, rise its picture's px (they stay in its mouth); glow: its glow's strength by day (over its mouth, its reach px a pixel of fire wide); light: its
   light at night, reach px and its ground px below; dusk: the darkness it is queued from */
const HEARTHS={on:true,rate:2.4,swing:1.3,heat:{O:.4,o:1.4,f:2.6,F:3.6,ember:3},tongue:.35,sparks:3,life:.7,rise:6,glow:.18,light:{r:16,g:3},dusk:.1};
const Hearths={lots:new WeakMap(),
  // (a picture's fire: its model's flame pixels [x, y, heat] and each column's top, its box; kept on the picture (_hf): null: none)
  pix(cv,m){if(cv._hf!==undefined)return cv._hf;const N=cv.width,P=m&&m.px;if(!P||!P.m||m.cell!==N)return cv._hf=null;
    const fl=PX.MODEL_MAT.indexOf('flame'),H=HEARTHS.heat,p=[],top=new Map();let x0=N,y0=N,x1=-1,y1=-1;
    for(let i=0;i<N*N;i++){if(P.m[i]!==fl)continue;const x=i%N,y=(i-x)/N,c=P.ch[i]?String.fromCharCode(P.ch[i]):'';p.push([x,y,H[c]??H.ember]);
      if(!top.has(x)||top.get(x)>y)top.set(x,y);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    return cv._hf=p.length?{p,top:[...top],box:[x0,y0,x1-x0+1,y1-y0+1]}:null},
  // (a pixel's step on the ramp at t s: its own heat, the noise of the clock and its place pushing it hotter or cooler)
  step(h,t,id){const R=FLAMES.ramp.length-1;return Math.max(0,Math.min(R,Math.round(h+HEARTHS.swing*2*(fireNoise(t*HEARTHS.rate,id)-.5))))},
  /* a holding's lot, drawn at (bx, by) bn px square from its picture s (structures.js holdingEnts, in your sight, after its building):
     its fire's pixels each their colour of the moment, its tongues and its sparks, its glow; at night its light */
  draw(t,l,s,bx,by,bn,now=fireTime()){if(!HEARTHS.on||!FLAMES.on||l.st!=='built')return;
    const r=sceneRes(),cv=bn===s.width&&r>1&&s._f&&s._fr===r?s._f:s,F=this.pix(cv,cv._hf===undefined?(cv===s?lotModel(t,l):lotModel(t,l,r)):null);if(!F)return;
    const q=bn/cv.width,[x0,y0,w,h]=F.box;if(bx+(x0+w)*q<-8||bx+x0*q>VW+8||by+(y0+h)*q<-12||by+y0*q>VH+8)return;
    const Q=HEARTHS,R=FLAMES.ramp,id=(l.id|0)*131+7,f=v=>Math.round(v/q)*q;
    for(let j=0;j<F.p.length;j++){const [x,y,hh]=F.p[j];ctx.fillStyle=R[this.step(hh,now,id+j*17)];ctx.fillRect(bx+x*q,by+y*q,q,q)}
    // (its tongues: over each column's top, now and then a pixel or two of its tips' colours)
    for(const [x,y] of F.top){const n=fireNoise(now*Q.rate*1.3,id+x*29);if(n<1-Q.tongue)continue;const k=n>1-Q.tongue/3?2:1;
      for(let i=1;i<=k;i++){ctx.fillStyle=R[Math.min(R.length-1,2+i)];ctx.fillRect(bx+x*q,by+(y-i)*q,q,q)}}
    // (its sparks: each on its own loop, some loops none; from its top they leap, drift and die, a pixel of its picture each)
    const cx=bx+(x0+w/2)*q,cy=by+y0*q;
    for(let k=0;k<Q.sparks;k++){const c=now/Q.life+PX.hash(id,k,81),n=Math.floor(c),u=c-n;if(u>.85||PX.hash(n,k,id+82)<.4)continue;
      ctx.fillStyle=R[Math.min(R.length-2,Math.floor(u*4))];ctx.fillRect(f(cx+(PX.hash(n,k,id+83)-.5)*w*q+(PX.hash(n,k,id+84)-.5)*4*q*u),f(cy-Q.rise*q*u*(1.6-u)),q,q)}
    // (its glow over its mouth: warm, breathing with the fire)
    const n=fireNoise(now*1.1,id),gp=typeof NightMap!=='undefined'&&NightMap.pic(false),gr=Math.max(w,h)*q*1.4;
    if(gp){const a=ctx.globalAlpha,o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*Q.glow*(.7+.6*n);ctx.drawImage(gp,cx-gr,by+(y0+h/2)*q-gr,2*gr,2*gr);ctx.globalCompositeOperation=o;ctx.globalAlpha=a}
    // (at night its light, with the windows' (their cap))
    if(typeof darkness==='function'&&darkness()>Q.dusk&&typeof nlPush==='function'){let L=this.lots.get(l);if(!L)this.lots.set(l,L={id:id+5,p:.2});
      L.x=Math.round(cx);L.y=Math.round(by+(y0+h/2)*q);L.r=Q.light.r;L.g=Math.round((h/2)*q)+Q.light.g;L.s=1;L.k=.5+.3*n;nlPush(L)}}};
const hearthFire=(t,l,s,bx,by,bn)=>Hearths.draw(t,l,s,bx,by,bn);
