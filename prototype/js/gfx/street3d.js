'use strict';

// Local +Z faces the street. A bench fits the plan's eight by two footprint.
class StreetModel3D extends TimberModel3D{
  static types=new Set(['bench','stoneSeat','snowSeat','logSeat','table','trough','tub','planter','brazier','hearth','skull','standard','moonLamp','basket','jar','hides','blocks','billets','logStack','snowStack','skullPost','meatRack']);
  static seat(m){
    if(m.culture==='karn')return m.snow?'snowSeat':'stoneSeat';
    return m.culture==='ashgor'?'logSeat':'bench'
  }
  // Only fill the gap between matching rows in the tavern yard.
  static tables(parts){
    const seats=parts.filter(p=>p.type==='bench'&&!p.lift&&!p.face),out=[];
    for(const a of seats){
      const [x,z]=a.at,b=seats.find(({at:[u,v]})=>v-z>=5&&v-z<=6&&Math.abs(x-u)<8);
      if(b)out.push({type:'table',at:[(x+b.at[0])/2,(z+b.at[1])/2],s:1.7})
    }
    return out
  }
  constructor(){super(1)}
  bench(){
    const [dark,oak,gold]=this.wood;
    for(const s of [-1,1]){
      this.box(0,2.05,.53*s,8,.52,.99,s>0?gold:oak);
      this.box(2.73*s,0,0,.63,2.06,1.78,dark);
      this.beam([2.72*s,.87,0],[1.57*s,2.06,0],.35,oak);
      this.box(2.73*s,2.57,0,.25,.06,.28,this.iron)
    }
    this.box(0,.68,0,6.55,.41,.39,gold)
  }
  stoneSeat(){
    for(const x of [-2.68,2.68]){
      this.box(x,0,0,1.7,.46,2.24,0x5a5c66);
      this.box(x,.46,0,1.23,1.39,1.84,0x7c7e88)
    }
    this.box(0,1.85,0,8,.66,2.28,0xa6a8b0);
    this.box(0,2.51,0,7.78,.15,2.13,0xd4d6dc)
  }
  snowSeat(){this.stoneSeat();this.box(-.12,2.66,0,7.71,.32,2.21,0xf4f7ff)}
  logSeat(){
    for(const x of [-2.55,2.55])this.box(x,0,0,.97,1,2.33,this.wood[0]);
    this.log(0,1.59,0,7.77,.98,0x68412a,0xc68d55)
  }
  table(){
    const [dark,oak,gold,edge]=this.wood;
    for(let i=-1;i<=1;i++)this.box(0,3.25,i*.91,7.8,.48,.86,i?gold:oak);
    for(const s of [-1,1]){
      this.box(s*2.6,2.81,0,.61,.44,2.51,dark);
      for(const j of [-1,1])this.beam([s*2.6,.14,j*1.07],[s*2.6,2.91,-j*.79],.48,oak);
      this.lathe(2.18*s,3.73,s*.44,[[0,.43],[1.04,.5]],[oak,edge],6);
      this.lathe(2.18*s,4.77,s*.44,[[0,.37],[.05,.37]],[dark],6)
    }
    this.box(0,1.36,0,6.31,.53,.55,dark);
    this.lathe(0,3.73,0,[[0,.57],[.27,.91],[.78,.48]],[0xdd9148,0xeeaf59],7)
  }
  trough(){
    const [dark,oak,gold]=this.wood;
    for(const s of [-1,1]){
      this.box(2.54*s,0,0,.87,.7,4,dark);
      this.box(3.66*s,.56,0,.57,2.97,3.87,oak);
      for(let j=0;j<3;j++)this.box(0,.58+j*.98,1.73*s,6.77,.93,.43,j===2?gold:oak);
      for(const x of [-2.54,2.54])this.box(x*s,.53,1.98*s,.36,3.02,.15,this.iron)
    }
    this.box(0,.62,0,6.84,2.22,3.23,0x467988);
    for(const x of [-1.75,.85])this.box(x,2.84,x*.36,1.23,.04,.19,0x9bc8bd)
  }
  flowers(n,colors){
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*1.12,z=i%2?.53:-.5,h=3.4+(i*5%3)*.48;
      this.beam([x,2.17,0],[x,h,z],.6,0x568344);
      this.lathe(x,h-.35,z,[[0,.41],[.61,.68],[.82,.32]],[colors[i%colors.length]],5)
    }
  }
  tub(){
    this.lathe(0,0,0,[[0,1.57],[2.44,2.04]],[this.wood[1],this.wood[2]],8);
    this.lathe(0,1.7,0,[[0,1.98],[.35,2.03]],[this.iron],8);
    this.flowers(3,[0xd8584a,0xffdb63,0xffe0cf])
  }
  planter(){
    this.box(0,0,0,6.22,2.34,2.91,0x604737);
    this.box(0,1.93,0,6.65,.48,3.25,0xa48262);
    this.box(0,2.41,0,6.16,.84,2.65,0x386748);
    this.flowers(5,[0xc6aaf2,0xffe9e1,0xf2d064,0xec9ccc])
  }
  coals(y){
    this.lathe(0,y,0,[[0,1.43],[.47,1.17]],[0xaf391a,0xeb6322],7);
    for(const x of [-.58,.48])this.lathe(x,y+.47,0,[[0,.66],[x+.99,.18]],[0xffc755,0xff8528],5)
  }
  brazier(){
    this.lathe(0,0,0,[[0,1.47],[.64,1.37],[.87,.81],[2.4,.81]],[0x636570,0x838490],6);
    this.lathe(0,2.4,0,[[0,.93],[1.14,1.96],[1.41,1.96]],[this.iron,0x645956],8);
    this.coals(3.81)
  }
  hearth(){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      this.lathe(2.32*Math.cos(a),0,2.32*Math.sin(a),[[0,.92],[.82,.76],[1.16,.47]],[i%2?0xa1927c:0x72675e],5)
    }
    this.coals(.17)
  }
  skull(y=0){
    const bone=0xebd8af;
    this.box(0,y,0,1.34,.97,1.41,bone);
    this.box(0,y+.74,0,2.49,1.35,1.3,bone);
    for(const s of [-1,1]){
      this.box(s*.64,y+1,.65,.52,.61,.13,0x342729);
      this.beam([s,y+1.61,0],[s*2,y+2,0],.55,0xbc9e70);
      this.beam([s*1.99,y+1.83,0],[s*2.19,y+2.99,0],.32,bone)
    }
  }
  standard(){
    this.box(0,0,0,.87,9.43,.84,this.wood[0]);
    this.box(1.46,5,0,2.12,3.17,.23,0x9e3834);
    this.box(1.46,6,.01,2.13,.42,.27,0x462832);
    this.skull(8.31)
  }
  moonLamp(){
    this.lathe(0,0,0,[[0,1.04],[1,.62],[7,.47],[7.62,1.43]],[0x604a3e,0x927859],6);
    this.lathe(0,7.62,0,[[0,.86],[1.49,1.51],[3.02,.82]],[0xc6aaf2,0xfff6ff],6);
    this.lathe(0,10.64,0,[[0,1.43],[.74,.48],[1.31,.17]],[0xe8b840,0xc98538],6)
  }
  basket(){
    this.lathe(0,0,0,[[0,1.54],[2.02,2.1],[2.43,2.18]],[0xb4843e,0xe0b868],9);
    this.lathe(0,1,0,[[0,1.89],[.32,1.97]],[0x835329],9);
    for(let i=0;i<5;i++){
      const a=i*2.51;
      this.lathe(Math.cos(a)*1.19,2.43,Math.sin(a)*1.19,[[0,.65],[.7,.74],[1.16,.39]],[MarketModel3D.fruit[i%3]],5)
    }
  }
  jar(){
    this.lathe(0,0,0,[[0,1.04],[1.86,1.66],[2.87,1.52],[3.51,.78],[4,1]],[0xe4d8bb,0xf4e9d9],8);
    this.lathe(0,1.85,0,[[0,1.72],[.57,1.65]],[0x9375bd],8);
    this.lathe(0,4,0,[[0,.72],[.06,.72]],[0x513a4b],8)
  }
  log(x,y,z,len,r,bark,cut){
    const ring=u=>Array.from({length:7},(_,i)=>{
      const a=i*2*Math.PI/7;return [x+u,y+r*Math.sin(a),z+r*Math.cos(a)]
    });
    const a=ring(-len/2),b=ring(len/2);
    this.belt(a,b,[bark,this.wood[1]]);this.face(cut,a);this.face(cut,b.reverse())
  }
  billets(){
    for(const s of [-1,1])this.log(0,.94,s*.94,5,.94,this.wood[0],0xe2b078);
    this.log(.18,2.5,0,4.72,.92,this.wood[1],0xe2b078)
  }
  // One bay of a Clans' log store, 14 across: logs end on under a slate lean-to. Only the logs that show have sides.
  logStack(snow=false){
    const slate=snow?[0xf4f7ff,0xe2e8f4,0xfbfcff]:[0x4a68aa,0x5a78ba,0x3e5890],edge=snow?0xaebcd8:0x344c82,[dark,oak]=this.wood;
    for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
      const v=hs(i,j,85),x=(i-2+j*.5)*2.34,cut=v<.4?0xe0b87e:0xc8965a;
      const ring=z=>Array.from({length:6},(_,k)=>{const a=k*Math.PI/3;return [x+1.15*Math.cos(a),1+j*2+Math.sin(a),z]}),a=ring(-4.2-v*.4),b=ring(3.9+v*.5);
      if(j===2||i===0||i===4-j)this.belt(a,b,[v<.5?dark:oak,oak]);
      this.face(cut,a);this.face(cut,b)
    }
    for(const z of [-3.6,3.6])this.face(0x3a261a,[[-5.4,0,z],[5.4,0,z],[2.9,5.4,z],[-2.9,5.4,z]]);// (the dark between them)
    const at=(x,t,h)=>[x,9.2-2.4*t+h,-5.6+11.2*t],foot=(x,z,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*.35,y,z+j*.35]);
    for(const s of [-1,1]){
      this.belt(foot(s*6.35,4.2,0),foot(s*6.35,4.2,6.8),[dark]);this.belt(foot(s*6.35,-4.4,0),foot(s*6.35,-4.4,8.6),[dark]);
      this.face(edge,[at(7*s,0,-.35),at(7*s,1,-.35),at(7*s,1,.5),at(7*s,0,.2)])
    }
    this.face(dark,[at(-7,0,-.35),at(7,0,-.35),at(7,1,-.35),at(-7,1,-.35)]);
    for(let r=0;r<5;r++){
      const o=r%2*1.4,a=r/5,b=Math.min(1,(r+1.12)/5);
      for(let i=0;i<=5;i++){
        const x=Math.max(-7,-7+i*2.8-o),X=Math.min(7,-4.2+i*2.8-o);
        if(X-x>.1)this.face(slate[Math.floor(hs(i,r,86)*3)],[at(x,a,.1),at(x,b,.5),at(X,b,.5),at(X,a,.1)])
      }
      this.face(edge,[at(-7,b,.5),at(-7,b,r<4?0:-.35),at(7,b,r<4?0:-.35),at(7,b,.5)])
    }
  }
  snowStack(){this.logStack(true)}
  skullPost(){
    this.lathe(0,0,0,[[0,.62],[6.6,.44]],[this.wood[0],this.wood[1]],6);
    this.lathe(0,5.3,0,[[0,.6],[.6,.6]],[0x9e3834],6);
    this.skull(6.4)
  }
  // Strips of meat hung to dry between two forked poles.
  meatRack(){
    for(const s of [-1,1]){
      this.beam([s*2.5,.06,-.9],[s*2.3,6.2,.15],.42,this.wood[1]);this.beam([s*2.5,.06,.9],[s*2.3,6.2,-.15],.42,this.wood[0])
    }
    this.beam([-3,5.8,0],[3,5.8,0],.4,this.wood[2]);
    for(let i=0;i<5;i++){
      const x=-1.72+i*.86,h=2.4+hs(i,1,88)*1.3,z=(hs(i,2,88)-.5)*.3,b=5.7-h;
      this.box(x,b+.5,z,.52,h-.4,.2,i%2?0x9e3834:0xb84a40);this.box(x+.04,b,z,.32,.55,.17,0x70262a)
    }
  }
  hides(){
    this.log(0,1.453,0,5.6,1.4,0xe4b884,0xb77b4b);
    for(const s of [-1,1])this.log(1.26*s,1.453,0,.39,1.49,0x9e3834,0x9e3834)
  }
  blocks(){
    this.box(0,0,0,5,1.42,3.22,0x767985);
    for(const x of [-1.2,1.2])this.box(x,1.42,0,2.34,1.21,3.16,x<0?0xb6b8c3:0x989bac)
  }
}
