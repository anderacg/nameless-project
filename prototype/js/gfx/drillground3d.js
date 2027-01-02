'use strict';

// The barracks' drill ground on a plot of its own (the owner, 2027-01-02: "Make sure barracks or military buildings have more area.
// For example drill area with dummy target etc."; world/lots.js DRILL_YARD), the street at +y, in plot px as Shop3D: trodden earth
// in its rails, a gate left open wide on the street; an open armoury along the back with the pikes, the shields and the blades; the
// butts beside it at the end of their lanes, a hurdle behind them for the arrows gone wide; straw men in a row down one side; a
// ring of raked sand where two fight; a quintain in its corner; and by the armoury a fire basket with mats round it, where those
// who have drilled enough sit down (world/drill.js). Three plots, each laid out for its own size. Ways in keep 12 px clear: the
// march's ground is laid in cells of 4 px (march.js MARCH_MOVE). The engine's own of it, for the 2D view: engine/buildmodels.js.
class DrillGround3D extends Barracks3D{
  // (half: px from the middle to the plot's edge, the rails rim px in; gate: its open way, x from and to; shed: the armoury; racks:
  //  where a rack stands; tubs: the blades; butts, and range: px a bowman stands before his; dummies: the straw men, each struck from
  //  the right; ring: [x, y, r]; bout: the radius of the ring of men a bout is fought in, round that one; fire: the basket, seats about it; table, quintain, flag: where there is room for one)
  static plans={
    drillfield:{half:40,gate:[-19,-3],shed:[-36,-8,-37.4,-27.6],racks:[[-28.5,-34.4],[-15.5,-34.4]],tubs:[[-22,-34.6]],
      butts:[[12,-32.5],[26,-32.5]],range:25,dummies:[[-33.5,-3],[-33.5,8],[-33.5,19],[-33.5,30]],ring:[14,18,10],bout:17,
      fire:[-26,-17],table:[-10.5,-18.5],quintain:[31,31],flag:[.5,35]},
    drillyard:{half:32,gate:[-17,-1],shed:[-28.4,-8,-29.4,-20.6],racks:[[-17,-26.6]],tubs:[[-25,-26.4]],
      butts:[[5,-24.5],[19,-24.5]],range:21,dummies:[[-25.6,3],[-25.6,13],[-25.6,23]],ring:[10,15,8.5],bout:14,
      fire:[-20,-11.5],quintain:[24.4,25],flag:[2,27.4]},
    drillpen:{half:24,gate:[-13,3],racks:[[-14,-19]],tubs:[[-7,-19]],
      butts:[[11.5,-17]],range:18.5,dummies:[[-18,1],[-18,12]],ring:[9.5,12.5,6.5],
      fire:[-11.5,-9.5],flag:[4,20]}
  };
  static rim=1.5;
  // (px from the fire to those round it, and where each sits, a quarter turn apart)
  static sit={r:5.2,at:[.15,.4,.62,.9]};
  static plan(l){return this.plans[l.type]||this.plans.drillyard}
  // Where a man stands at each thing of lot l's ground (world/drill.js): the straw men, the butts, two in the ring.
  static drills(l){
    const P=this.plan(l),at=this.placer(l),[rx,ry]=P.ring,h=DRILL.spar/2,out=[];
    for(let i=0;i<Math.max(P.dummies.length,P.butts.length);i++){
      const d=P.dummies[i],b=P.butts[i];
      if(d)out.push(at('dummy',d[0]+DRILL.reach,d[1],-1,0));
      if(b)out.push(at('butt',b[0],b[1]+P.range,0,-1))
    }
    return [...out,{...at('spar',rx+h,ry,-1,0),turn:0},{...at('spar',rx-h,ry,1,0),turn:1}]
  }
  // Where those at rest sit, looking to the fire.
  static seats(l){
    const [x,y]=this.plan(l).fire,at=this.placer(l),{r,at:A}=this.sit;
    return A.map(q=>{const a=q*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return at('rest',x+r*c,y+r*s,-c,-s)})
  }
  // Where a bout is fought with no arena (battle/arenabout.js): the sparring ring and the ground about it; and where the garrison's
  // men stand round it to watch, a quarter of it left open to the gate (world/drillguard.js).
  static bout(l){
    const P=this.plan(l),at=this.placer(l),[x,y]=P.ring,r=P.bout,q=(x,y)=>at('bout',x,y,0,1),m=r*.62;
    return {...q(x,y),r,way:[q((P.gate[0]+P.gate[1])/2,P.half-6)],marks:[q(x-m,y),q(x+m,y)],wait:q(x+r-2.5,y-4)}
  }
  static round=[-160,-130,-100,-70,-40,-10,20,48];
  static watchers(l){
    const P=this.plan(l),at=this.placer(l),[x,y]=P.ring,r=P.bout+2.6,h=P.half-this.rim-1.9;
    return P.bout?this.round.map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return at('watch',Math.min(h,x+r*c),Math.min(h,y+r*s),-c,-s)}):[]
  }
  // The people at its front rail, out on the street, and along its right side (gfx/crowd3d.js).
  static places(l){
    const P=this.plan(l),at=this.placer(l),h=P.half,out=[];
    for(let x=P.gate[1]+3;x<h-2;x+=3.1)out.push({...at('seat',x,h+.9,0,-1),z:0,stand:true});
    for(let y=h-3;y>2;y-=3.3)out.push({...at('seat',h+.9,y,-1,0),z:0,stand:true});
    return out
  }
  // Its gate, where you come in off the street.
  static door(l){
    const P=this.plan(l),q=this.placer(l)('gate',(P.gate[0]+P.gate[1])/2,P.half-this.rim,0,1);
    return {x:q.x,y:q.y,nx:Math.round(Math.cos(q.dir)),ny:Math.round(Math.sin(q.dir))}
  }
  lay(l){
    const clim=WM?climAt((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE):'grass',P=this.plan=DrillGround3D.plan(l);
    Object.assign(this.colors,{sand:0xcaa873,water:0x528d9a,leather:0x7d4526,bread:0xc98f4a,coal:0x8e3a22});
    this.pen=clim==='desert'?StableYard3D.sand:PEN[clim];
    this.ground(P);
    if(P.shed)this.armoury(P.shed);
    for(const q of P.racks)this.rack(...q);
    for(const q of P.tubs)this.blades(...q);
    this.lanes(P);
    for(const q of P.dummies)this.dummy(...q);
    this.ring(...P.ring);
    this.fire(...P.fire);
    if(P.table)this.table(...P.table);
    if(P.quintain)this.quintain(...P.quintain);
    this.flag(...P.flag)
  }
  *buildSteps(V,l){
    this.lay(l);
    const P=this.plan,S=P.shed;
    return yield* this.finish(V,l,S?[S[1]-1,S[3]+.9,8]:[P.gate[0]-.1,P.half-DrillGround3D.rim-1,6.2])
  }
  paint(f,u,v){
    if(f.mat!=='drill'&&f.mat!=='sand')return super.paint(f,u,v);
    const grain=hs(u,v,this.seed),turf=hs(Math.floor(u/5),Math.floor(v/5),this.seed);
    if(f.mat==='sand'){const k=.9+.16*grain+(v%5<1?-.07:0),c=this.colors.sand;return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255].map(x=>Math.min(255,x))}
    // (bare where men's feet go: about the straw men, before the butts, in at the gate; grass left along the rails and between)
    const P=this.plan,h=P.half-DrillGround3D.rim,x=u/2-h,y=v/2-h,near=(a,b,w,d)=>Math.abs(x-a)<w&&Math.abs(y-b)<d,soft=3*turf+2*grain;
    const worn=P.dummies.some(d=>near(d[0]+4,d[1],6+soft/2,4+soft/2))||P.butts.some(b=>near(b[0],b[1]+P.range,3.5+soft/2,4+soft/2))||
      Math.hypot(x-P.ring[0],y-P.ring[1])<P.ring[2]+1+soft/2||Math.hypot(x-P.fire[0],y-P.fire[1])<7+soft/2||
      near((P.gate[0]+P.gate[1])/2,0,4+soft/2,h)||P.shed&&near((P.shed[0]+P.shed[1])/2,P.shed[3],(P.shed[1]-P.shed[0])/2+1,5+soft/2);
    const edge=h-Math.max(Math.abs(x),Math.abs(y)),grass=!worn&&(edge<2+soft||turf>.55);
    const col=(grass?this.pen.a:this.pen.b)[turf+grain*.38>.67?1:0];
    return [...col.map(c=>Math.min(255,c*(.86+.26*grain))),255]
  }
  ground(P){
    const h=P.half-DrillGround3D.rim,[a,b]=P.gate;
    this.face([[-h,-h,.12],[h,-h,.12],[h,h,.12],[-h,h,.12]],'drill');
    this.rails(-h,-h,h,-h);this.rails(-h,-h,-h,h);this.rails(h,-h,h,h);
    this.rails(-h,h,a,h);this.rails(b,h,h,h);
    // (its gateposts, a shield hung on each, a beam's stub over them: no leaf, it stands open)
    for(const x of [a,b]){
      this.box(x-.7,x+.7,h-.7,h+.7,0,8.6,'beam');
      this.box(x-1,x+1,h-1,h+1,0,1.3,'base');
      this.box(x-.95,x+.95,h-.95,h+.95,8.6,9.2,'cut');
      this.shield(x,h+.78,5.6)
    }
  }
  // The armoury: a back and two ends, posts before, a roof with its ridge along the plot.
  armoury([x0,x1,y0,y1]){
    const t=this.tier,h=[10,10.8,11.6][t],wall=['oak','plaster','stone'][t],post=t===2?'stone':'beam',rise=4.6,mid=(y0+y1)/2;
    this.box(x0-.5,x1+.5,y0-.3,y1+.4,-.4,.4,'stone');
    this.box(x0,x1,y0,y0+.7,.4,h,wall);
    for(const x of [x0,x1-.7]){
      this.box(x,x+.7,y0,y1-2.6,.4,h,wall);
      this.face([[x+.35,y0,h],[x+.35,y1,h],[x+.35,mid,h+rise]],wall)
    }
    const n=Math.max(2,Math.round((x1-x0)/9.5));
    for(let i=0;i<=n;i++){
      const x=x0+.5+(x1-x0-1)*i/n;
      this.box(x-.55,x+.55,y1-.6,y1+.5,.2,h,post);
      this.box(x-.8,x+.8,y1-.85,y1+.75,.2,1.5,'base');
      for(const s of [-1,1])if(i+s>=0&&i+s<=n)this.beam([x,y1,h-2.6],[x+s*2,y1,h-.6],.5,'cut');
      if(i&&i<n)this.box(x-.35,x+.35,y0+.7,y0+1,.4,h,'beam')
    }
    this.box(x0-.3,x1+.3,y1-.5,y1+.4,h-.9,h,'beam');
    this.box(x0+.6,x1-.6,y0+.7,y0+1.05,7.6,8.1,'cut');
    for(let x=x0+2.6;x<x1-2;x+=5.2)this.shield(x,y0+1.1,7.2);
    this.gable({x0,x1,y0,y1},h,rise,false,1.3);
    this.banner((x0+x1)/2,y1+.95,h-.2,4.6,6.2)
  }
  // Blades and hafts standing in a tub.
  blades(x,y){
    this.tub(x,y,1.35,0,3.3,'oak','dark',1.5);
    for(const [a,b,k] of [[-.6,.3,7.6],[.5,.5,8.3],[.1,-.5,7.1]]){
      this.beam([x+a*.6,y+b*.6,2.4],[x+a*1.6,y+b*1.6,k-2.1],.3,'leather');
      this.beam([x+a*1.6,y+b*1.6,k-2.1],[x+a*1.9,y+b*1.9,k],.42,'blade')
    }
  }
  // The butts at their lanes' ends, the hurdle behind them, a mark to shoot from and the arrows by it.
  lanes({butts,range,half}){
    const left=butts[0][0]-6,right=Math.min(butts.at(-1)[0]+6,half-3),y=butts[0][1]-3.6,n=Math.round((right-left)/4);
    for(let i=0;i<=n;i++){const x=left+(right-left)*i/n;this.box(x-.3,x+.3,y-.3,y+.3,0,8.2+.5*hs(i,3,this.seed),'beam')}
    for(let j=0;j<7;j++){
      const z=.9+j*1.05,s=j%2?.38:-.38;
      this.beam([left-.4,y+s,z],[right+.4,y+s,z+.12],.5,j%2?'cut':'oak')
    }
    for(const [x,b] of butts){
      this.butt(x,b);
      this.box(x-2.6,x+2.6,b+range-3.1,b+range-2.6,.1,.4,'cut');
      this.tub(x+3.4,b+range-1.6,.62,0,2.3,'leather','dark',.75);
      for(const [a,c] of [[-.25,.1],[.2,.25],[.05,-.25]]){
        this.beam([x+3.4+a,b+range-1.6+c,1.6],[x+3.4+a*1.8,b+range-1.6+c*1.8,4.1],.16,'cut');
        this.box(x+3.4+a*1.8-.2,x+3.4+a*1.8+.2,b+range-1.6+c*1.8-.2,b+range-1.6+c*1.8+.2,3.8,4.6,'white')
      }
    }
  }
  // The ring: raked sand in a kerb of half-sunk logs, low enough to step over.
  ring(x,y,r){
    const n=20,at=(i,k,z)=>[x+k*Math.cos(i*2*Math.PI/n),y+k*Math.sin(i*2*Math.PI/n),z];
    this.face(Array.from({length:n},(_,i)=>at(i,r,.2)),'sand');
    for(let i=0;i<n;i++)this.beam(at(i+.06,r,.25),at(i+.94,r,.25),.75,i%2?'cut':'oak')
  }
  // A basket of coals on three legs, straw mats round it, logs to lean on behind the far ones.
  fire(x,y){
    for(let i=0;i<3;i++){const a=i*2.094+.5;this.beam([x+1.5*Math.cos(a),y+1.5*Math.sin(a),0],[x+.7*Math.cos(a),y+.7*Math.sin(a),2.6],.3,'iron')}
    this.tub(x,y,.8,2,3.5,'iron','coal',1.35);
    for(let i=0;i<4;i++){const a=i*1.6;this.box(x+.5*Math.cos(a)-.35,x+.5*Math.cos(a)+.35,y+.5*Math.sin(a)-.35,y+.5*Math.sin(a)+.35,3.4,3.9+.2*(i%2),i%2?'coal':'dark')}
    const {r,at}=DrillGround3D.sit;
    for(const q of at){
      const a=q*2*Math.PI,X=x+r*Math.cos(a),Y=y+r*Math.sin(a);
      this.face(Array.from({length:8},(_,i)=>[X+1.9*Math.cos(i*.785),Y+1.9*Math.sin(i*.785),.26]),'straw');
      const c=Math.cos(a),s=Math.sin(a),B=r+2.7;
      this.beam([x+B*c-s*2.1,y+B*s+c*2.1,.75],[x+B*c+s*2.1,y+B*s-c*2.1,.75],1.35,'beam')
    }
  }
  // A trestle table, a bench along each side: a jug, cups, a loaf.
  table(x,y){
    this.box(x-4.2,x+4.2,y-1.35,y+1.35,3.5,3.9,'cut');
    for(const s of [-1,1]){
      for(const t of [-1,1])this.beam([x+s*3,y+t*1.3,0],[x+s*3,y-t*.6,3.5],.4,'beam');
      this.box(x-3.9,x+3.9,y+s*2.9-.6,y+s*2.9+.6,1.9,2.25,'oak');
      for(const t of [-1,1])this.box(x+t*3-.3,x+t*3+.3,y+s*2.9-.5,y+s*2.9+.5,0,1.9,'beam')
    }
    this.tub(x-1.4,y,.5,3.9,5.3,'brass','dark',.38);
    for(const [a,b] of [[.2,.6],[2.4,-.5],[-3,.5]])this.tub(x+a,y+b,.26,3.9,4.55,'leather','dark',.3);
    this.turned(x+1.3,y+.1,[[3.9,.65],[4.25,.75],[4.6,.4]],'bread')
  }
  // The quintain: an arm that turns on its post, a shield to strike and a sandbag for the slow.
  quintain(x,y){
    this.turned(x,y,[[0,.65],[9.4,.45]],'beam',6);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])this.beam([x+a*2,y+b*2,0],[x,y,2.6],.45,'cut');
    this.turned(x,y,[[9.4,.8],[10.2,.8]],'iron',6);
    this.beam([x-4.6,y,9],[x+4.6,y,9],.6,'oak');
    this.beam([x-4.3,y,8.8],[x-4.3,y,7.6],.4,'oak');
    this.shield(x-4.3,y+.3,6.4);
    this.beam([x+4.3,y,8.8],[x+4.3,y,6.6],.18,'straw');
    this.turned(x+4.3,y,[[3.8,.6],[4.3,1.1],[5.6,1],[6.5,.35]],'leather')
  }
  // The holding's colours on a pole by the gate.
  flag(x,y){
    const h=17.5+this.tier*1.5;
    this.turned(x,y,[[0,.5],[h,.3]],'beam',6);
    this.turned(x,y,[[0,1.3],[1,1.1]],'base',8);
    this.turned(x,y,[[h,.5],[h+.5,.62],[h+1.2,.1]],'brass',6);
    this.banner(x,y+.45,h-.6,5.2,7.4);
    this.banner(x,y-.45,h-.6,5.2,7.4,-1)
  }
}
