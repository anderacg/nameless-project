'use strict';
/* ---------- the monsters no four-legged rig fits, in 3D: the giant spider and the scorpion on eight legs, the slime, the wyrm (BEAST_RIGS;
   a troll is a person's rig, rig3d.js RIG3D.builds). Each its pieces and its clips (beastrig3d.js BEAST_CLIPS), its size and colours its
   kind's here in BEASTS3D, px of a figure as the four-legged ones'. Faces +Z ---------- */
/* legs: each of a side's four: where it joins [up, forward, across], the way it goes out (deg from straight ahead), how far out and
   how high its knee is, how far out its foot; duty, lift: of its stride */
Object.assign(BEASTS3D,{
  spider:{rig:'eight',coat:'#3e3646',root:[4,2],step:[10,14,22],from:[24,60],legs:[[4,4.2,1.7,24,5.6,9.2,10.4],[4.2,2.8,2.2,58,5.4,9.8,10.2],[4.2,1.3,2.2,108,5.4,9.8,10.4],[4,.1,1.7,146,6.2,9.6,12.2]],thick:[2.05,1.54,.25],
    body:[[4,-.9,3,2.6],[4.1,.6,5,4.4],[4.1,2.6,5.6,4.8],[3.9,4.8,4.2,3.8],[3.7,6,2,2]],abdomen:{at:[4.6,-.6],rows:[[4.6,-.4,2.4,2.4],[5.4,-2.2,7,6.6],[6,-5,9.4,8.8],[5.6,-8.2,7.6,7],[4.8,-10.4,3,3]]},mark:['#d54b38','#e8a445','#ce3647'],eyes:'#c8505a',curl:4.4,flat:2.4},
  scorpion:{rig:'eight',coat:'#a87a4a',root:[3.6,0],step:[8,12,19],from:[20,50],legs:[[3.4,3.2,2.2,42,3.4,5.4,6.6],[3.4,1.4,2.5,74,3.4,5.6,6.4],[3.4,-.5,2.5,106,3.4,5.6,6.4],[3.4,-2.4,2.2,140,3.6,5.4,7]],thick:[1.44,1.12,.27],
    body:[[3.8,-7,3,2.4],[3.8,-5.4,5.4,3.8],[3.9,-2,6.8,4.6],[4,2,6.6,4.6],[4,5,5.4,4],[3.8,7,3,2.4]],eyes:'#2c2430',curl:3,flat:2.6,
    tail:[[4.2,-6.4,2.6],[6.6,-9.2,2.6],[10,-10,2.4],[13.2,-8.2,2.1],[14.8,-5,1.9],[14,-2.6,1]],arms:{at:[4,5.8,2],elbow:[5.6,8,5],hand:[4.6,11,4]}},
  slime:{rig:'blob',coat:'#3e9e9a',root:[0,0],step:[9,12,16],from:[30,60],rings:[[0,7.84,2.6],[.68,7.28,1.32],[3.4,5.88,1.58],[6,4.06,.58],[7.4,2.04,.18]],top:8},
  wyrm:{rig:'serpent',coat:'#a8804e',root:[4.6,5],step:[16,18,22],from:[40,80],belly:'#d8c08a',dark:'#4e3a2a',
    // (along its line from its tail's tip to its head: [up, forward, across, deep]; the first stand: which ring its neck rises from)
    line:[[.7,-15,1.2,1.2],[1.4,-12,2.6,2.6],[2.2,-9,4.2,4.2],[2.9,-6,5.6,5.6],[3.5,-3,6.8,6.8],[4,0,7.8,7.8],[4.4,3.2,8.4,8.4],[7.4,5.8,8.4,8.4],[12,6.4,7.8,7.8],[16.6,5.8,7.2,7.2],[20.6,5.4,6.6,6.6],[23.8,6.4,6,6]],stand:6,
    head:[[24.8,6,5,5],[26,8,8.3,6.6],[25.8,10.4,7.25,5.6],[25.2,12.8,5.24,3.8],[24.8,14.4,3.4,2.4]],jaw:[[23.6,8.4,5,1.8],[23,11.4,3.8,1.5],[23.1,13.6,2,.9]]}
});

/* the eight-legged: its body on a joint of its own over a base that stands still, so its feet are set on the ground whatever it does:
   each leg two bones, turned out to its foot and bent up at the knee */
class EightRig3D extends BeastBody{
  get falls(){return PX.BEAST_DEATHS[this.L.beast]}
  build(K){
    const at=(p,y,z,x=0)=>this.joint(p,x,y,z),r=this.hip=at(null,...K.root),b=this.body=at(r,...K.root),D=this.detail>1;
    this.legs=[];
    for(const s of [-1,1])K.legs.forEach(([y,z,x,a,k,h,f],i)=>{
      const w=a*Math.PI/180*s,p=(q,u)=>[u,z+Math.cos(w)*q,s*x+Math.sin(w)*q],root=at(r,y,z,s*x),kn=p(k,h),knee=at(root,...kn),e=(a,b)=>Math.atan2(b,a),T=K.thick;
      this.legs.push({s,i,root,knee,w,y,z,x:s*x,f,l1:Math.hypot(k,h-y),l2:Math.hypot(f-k,h),e1:e(k,h-y),e2:e(f-k,-h)});
      this.rope(root,this.tone(1.25),[[y,z,s*x],kn],T[0],T[1]);
      this.near(()=>this.rope(root,this.tone(.25),[p(k-.8,h-.68),p(k+.28,h+.22)],T[1]*1.18,T[1]*1.1,3));
      this.rope(knee,this.tone(2),[kn,p((k+f)/2+.65,h*.55),p(f,0)],T[1],T[2])
    });
    const shell=K.tail&&!D?this.plates(K.body):K.body;
    this.tube(b,[this.tone(.45),this.tone(1.3),this.tone(2.3)],shell,0,[8,6,4]);
    if(K.abdomen)this.belly(K);if(K.tail)this.sting(K);if(K.arms)this.claws(K);
    this.tile=0;this.face(K);this.tile=UnitAtlas.linen;
    if(this.L.band){const t=pal(this.L.band),[y,z,w,d]=K.body[2];this.tube(b,[t[0],t[1],t[2]],[[y,z-.7,w+.5,d+.5],[y,z+.7,w+.5,d+.5]])}
  }
  plates(body){
    const rows=[body[0]];
    for(const [y,z,w,d] of body.slice(1,-1)){
      rows.push([y,z-.48,w*.91,d*.82],[y+.1,z,w*1.04,d*1.13])
    }
    return [...rows,body.at(-1)]
  }
  belly(K){
    const A=K.abdomen,j=this.back=this.joint(this.body,0,...A.at),c=K.mark[(this.L.v||0)%3],far=this.detail>1;
    this.tube(j,[this.tone(.42),this.tone(1.1),this.tone(1.9)],A.rows.slice().reverse());
    // Follow the two slopes of the abdomen, including the simpler distant shell.
    const [y,z,,d]=A.rows[2],h=y+d*(far?.36:.5)+.09;
    for(const s of [-1,1]){
      const drop=far?(s<0?1.3:1.76):(s<0?.8:1.16);
      const end=z+.12+s*2.26;
      this.skin(j,c,c,[[0,h,z+.12],[1.74,h-drop,end],[-1.74,h-drop,end]]);
      this.near(()=>this.skin(j,this.tone(.04),this.tone(.04),[[s*2.12,h-.26,z-.86],[s*3.54,h-1.88,z-.08],[s*2,h-.16,z+.39]]))
    }
  }
  // (the scorpion's tail, link by link up over its back, its sting at the end)
  sting(K){
    const P=K.tail;let p=this.body;this.tail=[];
    for(let i=0;i<P.length-1;i++){const [y,z,w]=P[i],[y1,z1,w1]=P[i+1],last=i===P.length-2;if(i<4){p=this.joint(p,0,y,z);this.tail.push(p)}
      if(last)this.rope(p,'#4a3428',[[y,z,0],[y+.55,z+1.34,0],[y1,z1+.48,0],[y1-2.1,z1+.76,0]],w*1.32,.08);
      else{const m=[(y+y1)/2,(z+z1)/2];this.tube(p,[this.tone(2),this.tone(1.2),this.tone(.7)],[[y,z,w*.75,w*.75],[...m,w*1.32,w*1.32],[y1,z1,w1*.75,w1*.75]],0,[6,6,4])}}
  }
  // (its claws: an arm out and forward, a pincer of two fingers)
  claws(K){
    const A=K.arms,m=([y,z,x],s)=>[y,z,s*x];
    this.arms=[-1,1].map(s=>{const a=m(A.at,s),e=m(A.elbow,s),h=m(A.hand,s),j=this.joint(this.body,a[2],a[0],a[1]);
      this.rope(j,this.tone(1.5),[a,e,h],1.84,1.52);
      const [y,z,x]=h;
      this.tube(j,[this.tone(.24),this.tone(1.1),this.tone(2)],[[y,z-.7,1.66,1.44],[y,z+1,4.32,3.2],[y,z+2.6,3.05,2.28]],x,[6,6,4]);
      for(const q of [-1,1]){
        const outer=q===s;
        this.rope(j,this.tone(outer?1.65:2.4),[[y,z+1.87,x+q],[y+.26,z+3.78,x+q*(outer?1.78:1.28)],[y+.48,z+(outer?5.92:5.32),x+q*.24]],outer?2.14:1.63,.11)
      }
      return{s,arm:j}
    })
  }
  face(K){
    const [y,z,w,d]=K.body.at(-2),b=this.body;
    this.near(()=>{for(const s of [-1,1]){
      const eye=(x,u,v,k)=>this.form(b,K.eyes,[[u-k*.55,k*.55,k*.54,s*x,v],[u,k,k,s*x,v],[u+k*.4,k*.52,k*.58,s*x,v]]);
      eye(w*.18,y+d*(K.abdomen?.33:.46),z+.88,K.abdomen?.96:.91);
      if(K.abdomen){
        eye(w*.34,y+d*.24,z+.53,.53);
        this.rope(b,this.tone(2.2),[[y,z+1,s*.76],[y-.94,z+1.92,s*.98]],1.55,1.22);
        this.rope(b,'#e1c59a',[[y-.85,z+1.88,s*.98],[y-1.6,z+2.38,s*.81],[y-2.35,z+2.13,s*.25]],.89,.06)
      }
    }})
  }
  // A leg with its foot at (x, y, z), its knee up.
  reach(l,x,y,z){
    const Q=this.turn||(this.turn=[0,1,2].map(()=>new THREE.Quaternion())),X=this.axX||(this.axX=new THREE.Vector3(1,0,0)),Y=this.axY||(this.axY=new THREE.Vector3(0,1,0)),dx=x-l.x,dz=z-l.z,h=Math.hypot(dx,dz),v=y-l.y,d=Math.max(Math.abs(l.l1-l.l2)+.05,Math.min(l.l1+l.l2-.05,Math.hypot(h,v))),b=Math.atan2(v,h),
      e1=b+Math.acos(Math.max(-1,Math.min(1,(l.l1*l.l1+d*d-l.l2*l.l2)/(2*l.l1*d)))),e2=Math.atan2(d*Math.sin(b)-l.l1*Math.sin(e1),d*Math.cos(b)-l.l1*Math.cos(e1)),a=h>.01?Math.atan2(dx,dz):l.w,
      p=(o,w,e,u)=>o.setFromAxisAngle(Y,w).multiply(Q[1].setFromAxisAngle(X,-e)).multiply(Q[2].setFromAxisAngle(Y,u));
    p(l.root.quaternion,a,e1-l.e1,-l.w);p(l.knee.quaternion,l.w,(e2-l.e2)-(e1-l.e1),-l.w)
  }
  // (a foot out along its leg's own way: k of where it stands, y up, z on)
  out(l,k=1,y=0,z=0){const q=l.f*k;this.reach(l,l.x+Math.sin(l.w)*q,y,l.z+Math.cos(l.w)*q+z)}
  // (its body moved up and on, pitched (+ head down), its tail's links each bent (+ forward), its claws raised and opened)
  pose(y,z,p,tail=0,claw=0,wide=0){
    const b=this.body,u=b.userData,h=this.hip.userData;b.position.set(0,u.y-h.y+y,u.z-h.z+z);b.rotation.set(p,0,0);this.back?.rotation.set(tail,0,0);
    this.tail?.forEach((j,i)=>j.rotation.set(tail*(i?1:.7),0,0));if(this.arms)for(const a of this.arms)a.arm.rotation.set(-claw*.8,a.s*wide*.7,0)
  }
  act(clip,t){
    const [what,how]=clip.split(':'),K=this.K,h=this.hip,turn=2*Math.PI*t,E=(a,b)=>beastEase(t,a,b),s=Math.sin(turn);h.position.set(0,h.userData.y,h.userData.z);h.rotation.set(0,0,0);
    if(what==='walk'||what==='trot'||what==='run'){
      const g=what==='walk'?0:what==='trot'?1:2,duty=[.6,.55,.5][g],reach=K.step[g]*duty;this.pose(-.2+.25*Math.cos(2*turn),0,0,.05*Math.sin(2*turn),.1,.08*s);
      for(const l of this.legs){const u=(t+((l.i+(l.s>0?1:0))%2)*.5+l.i*.04)%1,v=(u-duty)/(1-duty);u<duty?this.out(l,1,0,reach*(.5-u/duty)):this.out(l,1-.1*Math.sin(Math.PI*v),1.9*Math.sin(Math.PI*v),reach*(v*v*(3-2*v)-.5))}
    }else if(what==='atk'||what==='breath'||what==='leap'||what==='rear'){
      // (reared back on its hind legs, then down on him: a spider's forelegs, a scorpion's sting over its head)
      const w=what==='leap'?1:what==='rear'?t:E(0,.3),b=what==='atk'||what==='breath'?E(.32,.52):0,r=what==='atk'||what==='breath'?E(.64,1):0,up=w-b,go=b-r,tail=!!this.tail;
      this.pose((tail?.5:1.8)*up,-1.2*up+2.2*go,tail?-.08*up+.1*go:-.42*up+.12*go,tail?-.14*up+.34*go:.2*up,.55*up+.1*go,.35*up-.1*go);
      for(const l of this.legs)l.i===0&&!tail?this.reach(l,l.x+Math.sin(l.w)*l.f*(1-.35*up),9.5*up*(1-b)+.01,l.z+Math.cos(l.w)*l.f*(.75*up+1)+2.5*go):l.i===1&&!tail?this.out(l,1,3.2*up,2*up):this.out(l,1,0,0)
    }else if(what==='fall'){this.fall(how,E(0,.9));if(this.tail)this.settle(...this.tail)}
    else if(what==='hit'||what==='reel')this.thrown(what,how,t);
    else{const q=what==='rest'?1:0;this.pose(.25*s-1.4*q,0,0,.03*s,.08*s,.05*s);for(const l of this.legs)this.out(l,q?.85:1,0,0)}
  }
  // (struck, a of it, the blow's way x and z (beastrig3d.js BEAST_HURT): its body pressed down and thrown that way over its feet, its claws up)
  hurt(a,x,z){const b=this.body;this.pose(-1.2*a,1.6*z*a,.14*z*a,-.14*a,.55*a,.35*a);b.position.x=1.5*x*a;b.rotation.z=-.16*x*a;for(const l of this.legs)this.out(l,1,0,0)}
  /* dead: back, over onto its back, its legs drawn up over it; curl, down with its legs drawn in; limp, flat, its tail along the ground; splay, flat, its legs out */
  fall(how,v){
    const K=this.K,h=this.hip,y0=h.userData.y;
    if(how==='back'){
      h.position.y=y0+(K.flat+(this.tail?1.4:4)-y0)*v+3*Math.sin(Math.PI*v);h.rotation.z=Math.PI*v;this.pose(0,0,0,this.tail?.14*v:.1*v,-.3*v,.5*v);
      for(const l of this.legs){const a=(l.i&1?.1:-.1)*v;this.out(l,1-.52*v+a,-2.6*v+a*4,0)}return
    }
    const flat=(K.flat-y0)*v,curl=how==='curl';this.pose(flat,0,0,!this.tail?.12*v:curl?.32*v:-.58*v,-.2*v,curl?-.35*v:.25*v);
    for(const l of this.legs)this.out(l,curl?1-.5*v:how==='splay'?1+.3*v:1+.12*v,0,0)
  }
}

/* a slime: rings of points about its middle, every one a joint, so it is squashed, stretched and run flat as a skin is. Two corners to a
   point, rounded (each corner faces its own way), its tones running from its dark foot's lip to its light top; a gloss near its top */
class BlobRig3D extends BeastBody{
  get falls(){return PX.BEAST_DEATHS.slime}
  static N=7;
  // (how far up each ring faces, from its foot's lip to its cap)
  static UP=[.12,.25,.55,.95,1.3];
  build(K){
    const N=BlobRig3D.N,r=this.hip=this.joint(null,0,0,0),R=K.rings,U=BlobRig3D.UP;this.axis=new THREE.Vector3();
    this.pts=R.slice(1,4).flatMap(([y,w],k)=>Array.from({length:N},(_,i)=>{const a=i*2*Math.PI/N;return{i,a,w,y,k,j:this.joint(r,Math.sin(a)*w,y,Math.cos(a)*w)}}));
    const top=this.top={a:0,w:0,y:K.top,k:3,j:this.joint(r,0,K.top,0)};this.head=top.j;
    // (its rings of corners: each one's joint, its place, the way it faces, its tone)
    const spot=(j,a,w,y,e,c)=>({j,p:[Math.sin(a)*w,y,Math.cos(a)*w],n:[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],c}),q=Math.PI/N,
      tip=spot(top.j,0,0,K.top,1.57,this.tone(0));
    const rows=R.map(([y,w,t],k)=>Array.from({length:N*2},(_,i)=>{
      const j=k===4?top.j:this.pts[Math.max(0,k-1)*N+(i>>1)].j;
      const rim=k<2?1+.066*Math.cos(i*5*q)+.046*Math.sin(i*3*q):1;
      return spot(j,(i-.5)*q,w*rim,y,U[k],this.tone(t+(k===1?.33*Math.cos(i*5*q):0)))
    }));
    const face=(...v)=>this.tri(v.map(s=>s.j),v.map(s=>s.c),...v.map(s=>s.p),v.map(s=>s.n));
    rows.forEach((A,k)=>A.forEach((a,i)=>{const b=A[(i+1)%A.length],B=rows[k+1];if(!B)return face(a,b,tip);face(a,b,B[(i+1)%A.length]);face(a,B[(i+1)%A.length],B[i])}));
    // (glints on the cap and the side's colour on its crown)
    this.tile=0;
    const patch=(j,c,at,a,e,u,v)=>{const O=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],P=Array.from({length:8},(_,i)=>{const g=(i+.5)*Math.PI/4,x=Math.cos(g)*u,h=Math.sin(g)*v;return[at[0]+x*Math.cos(a)-h*Math.sin(a)*Math.sin(e)+O[0]*.16,at[1]+h*Math.cos(e)+O[1]*.16,at[2]-x*Math.sin(a)-h*Math.cos(a)*Math.sin(e)+O[2]*.16]});
      for(let i=2;i<8;i++)this.tri(j,c,P[0],P[i-1],P[i],[O,O,O])};
    for(const [i,u,v] of [[6,1.42,.7],[3,.82,.43],[5,.46,.34]]){
      const p=this.pts[2*N+i];
      patch(p.j,PX.mix(this.tone(0),'#fffde8',i===6?.86:.52),[Math.sin(p.a)*p.w,p.y,Math.cos(p.a)*p.w],p.a,U[3],u,v)
    }
    if(this.L.band)patch(top.j,pal(this.L.band)[1],[0,K.top,0],0,1.57,1.5,1.5)
  }
  // (each point's place: w how wide it is, h how high, up off the ground, on its top leant forward; wave: its rim run out unevenly; side: its top leant to its left)
  shape(w,h,up=0,on=0,wave=0,side=0){for(const p of [...this.pts,this.top]){const q=p.w*w*(1+wave*(p.k?0:[.05,.28,.12,.22,-.05,.14,0][p.i])),y=p.y*h,f=on*y/this.K.top;p.j.position.set(Math.sin(p.a)*q+side*y/this.K.top,up+y,Math.cos(p.a)*q+f);
    // (squashed, its faces turn up to the light)
    if(p.w){const e=BlobRig3D.UP[p.k+1];p.j.quaternion.setFromAxisAngle(this.axis.set(-Math.cos(p.a),0,Math.sin(p.a)),Math.atan(Math.tan(e)*w/h)-e)}}}
  act(clip,t){
    const [what,how]=clip.split(':'),s=Math.sin(2*Math.PI*t),E=(a,b)=>beastEase(t,a,b);this.hip.position.set(0,0,0);this.hip.rotation.set(0,0,0);
    if(what==='walk'||what==='trot'||what==='run'){const high=what==='walk'?1.4:3,a=Math.max(0,s),b=Math.max(0,-s);this.shape(1-.1*a+.14*b,1+.16*a-.26*b,high*a,1.4*Math.cos(2*Math.PI*t))}
    else if(what==='atk'||what==='breath'){const w=E(0,.3),b=E(.3,.5),r=E(.62,1),u=w-b,g=b-r;this.shape(1+.16*u-.14*g,1-.3*u+.3*g,0,-1.4*u+3*g)}
    else if(what==='leap')this.shape(.9,1.12,0,1);else if(what==='hit'||what==='reel')this.thrown(what,how,t);else if(what==='rear')this.shape(1+.18*t,1-.3*t,0,-1.5*t);
    else if(what==='fall'){const v=E(0,.9);how==='sag'?this.shape(1+.05*v,1-.78*v,.4*v,0,1.4*v):how==='burst'?this.shape(1+.3*v,1+.5*Math.sin(Math.PI*v)-.94*v,.4*v,0,v):this.shape(1+.12*v,1-.9*v,.4*v,0,1.9*v)}
    else this.shape(1+.025*s,1-.05*s)
  }
  // (struck: squashed, its top thrown the blow's way)
  hurt(a,x,z){this.shape(1+.22*a,1-.32*a,0,2.2*z*a,0,2.2*x*a)}
}

/* a wyrm: one skin from its tail's tip to its neck, a joint to each ring of it, the tail lying behind it, the neck reared; its head,
   its jaw and its frill. It goes by the waves that run down it */
class SerpentRig3D extends BeastBody{
  get falls(){return PX.BEAST_DEATHS.wyrm}
  build(K){
    const L=K.line,n=K.stand,at=(p,r)=>this.joint(p,0,r[0],r[1]),T=t=>this.tone(t),D=K.dark,J=[],r=this.hip=at(null,L[n]);J[n]=r;
    this.tail=[];this.neck=[];for(let i=n-1;i>=0;i--){J[i]=at(J[i+1],L[i]);J[i].rotation.order='YXZ';this.tail.push(J[i])}for(let i=n+1;i<L.length;i++){J[i]=at(J[i-1],L[i]);this.neck.push(J[i])}
    this.head=at(J.at(-1),K.head[0]);this.jaw=at(this.head,K.jaw[0]);
    this.tube(r,[T(1.2),T(.4),K.belly],L.map((q,i)=>[...q,0,J[i]]),0,[8,8,8]);this.tube(this.head,[T(1.1),T(.4),T(1.2)],K.head,0,[8,6,4]);this.tube(this.jaw,K.belly,K.jaw,0,[6,4,4]);
    // (its spines, its frill, its eyes, its teeth)
    for(let i=2;i<L.length;i+=this.detail>1?3:1){const [y,z,w,d]=L[i],a=L[i-1],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[1]-a[1])/l,v=-(b[0]-a[0])/l,q=d/2;this.rope(J[i],D,[[y+u*q*.9,z+v*q*.9,0],[y+u*(q+1.8)-.6*(1-u),z+v*(q+1.8)-.8*u,0]],1.48,.11,3)}
    this.tile=0;for(const s of [-1,1])this.frill(s);
    this.tile=UnitAtlas.linen;
    if(this.L.band){const t=pal(this.L.band),[y,z,w,d]=L.at(-2);this.tube(J.at(-2),t[1],[[y-.8,z,w+.6,d+.6],[y+.8,z,w+.6,d+.6]])}
  }
  frill(s){
    const D=this.K.dark,T=t=>this.tone(t);
    const root=[s*2.7,25.5,8.6],tips=[[s*3.96,30.54,3.28],[s*7.06,28.62,3.86],[s*6.92,24.72,4.25],[s*4.54,21.84,5.24]];
    for(let i=0;i<tips.length;i++){
      const [x,y,z]=tips[i];
      this.rope(this.head,D,[[26.8-i*.65,8,s*2.36],[y,z,x]],1.42,.09,3);
      if(i){
        if(this.detail>1)this.skin(this.head,D,D,[root,tips[i-1],tips[i]]);
        else{
          const edge=tips[i-1].map((v,k)=>(v+tips[i][k])*.39+root[k]*.22);
          this.skin(this.head,T(1.65),T(.74),[root,tips[i-1],edge]);
          this.skin(this.head,T(.74),T(1.65),[root,tips[i],edge])
        }
      }
    }
    this.near(()=>{
      this.predatorEye(s,[27.34,10.14,3.02],1.34,'#ffae42');
      for(const [y,z,x] of [[24.32,13.46,1.54],[24.16,12,2.08]])
        this.rope(this.head,'#efe8d8',[[y,z,s*x],[y-1.86,z-.28,s*x*.84]],.94,.08,3)
    })
  }
  // (its neck bent (+ forward and down), its head turned back up by nod, its jaw open; its tail's waves: how wide, where in them)
  coil(bend,nod,open,wide,phase,lift=0){
    const n=this.neck.length,h=this.hip;h.position.set(0,h.userData.y+lift,h.userData.z);h.rotation.set(0,0,0);this.neck.forEach((j,i)=>j.rotation.set(bend/n,wide*.12*Math.sin(phase+i*.7),0));this.head.rotation.set(nod,0,0);this.jaw.rotation.set(open,0,0);
    this.tail.forEach((j,i)=>j.rotation.set(0,wide*Math.sin(phase-i*.95)*(i?1:.6),0))
  }
  act(clip,t){
    const [what,how]=clip.split(':'),turn=2*Math.PI*t,s=Math.sin(turn),E=(a,b)=>beastEase(t,a,b);
    if(what==='walk'||what==='trot'||what==='run')this.coil(.28+.06*Math.sin(2*turn),-.24,0,.42,-turn);
    else if(what==='atk'||what==='breath'){const w=E(0,.32),b=E(.32,.52),r=E(.64,1),u=w-b,g=b-r;this.coil(-.55*u+1.25*g,.35*u-.62*g,.65*(E(.1,.4)-E(.5,.62)),.22,0)}
    else if(what==='leap')this.coil(.9,-.5,.5,.2,0);else if(what==='hit'||what==='reel')this.thrown(what,how,t);else if(what==='rear')this.coil(-.6*t,.4*t,.3*t,.25,1);
    else if(what==='fall'){this.fall(how,E(0,.9));for(const L of [[...this.neck,this.head],this.tail])this.lift(L[0],L.slice(2))}else this.coil(.05*s,-.06*s,0,.26+.02*s,.6+.1*s)
  }
  // (struck: its neck thrown the blow's way, its jaws open)
  hurt(a,x,z){this.coil(.55*z*a,-.45*z*a,.3*a,.26,.6);const n=this.neck.length;for(const j of this.neck)j.rotation.y+=.6*x*a/n}
  /* dead: flat, its neck down along the ground; belly, rolled over, its pale side up; arch, its back humped, its head down */
  fall(how,v){
    const N=this.neck,h=this.hip,b=how==='arch'?[.75,.55,.25,-.05,-.1]:how==='belly'?[1.3,.35,.02,-.06,-.02]:[1.05,.3,.02,-.08,-.03];this.coil(0,.15*v,.25*v,.3,1.4+how.length*.4);
    N.forEach((j,i)=>j.rotation.set((b[i]||0)*v,(how==='flat'?.16:-.12)*v*(i&1?1:.4),0));
    if(how==='arch'){h.position.y+=2.2*v;this.tail[0].rotation.x=-.45*v;this.tail[1].rotation.x=-.1*v;this.tail[2].rotation.x=.3*v;this.tail[3].rotation.x=.2*v;this.head.rotation.x=-.35*v}
    else h.position.y-=.3*v;if(how==='belly'){h.rotation.z=Math.PI*.92*v;h.position.y+=.8*v}
  }
}
const BEAST_RIGS={eight:EightRig3D,blob:BlobRig3D,serpent:SerpentRig3D};
// (a beast's rig, by its kind's; its bones': bones3d.js)
const beastRig=(L,o)=>new (BEAST_RIGS[L.rig||BEASTS3D[L.beast].rig]||BeastRig3D)(L,o);
