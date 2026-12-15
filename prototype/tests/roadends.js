'use strict';
// A road's dead ends (gfx/worldways.js roadEnds, gfx/tileatlas.js atlasChunk, data/world.js WORLD_WAYS.road.fade; the owner,
// 2026-12-15: "Can we make road end more blend and not look like circle?"). Every road ended at its holding in a round knob: the
// fade at a dead end was there, but an end was known by counting the pieces at it, and ways are shared and doubled. An end is a
// run's end with no road past it; each once; none where a road goes on, at a junction or at a bridge; a short spur fades within
// its own length. On the map: the road is gone at its end and the picture is the same away from it.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,W=t.WORLD_WAYS,HW=W.road.hw[1]*t.WAY_LP,FD=W.road.fade;
 // (a straight road in pieces a px long; roads one after another, each its own run unless it starts where the last ended)
 const line=(x0,y0,x1,y1)=>{const A=[],n=Math.round(Math.hypot(x1-x0,y1-y0));for(let i=0;i<n;i++)A.push(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,x0+(x1-x0)*(i+1)/n,y0+(y1-y0)*(i+1)/n,HW,HW);return A},
  ends=(roads,br)=>{const A=[].concat(...roads),n=A.length/6,RL=new Float32Array(n);for(let k=1;k<n;k++){const o=k*6;RL[k]=A[o]===A[o-4]&&A[o+1]===A[o-3]?RL[k-1]+Math.hypot(A[o-4]-A[o-6],A[o-3]-A[o-5]):0}
    return t.roadEnds(Float32Array.from(A),RL,br)},
  at=(E,x,y)=>{for(let q=0;q<E.length;q+=3)if(Math.hypot(E[q]-x,E[q+1]-y)<1)return E[q+2];return 0};
 // ---- a road alone: both its ends, the whole fade
 {const E=ends([line(100,100,400,100)]);
  ok(E.length===6&&at(E,100,100)===FD&&at(E,400,100)===FD,'a road alone: its two ends, each fading over '+FD+' px (WORLD_WAYS.road.fade)')}
 // ---- two roads on one way: the same two ends, each once
 {const E=ends([line(100,100,400,100),line(100,100,400,100),line(400,100,100,100)]);
  ok(E.length===6&&at(E,100,100)===FD&&at(E,400,100)===FD,'three roads on one way, one of them the other way round: the same two ends, each once ('+E.length/3+')')}
 // ---- where the road goes on: a bend, two roads end to end
 {const E=ends([[...line(100,100,300,100),...line(300,100,300,300)]]),E2=ends([line(100,100,250,100),line(400,100,250,100)]);
  ok(E.length===6&&!at(E,300,100),'a road round a square corner: no end at the corner');
  ok(E2.length===6&&!at(E2,250,100),'two roads end to end: none where they meet')}
 // ---- a junction: the branch's end on the through road is no end
 {const E=ends([line(100,200,500,200),line(300,60,300,200)]);
  ok(E.length===9&&!at(E,300,200)&&at(E,300,60)===FD,'a branch onto a through road: its end at the junction is none, its far end and the through road\'s two are ('+E.length/3+')')}
 // ---- a short spur: it fades within its own length, off the road it leaves
 {const E=ends([line(100,200,500,200),line(300,200,300,185)]),f=at(E,300,185);
  ok(E.length===9&&f>=2&&f<=15-HW+2&&f<FD,'a spur 15 px off a through road: its end fades over '+f.toFixed(1)+' px, short of the road it leaves ('+HW+' px its half width)')}
 // ---- a bridge: the road's end at it is no dead end
 {const E=ends([line(100,100,400,100)],[{mx:420,my:100,L:20}]);
  ok(E.length===3&&at(E,100,100)===FD&&!at(E,400,100),'a road to a bridge: no end at the bridge, its other end as ever')}
 // ---- on the map
 Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});G.quietEvents=true;G.mode='world';G.modal=false;t.CHEAT.noFog=true;
 {const WM=t.WM,AH=t.atlasHeight(WM),TILE=t.TILE,CH=t.CHUNK,ways=()=>t.waysOf(t.WorldArt.ensure()),WY=ways(),E=WY.ends,RA=WY.RA,n=E.length/3;
  const paint=()=>{for(let i=0;i<5;i++)t.updateWorld(1/30);for(let i=0;i<160;i++){t.drawWorld();t.WorldArt.step(60)}t.drawWorld()};
  let bad=0,twice=0,full=0,atB=0;
  for(let q=0;q<E.length;q+=3){const x=E[q],y=E[q+1],f=E[q+2];let d=1e9;for(let o=0;o<RA.length&&d>.01;o+=6)d=Math.min(d,Math.hypot(RA[o]-x,RA[o+1]-y),Math.hypot(RA[o+2]-x,RA[o+3]-y));
   if(d>.01||!(f>=2&&f<=FD))bad++;if(f===FD)full++;for(let p=q+3;p<E.length;p+=3)if(Math.hypot(E[p]-x,E[p+1]-y)<1)twice++;
   if(WY.bridges.some(b=>Math.hypot(x-b.mx,y-b.my)<b.L/2+W.bridge.reach+10))atB++}
  ok(n>0&&!bad&&!twice&&!atB,'the map\'s roads have '+n+' dead ends, each at a piece\'s end, once, fading over 2 to '+FD+' px ('+full+' the whole '+FD+'), none at a bridge');
  // (an end on level dry land well inside the map, the whole fade: the picture round it, with its ends and without)
  const flat=(x,y)=>{for(let b=-40;b<=40;b+=8)for(let a=-40;a<=40;a+=8){const i=Math.floor((y+b)/TILE)*t.MW+Math.floor((x+a)/TILE);if(AH(x+a,y+b)!==0||WM.kind[i]===t.T_WATER||WM.river[i]&3)return false}return true};
  let sp=null;for(let q=0;q<E.length&&!sp;q+=3){const x=E[q],y=E[q+1];if(E[q+2]===FD&&x>300&&y>300&&x<t.MW*TILE-300&&y<t.MH*TILE-300&&flat(x,y))sp=[x,y]}
  if(!sp)info('no dead end on level dry land on this map: nothing to compare');
  else{const R=FD+HW+12,w=2*R,x0=Math.round(sp[0]-R),y0=Math.round(sp[1]-R),
    grab=()=>{Kit.goTo(sp[0],sp[1]);paint();const c=document.createElement('canvas');c.width=w;c.height=w;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const A=t.WorldArt;
      for(let cy=Math.floor(y0/CH);cy<=Math.floor((y0+w)/CH);cy++)for(let cx=Math.floor(x0/CH);cx<=Math.floor((x0+w)/CH);cx++){A.chunk(cx,cy);const r=A.chunks.get(cy*A.cols+cx);if(!r)continue;const s=r.fcv||r.cv,k=r.fcv?r.fr:1;g.drawImage(s,0,0,s.width,s.height,cx*CH-x0,cy*CH-y0,s.width/k,s.height/k)}
      return g.getImageData(0,0,w,w).data};
   const on=grab(),none=new Float32Array(0);let off=null;WY.ends=none;t.WorldArt.invalidate();
   try{const Y2=ways();Y2.ends=none;off=grab()}finally{WY.ends=E;t.WorldArt.invalidate();ways().ends=E}
   let near=0,far=0,tip=0,tipN=0;for(let y=0;y<w;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,d=Math.hypot(x0+x+.5-sp[0],y0+y+.5-sp[1]),df=Math.abs(on[o]-off[o])+Math.abs(on[o+1]-off[o+1])+Math.abs(on[o+2]-off[o+2])>24;
     if(d<4){tipN++;if(df)tip++}if(df){if(d<=FD+HW+6)near++;else far++}}
   ok(near>=40&&!far,'round the end at '+Math.round(sp[0]/TILE)+','+Math.round(sp[1]/TILE)+' the picture differs from the unfaded one at '+near+' px within '+Math.round(FD+HW+6)+' px of it, at none farther off');
   ok(tip>=tipN*.6,'at the end itself the road is gone: '+tip+' of '+tipN+' px within 4 px of it are the land\'s, not the knob\'s')}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
