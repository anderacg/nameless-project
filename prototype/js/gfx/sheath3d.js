'use strict';
/* ---------- weapons put away in the 3D view (the owner, 2027-01-01: "Can you make unit sheat weapon and only draw when battle"): on
   the map, on a wall and in a town everyone's weapon hangs where it is worn, his hands free, and he draws it when a fight begins and
   puts it away when it is won. A sword or a dagger is in its scabbard at his left hip, pointing down and back ("make weapon sheathing
   like pointing downward near the waist", 2026-11-07), a second one at his right; an axe or a club through his belt; a great sword, a
   big axe, a hammer and a bow on his back. A spear, a pike, a lance or a staff has no sheath: it stays in his hand, its foot on the
   ground as he stands. It is the weapon he fights with (rig3d.js arm), hung on his hips or his trunk: a named or a tempered one is
   itself there too. The 2D view's own: weapons.js SHEATH ---------- */
const SHEATH3D={on:true,
  // (where each kind hangs, a place of put's; none: it stays in his hand. bare: a people who wear nothing to hang one from)
  at:{sword:'side',dagger:'side',cleaver:'side',axe:'belt',club:'belt',wand:'belt',sling:'belt',whip:'belt',great:'back',bigaxe:'haft',hammer:'haft',bow:'bow',longbow:'bow',xbow:'xbow'},
  bare:['troll'],
  /* a place: the joint it hangs on; at: its grip's spot (rig px), or its head's (top); up: the way its head points; off: the way its
     flat side faces; turn -1: its edge the other way about; case: its blade in a scabbard; ride: up in the saddle, clear of his mount */
  put:{
    side:{on:'hip',at:[2.05,8.75,.75],up:[.1,-.84,-.53],off:[1,0,0],case:true,ride:[.42,-.66,-.62]},
    belt:{on:'hip',at:[2.05,9.9,1],top:true,up:[-.06,.88,.47],off:[1,0,0],ride:[-.4,.72,.57]},
    back:{on:'body',at:[-1.75,14,-2],up:[.5,-.86,0],off:[0,0,-1],case:true},
    haft:{on:'body',at:[-2,15.4,-2.3],top:true,up:[-.54,.84,0],off:[0,0,-1],turn:-1},
    bow:{on:'body',at:[.3,10.9,-2.5],up:[-.48,.88,0],off:[0,0,-1]},
    xbow:{on:'body',at:[.2,11,-2.3],up:[.94,.34,0],off:[0,0,-1],turn:-1}
  },
  // (further off his back over a cape, over a load)
  over:{cape:.8,load:1.5},
  // (from how far over his hand a blade is in its scabbard; a broad guard's further up. pad: the scabbard round it; its leather, its metal)
  cut:{all:1.2,dragonfang:2.1},pad:.34,leather:'#5b3526',metal:'#c99a4c',
  // (s to draw it, and how much later than the first the last man does; the share of it at which it is in his hand)
  draw:{s:.55,late:.45,out:.42},
  // (his right arm as he takes hold of it, by the joint it hangs on: raised, out, bent, and the weapon's tilt in his hand)
  hand:{hip:[.4,-.68,1.08,2.6],body:[2.55,.12,1.95,-1.9]}
};

class Sheath3D{
  // (the place his weapon is put away at; null: none, or one he carries)
  static place(L){
    const w=L?.wand&&L.weapon==='staff'?'wand':L?.weapon;if(!w||L.beast||SHEATH3D.bare.includes(L.race))return null;
    return w==='hammer'&&shieldLook(L)?'belt':SHEATH3D.at[w]||null
  }
  // (whether his look has one to put away)
  static can(L){return SHEATH3D.on&&!!this.place(L)}
  // All he puts away, onto the rig r as it is built (rig3d.js equip): his hands are free of it.
  static stow(r,L){
    const at=this.place(L);if(!at)return;
    this.hang(r,L,r.weapon,at);r.stowed=SHEATH3D.put[at].on;r.weapon=null;
    const o=L.offWeapon,p=o&&SHEATH3D.at[o];if(p&&SHEATH3D.put[p].on==='hip')this.hang(r,L,o,p,r.hold,-1)
  }
  /* weapon w as he holds it at the joint b, hung at the place k: its faces made there, those of its blade left for a scabbard's, all of
     it turned the place's way. s -1: on his right */
  static hang(r,L,w,k,b=r.grip,s=1){
    const Q=SHEATH3D,p=Q.put[k],from=r.points.length,{x,y}=b.userData,pole=r.pole,bow=r.bow;
    r.arm(L,w,b);r.pole=pole;r.bow=bow;if(p.case)this.scabbard(r,b,from,Q.cut[b===r.grip?L.weaponStyle:L.offStyle]||Q.cut.all);
    const P=r.points,T=THREE,j=r[p.on],B=r.build,g=B.gear||1,K=[B.body[0],p.on==='hip'?1:B.body[1],B.body[2]],u=L.mount&&p.ride||p.up;
    let hi=0,w0=1e9,w1=-1e9,d0=1e9,d1=-1e9;
    for(let i=from;i<P.length;i+=3){hi=Math.max(hi,P[i+1]-y);if(P[i+1]-y<1.5)continue;w0=Math.min(w0,P[i]);w1=Math.max(w1,P[i]);d0=Math.min(d0,P[i+2]);d1=Math.max(d1,P[i+2])}
    // (its flat to him: a blade drawn broad across, or broad fore and aft)
    const up=new T.Vector3(u[0]*s,u[1],u[2]).normalize(),off=new T.Vector3(p.off[0]*s,p.off[1],p.off[2]),fore=w1-w0>d1-d0?off:off.clone().cross(up).multiplyScalar(s*(p.turn||1)).normalize(),side=up.clone().cross(fore);
    const back=p.on==='body'?(L.cape||L.cloth?Q.over.cape:0)+(L.load?Q.over.load:0):0,A=[p.at[0]*s,p.at[1],p.at[2]-back],low=p.top?hi:0;
    for(let i=from;i<P.length;i+=3){
      const a=P[i]-x,h=P[i+1]-y-low,c=P[i+2];
      for(let q=0;q<3;q++){const e='xyz'[q];P[i+q]=A[q]+(side[e]*a+up[e]*h+fore[e]*c)*g/K[q]}
    }
    for(let i=from/3*4;i<r.joints.length;i+=4)r.joints[i]=j.userData.i
  }
  // (the blade among the faces from from on, whatever of it stands over cut, taken out and a scabbard of its shape put in its place)
  static scabbard(r,b,from,cut){
    const {x,y}=b.userData,P=r.points.splice(from),C=r.colors.splice(from),J=r.joints.splice(from/3*4),rows=[],Q=SHEATH3D,pad=Q.pad;
    for(let i=0;i<P.length;i+=9){
      if(Math.max(P[i+1],P[i+4],P[i+7])-y<=cut){for(let q=0;q<9;q++){r.points.push(P[i+q]);r.colors.push(C[i+q])}for(let q=0;q<12;q++)r.joints.push(J[i/9*12+q]);continue}
      for(let q=i;q<i+9;q+=3){
        const h=P[q+1];let R=rows.find(o=>Math.abs(o[0]-h)<.55);if(!R)rows.push(R=[h,1e9,-1e9,1e9,-1e9]);
        R[1]=Math.min(R[1],P[q]);R[2]=Math.max(R[2],P[q]);R[3]=Math.min(R[3],P[q+2]);R[4]=Math.max(R[4],P[q+2])
      }
    }
    if(rows.length<2)return;rows.sort((a,c)=>a[0]-c[0]);
    const S=rows.map(([h,l,m,n,f])=>[h,m-l+pad,f-n+pad,(l+m)/2,(n+f)/2]),e=S.length-1,at=(h,k)=>{let i=1;while(i<e&&S[i][0]<h)i++;const a=S[i-1],c=S[i],t=(h-a[0])/(c[0]-a[0]);return[h,...[1,2,3,4].map(q=>(a[q]+(c[q]-a[q])*t)+(q<3?k:0))]};
    S[0][0]=Math.max(S[0][0],y+.9);S[e][0]+=.25;
    r.form(b,Q.leather,S,0);
    r.near(()=>{const a=S[0][0],z=S[e][0];r.form(b,Q.metal,[at(a,.12),at(a+.55,.12)],0);r.form(b,Q.metal,[at(z-1.1,.12),at(z,.1)],0)})
  }
  /* his weapon drawn, t of it (rig3d.js act 'draw'): his hand to its hilt at SHEATH3D.draw.out, his weapon in it from there (the body
     with it in hand: unit3d.js fight) and up to his guard. Back to front, it is put away */
  static act(r,t,guard=()=>{}){
    const Q=SHEATH3D,o=Q.draw.out,at=r.stowed||Q.put[this.place(r.L)]?.on,h=Q.hand[at];if(!h){guard();return}
    const E=u=>u*u*(3-2*u),held=!!r.weapon,u=held?E(Math.min(1,Math.max(0,(t-o)/(1-o)))):1-E(Math.min(1,t/o));
    if(held)guard();
    const to=this.from=r.keep(this.from);
    r.reach(r.arms[0],h[0],h[1],h[2]);r.grip.rotation.set(h[3],0,0);r.body.rotation.y+=at==='hip'?.28:-.22;
    r.mix(to,u)
  }

  static late(u){return (u.id||0)*.618%1*SHEATH3D.draw.late}
  static held=new WeakMap();
  /* how far out the weapon of one on the map is: none, but for those fresh from a fight there, which ends with no pause: each puts his
     away as he falls in again */
  static back(u,L){
    if(!this.can(L))return 1;const h=this.held.get(u);if(!h)return 0;
    const q=(Time.t-h.t-h.late)/SHEATH3D.draw.s;if(q>=1||Time.t<h.t){this.held.delete(u);return 0}
    return 1-Math.max(0,q)
  }
  /* how far out the weapon of one in a fight is, 0 put away to 1 in his hand: not before the fight begins, then drawn, each in his own
     time; put away when it is won. At a blow, a shot or struck, in his hand at once */
  static drawn(u,L){
    if(!this.can(L))return 1;const D=SHEATH3D.draw,late=this.late(u),F=this.fights||(this.fights=new WeakMap()),map=WorldCombat.live(),m=map&&u.marchUnit;
    if(m){let h=this.held.get(m);if(!h)this.held.set(m,h={});h.t=Time.t;h.late=late}// (who he is on the map once it is over: back)
    if(B.over&&!map&&B.win===!u.team&&!B.retreat&&!u.rout&&!(u.atkAt!=null&&B.t-u.atkAt<ATK_ANIM)){const q=(END_WAIT-B.endT-.35-late)/D.s;return 1-Math.max(0,Math.min(1,q))}
    if(B.delve){const s=B.delve.drawnAt(u),q=(B.t-s.t-late)/D.s,k=Math.max(0,Math.min(1,q));return s.out?k:1-k}// (a dungeon explored: put away while it is calm: battle/delve.js)
    let at=F.get(u);
    if(at===undefined||at>B.t){if(!(B.t>0))return 0;F.set(u,at=u.atkAt!=null||u.shot?-1e9:B.t)}
    if(u.atkAt!=null&&u.atkAt>=at||u.shot||u.stun>0||u.hitAt!=null&&u.hitAt>at)return 1;
    return Math.max(0,Math.min(1,(B.t-at-late)/D.s))
  }
}
