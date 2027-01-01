'use strict';
/* ---------- the named weapons' own effects (the owner, 2027-01-01: "Make sure unique weapons have their own unique effects"): a weapon
   with a name of its own (a beast's trophy, a boss's) swings, lands and is carried as no other is. In the hands of whoever holds it: your
   hero, a companion, a lord (their gear), a boss (data/bosses.js arm). Drawn only, over the field in the round (sparks.js overField), by
   the battle's own clock (VFX_T: still while it is paused), its chances a hash, so no fight goes otherwise and no fingerprint moves.
     by[id]: life [a swing's, a blow's] s; bits: what flies off where it lands, [what (bits), how many]; held: the weapon in his hand
     in a fight (the 3D view: its hand and point told by the model, unit3d.js UNIT_SPOT): sheen 'r,g,b' at a, breathing; glint, a star
     running up it every so many s; shed [what, every s]
     bits: as SPARKS.wood (chips, two colours each, or glow: a dot of light; star: a glint; grav < 0: it rises); most at once
   Light (Settings, Battle effects), reduced motion: the swing and the blow, nothing flying, shed or running */
const UNIQUE_FX={on:true,most:28,
  bits:{
    ember:{glow:true,life:[.45,1],speed:[6,34],up:[18,52],grav:-14,r:.5,col:['255,206,110','255,140,50','224,74,26']},
    gilt:{glow:true,star:true,life:[.35,.75],speed:[24,80],up:[30,95],grav:210,r:1.5,col:['255,214,96','255,240,180','236,170,50']},
    sand:{life:[.3,.7],speed:[14,66],up:[14,70],grav:190,r:.5,col:[['#cfa866','#f0d79c'],['#b48a4e','#dcba7e'],['#e2c690','#fff0c8']]},
    fur:{life:[.4,.8],speed:[14,46],up:[20,60],grav:90,r:.6,col:[['#d9772a','#f6b565'],['#3a2418','#6a4630'],['#f0e2c4','#ffffff']]},
    bone:{life:[.45,.85],speed:[30,84],up:[40,110],grav:230,r:1,col:[['#cdbb94','#f3e8cb'],['#a89268','#dccba2'],['#e6dabb','#fffaea']]},
    clod:{life:[.45,.9],speed:[20,70],up:[40,105],grav:250,r:1.1,col:[['#5a4430','#82684a'],['#6e563c','#98805c'],['#493626','#6f583e']]},
    rime:{life:[.3,.6],speed:[16,52],up:[16,60],grav:120,r:.55,col:[['#a8d4ee','#eefaff'],['#cfe9f8','#ffffff'],['#8fbedd','#dff3ff']]}},
  by:{
    dragonfang:{life:[.34,.42],bits:[['ember',9]],held:{sheen:'255,104,30',a:.3,shed:['ember',.11]}},
    kingsblade:{life:[.3,.34],bits:[['gilt',7]],held:{sheen:'255,206,90',a:.16,glint:['#ffe28a',2.2]}},
    wyrmspear:{life:[.32,.4],bits:[['sand',13]],held:{glint:['#ffe9b0',3.1],shed:['sand',.22]}},
    clawblade:{life:[.28,.34],bits:[['fur',6]],held:{sheen:'255,150,50',a:.14,glint:['#ffc070',2.7]}},
    trollclub:{life:[.36,.5],bits:[['bone',5],['clod',7]],held:{shed:['bone',1.3]}},
    fangdagger:{life:[.24,.3],bits:[['rime',6]],held:{sheen:'170,214,246',a:.24,glint:['#eaf7ff',2.5]}}}};
// (the named weapon he strikes with, by its item's id; none)
const uniqueArm=u=>{if(!UNIQUE_FX.on||!u)return null;const g=casterGear(u),by=UNIQUE_FX.by;return g?by[g.weapon]?g.weapon:by[g.offhand]&&ITEMS[g.offhand]?.slot==='weapon'?g.offhand:null:u.boss&&by[u.boss.R.arm]?u.boss.R.arm:null};

/* one swing (or blow) of one: who (u: a swing's striker, whom it goes with; the one struck), where (x, y, h up him), a its way, r its reach,
   shape, arc, dir its blow's (combat.js COMBOS); its picture by its weapon's own brush (UNIQUE_LOOK) */
class UniqueFx{
  static list=[];static own=new WeakSet();static held=new Map();static b=null;static t=0;static n=0;
  static few(){return fxLite()||reducedMotion()}
  static add(p){const L=this.list;if(this.b!==B)this.begin();if(L.length>=UNIQUE_FX.most)L.shift();p.age=0;p.K=worldEffectScale();p.seed=++this.n;L.push(p)}
  static begin(){this.b=B;this.list.length=0;this.held.clear();this.t=VFX_T}
  // (he swings: c the blow, its plain arc (the last of B.slashes) left undrawn, this in its place)
  static swing(u,c,a,r){const id=uniqueArm(u);if(!id)return false;const s=B.slashes[B.slashes.length-1];if(s)this.own.add(s);
    for(const o of c.shape==='twin'?[-.28,.28]:[0])this.add({id,k:0,u,a:a+o,r,shape:c.shape==='twin'?'thrust':c.shape||'arc',arc:c.arc||.9,dir:c.dir||1,life:UNIQUE_FX.by[id].life[0]});return true}
  // (it lands on e)
  static hit(u,e,big){const id=uniqueArm(u);if(!id)return;const C=UNIQUE_FX.by[id],a=Math.atan2(e.y-u.y,e.x-u.x),h=e.y-bodyY(e,FX_BODY.chest);
    this.add({id,k:1,u:e,h,a,big:big?1.3:1,life:C.life[1]});if(!this.few())for(const [b,n] of C.bits)Sparks.fling(e.x,e.y,b==='clod'?0:h,n,UNIQUE_FX.bits[b],b==='ember'||b==='clod'?null:a)}
  // (his model in a fight, the weapon in his hand: where it is on the field; at(0), at(1): his hand and its point in the scene, f his foot's height)
  static holds(u,f,at){const id=uniqueArm(u);if(!id||!u.boss&&casterGear(u).weapon!==id)return;const w=B.world,s=w?w.scale:1,o=this.held.get(u)||{};this.held.set(u,o);
    for(const [k,i] of [['a',0],['b',1]]){const P=at(i),q=o[k]||(o[k]=[]);q[0]=w?(P.x-w.x0)*s:P.x;q[1]=w?(P.z-w.y0)*s:P.z;q[2]=(P.y-f)*s}
    o.id=id;o.at=performance.now()}
  static step(){if(this.b!==B)this.begin();const dt=Math.min(.1,VFX_T-this.t),was=this.t;this.t=VFX_T;let w=0;for(const p of this.list){p.age+=dt;p.x=p.u.x;p.y=p.u.y;if(!p.k)p.h=p.y-bodyY(p.u,FX_BODY.swing);if(p.age<p.life)this.list[w++]=p}this.list.length=w;
    const now=performance.now(),few=this.few();for(const [u,o] of this.held){if(now-o.at>250||u.hp<=0){this.held.delete(u);continue}
      const S=UNIQUE_FX.by[o.id].held.shed;if(!S||few||dt<=0||Math.floor(VFX_T/S[1])===Math.floor(was/S[1]))continue;const q=.3+.7*PX.hash(++this.n,3,71),m=i=>o.a[i]+(o.b[i]-o.a[i])*q;Sparks.fling(m(0),m(1),m(2),1,UNIQUE_FX.bits[S[0]],null,.3)}}
  /* where the edge of swing p is t (0 to 1) of its way, [x, y, h]: an arc round him, coming down a little; a thrust out from him; an
     overhead blow over his shoulder and down before him. side: so far off that line, across; dh: so far over it */
  static edge(p,t,side=0,dh=0){const c=Math.cos(p.a),s=Math.sin(p.a),K=p.K;
    if(p.shape==='thrust'){const e=p.r*(.2+.8*t);return[p.x+c*e-s*side,p.y+s*e+c*side,p.h+dh]}
    if(p.shape==='slam'){const b=2-2.35*t,e=Math.cos(b)*(p.r+side);return[p.x+c*e-s*dh,p.y+s*e+c*dh,Math.max(0,p.h+Math.sin(b)*(p.r+side)*.75)]}
    const span=p.shape==='spin'?6.283:2*p.arc,b=p.a+p.dir*span*(t-.5),r=p.r+side;return[p.x+Math.cos(b)*r,p.y+Math.sin(b)*r,p.h+dh+(.5-t)*5*K]}
  /* (a ribbon along it, swept s of its way: w a man's px wide, in layers (fxFade), side and dh as edge's, a number or by its way) */
  static ribbon(p,at,k,s,w,layers,side=0,dh=0){if(s<.03)return;const K=p.K,F=v=>typeof v==='function'?v:()=>v,S=F(side),H=F(dh),from=Math.max(0,s-.7),mid=at(p.x,p.y,p.h),line=p.shape==='thrust';
    fxSweep(t=>{const u=from+(s-from)*t,q=at(...this.edge(p,u,S(u)*K,H(u)*K));let x=mid[0]-q[0],y=mid[1]-q[1];const l=Math.hypot(x,y)||1;x/=l;y/=l;return line?[q[0],q[1],-y,x]:[q[0],q[1],x,y]},fxBlade(w*K*k),layers,p.shape==='spin'?28:14,line?.5:0)}
  // (on the ground under the men; then over them: the weapon in his hand, the swings, the blows)
  static ground(){if(!UNIQUE_FX.on||!B)return;this.step();if(this.list.some(p=>UNIQUE_LOOK[p.id].ground&&p.k))overField((at,k)=>{for(const p of this.list)if(p.k&&UNIQUE_LOOK[p.id].ground)UNIQUE_LOOK[p.id].ground(p,at,k,p.age/p.life)})}
  static air(){if(UNIQUE_FX.on&&B&&(this.list.length||this.held.size))overField((at,k)=>{for(const o of this.held.values())this.carry(o,at,k);
    for(const p of this.list){const q=p.age/p.life,L=UNIQUE_LOOK[p.id];ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(p.k)L.hit(p,at(p.x,p.y,p.h),p.K*k*p.big,q,1-q);else L.swing(p,at,k,Math.min(1,q/.5),q<.5?1:2-2*q,q)}})}
  static carry(o,at,k){const C=UNIQUE_FX.by[o.id].held,A=at(...o.a),Z=at(...o.b),K=worldEffectScale()*k,t=VFX_T;ctx.globalCompositeOperation='lighter';
    if(C.sheen){ctx.fillStyle='rgb('+C.sheen+')';const a=C.a*(.75+.25*Math.sin(t*3.1));ctx.globalAlpha=a*.5;fxSpindle(...A,...Z,3.4*K,.6);ctx.globalAlpha=a;fxSpindle(...A,...Z,1.5*K,.6)}
    if(C.glint&&!this.few()){const q=(t/C.glint[1])%1*C.glint[1]/.45;if(q<1){const e=.25+.75*q;ctx.globalAlpha=Math.sin(q*Math.PI)*.8;ctx.fillStyle=C.glint[0];fxGlint(A[0]+(Z[0]-A[0])*e,A[1]+(Z[1]-A[1])*e,2.2*K,q)}}
    ctx.globalAlpha=1}
}
/* each one's brush. swing(p, at, k, s, f, q): s how far it has swept, f its strength; hit(p, c, K, q, a): c the spot on him on the canvas,
   K a man's px there, q how far through, a = 1 - q; ground: the same spot's mark on the ground */
const UNIQUE_LOOK={
  // red-gold steel out of dragonfire: a burning ribbon, tongues of flame standing off it; a burst of fire
  dragonfang:{
    tongue(x,y,h,w,K,f){ctx.fillStyle='rgba(226,70,18,'+(f*.5).toFixed(3)+')';fxSpindle(x,y+h*.12,x+w,y-h,h*.42,.3);ctx.fillStyle='rgba(255,186,80,'+(f*.6).toFixed(3)+')';fxSpindle(x,y,x+w*.6,y-h*.62,h*.22,.3)},
    swing(p,at,k,s,f){ctx.globalCompositeOperation='lighter';UniqueFx.ribbon(p,at,k,s,7,fxFade('150,28,10','255,128,40',f*.85));UniqueFx.ribbon(p,at,k,s,2.6,fxFade('255,110,36','255,226,150',f*.9));
      const K=p.K*k,T=Math.floor(VFX_T*16);for(let i=0;i<7;i++){const t=s*(.35+.65*(i+.5)/7),[x,y]=at(...UniqueFx.edge(p,t)),h=(2.5+4.5*PX.hash(i,T,p.seed))*K*(.4+.6*t);this.tongue(x,y,h,(PX.hash(i,T,7)-.5)*2*K,K,f)}},
    hit(p,c,K,q,a){ctx.globalCompositeOperation='lighter';fxGlow(c[0],c[1],9*K,a*.3,'rgb(255,120,40)');const g=Math.min(1,q*5),T=Math.floor(VFX_T*18);
      for(let i=0;i<6;i++){const e=i-2.5,h=(5+5.5*PX.hash(i,T,p.seed)-Math.abs(e)*1.1)*K*g;this.tongue(c[0]+e*1.7*K,c[1]+(3-3*q)*K,h,e*.5*K,K,Math.min(1,a*1.5))}}},
  // the Bandit King's gold: a gold cut and its echo behind it, a star at its head; two gold cuts crossed
  kingsblade:{
    swing(p,at,k,s,f,q){ctx.globalCompositeOperation='lighter';UniqueFx.ribbon(p,at,k,Math.max(0,Math.min(1,(q-.14)/.5)),2,fxFade('150,92,20','240,180,70',f*.8),-4.5,1.5);
      UniqueFx.ribbon(p,at,k,s,3.4,fxFade('196,120,26','255,208,90',f));UniqueFx.ribbon(p,at,k,s,1.1,[[.4,'rgba(255,248,216,'+(f*.8).toFixed(3)+')']]);
      if(f>.3){const [x,y]=at(...UniqueFx.edge(p,s));ctx.globalAlpha=f*.9;ctx.fillStyle='#fff0b8';fxGlint(x,y,3.2*p.K*k,q*2)}},
    hit(p,c,K,q,a){ctx.globalCompositeOperation='lighter';for(const [d,t0] of [[.62,0],[-.62,.22]]){const g=Math.min(1,Math.max(0,(q-t0)/.2));if(!g)continue;const l=7.6*K,x=Math.cos(d)*l,y=Math.sin(d)*l,X=c[0]-x+2*x*g,Y=c[1]-y+2*y*g,f=Math.min(1,a*1.6);
        ctx.fillStyle='rgba(255,186,60,'+(f*.8).toFixed(3)+')';fxSpindle(c[0]-x,c[1]-y,X,Y,2.3*K,.5);ctx.fillStyle='rgba(255,250,224,'+(f*.9).toFixed(3)+')';fxSpindle(c[0]-x*.8,c[1]-y*.8,X,Y,.8*K,.5)}
      ctx.globalAlpha=a*.9;ctx.fillStyle='#ffe9a0';fxGlint(...c,3.6*K*(.6+.4*Math.sin(q*Math.PI)),.785+q*.4)}},
  // the sand wyrm's tooth: sand coiling round its way, as the wyrm comes up; the wyrm's round maw closing on him
  wyrmspear:{
    swing(p,at,k,s,f,q){const K=p.K*k,N=22,from=Math.max(0,s-.8);ctx.globalCompositeOperation='lighter';UniqueFx.ribbon(p,at,k,s,3,fxFade('176,128,60','255,226,150',f*.9));ctx.globalCompositeOperation='source-over';
      for(const o of [0,3.1416]){let b=null;for(let i=0;i<=N;i++){const t=i/N,u=from+(s-from)*t,w=t*13-q*9+o,R=(1.2+2.4*Math.sin(Math.PI*Math.min(1,t*.9+.1)))*p.K,c=at(...UniqueFx.edge(p,u,Math.cos(w)*R,Math.sin(w)*R));
        if(b){ctx.fillStyle=(Math.sin(w)>0?'rgba(240,214,152,':'rgba(182,138,76,')+(f*(.35+.65*t)).toFixed(3)+')';fxBar(...b,...c,(.8+1.5*t)*K)}b=c}}},
    hit(p,c,K,q,a){const g=Math.min(1,q/.38),e=1-(1-g)*(1-g),R=(8.2-5.2*e)*K,f=Math.min(1,a*2);fxGlow(c[0],c[1],R*1.1,f*.35,'rgb(96,34,16)');
      for(let i=0;i<9;i++){const b=i*.698-e*.9+(PX.hash(i,p.seed,41)-.5)*.3;fxPuff(c[0]+Math.cos(b)*(R+4.6*K),c[1]+Math.sin(b)*(R+4.6*K)*.86,(1.9+1.3*PX.hash(i,p.seed,42))*K,i&1?'168,122,70':'206,170,112',f*.55)}
      ctx.globalAlpha=f;for(let i=0;i<10;i++){const b=i*.6283+.3-e*.5+(PX.hash(i,p.seed,43)-.5)*.16,x=Math.cos(b),y=Math.sin(b)*.86,l=(3.6+(i&1)*1.6)*K,r=R+4.2*K;ctx.fillStyle='#a07c48';fxFang(c[0]+x*r,c[1]+y*r,c[0]+x*(r-l),c[1]+y*(r-l),2.3*K,.14,'#fff0cc')}}},
  // the tiger's claws: three ribbons side by side; three rakes across him
  clawblade:{
    swing(p,at,k,s,f){for(let i=0;i<3;i++){const o=(1-i)*3.3-(p.shape==='thrust'?0:3),d=(1-i)*1.2,z=Math.max(0,s-.07*i);ctx.globalCompositeOperation='source-over';UniqueFx.ribbon(p,at,k,z,2.5,fxFade('60,22,8','96,34,10',f*.6),o,d);
      ctx.globalCompositeOperation='lighter';UniqueFx.ribbon(p,at,k,z,1.5,fxFade('200,80,16','255,178,84',f),o,d)}},
    hit(p,c,K,q,a){const f=Math.min(1,a*1.7),m=Math.cos(p.a)<0?-1:1;for(let i=0;i<3;i++){const g=Math.min(1,Math.max(0,(q-.07*i)/.24));if(g<.05)continue;const o=(i-1)*3.3*K,l=(i===1?8:6.6)*K,
        at=t=>{const u=t*g*2-1;return[c[0]+m*(o-u*l*.55+u*u*1.4*K),c[1]+o*.35+u*l,.9*m,.44]},w=t=>2.1*K*Math.sin(Math.PI*Math.min(1,t*.94+.03));
        ctx.globalCompositeOperation='source-over';fxSweep(at,t=>w(t)*1.5,[[0,'rgba(64,14,6,'+(f*.75).toFixed(3)+')']],12,.5);ctx.globalCompositeOperation='lighter';fxSweep(at,t=>w(t)*.7,[[0,'rgba(255,140,44,'+(f*.9).toFixed(3)+')'],[.35,'rgba(255,214,150,'+(f*.5).toFixed(3)+')']],12,.5)}}},
  // the troll's bone: a broad slow sweep dragging dust; the ground itself struck: a ring, cracks, dust
  trollclub:{
    swing(p,at,k,s,f){UniqueFx.ribbon(p,at,k,s,9,fxFade('128,110,84','206,188,152',f*.6));UniqueFx.ribbon(p,at,k,s,2.4,fxFade('190,174,140','250,242,216',f*.85));
      const K=p.K*k;for(let i=0;i<4;i++){const t=s*(.3+.2*i),[x,y]=at(...UniqueFx.edge(p,t,-2*p.K));fxPuff(x,y-(1-f)*3*K,(1.6+i*.5+(1-f)*2)*K,'186,168,134',f*.28)}},
    ground(p,at,k,q){const K=p.K*p.big,a=1-q,y0=p.y+2*K;for(let i=0;i<6;i++){const b=i*1.047+PX.hash(i,p.seed,31)*.7,l=(6+5*PX.hash(i,p.seed,32))*K*Math.min(1,q*6),j=(PX.hash(i,p.seed,33)-.5)*.9;let c=at(p.x,y0,0);ctx.fillStyle='rgba(44,30,18,'+(Math.min(1,a*2)*.75).toFixed(3)+')';
        for(const [t,d] of [[.5,j],[1,-j*.4]]){const e=at(p.x+Math.cos(b+d)*l*t,y0+Math.sin(b+d)*l*t,0);fxBar(...c,...e,(t<1?1.3:.8)*K*k);c=e}}
      for(const [r,w] of [[15,1.5],[9,.8]]){const R=r*K*(.25+.75*Math.sqrt(q));ctx.strokeStyle='rgba(222,204,168,'+(a*a*.8).toFixed(3)+')';ctx.lineWidth=w*K*k*(.4+.6*a);ctx.beginPath();for(let i=0;i<=28;i++)ctx.lineTo(...at(p.x+Math.cos(i*.2244)*R,y0+Math.sin(i*.2244)*R,0));ctx.stroke()}},
    hit(p,c,K,q,a){for(let i=0;i<5;i++){const e=(i-2)*(2.4+5*q);fxPuff(c[0]+e*K,c[1]+(6-Math.abs(i-2)-3*q)*K,(2.2+4*q)*K,'196,180,146',a*.4)}ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-q*4);ctx.fillStyle='#fff4d8';fxGlint(...c,7*K,.4,.2)}},
  // the wolf's fang, cold from the frost: two thin cuts closing as jaws do; four fangs snapping shut
  fangdagger:{
    swing(p,at,k,s,f){ctx.globalCompositeOperation='lighter';for(const o of [1,-1]){const d=t=>o*4.2*(1-t*t);UniqueFx.ribbon(p,at,k,s,2.3,fxFade('70,120,170','190,228,250',f*.9),0,d);UniqueFx.ribbon(p,at,k,s,.8,[[.45,'rgba(255,255,255,'+(f*.85).toFixed(3)+')']],0,d)}},
    hit(p,c,K,q,a){const g=Math.min(1,q/.3),e=g*g,f=Math.min(1,a*1.8),gap=(7-6.2*e)*K;for(const o of [-1,1])for(const [x,l] of [[-3.6,6.6],[-1.2,2.6],[1.2,2.6],[3.6,6.6]]){const m=o<0?1:.72,X=c[0]+x*K*m,Y=c[1]+o*(gap+5.4*K);ctx.globalAlpha=f;ctx.fillStyle='#6a93b4';fxFang(X,Y,X-x*.1*K,Y-o*l*m*K,(l>4?2.7:2)*K,(x<0?1:-1)*o*.16,'#f6fcff')}
      if(q>.26){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle='#d6eeff';fxGlint(...c,5*K*a+1.5*K,q)}}}};
// (your hero's swings, as the battle tells them; a companion's, a lord's and a boss's: battle/charmind.js, attacks.js; every blow: vfx.js vfxHit)
battleOn((type,d)=>{if(type==='swing'&&d.u)UniqueFx.swing(d.u,d.c,d.a,d.r)});
