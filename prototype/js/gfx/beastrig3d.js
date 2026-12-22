'use strict';
/* ---------- a beast's body in 3D (BeastRig3D): the horses and the other mounts, and every beast that goes on four legs, as low-poly
   pieces in flat colours on one set of joints (rig3d.js RigParts), its shape its kind's in one table (BEASTS3D). It stands, walks,
   trots, gallops, strikes, rears and dies in clips (BEAST_CLIPS), as people do (rig3d.js act), but its feet are set first, on the ground
   they tread, and its legs bent to reach them: none slides, none is through the ground. Faces +Z ---------- */
/* a kind: seat, a rider's hips on its back [up, forward]; root, the middle of its trunk; trunk, neck, head, tail: rows of a piece
   (RigParts tube: [up, forward, across, deep]), the last three from their joint (at); fore and hind: a leg pair, x out from its
   middle, its joints up (shoulder, hip), mid (knee, hock) and low (fetlock), its two bones' rows, end what it stands on (hoof, paw);
   lie, stretched: how high its middle lies on its belly and on its side; ears, mane, horns, antlers: what else its head has.
   step: a stride's length at a walk, a trot and a gallop (px of a figure; its legs' own reach), from: the pace it breaks into the
   last two (px of a figure a second) */
const BEASTS3D={
  horse:{coat:'horse',seat:[14.1,-.9],root:[10,0],lie:4.1,side:3,step:[15,25,44],from:[30,58],
    trunk:[[11,-9.6,1.8,2.6],[10.6,-8.3,4.9,5.2],[10.4,-5.8,5.8,6.2],[10.1,-1.5,5.6,5.6],[10.1,2.8,5.6,6.1],[10.5,5.9,4.8,6],[10.9,7.9,2.8,4]],
    neck:{at:[11.8,5.2],rows:[[10.9,4.9,3.9,6.8],[13.8,6.9,3.1,5.2],[16.6,8.4,2.5,3.9],[18.9,9.3,2,2.9]]},
    head:{at:[18.4,9.4],rows:[[19.6,8.9,1.7,1.9],[18.4,10.3,2.6,3.7],[16.6,12.1,2.1,2.8],[15.1,13.6,1.7,2.1],[14.3,14.3,1.3,1.3]]},
    tail:{at:[12.7,-9],cut:2,rows:[[12.8,-8.9,1.1,1.1],[11.6,-10.4,1.5,1.5],[8.6,-11.1,1.8,1.7],[5.2,-11.2,.9,.8]]},
    fore:{x:1.6,up:[8.7,5.4],mid:[4.7,5.8],low:[1.15,5.6],upper:[[10,5.1,2,3.3],[7.4,5.4,1.8,2.3],[4.7,5.8,1.35,1.45]],lower:[[4.9,5.8,1.3,1.4],[2.7,5.8,.95,1],[1.05,5.6,1.1,1.2]],end:'hoof'},
    hind:{x:1.7,up:[10,-6.6],mid:[4.9,-8.7],low:[1.15,-8],upper:[[11,-6.4,2.4,5],[8.4,-6.6,2.3,4.1],[6.2,-8,1.6,2.3],[4.9,-8.7,1.3,1.7]],lower:[[5.1,-8.8,1.25,1.7],[3,-8.4,1,1.1],[1.05,-8,1.1,1.25]],end:'hoof'},
    ears:[19.5,8.9,.65,1.7],eye:[18.4,10.9,1.22],mane:true}
};
// (a beast's gait: how much of a stride a foot is down, how high it swings, each foot's share of the stride it is behind (fore left, right, hind left, right))
const BEAST_GAIT={walk:[.62,1.5,[.25,.75,0,.5]],trot:[.46,2.4,[.5,0,0,.5]],run:[.3,3.4,[.45,.57,0,.12]]};
// (its clips, as rig3d.js RIG_CLIPS: how many pictures, whether it goes round. fall: the way it lies)
const BEAST_CLIPS={idle:[10,1],walk:[14,1],trot:[12,1],run:[14,1],hit:[1,0],rear:[8,0],graze:[10,1],fall:[10,0]};

// a beast's look, what its body is built from: its kind, its coat, its side's colour, its saddle or its barding
const beastKey=L=>[L.beast,L.coat,L.team,L.saddled?1:0,L.barded?JSON.stringify(L.bard||BARD_DEFAULT):0,L.v||0].join('|');

class BeastRig3D extends RigParts{
  constructor(L,o={}){
    super(L,o);
    const K=this.K=BEASTS3D[L.beast];this.coat=pal(L.coat||K.coat);this.feet=[0,1,2,3].map(()=>({y:0,z:0,toe:0}));
    this.skeleton(K);this.flesh(K);
    if(L.barded)this.bard(K,L.bard||BARD_DEFAULT);else if(L.saddled)this.saddle(K);
    if(!o.bare)this.pack()
  }
  // (its trunk the first joint, every other one from it; its legs in BEAST_GAIT's order)
  skeleton(K){
    const [ry,rz]=K.root,at=(p,a,x=0)=>this.joint(p,x,a[0],a[1]),r=this.hip=at(null,[ry,rz]);
    this.legs=[];
    for(const P of [K.fore,K.hind])for(const s of [-1,1]){const up=at(r,P.up,s*P.x),mid=at(up,P.mid,s*P.x),low=at(mid,P.low,s*P.x);this.legs.push({s,P,up,mid,low,...BeastRig3D.bones(P)})}
    this.neck=at(r,K.neck.at);this.head=at(this.neck,K.head.at);this.jaw=at(this.head,K.jaw?.at||K.head.at);
    this.tail=at(r,K.tail.at);this.tip=at(this.tail,K.tail.rows[K.tail.cut||1]);this.seat=at(r,K.seat||[ry,rz])
  }
  // (a leg's two bones: how long, how each stands in its body at rest (rad from straight down, + forward), the way its middle joint bends)
  static bones(P){const v=(a,b)=>[Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],a[0]-b[0])],[l1,a1]=v(P.up,P.mid),[l2,a2]=v(P.mid,P.low);return{l1,a1,l2,a2,knee:Math.sign(a1-Math.atan2(P.low[1]-P.up[1],P.up[0]-P.low[0]))||1}}
  tone(t){return rigTone(this.coat,t)}
  flesh(K){
    const T=t=>this.tone(t),hide=[T(.7),T(1.1),T(1.9)];
    this.tube(this.hip,hide,K.trunk,0,[8,8,6]);
    this.tube(this.neck,[T(1),T(1.1),T(1.5)],K.neck.rows);
    this.tube(this.head,[T(.8),T(1.2),T(1.8)],K.head.rows);
    for(const l of this.legs){
      const {P,s}=l,x=s*P.x;
      this.tube(l.up,T(1.25),P.upper,x,[6,4,4]);this.tube(l.mid,T(1.7),P.lower,x,[6,4,4]);this.foot(l,P,x)
    }
    this.crown(K);this.brush(K)
  }
  foot(l,P,x){const [y,z]=P.low;this.form(l.low,HORSE_ART.hoof,[[0,1.75,2.2,x,z+.45],[y+.1,1.2,1.35,x,z+.05]],.3)}
  // (what stands on its head: its ears, its eyes; its mane down its neck)
  crown(K){
    const T=t=>this.tone(t),D=pal(K.maneC||'dark');
    if(K.ears){const [y,z,x,h]=K.ears;for(const s of [-1,1])this.form(this.head,T(1.3),[[y-.4,.75,.6,s*x,z],[y+h*.4,.7,.5,s*(x+.1),z-.1],[y+h,.12,.12,s*(x+.05),z+.1]],0)}
    if(K.eye)this.near(()=>{const [y,z,x]=K.eye;for(const s of [-1,1])this.box(this.head,'#1a1a20',s*x,y,z,.3,.55,.6)});
    if(K.mane){
      const N=K.neck.rows,back=N.map(([y,z,w,d],i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(N.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[y+(b[1]-a[1])/l*d/2,z-(b[0]-a[0])/l*d/2]});
      this.slab(this.neck,rigTone(D,1.6),[...back.map(([y,z])=>[y+.55,z-.75]),[K.ears[0]+.5,K.ears[1]-.2],[K.ears[0]-.6,K.ears[1]],...back.slice().reverse().map(([y,z])=>[y-1.2,z+1])],-.55,.55,0,0,true);
      this.slab(this.head,rigTone(D,1.4),[[K.ears[0]+.4,K.ears[1]-.3],[K.ears[0]+.1,K.ears[1]+1],[K.ears[0]-1.6,K.ears[1]+2.3],[K.ears[0]-1.2,K.ears[1]+.6]],-.5,.5,0,0,true)
    }
  }
  // (its tail, its end on a joint of its own)
  brush(K){const R=K.tail.rows,c=K.tail.cut||1,C=pal(K.tail.coat||(K.mane?'dark':this.L.coat||K.coat)),t=[rigTone(C,1.1),rigTone(C,1.5),rigTone(C,2)];this.tube(this.tail,t,R.slice(0,c+1),0,[6,6,4]);this.tube(this.tip,t,R.slice(c),0,[6,6,4])}
  /* what a mount wears under its rider: a saddle on a cloth of the side's colour, a girth, a breast strap, a bridle and its reins */
  saddle(K){
    const [y,z]=K.seat,W=K.trunk.reduce((a,r)=>Math.max(a,r[2]),0),Tm=pal(this.L.team),L=PPAL.leather,b=this.hip,top=y-1.1;
    this.drape(b,[[z-2.9,top-.1,top-4.6,W+.3],[z+3,top-.05,top-4.6,W+.3]],rigTone(Tm,.9),rigTone(Tm,1.3),rigTone(Tm,2.2),null,.8);
    this.form(b,L[1],[[top-.25,3,4.4,0,z],[top+.35,2.6,4,0,z]],.3);
    this.box(b,L[0],0,top+.7,z-2,2.5,1.1,.6);this.near(()=>this.box(b,L[0],0,top+.7,z+1.9,1.2,1,.6));
    this.near(()=>{const [,zz]=K.fore.up;this.drape(b,[[zz-2.2,top-.1,top-7.1,W+.25],[zz-1.5,top-.1,top-7.1,W+.25]],L[2],L[2],L[2],null,1,false)});
    if(K.mane)this.bridle(K)
  }
  bridle(K){
    const L=PPAL.leather,H=K.head.rows,N=K.neck.rows;
    this.near(()=>{
      const band=(r,g)=>this.tube(this.head,L[2],[[r[0]+.22,r[1]-.2,r[2]+g,r[3]+g],[r[0]-.22,r[1]+.2,r[2]+g,r[3]+g]]);
      band(H[1],.35);band(H[3],.35);
      for(const s of [-1,1]){this.box(this.head,HORSE_TACK.steel,s*(H[3][2]/2+.25),H[3][0]-.2,H[3][1]-.2,.3,.6,.6);this.tube(this.neck,L[2],[[H[3][0]-.4,H[3][1]-1.2,.22,.3],[N[0][0]+3.4,N[0][1]-3,.22,.3]],s*1.75,[4,4,4])}
      const c=K.trunk.at(-2);this.tube(this.hip,L[2],[[c[0]-1.4,c[1]-1.9,c[2]+1.2,.7],[c[0]-1,c[1]+1.6,c[2]+.35,.7],[c[0]-.6,c[1]+2.6,1.8,.7]]);this.box(this.hip,PPAL.gold[1],0,c[0]-.6,c[1]+2.75,.7,.7,.4)
    })
  }
  /* cloth or plate over its back: rows [forward, its top, its hem, across], each a ring open at its foot; C its colour on top, S down its side, F along its
     hem (band px deep), ends closed; edge: a trim along its top */
  drape(b,rows,C,S,F,edge=null,band=1,ends=true){
    let last=null;const n=rows.length;
    rows.forEach(([z,t,h,w],k)=>{
      const r=[[-w/2,h],[-w/2,h+band],[-w/2,t-(t-h)*.3],[-w*.31,t],[w*.31,t],[w/2,t-(t-h)*.3],[w/2,h+band],[w/2,h]].map(([x,y])=>[x,y,z]),cs=[F,S,S,C,S,S,F];
      if(last)for(let i=0;i<7;i++){this.tri(b,cs[i],last[i],r[i],r[i+1]);this.tri(b,cs[i],last[i],r[i+1],last[i+1])}
      if(ends&&(k===0||k===n-1))for(let i=1;i<7;i++)k?this.tri(b,S,r[0],r[i+1],r[i]):this.tri(b,S,r[0],r[i],r[i+1]);
      last=r
    });
    if(edge)this.near(()=>{const [z,t,h,w]=rows[n-1];this.drape(b,[[z-.5,t+.1,h-.05,w+.2],[z+.15,t+.1,h-.05,w+.2]],edge,edge,edge,null,1,false)})
  }
  /* its barding (people.js drawBarding): a caparison to below its belly; over it, but a cloth one, the crupper, the peytral, the
     crinet down its neck and the chanfron over its face, in leather, mail or plate; its crest and its ridge */
  bard(K,S){
    const M=bardRamp(S.metal||'#c4cad3'),Cl=S.cloth&&S.cloth!=='team'?bardRamp(S.cloth):pal(this.L.team),tr=S.trim||PPAL.gold[1],b=this.hip,R=K.trunk,m=R.length,hem=Math.min(...R.slice(1,-1).map(r=>r[0]-r[3]/2))-2.1,mail=S.kind==='mail',
      over=(r,g,h)=>[r[1],r[0]+r[3]/2+g,h,r[2]+.8+g*2],cap=R.slice(1,-1).map(r=>over(r,.2,hem));
    cap[0][0]-=.7;cap[cap.length-1][0]+=.9;
    this.drape(b,cap,rigTone(Cl,.9),rigTone(Cl,1.2),rigTone(Cl,2.4),S.kind==='cloth'?tr:null,1.1);
    // (its trim along the hem, a stud to each dag of it)
    this.fine(()=>{for(const r of cap)for(const s of [-1,1])this.box(b,tr,s*r[3]/2,r[2]+.5,r[0]*.94,.3,.9,.8)});
    const L=PPAL.leather,[y,z]=K.seat;this.form(b,L[1],[[y-1.2,3.2,4.4,0,z],[y-.5,2.7,4,0,z]],.3);this.box(b,S.kind==='cloth'?L[0]:tr,0,y-.1,z-2.1,2.6,1.3,.5);
    if(S.kind==='cloth')return;
    const top=mail?PX.mix(M[1],M[2],.35):M[0],side=mail?PX.mix(M[1],M[2],.6):M[1],foot=mail?M[2]:tr;
    const g=R[0],c=R[1],d=R[2],e=R[m-3],f=R[m-2],h=R[m-1];
    this.drape(b,[[g[1]-.4,c[0]+c[3]/2-.4,c[0]-1.4,g[2]+2],[c[1],c[0]+c[3]/2+.5,c[0]-1.7,c[2]+1.4],[d[1]+1.6,d[0]+d[3]/2+.45,d[0]-1.2,d[2]+1.4]],top,side,foot,null,.55);
    this.drape(b,[[e[1]+.2,e[0]+e[3]/2+.4,e[0]-1.9,e[2]+1.4],[f[1],f[0]+f[3]/2+.4,f[0]-2.4,f[2]+1.6],[h[1]+.7,h[0]+h[3]/2-.3,h[0]-2.2,h[2]+1.3]],top,side,foot,null,.55);
    // (the crinet's lames, one over the next)
    const N=K.neck.rows;for(let i=0;i<N.length-1;i++){const a=N[i],q=N[i+1];this.tube(this.neck,mail?[side,side,M[2]]:i&1?[M[1],M[1],M[2]]:[M[0],PX.mix(M[0],M[1],.5),M[2]],[[a[0],a[1],a[2]+.7,a[3]+.6],[q[0]+.2,q[1]+.1,q[2]+.45,q[3]+.35]])}
    const H=K.head.rows,E=K.ears,F=H.slice(0,4).map(r=>[r[0]+.16,r[1]+.12,r[2]+.35,r[3]+.3]);
    this.tube(this.head,[M[0],M[1],M[2]],F);this.near(()=>{for(const s of [-1,1])this.box(this.head,'#1a1c26',s*(H[1][2]/2+.2),K.eye[0],K.eye[1],.3,.6,.9)});
    const T=pal(this.L.team),x=E[1]+1.2,yy=E[0]-.2;
    if(S.crest==='spike')this.form(this.head,M[0],[[yy-.4,.8,.8,0,x],[yy+2.6,.1,.1,0,x+.9]],0);
    else if(S.crest==='plume'){this.form(this.head,rigTone(T,.6),[[yy-.3,.5,.6,0,x],[yy+1.6,1,1.4,0,x-.5],[yy+2.9,.8,1.6,0,x-1.4],[yy+2.4,.2,.4,0,x-2.6]],0)}
    else if(S.crest==='horns')for(const s of [-1,1])this.form(this.head,'#e8dcc0',[[yy-.6,.7,.7,s*.8,x-.2],[yy+.7,.5,.5,s*1.5,x-.5],[yy+2,.1,.1,s*1.3,x+.2]],0);
    if(S.ridge)for(let i=0;i<N.length-1;i++){const a=N[i],q=N[i+1],l=Math.hypot(q[0]-a[0],q[1]-a[1]),uy=(q[1]-a[1])/l,uz=-(q[0]-a[0])/l,py=(a[0]+q[0])/2+uy*(a[3]+q[3])/4,pz=(a[1]+q[1])/2+uz*(a[3]+q[3])/4;this.tube(this.neck,tr,[[py,pz,.6,1.2],[py+uy*1.7,pz+uz*1.7,.1,.1]])}
  }

  get stanceKey(){return 'beast '+this.L.beast}
  get clips(){return BEAST_CLIPS}
  // (its places: its rider's seat, its head's top, how it pitches and rolls)
  marks(S,k){for(const b of [this.seat,this.head]){const e=b.matrixWorld.elements;S[k++]=e[12];S[k++]=e[13];S[k++]=e[14]}S[k++]=this.hip.rotation.x;S[k++]=this.hip.rotation.z;S[k]=this.hip.position.y-this.hip.userData.y}
  // A leg bent to its foot: the trunk's place and pitch known, foot where it treads (y up from where it stands at rest, z forward of it).
  tread(i,f){
    const l=this.legs[i],h=this.hip,p=h.rotation.x,c=Math.cos(p),s=Math.sin(p),u=l.up.userData,r=h.userData,dy=u.y-r.y,dz=u.z-r.z,ay=h.position.y+dy*c-dz*s,az=h.position.z+dy*s+dz*c,
      ty=l.P.low[0]+f.y-ay,tz=l.P.low[1]+f.z-az,d=Math.max(Math.abs(l.l1-l.l2)+.05,Math.min(l.l1+l.l2-.02,Math.hypot(ty,tz))),a=Math.atan2(tz,-ty),
      b1=a+l.knee*Math.acos(Math.max(-1,Math.min(1,(l.l1*l.l1+d*d-l.l2*l.l2)/(2*l.l1*d)))),ky=ay-l.l1*Math.cos(b1),kz=az+l.l1*Math.sin(b1),
      b2=Math.atan2(az+d*Math.sin(a)-kz,-(ay-d*Math.cos(a)-ky)),w1=l.a1-b1,w2=l.a2-b2;
    l.up.rotation.set(w1-p,0,0);l.mid.rotation.x=w2-w1;l.low.rotation.x=f.toe-w2
  }
  // (a leg set by its joints alone: of one lying, or flung)
  limb(i,up,mid,low,out=0){const l=this.legs[i];l.up.rotation.set(up,0,l.s*out);l.mid.rotation.x=mid;l.low.rotation.x=low}
  // Its trunk's place (up and forward of where it stands at rest) and pitch (+ head down).
  set(y,z,pitch){const h=this.hip,u=h.userData;h.position.set(0,u.y+y,u.z+z);h.rotation.set(pitch,0,0)}
  // (its neck and head turned down (+), and to a side; its tail lifted (+), and swung)
  look(down,nod,side=0){this.neck.rotation.set(down,side*.5,0);this.head.rotation.set(nod,side*.5,0);this.jaw.rotation.set(0,0,0)}
  swish(up,side,curl=0){this.tail.rotation.set(up,0,side);this.tip.rotation.set(curl,0,side*.8)}
  act(clip,t){
    const [what,how]=clip.split(':'),K=this.K,turn=2*Math.PI*t,E=(a,b,v=t)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)},F=this.feet,S=K.hind.up[0]/10;
    for(const f of F)f.y=f.z=f.toe=0;
    let feet=true;
    if(what==='walk'||what==='trot'||what==='run'){
      const g=what==='walk'?0:what==='trot'?1:2,[down,high,lag]=BEAST_GAIT[what],step=K.step[g],reach=step*down;
      if(what==='walk'){this.set(-.25+.15*Math.cos(2*turn),0,.012*Math.sin(2*turn));this.look(.05+.07*Math.sin(2*turn+.6),-.05*Math.sin(2*turn+.6));this.swish(.12,.1*Math.sin(turn))}
      else if(what==='trot'){this.set(-.35+.45*Math.cos(2*turn+.9),0,0);this.look(-.03+.03*Math.cos(2*turn),.03);this.swish(.45,.08*Math.sin(turn),.1)}
      else{this.set(-.25+.75*Math.cos(turn-1.2)*S,0,.09*Math.sin(turn-.3));this.look(.24+.13*Math.sin(turn+.5),-.2-.08*Math.sin(turn+.5));this.swish(.95+.15*Math.sin(turn),.05*Math.sin(turn),.25)}
      F.forEach((f,i)=>{
        const u=(t+lag[i])%1,mid=i<2?.04:-.04;
        if(u<down){f.z=reach*(.5-u/down)+mid*step;f.toe=u>down*.8?(u/down-.8)*1.6:0;f.y=f.toe*.8*S}
        else{const v=(u-down)/(1-down),e=v*v*(3-2*v);f.z=reach*(e-.5)+mid*step;f.y=high*S*Math.sin(Math.PI*Math.min(1,v*1.05))**.9;f.toe=1.1*Math.sin(Math.PI*v)*(1-v*.6)-.25*v*v*Math.sin(Math.PI*v)}
        if(!(f.y>=0))f.y=0
      })
    }else if(what==='idle'){
      const s=Math.sin(turn);this.set(-.06+.05*s,0,0);this.look(.06+.05*s,.02-.04*s,.12*Math.sin(turn+1));this.swish(.03,.22*Math.sin(2*turn));F[3].toe=.35;F[3].y=.3*S;F[3].z=.5*S
    }else if(what==='graze'){
      const g=K.graze||[1.32,.42],s=Math.sin(2*turn);this.set(-.35,.2,.05);this.look(g[0]+.05*s,-g[1]+.06*s,.1*Math.sin(turn));this.swish(.03,.2*Math.sin(turn));F[0].z=1.2*S;F[1].z=-.8*S
    }else if(what==='hit'){this.set(-.5,-.6,-.12);this.look(-.32,.25);this.swish(.5,.2)}
    else if(what==='rear'){
      // (up on its hocks about its hind feet, its fore legs tucked)
      const u=E(0,1),p=-.85*u,dz=K.root[1]-K.hind.low[1]-1.2;this.set((-dz*Math.sin(p))*.92-1.1*u,-(1-Math.cos(p))*dz*.6-1.4*u,p);this.look(.25*u,.12*u);this.swish(.6*u,0);
      this.tread(2,F[2]);this.tread(3,F[3]);this.limb(0,-1.05*u,1.5*u,.5*u);this.limb(1,-.65*u,1.85*u,.6*u);feet=false
    }else if(what==='fall')feet=this.fall(how,E);
    if(feet)F.forEach((f,i)=>this.tread(i,f))
  }
  /* struck down: side, over onto its side, its legs out stiff; slump, down on its belly, its legs folded under; back, over onto its
     back. From its feet to the ground, its knees giving first */
  fall(how,E){
    const K=this.K,F=this.feet,h=this.hip,y0=h.userData.y,u=E(0,.85),v=u*u,S=K.hind.up[0]/10;
    if(how==='slump'){
      this.set((K.lie-y0)*v,.4*v,.06*Math.sin(Math.PI*u));this.look(.75*v,-.1*v,.35*v);this.swish(.1-.5*v,.3*v);
      F[0].z=1.9*S*v;F[1].z=-1.6*S*v;F[2].z=2.8*S*v;F[3].z=1.4*S*v;for(const f of F){f.toe=.9*v;f.y=-.2*v}return true
    }
    const back=how==='back',r=(back?2.75:Math.PI/2)*v,low=back?K.lie+.6:K.side,sag=Math.sin(Math.PI*u);
    h.position.set(0,y0+(low-y0)*v-sag*.8*S*(1-v),h.userData.z);h.rotation.set(0,0,r);
    this.look(.3*v+.1*sag,-.1*v,0);this.swish(.5*v,-.4*v);
    const a=back?.9:.22;
    this.limb(0,(-.25-a*.5)*v,.5*sag+a*v*1.1,.35*v,back?.35*v:-.05*v);this.limb(1,(.15-a*.4)*v,.8*sag+a*v*.7,.3*v,back?.35*v:.06*v);
    this.limb(2,(.1-a*.6)*v,(.5*sag+a*.9*v),-.2*v,back?.4*v:-.04*v);this.limb(3,(-.3-a*.4)*v,(.7*sag+a*.8*v),-.2*v,back?.4*v:.05*v);return false
  }
}
