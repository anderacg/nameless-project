'use strict';
/* ---------- the mounts and the beasts as models in the 3D view (Beasts3D): each one more body in the men's own mesh (unit3d.js),
   its shape and its clips its rig's (beastrig3d.js). A rider sits where his mount's back is in its stance, so he rises, pitches and
   rears with it. Drawn only; off (WORLD3D.units.mounts, beasts false) they are the cards they were ---------- */
// (a rider on a mount with a body here, by his look)
const mountLooks=L=>WORLD3D.units.mounts&&!!BEASTS3D[L.mount];
// (his mount's own look: its kind and coat as people.js drawMount's, his side's colour, its barding or its saddle), kept with his
const MOUNT_LOOKS=new WeakMap();
function mountLook(L){let m=MOUNT_LOOKS.get(L);if(!m)MOUNT_LOOKS.set(L,m={beast:L.mount,coat:L.coat||(L.mount==='horse'?L.mountC||'horse':BEASTS3D[L.mount].coat),team:L.team,saddled:!L.loose,barded:!!L.barded,bard:L.barded?L.bard||BARD_DEFAULT:null});return m}
/* the numbers: slip px of a figure a frame past which it was set down there, not gone there; ease, how fast its pace is read (a
   second); hold, how much slower than it broke into a gait it drops out of it; slope: rad it tilts with the ground at most, look px
   of a figure fore and aft it reads it at; charge px a rider's lance comes down before his foe */
const BEAST3D={slip:60,ease:6,hold:.8,slope:{most:.32,look:7,ease:7},charge:85};

class Beasts3D{
  constructor(men){this.men=men;this.going=new WeakMap();this.at={x:0,y:0,z:0,pitch:0,lift:0}}
  /* how one goes: its gait by its pace over the ground it covers, and how far through its stride it is, so its feet keep to the ground
     they tread: {clip, t}. who: it, by which its going is kept; moved: whether it goes (paused, it is held mid stride) */
  gait(who,K,x,z,k,moved){
    let s=this.going.get(who);const now=performance.now()/1000;if(!s)this.going.set(who,s={x,z,t:now,v:0,p:((who.id||0)*.37)%1,g:0,tip:0});
    const d=Math.hypot(x-s.x,z-s.z)/k,dt=now-s.t;
    if(d>.001||dt>.25){if(d<BEAST3D.slip&&dt>0){const v=d/Math.max(dt,.008);s.v=s.g?s.v+(v-s.v)*Math.min(1,dt*BEAST3D.ease):v;const n=v=>v>K.from[1]?3:v>K.from[0]?2:1,up=n(s.v),low=n(s.v/BEAST3D.hold);s.g=!s.g?up:up>s.g?up:low<s.g?low:s.g;s.p=(s.p+d/K.step[s.g-1])%1}s.x=x;s.z=z;s.t=now}
    s.dt=Math.min(.1,dt);if(!moved){s.g=0;s.v=0;return this.stand(who)}
    this.G=this.G||{};this.G.clip=s.g===3?'run':s.g===2?'trot':'walk';this.G.t=s.p;return this.G
  }
  stand(who){this.G=this.G||{};this.G.clip='idle';this.G.t=reducedMotion()?0:(B?B.t:Time.t)*.3+(who.id||0)*.37;return this.G}
  // (how it tilts with the ground under it, eased)
  tilt(who,x,z,k,dir){
    const Q=BEAST3D.slope,s=this.going.get(who),r=Q.look*k,c=Math.cos(dir)*r,d=Math.sin(dir)*r,up=this.men.up,v=Math.max(-Q.most,Math.min(Q.most,-Math.atan2(up(x+c,z+d)-up(x-c,z-d),2*r)));
    if(!s)return v;return s.tip+=(v-s.tip)*Math.min(1,(s.dt||0)*Q.ease+.02)
  }
  // One beast put, m its look: true if it stands. tip its lean (rad, head down +), lt the water up it (px of a figure).
  put(m,x,y,z,k,dir,clip,t,tip=0,cut=0,wash=0){
    const M=this.men;if(!M.put(m,0,x,y,z,k,dir,clip,t,clip,t))return false;
    if(tip)M.lean(tip);if(cut)M.wade(M.line(cut*k));if(wash)M.wash(wash);return true
  }
  // (where the back of the one last put is: its place in the scene, its pitch, how far over the ground it stands on)
  seat(tip=0){
    const M=this.men,S=M.store.spots,o=M.q*UNIT_SPOT.size,j=M.j,a=M.data,c=Math.cos(tip),d=Math.sin(tip),y=S[o+1]*c-S[o+2]*d,z=S[o+1]*d+S[o+2]*c,P=this.at;
    P.x=a[j]+z*M.s*M.k;P.z=a[j+2]+z*M.c*M.k;P.lift=y*M.k;P.y=a[j+1]+P.lift;P.pitch=S[o+6]+tip;P.j=j;return P
  }
  // (his seat on his mount, put under him: null while either has no body yet)
  under(L,o,x,y,z,k,dir,clip,t,tip,cut,wash){
    const M=this.men,m=mountLook(L);if(!M.on||!M.store.body(m,0)||o!=null&&!M.store.body(L,o))return null;
    return this.put(m,x,y,z,k,dir,clip,t,tip,cut,wash)?this.seat(tip):null
  }
  // A rider and his mount: his arms' clip high at ht, his own lean over his mount's pitch.
  ride(L,o,x,y,z,k,dir,clip,t,tip,high,ht,lean=0,cut=0,wash=0){
    const M=this.men,P=this.under(L,o,x,y,z,k,dir,clip,t,tip,cut,wash);if(!P||!M.put(L,o,P.x,P.y,P.z,k,dir,'ride',0,high,ht))return false;
    M.sits=M.store.body(L,o).stance.rig.hip.userData.y;M.lean(P.pitch*.7+lean);M.wade(cut?M.line(cut*k)-P.lift:-1e3);if(wash)M.wash(wash);
    // (his shadow from the ground his mount stands on)
    const a=M.data,j=M.j;a[j+19]=P.lift;for(let q=16;q<19;q++)a[j+q]=a[P.j+q];return true
  }
  // (a rider's arms: his own clip, sitting where a man on foot would stand or walk)
  static arms(high){return high==='idle'||high==='walk'||high==='run'||high==='climb'||high==='down'?'seat':high}
  /* a rider in a fight (unit3d.js fight): (x, y, z) his place, S what a man on foot would do there; his mount rears from a hard
     blow, his lance comes down as he nears his foe */
  fight(u,L,x,y,z,k,dir,moved,S,rl,cut,wash){
    const K=BEASTS3D[L.mount],G=rl?{clip:'rear',t:Math.min(1,Math.abs(rl.lean)/STAGGER.reel.lean)}:this.gait(u,K,x,z,k,moved),g=u.tgt;let high=Beasts3D.arms(S.high),ht=S.ht;
    if(high==='seat'){ht=reducedMotion()?0:G.t;const w=heldWeapon(L);if(moved&&w&&holdKind(w)==='pole'&&g&&g.hp>0&&Math.hypot(g.x-u.x,g.y-u.y)<BEAST3D.charge)high='guard'}
    return this.ride(L,0,x,y,z,k,dir,G.clip,G.t,this.tilt(u,x,z,k,dir),high,ht,S.tip*.5+(G.clip==='run'?.12:0),cut,wash)
  }
  // (knocked down, a rider keeps his saddle: his mount rears, he reels in it)
  down(u,L,x,y,z,k,dir,F){return this.ride(L,0,x,y,z,k,dir,'rear',F.t,0,'stun',B.t*.8,0)}
  // A rider on the march (unit3d.js march): v what he holds, G what he carries.
  march(u,L,v,G,x,y,z,k,dir,go,cut){
    const g=this.gait(u,BEASTS3D[L.mount],x,z,k,go);return this.ride(L,v,x,y,z,k,dir,g.clip,g.t,this.tilt(u,x,z,k,dir),G.bare?'march':'seat',G.bare||reducedMotion()?0:g.t,g.clip==='run'?.12:0,cut)
  }
  /* a rider fallen with his mount (sprites.js deathOf): it goes down on its side or its belly, he out of the saddle beside it, flung
     clear, across it or half under it (V.ride), on the side its legs are not */
  falls(u,L,V,q,x,y,z,k,dir){
    const m=mountLook(L),K=BEASTS3D[L.mount],M=this.men;if(!M.store.body(m,0)||!M.store.body(L,0))return false;
    const lie=deathPick(u.id|0,DEATHS.mount,3)==='belly'?'slump':'side',s=lie==='slump'&&u.id&1?-1:1,e=q*q*(3-2*q),W=V.ride==='clear'?[4,8.5,.7]:V.ride==='across'?[1,5.6,1.3]:[-1.5,4.9,.25],c=Math.cos(dir),d=Math.sin(dir),f=W[0]*e*k,r=W[1]*e*k*s,X=x+c*f-d*r,Z=z+d*f+c*r,clip=UNIT_FALL[V.fall]||'fall:back';
    return this.put(m,x,y,z,k,dir,'fall:'+lie,q)&&M.put(L,0,X,Math.max(y+K.seat[0]*k*.5*(1-e),M.up(X,Z)-M.up(x,z)+y),Z,k,dir+W[2]*s*e,clip,q,clip,q)
  }
  /* a mount no one rides (battle/dismount.js Horse draw): standing saddled, bolting, or biting in a warg's fight */
  loose(h){
    const M=this.men,L=h.look;if(!M.on||!L?.mount||!mountLooks(L))return false;
    const w=B.world,n=w&&World3D.now,k=w?WORLD_BATTLE.sprite/w.scale:1,x=w?n.footX:h.x,z=w?n.footZ:h.y,y=w?n.up:M.up(h.x,h.y),G=this.gait(h,BEASTS3D[L.mount],x,z,k,!!h.mv),s=this.going.get(h);
    if(s.d==null)s.d=h.face<0?Math.PI-.4:.4;if(h.mv){const v=s.px==null?0:Math.hypot(x-s.px,z-s.pz);if(v>.2*k){let a=(Math.atan2(z-s.pz,x-s.px)-s.d)%(2*Math.PI);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;s.d+=Math.max(-.25,Math.min(.25,a))}if(!(v<=.2*k)){s.px=x;s.pz=z}}else s.px=null;
    return this.put(mountLook(L),x,y,z,k,s.d,G.clip,G.t,this.tilt(h,x,z,k,s.d))
  }
}
