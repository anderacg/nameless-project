'use strict';

// One 32 px house plot, with the street at +y. The hall, equipment and cloth share one texture sheet.
class Barracks3D extends Site3D{
  static roofs={vale:0xa94b32,karn:0x535c73,league:0x397078,sylvan:0x237962,ashgor:0x905337};
  static colors={oak:0x885034,cut:0xcc9456,beam:0x54332b,iron:0x403844,blade:0xbcc6cf,brass:0xebb853,
    glass:0xe9aa5c,dark:0x2c2326,straw:0xdfab56,white:0xf4e4ba,red:0xbb3927,dirt:0x96724d};
  constructor(t,l,live){
    super(l,[]);
    this.tier=t.T.fort?2:t.T.rural?0:1;
    this.col=live?facCol(t):t._memCol||facCol(t);
    const cul=holdingCulture(t);
    this.device=live&&t.owner&&BANNER_DEV[facDev(t.owner)]||BANNER_DEV.sword;
    this.colors={...Barracks3D.colors,cloth:parseInt(this.col.slice(1),16),
      roof:Barracks3D.roofs[cul]||Barracks3D.roofs.vale,base:0x74675c,stone:cul==='karn'?0x78737a:0xad9e87,
      plaster:cul==='sylvan'?0xe0d6ac:0xdab580,ink:parseInt(devInk(this.col).D[0].slice(1),16)};
    const angle=(l.yaw||0)*Math.PI/4;
    this.c=Math.round(Math.cos(angle));this.s=Math.round(Math.sin(angle))
  }
  point(x,y,h){return [2*x,2*y,2*h]}
  turn(x,y,h){return [this.c*x-this.s*y,h,this.s*x+this.c*y]}
  paint(f,u,v){
    const m=f.mat,col=this.colors[m],x=Math.floor(u/2),y=Math.floor(v/2);
    let k=.95+.09*hs(x,y,this.seed);
    if(m==='stone'||m==='roof'){
      const row=Math.floor(v/4),step=m==='stone'?9:5,i=Math.floor((u+row*step*.5)/step);
      k*=.83+.31*hs(i,row,this.seed);
      if(Math.floor(v)%4===0||Math.floor(u+row*step*.5)%step===0)k*=m==='stone'?.72:.8
    }else if(m==='oak'||m==='beam')k*=.81+.28*hs(x,Math.floor(v/10),this.seed);
    else if(m==='dirt')k*=.83+.28*hs(x,y,28);
    return [col>>16,col>>8&255,col&255].map(c=>Math.min(255,Math.round(c*k))).concat(m==='glass'?254:255)
  }
  build(V,l){
    this.hall();this.standard();this.yard();
    const mesh=buildingMesh(V,this.out.sort((a,b)=>b.fh-a.fh),(f,u,v)=>this.paint(f,u,v),([x,y,h])=>this.turn(x/2,y/2,h/2));
    mesh.position.set((l.x+l.n/2)*TILE,0,(l.y+l.n/2)*TILE);
    const [x,y,z]=this.turn(-4.64,2.94,6.36);
    return {mesh,mount:{x,y,z,k:.78,angle:Math.atan2(-this.s,this.c)},guard:this.turn(3.9,7.6,0)}
  }
  hall(){
    const rank=this.tier,fort=rank===2,h=[9,13,12][rank],end=fort?5:13;
    const shell=fort?'stone':rank?'plaster':'oak';
    this.box(-13.4,end+.4,-13.3,1.3,-.65,2.1,'stone');
    this.box(-13,end,-13,1,2,h,shell);
    for(const x of [-13,-6,0,6,13]){
      if(x>end)continue;
      this.box(x-.39,x+.39,-13.35,1.3,1.9,h+.1,'beam')
    }
    for(const y of [-13.56,.65]){
      this.box(-13.45,end+.36,y,y+.93,h-.78,h+.13,'beam');
      if(rank===1)this.box(-13.4,13.4,y,y+.92,8.6,9.35,'beam')
    }
    for(const x of [-9.5,9.5]){
      if(x>end)continue;
      this.window(x,1.04,4.1);this.window(x,-13.04,4.1);
      if(rank===1){
        this.beam([x-2.5,1.2,9.2],[x+2.5,1.2,12.6],.56,'beam');
        this.beam([x+2.5,1.2,9.2],[x-2.5,1.2,12.6],.56,'beam')
      }
    }
    this.roof(-14.5,fort?4.4:14.5,h,rank?7:5.9);
    this.door();
    if(rank===1)this.porch();
    if(fort)this.tower()
  }
  window(x,y,h){
    const s=Math.sign(y);
    this.box(x-1.66,x+1.66,y-.16,y+.16,h-.37,h+3.45,'dark');
    for(const i of [-1,1]){
      const u=x+i*.57,v=y+s*.2;
      this.box(u-.41,u+.41,v-.05,v+.05,h,h+2.96,'glass')
    }
    this.box(x-1.87,x+1.87,y-.44,y+.44,h-.61,h-.21,'cut')
  }
  roof(left,right,h,rise){
    for(const s of [-1,1]){
      const y=-6+s*8.7;
      this.face([[left,-6,h+rise],[right,-6,h+rise],[right,y,h-.4],[left,y,h-.4]],'roof');
      this.box(left,right,y-.26,y+.26,h-1,h-.36,'beam');
      for(const x of [left,right])this.beam([x,y,h-.6],[x,-6,h+rise],.66,'cut')
    }
    for(const x of [left+.8,right-.8]){
      this.face([[x,-14.7,h-.4],[x,2.7,h-.4],[x,-6,h+rise]],'oak');
      this.box(x-.41,x+.41,-6.4,-5.6,h-.15,h+rise-.1,'beam')
    }
    this.box(left-.36,right+.36,-6.47,-5.53,h+rise-.3,h+rise+.54,'cut')
  }
  door(){
    this.box(-3.1,3.1,1.27,1.69,0,8.34,'dark');
    for(const s of [-1,1]){
      const x=1.16*s;
      this.box(x-1.07,x+1.07,1.6,1.79,.21,7.2,'oak');
      for(const h of [1.39,5.58])this.box(x-1.09,x+1.09,1.75,1.94,h,h+.51,'iron');
      this.box(x*.45-.18,x*.45+.18,1.76,2.05,3.48,4.05,'brass');
      this.box(s*2.87-.43,s*2.87+.43,1.42,2.07,.17,8.14,'beam')
    }
    this.box(-3.58,3.58,1.3,2.24,7.3,8.23,'cut');
    this.box(-3.3,3.3,1.23,2.7,.03,.34,'stone')
  }
  porch(){
    for(const s of [-1,1]){
      const x=s*3.54;
      this.box(x-.4,x+.4,4.5,5.3,0,8.73,'beam');
      this.beam([x,4.9,6.25],[s*1.36,4.9,8.4],.48,'cut');
      this.face([[0,1.11,11.73],[0,5.89,11.73],[s*4.97,5.89,8.68],[s*4.97,1.11,8.68]],'roof');
      this.beam([0,5.85,11.78],[s*4.98,5.85,8.69],.46,'cut')
    }
    this.solid([[-4.62,8.25],[4.62,8.25],[0,11.53]],5,5.63,'oak');
    this.box(-4.7,4.7,4.57,5.76,8,8.66,'beam')
  }
  tower(){
    this.box(3.9,14.15,-13.64,1.85,-.48,19.91,'stone');
    this.box(3.51,14.54,-14,2.22,18.72,19.7,'base');
    this.box(3.15,14.9,-14.31,2.53,19.7,20.8,'stone');
    this.box(4.17,13.83,-13.24,1.46,20.79,20.94,'beam');
    for(const x of [3.22,13.48])this.box(x,x+1.35,-14.24,2.46,20.8,21.6,'base');
    for(const y of [-14.24,1.11])this.box(4.57,13.48,y,y+1.35,20.8,21.6,'base');
    for(const x of [3.15,12.23])for(const y of [-14.31,-7.1,-.14])this.box(x,x+2.67,y,y+2.67,20.73,23.25,'stone');
    for(const y of [-14.31,-.14])this.box(7.83,10.22,y,y+2.67,20.73,23.25,'stone');
    for(const y of [-10.72,-3.08]){
      this.box(14,14.25,y-.54,y+.54,10.5,14.49,'dark');
      this.box(14.05,14.46,y-.94,y+.94,10,10.51,'base')
    }
    this.banner(9,2.15,16.8,6.5,10)
  }
  banner(x,y,h,w,d,side=1){
    const r=w/2;
    if(side===1)this.box(x-r-.47,x+r+.47,y-(y<0?1.17:.39),y+.17,h,h+.5,'brass');
    this.face([[x-r,y,h],[x+r,y,h],[x+r,y,h-d+1.53],[x,y,h-d],[x-r,y,h-d+1.53]],'cloth');
    const [dx,dy]=devFit(this.device,5,5),k=w/6.64;
    this.device.forEach((row,j)=>[...row].forEach((c,i)=>{
      if(c==='.')return;
      const u=x+(i+dx-2.5)*k,v=h-1-(j+dy)*k;
      const a=y+side*.06;
      this.face([[u,a,v],[u+k,a,v],[u+k,a,v-k],[u,a,v-k]],'ink')
    }))
  }
  standard(){
    const h=[15,20.1,19][this.tier];
    this.box(-7.53,-6.94,-6.27,-5.68,h-.55,h+9.15,'beam');
    this.box(-7.72,-6.76,-6.46,-5.49,h+8.9,h+9.91,'brass');
    this.banner(-7.23,-5.5,h+8.4,5.95,7.52);
    this.banner(-7.23,-6.45,h+8.4,5.95,7.52,-1)
  }
  disk(x,y,h,r,mat){
    this.face(Array.from({length:12},(_,i)=>{
      const a=Math.PI*i/6;return [x+r*Math.cos(a),y,h+r*Math.sin(a)]
    }),mat)
  }
  rack(){
    for(const x of [-13,-6])this.box(x-.32,x+.32,4.22,4.94,0,5.86,'beam');
    for(const h of [.67,4.36])this.box(-14,-5,4.4,5.08,h,h+.67,'cut');
    for(const x of [-12.2,-10.5,-8.8,-7.1]){
      this.beam([x-.31,5.56,.15],[x+.36,5.16,8.37],.31,'oak');
      this.solid([[x-.23,8.27],[x+.36,7.7],[x+.95,8.27],[x+.36,10.4]],5.06,5.34,'blade')
    }
    for(const x of [-11.57,-7.64]){
      this.disk(x,5.9,2.44,2.05,'brass');this.disk(x,5.98,2.44,1.71,'cloth');
      this.disk(x,6.06,2.44,.63,'blade')
    }
  }
  yard(){
    const rim=[[-13.3,.8],[-14.9,4.8],[-14.58,11],[-13.16,14],[-9,14.73],[-3.26,14.29],
      [2.84,14.84],[10.9,14.15],[14.12,12.42],[14.83,6.68],[13.25,.8]];
    for(let i=1;i<rim.length;i++)this.face([[0,.84,.13],[...rim[i-1],.12],[...rim[i],.12]],'dirt');
    this.box(-2.74,2.74,2.64,15.3,.11,.2,'stone');
    this.rack();
    for(const x of [8.4,12.6])this.beam([x,5.73,.02],[10.5,5.16,6.29],.53,'beam');
    this.beam([10.5,3.15,0],[10.5,5.43,5.72],.62,'beam');
    for(const [i,m] of ['oak','straw','white','red','white','red'].entries())
      this.disk(10.5,5.56+i*.09,4.85,[3.43,3.09,2.67,2.05,1.42,.76][i],m);
    if(this.tier)for(const s of [-1,1]){
      for(const x of [6.7,14])this.box(s*x-.43,s*x+.43,13.8,14.64,0,3.27,'beam');
      this.box(s*10.35-4,s*10.35+4,14,14.56,1.87,2.58,'cut')
    }
    this.dummy(-8.16,10.87)
  }
  dummy(x,y){
    this.box(x-.39,x+.39,y-.39,y+.39,0,7.81,'beam');
    this.box(x-3.28,x+3.28,y-.44,y+.44,4.61,5.41,'oak');
    this.box(x-1.37,x+1.37,y-1.16,y+1.16,2.67,5.82,'straw');
    this.box(x-1.49,x+1.49,y-1.28,y+1.28,3.19,3.81,'beam');
    this.box(x-.94,x+.94,y-.92,y+.92,6,7.92,'straw')
  }
  static hit(mesh,x,z,cam){
    const ray=new THREE.Raycaster(new THREE.Vector3(x,up3(x,z),z),cam.getWorldDirection(new THREE.Vector3()));
    ray.ray.recast(-500);mesh.updateMatrixWorld();
    return ray.intersectObject(mesh,false).length>0
  }
  static sentry(t,o,ents,cam){
    if(B||!t.gar||!MapCam.shows('watch')||t.ruined()||t.besieged())return;
    const p=o.mesh.position,x=p.x+o.guard[0],y=p.z+o.guard[2];
    if(!inSight(x,y))return;
    ents.push({x,y,lift:p.y+.15,top:true,f:()=>{
      const pose=idleLife(t.seed,performance.now()/1000,'foot').pose||0;
      drawFig(figFollower(facCol(t),2,t.races[0],false,pose),x-cam.x,y-cam.y,-1)
    }})
  }
}
