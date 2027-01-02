'use strict';
/* ---------- your men at drill (the owner, 2026-12-25: soldiers visibly drilling at the barracks' yard and in your camp, archers at
   targets, foot at dummies, "Ok"; doc/UNIT_REST_DESIGN.md §11) ----------
   By day, a few of your men not at their ease are at their weapons: one striking a straw man, a bowman shooting at a butt, two
   sparring. While you stay in a holding: at its barracks' own dummy and butt, where the 3D view models them (gfx/barracks3d.js
   drills), and two before its door in either view (world/quarters.js). In your camp: on a ground of its own at its edge, a dummy
   and a butt put up there (gfx/siege3d.js; drawn in the 2D view), which stand by night too. None after dark, while the camp goes up
   or is packed, or while a fight has it. Each strikes on the game's clock, off the others' beat. Drawn only, never saved, no
   chance drawn; numbers: data/rest.js DRILL ---------- */
class Drill{
  static lay=new Map();static now=['',0];
  // (how much of them is seen now: all by day, fading out as it darkens, none by night)
  static seen(){const X=DRILL;return X.on&&REST.on?clamp((X.dark-darkness())/X.fade,0,1):0}
  // (army A's men who may drill: its soldiers, no beast and no one of a name; skip: the ids of those busy elsewhere)
  static fit(A,skip){return A.units.filter(u=>!u.dead&&u.type!=='hero'&&!ST[u.type]?.beast&&!u.character&&!(skip&&skip.has(u.id)))}
  // (men to places S [{kind, x, y, dir}], each to his kind's: a bowman before the butt, a man of the line at the dummy and
  //  sparring; a place none is fit for is left, and one sparring alone stands down. One with a spear or the like stands his
  //  weapon's length further back: DRILL.pole)
  static crew(men,S){const free=[...men],take=bow=>{const i=free.findIndex(u=>bow?ST[u.type]?.bow:!ST[u.type]?.range);return i<0?null:free.splice(i,1)[0]},out=[];
    for(const s of S){const u=take(s.kind==='butt');if(!u)continue;const far=this.back(s,u.type);
      out.push({...u,x:s.x-Math.cos(s.dir)*far,y:s.y-Math.sin(s.dir)*far,dir:s.dir,drill:s.kind,turn:s.turn|0,beat:0,afoot:true,walking:false,tg:null,gateAt:0,out:false,stance:''})}
    const pair=out.filter(u=>u.drill==='spar');for(const u of pair)u.beat=pair[0].id||0;return pair.length===2?out:out.filter(u=>u.drill!=='spar')}
  // (px further back one of kind type stands at place s, by his weapon's length)
  static back(s,type){const w=PEOPLE_LOOK[type]?.weapon;return s.kind!=='butt'&&w&&/^(pole|lance)$/.test(holdKind(w))?DRILL.pole:0}
  /* (whether party p's turn to rest it is at t s: one in DRILL.turns.of, each sit s long; the owner, 2027-01-02: they "should also get
     some rest right?") */
  static sits(p,t){const X=DRILL.turns;return Math.floor(t/X.sit)%X.of===p}
  // (one of your men at it, his turn to rest: down where he stands, and up again at its end)
  static ease(u){const X=DRILL,T=X.turns.sit,t=Time.t,p=u.drill==='spar'?0:1+(u.id||0)%(X.turns.of-1),q=t%T;u.stance=!this.sits(p,t)?'':q<X.down||q>T-X.down?'crouch':'rest'}
  // (two sparring about (x, y), dx, dy the way from one to the other, a unit long)
  static pair(x,y,dx,dy){const h=DRILL.spar/2;return [{kind:'spar',x:x+dx*h,y:y+dy*h,dir:Math.atan2(-dy,-dx),turn:0},{kind:'spar',x:x-dx*h,y:y-dy*h,dir:Math.atan2(dy,dx),turn:1}]}
  /* what he does now: [his clip (gfx/rig3d.js RIG_CLIPS), how far through it], kept in one list.
     - at the dummy: a blow, each of DRILL.looks in turn, then on his guard;
     - before the butt: he draws, holds, looses, reaches for his next arrow, stands;
     - sparring: each strikes in his turn, the other's guard up as it lands. */
  static clip(u){const X=DRILL,N=this.now,is=(c,t)=>{N[0]=c;N[1]=t;return N},t=(B?B.t:Time.t)+(u.drill==='spar'?u.beat:u.id||0)*.37;
    if(reducedMotion())return is('guard',0);
    if(u.drill==='butt'){const S=X.shot;let p=t%(S.aim+S.hold+S.loose+S.load+S.stand);
      if(p<S.aim)return is('aim',p/S.aim);if((p-=S.aim)<S.hold)return is('aim',1);if((p-=S.hold)<S.loose)return is('loose',p/S.loose);if((p-=S.loose)<S.load)return is('load',p/S.load);return is('idle',(p-S.load)/S.stand)}
    const b=X.blow,C=b.s+(u.drill==='spar'?X.bout.wait:b.rest),n=Math.floor(t/C),p=t-n*C,look=X.looks[(u.drill==='spar'?n>>1:n)%X.looks.length];
    if(u.drill==='spar'&&n%2!==u.turn)return p>b.s*X.bout.up[0]&&p<b.s*X.bout.up[1]?is('block',0):is('guard',p/C);
    return p<b.s?is('atk:'+look,p/b.s):is('guard',(p-b.s)/(C-b.s))}
  // (his sprite's pose in the 2D view: a blow's three frames (sprites.js ATK_BASE), his guard up, else standing)
  static pose(u){const [c,t]=this.clip(u),[what,how]=c.split(':');return what==='atk'?(ATK_BASE[how]||6)+Math.min(2,Math.floor(t*3)):what==='aim'?6+Math.min(1,Math.floor(t*2)):what==='loose'?8:what==='block'?DEF_POSE:0}
  /* your men at drill in the holding of q (world/quarters.js; b its billets, their ground): at its barracks' dummy and before its
     butt, the 3D view's own, the bowman only where he has open ground to stand on; two sparring before its door */
  static yard(q,b){const X=DRILL,t=q.t,l=HoldSpots.barracks(t),S=[];if(!X.on||!l||l.st!=='built')return S;
    if(footView()===3&&typeof Barracks3D!=='undefined'&&Lots3D.own(t,l)==='recruit')for(const s of Barracks3D.drills(l))if(s.kind!=='butt'||b.ok(s))S.push(s);
    const d=b.doors('barracks').find(d=>b.ok(d));if(d){const two=this.pair(d.x+d.nx*X.out,d.y+d.ny*X.out,-d.ny,d.nx);if(two.every(s=>b.ok(s)))S.push(...two)}
    return this.crew(this.fit(MarchArmy.of(P),StaySplit.who()),S)}
  /* your camp c's ground, its tents L: {x, y, props: [{kind, x, y, a: the way it looks}], men}; null: none (too few men, no fit
     ground, a fight has it). Kept while the camp and its men are the same */
  static of(c,L){const X=DRILL,A=X.on&&REST.on&&(c.o||P)===P&&c.folk&&WORLD_BATTLE.on?MarchArmy.of(P):null;if(!A)return null;A.sync();
    const M=this.lay.get(c.key),sig=c.x+','+c.y+'|'+L.length;if(M&&M.sig===sig&&M.rows===marchRows(P)&&M.A===A&&M.only===c.only)return M.g;
    const men=this.fit(A,new Set(CampSite.folkOf(c,L).map(u=>u.id))).filter(u=>!c.only||c.only.has(u.id)),g=(c.only?.size??A.units.length)>X.camp.men&&men.length?this.ground(c,L):null;
    if(g)g.men=this.crew(men,g.S);this.lay.set(c.key,{sig,rows:marchRows(P),A,only:c.only,g});return g}
  // (a ground about (x, y): its dummy and its butt, each with the place of the man at it)
  static spots(x,y){const X=DRILL,C=X.camp,d={x:x+C.dummy[0],y:y+C.dummy[1]},b={x:x+C.butt[0],y:y+C.butt[1]};
    return{x,y,props:[{kind:'dummy',...d,a:0},{kind:'butt',...b,a:Math.PI}],S:[{kind:'dummy',x:d.x+X.reach,y:d.y,dir:Math.PI},{kind:'butt',x:b.x-X.range,y:b.y,dir:0}]}}
  // (the nearest the fire where all of it is fit: ground a tent could stand on, out of a wood, clear of the tents and the picket
  //  lines, nothing standing on it or in the bowman's way: pad px about its things)
  static ground(c,L){const X=DRILL.camp,far=(P,d)=>q=>P.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>=d),tents=far(L,X.tent),lines=far(Picket.of(c,L).flatMap(l=>[l,...l.mounts]),X.clear);
    const fit=q=>tents(q)&&lines(q)&&tAt(Math.floor(q.x/TILE),Math.floor(q.y/TILE))!==T_FOREST&&CampSite.tentOk(q.x,q.y);
    for(let r=X.r[0];r<=X.r[1];r+=X.r[2])for(let i=0;i<X.ways;i++){const a=Math.PI/2+(i%2?1:-1)*(i+1>>1)*2*Math.PI/X.ways,g=this.spots(Math.round(c.x+Math.cos(a)*r),Math.round(c.y+Math.sin(a)*r*CAMP_SITE.squash));
      const Q=[...g.props,...g.S],x0=Math.min(...Q.map(q=>q.x))-X.pad,x1=Math.max(...Q.map(q=>q.x))+X.pad,y0=Math.min(...Q.map(q=>q.y))-X.pad,y1=Math.max(...Q.map(q=>q.y))+X.pad;
      if(Q.every(fit)&&Router.reach(c,g)&&!WorldArt.standing(x0,y0,x1,y1).some(e=>e.box[0]<=x1&&e.box[2]>=x0&&e.box[1]<=y1&&e.box[3]>=y0))return g}
    return null}
  // (onto the map's list: your camp's ground, its things always, its men by day; a holding's men by day: quarters.js)
  static draw(ents,cam,c,L){const g=this.of(c,L);if(!g)return;for(const p of g.props)ents.push({x:p.x,y:p.y,nf:1,st:inSight(p.x,p.y),f:()=>this.prop(p,cam)});this.men(ents,cam,g.men)}
  static men(ents,cam,men){const a=this.seen();if(a>0)for(const u of men)if(inSight(u.x,u.y)){this.ease(u);ents.push(GateFile.figure(u,P,cam,a))}}
  // (one of a ground's things: the 3D view's a model (gfx/siege3d.js drill); the 2D view's drawn, a fine px a px: a straw man on
  //  his post, his arms a crossbar; a straw butt on its stand, its rings to the bowman)
  static prop(p,cam){if(typeof World3D!=='undefined'&&World3D.now&&World3D.siege){World3D.siege.drill(p.kind,p.x,p.y,p.a);return}
    const x=Math.round(p.x-cam.x),y=Math.round(p.y-cam.y),w=1/WORLD_VIEW.fine,C=DRILL.cols,r=(c,a,b,W,H)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,W,H)};
    if(p.kind==='dummy'){r(C.post,-w,-7,2*w,7);r(C.post,-2.5,-5.5,5,w);r(C.straw,-1.5,-6,3,3.5);r(C.dry,-1.5,-6,w,3.5);r(C.straw,-1,-7.5,2,1.5);r(C.cord,-1.5,-4.5,3,w)}
    else{const s=Math.cos(p.a)<0?-1:1,f=s<0?-1.5:1.5-w;r(C.post,-s*2.5,-3,w,3);r(C.post,-w,-2,2*w,2);r(C.dry,-1,-7.5,2,6);r(C.straw,-.5,-8,1,7);r(C.white,f,-6.5,w,4);r(C.red,f,-5.5,w,2)}}
}
onWorld(()=>Drill.lay.clear());
