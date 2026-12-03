'use strict';
/* ---------- the game's trails as leads (the owner, 2026-12-03: "Make hunting more fun, add tracks tracking so the game use track as a
   leads (currently only show in gold when hunting begins)"; data/tracks.js HUNT_LEADS; the trails: world/tracks.js): a trail of wild
   game still roaming, its newest prints fresh enough (hours: by your Hunting and your pets, world/pets.js), is a lead: drawn in the
   known gold on the map (gfx/tracks.js), its card says so (trackTip). Follow the trail (the action ring on it, supply.js mapRingItems;
   or the Nearby page, world/roadguide.js): your band walks along it, aiming a few points past the nearest, again every HUNT_LEADS.re s,
   to its newest prints and on to its animals; while you follow, and quiet s after you find them, they notice you only within stalk of
   their shy reach (worldobject.js travelDetection: notice). Found: the herd in your sight, your Hunting trained, the hunt yours to
   start (a click on them: world/hunting.js WildHunt). Your own order, a camp or a fight ends it; the trail lost (its animals gone, its
   prints gone) ends it too. Nothing saved: a load starts without a trail followed ---------- */
class HuntLeadRule{
  constructor(){this.reset()}
  reset(){this.tr=null;this.c=null;this.wait=0;this.tx=null;this.ty=null;this.quiet=0}
  // (the hours a trail stays a lead: by your Hunting, at most most, and your pets' lead)
  hours(){const L=HUNT_LEADS;return Math.min(L.most,L.fresh+L.hunt*skill('hunt'))+(typeof Pets!=='undefined'?Pets.lead():0)}
  // (the animals that walk trail tr, while they still roam: its herd, else null)
  herdOf(tr){if(!tr||!tr.k.startsWith('crit:'))return null;const c=tr.by;return c&&c.wild&&c.n>0&&W.critters.includes(c)?c:null}
  // (how old trail tr's newest prints are, in hours: 0 while its animals still walk it)
  age(tr){const p=tr.p;return Tracks.live(tr)?0:p.length?(trackNow()-p[p.length-1])/10:Infinity}
  lit(tr,h=this.hours()){return !!this.herdOf(tr)&&this.age(tr)<=h}
  // (the leads you see now: each {tr, i: its point you see nearest you, c its herd, d px from you, age hours}, nearest first)
  seen(){if(!TRACKS.on||!W.tracks)return [];const V=Tracks.view(),h=this.hours(),out=[];
    for(const tr of W.tracks){if(!this.lit(tr,h))continue;const p=tr.p;let best=-1,bd=Infinity;
      for(let i=0;i<p.length;i+=3){const d=Math.hypot(p[i]-P.x,p[i+1]-P.y);if(d<bd&&Tracks.seen(tr,i/3,V)>0){bd=d;best=i/3}}
      if(best>=0)out.push({tr,i:best,c:tr.by,d:bd,age:this.age(tr)})}
    return out.sort((a,b)=>a.d-b.d)}
  // (the lead under a point on the map, within r px of its prints you see: {tr, i}, or null)
  at(wx,wy,r=6){const h=Tracks.at(wx,wy,r);return h&&this.lit(h.tr)?h:null}
  // (a lead's card line, under its tracks' card)
  note(tr){return '<small class="good">A lead: '+(this.age(tr)<1?'fresh':'still warm')+'. Hold on it and Follow the trail.</small>'}
  following(){return !!this.tr}
  // take up trail tr: true if you follow it now
  follow(tr){const c=this.herdOf(tr);if(!c||G.mode!=='world'||P.stay||P.inside)return false;if(P.camp){toast('Break camp first.','bad','band');return false}
    if(typeof companyRules!=='undefined')companyRules.cancel();followStop();Talk.clear();G.chase=null;G.pitch=null;G.byRoad=null;
    this.tr=tr;this.c=c;this.wait=0;Tracks.read(tr);if(!this.aim())return false;toast('You take up the '+CRITTERS[c.id].one+' trail.','gold','band');updateHUD(true);return true}
  stop(why){if(!this.tr)return;this.tr=null;this.c=null;if(why)toast(why,'','band');if(typeof updateHUD==='function')updateHUD(true)}
  // (your band on to HUNT_LEADS.ahead points past the trail's point nearest you, or its newest prints (its animals' heads while they
  //  walk it); false if it has nowhere to go)
  aim(){const tr=this.tr,p=tr.p,n=tr.size;if(!n)return false;let i=0,bd=Infinity;for(let k=0;k<n;k++){const d=Math.hypot(p[3*k]-P.x,p[3*k+1]-P.y);if(d<=bd){bd=d;i=k}}
    const j=Math.min(n-1,i+HUNT_LEADS.ahead),live=Tracks.live(tr)&&tr.tx===tr.tx,end=j===n-1;let x=p[3*j],y=p[3*j+1];
    if(end&&live&&Math.hypot(x-P.x,y-P.y)<TRACKS.sample){x=tr.tx;y=tr.ty}
    if(end&&!live&&Math.hypot(x-P.x,y-P.y)<TRACKS.sample){this.stop('The trail runs out here.');return false}
    const s=Router.open(clamp(x,8,MW*TILE-8),clamp(y,8,MH*TILE-8),P);P.tx=s.x;P.ty=s.y;P.stuck=0;this.tx=P.tx;this.ty=P.ty;return true}
  /* each frame of the world (d game s): the herd in sight, found; else on along the trail; the quiet after a find running down */
  frame(d){if(this.quiet>0)this.quiet=Math.max(0,this.quiet-d);const tr=this.tr;if(!tr)return;
    if(G.mode!=='world'||P.stay||P.inside||P.camp||B){this.stop();return}
    if(P.tx!=null&&(P.tx!==this.tx||P.ty!==this.ty)){this.stop();return}// (your own order: yours)
    const c=this.herdOf(tr);if(!c||tr.gone){this.stop('The trail goes cold.');return}
    if(c.inView(vis())&&Math.hypot(c.x-P.x,c.y-P.y)<HUNT_LEADS.far){this.found(c);return}
    this.wait-=d;if(this.wait>0&&P.tx!=null)return;this.wait=HUNT_LEADS.re;this.aim()}
  found(c){this.tr=null;this.c=null;this.quiet=HUNT_LEADS.quiet;P.tx=P.ty=null;train('hunt',HUNT_LEADS.train);
    toast('The trail ends at '+CRITTERS[c.id].n.toLowerCase()+', unaware of you. Click them to hunt.','gold','band');updateHUD(true)}
  // (the share of their shy reach wild game notices you within: less while you stalk them)
  notice(){return this.tr||this.quiet>0?HUNT_LEADS.stalk:1}
}
const HuntLeads=new HuntLeadRule();
onWorld(()=>HuntLeads.reset());
Systems.add({name:'hunt leads',order:{frame:49.5},frame:d=>HuntLeads.frame(d)});
