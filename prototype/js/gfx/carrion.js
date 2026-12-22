'use strict';
/* ---------- carrion birds (the owner, 2026-11-29: "Can you make crow react slower? Not every time the battle ends it should also
   drop down to corpse not just flying in circle above ... it has to have more realistic behavior") ----------
   Before: the moment a fight ended two or three crows stood circling over it, every time, and circled till you left.
   Now the birds of the land (a crow's, the frost's ravens, the desert's vultures) come to the fallen as birds do:
     not always: by the bodies lying there (chance: base, more a body, at most; a field with none, the base's);
     not at once: arrive game hours after the fight, by day only, and one at a time, gap s apart (n: at most, base, more a body, cap);
     each flies in from beyond your view, circles the place lower and lower for circle s, wary, and only with no one within scare
     px of the bodies comes down by one of them (no two by the same);
     there it feeds, its head down to tear and up to look round, with a hop now and then (hop s, reach px), for feed s;
     anyone coming within scare px flushes it: up and away, to circle again (wary s) and come down once it is quiet, back times at
     most, then off for good; fed, it flies off, and another may come while the bodies are not yet bones (again s).
   None over a fight while it lasts. Drawn only, never saved, its own PRNG (ambient.js ambR): a place's plan lives on its meal
   (AMBV.meals: ambient.js ambRemains), its birds only while you see it. The fallen: world/carcasses.js Carcass (not yet bones).
   In the battle screen (ambientBattle, once it is over): battle.chance of any, the first after battle.wait s, battle.n of them, down
   on the fallen away from the living. CARRION.on false: none come ---------- */
const CARRION={on:true,chance:[.3,.1,.9],near:70,arrive:[1,4],n:[1,.34,5],gap:[4,10],again:[20,45],
  speed:[30,42],alt:[22,34],r:[14,24],spin:.5,circle:[6,14],feed:[14,30],hop:[1.5,4],reach:5,scare:30,wary:[5,10],wait:20,back:2,rise:26,
  battle:{chance:.6,wait:[3,7],n:[2,4],scale:2,clear:40}};
// one bird at a place m {x, y}: its ground point (x, y), alt px up, its state st (come, circle, drop, feed, flush, leave)
class CarrionBird{
  // (sp: its species; far: px out it comes from; k: the space's px to the map's (the battle field's are bigger))
  constructor(m,sp,far,k=1){const A=CARRION,a=ambR()*6.283,s=reducedMotion()?AMBIENT.slow:1;
    Object.assign(this,{m,sp,k,st:'come',t:0,ph:ambR()*6.283,v:ambIn(A.speed)*s*k,alt:ambIn(A.alt)*k,r:ambIn(A.r)*k,w:A.spin*s*(ambR()<.5?1:-1)*(.8+ambR()*.4),backs:0,dir:1,fade:1,spot:null,waited:0});
    this.x=m.x+Math.cos(a)*far;this.y=m.y+Math.sin(a)*far*.7;this.top=this.alt}
  get air(){return this.st!=='feed'}
  // (onto its circle from where it is: no jump)
  ring(until){const m=this.m;this.st='circle';this.ang=Math.atan2((this.y-m.y)*2,this.x-m.x);this.rr=Math.hypot(this.x-m.x,(this.y-m.y)*2);this.until=this.t+until}
  // (a body no other bird is at, the nearest; none: null)
  pick(spots){const taken=this.m.birds.filter(b=>b!==this&&b.spot).map(b=>b.spot);let best=null,bd=1e9;
    for(const q of spots){if(taken.includes(q))continue;const d=Math.hypot(q.x-this.x,q.y-this.y);if(d<bd){bd=d;best=q}}return best}
  away(o){const a=o?Math.atan2(this.y-o.y,this.x-o.x)+(ambR()-.5)*.8:ambR()*6.283;this.vx=Math.cos(a)*this.v;this.vy=Math.sin(a)*this.v*.7;this.at=this.t;this.dir=this.vx<0?-1:1}
  // its moment: false once it is gone. F: who scares it (ambient.js ambFigures), inV: in the view, spots: the bodies [{x, y}]
  step(dt,F,inV,spots){this.t+=dt;const A=CARRION,m=this.m,k=this.k,scare=A.scare*k;
    if(this.st==='come'){const dx=m.x-this.x,dy=m.y-this.y,d=Math.hypot(dx,dy*2);if(d<=this.r)this.ring(ambIn(A.circle));else{const l=Math.hypot(dx,dy),st=Math.min(l,this.v*dt);this.x+=dx/l*st;this.y+=dy/l*st}return true}
    if(this.st==='circle'){this.ang+=this.w*dt;this.rr+=(this.r-this.rr)*Math.min(1,dt);this.x=m.x+Math.cos(this.ang)*this.rr;this.y=m.y+Math.sin(this.ang)*this.rr*.5;
      this.alt+=(this.top*.6-this.alt)*Math.min(1,dt*.25);if(this.t<this.until)return true;
      // (down only by a body no one is near; else round again, and off once it has waited long enough)
      const q=this.pick(spots);if(q&&ambNear(F,q.x,q.y)[1]>=scare){this.spot=q;this.st='drop';this.to={x:q.x+(ambR()-.5)*A.reach*k,y:q.y+(ambR()-.5)*A.reach*k*.5};this.d0=Math.max(1,Math.hypot(this.to.x-this.x,this.to.y-this.y));this.a0=this.alt;return true}
      this.waited+=2;this.until=this.t+2;if(!q||this.waited>A.wait){this.st='leave';this.away(null)}return true}
    if(this.st==='drop'){const dx=this.to.x-this.x,dy=this.to.y-this.y,d=Math.hypot(dx,dy),st=Math.min(d,this.v*.7*dt);if(d>.01){this.x+=dx/d*st;this.y+=dy/d*st;this.dir=dx<0?-1:1}
      // (its height by the way it has left (ambient.js ambGlide): it touches down as it arrives, never sinking on the spot nor skimming)
      const left=Math.hypot(this.to.x-this.x,this.to.y-this.y);this.alt=left<1?0:this.a0*ambGlide(left/this.d0);const [o,od]=ambNear(F,this.to.x,this.to.y);if(od<scare)return this.flush(o);
      if(left<1){this.st='feed';this.until=this.t+ambIn(A.feed);this.hopAt=this.t+ambIn(A.hop);this.hop=null}return true}
    if(this.st==='feed'){const [o,od]=ambNear(F,this.x,this.y);if(od<scare)return this.flush(o);if(this.t>=this.until){this.st='leave';this.spot=null;this.away(null);return true}
      // (a hop to another side of the body now and then)
      if(this.hop){const dx=this.hop.x-this.x,dy=this.hop.y-this.y,d=Math.hypot(dx,dy),st=Math.min(d,14*k*dt);if(d>.2){this.x+=dx/d*st;this.y+=dy/d*st}else this.hop=null}
      else if(this.t>=this.hopAt){this.hop={x:this.spot.x+(ambR()-.5)*2*A.reach*k,y:this.spot.y+(ambR()-.5)*A.reach*k};this.dir=this.hop.x<this.x?-1:1;this.hopAt=this.t+ambIn(A.hop)}
      return true}
    // (flushed, or leaving: up and away)
    this.x+=this.vx*dt;this.y+=this.vy*dt;this.alt=Math.min(this.top*1.4,this.alt+A.rise*k*dt);
    if(this.st==='flush'){if(this.t-this.at>1.5){if(this.backs<=A.back){this.waited=0;this.ring(ambIn(A.wary))}else this.st='leave'}return true}
    this.fade=Math.max(0,1-(this.t-this.at-3)/3);return this.fade>0&&(inV(this.x,this.y)||this.t-this.at<2)}
  flush(o){this.backs++;this.st='flush';this.spot=null;this.hop=null;this.away(o);return true}
  // (its picture now: on the wing from above (ambient.js AMB_LOOK.air), on the ground from the side, its head down to tear two
  // moments in three, up while it hops)
  pic(rm){const S=ambSpr();if(this.air)return S.air[this.sp][ambBeat(AMB_LOOK.air[this.sp],this.t+this.ph,rm)];
    return (S.down[this.sp]||S.down.crow)[!this.hop&&Math.floor(this.t*2.2+this.ph)%3?1:0][this.dir<0?1:0]}
  get alpha(){return Math.min(1,this.t/.8,this.fade)}
}
class Carrion{
  // (a place's plan, made as the fight ends: its roll, and when the first may come)
  static plan(){return{roll:ambR(),due:Clock.hours()+ambIn(CARRION.arrive),birds:[],next:0,sent:0}}
  static species(x,y){const c=climAt(x,y);return c==='desert'?'vulture':c==='frost'?'raven':'crow'}
  // (the fallen lying there, not yet bones)
  static bodies(m){const r=CARRION.near;return typeof Carcass==='undefined'?[]:Carcass.list.filter(c=>Math.hypot(c.x-m.x,c.y-m.y)<=r&&!BodyRot.gone(c.day)&&BodyRot.stage(c.day)!=='bones')}
  // (whether any come to it, and how many at most, settled when the first is due: by its bodies then)
  static settle(m){const A=CARRION,b=this.bodies(m).length;m.come=m.roll<Math.min(A.chance[2],A.chance[0]+A.chance[1]*b);m.most=Math.min(A.n[2],Math.round(A.n[0]+A.n[1]*b));return m.come}
  static meals(){return [...AMBV.meals.values()].filter(m=>m.birds)}
  static all(){return this.meals().flatMap(m=>m.birds)}
  // each moment of the map (ambient.js ambientWorld): the birds of the places in your sight, a new one in its turn
  static step(dt,F,inV){if(!CARRION.on){for(const m of this.meals())m.birds.length=0;return}const A=CARRION,h=Clock.hours(),day=darkness()<.6;
    for(const m of this.meals()){if(!inV(m.x,m.y)||!inSight(m.x,m.y)){m.birds.length=0;continue}
      if(h>=m.due&&(m.come??this.settle(m))){const B=this.bodies(m),spots=B.length?B:[m];
        // (none new by night, nor once the bodies are bones)
        m.next-=dt;if(day&&m.birds.length<m.most&&m.next<=0&&(B.length||!m.sent)){m.birds.push(new CarrionBird(m,this.species(m.x,m.y),vis()+AMBIENT.margin+24));m.sent++;m.next=ambIn(m.sent<m.most?A.gap:A.again)}
        m.birds=m.birds.filter(b=>b.step(dt,F,inV,spots))}}}
  // (each on the wing: f(x, y: its ground point, alt, its picture, alpha), as ambient.js ambBirds)
  static air(f){const rm=reducedMotion();for(const b of this.all())if(b.air)f(b.x,b.y,b.alt,b.pic(rm),b.alpha,b.sp,b.t+b.ph,b)}
  // (each on the ground, by its feet with everyone)
  static ground(ents,cam){for(const b of this.all())if(!b.air)ents.push({x:b.x,y:b.y,nf:1,f:()=>Birds3D.onBody(b)||ambPut(b.pic(false),snapV(b.x)-cam.x,snapV(b.y)-cam.y+1)})}
  // ---- the battle screen (ambientBattle): once it is over, a place on its field: the fallen nearest the view's middle
  static field(S){const A=CARRION.battle,v=camView(),mx=v.x+v.w/2,my=v.y+v.h/2,cs=(B.corpses||[]).filter(c=>Number.isFinite(c.x));if(!CARRION.on||!cs.length||ambR()>=A.chance)return null;
    const o=cs.reduce((a,b)=>Math.hypot(b.x-mx,b.y-my)<Math.hypot(a.x-mx,a.y-my)?b:a);
    return{x:o.x,y:o.y,birds:[],next:ambIn(A.wait),sent:0,most:Math.max(1,Math.round(ambInt(A.n)*(reducedMotion()?AMBIENT.calm:1))),far:Math.hypot(v.w,v.h)/2+30}}
  // (its birds' moment: down only on the fallen with none of the living within clear px)
  static fieldStep(m,dt){const A=CARRION.battle,k=A.scale,v=camView(),g=60,inV=(x,y)=>x>=v.x-g&&x<=v.x+v.w+g&&y>=v.y-g&&y<=v.y+v.h+g,alive=B.units.filter(u=>u.hp>0&&!u.left);
    const spots=(B.corpses||[]).filter(c=>Math.hypot(c.x-m.x,c.y-m.y)<=CARRION.near*k&&!alive.some(u=>Math.hypot(u.x-c.x,u.y-c.y)<A.clear));
    m.next-=dt;if(m.sent<m.most&&m.next<=0){m.birds.push(new CarrionBird(m,'crow',m.far,k));m.sent++;m.next=ambIn(CARRION.gap)*.5}
    m.birds=m.birds.filter(b=>b.step(dt,[],inV,spots))}
}
