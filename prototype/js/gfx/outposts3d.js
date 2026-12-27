'use strict';

// The tower origin is the centre of its walkable footprint. +Z faces the sentry path.
// Each culture dresses the same yard in its own timber, stone and roof colours (OUTPOST_ART.dress).
class OutpostModel3D extends TimberModel3D{
  static lookOf(s){
    const c=s.realm&&s.realm!=='player'&&FAC_CULTURE[s.realm];
    return c&&OUTPOST_ART.dress[c]?c:''
  }
  constructor(look){
    super(0);
    const D=OUTPOST_ART.dress;
    this.dress={...D.plain,...D[look]};
    this.wood=this.dress.wood
  }
  standard(){
    const [dark,oak]=this.wood,gold=0xe4ac4f,S=this.dress;
    this.box(0,-.48,0,9.8,1.4,5.9,0x726d6b);
    for(let i=-1;i<=1;i++)this.box(i*3.19,.92,0,3.11,.59,5.66,S.stone[i+1]);
    this.box(0,1.51,0,6.9,.95,4.58,0x928a80);
    this.box(0,2.46,0,7.12,.43,4.8,S.cap);
    this.box(0,2.89,0,3.12,1.6,3.12,0x7c7571);
    this.box(0,4.49,0,3.49,.58,3.49,0xc8bca5);
    this.lathe(0,5,0,[[0,.69],[11.8,.43]],[oak,dark,0xbb8047,oak],8);
    for(const h of [5,6,15.7])this.lathe(0,h,0,[[0,.76],[.43,.76]],[this.iron,0x6a5951],8);
    this.lathe(0,16.6,0,[[0,.4],[1,.98],[2.8,.08]],[gold,0xffda78,0xb67a36],6);
    this.box(0,15.55,.6,13.48,.59,.65,0xa16c34);
    for(const i of [-1,1]){
      this.box(i*6.69,15.26,.6,.79,1.17,1.02,gold);
      this.beam([0,12.31,.28],[i*4.7,15.6,.59],.4,oak);
      this.box(i*4.15,14.52,.67,.56,1.82,.88,0xdab977)
    }
  }
  // A folded swallowtail with a clear centre for the realm's five-pixel device.
  cloth(rag){
    const fold=(x,y)=>[x,y,1.21+(Math.abs(x)>3.3?.74:0)+(15-y)*.085];
    for(const i of [-1,1]){
      for(const [a,b,col] of [[0,3.3,0xffffff],[3.3,4.66,0xb8b4b0],[4.66,5.11,0xe4ddd0]]){
        const low=x=>rag?10.1+Math.cos(x*3+i):7.72-x*.59;
        const A=fold(i*a,15),B=fold(i*b,15),C=fold(i*b,low(b)),D=fold(i*a,low(a));
        this.face(col,i>0?[A,D,C,B]:[A,B,C,D])
      }
    }
  }
  device(name){
    const art=BANNER_DEV[name],off=devFit(art,5,5);
    for(let j=0;j<art.length;j++)for(let i=0;i<art[j].length;i++){
      if(art[j][i]==='.')continue;
      const x=(i+off[0]-2)*1.07,y=11.25+(2-j-off[1])*1.07;
      const point=(dx,dy)=>[x+dx,y+dy,1.21+(15-y-dy)*.085];
      for(const side of [-1,1]){
        const pts=[point(-.54,-.54),point(.54,-.54),point(.54,.54),point(-.54,.54)];
        for(const p of pts)p[2]+=side*.045;
        this.face(art[j][i]==='x'?0xb8ada3:0xffffff,side<0?pts.reverse():pts)
      }
    }
  }
  timber(h,broken){
    const [dark,oak,gold,cut]=this.wood;
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=i*6.79,z=j*3.76,top=broken?3.2+hs(i,j,6)*3.7:h;
      this.box(x,-.42,z,2.35,1.89,2.15,0x898583);
      this.box(x,1.47,z,1.54,top-1.47,1.54,oak);
      this.box(x,1.54,z,1.69,.53,1.68,this.iron);
      if(broken){
        this.box(x,top,z,1.52,.28,1.52,cut);
        this.beam([x,top,z],[x+.38*i,top+1.58,z-.44],.59,oak);
        continue
      }
      this.beam([x,2,z],[x, h-1,-z],.88,i===j?gold:dark);
      this.beam([x,3,z],[i*3.05,h-1,z],.97,gold)
    }
    if(broken){
      for(let i=0;i<7;i++){
        const x=hs(i,2,9)*7-3.5;
        this.beam([x-3,.36+i*.17,i%2?3.52:-3],[x+3,.43,hs(i,2,8)*7-3],.84,i%2?dark:oak)
      }
      return
    }
    for(const i of [-1,1]){
      this.beam([i*6.74,1.74,-3.8],[-i*6.74,h-1,-3.8],.92,oak);
      this.box(0,h-1.69,i*4.39,17.42,1.08,1.21,dark);
      this.box(i*7.36,h-1.5,0,1.14,.93,11.06,oak)
    }
    this.box(0,h-.76,0,17.76,.47,11.48,dark);
    for(let i=-5;i<=5;i++)this.box(i*1.59,h-.29,0,1.51,.29,11.55,this.dress.plank[i%3?0:1])
  }
  // Mortar core with staggered, individually shaded courses on all four sides.
  // Courses stay one size whatever the height. The door is a man's height on a full tower.
  stone(h,broken){
    const S=this.dress,A=S.stone;
    const rows=broken?3:Math.max(5,Math.round((h-1.6)/1.58)),step=broken?1.58:(h-1.6)/rows;
    const door=Math.min(10,h*.6),k=door/5.69;
    this.box(0,-.45,0,16.58,1.41,10.44,0x736e6c);
    this.box(0,.96,0,15.56,broken?1.79:h-1.44,9.16,S.mortar);
    for(const side of [-1,1])for(const end of [false,true]){
      const w=end?9.36:16,z=end?7.88:4.71;
      const depth=broken?1.48:.37,mid=(z-(depth-.37)/2)*side;
      const brick=(x,y,l,r,c)=>this.box(end?mid:x,y,end?x:mid,end?depth:l,r,end?l:depth,c);
      for(let j=0;j<rows;j++){
        const n=end?3:5,offset=broken?0:(j%2)*.5;
        for(let i=0;i<n+(offset?1:0);i++){
          const a=Math.max(0,i-offset),b=Math.min(n,i+1-offset),x=((a+b)/2/n-.5)*w;
          if(broken&&j>=1+Math.floor(hs(i,side,end?33:32)*3))continue;
          if(!broken&&!end&&side>0&&Math.abs(x)<1.65&&j*step<door-.3)continue;
          brick(x,1+j*step,(b-a)*w/n-.095,step-.09,A[(i+2*j+(side+1))%5])
        }
      }
    }
    if(broken){
      for(let i=0;i<16;i++){
        const x=hs(i,8,4)*13-6.5,z=hs(i,8,5)*7-3.5;
        this.lathe(x,2.7,z,[[0,1.62],[.62+hs(i,8,7)*1.94,1.11]],A,5)
      }
      return
    }
    this.box(0,h-.61,0,16.94,.52,10.48,0x82796e);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)this.box(i*3.38,h-.09,j*3.48,3.28,.09,3.36,A[(i+2+2*(j+1))%5]);
    this.box(0,1,4.76,3.84,door,.46,0x30272a);
    for(let i=-2;i<=2;i++)this.box(i*.64,1.07,5.04,.57,door-.48,.21,i%2?0x795036:0x623e2b);
    for(const y of [.9,4.27])this.box(0,1+y*k,5.21,3.24,.41,.18,this.iron);
    for(const i of [-1,1]){
      this.box(i*2.05,.92,4.99,.75,door+.15,.79,0xbab2a5);
      for(const y of h>14?[h*.39,h*.7]:[h*.39]){
        this.box(i*5.1,y,4.95,.72,2.63,.16,0x2e282c);
        this.box(i*5.1,y-.31,5.03,1.58,.34,.49,S.cap);
        this.box(i*4.88,y+.46,-4.96,.65,2.46,.23,0x332e2b);
        this.box(i*8.12,y+.62,0,.22,2.59,.63,0x302e34)
      }
    }
    this.box(0,door+1.04,4.98,5.35,.81,.98,S.cap);
    this.box(0,0,5.46,4.97,.51,2.5,0x897f76);
    this.box(0,.51,5.3,4.41,.51,1.44,0xb6aa98)
  }
  rail(stone,short,gap){
    const r=short?4.42:8.19,L=gap?2.33:0,S=this.dress;
    for(const sign of [-1,1]){
      const x=sign*(L+r)/2;
      if(stone){
        this.box(x,0,0,r-L,1.17,1.26,S.stone[4]);
        const n=short||gap?1:2;
        for(let i=0;i<n;i++){
          const u=sign*(r-1.01-4.03*i);
          this.box(u,1.17,0,1.95,1.38,1.24,S.stone[2]);
          this.box(u,2.55,0,2.15,.37,1.46,S.cap)
        }
      }else{
        for(const y of [.5,2.2])this.box(x,y,0,r-L,.56,.48,this.wood[1]);
        for(const u of (gap||!short?[r-.29,L+.43]:[r-.29])){
          this.box(sign*u,0,0,.75,3.06,.75,this.wood[0]);
          this.box(sign*u,3.06,0,.79,.23,.79,this.wood[3])
        }
      }
    }
  }
  ladder(h){
    const [rail,rung]=this.dress.ladder;
    for(const i of [-1,1])this.beam([i*1.88,0,2.52],[i*1.73,h+1.49,-.38],.5,rail);
    for(let y=1;y<h+.35;y+=1.45)this.box(0,y,2.55-2.9*y/(h+1.49),3.78,.38,.44,rung)
  }
  // One sharpened stake; a culture may cap its point.
  stake(x,j){
    const S=this.dress,h=5.9+hs(j,2,21)*1.35;
    this.lathe(x,-.43,0,[[0,.76],[h,.76],[h+1.27,.08]],S.stake,5);
    if(S.tip)this.lathe(x,h-.5,0,[[0,.84],[.42,.84],[1.5,.07]],[S.tip],5)
  }
  fence(w){
    const n=Math.round(w/1.39);
    for(let j=0;j<n;j++)this.stake((j+.5-n/2)*w/n,j);
    for(const y of [1.6,4.7])this.box(0,y,.75,w,.65,.55,this.dress.rail)
  }
  // The yard's way in: two posts under a lintel and the builders' crest, a stretch of stake fence either side.
  gate(){
    const [dark,oak,gold]=this.wood,G=OUTPOST.foot.yard.gate,w=G.half*2;
    for(const i of [-1,1]){
      const x=i*G.half;
      this.box(x,-.4,0,1.9,1.2,1.9,0x898583);
      this.lathe(x,.8,0,[[0,.8],[11.6,.68]],[oak,dark,gold,oak],6);
      this.box(x,5.1,0,1.72,.42,1.72,this.iron);
      this.beam([x-i*.5,9.4,0],[x-i*2.7,12,0],.5,dark)
    }
    this.box(0,12.2,0,w+3.4,.95,1.2,dark);
    this.box(0,13.15,0,w+4.5,.38,1.62,oak);
    this.crest(w);
    const side=(a,b,k)=>{
      for(let x=a+.7,j=k;x<b-.3;x+=1.39,j++)this.stake(x,j);
      for(const y of [1.6,4.7])this.box((a+b)/2,y,-.75,b-a,.65,.55,this.dress.rail)
    };
    side(-G.half-G.west,-G.half-.9,3);
    side(G.half+.9,G.half+G.east,11)
  }
  crest(w){
    const S=this.dress,[low,shade,ridge]=S.roof,y=13.53;
    if(S.crest==='spire'){
      for(const i of [-1,1])this.lathe(i*w/2,y,0,[[0,1.25],[.3,1.25],[2.9,.08]],S.roof,6);
      this.lathe(0,y,0,[[0,.42],[.5,.42],[2,.06]],[0xe4ac4f,0xffda78,0xb67a36],5)
    }else if(S.crest==='horns'){
      for(const i of [-1,1]){
        this.beam([i*(w/2+1.2),y-.2,0],[i*(w/2+2.9),y+1.5,0],.66,S.tip);
        this.beam([i*(w/2+2.9),y+1.5,0],[i*(w/2+3.2),y+3.3,0],.4,S.tip)
      }
      this.box(0,y,.2,1.7,1.5,1.5,S.tip);
      this.box(0,y-.75,.5,1.1,.75,1,S.tip);
      for(const i of [-1,1])this.box(i*.42,y+.62,.96,.4,.44,.08,0x2a2024)
    }else{
      const x=w/2+2.5,r=1.45,top=y+1.3;
      for(const k of [-1,1]){
        const pts=[[-x,y,k*r],[x,y,k*r],[x,top,0],[-x,top,0]];
        this.face(k>0?low:shade,k>0?pts:pts.reverse())
      }
      for(const i of [-1,1]){
        const pts=[[i*x,y,-r],[i*x,y,r],[i*x,top,0]];
        this.face(shade,i>0?pts:pts.reverse())
      }
      this.box(0,top-.12,0,2*x+.5,.34,.5,ridge)
    }
  }
  // The watch's hut: a man's door, a window by it, eaves he walks under; its plan is OUTPOST.foot's.
  shelter(){
    const [dark,oak]=this.wood,S=this.dress,[low,shade,ridge]=S.roof,{w,d}=OUTPOST.foot.yard.shelter;
    const x=w/2-.5,z=d/2-.5,eave=11.2,top=15.4,pitch=(top-eave)/z;
    this.box(0,-.31,0,w,1.31,d,0x877b70);
    this.box(0,1,0,2*x-.4,eave-1,2*z-.4,S.wall[0]);
    for(const i of [-1,1]){
      for(const u of [-x,x])this.box(u,.91,i*z,.66,eave-.8,.66,dark);
      this.box(0,eave-.6,i*z,w+.3,.7,.62,oak);
      this.box(i*x,5.4,0,.5,.5,2*z,oak);
      this.face(S.wall[1],[[i*x,eave,i*z],[i*x,eave,-i*z],[i*x,top-.4,0]]);
      this.box(i*x,eave-.1,0,.6,top-eave-.5,.6,oak)
    }
    this.box(-2.1,.94,z,5.5,9.5,.4,dark);
    for(let i=0;i<4;i++)this.box(-3.72+i*1.08,1.02,z+.24,1.02,9,.21,i%2?oak:0x7d4c30);
    for(const y of [2.6,7.9])this.box(-2.5,y,z+.4,3.3,.42,.16,this.iron);
    this.box(-.75,5.2,z+.42,.4,.62,.26,0xe4ac4f);
    this.box(-2.1,-.1,z+.75,5,.6,1.1,0x9a8f84);
    this.box(3.4,5.2,z,2.7,3.1,.3,0x523933);
    this.box(3.4,5.2,z+.12,.3,3.1,.24,oak);
    this.box(3.4,4.85,z+.2,3.3,.4,.7,oak);
    this.box(3.4,8.25,z+.12,3.3,.4,.45,oak);
    const n=5,run=(z+1.1)/n;
    for(const side of [-1,1])for(let j=0;j<n;j++){
      const a=side*j*run,b=a+side*(run+.2),h=top-j*run*pitch,l=h-.95*run*pitch-.12,X=side*(x+1);
      this.face(j%2?low:shade,[[X,h,a],[-X,h,a],[-X,l,b],[X,l,b]])
    }
    for(const i of [-1,1])for(const side of [-1,1])this.beam([i*(x+.95),top-.2,0],[i*(x+.95),top-.2-(z+1.1)*pitch,side*(z+1.1)],.5,dark);
    this.box(0,top-.2,0,2*x+2.3,.45,.7,ridge)
  }
}

class Outposts3D extends PropInstances3D{
  constructor(V){
    super(V);this.tint=new THREE.Color();this.ladders=new Set();this.visible=new Set()
  }
  begin(bounds,battle){
    super.begin();this.bounds=bounds;this.battle=battle?.world?battle:null;this.ladders.clear();this.visible.clear()
  }
  build(key){
    const [part,arg,cut,look]=key.split(':'),m=new OutpostModel3D(look);
    if(part==='device')m.device(arg);
    else if(part==='cloth')m.cloth(arg==='rag');
    else if(part==='rail')m.rail(arg==='stone',cut.includes('end'),cut.includes('gap'));
    else if(part==='ladder'||part==='fence')m[part](+arg);
    else if(part==='timber'||part==='stone')m[part](+arg,!!cut);
    else m[part]();
    return {geo:m.geometry(),mat:this.solid}
  }
  // (f its flag, size times an outpost's own)
  flag(f,x,y,z,size=1){
    const c=this.tint.set(f.col),k=.74*size,h=.91*size;
    this.add('standard',x,y,z,k,0,h);
    this.add(f.dev?'cloth':'cloth:rag',x,y,z,k,0,h,c.r,c.g,c.b);
    if(f.dev&&BANNER_DEV[f.dev]){
      c.set(devInk(f.col).D[0]);
      this.add('device:'+f.dev,x,y,z,k,0,h,c.r,c.g,c.b)
    }
  }
  // (the lord's banner in a siege's court: battle/ringworks.js RingFightArt flag)
  court(w){
    const F=SIEGE_FIGHT.flag;
    if(!w.flag||!F.on)return;
    const own=w.flagRealm(),p=w.a.world(w.flag);
    const f=FACS[own]?{k:'banner',col:FACS[own].col,dev:facDev(own)}:{k:'rag',col:OUTPOST_ART.rag,dev:null};
    this.flag(f,p.x,up3(p.x,p.y),p.y,F.k*w.k/w.a.scale)
  }
  end(){
    super.end();
    for(const [key,g] of this.groups)if(g.n&&(key.startsWith('stone:')||key.startsWith('shelter')))stopsLight(g.mesh)
  }
  hit(s,x,z,cam){
    const ray=new THREE.Ray(new THREE.Vector3(x,up3(x,z),z),cam.getWorldDirection(new THREE.Vector3())).recast(-500);
    const box=new THREE.Box3(),test=(u,v,w,h,d)=>{
      const y=up3(u,v);
      box.min.set(u-w/2,y,v-d/2);box.max.set(u+w/2,y+h,v+d/2);
      return ray.intersectsBox(box)
    };
    const p=s.plinthBox(),f=s.towerBox(),Y=OUTPOST.foot.yard,G=Y.gate;
    if(test(s.x,p.y+p.h/2,10,17.7,5))return true;
    if(!f)return false;
    const X=f.x+f.w/2,Z=f.y+f.h/2;
    return test(X,Z,18,s.broken?6.5:OutpostTower.top(s,3)+3,12)||
      s.lv>=Y.shelter.lv&&test(X+Y.shelter.x,Z+Y.shelter.z,Y.shelter.w+2,16,Y.shelter.d+2)||
      Y.fence.runs.some(([a,b])=>test(X+(a+b)/2,Z+Y.fence.z,b-a,s.broken?4:8,1.6))||
      !s.broken&&test(X,Z+G.z,G.half*2+4,15,2)
  }
  place(s){
    const b=this.bounds;
    if(s.x<b.x-12||s.x>b.x+b.w+50||s.y<b.y-18||s.y>b.y+b.h+26)return;
    this.visible.add(s);
    const plinth=s.plinthBox(),foot=s.towerBox(),Y=OUTPOST.foot.yard,z0=plinth.y+plinth.h/2;
    this.flag(s.flag(),s.x,up3(s.x,z0),z0);
    if(!foot)return;
    const x=foot.x+foot.w/2,z=foot.y+foot.h/2,y=up3(x,z),stone=s.lv>=3;
    const w=this.battle?.terrain?.towers?.find(t=>t.s===s);
    const scale=this.battle?.world.scale||WORLD_BATTLE.scale;
    const h=(w?.z??Math.round(outpostCell(s)*OUTPOST.tower.top3[s.lv]*scale/WORLD_BATTLE.sprite))*WORLD_BATTLE.sprite/scale;
    const type=stone?'stone':'timber',tint=.89+hs(s.seed,1,3)*.15,look=OutpostModel3D.lookOf(s);
    // (a dressed part's key: its part, argument and cut, then its culture; plain keeps the short key)
    const dress=key=>{
      if(!look)return key;
      const p=key.split(':');
      while(p.length<3)p.push('');
      return p.concat(look).join(':')
    };
    this.add(dress(type+':'+h+(s.broken?':broken':'')),x,y,z,1,0,1,tint);
    for(const [a,b] of Y.fence.runs){
      const X=x+(a+b)/2,Z=z+Y.fence.z;
      this.add(dress('fence:'+(b-a)),X,up3(X,Z),Z,1,0,s.broken?.55:1,tint)
    }
    if(s.lv>=Y.shelter.lv)this.add(dress('shelter'),x+Y.shelter.x,up3(x+Y.shelter.x,z+Y.shelter.z),z+Y.shelter.z,1,0,1,tint);
    if(s.broken)return;
    this.add(dress('gate'),x,up3(x,z+Y.gate.z),z+Y.gate.z,1,0,1,tint);
    const climb=w?.ladder??(stone?-1:1),deck=y+h;
    for(let i=0;i<4;i++){
      const end=i%2===0,gap=i===climb,angle=(1-i)*Math.PI/2;
      const X=x+(end?(i===0?1:-1)*(stone?7.7:8.21):0);
      const Z=z+(end?0:(i===1?1:-1)*(stone?4.53:5.19));
      this.add(dress('rail:'+type+':'+(end?'end':'side')+(gap?'gap':'')),X,deck,Z,1,angle);
      if(gap){
        const out=stone?.84:.43;
        this.add(dress('ladder:'+h),X+Math.sin(angle)*out,y,Z+Math.cos(angle)*out,1,angle);
        if(w)this.ladders.add(w)
      }
    }
  }
}
