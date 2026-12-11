'use strict';
// A man before a structure is drawn no higher than its foot (gfx/depth.js standCap; the owner, 2026-12-11: "Review and fix
// drawing orders for people sprites vs structures and buildings"): where the ground just before a wall, a gate or a house lies a
// terrace higher than its own, that strip is painted behind its face, and a man on it, up by its lift, stood on the face (on a
// gatehouse over its arch, on a wall's parapet). Now his feet stand no higher than its foot as drawn; behind it, beside it, far
// before it, by a tree, or on lower ground, his lift is his ground's, as before.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,D=t.WDEPTH,TW=t.TOWN_WALL,on0=TW.on,g0=t.GATES.on;
 try{
  // (a picture 20 x 30 at the screen's (100, 100), its foot its last row: its ground 129, drawn at no lift; then the same at a lift of 10)
  const cam0={...G.cam};G.cam={x:0,y:0};const img=t.mkc(20,30,g=>{g.fillStyle='#808080';g.fillRect(0,0,20,30)}),put=(lift,soft)=>{D.pics.length=0;(0,eval)('LIFT_NOW='+lift);try{t.depthPic(img,100,100,29,soft)}finally{(0,eval)('LIFT_NOW=0')}};
  try{
   put(0);ok(t.standCap(110,135,20)===6,'6 px before a structure, his ground 20 px up: drawn 6 px up, his feet on its foot ('+t.standCap(110,135,20)+')');
   ok(t.standCap(110,135,4)===4,'his ground lower than that: as it is');
   ok(t.standCap(110,125,20)===20,'behind it (its face hides him): as he is');
   ok(t.standCap(125,135,20)===20&&t.standCap(99,135,20)===20,'beside it: as he is');
   ok(t.standCap(110,129+D.capBy+2,60)===60,'more than capBy px before it: as he is');
   put(0,true);ok(t.standCap(110,135,20)===20,'a tree (soft) holds no one down');
   put(10);ok(t.standCap(110,135,20)===16,'before one drawn 10 px up: his feet on its foot as drawn ('+t.standCap(110,135,20)+')');
  }finally{D.pics.length=0;G.cam=cam0}
  // (on the map: the wall piece with the highest ground before it, a man at its foot)
  TW.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const S0=t.seenArr();S0.fill(1);(0,eval)('seenTick++');let best=null;
  for(const z of t.TOWNS){if(t.wallOf(z)<=0)continue;Kit.goTo(z.x,z.y);for(let i=0;i<40;i++){t.frame();t.WorldArt.step(40)}const r=t.TownWall.of(z);if(!r)continue;
    for(const q of t.TownWall.art(z,r)){if(!q.solid||q.crest)continue;const x=q.x+q.w/2,d=t.liftAt(x,q.foot+1)-q.up;if(d>8&&(!best||d>best.d))best={z,q,x,y:q.foot+1,d}}if(best&&best.d>20)break}
  if(!best){info('no wall with ground before it higher than its own: nothing to check on the map');return}
  const keep=[],od=window.worldOverdraw;window.worldOverdraw=function(...a){keep.length=0;keep.push(...t.WDEPTH.pics);return od.apply(this,a)};
  try{Kit.goTo(best.x,best.y+3*t.TILE);for(let i=0;i<40;i++){t.frame();t.WorldArt.step(40)}
    D.pics.push(...keep);const L=t.liftAt(best.x,best.y),c=t.standCap(best.x,best.y,L),foot=best.q.foot-best.q.up;
    ok(c<L&&best.y-c>=foot-2,best.z.name+': a man 1 px before its wall, his ground '+best.d.toFixed(1)+' px over its own: drawn '+c.toFixed(1)+' px up (his ground '+L.toFixed(1)+'), his feet at '+(best.y-c).toFixed(1)+', its foot at '+foot.toFixed(1));
    const far=best.y+D.capBy+8,Lf=t.liftAt(best.x,far);ok(t.standCap(best.x,far,Lf)===Lf,'farther before it: his own ground\'s lift');
  }finally{window.worldOverdraw=od;D.pics.length=0}
  ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{TW.on=on0;t.GATES.on=g0}
});
