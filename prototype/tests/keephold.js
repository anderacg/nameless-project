'use strict';
// The keep holds, by the dice (world/keephold.js KeepHold, KEEP_HOLD; world/realms.js resolveSiege, the lords' day; the owner,
// 2026-12-30: "Fix", to "When an army or a lord storms an enemy holding without you, it still takes it whole"): a lord storms a
// walled holding's walls by the dice and its men shut themselves in the keep. The siege goes on against it: thrown back from the
// stair, the stair taken, its stores gone, the siege broken; too few to hold it, you inside it, or the rule off: it falls whole.
// (Your armies' storm: tests/armysiege.js. Your own stand in one: tests/keepstand.js.)
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,H=t.KEEP_HOLD,F=t.KEEP_FIGHT,KH=t.KeepHold,rnd=Math.random,on0=H.on,f0=F.on,w0=t.TOWN_WALL.on,d0=G.day;
 let sd=11;const dice=()=>(sd=sd*16807%2147483647)/2147483647;// (the dice, the same each run)
 const cast=(a,b)=>{let i=0;return()=>i<2?[a,b][i++]:dice()},high=()=>cast(.999,0),low=()=>cast(0,.999);// (the stair's two throws: the stormers', the holders'; then the dice)
 try{
  F.on=t.TOWN_WALL.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();G.quietEvents=true;
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&!z.gone),own=h.owner,v=t.TOWNS.find(z=>!z.walled()&&z.owner&&!z.gone),
   Ls=W.lords.filter(l=>!l.dead&&l.fac!==own),L=Ls[0],A=W.lords.find(l=>!l.dead&&l.fac===own),nm=t.KeepFight.name(h);
  const host=(n,k='hum_knight')=>Array(n).fill(k);
  const besiege=(l,troops,z=h)=>Object.assign(l,{inside:null,state:'siege',tgt:z.name,x:z.x,y:z.y+90,troops,cool:0,fight:null,sd:9,dead:false,with:null});
  // (the holding as it stood: its owner, a garrison of g, no one inside, no one before it, its keep's record gone)
  const fresh=(g=30)=>{for(const l of W.lords){if(l.tgt===h.name&&l.state==='siege')l.state='rest';if(l.inside===h.name)l.inside=null}h.owner=own;h.gar=g;if(W.keeps)delete W.keeps[h.name];P.stay=null;P.siege=null;for(const k of ['sacked','turmoil'])t.Timed.of(h).clear(k)};
  P.x=h.x+4000;P.y=h.y;info(h.name+' ('+h.kind+', wall '+t.wallOf(h)+') of '+own+'; '+L.name+' of '+L.fac+' to storm it; its '+nm);
  // ---- who shuts himself in
  fresh(30);besiege(L,host(120));
  {const n=Math.min(F.most,Math.round(30*F.share));ok(KH.shut(h)&&h.gar===n&&KH.on(h)&&KH.of(h).day===G.day&&KH.of(h).owner===own,'a garrison of 30, its walls won: '+n+' shut themselves in ('+F.share+' of them, '+F.most+' at most)');
   ok(KH.holders(h).length===n&&KH.left(h)===H.days,'they hold it, '+H.days+' days at most');ok(!KH.shut(h),'no second shutting of a keep that holds')}
  fresh(8);besiege(L,host(120));ok(!KH.shut(h)&&!KH.on(h)&&h.gar===8,'a garrison of 8: too few (fewer than '+F.least+'), it falls whole');
  if(A){fresh(8);besiege(L,host(120));const a0={...A};Object.assign(A,{inside:h.name,state:'rest',tgt:h.name,troops:host(10,'hum_levy'),dead:false});
   ok(KH.shut(h)&&KH.on(h)&&A.troops.length<10&&A.troops.length>0&&A.inside===h.name,'the same with '+A.name+' inside: he holds it, what the walls left him of his men ('+A.troops.length+' of 10)');
   ok(KH.holders(h).length===Math.min(F.most,h.gar+A.troops.length),'his men among its holders');Object.assign(A,a0)}
  fresh(30);besiege(L,host(120));P.stay={town:h.name};ok(!KH.shut(h),'you staying inside, the walls left to the garrison: whole, as before');P.stay=null;
  P.siege={town:h.name,days:1};ok(!KH.shut(h),'your own siege of it: your storm\'s rule, not this');P.siege=null;
  H.on=false;ok(!KH.shut(h),'KEEP_HOLD.on false: none');H.on=true;F.on=false;ok(!KH.shut(h),'KEEP_FIGHT.on false (no keeps at all): none');F.on=true;
  if(v){besiege(L,host(120),v);ok(!KH.shut(v),'no walls, no keep ('+v.name+')');L.state='rest'}
  // ---- a lord's storm by the dice
  fresh(30);besiege(L,host(400));Math.random=dice;t.resolveSiege(L,h);Math.random=rnd;
  ok(h.owner===own&&KH.on(h)&&L.state==='siege'&&L.tgt===h.name&&h.gar<=F.most&&L.troops.length<400,'400 knights storm '+h.name+': its walls fall, it does not: '+h.gar+' hold the '+nm+', his siege goes on ('+L.troops.length+' of his left)');
  ok(!!t.Scars.of(h),'the storm\'s marks on its walls');
  ok(/KeepHold\.on\(t\)\)\{KeepHold\.day\(l,t\)/.test(t.worldDay.toString()),'his next days are the keep\'s, not the walls\' again (realms.js)');
  // (too weak for the stair: thrown back)
  {const g=h.gar,k=L.troops;L.troops=host(10,'hum_levy');G.day++;info('the stair: ten levies '+t.power(t.KeepStand.stormers(L.troops,g))+' x'+t.lordTac([L]).toFixed(2)+' against '+g+' holders '+t.power(KH.holders(h))+' x'+H.mul);Math.random=low();KH.day(L,h);Math.random=rnd;
   ok(h.owner===own&&KH.on(h)&&h.gar<g&&h.gar>=1&&L.troops.length<=10,'ten levies at the stair: thrown back, the holders worn ('+g+' to '+h.gar+')');L.troops=k}
  // (strong: the hall his, the holding with it)
  {const n0=L.troops.length;G.day++;Math.random=high();KH.day(L,h);Math.random=rnd;ok(h.owner===L.fac&&!KH.on(h)&&L.state!=='siege'&&!(W.keeps||{})[h.name]&&L.troops.length<n0,'his knights at the stair: the hall is his, '+h.name+' falls to the '+L.fac+'; the stair cost him '+(n0-L.troops.length)+' of '+n0)}
  // (its stores gone)
  fresh(30);besiege(L,host(400));Math.random=dice;t.resolveSiege(L,h);L.troops=host(6,'hum_levy');G.day+=H.days;ok(KH.spent(h),'day '+H.days+' of it: its stores gone');KH.day(L,h);Math.random=rnd;
  ok(h.owner===L.fac&&!KH.on(h),'it yields to six levies');
  // ---- relieved
  fresh(30);besiege(L,host(400));Math.random=dice;t.resolveSiege(L,h);Math.random=rnd;const g1=h.gar;ok(KH.on(h),'stormed again, the '+nm+' holding');
  L.state='rest';ok(!KH.on(h)&&!(W.keeps||{})[h.name]&&h.owner===own&&h.gar===g1,'he beaten or gone from the walls: '+h.name+' is saved, its garrison the keep\'s '+g1);
  // ---- too few: whole, as it always was
  fresh(6);besiege(L,host(400));Math.random=dice;t.resolveSiege(L,h);Math.random=rnd;ok(h.owner===L.fac&&!KH.on(h),'a garrison of 6 stormed: it falls whole');
  // ---- saved
  fresh(30);besiege(L,host(400));KH.shut(h);{const s=JSON.parse(JSON.stringify(KH.save()));W.keeps={};ok(!KH.on(h),'(its record gone)');KH.load(s);ok(KH.on(h)&&KH.of(h).day===G.day,'saved and loaded: it holds yet');KH.load(null);ok(!KH.on(h)&&KH.save()===undefined,'nothing saved where no keep holds')}
  fresh(30);L.state='rest';
 }finally{Math.random=rnd;H.on=on0;F.on=f0;t.TOWN_WALL.on=w0;G.day=d0;P.stay=null;P.siege=null}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
