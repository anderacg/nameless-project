'use strict';

class Stable3D extends Shop3D{
  static coats=['horse','horseW','horseB','chestnut','horseG'];
  static track={x:7.4,y:4.55,centre:5.42,walk:4.2,rest:2.3,pen:6.6};
  // The shelter occupies the rear third. Keep the rails and track in plot coordinates.
  point(x,y,z){return super.point(x,this.shelter?y*.72-4.77:y,z)}
  paint(f,u,v){
    if(f.mat==='pasture'){
      const {x,y,centre}=Stable3D.track,dx=u/2-15,dy=v/2-4-centre;
      const turf=hs(Math.floor(u/4),Math.floor(v/4),this.seed),grain=hs(u,v,this.seed);
      const d=Math.abs(Math.hypot(dx/x,dy/y)-1);
      const worn=d<.14+.13*turf+.1*grain||Math.abs(dx)<1.6+grain&&dy>y;
      const col=(worn?this.pen.b:this.pen.a)[turf+grain*.38>.67?1:0];
      return [...col.map(c=>c*(.88+.24*grain)),255]
    }
    if(this.tier||this.elf||f.mat!=='roof')return super.paint(f,u,v);
    const grain=hs(Math.floor(u/2),Math.floor(v/9),this.seed);
    const k=.76+.31*grain+.07*Math.sin(v);
    return [213*k,163*k,85*k,255]
  }
  lay(l){
    const h=[10,13,14][this.tier];
    Object.assign(this.colors,{water:0x528d9a,hay:0xc69240});
    this.pen=PEN[WM?climAt((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE):'grass'];
    this.shelter=true;
    this.stalls(h);
    this.roof(-14.54,14.54,h,this.tier?7.6:5.3);
    if(this.tier===1)this.loft(h);
    if(this.tier===2)this.vent(h);
    this.rear(h);this.sign(h);
    this.shelter=false;
    this.yard()
  }
  *buildSteps(V,l){
    this.lay(l);
    const o=yield* this.finish(V,l,[-4.6,-2.47,6.82]);
    o.paddock={c:this.c,s:this.s,phase:hs(4,8,this.seed),coat:Stable3D.coats[(this.seed>>>0)%Stable3D.coats.length]};
    return o
  }
  stalls(h){
    const fort=this.tier===2,wall=fort?'stone':this.tier?'plaster':'oak';
    this.box(-13.39,13.39,-13.39,1.31,-.48,.33,'stone');
    this.box(-13,13,-13,-12.34,.33,h,wall);
    this.box(-12.75,12.75,-12.33,-12.2,.33,9,'dark');
    for(const s of [-1,1]){
      const x=12.87*s;
      this.box(x-.48,x+.48,-12.98,1,.33,h,wall);
      this.window(8.7*s,-13.05,4);
      for(const y of [-12.89,-6,1])this.box(x-.66,x+.66,y-.6,y+.6,.31,h,'beam');
      this.box(x-.66,x+.66,-13.52,1.6,1.65,2.4,'beam');
      const post=s*4.46;
      this.box(post-.44,post+.44,-12.28,1,.32,5.15,wall);
      this.box(post-.58,post+.58,.45,1.68,.25,h,fort?'stone':'beam');
      this.box(post-.8,post+.8,.21,1.86,.31,1.57,'base');
      for(const i of [-1,1])this.beam([post,1.07,6.56],[post+i*2.35,1.07,8.95],.57,'cut');
      const gate=s*8.68;
      this.box(gate-3.58,gate+3.58,1.04,1.61,.46,4.69,'oak');
      this.beam([gate-3.23*s,1.74,.96],[gate+3.23*s,1.74,4.27],.46,'cut');
      for(const z of [.67,4.29])this.box(gate-3.58,gate+3.58,1.57,1.91,z,z+.46,'beam');
      for(const z of [1.11,3.64])this.box(gate+s*2.64-.88,gate+s*2.64+.88,1.66,1.99,z,z+.38,'iron');
      this.box(gate-3.37,gate+3.37,-10.6,-1.84,.37,1.63,'straw')
    }
    this.box(-13.4,13.4,-13.5,1.56,8.95,h,wall);
    for(const y of [-13.67,1.34])this.box(-13.71,13.71,y,y+.56,8.65,9.56,'beam');
    this.box(-3.47,3.47,-11.72,1.24,.34,.46,'dirt');
    if(this.tier){
      for(const x of [-8.7,8.7]){
        this.box(x-2.86,x+2.86,1.49,1.74,9.81,h-.46,'dark');
        for(let i=-2;i<=2;i++)this.box(x+i-.27,x+i+.27,1.72,1.93,9.88,h-.32,'cut')
      }
    }
    if(fort)for(const x of [-8.7,0,8.7]){
      const point=(i,r)=>[x+r*Math.cos(Math.PI*i/6),6.47+r*.61*Math.sin(Math.PI*i/6)];
      for(const s of [-1,1])this.box(x+s*4-.53,x+s*4+.53,.7,2.09,5.98,6.64,'base');
      for(let j=0;j<6;j++)this.solid([point(j,3.63),point(j+1,3.63),point(j+1,4.32),point(j,4.32)],.8,2.02,'stone','base')
    }
  }
  rear(h){
    this.box(-3.88,3.88,-13.29,-12.94,.32,9.3,'dark');
    for(const s of [-1,1]){
      const x=s*1.78;
      this.box(x-1.68,x+1.68,-13.51,-13.2,.42,9,'oak');
      this.beam([x-s*1.52,-13.58,8.5],[x+s*1.52,-13.58,1.12],.53,'cut');
      for(const z of [1.12,8])this.box(x-1.66,x+1.66,-13.82,-13.51,z,z+.45,'beam');
      this.box(4*s-.39,4*s+.39,-13.6,-12.9,.3,h,'beam')
    }
    this.box(-4.62,4.62,-13.88,-13.26,9,9.66,'cut');
    if(this.tier)for(const x of [-9,0,9])this.box(x-2.25,x+2.25,-13.15,-12.95,10.4,h-.87,'dark')
  }
  // A hay door above the middle bay with a projecting hoist.
  loft(h){
    this.solid([[-4.45,h-.52],[4.45,h-.52],[4.45,h+2.47],[0,h+5.77],[-4.45,h+2.47]],-3.39,2.54,'plaster');
    this.box(-2.86,2.86,2.53,2.69,h-.25,h+3.92,'dark');
    this.box(-2.27,2.27,2.65,3.21,h,h+1.57,'straw');
    for(const s of [-1,1]){
      this.face([[0,3.53,h+6.18],[s*5.38,3.53,h+2.14],[s*5.38,-1.13,h+2.14],[0,-4.42,h+6.18]],'roof');
      this.beam([0,3.48,h+6.19],[s*5.41,3.48,h+2.14],.54,'cut');
      this.box(s*2.75-.23,s*2.75+.23,2.69,2.99,h-.37,h+3.8,'beam')
    }
    this.box(-4.65,4.65,2.31,3.46,h-.61,h-.06,'beam');
    this.box(-.35,.35,2.48,5.62,h+4.11,h+4.81,'beam');
    this.box(-.11,.11,5.13,5.34,h+1.4,h+4.13,'straw')
  }
  vent(h){
    this.box(-3,3,-9,-3,h+4.65,h+7.82,'stone');
    this.box(-2.43,2.43,-8.43,-3.57,h+7.82,h+10.18,'dark');
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let i=0;i<4;i++){
      const [a,b]=ring[i],x=a*2.45,y=-6+b*2.45;
      this.box(x-.3,x+.3,y-.3,y+.3,h+7.66,h+10.38,'cut');
      const p=j=>[ring[j][0]*3.74,ring[j][1]*3.74-6,h+10.21];
      this.face([p(i),p((i+1)%4),[0,-6,h+14.17]],'roof');
      this.beam(p(i),[0,-6,h+14.17],.28,'brass')
    }
    this.box(-.24,.24,-6.24,-5.76,h+13.88,h+15.56,'brass')
  }
  // (over the way at (x, y): the small stable's by its middle bay)
  sign(h,x=4.42,y=0){
    const z=Math.min(h-.52,10.67),box=(a,b,c,d,...o)=>this.box(a,b,y+c,y+d,...o);
    box(x-.35,x+.35,1.13,4.16,z+.71,z+1.35,'beam');
    this.solid([[x-2.75,z+1.14],[x+2.75,z+1.14],[x+2.75,z-2.91],[x,z-3.53],[x-2.75,z-2.91]],y+3.65,y+4.21,'beam');
    box(x-2.51,x+2.51,4.2,4.34,z-2.6,z+.89,'cloth');
    const point=(i,r)=>[x+Math.cos(i*Math.PI/8)*r,y+4.43,z-.62-Math.sin(i*Math.PI/8)*r];
    for(let i=-1;i<=8;i++)this.face([point(i,1.18),point(i,1.93),point(i+1,1.93),point(i+1,1.18)],'brass');
    for(const u of [x-1.48,x+1.48])box(u-.5,u+.5,4.37,4.52,z+.02,z+.69,'brass')
  }
  yard(){
    this.face([[-15,-4,.12],[15,-4,.12],[15,15,.12],[-15,15,.12]],'pasture');
    for(const s of [-1,1]){
      const x=s*14.65;
      for(const y of [-3.9,5.4,14.68])this.box(x-.4,x+.4,y-.4,y+.4,0,3.76,'beam');
      for(const u of [4,9.4])this.box(s*u-.4,s*u+.4,14.28,15.08,0,3.76,'beam');
      for(const z of [.97,2.78]){
        this.box(x-.26,x+.26,-3.96,14.84,z,z+.44,'oak');
        this.box(s*9.33-5.33,s*9.33+5.33,14.43,14.94,z,z+.44,'cut')
      }
      this.box(s*13.56-1.05,s*13.56+1.05,-4.26,-3.68,.06,3.24,'oak')
    }
    for(const z of [.6,1.88,3.12])this.box(-3.74,3.74,14.47,14.94,z,z+.46,'oak');
    this.beam([-3.6,15.11,.75],[3.6,15.11,3.22],.46,'cut');
    for(const x of [-3.35,3.35])this.box(x-.24,x+.24,14.38,15.06,.58,3.59,'beam');
    this.box(3.19,4.47,15.06,15.25,2.85,3.24,'iron');
    for(const [x,y,z] of [[-12.1,-1.54,.14],[-8.32,-1.54,.14],[-10.1,-1.54,2.66]]){
      this.box(x-1.81,x+1.81,y-1.49,y+1.49,z,z+2.52,'hay');
      for(const s of [-1,1])this.box(x+s-.14,x+s+.14,y-1.53,y+1.53,z+.03,z+2.61,'straw')
    }
    this.box(7.55,14,-2.92,.04,0,1.94,'oak');
    this.box(8.06,13.49,-2.53,-.36,1.93,2.03,'water');
    for(const x of [8.33,13.22])this.box(x-.24,x+.24,-2.98,.11,.17,2.09,'iron')
  }
  // Follow the painted oval, slowing to graze twice a lap. The map clock also stops the gait.
  // Guests' mounts in the yard: the stable's own horse goes on to its place at the left rail and stays there.
  static lap(o,seconds,guests){
    const b=o.paddock,T=b.track||Stable3D.track,per=T.walk+T.rest,laps=seconds/per+2*b.phase-(b.lag||0);
    if(!guests){b.held=null;return laps}
    if(b.held==null){const n=2*Math.floor(laps/2)+(T.walk+.5*T.rest)/per;b.held=n<laps?n+2:n}
    if(laps>b.held)b.lag=(b.lag||0)+laps-b.held;
    return Math.min(laps,b.held)
  }
  // Men on the track (an army halted in the field, its gate standing open: stableyard3d.js): the stable's horse waits at its
  // place as it does for guests' mounts, and goes on when they have gone. Looked for twice a second.
  static onTrack(o,x,y){
    const b=o.paddock,T=b.track||Stable3D.track,p=o.mesh.position,dx=x-p.x,dy=y-p.z;
    return Math.abs(b.c*dx+b.s*dy-(T.cx||0))<T.x+3&&Math.abs(b.c*dy-b.s*dx-T.centre)<T.y+3
  }
  static crowded(o){
    const b=o.paddock,p=o.mesh.position;
    if(Time.t>=(b.look||0)&&Time.t<b.look+.5)return b.crowd;
    b.look=Time.t;b.crowd=false;
    for(const w of marchOwners()){
      if(Math.abs(w.x-p.x)>200||Math.abs(w.y-p.z)>200)continue;
      if(Stable3D.onTrack(o,w.x,w.y))return b.crowd=true;
      for(const u of MARCH_ARMIES.get(w)?.units||[])if(!u.dead&&Stable3D.onTrack(o,u.x,u.y))return b.crowd=true
    }
    return false
  }
  // Where guests' mounts stand in lot l's yard, heads to the hay, the outer places first.
  static pens(l){
    const a=(l.yaw||0)*Math.PI/4,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
    const X=(l.x+l.n/2)*TILE,Y=(l.y+l.n/2)*TILE,y=Stable3D.track.pen;
    return [11.6,-11.8,2.4,-2.4,7].map(x=>({x:X+c*x-s*y,y:Y+s*x+c*y,nx:-s,ny:c}))
  }
  static horseAt(o,seconds,yaw,guests){
    const {c,s,track:T=Stable3D.track}=o.paddock,p=o.mesh.position;
    const u=Stable3D.lap(o,seconds,guests)%2,t=(u%1)*(T.walk+T.rest);
    const k=Math.min(1,t/T.walk),a=Math.PI*(Math.floor(u)+k-.1*Math.sin(2*Math.PI*k));
    const x=(T.cx||0)+T.x*Math.cos(a),y=T.centre+T.y*Math.sin(a);
    // Cards are mirrored by the view from the north. Keep the approach heading while grazing.
    const heading=a-(k===1?.01:0),dx=-T.x*Math.sin(heading),dy=T.y*Math.cos(heading);
    const cos=Math.cos(yaw),right=(c*dx-s*dy)*cos-(s*dx+c*dy)*Math.sin(yaw);
    const step=Math.floor((T.steps||24)*(a/Math.PI));
    const pose=k<1?figPose(step,true):t>T.walk+.35&&t<T.walk+T.rest-.35?1:0;
    return {x:p.x+c*x-s*y,y:p.z+s*x+c*y,lift:p.y+.14,pose,face:(right<0?-1:1)*(cos<0?-1:1)}
  }
  // (on a plot with stalls enough guests' mounts leave it the paddock, and another of the stable's looks out of its stall)
  static horse(o,ents,cam,guests){
    const S=o.paddock.stall,{x,y,lift,face,pose}=Stable3D.horseAt(o,Time.t,World3D.V.yaw,guests&&!S||Stable3D.crowded(o));
    if(S&&inSight(S.at.x,S.at.y)){
      const {x,y,nx,ny}=S.at;
      ents.push({x,y,lift:o.mesh.position.y+.9,top:true,f:()=>drawFig(figHorse(S.coat,0,true),x-cam.x,y-cam.y,1,.86,0,x,y,o.paddock.phase*9,false,null,Math.atan2(ny,nx))})
    }
    if(!inSight(x,y))return;
    ents.push({x,y,lift,top:true,f:()=>drawFig(figHorse(o.paddock.coat,pose,true),x-cam.x,y-cam.y,face,.86)})
  }
}
