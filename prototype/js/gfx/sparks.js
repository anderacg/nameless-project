'use strict';
/* ---------- the small things of a fight, shaped (the owner, 2027-01-01: "Improve the effects like spark or small metal hitting each
   other etc. like now they seems to be squared"): each was a px of the figures' drawing, a square three times the field's px in a fight
   on the map. First the shapes the effects share (vfx.js, herofx.js, skillfx.js, artfx.js, fire.js), painted in the fillStyle set but
   where a colour is given; then the sparks steel throws off steel (Sparks) ---------- */
// (a round dot; fxPuff: a soft ball of dust or smoke, its colour 'r,g,b' at strength a)
const fxSize=p=>p.area?worldEffectScale():1;// (a figure's px, for a bit flung over the ground: one on a man is drawn at his size already, fxEach)
function fxDot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()}
const fxPuff=(x,y,r,col,a)=>fxGlow(x,y,r*1.25,a,'rgb('+col+')','rgba('+col+',0)',[.45,'rgba('+col+',.72)']);
// (a streak from its tail (x0, y0) to its head (x1, y1), pointed at both ends, w at its widest, which is at of the way along it)
function fxSpindle(x0,y0,x1,y1,w,at=.72){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);if(l<.01){fxDot(x1,y1,w/2);return}const nx=-dy/l*w,ny=dx/l*w,mx=x0+dx*at,my=y0+dy*at;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx+nx,my+ny,x1,y1);ctx.quadraticCurveTo(mx-nx,my-ny,x0,y0);ctx.fill()}
// (a stroke of even width, its ends cut to a point)
function fxBar(x0,y0,x1,y1,w=1){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);if(l<.01){fxDot(x1,y1,w/2);return}const e=Math.min(l/2,w)/l,nx=-dy/l*w/2,ny=dx/l*w/2;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+dx*e+nx,y0+dy*e+ny);ctx.lineTo(x1-dx*e+nx,y1-dy*e+ny);ctx.lineTo(x1,y1);ctx.lineTo(x1-dx*e-nx,y1-dy*e-ny);ctx.lineTo(x0+dx*e-nx,y0+dy*e-ny);ctx.closePath();ctx.fill()}
/* a tooth from its root (x0, y0), w broad there, to its point (x1, y1), bent b of its length to one side; lit: the colour of its bright
   side, over the one set */
function fxFang(x0,y0,x1,y1,w,b,lit){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(x0+x1)/2+nx*b*l,my=(y0+y1)/2+ny*b*l,h=w/2;
  const side=(p,q)=>{ctx.beginPath();ctx.moveTo(x0+nx*p,y0+ny*p);ctx.quadraticCurveTo(mx+nx*p*.75,my+ny*p*.75,x1,y1);ctx.quadraticCurveTo(mx+nx*q*.75,my+ny*q*.75,x0+nx*q,y0+ny*q);ctx.fill()};
  side(-h,h);if(lit){ctx.fillStyle=lit;side(-h*.2,h*.85)}}
// (a drop r px round, drawn out behind the way it flies (vx, vy a s), its wet side lit)
function fxDrop(x,y,vx,vy,r,lit){const v=Math.hypot(vx,vy),q=v>1?Math.min(3.2*r,v*.035)/v:0;if(q*v>r)fxSpindle(x-vx*q,y-vy*q,x+vx/v*r,y+vy/v*r,r*2,.8);fxDot(x,y,r);if(lit){ctx.fillStyle=lit;fxDot(x-r*.3,y-r*.35,r*.35)}}
// (a chip of stone, wood or steel: a splinter of uneven corners r px about, turned by turn; lit: its upper face)
const FX_CHIP=[[1,.1],[.25,.75],[-.85,.45],[-.7,-.5],[.35,-.8]];
function fxChip(x,y,r,turn,lit){const c=Math.cos(turn)*r,s=Math.sin(turn)*r,at=i=>{const [a,b]=FX_CHIP[i];return[x+a*c-b*s,y+a*s+b*c]};
  ctx.beginPath();for(let i=0;i<5;i++)ctx.lineTo(...at(i));ctx.closePath();ctx.fill();if(!lit)return;ctx.fillStyle=lit;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...at(2));ctx.lineTo(...at(3));ctx.lineTo(...at(4));ctx.closePath();ctx.fill()}
// (a spike of rock or ice out of the ground at (x, y), h high, its point lean to the side, w half as wide at its foot: its shadow, its lit side,
//  its dark side and its bright edge)
function fxSpike(x,y,h,lean,w,sh,lit,dark,edge){const X=x+lean,Y=y-h,side=(c,a,b)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+a,y);ctx.lineTo(X,Y);ctx.lineTo(x+b,y);ctx.lineTo(x+(a+b)/2,y+w*.35);ctx.closePath();ctx.fill()};
  ctx.fillStyle=sh;ctx.beginPath();ctx.ellipse(x+w*.4,y,w*1.5,w*.5,0,0,6.283);ctx.fill();side(lit,-w,w*.25);side(dark,w*.25,w);ctx.fillStyle=edge;fxBar(x+w*.25,y,X,Y,.35)}
// (a glint: a star of four hollow points r px long, turned by turn, and its heart)
function fxGlint(x,y,r,turn=0,wide=.13){ctx.beginPath();for(let i=0;i<4;i++){const a=turn+i*1.5708,b=a+.7854,R=i&1?r*.72:r;ctx.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);ctx.lineTo(x+Math.cos(b)*r*wide,y+Math.sin(b)*r*wide)}ctx.closePath();ctx.fill()}
/* (a blade's sweep: a ribbon from its tail (0) to its head (1): at(t) where it is and which way it is wide [x, y, nx, ny], w(t) how wide,
   c how far its line lies into that width (0 an edge, .5 its middle); laid in layers, each [from, colour], the later ones nearer the head
   and brighter, so it fades down its tail) */
function fxSweep(at,w,layers,n=14,c=0){for(const [from,col] of layers){ctx.fillStyle=col;ctx.beginPath();const back=[];
  for(let i=0;i<=n;i++){const t=from+(1-from)*i/n,[x,y,nx,ny]=at(t),W=w(t)*Math.min(1,(t-from)/(1-from)*2.5),o=-c*W;ctx.lineTo(x+nx*o,y+ny*o);back.push(x+nx*(o+W),y+ny*(o+W))}
  for(let i=back.length-2;i>=0;i-=2)ctx.lineTo(back[i],back[i+1]);ctx.closePath();ctx.fill()}}
// (the layers of a sweep that fades evenly down its tail: 'r,g,b' at its tail and at its head, a its strength there)
const fxFade=(tail,head,a)=>[0,.13,.26,.39,.52,.65,.78].map((f,i)=>[f,'rgba('+(i<5?tail:head)+','+Math.max(0,a*(i<5?.17:.5)).toFixed(3)+')']);
// (a width that grows to the head and closes on it in the last of the way)
const fxBlade=(w,tip=.14)=>t=>w*Math.sqrt(t)*Math.min(1,(1-t)/tip);

/* Sparks thrown off steel, splinters off a shield, blood in the air. Each spark the battle throws (B.vfx: where, which way, how many, as ever)
   lights bits of its own here, which fly as they would: out and up in the round, slowing, falling, skipping once or twice off the ground,
   white hot, then yellow, orange and a dull red; a glint where the blades met. Drawn only: kept apart from the battle's own, moved by its
   clock (VFX_T: still while it is paused), their chances a hash of their count, never Math.random. In the 3D view each is put where it is
   in the round (Tape raw), so they fly right however the camera is turned.
     life s; speed, up: out and up, a man's px a s; drag, grav, bounce (kept of its fall), skid (kept of its way); tail: the s of its way
     it is drawn out over, w its width (a man's px); glint r px over life s; heat: [how far through its life, colour]; most at once (the
     graphics level's share: Quality fxCap) */
const SPARKS={on:true,life:[.2,.5],speed:[45,125],up:[15,95],drag:2.4,grav:230,bounce:.36,skid:.55,tail:.05,w:.62,glint:{r:4,life:.1},most:180,
  heat:[[0,'255,255,246'],[.16,'255,241,184'],[.36,'255,200,98'],[.6,'255,134,48'],[.82,'214,66,24']],
  wood:{life:[.35,.7],speed:[25,70],up:[30,90],r:1,col:[['#a8743e','#dcae74'],['#7c5530','#b98a54'],['#c8945a','#f0cf9a']]}};
let VFX_T=0;
class Sparks{
  static list=[];static seen=new WeakSet();static b=null;static t=0;static n=0;
  static rnd(a,b){return a+PX.hash(++this.n,7,193)*(b-a)}
  // (what the battle has thrown since: a bit or two for each; the first of a blow, where the blades met, its glint)
  static take(){const L=B.vfx;if(!L)return;let px=null,py=null;const few=fxLite()||reducedMotion();
    for(const p of L){if(p.k!=='spark'||this.seen.has(p))continue;this.seen.add(p);const A=fxA(p),K=worldEffectScale(),wood=p.col==='#c8945a',S=wood?SPARKS.wood:SPARKS,up=(A.dz||0)+(A.up||0)||2*K;
      const a=Math.atan2(p.vy+(A.dz?30:0),p.vx),x=p.x-p.vx*p.age,y=p.y-p.vy*p.age+(A.dz||0);
      if(!wood&&A.dz&&(x!==px||y!==py)){px=x;py=y;this.list.push({k:2,x,y,h:up,K,age:0,life:SPARKS.glint.life,a:this.rnd(0,1.57)})}
      for(let i=few||wood||this.n%2?1:2;i>0;i--){const b=a+this.rnd(-.5,.5),v=K*this.rnd(...S.speed)*(i>1?.6:1);
        this.list.push({k:wood?1:0,S,x,y,h:up,K,vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:K*this.rnd(...S.up),age:0,life:this.rnd(...S.life)*(i>1?.7:1),a:this.rnd(0,6.28),s:this.rnd(.7,1.2),c:this.n%3})}}
    const most=Math.min(SPARKS.most,typeof Quality!=='undefined'?Quality.now.fxCap:SPARKS.most);if(this.list.length>most)this.list.splice(0,this.list.length-most)}
  /* n bits of a kind of its own (S: a named weapon's, uniquefx.js) flung from (x, y), h up: the way a, or all round (null), at share v of
     its speed; chips, or (glow) dots of light */
  static fling(x,y,h,n,S,a=null,v=1){const K=worldEffectScale();for(;n>0;n--){const b=a==null?this.rnd(0,6.283):a+this.rnd(-.9,.9),s=K*v*this.rnd(...S.speed);
    this.list.push({k:S.glow?3:1,S,x,y,h,K,vx:Math.cos(b)*s,vy:Math.sin(b)*s,vh:K*v*this.rnd(...S.up),age:0,life:this.rnd(...S.life),a:this.rnd(0,6.28),s:this.rnd(.7,1.25),c:this.n%3})}}
  static step(){if(this.b!==B){this.b=B;this.list.length=0;this.t=VFX_T}const dt=Math.min(.1,VFX_T-this.t);this.t=VFX_T;const D=SPARKS;
    if(dt>0){for(const p of this.list){p.age+=dt;if(p.k===2)continue;const d=Math.max(0,1-D.drag*dt);p.vx*=d;p.vy*=d;p.vh-=(p.S.grav??D.grav)*p.K*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;p.a+=dt*14;
      if(p.h<0){p.h=-p.h*D.bounce;p.vh=-p.vh*D.bounce;p.vx*=D.skid;p.vy*=D.skid}}
      let w=0;for(const p of this.list)if(p.age<p.life)this.list[w++]=p;this.list.length=w}
    this.take()}
  static heat(q){const H=SPARKS.heat;let i=H.length-1;while(i&&H[i][0]>q)i--;return H[i][1]}
  // (all of them, at(x, y, h) a point of the field h px over its ground on the canvas, k a field px there)
  static draw(){if(!SPARKS.on||!B)return;this.step();const blood=B.vfx?B.vfx.some(p=>p.k==='blood'):false;if(this.list.length||blood)overField((at,k)=>this.paint(at,k))}
  static paint(at,k){
    for(const p of B.vfx||[])if(p.k==='blood'){const A=fxA(p),K=worldEffectScale(),Z=(A.zs||1)*K,[x,y]=at(p.x,p.y,p.z*Z),[tx,ty]=at(p.x-p.vx*.03,p.y-p.vy*.03,(p.z-p.vz*.03)*Z);ctx.fillStyle='#8e1616';fxDrop(x,y,(x-tx)/.03,(y-ty)/.03,.62*K*k,'#d8483e')}
    for(const p of this.list)if(p.k===1){const [x,y]=at(p.x,p.y,p.h),c=p.S.col[p.c],q=p.age/p.life;ctx.globalAlpha=Math.min(1,(1-q)*3);ctx.fillStyle=c[0];fxChip(x,y,p.S.r*p.s*p.K*k,p.a,c[1])}
    ctx.globalCompositeOperation='lighter';
    for(const p of this.list){const q=p.age/p.life;if(p.k===1)continue;const [x,y]=at(p.x,p.y,p.h);
      if(p.k===2){const r=SPARKS.glint.r*p.K*k*(.55+.45*Math.sin(Math.PI*Math.min(1,q*1.4)));ctx.globalAlpha=(1-q)*.7;ctx.fillStyle='#fff6dc';fxGlint(x,y,r,p.a);continue}
      if(p.k===3){const r=p.S.r*p.s*p.K*k*(1-.5*q),a=Math.min(1,(1-q)*2);ctx.fillStyle='rgb('+p.S.col[p.S.star?p.c:Math.min(2,q*3|0)]+')';if(p.S.star){ctx.globalAlpha=a*(.55+.45*Math.sin(p.a*2));fxGlint(x,y,r,p.a*.3,.2);continue}
        ctx.globalAlpha=a*.25;fxDot(x,y,r*2.4);ctx.globalAlpha=a;fxDot(x,y,r);continue}
      const t=Math.min(SPARKS.tail,p.age*.8+.006),[tx,ty]=at(p.x-p.vx*t,p.y-p.vy*t,Math.max(0,p.h-p.vh*t)),w=SPARKS.w*p.s*p.K*k*(1-.55*q),c=this.heat(q),a=Math.min(1,(1-q)*2.2);
      // (its light about it, then itself, hotter at its head)
      ctx.fillStyle='rgb('+c+')';ctx.globalAlpha=a*.14;fxSpindle(tx,ty,x,y,w*3.2);ctx.globalAlpha=a;fxSpindle(tx,ty,x,y,w);
      if(q<.5){ctx.globalAlpha=a*(1-2*q)*.7;ctx.fillStyle='#ffffff';fxSpindle((tx+x)/2,(ty+y)/2,x,y,w*.6)}}}
}
// (f(at, k) painted over the field in the round: put down where it is in the 3D view when the drawing over the field is (Tape raw), at once in 2D)
function overField(f){const T=ctx.__tape;if(T&&T.raw){T.raw(f);return}ctx.save();f((x,y,h)=>[x,y-h-fieldLift(x,y)],1);ctx.restore()}
