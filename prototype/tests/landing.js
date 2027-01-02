'use strict';
/* a blow lands when its weapon gets there (battle/landing.js; the owner, 2027-01-02: "Can you ensure the animation and damage sync
   together?"): every blow's drawn contact is where its weapon (or fist, or foot) is furthest out at the foe; in fights of every
   kind of fighter each wound falls as the striker's model is at that contact, and each guard is up by then; a hard attack comes
   down as it lands; one struck down or stunned first strikes nobody; a foe stepped out of reach is not struck; the pace is as it
   was; off, a blow lands as it begins */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const R0=Math.random;try{run(r)}catch(e){r.exc(e)}finally{Math.random=R0;LANDING.on=false}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const D=BLOW3D,v=new THREE.Vector3(),base=unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who,mk=o=>new Rig3D({...base,shield:null,offShield:null,...o},{bare:true,detail:1});
  // ---- the contact of every blow: how far before him his weapon reaches through it, and at it
  {const of={one:{weapon:'sword'},dagger:{weapon:'dagger'},dual:{weapon:'sword',offWeapon:'dagger'},axe:{weapon:'axe'},heavy:{weapon:'great'},hammer:{weapon:'hammer'},thrust:{weapon:'spear'},phalanx:{weapon:'spear',offShield:'wood'},fists:{weapon:null}},short=[],said=[];
    const ids=Object.entries(D.sets).flatMap(([k,l])=>l.map(id=>[k,id])).concat([['one','lowcut'],['one','bash']]),rigs={},a=new THREE.Vector3(),q=new THREE.Quaternion(),left={left:1,jab:1,bash:1},
      // (what he strikes with: his weapon's point, his left hand, his foot: how far before him)
      part=(R,id)=>{if(id==='kick')return Math.max(...R.legs.map(l=>l.foot.getWorldPosition(v).z));if(left[id]){R.arms[1].hand.getWorldPosition(v);return v.z}
        R.grip.getWorldPosition(v);R.grip.getWorldQuaternion(q);return v.z+a.set(0,1,0).applyQuaternion(q).z*Motion3D.tip(R)*.8};
    for(const [k,id] of ids){const R=rigs[k]||(rigs[k]=mk(of[k]||{weapon:k==='staff'?'staff':'pick'})),B0=D.blows[id],c=Blow3D.contact(B0),out=t=>{R.act('atk:'+id,t);R.hip.updateMatrixWorld(true);return part(R,id)};
      // (past its wind-up, before it has followed through: the moment it is furthest out)
      let far=-1e9;for(let t=B0.k[0][0]+.02;t<c+.07;t+=.005)far=Math.max(far,out(t));const at=out(c);said.push(id+' '+at.toFixed(0)+'/'+far.toFixed(0));if(at<far*.85)short.push(id+' '+at.toFixed(1)+' of '+far.toFixed(1))}
    r.info('reach at contact / furthest: '+said.join(', '));
    r.ok(!short.length,'at its contact every blow\'s weapon is out at the foe: '+(short.join('; ')||ids.length+' blows'))}

  // ---- fights: each wound against what is drawn of the one who dealt it
  localStorage.clear();act('begin','soldier');G.quietEvents=true;GUIDE.on=false;DEFENCE.on=DUEL.on=true;LANDING.on=true;
  const bodies=new Map(),beasts=new Beasts3D({up:()=>0}),body=u=>{const L=modelLook(u),k=rigKey(L);let b=bodies.get(k);if(!b)bodies.set(k,b=new Rig3D(L,{bare:true,detail:1}));return b};
  // (s the drawn blow is from its contact: + past it, − short of it; null, no blow drawn)
  const drawn=u=>{const L=modelLook(u);if(L.beast){const d=beasts.doing(u,BEASTS3D[L.beast],null,false);return d&&d.clip==='atk'?(d.t-BEAST3D.contact)*ATK_ANIM:null}
    const b=Blow3D.of(u,body(u),L.size?'overhead':null);if(!b)return null;const M=Clash3D.special(b.id)?Clash3D.motion(b.id):D.blows[b.id];return(b.t-(Clash3D.special(b.id)?M.k[b.id.startsWith('answer')?1:0][0]:Blow3D.contact(M)))*M.s};
  const lab=(left,right,o={})=>{if(BattleLab.active)BattleLab.exit();G.mode='world';G.modal=false;BattleLab.start({leftGroups:left,rightGroups:right,deploy:false,ai:false,paused:false,morale:false,seed:5,...o});B.obs=[];B.cmdT=1e9;B.ready=true;B.paused=false;
    for(const g of Object.values(B.groups))g.charge({run:true});const U=B.units,l=U.filter(u=>!u.team),f=U.filter(u=>u.team);l.forEach((u,i)=>{u.x=BW/2-14-i%3*12;u.y=(fieldTop()+fieldBot())/2+(i-l.length/2)*9});f.forEach((u,i)=>{u.x=BW/2+14+i%3*12;u.y=(fieldTop()+fieldBot())/2+(i-f.length/2)*9});return B};
  const wound0=Fighter.prototype.wound,meets0=Defence.meets;let hits=[],stops=[];
  const watch=(name,secs,few)=>{hits=[];stops=[];const b=B;
    Fighter.prototype.wound=function(amt,m,dt,src,missile){if(src&&!missile&&src!==this.u)hits.push([drawn(src),src.type+(src.hero?' (you)':'')]);return wound0.apply(this,arguments)};
    Defence.meets=function(a,t,k){stops.push([drawn(a),B.t-t.defAt]);return meets0.apply(this,arguments)};
    try{for(let i=0;i<secs*60&&B===b&&!B.over;i++)updateBattle(1/60)}finally{delete Fighter.prototype.wound;Fighter.prototype.wound=wound0;Defence.meets=meets0}
    const bad=hits.filter(h=>h[0]==null||Math.abs(h[0])>.02),worst=hits.reduce((m,h)=>Math.max(m,h[0]==null?9:Math.abs(h[0])),0);
    r.ok(hits.length>=(few||9)&&!bad.length,name+': every wound falls as the weapon drawn is at its contact ('+hits.length+' wounds, '+(worst*1000).toFixed(0)+' ms off at most'+(bad.length?'; '+bad.slice(0,4).map(h=>h[1]+' '+(h[0]==null?'nothing drawn':(h[0]*1000).toFixed(0)+' ms')).join(', '):'')+')');
    return{hits,stops}};
  const Gp=(type,count)=>({type,count});
  lab([Gp('hum_foot',8)],[Gp('orc_brute',6)]);{const w=watch('swords against two-handers',12);
    r.ok(w.stops.length>3&&w.stops.every(s=>s[0]!=null&&Math.abs(s[0])<=.02&&s[1]>0&&s[1]<=LANDING.guard+.017)&&w.stops.filter(s=>s[1]>LANDING.guard*.6).length>w.stops.length*.8,'a blow met: the guard is up a moment before it, the sparks as it lands ('+w.stops.length+' met)')}
  lab([Gp('hum_spear',8)],[Gp('dw_hammer',5),Gp('gob_stab',5)]);watch('spears against hammers and knives',12);
  lab([Gp('hum_guard',8)],[Gp('wolf',5),Gp('bear',2)]);watch('wolves and bears',14);
  lab([Gp('hum_guard',10)],[Gp('troll',2)]);watch('trolls',14);
  lab([Gp('hum_knight',6)],[Gp('hum_foot',10)]);watch('riders',12);
  // ---- what stops a blow, and what it lands on
  {const q=()=>{lab([Gp('hum_guard',1)],[Gp('hum_foot',2)]);const u=B.units.find(u=>!u.team&&!u.hero),[a,b]=B.units.filter(e=>e.team===1);DEFENCE.on=false;for(const e of [u,a,b]){e.hp=e.max=200;e.cd=9}a.x=u.x+12;a.y=u.y;b.x=u.x+300;b.y=u.y;u.inForm=false;return{u,a,b}},
      run=(s,each)=>{for(let t=0;t<s;t+=.02){B.t+=.02;each?.();Landing.step()}};
    let {u,a,b}=q();Fighter.of?Fighter.of(u).attack(a):Actor.of(u).attack(a);const s=Landing.of(u).s;run(s-.03);const before=a.hp;run(.06);r.ok(before===200&&a.hp<200&&a.hitAt>=u.atkAt+s-.001,'the wound and the flinch wait for the blow: '+s+' s from its start');
    ({u,a,b}=q());Actor.of(u).attack(a);u.stun=1;run(.4);r.ok(a.hp===200&&!B.landing.length,'stunned before it lands, his blow is lost');
    ({u,a,b}=q());Actor.of(u).attack(a);a.x+=60;run(.4);r.ok(a.hp===200,'a foe out of his reach by then is not struck');
    ({u,a,b}=q());Actor.of(u).attack(a);a.hp=0;b.x=u.x+12;run(.4);r.ok(b.hp<200,'his foe down by then, another in his reach takes it');
    {const c0=window.chargeMul;window.chargeMul=()=>1.5;try{({u,a,b}=q());Actor.of(u).attack(a);a.x+=18;const was=a.hp;run(.4);r.ok(was===200&&a.hp<200,'a charge on foot lands when his weapon does too, on one it threw back')}finally{window.chargeMul=c0}}
    ({u,a,b}=q());LANDING.on=false;Actor.of(u).attack(a);r.ok(a.hp<200,'off, a blow lands as it begins');LANDING.on=true;DEFENCE.on=true}
  // ---- the pace: what two lines do to each other in the same time, blows landing late or at once
  {const dealt=(on,l,f)=>{LANDING.on=on;let n=0;for(let k=0;k<3;k++){const b=lab([Gp(l,10)],[Gp(f,10)]);for(const u of b.units)u.hp=u.max=5000;for(let i=0;i<20*30&&B===b;i++)updateBattle(1/30);n+=b.units.reduce((m,u)=>m+5000-u.hp,0)}LANDING.on=true;return n},
      got=[['hum_foot','hum_foot'],['orc_brute','hum_spear'],['wolf','hum_guard']].map(([l,f])=>[l,f,dealt(true,l,f)/dealt(false,l,f)]);
    r.ok(got.every(g=>g[2]>.8&&g[2]<1.2),'a fight keeps its pace, the wounds dealt as before: '+got.map(g=>g[0]+' and '+g[1]+' ×'+g[2].toFixed(2)).join(', '))}
  BattleLab.exit();
  // ---- your hero and champions, and the skills
  const duel=(type,gear,arts)=>{if(BattleLab.active)BattleLab.exit();Kit.world();P.gear.weapon=gearId(gear,2);P.gear.offhand=null;P.troops={};startBattle({enemies:Array(3).fill(type),tournament:false});Kit.engage();EDGELESS.part=EDGELESS.away=1e5;const h=B.hero;h.hp=h.max=4000;
    for(const u of B.units)if(u!==h)u.hp=u.max=900;h.x=200;h.y=200;B.units.filter(u=>u.team===1).forEach((e,i)=>{e.x=216+i*4;e.y=194+i*8});B.aim=0;return h};
  Kit.begin('soldier',1);
  for(const g of ['sword','dagger','greatsword','warhammer','spear'])if(gearId(g,2)){duel('militia',g);watch('your hero\'s '+g,14)}
  // (a companion: a champion's own combo, his hard attacks and his skills)
  for(const g of ['sword','greatsword']){P.comps={brann:{ap:0,role:''}};const c=compInit('brann');c.gear.weapon=gearId(g,2);c.gear.offhand=null;duel('militia',g);const u=B.units.find(x=>x.comp);u.hp=u.max=4000;u.x=216;u.y=230;B.hero.x=20;B.hero.y=20;B.units.filter(e=>e.team===1).forEach((e,i)=>{e.x=226+i*4;e.y=226+i*8});
    watch('a champion\'s '+g,12)}
  P.comps={};
  // (the skills struck with a weapon)
  {const chant=SKILL_CHANT.on,G0={flurry:'sword',rend:'axe',shadow:'dagger',impale:'spear',crescent:'greatsword',skull:'warhammer'};SKILL_CHANT.on=DEFENCE.on=false;
    for(const id in G0){const N=TREE[HSKILLS[id].learn];P.sk[N.prof].lv=99;P.level=99;for(const x of talentsOf(P).pathTo(N.id))if(!P.tree.includes(x))P.tree.push(x);const h=duel('militia',G0[id]);for(const u of B.units){u.s={...u.s,spd:0};u.cd=99}B.units.find(u=>u.team===1).x=h.x+(id==='shadow'?30:12);
      P.slots=Array(10).fill(null);slotSkill(id);const X=HeroHands.of();X.sp=X.mp=999;X.cds={};B.aiAim={x:h.x+40,y:h.y};castSkill(id);watch(HSKILLS[id].n,id==='flurry'?.6:.35,1)}
    SKILL_CHANT.on=chant;DEFENCE.on=true}
  r.ok(!B.landing||B.landing.every(b=>b.fn),'a battle keeps only the blows on their way');
}
