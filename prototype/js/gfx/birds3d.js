'use strict';
/* ---------- the birds in 3D (the owner, 2026-12-22: "Ok go for the caravan ox, pets and birds"): the ambient ones (ambient.js), your
   pets (pets.js) and the carrion birds (carrion.js), each a small body more in the men's own mesh (unit3d.js). A species has two:
   standing, its wings shut on its back, and flying, its wings on two joints a side. Their colours are their pictures' (ambient.js
   AMB_LOOK.pal), their size and their wingbeat too. Drawn only; off (WORLD3D.units.birds false), or so far off that everyone is his
   plain body, they are the pictures they were ---------- */
/* a species, in px of a body made about a hen's size: size, how much of that it is; body [up, long, broad, deep]; neck, head [up,
   forward, how thick]; bill [long, thick, hooked down]; tail [long, wide, its end: + a wedge, - a fork]; leg how thick; flying: fly
   [its neck's and its head's place then (left out: as it stands)], span tip to tip, chord its wing's depth, tip its wing's end
   (point, round, or how many fingers), soar [its arm, its hand raised, gliding], beat how far it beats (rad), feet: how far they trail */
const BIRDS3D={
  sparrow:{size:.44,body:[3.9,6,3.7,3.8],neck:[4.8,1.8],head:[6.4,2.9,2.9],bill:[1.3,1.1],tail:[3.4,1.6,-.3],leg:.5,span:13,chord:4,tip:'round',soar:[.1,0],beat:.95},
  pigeon:{size:.56,body:[4.2,7.2,4.2,4.4],neck:[5.6,2.4],head:[7.8,3.5,2.5],bill:[1.5,.8],tail:[4,2.4,.3],leg:.6,span:14.5,chord:4.4,tip:'point',soar:[.22,.1],beat:.85},
  crow:{size:.66,body:[4.4,7.6,3.9,4.1],neck:[5.6,2.7],head:[7.5,4.2,2.8],bill:[2.6,1.2],tail:[4.4,2.4,.4],leg:.7,span:15,chord:4.6,tip:4,soar:[.12,.08],beat:.7},
  raven:{size:.78,body:[4.4,7.8,4.1,4.3],neck:[5.6,2.7],head:[7.4,4.3,3.1],bill:[3.1,1.5,.5],tail:[5,2.4,1.4],leg:.75,span:16,chord:4.8,tip:4,soar:[.1,.1],beat:.65},
  gull:{size:.74,body:[4,8,3.6,3.8],neck:[5,2.8],head:[6.8,4.2,2.6],bill:[2.4,.9,.3],tail:[3.4,2,0],leg:.6,span:18,chord:3.4,tip:'point',soar:[.24,-.2],beat:.6},
  owl:{size:.72,body:[4.6,6.2,4.6,5],neck:[6.4,1.6],head:[8.4,2.2,4.2],bill:[.9,.9,.6],tail:[2.6,2.6,0],leg:1,face:'#f2ead8',fly:[[4.8,2.4],[5,4]],span:14.5,chord:5.4,tip:'round',soar:[.12,.04],beat:.6},
  vulture:{size:1.15,body:[5,9,5,5],neck:[6,3.4],head:[7.6,6,2],bill:[2.4,1.1,.8],tail:[4.2,3.4,.2],leg:.9,hunch:true,fly:[[5.4,4],[5.4,5.8]],span:21,chord:5.4,tip:5,soar:[.2,.12],beat:.45},
  heron:{size:.84,body:[7.6,7.6,3.4,3.8],neck:[8.8,2.6],head:[14.4,4.6,1.7],bill:[4,.8],tail:[2.4,1.8,0],leg:.55,long:true,fly:[[8.4,3.2],[9.2,4.4]],span:19,chord:4.8,tip:'round',soar:[.12,-.22],beat:.5,feet:5.4},
  duck:{size:.72,body:[3.6,8.4,4.8,4.2],neck:[4.8,3],head:[7.4,4.2,2.9],bill:[2.3,1.5],tail:[2.6,2.4,0],leg:.8,fly:[[4.4,4.4],[5,7]],span:13.5,chord:3.4,tip:'point',soar:[.1,0],beat:.7},
  bat:{size:.5,body:[4,3.4,2.2,2.2],neck:[4.2,1],head:[4.6,2.2,2],tail:[.8,1,0],span:12.5,chord:4,skin:true,soar:[.1,0],beat:1}
};
/* the numbers: turn, how fast one comes round to the way it goes (a second); ease, how fast one in the air rises with the ground under it (a
   second: over a cliff's edge it climbs, it does not leap); sink, how much of its depth a swimmer has under water; wade, how much
   of a wader's legs at most; far px: gone further in a frame, it was set down there */
const BIRD3D={turn:7,ease:2.5,sink:.28,wade:.8,far:40};
// (its clips: a beast's, and gliding, its wings shut between beats, afloat, at its food (long: carrion birds, most of the time), at its feathers)
const BIRD_CLIPS={...BEAST_CLIPS,soar:[1,1],tuck:[1,1],swim:[8,1],peck:[18,1],preen:[8,1]};

class FlyerRig3D extends BirdRig3D{
  kind(L){return BIRDS3D[L.sp]}
  get clips(){return BIRD_CLIPS}
  get falls(){return ['back']}
  build(K,L){
    const P=AMB_LOOK.pal[L.sp],[y,l,w,d]=K.body,air=!!L.air,[N,H]=air&&K.fly||[K.neck,K.head],[ny,nz]=N,[hy,hz]=H,hd=K.head[2],belly=P.light||P.collar||PX.mix(P.body,'#ffffff',.18),r=this.hip=this.joint(null,0,y,0),
      back=K.skin?P.body:PX.mix(P.body,P.wing,.6);
    this.air=air;this.head=this.joint(r,0,ny,nz);this.tail=this.joint(r,0,y+d*.1,-l*.4);
    this.tube(r,[back,P.body,belly],[[y+d*.14,-l*.5,w*.34,d*.34],[y+d*.04,-l*.28,w*.8,d*.78],[y,l*.04,w,d],[y+d*.04,l*.3,w*.82,d*.84],[y+d*.12,l*.47,w*.42,d*.46]],0,[8,6,4]);
    this.crown(K,P,[ny,nz],[hy,hz],hd,w,d);this.tile=this.coatTile;this.brush(K,P,y,l,d,air);this.stilts(K,P,y,l,w,d,air);
    if(air)this.wings=this.spread(K,P,y,l,w,d);else if(!K.skin)this.shut(K,P,y,l,w,d)
  }
  // (its neck, its head, its bill, its eyes; what is its own: a collar, a crest, an owl's face, a bat's ears)
  crown(K,P,[ny,nz],[hy,hz],hd,w,d){
    const h=this.head,neck=P.collar&&K.long?P.collar:K.hunch?PX.mix(P.head,P.body,.35):P.head,thin=K.long?.62:1;
    this.tube(h,neck,K.long&&!this.air?[[ny-.4,nz-.4,w*.6,d*.6],[ny+2,nz+.9,hd*.8,hd*.85],[hy-2.2,hz-1.5,hd*.62,hd*.66],[hy-.3,hz-.4,hd*.7,hd*.75]]:[[ny-.4,nz-.4,w*.62,d*.62],[(ny+hy)/2,(nz+hz)/2,hd*.86*thin+w*.08,hd*.86*thin+d*.08],[hy-.2,hz-.2,hd*.8,hd*.82]],0,[6,6,4]);
    this.tube(h,P.head,[[hy+.05,hz-hd*.52,hd*.5,hd*.52],[hy+.15,hz,hd*.96,hd],[hy-.05,hz+hd*.48,hd*.5,hd*.52]],0,[6,6,4]);
    if(P.collar&&!K.long)this.tube(h,P.collar,[[(ny+hy)/2-.45,(nz+hz)/2-.3,hd,hd],[(ny+hy)/2+.35,(nz+hz)/2+.1,hd*.94,hd*.94]],0,[6,6,4]);
    if(K.hunch)this.near(()=>this.tube(h,PX.mix(P.lit,'#ffffff',.3),[[ny-.5,nz-.5,w*.78,d*.78],[ny+.5,nz+.4,w*.66,d*.66]],0,[6,6,4]));
    this.tile=0;
    if(K.bill){const [b,t,q=0]=K.bill,z=hz+hd*.4;this.rope(h,P.bill,[[hy-.1,z,0],[hy-.2,z+b*.65,0],[hy-.3-q*1.6,z+b,0]],t,t*.3)}
    if(K.face)this.near(()=>{for(const s of [-1,1])this.box(h,K.face,s*hd*.24,hy+.1,hz+hd*.44,hd*.44,hd*.6,.3)});
    if(P.crest)this.near(()=>this.rope(h,P.crest,[[hy+hd*.42,hz+.4,0],[hy+hd*.5,hz-hd*.6,0],[hy,hz-hd*1.6,0]],.7,.2));
    if(K.skin)for(const s of [-1,1])this.rope(h,P.wing,[[hy+.5,hz-.2,s*.6],[hy+2.2,hz-.4,s*1]],.9,.2);
    this.near(()=>{const f=K.face?hz+hd*.52:hz+hd*.2,x=K.face?hd*.24:hd*.48;for(const s of [-1,1])this.box(h,'#14100c',s*x,hy+.3,f,hd*.13,hd*.2,hd*.2)})
  }
  // (its tail: a flat fan, broader as it flies)
  brush(K,P,y,l,d,air){
    const [n,w,e]=K.tail,z=-l*.4,q=w*(air?.72:.42),a=y+d*.16,b=a-(air?0:n*.16),p=(x,u)=>[x,a+(b-a)*u,z-n*u],under=PX.mix(P.tip,'#ffffff',.14);
    for(const h of [0,.35])this.skin(this.tail,P.tip,under,[p(-w*.28,0),p(w*.28,0),p(q,1-Math.max(0,e)*.25),p(0,1+e*.25),p(-q,1-Math.max(0,e)*.25)].map(([x,u,v])=>[x,u-h,v]).reverse())
  }
  // (its legs: under it, three toes before and one behind; drawn up as it flies, a heron's out behind it)
  stilts(K,P,y,l,w,d,air){
    this.legs=[];if(!K.leg)return;const c=P.legs,t=K.leg;
    for(const s of [-1,1]){const x=s*w*.24,j=this.joint(this.hip,x,y-d*.3,-.2);this.legs.push(j);
      if(air){if(K.feet)this.rope(j,c,[[y-d*.2,-l*.35,x*.6],[y-d*.1,-l*.42-K.feet,x*.5]],t,t*.6);else this.near(()=>this.rope(j,c,[[y-d*.46,-.2,x],[y-d*.44,-l*.34,x]],t,t*.6));continue}
      this.rope(j,c,[[y-d*.3,-.2,x],[y*.42,-.6,x],[.3,-.1,x]],t*1.2,t);
      for(const q of this.detail>1?[0]:[-.9,0,.9])this.rope(j,c,[[.3,-.3,x],[.15,1.6,x+q]],t*.8,t*.4)}
  }
  // (its wings shut on its back, their ends over its tail)
  shut(K,P,y,l,w,d){
    for(const s of [-1,1]){this.tube(this.hip,[P.lit,P.wing,P.wing],[[y+d*.12,l*.3,.6,d*.36],[y+d*.12,l*.06,.9,d*.62],[y+d*.18,-l*.32,.7,d*.4],[y+d*.2,-l*.62,.3,.5]],s*w*.45,[6,4,4]);
      this.near(()=>{this.tube(this.hip,P.tip,[[y+d*.16,-l*.36,.5,d*.3],[y+d*.18,-l*.76,.2,.4]],s*w*.4,[4,4,4]);if(P.speculum)this.box(this.hip,P.speculum,s*(w*.45+.42),y+d*.02,-l*.2,.2,d*.22,l*.2)})}
  }
  // (its wings spread flat to its sides: a forearm and a hand, a bat's of skin)
  spread(K,P,y,l,w,d){
    const x=w*.3,z=l*.24,yy=y+d*.24,c=K.chord,a=(K.span/2-x)*.44,h=(K.span/2-x)*.56,far=this.detail>1,top=P.wing,under=PX.mix(P.wing,'#ffffff',K.skin?0:.2),tip=P.tip;
    return [-1,1].map(s=>{
      const arm=this.joint(this.hip,s*x,yy,z),hand=this.joint(arm,s*(x+a),yy,z+c*.12),p=([u,v],q=0)=>[s*(x+u),yy+q,z+v*c],skin=(j,t,b,R,q)=>this.skin(j,s>0?t:b,s>0?b:t,R.map(r=>p(r,q)));
      const W=[a,.12],T=[a,K.skin?-.55:-.88];
      skin(arm,top,under,K.skin?[[0,0],W,T,[a*.5,-.7],[0,-.95]]:[[0,0],W,T,[0,-1]]);
      if(K.skin){skin(hand,top,under,[W,[a+h,-.2],[a+h*.72,-.5],[a+h*.45,-.95],T]);this.rope(hand,P.body,[[yy,z+.12*c,s*(x+a)],[yy,z-.2*c,s*(x+a+h)]],.5,.2)}
      else if(typeof K.tip==='number'){
        const n=far?2:K.tip,m=h*.52,e=v=>[a+m,.08+(-.8-.08)*v];skin(hand,top,under,[W,e(0),e(1),T]);
        // (its long feathers, apart: a crow's, a vulture's)
        for(let i=0;i<n;i++){const u=i/n,v=(i+.86)/n,g=.2-1.25*(i/(n-1)),L=(h-m)*(1-.16*Math.abs(i/(n-1)-.3)),q=[Math.cos(g)*L,Math.sin(g)*L/c],A=e(u),B=e(v);skin(hand,tip,under,[A,[A[0]+q[0],A[1]+q[1]],[B[0]+q[0]*.93,B[1]+q[1]*.93],B])}
      }else{
        const R=K.tip==='round'?[W,[a+h*.62,.1],[a+h*.94,-.16],[a+h,-.42],[a+h*.86,-.74],[a+h*.4,-.96],T]:[W,[a+h*.5,.02],[a+h,-.5],[a+h*.62,-.66],T];skin(hand,top,under,R);
        // (a gull's dark ends, everyone's darker rim)
        this.near(()=>{const D=K.tip==='round'?[[a+h*.8,.0],[a+h*.95,-.17],[a+h*1.01,-.42],[a+h*.86,-.76],[a+h*.7,-.6]]:[[a+h*.66,-.13],[a+h*1.01,-.5],[a+h*.66,-.65]];for(const q of [.06,-.06])skin(hand,tip,tip,D,q)})
      }
      this.near(()=>{if(!K.skin)skin(arm,P.lit,under,[[0,.02],W,[a,-.2],[0,-.34]],.07);if(P.speculum)skin(arm,P.speculum,under,[[a*.35,-.62],[a*.98,-.6],[a*.98,-.86],[a*.35,-.92]],.08)});
      this.rope(arm,P.lit,[[yy,z,s*x],[yy,z+.12*c,s*(x+a)]],d*.16,d*.11);return{s,arm,hand}
    })
  }
  // (its wings raised: its arm, its hand on from it; back, swept so far)
  flap(a,h,back=0,fold=0){for(const {s,arm,hand} of this.wings||[]){arm.rotation.set(0,s*back,s*a,'YZX');hand.rotation.set(0,s*fold,s*h)}}
  act(clip,t){
    const [what,how]=clip.split(':'),K=this.K,h=this.hip,turn=2*Math.PI*t,s=Math.sin(turn),c=Math.cos(turn),y=h.userData.y,E=(a,b)=>beastEase(t,a,b);
    // (down (0 to 1), its feet where they stand)
    const bow=(k,lean,nod)=>{h.rotation.x=lean*k;this.legs.forEach(l=>l.rotation.x=-lean*k);this.head.rotation.x=nod*k};
    if(what==='swim'||what==='peck'||what==='preen'||this.air){h.position.set(0,y,0);h.rotation.set(0,0,0);this.head.rotation.set(0,0,0);this.tail.rotation.set(0,0,0);for(const l of this.legs)l.rotation.set(0,0,0);this.flap(...K.soar)}else return super.act(clip,t);
    if(this.air){
      if(what==='tuck'){this.flap(-.1,0,1.25,.5);h.rotation.x=.1}
      else if(what!=='soar'){const q=K.beat;this.flap(q*(.12+c),q*.75*Math.cos(turn-1.1),.1*s);h.position.y=y-K.body[3]*.12*c;h.rotation.x=-.04-.05*s}
    }else if(what==='swim'){h.position.y=K.body[3]*(.5-BIRD3D.sink)+.12*s;for(const l of this.legs)l.rotation.x=1.45;this.head.rotation.x=.06*c;h.rotation.x=.03*s}
    else if(what==='preen'){this.head.rotation.set(.5+.12*Math.sin(2*turn),2.3,0);h.rotation.x=-.06}
    else{
      // (at its food: down the first third of the time, or all but that, tapping or tearing at it; between, up and looking round)
      const k=how==='long'?beastEase(t,.3,.4)-beastEase(t,.93,1):beastEase(t,0,.07)-beastEase(t,.27,.34),tap=k*Math.sin(t*Math.PI*2*(how==='long'?6:9)),[ny,nz]=K.neck,[hy,hz]=K.head;
      // (as far as its bill reaches the ground, its body tipped lean)
      const lean=K.long?.5:.62,R=Math.hypot(hy-ny,hz-nz+K.head[2]*.4+K.bill[0]),a0=Math.atan2(hy-ny,hz-nz+K.head[2]*.4+K.bill[0]),root=y+(ny-y)*Math.cos(lean)-nz*Math.sin(lean),nod=a0+Math.asin(Math.max(-1,Math.min(1,(root-.35)/R)))-lean;
      bow(k,lean,nod-.12+.12*tap);this.head.rotation.y=(1-k)*.6*Math.sin(turn*2+1)
    }
  }
}
BEAST_RIGS.flyer=FlyerRig3D;

// what a scene's small life shares, the birds and the critters (critters3d.js): each put among its men, kept by which way it has gone
class SmallLife3D{
  constructor(men){this.men=men;this.going=new WeakMap()}
  // (on: they are models at all)
  get on(){return true}
  // One of them, L its look: true if it stands (its picture only from far out (distant), not for a slow frame: the owner, 2026-12-24,
  // "check whether the encounter and all other sprites are in 3d"). dir the way it faces, a how much of it shows, up px over the ground under it, k the scene's px to its own.
  lay(L,x,y,z,k,dir,clip,t,a=1,up=0){
    const M=this.men,g=M.sig;if(!M.on||M.distant||!this.on||!M.put(L,0,x,y+up,z,k,dir,clip,t,clip,t))return false;
    // (no shadow of its own: so small and so quick it flickered (WORLD3D.shade.men small); a flyer's soft one on the ground is ambient.js ambientFlat's)
    const d=M.data,j=M.j;d[j+10]=0;d[j+12]*=a;d[j+19]=up;M.sig=g;return true
  }
  // (one's record: where it was, the way it faces)
  rec(who,x,z){const now=performance.now()/1000;let s=this.going.get(who);if(!s||Math.hypot(x-s.x,z-s.z)>BIRD3D.far)this.going.set(who,s={x,z,d:null,y:null,t:now});s.dt=Math.min(.1,now-s.t);s.t=now;return s}
  // (come round to the way it goes; not going, to the way given)
  turn(s,x,z,to,rate=BIRD3D.turn){
    const u=x-s.x,v=z-s.z;if(Math.hypot(u,v)>.12){to=s.to=Math.atan2(v,u);s.x=x;s.z=z}else if(to==null)to=s.to??0;
    if(s.d==null)return s.to==null&&to===0?0:s.d=to;const q=Math.PI*2,a=((to-s.d)%q+q*1.5)%q-Math.PI;return s.d+=a*Math.min(1,s.dt*rate)
  }
}

// a scene's birds: put each frame among its men (unit3d.js Units3D birds)
class Birds3D extends SmallLife3D{
  constructor(men){super(men);this.flown=new Set()}
  get on(){return WORLD3D.units.birds}
  static LOOKS=new Map();
  static look(sp,air){const k=sp+(air?'^':'');let L=this.LOOKS.get(k);if(!L)this.LOOKS.set(k,L={beast:'bird '+k,rig:'flyer',sp,air:!!air,coat:AMB_LOOK.pal[sp].body,ramp:true,size:BIRDS3D[sp].size});return L}
  // (those of the scene drawn now, the map's or a field's own; null in the 2D view)
  static get scene(){if(typeof World3D==='undefined')return null;const t=B&&!B.world?World3D.F3?.on&&World3D.F3.tape:World3D.live()&&World3D.tape;return t&&t.units?.birds||null}
  // (is who, in the air, a model this frame: its picture is not to be drawn)
  static has(who){return !!this.scene?.flown.has(who)}
  begin(){this.flown.clear()}
  // (its wingbeat at its clock t (ambient.js ambBeat: its bouts, its glides): its clip, how far through it)
  static beat(sp,t){
    const o=AMB_LOOK.air[sp],G=this.G||(this.G={});if(reducedMotion()||((t%o.bout)+o.bout)%o.bout/o.bout>=1-o.glide){G.clip=o.rest===3?'tuck':'soar';G.t=0}else{G.clip='fly';G.t=t*o.rate/(o.seq?.length||3)}return G
  }
  // One bird: true if it stands (lay).
  put(sp,air,...o){return this.lay(Birds3D.look(sp,air),...o)}
  // One in the air, over the ground at (x, z), base its height there, alt px up; its picture's clock t.
  fly(who,sp,x,z,base,alt,k,t,a){
    if(!BIRDS3D[sp]||a<=0)return false;const s=this.rec(who,x,z),G=Birds3D.beat(sp,t);s.y=s.y==null?base:s.y+(base-s.y)*Math.min(1,s.dt*BIRD3D.ease);
    // (never into the ground, and as it comes down, on it)
    const up=this.men.line(alt),y=Math.max(base,alt<8?base+(s.y-base)*alt/8:s.y);if(!this.put(sp,true,x,y,z,k,this.turn(s,x,z),G.clip,G.t,a,up))return false;this.flown.add(who);return true
  }
  // the map's in the air (ambient.js ambientAir): fading in inside your sight's edge
  air(){
    const S=yourSight(),k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale;
    ambFlyers((x,y,alt,s,a,sp,t,who)=>{a*=ambEdge(S,x,y);if(a>0)this.fly(who,sp,x,y,liftAt(x,y),alt,k,t,a)})
  }
  // a field's own (ambient.js ambientBattle, as it left them last frame), up its ground's height
  field(up){
    const S=AMBV.bt;if(!AMBIENT.on||!S||S.b!==B)return;
    for(const b of S.list)if(b.t>b.d)this.fly(b,'pigeon',b.x,b.y,up(b.x,b.y),b.alt,1,b.t+b.ph,ambBurstA(b));
    for(const b of S.meal?S.meal.birds:[])if(b.air)this.fly(b,b.sp,b.x,b.y,up(b.x,b.y),b.alt,1,b.t+b.ph,b.alpha);else if(this.feeds(b,b.x,b.y,up(b.x,b.y),1))this.flown.add(b)
  }
  // (a carrion bird down on the fallen: tearing at it, or hopping round it)
  feeds(b,x,z,y,k){const go=!!b.hop;return this.put(b.sp,false,x,y,z,k,this.turn(this.rec(b,x,z),x,z,b.dir<0?Math.PI-.5:.5),go?'walk':'peck:long',go?b.t*3:(b.t*2.2+b.ph)/3,b.alpha)}
  /* one on the ground, of the entry the figures are drawing (World3D.now), dx, dz from its foot: o {clip, t, face (-1 left), ph (its own:
     none stands quite as the next), a, alt (px up: in its roost), swim}. False: its picture is drawn */
  static ground(who,sp,dx,dz,o){const b=ctx.__tape?.units?.birds,n=typeof World3D!=='undefined'&&World3D.now;return !!b&&!!n&&!!BIRDS3D[sp]&&b.down(n,who,sp,dx,dz,o)}
  // (a carrion bird on the map's fallen)
  static onBody(b){const m=ctx.__tape?.units?.birds,n=typeof World3D!=='undefined'&&World3D.now;return !!m&&!!n&&!!BIRDS3D[b.sp]&&m.feeds(b,n.footX,n.footZ,n.up,WORLD_BATTLE.sprite/WORLD_BATTLE.scale)}
  down(n,who,sp,dx,dz,o){
    const M=this.men,x=n.footX+dx,z=n.footZ+dz,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,K=BIRDS3D[sp],v=.25+.75*Math.sin((o.ph||0)*3),top=liftAt(x,z);
    let y=o.swim?top:n.up+(dx||dz?M.up(x,z)-M.up(n.footX,n.footZ):0),wet=0;
    // (a wader: its feet under water as deep as its legs let it)
    if(!o.swim&&!o.alt&&y<top-.05&&bed3(x,z)>0){wet=Math.min(top-y,K.neck[0]*.6*BIRD3D.wade*k*K.size);y=top-wet}
    if(!this.put(sp,false,x,y,z,k,this.turn(this.rec(who,x,z),x,z,o.face<0?Math.PI-v:v),o.clip,reducedMotion()&&o.clip!=='walk'?.6:o.t,o.a??1,M.line(o.alt||0)))return false;
    if(wet)M.wade(wet);return true
  }
}
