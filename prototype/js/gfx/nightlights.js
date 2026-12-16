'use strict';
/* ---------- the world's lights at night (the owner, 2026-11-30: "Make night lighting across the world"): every holding lit as the
   dark comes on, so the land reads as lived in. Its buildings' windows (the glass of each one's model: nightGlass) glow a steady warm
   yellow, now and then a flicker, each window coming on at its own darkness at dusk and going out so at dawn; a warm light on the
   ground before each lit building (its door's); a lantern by the door of a town's houses; braziers either side of a holding's gate.
   All through the fires' light (fire.js fireLights: LIGHTQ, its cap, pools and cull), by the clock's darkness (Clock.darkness, as the
   night pass darkens: render.js WorldFrame night). Drawing only: never Math.random (a hash of the lot's id and the clock). Only in
   your sight and on the screen; nothing by day. NIGHT_LIGHTS (data/weather.js) its numbers; on false (or FLAMES off), none ---------- */
const NL_ON=()=>NIGHT_LIGHTS.on&&FLAMES.on;
// (how lit a light of id is at darkness d: on from its own darkness between lo and hi (a hash of id) over NIGHT_LIGHTS.fade)
const nlAt=(d,id,lo,hi)=>Math.max(0,Math.min(1,(d-lo-(hi-lo)*PX.hash(id,1,91))/NIGHT_LIGHTS.fade));
// (a window's flicker at t s: 1 steady, now and then dipping as the noise passes NIGHT_LIGHTS.flick.over)
const nlFlick=(t,id)=>{const F=NIGHT_LIGHTS.flick,v=fireNoise(t*F.rate,id);return v>F.over?1-F.dip*(v-F.over)/(1-F.over):1};
/* a picture's lit glass: its model's glass pixels (NIGHT_LIGHTS.glass: the letter's colour), on one picture the picture's size, and
   each window (its glass pixels touching) its box [x, y, w, h], and its door; kept on the picture it lights (_nl): {pic (null: no
   glass seen), w:[...], door:[x, y]|null}, or false: no model's pixels to read */
function nightGlass(cv,m){if(cv._nl!==undefined)return cv._nl;const N=cv.width,ch=m&&m.px&&m.px.ch;if(!ch||m.cell!==N)return cv._nl=false;
  const Q=NIGHT_LIGHTS,cols=Q.col,code=new Int8Array(256).fill(-1);for(const k in Q.glass)code[k.charCodeAt(0)]=Q.glass[k];
  const door=m.door?[m.door.x,m.door.y]:null,at=new Int8Array(N*N).fill(-1);let any=false;for(let i=0;i<N*N;i++){const c=code[ch[i]];if(c>=0){at[i]=c;any=true}}
  if(!any)return cv._nl={pic:null,w:[],door};
  const w=[],seen=new Uint8Array(N*N),st=[];
  for(let i=0;i<N*N;i++){if(at[i]<0||seen[i])continue;let x0=N,y0=N,x1=-1,y1=-1;seen[i]=1;st.push(i);
    while(st.length){const j=st.pop(),x=j%N,y=(j-x)/N;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(const n of [x>0?j-1:-1,x<N-1?j+1:-1,y>0?j-N:-1,y<N-1?j+N:-1])if(n>=0&&at[n]>=0&&!seen[n]){seen[n]=1;st.push(n)}}
    w.push([x0,y0,x1-x0+1,y1-y0+1])}
  const pic=mkc(N,N,g=>{const im=g.createImageData(N,N),d=im.data;for(let i=0;i<N*N;i++){if(at[i]<0)continue;const c=cols[at[i]];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}g.putImageData(im,0,0)});
  return cv._nl={pic,w,door}}
// (each lot's lights, kept between frames (never saved): its building's (lot: whose, for the 3D view), its lantern's, its braziers'
//  (nl: which))
const NL_LOTS=new WeakMap(),NLQ={q:null,n:0};
// (room for one more: NIGHT_LIGHTS.most a frame, and FLAMES.lights less keep, the fires' room, in the queue)
const nlRoom=()=>{if(NLQ.q!==LIGHTQ){NLQ.q=LIGHTQ;NLQ.n=0}return NLQ.n<NIGHT_LIGHTS.most&&LIGHTQ.length<FLAMES.lights-NIGHT_LIGHTS.keep};
const nlPush=L=>{if(L.q===LIGHTQ||!nlRoom())return false;L.q=LIGHTQ;LIGHTQ.push(L);NLQ.n++;return true};
/* a holding's lot at night, drawn at (bx, by) bn px square from its picture s (structures.js holdingEnts, in your sight, after its
   building): its windows' light queued (its glass, its pool at its door), a town's house its lantern by the door, the centre its
   braziers at the gate (its walls' in the middle of their foot, else its door), drawn and queued */
function nightLot(t,l,s,bx,by,bn,model){if(!NL_ON()||l.st!=='built')return;
  const Q=NIGHT_LIGHTS,d=darkness(),solid=model?.mesh?.visible;
  if(solid)World3D.fires.lot(t,l,model,d);
  if(d<=Q.dusk[0])return;
  const r=sceneRes(),cv=bn===s.width&&r>1&&s._f&&s._fr===r?s._f:s,g=nightGlass(cv,cv._nl===undefined?(cv===s?lotModel(t,l):lotModel(t,l,r)):null);if(!g)return;
  let o=NL_LOTS.get(l);if(!o)NL_LOTS.set(l,o={b:{nl:'b',lot:l,id:l.id*7+1,w:null,s:0,k:.5,p:0},lan:{nl:'lan',id:l.id*7+2},br:[{nl:'br',id:l.id*7+3},{nl:'br',id:l.id*7+4}]});
  const q=bn/cv.width,dx=g.door?bx+g.door[0]*q:bx+bn/2,dy=g.door?by+g.door[1]*q:by+bn-1,B=o.b,P=Q.pool;
  // (its windows, and its pool as bright as its brightest window)
  let a=0;for(let j=0;j<g.w.length;j++){const id=B.id*16+j;if(PX.hash(id,2,91)<Q.share)a=Math.max(a,nlAt(d,id,Q.dusk[0],Q.dusk[1]))}
  if(a>0){B.x=Math.round(dx);B.y=Math.round(dy)-P.up;B.g=P.up;B.r=P.r[l.n]||P.r[1];B.s=a*P.s;B.w=g;B.ox=bx-B.x;B.oy=by-B.y;B.sc=q;nlPush(B)}
  if(solid)return;
  // (a town's house: a lantern hung by its door; a holding's centre: a brazier either side of its gate)
  const tier=LOT_TIER[t.kind],L=Q.lantern,R=Q.brazier;
  if(l.k!=='centre'&&g.door&&L.tiers.includes(tier)&&PX.hash(l.id,3,91)<L.share){const b=nlAt(d,o.lan.id,L.dusk[0],L.dusk[1]);if(b>0&&nlRoom())nightLantern(o.lan,Math.round(dx)+(PX.hash(l.id,4,91)<.5?-L.off:L.off),Math.round(dy)-L.up,b)}
  if(l.k==='centre'&&R.tiers.includes(tier)){const b=nlAt(d,o.br[0].id,R.dusk[0],R.dusk[1]),F=wallOf(t)>0||!g.door;if(b<=0)return;
    const gx=Math.round(F?bx+bn/2:dx),gy=Math.round(F?by+(opaqueBox(cv)[3]+1)*q:dy)+R.down;for(let i=0;i<2;i++)if(nlRoom())nightBrazier(o.br[i],gx+(i?R.apart:-R.apart),gy,b)}}
// (a lantern at (x, y), its body's top: a bracket, the lantern's cap and its glass, b how lit; its light at its glass)
function nightLantern(L,x,y,b){const Q=NIGHT_LIGHTS.lantern,a=ctx.globalAlpha;ctx.globalAlpha=a*b;rect(ctx,Q.iron,x-1,y-1,3,1);rect(ctx,Q.iron,x,y,1,1);rect(ctx,Q.glow,x,y+1,1,2);rect(ctx,Q.iron,x,y+3,1,1);ctx.globalAlpha=a;
  L.x=x;L.y=y+2;L.r=Q.r;L.g=Q.down;L.s=b;L.k=.45+.1*fireNoise(fireTime()*2,L.id);nlPush(L)}
// (a brazier standing at (x, y), its feet: its legs and its iron bowl, a torch's flame in it, b how lit; its light over the bowl)
function nightBrazier(L,x,y,b){const Q=NIGHT_LIGHTS.brazier,a=ctx.globalAlpha,f=fireFlame('torch',fireFrameAt(fireTime(),L.id),0);ctx.globalAlpha=a*b;
  rect(ctx,Q.iron[1],x-1,y-3,1,3);rect(ctx,Q.iron[1],x+1,y-3,1,3);rect(ctx,Q.iron[0],x-2,y-5,5,2);rect(ctx,Q.iron[1],x-1,y-4,3,1);ctx.drawImage(f.img,x-f.ax,y-5-f.ay+1);ctx.globalAlpha=a;
  L.x=x;L.y=y-7;L.r=Q.r;L.g=7;L.s=b;nlPush(L)}
// a lit building's windows (fire.js fireLights, added over the dark): each lit one its box of its glass picture, steady, now and then a
// flicker, by the dark's fade (its own darkness); a the darkness
function nightWindows(L,a){const Q=NIGHT_LIGHTS,g=L.w,q=L.sc,X=L.x+L.ox,Y=L.y+L.oy,t=fireTime(),g0=ctx.globalAlpha;
  for(let j=0;j<g.w.length;j++){const id=L.id*16+j;if(PX.hash(id,2,91)>=Q.share)continue;const s=nlAt(a,id,Q.dusk[0],Q.dusk[1]);if(s<=0)continue;const [x,y,w,h]=g.w[j];
    ctx.globalAlpha=Math.min(1,Q.glow*s*nlFlick(t,id));ctx.drawImage(g.pic,x,y,w,h,X+x*q,Y+y*q,w*q,h*q)}
  ctx.globalAlpha=g0}
/* the night's light map (render.js WorldFrame night; the owner, 2026-12-03: "In the night time it should be dark and the light from
   light source should be actually a thing"): a canvas a light map px every NIGHT_SKY.map.cell game px, filled with the dark's own
   light (amb by the darkness), each light of the frame (LIGHTQ, in your sight) added to it soft and round, its pool flattened on the
   ground under it; multiplied over the scene, so what a light reaches keeps its true colours and the rest goes dark. Kept between
   frames (its canvas and its two pictures); drawing only */
const NightMap={c:null,pics:{},
  on:()=>!!NIGHT_SKY.map&&NIGHT_SKY.map.on&&FLAMES.on,
  // (a light's picture, drawn once at 64 px a reach and scaled: its colour heart to rim, its strength (1 - d²)^fall; flat: its pool's)
  pic(flat){const M=NIGHT_SKY.map,key=flat?'p':'g';if(this.pics[key])return this.pics[key];const R=64,w=2*R,h=flat?Math.round(w*M.flat):w,cy=h/2;
    return this.pics[key]=mkc(w,h,g=>{const im=g.createImageData(w,h),d=im.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=((x+.5-R)/R)**2+((y+.5-cy)/cy)**2;if(q>=1)continue;const v=Math.pow(1-q,M.fall),u=Math.sqrt(v),i=4*(y*w+x);
        for(let j=0;j<3;j++)d[i+j]=Math.round(M.rim[j]+(M.heart[j]-M.rim[j])*u);d[i+3]=Math.round(255*v)}
      g.putImageData(im,0,0)})},
  // the map of the frame at darkness a, multiplied over the scene (ctx: the scene's, in game px)
  draw(cam,a){const M=NIGHT_SKY.map,k=M.cell,w=Math.ceil((VW+1)/k)+1,h=Math.ceil((VH+1)/k)+1,t=fireTime(),G=FLAMES.glow;
    this.c=grown(this.c,w,h);const g=this.c.getContext('2d'),A=M.amb.map(v=>Math.round(255+(v-255)*a)),gp=this.pic(false),pp=this.pic(true);
    g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='rgb('+A.join(',')+')';g.fillRect(0,0,w,h);
    g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.scale(1/k,1/k);
    for(const L of LIGHTQ){const id=L.id??L.x,n=L.k??fireNoise(t*1.4,id),r=Math.max(2,L.r*(1+(L.p??G.pulse)*(2*n-1))),Q=L.w?M.room:M,R=r*Q.reach,P=r*Q.pool,gy=L.g!=null?L.y+L.g:null;
      if(L.x+Math.max(R,P)<0||L.x-Math.max(R,P)>VW+1||L.y+R<0&&(gy==null||gy+P<0)||L.y-R>VH+1&&(gy==null||gy-P>VH+1)||!inSight(L.x+cam.x,L.y+cam.y))continue;
      const s=Math.min(1,a*M.lift*(L.s??1)*(.85+.3*n));g.globalAlpha=s;g.drawImage(gp,L.x-R,L.y-R,2*R,2*R);
      if(gy!=null){const ph=2*P*M.flat;g.globalAlpha=s*G.pool;g.drawImage(pp,L.x-P,gy-ph/2,2*P,ph)}}
    g.restore();
    ctx.save();ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(this.c,0,0,w,h,0,0,w*k,h*k);ctx.restore()}};
