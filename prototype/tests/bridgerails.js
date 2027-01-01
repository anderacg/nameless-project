'use strict';
// A bridge's rails hold along the whole bridge as drawn (the owner, 2026-12-24: "Recheck bridge collision"; world/router.js RAILS,
// railsRead, railKeep, railBand; world/map.js ledgeOk; world/townwalls.js TownWall.offDeck): past its tiles too, over its run-ons and
// the 3D view's longer ramps, on a brook's small bridge and beside a moat's deck. In both views: nobody of a band finds an open cell on a
// rail, its middle is open from end to end, one walks over it both ways and round to its sides and back, never through a rail nor
// stuck; the way over each bridge is still there; nobody on a brook's bridge wades.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,WA=t.WorldArt,TL=t.TILE,W3=t.WORLD3D,V=t.World3D,on0=W3.on,st0=V.state;Kit.begin('soldier',3);Kit.clear();Kit.world();try{
 const r=t.sceneRes(),BR=t.waysOf(WA.ensure()).bridges,C=t.CHUNK;
 for(const b of BR)if(!b.pr||b.picR!==r){for(const s of [-1,0,1])WA.chunk(Math.max(0,Math.min(WA.cols-1,Math.floor((b.mx+s*b.ux*40)/C))),Math.max(0,Math.min(WA.rows-1,Math.floor((b.my+s*b.uy*40)/C))));b.pic=t.bridgePic(b,r)||{none:true};b.picR=r}
 const ground=(x,y)=>{const g=new t.MarchGround(P,[{x:x-60,y:y-60},{x:x+60,y:y+60}]);const f=(u,v)=>g.grid.cost[Math.floor((v-g.y)/4)*g.grid.C+Math.floor((u-g.x)/4)]>0;
  // (its cell's middle, where the band's ground asks)
  f.mid=(u,v)=>[g.x+(Math.floor((u-g.x)/4)+.5)*4,g.y+(Math.floor((v-g.y)/4)+.5)*4];return f};
 // (the 3D view has no models here: its band's ground read by the rule itself)
 const open3=(x,y)=>{const k=Math.floor(y/TL)*t.MW+Math.floor(x/TL);return t.walkTile(k)&&!t.bridgeSide(k)&&!t.deckOut(x,y)};
 // (the 3D library, for the footings a yard's models give in the 3D view: a stable's range)
 if(!window.THREE){const req=new XMLHttpRequest();req.open('GET',W3.lib,false);req.send();(0,eval)(req.responseText)}
 for(const view of [2,3]){W3.on=view===3;if(view===3)V.state='ready';else V.state=st0;t.holdShut(true);ok(t.footView()===view,'the '+view+'D view');
  const leaks=[],shut=[],stuck=[],through=[],join=new Set();let n=0,walks=0,past=0;
  for(const b of BR){if(!b.pr||b.diag)continue;n++;const p=view===3?t.BridgeSpan3D.profile(b):b.pr,lo=p.lo/p.r,hi=p.hi/p.r,nm=(b.mx|0)+','+(b.my|0),op=view===3?open3:ground(b.mx,b.my),at=(s,q)=>[b.mx+b.ux*s-b.uy*q,b.my+b.uy*s+b.ux*q];let l=0,m=0,c=0;
   // (a brook's, aslant: a cell whose middle lies on its walk, not on its rail)
   const walk=(x,y)=>{if(!b.small||!op.mid)return false;const [u,v]=op.mid(x,y);return Math.abs((v-b.my)*b.ux-(u-b.mx)*b.uy)<4};
   for(let s=lo+1.5;s<hi-1.5;s+=1.5){c+=2;for(const q of [-5.6,5.6])if(op(...at(s,q))&&!walk(...at(s,q)))l++;if(!op(...at(s,0)))m++}
   if(m)shut.push(nm+': '+m);
   const Z=[...new Set([...t.RAILS.at.values()].flat())].filter(z=>Math.hypot(z.x-b.mx,z.y-b.my)<40),joined=Z.some(z=>z.open[0]||z.open[1]);if(joined)join.add(nm);else if(l>Math.max(2,c*(b.small?.25:.06)))leaks.push(nm+(b.small?' small':'')+': '+l+' of '+c);
   const spot=(s,q)=>{const o=t.wayOpenSpot(...at(s,q));return o},A=spot(lo-24,0),B=spot(hi+24,0),runs=[[A,B],[B,A]];
   for(const [s,F] of [[lo+4,B],[hi-4,A]])for(const q of [-24,24]){const S=spot(s,q);runs.push([S,F],[F,S])}
   for(const [a,z] of runs){walks++;const o={x:a.x,y:a.y};let i=0,bad=0;for(;i<900&&Math.hypot(o.x-z.x,o.y-z.y)>2;i++){const x0=o.x,y0=o.y;if(!t.Router.travel(o,{x:z.x,y:z.y},1.5)){i=900;break}
      const s=(o.x-b.mx)*b.ux+(o.y-b.my)*b.uy,q=Math.abs((o.y-b.my)*b.ux-(o.x-b.mx)*b.uy);if(s>lo+1&&s<hi-1&&q>4.6&&q<6.5)bad++;if(Math.hypot(o.x-x0,o.y-y0)<.01){i=900;break}}
     if(i>=900)stuck.push(nm+' '+[a.x-b.mx|0,a.y-b.my|0]+' to '+[z.x-b.mx|0,z.y-b.my|0]);if(bad&&!b.small&&!joined)through.push(nm+': '+bad);past+=i<900}}
  ok(n>8&&!leaks.length,view+'D: the rails of '+n+' bridges shut to a band along all they are drawn (but where a road joins by the side)'+(leaks.length?': open '+leaks.join('; '):''));
  if(join.size)info(view+'D: a road joins them by their side, their rail open there: '+[...join].join(' '));ok(!shut.length,view+'D: their middles open end to end'+(shut.length?': shut '+shut.join('; '):''));
  ok(!stuck.length,view+'D: '+walks+' walks over them and round to their sides, all there'+(stuck.length?': not '+stuck.slice(0,5).join('; '):''));
  ok(!through.length,view+'D: none through a rail'+(through.length?': '+through.join('; '):''));
  // (you, set off for a mark on a bridge or past it from beside its ends: there, or as near as its rails let you stand, and never held
  // for good at a corner; the owner, 2026-12-31: "Character stuck at bridge corner")
  const held=[];let marks=0;
  for(const b of BR){if(!b.pr)continue;const p=view===3?t.BridgeSpan3D.profile(b):b.pr,lo=p.lo/p.r,hi=p.hi/p.r,at=(s,q)=>[b.mx+b.ux*s-b.uy*q,b.my+b.uy*s+b.ux*q];
   for(const e of [-1,1]){const E=e<0?lo:hi;for(const [ds,q] of [[-6,9],[-6,-9],[4,8],[4,-8],[-3,14],[-3,-14]])for(const [gs,gq] of [[12,0],[25,2],[hi-lo+14,0]]){
     const a=at(E-e*ds,q),z=at(E-e*gs,gq),k=Math.floor(a[1]/TL)*t.MW+Math.floor(a[0]/TL);if(!t.walkTile(k)||t.deckOut(a[0],a[1])||t.waterBand(k)>=1)continue;
     P.x=a[0];P.y=a[1];t.ROUTES.delete(P);marks++;let i=0,still=0,d=0;
     for(;i<700&&still<25;i++){d=Math.hypot(z[0]-P.x,z[1]-P.y);if(d<2)break;const x=P.x,y=P.y,ok=t.heroStep(z[0]-P.x,z[1]-P.y,d,Math.min(d,.6));still=Math.hypot(P.x-x,P.y-y)<.02?still+1:0;if(still&&!ok&&d<5)break}
     if(i>=700||still>=25)held.push((b.mx|0)+','+(b.my|0)+' from '+[ds,q]+' to '+[gs,gq]+', '+d.toFixed(1)+' px short')}}}
  ok(marks>300&&!held.length,view+'D: '+marks+' marks set on and past the bridges from beside their ends, none leaves you standing'+(held.length?': '+held.length+' do, '+held.slice(0,4).join('; '):''))}
 W3.on=on0;V.state=st0;t.holdShut(true);
 // ---- on a brook's small bridge one stands on its deck, wet water under it or not
 {const S=BR.filter(b=>b.small&&b.pr);let wade=0,on=0,c=0;for(const b of S)for(let s=b.pr.lo/b.pr.r+1;s<b.pr.hi/b.pr.r-1;s++){const g=t.WorldGround.at(b.mx+b.ux*s,b.my+b.uy*s,{});c++;if(g.onDeck)on++;if(t.wadeAt(b.mx+b.ux*s,b.my+b.uy*s,g))wade++}
  if(S.length)ok(on===c&&!wade,'on a brook\'s small bridge he stands on its deck, wading nowhere ('+S.length+' bridges, '+wade+' of '+c+' wading)');else info('no small bridge here')}
 // ---- a moat's deck: beside it nobody walks, along it the way in is open
 {let decks=0,beside=0,cut=[];const at=t.TownWall.moats().at;for(const h of t.TOWNS){const R=t.TownWall.of(h);if(!R||!R.plan.moat||R.plan.moat.dry)continue;for(const q of t.TownWall.art(h,R)){if(q.part!=='bridge'||Math.min(q.w,q.h)<=3)continue;decks++;
    const lie=q.w>q.h,x=q.x+q.w/2,y=q.y+q.h/2,L=(lie?q.w:q.h)/2,op=ground(x,y);for(let s=-L+2;s<L-2;s+=2){const m=lie?[x+s,y]:[x,y+s];const k=Math.floor(m[1]/TL)*t.MW+Math.floor(m[0]/TL);if(at[k]!==1)continue;if(!op(...m))cut.push(h.name+' '+(s|0));for(const d of [-6.6,6.6])if(op(...(lie?[x+s,y+d]:[x+d,y+s])))beside++}}}
  if(decks)ok(!beside&&!cut.length,'beside the '+decks+' moat decks no way over the water, along them all open'+(beside?': '+beside+' cells open beside':'')+(cut.length?': shut '+cut.slice(0,5).join('; '):''));else info('no moat deck here')}
 ok(!ERR.length,'no runtime errors');
 }finally{W3.on=on0;V.state=st0;t.holdShut(true)}
});
