'use strict';
/* ---------- everyone on foot as a model in the 3D view (your hero apart: hero3d.js): the marching armies, the bands, the men in a
   fight and their fallen, the map's people. A man is his sprite's look (rig3d.js), a stance and a place. All of them in a scene are
   one mesh, drawn once a pass whatever they wear and do: the bodies lie corner by corner in one texture (UnitStore verts), the
   stances joint by joint in another (poses), each made the first time it is asked for, and a man is twenty-four numbers (UNIT_AT) by which
   the shader finds his. Drawn only; off (WORLD3D.units.on false) they are the cards they were ---------- */
/* a man's numbers: his foot and size; the way he faces (sin, cos), his body's first texel and its corners; his legs' stance, his
   arms', his plain body's corners, how far up him the water stands (px); how much of him shows, whose he is (1 yours, 2 a foe's, 3 one lying with something on him to take, gfx/loot3d.js:
   seen through what hides him), his lean, his wash (UnitStore wash); the ground under his foot (view3d.js groundTilt);
   his trunk's turn, and the reach of the round dark under him, along and across him (px: WORLD3D.shade.men.round; 0, none), and his bank into a turn */
const UNIT_AT={place:0,face:4,body:8,show:12,tilt:16,twist:20,bank:23,size:24};
/* how one in a fight stands to the foe he faces while he goes another way (footing; the owner, 2026-12-24: "Make sure units are not
   moonwalking ... Especially when targetting at something"): twist: rad his trunk turns on his hips at most, a rider's in his saddle
   (seat); back: rad off his foe past which he steps backward, and under which he goes forward again; leave: the share of his speed
   past which one who strikes no blow turns to go, not backs away (away: rad off his foe, and once turned); least: px a second that is
   going somewhere; ease: how fast his way is read (a second); slip: px a frame past which he was set down there; look: s your hero
   still looks where he last aimed */
const FOOTING={twist:1.15,seat:1.35,back:[1.75,1.4],leave:.4,away:[1.75,1.2],least:2,ease:12,slip:40,look:1};
// (each stance's own joints, for what is drawn or lit at them: his weapon's hand, his off hand's torch, his shoulders)
const UNIT_SPOT={hand:0,flame:3,back:6,tip:9,contact:12,size:15};
// (a body's options (UnitStore body): a torch in his off hand; his weapon put away, sheath3d.js; his weapon left off, held as if it were there)
const UNIT_TORCH=1,UNIT_SHEATHED=2,UNIT_EMPTY=4;
// (figure px to a step of a man's walk as his sprite's frames count them: render.js WALK, a fight's walkPhase; four to a stride)
const UNIT_STEP=WALK.foot*WALK.step*WALK.field;
// (how he goes down: stagger.js ways, sprites.js deathOf fall; reel stays on his feet)
const UNIT_DOWN={back:'fall:back',face:'fall:face',spin:'fall:side',sit:'sit',knee:'kneel',reel:'stun'},UNIT_FALL={back:'fall:back',over:'fall:face',knees:'fall:side'};
/* struck (hit s) or thrown back on his feet (reel s): the stances it is, by the way it throws him (rig3d.js act, motion3d.js
   MOTION3D.hit, reel; every third blow from before him taken hunched), or dodging one (dodge, by how: Defence); lean: the share of a thrown man's lean all of him keeps (the rest is his trunk's own, in his stance); jar: rad he is shaken
   while his arms are at a blow of his own */
const UNIT_HURT={hit:.42,reel:.5,lean:.2,jar:.09,dodge:{back:'dodge:back',left:'dodge:left',right:'dodge:right'},clips:{hit:{hunch:'hit:hunch',front:'hit:front',back:'hit:back',left:'hit:left',right:'hit:right'},reel:{front:'reel:front',back:'reel:back',left:'reel:left',right:'reel:right'}}};
// (his step's stances as he sets off and pulls up, a share of a step each and the last the whole of it: rig3d.js GAIT.ease)
const UNIT_PACE=['walk','run'].map(c=>Array.from({length:GAIT.ease.n},(_,i)=>i<GAIT.ease.n-1?c+':'+(i+1):c));
/* the map's people at their rest and their work (figure: a sprite's own act, or one asked for; rig3d.js rests, crouches, plays,
   lies): s to a round of each; atk: a chore's blow (a chop, a hammer's, a spade's), again and again; none: done, its last picture */
const UNIT_LOOP={rest:9,tend:6,crouch:2.6,'crouch:pray':8,'crouch:search':5,play:2.4,lie:6,atk:1};
// (a sprite's look with a body of its own: one of the peoples, on foot or on a mount that has one too (beast3d.js), or a beast)
const unitLooks=L=>!!L&&(!!L.beast||!!L.race&&(!L.mount||mountLooks(L)));
// (the rig a look is built with: a person's, a beast's)
const unitRig=(L,o)=>L.beast?beastRig(L,o):new Rig3D(L,o);

/* the shader's part, whichever pass: a corner of a man, found by its number (position.x) in his body: where it stands (uAt), its
   face (uN), its colour (uC) and how high up him it is (uUp). plain: his plain body (far off, in a shadow, behind a wood) */
const UNIT_GLSL=(()=>{const W=1024,B=RIG3D.joints*2;return UnitAtlas.project+'attribute vec4 unitA,unitB,unitC,unitD,unitE,unitF;uniform highp sampler2D unitV,unitP;uniform float plain,unitPixels;\n'+
  'vec4 uGet(highp sampler2D t,float i){int k=int(i+.5);return texelFetch(t,ivec2(k%'+W+',k/'+W+'),0);}vec3 uTurn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}\n'+
  'vec3 uAt,uN,uC;float uUp;vec4 uSurface;void unitPut(){uSurface=vec4(0.);uAt=unitA.xyz;uN=vec3(0.,1.,0.);uC=vec3(0.);uUp=0.;float i=position.x,o=unitB.z+32.;if(plain>.5||unitB.w<0.){if(i>=unitC.z)return;o+=abs(unitB.w);}else if(i>=unitB.w)return;'+
  `vec4 v=uGet(unitV,o+i);
    uint bits=floatBitsToUint(v.w);
    float b=float((bits>>19u)&31u),slot=float((bits>>14u)&31u);
    vec2 e=(vec2((bits>>7u)&127u,bits&127u)-63.)/63.;
    vec3 p=v.xyz,n=vec3(e,1.-abs(e.x)-abs(e.y));
    if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);
    n=normalize(n);uC=uGet(unitV,unitB.z+slot).rgb;
    uSurface=unitSurface(p,n,float((bits>>24u)&31u),unitPixels*unitA.w);
  `+
  'float hip=unitC.x*'+B+'.;if(b>='+RIG3D.legs+'.){float r=unitC.y*'+B+'.+b*2.;vec4 q=uGet(unitP,r);p=uTurn(q,p)+uGet(unitP,r+1.).xyz;n=uTurn(q,n);b=0.;if(unitF.x!=0.){float h=cos(unitF.x),g=sin(unitF.x);p.xz=vec2(p.x*h-p.z*g,p.x*g+p.z*h);n.xz=vec2(n.x*h-n.z*g,n.x*g+n.z*h);}}'+
  '{float r=hip+b*2.;vec4 q=uGet(unitP,r);p=uTurn(q,p)+uGet(unitP,r+1.).xyz;n=uTurn(q,n);}'+
  'if(unitF.w!=0.){float a=sin(unitF.w),b=cos(unitF.w);p.xy=vec2(p.x*b-p.y*a,p.y*b+p.x*a);n.xy=vec2(n.x*b-n.y*a,n.y*b+n.x*a);}'+
  'float c=cos(unitD.z),d=sin(unitD.z);p.yz=vec2(p.y*c-p.z*d,p.y*d+p.z*c);n.yz=vec2(n.y*c-n.z*d,n.y*d+n.z*c);uUp=p.y*unitA.w;'+
  'vec2 f=unitB.xy;p.xz=vec2(p.x*f.y+p.z*f.x,p.z*f.y-p.x*f.x);uN=vec3(n.x*f.y+n.z*f.x,n.y,n.z*f.y-n.x*f.x);uAt+=p*unitA.w;}\n'})();
const UNIT_BODY={pars:UNIT_GLSL,main:'unitPut();float a=min(unitD.x,1.);vec3 at=uAt,root=unitA.xyz-vec3(0.,unitE.w,0.),tilt=unitE.xyz;'};

/* the bodies and the stances, one store for a view (every scene of it). A body: its colours (32 texels), then its corners, then its
   plain cut's: a texel a corner, [x, y, z, its material, joint, colour and face in one number]. A stance: two texels a joint, its turn and
   its move, the joints over his hips from his hips, so any legs go with any arms */
class UnitStore{
  static W=1024;
  // (Q: its rows, the 3D view's unless said: the bake's own are fewer, gfx/spritebake.js)
  constructor(V,Q=WORLD3D.units){
    this.V=V;this.bold=Q.bold||null;this.looks=new WeakMap();this.bodies=new Map();this.like=new Map();this.stances=new Map();this.clock=0;this.made=0;this.epoch=0;
    this.verts=UnitStore.sheet(Q.bodies);this.bits=new Uint32Array(this.verts.image.data.buffer);this.poses=UnitStore.sheet(Q.stances);
    this.rows=new Int32Array(Q.bodies).fill(-1);this.nPose=0;this.spots=new Float32Array(Math.floor(Q.stances*UnitStore.W/(RIG3D.joints*2))*UNIT_SPOT.size);
    this.U={unitV:{value:this.verts},unitP:{value:this.poses}}
  }
  static of(V){return V.units3||(V.units3=new UnitStore(V))}
  static sheet(h){const T=THREE,t=new T.DataTexture(new Float32Array(UnitStore.W*h*4),UnitStore.W,h,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t}
  // (rows y to y + n of a sheet, changed, sent)
  send(t,y,n){const r=this.V.r,W=UnitStore.W;if(!r?.copyTextureToTexture)return;const T=THREE,s=new T.DataTexture(t.image.data.subarray(y*W*4,(y+n)*W*4),W,n,T.RGBAFormat,T.FloatType);r.copyTextureToTexture(new T.Vector2(0,y),s,t)}
  // (a new frame of a scene: what it may still make)
  tick(){this.clock++;this.made=0}
  /* a look's body with its options (UNIT_TORCH, UNIT_SHEATHED, UNIT_EMPTY): kept by the look's own record, then by all that shapes it
     (rigKey). Past WORLD3D.units.make new ones a frame, and with no room, another stands in for him; with none to, he is made all the
     same, room made from those out of view. null: no room even so */
  body(L,o){
    let M=this.looks.get(L);if(!M)this.looks.set(L,M=[]);
    let b=M[o];if(b&&b.on){b.used=this.clock;return b}
    const key=(L.beast?beastKey(L):rigKey(L))+o;b=this.bodies.get(key);
    if(!b){if(this.made>=WORLD3D.units.make&&(b=this.standIn(L,o)))return b;this.made++;b=this.make(L,o,key);if(!b)return this.standIn(L,o)||this.make(L,o,key,2)}
    M[o]=b;b.used=this.clock;return b
  }
  /* (till his own is made, a few frames: another's of his kind and dress, his weapon out or put away, rather than his flat picture:
     a fight begun gives its men other faces than they marched in, and their weapons in hand; the owner, 2027-01-01; else one of his
     people who holds the same, else any of them, so no one is ever a flat picture: "dont use 2d sprites or units display", the same day) */
  static kind(L){return [L.beast||L.race,L.helm,L.helmStyle,L.outer,L.armorStyle,L.weapon,L.shield,L.mount?1:0].join('|')+'|'}
  static broad(L,armed){return (L.beast||L.race)+(L.mount?'+':'')+(armed?':'+L.weapon:'')+'|'}
  standIn(L,o){for(const k of [UnitStore.kind(L),UnitStore.broad(L,true),UnitStore.broad(L)])for(const q of [o,o^UNIT_SHEATHED]){const b=this.like.get(k+q);if(b?.on){b.used=this.clock;return b}}
    const k=UnitStore.broad(L);for(const b of this.bodies.values())if(b.broad===k){b.used=this.clock;return b}return null}
  make(L,o,key,keep){
    const q={torch:!!(o&UNIT_TORCH),stow:!!(o&UNIT_SHEATHED),empty:!!(o&UNIT_EMPTY),bare:true,bold:this.bold},W=UnitStore.W;
    const near=unitRig(L,{...q,detail:1}),far=unitRig(L,{...q,detail:2}),n=near.points.length/3,m=far.points.length/3,h=Math.ceil((32+n+m)/W),y=this.room(h,keep);
    if(y<0)return null;
    const D=this.verts.image.data,at=y*W*4,ink=new Map();
    D.fill(0,at,at+h*W*4);this.lay(near,at,32,ink);
    const surface=near.textured;
    this.lay(far,at,32+n,ink);
    this.rows.fill(y,y,y+h);this.send(this.verts,y,h);
    const b={key,surface,broad:UnitStore.broad(L),on:true,used:this.clock,row:y,rows:h,start:y*W,near:n,far:m,stance:this.stance(near),round:UnitStore.round(L,far.points)};this.bodies.set(key,b);for(const k of [UnitStore.kind(L),UnitStore.broad(L,true),UnitStore.broad(L)])this.like.set(k+o,b);return b
  }
  // (the reach of the round dark under a body, along and across it: a man's his own (WORLD3D.shade.men.round), a beast's by its plain body's P)
  static round(L,P){
    const R=WORLD3D.shade.men.round;if(!L.beast)return R.man;let x=0,z=0;for(let i=0;i<P.length;i+=3){x=Math.max(x,Math.abs(P[i]));z=Math.max(z,Math.abs(P[i+2]))}
    return[z*R.beast[0],Math.min(x*R.beast[1],z*R.beast[0])]
  }
  // (a rig's corners written into the body begun at at, from its texel o on; ink: its colours' places, 32 at most, the nearest taken past that)
  lay(r,body,o,ink){
    let at=body+o*4;const D=this.verts.image.data,P=r.points,C=r.colors,J=r.joints,q=v=>Math.max(0,Math.min(126,Math.round(v*63+63)));
    const way=(x,y,z)=>{const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;z/=s;return q(z<0?(1-Math.abs(y))*(x<0?-1:1):x)*128+q(z<0?(1-Math.abs(x))*(y<0?-1:1):y)};
    const tint=t=>{
      const c=Math.round(C[t]*1023)<<20|Math.round(C[t+1]*1023)<<10|Math.round(C[t+2]*1023);let i=ink.get(c);if(i!==undefined)return i;
      if(ink.size<32){ink.set(c,i=ink.size);for(let k=0;k<3;k++)D[body+i*4+k]=C[t+k];return i}
      let d=1e9;for(const [k,j] of ink){const e=Math.abs((k>>20)-(c>>20))+Math.abs((k>>10&1023)-(c>>10&1023))+Math.abs((k&1023)-(c&1023));if(e<d){d=e;i=j}}return i
    };
    for(let t=0;t<P.length;t+=9){
      const ax=P[t+3]-P[t],ay=P[t+4]-P[t+1],az=P[t+5]-P[t+2],bx=P[t+6]-P[t],by=P[t+7]-P[t+1],bz=P[t+8]-P[t+2];
      const n=r.soft.get(t/9),flat=n?0:way(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx);
      // 5 tile bits, 5 joint, 5 colour and 14 normal. Keep the float finite and normal in RGBA32F.
      const tag=0x20000000|(J[t/3*4+1]<<24);
      for(let k=0;k<3;k++,at+=4){D[at]=P[t+k*3];D[at+1]=P[t+k*3+1];D[at+2]=P[t+k*3+2];this.bits[at+3]=tag|J[(t/3+k)*4]<<19|tint(t+k*3)<<14|(n?way(...n[k]):flat)}
    }
  }
  // (the first of h free rows in a run; none: the bodies longest unseen go, those of the last keep frames never; -1: no room)
  room(h,keep=WORLD3D.units.keep){
    for(let go=0;go<2;go++){
      let n=0;for(let y=0;y<this.rows.length;y++){n=this.rows[y]<0?n+1:0;if(n===h)return y-h+1}
      if(!go){const old=[...this.bodies.values()].filter(b=>this.clock-b.used>keep).sort((a,b)=>a.used-b.used);for(const b of old.slice(0,Math.max(8,old.length>>1)))this.drop(b)}
    }
    return -1
  }
  drop(b){b.on=false;this.rows.fill(-1,b.row,b.row+b.rows);this.bodies.delete(b.key)}
  // (a rig's stances: one set for all of a build who hold alike)
  stance(r){const k=r.stanceKey;let s=this.stances.get(k);if(!s)this.stances.set(k,s={rig:r,clips:new Map(),epoch:-1});return s}
  // (the number of a stance's picture at t of a clip: rig3d.js RIG_CLIPS)
  pose(s,clip,t,far=false){
    if(s.epoch!==this.epoch){s.clips.clear();s.epoch=this.epoch}
    const sparse=far&&clip==='idle';
    let c=s.clips.get(clip);
    if(!c||c.sparse&&!sparse)c=this.bake(s,clip,sparse,c);
    const frame=c.round?Math.floor((t-Math.floor(t))*c.n)%c.n:Math.round(Math.max(0,Math.min(1,t))*(c.n-1));
    return c.at+(sparse?frame&~1:frame)
  }
  // Distant idles use even frames. Fill the gaps in place when a close body needs the same clip.
  bake(s,clip,sparse=false,existing=null){
    const r=s.rig,[n,round]=r.clips[clip.split(':')[0]],N=RIG3D.joints,W=UnitStore.W,T=THREE,K=this.kit||(this.kit={m:new T.Matrix4(),h:new T.Matrix4(),b:new T.Matrix4(),p:new T.Vector3(),q:new T.Quaternion(),s:new T.Vector3()});
    // (full: all of them made again as they are asked for)
    if(!existing&&(this.nPose+n)*N*2>this.poses.image.width*this.poses.image.height){this.nPose=0;this.epoch++;for(const o of this.stances.values())o.clips.clear();s.epoch=this.epoch}
    const at=existing?existing.at:this.nPose,D=this.poses.image.data,S=this.spots;
    if(!existing)this.nPose+=n;
    const step=sparse||existing?2:1;
    for(let f=existing?1:0;f<n;f+=step){
      r.act(clip,round?f/n:n>1?f/(n-1):0);r.hip.updateMatrixWorld(true);
      let o=(at+f)*N*8;
      r.bones.forEach((b,i)=>{const u=b.userData;K.m.copy(b.matrixWorld).multiply(K.b.makeTranslation(-u.x,-u.y,-u.z));if(!i)K.h.copy(K.m).invert();else if(i>=RIG3D.legs)K.m.premultiply(K.h);
        K.m.decompose(K.p,K.q,K.s);D[o++]=K.q.x;D[o++]=K.q.y;D[o++]=K.q.z;D[o++]=K.q.w;D[o++]=K.p.x;D[o++]=K.p.y;D[o++]=K.p.z;o++});
      r.marks(S,(at+f)*UNIT_SPOT.size);
      if(clip.startsWith('cover:')||clip.startsWith('parry:')){
        Guard3D.point(r,clip.startsWith('cover:'),K.p);
        K.p.toArray(S,(at+f)*UNIT_SPOT.size+UNIT_SPOT.contact)
      }
    }
    const y=Math.floor(at*N*2/W),z=Math.ceil((at+n)*N*2/W);this.send(this.poses,y,z-y);
    const c={at,n,round:!!round,sparse};s.clips.set(clip,c);return c
  }
  // (a colour laid over him, k of it (0 to 1), as one number; over half, it glows of itself: a blow's white)
  static wash(r,g,b,k){return Math.round(k*255)*32768+(Math.round(r*31)<<10|Math.round(g*31)<<5|Math.round(b*31))}
}

/* a field's fallen whose blood alone was painted into its layer (scenes3d.js flatOn: they lay as models), drawn on it as pictures
   while no model of them lies there: seen from far off, or in the 2D view (render.js fieldFlat) */
function fallenBare(){if(B.world||!B.corpses||typeof World3D!=='undefined'&&World3D.F3?.on&&World3D.F3.tape.units.on)return;const v=camView();for(const c of B.corpses)if(c.bare&&c.x>v.x-24&&c.x<v.x+v.w+24&&c.y>v.y-24&&c.y<v.y+v.h+24)drawBody(ctx,c,1,1,2)}

/* a scene's men: begun, put (march, fight, falls, figure) and ended each frame; their shadows as your hero's (view3d.js men: stands,
   flat, shade, sig) */
class Units3D{
  constructor(V,scene=V.scene,U=V.veilU,up=up3,cam=V.cam){
    Object.assign(this,{V,scene,U,up,cam,n:0,sig:0,cap:0,plain:false,on:false,lit:false,most:0,least:0,tris:0});this.store=UnitStore.of(V);
    this.way=new WeakMap();this.paces=new WeakMap();this.turns=new WeakMap();this.beasts=new Beasts3D(this);this.birds=new Birds3D(this);this.critters=new Critters3D(this);this.plains={value:0};this.whole={value:1};this.texels={value:0};this.surfaceMap={value:null}
  }
  // (this scene's flags, its men's and those planted in it: gfx/flags3d.js; made when the first is asked for)
  get flags(){return this._flags||(this._flags=new Flags3D(this.V,this.scene,this.U,this.cam))}
  // (none this frame yet; size: a man's here (1 on a field of its own, less on the map): far enough off for the plain bodies (WORLD3D.units))
  begin(size=WORLD_BATTLE.sprite/WORLD_BATTLE.scale){
    const Q=WORLD3D.units,C=this.cam,P=World3D.pace,density=C?.isOrthographicCamera?this.V.cv.height*(C.zoom||1)/(C.top-C.bottom):0;
    const height=density*this.V.rise*24,px=height?height*size:99;
    this._flags?.begin();this.n=0;this.sig=0;{const now=performance.now()/1000;this.dt=Math.min(.1,now-(this.clock||now));this.clock=now}this.most=this.least=0;this.tris=0;this.able=Q.on&&!!this.V.r?.capabilities?.vertexTextures;this.on=this.able&&px>0;if(World3D.rounds())this.lit=true;this.distant=px<Q.plain;this.plain=this.distant||Q.pace&&P.lv>=WORLD3D.pace.steps.length;
    this.surfaces=0;
    this.small=!this.plain&&height>0?Q.plain/height:0;
    this.texels.value=Q.atlas&&!this.plain?density:0;
    if(this.on)this.store.tick();this.birds.begin();
    // (the last frame's people, to tell which way each has gone: goes)
    const f=this.folk;this.folk=this.crowd;this.crowd=f;this.nf=this.nc||0;this.nc=0
  }
  // One more man: true if he stands. low, high: his legs' and his arms' clip, each at its t.
  put(L,o,x,y,z,k,dir,low,lt,high,ht){
    if(!this.on||!unitLooks(L))return false;
    const S=this.store,b=S.body(L,o);if(!b)return false;if(L.size)k*=L.size;
    const small=k<this.small,far=this.plain||small;
    let p=S.pose(b.stance,low,lt,far);const e=S.epoch,q=high===low&&ht===lt?p:S.pose(b.stance,high,ht,far);
    // (the stances' sheet begun again between the two: his legs asked for again)
    if(S.epoch!==e)p=S.pose(b.stance,low,lt,far);
    if(this.n>=this.cap)this.grow();
    const i=this.n++,a=this.data,j=i*UNIT_AT.size,n=World3D.now,T=ctx.__tape,s=Math.cos(dir),c=Math.sin(dir),t=this.lit?footTilt(this.up,x,z,y):null;
    // A negative near count selects this body's plain cut within a mixed batch.
    a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=k;a[j+4]=s;a[j+5]=c;a[j+6]=b.start;a[j+7]=small?-b.near:b.near;a[j+8]=p;a[j+9]=q;a[j+10]=b.far;a[j+11]=0;
    a[j+12]=T?.fade??1;a[j+13]=this.spoil?3:n?n.mine?1:n.foe?2:0:0;a[j+14]=0;a[j+15]=0;a[j+16]=t?t[0]:0;a[j+17]=t?t[1]:0;a[j+18]=t?t[2]:0;a[j+19]=0;a[j+20]=0;a[j+21]=b.round[0];a[j+22]=b.round[1];a[j+UNIT_AT.bank]=0;
    this.i=i;this.j=j;this.q=q;this.sits=0;this.k=k;this.c=c;this.s=s;
    if(!small&&b.surface&&this.texels.value*k>UnitAtlas.minPixels)this.surfaces++;
    const m=far?b.far:b.near;if(m>this.most)this.most=m;if(b.far>this.least)this.least=b.far;this.tris+=m/3;
    this.sig+=(Math.round(x*4)*1.31+Math.round(y*4)*2.17+Math.round(z*4)*3.11+Math.round(dir*8)*7.7+p*5.3+q*11.9+b.start*.37)*(i%97+1);
    return true
  }
  /* your hero's shadow (hero3d.js): a man put as any other, drawn by nothing but the shadows (shown 2), his long one from as far off
     as he stands a model himself. off: px over the ground he is; S his seat on his mount (beast3d.js), whose ground and round it is */
  shadow(L,o,x,y,z,k,dir,low,lt,high,ht,off,S){
    const on=this.on,most=this.most,tris=this.tris;this.on=this.able&&(World3D.casts()||on&&World3D.rounds());let ok=false;
    try{ok=this.on&&this.put(L,o,x,y,z,k,dir,low,lt,high,ht)}finally{this.on=on}if(!ok)return false;
    const a=this.data,j=this.j;this.most=most;this.tris=tris;a[j+12]=2;a[j+13]=0;a[j+19]=off;if(S){a[j+21]=0;for(let q=16;q<19;q++)a[j+q]=a[S.j+q]}return true
  }
  // (of the man last put: his lean (rad, forward), the water up him (px), a wash of colour, his place moved)
  lean(v){const a=this.data;a[this.j+14]=v;this.sig+=Math.round(v*16)*(this.i%89+1)}
  bank(v){this.data[this.j+UNIT_AT.bank]=v;this.sig+=Math.round(v*32)*(this.i%89+1)}
  wade(v){this.data[this.j+11]=v}
  // (his trunk turned on his hips, rad: what he holds and carries goes with it)
  twist(v){if(!v)return;const j=this.j,d=Math.atan2(this.data[j+5],this.data[j+4])+v;this.data[j+20]=v;this.s=Math.cos(d);this.c=Math.sin(d);this.sig+=Math.round(v*8)*(this.i%83+1)}
  wash(w){this.data[this.j+15]=w}
  contact(u,floor){
    const p=Guard3D.pending(u);
    if(p)Guard3D.anchor(p,this.spot(UNIT_SPOT.contact),floor)
  }
  move(x,z){this.data[this.j]+=x;this.data[this.j+2]+=z}
  // (where a joint of his is in the scene, UNIT_SPOT: x, y, z of P; sits: his hips are his place, a rider's, that far under where they stand)
  spot(w,P=this.at||(this.at={x:0,y:0,z:0})){
    const S=this.store.spots,o=this.q*UNIT_SPOT.size+w,a=this.data,j=this.j,x=S[o],y=S[o+1]-this.sits,z=S[o+2];
    P.x=a[j]+(x*this.c+z*this.s)*this.k;P.y=a[j+1]+y*this.k;P.z=a[j+2]+(z*this.c-x*this.s)*this.k;return P
  }
  // (and where it is on his picture's card, px of the sheet from his foot: [across, up])
  onCard(w){const P=this.spot(w),e=this.cam.matrixWorld.elements,a=this.data,j=this.j,C=this.card||(this.card=[0,0]);C[0]=((P.x-a[j])*e[0]+(P.z-a[j+2])*e[2])*this.V.flip.value;C[1]=(P.y-a[j+1])*this.V.rise;return C}
  grow(){
    const T=THREE,cap=this.cap=Math.max(64,this.cap*2),old=this.data,A=UNIT_AT;this.data=new Float32Array(cap*A.size);if(old)this.data.set(old);
    const buf=this.buf=new T.InstancedInterleavedBuffer(this.data,A.size).setUsage(T.DynamicDrawUsage),was=this.geos;
    // (the corners by number, 0 up: the shader finds the rest; the men; their plain bodies, for the marks and the people's map; those the lamps lay flat; the round dark under each)
    const num=this.num||(this.num=new T.BufferAttribute(new Float32Array(WORLD3D.units.corners).map((v,i)=>i),1));
    this.geos=[0,1,2,3].map(i=>this.instanced(i<3?num:this.disc||(this.disc=Units3D.disc()),buf));
    if(was)was.forEach(g=>g.dispose());
    if(!this.mesh)this.meshes();
    this.mesh.geometry=this.geos[0];this.mark.geometry=this.twin.geometry=this.geos[1];if(this.cast)this.cast.geometry=this.geos[2];this.round.geometry=this.geos[3]
  }
  // (corners pos drawn once for each man's record in buf)
  instanced(pos,buf){const T=THREE,A=UNIT_AT,g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);['place','face','body','show','tilt'].forEach((k,i)=>g.setAttribute('unit'+'ABCDE'[i],new T.InterleavedBufferAttribute(buf,4,A[k])));g.setAttribute('unitF',new T.InterleavedBufferAttribute(buf,4,A.twist));g.instanceCount=0;g.boundingSphere=new T.Sphere();return g}
  meshes(){
    const T=THREE,V=this.V,U=this.U,B=this.store.U,add=(m,o)=>{const e=new T.Mesh(this.geos[0],m);e.frustumCulled=e.matrixAutoUpdate=false;e.renderOrder=o;e.visible=false;this.scene.add(e);return e};
    this.body={...UNIT_BODY,U:{...B,plain:this.whole}};
    this.mesh=add(this.lit3(),1.8);this.mesh.receiveShadow=true;
    this.mark=add(this.seen(),1.6);
    this.cast=V.castMat?add(V.castMat(null,U,U?.amb?.value,this.body),1.5):null;
    this.round=add(this.dark(),1.5);
    this.rim=new LootRim3D(this);
    this.twin=new T.Mesh(this.geos[0],null);this.twin.frustumCulled=false
  }
  /* the round dark under each of them, the people's shadows set to Static (PREFS men3d; WORLD3D.shade.men.round): on the ground as
     it leans, long the way he faces, its middle the darkest; less as he leaps, none under one on the wing, in water or too small
     for a shadow (his plain body no corners: birds3d.js) */
  static disc(){const n=WORLD3D.shade.men.round.sides,p=[];for(let i=0;i<n;i++)for(const a of [i,i+1])p.push(...(a===i?[0,0,0]:[]),Math.cos(a/n*2*Math.PI),0,-Math.sin(a/n*2*Math.PI));return new THREE.Float32BufferAttribute(p,3)}
  dark(){
    const T=THREE,R=WORLD3D.shade.men.round,K=WORLD3D.known,U=this.U,known=!!U?.known,f=v=>v.toFixed(4);
    return new T.ShaderMaterial({uniforms:known?{known:U.known,knownR:U.knownR}:{},transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      vertexShader:'attribute vec4 unitA,unitB,unitC,unitD,unitE,unitF;varying float vIn,vDark;'+(known?'uniform sampler2D known;uniform vec4 knownR;':'')+'void main(){'+
        'float s=1.-unitE.w/'+f(R.high)+',a=min(unitD.x,1.)*s;if(unitC.w>0.||unitC.z<1.||unitF.y<=0.)a=0.;vec3 p=unitA.xyz-vec3(0.,unitE.w,0.);\n'+
        (known?'a*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(vec2(p.x,p.z-p.y)-knownR.xy)/knownR.zw).r);':'')+'if(a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}'+
        'vec2 r=unitF.yz*unitA.w*s;if(unitE.z>0.)r=min(r,vec2(unitE.z));r*=position.xz;vec2 g=vec2(r.x*unitB.x-r.y*unitB.y,r.x*unitB.y+r.y*unitB.x);'+
        'vIn=1.-length(position.xz);vDark=a;gl_Position=projectionMatrix*viewMatrix*vec4(p.x+g.x,p.y+'+f(R.up)+'+dot(unitE.xy,g),p.z+g.y,1.);}',
      fragmentShader:'varying float vIn,vDark;void main(){gl_FragColor=vec4(vec3(1.-'+f(1-R.k)+'*vDark*smoothstep(0.,'+f(R.full)+',vIn)),1.);}'})
  }
  // (their lit material: your hero's (manLit), each at his own foot under the fog, his share shown, his wash, the water up him: what
  //  is under it seen through it, so all of it blends)
  lit3(){
    const V=this.V,K=WORLD3D.known,f=v=>v.toFixed(4),m=manLit(V.veiled(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true}),this.U,true,true)),was=m.onBeforeCompile,key=m.customProgramCacheKey(),known=!!this.U?.known;
    m.onBeforeCompile=s=>{was(s);UnitAtlas.lightShader(s);Object.assign(s.uniforms,this.store.U,{plain:this.plains,unitAtlas:this.surfaceMap,unitPixels:this.texels});
      s.vertexShader='varying vec4 vSurface;\n'+UNIT_GLSL+(known?'uniform sampler2D known;uniform vec4 knownR;\n':'')+'varying float vFade,vDeep;varying vec4 vWash;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=uC;')
        .replace('void main() {','void main() {\nunitPut();vSurface=uSurface;vFade=unitD.x>1.5?0.:unitD.x;vDeep=uUp-unitC.w;{float w=unitD.w,k=floor(w/32768.);w-=k*32768.;float r=floor(w/1024.);w-=r*1024.;float g=floor(w/32.);vWash=vec4(vec3(r,g,w-g*32.)/31.,k/255.);}\n'+
          (known?'vFade*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(vec2(unitA.x,unitA.z-unitA.y+unitE.w)-knownR.xy)/knownR.zw).r);\n':'')+'if(vFade<=0.)uAt=unitA.xyz;')
        .replace('#include <beginnormal_vertex>','vec3 objectNormal=uN;').replace('#include <begin_vertex>','vec3 transformed=uAt;').replace('vec4(vec3(0.),1.)','vec4(unitA.xyz-vec3(0.,unitE.w,0.),1.)');
      s.fragmentShader='uniform sampler2D unitAtlas;varying vec4 vSurface;varying float vFade,vDeep;varying vec4 vWash;\n'+DITHER_GLSL+'\n'+s.fragmentShader.replace('#include <map_fragment>','if(vFade<1.&&vFade<=dith(gl_FragCoord.xy))discard;if(vDeep<0.)diffuseColor.a*='+f(WATER.draw.under)+';')
        .replace('#include <color_fragment>',UnitAtlas.paint+`diffuseColor.rgb=mix(diffuseColor.rgb,vWash.rgb,vWash.a);totalEmissiveRadiance+=vWash.rgb*max(0.,vWash.a-.5);`)};
    m.customProgramCacheKey=()=>key+'-unit-surfaces'+(known?'-known':'');return m
  }
  // (yours, the foes and what lies to be taken behind what hides them: the cards' (View3D standMat xray))
  seen(){
    const X=WORLD3D.xray,f=v=>v.toFixed(4),v3=a=>'vec3('+a.map(f).join()+')';
    return new THREE.ShaderMaterial({uniforms:{...this.body.U,light:{value:this.U?.amb?.value||new THREE.Color(1,1,1)}},side:THREE.DoubleSide,depthWrite:false,depthFunc:THREE.GreaterDepth,
      vertexShader:UNIT_GLSL+'varying float vFoe;varying vec4 vMine;void main(){unitPut();vFoe=unitD.y;vMine=vec4(uC,uN.y);if(vFoe<.5||unitD.x<.5){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 p=modelViewMatrix*vec4(uAt,1.);p.z+='+f(X.near)+';gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform vec3 light;varying float vFoe;varying vec4 vMine;'+XRAY_GLSL()+'void main(){gl_FragColor=vec4(xrayed(vMine.rgb,vMine.a,vFoe>2.5?'+v3(X.loot)+':vFoe>1.5?'+v3(X.foe)+':'+v3(X.tint)+',light),1.);\n#include <colorspace_fragment>\n}'})
  }
  end(){
    if(this.surfaces&&!this.surfaceMap.value)this.surfaceMap.value=UnitAtlas.texture();
    this._flags?.end();const on=this.n>0;this.plains.value=this.plain?1:0;if(!this.mesh)return;
    this.mesh.visible=on;this.mark.visible=on&&this.scene===this.V.scene;this.round.visible=on&&World3D.rounds();if(this.cast)this.cast.visible=false;this.rim.end();if(!on)return;
    // (as many corners as the fullest body)
    this.geos.forEach((g,i)=>{g.instanceCount=this.n;if(i<3)g.setDrawRange(0,i?this.least:this.most)});
    this.buf.clearUpdateRanges();this.buf.addUpdateRange(0,this.n*UNIT_AT.size);this.buf.needsUpdate=true
  }
  stands(){return !!this.mesh?.visible}
  // (laid flat by the lamps, once those are set: only the men in a lamp's reach, first in their list; all of them where no map of
  //  the people's shadows is drawn (the pace's last step, a cave). lit: whether the ground under each is read next frame)
  flat(on){
    on=on&&World3D.casts();this.lit=on;if(!this.cast)return;this.cast.visible=on;if(!on)return;
    const U=this.U,P=U.lampP.value,N=U.lampN.value,a=this.data,S=UNIT_AT.size;let n=this.n;
    if(World3D.pace.get('men')>0&&!B?.interior){n=0;
      for(let i=0;i<this.n;i++){const j=i*S;let near=false;for(let q=0;q<N*4&&!near;q+=4)near=(P[q]-a[j])**2+(P[q+1]-a[j+1])**2+(P[q+2]-a[j+2])**2<P[q+3]*P[q+3];
        if(near){if(n<i)for(let q=0,o=n*S;q<S;q++){const v=a[o+q];a[o+q]=a[j+q];a[j+q]=v}n++}}}
    this.geos[2].instanceCount=n;this.cast.visible=n>0
  }
  shade(U0,known){const i=known?1:0,M=this.shadeM||(this.shadeM=[]);this.twin.material=M[i]||(M[i]=View3D.menMat(known,this.V.flip,U0,this.body));return this.twin}

  /* a marcher on the map (marchdraw.js drawMarcherAt): L his look, G what he carries (marchgear.js), act his moment over an edge,
     pose his sprite's (a climb, an edge), cut the water up him (figure px), up how high a beast flies (px). True: he stands, his flag and the water about him the
     sheet's still */
  march(u,o,L,G,act,pose,cut,up=0){
    if(!this.on||!unitLooks(L))return false;
    const W=World3D,n=W.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,go=marchWalks(u),w=heldWeapon(L),pole=!!w&&holdKind(w)==='pole'&&w!=='javelin',torch=G.torch>0;
    // (one at drill, world/drill.js: his weapon out; one fresh from a fight puts his away: sheath3d.js back)
    const out=u.drill||L.beast?1:Sheath3D.back(u,L),v=(torch?UNIT_TORCH:0)|(G.bare?UNIT_EMPTY:0)|(out<SHEATH3D.draw.out?UNIT_SHEATHED:0);
    const t=(u.walk||0)/this.stride(L,v,k)+(u.id||0)*.25,arms=pole&&SHOULDER.on?'march':'walk';
    let low='idle',lt=Units3D.idle(u.id),high='idle',ht=lt,tip=0;
    const g=act.edge,E=g&&!L.beast&&!L.mount?{clip:Units3D.edge(g),t:g.q,lean:0}:Units3D.steep(pose,t),pc=L.beast||L.mount?null:this.pace(u,go,false);
    if(g&&E){low=high=E.clip;lt=ht=g.q}
    else if(E){low=E.clip;high=pole&&pose<=26?arms:low;lt=ht=E.t;tip=E.lean}
    else if(pc){low=pc;high=arms==='walk'?pc:arms;lt=ht=t}
    // (a band at the fallen it came for, searching them (world/carcasses.js seek): two of three down at it, the third on his feet)
    else if(o.corpse&&o.idle&&!cut&&!L.beast&&!L.mount&&(u.id||0)%3){low=high='crouch:search';lt=ht=Units3D.loop(low,u.id)}
    // (one at his rest or a chore where his army rests: data/rest.js REST.ease)
    else if(u.stance&&!go&&!cut&&!L.beast&&!L.mount){low=high=u.stance;lt=ht=Units3D.loop(low,u.id)}
    // (one at drill: his blow, his shot or his guard, by the drill's own beat: world/drill.js clip)
    else if(u.drill&&!go&&!cut&&!L.beast&&!L.mount){const D=Drill.clip(u);low=high=D[0];lt=ht=D[1]}
    if(reducedMotion()&&!go)lt=ht=0;
    if(out>0&&out<1&&!E)high='draw',ht=out;
    const dir=g?g.dir:u.dir??marchFacing(o),X=n.footX+(act.dx||0),Z=n.footZ+(act.dz||0);
    if(L.beast)return this.beasts.roam(u,L,n.footX,n.up+act.dy,n.footZ,k,dir,go,cut,up);
    if(L.mount){if(!this.beasts.march(u,L,v,G,n.footX,n.up+act.dy,n.footZ,k,dir,go,cut,out))return false}
    else{if(!this.put(L,v,X,n.up+act.dy,Z,k,dir,low,lt,high,ht))return false;if(tip)this.lean(tip);if(cut)this.wade(this.line(cut*k))}
    if(torch)this.torch(u,G,k);
    return true
  }
  // (the torch of the man last put, burning in his off hand: its flame and its light the scene's; the picture's is left out)
  torch(u,G,k){const W=World3D,P=this.spot(UNIT_SPOT.flame),M=MARCH_GEAR;W.fires.burn(P.x,P.y,P.z,u.id,G.torch,k*.55);W.fires.light(P.x,P.y,P.z,u.id,M.light,Math.min(M.glow,M.band/G.lit));G.torch=0}
  // (over an edge or on a slope, by his sprite's pose there (marchdraw.js marchAct): his stance, how far through it, his lean; null, on the level)
  static edge(g){return 'ledge:'+g.way+':'+Math.round(g.h)+':'+Math.round(g.r/2)*2}
  static steep(pose,t){
    return pose>=CRAWL_POSE&&pose<CRAWL_POSE+4?{clip:'climb',t,lean:.75}:pose===JUMP_POSE?{clip:'run',t:.25,lean:0}:pose>=CLIFF_POSE&&pose<CLIFF_POSE+4?{clip:'cliff',t,lean:0}:
      pose>=19&&pose<=22?{clip:'climb',t,lean:0}:pose>=23&&pose<=26?{clip:'down',t,lean:0}:null
  }
  // (knocked down (stagger.js): his stance and how far through it, his lean, how far he is thrown the way he faces, figure px)
  static floored(u){
    const way=Stagger.way(u),p=Stagger.phase(u),q=Stagger.ez(Math.min(p.a,p.r)),reel=way==='reel';
    return{clip:way==='back'&&p.sd>0?'fall:face':UNIT_DOWN[way],t:reel?B.t*.8:q,lean:reel?p.sd*STAGGER.fall.lean*q:0,back:p.sd*STAGGER.fall.back*q}
  }
  /* the ground a stride of his covers, k of his figure's px (rig3d.js strides), walking or running: his legs go round once in it,
     so his feet keep to the ground he treads. A rider's and a beast's are their own (beast3d.js gait); his body not made yet, as
     his sprite's */
  stride(L,o,k,run){const b=L.beast||L.mount?null:this.store.body(L,o);return (b?b.stance.rig.strides[run?1:0]:4*UNIT_STEP)*k}
  // (one no march turns (a watchman on his beat) turned to the way he goes, never snapped: WORLD3D.units.turn rad a second)
  turned(m,to){
    let s=this.turns.get(m);const now=this.clock;if(!s){this.turns.set(m,s={d:to,t:now});return to}
    let a=(to-s.d)%(2*Math.PI);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;const r=WORLD3D.units.turn*Math.min(.1,Math.max(0,now-s.t));s.t=now;return s.d+=Math.max(-r,Math.min(r,a))
  }
  // (how far through his round at ease one is, each his own: rig3d.js STAND)
  static idle(id,seconds=STAND.t){
    if(reducedMotion())return 0;
    // Keep the hero aligned with the shadow. No simulation random draws.
    if(!id)return (B?B.t:Time.t)/seconds;
    let seed=0;
    if(typeof id==='number')seed=Math.trunc(id*1024);
    else for(let i=0;i<id.length;i++)seed=Math.imul(seed,31)+id.charCodeAt(i);
    const h=Math.imul(seed^(seed>>>16),0x9e3779b1)>>>0;
    const rate=.94+((h>>>16)&255)*(.12/255);
    return (B?B.t:Time.t)*rate/seconds+(h>>>8)/16777216
  }
  // (and through a stance of the map's own, UNIT_LOOP: 0 to 1, round and round; one with no round: done)
  static loop(clip,id){const s=UNIT_LOOP[clip]||UNIT_LOOP[clip.split(':')[0]];if(!s)return 1;if(reducedMotion())return 0;const t=(B?B.t:Time.t)/s+(id||0)*.37;return t-Math.floor(t)}
  // (out of a fight what has a sheath is put away: sheath3d.js)
  static sheathed(L){return Sheath3D.can(L)?UNIT_SHEATHED:0}
  // One of a holding's watch, on its walls or before its houses (world/wallwatch.js draw), at night with his torch; one at drill
  // at his blows, his weapon out, or seated at his rest (world/drillguard.js).
  watch(m){
    const n=World3D.now,L=!m.inside&&n&&this.on?marchLook(m,m.army):null;if(!unitLooks(L))return false;
    const T=WALL_WATCH.torch,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,w=heldWeapon(L),tl=m.torch&&Clock.isNight?Math.min(1,darkness()/T.fade):0,v=(tl?UNIT_TORCH:0)|(m.drill?0:Units3D.sheathed(L)),t=(m.walk||0)/this.stride(L,v,k),at=m.walking?null:m.drill?Drill.clip(m):m.stance?[m.stance,Units3D.loop(m.stance,m.id)]:null,low=m.walking?'walk':at?at[0]:'idle',lt=m.walking?t:at?at[1]:Units3D.idle(m.id);
    if(!this.put(L,v,n.footX,n.up+(m.up??this.line(m.z||0)),n.footZ,k,this.turned(m,m.dir),low,lt,m.walking&&w&&holdKind(w)==='pole'&&SHOULDER.on?'march':low,lt))return false;
    if(tl){const P=this.spot(UNIT_SPOT.flame),F=World3D.fires;F.burn(P.x,P.y,P.z,m.id,tl,k*.55);F.light(P.x,P.y,P.z,m.id,T.light,tl*Math.min(T.glow,T.band/Math.max(1,m.w.torches)))}
    return true
  }
  // (how far up a model stands the line drawn px up its card)
  line(px){return px/this.V.rise}
  // (the look a man in a fight is shown in: his own, his side arm's in a melee, his own still when down; the bake's, fewer: spritebake.js)
  wears(u,down){const L=down&&!ST[u.type]?.beast?unitLook(u):modelLook(u);return u.kneels?Surrender.look(u,L):L}
  /* a man in a fight, on the map or on a field of its own (render.js drawUnitAt): moved and cl (going up or down a slope) as his
     sprite's; hit: struck just now; cut the water up him, figure px */
  fight(u,moved,cl,hit,cut){
    const L=this.wears(u,false);if(!this.on||!unitLooks(L))return false;
    if(moved&&Stagger.shoved(u))moved=false;// (thrown: his feet brace under him, they do not walk it)
    const w=B.world,n=w&&World3D.now,k=(w?WORLD_BATTLE.sprite/w.scale:1)*(u.bossK||1),age=u.atkAt==null?1e9:B.t-u.atkAt,run=moved&&u.spdNow>u.s.spd*.75,shoots=!!u.s.range&&!u.inMelee,dk=Defence.now(u),rl=Stagger.reel(u);
    const four=!!(L.beast||L.mount),F=this.footing(u,moved,shoots,four),dir=F.l,fast=run&&!F.back,t=this.tread(F,u,this.stride(L,0,1,fast))+(u.v||0)*.25,hurt=Units3D.hurt(u,L.beast?dir:F.d,rl),pc=four?null:this.pace(u,moved,fast);let low,lt=t,high=null,ht=0,tip=this.bend(u),dx=0,side=0,bd,bl;
    // (his weapon on its way out of its sheath as the fight begins, or back into it when it is won: sheath3d.js drawn)
    const out=L.beast||dk==='parry'||dk==='block'?1:Sheath3D.drawn(u,L),v=out<SHEATH3D.draw.out?UNIT_SHEATHED:0;if(v)this.store.body(L,0);// (the one with it in hand made meanwhile)
    if(moved)low=cl==='up'?'climb':cl==='down'?'down':pc||(fast?'run':'walk');else if(pc)low=pc;else{low='idle';lt=Units3D.idle(u.id)}
    // (over an edge of the land, as on the march: marchdraw.js MarchEdge; a blow or a hit meanwhile plays over it)
    const led=MarchEdge.fight(u,moved),g=four?null:led?.edge;if(g){low=Units3D.edge(g);lt=g.q}
    const defence=dk&&!L.beast&&!u.shot&&Guard3D.contact(u,dk,L);
    if(u.kneels)high='crouch:pray',ht=Units3D.loop(high,u.id);// (he has given himself up: battle/surrender.js)
    else if(u.stun>0)high='stun',ht=B.t*.8;
    else if(u.shot)high='aim',ht=u.shot.t/(u.shot.aim||1);
    else if(dk==='dodge'){
      ht=(B.t-u.defAt)/DEFENCE.anim;high=UNIT_HURT.dodge[Units3D.sways(u)];
      const w=2*Math.sin(ht*Math.PI);
      if(u.defV==='side')side=(u.id&1?1:-1)*w;else dx-=w
    }
    else if(defence){
      high=defence.clip;ht=defence.t
    }
    else if(shoots&&age<ATK_ANIM)high='loose',ht=age/ATK_ANIM;
    // (a blow struck or wound up: its own clip, as long as it lasts, blows3d.js; a big one's an overhead one)
    else if(!shoots&&!L.beast&&(bd=this.store.body(L,0))&&(bl=Blow3D.of(u,bd.stance.rig,L.size?'overhead':null)))high='atk:'+bl.id,ht=bl.t;
    else if(hurt)high=hurt.clip,ht=hurt.t;
    else if(shoots&&u.cd>0&&u.atkAt!=null&&!moved){high='load';ht=(age-ATK_ANIM)*1.1%1}
    else if(out>0&&out<1)high='draw',ht=out;
    else if(!v&&!moved&&!g&&this.near(u))high='guard',ht=lt;
    if(hurt&&high!==hurt.clip&&!L.beast)tip+=UNIT_HURT.jar*Math.sin(hurt.t*18.8)*(1-hurt.t);
    if(high===null){high=low;ht=lt}
    // (standing, his legs go with his arms: a blow's stride, a guard's; not while he pulls up, his legs his step's last)
    if(!moved&&!pc&&!g){low=high;lt=ht}
    // (thrown back, he is moved; it is his trunk that takes it, in his stance (hurt), not all of him tipped over: a beast's and a mount's too, beast3d.js takes)
    if(rl){tip+=rl.lean*UNIT_HURT.lean;dx+=rl.dx}
    let x=w?n.footX:u.x,y=(w?n.up:this.up(u.x,u.y))+(u.lifted&&w?0:(u.z||0)*k),z=w?n.footZ:u.y,wash=hit?UNIT_HIT:this.mood(u);
    if(led){x+=led.dx||0;y+=led.dy;z+=led.dz||0}
    if(u.afoot&&u.horse&&!L.mount){
      const p=Beasts3D.mounting(u,F);
      if(p){
        if(!this.beasts.dropped(L,p,x,y,z,k,v))return false;
        if(cut)this.wade(this.line(cut*k)-p.lift*k);
        this.wash(wash);return true
      }
      const gap=Beasts3D.clearance(u,w?WORLD_BATTLE.sprite:1)*k;
      if(gap){x+=Math.sin(u.horse.dir)*gap;z-=Math.cos(u.horse.dir)*gap}
    }
    if(L.beast){const A=this.beasts,D=A.doing(u,BEASTS3D[L.beast],hurt,run);return A.wild(u,L,x+Math.cos(dir)*dx*k,y,z+Math.sin(dir)*dx*k,k,dir,moved,D,A.jolt(hurt,run),cut,wash)}
    if(L.mount){const c=Math.cos(dir)*dx*k,s=Math.sin(dir)*dx*k;return this.beasts.fight(u,L,x+c,y,z+s,k,dir,moved,{high,ht,tip,hurt,run,twist:F.t,v},rl,cut,wash)}
    if(!this.put(L,v,x,y,z,k,g?g.dir:dir,low,lt,high,ht))return false;
    if(!g)this.twist(defence?Guard3D.turn(u,dir,F.t,FOOTING.twist,defence.t):F.t);if(tip)this.lean(F.back?-tip:tip);if(cut)this.wade(this.line(cut*k));
    if(defence)this.contact(u,y-(u.lifted&&w?0:(u.z||0)*k));
    if(dx||side)this.move((this.s*dx-this.c*side)*k,(this.c*dx+this.s*side)*k);
    if(!(v&UNIT_SHEATHED))UniqueFx.holds(u,this.data[this.j+1],i=>this.spot(i?UNIT_SPOT.tip:UNIT_SPOT.hand));this.wash(wash);return true
  }
  /* his step as he sets off and pulls up (GAIT.ease: grown to its full in t s and back, in n shares, each a stance of its own):
     the stance his legs are in, null once he stands. moved: he goes; run: at a run */
  pace(u,moved,run){
    const E=GAIT.ease,now=this.clock;let s=this.paces.get(u);if(!s)this.paces.set(u,s={k:moved?1:0,t:now,run});
    const dt=Math.min(.1,Math.max(0,now-s.t));s.t=now;if(moved)s.run=run;s.k=Math.max(0,Math.min(1,s.k+(moved?dt:-dt)/E.t));
    const n=reducedMotion()?moved?E.n:0:Math.max(moved?1:0,Math.round(s.k*E.n));return n?UNIT_PACE[s.run?1:0][n-1]:null
  }
  /* struck, or thrown back on his feet (stagger.js reel; a blow that staggers him, duel.js): how he takes it, {kind, way, how (the way, or hunch), clip, t},
     thrown the way the blow went (attacks.js HIT_WAY, a throw's u.reelA) against the way he faces (dir), his feet where they are. null: neither */
  static hurt(u,dir,rl=Stagger.reel(u)){
    const H=UNIT_HURT,O=Units3D.hurting||(Units3D.hurting={});let kind,t,a=HIT_WAY.get(u);
    if(rl){kind='reel';t=rl.e;a=u.reelA}else if(u.stagAt!=null&&B.t-u.stagAt<H.reel){kind='reel';t=(B.t-u.stagAt)/H.reel}else if(u.hitAt!=null&&B.t-u.hitAt<H.hit){kind='hit';t=(B.t-u.hitAt)/H.hit}else return null;
    const c=a==null?-1:Math.cos(a-dir),s=a==null?0:Math.sin(a-dir);
    O.kind=kind;O.way=c<-.5?'front':c>.5?'back':s>0?'right':'left';O.how=kind==='hit'&&O.way==='front'&&Units3D.hunched(u)?'hunch':O.way;O.clip=H.clips[kind][O.how];O.t=Math.max(0,Math.min(1,t));return O
  }
  // (which way he sways clear of one)
  static sways(u){return u.defV!=='side'?'back':u.id&1?'right':'left'}
  // (a blow from before him taken ducked behind his arms, by who he is and when it came: every third)
  static hunched(u){return (Math.floor((u.hitAt||0)*7)+(u.id||0))%3===0}
  // (his lean into his run or back from a stop, eased: physics.js physLean)
  bend(u){const s=this.way.get(u),w=physLean(u);if(!s)return w;const b=s.b??w;return s.b=b+(w-b)*Math.min(1,Math.max(0,B.t-(s.bt??B.t))*8),s.bt=B.t,s.b}
  // (a foe at hand: his guard up, with room before it drops; weapons.js holdOf's own rule, asked by his sprite alone)
  near(u){const t=u.tgt;if(!t||t.hp<=0)return u.nearW=false;const d=Math.hypot(t.x-u.x,t.y-u.y),r=u.s.reach||12;return u.nearW=d<r+22||!!u.nearW&&d<r+34}
  /* how he stands (FOOTING): d the way he looks, his foe when he is near one, shoots or strikes, else the way he goes, else as he stood
     (to the side his sprite faces till he has done either); l the way his legs are, the way he goes, or its opposite when he backs off
     (back); t his trunk's turn on them. Turned, never snapped (WORLD3D.units.turn rad a second). Running from a foe with no blow struck he
     turns and goes; a mount, a beast (four) goes the way it runs, whatever its rider looks at. aim, deed: where your hero aims, and that
     he strikes or guards there (hero3d.js). Struck, he keeps the way he stands,
     and where he is thrown is no way he goes (stagger.js turn, shoved) */
  footing(u,moved,shoots,four=false,aim=null,deed=false){
    const Q=FOOTING,x=u.x,y=u.y,turn=a=>Math.atan2(Math.sin(a),Math.cos(a));let s=this.way.get(u);
    if(!s||s.b0!==B){const d=u.face<0?Math.PI-.4:.4;this.way.set(u,s={b0:B,x,y,d,l:d,r:0,t:0,at:B.t,vx:0,vy:0,ph:null,wp:0,back:false,left:false,aim,aimAt:-9,new:true})}
    const dt=Math.max(0,B.t-s.at),on=moved&&!Stagger.shoved(u),w=WORLD3D.units.turn*dt,m=w*Stagger.turn(u,on?four?'ride':'go':'turn'),ml=four||!on?m:w*Stagger.turn(u,'legs');s.at=B.t;if(aim!==s.aim){s.aim=aim;s.aimAt=B.t}
    if(dt>0){const e=s.vx||s.vy?Math.min(1,dt*Q.ease):1,dx=x-s.x-(u.kx||0)*dt,dy=y-s.y-(u.ky||0)*dt,go=Math.abs(dx)+Math.abs(dy)<Q.slip;if(go){s.vx+=(dx/dt-s.vx)*e;s.vy+=(dy/dt-s.vy)*e}s.x=x;s.y=y}
    const g=u.tgt,live=g&&g.hp>0,to=aim??(live?Math.atan2(g.y-y,g.x-x):null),going=moved&&Math.hypot(s.vx,s.vy)>Q.least,way=going?Math.atan2(s.vy,s.vx):0,fast=u.spdNow>Q.leave*u.s.spd;
    deed=deed||live&&!!(u.shot||u.atkAt!=null&&B.t-u.atkAt<ATK_ANIM||Defence.now(u));
    let look=to!=null&&(deed||!!u.nearW||(aim==null?live&&shoots:B.t-s.aimAt<Q.look)&&!moved);
    s.left=look&&going&&fast&&!deed&&Math.abs(turn(way-to))>Q.away[s.left?1:0];if(s.left)look=false;
    const d=look?to:going?way:s.d,first=s.new&&(look||going),near=(a,b,q)=>a+Math.max(-q,Math.min(q,turn(b-a)));if(first)s.new=false;s.d=near(s.d,d,first?9:m);
    // (his legs under him: with the way he goes, off the way he looks)
    let r=look&&going?turn(way-s.d):0;s.back=look&&going&&!(four&&fast)&&Math.abs(r)>Q.back[s.back?1:0];if(s.back)r=turn(r+Math.PI);
    if(first)s.r=r,s.l=s.d+r;else if(four){s.l=near(s.l,s.d+r,m);s.r=turn(s.l-s.d)}else{s.r+=Math.max(-ml,Math.min(ml,r-s.r));s.l=s.d+s.r}
    const most=four?Q.seat:Q.twist;s.t=Math.max(-most,Math.min(most,-s.r));return s
  }
  // (how far through his strides he is by the ground he covers (render.js walkPhase), far a stride of his: backward as he backs off)
  tread(s,u,far){const p=u.walkPhase||0;if(s.ph==null)s.ph=p*UNIT_STEP/far;else s.ph+=(p-s.wp)*UNIT_STEP/far*(s.back?-1:1);s.wp=p;return s.ph}
  // (what his state colours him: broken or fleeing, paler (vfx.js statePic); a boss's coat; lifted, his buff's glow (render.js unitGlow))
  mood(u){
    const g=unitGlow(u)||bossGlow(u);if(g){const c=UNIT_INK.get(g)||UNIT_INK.set(g,/(\d+)\D+(\d+)\D+(\d+)/.exec(g)?.slice(1).map(v=>v/255)||[1,1,1]).get(g);return UnitStore.wash(c[0],c[1],c[2],.16+.12*Math.sin(performance.now()/1000/STATE_FX.pulse*6.283+(u.id||0)*.13))}
    const c=u.boss?.R.tint;if(c)return UnitStore.wash(c[0]/255,c[1]/255,c[2]/255,Math.min(.49,c[3]));
    if(!STATE_FX.on||B.noMorale||u.mor==null)return 0;return resolveOf(u)?.shattered?UNIT_BROKEN:u.rout?UNIT_FLED:0
  }
  // Knocked down, the way he goes (stagger.js), and up again.
  down(u){
    const L=this.wears(u,true);if(!this.on||!unitLooks(L)||!STAGGER.on)return false;
    const w=B.world,n=w&&World3D.now,k=(w?WORLD_BATTLE.sprite/w.scale:1)*(u.bossK||1),dir=this.footing(u,false,false).l;
    const x=w?n.footX:u.x,y=(w?n.up:this.up(u.x,u.y))+(u.lifted&&w?0:(u.z||0)*k),z=w?n.footZ:u.y;
    const drop=Beasts3D.unseated(u,dir);
    if(drop)return this.beasts.dropped(L,drop,x,y,z,k);
    const F=Units3D.floored(u);
    if(L.mount)return this.beasts.down(u,L,x,y,z,k,dir,F);
    if(L.beast){const f=this.store.body(L,0)?.stance.rig.falls;return !!f&&this.beasts.put(L,x,y,z,k,dir,F.lean?UNIT_HURT.clips.hit.front:Beasts3D.fall(f[0],dir),F.lean?BEAST_HURT.hit.peak:F.t)}
    if(!this.put(L,0,x,y,z,k,dir,F.clip,F.t,F.clip,F.t))return false;
    if(F.lean)this.lean(F.lean);const d=F.back*k;this.move(this.s*d,this.c*d);return true
  }
  /* one of the fallen (vfx.js corpseEnts), q through his fall, then lying as he fell: a rider with his mount, a horse killed under one
     that fought on. A skeleton goes down and lies come apart (apart of his fall: bones3d.js) */
  lies(c){if(!DEATHS.on)return null;const h=c.sp?.horse&&DOWN_LOOK.get(c.sp.down);if(h)return mountLooks(h)?mountLook(h):null;const u=DEATH_OF.get(c),V=u&&deathFor(c);if(!V)return null;const L=V.beast?beastLook(u.type,u.worldSide??spriteTeam(u),u.v):deathLook(u);return unitLooks(L)?L:null}
  falls(c,q,x,y,z){
    const L=this.lies(c);if(!L)return false;const u=DEATH_OF.get(c),s=this.way.get(u),k=(!B||B.world?WORLD_BATTLE.sprite/WORLD_BATTLE.scale:1)*(u?.bossK||1),d=c.dir??(c.dir=Dismount.drops.get(u)?.dir??(s?s.d:c.face<0?Math.PI-.4:.4));
    if(!this.laid(c,L,u,q,x,y,z,k,d))return false;const t=u?.boss?.R.tint||u?.tint;if(t)this.wash(UnitStore.wash(t[0]/255,t[1]/255,t[2]/255,Math.min(.49,t[3])));return true
  }
  laid(c,L,u,q,x,y,z,k,d){
    if(L.beast&&!u)return this.beasts.put(L,x,y,z,k,d,Beasts3D.fall(horseDeathOf(c)?.name==='belly'?'slump':'side',d),q);
    const drop=Beasts3D.unseated(u,d,q);
    if(drop)return this.beasts.dropped(L,drop,x,y,z,k);
    const V=deathFor(c);if(L.beast)return this.beasts.put(L,x,y,z,k,d,Beasts3D.fall(V.name||'side',d),q);if(L.mount)return this.beasts.falls(u,L,V,q,x,y,z,k,d);
    if(V.bones&&q>=UNIT_APART)return this.put(BoneRig3D.look(false,d),0,x,y,z,k*(L.size||1),d,'lie',0,'lie',0);if(V.bones)q/=UNIT_APART;
    const clip=UNIT_FALL[V.beast?V.name==='over'?'over':'back':V.fall]||'fall:back';return this.put(L,0,x,y,z,k,d,clip,q,clip,q)
  }
  /* one lying on the map after its fight (world/carcasses.js BodyRot): the body that fell there, else (a hunter's kill, a load) one of
     its kind (who: its type, team, v, and id, by which it died), made once. st, its stage (BodyRot): rotting, washed as
     its picture is (BODY_ROT.tint); its bones at last (bones3d.js), as long as it was. loot: something on it (gfx/loot3d.js) */
  lain(o,who,st,loot){this.spoil=!!loot;try{return this.lays(o,who,st)}finally{this.spoil=false}}
  lays(o,who,st){
    const n=World3D.now;if(!n||!this.on)return false;let c=o.corpse?.sp?o.corpse:LAIN.get(o);
    if(!c){const u={face:o.face||1,hp:0,...who};LAIN.set(o,c={x:o.x,y:o.y,face:u.face,dir:u.dir,sp:corpseOf(u)});DEATH_OF.set(c,u)}
    if(st==='bones'){
      const L=this.lies(c),b=L?.mount?mountKind(L):L?.beast,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale*(DEATH_OF.get(c)?.bossK||1)*(b?BoneRig3D.size(b):L?.size||1);
      const d=c.dir??(c.dir=c.face<0?Math.PI-.4:.4);return !!L&&this.put(BoneRig3D.look(!!b,d),0,n.footX,n.up,n.footZ,k,d,'lie',0,'lie',0)
    }
    if(!this.falls(c,1,n.footX,n.up,n.footZ))return false;if(o.as)o.as.dir??=Math.round(c.dir*100)/100;if(st==='rot')this.wash(UNIT_ROT);return true
  }
  /* one of the map's people (people.js drawFig): s his picture (whose it is and his pose on it: peopleSprite), drawn at (X, Y) by the
     entry the figures are drawing, sc his size, cut the water up him; (mx, my) his foot on the map: an entry before it (one at his
     work in a yard, townfolk.js: drawn after his yard) has him stand there, as much higher as his picture is, or his yard hides him.
     act: what he is at, a stance of the map's own (UNIT_LOOP; else his picture's: its act, its pose; a lute in his hand, standing, he
     plays it); dir: the way he faces at it (rad on the map: a fire he sits at), else his picture's side */
  figure(s,X,Y,face,sc,cut,mx,my,id,act,dir){
    const L=s.who,n=World3D.now,T=ctx.__tape,m=T?.m;if(!L||!n||!this.on||!unitLooks(L)||m[1]||m[2])return false;
    // (at a blow with it, or a workman with his tool, in his hand)
    const v=L.beast||L.tool||act?.startsWith('atk')||(!act&&s.pose>=6&&s.pose<=14)?0:Units3D.sheathed(L),b=this.store.body(L,v);if(!b||L.mount&&!this.store.body(mountLook(L),0))return false;
    const k=figK()*sc*Math.abs(m[0]),dx=m[0]*X+m[4],dz=m[3]*Y+m[5],p=s.pose||0,walk=!act&&p>=2&&p<=5,blow=!act&&p>=6&&p<=14,yard=my!=null&&dz<-1.5,right=face*(m[0]<0?-1:1)>0,rise=this.V.rise,
      own=walk||blow?null:act||s.act||(L.weapon==='lute'&&!L.mount?'play':null),
      clip=walk?'walk':blow?['atk:swing','atk:thrust','atk:overhead'][(p-6)/3|0]:own||'idle',t=walk?(p-2)/4+.125:blow?(p-6)%3*.35+.1:own?Units3D.loop(own,id):Units3D.idle(id||X*.013+Y*.017),
      x=n.footX+dx,z=n.footZ+(yard?0:dz),y=n.up+(yard?-dz*Math.sqrt(1-rise*rise)/rise:Math.abs(dx)+Math.abs(dz)>2?this.up(x,z)-this.up(n.footX,n.footZ):0);
    dir=this.goes(b,mx??x,my??z,right,walk,dir);
    // (a horse, or one riding: its stride by the ground it covers)
    if(L.mount||L.beast){
      const step=BEASTS3D[L.mount?mountKind(L):L.beast].step,f=this.crowd[this.nc-1];
      const rest=L.beast&&s.act||'idle';
      const go=walk?f.pace>.5*k?['trot',f.go/(step[1]*k)]:['walk',f.go/(step[0]*k)]:
        [rest,rest==='idle'?Units3D.idle(id||x*.013+z*.017,BEAST3D.idle):reducedMotion()?0:Time.t*.3+(id||0)*.37+(mx??x)*.11];
      return L.mount?this.beasts.ride(L,v,x,y,z,k,dir,go[0],go[1],0,blow?clip:'seat',blow?t:go[1],0,cut):this.beasts.put(L,x,y,z,k,dir,go[0],go[1],0,cut)
    }
    // (on foot: his stride by the ground he covers too, not his picture's four steps, so he walks as a marcher does)
    const go=walk?this.crowd[this.nc-1].go/(b.stance.rig.strides[0]*k)+(id||0)*.25:t;
    if(!this.put(L,v,x,y,z,k,dir,clip,go,clip,go))return false;
    if(cut)this.wade(this.line(cut*k));return true
  }
  /* the way one of the map's people faces: the way he has walked since the last frame's nearest of his body (b); standing, to the side
     his picture faces, half turned to you, or the way asked (to, rad). go: how far he has gone, pace: px a frame */
  goes(b,x,z,right,walk,to){
    const was=this.folk||(this.folk=[]),now=this.crowd||(this.crowd=[]),side=to??(right?.4:Math.PI-.4);let o=null,e=5;
    for(let i=0;i<this.nf;i++){const f=was[i],d=Math.abs(f.x-x)+Math.abs(f.z-z);if(f.b===b&&d<e){e=d;o=f}}
    const f=now[this.nc]||(now[this.nc]={});this.nc++;f.b=b;f.x=o?o.x:x;f.z=o?o.z:z;f.d=o?o.d:side;f.w=o?o.w:side;const far=o?Math.hypot(x-o.px,z-o.pz):0;f.go=(o?o.go:0)+far;f.pace=o?o.pace+(far-o.pace)*.1:0;f.px=x;f.pz=z;
    if(!walk)f.w=to!=null||Math.cos(f.d)*Math.cos(side)<-.2?side:f.w;else if(Math.hypot(x-f.x,z-f.z)>.7){f.w=Math.atan2(z-f.z,x-f.x);f.x=x;f.z=z}
    let a=(f.w-f.d)%(2*Math.PI);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;const m=Math.min(.3,WORLD3D.units.turn*this.dt);return f.d+=Math.max(-m,Math.min(m,a))
  }
  // (the flag of the man last put, a model by him (gfx/flags3d.js): b his army's banner in sizes Q (marchgear.js BATTLE_BANNER,
  //  MARCH_BANNER), at his back, or pole (the weapon it stands for: MARCH_GEAR.pole) on a spear of its own in his hand; stood on the ground by him while he stands; its top on his
  //  picture's card ([across, up]: onCard), for the mark over it)
  flag(b,Q,pole,stands){
    const w=pole?UNIT_SPOT.hand:UNIT_SPOT.back,P=this.spot(w),dir=Math.atan2(this.c,this.s),F=this.flags;
    const h=pole?F.hold(b,Q,P.x,P.y,P.z,this.k,dir,WPN[(MARCH_GEAR.pole[pole]||['spear'])[0]][0]+Math.round(Q.pole*FLAGS3D.worn.spear),stands?this.data[this.j+1]:null):F.carry(b,Q,P.x,P.y,P.z,this.k,dir),C=this.onCard(w);
    C[1]+=h*this.V.rise;return C
  }
}
// (apart: the share of a skeleton's fall after which he is a heap of bones)
const UNIT_APART=.7,UNIT_INK=new Map(),UNIT_HIT=UnitStore.wash(1,1,1,.72),UNIT_BROKEN=UnitStore.wash(.6,.62,.68,.42),UNIT_FLED=UnitStore.wash(.75,.77,.8,.26),UNIT_ROT=UnitStore.wash(58/255,72/255,30/255,.45),LAIN=new WeakMap();
