'use strict';

// Siege art uses the same pixels as the guards. Local +X faces the target.
class SiegeModel3D extends TimberModel3D{
  constructor(){super(1)}
  wheels(x,z){
    const [dark,oak,gold]=this.wood;
    this.box(0,2.25,0,2*x+4,2.2,2*z-2,dark);
    for(const u of [-x,x])for(const s of [-1,1]){
      const rim=d=>Array.from({length:20},(_,i)=>{
        const a=i*Math.PI/10;return [u+3.12*Math.cos(a),3+3.12*Math.sin(a),s*(z+d)]
      });
      const a=rim(-1),b=rim(1);
      this.belt(a,b,[this.iron]);this.face(oak,a);this.face(gold,b.reverse());
      this.box(u,2,s*(z+1),2,2,.86,dark)
    }
  }
  frame(){
    const [dark,oak,gold]=this.wood;
    this.wheels(12,8);
    for(const s of [-1,1]){
      const z=s*6;
      this.box(0,4.3,z,34,2.2,2.1,oak);
      for(const x of [-12,12]){
        this.beam([x,5,z],[0,33,z],2.45,x<0?gold:oak);
      }
      this.box(0,16,z,16,1.6,2,dark);
      this.box(0,30,z,4.4,4,3,dark);
      this.box(0,18,z,14,.65,2.25,gold)
    }
    for(const x of [-12,12])this.box(x,5,0,1.8,1.55,13,dark);
    this.box(0,32,0,2,2,17,this.iron);
    for(const x of [-14,14])this.box(x,4.4,0,1,1,15,0xbda06b)
  }
  arm(){
    const [dark,oak,gold]=this.wood;
    this.box(10.5,-1,0,43,2,1.9,gold);
    this.box(-6,-1.22,0,11,2.44,2.36,oak);
    for(const x of [-10,-2,2,30])this.box(x,-1.34,0,1.1,2.68,2.58,dark)
  }
  weight(){
    const [dark,oak,gold]=this.wood;
    this.box(0,-8.7,0,7.6,6,7.7,oak);
    for(const z of [-3.3,3.3])this.box(0,-8.9,z,1.6,9.1,1.7,dark);
    for(const y of [-8.6,-4])this.box(0,y,0,7.9,1,8.14,this.iron);
    this.box(0,-3.13,0,7.9,.61,8.1,gold);
    this.box(0,-.67,0,1.5,1.34,8.7,this.iron)
  }
  sling(){
    for(const z of [-1.5,1.5])this.beam([0,0,0],[0,-8,z],.46,0xd8bf8a);
    this.box(0,-9,0,4.1,1.4,3.8,0x573322)
  }
  smashed(){
    for(let i=0;i<6;i++)this.beam([-15+i*3,1.1,i%2?-7:6],[i*3,1.4+i*.7,i%2?6:-7],1.9,this.wood[i%3]);
    this.box(-6,0,0,2.6,8,2.6,this.wood[0]);
    this.box(9,0,2,6,5.6,6,this.iron)
  }
  catapult(){
    for(const s of [-1,1]){
      this.box(0,0,s*3,11,1.2,1.4,this.wood[0]);
      this.box(1,1,s*3,1.28,4.6,1.2,this.wood[1]);
      this.beam([-4,.7,3*s],[1,5,3*s],.85,this.wood[2])
    }
    for(const x of [-4,4])this.box(x,.14,0,1,1.38,7,this.wood[1]);
    this.box(1,4.5,0,1.4,1.27,8,this.iron)
  }
  spoon(){
    this.box(-3,-.42,0,7,.84,.97,this.wood[2]);
    this.lathe(-6.3,-.4,0,[[0,1],[1.1,1.62]],[this.wood[0],this.wood[1]],7)
  }
  stone(){this.lathe(0,-2,0,[[0,1.08],[1.65,2.25],[3.3,1.79],[4,.84]],[0x756b61,0x948674,0x645b55],7)}
  shed(){
    const [dark,oak,gold]=this.wood;
    this.wheels(11,10);
    for(const s of [-1,1]){
      const z=8*s;
      for(const x of [-14,0,14]){
        this.box(x,4,z,1.64,10,1.57,oak);
        this.beam([x,13,z],[x,18,0],1.25,dark);
        this.box(x,12,0,1.45,1.33,17,gold)
      }
      this.box(0,11,z,33,1.58,1.56,dark);
      for(let i=0;i<6;i++){
        const x=-17+i*34/6,X=x+34/6;
        this.face(i%2?0x93613f:0xaa7a4f,[[x,19,0],[X,19,0],[X,12,11*s],[x,12,11*s]])
      }
      for(const x of [-16,-5,5,16])this.beam([x,19.1,0],[x,12,11*s],.78,dark);
      this.box(0,11.5,10.8*s,34,1.05,1.05,oak)
    }
    for(const s of [-1,1]){
      this.beam([-14,5,8*s],[-6,11,8*s],1.1,gold);
      this.beam([14,5,8*s],[6,11,8*s],1.1,gold)
    }
    for(const x of [-10,9])this.box(x,12,0,1.3,1.25,17,dark);
    this.box(0,18.65,0,34,1.1,1.5,gold)
  }
  ram(){
    this.box(5,-1.62,0,39,3.24,3.4,this.wood[1]);
    for(const x of [-12,-6,7,18])this.box(x,-1.86,0,1.2,3.72,3.84,this.iron);
    this.box(26,-2.45,0,6,4.9,5.1,0x5a5860);
    this.box(29,-1.95,0,1.2,3.9,4.28,0x96949b)
  }
  chain(){this.box(.5,-.29,0,1,.58,.58,0x403537)}
  mantlet(){
    for(let i=0;i<8;i++)this.box(0,1,3*i-10.5,1.5,14+(i%3)*.35,2.9,this.wood[1+i%2]);
    for(const y of [3,12])this.box(-.9,y,0,.75,1.15,24,this.iron);
    for(const z of [-8,8]){
      this.box(3,0,z,8,1.5,1.6,this.wood[0]);
      this.beam([0,11,z],[6,.7,z],1.5,this.wood[0])
    }
  }
  stakes(){
    for(let i=0;i<8;i++){
      const y=11+(i%3)*1.2;
      this.lathe(0,-.6,i*3-10.5,[[0,1.6],[y,1.55],[y+3,.09]],this.wood,6)
    }
    for(const y of [3,8])this.box(0,y,0,3.4,.94,24,0x67442d)
  }
  ladder(){
    for(const z of [-3.1,3.1])this.box(0,0,z,.97,32,1.06,this.wood[1]);
    for(let i=0;i<9;i++)this.box(0,2+i*3.5,0,.88,.8,6.5,this.wood[2]);
    for(const y of [1,29])for(const z of [-3.1,3.1])this.box(0,y,z,1.16,1.32,1.24,0xd1b577)
  }
  pole(){this.box(0,0,0,.58,1,.58,this.wood[1])}
  // a camp's picket line for rows of mounts to each side: a rope between two stakes
  picket(rows){
    const half=rows*REST.camp.row/2+2;
    for(const z of [-half,half])this.lathe(0,-2,z,[[0,.55],[8,.5],[8.8,.2]],this.wood,6);
    this.box(0,5,0,.4,.4,2*half,0xb59a6a)
  }
  // a camp's drill ground (world/drill.js): a straw man bound on a post, his arms a crossbar
  dummy(){
    const [dark,oak]=this.wood,straw=[0xc9ad62,0xb8974d,0xd8c27c,0xb8974d];
    this.lathe(0,-.6,0,[[0,.36],[7.2,.3]],[dark,oak],6);
    this.beam([0,5.5,-2.5],[0,5.5,2.5],.46,oak);
    this.lathe(0,2.8,0,[[0,.7],[.5,1.22],[2.2,1.38],[3.1,1.05],[3.4,.45]],straw,8);
    this.lathe(0,6.35,0,[[0,.4],[.35,.76],[1,.8],[1.45,.3]],straw,8);
    for(const y of [3.5,5.1])this.lathe(0,y,0,[[0,1.44],[.24,1.44]],[0x7a5a38],8);
    for(const z of [-1,1])this.beam([0,-.2,z*1.7],[0,1.7,0],.34,dark)
  }
  // its butt: a round straw boss on a three-legged stand, its rings and the arrows in them to +X
  butt(){
    const [dark,oak]=this.wood,rim=(x,r)=>Array.from({length:16},(_,i)=>{
      const a=i*Math.PI/8;return [x,4.5+r*Math.sin(a),r*Math.cos(a)]
    });
    const a=rim(-.45,2.9),b=rim(.45,2.9);
    this.belt(a,b,[0xb8974d,0xc9ad62]);this.face(0xa98c48,a);this.face(0xc9ad62,b.slice().reverse());
    for(const [i,col] of [0xf1ead8,0xb43834,0xf1ead8,0xb43834].entries())
      this.face(col,rim(.48+i*.03,[2.3,1.7,1.1,.5][i]).reverse());
    for(const z of [-1,1])this.beam([-.2,-.3,z*2.3],[-.7,5.7,z*.9],.4,oak);
    this.beam([-3.6,-.3,0],[-.7,5.5,0],.4,dark);
    for(const [y,z,t] of [[5.3,.5,.1],[3.9,-.9,-.08],[4.7,-.2,.04]]){
      this.beam([.3,y,z],[2.7,y+t*2.4,z+.1],.13,0xd9c9a0);
      this.box(2.5,y+t*2.2-.2,z+.1,.7,.4,.08,0xf1ead8)
    }
  }
  // a siege camp's stores (battle/siegefronts.js, your camp in an assault): barrels, sacks, a crate and a bundle of stakes
  stores(){
    const [dark,oak,pale]=this.wood,linen=[0xd9cba6,0xc7b78e,0xb8a67c];
    for(const [x,z,h] of [[0,0,4.6],[3.6,1.4,4.2],[1.2,-3.4,4.4]]){
      this.lathe(x,0,z,[[0,1.45],[h*.5,1.9],[h,1.45]],[oak,pale,oak,oak,pale,dark,pale,oak,pale],9);
      for(const y of [h*.12,h*.8])this.lathe(x,y,z,[[0,1.72],[.3,1.72]],[this.iron,0x645956,this.iron],9)
    }
    for(const [x,z,r] of [[-4.2,2.6,1.5],[-5.6,-.6,1.35],[-3.4,-.2,1.2]])
      this.lathe(x,0,z,[[0,r*.8],[r*.55,r],[r*1.25,r*.86],[r*1.6,.35],[r*1.85,.5]],linen,7);
    this.box(4.6,0,-3.6,3.6,2.6,3,oak);
    for(const z of [-4.7,-2.5])this.box(4.6,2.6,z,3.8,.3,.7,dark);
    this.box(4.6,2.6,-3.6,3.3,.22,1.5,pale);
    for(let i=0;i<5;i++)this.beam([-7.5,.5+(i%2)*.7,-5.6+i*.5],[1.5,.5+(i%2)*.7,-6.4+i*.5],.5,this.wood[i%3])
  }
  // an engine's shot heaped by the stores: four stones and a fifth on them
  shot(){
    const stone=[0x8d8a84,0x77746f,0x9c9992,0x6b6864];
    for(const [x,y,z,r] of [[-1.3,0,-1.2,1.25],[1.3,0,-1.1,1.2],[-1.2,0,1.3,1.2],[1.4,0,1.4,1.3],[.1,1.7,.1,1.15]])
      this.lathe(x,y,z,[[0,r*.35],[r*.3,r*.82],[r,r],[r*1.7,r*.82],[r*2,r*.3]],stone,8)
  }
  // the same burnt by a sortie: charred timbers over an ash heap, a barrel's hoops in it
  charred(){
    const coal=[0x2b2623,0x3a332e,0x1f1b19];
    this.lathe(0,0,0,[[0,7],[.5,5.4],[1.1,2.2],[1.4,.4]],[0x4b4640,0x5d5852,0x6f6a62],10);
    for(let i=0;i<6;i++)this.beam([-8+i*3,.4,i%2?-6:5],[-2+i*2.2,1.2+i*.5,i%2?5:-6],1.1,coal[i%3]);
    this.lathe(4,0,2,[[0,1.45],[.9,1.75],[1.8,1.2]],[this.iron,coal[1],coal[0]],9);
    for(const [x,z] of [[-5,3],[6,-4]])this.box(x,0,z,2.4,.5,1.8,coal[2])
  }
  roll(col){
    this.box(0,0,0,5.4,.56,2.3,col);
    this.box(1.83,.49,0,1.58,.58,2.23,0xe1d3b5);
    this.box(-.45,0,0,.48,.72,2.46,this.wood[0])
  }
}

class Siege3D extends PropInstances3D{
  constructor(V){
    super(V);
    this.pivot=new THREE.Matrix4()
  }
  build(key){
    const m=new SiegeModel3D(),[part,tone]=key.split(':');
    if(part==='roll')m.roll(parseInt(tone,16));
    else if(part==='picket')m.picket(+tone);
    else m[part]();
    return {geo:m.geometry(),mat:this.solid}
  }
  begin(){
    super.begin();this.battle=null
  }
  roll(x,z,a,col){
    this.add('roll:'+col.slice(1),x,up3(x,z)+.08,z,1,-a)
  }
  picket(x,z,rows){
    this.add('picket:'+rows,x,up3(x,z),z,1,0)
  }
  // a drill ground's thing (dummy, butt) at (x, z), looking the way a
  drill(part,x,z,a){
    this.add(part,x,up3(x,z),z,1,-a)
  }
  tent(pic,q,p,x,y){
    const X=CAMP_SITE,raised=clamp((p-X.pole)/X.rise,0,1);
    if(p>=X.pole+X.rise)return false;
    const b=opaqueBox(pic),u=q.x-pic.ax,v=q.y+1-pic.ay;
    if(raised>0&&!World3D.model(pic,x,y,1,1,raised))return false;
    const height=11*Math.min(1,p/X.pole);
    for(const i of [b[0]+1,b[2]-1])this.add('pole',u+i,World3D.now.up,v+pic.height-1,1,0,height);
    return true
  }
  // Choose the camp equipment positions once, in build order.
  camp(s,t,x,z){
    if(s.days<LADDER_DAYS||!t)return;
    let plan=this.campPlan;
    if(!plan||plan.s!==s||plan.x!==x||plan.z!==z){
      const spots=CampSite.place(x,z,2+SIEGE_ENGINE.most,3,34,34);
      plan=this.campPlan={s,x,z,spots}
    }
    const k=cvK(),count=enginesBy(s.days);
    for(let i=0;i<plan.spots.length;i++){
      if(i>=2+count)break;
      const q=plan.spots[i],y=up3(q.x,q.y),yaw=Math.atan2(q.y-t.y,t.x-q.x);
      this.base(q.x,y,q.y,k,yaw);
      if(i===0){
        for(const sign of [-1,1])this.part('ladder',-13,1,sign*4,-Math.PI/2,1,.83)
      }else if(i===1&&s.days>=RAM_DAYS)this.ram(0);
      else if(i>=2)this.engine(3,1)
    }
  }
  // Your camp in an assault, behind your lines: your banner over stores, shot and spare ladders; charred once a sortie burns it.
  park(w,c,k){
    const p=w.a.world(c),y=up3(p.x,p.y),flags=World3D.tape?.units?.flags,banner=P.banner();
    this.base(p.x,y,p.y,k,Math.atan2(-c.uy,c.ux));
    if(c.burnt){
      this.part('charred',0,0,0,0,2,2,2);
      return
    }
    this.part('stores',-6,0,16,0,2,2,2);
    this.part('stores',-20,0,-22,0,-2,2,-2);
    this.part('shot',16,0,20,0,2,2,2);
    for(const z of [-3,-10,-17])this.part('ladder',-4,1,z,-Math.PI/2,1,.83);
    for(const [x,z,col] of [[26,-6,'7d5a3c'],[28,4,'5f6b4a'],[-30,4,'6b5a44']])this.part('roll:'+col,x,.08,z,0,2,2,2);
    if(flags&&FLAGS3D.on&&banner&&typeof banner==='object')flags.plant(banner,flagSizes(CAMP_FLAG),CAMP_FLAG.pole,p.x,y,p.y,3,1)
  }
  // The same transform drives the pivot, suspended weight and the launch point.
  base(x,y,z,k,yaw){
    this.pivot.makeRotationY(yaw).scale(this.scale.setScalar(k)).setPosition(x,y,z)
  }
  part(key,x=0,y=0,z=0,angle=0,w=1,h=1,d=1){
    this.matrix.makeRotationZ(angle).scale(this.scale.set(w,h,d)).setPosition(x,y,z).premultiply(this.pivot);
    this.put(key)
  }
  static armAngle(t){
    return t<.3?3.83-2.78*Math.sin(t*Math.PI/.6):1.05+2.78*clamp((t-.3)/2.65,0,1)
  }
  engine(age,hp,loaded=true){
    if(hp<=0){this.part('smashed');return}
    const a=Siege3D.armAngle(age),c=Math.cos(a),s=Math.sin(a);
    this.part('frame');this.part('arm',0,33,0,a);
    this.part('weight',-11*c,33-11*s);
    this.part('sling',32*c,33+32*s);
    if(loaded&&(age<.3||age>=2.95))this.part('stone',32*c,26.4+32*s)
  }
  ram(swing){
    this.part('shed');
    const dy=Math.sqrt(25-swing*swing);
    this.part('ram',swing,12-dy);
    for(const x of [-10,9])for(const z of [-1.6,1.6])this.part('chain',x,12,z,Math.atan2(-dy,swing),5)
  }
  ladder(w,l,k){
    if(!w.K[l.i])return;
    const a=w.a.world(l),f=w.a.world(w.ladFoot(l,SIEGE_FIGHT.ladder.foot*w.k*.5));
    const z=(w.wardOf(l.i)?.z??w.z)*k,angle=Math.atan2(-l.ny,l.nx);
    const top=TownWall.liftOn(a.x-l.nx,a.y-l.ny)+z+4,ground=up3(f.x,f.y);
    const rise=Math.max(3,top-ground),run=Math.hypot(f.x-a.x,f.y-a.y),len=Math.hypot(rise,run);
    if(l.up){
      this.base(f.x,ground,f.y,k,angle);
      this.part('ladder',0,0,0,Math.atan2(run,rise),1,len/(32*k))
    }else{
      const yaw=angle-l.tilt;
      this.base(f.x-Math.cos(yaw)*len/2,ground+.43,f.y+Math.sin(yaw)*len/2,k,yaw);
      this.part('ladder',0,0,0,-Math.PI/2,1,len/(32*k))
    }
  }
  gate(w,k,t,motion){
    for(const g of w.gates)if(g.bar&&!g.open){
      const a=w.a.world(g),r=w.unit/w.a.scale,x=a.x-r*g.nx,z=a.y-r*g.ny;
      this.base(x,up3(x,z),z,k,Math.atan2(-g.ny,g.nx));
      this.part('stakes',0,0,0,0,1,1,g.half/(12*w.k))
    }
    if(!w.ram)return;
    const working=w.gates.find(g=>!g.open&&t-(g.ramT??-9)<.4),g=working||w.ramGate();
    if(!g||g.open)return;
    const a=w.a.world(g),x=a.x+30*g.nx*k,z=a.y+30*g.ny*k;
    this.base(x,up3(x,z),z,k,Math.atan2(g.ny,-g.nx));
    this.ram(working&&motion?3*Math.sin(t*6):0)
  }
  // Closed tower roofs have no exposed platform for a model.
  defence(w,t,motion){
    const m=w.mangonel;
    if(!m||m.lost)return null;
    const i=w.half(m.x,m.y),a=w.a.world(m),y=TownWall.liftOn(a.x,a.y);
    if(w.K[i]!==2||w.towerAt(i).roof)return {x:a.x,y:y+w.zt/2,z:a.y};
    const p=w.tops().find(q=>q.tiles.includes(i)),c=p?w.a.world(p):a;
    const top=y+w.towerAt(i).z/2,at=w.engines.find(e=>e.hp>0)||w.you;
    this.base(c.x,top,c.y,.62,Math.atan2(m.y-at.y,at.x-m.x));
    this.part('catapult');
    const age=t-m.shotT,turn=motion?clamp(Math.min(age/.22,(2-age)/1.78),0,1):0;
    this.part('spoon',1,5,0,-2*turn);
    if((motion&&age<.22)||age>=2)this.part('stone',1-6.3*Math.cos(2*turn),6.42+6.3*Math.sin(2*turn),0,0,.58,.58,.58);
    return {x:c.x,y:top+6,z:c.y}
  }
  // Match the sprite offset used by WallRules.loose without changing the fight's shots.
  static fired(e,q){return !q.def&&e.x+10===q.fx&&e.y-34===q.fy}
  stone(w,q,k,tower,motion){
    const a=w.a.world({x:q.fx,y:q.fy}),b=w.a.world({x:q.tx,y:q.ty});
    let x=a.x,z=a.y,y=up3(x,z)+33*k;
    if(q.def&&tower){x=tower.x;y=tower.y;z=tower.z}
    if(!q.def){
      const e=w.engines.find(e=>Siege3D.fired(e,q));
      if(e){
        const p=w.a.world(e),angle=Math.atan2(b.y-p.y,b.x-p.x),u=Siege3D.armAngle(motion ? .3 : 3);
        x=p.x+32*k*Math.cos(u)*Math.cos(angle);z=p.y+32*k*Math.cos(u)*Math.sin(angle);
        y=up3(p.x,p.y)+(26.4+32*Math.sin(u))*k
      }
    }
    const delay=motion?(q.def ? .22 : .3):0;
    if(q.t<delay)return;
    const f=clamp((q.t-delay)/(q.T-delay),0,1);
    const end=q.sec?TownWall.liftOn(b.x,b.y)+(q.sec.ward?.z??w.z)*k*.77:up3(b.x,b.y)+k*2;
    const h=Math.min(160*k,Math.hypot(b.x-x,b.y-z)*.35);
    this.add('stone',x+(b.x-x)*f,y+(end-y)*f+4*h*f*(1-f),z+(b.y-z)*f,k)
  }
  fight(w,t,motion=!reducedMotion()){
    this.battle=w;
    const k=w.k/w.a.scale;
    for(const m of w.mantlets){
      const p=w.a.world(m);
      this.add('mantlet',p.x,up3(p.x,p.y),p.y,k,Math.atan2(-m.ny,m.nx))
    }
    for(const l of w.lad)this.ladder(w,l,k);
    if(B.fronts&&B.fronts.w===w&&B.fronts.camp)this.park(w,B.fronts.camp,k);
    this.gate(w,k,t,motion);
    const target=w.engines.length&&(w.mark()||w.centre());
    for(const e of w.engines){
      const p=w.a.world(e),q=w.shots.find(q=>Siege3D.fired(e,q));
      const yaw=Math.atan2(e.y-(q?q.ty:target.y),(q?q.tx:target.x)-e.x);
      this.base(p.x,up3(p.x,p.y),p.y,k,yaw);
      this.engine(motion?t-e.shotT:3,e.hp,!q||motion)
    }
    const tower=this.defence(w,t,motion);
    for(const q of w.shots)this.stone(w,q,k,tower,motion)
  }
}
