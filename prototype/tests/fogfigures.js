'use strict';
// A figure you see drawn whole at your sight's edge (the owner, 2026-12-02: "Why deer is get cut off"; world/fog.js fogFigures,
// fogFigCut). The remembered scene is put back over all but your sight (fogMem); a deer seen by where it stands, its head past the
// rim, lost its head to it. Here a herd stands at the rim facing out: each deer's own px on the screen as with no remembered scene
// put back at all; and with none kept clear (FOG_FIGS.most 0), as before, it is cut (so the check bites).
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P;Kit.begin('soldier',1);Kit.world({encCool:1e9});G.mode='world';G.modal=false;G.paused=true;t.CHEAT.noFog=false;window.requestAnimationFrame=()=>0;
 const hs=t.W.critters.map(t.asHerd).filter(c=>c.wild&&['deer','stag','reindeer','gazelle'].includes(c.id));hs.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));
 const SP=new WeakSet(),ca=window.critterArt,P2=CanvasRenderingContext2D.prototype,di=P2.drawImage,fm=window.fogMem,most=t.FOG_FIGS.most;let rec=null;
 window.critterArt=(...a)=>{const r=ca(...a);SP.add(r.s);return r};
 P2.drawImage=function(img,...a){if(rec&&SP.has(img)&&a.length===2&&this.canvas===t.cv)rec.push({m:this.getTransform(),x:a[0],y:a[1],img});return di.call(this,img,...a)};
 // (a frame: each deer drawn, its own px on the screen as they came out)
 const frame=()=>{rec=[];t.drawWorld();const g=t.cv.getContext('2d'),out=rec.map(r=>{const W=r.img.width,H=r.img.height,s=r.img.getContext('2d').getImageData(0,0,W,H).data,px=[];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(s[(y*W+x)*4+3]<250)continue;const sx=r.x+x+.5,sy=r.y+y+.5,X=Math.floor(r.m.a*sx+r.m.c*sy+r.m.e),Y=Math.floor(r.m.b*sx+r.m.d*sy+r.m.f);if(X>=0&&Y>=0&&X<t.cv.width&&Y<t.cv.height)px.push(X,Y)}
   return px});rec=null;const D=g.getImageData(0,0,t.cv.width,t.cv.height).data;return out.map(px=>{const c=[];for(let i=0;i<px.length;i+=2){const j=(px[i+1]*t.cv.width+px[i])*4;c.push(D[j],D[j+1],D[j+2])}return c})};
 const off=(A,B)=>{let n=0,all=0;A.forEach((a,k)=>{const b=B[k];if(!b||b.length!==a.length)return;for(let i=0;i<a.length;i+=3){all++;if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)n++}});return{n,all}};
 try{let done=false;
  for(const c of hs.slice(0,12)){
   // (you west of the herd, your sight's rim through it: each deer facing east, its head past the rim)
   Kit.goTo(c.x-60,c.y);for(let i=0;i<3;i++)t.updateWorld(1/30);G.paused=true;const e=t.yourSight().eyes[0];if(!e)continue;
   P.x=c.x-(e.r-3)-(e.x-P.x);P.y=c.y-(e.y-P.y);t.W.seen.fill(1);for(let i=0;i<20;i++){t.drawWorld();t.WorldArt.step(60)}
   const F=c.members(null);if(!F)continue;for(const m of F.m){m.f=1;m.x=c.x+((m.x-c.x)>>2);m.y=c.y+((m.y-c.y)>>2)}
   const A=frame();if(!A.length)continue;
   window.fogMem=()=>{};const B=frame();window.fogMem=fm;t.FOG_FIGS.most=0;const C=frame();t.FOG_FIGS.most=most;
   const now=off(A,B),was=off(C,B);if(was.n<8)continue;done=true;
   ok(now.n<=Math.max(2,now.all*.01),'a deer at your sight\'s edge drawn whole: '+now.n+' of its '+now.all+' px not as it is with no fog put back ('+A.length+' drawn, '+c.id+')');
   ok(was.n>=8,'with none kept clear, as before: '+was.n+' of them cut off by the remembered ground (so the check bites)');break}
  if(!done)ok(false,'no herd found standing at your sight\'s edge with a part past it');
 }finally{window.critterArt=ca;P2.drawImage=di;window.fogMem=fm;t.FOG_FIGS.most=most}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
