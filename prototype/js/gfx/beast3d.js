'use strict';
/* ---------- the mounts and the beasts as models in the 3D view (Beasts3D): each one more body in the men's own mesh (unit3d.js),
   its shape and its clips its rig's (beastrig3d.js). A rider sits where his mount's back is in its stance, so he rises, pitches and
   rears with it. Drawn only; off (WORLD3D.units.mounts, beasts false) they are the cards they were ---------- */
// A mount item can have its own model within the horse sprite family.
const mountKind=L=>L.mount==='horse'&&BEASTS3D[L.mountModel]?L.mountModel:L.mount==='wolf'?'mount_wolf':L.mount;
const mountLooks=L=>WORLD3D.units.mounts&&!!BEASTS3D[mountKind(L)];
// (his mount's own look: its kind and coat as people.js drawMount's, his side's colour, its barding or its saddle), kept with his
const MOUNT_LOOKS=new WeakMap();
function mountLook(L){
  let m=MOUNT_LOOKS.get(L);if(m)return m;
  const beast=mountKind(L);
  m={beast,coat:L.coat||L.mountC||BEASTS3D[beast].coat,team:L.team,saddled:!L.loose,
    barded:!!L.barded,bard:L.barded?L.bard||BARD_DEFAULT:null,chanfron:L.chanfron,saddle:L.saddle,bags:L.bags};
  MOUNT_LOOKS.set(L,m);return m
}
/* a beast's or a monster's look, by its kind (a breed's body its kind's: data/monsters.js MONSTER_BREEDS), its variant's coat (engine/
   beasts.js) and whether it is one of yours: a band of blue. A troll goes on two legs: a person's body, his size (TROLL). null: a picture's */
const BEAST_LOOKS=new Map(),TROLL={race:'troll',size:1.65,weapon:'club',outer:'#6a4e36',hair:'dark'};
function beastLook(type,team,v){
  if(!WORLD3D.units.beasts)return null;const mine=team===0||team===2,n=(v||0)%3,key=type+n+(mine?'m':'');let L=BEAST_LOOKS.get(key);if(L!==undefined)return L;
  const w=wildKind(type),k=w||breedOf(type),D=PX._beastKit.KINDS,C=BEASTS3D[k]?.coats?.[n]||(D[w||type]||D[k])?.coats?.[n]||BEASTS3D[k]?.coat,band=mine?'blue':null;
  L=k==='troll'?{...TROLL,skin:PX.ramp(C),band}:BEASTS3D[k]?{beast:k,coat:C,ramp:typeof C==='string',v:n,band}:null;BEAST_LOOKS.set(key,L);return L
}
// (one in a fight, by its look: a beast's, a person's)
const modelLook=u=>ST[u.type]?.beast?beastLook(u.type,u.worldSide??spriteTeam(u),u.v):u.inMelee?sidearmLook(u):unitLook(u);
/* the numbers: slip px of a figure a frame past which it was set down there, not gone there; ease, how fast its pace is read (a
   second); hold, how much slower than it broke into a gait it drops out of it; slope: rad it tilts with the ground at most, look px
   of a figure fore and aft it reads it at; charge px a rider's lance comes down before his foe; turn: how fast one no one guides comes round (rad
   a second); bow: how fast a grazing one's head goes down and up, or it lies down (a second); flinch: rad all of one struck at a run
   pitches from the blow, its stride kept; gather: px of a figure a mount's hind legs come under it as it rears to wheel, crouch: rad its rider leans in to its neck then */
const BEAST3D={idle:3.6,contact:.5,slip:60,ease:6,hold:.8,slope:{most:.32,look:7,ease:7},charge:85,turn:7,bow:1.8,flinch:.1,gather:2.5,crouch:.5,bank:.145,bankRate:2.6,settle:9};

const LOOSE3D={alarm:.42,brake:.48,bite:.32,hit:.36,rest:5,cycle:14,graze:2.5};
const BEAST_MOVE={push:.19,brake:.42,recover:.24,heave:.38,turn:4.3,roll:.26};
class Beasts3D{
  constructor(men){this.men=men;this.going=new WeakMap();this.flying=new WeakMap();this.paws=new WeakMap();this.at={x:0,y:0,z:0,pitch:0,lift:0}}
  /* how one goes: its gait by its pace over the ground it covers, and how far through its stride it is, so its feet keep to the ground
     they tread: {clip, t}. who: it, by which its going is kept; moved: whether it goes (paused, it is held mid stride) */
  gait(who,K,x,z,k,moved,dir){
    const now=performance.now()/1000;
    let s=this.going.get(who);
    if(!s||s.kind!==K){
      s={kind:K,x,z,t:now,v:0,p:(Beasts3D.beat(who)*.37)%1,g:0,tip:0,dir,frame:now,bank:0,pace:0,load:0};
      this.going.set(who,s)
    }
    const d=Math.hypot(x-s.x,z-s.z)/k,dt=now-s.t,frame=now-s.frame;
    s.frame=now;s.dt=Math.min(.1,frame);
    const paused=B?B.paused:G.paused,before=s.g,jump=d>=BEAST3D.slip||frame>.3;
    if(paused&&!d){s.t=now;moved=!!s.g}
    else if(!moved||d>=BEAST3D.slip){
      s.v=s.g=0;s.x=x;s.z=z;s.t=now
    }else if(d>.001&&dt>0){
      const v=d/Math.max(dt,.008),level=v=>v>K.from[1]?3:v>K.from[0]?2:1;
      s.v=s.g?s.v+(v-s.v)*Math.min(1,dt*BEAST3D.ease):v;
      s.g=Math.max(level(s.v),Math.min(s.g,level(s.v/BEAST3D.hold)));
      const stride=d/K.step[s.g-1]%1;
      s.p=(s.p+(B&&this.men.way.get(who)?.back?1-stride:stride))%1;
      s.x=x;s.z=z;s.t=now
    }
    const active=dir!=null&&(K.horseTack||K.ruff||K.muzzle),detailed=active&&!jump&&this.detail(k);
    if(dir!=null&&!paused){
      if(K.seat||detailed&&K.muzzle==='tiger')this.balance(s,dir,frame,jump);
      else{s.dir=dir;s.bank=0}
    }
    const g=moved?this.as(s.g===3?'run':s.g===2?'trot':'walk',s.p):this.stand(who);
    g.balance=dir==null?null:s;
    if(!active)return g;
    if(!detailed){
      s.push=s.stop=0;s.facing=dir;return g
    }
    return this.ground(s,g,before,moved,paused?0:s.dt)
  }
  detail(k){return !this.men.plain&&!(k<this.men.small)&&!this.men.rec&&!reducedMotion()}
  // Keep stride phase tied to distance, including the first strides out of a crouch.
  ground(s,g,before,moved,dt){
    const K=s.kind,Q=BEAST_MOVE,bear=K.muzzle==='bear',predator=K.ruff||K.muzzle;
    const length=bear?Q.heave:predator?Q.recover:Q.brake;
    if(moved){
      s.stop=0;
      if(s.g===3&&before<3)s.push=bear?Q.heave:Q.push;
      else if(s.push>0)s.push=Math.max(0,s.push-dt);
      if(s.g!==3)s.push=0;
      if(s.push>0)g.clip='run:push'
    }else{
      s.push=0;
      if(before>=2)s.stop=length;
      else if(s.stop>0)s.stop=Math.max(0,s.stop-dt);
      if(s.stop>0){g.clip=predator?'recover':'brake';g.t=1-s.stop/length}
    }
    if(K.muzzle==='tiger'&&s.g===3&&Math.abs(s.bank)>.045)g.clip=s.bank>0?'run:left':'run:right';
    if(bear){
      const a=s.dir-(s.facing??s.dir),limit=Q.turn*dt;
      s.facing=moved||s.stop>0?(s.facing??s.dir)+Math.max(-limit,Math.min(limit,Math.atan2(Math.sin(a),Math.cos(a)))):s.dir;
      g.dir=s.facing
    }
    return g
  }
  // Shared by free flyers and the hero's mount. Height and attacks stay on the simulation clock.
  flight(u,K,k,dir,up,g,phase){
    if(!this.detail(k)){this.flying.delete(u);return g}
    const time=B?B.t:Time.t,Q=BEAST_MOVE;
    let s=this.flying.get(u);
    if(!s||s.kind!==K||time-s.time>.5||time<s.time){
      s={kind:K,dir,time,bank:0,up:0};
      this.flying.set(u,s)
    }
    const dt=time-s.time,delta=dir-s.dir;
    if(dt>0){
      const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
      s.bank+=(Math.max(-Q.roll,Math.min(Q.roll,turn*.12/dt))-s.bank)*(1-Math.exp(-dt*7))
    }
    s.dir=dir;s.time=time;
    const f=phase&&FLIGHTS.get(u);
    const max=B?FLIGHT.battle.hero*BattleFlight.scale()*k:K===BEASTS3D.dragon?FLIGHT.map.h.dragon:FLIGHT.map.h.griffin;
    if(up>s.up)s.down=false;
    if(up<s.up)s.down=true;
    s.up=up;
    const height=up/max;
    if(g.clip==='fly'){
      const launch=f?phase==='rise'&&f.t<FLIGHT.battle.rise*.65:!s.down&&height<.65;
      const flare=f?phase==='dive':s.down&&height<.8;
      if(launch){g.clip='launch';g.t=f?f.t/(FLIGHT.battle.rise*.65):height/.65}
      else if(flare){g.clip='flare';g.t=f?Math.min(1,f.t/FLIGHT.battle.land):1-height/.8}
    }
    s.diving=phase==='dive';s.landed=null;
    s.roll=s.bank*Math.min(1,up/(k*5));
    if(g.clip==='fly'&&Math.abs(s.roll)>.09)g.clip=s.roll>0?'fly:left':'fly:right';
    g.balance=s;return g
  }
  // The hooves follow distance. The trunk reacts to speed changes and angular velocity.
  balance(s,dir,dt,jump){
    const delta=dir-(s.dir??dir);s.dir=dir;
    if(jump||dt>.3||reducedMotion()){
      s.bank=s.load=s.pace=0;return
    }
    if(dt<=0)return;
    const a=1-Math.exp(-BEAST3D.settle*dt),speed=Math.min(1,s.v/s.kind.from[1]);
    const rate=delta?Math.atan2(Math.sin(delta),Math.cos(delta))/dt:0;
    const turn=Math.max(-1,Math.min(1,rate/BEAST3D.bankRate));
    s.bank+=(turn*speed*BEAST3D.bank-s.bank)*a;
    if(Math.abs(s.bank)<.0005)s.bank=0;
    s.load+=(speed-s.pace-s.load)*a;
    s.pace+=(speed-s.pace)*a
  }
  stand(who){return this.as('idle',Units3D.idle(who.id??Beasts3D.beat(who),BEAST3D.idle))}
  // (its own beat, so no two go alike: by its number, a herd's animal by its own hash)
  static beat(who){return typeof who.id==='number'?who.id:who.rider?.id??((who.h||0)*97+(who.v||0))}
  // (which way one no one guides faces: the way it goes, coming round to it; standing, to the side it looks to (face), none: as it stood)
  heading(who,x,z,k,moved,face){
    const s=this.going.get(who),v=s.px==null?0:Math.hypot(x-s.px,z-s.pz),far=v>.2*k,q=Math.PI*2;let to=null;s.d??=face<0?Math.PI-.4:.4;
    if(moved){if(far)to=Math.atan2(z-s.pz,x-s.px);if(far||s.px==null){s.px=x;s.pz=z}if(to!=null)s.to=to;to=s.to}else{s.px=s.to=null;if(face&&Math.cos(s.d)*face<.2)to=face<0?Math.PI-.4:.4}
    if(to!=null){const a=((to-s.d)%q+q*1.5)%q-Math.PI,m=BEAST3D.turn*(s.dt||0);s.d+=Math.max(-m,Math.min(m,a))}return s.d
  }
  // (how it tilts with the ground under it, eased)
  tilt(who,x,z,k,dir){
    const Q=BEAST3D.slope,s=this.going.get(who),r=Q.look*k,c=Math.cos(dir)*r,d=Math.sin(dir)*r,up=this.men.up,v=Math.max(-Q.most,Math.min(Q.most,-Math.atan2(up(x+c,z+d)-up(x-c,z-d),2*r)));
    if(!s)return v;return s.tip+=(v-s.tip)*Math.min(1,(s.dt||0)*Q.ease+.02)
  }
  // Reserve the next paw during windup. Only a new attack timestamp commits the change.
  tigerPaw(u){
    let p=this.paws.get(u);
    if(!p){p={at:null,right:true};this.paws.set(u,p)}
    if(u.wind)return p.right?'atk':'atk:right';
    if(u.atkAt!=null&&p.at!==u.atkAt){p.at=u.atkAt;p.right=!p.right}
    return p.right?'atk:right':'atk'
  }
  // One beast put, m its look: true if it stands. tip its lean (rad, head down +), lt the water up it (px of a figure).
  put(m,x,y,z,k,dir,clip,t,tip=0,cut=0,wash=0){
    const M=this.men;
    if((clip==='atk'||clip==='atk:right')&&BEASTS3D[m.beast]?.strike&&!this.detail(k))clip='atk:plain';
    if(!M.put(m,0,x,y,z,k,dir,clip,t,clip,t))return false;
    if(tip)M.lean(tip);if(cut)M.wade(M.line(cut*k));if(wash)M.wash(wash);return true
  }
  // (where the back of the one last put is: its place in the scene (swayed to a side with it, struck), its pitch, how far over the ground it stands on)
  seat(tip=0,bank=0){
    const M=this.men,S=M.store.spots,o=M.q*UNIT_SPOT.size,j=M.j,a=M.data,c=Math.cos(tip),d=Math.sin(tip),P=this.at;
    const u=Math.cos(bank),v=Math.sin(bank),x=S[o]*u-S[o+1]*v,h=S[o]*v+S[o+1]*u,y=h*c-S[o+2]*d,z=h*d+S[o+2]*c;
    P.bank=bank*RIDING3D.shift+(reducedMotion()||M.rec?0:S[o+7]*.55);
    P.x=a[j]+(z*M.s+x*M.c)*M.k;P.z=a[j+2]+(z*M.c-x*M.s)*M.k;P.lift=y*M.k;P.y=a[j+1]+P.lift;P.pitch=S[o+6]+tip;P.j=j;return P
  }
  // (his seat on his mount, put under him: null while either has no body yet)
  under(L,o,x,y,z,k,dir,clip,t,tip,cut,wash,balance){
    const M=this.men,m=mountLook(L);if(!M.on||!M.store.body(m,0)||o!=null&&!M.store.body(L,o))return null;
    // Baked sprites replay just their fixed facing and pitch.
    const bank=M.rec?0:balance?.roll??balance?.bank??0,load=balance?.load||0;
    tip-=load*.075;
    if(!this.put(m,x,y,z,k,dir,clip,t,tip,cut,wash))return null;
    if(bank)M.bank(bank);
    const seat=this.seat(M.data[M.j+14],bank);
    const brace=clip==='brake'?Math.sin(Math.PI*t)*(1-t):0;
    seat.lean=(balance?.pace||0)*.12+load*.26-.23*brace;
    return seat
  }
  // A rider and his mount: his arms' clip high at ht, his own lean over his mount's pitch.
  ride(L,o,x,y,z,k,dir,clip,t,tip,high,ht,lean=0,cut=0,wash=0,balance){
    const M=this.men,P=this.under(L,o,x,y,z,k,dir,clip,t,tip,cut,wash,balance);if(!P||!M.put(L,o,P.x,P.y,P.z,k,dir,'ride',0,high,ht))return false;
    M.sits=M.store.body(L,o).stance.rig.hip.userData.y;M.lean(P.pitch*.7+P.lean+lean);if(P.bank)M.bank(P.bank);M.wade(cut?M.line(cut*k)-P.lift:-1e3);if(wash)M.wash(wash);
    // (his shadow from the ground his mount stands on; the round dark there is his mount's)
    const a=M.data,j=M.j;a[j+19]=P.lift;a[j+21]=0;for(let q=16;q<19;q++)a[j+q]=a[P.j+q];return true
  }
  // (a rider's arms: his own clip, sitting where a man on foot would stand or walk)
  static arms(high){return high==='idle'||high==='walk'||high==='run'||high==='climb'||high==='down'?'seat':high}
  // (a stance and how far through it, kept: one at a time)
  as(clip,t){const g=this.D||(this.D={});g.clip=clip;g.t=t;g.balance=null;g.dir=null;return g}
  /* how a mount or a beast takes a blow (unit3d.js Units3D.hurt h; rl, a mount's throw: stagger.js reel): thrown back, or struck and
     not at a run, a stance of its own (beastrig3d.js BEAST_HURT; a mount thrown from the front rears), {clip, t}. Struck at a run it
     keeps its stride (null), all of it pitched from the blow (jolt, rad, + head down) */
  takes(h,run,rl){
    if(!h||h.kind==='hit'&&run)return null;
    return rl&&h.way==='front'?this.as('rear',Math.min(1,Math.abs(rl.lean)/STAGGER.reel.lean)):this.as(UNIT_HURT.clips[h.kind][h.way],h.t)
  }
  jolt(h,run){return h&&run&&h.kind==='hit'?(h.way==='back'?1:h.way==='front'?-1:0)*BEAST3D.flinch*Math.sin(Math.PI*h.t):0}
  /* a rider in a fight (unit3d.js fight): (x, y, z) his place, S what a man on foot would do there (hurt: how he is struck; run: at a
     run); his mount takes the blow with him (takes), his lance comes down as he nears his foe */
  fight(u,L,x,y,z,k,dir,moved,S,rl,cut,wash){
    const K=BEASTS3D[mountKind(L)],G=this.takes(S.hurt,S.run,rl)||this.gait(u,K,x,z,k,moved,dir);
    S.clip=Beasts3D.arms(S.high);S.t=S.clip==='seat'?reducedMotion()?0:G.t:S.ht;
    MountedCombat3D.select(S,u,L,dir,moved);
    const pitch=this.tilt(u,x,z,k,dir)+this.jolt(S.hurt,S.run)+S.recoil*RIDING3D.horse;
    const lean=S.tip*.5+(S.lean||0)-S.recoil*RIDING3D.recoil;
    if(!this.ride(L,S.v||0,x,y,z,k,dir,G.clip,G.t,pitch,S.clip,S.t,lean,cut,wash,G.balance))return false;
    this.men.twist(S.twist);
    if(S.clip.startsWith('cover:')||S.clip.startsWith('parry:'))this.men.contact(u,y-(u.lifted&&B.world?0:(u.z||0)*k));
    return true
  }
  // (knocked down, a rider keeps his saddle: his mount rears, he reels in it)
  down(u,L,x,y,z,k,dir,F){return this.ride(L,0,x,y,z,k,dir,'rear',F.t,0,'stun',B.t*.8,0)}
  /* a beast in a fight (unit3d.js fight): striking, at its breath, leaping, on the wing (world/flight.js), struck, going or standing. S its
     clip if it has one now, z how high over the ground it is */
  wild(u,L,x,y,z,k,dir,moved,S,tip,cut,wash){
    const K=BEASTS3D[L.beast],M=this.men,h=u.lifted?0:M.line(u.z||0)*k;
    const g=S||this.gait(u,K,x,z,k,moved,dir);
    if(K.wing&&h&&(g.clip==='fly'||g.clip==='flyfire'))this.flight(u,K,k,dir,u.z*k,g,BattleFlight.phase(u));
    else if(S){
      this.going.delete(u);
      if(K.strike==='tiger'&&g.clip==='atk')g.clip=this.tigerPaw(u);
      if(K.wing&&g.clip==='atk'&&this.detail(k)){
        const s=this.flying.get(u);
        if(s?.diving&&B.t-s.time<.3&&BattleFlight.phase(u)==='ground'){
          s.diving=false;s.landed=u.atkAt
        }
        if(s?.landed!=null&&s.landed===u.atkAt)g.clip='atk:land'
      }
    }
    y+=h-(u.lifted?0:(u.z||0)*k);
    if(!this.put(L,x,y,z,k,g.dir??dir,g.clip,g.t,h?0:this.tilt(u,x,z,k,dir)+tip,cut,wash))return false;
    if(h){M.data[M.j+19]=h;if(g.balance?.roll)M.bank(g.balance.roll)}
    return true
  }
  /* what a beast does now, as its picture's pose (sprites.js beastPose): its clip and how far through it; null, it goes or stands.
     h: how it is struck (unit3d.js Units3D.hurt); run: at a run */
  doing(u,K,h,run){
    const set=(c,t)=>this.as(c,t),age=u.atkAt==null?1e9:B.t-u.atkAt,fire=u.s.breath&&u.br!=null?(3.5-u.br)/(ATK_ANIM*1.5):9,ph=(u.z||0)>1&&BattleFlight.phase(u),wing=K.wing&&ph&&ph!=='ground';
    if(wing)return set(fire>=0&&fire<1&&K.neck.throat?'flyfire':'fly',B.t*K.wing.beat+(u.id||0)*.37);
    if(fire>=0&&fire<1)return set('breath',fire);// (its blow at its contact as it lands, one wound up drawn back first: battle/landing.js)
    if(u.wind)return set('atk',Blow3D.winding(u.wind,.3,BEAST3D.contact,ATK_ANIM));{const t=age<1e8?Blow3D.through(u,ATK_ANIM,BEAST3D.contact):1;if(t>=0&&t<1)return set('atk',t)}if(u.shot)return set('atk',.28);if((u.z||0)>1)return set('leap',0);
    // (stunned, it stands as one struck from the front at its most)
    return h&&h.kind==='reel'||!(u.stun>0)?this.takes(h,run):set(UNIT_HURT.clips.hit.front,BEAST_HURT.hit.peak)
  }
  // One on the map (unit3d.js march): on the wing (world/flight.js MapFlight), up px of it over the ground.
  roam(u,L,x,y,z,k,dir,go,cut,up){
    const M=this.men,K=BEASTS3D[L.beast];
    if(up&&K.wing){
      const g=this.flight(u,K,k,dir,up,this.as('fly',Time.t*K.wing.beat+(u.id||0)*.37));
      if(!this.put(L,x,y+M.line(up),z,k,dir,g.clip,g.t))return false;
      M.data[M.j+19]=M.line(up);if(g.balance?.roll)M.bank(g.balance.roll);
      return true
    }
    if(K.wing)this.flying.delete(u);
    const g=this.gait(u,K,x,z,k,go,dir);
    return this.put(L,x,y,z,k,g.dir??dir,g.clip,g.t,this.tilt(u,x,z,k,dir),cut)
  }
  // (a dead one's way, by its name (sprites.js deathOf); on its side, its back to you however it faced: its legs to you, it looked to be trotting)
  static fall(how,dir){return 'fall:'+how+((how==='side'||how==='wing')&&Math.cos(dir)<0?'~':'')}
  // (one wheeling in a gate (march.js marchWheel): r how far its mount is up on its hind legs, gathered under it in the middle of the
  // passage: x and z px off its place; null while it is not)
  static wheeling(u,dir,k){
    const w=MARCH_WHEELS.get(u),r=marchRise(w);if(!r)return null;
    const q=BEAST3D.gather*k;return{r,x:(Math.cos(dir)*q-Math.sin(w.from)*w.mid)*r,z:(Math.sin(dir)*q+Math.cos(w.from)*w.mid)*r}
  }
  // A rider on the march (unit3d.js march): v what he holds, G what he carries, out how far his weapon is out of its sheath.
  march(u,L,v,G,x,y,z,k,dir,go,cut,out=0){
    const W=Beasts3D.wheeling(u,dir,k);if(W){this.gait(u,BEASTS3D[mountKind(L)],x,z,k,false);return this.ride(L,v,x+W.x,y,z+W.z,k,dir,'rear',W.r,0,'seat',0,BEAST3D.crouch*W.r,cut)}
    const g=this.gait(u,BEASTS3D[mountKind(L)],x,z,k,go,dir),d=out>0&&out<1;return this.ride(L,v,x,y,z,k,dir,g.clip,g.t,this.tilt(u,x,z,k,dir),G.bare?'march':d?'draw':'seat',d?out:G.bare||reducedMotion()?0:g.t,0,cut,0,g.balance)
  }
  // Feet leave the saddle at zero. The last part of the clip settles on the ground.
  static unseated(u,dir,death=null){
    const f=Dismount.drops.get(u);if(!f)return null;
    const K=BEASTS3D[mountKind(u.horse.look)];if(!K)return null;
    const R=RIDING3D,quiet=reducedMotion(),alive=death==null;
    const time=alive?u.downFor-u.down:f.progress*DISMOUNT.fall+death*GORE.fall;
    const air=alive?Dismount.progress(u):Math.min(1,time/DISMOUNT.fall);
    const getUp=alive?Math.max(0,1-u.down/DISMOUNT.rise):0;
    const hit=!alive&&f.progress===1?1:Math.min(1,time*R.contact/DISMOUNT.fall);
    const along=Math.cos(f.a-dir),side=Math.sin(f.a-dir);
    const way=Math.abs(along)<.55?(side<0?'side~':'side'):along>0?'face':'back';
    const out=Motion3D.ease.out(air),rise=Motion3D.ease.io(getUp);
    const seat=K.seat[1]*(1-out),slide=R.slide*out*(1-rise);
    return {clip:(getUp?'rise:':'unseat:')+way,t:getUp||hit,lean:0,back:0,
      face:dir+(quiet?0:side*R.roll*out*(1-rise)),lift:this.lift(K.seat[0]+f.up,air,quiet),
      dx:seat*Math.cos(dir)+slide*Math.cos(f.a),dz:seat*Math.sin(dir)+slide*Math.sin(f.a)}
  }
  static lift(height,t,quiet){return height*(1-t*t)+(quiet?0:RIDING3D.arc*t*(1-t))}
  dropped(L,p,x,y,z,k,v=0){
    const M=this.men,X=x+p.dx*k,Z=z+p.dz*k,lift=p.lift*k;
    if(!M.put(L,v,X,y+M.up(X,Z)-M.up(x,z)+lift,Z,k,p.face,p.clip,p.t,p.clip,p.t))return false;
    if(M.rec)M.move(p.dx*k,(p.dz-p.lift)*k);
    M.data[M.j+19]=lift;return true
  }
  /* a rider fallen with his mount (sprites.js deathOf): it goes down on its side or its belly, he out of the saddle beside it, flung
     clear, across it or half under it (V.ride), on the side its legs are not: on its side, yours, where his blood is painted */
  falls(u,L,V,q,x,y,z,k,dir){
    const m=mountLook(L),K=BEASTS3D[mountKind(L)],M=this.men;if(!M.store.body(m,0)||!M.store.body(L,0))return false;
    const lie=deathPick(u.id|0,DEATHS.mount,3)==='belly'?'slump':'side',away=Math.cos(dir)<0,s=lie==='side'?away?-1:1:u.id&1?-1:1;
    if(!this.put(m,x,y,z,k,dir,'fall:'+lie+(lie==='side'&&away?'~':''),q))return false;
    const W=V.ride==='clear'?[4,8.5,.7]:V.ride==='across'?[1,5.6,1.3]:[-1.5,4.9,.25];
    const t=Math.max(0,(q-.06)/.94),e=t*t*(3-2*t),c=Math.cos(dir),d=Math.sin(dir);
    const f=(K.seat[1]*(1-e)+W[0]*e)*k,r=W[1]*e*k*s,X=x+c*f-d*r,Z=z+d*f+c*r;
    const air=Math.min(1,t/RIDING3D.contact),lift=Beasts3D.lift(K.seat[0],air,reducedMotion())*k;
    const clip='unseat:'+(UNIT_FALL[V.fall]||'fall:back').slice(5);
    if(!M.put(L,0,X,y+(M.up(X,Z)-M.up(x,z))*e+lift,Z,k,dir+W[2]*s*e,clip,t,clip,t))return false;
    M.data[M.j+19]=lift;return true
  }
  // A voluntary step down runs the same clip backwards. Falls and stairs have their own rules.
  static crossing(u){
    if(!u?.afoot||u.hp<=0||u.high||u.rout||u.down>0||u.stun>0||!u.horse||u.horse.dead)return 0;
    if(u.remount&&u.mountT>0&&!(u.spdNow>0))return Math.min(1,u.mountT/DISMOUNT.mountT);
    const at=u.horse.offAt;
    return at==null||u.shot||(u.atkAt!=null&&u.atkAt>=at)?0:Math.max(0,1-(B.t-at)/RIDING3D.stepOff)
  }
  static weight(h,t){
    return t&&!reducedMotion()?-h.side*RIDING3D.weight*Math.sin(Math.PI*t)**2:0
  }
  static mounting(u,F){
    const t=this.crossing(u),h=u.horse;if(!t||!mountLooks(h.look))return null;
    const [height,seat]=BEASTS3D[mountKind(h.look)].seat;
    const d=h.dir,c=Math.cos(d),s=Math.sin(d),side=h.side,k=B.world?WORLD_BATTLE.sprite:1;
    const ease=(a,b)=>Motion3D.ease.io(Math.max(0,Math.min(1,(t-a)/(b-a))));
    const inPlace=ease(0,.24),up=ease(.36,.73),across=ease(.47,.86);
    const lift=height*up;
    const out=side*RIDING3D.flank*(1-across)-height*this.weight(h,t)*up;
    const dx=(h.x-u.x)/k+c*seat+s*out,dz=(h.y-u.y)/k+s*seat-c*out;
    const face=d+side*RIDING3D.turn*(1-ease(.32,.74));
    const turn=face-F.l;
    F.l+=Math.atan2(Math.sin(turn),Math.cos(turn))*inPlace;
    F.d=F.l;F.r=F.t=0;
    const gap=this.clearance(u,k)*(1-inPlace);
    return {clip:side>0?'mount:left':'mount:right',t,dx:dx*inPlace+s*gap,dz:dz*inPlace-c*gap,lift,face:F.l}
  }
  // The order leaves both at one field position. Keep the standing rider clear until he walks away.
  static clearance(u,k){
    const h=u.horse;
    if((h.offAt==null&&!u.mountT)||u.high||h.dead||h.way)return 0;
    return h.side*Math.max(0,RIDING3D.flank-Math.hypot(h.x-u.x,h.y-u.y)/k)
  }
  // A bite and the counterblow can land on the same tick. Show contact before recoil.
  loosePose(h,g,crossing){
    if(crossing)return g;
    const Q=LOOSE3D,now=B.t,bite=now-(h.biteAt??-Infinity),quiet=reducedMotion();
    if(bite>=0&&bite<Q.bite)return this.as('atk',.3+.7*bite/Q.bite);
    const hurt=now-(h.hurtAt??-Infinity)-(h.biteAt!=null&&h.hurtAt===h.biteAt?Q.bite:0);
    if(hurt>=0&&hurt<Q.hit&&!h.mv)return this.as('hit:front',hurt/Q.hit);
    if(quiet)return g;
    if(h.mv){
      if(h.way==='bolt'&&now-h.boltAt<Q.alarm)return this.as(g.clip+':bolt',g.t);
      return g
    }
    const stop=now-(h.brakeAt??-Infinity);
    if(stop>=0&&stop<Q.brake)return this.as('brake',stop/Q.brake);
    if(h.way||h.stoodAt==null||h.rider.remount||h.fights)return g;
    const wait=now-h.stoodAt-Q.rest-(Beasts3D.beat(h)*.73%5);
    if(wait<0)return g;
    const v=wait%Q.cycle,bow=1/BEAST3D.bow;
    if(v>=2*bow+Q.graze||!BEASTS3D[mountKind(h.look)].horseTack)return g;
    if(B.world?unitWade(h):B.terrain&&groundAt(h.x,h.y)>=TKIND.ford)return g;
    if(v<bow)return this.as('bow',v/bow);
    if(v<bow+Q.graze)return this.as('graze',(v-bow)/Q.graze);
    return this.as('bow',(2*bow+Q.graze-v)/bow)
  }
  /* a mount no one rides (battle/dismount.js Horse draw): standing saddled, bolting, or biting in a warg's fight */
  loose(h){
    const M=this.men,L=h.look;if(!M.on||!L?.mount||!mountLooks(L))return false;
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1,x=w?n.footX:h.x,z=w?n.footZ:h.y,y=w?n.up:M.up(h.x,h.y),G=this.gait(h,BEASTS3D[mountKind(L)],x,z,k,!!h.mv);
    const t=Beasts3D.crossing(h.rider),p=this.loosePose(h,G,t);
    let d=h.dir;
    if(p.clip==='atk')d=h.biteDir;
    else if(h.mv&&!t||d==null)d=this.heading(h,x,z,k,!!h.mv,h.face);
    else if(!t&&h.way==='fight'&&h.biteAt!=null)d=this.going.get(h).d??h.biteDir;
    this.going.get(h).d=d;
    if(!this.put(mountLook(L),x,y,z,k,d,p.clip,p.t,this.tilt(h,x,z,k,d)))return false;
    if(t&&!M.rec)M.bank(Beasts3D.weight(h,t));
    return true
  }
  // (one on the map, led or tied: gfx/marchdraw.js drawMountAt)
  led(m,L,cut){
    const n=World3D.now;if(!this.men.on||!n||!mountLooks(L))return false;
    const k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,G=this.gait(m,BEASTS3D[mountKind(L)],n.footX,n.footZ,k,!!m.walking);
    return this.put(mountLook(L),n.footX,n.up,n.footZ,k,m.dir||0,G.clip,G.t,this.tilt(m,n.footX,n.footZ,k,m.dir||0),cut)
  }
  /* one of the wild game, a pasture's or a camp's on the map (critterModel): q what it does (critters.js herdPose: how, up; go), face
     the side it looks to; a tame one, standing, grazes a while by its own beat */
  graze(who,L,q,cut,face){
    const n=World3D.now,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,x=n.footX,z=n.footZ,G=this.gait(who,BEASTS3D[L.beast],x,z,k,q.go),s=this.going.get(who),d=this.heading(who,x,z,k,q.go,face),b=Beasts3D.beat(who),
      how=q.how===undefined?!q.go&&!cut&&Math.sin(Time.t*.35+b*2.1)>-.3?'graze':null:q.how,low=how==='graze'||how==='rest';
    let clip=G.clip,t=G.t;if(how==='run'&&q.go)clip='run';
    if(low)s.how=how;s.low=q.go?0:Math.max(0,Math.min(1,(s.low??(low?1:0))+(low?1:-1)*(s.dt||0)*BEAST3D.bow));
    if(s.low>0){clip=s.low<1?s.how==='rest'?'sink':'bow':s.how;t=s.low<1?s.low:reducedMotion()?0:Time.t*.25+b*.37}
    const up=q.up?this.men.line(q.up):0;if(!this.put(L,x,n.up+up,z,k,d,clip,t,up?0:this.tilt(who,x,z,k,d),cut))return false;if(up)this.men.data[this.men.j+19]=up;return true
  }
}
/* an animal on the map (world/critters.js, encampments.js) as a model: who, by which its going is kept; id, v its kind and its coat; a its
   picture (critterArt), at (x, y), its feet drawn at map px (mx, my), for the water about it. False: it is drawn as its picture */
function critterModel(who,id,v,q,cut,face,a,x,y,mx,my){
  const M=ctx.__tape?.units,kd=M?.on&&wildKindOf(id),L=kd&&beastLook(kd,1,v);if(!L||!M.beasts.graze(who,L,q,cut,face))return false;
  if(cut)washed(()=>drawWading(a.s,x,y,face<0?-a.k:a.k,a.k,-(a.s.width>>1),-a.s.height+(a.k<1?2:1),cut,v,q.go,mx,my,true));return true
}
// (the animals of a holding's pasture, one record each, kept with it: their places are made anew every frame, critters.js penSpots)
const PEN_BEASTS=new WeakMap();
const penBeast=(t,j)=>{let P=PEN_BEASTS.get(t);if(!P)PEN_BEASTS.set(t,P=[]);return P[j]||(P[j]={id:j})};
