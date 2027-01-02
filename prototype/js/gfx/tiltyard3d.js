'use strict';

// A holding's tilt yard on a plot of its own (the owner, 2027-01-02: "Add jousting arena and add its mini game as well"; world/lots.js
// TILT_YARD; ui/joust.js, which is ridden on it), the street at +y, in plot px as Shop3D: along the back a stand of benches with
// the lord's box in its middle; before it the lists, railed, two lanes of raked sand and the tilt between them, a barrier a rider keeps
// on his left; past the near rail a pavilion for each rider, his lances on their rack, a tree of shields, a horse line, a quintain to
// practise on; a gate on the street. Each culture's own: painted boards, the dwarves' stone, the orcs' stakes and hides, the elves'
// pale rails. Two plots, the second where the first finds no room. The engine's own of it, for the 2D view: engine/buildmodels.js.
class TiltYard3D extends DrillGround3D{
  // (half: px from the middle to the plot's edge; tilt: [x, y], half its length and where it runs; lane: px from it to a rider's
  //  middle; field: [x, back, front], the lists' rails; way: [x, X], the ways in at each end of the near rail; stand: [half its length,
  //  rows, deep px each, rise px each]; tents: [x, y, r]; racks, tree, line, quintain, steps, flag: where each stands; gate: its open way)
  static plans={
    tiltyard:{half:64,tilt:[41,-21],lane:4.6,field:[61,-38.6,-3],way:[44,58],stand:[43,4,4.1,3.3],gate:[-10,10],
      tents:[[-44,27,9.5],[44,27,9.5]],racks:[[-27,22],[27,22]],tree:[0,12],line:[[-50,54],[-22,54]],quintain:[38,51],steps:[[-34,12],[34,12]],flag:[15,58]},
    tiltring:{half:48,tilt:[29,-14.5],lane:4.4,field:[45.3,-30,2],way:[31,43.6],stand:[30,3,3.9,3.2],gate:[-9,9],
      tents:[[-32,25,7.6],[32,25,7.6]],racks:[[-18,19],[18,19]],tree:[0,13],line:[[-38,42],[-16,42]],quintain:[28,40],steps:[[-24,10],[24,10]],flag:[13.5,43]}
  };
  static plan(l){return this.plans[l.type]||this.plans.tiltring}
  // (nobody drills here)
  static drills(){return []}
  static seats(){return []}
  // (px the boards before the stand are high; the tilt)
  static board=5.2;
  static barrier=5.4;
  // Where the joust is ridden (ui/joust.js): the tilt's middle, half its length, the way along it and the way to the near side
  // (dir, side), the lanes' px off it, the ways in, and the pavilions' fronts where the riders wait.
  static lists(l){
    const P=this.plan(l),at=this.placer(l),[x,y]=P.tilt,m=at('tilt',0,y,1,0),w=(P.way[0]+P.way[1])/2;
    return {x:m.x,y:m.y,dir:m.dir,half:x,lane:P.lane,run:P.field[0]-4.5,
      ways:[-1,1].map(s=>at('way',s*w,P.field[2],0,-1)),waits:[-1,1].map(s=>at('wait',s*w,P.field[2]+13,0,-1))}
  }
  // (the braziers, two by each lane, clear of the sand)
  static braziers(l){
    const P=this.plan(l),at=this.placer(l),[x,y]=P.tilt,[,b,f]=P.field;
    return [-1,1].flatMap(s=>[(b+y-10.5)/2,(f+y+10.5)/2].map(v=>at('brazier',s*x*.56,v,0,1)))
  }
  // The places on its benches and along the near rail, each {x, y, z: px over its floor, dir, lord, stand} (gfx/crowd3d.js).
  static room=2.9;
  static places(l){
    const P=this.plan(l),at=this.placer(l),[L,rows,deep,rise]=P.stand,w=P.half>50?11:8,y0=P.field[1]-1.4,out=[];
    for(let k=0;k<rows;k++)for(const s of [-1,1])for(const [a,b] of this.bays(P))for(let x=a+1.5;x<b-1;x+=this.room)
      out.push({...at('seat',s*x,y0-deep*(k+.62),0,1),z:this.board+.5+rise*k});
    for(const x of [0,-5,5])out.push({...at('seat',x,y0-deep*rows+5,0,1),z:this.board+rise*(rows-1)+2.8,lord:true});
    for(const s of [-1,1])for(let x=3;x<P.way[0]-3;x+=3.2)out.push({...at('seat',s*x,P.field[2]+1.9,0,-1),z:0,stand:true});
    return out
  }
  // (the benches' bays to one side of the lord's box, a stair past each)
  static bays(P){
    const w=(P.half>50?11:8)+1.2,L=P.stand[0],m=(w+L)/2;
    return [[w,m-1.4],[m+1.4,L-3]]
  }
  constructor(t,l,live){
    super(t,l,live);
    const c=holdingCulture(t);
    this.kind=c==='ashgor'?'stake':c==='sylvan'?'elf':c==='karn'?'karn':'timber'
  }
  lay(l){
    const clim=WM?climAt((l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE):'grass',P=this.plan=TiltYard3D.plan(l);
    Object.assign(this.colors,{sand:0xcaa873,water:0x528d9a,leather:0x7d4526,bone:0xe8e0c8,arch:0x3a3034,hide:0xa98660,hideD:0x7f6046});
    this.pen=clim==='desert'?StableYard3D.sand:PEN[clim];
    this.lists(P);
    this.tilt(P);
    this.stand(P);
    Lists3D.prototype.lordsBox.call(this,{half:P.half,ring:-P.field[1]-.2,rows:P.stand[1],deep:P.stand[2],rise:P.stand[3]});
    this.pennants(P);
    P.tents.forEach(([x,y,r],i)=>this.pavilion(x,y,r,i));
    for(const q of P.racks)this.lances(...q);
    this.tree(...P.tree);
    this.horseLine(...P.line[0]);this.horseLine(...P.line[1]);
    this.quintain(...P.quintain);
    for(const q of P.steps)this.steps(...q);
    this.flag(...P.flag)
  }
  *buildSteps(V,l){
    this.lay(l);
    return yield* this.finish(V,l,[this.plan.gate[0]-.1,this.plan.half-DrillGround3D.rim-1,6.2])
  }
  paint(f,u,v){
    if(f.mat==='hide'||f.mat==='hideD'){
      const c=this.colors[f.mat],k=.84+.2*hs(Math.floor(u/5),Math.floor(v/7),this.seed)+.1*hs(u,v,this.seed)-(Math.floor(u)%17<1?.2:0);
      return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255].map(x=>Math.min(255,x))
    }
    if(f.mat==='arch'){const k=.5+.1*hs(Math.floor(u/2),Math.floor(v/2),this.seed),c=this.colors.arch;return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255]}
    if(f.mat!=='drill')return Barracks3D.prototype.paint.call(this,f,u,v);
    const P=this.plan,h=P.half-DrillGround3D.rim,x=u/2-h,y=v/2-h,grain=hs(u,v,this.seed),turf=hs(Math.floor(u/5),Math.floor(v/5),this.seed),soft=3*turf+2*grain;
    const [tx,ty]=P.tilt,[fx,fy,fY]=P.field,ends=Math.max(0,Math.abs(x)-tx-4),out=Math.hypot(ends,y-ty),off=Math.abs(out-P.lane),near=Math.abs(out-5.4);
    // (the lanes raked and ridden: sand from end to end and round them, hoofs' marks down its middle, its edges lost in the grass)
    if(y>fy&&y<fY&&Math.abs(x)<fx&&near<4.9+.35*soft){
      const hoof=off<2.2&&hs(Math.floor(x/1.6),Math.floor(y/1.3),this.seed)>.62,k=.88+.15*grain-(hoof?.13:0)-(Math.floor((y-ty)*2)%3<1?.045:0)-(near>4.3?.07:0),c=this.colors.sand;
      return [(c>>16)*k,(c>>8&255)*k,(c&255)*k,255].map(q=>Math.min(255,q))
    }
    // (worn where men and horses go: from the gate to each way in, before the tents, along the rail; grass else)
    const way=(P.way[0]+P.way[1])/2,ax=Math.abs(x),g=Math.max(0,Math.min(1,(h-y)/(h-fY-7))),path=Math.abs(ax-way*g*g)<3.6+.5*soft&&y>fY-2&&y<h;
    const worn=path||Math.abs(y-fY-2)<1.4+.4*soft||P.tents.some(([a,b,r])=>Math.hypot(x-a,y-b)<r+1+soft)||P.line.some(([a,b])=>Math.abs(x-a)<8+soft&&Math.abs(y-b)<2.5+soft)||
      Math.hypot(x-P.quintain[0],y-P.quintain[1])<4+soft;
    const col=(worn?this.pen.b:this.pen.a)[turf+grain*.38>.67?1:0];
    return [...col.map(c=>Math.min(255,c*(.86+.26*grain))),255]
  }
  // The plot's ground and rails, its gate; the lists' own rails, their ways in.
  lists(P){
    const h=P.half-DrillGround3D.rim,[a,b]=P.gate,[fx,,fY]=P.field,[w,W]=P.way;
    this.face([[-h,-h,.12],[h,-h,.12],[h,h,.12],[-h,h,.12]],'drill');
    this.rails(-h,P.field[1]-6,-h,h);this.rails(h,P.field[1]-6,h,h);
    this.rails(-h,h,a,h);this.rails(b,h,h,h);
    for(const x of [a,b]){
      this.box(x-.8,x+.8,h-.8,h+.8,0,12.5,'beam');
      this.box(x-1.1,x+1.1,h-1.1,h+1.1,0,1.4,'base');
      this.box(x-1.05,x+1.05,h-1.05,h+1.05,12.5,13.2,'cut');
      this.shield(x,h+.9,8.6)
    }
    // (a beam across over a mounted man's head, the lord's colours on it)
    this.box(a-2.4,b+2.4,h-.5,h+.5,13.2,14.4,'cut');
    for(const s of [-1,1])this.beam([s<0?a:b,h,10.4],[(s<0?a:b)-s*3.4,h,13.3],.7,'beam');
    this.banner(0,h+.75,13.2,5,4.6);
    for(const s of [-1,1]){
      this.rails(s*fx,P.field[1],s*fx,fY);
      this.rails(s*W,fY,s*fx,fY);
      for(const x of [w,W]){this.box(s*x-.55,s*x+.55,fY-.55,fY+.55,0,6.8,'beam');this.turned(s*x,fY,[[6.8,.5],[7.3,.62],[7.9,.1]],'brass',6)}
    }
    this.rails(-w,fY,w,fY);
    // (cloths over the near rail, every other bay)
    const n=Math.round(2*w/7.4);
    for(let i=0;i<n;i+=2){
      const x=-w+2*w*(i+.5)/n,c=i%4?'white':'cloth';
      this.face([[x-2,fY+.5,4.9],[x+2,fY+.5,4.9],[x+2,fY+.5,2.2],[x,fY+.5,1.3],[x-2,fY+.5,2.2]],c);
      this.face([[x-2,fY-.5,4.9],[x+2,fY-.5,4.9],[x+2,fY-.5,2.2],[x,fY-.5,1.3],[x-2,fY-.5,2.2]],c);
      this.face([[x-2,fY-.5,4.95],[x+2,fY-.5,4.95],[x+2,fY+.5,4.95],[x-2,fY+.5,4.95]],c)
    }
  }
  // The barrier: each people's own, a rounded post at each end.
  tilt(P){
    const [L,y]=P.tilt,H=TiltYard3D.barrier,K=this.kind,n=Math.round(2*L/5.2),at=i=>-L+2*L*i/n;
    if(K==='karn'){
      this.box(-L,L,y-.8,y+.8,0,H-.9,'stone');this.box(-L-.3,L+.3,y-1.1,y+1.1,0,.9,'base');this.box(-L-.3,L+.3,y-1.1,y+1.1,H-.9,H,'base');
      for(let i=1;i<n;i+=2)for(const s of [-1,1])this.box(at(i)-1.3,at(i)+1.3,y+s*.95-.15,y+s*.95+.15,1.6,H-1.5,i%4===1?'cloth':'brass')
    }else if(K==='stake'){
      for(let i=0;i<=3*n;i++){const x=-L+2*L*i/(3*n),h=H-.6+1.5*hs(i,5,this.seed);this.turned(x,y+.3*(hs(i,6,this.seed)-.5),[[0,.62],[h-.9,.55],[h+.5,.06]],i%3?'oak':'beam',6)}
      for(const s of [-1,1])this.beam([-L,y+s*.7,H*.62],[L,y+s*.7,H*.62],.55,'leather');
      for(let i=2;i<n;i+=4)for(const s of [-1,1])this.face([[at(i)-2.6,y+s*.95,H*.68],[at(i)+2.6,y+s*.95,H*.68],[at(i)+2,y+s*1.05,1.5],[at(i),y+s*1.05,.7],[at(i)-2,y+s*1.05,1.5]],'hide')
    }else{
      for(let i=0;i<=n;i++)this.box(at(i)-.4,at(i)+.4,y-.55,y+.55,0,H-.5,'beam');
      const open=K==='elf';
      for(const [z,Z] of open?[[1.2,2],[3,3.8]]:[[.5,H-.5]])this.box(-L,L,y-.3,y+.3,z,Z,open?'cut':'oak');
      this.box(-L-.4,L+.4,y-.75,y+.75,H-.5,H,'cut');
      // (painted: the lord's colour and white, a lozenge a bay; the elves' a hanging cloth)
      for(let i=0;i<n;i++)for(const s of [-1,1]){
        const a=at(i)+.55,b=at(i+1)-.55,m=(a+b)/2,d=y+s*.36;
        if(open){if(i%2)this.face([[a,y+s*.62,H-.5],[b,y+s*.62,H-.5],[b,y+s*.62,2.4],[m,y+s*.62,1.3],[a,y+s*.62,2.4]],i%4===1?'cloth':'white');continue}
        this.face([[a,d,.7],[b,d,.7],[b,d,H-.7],[a,d,H-.7]],i%2?'white':'cloth');
        this.face([[m-1.35,d+s*.05,H/2],[m,d+s*.05,H/2-1.5],[m+1.35,d+s*.05,H/2],[m,d+s*.05,H/2+1.5]],i%2?'cloth':'white')
      }
    }
    for(const s of [-1,1]){
      this.turned(s*(L+.7),y,[[0,1.1],[.9,1.1],[1,.8],[H+.4,.72],[H+.9,.95],[H+1.6,.9],[H+2.3,.12]],K==='karn'?'stone':'beam',8);
      this.turned(s*(L+.7),y,[[H-1.6,.86],[H-.9,.86]],'brass',8)
    }
  }
  // The stand: the boards before it with the lord's hangings, the rows of benches, a stair up each side of the box, its back wall and ends.
  stand(P){
    const [L,rows,deep,rise]=P.stand,b=TiltYard3D.board,K=this.kind,rough=K==='timber'||K==='stake',step=rough?'beam':'stone',wall=rough?'oak':'stone';
    const y0=P.field[1]-.1,y1=y0-1.3,Y=k=>y1-deep*k,z=k=>b-1+rise*k,back=Y(rows)-.3,top=z(rows-1)+6.4,w=(P.half>50?11:8)-.2;
    this.box(-L,L,y1,y0,.1,b,'oak');this.box(-L-.3,L+.3,y1-.2,y0+.25,b,b+.5,'cut');
    const n=Math.round(2*L/6);
    for(let i=0;i<n;i++){
      const x=-L+2*L*(i+.5)/n;if(i%2||Math.abs(x)<5)continue;
      this.face([[x-1.9,y0+.3,b-.1],[x+1.9,y0+.3,b-.1],[x+1.9,y0+.3,1.9],[x,y0+.3,1],[x-1.9,y0+.3,1.9]],i%4?'white':'cloth')
    }
    for(let k=0;k<rows;k++){
      this.face([[-L,Y(k),z(k)],[L,Y(k),z(k)],[L,Y(k+1),z(k)],[-L,Y(k+1),z(k)]],step);
      if(k)this.face([[-L,Y(k),z(k-1)],[L,Y(k),z(k-1)],[L,Y(k),z(k)],[-L,Y(k),z(k)]],step);
      for(const s of [-1,1]){
        for(const [p,q] of TiltYard3D.bays(P)){
          const a=Math.min(s*p,s*q),c=Math.max(s*p,s*q);
          this.box(a,c,Y(k)-deep*.86,Y(k)-deep*.45,z(k)+1,z(k)+1.5,'cut');
          for(const u of [a+.8,c-.8])this.box(u-.25,u+.25,Y(k)-deep*.8,Y(k)-deep*.5,z(k),z(k)+1,'beam')
        }
        const m=s*(w+1.4+L)/2;
        if(k)this.box(m-1,m+1,Y(k),Y(k)+deep*.5,z(k-1),z(k-1)+rise/2,'base')
      }
    }
    // (its ends stepped, its back a wall with posts; open to the sky, so the crowd is seen)
    for(const s of [-1,1]){
      const E=[[s*L,y0,0],[s*L,y0,b]];
      for(let k=0;k<rows;k++)E.push([s*L,Y(k),z(k)+2.6],[s*L,Y(k+1),z(k)+2.6]);
      E.push([s*L,back,top],[s*L,back,0]);this.face(E,wall);
      for(let k=0;k<rows;k++)this.box(s*L-.4,s*L+.4,Y(k+1)-.1,Y(k)+.1,z(k)+2.3,z(k)+2.9,'cut')
    }
    this.box(-L-.4,L+.4,back-1.1,back,0,top,wall);
    this.box(-L-.8,L+.8,back-1.5,back+.3,top,top+.9,rough?'beam':'base');
    const m=Math.round(2*L/10.5);
    for(let i=0;i<=m;i++){
      const x=-L+2*L*i/m;
      this.box(x-.7,x+.7,back-1.6,back+.35,0,top+(K==='karn'?0:1.7),rough?'beam':'base');
      if(K==='karn'&&i<m)this.box(x+2.6,x+2*L/m-2.6,back-1.1,back+.1,top+.9,top+3.2,'stone');
      if(K==='stake')this.beam([x,back-.6,top],[x,back+1.6,top+5.4],.8,'bone');
      if(K==='elf')this.needle(x,back-.6,top+1.5)
    }
  }
  // The colours on poles along the stand's back and at the lists' corners.
  pennants(P){
    const [L,rows,deep,rise]=P.stand,back=P.field[1]-1.4-deep*rows-.9,h=TiltYard3D.board+rise*rows+5,pole=(x,y,z,Z)=>{
      this.turned(x,y,[[z,.42],[Z,.26]],'beam',6);this.turned(x,y,[[Z,.42],[Z+.5,.55],[Z+1.2,.1]],'brass',6);
      this.banner(x,y+.4,Z-.5,4.2,6);this.banner(x,y-.4,Z-.5,4.2,6,-1)
    };
    for(const x of [-L*.86,-L*.45,L*.45,L*.86])pole(x,back,h-3,h+10);
    for(const s of [-1,1])pole(s*P.field[0],P.field[2],0,13)
  }
  // A rider's pavilion: a round tent of two colours, its valance toothed, a ball and a pennon over it; open to the street, dark inside.
  pavilion(x,y,r,i){
    const n=16,K=this.kind,h=8.6,top=h+r*1.25,[A,B]=K==='stake'?['hide','hideD']:i?['white','red']:['cloth','white'],flap=n/4-.5+(i?1:-1);
    const at=(k,R,z)=>{const a=(k+.5)*2*Math.PI/n;return [x+R*Math.cos(a),y+R*Math.sin(a),z]};
    for(let k=0;k<n;k++){
      const c=k>>1&1?A:B,door=Math.abs(k-flap)<1.1;
      if(!door)this.face([at(k,r,0),at(k+1,r,0),at(k+1,r*.95,h),at(k,r*.95,h)],c);
      this.face([at(k,r*1.1,h-.3),at(k+1,r*1.1,h-.3),at(k+1,r*.52,h+r*.5),at(k,r*.52,h+r*.5)],c);
      this.face([at(k,r*.52,h+r*.5),at(k+1,r*.52,h+r*.5),[x,y,top]],c);
      const m=at(k+.5,r*1.1,h-2.3);
      this.face([at(k,r*1.1,h-.3),at(k+1,r*1.1,h-.3),at(k+1,r*1.1,h-1.2),m,at(k,r*1.1,h-1.2)],c===A?B:A)
    }
    // (its floor and what is in it: dark, a chest, a stool; the flaps tied back)
    const a=(Math.ceil(flap)+.5)*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    this.face(Array.from({length:n},(_,k)=>at(k,r*.97,.2)),'arch');
    this.face([at(Math.ceil(flap)-1,r*.35,.2),at(Math.ceil(flap)+1,r*.35,.2),at(Math.ceil(flap)+1,r*.5,h-.4),at(Math.ceil(flap)-1,r*.5,h-.4)],'arch');
    for(const d of [-1,1]){
      const e=at(Math.ceil(flap)+d-.02,r*1.01,0),f=at(Math.ceil(flap)+d*.45,r*.96,h),g=at(Math.ceil(flap)+d*1.3,r*1.1,0);
      this.face([at(Math.ceil(flap)+d,r*.97,h-.4),f,[e[0]*.5+g[0]*.5,e[1]*.5+g[1]*.5,3.2]],A);
      this.turned(...at(Math.ceil(flap)+d,r*.99,0).slice(0,2),[[0,.4],[h-.3,.32]],'beam',6)
    }
    this.turned(x,y,[[top-.6,.4],[top+.3,.75],[top+1.1,.7],[top+1.7,.15]],'brass',8);
    this.turned(x,y,[[top+1.5,.2],[top+6.4,.12]],'beam',5);
    this.face([[x,y,top+6.2],[x+5.2,y,top+5.1],[x,y,top+4]],i?'red':'cloth');
    // (guys to pegs, clear of its door)
    for(let k=1;k<n;k+=3){if(Math.abs(k-flap)<3)continue;const p=at(k,r*1.1,h-.5),q=at(k,r*1.32,.1);this.beam(p,q,.14,'straw')}
    // (his shield on a post by the door)
    const X=x+(i?-1:1)*(r+2.2),Z=y+r*.55;
    this.turned(X,Z,[[0,.4],[7.6,.34]],'beam',6);this.shield(X,Z+.55,6)
  }
  // Lances on their rack, striped, blunted with a crown of iron: taller than a mounted man.
  lances(x,y){
    for(const s of [-1,1]){
      this.beam([x+s*4.4,y-1.6,0],[x+s*4.4,y,7.4],.6,'beam');this.beam([x+s*4.4,y+1.9,0],[x+s*4.4,y,7.4],.6,'beam')
    }
    this.beam([x-5,y,7.1],[x+5,y,7.1],.6,'cut');this.beam([x-4.8,y+1.3,2.2],[x+4.8,y+1.3,2.2],.45,'oak');
    for(let i=0;i<6;i++){
      const u=x-3.7+i*1.48,a=[u,y+1.75,.15],b=[u+.3*(hs(i,2,this.seed)-.5),y-.7,16.4],q=k=>a.map((v,j)=>v+(b[j]-v)*k),c=i%2?'cloth':'red';
      for(let j=0;j<6;j++)this.beam(q(j/6),q((j+1)/6),j<1?.5:.42-.02*j,j%2?'white':c);
      this.beam(q(.2),q(.25),1.05,'blade');this.beam(q(1),q(1.04),.62,'iron')
    }
  }
  // The tree of shields: those who will ride hang theirs on it.
  tree(x,y){
    this.turned(x,y,[[0,1.2],[1.6,.85],[7,.7],[11.5,.5]],'beam',7);
    for(const [a,b,z] of [[-4.4,.5,11.4],[4.2,.3,12],[-2.6,-1,14],[2.4,1.4,14.6],[0,.2,15.6]]){
      this.beam([x,y,z-5],[x+a,y+b,z],.55,'beam');this.beam([x+a*.7,y+b*.7,z-1.5],[x+a*1.3,y+b,z+1.9],.32,'oak')
    }
    this.shield(x-3.6,y+1,8.4);this.shield(x+3.6,y+1,8.9);this.shield(x,y+1.15,5.2)
  }
  // A rail to tie a horse to, its trough beside it.
  horseLine(x,y){
    for(const s of [-1,0,1])this.box(x+s*6-.4,x+s*6+.4,y-.4,y+.4,0,5.3,'beam');
    this.beam([x-6.6,y,4.9],[x+6.6,y,4.9],.6,'cut');
    for(const s of [-3,2.6])this.turned(x+s,y,[[4.5,.5],[5.3,.5]],'brass',6);
    this.box(x-4.6,x+4.6,y-2.8,y-1,.5,2.2,'oak');this.box(x-4.1,x+4.1,y-2.45,y-1.35,2.1,2.25,'water');
    for(const s of [-3.6,3.6])this.box(x+s-.4,x+s+.4,y-3,y-.8,0,.6,'beam')
  }
  // Steps to mount by.
  steps(x,y){
    this.box(x-1.9,x+1.9,y-1.2,y+1.2,0,3,'stone');this.box(x-2.1,x+2.1,y-1.4,y+1.4,3,3.4,'base');
    this.box(x-1.9,x+1.9,y+1.2,y+2.6,0,1.6,'stone');this.box(x-2,x+2,y+1.3,y+2.7,1.6,1.9,'base')
  }
}
