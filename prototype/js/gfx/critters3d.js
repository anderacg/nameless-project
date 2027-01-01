'use strict';
/* ---------- the small life on the ground and in the water in 3D (the owner, 2026-12-22: "Ok go for the hares, squirrels, lizards,
   butterflies and fish"): the ambient ones (ambient.js), each a small body more in the men's own mesh (unit3d.js), as the birds are
   (birds3d.js). The hare is the wild game's (wildrig3d.js); the squirrel, the lizard, the butterfly and the fish have a rig each
   here. Their colours are their pictures' (AMB_LOOK.pal, AMB_PAL), their size too. Drawn only; off (WORLD3D.units.critters false), or
   zoomed far out, they are the pictures they were ---------- */
/* a kind: rig; size, how much of its body's px it is; stride, map px it covers in a bound (or a step of all four feet); hop, map px it
   rises in one; beat, a butterfly's wingbeats a second; leap [across, high], map px of a fish's; deep, how far up a fish its water is,
   px of its body, as it comes out; arch, rad its nose is up or down at the ends of its leap; dip: how fast a hare puts its head down
   to graze and up (a second); turn: how fast one comes round (a second) */
const CRITTERS3D={
  hare:{size:.66,stride:15,hop:2.4,dip:1.6},
  squirrel:{rig:'squirrel',size:.52,stride:9,hop:1.3},
  lizard:{rig:'lizard',size:.4,stride:6,hop:0},
  fly:{rig:'butterfly',size:.42,beat:4.6},
  fish:{rig:'fish',size:.62,leap:[2.6,4.4],deep:3.4,arch:1.05}
};
const CRITTER3D={turn:13};
// (the ambient hares: the wild one's shape, in their own coats)
for(const [k,pale] of [['hare','#ece4d4'],['snowhare','#ffffff']])BEASTS3D[k]=beastWhole(wildShape({...WILD3D.w_hare,pale}));
// (their clips: sitting, going, on the wing, out of the water)
const CRITTER_CLIPS={sit:[12,1],run:[10,1],fly:[12,1],leap:[14,0]};

// what the four share: a look's palette (L.pal), its clips, each joint back at its rest before a stance
class CritterRig3D extends BeastBody{
  kind(L){return CRITTERS3D[L.sp]}
  get clips(){return CRITTER_CLIPS}
  act(clip,t){for(const b of this.bones){const u=b.userData,p=b.parent?.userData;b.position.set(u.x-(p?.x||0),u.y-(p?.y||0),u.z-(p?.z||0));b.rotation.set(0,0,0)}this[clip]?.(t,2*Math.PI*t)}
  // (its two eyes)
  eyes(j,x,y,z,s){
    this.tile=0;this.near(()=>{for(const q of [-1,1])this.box(j,'#14100c',q*x,y,z,s*.6,s,s)});
    this.tile=this.coatTile
  }
}
// a squirrel: sitting up at a nut under its curled tail; bounding, its tail out behind
class SquirrelRig3D extends CritterRig3D{
  build(K,L){
    const P=L.pal,r=this.hip=this.joint(null,0,2.7,-1.6),leg=(z,x,w,h)=>{const j=this.joint(r,x,h,z);this.rope(j,P.body,[[h,z,x],[h*.45,z-.3,x*1.1]],w,w*.7);this.rope(j,P.legs,[[h*.45,z-.3,x*1.1],[.25,z-.2,x*1.1],[.2,z+1,x*1.1]],w*.6,w*.45);return j};
    this.fore=[-1,1].map(s=>leg(1.9,s*.75,1.1,2.4));this.hind=[-1,1].map(s=>leg(-1.7,s*1,1.9,2.5));
    this.head=this.joint(r,0,3.5,2.6);this.tail=this.joint(r,0,3,-3);this.tip=this.joint(this.tail,0,3.4,-6);
    this.tube(r,[P.body,P.body,P.light],[[2.9,-3.4,1.2,1.4],[2.8,-2.1,2.7,2.9],[2.9,-.2,2.3,2.4],[3.1,1.6,2.1,2.2],[3.5,2.8,1.3,1.4]],0,[8,6,4]);
    this.tube(this.head,[P.lit,P.head,P.light],[[3.6,2.3,1.4,1.5],[4.3,3.3,2.1,2.1],[4,4.5,1.2,1.2],[3.85,5,.5,.5]],0,[8,6,4]);
    for(const s of [-1,1])this.rope(this.head,P.legs,[[4.9,3,s*.7],[6.2,2.8,s*.95]],.8,.15);
    this.eyes(this.head,.92,4.4,3.7,.5);
    this.tube(this.tail,[P.lit,P.body,P.tip],[[3,-2.9,.9,1],[3.2,-4.4,2,2.1],[3.4,-6.2,2.7,2.8]],0,[8,6,4]);
    this.tube(this.tip,[P.lit,P.body,P.tip],[[3.4,-5.9,2.7,2.8],[3.5,-7.8,2.9,2.7],[3.5,-9.4,2,1.9],[3.4,-10.4,.5,.5]],0,[8,6,4])
  }
  sit(t,a){
    const s=Math.sin(a),h=this.hip,up=1.02;h.position.y=2.5;h.rotation.x=-up;this.head.rotation.set(up-.1+.06*Math.sin(3*a),.4*Math.sin(a+1),0);for(const l of this.hind)l.rotation.x=up;
    this.fore.forEach((l,i)=>l.rotation.x=-.35+.12*Math.sin(6*a+i));this.tail.rotation.x=2.75+.05*s;this.tip.rotation.x=-.75-.12*s
  }
  run(t,a){
    const c=Math.cos(a),h=this.hip;h.rotation.x=.24*Math.sin(a);for(const l of this.fore)l.rotation.x=-1*c;for(const l of this.hind)l.rotation.x=.95*Math.cos(a-.5);this.head.rotation.x=-h.rotation.x-.1;this.tail.rotation.x=.45+.16*Math.sin(a-1);this.tip.rotation.x=-.25+.25*Math.sin(a-2)
  }
}
// a lizard: low on four legs out to its sides, its long tail trailing in curves as it goes
class LizardRig3D extends CritterRig3D{
  build(K,L){
    const P=L.pal,r=this.hip=this.joint(null,0,1.2,0);
    this.legs=[[1.7,-1],[1.7,1],[-1.8,-1],[-1.8,1]].map(([z,s])=>{const j=this.joint(r,s*.7,1.2,z),f=z>0?.5:-.4;this.rope(j,P.legs,[[1.2,z,s*.6],[1.5,z+f*.6,s*2],[.2,z+f,s*2.6]],.85,.5);this.near(()=>this.rope(j,P.legs,[[.2,z+f,s*2.5],[.15,z+f+.9,s*3]],.5,.2));return j});
    this.head=this.joint(r,0,1.4,2.5);this.tail=this.joint(r,0,1.1,-2.5);this.mid=this.joint(this.tail,0,.8,-5);
    this.tube(r,[P.lit,P.body,P.lit],[[1.1,-3,1,.9],[1.2,-1.7,2,1.4],[1.25,.4,2.3,1.5],[1.3,2,1.8,1.4],[1.4,2.8,1.1,1.1]],0,[8,6,4]);
    this.near(()=>{for(const z of [-1.7,-.3,1.1])this.box(r,P.tip,0,1.98,z,1.3,.12,.5)});
    this.tube(this.head,[P.head,P.head,P.lit],[[1.4,2.5,1.1,1],[1.6,3.6,1.8,1.3],[1.4,4.8,1.1,.8],[1.35,5.3,.4,.4]],0,[6,6,4]);this.eyes(this.head,.8,1.95,3.8,.45);
    this.tube(this.tail,[P.lit,P.body,P.body],[[1.1,-2.4,1.2,1.1],[.8,-5.1,.8,.7]],0,[6,6,4]);this.tube(this.mid,[P.body,P.tip,P.tip],[[.8,-5,.8,.7],[.5,-7,.5,.45],[.35,-9,.15,.15]],0,[6,4,4])
  }
  // (still in the sun, pushing itself up now and then, its throat to the light)
  sit(t,a){const k=Math.max(0,Math.sin(a))**3;this.hip.rotation.x=-.16*k;this.head.rotation.set(-.18-.25*k,.25*Math.sin(a+2),0);this.tail.rotation.set(-.02+.14*k,.35,0);this.mid.rotation.y=.6;this.legs.forEach((l,i)=>l.rotation.x=i<2?0:.16*k)}
  run(t,a){this.hip.rotation.y=.2*Math.sin(a);this.head.rotation.y=-.22*Math.sin(a);this.tail.rotation.y=-.5*Math.sin(a-.8);this.mid.rotation.y=-.65*Math.sin(a-1.8);this.legs.forEach((l,i)=>{const q=a+(i===0||i===3?0:Math.PI);l.rotation.y=(i%2?-1:1)*.6*Math.cos(q);l.rotation.z=(i%2?1:-1)*.3*Math.max(0,Math.sin(q))})}
}
// a butterfly: a dark body, a fore and a hind wing a side in its colour, dark at their rims
class ButterflyRig3D extends CritterRig3D{
  build(K,L){
    const c=L.coat,dark='#3a3020',rim=PX.shade(c,.5),under=PX.shade(c,.82),y=2.6,r=this.hip=this.joint(null,0,y,0);
    this.tube(r,dark,[[y,-2.2,.3,.3],[y,-.8,.7,.7],[y,.6,.9,.9],[y+.1,1.5,.7,.7],[y+.1,2,.3,.3]],0,[6,4,4]);this.near(()=>{for(const s of [-1,1])this.rope(r,dark,[[y+.2,1.8,s*.15],[y+1.1,3.1,s*.9]],.2,.12)});
    this.wings=[-1,1].map(s=>{
      const j=this.joint(r,s*.2,y,0),w=(t,b,R,q=0)=>this.skin(j,s>0?t:b,s>0?b:t,R.map(([x,z])=>[s*(x+.2),y+q,z]));
      w(rim,rim,[[0,1],[3.6,3.9],[4.9,3.7],[4.6,1.6],[2.9,-.1],[0,-.2]]);w(rim,rim,[[0,.1],[3.1,0],[3.9,-1.7],[2.7,-3.3],[1.2,-2.7]]);
      for(const q of [.07,-.07]){w(c,under,[[0,.9],[3.3,3.4],[3.9,2.9],[3.8,1.7],[2.6,.2],[0,0]],q);w(c,under,[[.2,-.1],[2.7,-.3],[3.1,-1.6],[2.4,-2.6],[1.3,-2.2]],q)}
      return{s,j}
    })
  }
  fly(t,a){const u=.42+.95*Math.cos(a);for(const {s,j} of this.wings)j.rotation.z=s*u;this.hip.position.y=2.6-.55*Math.cos(a);this.hip.rotation.x=-.25-.1*Math.sin(a)}
}
// a fish out of the water: its nose up as it comes, down as it goes, its tail beating
class FishRig3D extends CritterRig3D{
  build(K,L){
    const P=L.pal,y=4,r=this.hip=this.joint(null,0,y,0);this.tail=this.joint(r,0,y,-2.2);
    this.tube(r,[P.dark,P.body,P.lit],[[y,-2.6,.8,1.4],[y,-1,1.5,2.5],[y,1,1.8,2.8],[y,2.8,1.4,2],[y-.1,4.1,.5,.7]],0,[8,6,4]);
    this.tube(this.tail,[P.dark,P.body,P.lit],[[y,-2.1,1,1.7],[y,-3.9,.4,.8]],0,[8,6,4]);
    this.slab(this.tail,P.dark,[[y,-3.6],[y+1.7,-5.7],[y+.3,-5],[y-.3,-5],[y-1.7,-5.7]],-.12,.12,0,0,true);
    this.slab(r,P.dark,[[y+1.2,1.2],[y+2.2,-.3],[y+1,-1.2]],-.1,.1,0,0,true);this.near(()=>{for(const s of [-1,1])this.skin(r,P.dark,P.dark,[[s*.8,y-.5,1.6],[s*1.9,y-1.2,.4],[s*.8,y-.9,.6]])});
    this.eyes(r,.74,y+.35,3.1,.5)
  }
  leap(t){this.hip.rotation.x=-this.K.arch*Math.cos(Math.PI*t);const s=Math.sin(t*4*Math.PI);this.hip.rotation.y=-.16*s;this.tail.rotation.y=.6*s}
}
Object.assign(BEAST_RIGS,{squirrel:SquirrelRig3D,lizard:LizardRig3D,butterfly:ButterflyRig3D,fish:FishRig3D});

// a scene's small life: put each frame among its men, in the entry the figures are drawing (unit3d.js Units3D critters)
class Critters3D extends SmallLife3D{
  static LOOKS=new Map();
  // (a kind's look: its colour its own, a snow hare's white)
  static look(e){
    const k=e.k==='fly'?'fly'+e.col:e.k==='hare'&&e.white?'snowhare':e.k;let L=this.LOOKS.get(k);if(L)return L;
    const K=CRITTERS3D[e.k],pal=e.k==='fish'?AMB_PAL.fish:AMB_LOOK.pal[k];
    this.LOOKS.set(k,L={beast:e.k==='hare'?k:'critter '+e.k,sp:e.k,coat:e.k==='fly'?e.col:pal.body,ramp:true,pal,size:K.size});if(e.k!=='hare')L.rig=K.rig;return L
  }
  get on(){return WORLD3D.units.critters}
  /* one of ambient.js's, e; u: how far through its leap a fish is. False: its picture is drawn */
  static put(e,u){const c=ctx.__tape?.units?.critters,n=typeof World3D!=='undefined'&&World3D.now;return !!c&&!!n&&!!CRITTERS3D[e.k]&&(e.k==='fish'?c.leap(e,u):c.stand(e,n))}
  // (a hare's clip and how far through it: sitting low, or its head down at the grass; hopping; bolting)
  hare(e,s,G){
    const K=CRITTERS3D.hare;if(e.st==='bolt'){G.clip='run';G.t=e.run/K.stride;s.w=0;return}
    if(e.hx!=null&&e.t-e.hx<.25){G.clip='run';G.t=(e.t-e.hx)/.25;return}
    const to=!reducedMotion()&&Math.sin(e.t*.7+e.ph)>.2?1:0,w=s.w=Math.max(0,Math.min(1,(s.w??0)+(to?1:-1)*s.dt*K.dip)),q=reducedMotion()?0:e.t*.45+e.ph;
    G.clip=w<=0?'rest':w<.5?'sink':w<1?'bow':'graze';G.t=w<=0||w>=1?q:w<.5?1-w*2:w*2-1
  }
  stand(e,n){
    const a=ambShown(e);if(a<=0)return true;const K=CRITTERS3D[e.k],x=n.footX,z=n.footZ,s=this.rec(e,x,z),G=this.G||(this.G={}),rm=reducedMotion(),v=.3+.5*Math.sin(e.ph*3);let up=0;
    if(e.k==='hare')this.hare(e,s,G);
    else if(e.k==='fly'){G.clip='fly';G.t=e.t*K.beat*(rm?.5:1)+e.ph;up=ambFlutter(e)-1}
    else if(e.st==='sit'){G.clip='sit';G.t=rm?.6:e.t*.3+e.ph}
    else{G.clip='run';G.t=(e.k==='lizard'?e.t*e.v:e.run)/K.stride}
    if(G.clip==='run'&&K.hop)up=K.hop*Math.max(0,Math.sin(G.t*2*Math.PI+.6));
    return this.lay(Critters3D.look(e),x,n.up,z,cvK(),this.turn(s,x,z,ambDir(e)<0?Math.PI-v:v,CRITTER3D.turn),G.clip,G.t,a,this.men.line(up))
  }
  // (a fish u through its leap: out of the water where it lies and back into it, a way of its own)
  leap(e,u){
    const K=CRITTERS3D.fish,d=e.ph,g=(u-.5)*2*K.leap[0],k=cvK(),x=e.x+Math.cos(d)*g,z=e.y+Math.sin(d)*g,top=liftAt(e.x,e.y),deep=K.deep*k*K.size,h=this.men.line(Math.sin(u*Math.PI)*K.leap[1]);
    if(!this.lay(Critters3D.look(e),x,top-deep,z,k,d,'leap',u,1,h))return false;if(h<deep)this.men.wade(deep-h);return true
  }
}
