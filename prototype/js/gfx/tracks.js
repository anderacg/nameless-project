'use strict';
/* ---------- tracks drawn (world/tracks.js keeps them; data/tracks.js TRACKS; doc/WORLD_DESIGN.md §12.7). One way for every band (the
   owner, 2026-12-01: "can we have just one tracks system for all? The only difference that can happen is like how often or how many
   tracks are generated based on unit size, and tracks shapes"): its men walk its trail in files as wide as its size makes them
   (TRACKS.spread, file), each man on his own line, a left and a right print every step px (trackMen); each print a foot's shape, a
   pad or a wagon's ruts by who walks (printMask, Track#art), pointing the way it went, by the scene's fine px, in its ground's colour,
   deepest in its middle, as clear as its ground keeps it and fading with its age (Tracks.clear's rule). The prints your men left under
   their own feet (worldterrain.js stepPrint, to 2026-12-01) were this look; now every band's are, laid from its trail alone, so a
   lord's army off where you never saw it leaves the same prints as yours. Laid into one layer of the scene's fine px (TRACK_LAYER),
   on the ground under the grass and all that stands (render.js flat); only where you see them (Tracks.sees), at most TRACKS.max a
   frame, the newest trails first. Each stretch bends as the band was heading (trackBend) and its prints come from its trail's kept
   points (the last one's, on to its walker's head now): a print laid never moves. No Math.random: each man's line and step by its
   trail's seed (PX.hash) ---------- */
// the prints' shapes by the scene's fine px, z of them a game px: each print's px [x, y, deep (1 in its deep middle), along] about its
// middle, kept. A foot (the lab's: PRINT_FOOT's sole and heel, k times) pointing way d of PRINT_FOOT.dirs (0 east, on clockwise), a
// left one mirrored; a round pad (a hoof's, a paw's: TRACKS.pad fine px across at 2, k times); a wagon's two ruts k px apart, or a
// dragged furrow k px wide, a dash along way d len px long
const PRINT_MASKS=new Map();
function printFoot(d,left,z=2,k0=1){const F=PRINT_FOOT,key='f'+d+(left?'l':'r')+z+'|'+k0;let m=PRINT_MASKS.get(key);if(m)return m;m=[];const a=d/F.dirs*6.2832,ux=Math.cos(a),uy=Math.sin(a),k=z/2*k0,vc=(left?1:-1)*F.inner*k;
  const S=F.sole.map(v=>v*k),H=F.heel.map(v=>v*k),R=Math.ceil(3*k)+1;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const u=x*ux+y*uy,v=y*ux-x*uy,qs=((u-S[0])/S[1])**2+((v-vc)/S[2])**2,qh=((u-H[0])/H[1])**2+(v/H[2])**2,q=Math.min(qs,qh);if(q<=1)m.push([x,y,q<=F.deep*F.deep?1:0,u])}
  PRINT_MASKS.set(key,m);return m}
function printPad(z=2,k=1){const key='p'+z+'|'+k;let m=PRINT_MASKS.get(key);if(m)return m;m=[];const R=TRACKS.pad*k*z/2,n=Math.ceil(R);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const q=(x*x+y*y)/(R*R);if(q<=1)m.push([x,y,q<=.3?1:0,0])}PRINT_MASKS.set(key,m);return m}
function printLine(d,z,len,k,rut){const key='l'+d+'|'+z+'|'+len+'|'+k+(rut?'r':'d');let m=PRINT_MASKS.get(key);if(m)return m;m=[];const a=d/PRINT_FOOT.dirs*6.2832,ux=Math.cos(a),uy=Math.sin(a),L=len*z/2,R=Math.ceil(L+k*z)+1,
    hw=rut?Math.max(.5,z*.3):k*z/2;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const u=x*ux+y*uy,v=y*ux-x*uy;if(Math.abs(u)>L)continue;const e=rut?Math.abs(Math.abs(v)-k*z/2):Math.abs(v);if(e<=hw)m.push([x,y,e<=hw*.5?1:0,u])}
  PRINT_MASKS.set(key,m);return m}
// (shape id's print (data/tracks.js shape) pointing way d, a left or a right one, at z fine px a game px; a line's dash st's step long)
function printMask(id,d,left,z,st){const S=TRACKS.shape[id]||TRACKS.shape.boot;return S[0]==='foot'?printFoot(d,left,z,S[1]):S[0]==='pad'?printPad(z,S[1]):printLine(d,z,TRACKS.step[st]+1,S[1],S[0]==='rut')}
const trackLine=id=>{const S=TRACKS.shape[id];return !!S&&(S[0]==='rut'||S[0]==='drag')};
// (the way of a heading a, radians, among PRINT_FOOT.dirs)
const printWay=a=>{const D=PRINT_FOOT.dirs;return ((Math.round(a/6.2832*D))%D+D)%D};
/* (the men of trail tr drawn, walking in style st: how many (n), each one's line across its way (q, px off its middle, its right
   hand plus) and where along it his steps fall (f, px); w: how far its men walk either side of its middle. A band of n walks in
   files TRACKS.file px apart, spread x (root n - 1) px either side of its middle, at most rank men a file and most in all; a wagon's
   ruts and a drag, one line. Written afresh for each trail, no new object) */
const TRACK_MEN={n:0,w:0,q:new Float32Array(64),f:new Float32Array(64)};
function trackMen(tr,st){const T=TRACKS,M=TRACK_MEN,n=Math.max(1,tr.n|0),fl=T.file[st]||0,step=T.step[st],w=fl?Math.max(0,Math.sqrt(n)-1)*T.spread:0,
    F=fl?Math.min(n,Math.floor(2*w/fl)+1):1,c=fl?Math.min(n,F*T.rank,T.most,M.q.length):1;M.n=c;M.w=w;
  for(let j=0;j<c;j++){const f=j%F;M.q[j]=(F>1?(f/(F-1)*2-1)*w:0)+(c>1?(PX.hash(tr.seed,j,1)-.5)*fl*.4:0);M.f[j]=PX.hash(tr.seed,j,2)*2*step}
  return M}
/* (how stretch i of trail tr, from its point i to (bx, by), bends: as an arc would that leaves point i the way the band was heading
   there (its last stretch's way, turned on by half the turn before it, at most an eighth of a turn; its first stretch straight): its
   bend's point (a curve's control) into out[o], out[o + 1], its length out[o + 2]. It reads no point laid after i + 1, so the stretch
   on to a walker bends as its kept stretch will, and a stretch kept never changes (a print laid never moves); one that turns back
   on itself runs straight) */
function trackBend(p,i,bx,by,out,o){const ax=p[3*i],ay=p[3*i+1],vx=bx-ax,vy=by-ay,L=Math.hypot(vx,vy);let c=0,tx=0,ty=0;
  if(i>0&&L>0){const a1=Math.atan2(ay-p[3*i-2],ax-p[3*i-3]),a0=i>1?Math.atan2(p[3*i-2]-p[3*i-5],p[3*i-3]-p[3*i-6]):a1,dt=Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0)),
    th=a1+Math.max(-Math.PI/4,Math.min(Math.PI/4,dt/2));tx=Math.cos(th);ty=Math.sin(th);c=(tx*vx+ty*vy)/L}
  const mx=(ax+bx)/2,my=(ay+by)/2;let cx=mx,cy=my;if(c>0){const h=L/2/Math.max(c,.5),w=Math.min(1,c/.5);cx=mx+(ax+tx*h-mx)*w;cy=my+(ay+ty*h-my)*w}
  out[o]=cx;out[o+1]=cy;let len=0,qx=ax,qy=ay;for(let k=1;k<=4;k++){const t=k/4,u=1-t,x=u*u*ax+2*u*t*cx+t*t*bx,y=u*u*ay+2*u*t*cy+t*t*by;len+=Math.hypot(x-qx,y-qy);qx=x;qy=y}
  out[o+2]=len;return out}
/* (the ground under a stretch, a to b bending by (cx, cy), len px, read every TRACK_LAYER.cell px along it from a, the last at b
   (trackSpot): [its first spot's hours in clear weather, how many read, then each one's ground (its index in TRACKS.ground; -1
   none), how clear and the land's lift there (worldterrain.js liftAt: a print lies on the land as it is drawn)]; into out. Read at
   whole cells from a, so the stretch on to a walker reads the same spots as it grows) */
const TRACK_KINDS=Object.keys(TRACKS.ground);
function trackCells(ax,ay,cx,cy,bx,by,len,out){const ns=Math.min((out.length-2)/3,Math.ceil(len/TRACK_LAYER.cell)+1);out[1]=ns;
  for(let c=0;c<ns;c++){const t=len>0?Math.min(1,c*TRACK_LAYER.cell/len):0,u=1-t,x=u*u*ax+2*u*t*cx+t*t*bx,y=u*u*ay+2*u*t*cy+t*t*by,o=trackSpot(x,y);if(!c)out[0]=o.base;out[2+3*c]=o.k?TRACK_KINDS.indexOf(o.k):-1;out[3+3*c]=o.g;out[4+3*c]=liftAt(x,y)}
  return out}
/* the layer the prints are laid in, the scene's fine px over the view (ImageData u, its canvas cv); b: the box written last frame
   (cleared and put again); s: each trail's points' distances along it; bend, live: the stretch on to a walker, its bend and ground;
   vis: which of a stretch's spots you see this frame; rgb: each ground's colour as a px, and the known gold's; mk: each shape's
   prints at the scene's fine px, its ways each a right and a left */
const TRACK_LAYER={im:null,u:null,cv:null,b:[0,0,-1,-1],nb:[0,0,-1,-1],cell:4,cells:40,s:new Float64Array(512),bend:[0,0,0],live:null,vis:new Uint8Array(40),rgb:null,mk:{}};
// (shape id's prints at fine px r, walking in style st: its ways, a right and a left each, picked once)
function trackMasks(id,r,st){const L=TRACK_LAYER,D=PRINT_FOOT.dirs;let m=L.mk[id];if(!m||m.r!==r){m=L.mk[id]={r,a:new Array(2*D)};for(let d=0;d<D;d++){m.a[2*d]=printMask(id,d,false,r,st);m.a[2*d+1]=printMask(id,d,true,r,st)}}return m.a}
// every trail's prints you see in view, onto the scene (ctx: the scene, its fine px sceneRes() a game px; cam its whole pixels); how
// many it drew
function drawTracks(cam){if(!TRACKS.on||!W.tracks)return 0;const L=TRACK_LAYER,cv=ctx.canvas,BW=cv.width,BH=cv.height,r=sceneRes(),T=TRACKS;
  if(!L.im||L.im.width!==BW||L.im.height!==BH){L.im=new ImageData(BW,BH);L.u=new Uint32Array(L.im.data.buffer);L.cv=mkg(BW,BH);L.b[0]=L.b[1]=0;L.b[2]=L.b[3]=-1}
  if(!L.rgb){L.rgb=new Uint32Array(TRACK_KINDS.length+1);TRACK_KINDS.concat('known').forEach((k,i)=>{const c=T.col[k];L.rgb[i]=c[2]<<16|c[1]<<8|c[0]});L.live=new Float32Array(2+3*L.cells)}
  const U=L.u,B=L.b,N=L.nb;for(let y=B[1];y<=B[3];y++)U.fill(0,y*BW+B[0],y*BW+B[2]+1);N[0]=BW;N[1]=BH;N[2]=N[3]=-1;
  let left=T.max;
  if(W.tracks.length){const V=Tracks.view(),D=PRINT_FOOT.dirs,x0=cam.x-16,y0=cam.y-16,x1=cam.x+BW/r+16,y1=cam.y+BH/r+16,KN=TRACK_KINDS.length,cell=L.cell;
    all:for(let ti=W.tracks.length-1;ti>=0;ti--){const tr=W.tracks[ti],p=tr.p,np=tr.size,live=!!Tracks.live(tr)&&tr.tx===tr.tx,b=tr.box,st=tr.style,id=tr.art,line=trackLine(id),M=trackMen(tr,st),m=M.w+T.sample;
      if(!np||Math.max(b[2],live?tr.tx:-Infinity)+m<x0||Math.min(b[0],live?tr.tx:Infinity)-m>x1||Math.max(b[3],live?tr.ty:-Infinity)+m<y0||Math.min(b[1],live?tr.ty:Infinity)-m>y1)continue;
      const step=T.step[st],gold=tr.q&&Tracks.known.has(tr.q),last=live?np:np-1,mk=trackMasks(id,r,st);
      // (each kept stretch's bend and length, worked out once (gk), and each point's distance along the trail)
      const g=tr.gk||(tr.gk=[]);for(let i=g.length/3;i<np-1;i++)trackBend(p,i,p[3*i+3],p[3*i+4],g,3*i);
      if(L.s.length<np)L.s=new Float64Array(np*2);const S=L.s;S[0]=tr.s0;for(let i=1;i<np;i++)S[i]=S[i-1]+g[3*i-1];
      for(let i=last-1;i>=0;i--){const ax=p[3*i],ay=p[3*i+1],kept=i+1<np,bx=kept?p[3*i+3]:tr.tx,by=kept?p[3*i+4]:tr.ty,K=kept?g:trackBend(p,i,bx,by,L.bend,0),o=kept?3*i:0,cx=K[o],cy=K[o+1],len=K[o+2],mw=M.w+4;
        if(Math.max(ax,bx,cx)<x0-mw||Math.min(ax,bx,cx)>x1+mw||Math.max(ay,by,cy)<y0-mw||Math.min(ay,by,cy)>y1+mw)continue;
        const age=Tracks.sight(tr,i,V);if(age===null||len<.5)continue;
        // (its ground: kept with the trail once read; the stretch on to its walker read afresh)
        let G;if(kept){if(!tr.gc)tr.gc=[];G=tr.gc[i];if(!G)G=tr.gc[i]=trackCells(ax,ay,cx,cy,bx,by,len,new Float32Array(2+3*Math.min(L.cells,Math.ceil(len/cell)+1)))}else G=trackCells(ax,ay,cx,cy,bx,by,len,L.live);
        const fade=1-age*T.weather[ambWeather(ax,ay)]/G[0];if(!(fade>0))continue;
        const ns=G[1],sa=S[Math.min(i,np-1)];let seen=0;
        for(let c=0;c<ns;c++){const t=Math.min(1,c*cell/len),u=1-t;L.vis[c]=G[2+3*c]>=0&&Tracks.sees(tr,u*u*ax+2*u*t*cx+t*t*bx,u*u*ay+2*u*t*cy+t*t*by,V,age)?1:0;seen|=L.vis[c]}if(!seen)continue;
        for(let j=0;j<M.n;j++){const ph=M.f[j];for(let k=Math.ceil((sa-ph)/step);;k++){const s=ph+k*step-sa;if(s>=len)break;if(s<0)continue;const t=s/len,c=Math.min(ns-1,Math.round(s/cell));if(!L.vis[c])continue;
          // (its place on the bend, turned the way the bend runs there; a left or a right foot either side of its man's line)
          const u=1-t,dx=u*(cx-ax)+t*(bx-cx),dy=u*(cy-ay)+t*(by-cy),dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,side=line?0:k&1?1:-1,lat=M.q[j]+side*T.side+(line?0:(PX.hash(tr.seed+j,k,3)-.5)*2*T.stray),
            x=u*u*ax+2*u*t*cx+t*t*bx-uy*lat,y=u*u*ay+2*u*t*cy+t*t*by+ux*lat,px=Math.round((x-cam.x)*r),py=Math.round((y-G[4+3*c]-cam.y)*r);if(px<8||py<8||px>=BW-8||py>=BH-8)continue;
          const a=Math.min(1,T.alpha*G[3+3*c]*fade*(gold?1.5:1)),A1=Math.round(255*a),A0=Math.round(255*a*T.rim),rgb=L.rgb[gold?KN:G[2+3*c]],d=((Math.round(Math.atan2(uy,ux)/6.2832*D))%D+D)%D;
          for(const q of mk[2*d+(side<0?1:0)]){const at=(py+q[1])*BW+px+q[0],A=q[2]?A1:A0;if((U[at]>>>24)<A)U[at]=(A<<24|rgb)>>>0}
          if(px-8<N[0])N[0]=px-8;if(px+8>N[2])N[2]=px+8;if(py-8<N[1])N[1]=py-8;if(py+8>N[3])N[3]=py+8;
          if(--left<=0)break all}}}}}
  // (the layer put again where it was written this frame or the last, and laid on the scene)
  const u0=Math.min(B[0],N[0]),v0=Math.min(B[1],N[1]),u1=Math.max(B[2],N[2]),v1=Math.max(B[3],N[3]);
  if(u1>=u0&&v1>=v0)L.cv.getContext('2d').putImageData(L.im,0,0,u0,v0,u1-u0+1,v1-v0+1);
  B[0]=N[0];B[1]=N[1];B[2]=N[2];B[3]=N[3];
  if(N[2]>=N[0])ctx.drawImage(L.cv,0,0,BW,BH,0,0,BW/r,BH/r);
  return T.max-left}
// (one print as a picture of its own, for a hunt's prints over its field (battle/hunting.js): printMask's px in colour col (r, g, b),
// its deep middle whole, its rim TRACKS.rim; its corner ox, oy fine px from its place; kept)
const PRINT_PICS=new Map();
function printPic(id,d,left,z,col,st){const key=id+'|'+d+(left?'l':'r')+z+'|'+col;let S=PRINT_PICS.get(key);if(S)return S;const M=printMask(id,d,left,z,st||'foot');
  const ox=Math.min(...M.map(q=>q[0])),oy=Math.min(...M.map(q=>q[1]));
  S=mkc(Math.max(...M.map(q=>q[0]))-ox+1,Math.max(...M.map(q=>q[1]))-oy+1,G=>{for(const q of M){G.fillStyle='rgba('+col.join(',')+','+(q[2]?1:TRACKS.rim)+')';G.fillRect(q[0]-ox,q[1]-oy,1,1)}});
  S.ox=ox;S.oy=oy;PRINT_PICS.set(key,S);return S}
