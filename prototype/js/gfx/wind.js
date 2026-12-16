'use strict';
/* ---------- the wind, as drawn (its numbers: data/weather.js WIND) ----------
   Wind.read(x, y, now, weather): the wind where you look, read once a frame (terrainEnts or Wind3D): s its strength 0-1, d its way
   (-1 west, 1 east), kept in Wind.now for all that moves by it this frame: the grass and the crops (grassLean), what stands
   (shift: a tree's crown, a bush, the reeds), the leaves (Leaves), the streaks that show it (Gusts). grassLean's t: a moment other than the frame's (the crops' test). A pure reading of the clock, the place and the weather: the
   same moment gives the same wind (the tests hold the clock), nothing kept between frames but the leaves in the air.
   Wind.hold {s, d}: the wind held so (the tests, the lab); null: the weather's.
   Leaves: a leaf is taken from a pool (core/pool.js) when a tree lets it go and given back when it has faded; drawn over
   everyone with the flyers (render.js flyers). Only with Ambient life on (Settings), its own PRNG (windR), by day or
   night, where you see ---------- */
// (the leaves' and the streaks' own PRNG, never Math.random nor the creatures' (ambient.js ambR: what they draw moves no bird))
let WIND_Q=0;
function windR(){if(!WIND_Q)WIND_Q=((Date.now()%2147483647)^0x51ed27)>>>0||1;const q=WIND_Q=WIND_Q+0x6d2b79f5|0;let z=Math.imul(q^q>>>15,1|q);z=z+Math.imul(z^z>>>7,61|z)^z;return ((z^z>>>14)>>>0)/4294967296}
class Wind{
  static now={s:0,d:1,t:0,b:0,g:0,sway:0,bias:0,tree:0,treeBias:0};static hold=null;static mix=null;
  // (the weather's base strength at (x, y): its fronts blended; and its way, by what falls there or the day's turn)
  static base(x,y,weather){
    const K=WIND.kinds;
    if(weather)return {b:K[weather]??.25,vx:WEATHER.kinds[weather]?.art?.fall?.vx||0};
    const m=this.mix=Weather.sample(x,y,this.mix||new Float64Array(WEATHER_KINDS.length));let b=0,w=0,vx=0;
    for(let i=0;i<m.length;i++){if(!m[i])continue;const k=WEATHER_KINDS[i];b+=m[i]*(K[k]??.25);w+=m[i];const f=WEATHER.kinds[k].art?.fall;if(f)vx+=m[i]*f.vx}
    return{b:w?b/w:K.clear,vx}}
  static way(x,y,vx){if(Math.abs(vx)>4)return vx<0?-1:1;const C=WEATHER.cell*TILE;return hs(Math.floor(Clock.day/WIND.turn),Math.floor(x/C)+31*Math.floor(y/C),917)<.5?-1:1}
  // (its gusts at (x, y) at time t s, for weather of base strength b: between its lull and 1)
  static gust(x,y,t,b){const G=WIND.gust,L=G.lull[0]+(G.lull[1]-G.lull[0])*b,u=.5+.5*Math.sin(t*6.283/G.slow+x/G.far),v=.5+.5*Math.sin(t*6.283/G.quick+1.7+y/G.far);return L+(1-L)*(.6*u+.4*v)}
  static read(x,y,now=performance.now()/1000,weather){const N=this.now,H=this.hold;N.t=now;
    N.g=0;if(!WIND.on){N.s=1;N.d=1}else if(H){N.s=H.s;N.d=H.d}else{const B=this.base(x,y,weather);N.b=B.b;N.g=this.gust(x,y,now,B.b);N.s=clamp(B.b*N.g,0,1)*(reducedMotion()?.5:1);N.d=this.way(x,y,B.vx)}
    // (b, g: the weather's base and the gust where you look (0: held, or off), so a leaf reads the gust where it is: Leaves.at)
  // (what each mover reads of it: the grass's sway and lean; a tree's)
    const s=N.s,G=WIND.grass,T=WIND.tree,u=s<WIND.calm?-1:(s-WIND.calm)/(1-WIND.calm),v=s<T.from?-1:(s-T.from)/(1-T.from);
    if(!WIND.on){N.sway=1;N.bias=0;N.tree=0;N.treeBias=0;return N}// (off: the grass as it always swayed, nothing else)
    N.sway=u<0?0:G.sway[0]+(G.sway[1]-G.sway[0])*u;N.bias=u<0?0:G.lean*u*u;N.tree=v<0?0:T.sway[0]+(T.sway[1]-T.sway[0])*v;N.treeBias=v<0?0:T.lean*v;return N}
  /* a clump's lean at fine px (X, Y), n its most, k its share (a crop's). Always the wind's way, never against it (the owner,
     2026-11-29: "make sure grass sway with the wind directions, and less sway when there no wind"; it rocked both ways about
     upright, as much upwind as down, and only a gale set it leaning): two waves roll downwind over the land, each a gust passing;
     a clump bends downwind as one comes over it (g, 0 between gusts to 1 at its crest, sharpened by WIND.grass.gust so the
     crests are short and the grass between them upright) and stands up again behind it, by the wind's sway; a strong wind holds
     it down besides (bias) */
  static grassLean(X,Y,n,k=1,t=this.now.t){const N=this.now;if(!N.sway)return 0;const G=WORLD_FLORA.grass,d=N.d,
      g=.5+(Math.sin(t*1.9-d*X*.05+Y*.03)+.8*Math.sin(t*G.gust[1]*6.28/3-d*X*6.28/G.gust[0]-Y*.01))/3.6,v=Math.min(n,Math.round(k*G.wind*(N.bias+N.sway*g**WIND.grass.gust)));return v>0?d*v:0}
  // (how far a standing thing's top is moved now, fine px: 0 in still air and for what does not sway; downwind only, as the grass)
  static shift(p){const N=this.now,k=N.tree&&WIND.tree.kinds[p.kind];if(!k)return 0;const g=.5+.5*Math.sin(N.t*.75+p.x*.11+p.y*.07),v=Math.min(WIND.tree.most,Math.round(k*(N.treeBias+N.tree*g*g)));return v>0?N.d*v:0}
  /* a standing thing's picture im laid at (sx, sy) (game px, w x h; r its fine px a game px), its top moved sh fine px: its foot
     still (the rest below WIND.tree.split of its height), its middle half as far, its crown all of it; sh 0: laid whole */
  static lay(im,sx,sy,w,h,r,sh){if(!sh){ctx.drawImage(im,sx,sy,w,h);return}const H=im.height,W=im.width,a=Math.round(H*WIND.tree.split),b=Math.round(H*(WIND.tree.split+.24)),m=Math.round(sh/2);
    ctx.drawImage(im,0,b,W,H-b,sx,sy+b/r,w,(H-b)/r);if(b>a)ctx.drawImage(im,0,a,W,b-a,sx+m/r,sy+a/r,w,(b-a)/r);ctx.drawImage(im,0,0,W,a,sx+sh/r,sy,w,a/r)}
}
class Leaves{
  static pool=new Pool('leaf',()=>({x:0,y:0,z:0,vx:0,vz:0,t:0,land:0,ph:0,w:0,k:0,a:0,col:'',col2:''}),96);
  static list=[];static trees=[];static t=0;static cols=new WeakMap();
  // (a tree in your sight this frame: one that may let a leaf go; gathered as the frame lays its props, worldterrain.js terrainEnts)
  static seen(p){if(p.kind==='tree'&&this.trees.length<400)this.trees.push(p)}
  // (a tree's leaf colours, read off its crown once: its two commonest leafy px, lit by leaf.lit, then each one's underside (leaf.under);
  //  none (bare, snowed white, a trunk alone): null)
  static colOf(im){let c=this.cols.get(im);if(c!==undefined)return c;c=null;
    try{const w=im.width,h=Math.max(1,Math.round(im.height*.4)),d=im.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,n=new Map();
      for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const k=d[i]<<16|d[i+1]<<8|d[i+2];n.set(k,(n.get(k)||0)+1)}
      const top=[...n].sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q[0]),hex=k=>'#'+k.toString(16).padStart(6,'0'),leafy=k=>{const r=k>>16,g=k>>8&255,b=k&255;return Math.max(r,g)>b+12&&r+g+b<600&&r+g+b>90};
      const L=top.filter(leafy),U=WIND.leaf.under;if(L.length){const a=PX.shade(hex(L[0]),WIND.leaf.lit),b=PX.shade(hex(L[L.length-1]),WIND.leaf.lit);c=[a,b,PX.shade(a,U),PX.shade(b,U)]}}catch(e){}// (a little lighter than its crown, to be seen against it)
    this.cols.set(im,c);return c}
  // (the wind's strength where a leaf is: the gusts roll over the land as waves (Wind.gust), so one leaf rides a gust's crest while
  //  another hangs in its lull; held or off: the wind where you look)
  static at(x,y,N){return N.g?clamp(N.s*Wind.gust(x,y,N.t,N.b)/N.g,0,1):N.s}
  /* each frame (render.js flyers): new leaves by the wind, each one's flight, then all drawn. The owner, 2026-11-29: "Leaf fall out
     from trees looks weird fix it, make it flow with the wind more": a leaf dropped nearly straight down, drifting a quarter of the
     wind's way in a breeze, and blinked between two shapes. Now in the air it catches the wind (its speed comes to the wind's where
     it is over catch s, each leaf its own share of it), swings side to side as a leaf falls (falling fastest at the bottom of each
     swing, hanging at its ends), held up longer by a strong gust, and turns over (its underside's darker colour showing), faster
     the stronger the wind; landed, a strong wind skitters it on along the ground; it lies, then fades; blown out of sight, gone */
  static frame(cam){const L=WIND.leaf,N=Wind.now,now=performance.now()/1000,dt=this.t?Math.min(.1,Math.max(0,now-this.t)):0,T=this.trees,list=this.list;this.t=now;
    if(!WIND.on||!L.on||!AMBIENT.on||reducedMotion()){this.pool.drain(list);T.length=0;return}
    const u=N.s<L.from?0:(N.s-L.from)/(1-L.from),r=sceneRes();
    if(u>0&&T.length&&list.length<L.most){const S=Weather.season().k,share=(L.season[S]??1);let n=T.length*L.rate*u*share*dt;
      for(;n>0&&list.length<L.most;n--){if(n<1&&windR()>=n)break;const p=T[Math.floor(windR()*T.length)],cl=L.clims[climAt(p.x,p.y)];if(!cl||windR()>=cl)continue;const c=this.colOf(p.s);if(!c)continue;
        const o=this.pool.take(),hgt=p.s.height/r,i=windR()<.5?0:1;o.x=p.x+(windR()-.5)*p.s.width/r*.6;o.y=p.y;o.z=hgt*(.45+windR()*.4);o.vz=L.fall[0]+windR()*(L.fall[1]-L.fall[0]);
        o.k=L.share[0]+windR()*(L.share[1]-L.share[0]);o.vx=N.d*L.air*o.k;o.w=L.swing[0]+windR()*(L.swing[1]-L.swing[0]);o.t=0;o.land=0;o.ph=windR()*6.283;o.a=windR()*6.283;o.col=c[i];o.col2=c[i+2];list.push(o)}}
    T.length=0;if(!list.length)return;
    const ca=Math.min(1,dt/L.catch),ru=Math.min(1,dt/L.rub);
    for(const o of list){o.t+=dt;const s=this.at(o.x,o.y,N),v=N.d*(L.air+L.wind*s)*o.k;
      if(o.z>0){o.vx+=(v-o.vx)*ca;const c=Math.cos(o.t*o.w+o.ph);o.x+=(o.vx+L.sway*c)*dt;o.z-=o.vz*(L.slow+(1-L.slow)*c*c)*(1-L.lift*s*s)*dt;o.a+=(o.w*.5+L.spin*s)*dt;if(o.z<=0){o.z=0;o.land=o.t;o.vx*=L.stop}}
      else{const g=s>L.skid?v*(s-L.skid)/(1-L.skid)*L.roll:0;o.vx+=(g-o.vx)*ru;o.x+=o.vx*dt;if(Math.abs(o.vx)>2)o.a+=L.spin*s*dt}}
    const x0=cam.x-L.out,x1=cam.x+VW+L.out;this.pool.sweep(list,o=>o.x>x0&&o.x<x1&&(o.z>0||o.t-o.land<L.rest));
    // (a leaf by how it is turned (a quarter turn a shape, WIND.leaf.shapes: flat, tipped, on its edge, tipped the other way), its
    //  upper side (L in a shape) its tree's colour and its underside (D) darker, the two sides changing over each half turn (the
    //  owner, 2026-11-30: "the leaf itself still look like a square"); its point downwind; lying still: flat, upper side up. Each
    //  shape's px px fine px. Its shadow under it while it is up)
    const SH=L.shapes,e=L.px/r,mir=N.d<0;ctx.save();for(const o of list){const a=o.z>0?Math.min(1,o.t*3):1-(o.t-o.land)/L.rest;if(a<=0)continue;
      const X=Math.round((o.x-cam.x)*r)/r,G=Math.round((o.y-cam.y)*r)/r,Y=Math.round((o.y-o.z-cam.y)*r)/r,q=o.z>0||Math.abs(o.vx)>2?((Math.floor(o.a/1.5708)%8)+8)%8:0,S=SH[q&3],under=q>=4;
      if(o.z>2){ctx.globalAlpha=a*L.shadow;ctx.fillStyle='#000';ctx.fillRect(X,G,3*e,e)}
      ctx.globalAlpha=a;layUp(o.z,()=>{for(const [ch,c] of [['L',under?o.col2:o.col],['D',under?o.col:o.col2]]){ctx.fillStyle=c;// (in the 3D view up its height: world3d.js layUp)
        for(let j=0;j<S.length;j++){const row=S[j],w=row.length;for(let i=0;i<w;i++)if(row[i]===ch)ctx.fillRect(X+(mir?w-1-i:i)*e,Y+j*e,e,e)}}})}
    ctx.restore()}
}
/* the wind seen: streaks sweeping downwind across the view (WIND.streak). Each from a pool; with the leaves' switches (Ambient life,
   the wind on, less motion off), its own PRNG, the real clock */
class Gusts{
  static pool=new Pool('wind streak',()=>({x:0,y:0,len:0,v:0,t:0,life:0,ph:0,d:1}),32);
  static list=[];static t=0;
  static frame(cam){const S=WIND.streak,N=Wind.now,now=performance.now()/1000,dt=this.t?Math.min(.1,Math.max(0,now-this.t)):0,list=this.list;this.t=now;
    if(!WIND.on||!S.on||!AMBIENT.on||reducedMotion()){this.pool.drain(list);return}
    const u=N.s<S.from?0:(N.s-S.from)/(1-S.from);
    // (new ones by the wind's strength, anywhere in the view and a little upwind of it)
    if(u>0||N.s>=S.from){let n=(S.rate[0]+(S.rate[1]-S.rate[0])*u)*dt;for(;n>0&&list.length<S.most;n--){if(n<1&&windR()>=n)break;const o=this.pool.take();o.d=N.d;o.len=S.len[0]+windR()*(S.len[1]-S.len[0]);
        o.x=cam.x+windR()*(VW+60)-30-N.d*40;o.y=cam.y+windR()*VH;o.v=(S.speed[0]+windR()*(S.speed[1]-S.speed[0]))*(.6+.4*N.s);o.t=0;o.life=S.life[0]+windR()*(S.life[1]-S.life[0]);o.ph=windR()*6.283;list.push(o)}}
    if(!list.length)return;for(const o of list){o.t+=dt;o.x+=o.d*o.v*dt}
    this.pool.sweep(list,o=>o.t<o.life);
    // (each a run of fine px along its way, curling, brightest at its middle)
    const r=sceneRes(),n0=2;ctx.save();for(const o of list){const f=Math.sin(Math.PI*o.t/o.life),n=Math.round(o.len/n0);if(f<=0)continue;
      for(let i=0;i<n;i++){const w=i/n,a=S.alpha*f*Math.sin(Math.PI*w);if(a<.04)continue;const X=Math.round((o.x-o.d*i*n0-cam.x)*r)/r,Y=Math.round((o.y+Math.sin(w*5+o.ph+o.t*2)*S.curl-cam.y)*r)/r;
        ctx.fillStyle='rgba('+S.col+','+a.toFixed(2)+')';ctx.fillRect(X,Y,n0,S.thick)}}
    ctx.restore()}
}
onWorld(()=>{Leaves.pool.drain(Leaves.list);Leaves.trees.length=0;Leaves.t=0;Gusts.pool.drain(Gusts.list);Gusts.t=0});
