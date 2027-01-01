'use strict';
/* ---------- a past as a picture of a 3D scene (the owner, 2027-01-01: "Recheck all portrait and fix to 3d models. If no models exist
   create new one for that"). New Game and a new life show eight pasts, each a painting till now; here each is a small place made of the
   map's own models (its houses, trees, carts, crates, fires) and a few of its own (a broken wall, an arch, standing stones, torn
   banners), with your hero in it: the race you chose, the body the map shows, the past's own weapon in hand. Its picture is a portrait
   like any other (gfx/busts.js, the shot 'scene'), taken once a past and race, beforehand, and kept as a file (scripts/bake-pasts.cjs: run it again after
   a change here, to a race's look or to a past's gear); the eight paintings are in archive/pasts.
   Measured as the map's models are: a man is 8.2 high. The camera looks from +z toward -z, x to the right; the sun is where its light
   comes from, in the sky as well when it is in the frame. Looks only ---------- */
/* PAST3D, the one table.
   man: a figure's px to a scene's unit; house: a culture by race; shade: the sun's shadow [px a side, half its width, how dark];
   far: how far the ground runs; row: its first row's depth and how much each next one grows; cols: its columns;
   scenes, a past each: eye, at, fov: the camera; sky: its top, middle and horizon; cloud: [its colour, how much of the sky]; stars;
     sun: [its way round (degrees, 0 straight ahead, 90 to the right), its height (degrees), its light's colour, strength, its disc's size in the
     sky (0: none)], air: [the light from above, from the ground, a fill from where you stand]; fog: [where it begins, how thick];
     ground: its colours; path: [its colours, its middle x at you, its x far off, half its width], none without; hills: how high the land
     rolls far off; lamps: [x, y, z, colour, strength, reach], three at most; rain: how many drops; hero: [x, z, turn (rad), pose, where in it, up] */
const PAST3D={man:.49,house:{human:'vale',dwarf:'karn',orc:'ashgor',elf:'sylvan'},shade:[1024,46,.78],far:190,row:[.75,1.06],cols:84,
  scenes:{
    soldier:{eye:[0,6.2,27],at:[0,4.9,0],fov:25,sky:['#5b63a6','#d98c86','#ffc98a'],cloud:['#ffb7a0',.5],sun:[3.5,5.2,'#ffb066',2.3,.024],air:['#8a86b8','#6b5646',.5],fog:[40,.011],
      ground:['#7a8a3e','#8b9546','#687a37','#9a9a50'],path:[['#b08a5c','#9c784f','#c09a6a'],4,16,2.6],hills:13,lamps:[],hero:[-2.6,3.5,.42,'idle',.325]},
    guard:{eye:[0,6,27],at:[0,4.7,0],fov:25,sky:['#3d3f78','#9a6a9c','#f0a48c'],cloud:['#c98aa8',.55],sun:[-58,12,'#ff9c78',1,0],air:['#6f6fa8','#4a4048',.42],fog:[34,.013],
      ground:['#566b38','#637641','#4a5e33','#6e7f49'],path:[['#6d5344','#5c4639','#7c604e'],6.5,13,3.1],hills:9,lamps:[[-5.6,8,2.4,'#ffb14e',3.4,7]],hero:[-1.5,3.6,.3,'idle',.325]},
    woodcutter:{eye:[0,6,27],at:[0,4.6,0],fov:25,sky:['#a9c48c','#d7dd9a','#f7edb0'],cloud:['#fff6cc',.2],sun:[-38,34,'#ffeeb0',2.6,0],air:['#8fb08a','#57502f',.3],fog:[26,.02],
      ground:['#5f7a33','#6d873b','#4f6a2c','#7d8a42'],path:null,hills:3,lamps:[],hero:[-3.2,2.6,.45,'idle',.325]},
    exile:{eye:[0,6,27],at:[0,5,0],fov:25,sky:['#56617a','#8290a4','#b5bfca'],cloud:['#5f6b80',.75],sun:[-60,30,'#c4d0e4',.9,0],air:['#a2b0c6','#5a5c52',.4],fog:[30,.014],
      ground:['#66703f','#747a48','#5a6339','#7f7f55'],path:null,hills:15,lamps:[],rain:260,hero:[2.2,4,-.5,'idle',.325]},
    merchant:{eye:[0,6.2,27],at:[0,4.8,0],fov:25,sky:['#5fa2e0','#9fcdf0','#dff0f6'],cloud:['#ffffff',.42],sun:[-52,42,'#fff0c8',2.5,0],air:['#a6c8ec','#7a6a48',.34],fog:[50,.007],
      ground:['#7f9a40','#8eaa4a','#6f8a38','#a2b058'],path:[['#cdab78','#bb9967','#dcbc88'],6,20,3.6],hills:8,lamps:[],hero:[3.1,4,-.3,'idle',.325]},
    hedge:{eye:[0,6,27],at:[0,5.1,0],fov:25,sky:['#232548','#463f78','#8d6fa6'],cloud:['#6a5a94',.55],stars:1,sun:[2,8,'#c9c6ff',1.25,.022],air:['#6a6ab0','#38344a',.42],fog:[34,.013],
      ground:['#46563c','#516244','#3c4b35','#5c6a4e'],path:null,hills:10,lamps:[[5.4,2.2,-4,'#b56cff',3.6,9]],hero:[-2.3,4,.42,'idle',.325]},
    nobody:{eye:[0,5.6,27],at:[0,4.1,0],fov:23,sky:['#7f8fa6','#b0b8bc','#ddd6c0'],cloud:['#cfd2d0',.6],sun:[62,30,'#fff0d4',1.6,0],air:['#a8b4c4','#6a5f4c',.38],fog:[42,.01],
      ground:['#6f8440','#7d9149','#617538','#8b9a55'],path:[['#a58c68','#937b5a','#b59c78'],8,15,2.6],hills:7,lamps:[[-9.2,4.6,-1.2,'#ffae52',2.6,6]],hero:[-1.6,3.4,.5,'sit',1,1.55]},
    apprentice:{eye:[0,6.4,27],at:[0,4.9,0],fov:25,sky:['#1d2447','#33406f','#5a6796'],cloud:['#3b477a',.5],stars:1,sun:[40,38,'#9fb2ff',.95,0],air:['#6f82c8','#3a3c58',.5],fog:[36,.012],
      ground:['#565a6c','#636779','#4b4f61','#70748a'],path:null,cobbled:true,hills:0,lamps:[[-7.4,5.6,3.2,'#ffad48',3.4,8],[10.4,7.4,-9,'#ffae52',2.8,9]],hero:[.6,4.2,-.15,'walk:1',.1]}
  }};

/* the set: its one batch of small things, each of the map's own models put down in it (put) and what it has of its own. S: its row of
   the table; houses, trees: what stands on meshes of their own; glow: lights drawn over it [x, y, z, half its size, colour, strength] */
class PastSet extends TimberModel3D{
  constructor(S,race){super(1);this.S=S;this.race=race;this.houses=[];this.trees=[];this.glow=[];this.clear=[]}
  // (model m's faces at (x, up, z), k times its size, turned yaw)
  put(m,x,z,k=1,yaw=0,up=0){
    const s=this.pos.length/3,c=Math.cos(yaw)*k,q=Math.sin(yaw)*k,P=m.pos;
    for(let i=0;i<P.length;i+=3)this.pos.push(x+c*P[i]+q*P[i+2],up+k*P[i+1],z-q*P[i]+c*P[i+2]);
    for(const v of m.col)this.col.push(v);for(const v of m.uv)this.uv.push(v);for(const v of m.idx)this.idx.push(s+v)
  }
  item(Model,name,x,z,k,yaw,up,v=0){const m=new Model(v);m[name]();this.put(m,x,z,k,yaw,up)}
  house(type,x,z,n,yaw=0,vary=1,seed=7){this.houses.push({type,x,z,n,yaw,vary,seed})}
  tree(sp,x,z,h,v=0,up=0){this.trees.push({sp,x,z,h,v,up});this.clear.push([x,z,.6])}
  // ---- of its own
  // a dressed stone, w by h by d, turned; tile: PropArt3D's
  stone(x,y,z,w,h,d,yaw=0,tile=0,tint=0xffffff,tilt=0){
    const c=Math.cos(yaw),s=Math.sin(yaw),C=Math.cos(tilt),T=Math.sin(tilt),e=.09*Math.min(w,h,d),at=(a,b,g)=>{const u=a*C-b*T,v=a*T+b*C;return[x+c*u+s*g,y+v,z-s*u+c*g]},
      W=w/2,D=d/2,U=[[0,.62],[.62,.62],[.62,0],[0,0]],r=(b,i)=>[at(-W+i,b,D-i),at(W-i,b,D-i),at(W-i,b,-D+i),at(-W+i,b,-D+i)],a=r(0,0),m=r(h-e,0),t=r(h,e);
    for(let i=0;i<4;i++){const j=(i+1)%4;this.face(tint,[a[i],a[j],m[j],m[i]],tile,U);this.face(tint,[m[i],m[j],t[j],t[i]],tile,[[0,.12],[.62,.12],[.62,0],[0,0]])}
    this.face(tint,t,tile,U)
  }
  /* a wall of courses from (x, z) to (X, Z), d thick; top(u): how high it stands at u of its length (0 to 1): broken where that says so; moss: the
     share of its crest under moss */
  wall(x,z,X,Z,d,top,{course=1.15,len=2.1,tile=0,moss=.5,seed=1}={}){
    const L=Math.hypot(X-x,Z-z),yaw=-Math.atan2(Z-z,X-x);
    for(let j=0;j<14;j++)for(let a=-(j%2)*len/2-hs(j,seed,901)*.3,i=0;a<L;i++){
      const w=len*(.75+.5*hs(i,j,902+seed)),l=Math.max(0,a),r=Math.min(L,a+w);a+=w;if(r-l<.35)continue;const u=(l+r)/2/L;if((j+.6)*course>top(u))continue;
      const last=(j+1.6)*course>top(u),g=.84+.24*hs(i,j,903+seed),q=Math.round(255*Math.min(1,g));
      this.stone(x+(X-x)*u,j*course,z+(Z-z)*u,r-l-.06,course-.05,d*(.94+.12*hs(i,j,904+seed)),yaw,last&&hs(i,j,905+seed)<moss?9+tile:tile,q<<16|q<<8|q)
    }
  }
  // an arch's stones over a gap, its middle (x, y, z), r its half width; from, to: the part of it that stands (0 to 1, left to right)
  arch(x,y,z,r,d,from=0,to=1,n=11,t=1.5){for(let i=0;i<n;i++){const u=(i+.5)/n;if(u<from||u>to)continue;const a=Math.PI*(1-u),R=r+t/2,g=0xd8+Math.round(24*hs(i,3,906));this.stone(x+R*Math.cos(a)-Math.sin(a)*0,y+R*Math.sin(a)-t/2,z,Math.PI*R/n*.96,t,d,0,hs(i,4,907)<.3?9:0,g<<16|g<<8|g,a-Math.PI/2)}}
  // a standing stone, r by h, leaning
  menhir(x,z,r,h,lean=0,seed=1){
    const n=7,rows=[[0,1.05],[.3,1.02],[.72,.86],[.93,.6],[1,.3]],ring=([u,k],j)=>Array.from({length:n},(_,i)=>{const a=-(i+.3*hs(i,seed,911))*2*Math.PI/n,q=r*k*(.84+.3*hs(i,seed+j,912));return[x+q*Math.cos(a)+lean*u*h,u*h*(1+(j>2?.08*(hs(i,seed,913)-.5):0))-.2,z+q*.62*Math.sin(a)]});
    let a=ring(rows[0],0);for(let j=1;j<rows.length;j++){const b=ring(rows[j],j);for(let i=0;i<n;i++){const k=(i+1)%n,l=i*.37%.6;this.face(0xf4f2f6,[a[i],a[k],b[k],b[i]],j>2&&hs(i,seed,914)<.5?10:1,[[l,.7],[l+.3,.7],[l+.3,.05],[l,.05]])}a=b}
    this.face(0xffffff,a,hs(seed,1,915)<.6?10:1,a.map((_,i)=>[.5+.4*Math.cos(i),.5+.4*Math.sin(i)]));this.clear.push([x,z,r*1.1])
  }
  // a banner hung from a bar or flying from its pole at (x, y, z), w long, h deep, yaw; its end torn; cols: its cloth, its shade, its device
  banner(x,y,z,w,h,yaw,cols,fly=true,seed=1){
    const n=7,m=5,c=Math.cos(yaw),s=Math.sin(yaw),at=(i,j)=>{const u=i/n,v=j/m,k=fly?u:v,o=.55*Math.sin(u*6.2+seed)*k+.25*Math.sin(v*5+seed)*k,sag=fly?-.35*u*u*h:0,a=w*u;return[x+c*a+s*o,y-h*v+sag,z-s*a+c*o]},
      torn=(i,j)=>fly?i===n-1&&hs(j,seed,921)<.62||i===n-2&&hs(j,seed,922)<.28:j===m-1&&hs(i,seed,923)<.6||j===m-2&&hs(i,seed,924)<.25;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){if(torn(i,j))continue;const edge=j===0||(fly?j===m-1:i===0||i===n-1),mid=fly?i>1&&i<4&&j>0&&j<4&&(i+j)%2===0||i===2&&j===2:i>1&&i<5&&j>0&&j<4&&(i+j)%2===1;
      this.face(mid?cols[2]:edge?cols[1]:cols[0],[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],15)}
  }
  pole(x,z,h,r=.22,c=this.wood[1]){this.lathe(x,0,z,[[0,r],[h,r*.8]],[c,this.wood[0],c,this.wood[2]],6)}
  // a fence of posts and rails; gate: none between those two x
  fence(x,z,X,Z,h=3.6,step=3.2){const L=Math.hypot(X-x,Z-z),n=Math.max(1,Math.round(L/step)),[dark,oak,gold]=this.wood,at=i=>[x+(X-x)*i/n,z+(Z-z)*i/n];
    for(let i=0;i<=n;i++){const [a,b]=at(i);this.box(a,-.1,b,.62,h*(.96+.1*hs(i,2,931)),.62,i%2?oak:dark)}
    for(let i=0;i<n;i++){const [a,b]=at(i),[c,d]=at(i+1);for(const u of [.38,.76])this.beam([a,h*u+.1*(hs(i,u*9,932)-.5),b],[c,h*u+.1*(hs(i+1,u*9,932)-.5),d],.42,u>.5?gold:oak)}}
  lantern(x,y,z,k=1){const I=this.iron;this.box(x,y,z,.95*k,.14*k,.95*k,I);for(const i of [-1,1])for(const j of [-1,1])this.box(x+i*.4*k,y,z+j*.4*k,.13*k,1.5*k,.13*k,I);this.lathe(x,y+1.5*k,z,[[0,.72*k],[.5*k,.16*k],[.75*k,.1*k]],[I,0x5a5256],6);this.lit(x,y+.16*k,z,.56*k,1.2*k,.56*k,0xffd27a)}
  // (a thing that gives light: bright by itself)
  lit(x,y,z,w,h,d,c){const s=this.pos.length/3;this.box(x,y,z,w,h,d,c);for(let i=s;i<this.pos.length/3;i++)for(let k=0;k<3;k++)this.col[i*3+k]*=2}
  // blades, stalks and flowers on the open ground: n of them in the frame between z and Z; cols by the stalk; h its height; head: a flower's colour
  tufts(n,z,Z,cols,h,seed,head=null,near=null){
    const S=this.S,t=Math.tan(S.fov*Math.PI/360)*720/267*1.08;
    for(let i=0;i<n;i++){
      const u=hs(i,seed,941),b=z+(Z-z)*hs(i,seed,942),a=near?near[0]+near[1]*(u-.5)*2:S.eye[0]+(u*2-1)*(S.eye[2]-b)*t;if(this.way(a,b)||this.clear.some(([x,y,r])=>(a-x)**2+(b-y)**2<r*r))continue;
      const k=h*(.6+.8*hs(i,seed,943)),y=this.land(a,b),c=this.tint.set(cols[i%cols.length]).getHex();
      for(let j=0;j<3;j++){const q=hs(i*3+j,seed,944)*6.28,l=.5*k*(hs(i*3+j,seed,945)-.3),w=.1+.05*k;this.face(c,[[a-w*Math.cos(q),y,b-w*Math.sin(q)],[a+w*Math.cos(q),y,b+w*Math.sin(q)],[a+l*Math.sin(q)+.2*(j-1),y+k,b-l*Math.cos(q)]])}
      if(head){const g=this.tint.set(head[i%head.length]).getHex(),e=.085+.035*k;for(let j=0;j<2;j++)this.lathe(a+.2*(j-.5)*k,y+k*(.75+.3*j),b,[[0,e*.5],[e,e],[e*2,e*.3]],[g],4)}
    }
  }
  // (whether (x, z) is on its path; how high the land is there: level where you stand, rolling far off)
  way(x,z){const p=this.S.path;if(!p)return false;const f=Math.max(0,(4-z)/60);return Math.abs(x-(p[1]+(p[2]-p[1])*f+1.6*Math.sin(f*5)))<p[3]*(1+.12*Math.sin(z*1.7))}
  land(x,z){const u=Math.max(0,Math.min(1,(-z-30)/90));return this.S.hills*u*u*(3-2*u)*(.55+.45*Math.sin(x*.035+1.2)*Math.cos(z*.03+.6)+.12*Math.sin(x*.11))}
  // the ground itself: rows that widen with the frame, each facet a shade of its own
  ground(){
    const S=this.S,K=PAST3D,t=Math.tan(S.fov*Math.PI/360)*720/267*1.12,n=K.cols,ink=s=>this.tint.set(s).getHex(),G=S.ground.map(ink),W=S.path?S.path[0].map(ink):[],row=z=>Array.from({length:n+1},(_,i)=>{const x=S.eye[0]+(i/n*2-1)*((S.eye[2]-z)*t+2);return[x,this.land(x,z)+(S.cobbled?.05:.14)*(hs(Math.round(x*3),Math.round(z*3),951)-.5),z]});
    let z=S.eye[2]-5,d=K.row[0],a=row(z);
    for(let j=0;-z<K.far;j++){z-=d;if(z<-10)d*=K.row[1];const b=row(z);
      for(let i=0;i<n;i++){const on=this.way((a[i][0]+b[i+1][0])/2,(a[i][2]+b[i][2])/2),C=on?W:G,q=hs(i,j,952),c=C[Math.floor((on||S.cobbled?q:.5*q+.5*hs(Math.round(a[i][0]/5),Math.round(z/5),953))*C.length*.999)];
        if(S.cobbled){const e=j%2?0:.0;this.face(c,[a[i],a[i+1],b[i+1],b[i]],1,[[q*.5+e,.5],[q*.5+.5,.5],[q*.5+.5,0],[q*.5,0]]);continue}
        this.face(c,[a[i],a[i+1],b[i+1]]);this.face(hs(i,j,954)<.5?c:C[(i+j)%C.length],[a[i],b[i+1],b[i]])}
      a=b}
  }
  // ---- the eight
  // a veteran's last stand behind him: a broken wall, torn banners, a shield left there; the village and its castle below the sunset
  soldier(){
    const B=[0x2f4f96,0x223a74,0xe0b254];
    this.wall(-17,-1,-5.4,-1.6,2.3,u=>u<.3?9.5:u<.55?7:u<.8?4.9:3.3,{seed:3});this.wall(-4.6,-2.2,1.2,-2.4,2,u=>u<.4?2.5:1.3,{seed:5});
    for(const [x,z,w,y,t] of [[-6.9,1.6,1.9,.6,.2],[1.9,-.4,1.5,1.2,-.1],[-9.4,2.2,1.4,.3,.3]])this.stone(x,-.1,z,w,1,1.3,y,9,0xe8e6e4,t);
    this.pole(-8.3,-3.4,12.2);this.banner(-8.1,11.8,-3.4,5.2,3.7,-.12,B,true,2);this.pole(-13.4,-3,11.4);this.beam([-15.2,10.8,-2.8],[-11.5,10.8,-2.8],.32,this.wood[1]);this.banner(-15,10.7,-2.7,3.2,4.6,0,B,false,4);
    this.item(TradeModel3D,'shields',-5.6,1.4,.62,.5,0,1);
    this.house('cottage',17,-34,17,-.5,1,5);this.house('townhouse',29,-42,18,-.7,2,9);this.house('cottage',37,-34,17,.5,3,12);this.fence(6,-22,24,-24,3,4);
    this.keep(20,-118,.8);this.tree('oak',-9,-44,19,1);this.tree('oak',41,-50,21,2);this.tree('poplar',19,-60,22,0);
    this.tufts(900,13,-18,['#7f9440','#6a8236','#98a450'],.9,1);this.tufts(60,12,-4,['#6a8236'],1,2,['#f0e2c8','#e8c860'])
  }
  // a castle far off on its hill
  keep(x,z,k){const y=this.land(x,z)-1,c=0x8a86a0,t=(a,w,h)=>{this.box(x+a*k,y,z,w*k,h*k,w*k,c);for(let i=0;i<3;i++)this.box(x+(a+(i-1)*w*.38)*k,y+h*k,z,w*.22*k,1.3*k,w*k,c)};t(0,8,19);t(-10,5,13);t(10,5,15);t(-18,4.4,10);t(19,4.4,10);this.box(x,y,z,38*k,7.5*k,2*k,c)}
  // the village gate at dusk: a lantern under its roof, a fence, the road and a carter on it
  guard(){
    const [dark,oak,gold]=this.wood;
    this.wall(-15.5,1,-6.2,1,2.5,()=>5.9,{seed:7});for(const x of [-6.4,-14.2])this.box(x,5.7,1,.9,6,.9,oak);this.beam([-6.4,7.6,1],[-9,11.2,1],.6,gold);this.beam([-6.4,9.4,1],[-5.4,10.6,2.3],.5,gold);
    for(let j=0;j<6;j++)for(let i=0;i<9;i++){const x=-16.6+i*1.52,y=12.6-j*.62,z=-.4+j*.95;this.stone(x+(j%2)*.5,y,z,1.44,.24,1.3,0,15,[0x7a4a30,0x8a5838,0x6a402c,0x96633f][Math.floor(4*hs(i,j,961))],0)}
    this.box(-10.6,11.4,1,12.4,.6,.8,dark);this.beam([-5.6,10.9,2.4],[-5.6,9.7,2.4],.12,this.iron);this.lantern(-5.6,7.9,2.4,1.15);this.glow.push([-5.6,8.8,2.8,4.6,'#ffb14e',.75]);
    this.fence(-5.4,-1,1.2,-1.6,4.4,1.9);this.fence(12.4,-1.4,21,-.6,4.4,2.1);this.box(1.5,-.1,-1.6,1,6.2,1,dark);this.box(11.8,-.1,-1.5,1,6.2,1,dark);
    this.house('cottage',-1,-34,18,.3,2,4);this.house('cottage',28,-52,18,-.4,1,8);this.cartAt(15,-27,.42,2.2);
    this.tree('oak',-15,-16,25,1);this.tree('oak',31,-30,24,0);this.tree('birch',-22,-34,22,1);this.tree('oak',6,-62,22,2);
    this.tufts(900,13,-18,['#5c7438','#4c6431','#70844a'],.9,3);this.tufts(70,11,2,['#4c6431'],1.1,4,['#f2efe6'],[-10,5])
  }
  // (a carter's covered wagon on the road)
  cartAt(x,z,k,yaw){const y=3.35*k*1.7;for(const n of ['bed','hoops','cover']){const m=new WagonModel3D();n==='bed'?m.bed(false,false):n==='hoops'?m.hoops(false):m.cover();this.put(m,x,z,k,yaw,-1*k)}const w=new WagonModel3D();w.wheels();for(const a of [-7,7])this.put(w,x+Math.cos(yaw)*a*k,z-Math.sin(yaw)*a*k,k,yaw,CARAVAN_ART.wheel[1]*k)}
  // deep in the wood: a felled stump, split logs stacked, the light through the trunks
  woodcutter(){
    const H=(n,...a)=>this.item(CountryModel3D,n,...a);
    H('stump',3.1,4.2,.95,.3,0,1);H('logs',10.6,-.5,.66,-.25,0,0);H('woodpile',14.5,-5.6,.8,-.1,0,1);this.axe(3,3.4,4.3);
    for(let i=0;i<16;i++){const a=hs(i,1,971)*6.3,r=2.4+2*hs(i,2,971);this.stone(3.1+r*Math.cos(a),0,4.2+r*.8*Math.sin(a),.7,.14,.28,a*2,8,0xfff0d8)}
    for(const [sp,x,z,h,v] of [['oak',-11.5,-3,34,1],['pine',-18,-13,40,0],['fir',17,-12,36,1],['pine',7.5,-19,42,2],['fir',-4.5,-21,40,0],['pine',-27,-28,44,1],['fir',24,-26,42,0],['pine',1,-37,46,1],['fir',-14,-36,42,2],['pine',15,-42,46,0],['fir',34,-44,44,1],['pine',-38,-46,48,2],['fir',5,-56,46,0],['pine',-22,-58,48,0],['fir',26,-60,48,2]])this.tree(sp,x,z,h,v);
    for(const [x,z,k] of [[-9.6,4.6,1.1],[-12.8,2,1.3],[15.6,3.2,1.1],[7.6,-7,1.2]])this.put(new PlantModel3D('fern'),x,z,k*.44,x);
    this.rock(-14.2,5.4,0,3.4,2,'grass');this.rock(8.4,7,0,1.6,.9,'grass');
    this.shafts=[[-9,-9,6,.5],[-1,-13,5,.42],[6,-15,7,.36]];
    this.tufts(1100,13,-20,['#6f8c38','#587630','#87984a'],1,5);this.tufts(80,12,-6,['#587630'],.9,6,['#f4f0e0'])
  }
  // an axe struck in a block at (x, y, z)
  axe(x,y,z){const [dark,oak,gold]=this.wood;this.beam([x+.1,y+.35,z],[x+4.1,y+2.7,z+.3],.36,gold);this.beam([x+3.6,y+2.4,z+.27],[x+4.3,y+2.82,z+.31],.46,dark);const a=[[x-.55,y+1.25,z-.2],[x+.6,y+.75,z-.2],[x+.15,y-.65,z],[x-1.15,y-.1,z]],b=a.map(([u,v,w],i)=>[u,v,i<2?w+.4:w+.04]);this.face(0x8b95a4,a);this.face(0xa9b4c2,b);this.belt(a,b,[0x5a626e,0x7a8492,0xe6edf4,0x6a7280])}
  // the moor in the rain: heather, rocks and a ruined arch behind him
  exile(){
    this.put(this.ruin(),-13,-15,1,.12);
    for(const [x,z,w,h] of [[-10.6,4.6,5,2.7],[-5.2,.4,3,1.8],[9.8,3,3.4,1.7],[15,-5,4.4,2.6],[-1.8,-9,2.6,1.3],[6.6,7.4,2,1]])this.rock(x,z,this.land(x,z),w,h,'grass');
    this.tufts(1000,13,-24,['#6f7d42','#5c6a38','#868656'],1,7);this.tufts(420,13,-22,['#5c6a38'],1.1,8,['#9a5aa8','#b276bc','#80488e']);this.tree('dead',24,-36,15,1)
  }
  ruin(){const m=new PastSet(this.S,this.race),w=(a,b,t,s)=>m.wall(a,0,b,0,2.4,t,{seed:s,course:1.3,len:2.4,moss:.6});w(-7.2,-3.4,()=>8.2,11);w(3.4,7.4,u=>u<.6?8.2:5.4,12);w(-15,-7.4,u=>2.4+4*u,13);w(7.6,16,u=>5-3.6*u,14);m.arch(0,8,0,3.3,2.4,0,1,11,1.8);m.wall(-5.5,0,5,0,2.2,()=>0);for(let i=0;i<6;i++)m.stone(-6+i*2.3,11.5+(i%3)*.15,0,2.1,1.2,2.2,0,i%2?9:0);return m}
  // market day: a laden cart, cloth and crates, tents and stalls behind
  merchant(){
    const M=(n,...a)=>this.item(MarketModel3D,n,...a),[dark,oak,gold]=this.wood;
    M('cart',-7.4,1.4,1.12,.14,0,1);M('crate',-.9,-1.2,.78,.3,0,1);M('crate',-1,-1.2,.6,.8,3.2,0);M('barrel',-13.8,3.2,.8,0,0,0);M('sack',-11.9,5.6,.72,.4,0,0);M('sack',-.6,2.6,.66,1.2,0,1);
    this.item(TradeModel3D,'bale',-9.3,1.4,.72,.5,6.4,0);this.item(TradeModel3D,'chest',-3.1,4.6,.55,-.3,0,0);
    for(const [x,y,c] of [[-6.2,6.5,0xb43834],[-5.7,7.7,0xd89a3a],[-6.5,8.8,0x326693]])for(let i=0;i<2;i++)this.roll(x+i*.2,y,1.1+i*1.15,3.1,.62,c);
    M('stall',16.5,-15,1.05,-.35,0,0);M('stall',4.6,-24,1.05,.1,0,1);M('stall',28,-27,1.05,-.5,0,3);this.tent(-2.5,-33,9,0xb43834);this.tent(20,-42,10,0x326693);
    for(const [x,z] of [[9,-12],[12.6,-20],[21,-21]])M('barrel',x,z,.8,0,0,1);
    this.house('townhouse',-20,-40,19,.4,3,3);this.house('tavern',36,-50,22,-.5,1,6);this.house('townhouse',7,-60,20,0,4,8);
    this.tree('oak',-19,-13,26,2);this.tree('oak',30,-44,24,1);this.tree('apple',-12,-52,18,0);
    this.tufts(800,13,-18,['#86a044','#6f8c38','#a4b45c'],.8,9);this.tufts(80,12,-5,['#6f8c38'],.9,10,['#ffffff','#f2c94c','#e07a8a'])
  }
  // a roll of cloth along x, its end a spiral's
  roll(x,y,z,l,r,c){const k=this.tint.setHex(c).multiplyScalar(.6).getHex(),ring=u=>Array.from({length:9},(_,i)=>[u,y+r*Math.cos(i*.698),z+r*Math.sin(i*.698)]),a=ring(x-l/2),b=ring(x+l/2);this.belt(a,b,[c,c,k]);this.face(0xf0dcae,a.slice().reverse());this.face(0xf0dcae,b);for(const u of [-.28,.28])this.belt(ring(x+u*l).map(([p,q,s])=>[p-.1,y+(q-y)*1.05,z+(s-z)*1.05]),ring(x+u*l).map(([p,q,s])=>[p+.1,y+(q-y)*1.05,z+(s-z)*1.05]),[0xe8d09a])}
  // a striped round tent
  tent(x,z,r,c){const n=12,w=0xf4ead2,g=(k,y)=>Array.from({length:n},(_,i)=>[x+k*Math.cos(-i*2*Math.PI/n),y,z+k*Math.sin(-i*2*Math.PI/n)]),y=this.land(x,z),a=g(r*.82,y),b=g(r,y+7),d=g(r*.42,y+11.4),e=g(.1,y+14.6);this.belt(a,b,[c,w]);this.belt(b,d,[w,c]);this.belt(d,e,[w,c]);this.beam([x,y+14,z],[x,y+17,z],.3,this.wood[1]);this.banner(x,y+17,z,3,1.5,0,[c,c,w],true,3)}
  // the old stones by moonlight, something violet awake between them
  hedge(){
    for(const [x,z,r,h,l,s] of [[9.4,-4,2.3,12.5,-.04,2],[4.2,-11,1.9,9.6,.05,3],[15.6,-10,2.2,10.5,.03,4],[-8.8,-7,2,10,.06,5],[-15.5,-13,2.1,9,-.05,6],[-1.6,-17,1.7,8.4,.02,7],[8.8,-19,1.8,8.8,-.03,8]])this.menhir(x,z,r,h,l,s);
    this.stone(6.4,-.1,-6.4,5.4,1.1,2.9,.2,10,0xffffff);
    for(let i=0;i<26;i++){const u=i/25,a=u*9;this.glow.push([6.2+(1.5-u)*1.5*Math.sin(a),1.2+u*9.5,-6.4+1.2*Math.cos(a),.75*(1.2-u*.6),i%3?'#a65cff':'#e2b8ff',.55*(1-u*.7)])}this.glow.push([6.2,2.4,-6,6,'#8a44e0',.55]);
    for(const [x,z,w,h] of [[-11.5,4.6,3.4,1.8],[13.4,4,4,2.2],[-6,7.6,1.6,.9]])this.rock(x,z,0,w,h,'swamp');
    this.tufts(1000,13,-22,['#4f6444','#42553a','#64745a'],1,11);this.tufts(260,12,-12,['#42553a'],1,12,['#8a62c0','#a884d8','#e6e0f4'])
  }
  // on a doorstep, a sack and a crust: the village goes about its day
  nobody(){
    const [dark,oak,gold]=this.wood;
    this.wall(-19,-3,-11.4,-3,2.2,()=>13,{seed:15});this.wall(-7,-3,-1.4,-3,2.2,()=>13,{seed:16});this.stone(-9.2,7.9,-2.9,5.6,1.5,2.5,0,0,0xe8e6e4);this.wall(-12.2,-3.1,-6.2,-3.1,2.2,()=>0);for(let j=0;j<4;j++)for(let i=0;i<3;i++)this.stone(-11.2+i*2+(j%2)*.5,9.4+j*1.15,-3,1.95,1.1,2.2,0,0,0xdcd8d4);
    this.box(-9.2,0,-5.6,5,8.2,.3,0x5a2c14);this.lit(-9.2,0,-5.3,4.2,7.6,.1,0xc8742a);this.box(-7.3,0,-2.5,.5,7.9,1.3,oak);this.box(-11.3,0,-2.5,.5,7.9,1.3,oak);this.box(-9.2,7.6,-2.5,4.6,.5,1.3,oak);
    for(let i=0;i<4;i++)this.stone(-12.5,0,-.9+i*1.02,.35,7.5,.96,0,5+i%2,0xffe0c0);this.glow.push([-9.2,4.2,-3.2,4.6,'#ff9c3c',.42]);
    this.stone(-6.2,0,1.2,12.6,.85,5.4,0,0,0xdedad6);this.stone(-2.6,0,2.5,5,1.7,3.2,.05,9,0xe6e2de);
    this.item(MarketModel3D,'sack',-7.4,3,.8,.6,.85,0);for(const x of [-11,-7.5,-4,-.5])this.clear.push([x,1.8,3.3]);this.clear.push([-2,4.5,3]);this.box(-10.2,0,-3.4,16.6,12.9,1.2,0x6e6a68);this.box(-9.2,.1,-2.79,4.3,7.5,.05,0x2a1408);this.lathe(-4,1.7,3.7,[[0,.5],[.32,.72],[.7,.3]],[0xc98a45,0xe0a860,0xb47434],7);
    this.fence(7,-7,20,-9,3.6,2.4);this.house('cottage',14,-32,18,-.3,1,6);this.house('cottage',30,-44,18,-.5,2,9);this.house('cottage',2,-54,18,.3,3,4);this.item(CountryModel3D,'haystack',22,-20,.9,.3,0,1);
    this.tree('oak',25,-28,23,0);this.tree('oak',-1,-34,22,1);this.tree('apple',38,-52,18,1);
    this.tufts(800,13,-18,['#748c42','#627a38','#8c9c58'],.9,13);this.tufts(90,12,2,['#627a38'],1.1,14,['#ffffff','#f4e07a'],[-9,7])
  }
  // out of the master's house at night: his lit window, the street down to the lamps
  apprentice(){
    const [dark,oak,gold]=this.wood,w=0xcfd0dc;
    this.wall(-19,0,-11.2,0,2.4,()=>14,{seed:17,moss:.2});this.wall(-5.2,0,-3.6,0,2.4,()=>14,{seed:18,moss:.2});this.wall(-11.2,0,-5.2,0,2.4,()=>3.5,{seed:19,moss:0});for(let j=0;j<4;j++)for(let i=0;i<4;i++)this.stone(-11+i*1.9+(j%2)*.4,9.6+j*1.15,0,1.85,1.1,2.4,0,0,0xdcdce4);
    this.lit(-8.2,3.9,-.7,6,5.8,.1,0xb06a24);for(const x of [-11.1,-8.2,-5.3])this.box(x,3.4,.6,.36,6.4,.5,dark);for(const y of [3.4,6.5,9.3])this.box(-8.2,y,.6,6.1,.36,.5,dark);this.box(-8.2,3,1.3,7.2,.5,2.2,oak);
    for(let i=0;i<7;i++)this.box(-10.6+i*.44,3.8,-.1,.38,1.9+.6*hs(i,1,981),.6,[0x8a2e2a,0x2f5a86,0x3c6a42,0xb08a3a][i%4]);
    this.lathe(-6.7,3.5,1.5,[[0,.55],[.15,.6]],[0xb08a3a],7);this.lathe(-6.7,3.6,1.5,[[0,.24],[1.2,.22]],[0xf4ead2],6);this.lit(-6.7,4.85,1.5,.2,.55,.2,0xffdc8a);this.glow.push([-6.7,5.2,1.9,1.5,'#ffc060',.8],[-8.2,6.4,1,5.4,'#ff9c3c',.38]);
    this.house('townhouse',17,-10,21,-.35,2,4);this.house('townhouse',-9,-27,20,.35,3,8);this.house('tavern',22,-34,23,-.4,1,5);this.house('townhouse',5,-48,21,.05,5,11);this.house('townhouse',-22,-46,20,.3,1,3);
    this.pole(10.4,-9,8.6,.26,0x4a4650);this.beam([10.4,8.5,-9],[9,8.9,-9],.2,this.iron);this.lantern(10.4,8.4,-9,1);this.glow.push([10.4,9.2,-8.6,4.4,'#ffb14e',.8]);
    this.item(MarketModel3D,'barrel',-13.6,4,.8,0,0,2);this.item(MarketModel3D,'crate',12.6,-2.5,.8,.4,0,2);this.item(MarketModel3D,'barrel',15.4,-1.6,.8,0,0,2);this.item(MarketModel3D,'sack',-3.1,2.4,.7,.3,0,1);
    this.spark=true
  }
}

/* one past's picture: what Busts stands and draws for the shot 'scene' (busts.js Bust). mesh: all of it; cam: its own camera; ready(r): the
   sun's shadow drawn once; L: {past, who: your hero's look} */
class PastScene{
  constructor(L){
    const T=THREE,K=PAST3D,S=this.S=K.scenes[L.past]||K.scenes.soldier,set=this.set=new PastSet(S,L.who.race);this.mats=[];this.geos=[];this.maps=[];this.rt=null;
    const C=v=>new T.Color(v),[az,el,sun,k]=S.sun,a=az*Math.PI/180,e=el*Math.PI/180,dir=this.sun=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)),lamps=[0,1,2].map(i=>S.lamps[i]||[0,-99,0,'#000',0,1]);
    this.u={sun:{value:dir},sunC:{value:C(sun).multiplyScalar(k)},up:{value:C(S.air[0])},low:{value:C(S.air[1])},fill:{value:S.air[2]},fogC:{value:C(S.sky[2]).lerp(C(S.sky[1]),.35)},fog:{value:new T.Vector2(...S.fog)},
      lampP:{value:lamps.map(l=>new T.Vector4(l[0],l[1],l[2],l[5]))},lampC:{value:lamps.map(l=>C(l[3]).multiplyScalar(l[4]))},eye:{value:new T.Vector3(...S.eye)},shM:{value:new T.Matrix4()},shT:{value:null},shK:{value:K.shade[2]}};
    const g=this.mesh=new T.Group(),cam=this.cam=new T.PerspectiveCamera(S.fov,720/267,1,900);cam.position.set(...S.eye);cam.lookAt(...S.at);cam.updateMatrixWorld(true);
    this.cook=this.steps(L,g,set)
  }
  // (made a step at a time, in the captures' time: until; whether there is more to do)
  busy(until){while(this.cook){if(this.cook.next().done)this.cook=null;else if(performance.now()>=until)return true}return false}
  *steps(L,g,set){
    const T=THREE,K=PAST3D,S=this.S;set[L.past in K.scenes?L.past:'soldier']();yield;set.ground();yield;
    const V=View3D.prototype,tex=c=>{const t=V.tex(c);this.maps.push(t);return t},put=(geo,mat,own=true)=>{const m=new T.Mesh(geo,mat);m.frustumCulled=false;if(own)this.geos.push(geo);g.add(m);return m};
    put(set.geometry(),this.stuff(tex(PropArt3D.sheet())));yield;
    // (the trees: the forest's own shapes)
    const leaf=this.stuff(tex(TreeArt3D.sheet()));
    for(const t of set.trees){const geo=Stills.wood({sp:t.sp,v:t.v,snow:false}),b=geo.boundingBox||(geo.computeBoundingBox(),geo.boundingBox),q=STILL_BAKE.trees,H=t.h/b.max.y,W=H*(q.slim[t.sp]||q.wide),m=put(geo,leaf,false);m.scale.set(W,H,W);m.rotation.y=t.v*q.turns+t.x;m.position.set(t.x,set.land(t.x,t.z)+t.up,t.z);yield}
    for(const h of set.houses){
      const spec={culture:K.house[L.who.race]||'vale',people:L.who.race,seed:h.seed,yaw:0,env:'highland',rank:2,vary:h.vary,type:h.type},m=yield* PX.buildingModelSteps(spec),M=yield* modelMeshSteps({tex,veiled:q=>q,dress:true},m,-h.n/2,-h.n/2,h.n,undefined,Fort3D,tallOf);if(!M)continue;
      const o=new T.Group(),q=M.material;M.material=this.stuff(q.map,q.emissiveMap,false);q.dispose();this.geos.push(M.geometry);M.frustumCulled=false;o.add(M);o.position.set(h.x,set.land(h.x,h.z)-.1,h.z);o.rotation.y=h.yaw;g.add(o);yield
    }
    // (your hero in it)
    const [hx,hz,turn,pose,at,up=0]=S.hero,man=new StillModel(),r=StillModel.man(L.who,true);r.act(pose,at);if(pose==='sit'){r.head.rotation.x-=.34;r.head.rotation.y-=turn*.6}else r.head.rotation.y-=turn*BUSTS.look;r.hip.updateMatrixWorld(true);
    // (its weapon's top: an apprentice's wand alight)
    const q=man.add(r,StillModel.turned(turn)),W=r.bones.indexOf(r.grip);let t=-9e9;for(let i=0;i<q.n;i++)if(q.J[i*4]===W&&q.pos[i*3+1]>t){t=q.pos[i*3+1];man.head=[q.pos[i*3],t-.8,q.pos[i*3+2]]}
    man.done();man.mesh.material=this.stuff(this.white(),null,true);man.mesh.scale.setScalar(K.man);man.mesh.position.set(hx,up,hz);this.geos.push(man.geo);g.add(man.mesh);
    if(set.spark){const B=man.head,p=new T.Vector3(...B).multiplyScalar(K.man);set.glow.push([hx+p.x,up+p.y,hz+p.z+.4,2,'#8fb8ff',.8])}
    this.sky(g);this.lights(g,set);g.updateMatrixWorld(true)
  }
  white(){const c=mkc(1,1,g=>{g.fillStyle='#fff';g.fillRect(0,0,1,1)}),t=View3D.prototype.tex(c);this.maps.push(t);return t}
  // (the one stuff of it all: a sheet's colour in the sun, the sky's light, the lamps' and the air between)
  stuff(map,glow=null,tinted=true){
    const m=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:{...this.u,map:{value:map},glow:{value:glow},has:{value:new THREE.Vector2(tinted?1:0,glow?1:0)}},vertexShader:PAST_GLSL.vert,fragmentShader:PAST_GLSL.frag});this.mats.push(m);return m}
  // (the sky: a sheet behind everything)
  sky(g){
    const T=THREE,S=this.S,m=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{inv:{value:new T.Matrix4()},eye:this.u.eye,top:{value:new T.Color(S.sky[0])},mid:{value:new T.Color(S.sky[1])},low:{value:new T.Color(S.sky[2])},cloud:{value:new T.Color(S.cloud[0])},much:{value:S.cloud[1]},
      stars:{value:S.stars?1:0},sun:this.u.sun,sunC:{value:new T.Color(S.sun[2])},disc:{value:S.sun[4]}},vertexShader:PAST_GLSL.skyV,fragmentShader:PAST_GLSL.skyF});
    m.uniforms.inv.value.multiplyMatrices(this.cam.matrixWorld,this.cam.projectionMatrixInverse);const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=-9;this.mats.push(m);this.geos.push(q.geometry);g.add(q);this.behind=q
  }
  // (what shines over it: lamps' halos, the light through the trees, the rain)
  lights(g,set){
    const T=THREE,S=this.S,P=[],C=[],U=[],I=[],c=new T.Color(),R=new T.Vector3().setFromMatrixColumn(this.cam.matrixWorld,0),Y=new T.Vector3().setFromMatrixColumn(this.cam.matrixWorld,1),
      quad=(A,col,k,uv)=>{const i=P.length/3;c.set(col).multiplyScalar(k);for(let j=0;j<4;j++){P.push(...A[j]);C.push(c.r,c.g,c.b);U.push(...uv[j])}I.push(i,i+1,i+2,i,i+2,i+3)},round=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const [x,y,z,r,col,k] of set.glow)quad(round.map(([u,v])=>[x+(R.x*u+Y.x*v)*r,y+(R.y*u+Y.y*v)*r,z+(R.z*u+Y.z*v)*r]),col,k,round);
    // (a shaft: bright along its middle, fading at its foot)
    for(const [x,z,w,k] of set.shafts||[]){const d=this.sun,h=26,a=d.x/d.y*h;quad([[x-w/2,0,z],[x+w/2,0,z],[x+w/2+a,h,z],[x-w/2+a,h,z]],S.sun[2],k,[[-1,0],[1,0],[1,.25],[-1,.25]])}
    for(let i=0;i<(S.rain||0);i++){const z=18-hs(i,1,991)*46,t=Math.tan(S.fov*Math.PI/360)*(S.eye[2]-z)*2.8,x=S.eye[0]+(hs(i,2,991)*2-1)*t,y=hs(i,3,991)*(S.eye[2]-z)*.55,l=1.3+hs(i,4,991),w=.011+.0006*(S.eye[2]-z);quad([[x-w,y,z],[x+w,y,z],[x+w+l*.24,y+l,z],[x-w+l*.24,y+l,z]],'#c8d8ee',.2,[[0,0],[0,0],[0,0],[0,0]])}
    if(!I.length)return;
    const b=new T.BufferGeometry(),f=(n,a,k)=>b.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',P,3);f('color',C,3);f('uv',U,2);b.setIndex(I);
    const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:PAST_GLSL.glowV,fragmentShader:PAST_GLSL.glowF}),q=new T.Mesh(b,m);q.frustumCulled=false;q.renderOrder=9;this.mats.push(m);this.geos.push(b);g.add(q);this.over=q
  }
  /* the sun's shadow: all of it as the sun sees it, its depth kept (once, before its first pass) */
  ready(r){
    if(this.rt)return;const T=THREE,[n,w]=PAST3D.shade,rt=this.rt=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n)}),c=new T.OrthographicCamera(-w,w,w,-w,1,260),was=r.getRenderTarget(),s=new T.Scene();
    c.position.copy(this.sun).multiplyScalar(130).add(new T.Vector3(0,4,-20));c.lookAt(0,4,-20);c.updateMatrixWorld(true);
    const M=this.shadeMat=new T.ShaderMaterial({side:T.DoubleSide,colorWrite:false,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
    s.overrideMaterial=M;this.behind.visible=false;if(this.over)this.over.visible=false;const home=this.mesh.parent;s.add(this.mesh);
    try{r.setRenderTarget(rt);r.clear();r.render(s,c)}finally{this.behind.visible=true;if(this.over)this.over.visible=true;if(home)home.add(this.mesh);r.setRenderTarget(was)}
    this.u.shM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);this.u.shT.value=rt.depthTexture
  }
  // (its camera on it, a part of a px aside each pass, for its edges)
  aim(cam,n){const q=[[.125,.375],[.625,.125],[.875,.625],[.375,.875]][n%4];cam.setViewOffset(720,267,q[0]-.5,q[1]-.5,720,267);cam.updateMatrixWorld(true)}
  free(){for(const g of this.geos)g.dispose();for(const m of this.mats)m.dispose();for(const t of this.maps)t?.dispose();this.shadeMat?.dispose();if(this.rt){this.rt.depthTexture.dispose();this.rt.dispose()}}
  // ---- who stands in it
  // (your hero as he will be: of race, the face drafted for him (ui/faces.js) or one of his people's, the past's weapon in hand, the rest as the
  //  map dresses him; kept, for Busts knows a look by its object)
  static looks=new Map();
  // (its picture taken now: scripts/bake-pasts.cjs and the suites; New Game shows the ones baked, ui/ui.js originArt)
  static pic(past,race){return Busts.pic(()=>PastScene.of(past,race),()=>'',false,'scene')}
  static of(past,race){
    const b=BGS[past],was=[P.race,P.gear,Faces.R],D=Faces.draft;let who;
    try{P.race=race;P.gear={weapon:b.weapon?gearId(b.weapon,0):null,...b.gear};if(Faces.ok()){let f=D?.race===race?D.rec:null;if(!f){f=Faces.random(Rng.seedOf('face:past:'+race),race,'m',true);if(race!=='dwarf')f={...f,config:{...f.config,beard:'none'}}}Faces.R={player:f}}who=lookOf('hero',0,true,0)}
    finally{[P.race,P.gear,Faces.R]=was}
    const k=past+'|'+rigKey(who);let L=this.looks.get(k);if(!L)this.looks.set(k,L={past,who});return L
  }
}
const PAST_GLSL={
  vert:'varying vec3 vC,vN,vP;varying vec2 vU;uniform vec2 has;void main(){vU=uv;vC=mix(vec3(1.),color,has.x);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
  frag:'uniform sampler2D map,glow,shT;uniform vec2 has,fog;uniform vec3 sun,sunC,up,low,fogC,eye;uniform float fill,shK;uniform vec4 lampP[3];uniform vec3 lampC[3];uniform mat4 shM;varying vec3 vC,vN,vP;varying vec2 vU;'+
    'float shade(vec3 n){vec4 q=shM*vec4(vP+n*.12,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float k=0.;for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))-.5)*.0011;k+=texture2D(shT,s.xy+o).r<s.z-.0012?0.:1.;}return k*.25;}'+
    'void main(){vec4 t=texture2D(map,vU);if(t.a<.5)discard;vec3 a=t.rgb*vC,n=normalize(vN),v=normalize(eye-vP);if(!gl_FrontFacing)n=-n;float l=max(0.,dot(n,sun));if(l>0.)l*=1.-shK*(1.-shade(n));'+
    'vec3 c=a*(sunC*l+mix(low,up,n.y*.5+.5)*.8+fill*max(0.,dot(n,v)));for(int i=0;i<3;i++){vec3 d=lampP[i].xyz-vP;float r=length(d);c+=a*lampC[i]*max(0.,dot(n,d/r)*.75+.25)/(1.+r*r/lampP[i].w);}'+
    'if(has.y>.5)c+=texture2D(glow,vU).rgb*.9;float f=1.-exp(-max(0.,length(eye-vP)-fog.x)*fog.y);c=mix(c,fogC,f);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}',
  skyV:'varying vec2 vS;void main(){vS=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  skyF:'uniform mat4 inv;uniform vec3 eye,top,mid,low,cloud,sun,sunC;uniform float much,stars,disc;varying vec2 vS;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}'+
    'void main(){vec4 q=inv*vec4(vS,1.,1.);vec3 d=normalize(q.xyz/q.w-eye);float e=max(0.,d.y)/.2;vec3 c=mix(low,mid,smoothstep(0.,.45,e));c=mix(c,top,smoothstep(.35,1.05,e));vec2 p=vec2(d.x/-d.z*7.,d.y*26.);'+
    'if(stars>0.){vec2 s=vec2(d.x/-d.z,d.y)*90.;float k=h(floor(s));if(k>.985)c+=vec3(.8)*smoothstep(.4,.1,length(fract(s)-.5))*smoothstep(.1,.6,e);}'+
    'float a=dot(d,sun);if(disc>0.){float r=acos(clamp(a,-1.,1.));c+=sunC*.5*exp(-r*9.);c=mix(c,mix(sunC,vec3(1.),.6),smoothstep(disc,disc*.9,r));}'+
    'float f=n(p)*.5+n(p*2.1+7.)*.28+n(p*4.3+3.)*.15+n(p*8.7)*.07;f=smoothstep(1.-much*.95,1.-much*.95+.24,f+.12);f=floor(f*4.+.5)/4.;c=mix(c,cloud,f*.62*smoothstep(0.,.25,e));gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}',
  glowV:'varying vec3 vC;varying vec2 vU;void main(){vC=color;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  glowF:'varying vec3 vC;varying vec2 vU;void main(){float k=max(0.,1.-length(vU));gl_FragColor=vec4(pow(vC,vec3(1./2.2))*k*k,1.);}'
};
