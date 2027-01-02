'use strict';
/* ---------- the garrison at drill (the owner, 2027-01-02: "the workers or training guards at barracks etc should also get some rest
   right?"; "Make sure barracks or military buildings have more area. For example drill area with dummy target"; data/rest.js
   DRILL_WATCH) ----------
   A share of a holding's garrison spends the day on its drill ground (gfx/drillground3d.js), each at a place of his own: a straw
   man, a butt, one of the two in the ring. They take turns: one party in three sits down round the fire basket while the others are
   at it. While a bout is fought there (battle/arenabout.js) they all stand round it and watch. At dusk they walk to the barracks and go in by its door to sleep, and come out again at dawn, one after another. Its
   sentries stay: a gate, a hall and the barracks' door are never left. Each is a man of the holding's watch (townwatch.js): talked
   to, attacked, called to a fight and missed when slain as any of them. Art only: never saved; the 3D view's, where the ground
   stands ---------- */
class DrillMan extends TownMan{
  // (holding t's places filled: its drill ground built, its garrison home and no siege; party: whose turn it is to rest with (0: the two in the ring))
  static posts(t){const X=DRILL_WATCH,l=X.on&&DRILL.on&&REST.on&&footView()===3&&HoldSpots.drill(t),g=t.gar|0;if(!l||g<=0||t.ruined()||besieged(t))return [];
    const A=garList(t).filter(k=>!ST[k]?.mounted),foot=A.filter(k=>!ST[k]?.range),bows=A.filter(k=>ST[k]?.bow),D=DrillGround3D.drills(l),Z=DrillGround3D.seats(l),V=DrillGround3D.watchers(l),two=D.filter(s=>s.kind==='spar'),one=D.filter(s=>s.kind!=='spar'&&(s.kind==='butt'?bows:foot).length);
    const L=[...one.slice(0,2),...(foot.length>1?two:[]),...one.slice(2)].slice(0,clamp(Math.round(g*X.share),Math.min(g,X.least),D.length)),sat=[0,0,0];if(L.filter(s=>s.kind==='spar').length===1)L.splice(L.findIndex(s=>s.kind==='spar'),1);
    let n=0;return L.map((s,i)=>{const K=s.kind==='butt'?bows:foot,type=K[(i*3+(t.seed|0)%7)%K.length],party=s.kind==='spar'?0:1+n++%2,far=Drill.back(s,type);
      return{k:'drill',key:'d'+i,type,party,i,lot:l,drill:s.kind,turn:s.turn|0,x:s.x-Math.cos(s.dir)*far,y:s.y-Math.sin(s.dir)*far,face:s.dir,seat:Z[sat[party]++%Z.length],view:V[i]}})}
  get afoot(){return !this.hid&&super.afoot}
  // (at his post: where the hour has him as he is first seen, or on his way back from a fight)
  post(s,w,night){const first=!this.post0;Object.assign(this,{w,src:null,kind:'drill',post0:s,face:s.face,turn:s.turn,beat:(w.t.seed|0)%97,b:null,torch:night});if(!first)return this;
    this.now=null;this.legs=[];this.sill=null;this.pause=0;this.stuck=0;if(this.off){this.px=s.x;this.py=s.y}else this.set(this.want());return this}
  // (what the hour asks of him: 'watch' (a bout on his ground) | 'drill' | 'rest' (his party's turn) | 'in' (the night, each his own moment))
  want(){const X=DRILL_WATCH,s=this.post0;if(s.view&&ArenaBout.now(s.lot))return 'watch';const f=Clock.frac-s.i*X.apart;return f<X.hours[0]||f>=X.hours[1]?'in':Drill.sits(s.party,Time.t)?'rest':'drill'}
  place(m){const s=this.post0;if(m!=='in')return m==='rest'?s.seat:m==='watch'?s.view:s;const t=this.w.t,l=HoldSpots.barracks(t),q=l&&l.st==='built'&&LotDoors.at(t,l);return q||LotDoors.at(t,s.lot)||s}
  // (there at once)
  set(m){const q=this.place(m);this.now=m;this.legs=[];this.sill=null;this.walking=false;this.x=this.px=q.x;this.y=this.py=q.y;this.hid=m==='in';this.settle()}
  // (come to his place: at his blows, seated, or gone in)
  settle(){const s=this.post0,m=this.now;this.walking=false;this.drill=null;this.stance='';
    if(m==='drill'){this.dir=s.face;this.drill=s.drill}else if(m==='watch')this.dir=s.view.dir;else if(m==='rest'){this.dir=s.seat.dir;this.stance='crouch';this.pause=DRILL.down}else this.hid=true}
  // (on his drill ground)
  get inYard(){const l=this.post0.lot,r=l.n*TILE/2,h=r-DrillGround3D.rim;return Math.abs(this.x-l.x*TILE-r)<h&&Math.abs(this.y-l.y*TILE-r)<h}
  /* (off to do m: legs, each {x, y} he makes for; far: by the streets, else across his own ground. Where neither he nor the place is
     in your sight he is there at once) */
  begin(m){const s=this.post0,q=this.place(m),S=yourSight(),out=this.hid;this.now=m;this.stuck=0;this.px=q.x;this.py=q.y;this.drill=null;
    if(!S.sees(this.x,this.y,1.5)&&!S.sees(q.x,q.y,1.5)&&!this.inView(s))return this.set(m);
    if(this.stance){this.stance='crouch';this.pause=DRILL.down}
    const g=LotDoors.at(this.w.t,s.lot)||s,legs=this.legs=[];this.sill=null;
    if(out){const d=this.place('in');this.hid=false;this.x=d.x;this.y=d.y;const k=this.into=Door3D.way(d.x,d.y);if(k){this.x=k.inn.x;this.y=k.inn.y;this.sill=[k.front,{x:d.x,y:d.y}]}legs.push({x:g.x,y:g.y,far:true})}
    else if(m!=='in'&&!this.inYard)legs.push({x:g.x,y:g.y,far:true});
    if(m==='in'){if(this.inYard)legs.push({x:g.x,y:g.y});if(q.x!==g.x||q.y!==g.y)legs.push({x:q.x,y:q.y,far:true})}else legs.push({x:q.x,y:q.y})}
  inView(s){const l=s.lot,r=l.n*TILE/2;return yourSight().sees(l.x*TILE+r,l.y*TILE+r,1.5)}
  // (he is called off by a foe or a fight (WatchMan after): begun anew once that is over)
  after(d,F){if(this.hid||this.sill?.length)return false;const on=super.after(d,F);if(on&&this.now){this.now=null;this.legs=[];this.drill=null;this.stance='';this.pause=0}return on}
  step(d,w){const X=DRILL_WATCH,m=this.want();if(m!==this.now&&!this.sill?.length)this.begin(m);if(this.hid)return;
    if(this.pause>0){this.walking=false;if((this.pause-=d)<=0){this.pause=0;this.stance=this.now==='rest'&&!this.legs.length?REST.ease.fire[this.post0.i%REST.ease.fire.length]:''}return}
    const st=footStep(X.gait,d);
    if(this.sill?.length){Door3D.coming(this,this.into);GateFile.walk(this,this.sill,st);if(!this.sill.length){this.sill=null;if(!this.legs.length)this.settle()}return}
    const L=this.legs[0];if(L){const l=Math.hypot(L.x-this.x,L.y-this.y);
      if(l<=Math.max(L.far?X.at:.6,st)){if(!L.far){this.x=L.x;this.y=L.y}this.legs.shift();if(this.legs.length)return;
        if(this.now==='in'&&(this.into=Door3D.way(this.x,this.y))){this.sill=[this.into.front,this.into.inn];return}return this.settle()}
      const x=this.x,y=this.y;if(L.far)this.go(L,st);else{if(!L.way)L.way=(FootWalk.path(this,L)||[]).slice(1);if(!L.way.length)L.way.push({x:L.x,y:L.y});GateFile.walk(this,L.way,st)}
      // (held up: there at once where you do not see him)
      this.stuck=Math.hypot(this.x-x,this.y-y)<st*.3?this.stuck+d:0;if(this.stuck>X.stall&&!yourSight().sees(this.x,this.y,1.3))this.set(this.now);return}
    // (the two in the ring: each waits for the other)
    this.walking=false;const s=this.post0;if(s.drill==='spar'&&this.now==='drill')this.drill=w.men.some(o=>o!==this&&o.post0.drill==='spar'&&o.now==='drill'&&!o.legs.length&&!o.off)?'spar':null}
}
