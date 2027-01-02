'use strict';
// Clicking a town, enemy, site or wild game you already stand beside opens it at once, without walking away and back (a party:
// a click opens its ring, Approach, Follow, Look; a double click meets it at once, ui/input.js partyRing).
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
try{
 const t=T,G=t.G,P=t.P,W=t.W;try{localStorage.clear()}catch(e){}
 const done=()=>{while(G.mode==='perk')t.act('perk',G.perkOffer[0])};
 t.act('begin','soldier');W.critters=[];W.lords=[];
 // (the buildings' own taps, behind HOLD_SPOTS.taps since the badges took them over (the owner, 2026-12-21): on for the checks of
 // that way, off again for the badges' way at the end)
 const HS=t.HOLD_SPOTS;HS.taps=true;
 // (nobody else wanders by: workers, patrols, caravans and refugees come and go at random and would take the click)
 const reset=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.town=null;G.site=null;P.tx=null;W.folk=[];W.patrols=[];W.caravans=[];W.refugees=[]};
 // a real click on the canvas, at a world position: pressed, then let go (it acts as it is let go: ui/ring.js); on the screen where
 // that point is drawn, up by its land's lift (a click picks the ground the pointer shows: input.js liftGround; the owner, 2026-11-16)
 const click=(wx,wy)=>{t.drawWorld();const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),x=r.left+(wx-G.cam.x)*r.width/t.VW,y=r.top+(wy-t.liftAt(wx,wy)-G.cam.y)*r.height/t.VH;
   cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,pointerType:'mouse',bubbles:true}));cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,pointerType:'mouse',bubbles:true}))};
 // town: leave it, stay close, click it again
 const ash=t.townBy('Ashford');reset();P.x=ash.x;P.y=ash.y+12;G.lastTown=ash;t.updateWorld(.01);ok(G.mode==='world','standing at a town you just left does not reopen it by itself');
 {reset();G.lastTown=null;P.x=ash.x-8;P.y=ash.y+3;P.tx=ash.x+80;P.ty=ash.y+3;G.chase=null;t.updateWorld(.01);ok(G.mode==='world'&&P.tx!=null,'riding past a holding on your way elsewhere does not open it');
  P.tx=null;t.updateWorld(.01);ok(G.mode==='town'||G.mode==='besiege'||G.mode==='dialog','stopping at it does ('+G.mode+')');t.hidePanel();G.mode='world';G.modal=false}
 click(ash.x,ash.y);ok(G.mode==='town'&&G.town.ref===ash,'clicking it opens Ashford again');t.act('leave');done();
 // a click on a far town still just walks there
 reset();const far=t.TOWNS.find(x=>Math.hypot(x.x-P.x,x.y-P.y)>200);click(far.x,far.y);ok(G.mode==='world'&&P.tx!=null,'a far town is walked to, not opened');
 // bandits that you fled from
 reset();W.critters=[];W.monsters=[];G.encCool=4;const b={x:P.x+12,y:P.y,n:3,cool:6,t:0,a:0,kind:'bandits'};t.bandits.length=0;t.bandits.push(t.asParty(b));
 click(b.x,b.y-4);const rl=t.ActionRing.now?t.ActionRing.now.items.map(i=>i.label).join():'none',m1=G.mode;click(b.x,b.y-4);
 ok(rl==='Attack,Follow,Look'&&m1==='world'&&!t.ActionRing.now&&G.mode==='dialog'&&(G.enc&&G.enc.ref===b||G.par&&G.par.o===b),'clicking bandits you just fled opens their ring ('+rl+'), a double click re-opens the encounter (or, cornered, their offer to talk) ('+G.mode+' '+(G.enc&&G.enc.kind)+' P.tx '+P.tx+' ptr '+JSON.stringify(G.mouse)+')');t.act('flee');
 // a monster
 reset();t.bandits.length=0;const m={id:'boar',x:P.x+12,y:P.y,hx:P.x,hy:P.y,lv:1,n:2,t:0,a:0,cool:5};W.monsters=[m];click(m.x,m.y-6);ok(G.enc&&G.enc.kind==='monster','clicking a monster beside you starts the fight');t.act('flee');
 // a site you are standing on (at its entrance: world/lotdoors.js LotDoors site)
 reset();W.monsters=[];const s=W.sites.find(x=>x.type==='shrine');s.seen=true;{const e=s.entry()||{x:s.x+6,y:s.y};P.x=e.x;P.y=e.y}G.lastSite=s;t.updateWorld(.01);ok(G.mode==='world','standing on a site you left does not reopen it');
 click(s.x,s.y-4);ok(G.mode==='site'&&G.site===s,'clicking it opens the shrine again');t.act('site-leave');
 // a herd
 reset();const h={crit:true,id:'deer',x:P.x+10,y:P.y,hx:P.x,hy:P.y,n:3,t:0,a:0,dir:1,tire:0,cool:4};W.critters=[h];click(h.x,h.y-4);{const b=t.B;// (a hunt is a world battle of your whole army round the herd, begun by the click: no hunting area to choose, the owner 2026-11-12)
  ok(G.mode==='battle'&&b&&b.hunt,'clicking wild game beside you starts its hunt at once, no window first');if(b&&b.hunt)b.hunt.end();if(G.loot)t.act('lt-leave');Kit.done({world:true})}
 // (livestock is never clicked: it lives in its pasture, drawn with it; a click there finds what stands behind it)
 reset();const cw={crit:true,id:'cow',x:P.x+10,y:P.y,hx:P.x,hy:P.y,n:3,home:'Ashford',t:0,a:0,dir:1,tire:0,cool:4,milked:0};W.critters=[cw];click(cw.x,cw.y-4);ok(G.mode!=='herd'&&t.pickAt(cw.x,cw.y-4)!==cw,'a herd of livestock is not clicked: nothing to buy');
 // a click on something far away walks you there; you meet it only on contact
 // (a holding and a spot off it: beyond where your army reaches it that way (your ring and its town: march.js ringReach), yet in
 // your sight, where a click answers (world.js pickAt), on open ground in plain line of it and on the screen; none: its ring's Approach)
 reset();W.critters=[];G.lastTown=null;const V=t.vis()*1.2-4,ways=[[1,0],[-1,0],[0,1],[0,-1],[.7071,.7071],[-.7071,.7071],[.7071,-.7071],[-.7071,-.7071]];let far2=null,D=0,at=null;
 for(const h of t.TOWNS.filter(x=>x!==ash).sort((p,q)=>Math.hypot(p.x-ash.x,p.y-ash.y)-Math.hypot(q.x-ash.x,q.y-ash.y)).slice(0,12)){for(const [ux,uy] of ways){P.x=h.x+ux*10;P.y=h.y+uy*10;const d=Math.round(t.worldBattleReach(h)+20),x=h.x+ux*d,y=h.y+uy*d;
   if(d<V&&Math.abs(ux*d)<t.VW/2-12&&Math.abs(uy*d)<t.VH/2-12&&t.tAt(Math.floor(x/t.TILE),Math.floor(y/t.TILE))===t.T_OPEN&&t.clearLine(x,y,h.x,h.y)){far2=h;D=d;at=[x,y];break}}if(far2)break}
 const clicked=!!far2;if(!far2){far2=t.TOWNS.find(x=>x!==ash);P.x=far2.x+10;P.y=far2.y;D=Math.round(t.worldBattleReach(far2)+20);at=[far2.x+D,far2.y]}P.x=at[0];P.y=at[1];
 W.patrols=[];W.caravans=[];W.refugees=[];W.folk=[];t.bandits.length=0;W.monsters=[];G.encCool=1e9;// nobody on the road to meet on the way
 if(clicked)click(far2.x,far2.y);else t.approach(far2);ok(G.mode==='world'&&(G.chase===far2||G.chase?.t===far2)&&P.tx!=null,/* (or one of its places, whose icon stands there) */(clicked?'clicking':'approaching')+' a holding '+D+' px away (beyond your reach of it) does not open it, your band walks there');
 for(let i=0;i<400&&G.mode==='world';i++)t.updateWorld(.05);ok(G.mode==='town'||G.mode==='besiege','on arrival it opens ('+G.mode+' '+(G.mode==='dialog'?document.getElementById('panel').textContent.slice(0,160):'')+')');t.hidePanel();G.mode='world';G.modal=false;G.town=null;
 reset();G.encCool=0;const b2={x:P.x+40,y:P.y,n:3,cool:0,t:0,a:0,kind:'bandits',idle:true};t.bandits.length=0;t.bandits.push(t.asParty(b2));
 // (beyond where the armies would meet: their rings touching, march.js worldBattleReach)
 b2.x=P.x+Math.max(40,t.worldBattleReach(t.asParty(b2))+15);ok(!t.clickAt(b2.x,b2.y-4)&&G.mode==='world'&&G.chase===b2,'clicking bandits out of reach ('+Math.round(b2.x-P.x)+' px) starts a chase, not a fight');
 t.frame();
 // structures answer wherever they are drawn: the centre's far corner, a house, a wall piece, but not the open ground beside
 reset();P.troops={};{const tw=t.townBy('Ashford'),c=t.lotCentre(tw),h=tw.lots.find(l=>l.k==='house'),w=tw.lots.find(l=>l.k==='wall');P.x=tw.x;P.y=tw.y+20;
  // (the centre's back: the first of its picture's px from the back of its lot, two px in; a lot is picked by its picture's own px,
  //  the clear ground of its square is ground to walk to: structures.js lotPicHit, the owner, 2026-11-16)
  const back=(()=>{const N=c.n*16,[bx,by,bn]=t.lotDrawBox(c,c.x*16,(c.y+c.n)*16,N);for(let y=Math.ceil(by);y<by+bn-2;y++)for(let x=Math.ceil(bx);x<bx+bn;x++)if(t.lotPicHit(tw,c,x,y)&&t.lotPicHit(tw,c,x,y+2))return[x,y+2];return[c.x*16+3,c.y*16+3]})();
  const spots=[[back[0],back[1],'the back of the centre\u2019s picture'],...(w?[[w.x*16+8,w.y*16+8,'a wall']]:[])];
  ok(spots.every(([x,y])=>t.pickAt(x,y)===tw),'clicking any of a holding\u2019s buildings picks it: '+spots.map(q=>q[2]).join(', '));
  {const hn=tw.lots.filter(l=>l.k==='house').sort((a,b)=>Math.hypot(a.x*16-P.x,a.y*16-P.y)-Math.hypot(b.x*16-P.x,b.y*16-P.y))[0],o=t.pickAt(hn.x*16+8,hn.y*16+8);
   ok(o instanceof t.House&&o.holding===tw,'but a house in sight is its own (world/houses.js): the house')}
  let free=null;for(let r=1;r<12&&!free;r++)for(let i=-r;i<=r&&!free;i++){const x=tw.tx+i,y=tw.ty+r;if(!t.occAt(x,y)&&t.tAt(x,y)===t.T_OPEN)free=[x,y]}
  ok(!free||t.pickAt(free[0]*16+8,free[1]*16+8)!==tw,'but not the open ground beside them')}
 {const c=t.camps().find(k=>!k.cleared);P.x=c.x;P.y=c.y+30;t.reveal();ok(t.pickAt(c.x,c.y-12)===c&&t.pickAt(c.x+16,c.y-12)===c&&t.pickAt(c.x+16,c.y+4)===c&&t.pickAt(c.x-14,c.y-12)!==c,'clicking anywhere on a bandit camp picks it, and not beside it')}
 {const tw=t.TOWNS.find(z=>t.bldLv(z,'farm')>=2&&t.plotsAt(z,'farm',t.bldLv(z,'farm')).length>=3);if(tw){const pl=t.plotsAt(tw,'farm',t.bldLv(tw,'farm')),q=pl[pl.length-1],sp=t.bldSpots(tw).farm;P.x=sp.x;P.y=sp.y+20;
   const o=t.pickAt(q[0]*16+8,q[1]*16+8);ok(o&&o.est&&o.k==='farm'&&o.town===tw.name,'clicking the furthest field of '+tw.name+'’s farmland picks the estate')}}
 // with the badges (HOLD_SPOTS.taps off, the default; the owner, 2026-12-21: "Remove clicking at building that popup the menu. We
 // use icons right?" and "I cannot click at holding"): no building opens a window of its own; one with a badge answers as its badge
 // (its centre the hall's, a shop's house its shop's, an estate's field its estate's), its gate and its other houses as the holding;
 // a house your quest leads to still does (it has no badge)
 HS.taps=false;reset();{const tw=t.townBy('Ashford'),H=t.HoldSpots,c=t.lotCentre(tw),BL=H.byLot(tw),hn=tw.lots.find(l=>l.k==='house'&&l.st==='built'&&!BL.has(l)),sh=[...BL].find(([l,o])=>l.k==='house');P.x=tw.x;P.y=tw.y+20;
  const what=o=>o===tw?'holding':o?.mapKind==='holdspot'?o.t.name+':'+o.k:o instanceof t.House?'house':o?.est?'estate':(o?.mapKind||'ground'),mid=l=>[(l.x+l.n/2)*16,(l.y+l.n/2)*16];
  const at=[[tw.x,tw.y+2,'its gate','holding'],[...mid(c),'its centre',tw.name+':keep'],...(hn?[[...mid(hn),'a house','holding']]:[]),...(sh?[[...mid(sh[0]),'its '+sh[1].k+'\'s house',tw.name+':'+sh[1].k]]:[])];
  const got=at.map(([x,y,n,want])=>[n,want,what(t.pickAt(x,y))]),bad=got.filter(([n,w,g])=>w!==g);
  ok(!bad.length&&at.length>=3,'with the badges: '+got.map(([n,w,g])=>n+' → '+g).join(', '));
  const ft=t.TOWNS.find(z=>t.bldLv(z,'farm')>=2&&t.plotsAt(z,'farm',t.bldLv(z,'farm')).length>=3);
  if(ft){const pl=t.plotsAt(ft,'farm',t.bldLv(ft,'farm')),q=pl[pl.length-1],sp=t.bldSpots(ft).farm;P.x=sp.x;P.y=sp.y+20;const o=t.pickAt(q[0]*16+8,q[1]*16+8);ok(what(o)===ft.name+':farm'&&o.picks().est,'a field of '+ft.name+'’s farm answers as its farm\'s badge, walked to as the estate ('+what(o)+')');
   // (and, reached, opens that building's window alone (the owner, 2027-01-02: "fix the estate interaction to only building info not all town info"))
   G.mode='world';G.modal=null;t.interact(o);ok(G.mode==='dialog'&&G.est?.k==='farm'&&!G.town,'reached, its farm\u2019s own window opens, not '+ft.name+'\u2019s ('+G.mode+', '+(G.est?.k||G.town?.ref.name)+')');t.act('dlg-close');G.est=null;P.x=tw.x;P.y=tw.y+20}
  const q=t.Quest.make('visit',tw,null,{to:{town:tw.name,lot:'house',i:0},title:'See the widow',text:'Call on her.'});q.accept();const h=t.pickAt(q.to.x,q.to.y-4);
  ok(h instanceof t.House&&h.quests().includes(q),'but a house your quest leads to does');P.quests.splice(P.quests.indexOf(q),1)}
 // map movers face the way they go, not toward you: a lord walking away from you shows its back, and keeps facing that way when it stops
 {const l={x:P.x+40,y:P.y};t.faceDir(l);l.x+=3;ok(t.faceDir(l)===1,'a lord walking away from you (east of you, going east) faces east');l.x-=6;ok(t.faceDir(l)===-1,'and turns when it turns back');ok(t.faceDir(l)===-1,'and keeps that way standing still');
  l.fight=true;l.dir=1;ok(t.faceDir(l)===1,'in a fight it faces its foe')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
