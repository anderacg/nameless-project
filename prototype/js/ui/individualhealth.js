'use strict';
/* Screen-sized health segments: one square per 25 maximum HP, never a formation's combined health. On the map each man's squares
   stand over his head as it was drawn this frame (anchors: gfx/marchdraw.js drawMarcherAt, his place to the scene's px, his step's
   bob, the land's lift, a bridge's deck), laid on the screen's whole px, not the map's (the owner, 2026-11-25: "The hp square is not
   smoothly attach to the units": they kept to the map's px and their own reckoning of his place, so they stepped as he glided).
   A lot of health (the owner, 2026-11-29, of the dragon's 120 squares: "the square are too much"): one of more than most squares
   (three rows: over 600 HP in a fight, where health is doubled; a wyrm, the dragon; a bear and a troll keep their squares) has one bar instead, a row wide and bar.h high, in the same colours,
   a notch every bar.tick HP so its length in notches says how much it is (more than bar.most of them: at its quarters) */
const UNIT_HEALTH={per:25,size:2,gap:1,row:8,most:24,bar:{h:3,tick:500,most:6},scale:.6,clear:1,model:{man:16.6,row:1},edge:'#39372f',empty:'#292b28',healthy:'#8bc77a',hurt:'#dab35b',critical:'#d46c55'};
class IndividualHealth{
  static anchors=new Map();
  // (his head's place as drawn, map px: x, y on the scene's layer (its own translations: his sub-px place, the lift, a bridge), the
  //  camera's whole px it is drawn from added back, as EnemyDifficulty's)
  // (not while the depth pass draws him into its own mask canvas, WDEPTH.ghosting: its place is not the scene's)
  // (in the 3D view his picture is drawn about his foot and stood where he stands: the anchor moved as he is, terrain3d.js STOOD3)
  static anchor(u,x,y,up=0){if(typeof WDEPTH!=='undefined'&&WDEPTH.ghosting)return;const m=ctx.getTransform(),s=typeof STOOD3!=='undefined'?STOOD3:null;this.anchors.set(u,{x:Math.floor(G.cam.x)+m.e/m.a+x+(s?s[0]:0),y:Math.floor(G.cam.y)+m.f/m.d+y-(s?s[1]:0),up:up+(s?s[2]:0)})}
  static segments(hp,max){return Array.from({length:max>0&&Number.isFinite(max)?Math.ceil(max/UNIT_HEALTH.per):0},(_,i)=>clamp((hp-i*UNIT_HEALTH.per)/Math.min(UNIT_HEALTH.per,max-i*UNIT_HEALTH.per),0,1))}
  static top(s){return Math.max(0,s.height-2-opaqueBox(s)[1])}
  // (does he ride now: one in a fight by his own state, one on the map by his kind, your hero by his mount)
  static rides(u){return !u.afoot&&!!(u.s?u.s.mounted:u.type==='hero'?mountDef():ST[u.type]?.mounted)}
  // (how far over his feet his marks stand, his picture's px: its top. In the 3D view over his model's head, where his people stand
  //  shorter there than in their picture: a dwarf on foot, .78 of a man there (gfx/rig3d.js RIG3D.stands; model.man: a man's model,
  //  px, as high on the view as its tilt shows a height: World3D.high) and one row short of a man here (model.row). The owner,
  //  2026-12-30: "Fix leftovers", the squares sat high over a dwarf)
  static head(u,s){const t=this.top(s),M=UNIT_HEALTH.model,k=typeof RIG3D!=='undefined'&&World3D.live()&&!this.rides(u)&&RIG3D.stands[u.hero||u.type==='hero'?P.race:ST[u.type]?.race];return k?Math.max(0,t+M.row-World3D.high(M.man*(1-k))):t}
  static scale(k,pixels){return Math.max(1,Math.round(k*UNIT_HEALTH.scale*pixels))/pixels}
  static wanted(u){if(!(u.hp>0)||!(u.max>0)||u.left||u.residentHidden)return false;const selected=B&&B.sel!=='all'&&selGroups().includes(u.grp),target=B?.worldTarget===u;
    return HPBARS.on||ownHpBar(u)||u.hp<u.max-.01||selected||target||!!(u.tgt&&u.tgt.hp>0&&Math.hypot(u.x-u.tgt.x,u.y-u.tgt.y)<Math.max(u.s?.range||0,70*fightSpace()));}
  // (whether his health is a bar: more squares than most)
  static big(max){return max>0&&Number.isFinite(max)&&Math.ceil(max/UNIT_HEALTH.per)>UNIT_HEALTH.most}
  // (the bar of one with a lot of health, its foot where the squares' is; drawn inside paint's transform)
  static bar(hp,max,col){const H=UNIT_HEALTH,R=H.bar,w=H.row*(H.size+H.gap)-H.gap,x0=-Math.floor(w/2),y0=-R.h-H.gap,n=Math.floor((max-1)/R.tick),at=n>R.most?[.25,.5,.75]:Array.from({length:n},(_,i)=>(i+1)*R.tick/max);
    ctx.fillStyle=H.edge;ctx.fillRect(x0-1,y0-1,w+2,R.h+2);ctx.fillStyle=H.empty;ctx.fillRect(x0,y0,w,R.h);if(hp>0){ctx.fillStyle=col;ctx.fillRect(x0,y0,Math.max(1,Math.round(clamp(hp/max,0,1)*w)),R.h)}
    ctx.fillStyle=H.edge;for(const f of at)ctx.fillRect(x0+Math.round(f*w),y0+1,1,R.h-1)}
  static paint(x,y,hp,max,k=1){
    const H=UNIT_HEALTH,big=this.big(max),values=big?[]:this.segments(hp,max),rows=Math.ceil(values.length/H.row),cols=Math.min(H.row,values.length),step=H.size+H.gap,col=hp/max<.25?H.critical:hp/max<.6?H.hurt:H.healthy;
    // (on the screen's whole px: x, y to the device px under them)
    const m=ctx.getTransform(),X=m.a?(Math.round(x*m.a+m.e)-m.e)/m.a:Math.round(x),Y=m.d?(Math.round(y*m.d+m.f)-m.f)/m.d:Math.round(y);
    ctx.save();ctx.translate(X,Y);ctx.scale(k,k);if(big)this.bar(hp,max,col);
    for(let i=0;i<values.length;i++){const x0=(i%H.row)*step-Math.floor((cols*step-H.gap)/2),y0=(Math.floor(i/H.row)-rows)*step;ctx.fillStyle=H.edge;ctx.fillRect(x0-1,y0-1,H.size+2,H.size+2);ctx.fillStyle=H.empty;ctx.fillRect(x0,y0,H.size,H.size);if(values[i]>0){ctx.fillStyle=col;ctx.fillRect(x0,y0,Math.max(1,Math.round(values[i]*H.size)),H.size)}}ctx.restore();
  }
  static battle(){if(!B)return;const k=this.scale(unitIconScale(),B.world?VS:bview().k);for(const u of B.units){if(!this.wanted(u)||!seenBy(0,u))continue;const h=(this.head(u,actorSprite(u,0,true))+(u.z||0))*fightSpace(),p=fromField({x:u.x,y:u.y-fieldLift(u.x,u.y)-h}),y=p.y-UNIT_HEALTH.clear*k;layUp(fromField({x:u.x,y:u.y-fieldLift(u.x,u.y)}).y-y,()=>this.paint(p.x,y,u.hp,u.max,k),p.x,y)}}// (over his feet: world3d.js layUp)
  // (the map's: over a head as it was drawn (a: anchor), up its height over his feet, so in the 3D view it stays over him and faces
  //  the screen as the camera turns (the owner, 2026-12-15: "HP bar in world map still rotate with character sprites and not fixed
  //  to camera": it was laid on the ground that far north of him, each square moved apart))
  static over(a,cam,hp,max,k){const x=a.x-cam.x,y=a.y-cam.y-UNIT_HEALTH.clear*k;layUp(a.up+UNIT_HEALTH.clear*k,()=>this.paint(x,y,hp,max,k),x,y)}
  static world(cam){const k=this.scale(dprOf()/VS,VS),S=yourSight();
    for(const o of marchOwners()){const a=MARCH_ARMIES.get(o);if(!a||a.idle||fightHolds(o))continue;for(const u of a.units){
      const max=u.character&&u.type==='hero'?P.heroStats().hp*FIELD_HP:u.max||ST[u.type]?.hp||100,hp=u.character&&u.type==='hero'?P.hp*FIELD_HP:u.hp??max;
      const a=this.anchors.get(u);if(a&&!u.dead&&(HPBARS.on||hp<max-.01)&&manSpotted(S,u))this.over(a,cam,hp,max,k)
    }}
    if(typeof SiteLife!=='undefined')for(const u of SiteLife.visible()){const a=this.anchors.get(u);if(a&&this.wanted(u))this.over(a,cam,u.hp,u.max,k)}
  }
}
