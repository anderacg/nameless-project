'use strict';
/* ---------- the game's trails as leads (the owner, 2026-12-03: "Make hunting more fun, add tracks tracking so the game use track as a
   leads (currently only show in gold when hunting begins)"; data/tracks.js HUNT_LEADS; the trails: world/tracks.js): a trail of wild
   game still roaming, its newest prints fresh enough (hours: by your Hunting and your pets, world/pets.js), is a lead: drawn in the
   known gold on the map (gfx/tracks.js), its card says so (trackTip). Follow the trail (the action ring on it, supply.js mapRingItems;
   or the Nearby page, world/roadguide.js): your band walks along it, aiming a few points past the nearest, again every HUNT_LEADS.re s,
   to its newest prints and on to its animals; while you follow, and quiet s after you find them, they notice you only within stalk of
   their shy reach (worldobject.js travelDetection: notice). Found: the herd in your sight, your Hunting trained, the hunt yours to
   start (a click on them: world/hunting.js WildHunt; trained once a herd). A herd already in your sight is no lead to follow: click it.
   A trail that runs out where its herd's newer one begins goes on along that. Your own order, a camp, a fight, a danger in sight or
   your band stuck (stall) ends it; the trail lost (its animals gone, its prints gone) ends it too. A window open over the map only
   pauses it. Nothing saved: a load starts without a trail followed ---------- */
class HuntLeadRule{
  constructor(){this.reset()}
  reset(){this.tr=null;this.c=null;this.prey=null;this.wait=0;this.tx=null;this.ty=null;this.quiet=0;this.i=0;this.j=-1;this.stall=0;this.lx=NaN;this.ly=NaN;this.had=new WeakSet()}
  // (the hours a trail stays a lead: by your Hunting, at most most, and your pets' lead)
  hours(){const L=HUNT_LEADS;return Math.min(L.most,L.fresh+L.hunt*skill('hunt'))+(typeof Pets!=='undefined'?Pets.lead():0)}
  // (the animals that walk trail tr, while they still roam: its herd, else null)
  herdOf(tr){if(!tr||!tr.k.startsWith('crit:'))return null;const c=tr.by;return c&&c.wild&&c.n>0&&W.critters.includes(c)?c:null}
  // (how old trail tr's newest prints are, in hours: 0 while its animals still walk it)
  age(tr){const p=tr.p;return Tracks.live(tr)?0:p.length?(trackNow()-p[p.length-1])/10:Infinity}
  lit(tr,h=this.hours()){return !!this.herdOf(tr)&&this.age(tr)<=h}
  // (its herd in your sight now: no lead to follow, it is there to click)
  inSight(tr){const c=this.herdOf(tr);return !!c&&c.inView(vis())}
  // (the leads you see now, their herds out of your sight: each {tr, i: its point you see nearest you, c its herd, d px from you, age
  //  hours}, nearest first)
  seen(){if(!TRACKS.on||!W.tracks)return [];const V=Tracks.view(),h=this.hours(),out=[];
    for(const tr of W.tracks){if(!this.lit(tr,h)||this.inSight(tr))continue;const p=tr.p;let best=-1,bd=Infinity;
      for(let i=0;i<p.length;i+=3){const d=Math.hypot(p[i]-P.x,p[i+1]-P.y);if(d<bd&&Tracks.seen(tr,i/3,V)>0){bd=d;best=i/3}}
      if(best>=0)out.push({tr,i:best,c:tr.by,d:bd,age:this.age(tr)})}
    return out.sort((a,b)=>a.d-b.d)}
  // (the lead under a point on the map, within r px of its prints you see, its herd out of your sight: {tr, i}, or null)
  at(wx,wy,r=6){const h=Tracks.at(wx,wy,r);return h&&this.lit(h.tr)&&!this.inSight(h.tr)?h:null}
  // (a lead's card line, under its tracks' card)
  note(tr){return this.inSight(tr)?'<small class="good">Its animals are in sight: click them to hunt.</small>':'<small class="good">A lead: '+(this.age(tr)<1?'fresh':'still warm')+'. Hold on it and Follow the trail.</small>'}
  following(){return !!this.tr}
  // take up trail tr: true if you follow it now
  follow(tr){const c=this.herdOf(tr);if(!c||G.mode!=='world'||P.stay||P.inside||B)return false;if(P.camp){toast('Break camp first.','bad','band');return false}
    if(c.inView(vis())){toast('The '+CRITTERS[c.id].n.toLowerCase()+' are in sight: click them to hunt.','','band');return false}
    if(typeof companyRules!=='undefined')companyRules.cancel();followStop();Talk.clear();G.chase=null;G.pitch=null;G.byRoad=null;
    this.tr=tr;this.c=this.prey=c;this.wait=0;this.i=0;this.j=-1;this.stall=0;this.lx=this.ly=NaN;Tracks.read(tr);if(!this.aim())return false;
    toast('You take up the '+CRITTERS[c.id].one+' trail.','gold','band');updateHUD(true);return true}
  stop(why){if(!this.tr)return;this.tr=null;this.c=null;if(!this.quiet)this.prey=null;if(why)toast(why,'','band');if(typeof updateHUD==='function')updateHUD(true)}
  // (the newer trail its herd walks on from, once tr's prints run out: the newest of its herd's others whose first print is newer
  //  than tr's last, else null)
  next(tr){const c=tr.by,p=tr.p,end=p[p.length-1];let best=null;
    for(const o of W.tracks)if(o!==tr&&o.by===c&&o.p.length&&o.p[2]>=end&&(!best||o.p[2]>best.p[2]))best=o;return best}
  /* your band on to HUNT_LEADS.ahead points past the trail's point nearest you (never back behind the farthest it has reached, i: the
     point it last made for, j, once it got there, though the way's end lay a little off it), or its newest prints (its animals' heads
     while they walk it); its herd's newer trail where it runs out; false if it has nowhere to go */
  aim(){let tr=this.tr,n=tr.size;if(!n){this.stop('The trail goes cold.');return false}const p=tr.p;let i=0,bd=Infinity;for(let k=0;k<n;k++){const d=Math.hypot(p[3*k]-P.x,p[3*k+1]-P.y);if(d<=bd){bd=d;i=k}}
    if(P.tx==null&&this.j>this.i)this.i=this.j;i=this.i=Math.max(Math.min(this.i,n-1),i);const j=this.j=Math.min(n-1,i+HUNT_LEADS.ahead),live=Tracks.live(tr)&&tr.tx===tr.tx,end=j===n-1;let x=p[3*j],y=p[3*j+1];
    if(end&&Math.hypot(x-P.x,y-P.y)<TRACKS.sample){if(live){x=tr.tx;y=tr.ty}
      else{const o=this.next(tr);if(!o){this.stop('The trail runs out here.');return false}this.tr=o;this.i=0;this.j=-1;return this.aim()}}
    // (your band not moved since the last aim, stall times in a row: it cannot get on along it)
    if(Math.hypot(P.x-this.lx,P.y-this.ly)<.5){if(++this.stall>=HUNT_LEADS.stall){this.stop('You lose the trail.');return false}}else this.stall=0;this.lx=P.x;this.ly=P.y;
    const s=Router.open(clamp(x,8,MW*TILE-8),clamp(y,8,MH*TILE-8),P);
    P.tx=s.x;P.ty=s.y;P.stuck=0;this.tx=P.tx;this.ty=P.ty;return true}
  /* each frame of the world (d game s): the herd in sight, found; else on along the trail; the quiet after a find running down */
  frame(d){if(this.quiet>0&&(this.quiet=Math.max(0,this.quiet-d))===0&&!this.tr)this.prey=null;const tr=this.tr;if(!tr||G.mode!=='world')return;
    if(P.stay||P.inside||P.camp||B||heroKept()||G.chase||G.follow){this.stop();return}
    if(P.tx!=null&&(P.tx!==this.tx||P.ty!==this.ty)){this.stop();return}// (your own order: yours)
    const c=this.herdOf(tr);if(!c||tr.gone){this.stop('The trail goes cold.');return}
    if(c.inView(vis())&&Math.hypot(c.x-P.x,c.y-P.y)<HUNT_LEADS.far){this.found(c);return}
    this.wait-=d;if(this.wait>0&&P.tx!=null)return;this.wait=HUNT_LEADS.re;
    const danger=dangerInSight();if(danger){this.stop('You leave the trail: '+danger+'.');P.tx=P.ty=null;return}
    this.aim()}
  found(c){this.tr=null;this.c=null;this.prey=c;this.quiet=HUNT_LEADS.quiet;P.tx=P.ty=null;const first=!this.had.has(c);this.had.add(c);if(first)train('hunt',HUNT_LEADS.train);
    toast('The trail ends at '+CRITTERS[c.id].n.toLowerCase()+', unaware of you. Click them to hunt.','gold','band');updateHUD(true)}
  // (the share of its shy reach herd o notices you within: less while you stalk it, on its trail or just after you find it)
  notice(o){return o&&o===this.prey&&(this.tr||this.quiet>0)?HUNT_LEADS.stalk:1}
}
const HuntLeads=new HuntLeadRule();
onWorld(()=>HuntLeads.reset());
Systems.add({name:'hunt leads',order:{frame:49.5},frame:d=>HuntLeads.frame(d)});
