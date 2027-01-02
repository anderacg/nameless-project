'use strict';
/* The crowd at a bout in the lists, in the 3D view (the owner, 2027-01-02: "But do arenas use the arena as a fighting place?";
   battle/arenabout.js), or at a joust (gfx/tiltyard3d.js, ui/joust.js): the people of the holding on the benches, or along the rails, a little model each,
   sitting, and up with both arms in the air as a cheer comes round to them (gfx/tourney.js TourneyCrowd: when they cheer, and how
   loud). They fill the stands while you are at its page, stay for it and drift off after it. Measured in px of the
   map, a man 8.2 of them (engine/doll.js); each in his own cloth, skin and hair, some in the lord's colours.
   ARENA_CROWD: full, fans, hats: the share of the places filled, of those in the lord's colours, of those with a hat on; fill, go: s
   they take to come and to leave; pace: times a second they are moved, in a cheer and in the calm; near: how much nearer a cheer is
   than it would be on the arena's own screen; up: the cheer that brings a man off his seat */
const ARENA_CROWD={full:.82,fans:.2,hats:.22,fill:1.5,go:6,pace:[12,1.5],near:.4,up:.75};
// One of them, facing z: sitting, his seat at 0, or standing; the arms on his lap, or up.
class Watcher3D extends StreetModel3D{
  static parts=['coat','coatUp','skin','skinUp','legs','stand','short','long','beard','cap','brim'];
  // A round of n sides at height h, wide and deep, its middle z.
  ring(h,wide,deep,z=0,n=8){return Array.from({length:n},(_,i)=>{const a=-(i+.5)*2*Math.PI/n;return [wide*Math.cos(a),h,z+deep*Math.sin(a)]})}
  turned(rows,colors){
    const R=rows.map(r=>this.ring(...r));
    for(let i=1;i<R.length;i++)this.belt(R[i-1],R[i],[colors[(i-1)%colors.length]]);
    this.face(colors[0],R[0].slice().reverse());this.face(colors[(R.length-2)%colors.length],R[R.length-1])
  }
  body(){this.turned([[-.1,1.12,.86,-.1],[1.25,.98,.72,-.1],[2.5,1.28,.76,-.05],[3,.62,.5]],[0xd2d2d2,0xffffff,0xf0f0f0])}
  coat(){
    this.body();
    for(const s of [-1,1]){this.beam([1.3*s,2.6,0],[1.38*s,1.3,.45],.62,0xe0e0e0);this.beam([1.38*s,1.35,.4],[.72*s,.95,1.3],.52,0xc8c8c8)}
  }
  coatUp(){
    this.body();
    for(const s of [-1,1]){this.beam([1.25*s,2.6,0],[1.75*s,3.9,.3],.62,0xe0e0e0);this.beam([1.75*s,3.8,.3],[1.55*s,5,.35],.5,0xd0d0d0)}
  }
  head(){this.turned([[2.9,.36,.36],[3.25,.42,.44,.05],[3.55,.68,.7,.08],[4.1,.72,.74,.06],[4.5,.5,.52,.02]],[0xd8d8d8,0xe8e8e8,0xffffff,0xffffff])}
  skin(){this.head();for(const s of [-1,1])this.box(.5*s,.78,1.5,.5,.4,.55,0xf2f2f2)}
  skinUp(){this.head();for(const s of [-1,1])this.box(1.53*s,4.95,.36,.5,.62,.42,0xf2f2f2)}
  legs(){
    for(const s of [-1,1]){this.beam([.56*s,.42,.1],[.62*s,.48,1.95],.86,0xffffff);this.beam([.62*s,.6,1.9],[.62*s,-1.25,2],.68,0xd4d4d4);this.box(.62*s,-1.5,2.2,.7,.5,1.2,0x6a5a4e)}
  }
  stand(){for(const s of [-1,1]){this.beam([.56*s,.3,-.1],[.6*s,-3.3,0],.8,0xe8e8e8);this.box(.6*s,-3.7,.2,.7,.5,1.2,0x6a5a4e)}}
  short(){this.turned([[3.75,.74,.5,-.3],[4.15,.8,.72,-.1],[4.55,.66,.64,-.04],[4.8,.3,.3,-.02]],[0xd8d8d8,0xffffff,0xf4f4f4])}
  long(){this.short();this.turned([[2.5,.72,.3,-.62],[3.2,.8,.34,-.56],[4.1,.74,.34,-.42]],[0xcfcfcf,0xe8e8e8])}
  beard(){this.turned([[2.5,.24,.2,.6],[3,.5,.34,.52],[3.6,.64,.3,.48]],[0xd8d8d8,0xf0f0f0])}
  cap(){this.turned([[4.2,.84,.84],[4.55,.86,.86],[5,.5,.55,-.1]],[0xc0c0c0,0xffffff])}
  brim(){this.turned([[4.3,1.35,1.3],[4.42,1.3,1.26]],[0xdadada]);this.turned([[4.4,.76,.76],[5.05,.6,.6]],[0xffffff])}
}
class ArenaCrowd3D extends PropInstances3D{
  constructor(V){super(V);this.tint=new THREE.Color();this.share=0;this.last=0;this.key='';this.of=null}
  build(key){const m=new Watcher3D();m[key]();return{geo:m.geometry(),mat:this.solid,noShadow:true}}
  // Where they are: {t: the holding, l: its lot}, the bout's or the joust's on now, or the one whose page is open.
  static at(){
    const b=ArenaBout.now(),j=Joust.now();if(b)return{t:b.holding,l:b.lot};if(j)return{t:j.holding,l:j.lot};
    const t=!B&&G.town?.ref,tab=t&&G.town.tab,l=tab==='tourney'?ArenaBout.of(t)?.lot:tab==='joust'?Joust.of(t)?.lot:null;return l?{t,l}:null
  }
  // (the plot's own places)
  static plot(l){return TILT_YARD.types.includes(l.type)?TiltYard3D:ARENA_YARD.types.includes(l.type)?Lists3D:DrillGround3D}
  // The people of holding t, each at his place on lot l.
  seat(t,l){
    const X=ARENA_CROWD,o=TourneyArena.optsOf(t),C=ArenaCrowd3D.plot(l);
    const base=up3((l.x+l.n/2)*TILE,(l.y+l.n)*TILE-1),races=o.races.length?o.races:['human'],ink=c=>new THREE.Color(c),out=[];
    C.places(l).forEach((p,i)=>{
      const h=n=>hs(i,n,o.seed),pick=(a,n)=>a[Math.floor(h(n)*a.length)];if(!p.lord&&h(1)>X.full)return;
      const L=RACE_LOOK[h(3)<.15?'human':pick(races,4)],fan=p.lord||h(7)<X.fans,size=L.short?.86:.94+h(11)*.12,cloth=ink(fan?o.col:PPAL[pick(FOLK_CLOTH,8)][1]).multiplyScalar(.86+h(12)*.24);
      out.push({x:p.x,y:base+p.z,z:p.y,a:Math.PI/2-p.dir+(h(13)-.5)*.5,size,stand:p.stand,order:h(14),calm:h(15),beat:h(16),cloth,
        skin:ink(PPAL[pick(L.skin,5)][1]),hair:ink(PPAL[pick(L.hair,6)][1]),legs:ink(PPAL[pick(['leather','dark','linen','cloth'],9)][2]),
        cut:h(17)<.45?'long':'short',beard:L.beard||h(18)<.16,hat:!L.ears&&!p.lord&&h(19)<X.hats?pick(['cap','brim'],20):'',felt:ink(PPAL[pick(['cloth','leather','linen','dark','rust'],10)][1])})
    });
    const k=ArenaBout.scale;
    this.of=t;this.lot=l;this.folk=out;this.mid=[(l.x+l.n/2)*TILE,(l.y+l.n/2)*TILE,l.n*TILE*.75];
    this.cheers=new TourneyCrowd({x:this.mid[0]*k,top:this.mid[1]*k,bot:this.mid[1]*k,near:X.near})
  }
  hide(){if(this.key){this.begin();this.end();this.key=''}}
  draw(){
    const X=ARENA_CROWD,now=performance.now()/1000,dt=Math.min(.2,now-this.last),q=ArenaCrowd3D.at(),t=q?.t;this.last=now;
    if(q&&(t!==this.of||q.l!==this.lot)){this.seat(t,q.l);this.share=0}
    this.share=clamp(this.share+(t?dt/X.fill:-dt/X.go),0,1);
    if(!this.of||!this.share){if(!t)this.of=null;return this.hide()}
    if(ArenaBout.now())this.cheers.watch(now);
    const [x,z,r]=this.mid;if(Math.hypot(P.x-x,P.y-z)>r&&!inSight(x,z))return this.hide();
    const still=reducedMotion(),loud=this.cheers.cheers.some(c=>now-c.t<c.life+1),key=Math.floor(now*X.pace[loud&&!still?0:1])+'|'+Math.ceil(this.share*24);
    if(key===this.key)return;this.key=key;this.begin();
    const k=ArenaBout.scale,put=(part,p,y,c)=>this.add(part,p.x,y,p.z,p.size,p.a,p.size,c.r,c.g,c.b);
    for(const p of this.folk){
      if(p.order>=this.share)continue;
      const L=this.cheers.level(p.x*k,now,p.z*k),up=L>.12+.7*p.calm,rise=up&&!still?Math.abs(Math.sin((now*1.7+p.beat)*Math.PI)):0,tall=p.stand||up&&L>X.up*(.7+p.calm*.6),y=p.y+(p.stand?3.7:tall?2.1:0)*p.size+rise*.55;
      put(up?'coatUp':'coat',p,y,p.cloth);put(up?'skinUp':'skin',p,y,p.skin);put(tall?'stand':'legs',p,y,p.legs);put(p.cut,p,y,p.hair);
      if(p.beard)put('beard',p,y,p.hair);if(p.hat)put(p.hat,p,y,p.felt)
    }
    this.end()
  }
}
