'use strict';
/* ---------- a person's body in 3D (Rig3D): his joints, his body, clothes and gear as low-poly pieces in flat colours, each piece
   on one joint, and how he stands, walks and strikes (pose). Dressed from the look his sprite is dressed from: his clothes and
   his helm are the paper doll's parts (dollfigs.js dollParts), each with a shape here (RIG_WEAR, RIG_HEAD), so what the sprite
   wears the model wears. Your hero's own (hero3d.js) and everyone else's (unit3d.js, fewer faces). The bind pose faces +Z ---------- */
/* builds: a body beside your hero's, by part [across, up, deep]: hips and legs, trunk, head, arms; gear: what he holds. man: a
   soldier's (his sprite is broader than your hero's); your hero's own is all ones. stoop: how far bent forward he goes (rad)
   rest: how his weapon leans in his hand, by its kind of hold (weapons.js holdKind; 0 upright, a quarter turn level before him)
   long: a pole's reach over his hand and under it (the owner, 2026-12-23: "The spear should be longer": a man and a half long, a
   pike near two men); blade: a blade's, an axe's or a hammer's
   detail: what a piece's rings are cut to at each level: corners across a trunk or a head, across a limb, most rings */
const RIG3D={
  builds:{
    human:{leg:[1.26,.97,1.16],body:[1.3,.98,1.18],head:[1.32,1.16,1.24],arm:[1.26,.98,1.16]},
    elf:{leg:[1.1,1.05,1.06],body:[1.14,1,1.08],head:[1.22,1.1,1.16],arm:[1.1,1.02,1.06]},
    dwarf:{leg:[1.42,.78,1.28],body:[1.5,.97,1.36],head:[1.42,1.14,1.32],arm:[1.4,.94,1.26]},
    orc:{leg:[1.36,.95,1.24],body:[1.48,1.02,1.34],head:[1.36,1.08,1.28],arm:[1.48,1.06,1.34],stoop:.1},
    goblin:{leg:[1,.68,.96],body:[1.04,.76,.98],head:[1.38,1.06,1.26],arm:[.98,.84,.94],gear:.82,stoop:.12},
    hobgoblin:{leg:[1.24,.96,1.14],body:[1.34,.98,1.22],head:[1.34,1.1,1.24],arm:[1.3,1.02,1.12],stoop:.06},
    skeleton:{leg:[.62,1,.6],body:[1,1,.82],head:[1.12,1.1,1.12],arm:[.6,1,.6]},
    ghoul:{leg:[.84,.86,.84],body:[1,.86,.92],head:[1.14,1.02,1.1],arm:[.84,1.08,.84],stoop:.3},
    wraith:{leg:[1,1,1],body:[1.08,1.02,1.04],head:[1.2,1.12,1.16],arm:[1,1.04,1]},
    // (a troll, drawn 1.5 of a man: beast3d.js TROLL)
    troll:{leg:[2.1,.82,2.2],body:[2,1.06,2.5],head:[1.85,1.2,1.75],arm:[2.1,1.22,2],gear:1.2,stoop:.36}
  },
  rest:{blade:2.3,hafted:.42,heavy:.3,pole:.16,lance:.2,club:1.72},
  long:{spear:[14.8,6],pike:[21.5,7],javelin:[9,4.2],lance:[16.4,4.6],staff:[8.6,5.4],hoe:[8,4.6],pick:[6,4.6],crook:[9.6,5],rod:[10.6,4.6]},
  blade:{dagger:2.98,sword:6.52,great:9.6,cleaver:4.6,club:7,axe:6.2,bigaxe:7.8,hammer:6.2},
  detail:[[8,8,9],[6,4,9],[4,4,3]],legs:7,joints:24
};
/* a step's numbers, walking and running (Rig3D stride; the owner, 2026-12-22: "Can you design movement animations to be more
   fluid? Like running animations"): lengths in his leg's, turns in rad, shares of a stride. len: how far a foot is carried on the
   ground from before him to behind him; down: the share of a stride it is down (under half, a runner: off the ground between his
   feet); lift: how high it is lifted on its way forward, early: how soon (under 1, his heel up behind him first), kick: how far
   it goes on behind him as it leaves the ground and reaches before him ere it comes back to land; sit: how far his hips ride
   under his legs' full length (enough that his leg reaches the ground where his foot lands), bob: how they rise over a planted
   foot (a walker's), dip: how they sink on it and hop: how they rise off the ground between two (a runner's), sway: to the
   planted foot's side, in: his feet set nearer the line he goes along; twist: his
   hips turned with his forward leg, counter: his shoulders against them; lean: forward, nod: his trunk dipped as a foot lands;
   heel, toe: his foot turned up as it lands and down as it leaves; arm: a free arm's swing, armed: the share of it an arm with a
   weapon or a shield keeps, elbow: its bend, pump: more bent as it comes forward; hem: his cloak's toss */
const GAIT={
  walk:{len:.8,down:.62,lift:.12,early:1,kick:0,sit:.06,bob:.032,dip:0,hop:0,sway:.035,in:.15,twist:.12,counter:.1,lean:.03,nod:.015,heel:.3,toe:.45,arm:.42,armed:.45,elbow:.28,pump:.12,hem:.04},
  run:{len:.78,down:.36,lift:.42,early:.72,kick:.14,sit:.08,bob:0,dip:.06,hop:.035,sway:.02,in:.45,twist:.2,counter:.2,lean:.22,nod:.04,heel:.1,toe:.8,arm:.85,armed:.5,elbow:1.25,pump:.35,hem:.1},
  // (setting off and pulling up: his step grown to its full and back in t s, in n shares (a soldier's: a stance each, 'walk:1'))
  ease:{t:.16,n:2}
};
const RIG_GOLD='#e9b950',RIG_WHOLE={leg:[1,1,1],body:[1,1,1],head:[1,1,1],arm:[1,1,1]};
// (a build made stouter, by part: b, a table's (gfx/spritebake.js SPRITE_BAKE.bold))
const rigBold=(B,b)=>{const q={...B};for(const k of ['leg','body','head','arm'])q[k]=B[k].map((v,i)=>v*b[k][i]);return q};
// (a material's colour between its ramp's tones, light to dark: t 0 to 3)
function rigTone(m,t){const R=pal(m),i=Math.max(0,Math.min(3,Math.floor(t))),f=t-i;if(f<=0||i>2||R[i][0]!=='#'||R[i+1][0]!=='#')return R[i];
  const v=(c,k)=>parseInt(c.slice(1+k*2,3+k*2),16);return'#'+[0,1,2].map(k=>Math.round(v(R[i],k)*(1-f)+v(R[i+1],k)*f).toString(16).padStart(2,'0')).join('')}

// (what of a look his body is built from, as one string)
const RIG_KEYS=['race','skin','hair','hairStyle','shortHair','beard','beardStyle','helm','helmC','hood','outer','inner','team','armor','harness','robe','surcoat','tabard','outlaw','sleeves','cape','band','legs','legsC','feetC','handsC','beltC','bareTop','weapon','temper','offShield','offWeapon','shield','quiver','slung','load'];
const rigKey=L=>{let s='';for(const k of RIG_KEYS){const v=L[k];s+=(v==null||v===false?'':typeof v==='object'?JSON.stringify(v):v)+'|'}return s+(L.cloth?JSON.stringify(L.cloth):'')+(L.sig?JSON.stringify(L.sig):'')};

/* what each of the doll's parts on his body does here: to w, what covers him by region (trunk, hips, thigh, shin, foot, upper and
   fore arm, hand: a material each) and how it is made (weave: the trunk's; pauldron, cuff, long), or a piece of its own (later: laid
   when his body is). m its material, x its extras (dark: a tone darker; rows, cover: how far it reaches, as the doll has them) */
const RIG_WEAR={
  shoes(w,m){w.foot=m},
  boots(w,m){w.foot=w.boot=m},
  hose(w,m,x){if(x?.cover==='k')w.greave=m;else w.hips=w.thigh=w.shin=m},
  gauntlets(w,m){w.hand=w.gaunt=m},
  shirt(w,m){w.trunk=w.upper=w.fore=m},
  vest(w,m){w.trunk=w.vest=m},
  tunic(w,m,x){w.trunk=w.hem=m;if(!x)w.upper=m},
  mail(w,m){w.trunk=w.upper=w.hem=m;w.weave='mail'},
  scale(w,m){w.trunk=w.upper=w.hem=m;w.weave='scale';w.pauldron=m},
  plate(w,m){w.trunk=w.upper=w.fore=w.hand=w.gaunt=w.greave=m;w.weave='plate';w.pauldron=m},
  robe(w,m){w.trunk=w.upper=w.fore=m;w.robe=m},
  belt(w,m){w.belt=m},
  sash(w,m){w.sash=m},
  strap(w,m){w.strap=m},
  // (the side's colour: a skirt under his armour's hem, a panel on his chest, a knight's surcoat to his knees)
  tabard(w,m,x){const [a,b]=x?.rows||[4,8];if(a>=9)w.skirt=m;else w.panel=[m,b>8]},
  cross(w,m){w.cross=m},
  loin(w,m){w.loin=m},
  cloak(w,m){w.cloak=m},
  armband(w,m){w.band=m},
  mantle(w,m){w.mantle=m},scarf(w,m){w.scarf=m},satchel(w,m){w.satchel=m}
};
/* what is on his head: each of the doll's parts as pieces on his head's joint (r the rig, M its material, L his look). HIDES: which
   cover his hair, and which his face */
const RIG_HEAD={
  // (a cap of steel or cloth: a low bowl and its band; straw, as dull as his picture's)
  cap(r,M){const b=r.head,d=r.L.helm==='straw'?1.3:0;r.round(b,M,.6+d,[[14.95,2.35,2.44],[15.72,2.27,2.4],[16.3,1.4,1.66],[16.5,.5,.7]]);r.round(b,M,1.5+d,[[14.8,2.42,2.52],[15.12,2.44,2.54]])},
  // (a kettle hat: its bowl on a broad brim)
  kettle(r,M){const b=r.head;r.round(b,M,.5,[[15.1,2.3,2.4],[15.85,2.15,2.3],[16.5,1.1,1.3],[16.62,.3,.4]]);r.round(b,M,1.3,[[14.86,3.5,3.6],[15.2,2.4,2.5]]);r.round(b,M,2.3,[[13.6,2.05,1.5,0,-.4],[15,2.2,1.8,0,-.3]])},
  // (a great helm: his whole head in it, its slit, its breaths and the cross piece before it)
  great(r,M){const b=r.head;r.round(b,M,.7,[[13.3,1.9,2.1,0,.1],[14.3,2.4,2.6,0,.06],[15.7,2.42,2.56],[16.3,1.7,1.9],[16.44,.7,.9]]);
    r.box(b,'#161a27',0,14.93,1.16,1.86,.34,.36);r.fine(()=>{r.box(b,rigTone(M,0),0,14.35,1.32,.24,1.6,.16);for(const s of [-1,1])r.box(b,'#161a27',s*.55,14.1,1.26,.2,.5,.16)});r.round(b,M,1.6,[[15.3,2.5,2.64],[15.52,2.5,2.64]])},
  // (mail over his head and shoulders, his face out of it)
  coif(r,M){const b=r.head;r.round(b,M,1.4,[[13.1,2.7,2.3,0,-.05],[13.9,2.3,2.05,0,-.22],[15.1,2.35,2.15,0,-.2],[16.05,2,2.1,0,-.04],[16.42,1,1.2]]);r.round(b,M,.8,[[15.35,2.38,2.4,0,-.02],[15.7,2.3,2.34]])},
  hood(r,M){const b=r.head;r.round(b,M,1.4,[[12.9,2.9,2.4,0,-.1],[13.9,2.35,2.1,0,-.3],[15.2,2.5,2.3,0,-.22],[16.1,2.05,2.3,0,-.12],[16.72,.8,1.2,0,-.5]]);r.round(b,M,.7,[[15.35,2.5,2.62],[15.95,2.1,2.5,0,.02]]);
    for(const s of [-1,1])r.box(b,rigTone(M,1),s*1.02,14.5,.52,.34,1.7,.7);r.fine(()=>r.round(b,M,2.2,[[15.6,1,.9,0,-1.3],[16.5,.4,.4,0,-1.7]]))},
  bandana(r,M){const b=r.head;r.round(b,M,.7,[[15.1,2.3,2.42],[15.9,2.2,2.36],[16.34,1.3,1.6]]);r.box(b,rigTone(M,2),.3,14.7,-1.3,.5,1,.3)},
  bandage(r,M){r.round(r.head,M,.6,[[14.98,2.28,2.38],[15.62,2.3,2.4]])},
  circlet(r,M){r.round(r.head,M,.7,[[15.12,2.36,2.5],[15.42,2.36,2.5]]);r.box(r.head,rigTone(M,0),0,15.5,1.24,.4,.5,.2)},
  crown(r,M){const b=r.head;r.round(b,M,.8,[[15.3,2.36,2.48],[15.75,2.4,2.52]]);for(const [x,z] of [[0,1.15],[1.05,0],[-1.05,0],[0,-1.15]])r.box(b,rigTone(M,0),x,16.05,z,.42,.7,.42)},
  // (a wizard's: a broad brim, a tall crown bent back)
  wizard(r,M){const b=r.head;r.round(b,M,2,[[15.1,3.9,4],[15.36,2.5,2.6]]);r.round(b,M,1.1,[[15.3,2.4,2.5],[16.9,1.6,1.7,0,-.12],[18.1,.9,.9,0,-.5],[18.9,.25,.25,0,-1.1]]);r.round(b,RIG_GOLD,0,[[15.36,2.5,2.6],[15.66,2.36,2.46]])},
  hat(r,M){const b=r.head;r.round(b,M,1.6,[[15.2,3.5,3.7],[15.42,2.5,2.6]]);r.round(b,M,.8,[[15.4,2.3,2.4],[16.6,2,2.1]])},
  // (a shaman's skull of a beast over his brow)
  skull(r,M){const b=r.head;r.round(b,M,.5,[[14.9,2.2,2.3,0,.15],[15.7,2.4,2.6,0,.1],[16.4,1.6,1.9]]);r.form(b,rigTone(M,1),[[14.55,.9,1,0,1.4],[15.3,1.4,1.1,0,1.1]]);for(const s of [-1,1])r.box(b,'#1a1c26',s*.55,15.35,1.36,.42,.42,.16)},
  // (a pelt with the beast's own head over his: its ears, its muzzle over his brow)
  peltWolf(r,M){RIG_HEAD.pelt(r,M,.9)},peltBear(r,M){RIG_HEAD.pelt(r,M,.5)},
  pelt(r,M,ear){const b=r.head;r.round(b,M,1.3,[[12.8,3.1,2.4,0,-.4],[14,2.5,2,0,-.5],[15.3,2.5,2.4,0,-.15],[16.5,2,2.1,0,.05]]);r.form(b,rigTone(M,.7),[[15.4,1.3,1.2,0,1.3],[16.1,1,1,0,1.2]]);r.box(b,'#1a1c26',0,15.9,1.9,.4,.3,.2);
    for(const s of [-1,1])r.form(b,rigTone(M,.4),[[16.2,.62,.4,s*.8,-.1],[16.4+ear,.16,.16,s*.95,-.1]],0)},
  // (a crest over a helm: the side's colour, front to back)
  crest(r,M){r.form(r.head,rigTone(M,1),[[16.1,.46,2.3,0,-.2],[17.1,.4,2.7,0,-.35],[17.7,.24,1.7,0,-.6]],0);r.fine(()=>r.form(r.head,rigTone(M,2),[[14.4,.34,.5,0,-1.7],[16.9,.4,.8,0,-1.5]],0))},
  horns(r,M){for(const s of [-1,1]){r.form(r.head,rigTone(M,1.4),[[15.35,.42,.62,s*1.15],[15.85,.5,.5,s*1.75]],0);r.form(r.head,rigTone(M,.5),[[15.65,.5,.5,s*1.72],[16.5,.36,.36,s*2],[17.25,.1,.1,s*1.86]],0)}},
  feather(r,M){r.form(r.head,rigTone(M,1),[[15.7,.2,.5,1.05,-.4],[17.2,.16,.6,1.25,-1],[18,.06,.1,1.3,-1.4]],0)},
  mohawk(r,M){r.form(r.head,rigTone(M==='hair'?r.L.hair:M,.8),[[15.9,.5,2.2,0,-.2],[16.9,.36,2.3,0,-.3]],0)},
  braid(r,M){const c=M==='hair'?r.L.hair:M;r.form(r.head,rigTone(c,1.6),[[11.2,.34,.34,0,-1.5],[12.4,.6,.55,0,-1.45],[15,.8,.6,0,-1.1]],0)},
  jaw(r,M){r.form(r.head,rigTone(M,1),[[13.5,1.5,1.2,0,.55],[14.35,2.05,1.5,0,.45]])}
},HIDES={hair:/^(cap|kettle|great|coif|hood|bandana|skull|peltWolf|peltBear|wizard|hat)$/,back:/^(great|coif|hood|peltWolf|peltBear)$/,face:/^great$/};

// A body of joints and flat-coloured pieces, each piece on one joint: a person's (Rig3D), a beast's (beastrig3d.js).
class RigParts{
  constructor(L,o={}){
    this.L=L;this.detail=o.detail||0;
    this.tint=new THREE.Color();this.points=[];this.colors=[];this.joints=[];this.bones=[];this.soft=new Map()
  }
  joint(parent,x,y,z,part){
    const b=new THREE.Bone(),p=parent?.userData;
    b.position.set(x-(p?.x||0),y-(p?.y||0),z-(p?.z||0));
    b.userData={x,y,z,i:this.bones.length,part};this.bones.push(b);parent?.add(b);
    return b
  }
  // (b, c: the joint it is on and its colour, or one for each of its corners; n: a rounded one's, the way each corner faces)
  tri(b,c,a,d,e,n){
    const B=Array.isArray(b)?b:null,C=Array.isArray(c)?c:null;let p=C||this.tint.set(c);
    if(n)this.soft.set(this.points.length/9,n);this.points.push(...a,...d,...e);
    for(let i=0;i<3;i++){if(C)p=this.tint.set(C[i]);this.colors.push(p.r,p.g,p.b);this.joints.push((B?B[i]:b).userData.i,0,0,0)}
  }
  // Horizontal rings from bottom to top, with clipped corners for cloth and metal.
  form(b,c,rows,cut=.43){
    const D=RIG3D.detail[this.detail];
    if(rows.length>D[2])rows=[rows[0],rows.reduce((a,r)=>r[1]>a[1]?r:a),rows.at(-1)].filter((r,i,q)=>q.indexOf(r)===i);
    let last,n=0;const top=rows.length-1,wide=rows.reduce((a,r)=>Math.max(a,r[1]),0),side=cut?wide>1.7?D[0]:D[1]:4;
    for(const [y,w,d,x=0,z=0] of rows){
      const a=w/2,h=d/2,t=1-cut;
      const r=(side===8?[[t,1],[1,t],[1,-t],[t,-1],[-t,-1],[-1,-t],[-1,t],[-t,1]]:side===6?[[.52,1],[1,0],[.52,-1],[-.52,-1],[-1,0],[-.52,1]]:[[1,1],[1,-1],[-1,-1],[-1,1]]).map(([u,v])=>[x+a*u,y,z+h*v]);
      if(last)for(let i=0;i<r.length;i++){
        const j=(i+1)%r.length;
        this.tri(b,c,last[i],last[j],r[i]);this.tri(b,c,last[j],r[j],r[i])
      }
      // (its ends closed; a soldier's lower ends, seen by nobody, left open)
      if(!last&&!this.detail||n===top)for(let i=2;i<r.length;i++)this.tri(b,c,r[0],r[last?i-1:i],r[last?i:i-1]);
      last=r;n++
    }
  }
  box(b,c,x,y,z,w,h,d){this.form(b,c,[[y-h/2,w,d,x,z],[y+h/2,w,d,x,z]],0)}
  // (a form in a material, its tone t)
  round(b,m,t,rows,cut){this.form(b,rigTone(m,t),rows,cut)}
  // (a flat shape, its corners [across, up] about (x, y), z0 to z1 thick; side: cut from the side, its corners [up, forward] and its thickness across)
  slab(b,c,pts,z0,z1,x=0,y=0,side=false){
    const n=pts.length,A=pts.reduce((s,p,i)=>{const q=pts[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0),P=A<0?pts.slice().reverse():pts,at=side?([u,v],w)=>[x+w,y+u,v]:([u,v],w)=>[x+u,y+v,w];
    for(let i=0;i<n;i++){
      const p=P[i],q=P[(i+1)%n];
      this.tri(b,c,at(p,z0),at(q,z0),at(q,z1));this.tri(b,c,at(p,z0),at(q,z1),at(p,z1));
      if(i>1){this.tri(b,c,at(P[0],z1),at(P[i-1],z1),at(p,z1));this.tri(b,c,at(P[0],z0),at(p,z0),at(P[i-1],z0))}
    }
  }
  fine(f){if(this.detail<1)f()}
  near(f){if(this.detail<2)f()}
  /* A piece along a line of its own in the plane up and forward: rows [up, forward, across, deep], a ring square to the way it goes at
     each. c: one colour, or [its back's, its side's, its belly's] (the back: what lies up on a trunk or a tail, ahead on a neck rising
     forward is its throat). A row's sixth: a joint of its own for its ring. corners: a ring's, at each detail (rows past five of a
     far one left out) */
  tube(b,c,rows,x=0,corners=[8,6,4]){
    const n=corners[this.detail],m=rows.length,R=this.detail>1&&m>4?rows.filter((r,i)=>i===0||i===m-1||!(i&1)):rows,q=R.length,C=Array.isArray(c)?c:null,ring=n===4?[[.92,-.72],[.92,.72],[-.92,.72],[-.92,-.72]]:n===6?[[.5,-1],[1,-.1],[.6,1],[-.6,1],[-1,-.1],[-.5,-1]]:[[.42,-1],[1,-.45],[1,.4],[.45,1],[-.45,1],[-1,.4],[-1,-.45],[-.42,-1]];
    let last=null,was=null;
    for(let k=0;k<q;k++){
      const [y,z,w,d,dx=0,j=b]=R[k],a=R[Math.max(0,k-1)],e=R[Math.min(q-1,k+1)],ty=e[0]-a[0],tz=e[1]-a[1],l=Math.hypot(ty,tz)||1,ny=-tz/l,nz=ty/l;
      const r=ring.map(([u,v])=>[x+dx+u*w/2,y+ny*v*d/2,z+nz*v*d/2]);
      if(last)for(let i=0;i<n;i++){
        const e=(i+1)%n,v=(ring[i][1]+ring[e][1])/2,g=C?C[v<-.6?0:v>.6?2:1]:c;
        this.tri([was,j,was],g,last[i],r[i],last[e]);this.tri([was,j,j],g,last[e],r[i],r[e])
      }
      if(k===0||k===q-1){const g=C?C[1]:c;for(let i=2;i<n;i++)k?this.tri(j,g,r[0],r[i],r[i-1]):this.tri(j,g,r[0],r[i-1],r[i])}
      last=r;was=j
    }
  }
  /* A thin piece along a path through space, its points [up, forward, across], w0 thick at its root and w1 at its end: a horn, a
     tine, a tusk, a claw, a spider's leg. n corners */
  rope(b,c,pts,w0,w1=w0,n=this.detail>1?3:4){
    const T=THREE,P=pts.map(([y,z,x])=>new T.Vector3(x,y,z)),m=P.length,way=P[m-1].clone().sub(P[0]),t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),q=Math.abs(way.x)<Math.abs(way.y)?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
    let last=null;
    for(let k=0;k<m;k++){
      t.copy(P[Math.min(m-1,k+1)]).sub(P[Math.max(0,k-1)]).normalize();u.crossVectors(t,q).normalize();v.crossVectors(t,u);
      const w=(w0+(w1-w0)*k/(m-1))/2,r=[];for(let i=0;i<n;i++){const a=(i+.5)*2*Math.PI/n,c=Math.cos(a)*w,s=Math.sin(a)*w;r.push([P[k].x+u.x*c+v.x*s,P[k].y+u.y*c+v.y*s,P[k].z+u.z*c+v.z*s])}
      if(last)for(let i=0;i<n;i++){const j=(i+1)%n;this.tri(b,c,last[i],last[j],r[i]);this.tri(b,c,last[j],r[j],r[i])}
      last=r
    }
    if(w1>.3)for(let i=2;i<n;i++)this.tri(b,c,last[0],last[i-1],last[i])
  }
  // (a skin with two sides, its corners [x, y, z] round it from the first, over and under: colours a and b, on joint j)
  skin(j,a,b,P){for(let i=2;i<P.length;i++){const J=Array.isArray(j)?[j[0],j[i-1],j[i]]:j,K=Array.isArray(j)?[j[0],j[i],j[i-1]]:j;this.tri(J,a,P[0],P[i-1],P[i]);this.tri(K,b,P[0],P[i],P[i-1])}}
  // (its geometry, for a mesh of its own)
  pack(){
    const T=THREE,g=this.geo=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.joints,4));
    const weights=new Float32Array(this.joints.length);
    for(let i=0;i<weights.length;i+=4)weights[i]=1;
    g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    g.computeVertexNormals();for(const [t,n] of this.soft)n.forEach((v,i)=>g.attributes.normal.setXYZ(t*3+i,...v));
    this.points=this.colors=this.joints=null
  }
}

class Rig3D extends RigParts{
  /* L his look; o: torch, one burning in his off hand; detail 0 (your hero), 1 (a soldier near), 2 (far off, or his shadow); own:
     your hero's own cut (slender, his coat, collar and strap as they are drawn for him) */
  constructor(L,o={}){
    super(L,o);this.own=!!o.own;
    this.build=this.own&&(!L.race||L.race==='human'||L.race==='elf')?RIG_WHOLE:RIG3D.builds[L.race]||RIG3D.builds.human;
    // (a troll is broad as he is)
    if(this.bold=L.race==='troll'?null:o.bold)this.build=rigBold(this.build,this.bold);
    this.skeleton();
    const w=this.worn(L);
    if(this.own&&!w.weave&&!w.robe&&!L.harness)this.coat(L);else this.dress(L,w);
    this.face(L);
    for(const s of [-1,1])this.limbs(L,s,w);
    this.weapon=L.weapon;
    this.equip(L,!!o.torch,!!o.empty);
    this.fit();
    if(!o.bare)this.pack()
  }
  // (every rig the same joints in the same order, his hips and legs the first RIG3D.legs: a table of poses serves them all, unit3d.js)
  skeleton(){
    const hip=this.hip=this.joint(null,0,8.2,0,'leg');
    this.arms=[];this.legs=[];
    for(const s of [-1,1]){
      const x=s*.85,thigh=this.joint(hip,x,8.2,0,'leg'),shin=this.joint(thigh,x,4.35,0,'leg'),foot=this.joint(shin,x,.74,0,'foot');
      this.legs.push({s,thigh,shin,foot})
    }
    const body=this.body=this.joint(hip,0,8.7,0,'body');
    this.head=this.joint(body,0,13.75,.08,'head');
    this.cloak=this.joint(body,0,13,-1.05,'body');this.hem=this.joint(this.cloak,0,7.4,-1.66,'body');
    this.strap=this.joint(body,0,10.91,1.23,'body');
    for(const s of [-1,1]){
      const a=s*2.08,upper=this.joint(body,a,12.64,0,'arm'),elbow=this.joint(upper,a,9.66,0,'arm'),hand=this.joint(elbow,a,6.84,0,'arm');
      this.arms.push({s,upper,elbow,hand})
    }
    const [r,l]=this.arms;
    this.grip=this.joint(r.hand,-2.08,6.84,0,'gear');this.hold=this.joint(l.hand,2.08,6.84,0,'gear');this.lamp=this.joint(l.hand,2.08,10.84,0,'gear')
  }

  // (what unit3d.js keeps his stances by, his clips, and his places in each: his weapon's hand, his lamp, his shoulders)
  get stanceKey(){return [this.L.race,this.hold3,this.pole?1:0,this.shield?1:0,this.flame?1:0,this.off?1:0,this.weapon||'',this.L.mount?1:0].join()}
  get clips(){return RIG_CLIPS}
  marks(S,k){for(const b of [this.grip,this.lamp,this.cloak]){const e=b.matrixWorld.elements;S[k++]=e[12];S[k++]=e[13];S[k++]=e[14]}}
  // What covers him, by region, from the doll's parts; what is on his head apart.
  worn(L){
    const S=L.skin||'skin',w={trunk:S,hips:S,thigh:S,shin:S,foot:S,upper:S,fore:S,hand:S};this.crown=[];
    for(const [p,m,x] of L.race==='troll'?[['loin',L.outer],['belt',L.outer],...(L.band?[['armband',L.band]]:[])]:dollParts(L)){
      const M=m==='team'?L.team||'blue':m;
      if(RIG_WEAR[p])RIG_WEAR[p](w,M,x);else if(RIG_HEAD[p])this.crown.push([p,M])
    }
    if(L.handsC)w.hand=w.gaunt=L.handsC;
    return w
  }
  // Your hero's own coat, collar, strap and long cape.
  coat(L){
    const b=this.body,A=pal(L.outer),g=RIG_GOLD;
    this.form(this.hip,A[2],[[6.67,3.58,2.66],[8.19,3.03,2.19],[9.06,2.78,1.97]]);
    this.form(b,A[1],[[8.46,2.91,2.07],[9.46,2.78,2.04],[11.88,3.87,2.63],[12.83,3.75,2.24],[13.29,1.81,1.8]]);
    this.form(b,'#38212a',[[8.63,3.12,2.28],[9.23,3,2.21]]);
    this.box(b,L.beltC||g,0,8.93,1.16,.88,.61,.17);
    this.box(b,'#563521',0,8.93,1.26,.48,.31,.09);
    this.sling('#824123');
    this.form(b,pal(L.skin)[2],[[12.98,1.36,1.37],[14.13,1.11,1.29,0,.12]]);
    this.cape(L.cloth||{cloth:'#921f30',hem:g});
    this.load(L)
  }
  sling(c){this.box(this.strap,c,0,10.91,1.23,.45,4.64,.19);this.near(()=>this.box(this.strap,RIG_GOLD,0,11.24,1.36,.58,.32,.13))}
  // (a cape of cloth, its collar and its clasps; short, to his hips; a pelt without its hem)
  cape({cloth,hem,len,fur}){
    const b=this.body,C=pal(cloth),g=RIG_GOLD,low=len==='short'?5.6:2.29,D=this.detail,cols=D?D>1?[0]:[-1,0,1]:[-2,-1,0,1,2],w=D?D>1?5:1.68:1;
    this.form(b,C[1],[[12.29,2.98,2.48],[12.95,3.73,2.61],[13.51,1.89,1.91]]);
    this.near(()=>this.form(b,C[0],[[13.01,3.35,2.56],[13.28,2.73,2.31]]));
    if(!fur)this.near(()=>{for(const s of [-1,1])this.box(b,g,s*1.14,12.68,1.21,.42,.43,.26)});
    for(const i of cols){
      const x=i*1.01*w,z=Math.abs(i)*.13+(i%2?-.21:0),y=low+.23*Math.abs(i);
      const c=C[i%2?2:1],W=1.16*w;
      this.form(this.cloak,c,[[7.15,W,.36,x,-1.72+z],[13.08,W*.74,.44,i*.75*w,-1.01+z]],0);
      this.form(this.hem,c,[[y,W*1.17,.36,x*1.22,-2.32+z],[7.58,W,.39,x,-1.68+z]],0);
      if(!fur&&hem)this.near(()=>this.box(this.hem,hem,x*1.22,y+.27,-2.29+z,W*1.155,.24,.42))
    }
  }
  /* everyone else's body: his trunk in what covers it, as it is made (mail in bands of its rings' lights and darks; scales in rows
     that flare over the next; a breastplate over his belly), its hem or his skirt, his belt, his cloak and what hangs on him */
  dress(L,w){
    const b=this.body,h=this.hip,bone=L.race==='skeleton'||L.race==='ghoul',m=w.trunk,T=[[8.46,2.91,2.07],[9.46,2.78,2.04],[11.88,3.87,2.63],[12.83,3.75,2.24],[13.29,1.81,1.8]];
    if(w.robe)this.round(h,w.robe,1.1,[[.5,4.7,4],[3.4,3.9,3.3],[8.2,3.1,2.3],[9.06,2.8,2]]);
    else this.round(h,w.hips,1.8,[[6.67,3.3,2.4],[8.19,3.03,2.19],[9.06,2.78,1.97]]);
    if(w.weave==='mail'||w.weave==='scale'){
      const n=this.detail>1?1:w.weave==='mail'?5:4,wide=y=>y<9.46?2.85:y<11.88?2.85+1.07*(y-9.46)/2.42:3.92-.2*(y-11.88),deep=y=>y<9.46?2.1:y<11.88?2.1+.6*(y-9.46)/2.42:2.7-.4*(y-11.88);
      if(n<2)this.round(b,m,1.2,T);
      else for(let i=0;i<n;i++){
        const y=8.3+i*4.55/n,z=y+4.55/n,k=w.weave==='scale'?.42:0;
        this.round(b,m,w.weave==='mail'?i%2?1.75:.85:i%2?1.1:.6,[[y,wide(y)+k,deep(y)+k],[z,wide(z),deep(z)],...(i===n-1?[[13.36,1.9,1.86]]:[])])
      }
    }else if(w.weave==='plate'){
      this.round(b,m,.9,[[8.5,3,2.2],[9.5,2.95,2.3],[11.2,4,3.1,0,.1],[12.5,4.05,2.75],[13.3,2.1,2]]);
      this.near(()=>{this.round(b,m,.4,[[12.86,2.7,2.4],[13.55,2.1,2.05]]);this.box(b,rigTone(m,.2),0,11,1.62,.3,2.6,.22);this.round(b,m,1.7,[[9.1,3.05,2.4],[9.4,3.02,2.4]])})
    }else if(bone&&m===L.skin&&this.detail<2){
      // (bones and hide: his ribs, light and dark)
      this.round(b,L.race==='skeleton'?'#241f22':m,L.race==='skeleton'?0:2,[[8.46,1.9,1.4],[12.8,2.8,1.8]]);
      for(let i=0;i<3;i++)this.round(b,m,.7,[[9.9+i,2.5+i*.4,1.9+i*.2],[10.5+i,2.8+i*.4,2.1+i*.15]]);
      this.round(b,m,.9,[[12.7,3.7,1.6],[13.2,2.2,1.3]])
    }else this.round(b,m,w.robe?.8:.5,T);
    if(w.vest&&!bone&&w.weave==null)this.near(()=>this.box(b,rigTone(w.upper,1),0,12.3,1.18,.9,1.5,.3));
    this.form(b,pal(L.skin)[2],[[12.98,1.36,1.37],[14.13,1.11,1.29,0,.12]]);
    if(w.hem)this.round(h,w.hem,w.weave?1.7:1.1,[[6.5,3.72,2.9],[8.9,3.05,2.24]]);
    if(w.skirt)this.round(h,w.skirt,.9,[[4.9,4.1,3.2],[w.hem?6.6:8.9,3.4,2.6]]);
    if(w.weave==='plate')this.near(()=>{for(const s of [-1,1])this.form(h,rigTone(m,1),[[6.3,1.5,.5,s*1.25,1.35],[8.7,1.2,.5,s*.8,1.15]],0)});
    if(w.panel){
      const [c,long]=w.panel;
      for(const s of [1,-1]){this.form(b,rigTone(c,.6),[[8.6,2.5,.24,0,s*1.2],[11.9,2.7,.24,0,s*1.46],[13,2.1,.24,0,s*1.2]],0);if(long)this.form(h,rigTone(c,.7),[[4.6,2.9,.26,0,s*1.72],[8.9,2.5,.24,0,s*1.2]],0)}
    }
    if(w.cross)this.near(()=>{const c=rigTone(w.cross,1.4);this.box(b,c,0,11.1,1.6,.5,2.9,.16);this.box(b,c,0,11.5,1.62,1.9,.55,.16)});
    if(w.loin)for(const s of [1,-1])this.form(h,rigTone(w.loin,1),[[4.9,1.7,.3,0,s*1.45],[8.8,2.6,.34,0,s*1.12]],0);
    if(w.belt||w.sash){const c=w.sash||w.belt;this.round(b,c,w.sash?1.4:2.2,[[8.63,3.2,2.36],[9.23,3.08,2.29]]);this.near(()=>this.box(b,RIG_GOLD,0,8.93,1.2,.7,.55,.17));if(w.sash)this.near(()=>this.form(h,rigTone(c,1.6),[[5.6,.7,.3,.9,1.6],[8.9,.8,.3,.8,1.2]],0))}
    if(w.strap)this.sling(rigTone(w.strap,1.6));
    if(L.cloth)this.cape(L.cloth);
    else if(w.cloak)this.cape({cloth:w.cloak,len:'long'});
    if(w.mantle)this.round(b,w.mantle,1,[[11.7,5.3,3.5],[12.6,5,3.2],[13.6,2.2,2.2]]);
    if(w.scarf){this.round(b,w.scarf,1,[[12.75,2.5,2.4],[13.6,2.1,2.1]]);this.box(b,rigTone(w.scarf,1.5),.7,11.6,1.4,.6,2.2,.3)}
    if(w.satchel)this.box(h,rigTone(w.satchel,1),2.1,7.4,.1,.9,1.7,1.8);
    this.load(L)
  }
  /* what is on his back: a quiver and its arrows, a bolt case at his hip, a bow put away, a load (figures.js GearRig gearOf's; a
     load's shape by its kind, LOADS) */
  load(L){
    const b=this.body,W=PPAL.wood,le=PPAL.leather;
    if(L.quiver||/^(bow|longbow)$/.test(L.weapon||L.slung||'')){this.form(b,le[1],[[9.2,1,.8,.6,-1.7],[13.2,1.2,1,-.9,-1.8]],0);this.near(()=>this.form(b,PPAL.linen[0],[[13.2,.9,.7,-.9,-1.8],[14.3,1.1,.8,-1.2,-1.8]],0))}
    else if((L.weapon||L.slung)==='xbow')this.box(this.hip,le[1],1.9,7.6,-.4,.7,1.9,1.1);
    if(L.slung&&/bow|xbow/.test(L.slung))this.form(b,W[1],[[6.4,.34,.3,1.9,-1.7],[10.6,.4,.36,.3,-2.3],[15,.34,.3,-1.9,-1.7]],0);
    if(L.load){
      const [k,col]=LOADS[L.load]||LOADS.farmer,c=t=>rigTone(rampOf(col),t);
      if(k==='logs'||k==='planks')for(const [y,z] of [[10,-2.2],[11.3,-2.2],[10.6,-3.2]])this.slab(b,c(k==='logs'?1.2:.8),[[y-.55,z-.5],[y-.55,z+.5],[y+.55,z+.5],[y+.55,z-.5]],-3,3,0,0,true);
      else if(k==='pack'){this.form(b,c(1),[[8.6,3.2,1.9,0,-2.2],[13,3,1.8,0,-2.1]],.3);this.form(b,c(.4),[[13,3.6,1.1,0,-2.1],[14,3.6,1.1,0,-2.1]],.3)}
      else{this.form(b,c(k==='basket'?1.4:.9),[[8.3,2.5,1.8,0,-2.1],[10.4,3.5,2.5,0,-2.5],[12.4,2.9,2.1,0,-2.3],[13.2,1.4,1.2,0,-2.1]]);if(k==='basket')this.form(b,'#9ab8c8',[[12.4,2.4,1.6,0,-2.3],[13.6,1.6,.9,0,-2.3]])}
    }
  }
  face(L){
    const b=this.head,S=pal(L.skin),H=pal(L.hair),on=this.crown,has=re=>on.some(([p])=>re.test(p)),closed=has(HIDES.face);
    if(!closed){
      this.form(b,S[1],[[13.71,1.21,1.45,0,.27],[14.34,1.88,1.93,0,.13],[15.59,1.92,1.96]]);
      if(L.race==='skeleton'||L.race==='ghoul'||L.race==='wraith')this.near(()=>{for(const s of [-1,1])this.box(b,'#17141c',s*.46,14.92,1.02,.52,.5,.2);this.box(b,'#17141c',0,14.2,1.04,.9,.2,.16)});
      // (taken for a small picture: two eyes, under his hair's edge)
      else if(this.bold)this.near(()=>{const [y,w,h,x]=this.bold.eyes;for(const s of [-1,1])this.box(b,'#1c1618',s*x,y,1.08,w,h,.1)})
      else if(this.detail===1)this.box(b,'#2a2226',0,14.98,1.04,1.24,.24,.12);
      for(const s of [-1,1]){
        if(this.detail<1||L.ears||L.race==='goblin'||L.race==='hobgoblin'){const far=L.race==='goblin'||L.race==='hobgoblin';this.near(()=>this.form(b,S[2],[[14.38,.26,.32,s*.94],[14.81,.37,.42,s*.96],[far?15.7:L.ears?15.39:14.99,.14,.23,s*(far?2.3:L.ears?1.48:1.02),far?-.4:-.09]],0))}
        if(L.tusk&&L.race!=='troll')this.near(()=>this.form(b,'#ffe3ad',[[14.02,.25,.22,s*.41,1.08],[14.46,.06,.08,s*.48,1.21]],0))
      }
    }
    if(L.race==='troll'){
      // (a troll's: a great nose under a heavy brow, tusks up from a jutting jaw, ears out and back, a tuft)
      this.form(b,S[2],[[13.3,1.5,1.3,0,.75],[14,2,1.7,0,.5]],.3);this.form(b,S[1],[[13.9,1.05,.9,0,1.45],[14.5,.95,1.1,0,1.5],[15.2,.5,.6,0,1.1]],.2);this.box(b,S[2],0,15.35,.95,1.7,.4,.5);
      for(const s of [-1,1]){this.rope(b,S[1],[[14.9,0,s*.9],[15.5,-.5,s*1.7],[16.1,-1.1,s*2.5]],.9,.15);this.near(()=>{this.rope(b,'#ece4cc',[[13.6,1.35,s*.6],[14.4,1.55,s*.72]],.4,.1);this.box(b,'#e0c050',s*.5,14.95,1.12,.34,.3,.2)})}
      this.near(()=>this.form(b,'#3e3a36',[[15.7,1,1.6,0,-.3],[16.8,.3,.5,0,-.8]],0));return
    }
    if(L.beard){
      const c=pal(L.beard),long=/Braid|F$/.test(L.beardStyle||'')||L.race==='dwarf'&&!this.own;
      if(!closed||long)this.form(b,c[2],long?[[11.6,.7,.5,0,1.45],[12.9,1.7,.9,0,1.25],[13.99,2,1.3,0,.7],[14.4,2,1.1,0,.7]]:[[13.24,.61,.5,0,.98],[13.99,1.7,1.23,0,.64],[14.3,1.85,1.02,0,.68]]);
      if(!closed)this.near(()=>this.box(b,c[1],0,13.85,long?1.42:1.22,long?.7:.34,.73,.19))
    }
    if(!closed&&!this.detail&&!has(HIDES.back))this.form(b,S[1],[[14.39,.34,.33,0,1.12],[14.87,.21,.18,0,1.02]],0);
    if(!has(HIDES.hair))this.hair(L,b,S,H);
    else if(!has(HIDES.back)&&L.hairStyle!=='bald'&&/Long|Mid|long/.test(L.hairStyle||(L.shortHair===false?'long':'')))this.tail(b,H,/Mid/.test(L.hairStyle)?13.61:12.28);
    for(const [p,M] of on)RIG_HEAD[p](this,M)
  }
  tail(b,H,h){this.form(b,H[2],[[h,1.75,.73,0,-1.18],[15.02,2.05,.99,0,-.84]]);this.fine(()=>this.box(b,H[1],-.24,(15+h)/2,-1.47,.53,15-h,.26))}
  hair(L,b,S,H){
    if(L.hairStyle==='bald'||this.crown.some(([p])=>p==='mohawk')){this.form(b,S[1],[[15.29,1.97,2.16],[15.91,1.78,1.94],[16.15,1.17,1.29]]);return}
    if(L.hairStyle==='cropBun')this.form(b,H[1],[[15.16,.8,.69,0,-1.05],[15.8,1.09,1.19,0,-1.22],[16.47,.73,.89,0,-1.1]]);
    const long=L.hairStyle?/Long|Mid/.test(L.hairStyle):L.shortHair===false;
    if(long)this.tail(b,H,L.hairStyle==='cropMid'?13.61:12.28);
    this.form(b,H[1],[[14.99,2.17,2.33,0,-.07],[15.8,2.24,2.47,0,-.08],[16.27,1.51,1.81,-.09,-.16]]);
    this.near(()=>this.form(b,H[2],[[13.96,1.58,.87,0,-.63],[15.38,2.17,1.39,0,-.52]]));
    this.fine(()=>{
      for(const s of [-1,1]){
        this.box(b,H[2],s*.88,14.96,.66,.31,.93,.42);
        this.box(b,H[0],s*.55,15.92,.27,.59,.36,1.34);
        this.box(b,H[2],s*.68,15.24,-.89,.32,1.09,.32)
      }
      this.form(b,H[1],[[14.79,.32,.26,-.45,1.03],[15.76,1.29,.91,-.16,.77],[16.32,.93,1.4,.14,.19]],0)
    })
  }
  // (a leg and an arm, s his side: -1 his weapon's; w what covers them. Your hero's own: his coat's sleeves under iron pauldrons)
  limbs(L,s,w){
    const {thigh,shin,foot}=this.legs[s<0?0:1],{upper,elbow,hand}=this.arms[s<0?0:1],x=s*.85,a=s*2.08,own=this.own&&!w.weave&&!w.robe&&!L.harness;
    if(own)Object.assign(w,{thigh:L.legsC||L.legs||w.thigh,boot:L.feetC||'leather',shin:L.feetC||'leather',foot:L.feetC||'leather',hand:L.handsC||'leather',gaunt:0});
    const long=w.robe&&this.detail;
    if(!long)this.form(thigh,pal(w.thigh)[1],[[3.92,1.09,1.22,x],[6.21,1.46,1.74,x],[8.39,1.56,1.93,x]]);
    if(!long)this.form(shin,pal(w.shin)[1],[[.44,.97,1.05,x],[2.91,1.23,1.41,x,-.08],[4.49,1.04,1.22,x]]);
    if(own)this.form(shin,pal(w.boot)[0],[[3.43,1.24,1.48,x],[3.82,1.31,1.52,x]]);
    else if(w.boot&&!w.robe&&!w.greave)this.near(()=>this.form(shin,rigTone(w.boot,2.3),[[.5,1.15,1.3,x],[2.1,1.36,1.55,x,-.04]]));
    if(w.greave&&!w.robe)this.near(()=>this.form(shin,rigTone(w.greave,.8),[[1,1.2,1.3,x,.08],[3,1.4,1.6,x,.08],[4.7,1.3,1.6,x,.12]]));
    this.form(foot,own?pal(w.foot)[2]:rigTone(w.foot,2.6),[[0,1.19,2.24,x,.46],[.45,1.21,2.26,x,.46],[.91,.99,1.16,x]]);
    const A=pal(own?L.outer:w.upper),M=pal('iron');
    this.form(upper,own?A[2]:rigTone(w.upper,w.weave?1.2:1.1),w.robe?[[9.29,1.2,1.3,a],[12.82,1.4,1.7,a]]:[[9.29,1,1.12,a],[11.67,1.24,1.42,a],[12.82,1.34,1.61,a]]);
    if(own||w.pauldron){
      const c=own?M:pal(w.pauldron),k=own?0:.32;
      this.form(upper,own?c[1]:rigTone(w.pauldron,.7),[[11.54,1.57+k,1.99+k,a],[12.64,1.62+k,2.11+k,a],[13.26,.94+k,1.49,a-s*.25]]);
      this.near(()=>this.form(upper,own?c[0]:rigTone(w.pauldron,1.5),[[11.52,1.64+k,2.07+k,a],[11.81,1.66+k,2.09+k,a]]))
    }
    if(w.band)this.near(()=>this.form(upper,rigTone(w.band,1),[[10.6,1.35,1.5,a],[11.2,1.4,1.56,a]]));
    this.form(elbow,own?A[3]:rigTone(w.fore,1.3),w.robe?[[6.5,1.7,1.9,a],[9.91,1.05,1.2,a]]:[[6.97,.88,.99,a],[8.97,1.08,1.21,a],[9.91,1.01,1.09,a]]);
    if(own)this.form(elbow,'#cf9139',[[7.36,1,1.14,a],[7.65,1.05,1.18,a]]);
    else if(w.gaunt)this.near(()=>this.form(elbow,rigTone(w.gaunt,.6),[[7,1.15,1.25,a],[8.2,1.3,1.42,a]]));
    this.form(hand,pal(w.hand)[1],[[6.21,.84,1.01,a],[6.59,1.07,1.18,a],[7.31,.98,1,a]])
  }
  // (torch: one burning in his off hand; empty: his weapon left off, held as if it were there)
  equip(L,torch,empty){
    if(shieldLook(L))this.shieldOn(L);
    if(torch){
      const h=this.flame=this.lamp,{x,y}=this.hold.userData,oak='#834526';
      this.box(h,oak,x,y+1.61,0,.34,4.44,.34);
      this.form(h,'#442028',[[y+3,.54,.54,x],[y+4,.91,.91,x]])
    }
    if(L.weapon&&!empty)this.arm(L,L.weapon);
    // (a second weapon in his other hand: a one-handed one, his hand free for it)
    if(L.offWeapon&&L.weapon&&!empty&&!torch&&!this.shield&&!this.bow&&!this.pole&&!RIG3D.long[L.offWeapon]&&!/bow$/.test(L.offWeapon)){this.off=true;this.arm(L,L.offWeapon,this.hold)}
  }
  /* his shield on his fist (figures.js ShieldGear's kinds and colours): a goblin's planks and their iron bands; a wooden one round, its
     boss iron; any other a heater. A soldier's face his side's colour, its rim his kind's; one you equip its own, its rim iron */
  shieldOn(L){
    const m=shieldLook(L),mine=!L.shield&&!!L.offShield,g=RIG_GOLD,{x,y}=this.hold.userData,a=this.guard=this.hold;this.shield=m;
    if(m==='plank'){
      for(const i of [-1,0,1])this.box(a,rigTone('wood',i?1:1.7),x+i*1.15,y+.1+(i?0:.35),.95,1.08,6.2-(i<0?.6:0),.3);
      for(const h of [-1.6,1.7])this.near(()=>this.box(a,rigTone('iron',1),x,y+h,1.14,3.5,.5,.14));return
    }
    const face=mine?m:L.team||'blue',rim=mine?'iron':m,ring=(n,r,o=0)=>Array.from({length:n},(q,i)=>[Math.cos((i+o)*2*Math.PI/n)*r,Math.sin((i+o)*2*Math.PI/n)*r]);
    if(m==='wood'&&!mine||m==='wood'){
      const n=this.detail?6:10;this.slab(a,rigTone(rim,1),ring(n,2.75,.5),.76,1,x,y);this.slab(a,rigTone(face,.6),ring(n,2.3,.5),.95,1.12,x,y);
      this.near(()=>this.form(a,pal('iron')[0],[[y-.62,.5,.4,x,1.2],[y,1.3,.8,x,1.25],[y+.62,.5,.4,x,1.2]]));return
    }
    const H=(k,w=1)=>[[-2.08,2.34],[2.08,2.34],[2,-.6],[1.2,-2.2],[0,-3.4],[-1.2,-2.2],[-2,-.6]].map(([u,v])=>[u*k*w,v*k]);
    if(this.own){
      // (your hero's own shield, its cross of gold)
      const C=pal(face);
      this.form(a,g,[[y-3.15,.57,.39,x,.84],[y-1.01,3.79,.44,x,.84],[y+2.34,4.16,.43,x,.84]]);
      this.form(a,C[1],[[y-2.68,.49,.29,x,1.05],[y-.91,3.36,.33,x,1.1],[y+2.08,3.71,.33,x,1.1]]);
      this.box(a,g,x,y+.13,1.3,.36,3.85,.14);this.box(a,g,x,y+.88,1.3,3.67,.36,.14);return
    }
    this.slab(a,rigTone(rim,1),H(1),.76,1,x,y);this.slab(a,rigTone(face,.6),H(.82),.95,1.12,x,y);
    this.near(()=>{const lum=this.tint.set(rigTone(face,1)),d=lum.r*.3+lum.g*.59+lum.b*.11>.4?3:0;this.box(a,rigTone(face,d),x,y+.2,1.16,.5,2.6,.12);this.box(a,rigTone(face,d),x,y+.7,1.16,1.9,.5,.12)})
  }
  /* what he holds, along his grip from its joint: up from his hand, its edge before him. Tempered (L.temper: data/buffs.js), its
     blade, haft, guard and rune their own */
  arm(L,w,b=this.grip){
    const {x,y}=b.userData,Tp=L.temper&&typeof WEAPON_TIERS!=='undefined'?BUFFS[WEAPON_TIERS[L.temper-1]]?.temper:null,W=Tp?.haft||PPAL.wood,M=Tp?.blade||null;
    const g=Tp?.guard?.[1]||'#dfaa4e',oak=Tp?.haft?W[1]:'#834526',steel=M?M[1]:'#aec6d7',edge=M?M[0]:'#edfaff',thick=this.bold?.haft||1,bar=(c,h,l,d=.35)=>this.box(b,c,x,y+h,0,d*thick,l,d*thick);
    const S=(c,pts,t=.3)=>this.slab(b,c,pts.map(([u,v])=>[u,v]),-t/2,t/2,x,y,true),rune=h=>Tp?.rune&&this.box(b,Tp.rune,x,y+h,0,.5,.6,.5);
    if(/bow$/.test(w)){
      this.bow=true;const k=w==='longbow'?1.55:1.3;
      if(w==='xbow'){
        this.box(b,oak,x,y,.9,.56,.6,5.4);this.box(b,PPAL.iron[1],x,y+.1,3.2,.62,.5,.5);
        for(const s of [-1,1]){this.slab(b,PPAL.steel[2],[[s*.2,3.5],[s*2.9,2.2],[s*2.9,1.8],[s*.2,3]].map(([u,v])=>[y+u,v]),-.18,.18,x,0,true)}
        this.near(()=>this.box(b,'#cfb599',x,y,1.8,.1,5.6,.1));return
      }
      for(const s of [-1,1]){
        this.form(b,oak,[[y+s*2.1*k,.4,.45,x,-.45],[y,.57,.48,x]].sort((a,b)=>a[0]-b[0]),0);
        this.form(b,g,[[y+s*3.55*k,.24,.31,x,-1.66],[y+s*2.1*k,.4,.48,x,-.45]].sort((a,b)=>a[0]-b[0]),0)
      }
      this.box(b,'#cfb599',x,y,-1.66,.1,7.1*k,.1);
      return
    }
    if(w==='sling'){this.near(()=>{this.box(b,rigTone('leather',1),x,y-1.7,0,.14,2.8,.14);this.form(b,rigTone('leather',2),[[y-3.6,.5,.6,x],[y-3.1,.9,.9,x],[y-2.8,.4,.4,x]])});return}
    if(w==='whip'){bar(oak,.4,2.2,.34);this.near(()=>{const c=rigTone('leather',2);for(const [h,z,l] of [[2,.5,1.4],[2.2,1.8,1.6],[1.2,3,1.8],[-.6,3.7,2.2]])this.box(b,c,x,y+h,z,.2,h<2?l:.24,h<2?.24:l)});return}
    if(w==='net'){this.form(b,PPAL.hemp[1],[[y-5,1.7,1.7,x],[y-2.6,1.4,1.4,x],[y,.5,.5,x]]);this.near(()=>this.form(b,PPAL.hemp[2],[[y-4.2,1.9,1.9,x],[y-3.8,1.8,1.8,x]]));return}
    if(w==='lute'){this.form(b,W[1],[[y-1.6,1.7,.9,x,.6],[y-.2,2.1,1,x,.6],[y+.9,.9,.7,x,.6]]);this.box(b,W[2],x,y+2.6,.6,.4,3.6,.3);return}
    if(RIG3D.long[w]){
      this.pole=true;const [h,foot]=RIG3D.long[w];
      bar(oak,(h-foot)/2,h+foot,.42);
      if(w==='staff'){this.near(()=>bar(g,h-.1,.69,.65));this.form(b,Tp?.rune||(L.race==='orc'||L.race==='goblin'?'#8ce07a':L.race==='human'?'#b0a0f0':'#8cf1eb'),[[y+h,.5,.5,x],[y+h+.9,1.45,1.3,x],[y+h+2.2,.2,.2,x]],0)}
      else if(w==='hoe')this.form(b,PPAL.steel[1],[[y+h-.5,.3,1.9,x,.9],[y+h+.1,1.1,2.1,x,.8]],0);
      else if(w==='pick'){S(PPAL.steel[2],[[h-.9,-2.6],[h+.1,-1.2],[h+.4,0],[h+.1,1.2],[h-.9,2.6],[h-.4,0]],.5)}
      else if(w==='crook'){this.box(b,oak,x,y+h+.1,.8,.42,.42,1.9);this.box(b,oak,x,y+h-.7,1.6,.42,1.7,.42)}
      else if(w==='rod')this.near(()=>this.box(b,'#d8dce4',x,y+h-2.6,.3,.1,5.2,.1));
      else{
        this.near(()=>bar(g,h-.1,.69,.65));this.form(b,edge,[[y+h,.38,.47,x],[y+h+.81,.5,1.2,x],[y+h+2.54,.12,.1,x]],0);
        if(w==='lance'&&L.team)this.near(()=>S(rigTone(L.team,1),[[h-.4,-.2],[h-2.2,-.2],[h-1.3,-3.4]],.16))
      }
      rune(h-1.4);return
    }
    const n=RIG3D.blade[w]||6.52;
    if(/axe|hammer/.test(w)){
      // (a great one's haft runs on under his hands)
      const low=w==='axe'?1.55:3.2;bar(oak,(n+.3-low)/2,n+.3+low,.42);
      if(w==='hammer'){this.box(b,steel,x,y+n,.2,1.3,1.5,3.1);this.near(()=>this.box(b,edge,x,y+n,1.8,1.5,1.7,.3))}
      else{
        const k=w==='bigaxe'?1.35:1,blade=s=>[[n+.6*k,s*.2],[n+1.5*k,s*1.9*k],[n,s*2.35*k],[n-1.6*k,s*1.9*k],[n-.6*k,s*.2]];
        S(steel,blade(1),.36);if(w==='bigaxe')S(steel,blade(-.8),.36);
        this.near(()=>S(edge,[[n+1.55*k,1.9*k],[n+.1,2.6*k],[n-1.65*k,1.9*k],[n,2.05*k]],.24))
      }
      rune(n-1.8);return
    }
    if(w==='club'){const W=pal('#7a5a3a');this.form(b,W[1],[[y-1.4,.5,.5,x],[y+1.6,.7,.7,x],[y+n-1.4,1.6,1.6,x],[y+n,1.2,1.2,x]],.3);this.near(()=>{for(const [h,u,v] of [[n-1.6,.8,.3],[n-2.8,-.7,.4],[n-2,.1,-.85]])this.box(b,W[0],x+u,y+h,v,.5,.5,.5)});return}
    if(w==='cleaver'){bar(oak,0,1.9,.4);S(steel,[[.9,-.3],[n+.6,-.4],[n+.2,1.3],[.9,.9]],.24);return}
    bar('#3e2622',0,1.99,.31);bar(g,-1.04,.39,.51);
    this.box(b,g,x,y+.83,0,2.1,.32,.41);
    this.form(b,steel,[[y+.96,.68,.28,x],[y+n,.45,.19,x],[y+n+1.24,.06,.06,x]],0);
    this.near(()=>this.form(b,edge,[[y+.98,.19,.3,x-.25],[y+n,.13,.21,x-.16],[y+n+1.24,.05,.07,x]],0));
    rune(n*.5)
  }
  // His build: each joint moved and each piece drawn out about its joint as its part of him is (RIG3D.builds).
  fit(){
    const B=this.build,g=B.gear||1,k=this.bold?.gear||RIG_WHOLE.arm,H=k.map(v=>v*g),K=p=>p==='gear'?H:p==='foot'?[B.leg[0],1,B.leg[2]]:B[p],at=this.bones.map(b=>({...b.userData}));
    for(const b of this.bones){
      const u=b.userData,o=at[u.i],p=b.parent?.userData;
      if(!p){u.y=.74+(o.y-.74)*B.leg[1];b.position.y=u.y;continue}
      const q=at[p.i],k=K(p.part),n=[p.x+(o.x-q.x)*k[0],p.y+(o.y-q.y)*(u.part==='body'&&p.part==='leg'?1:k[1]),p.z+(o.z-q.z)*k[2]];
      [u.x,u.y,u.z]=n;b.position.set(n[0]-p.x,n[1]-p.y,n[2]-p.z)
    }
    const P=this.points,J=this.joints;
    for(let i=0,v=0;i<P.length;i+=3,v+=4){
      const u=this.bones[J[v]].userData,o=at[u.i],k=u.part==='leg'&&u.i===0?[B.body[0],1,B.body[2]]:K(u.part);
      P[i]=u.x+(P[i]-o.x)*k[0];P[i+1]=u.y+(P[i+1]-o.y)*k[1];P[i+2]=u.z+(P[i+2]-o.z)*k[2]
    }
    // (a robe or a skirt hung on his hips as long as his legs: none under his feet)
    if(B.leg[1]<1){const y=at[0].y;for(let i=0,v=0;i<P.length;i+=3,v+=4)if(J[v]===0&&P[i+1]<this.hip.userData.y)P[i+1]=this.hip.userData.y+(P[i+1]-this.hip.userData.y)*(this.hip.userData.y-.3)/(y-.3)}
  }
  /* how he stands now, p: phase (his step, rad), move and run (0 to 1), time (s, his breath), attack (0 to 1 through a blow) and its
     style, block, hit, draw (a shot's, 0 to 1) */
  pose(p){
    const {phase,time,move,run,attack,style,block,hit,draw}=p;
    const wave=Math.sin(phase)*move,breath=Math.sin(time*2.7),st=attack>0?Math.sin(attack*Math.PI):0;
    const thrust=style==='thrust'||this.pole,high=style==='overhead';
    const cut=st&&!thrust&&!high&&!this.bow?Math.sin(attack*2*Math.PI):0;
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle;
    // (going: his hips and legs his step's, and what his trunk does with it; standing: straight under him)
    const G=move>0?this.stride(phase,move,run):null,stoop=this.build.stoop||0,lean=G?G.lean:0,yaw=G?G.yaw:0;
    if(!G){this.hip.rotation.set(0,0,0);this.hip.position.set(0,ankle+leg,0);for(const {s,thigh,shin,foot} of this.legs){thigh.rotation.set(0,0,0);shin.rotation.set(0,0,0);foot.rotation.set(0,s*.12,0)}}
    for(const l of this.legs)l.thigh.position.z=-l.s*st*.51;
    this.body.position.y=.5+.08*breath-.24*block-.18*st;
    this.body.rotation.set(stoop+.035+lean+.17*st-.31*hit+.06*block,(G?G.turn:0)-.77*cut,(G?G.roll:0)-.08*hit);
    this.strap.rotation.set(.07,0,-.68);
    this.head.rotation.set(-stoop-.08-.45*lean+.18*hit,-yaw*.8+.77*.76*cut+.1*Math.sin(time*1.29)*(1-move),0);
    this.cloak.rotation.set(.053+.15*move+.07*run*move+.04*st+.028*breath,0,0);
    this.hem.rotation.set(.045+.08*move+(G?G.hem:0)+.037*Math.cos(time*3.1),0,.09*wave);
    const sw=G?G.arm:0,eb=G?G.elbow:0,pump=G?G.pump:0,armed=G?G.armed:1;
    for(const {s,upper,elbow,hand} of this.arms){
      const right=s<0,guard=right?0:block,k=(right?this.weapon:this.shield||this.flame)?armed:1;
      const reach=right&&!this.bow?st:0,aim=this.bow?Math.max(draw,attack>0?1-attack:0):0;
      upper.rotation.set(sw*k*s*wave*(1-aim)-reach*(high?1.86:1.06)-.84*guard-(right?1.33:.43)*aim,0,s*(.063+.18*reach)-aim*(right?-.48:.71)-.42*guard);
      elbow.rotation.set(-.23-(eb+pump*Math.max(0,-s*wave))*k*move-.61*guard-.27*reach-(right?.04:1.05)*aim-(!right&&(this.shield||this.flame)?.52:0),0,0);
      hand.rotation.set(-elbow.rotation.x-upper.rotation.x,0,-upper.rotation.z)
    }
    if(this.guard){
      this.guard.rotation.set(0,.74-.69*block,0);
      this.guard.position.x=-block*.6
    }
    const blade=.36+.12*wave+(thrust?1.2*st:1.01*st-1.12*Math.sin(attack*2*Math.PI));
    const pitch=this.bow?.12:this.pole?.08+1.47*st:blade;
    this.grip.rotation.set(pitch,.7*cut,this.weapon==='xbow'?0:(this.bow||this.pole?.13:.46)*(1-st));
    this.grip.position.set(0,0,0);
    if(this.off)this.hold.rotation.set(.36-.12*wave,0,-.46)
  }
  /* his hips and legs in his step (GAIT; phase: his left foot lands at a quarter turn, his right half a stride after; move 0 to
     1, how much of a step it is: a man setting off or pulling up; run 0 to 1). Each foot is on the ground for its share of the
     stride, carried back under him at the pace he goes, then lifted and swung forward, his knee bent to reach it (limb): so his
     feet plant and roll, and a runner is off the ground between them. What his trunk does with it, into G: lean, turn (to his
     hips), yaw (to the way he goes), roll, hem, and his arms' swing (arm, armed, elbow, pump) */
  stride(phase,move,run){
    const W=GAIT.walk,R=GAIT.run,g=this.gait||(this.gait={}),G=this.gaitG||(this.gaitG={});for(const k in W)g[k]=W[k]+(R[k]-W[k])*run;
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle,tau=2*Math.PI,c=phase/tau-.25,wl=c-Math.floor(c),d=g.down,K=Motion3D.kit;
    const on=Math.cos(tau*(wl-d/2)),beat=Math.cos(2*tau*(wl-d/2)),fore=Math.cos(tau*wl),tw=-g.twist*move*fore,ct=Math.cos(tw),sn=Math.sin(tw);
    const u=wl%.5,air=u<d?-g.dip*Math.sin(Math.PI*u/d):g.hop*Math.sin(Math.PI*(u-d)/(.5-d));
    const hx=leg*g.sway*move*on,hy=ankle+leg*(1-move*(g.sit-g.bob*beat-air)),a=.5*g.len*leg*move;
    this.hip.rotation.set(0,tw,0);this.hip.position.set(hx,hy,0);
    for(const {s,thigh,shin,foot} of this.legs){
      let w=wl+(s>0?0:.5);w-=Math.floor(w);let z,y=0,pitch;
      if(w<d){const u=w/d,t=(u-.65)/.35;z=a*(1-2*u);pitch=u<.25?-g.heel*(1-u*4):t>0?g.toe*.6*t*t:0}
      else{const v=(w-d)/(1-d);z=-a*Math.cos(Math.PI*v)-g.kick*leg*move*Math.sin(2*Math.PI*v);y=g.lift*leg*move*Math.sin(Math.PI*Math.pow(v,g.early));pitch=g.toe*(.6+.4*Math.sin(Math.PI*v))*(1-v)-g.heel*v*v}
      const o=thigh.position.x,X=o*(1-g.in*move)-hx;
      this.limb(thigh,shin,foot,X*ct-z*sn-o,ankle+y-hy,X*sn+z*ct,-1);
      foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.y,s*(.12-.08*move))).multiply(K.q.setFromAxisAngle(K.x,pitch*move))
    }
    G.yaw=g.counter*move*fore;G.turn=G.yaw-tw;G.lean=move*(g.lean+g.nod*Math.cos(2*tau*wl));G.roll=-.6*g.sway*move*on;G.hem=move*(g.hem*(beat+air*8)+.07*fore);
    G.arm=g.arm;G.armed=g.armed;G.elbow=g.elbow-.23*run;G.pump=g.pump;return G
  }
  // (an arm set: raised (up, rad: 0 hanging, a quarter turn level before him), out from his side, bent at the elbow; its hand kept level)
  reach(a,up,out,bend){
    a.upper.rotation.set(-up,0,a.s*out);a.elbow.rotation.set(-bend,0,0);a.hand.rotation.set(up+bend,0,-a.s*out)
  }
  /* a limb's end (a hand, a foot) put at (x, y, z) from its top joint, in the frame that joint hangs in: top its upper joint, mid
     its elbow or knee; way 1, an arm (its elbow bent forward), -1, a leg (its knee). What it reached, and how far short it fell (over) */
  limb(top,mid,end,x,y,z,way){
    const a=mid.position.length(),b=end.position.length(),lo=Math.abs(a-b)+.05,hi=(a+b)*.999,O=this.at||(this.at={x:0,y:0,z:0,over:0});
    let d=Math.hypot(x,y,z);if(d<1e-6){y=-lo;d=lo}
    const k=Math.max(lo,Math.min(hi,d))/d;O.over=Math.max(0,d-hi);x*=k;y*=k;z*=k;d*=k;
    const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b)))),A=a+b*Math.cos(bend),C=way*b*Math.sin(bend),g=Math.asin(Math.max(-1,Math.min(1,x/Math.max(A,1e-6))));
    top.rotation.set(Math.atan2(z,y)-Math.atan2(C,-A*Math.cos(g)),0,g);mid.rotation.set(-way*bend,0,0);
    O.x=x;O.y=y;O.z=z;return O
  }
  // (a limb's end put at (x, y, z) from its top joint as limb puts it, its knee or its elbow out to the side (px, py, pz) of the line to it)
  limbOut(top,mid,end,x,y,z,px,py,pz){
    const {h,d,s,q}=this.tools,K=Motion3D.kit,a=mid.position.length(),b=end.position.length();h.set(x,y,z);
    const n=Math.max(Math.abs(a-b)+.05,Math.min((a+b)*.999,h.length())),f=(a*a-b*b+n*n)/(2*n);h.setLength(n);d.copy(h).normalize();
    s.set(px,py,pz).addScaledVector(d,-d.x*px-d.y*py-d.z*pz).setLength(Math.sqrt(Math.max(0,a*a-f*f))).addScaledVector(d,f);
    top.quaternion.setFromUnitVectors(K.y,d.copy(s).normalize().negate());
    mid.quaternion.setFromUnitVectors(K.y,h.sub(s).normalize().negate().applyQuaternion(q.copy(top.quaternion).invert()))
  }
  // (how he stands now, kept: his joints' turns and where his hips are; mix: w of the way back to one kept)
  keep(S=[]){this.bones.forEach((b,i)=>(S[i]||(S[i]=new THREE.Quaternion())).copy(b.quaternion));(S.grip||(S.grip=new THREE.Vector3())).copy(this.grip.position);S.hip=(S.hip||new THREE.Vector3()).copy(this.hip.position);return S}
  mix(S,w){if(w<=0)return;this.bones.forEach((b,i)=>b.quaternion.slerp(S[i],w));this.hip.position.lerp(S.hip,w);if(S.grip)this.grip.position.lerp(S.grip,w)}
  /* the ground a stride of his covers, figure px, walking and running (the owner, 2026-12-23: "characters in the world map do a
     weird jiggle movement or moonwalking"): each foot down for its share of the stride and carried back under him its len (GAIT),
     so a man drawn a stride on each so far he goes keeps his feet to the ground he treads; a stride each 16 px, as his sprite's
     four frames go, his feet slid on under him (his legs' stride is 9.3: a man's, shorter a dwarf's) */
  get strides(){return this.strode||(this.strode=[GAIT.walk,GAIT.run].map(g=>g.len*(this.hip.userData.y-this.legs[0].foot.userData.y)/g.down))}
  /* at ease (STAND; the owner, 2026-12-23: "fix the idle animation or non-combat stance for all characters"), t through one round of
     it (0 to 1): his weight on one leg, its hip up and out over it, the other knee loose, his shoulders level over them; over to
     the other leg and back, breathing, a look to each side. His feet stay where they stand (limb) */
  ease(t){
    const S=STAND,K=Motion3D.kit,turn=2*Math.PI*t,over=a=>Math.tanh(S.dwell*Math.sin(a))/Math.tanh(S.dwell),w=over(turn),look=over(turn+S.after),breath=Math.sin(turn*2);
    const ankle=this.legs[0].foot.userData.y,leg=this.hip.userData.y-ankle,hx=leg*S.sway*w,hy=ankle+leg*(1-S.sit),rz=S.hip*w,c=Math.cos(rz),s=Math.sin(rz);
    this.hip.position.set(hx,hy,0);this.hip.rotation.set(0,0,rz);
    for(const l of this.legs){
      const {thigh,shin,foot}=l,o=thigh.position.x,X=o+l.s*S.apart*leg-hx,Y=ankle-hy;thigh.position.z=0;
      this.limb(thigh,shin,foot,X*c+Y*s-o,Y*c-X*s,l.s*S.fore*leg,-1);
      foot.quaternion.copy(this.hip.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion).invert().multiply(K.q.setFromAxisAngle(K.y,l.s*S.toes))
    }
    this.body.rotation.x+=S.slouch;this.body.rotation.y=.05*look;this.body.rotation.z=-1.25*rz;this.body.position.y+=.05*breath;
    this.head.rotation.set(this.head.rotation.x-S.slouch*.6+.03*breath,S.look*look,.25*rz);this.hem.rotation.x=.045+.03*Math.cos(turn*2)
  }
  /* his pole's foot on the ground beside him, his hand on its haft (the owner, 2026-12-23: "when idle or non combat the pole should
     touch the groud"): it stands at one place (peg: by his hand as his round at ease begins) while he sways, and slides in his hand
     to reach it, whatever his build */
  plant(t){
    const {m,h,d,s,q,e,up}=this.tools;if(!this.peg&&t){this.act('idle',0);return this.act('idle',t)}
    this.trunk(m);for(const b of [this.arms[0].upper,this.arms[0].elbow,this.arms[0].hand]){b.updateMatrix();m.multiply(b.matrix)}
    m.decompose(h,q,s);const [x,z]=this.peg||(this.peg=[h.x-STAND.pole[0],h.z+STAND.pole[1]]);
    d.set(h.x-x,h.y,h.z-z).normalize();e.setFromUnitVectors(up,d);this.grip.quaternion.copy(q.invert()).multiply(e);
    this.grip.position.set(x,0,z).addScaledVector(d,RIG3D.long[this.weapon][1]*(this.build.gear||1)).applyMatrix4(m.invert())
  }
  // (his trunk's place, his hips' with it, into m; and what plant, lean and both reckon with)
  trunk(m){this.hip.updateMatrix();this.body.updateMatrix();return m.multiplyMatrices(this.hip.matrix,this.body.matrix)}
  get tools(){const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();return this.kit3||(this.kit3={m:new THREE.Matrix4(),h:V(),d:V(),s:V(),q:Q(),e:Q(),up:new THREE.Vector3(0,1,0)})}
  /* a two-handed weapon (the owner, 2026-12-23: "Two handed should have different movement like using both arm"): held in both his
     hands, however he goes (CARRY); a great sword, a big axe, a hammer, and a pole with no shield by it */
  get twice(){const k=this.hold3;return !this.shield&&!this.flame&&!this.off&&!this.L.mount&&(k==='heavy'?'heavy':/^(spear|pike|lance)$/.test(this.weapon)?'pole':null)}
  // (his left hand put on his weapon, far along it from his right (rig px); short of it, his right brings it to him: both keep it)
  both(far){
    const [R,L]=this.arms,{h,d,s,q}=this.tools,g=this.build.gear||1;
    q.copy(R.upper.quaternion).multiply(R.elbow.quaternion).multiply(R.hand.quaternion).multiply(this.grip.quaternion);
    // (short arms, or broad shoulders: his hands closer together on it)
    for(let k=1;k>.2;k-=.2){
      Motion3D.hand(R,h);d.set(0,far*g*k,0).applyQuaternion(q).add(h).add(R.upper.position).sub(L.upper.position);this.limb(L.upper,L.elbow,L.hand,d.x,d.y,d.z,1);
      if(Motion3D.hand(L,s).sub(d).lengthSq()<.06)break
    }
    if(s.lengthSq()>.01){this.limb(R.upper,R.elbow,R.hand,h.x+s.x,h.y+s.y,h.z+s.z,1);Motion3D.level(R)}Motion3D.level(L)
  }
  // (held in both hands as CARRY says: how, or on his way from it to how (u of it, 0 to 1); wave: his step's swing)
  carry(a,b=a,u=0,wave=0){
    const C=CARRY[this.twice],A=C[a],Z=C[b],p=i=>A[i]+(Z[i]-A[i])*u;
    this.reach(this.arms[0],p(0)+p(7)*wave,p(1),p(2));this.grip.rotation.set(p(3),p(4),p(5));this.both(p(6))
  }
  /* at ease with a great weapon: its point (or its head) on the ground before him, both hands on its hilt: it stands still while he
     sways. Too long to stand upright under his hands, its point is further from him; too short to reach (a hammer), he has it by the end
     of its haft */
  prop(){
    const {m,h,d,q,e}=this.tools,[R]=this.arms,n=Motion3D.tip(this),arm=R.elbow.position.length()+R.hand.position.length(),z=arm*STAND.prop[1];
    this.trunk(m);q.setFromRotationMatrix(m);const sh=h.copy(R.upper.position).applyMatrix4(m).y,y=Math.max(sh-arm*.64,Math.min(n,sh-arm*.3)),slip=Math.max(0,y-n);
    h.set(-STAND.prop[0],y,z).applyMatrix4(m.invert()).sub(R.upper.position);this.limb(R.upper,R.elbow,R.hand,h.x,h.y,h.z,1);Motion3D.level(R);
    e.setFromAxisAngle(d.set(1,0,0),Math.PI-Math.acos(Math.min(1,y/n)));this.grip.quaternion.copy(q.invert()).multiply(e);
    if(slip)this.grip.position.set(0,slip,0).applyQuaternion(this.grip.quaternion);this.both(CARRY.heavy.guard[6])
  }
  // (his legs about a mount's back, his hips where he stands: gfx/beast3d.js puts him there)
  straddle(){
    this.hip.rotation.set(0,0,0);this.hip.position.set(0,0,0);
    for(const {s,thigh,shin,foot} of this.legs){thigh.rotation.set(-.95,0,s*.7);thigh.position.z=0;shin.rotation.set(1.05,0,-s*.5);foot.rotation.set(-.2,0,0)}
  }
  // (how he holds what he holds: 'none', 'bow', 'xbow', 'low' (a whip, a sling, a net), 'pole' or weapons.js holdKind)
  get hold3(){const w=this.weapon;return !w?'none':/bow$/.test(w)?w==='xbow'?'xbow':'bow':/^(staff|crook|rod|hoe|pick)$/.test(w)?'pole':/^(whip|net|sling|lute)$/.test(w)?'low':holdKind(w)}
  /* at his rest or his work on the map, round and round (unit3d.js figure; the owner, 2026-12-24: "I still see some animations like
     sit, etc that still have ani 3d model or animation"; "I see some scavenger or people that still in 2d sprite when playing in
     3d"). rests: seated on the ground, his knees up and his arms on them ('cross', his legs crossed; 'warm', his hands out to the
     fire): his breath, his weight from side to side, a look about him. His feet stay where they are put (limb) */
  rests(how,turn){
    const [R,L]=this.arms,B=this.body.rotation,H=this.hip,ankle=this.legs[0].foot.userData.y,leg=H.userData.y-ankle,cross=how==='cross',warm=how==='warm',hy=ankle+leg*(cross?.1:.07),
      over=a=>Math.tanh(1.8*Math.sin(a))/Math.tanh(1.8),w=over(turn),look=over(turn+1.1),breath=Math.sin(turn*3);
    H.position.set(0,hy,0);H.rotation.set(0,0,0);
    for(const {s,thigh,shin,foot} of this.legs){
      const o=thigh.position.x;thigh.position.z=0;
      // (crossed: his knees out to his sides, his feet under them before him)
      if(cross){this.limbOut(thigh,shin,foot,-s*leg*.08-o,ankle-hy+leg*.03,leg*(.3+s*.05),s,-.12,.3);foot.rotation.set(.4,0,0)}
      else{this.limb(thigh,shin,foot,s*leg*.05,ankle-hy,leg*(.6+s*.04),-1);foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert()}
    }
    B.set((cross?.16:.3)+.025*breath,.07*look,.05*w);this.body.position.y+=.05*breath;
    this.head.rotation.set(-.14+.03*breath,.42*look,0);this.hem.rotation.x=.3;
    for(const a of this.arms){
      if(a===R?this.weapon:this.shield||this.flame)continue;
      if(warm)this.reach(a,1.12+.05*Math.sin(turn*4+a.s),-.06,.28);else if(cross)this.reach(a,.42+.02*breath,.3,.7);else this.reach(a,.82+.02*breath,.1,.5)
    }
  }
  /* crouches: kneeling at his work, one knee down, his hands busy on the ground before him ('pray': still, his hands together and
     his head bowed; 'search': rummaging, bent low over it, a look over his shoulder now and then) */
  crouches(how,turn){
    const [R,L]=this.arms,[r,l]=this.legs,B=this.body.rotation,pray=how==='pray',search=how==='search',beat=Math.sin(turn*(pray?1:search?4:2)),breath=Math.sin(turn*2),look=search?Math.max(0,Math.sin(turn))**8:0;
    this.hip.position.y-=3.2;r.thigh.rotation.x=.25;r.shin.rotation.x=1.45;r.foot.rotation.x=.6;l.thigh.rotation.x=-1.45;l.shin.rotation.x=1.5;l.foot.rotation.x=0;
    const free=!this.weapon,left=!this.shield&&!this.flame;
    if(pray){B.x+=.2+.02*breath;this.head.rotation.x=.42+.04*breath;if(free)this.reach(R,.95,-.45,1.55);if(left)this.reach(L,.95,-.45,1.55);return}
    B.x+=(search?.62:.42)+.08*beat-.3*look;B.y=.08*beat;this.head.rotation.set(.3-.4*look,.9*look,0);
    const far=search?1:.78,by=search?.35:.28;
    if(free)this.reach(R,far+by*beat,.06,.4-.15*beat);if(left)this.reach(L,far-by*beat,.06,.4+.15*beat)
  }
  /* plays: on his feet at the music, swaying to it: his lute across him, his left hand on its neck and his right at its strings;
     with none, clapping to the tune */
  plays(turn){
    const [R,L]=this.arms,beat=Math.sin(turn*4),clap=Math.max(0,beat);
    this.ease(turn/(2*Math.PI));this.hip.position.y-=.1*Math.abs(beat);this.head.rotation.x+=.07*beat;
    if(this.weapon==='lute'){this.reach(R,.5,-.22,1.3+.1*beat);this.grip.rotation.set(-.35,0,-1.15);this.reach(L,1.02,-.06,1.25)}
    else if(!this.weapon&&!this.shield&&!this.flame){this.reach(R,.95,-.18-.24*clap,1.3);this.reach(L,.95,-.18-.24*clap,1.3)}
  }
  /* tends: on his feet at a horse's side, a hand on it, the other brushing it down, long strokes with a rest between (world/quarters.js) */
  tends(turn){
    const [R,L]=this.arms,s=Math.sin(turn*3),rub=Math.min(1,Math.max(0,1.5+2*Math.sin(turn)));
    this.ease(turn/(2*Math.PI));this.body.rotation.x+=.12+.05*s*rub;this.head.rotation.x+=.1;
    this.reach(L,1.25,.12,.5);this.reach(R,1.12+.34*s*rub,-.05+.1*s*rub,.62-.2*s*rub)
  }
  /* lies: on his back on the ground, alive: his breath, his head from side to side, a knee drawn up, a hand on his hurt; 'borne':
     carried stiff and straight, at his bearers' shoulders */
  lies(how,turn){
    const [R,L]=this.arms,[r,l]=this.legs,H=this.hip,B=this.body.rotation,borne=how==='borne',breath=Math.sin(turn*2),w=borne?0:Math.sin(turn);
    H.rotation.set(-Math.PI/2,0,0);H.position.set(0,borne?R.upper.userData.y-1:1.25*this.build.body[2],8-H.userData.y);
    B.set(borne?0:-.05+.03*breath,0,0);this.head.rotation.set(borne?0:-.08,.4*w,0);
    for(const q of this.legs){q.thigh.position.z=0;q.thigh.rotation.set(0,0,q.s*.05);q.shin.rotation.x=0;q.foot.rotation.set(-.3,0,0)}
    if(borne){this.reach(R,0,.04,.1);this.reach(L,0,.04,.1);return}
    l.thigh.rotation.x=-.55-.08*w;l.shin.rotation.x=1+.12*w;r.shin.rotation.x=.12;
    this.reach(R,.5+.03*breath,-.35,1.5);this.reach(L,.12,.4,.3);this.grip.rotation.set(1.6,0,.6)
  }
  /* a soldier's stance (unit3d.js bakes them): clip, what he does (RIG_CLIPS), t how far through it (0 to 1; round and round for a
     step). His weapon held by its kind (holdKind), leaning as his sprite holds it (RIG3D.rest) */
  act(clip,t){
    const [R,L]=this.arms,k=this.hold3;
    const turn=2*Math.PI*t,p={phase:0,time:0,move:0,run:0,attack:0,style:'',block:0,hit:0,draw:0},[what,how]=clip.split(':');
    const pole=k==='pole'||k==='lance',two=k==='heavy'||pole&&!this.shield&&!this.flame,twice=this.twice,E=(a,b,v=t)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
    // (on his way: 'walk:1', a share of a step, setting off or pulling up, GAIT.ease)
    if(/^(walk|run|climb|down|march)$/.test(what)){p.phase=turn;p.move=how&&(what==='walk'||what==='run')?+how/GAIT.ease.n:1;p.run=what==='run'?1:0}
    else if(what==='idle'||what==='guard')p.time=turn*(what==='idle'?2:1)/2.7;
    else if(what==='aim')p.draw=t;
    else if(what==='loose')p.draw=1-t;
    this.pose(p);
    const wave=Math.sin(p.phase)*p.move,g=this.grip.rotation,B=this.body.rotation,rest=RIG3D.rest[this.weapon==='club'?'club':k]??.36,arm=(up,out,bend,pitch,yaw=0,roll=0)=>{this.reach(R,up,out,bend);g.set(pitch,yaw,roll)};
    // (at rest, and on his way)
    // (a free arm on his way: back as its own leg comes forward, bent more as it comes forward itself)
    const Gw=GAIT.walk,Gr=GAIT.run,sw=Gw.arm+(Gr.arm-Gw.arm)*p.run,eb=Gw.elbow+(Gr.elbow-Gw.elbow)*p.run,pm=Gw.pump+(Gr.pump-Gw.pump)*p.run;
    const free=a=>this.reach(a,.05-sw*a.s*wave,.08,p.move?eb+pm*Math.max(0,-a.s*wave):.25);
    const hold=()=>{
      const w=(.1+.12*p.run)*wave;
      if(k==='none')free(R);
      else if(k==='bow')arm(.55+w,.12,.75,.3,.25);
      else if(k==='xbow')arm(.45+w,.02,1.15,.12);
      else if(k==='low')arm(.2+w,.12,.5,.05);
      else if(pole)arm(what==='run'?.35:.42+w,.55,what==='run'?1.15:.95,what==='run'?1.35:rest,0,what==='run'?0:.2);
      else if(k==='heavy')arm(.3+w,.1,1.05,rest,0,.3);
      else arm(.22+w,.14,k==='hafted'?.95:.6,what==='run'&&k==='blade'?.6:rest,0,k==='blade'?0:.34);
      if(k==='heavy'||k==='xbow')this.reach(L,.45+w,-.38,1.15);
      else if(!this.shield&&!this.flame)free(L);
      if(this.flame)this.reach(L,.5,.3,.9);
      if(this.off)this.hold.rotation.set(rest,0,-.34)
    };
    if(this.guard)this.guard.rotation.set(0,.4,0);
    hold();
    // (his guard: his knees bent, his weapon ready before him)
    const guard=()=>{
      B.x+=.12;for(const l of this.legs){l.thigh.rotation.x+=l.s*.28-.1;l.shin.rotation.x+=.24;l.foot.rotation.x-=l.s*.28+.14}this.hip.position.y-=.25;
      if(twice)this.carry('guard');
      else if(pole){arm(.35,.1,1.05,1.5);if(two)this.reach(L,.8,-.3,.55)}
      else if(k==='heavy'){arm(.7,-.15,.95,.55);this.reach(L,.75,-.42,1)}
      else if(k==='none'){this.reach(R,.75,-.1,1.5);this.reach(L,.95,-.1,1.3)}
      else if(k==='blade'||k==='hafted')arm(.6,.1,.95,.85);
      if(this.shield)this.reach(L,.7,-.05,.95)
    };
    // (standing: at ease; a pole stood on the ground by him, his hand on it: a pick is too short to)
    if(what==='idle'){this.ease(t);if(pole&&this.weapon!=='pick'&&!this.L.mount){this.reach(R,.3,.3,1.15);this.plant(t)}else if(twice==='heavy')this.prop()}
    // (on his way with a two-handed weapon: in both hands)
    if(twice&&/^(walk|run|march|down)$/.test(what))this.carry(what==='run'||what==='march'&&pole?what:'walk',undefined,0,wave);
    else if(what==='march'&&pole){arm(.35,.05,1.75,-.62);if(!this.shield&&!this.flame)free(L)}
    else if(what==='guard'){guard();const w=Math.sin(turn);this.hip.position.y+=.07*w;B.x+=.02*w;g.x+=.05*w}
    // (a blow: from his guard and back to it, gfx/blows3d.js)
    else if(what==='atk'){guard();Blow3D.act(this,how,t)
    }else if(what==='aim'||what==='loose'){
      const d=what==='aim'?t:0,snap=what==='loose'?1-E(0,.5):0;
      if(k==='xbow'){arm(1.05+.06*snap,-.12,.62,1.57-1.57);g.x=-.1*snap;this.reach(L,1.15,-.42,.5);this.head.rotation.x=.12}
      else if(k==='bow'){B.y=.9;this.head.rotation.y=-.8;arm(1.5,.9,.05,0,-.9);this.reach(L,1.45,-.75+.4*d,.3+1.75*d)}
      else if(k==='low'){B.y=.4;arm(2.6-1.4*(what==='loose'?t:0),.3,.5,.2)}
      else Motion3D.play(this,(MOTION3D.shots[this.weapon]||MOTION3D.shots.throw)[what],t)// (a spell cast, a javelin thrown: motion3d.js)
    }else if(what==='load'){
      const u=Math.sin(Math.PI*t);
      if(k==='xbow'){B.x=.35*u;arm(.35,-.05,.9,.7*u+.12);this.reach(L,.5+.5*u,-.35,.9-.5*u)}
      else if(k==='bow'){arm(.8,.05,.6,.2,.4);this.reach(L,1.2+1.5*u,.25,1.1+.9*u)}
      else arm(.5+1.6*u,.3,1.2,1.3)
    }else if(what==='block'){
      const low=how==='low';B.x+=.06;
      if(this.shield)this.reach(L,low?.55:1.25,-.35,low?.75:.95);
      if(k!=='none'&&!/bow$/.test(k))arm(low?.55:1.25,-.35,low?.6:1,low?2:.5,0,low?.3:1.15);else if(k==='none'){this.reach(R,1.3,-.3,1.7);this.reach(L,1.3,-.3,1.7)}
      if(twice)this.both(-Math.abs(CARRY[twice].guard[6]))
    // (struck, thrown back on his feet, or dodging: from his guard and back to it, by the way it goes, motion3d.js MOTION3D.hit, reel, dodge)
    }else if(what==='hit'||what==='reel'||what==='dodge'){guard();const M=MOTION3D[what];Motion3D.play(this,M[how]||M.front||M.back,t)}
    else if(what==='stun'){const w=Math.sin(turn);B.x=.32;B.z=.12*w;this.head.rotation.set(.3,.2*w,.15*w);this.reach(L,.5,.2,1.6);if(k!=='none')arm(.1,.2,.2,2.4)}
    else if(what==='climb'){B.x+=.34;this.head.rotation.x-=.25;this.reach(L,.7+.4*wave,.1,.7);for(const l of this.legs){const u=Math.max(0,l.s*Math.cos(turn));l.thigh.rotation.x-=.35*u+.1;l.shin.rotation.x+=.45*u;l.foot.rotation.x-=.1*u}}
    else if(what==='down'){B.x-=.2;this.head.rotation.x+=.2;for(const l of this.legs){l.thigh.rotation.x-=.16;l.shin.rotation.x+=.22;l.foot.rotation.x-=.06}this.hip.position.y-=.12}
    else if(what==='cliff'){
      // (up a cliff: face to the rock, hand over hand)
      B.x=.1;this.head.rotation.x=-.45;const w=Math.sin(turn);
      this.reach(R,2.5+.45*w,.15,.5-.35*w);this.reach(L,2.5-.45*w,.15,.5+.35*w);g.set(-2.6,0,0);
      for(const l of this.legs){const u=.6+.5*l.s*w;l.thigh.rotation.set(-u-.2,0,0);l.shin.rotation.x=u+.5;l.foot.rotation.x=-.2;l.foot.rotation.y=0}
    }else if(what==='ride')this.straddle();
    else if(what==='seat'){
      // (in the saddle: his weapon as he bears it on the march, his other hand at the reins)
      B.x+=.06;if(pole)arm(.55,.5,1.45,-.12);if(!this.shield&&!this.flame)this.reach(L,.78+.05*Math.sin(turn*2),-.12,.62);
      if(k==='none')this.reach(R,.78+.05*Math.sin(turn*2),-.12,.62)
    }else if(what==='kneel'||what==='sit'){
      const u=E(0,1),[r,l]=this.legs,sit=what==='sit';this.hip.position.y+=(sit?1.3-this.hip.userData.y:-3.2)*u;
      if(sit)for(const q of this.legs){q.thigh.rotation.x=-1.5*u;q.shin.rotation.x=.25*u;q.foot.rotation.x=0}
      else{r.thigh.rotation.x=.25*u;r.shin.rotation.x=1.45*u;r.foot.rotation.x=.6*u;l.thigh.rotation.x=-1.45*u;l.shin.rotation.x=1.5*u;l.foot.rotation.x=0}
      B.x+=.18*u;this.head.rotation.x=.25*u
    }else if(what==='rest')this.rests(how,turn);
    else if(what==='crouch')this.crouches(how,turn);
    else if(what==='play')this.plays(turn);
    else if(what==='tend')this.tends(turn);
    else if(what==='lie')this.lies(how,turn);
    else if(what==='fall'){
      /* (struck down: on his back, on his face, or round and onto his side; from his feet to the ground over the first of it, his
         arms flung out and his knees giving) */
      const u=E(0,.8),v=u*u,way=how==='face'?1:-1,H=this.hip,low=1.25*this.build.body[2];
      H.rotation.set(how==='side'?-.25*v:way*Math.PI/2*v,how==='side'?1.2*v:0,how==='side'?Math.PI/2*v:0);
      H.position.y+=(low-H.position.y)*v;H.position.z=how==='side'?0:way*2.4*v;
      B.x=(how==='face'?.12:-.1)*u;B.y=.2*u;this.head.rotation.set(way*-.1*u,.5*u,.1*u);
      for(const l of this.legs){const b=Math.sin(Math.PI*u)*.9+(l.s>0?.35:.08)*v;l.thigh.rotation.set(-b*.8*(way<0?1:-.2),0,l.s*.14*v);l.shin.rotation.x=b*(way<0?1.1:.4);l.foot.rotation.x=way<0?-.2*v:.9*v}
      this.reach(R,.6*u+(way>0?1.3*v:0),.55*v,.5);this.reach(L,.5*u,.75*v,.4);R.hand.rotation.set(0,0,0);L.hand.rotation.set(0,0,0);g.set(1.2*v+.4,0,.6*v)
    }
  }
}
/* a man at ease (Rig3D ease): t: s to one round of it, from one leg to the other and back; dwell: how long he stays on each (1, always
   on his way over; 3, he shifts at once); in his leg's lengths, sway: his hips over the leg he stands on, sit: his knees' give,
   apart and fore: his feet apart, one before the other; in rad, hip: his hips' tilt, toes: his feet turned out, slouch: his back,
   look: how far he looks about, after: that much behind his weight; pole: where its foot stands from his hand, out and
   ahead, px; prop: a great weapon's hilt before him, to his right (px) and ahead (his arm's lengths) */
const STAND={t:7,dwell:1.8,sway:.075,sit:.022,apart:.05,fore:.07,hip:.055,toes:.3,slouch:.03,look:.42,after:1.1,pole:[.15,.35],prop:[.35,.62]};
/* a two-handed weapon in both hands (Rig3D carry), on his guard, walking, running and on the march: his right arm raised, out from
   his side and bent, the weapon tilted, turned and leaned in it (rad), his left hand along it from his right (rig px), its swing in step */
const CARRY={
  heavy:{guard:[.7,-.15,.95,.55,0,0,-1.15,0],walk:[.5,-.12,1.72,-.72,-.1,.12,-1.15,.05],run:[.12,.02,1.12,.62,.5,0,-1.15,.1]},
  pole:{guard:[.35,.1,1.05,1.5,0,0,3.4,0],walk:[.3,.12,1.1,.62,.75,0,3.2,.06],run:[.2,.16,1.1,1.32,.12,0,3.4,.1],march:[.42,-.05,1.75,-.62,0,.05,-3,.04]}
};
/* his stances: each how many pictures it is baked in and whether it goes round (a step, a breath). atk: a blow's, by its style; aim,
   loose and load: a shooter's; hit, reel and dodge: struck, thrown back on his feet, out of a blow's way, by the way it goes; fall: struck down, by
   the way he goes; rest, crouch, play, tend and lie: the map's people at their rest and their work (Rig3D rests, crouches, plays,
   tends, lies) */
const RIG_CLIPS={idle:[32,1],guard:[8,1],walk:[16,1],run:[16,1],march:[16,1],climb:[16,1],down:[16,1],cliff:[8,1],atk:[16,0],aim:[6,0],loose:[4,0],load:[8,0],block:[1,0],hit:[12,0],reel:[8,0],dodge:[8,0],stun:[6,1],kneel:[5,0],sit:[5,0],ride:[1,0],seat:[8,1],fall:[10,0],rest:[32,1],crouch:[16,1],play:[16,1],tend:[24,1],lie:[12,1]};
