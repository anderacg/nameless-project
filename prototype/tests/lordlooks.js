'use strict';
// Each lord his own look (gfx/people.js LORD_LOOK, LordLook; gfx/sprites.js lordDressed; the owner, 2026-12-04: "Make heroes,
// companions, lords has more unique look on their unit sprites"): a lord rode as his realm's best rider, every lord of a realm the
// same figure. Now each of the named twenty wears his portrait's look (his hair, his helm or none, his armour, his cape, his mount's
// coat), his realm's colour a band on his arm; one of no list (a successor) a look of his realm's, by his house; the same on the map,
// in a window and in a fight; every other figure as it was.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,CF=t.CharFigure;Kit.begin('soldier',1);Kit.clear();Kit.world();
 const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.join(','),lords=W.lords.filter(l=>!l.dead&&t.LORD_LOOK.named[t.lordListed(l.name)]);
 const rider=l=>t.dressedIn(null,()=>t.unitSprite(t.lordUnit(l),0,false,0,0,false,false,l.look().col));
 // ---- the named: each his own, none his realm's rider
 const seen=new Map();for(const l of lords){const s=t.CharFigure.sprite(l,0);seen.set(px(s),l.name)}
 ok(lords.length===20&&seen.size===20,'the twenty named lords: twenty figures, no two alike ('+lords.length+' lords, '+seen.size+' figures)');
 ok(lords.every(l=>px(t.lordDressed(l,()=>t.dressedIn(null,()=>t.unitSprite(t.lordUnit(l),0,false,0,0,false,false,l.look().col))))!==px(rider(l))),'none of them his realm\'s rider');
 {const by=f=>lords.filter(l=>l.fac===f).map(l=>t.LordLook.of(l).own);
  ok(['vale','karn','sylvan','horde','salt'].every(f=>new Set(by(f).map(o=>o.hair+o.helm+o.outer+o.coat)).size===4),'in each realm the four differ in their hair, helm, armour or mount');}
 {const a=lords.find(l=>/Aldric/.test(l.name)),L=t.lordDressed(a,()=>t.spriteLook(t.lordUnit(a),0,false,0));
  ok(L.helm==='circlet'&&L.hair==='grey'&&L.beard==='grey'&&L.coat==='horseW'&&L.cloth&&L.cloth.cloth==='#c85a1c'&&L.band&&L.tabard===false,'Lord Aldric as painted: a gold circlet on grey hair, a grey beard, a white horse, a long orange cape lined cream; the Vale\'s colour on his arm')}
 {const b=lords.find(l=>/Borka/.test(l.name)),g=lords.find(l=>/Ironjaw/.test(l.name)),c=lords.find(l=>/Cass/.test(l.name));
  ok(t.LordLook.of(b).braid&&t.LordLook.of(g).jaw&&t.lordDressed(c,()=>t.spriteLook(t.lordUnit(c),0,false,0)).helm==='hat','their own pieces: '+b.name+'\'s braid, Grukk\'s iron jaw, the Admiral\'s hat')}
 // ---- one of no list: his realm's, by his house
 {const l=lords.find(x=>x.fac==='karn'),nm=l.name,hs=l.house;l.name='Thane Nobody';l.house='hTest';
  try{const s=t.LordLook.of(l),R=t.LORD_LOOK.realm.karn;
   ok(s&&!t.LORD_LOOK.named[l.name]&&R.helm.includes(s.own.helm)&&R.coat.includes(s.own.coat)&&R.cape.includes(s.cape.cloth),'a lord of no list (a successor): one of his realm\'s helms, capes and mounts ('+s.own.helm+', '+s.cape.cloth+', '+s.own.coat+')');
   const s2=t.LordLook.of({...l,name:'Thane Other',fac:'karn'});ok(s2.own.helm===s.own.helm&&s2.cape.cloth===s.cape.cloth,'his house\'s look: another of the same house the same');
   ok(px(CF.sprite(l,0))!==px(rider(l)),'his figure his own, not the rider\'s')}finally{l.name=nm;l.house=hs}}
 // ---- in a fight: the lord his figure; his men their kind's
 {const ally=W.lords.find(l=>l.fac==='vale'&&!l.dead),enemy=W.lords.find(l=>l.fac==='karn'&&!l.dead);
  for(const l of [ally,enemy]){l.inside=null;l.dead=false}ally.troops=['hum_spear'];enemy.troops=['dw_clan','dw_clan'];
  G.enc={kind:'lord',ref:enemy,list:enemy.troops.slice(),allies:[ally],foes:[]};t.startBattle({enemies:enemy.troops.slice(),tournament:false,lv:2});
  const lu=t.B.units.filter(u=>u.unit&&u.unit.role==='lord'),eu=lu.find(u=>u.unit.o===enemy),plain=t.B.units.find(u=>u.type==='dw_clan');
  ok(lu.length===2&&eu&&px(t.actorSprite(eu,0))!==px(t.actorSprite({...eu,unit:null},0)),'in a fight: '+enemy.name+' in their own look, not the realm\'s rider ('+lu.length+' lords on the field)');
  ok(plain&&t.actorSprite(plain,0)===t.actorSprite({...plain},0)&&!t.DRESS.lord,'the soldiers their kind\'s figures, no lord\'s look left over');
  G.enc=null}
 // ---- off: every lord his realm's rider again
 {const L=t.LORD_LOOK,l=lords[0];L.on=false;try{ok(px(t.lordDressed(l,()=>t.dressedIn(null,()=>t.unitSprite(t.lordUnit(l),0,false,0,0,false,false,l.look().col))))===px(rider(l)),'LORD_LOOK off: his realm\'s rider, as before')}finally{L.on=true}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
