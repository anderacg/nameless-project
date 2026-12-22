'use strict';

// The ground overlay uses painted rows. Its height and water masks use the original map rows.
Kit.suite(({ok})=>{
  const t=T,A=t.WorldArt,saved={view:A.view,chunks:A.chunks,motion:window.reducedMotion,state:window.viewState,water:t.WORLD3D.water.on};
  const water=new t.Waterline3D(),size=64,n=size*size,wet=new Uint8Array(n),ice=new Uint8Array(n);
  const dep=new Int16Array(n),lift=new Int16Array(n).fill(4),shd=new Uint8Array(n),shore=[];
  for(let i=0;i<n;i++){
    const x=i%size,y=Math.floor(i/size);
    wet[i]=x>=12?1:0;ice[i]=y>=48?1:0;shd[i]=Math.max(0,x-11);dep[i]=y+2;
    if(x===12)shore.push(2*x,2*y,157)
  }
  const rec={cx:0,cy:0,cv:t.mkcv(size,size),wet,ice,shore:Int16Array.from(shore),dep,shd,lift,fr:2};
  const render=(time,detail=true,bridges=[],decks=[],r=2)=>{
    const cv=t.mkcv(size*r,size*r),g=cv.getContext('2d');
    g.setTransform(r,0,0,r,0,0);
    water.draw(g,{x:0,y:0},r,time,detail,bridges,decks);
    const px=g.getImageData(0,0,cv.width,cv.height).data,marks=[];
    for(let i=3;i<px.length;i+=4)if(px[i]){
      const x=Math.floor((i>>2)%cv.width/r),y=Math.floor((i>>2)/cv.width/r);
      marks.push([x,y,px[i]])
    }
    return marks
  };
  try{
    A.view=new Set([0]);A.chunks=new Map([[0,rec]]);
    window.reducedMotion=()=>false;window.viewState=()=>2;
    ok(t.Water3D.on()&&!render(0).length,'while the graphics chip moves the water (gfx/water3d.js) no foam is painted for its banks');
    t.WORLD3D.water.on=false;
    const far=render(0,false),near=render(0),coarse=render(0,true,[],[],1);
    ok(far.length&&far.every(([x])=>x===12)&&near.some(([x])=>x>12)&&coarse.some(([x])=>x>12),
      'close views add a second crest toward open water at either drawing resolution');
    ok(near.every(([x,y])=>x>=12&&y<46),'foam stops at dry land and the lifted edge of the ice');
    ok(render(1800).length===0,'the crest recedes over half a cycle');
    window.reducedMotion=()=>true;
    ok(JSON.stringify(render(1800))===JSON.stringify(near),'reduced motion holds the water still');
    A.chunks.set(0,{...rec,shore:new Int16Array()});
    const mesh={visible:true,position:{x:20,z:20},userData:{contacts:[[12,6,2.3],[12,-6,2.3]]}};
    const bridges=[[{ux:0,uy:1},{mesh}]],decks=[{x:18,z:32,dx:1,dz:0,len:16}];
    const stone=render(0,true,bridges);
    ok(stone.some(([x,y])=>x<14&&Math.abs(y-30)<3)&&stone.some(([x,y])=>x>26&&Math.abs(y-30)<3),
      'both cutwaters turn with the bridge and their ripples follow the painted lift');
    mesh.visible=false;
    ok(!render(0,true,bridges).length,'a hidden bridge leaves no water marks');
    const port=render(0,true,[],decks);
    ok(port.some(([x,y])=>x<21&&y<30)&&port.some(([x,y])=>x>31&&y>30)&&!render(0,false,[],decks).length,
      'pier ripples run to the end posts and disappear in the distant view');
    mesh.visible=true;mesh.userData.contacts=[[12,5],[12,-5]];
    const timber=render(0,true,bridges);
    ok(timber.length&&timber.every(([x,y])=>x>=12&&Math.abs(y-30)<5),'timber piles scatter short arcs on the water');
    ice.fill(1);
    ok(!render(0,true,bridges,decks).length,'no ripples under ice');
    ice.fill(0);window.viewState=()=>1;A.chunks.set(0,rec);
    ok(!render(0,true,bridges,decks).length,'no animated foam or ripples in remembered terrain')
  }finally{
    A.view=saved.view;A.chunks=saved.chunks;window.reducedMotion=saved.motion;window.viewState=saved.state;t.WORLD3D.water.on=saved.water
  }
});
