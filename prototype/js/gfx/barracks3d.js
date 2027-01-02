'use strict';

class Barracks3D extends Shop3D{
  lay(){this.hall();this.standard();this.yard()}
  *buildSteps(V,l){
    this.lay(l);
    return {...yield* this.finish(V,l,[-4.64,2.94,6.36]),guard:this.turn(3.9,7.6,0)}
  }
  hall(){
    const rank=this.tier,fort=rank===2,h=[11,13,12][rank],end=fort?5:13;
    const shell=fort?'stone':rank?'plaster':'oak';
    // The hall stands behind its doorway's hollow, and round it.
    const {half,top,deep}=Barracks3D.way;
    const round=(left,right,back,front,z,Z,mat)=>{
      this.box(left,right,back,deep,z,Z,mat);
      this.box(left,-half,deep,front,z,Z,mat);
      this.box(half,right,deep,front,z,Z,mat);
      if(Z>top)this.box(-half,half,deep,front,Math.max(z,top),Z,mat)
    };
    round(-13.4,end+.4,-13.3,1.3,-.65,2.1,'stone');
    round(-13,end,-13,1,2,h,shell);
    for(const x of [-13,-6,0,6,13]){
      if(x>end)continue;
      this.box(x-.39,x+.39,-13.35,x?1.3:deep,1.9,h+.1,'beam');
      if(!x)this.box(-.39,.39,deep,1.3,top,h+.1,'beam')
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
  // Its doorway: half its width, its head, how far in its hollow goes.
  static way={half:2.4,top:8.6,deep:-3.6};
  // Where its door stands on the map, for lot l (world/lotdoors.js).
  static door(l){
    const a=(l.yaw||0)*Math.PI/4,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    return {x:(l.x+l.n/2)*TILE-s*1.8,y:(l.y+l.n/2)*TILE+c*1.8,nx:-s,ny:c}
  }
  // Two leaves that open (doors3d.js) before a hollow, dark with depth.
  door(){
    const {half,top,deep}=Barracks3D.way,K=DOORS3D.hollow,e=.02;
    const inside=(points,mat,gloom)=>{
      this.face(points,mat);
      Object.assign(this.out.at(-1),{gloom,lee:[-this.s,this.c]})
    };
    const H=top-e,w=half-e,back=deep+e;
    inside([[-w,back,0],[w,back,0],[w,back,H],[-w,back,H]],'oak',[K.side[1],K.side[1]]);
    for(const x of [-w,w])inside([[x,1.3,0],[x,back,0],[x,back,H],[x,1.3,H]],'oak',K.side);
    inside([[-w,1.3,H],[-w,back,H],[w,back,H],[w,1.3,H]],'beam',K.side);
    inside([[-w,1.3,.2],[-w,back,.2],[w,back,.2],[w,1.3,.2]],'oak',K.floor);
    const door={foot:this.point(0,1.6,0),out:this.point(0,3,0),most:DOORS3D.swing};
    for(const s of [-1,1]){
      const x=1.16*s,from=this.out.length;
      this.box(x-1.07,x+1.07,1.6,1.79,.21,top,'oak');
      for(const h of [1.6,7])this.box(x-1.09,x+1.09,1.75,1.94,h,h+.51,'iron');
      this.box(x*.45-.18,x*.45+.18,1.76,2.05,4.4,4.97,'brass');
      const leaf={door,hinge:this.point(s*2.23,1.6,0),far:this.point(s*.09,1.6,0)};
      for(const f of this.out.slice(from))f.hung=leaf;
      this.box(s*2.87-.43,s*2.87+.43,1.42,2.07,.17,9.7,'beam')
    }
    this.box(-3.58,3.58,1.3,2.24,top,10,'cut');
    this.box(-3.3,3.3,1.23,2.7,.03,.34,'stone')
  }
  porch(){
    for(const s of [-1,1]){
      const x=s*3.54;
      this.box(x-.4,x+.4,4.5,5.3,0,9.73,'beam');
      this.beam([x,4.9,7.25],[s*1.36,4.9,9.4],.48,'cut');
      this.face([[0,1.11,12.73],[0,5.89,12.73],[s*4.97,5.89,9.68],[s*4.97,1.11,9.68]],'roof');
      this.beam([0,5.85,12.78],[s*4.98,5.85,9.69],.46,'cut')
    }
    this.solid([[-4.62,9.25],[4.62,9.25],[0,12.53]],5,5.63,'oak');
    this.box(-4.7,4.7,4.57,5.76,9,9.66,'beam')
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
  // Pikes and shields on their rack, its middle at (X, Y).
  rack(X=-9.5,Y=4.74){
    const at=x=>X+9.5+x,y=Y-4.74;
    for(const x of [-13,-6].map(at))this.box(x-.32,x+.32,y+4.22,y+4.94,0,5.86,'beam');
    for(const h of [.67,4.36])this.box(at(-14),at(-5),y+4.4,y+5.08,h,h+.67,'cut');
    for(const x of [-12.2,-10.5,-8.8,-7.1].map(at)){
      this.beam([x-.31,y+5.56,.15],[x+.36,y+5.16,8.37],.31,'oak');
      this.solid([[x-.23,8.27],[x+.36,7.7],[x+.95,8.27],[x+.36,10.4]],y+5.06,y+5.34,'blade')
    }
    for(const x of [-11.57,-7.64].map(at))this.shield(x,y+5.9,2.44)
  }
  shield(x,y,h){
    this.disk(x,y,h,2.05,'brass');this.disk(x,y+.08,h,1.71,'cloth');
    this.disk(x,y+.16,h,.63,'blade')
  }
  yard(){
    const rim=[[-13.3,.8],[-14.9,4.8],[-14.58,11],[-13.16,14],[-9,14.73],[-3.26,14.29],
      [2.84,14.84],[10.9,14.15],[14.12,12.42],[14.83,6.68],[13.25,.8]];
    for(let i=1;i<rim.length;i++)this.face([[0,.84,.13],[...rim[i-1],.12],[...rim[i],.12]],'dirt');
    this.box(-2.74,2.74,2.64,15.3,.11,.2,'stone');
    this.rack();
    this.butt(...Barracks3D.drill.butt);
    if(this.tier)for(const s of [-1,1]){
      for(const x of [6.7,14])this.box(s*x-.43,s*x+.43,13.8,14.64,0,3.27,'beam');
      this.box(s*10.35-4,s*10.35+4,14,14.56,1.87,2.58,'cut')
    }
    this.dummy(...Barracks3D.drill.dummy)
  }
  // An archer's butt on its stand, its rings down the yard.
  butt(bx,by){
    for(const x of [-2.1,2.1])this.beam([bx+x,by+.17,.02],[bx,by-.4,6.29],.53,'beam');
    this.beam([bx,by-2.41,0],[bx,by-.13,5.72],.62,'beam');
    for(const [i,m] of ['oak','straw','white','red','white','red'].entries())
      this.disk(bx,by+i*.09,4.85,[3.43,3.09,2.67,2.05,1.42,.76][i],m)
  }
  // A thing turned round its upright at (x, y): rings of [height, half width], its top closed.
  turned(x,y,rings,mat,n=8){
    const ring=([h,r])=>Array.from({length:n},(_,i)=>{
      const a=Math.PI*2*i/n;return [x+r*Math.cos(a),y+r*Math.sin(a),h]
    });
    let a=ring(rings[0]);
    for(const next of rings.slice(1)){
      const b=ring(next);
      for(let i=0;i<n;i++){const j=(i+1)%n;this.face([a[i],a[j],b[j],b[i]],mat)}
      a=b
    }
    this.face(a,mat)
  }
  // The straw man (2026-12-25, the owner: "Can you audit the structures and remove blocky looking things?"): a round post, a bound
  // sheaf for its body and a smaller one for its head, a belt of cord, a cross arm and two struts at its foot.
  dummy(x,y){
    this.turned(x,y,[[0,.48],[7.2,.38]],'beam',6);
    this.beam([x-3.2,y,5],[x+3.2,y,5],.6,'oak');
    this.turned(x,y,[[2.5,.75],[3,1.35],[4.9,1.52],[5.7,1.1],[6,.5]],'straw');
    this.turned(x,y,[[3.3,1.5],[3.8,1.56]],'beam');
    this.turned(x,y,[[6.05,.45],[6.45,.92],[7.4,.96],[7.95,.4]],'straw');
    for(const s of [-1,1])this.beam([x+s*1.9,y,-.1],[x,y,1.9],.4,'beam')
  }
  // The yard's straw man and its butt, from the lot's middle (the butt's rings look down the yard).
  static drill={dummy:[-8.16,10.87],butt:[10.5,5.56]};
  // Where men drill in lot l's yard (world/drill.js): one striking the dummy, a bowman before the butt, over the yard's rail.
  static drills(l){
    const D=Barracks3D.drill,at=Barracks3D.placer(l);
    return [at('dummy',D.dummy[0]+DRILL.reach,D.dummy[1],-1,0),at('butt',D.butt[0],D.butt[1]+DRILL.range,0,-1)]
  }
  // (plot px on the map: (kind, x, y, the way he looks) of lot l to a man's place there)
  static placer(l){
    const a=(l.yaw||0)*Math.PI/4,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    const X=(l.x+l.n/2)*TILE,Y=(l.y+l.n/2)*TILE;
    return (kind,x,y,fx,fy)=>({kind,x:X+c*x-s*y,y:Y+s*x+c*y,dir:Math.atan2(s*fx+c*fy,c*fx-s*fy)})
  }
  static sentry(t,o,ents,cam){
    if(B||!t.gar||GuardTalk.vacant(t,'barracks')||!MapCam.shows('watch')||t.ruined()||t.besieged())return;
    const p=o.mesh.position,x=p.x+o.guard[0],y=p.z+o.guard[2];
    if(!inSight(x,y))return;
    GuardFigure.show(t,x,y);
    ents.push({x,y,lift:p.y+.15,top:true,f:()=>{
      const pose=idleLife(t.seed,performance.now()/1000,'foot').pose||0;
      drawFig(figFollower(facCol(t),2,t.races[0],false,pose),x-cam.x,y-cam.y,-1)
    }})
  }
}
