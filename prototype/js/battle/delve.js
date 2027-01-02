'use strict';
/* ---------- exploring a dungeon (the owner, 2027-01-01: "For dungeons, caves, crypt etc. you dont need to scout anymore, you have to
   move into a separated map and explore there"): a cave, a crypt, a ruin's cellars, a bandit lair or a warren is gone into as a map of
   its own, in real time (battle/interior.js lays and draws it). Calm, you walk: tap where to go, yours follow in file, weapons put
   away; what you have not seen is black, what you have is dim. Those who live there stay at their places, some asleep, till they
   notice you; one of them come for you, or set on by you, and it is a fight as any other, till none you see is left, then calm
   again. The chest, things lying about and a cellar's old carvings are found by walking there. Out by the way you came in.
   A place remembers its visit (site.dv: what you saw of it, what you took) till something new moves in.
   DELVE: pace, × a fight's pace, walking in the calm, and up to × keep for those of yours left behind; view, field px across the view's narrow side; torch, the light you carry: beside you, r px, × a fire's; pan, s it stays where you dragged it; calm, s with no foe about before it is
   calm; notice, × INTERIOR.notice, of those asleep and awake; quiet [base, − × your Stealth]; asleep, the share asleep; file, px between
   those who follow; every, s between their orders; reach, px from a thing to have it; dim, how dark what you saw lies (1 black); light,
   px from you a fire's light shows; guard, the share of ruins with guardians; finds, how many things lie about; gold, in a purse
   (+ day a day); gear, the share of them a piece of gear; lore, XP for the carvings; on false: the fight at once, as before */
const DELVE={on:true,pace:2.6,keep:1.8,view:215,torch:{x:5,y:3,r:170,k:.8},pan:4,calm:2.5,notice:{asleep:.3,awake:.7},quiet:[1.2,.5],asleep:.5,file:17,every:.35,reach:24,dim:.7,light:320,guard:.62,
  finds:[1,3],gold:[6,20],day:.5,gear:.25,lore:30};
class Delve{
  // (an encounter gone into this way: all inside ones but a keep's hall)
  static takes(e){return DELVE.on&&Interior.on(e)&&!Interior.holdOf(e)&&!!e.inside}
  // (into site s with none left in it, or none ever: to walk it only)
  static empty(s,k){startEncounter({kind:s instanceof Hideout?'camp':'cave',ref:s,mine:true,lv:1,list:[],allies:[],foes:[],inside:k||Interior.pick(Interior.menOf(s))})}
  // (anything of its visit left to go back for: its chest, or what lay about; never one not yet gone into)
  static left(s){const m=s.dv;return DELVE.on&&!!m&&(!m.chest&&Delve.hasChest(s)||m.finds.length>0)}
  static hasChest(s){return !(s instanceof Cave&&s.within)}
  constructor(e,lay,art){this.e=e;this.lay=lay;this.art=art;this.site=e.ref;this.calm=true;this.since=-9;this.hot=-9;this.goal=null;this.trail=[];this.next=0;this.panned=-1e9;this.fought=false;this.up=new Map();
    this.foes=B.units.some(u=>u.team===1);const s=this.site,R=this.rng=seeded((Interior.seedOf(e)^0x5bd1e995)>>>0);
    this.mem=s.dv||(s.dv={rooms:0,ways:0,chest:false,read:false,finds:this.lay0(R)});
    B.dark=1;B.ready=B.paused=false;
    // (who is asleep: by the place and its time; never one you were told is awake in there, nor a boss)
    const S=seeded((Interior.seedOf(e)^(G.day*7919))>>>0);this.asleep=new Set(Object.values(B.groups).filter(g=>g.team===1&&!e.awake&&!e.boss&&S()<DELVE.asleep).map(g=>g.id));
    this.spots=this.things();for(const f of this.mem.finds)BattleDrops.of(B).ground.push({...f,find:f,ph:f.x%6});
    this.rest()}
  get mine(){return Object.values(B.groups).filter(g=>g.player&&grpUnits(g.id).some(u=>u.hp>0&&!u.left&&!u.rout))}
  // who leads: your hero, or, down, the first of yours standing
  get lead(){const h=B.hero;return h&&h.hp>0&&!h.left?h:B.units.find(u=>u.team===0&&u.hp>0&&!u.left&&!u.rout)||null}
  open(x,y){const g=B.terrain?.route?.foot;return !g||g.cost[routeIx(g,x,y)]>0}
  // (the open floor nearest (x, y), within r)
  floor(x,y,r=120){if(this.open(x,y))return{x,y};const cs=TERRAIN.cs;for(let d=cs;d<=r;d+=cs)for(let k=0;k<16;k++){const a=k*.3927,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;if(X>4&&X<BW-4&&Y>fieldTop()&&Y<fieldBot()&&this.open(X,Y))return{x:X,y:Y}}return null}
  // ---- what lies in it: the finds of a first visit (each in a chamber past the first), and the chest, the carvings and the way out
  lay0(R){const D=DELVE,L=this.lay,n=D.finds[0]+Math.floor(R()*(D.finds[1]-D.finds[0]+1)),out=[];
    for(let i=0;i<n;i++){const m=L.rooms[L.rooms.length>1?1+Math.floor(R()*(L.rooms.length-1)):0],a=R()*6.283,p=this.floor(m.x+Math.cos(a)*m.rx*.62,m.y+Math.sin(a)*m.ry*.62);if(!p)continue;
      const f={x:Math.round(p.x),y:Math.round(p.y)};out.push(R()<D.gear?{k:'gear',id:randomGear(0,gearTop()),...f}:{k:'gold',n:Math.round(D.gold[0]+R()*(D.gold[1]-D.gold[0])+G.day*D.day),...f})}
    return out}
  things(){const L=this.lay,m=this.mem,c=this.art?.chests?.[0],X=[],r=L.rooms[0],w=L.rooms[Math.min(1,L.rooms.length-1)];
    if(c&&Delve.hasChest(this.site))X.push({k:'chest',n:'Chest',x:c.x,y:c.y,done:m.chest});
    if(this.site instanceof Ruins){const p=this.floor(w.x-w.rx*.2,w.y-w.ry*.7);if(p)X.push({k:'read',n:'Old carvings',x:p.x,y:p.y,done:m.read})}
    X.push({k:'out',n:'Way out',x:MORALE.edge+14,y:r.y,done:false});return X}
  // ---- calm and the fight
  foe(u){return u.team===1&&u.hp>0&&!u.left}
  // (a foe to be reckoned with: one of a band that is up, in your sight)
  near(){return B.units.some(u=>this.foe(u)&&!u.rout&&B.groups[u.grp]?.roused&&seenBy(0,u))}
  gone(){return !B.units.some(u=>this.foe(u)&&!u.rout)}
  // (× how near you come before group g has you: asleep or only sitting there, and how quiet you are)
  notice(g){const D=DELVE;return(this.asleep.has(g.id)?D.notice.asleep:D.notice.awake)*(D.quiet[0]-D.quiet[1]*stealthChance())}
  // (calm: none of yours in the AI's hands, B.auto as it was given back in the fight)
  rest(){this.auto=!!B.auto;B.auto=false;for(const g of this.mine){g.aiCmd=false;g.amEnd();g.hold()}this.goal=null;this.trail.length=0;this.next=0}
  turn(calm){if(this.calm===calm)return;this.calm=calm;this.since=B.t;
    if(calm)this.rest();
    else{this.fought=true;this.hot=B.t;this.goal=null;
      for(const g of this.mine){if(B.casual){const o=Casual.opening(g);g.casual=o;g.aiCmd=o==='attack';if(o!=='attack')g.hold()}}
      if(!B.casual)B.auto=this.auto;
      if(sfxOn())sfx('encounter')}
    setOrderUI();Delve.hud()}
  // each step of the field (battle.js stepBattle, before who sees whom)
  step(dt){if(B.over)return;this.see();
    for(const g of Object.values(B.groups)){if(g.team!==1||!g.roused||this.up.has(g.id))continue;this.up.set(g.id,B.t);this.asleep.delete(g.id);const u=grpUnits(g.id).find(u=>u.hp>0&&seenBy(0,u));if(u)this.float(u,'!','#ffcf5a',1.1)}
    const hp=B.units.reduce((a,u)=>a+(u.team===0&&u.hp>0&&!u.left?u.hp:0),0),hurt=this.hp!=null&&hp<this.hp-.5;this.hp=hp;
    if(this.near()||hurt&&!this.gone()||this.prey&&this.foe(this.prey)&&!this.prey.rout&&seenBy(0,this.prey)&&B.t<this.preyT)this.hot=B.t;
    if(this.calm){if(this.hot===B.t)this.turn(false)}
    else if(B.t-this.hot>DELVE.calm&&!this.mine.some(g=>g.order==='withdraw'))this.turn(true);
    if(this.foes&&!this.told&&this.gone()){this.told=true;toast('Nothing stirs any more.'+(this.spots.some(s=>s.k==='chest'&&!s.done)?' What they kept is yours to find.':'')+' Leave by the way you came in.')}
    if(this.calm){this.walk(dt);this.snore(dt)}}
  // (over those you see asleep, a z now and then; never the dead)
  snore(dt){this.z=(this.z||0)-dt;if(this.z>0)return;this.z=1.6;for(const id of this.asleep){const u=grpUnits(id).find(u=>u.hp>0&&seenBy(0,u));if(u&&!MONSTERS[this.site.id]?.undead)this.float(u,'z','#c9d6e6',1.4)}}
  float(u,t,c,life){B.floats.push({x:u.x,y:u.y-26*worldEffectScale(),t,life,c})}
  // ---- walking: the one who leads to where you tapped, the others in file on his way
  tap(x,y){if(B.over)return true;if(!this.calm)return false;const f=rtsUnitAt(x,y,1);
    if(f&&this.foe(f)&&seenBy(0,f)){this.set(f);return true}
    const s=this.spots.filter(s=>!s.done&&this.saw(s.x,s.y)&&Math.hypot(s.x-x,s.y-y)<DELVE.reach*(s.k==='out'?1.6:1)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    this.go(s||this.floor(x,y));return true}
  go(p){const u=this.lead,g=u&&B.groups[u.grp];if(!p||!g)return;const q=p.k?this.floor(p.x,p.y+(p.k==='chest'?10:0),60)||p:p;this.goal={spot:p.k?p:null,x:q.x,y:q.y,t:B.t,ux:u.x,uy:u.y};
    g.moveTo(q.x,q.y,{run:true});B.mark={x:p.x,y:p.y,t:.7,foe:false}}
  // (set on one of them: the fight is on)
  set(f){this.prey=f;this.preyT=B.t+12;this.turn(false);if(B.casual)Casual.give('attack',this.mine.map(g=>g.id));else for(const g of this.mine)g.attack(f,{run:true});B.mark={x:f.x,y:f.y,t:.7,foe:true,target:f}}
  pace(u){const D=DELVE,l=this.lead;return D.pace*(!l||u===l?1:clamp(Math.hypot(u.x-l.x,u.y-l.y)/(D.file*2),1,D.keep))}
  walk(dt){const u=this.lead,T=this.trail;if(!u)return;const D=DELVE,l=T[0];if(!l||Math.hypot(l.x-u.x,l.y-u.y)>5){T.unshift({x:u.x,y:u.y});if(T.length>70)T.length=70}
    // (given up only once he has stood 3 s: a winding way leads him off it for a while, 2027-01-02)
    const q=this.goal;if(q){const d=Math.hypot(q.x-u.x,q.y-u.y);if(!(Math.hypot(u.x-q.ux,u.y-q.uy)<3)){q.ux=u.x;q.uy=u.y;q.t=B.t}
      if(d<(q.spot?D.reach:9)){this.goal=null;if(q.spot)this.reach(q.spot);if(!B||B.over)return}else if(B.t-q.t>3)this.goal=null}
    if((this.next-=dt)>0)return;this.next=D.every;let back=D.file;
    for(const g of this.mine){if(g.id===u.grp)continue;let left=back,p=null;for(let i=1;i<T.length;i++){const s=Math.hypot(T[i].x-T[i-1].x,T[i].y-T[i-1].y);if(s>=left){p=T[i];break}left-=s}
      back+=D.file*Math.ceil(grpUnits(g.id).length/3);if(p&&Math.hypot(g.ax-p.x,g.ay-p.y)>6){g.standAt(p.x,p.y);g.setRun(true)}}}
  // ---- what you came to
  reach(s){if(s.k==='out')this.out();else if(s.k==='chest')this.chest(s);else if(s.k==='read')this.read(s)}
  // (its chest: those asleep near it may hear; its lock a mini game where there is one, ui/knackplay.js)
  chest(s){if(s.done)return;const m=this.mem,near=Object.values(B.groups).filter(g=>g.team===1&&!g.roused&&grpUnits(g.id).some(u=>u.hp>0&&Math.hypot(u.x-s.x,u.y-s.y)<170));
    if(near.length&&!this.quiet){if(Math.random()>=stealthChance()){for(const g of near)g.roused=true;toast('The lid groans in the dark. They wake!');return}this.quiet=true}
    const h=B.hero,b=B,had=P.hp=h&&h.hp>0?h.hp/FIELD_HP:P.hp;
    this.site.delveChest(near.length?'Soft-footed, you lift the lid from under their noses.':'',say=>{s.done=m.chest=true;const t=say.replace(/<[^>]+>/g,'');log(t,'good');toast(t);
      if(B===b&&h&&h.hp>0&&P.hp<had)h.hp=Math.max(1,h.hp-(had-P.hp)*FIELD_HP);updateHUD(true)},{holds:()=>B===b&&this.calm,drop(){}})}
  // (a cellar's old carvings, read once: its whole plan, and the lore of it)
  read(s){if(s.done)return;s.done=this.mem.read=true;if(Math.random()>=loreChance()){toast('The carvings are too worn to read.');return}
    this.mem.rooms=this.mem.ways=-1;this.recall();gainXp(DELVE.lore,'lore');P.renown+=2;toast('The carvings tell of the old kings, and show how these cellars lie. (+'+DELVE.lore+' XP, +2 renown)')}
  // (his weapon out, and since when (gfx/sheath3d.js): yours in a fight, one of theirs once his band is up)
  drawnAt(u){if(u.team===0)return{out:!this.calm,t:this.since};const t=this.up.get(u.grp);return{out:t!=null,t:t??-9}}
  // (a thing lying about, taken: BattleDrops gain)
  took(f){this.mem.finds=this.mem.finds.filter(x=>x!==f)}
  // ---- what you have seen: a byte a cell of the field (battlefog.js fogView), by the chambers and ways kept with the place
  cell(x,y){const F=B.sight?.fog;return F?clamp(Math.floor(y/F.cs),0,F.R-1)*F.C+clamp(Math.floor(x/F.cs),0,F.C-1):-1}
  saw(x,y){const i=this.cell(x,y);return i>=0&&!!this.seen&&this.seen[i]===1}
  sees(x,y){const i=this.cell(x,y);return i>=0&&B.sight.fog.vis[0]?.[i]===1}
  way(s,x,y){const dx=s.bx-s.ax,dy=s.by-s.ay,l=dx*dx+dy*dy,t=l?clamp(((x-s.ax)*dx+(y-s.ay)*dy)/l,0,1):0;return Math.hypot(x-s.ax-t*dx,y-s.ay-t*dy)}
  recall(){const F=B.sight?.fog,L=this.lay,m=this.mem,S=this.seen;if(!F||!S)return;
    for(let i=0;i<F.N;i++){if(S[i])continue;const x=(i%F.C+.5)*F.cs,y=(Math.floor(i/F.C)+.5)*F.cs;
      if(L.rooms.some((r,k)=>m.rooms>>k&1&&Math.hypot((x-r.x)/r.rx,(y-r.y)/r.ry)<1.2)||L.segs.some((s,k)=>m.ways>>k&1&&this.way(s,x,y)<s.h+8))S[i]=1}}
  see(){const F=B.sight?.fog,V=F?.vis[0];if(!V)return;if(!this.seen||this.seen.length!==F.N){this.seen=new Uint8Array(F.N);this.recall()}
    if(B.t<(this.lookT||0))return;this.lookT=B.t+.2;const S=this.seen,O=B.terrain?.solid,C=F.C,L=this.lay,m=this.mem;
    for(let i=0;i<F.N;i++)if(V[i]){S[i]=1;if(O)for(const j of [i-1,i+1,i-C,i+C])if(O[j]===1)S[j]=1}
    L.rooms.forEach((r,k)=>{if(!(m.rooms>>k&1)&&this.sees(r.x,r.y))m.rooms|=1<<k});
    L.segs.forEach((s,k)=>{if(!(m.ways>>k&1)&&this.sees(clamp((s.ax+s.bx)/2,8,BW-8),(s.ay+s.by)/2))m.ways|=1<<k})}
  // (a fire's light: yours to see by once you have come to it)
  lit(l){const u=this.lead;return !!u&&this.saw(l.x,l.y)&&Math.hypot(u.x-l.x,u.y-l.y)<DELVE.light}
  // ---- out again
  // over? (battle.js checkBattleOver: never because none of them is left)
  check(){if(B.over)return;
    if(retreating()){if(this.calm||!this.near())return this.out();this.e.chased=true;return retreatNow()}
    if(!B.units.some(u=>u.team===0&&fighting(u))){B.over=true;B.endT=END_WAIT;B.win=false}}
  // (out by the mouth: all of them beaten, the victory; a fight left off, those left are there still; no fight, back on the map)
  out(){if(B.over)return;B.over=true;B.endT=0;B.win=this.foes&&this.gone();if(B.win)return;if(this.fought){B.retreat=true;this.calmOut=true}else this.quit=true}
  home(){const h=B.hero,X=B.hx,s=this.site,e=this.e;if(h)P.hp=h.hp>0?h.hp/FIELD_HP:P.hp;if(X){P.sp=X.sp;P.mp=X.mp}
    B=null;fieldDone();bbar.hidden=true;hidePanel();G.enc=null;G.mode='world';G.encCool=1;G.lastSite=s;updateHint();Delve.hud();worldEmit('battle:ended',{enc:e,how:'withdrawn'});
    log('You come out of '+s.name+' into the '+(darkness()>.5?'night':'daylight')+'.');updateHUD(true);saveGame(true)}
  // ---- its look: the view on who leads, unless you drag it (camera.js camTick, camPan, camPinch)
  frame(){camInit();const c=B.cam,V=bview(),want=Math.min(V.w,V.h)/DELVE.view,Z=camZooms(),d=z=>Math.abs(Math.log(z/want));c.fit=false;c.z=Z.reduce((a,z)=>d(z)<d(a)?z:a);const u=this.lead;if(u){c.x=u.x-V.w/c.z/2;c.y=u.y-V.h/c.z/2}camClamp()}
  follow(dt){if(performance.now()-this.panned<(CamFocus.stays&&this.panned>0?Infinity:DELVE.pan*1000)||B.cam.ease)return;const u=this.lead,c=B.cam,V=bview();if(!u||c.fit)return;const k=1-Math.exp(-4*dt);
    c.x+=(u.x-V.w/c.z/2-c.x)*k;c.y+=(u.y-V.h/c.z/2-c.y)*k;camClamp()}
  // (drawn over the field: a glow on what is still to be had, its name once you are by it)
  draw(){if(B.over)return;const u=this.lead,t=performance.now()/1000;
   for(const s of this.spots){if(s.done||!this.saw(s.x,s.y))continue;const d=u?Math.hypot(u.x-s.x,u.y-s.y):999;
    ctx.save();effectTransform(s.x,s.y);if(s.k!=='out')lootGlow(s.x,s.y-3,LOOT_GLOW.r*1.6,t,s.x%6);
    if(this.calm&&d<110){ctx.font='700 8px Arial,sans-serif';ctx.textAlign='center';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(10,8,6,.85)';ctx.strokeText(s.n,s.x,s.y-16);ctx.fillStyle='#f0e6c8';ctx.fillText(s.n,s.x,s.y-16)}ctx.restore()}}
  // its own small bar while it is calm, the fight's put away (#screen.delving); hud.js's tick and each turn of it
  static hud(){if(typeof document==='undefined')return;const scr=document.getElementById('screen'),d=typeof B!=='undefined'&&B&&B.delve,on=!!d&&d.calm&&!B.over&&G.mode==='battle';if(!scr)return;
    if(scr.classList.contains('delving')!==on)scr.classList.toggle('delving',on);let el=document.getElementById('delveBar');if(!on){if(el)el.hidden=true;return}
    if(!el){el=document.createElement('div');el.id='delveBar';el.className='delve-bar';el.innerHTML='<button class="btn" type="button" data-dv="out">Leave</button><span class="dv-n"><b></b><small></small></span><button class="btn" type="button" data-dv="menu">Menu</button>';
      el.addEventListener('click',e=>{const k=e.target.closest('[data-dv]')?.dataset.dv,q=B?.delve;if(k==='menu')menuKey();else if(k==='out'&&q?.calm)q.go(q.spots.find(s=>s.k==='out'))});scr.appendChild(el)}
    el.hidden=false;const n=d.lay.rooms.length,m=d.lay.rooms.filter((_,k)=>d.mem.rooms>>k&1).length;hudSet(el.querySelector('b'),'textContent',d.site.name);
    hudSet(el.querySelector('small'),'textContent',d.goal?.spot?.k==='out'?'On your way out':m>=n?'You have seen all of it':'Chambers seen: '+m)
    el.querySelector('[data-dv="out"]').classList.toggle('primary',!!d.told)}
}
