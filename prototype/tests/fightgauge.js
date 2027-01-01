'use strict';
/* The fight gauge (ui/fightgauge.js; the owner, 2027-01-01: "Make battle fill up gauge to indicate whether the battle about to
   begin"): it fills as a foe who would fight you notices you and nears, full as the fight begins, empty for all others;
   its pointer to the nearest foe in sight ("Can you also point to where is your nearest army to fight with?"). */
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,F=t.FightGauge,X=t.FIGHT_GAUGE;Kit.begin('soldier',1);Kit.clear();Kit.world();P.troops={};G.paused=false;G.speed=1;G.modal=false;P.stay=null;G.encCool=0;
 t.BAND_SHY.on=false;// (a holding is near: a band would turn back there, asked on its own below)
 t.WORLD_LOD.on=false;// (fresh: who sees you looked at anew, kept DETECT_DRAW ms of real time else; everyone asked each step: a foe put elsewhere here is filed in the chunks half a second later)
 const home=t.TOWNS[0];Kit.goTo(home.x+160,home.y+120);W.lords=[];W.patrols=[];W.monsters=[];W.caravans=[];W.refugees=[];W.critters=[];W.folk=[];t.bandits.length=0;
 const A=t.TravelAwareness,at=(o,gap)=>{o.y=P.y;let lo=0,hi=400;for(let k=0;k<30;k++){const m=(lo+hi)/2;o.x=P.x+m;if(Math.hypot(o.x-P.x,o.y-P.y)-t.worldBattleReach(o)<gap)lo=m;else hi=m}o.x=P.x+hi};
 const band=(n=12)=>t.asParty({kind:'bandits',troops:Array(n).fill('militia'),x:P.x+60,y:P.y,cool:0,t:999,idle:true});
 const see=o=>{A.reset();A.notice(o)},fresh=()=>(0,eval)('DETECT_LAST=null'),full=o=>{fresh();const n=F.nearest();return n&&n.o===o?n.fill:0};
 const b=band();t.bandits.push(b);const inView=b.inView;b.inView=()=>true;
 at(b,X.from+20);see(b);ok(Math.abs(full(b)-.5)<.01&&F.nearest().warn,'a foe farther off than '+X.from+' px who has noticed you: half full, and stands out');A.reset();ok(full(b)===0&&F.nearest().warn===false,'not noticed you either: faint, nothing filled');
 at(b,X.from/2);see(b);ok(Math.abs(full(b)-.75)<.02,'noticed, half the ground left: three quarters ('+full(b).toFixed(2)+')');
 at(b,2);see(b);ok(full(b)>.95&&!t.BRAINS.band.canMeet(b,Math.hypot(b.x-P.x,b.y-P.y)),'just short of meeting: all but full, no fight yet ('+full(b).toFixed(2)+')');
 at(b,-1);see(b);ok(full(b)>=1&&t.BRAINS.band.canMeet(b,Math.hypot(b.x-P.x,b.y-P.y)),'full: the fight begins there');
 at(b,20);A.reset();ok(F.nearest()?.o===b&&F.nearest().warn&&full(b)>.2&&full(b)<.5,'near, but it has not noticed you: it stands out, under half');at(b,-5);{const v=[];for(let k=0;k<6;k++){A.step(.25);v.push(full(b))}ok(v[0]>.5&&v[0]<.7&&v.every((q,i)=>!i||q>=v[i-1])&&v.at(-1)>.8,'upon you, not yet noticed: it fills as it notices you ('+v.map(q=>q.toFixed(2)).join(' ')+')');ok((full(b)>=1)===A.sees(b),'full only once it has')}at(b,20);A.reset();G.chase=b;ok(full(b)>.5,'you ride at it: it fills all the same');G.chase=null;see(b);
 F.known.clear();b.inView=()=>false;ok(!F.nearest(),'one you cannot see (lying in wait) gives nothing away');b.inView=()=>true;
 G.encCool=5;ok(full(b)===0&&F.nearest().warn,'the grace after a fight: it stands out, nothing filled');G.encCool=0;b.cool=5;ok(full(b)===0&&F.nearest().warn,'nor filled by one that has just fought');b.cool=0;
 {const shy=b.brain.shy;b.brain.shy=()=>home;ok(F.nearest()?.o===b&&full(b)===0,'one shy of the holding you are by: pointed at alone, it turns back');b.brain.shy=shy}
 t.Talk.set(b);ok(!F.nearest(),'nor one you go to talk to');t.Talk.clear();
 // ======== who would fight you
 {const l={mapKind:'lord',fac:'x',cool:0,power:()=>1};ok(!F.fights(l),'a lord too weak to attack you: no fight on meeting');l.power=()=>1e6;ok(F.fights(l),'one strong enough: a fight');
  ok(!F.fights({mapKind:'caravan',cool:0})&&!F.fights({mapKind:'refugee',cool:0}),'a caravan, refugees: none')}
 // ======== it follows, and is drawn
 {at(b,10);see(b);F.v=F.to=0;F.at=-1e9;let now=1e6;F.t=now;const v=[];for(let k=0;k<60;k++)v.push(F.step(now+=16));ok(v.every((q,i)=>!i||q>=v[i-1]-1e-9)&&Math.abs(v.at(-1)-F.to)<.02,'the ring fills smoothly to where it stands ('+v.at(-1).toFixed(2)+')');
  t.bandits.length=0;A.reset();F.known.clear();for(let k=0;k<60;k++)F.step(now+=16);ok(F.v===0&&F.a===0,'the foe gone: it empties and goes');
  const a=F.pic(.2),c=F.pic(.9);ok(a!==c&&a.width===c.width&&F.pic(.2)===a,'its picture made once a step, one size');ok(F.col(0)==='rgba(240,214,150,1)'&&F.col(1)==='rgba(232,72,54,1)','its line from pale gold to red')}
 // ======== the pointer: the nearest foe, by the side he is on
 {const c=band();t.bandits.push(b,c);c.inView=()=>true;const put=(o,x,y)=>{o.x=P.x+x;o.y=P.y+y};A.reset();put(b,150,0);put(c,0,-110);fresh();ok(F.nearest()?.o===c,'two far off: the nearer pointed at');
  put(c,0,-190);fresh();ok(F.nearest()?.o===b,'the other come nearer: that one');for(const [x,y] of [[150,0],[0,150],[-150,0],[0,-150]]){put(b,x,y);ok(Math.abs(F.bearing(b)-Math.atan2(y,x))<.01,'pointed to his side ('+x+', '+y+')')}
  // (out of sight: where you last saw him, not where he is)
  t.bandits.length=1;put(b,100,0);fresh();F.nearest();const hid=b.inView,X0=P.x,x0=b.x;b.inView=()=>false;P.x-=400;b.x+=300;fresh();let m=F.nearest();ok(m&&m.o.last&&m.o.x===x0&&m.fill===0,'out of sight: the place you last saw him');
  const day=G.day;G.day+=2;ok(!F.nearest(),'two days on: forgotten');G.day=day;
  b.inView=hid;P.x=X0;b.x=x0;fresh();F.nearest();b.inView=()=>false;fresh();ok(!F.nearest(),'the place in sight and he not there: forgotten');
  t.bandits.length=0;A.reset();fresh();F.known.clear();ok(!F.nearest(),'nobody in sight, none remembered: no ring')}
 b.inView=inView;
 // ======== a real meeting: a band comes at you, the gauge as the fight opens
 {const q=band(14);q.idle=false;q.x=P.x+90;q.y=P.y;t.bandits.push(q);q.inView=()=>true;G.encCool=0;A.reset();let g=[],n=0;const met=()=>t.B||G.enc;while(!met()&&n++<1500){fresh();const k=F.nearest();if(k)g.push(k.fill);A.step(.05);t.BRAINS.band.think(q,.05,false)}
  ok(!!met(),'the band reached you: a fight (its window here: SEAMLESS off in tests)');ok(g.length>3&&g[0]<.5&&g.at(-1)>.9,'the gauge ran from '+g[0]?.toFixed(2)+' to '+g.at(-1)?.toFixed(2)+' before it');ok(!F.nearest(),'in the fight: nothing')}
});
