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
   light at night, reach px and its ground px below; dusk: the darkness it is queued from; flare: worked (its bellows: a smith at it,
   world/townfolk.js), t s hotter by k steps; solid: in the 3D view, where
   it is coals and a flame in a hollow hearth (Hearths burn, fire3d.js hearth): heap: its coals' height by their bed's half width;
   breathe: how fast they glow and dim; flame: its size by its bed's (k; min, max) and the share of its hearth's height it may fill
   (room); side: the smaller flames beside it (at: how far along the bed, k: their size); flare: worked, how much brighter its coals
   and bigger its flame; light: its light at night (up: px over its bed) */
const HEARTHS={on:true,flare:{t:.3,k:1.2},rate:2.4,swing:1.3,heat:{O:.4,o:1.4,f:2.6,F:3.6,ember:3},tongue:.35,sparks:3,life:.7,rise:6,glow:.18,light:{r:16,g:3},dusk:.1,
  solid:{heap:.55,breathe:1.1,flame:{k:.22,min:.26,max:.85,room:.95},side:{at:.55,k:.6},flare:{glow:.35,k:.3},light:{r:26,s:.9,up:2}}};
const Hearths={lots:new WeakMap(),worked:new WeakMap(),
  // (a picture's fire: its model's flame pixels [x, y, heat] and each column's top, its box, its foot (the row the wall under its
  // middle ends on: where one stands at it); kept on the picture (_hf): null: none)
  pix(cv,m){if(cv._hf!==undefined)return cv._hf;const N=cv.width,P=m&&m.px;if(!P||!P.m||m.cell!==N)return cv._hf=null;
    const fl=PX.MODEL_MAT.indexOf('flame'),H=HEARTHS.heat,p=[],top=new Map();let x0=N,y0=N,x1=-1,y1=-1;
    for(let i=0;i<N*N;i++){if(P.m[i]!==fl)continue;const x=i%N,y=(i-x)/N,c=P.ch[i]?String.fromCharCode(P.ch[i]):'';p.push([x,y,H[c]??H.ember]);
      if(!top.has(x)||top.get(x)>y)top.set(x,y);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    return cv._hf=p.length?{p,top:[...top],box:[x0,y0,x1-x0+1,y1-y0+1],foot:this.foot(P,N,(x0+x1)>>1,y1)}:null},
  // (a picture's anvil: its bright face's pixels (the top 'steel': engine/model.js PROP.anvil), the first one's and those near it,
  // [x0, y0, x1, y1], and its foot; kept on the picture (_av): null: none)
  anvil(cv,m){if(cv._av!==undefined)return cv._av;const N=cv.width,P=m&&m.px;if(!P||!P.F||m.cell!==N)return cv._av=null;let a=null;
    for(let i=0;i<N*N;i++){const f=P.fi[i]>=0&&P.F[P.fi[i]];if(!f||f.mat!=='steel')continue;const x=i%N,y=(i-x)/N;
      if(!a)a=[x,y,x,y];else if(Math.abs(x-a[0])<10&&Math.abs(y-a[1])<6){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y)}}
    return cv._av=a?{face:a,foot:this.foot(P,N,(a[0]+a[2])>>1,a[3])}:null},
  // (where model m has its anvil (its bright top) or its fire (its forge's painted mouth), k, whichever way it faces: {x, y: its ground
  // on the picture (world/march.js modelOffset), z: how high, r: half as wide as it is, n: the way out of the wall it is in}, px of its
  // picture; the first, as anvil() takes; null: none)
  seat(m,k){const F=m.px&&m.px.F,off=F&&modelOffset(m);if(!off)return null;
    if(k==='anvil'){const f=F.find(f=>f.mat==='steel'&&f.cls==='top');if(!f)return null;const P=f.P,c=i=>P.reduce((s,p)=>s+p[i],0)/P.length,x=c(0);return{x:x+off[0],y:c(1)+off[1],z:c(2),r:Math.max(...P.map(p=>Math.abs(p[0]-x))),n:[0,0]}}
    for(const f of F){if(f.cls!=='wall'||!f.eu||!f.O||!f.n)continue;const d=(f.dec||[]).find(d=>BUILD3D.hearth.kinds.test(d.kind));if(!d)continue;const a=(d.u0+d.w/2-(f.uo||0))/f.su;
      return{x:f.O[0]+f.eu[0]*a+off[0],y:f.O[1]+f.eu[1]*a+off[1],z:f.O[2]+d.h/2,r:0,n:Build3D.way(f)}}
    return null},
  // (the row a column's run of drawn pixels from y down ends on)
  foot(P,N,x,y){while(y+1<N&&P.fi[(y+1)*N+x]>=0)y++;return y},
  // (a lot's fire worked at now s (its bellows): hotter a while)
  work(l,now=fireTime()){this.worked.set(l,now)},
  // (a pixel's step on the ramp at t s: its own heat, the noise of the clock and its place pushing it hotter or cooler)
  step(h,t,id){const R=FLAMES.ramp.length-1;return Math.max(0,Math.min(R,Math.round(h+HEARTHS.swing*2*(fireNoise(t*HEARTHS.rate,id)-.5))))},
  // (a lot's fire and the picture it is of, as its picture s is drawn (at the scene's px, bn its world px): null, none)
  of(t,l,s,bn){const r=sceneRes(),cv=bn===s.width&&r>1&&s._f&&s._fr===r?s._f:s,F=this.pix(cv,cv._hf===undefined?(cv===s?lotModel(t,l):lotModel(t,l,r)):null);return F?{cv,F}:null},
  // (how hard a lot's bellows blow at now s, 1 to 0)
  blown(l,now){const Q=HEARTHS,wk=now-(this.worked.get(l)??-1e9);return wk>=0&&wk<Q.flare.t?1-wk/Q.flare.t:0},
  /* a lot's fires in the 3D view (o: its building laid, buildings3d.js Lots3D): coals and a flame standing in each of its hearths,
     its braziers, its fire pits (build3d.js hearthsOf), burning by day too; at night the largest one's light, with the windows'.
     (the owner, 2026-12-23: "can you actually fix blacksmith forge or fire not like a flat picture": its painted fire had stood
     before its wall as a card) */
  burn(l,o,now=fireTime()){const L=o.mesh.userData.hearths;if(!HEARTHS.on||!FLAMES.on||l.st!=='built'||!L?.length)return;
    const S=HEARTHS.solid,F=World3D.fires,p=o.mesh.position,id=(l.id|0)*131+7,hot=this.blown(l,now);
    L.forEach((h,i)=>F.hearth(p.x+h.x,p.y+h.y,p.z+h.z,h,id+i*97,hot));
    if(typeof NL_ON==='function'&&NL_ON()&&darkness()>HEARTHS.dusk){const h=L[0];F.light(p.x+h.x,p.y+h.y+S.light.up,p.z+h.z,id+5,S.light.r,S.light.s,true)}},
  /* a holding's lot, drawn at (bx, by) bn px square from its picture s (structures.js holdingEnts, in your sight, after its building):
     its fire's pixels each their colour of the moment, its tongues and its sparks, its glow; at night its light */
  draw(t,l,s,bx,by,bn,now=fireTime()){if(!HEARTHS.on||!FLAMES.on||l.st!=='built')return;
    const O=this.of(t,l,s,bn);if(!O)return;const {cv,F}=O;
    const q=bn/cv.width,[x0,y0,w,h]=F.box;if(bx+(x0+w)*q<-8||bx+x0*q>VW+8||by+(y0+h)*q<-12||by+y0*q>VH+8)return;
    const Q=HEARTHS,R=FLAMES.ramp,id=(l.id|0)*131+7,f=v=>Math.round(v/q)*q,hot=Q.flare.k*this.blown(l,now);
    for(let j=0;j<F.p.length;j++){const [x,y,hh]=F.p[j];ctx.fillStyle=R[this.step(hh-hot,now,id+j*17)];ctx.fillRect(bx+x*q,by+y*q,q,q)}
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
    if(typeof NL_ON==='function'&&NL_ON()&&darkness()>Q.dusk){let L=this.lots.get(l);if(!L)this.lots.set(l,L={nl:'forge',id:id+5,p:.2});// (one of the holdings' lights: nightlights.js, their cap)
      L.x=Math.round(cx);L.y=Math.round(by+(y0+h/2)*q);L.r=Q.light.r;L.g=Math.round((h/2)*q)+Q.light.g;L.s=1;L.k=.5+.3*n;nlPush(L)}}};
const hearthFire=(t,l,s,bx,by,bn)=>Hearths.draw(t,l,s,bx,by,bn);
