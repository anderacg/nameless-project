'use strict';

// Site details share the original model's texture sheet and anchor. Build in plan pixels, then project once for facesMesh.
class Site3D extends Portal3D{
  static faces(m,faces){
    const type=m.kind||m.type;
    if(m.yaw||!Site3D.types.has(type))return Fort3D.faces(m,faces);
    const site=new Site3D(m,faces);
    if(type==='cave'||type==='minehead'||type==='lairhole')site.excavation(type);
    else if(type==='ruins'||type==='shrine'||type==='crypt')site.stonework(type);
    else site.camp(type);
    // Pack long timbers together so short faces do not waste a row of the texture sheet.
    return faces.filter(f=>!site.removed.has(f.part)).concat(site.out).sort((a,b)=>(b.fh||0)-(a.fh||0))
  }
  static types=new Set(['cave','minehead','lairhole','ruins','shrine','crypt','camp','hideout','travelers','banditlook','banditpen','banditgate','banditcage','banditstash']);
  constructor(m,faces){
    super();this.seed=m.seed;this.snow=!!m.snow;this.removed=new Set();this.parts=new Map();
    for(const f of faces){
      if(!this.parts.has(f.part))this.parts.set(f.part,[]);
      this.parts.get(f.part).push(f)
    }
  }
  point(x,y,z){return [x,y*PX.MODEL_CAMERA.depth,z]}
  bounds(name,body=false){
    const list=this.parts.get(name);
    if(!list)return null;
    const b=Fort3D.bounds(list.filter(f=>!body||f.cls==='wall'&&!f.gable).flatMap(f=>f.P));
    b.y/=PX.MODEL_CAMERA.depth;b.d/=PX.MODEL_CAMERA.depth;
    return {...b,mat:list[0].mat,front:b.y+b.d/2,top:b.z+b.h}
  }
  // A strut between two points, with a square cross section.
  beam(a,b,w,mat='timber'){
    const dir=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
    const axis=Math.abs(dir.y)<.95?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1);
    const u=axis.cross(dir).normalize();
    const v=dir.clone().cross(u),end=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>
      new THREE.Vector3(...p).addScaledVector(u,s*w/2).addScaledVector(v,t*w/2).toArray());
    const A=end(a),B=end(b);
    this.face(A,mat);this.face(B,mat);
    for(let i=0;i<4;i++){const j=(i+1)%4;this.face([A[i],A[j],B[j],B[i]],mat)}
  }
  // Sloping, irregular rock strata. Keep the face behind the dark end of a tunnel.
  rock(x,y,z,w,d,h,mat,limit=Infinity){
    const n=w>14?8:6,key=this.seed+Math.round(17*x+31*y);
    const reach=Math.max(0,Math.min(d/2,(limit-y)/1.1));
    const layer=(s,t,dx)=>Array.from({length:n},(_,i)=>{
      const a=(i+.38)*2*Math.PI/n,r=s*(.87+hs(i,1,key)*.22);
      return [x+w*(dx+Math.cos(a)*r*.5),y+(Math.sin(a)>0?reach:d/2)*Math.sin(a)*r,
        z+h*t*(1+(hs(i,2,key)-.5)*.25)]
    });
    const lean=(hs(1,3,key)-.5)*.36,foot=layer(1,0,0),mid=layer(.89,.52,lean*.55),cap=layer(.53,.91,lean);
    const cover=this.snow?'snow':mat==='sandrock'||mat==='darkrock'?mat:'moss';
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      for(const [a,b] of [[foot,mid],[mid,cap]]){
        this.face([a[i],a[j],b[i]],mat);
        this.face([a[j],b[j],b[i]],mat)
      }
      this.face([cap[i],cap[j],[x+lean*w,y,z+h]],w>9&&hs(i,4,key)<.56?cover:mat)
    }
  }
  // The rock a dwarf citadel is built against (the owner, 2026-12-28: "Go" to the flaws left): the model has a rough
  // round tower there, a blunt pillar in the round.
  static crags(m,faces){
    const rocks=new Set(faces.filter(f=>f.round&&f.cls==='wall'&&Site3D.stone.has(f.mat)).map(f=>f.part));
    if(!rocks.size)return faces;
    const site=new Site3D(m,faces);
    for(const name of rocks)site.crag(site.bounds(name,true),site.bounds(name).h);
    return faces.filter(f=>!rocks.has(f.part)).concat(site.out)
  }
  static stone=new Set(['rock','sandrock','darkrock']);
  // [height, reach] of each edge up its side: steep steps with a ledge over each, broken towards one side
  static strata=[[0,1],[.27,.93],[.31,.79],[.56,.71],[.6,.55],[.84,.43],[.95,.22]];
  crag({x,y,w,d,mat},h){
    const n=13,key=this.seed+Math.round(17*x+31*y),lean=(hs(1,3,key)-.5)*.3;
    const cover=this.snow?'snow':mat==='rock'?'moss':mat;
    const edge=Array.from({length:n},(_,i)=>({a:(i+.6*hs(i,1,key))*2*Math.PI/n,r:.76+.24*hs(i,2,key),up:.78+.34*hs(i,3,key)}));
    const rings=Site3D.strata.map(([t,s],k)=>edge.map(({a,r,up},i)=>{
      const q=s*(k?r*(.93+.14*hs(i,k+4,key)):r);
      return [x+w/2*(Math.cos(a)*q+lean*t),y+d/2*Math.sin(a)*q,h*t*(k?up:1)]
    }));
    const top=[x+w/2*lean,y,h];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      for(let k=1;k<rings.length;k++){
        const a=rings[k-1],b=rings[k],on=k%2===0&&hs(i,k,key+7)<.6?cover:mat;
        this.face([a[i],a[j],b[i]],on);
        this.face([a[j],b[j],b[i]],on)
      }
      this.face([rings.at(-1)[i],rings.at(-1)[j],top],mat)
    }
  }
  // The roof breaks towards one shoulder. The passage narrows and turns behind it.
  cave({x,w,h,front:y,mat}){
    const rand=i=>hs(this.seed,i,379),side=rand(0)<.5?-1:1;
    const lean=.08+rand(1)*.12,split=.07+rand(2)*.15;
    const rim=[[-.53,0],[-.44,.19],[-.48,.34],[-.39,.59],[-.24,.78],
      [-.15,.97],[.03,1.03],[.14,1-split],[.26,.86],[.44,.52],[.41,.33],[.52,.15],[.47,0]];
    const lip=[],back=[],outer=[],ridge=[];
    for(const [i,[a,b]] of rim.entries()){
      const u=side*(a+lean*b+(rand(i+10)-.5)*.075),v=b*(.95+.1*rand(i+30));
      const d=rand(i+50)*1.9;
      lip.push([x+u*w,y+1.3+d-1.7*v,h*v]);
      back.push([x+(u*.72-side*.08)*w,y-3,h*v*.73]);
      outer.push([x+(u*1.36+side*(rand(i+70)-.5)*.15)*w,y+.6+d*.44,h*v*(1.13+.24*rand(i+90))]);
      ridge.push([x+u*w*1.52,y-5-rand(i+110)*3,h*v*(1.18+.29*rand(i+130))])
    }
    const strip=(a,b,i,m)=>{
      this.face([a[i-1],a[i],b[i-1]],m);
      this.face([b[i-1],a[i],b[i]],m)
    };
    const end=[x-side*w*.04,y-3,h*.32],spine=[x,y-11,h*.46];
    for(let i=1;i<rim.length;i++){
      this.face([back[i-1],back[i],end],'dark');
      strip(back,lip,i,'dark');
      strip(lip,outer,i,i===3||i===8?'darkrock':mat);
      const top=this.snow&&i>=5&&i<=8?'snow':mat;
      strip(outer,ridge,i,top);
      this.face([ridge[i-1],ridge[i],spine],top)
    }
    this.face([ridge.at(-1),ridge[0],spine],mat);
    this.face([back.at(-1),back[0],end],'dark');
    // Carry the shadow onto the ground in a ragged fan, clear of the centre of the path.
    const path=[[-.34,2.7],[-.25,2.3],[-.08,3.3],[.11,2.6],[.27,3.1],[.39,2]];
    const floor=path.map(([u,d],i)=>[x+side*w*u,y+d+rand(i+150),.16]);
    floor.unshift(lip[0]);floor.push(lip.at(-1));
    const foot=[x,y-3,0];
    this.face([back[0],lip[0],foot],'dark');
    this.face([back.at(-1),foot,lip.at(-1)],'dark');
    for(let i=1;i<floor.length;i++)this.face([foot,floor[i-1],floor[i]],'dark');
    for(const s of [-1,1]){
      const tall=s===side;
      this.rock(x+w*s*.64,y-.7,0,w*.43,8,h*(tall?1.09:.63),mat);
      this.rock(x+w*s*.45,y+2.6,0,w*.24,4,h*(.13+.16*rand(160+s)),mat)
    }
  }
  // A dug way in (the owner, 2026-12-26: a real entrance, dark inside): a passage of the mound's own earth,
  // its sides, roof and floor darker the deeper, the dark only at its end.
  static adit={deep:10,wide:.4,wall:.8,floor:.15,sides:[1,.3],ground:[1.15,.25]};
  adit({x,w,h,front:y,mat}){
    const K=Site3D.adit,a=x-w*K.wide,b=x+w*K.wide,back=y-K.deep,t=K.wall,e=.06;
    const dim=(g,lee)=>{Object.assign(this.out.at(-1),{gloom:g},lee&&{lee})};
    // The shell stands out of the mound: the hole is cut through it, not painted on it.
    this.box(a-t,a,back,y,0,h+t,mat);this.box(b,b+t,back,y,0,h+t,mat);this.box(a,b,back,y,h,h+t,mat);
    this.face([[a,back+e,0],[b,back+e,0],[b,back+e,h],[a,back+e,h]],'dark');
    // Each face's texels run along the passage; which end is the mouth follows its normal.
    this.face([[a+e,back,0],[a+e,y,0],[a+e,y,h],[a+e,back,h]],mat);dim([K.sides[1],K.sides[0]]);
    this.face([[b-e,y,0],[b-e,back,0],[b-e,back,h],[b-e,y,h]],mat);dim(K.sides);
    this.face([[b,y,h-e],[b,back,h-e],[a,back,h-e],[a,y,h-e]],mat);dim(K.sides);
    this.face([[a,y,K.floor],[a,back,K.floor],[b,back,K.floor],[b,y,K.floor]],mat);dim(K.ground,[0,1])
  }
  excavation(type){
    const cave=type==='cave',mouth=this.bounds(cave?'f0':'a');
    if(mouth){
      this.removed.add(cave?'f0':'a');
      for(const name of cave?['m','m2','m3','l','r','b','jl','jr','lip']:['h','h2','h3']){
        const b=this.bounds(name);if(!b)continue;
        this.removed.add(name);
        if(name==='lip')continue;
        const side=name==='jl'||name==='jr';
        this.rock(b.x,b.y,0,b.w,b.d,b.h,b.mat,side?Infinity:mouth.front-(cave?3.5:Site3D.adit.deep+.5))
      }
      if(cave)this.cave(mouth);
      else{
        const {x,w,h,front:y}=mouth;
        this.adit(mouth);
        // (a bandits' dugout keeps its own rough logs: no mine's frame and iron by its mouth)
        if(type!=='lairhole')for(const s of [-1,1]){
          const u=x+s*w*.39;
          this.box(u-2,u+2,y-4,y+1,0,h,'timber');
          this.beam([u,y+5,h*.55],[x+s*w*.16,y+5,h*.94],2.3);
          this.box(u-2.5,u+2.5,y+1,y+4.5,2,4,'iron')
        }
      }
    }else this.hoist();
    for(const [name,list] of this.parts){
      if(!/^p\d+\.0$/.test(name))continue;
      if(list[0].round&&['rock','sandrock','darkrock'].includes(list[0].mat)){
        const b=this.bounds(name);this.removed.add(name);this.rock(b.x,b.y,0,b.w,b.d,b.h,b.mat)
      }
      if(list[0].mat!=='iron')continue;
      const b=this.bounds(name),{x,y,w,d,top}=b;
      for(const s of [-1,1]){
        const u=x+s*w*.49;
        this.box(u-.5,u+.5,y-d/2,y+d/2,top-1,top+1,'timber');
        for(const t of [-1,1])this.box(u-1,u+1,y+t*d*.32-1,y+t*d*.32+1,1,4.5,'iron')
      }
      this.rock(x,y,top-.5,w*.95,d,3.5,'darkrock')
    }
  }
  wheel(x,y,z,r,n,width,mat){
    const at=i=>[x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)];
    for(let i=0;i<n;i++){
      this.beam(at(i),at(i+1),width,mat);
      if(i%2===0)this.beam([x,y,z],at(i),width*.6)
    }
  }
  hoist(){
    const axle=this.bounds('ax'),wheel=this.bounds('ww5_5');
    if(!wheel||!axle)return;
    for(const name of this.parts.keys())if(/^(ww|rw_|k-?1_)/.test(name))this.removed.add(name);
    const {x,y}=wheel,z=wheel.z+wheel.h/2,r=z-axle.top+1;
    for(const s of [-1,1]){
      const u=x+s*axle.w*.41;
      this.beam([u,y-16,0],[u,y-3,axle.top-2],3.4);
      this.beam([x,y+s*3,z],[u,y+s*3,axle.top],2.2)
    }
    this.beam([x,y-5,z],[x,y+5,z],3,'iron');
    this.wheel(x,y,z,r,16,2.2,'iron');
    this.beam([x+r*.71,y,z+r*.71],[x+16,y-5,axle.top-3],.45,'rope')
  }
  archTrim(x,z,curve,a,b,trim,mat){
    const arch=new Portal3D();
    arch.point=(u,v,t)=>this.point(x+u,v,z+t);
    arch.frame(curve,a,b,trim);
    for(const f of arch.out){
      f.mat=f.mat==='key'?'bone':f.mat==='base'?'rock':mat;
      this.out.push(f)
    }
  }
  // Cut the entrance through the wall. A tomb has a dark rear wall, a ruined arch is open to the sky.
  entrance(b,open=false){
    const {x,y,w,d,z,h,mat}=b,r=Math.min(w*.25,h*.32),a=y-d/2,f=y+d/2;
    const curve=this.arch(r,h*.72,'round'),trim=Math.min(2.6,w*.13);
    for(const s of [-1,1]){
      const u=x+s*r,v=x+s*w/2;
      this.box(Math.min(u,v),Math.max(u,v),a,f,z,z+h,mat)
    }
    for(let i=1;i<curve.length;i++){
      const [u,l]=curve[i-1],[v,k]=curve[i];
      this.solid([[x+u,z+l],[x+v,z+k],[x+v,z+h],[x+u,z+h]],a,f,mat,'darkrock')
    }
    if(!open){
      const back=f-Math.min(4,d*.6);
      this.box(x-r,x+r,a,back,z,z+h*.75,'dark');
      this.box(x-r,x+r,back,f,z,z+.2,'darkrock')
    }
    this.archTrim(x,z,curve,f-.15,f+1.6,trim,mat);
    if(open)this.archTrim(x,z,curve,a-1,a+.15,trim,mat);
    this.box(x-w*.54,x+w*.54,a-.6,f+.6,z+h-2,z+h,mat)
  }
  brokenTower(){
    const {x,y,w,top,mat}=this.bounds('tw');
    const radius=w/2,n=18,point=(i,r,z)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z];
    const heights=Array.from({length:n},(_,i)=>top+.5+Math.round(hs(i,4,this.seed)*4)+(i>8&&i<15?5:0));
    for(let i=0;i<n;i++){
      const z=heights[i],prev=heights[(i+n-1)%n];
      const ring=(r,h)=>[point(i,r,h),point(i+1,r,h)];
      const [a,b]=ring(radius,z),[c,d]=ring(radius-3,z);
      this.face([...ring(radius,top-.1),b,a],mat);
      this.face([...ring(radius-3,top-.1),d,c],'darkrock');
      this.face([a,b,d,c],i%4?'stone':'moss');
      if(prev!==z)this.face([point(i,radius,prev),point(i,radius-3,prev),c,a],mat)
    }
    const curve=this.arch(4.8,14,'round');
    this.archTrim(x,0,curve,y+radius-2,y+radius+1.5,2,mat);
    this.face([[-4.8,0],...curve,[4.8,0]].map(([u,h])=>[x+u,y+radius+.1,h]),'dark');
    for(const s of [-1,1]){
      const u=x+s*w*.31;
      this.box(u-1,u+1,y+radius*.65,y+radius*.83,top*.62,top*.83,'dark')
    }
  }
  monument(){
    const b=this.bounds('ob')||this.bounds('al'),{x,y,w,top}=b;
    const gem=this.parts.get('ob')||this.parts.get('al'),tone=gem.find(f=>f.mat==='gold')?'gold':'glow';
    const r=Math.min(w*.36,3),z=gem.some(f=>f.cls==='roof')?this.bounds(gem[0].part,true).top-.2:top-.2;
    if(gem.some(f=>f.rf)){
      this.removed.add(gem[0].part);
      this.out.push(...gem.filter(f=>!f.rf))
    }
    this.box(x-r-1,x+r+1,y-r-1,y+r+1,z,z+1.3,'gold');
    const height=Math.min(6.5,(this.bounds('ln')?.z??Infinity)-z-.5),mid=z+height*.5;
    const rim=[[x-r,y,mid],[x,y-r,mid],[x+r,y,mid],[x,y+r,mid]];
    for(let i=0;i<4;i++){
      const edge=[rim[i],rim[(i+1)%4]];
      this.face([...edge,[x,y,z+1]],tone);
      this.face([...edge,[x,y,z+height]],tone)
    }
    if(this.parts.has('ob')){
      for(const t of [b.z+2,top-5])this.box(x-w/2-.4,x+w/2+.4,y-b.d/2-.4,b.front+.4,t,t+1.2,'gold');
      for(const s of [-1,1])this.beam([x+s*1.6,b.front+.2,b.z+8],[x,b.front+.2,b.z+6],.9,tone);
      this.box(x-.45,x+.45,b.front,b.front+.6,b.z+4,b.z+10,tone)
    }
  }
  stonework(type){
    const shrine=type==='shrine',ruin=type==='ruins',desert=[...this.parts.values()].some(fs=>fs[0].mat==='sandrock');
    const cover=this.snow?'snow':desert?'sandrock':'moss';
    if(shrine)this.monument();
    if(ruin&&this.parts.has('tw'))this.brokenTower();
    if(ruin&&this.parts.has('s2')){
      for(let i=0;i<3;i++){
        const b=this.bounds('s'+i);
        this.box(-5,5,b.front,b.front+3.5,b.z,b.top-1.7,'stone');
        this.box(-b.w*.49,-b.w*.23,b.front-2,b.front+.1,b.top-.2,b.top+.5,cover)
      }
    }
    // A barrow's portal leads into its mound, so it is dark like a tomb's.
    const tomb=ruin&&this.parts.has('bp'),open=ruin&&!tomb;
    const door=tomb?'bp':ruin?'a':this.parts.has('h')?'h':'f';
    if(!shrine&&this.parts.has(door)){
      const b=this.bounds(door,true),{x,w,front:y,top:z,mat}=b;
      this.removed.add(door);
      if(door==='h')this.out.push(...this.parts.get(door).filter(f=>f.rf||f.gable));
      this.entrance(b,open);
      if(!ruin&&this.parts.has('pl')){
        const pl=this.bounds('pl'),a=pl.front-pl.d,r=pl.w/2;
        this.removed.add('pl');this.removed.add('st');
        this.box(-r,r,a,y,0,b.z,pl.mat);
        for(const s of [-1,1])this.box(s<0?-r:6,s<0?-6:r,y,pl.front,0,b.z,pl.mat)
      }
      const n=open?6:3;
      for(let i=0;i<n;i++){
        const l=x-w/2+i*w/n,h=open?1+Math.floor(hs(i,0,this.seed)*6):1;
        if(door!=='h')this.box(l,l+w/n-.25,y-b.d+.2,y,z,z+h,i%3===0?cover:mat)
      }
      if(!ruin){
        for(const s of [-1,1]){
          const u=x+s*w*.41;
          this.box(u-1.65,u+1.65,y-1,y+1.5,b.z,z-1,mat);
          this.box(u-1,u+1,y+1.5,y+3,b.z+b.h*.43,b.z+b.h*.43+3,'gold')
        }
        if(b.z>0)for(let i=0;i<3;i++){
          const t=y+i*2.5;
          this.box(x-6,x+6,t,t+2.5,0,b.z*(1-i/3)+.25,mat)
        }
      }
    }
    const ln=this.bounds('ln');
    if(ln){
      const {x,w,y,d,top,mat}=ln;
      this.box(x-w/2-1,x+w/2+1,y-d/2-.6,y+d/2+.6,top-.5,top+1,mat);
      for(let i=0;i<7;i++){
        const u=x-w/2+i*w/7,h=hs(i,2,this.seed);
        if(h>.22)this.box(u,u+w/7,y-d/2,y+d/2,top+1,top+1.5+2*h,cover)
      }
    }
    for(const [name,fs] of this.parts){
      const b=this.bounds(name);
      if(/^(c\d\d|l|r)s$/.test(name)){
        const r=b.w*.62;
        for(const z of [b.z+.5,b.top-1.5])this.box(b.x-r,b.x+r,b.y-r,b.y+r,z,z+1.1,b.mat)
      }
      if(!shrine&&/^(b|c|e|w)\d$/.test(name)){
        const {x,y,w,d,top}=b;
        this.box(x-w*.48,x+w*.13,y-d*.4,y+d*.45,top,top+2.4,b.mat);
        if(cover==='moss')this.box(x-w*.3,x+w*.18,b.front-.2,b.front+.4,top*.55,top+.2,cover)
      }
      if(fs[0].round&&['rock','sandrock','darkrock','moss'].includes(b.mat)&&/^(p\d+\.0|m)$/.test(name)){
        this.removed.add(name);this.rock(b.x,b.y,0,b.w,b.d,b.h,b.mat,name==='m'?this.bounds('f').front-5:Infinity)
      }
    }
  }
  tent(name){
    const {x,y,w,d,top}=this.bounds(name),round=this.parts.get(name).some(f=>f.round);
    for(const s of [-1,1]){
      if(round){
        this.beam([x+s*w*.16,y,top*.66],[x-s*2,y,top+2.5],1.2);
        this.beam([x+s*3,y+d*.5,0],[x,y+d*.33,top*.58],.3,'rope')
      }else{
        for(const t of [-1,1]){
          const u=x+s*(w/2+2),v=y+t*d*.4;
          this.beam([x+s*w*.32,v,top*.51],[u+s*.25,v,1.2],.28,'rope');
          this.beam([u-s*.2,v,-.1],[u+s*.45,v,1.7],.5,'timber')
        }
        this.beam([x+s*w*.48,y+d/2+.15,top*.22],[x,y+d/2+.15,top],1.1,'hide')
      }
    }
    if(!round)this.beam([x,y-d/2,top],[x,y+d/2,top],1.4)
  }
  fence(name,stockade){
    const b=this.bounds(name),along=b.w>b.d,length=Math.max(b.w,b.d),r=Math.min(b.w,b.d)/2;
    const post=(u,width,z,h,mat)=>{
      const x=b.x+(along?u:0),y=b.y+(along?0:u);
      this.box(x-width,x+width,y-width,y+width,z,h,mat)
    };
    const count=Math.max(2,Math.round(length/(stockade?10:12)));
    if(!stockade)this.removed.add(name);
    for(let i=0;i<=count;i++){
      const u=(i/count-.5)*(length-2*r),top=b.top+1+hs(i,b.x+b.y,this.seed)*2;
      post(u,r+.4,b.z,top,'timber');
      if(stockade){
        const x=b.x+(along?u:0),y=b.y+(along?0:u),a=r+.4;
        const base=[[x-a,y-a,top],[x+a,y-a,top],[x+a,y+a,top],[x-a,y+a,top]];
        for(let j=0;j<4;j++)this.face([base[j],base[(j+1)%4],[x,y,top+2.5]],'plank')
      }
    }
    for(const t of [.26,.78]){
      const z=b.z+b.h*t,offset=stockade?r:0;
      const x=b.x+(along?0:Math.sign(b.x)*offset),y=b.y+(along?Math.sign(b.y)*offset:0);
      this.box(x-b.w/2,x+b.w/2,y-b.d/2,y+b.d/2,z,z+1.4,'log')
    }
  }
  lookout(gate){
    const deck=this.bounds(gate?'gp':'pl'),{w,d,z}=deck;
    for(const s of [-1,1]){
      const x=s*(w/2-(gate?2:4));
      for(const t of [-1,1]){
        const y=t*(gate?1:d/2-4);
        this.beam([x,y,z*.53],[x*.32,y,z-.4],2);
        if(!gate)this.beam([x,y,5],[x,0,z-.4],2)
      }
      this.box(x-2.5,x+2.5,-d/2,d/2,z-2,z,'timber')
    }
    if(!gate){
      for(const s of [-1,1])this.beam([s*2.4,d/2+2,0],[s*2.4,d/2-1,z+3],1.3);
      for(const [name] of this.parts)if(name.startsWith('ld')){
        const b=this.bounds(name),y=d/2+2-3*b.z/(z+3);
        this.removed.add(name);this.box(-2.8,2.8,y-.65,y+.65,b.z,b.z+1.2,'plank')
      }
    }
  }
  wagon(name){
    const {x,y,w,d,z,top}=this.bounds(name),prefix=name.slice(0,-1);
    for(const k of this.parts.keys())if(k.startsWith(prefix+'wf')||k.startsWith(prefix+'wr'))this.removed.add(k);
    const r=Math.min(w*.22,z);
    for(const s of [-1,1]){
      const u=x+s*w*.265;
      this.beam([u,y-d*.85,r+1],[u,y+d*.85,r+1],2,'iron');
      for(const side of [-1,1])this.wheel(u,y+side*(d/2+1.2),r+1,r,12,1.4,'timber')
    }
    const cloth=this.bounds(prefix+'cv');
    for(const i of [-1,0,1]){
      const arc=j=>[x+i*cloth.w*.45,y+Math.cos(j*Math.PI/6)*cloth.d*.52,top+1+Math.sin(j*Math.PI/6)*(cloth.top-top-.6)];
      for(let j=0;j<6;j++)this.beam(arc(j),arc(j+1),.9,'hide')
    }
  }
  logs(name){
    const {x,y,w,d}=this.bounds(name),r=d/4;
    this.removed.add(name);
    for(const [v,h] of [[-1,1],[1,1],[0,2.7]]){
      const ring=s=>Array.from({length:7},(_,i)=>{
        const a=i*2*Math.PI/7;
        return [x+w*.5*s,y+r*(v+Math.cos(a)),r*(h+Math.sin(a))]
      });
      const l=ring(-1),u=ring(1);
      this.face(l,'plank');this.face(u,'plank');
      for(let i=0;i<7;i++){
        const j=(i+1)%7;
        this.face([l[i],l[j],u[j],u[i]],'bark')
      }
    }
  }
  camp(type){
    if(type==='banditlook'||type==='banditgate')this.lookout(type==='banditgate');
    if(type==='banditcage'){
      const {w,d,z}=this.bounds('rf');
      this.removed.add('rf');
      // (bars over it, not boards: whoever is held in it is seen from above; the owner, 2027-01-01, "in the prison you should in the prison")
      for(let i=0;i<6;i++){
        const u=w*(i/5-.5)*.9,r=w*.022;
        this.box(u-r,u+r,-d/2,d/2,z,z+1.4,'timber')
      }
      // (its front of thin iron, a post at each corner)
      for(const name of this.parts.keys())if(/^b-?[135]4$/.test(name)&&name!=='b54')this.removed.add(name);
      for(let i=1;i<7;i++){
        const u=w*(i/7-.5)*.8;
        this.box(u-.45,u+.45,d*.375-.45,d*.375+.45,1,z,'iron')
      }
      for(const s of [-1,1]){
        this.box(-w/2,w/2,s*d*.4-.7,s*d*.4+.7,z-1.2,z,'iron');
        this.box(s*w*.38-1,s*w*.38+1,-d/2,d/2,z,z+3,'timber')
      }
      this.box(-5,5,d/2-2,d/2,6,8,'iron');
      this.box(-1.5,1.5,d/2,d/2+1,4,8,'gold')
    }
    for(const [name,list] of this.parts){
      const f=list[0];
      if(f.mat==='log'&&/^x\d+\.0$/.test(name))this.logs(name);
      if(f.mat==='stakes')this.fence(name,type==='hideout');
      if(name.endsWith('.t'))this.tent(name);
      if(name.endsWith('.b')&&this.parts.has(name.slice(0,-1)+'cv'))this.wagon(name);
      if(f.mat==='stone'&&list.some(q=>q.mat==='ember')){
        const {x,y,w,top}=this.bounds(name);
        for(let i=0;i<7;i++){
          const a=i*2*Math.PI/7,u=x+w*.45*Math.cos(a),v=y+w*.45*Math.sin(a);
          this.box(u-1.5,u+1.5,v-1.5,v+1.5,0,top+1,'rock')
        }
        for(const s of [-1,1])this.beam([x-3,y+s*2,top],[x+3,y-s*2,top+.2],1.4,'timber')
      }
    }
  }
}
