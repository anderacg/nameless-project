'use strict';
// What an assault fought by the dice leaves on a holding's wall (world/scars.js Scars.storm; the owner, 2026-12-27, asked whether
// broken walls come after a siege: only one fought on the map left them): a holding taken by a lord's siege or your auto-resolved
// assault has its gate broken and a breach by it, others battered; one that held is battered by trebuchets alone. The stretches are
// the fight's own, so the next assault finds the gap where the map shows it. No dice drawn; none on a holding with no ring; none
// left on one whose last wall is lost.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,SC=t.Scars,X=t.SETTLEMENT.scar,E=t.SIEGE_ENGINE,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on];
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;t.RING_FIGHT.on=f},same=(a,b)=>a.length===b.length&&a.every(q=>b.includes(q));
 try{
  set([true,true,true,true]);Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const hs=t.TOWNS.filter(z=>t.TownWall.of(z)),plan=z=>t.TownWall.of(z).plan;
  // ---- every ring: fallen, held with trebuchets, held without
  {let bad=[],draws=0;const r0=Math.random;Math.random=()=>{draws++;return r0()};
   try{for(const z of hs){const p=plan(z),from=t.TownWall.camp(z,{x:z.x+90,y:z.y+400})||z,run=(n,f)=>{delete z.scar;SC.storm(z,from,n,f);return z.scar},whole=t.RingWorks.curtain(p).map(s=>s.w);
     const none=run(0,false),held=run(2,false),fell=run(0,true),again=JSON.stringify(run(0,true)),big=run(3,true);
     const st=a=>whole.filter(w=>w.every(q=>(a||[]).includes(q)));
     if(none||held.gate||held.holes||st(held.hurt).length!==2||!fell.gate||fell.holes!==X.least||st(fell.at).length!==X.least||!same(st(fell.at).flat(),fell.at)||JSON.stringify(fell)!==again||big.holes!==Math.min(3,X.holes)
      ||fell.hurt.some(q=>fell.at.includes(q))||p.gates.filter(g=>SC.down(p,fell,g)).length!==1||!SC.holes(p,fell).size||!/gate lies broken and its .* wall is breached/.test(SC.line(z)))bad.push(z.name);delete z.scar}}finally{Math.random=r0}
   ok(hs.length>5&&!bad.length&&!draws,hs.length+' rings: fallen, one gate broken and '+X.least+' stretch down, a trebuchet a stretch more; held, battered by trebuchets alone; the same each time, no dice drawn ('+(bad.join(', ')||'none wrong')+')')}
  // ---- a lord's siege by the dice
  const h=hs.find(z=>z.owner&&z.owner!=='player'&&t.wallOf(z)>=2&&!t.hostileTo(z.owner)&&plan(z).gates.some(g=>g.side==='S')),p=plan(h),L=W.lords.find(l=>l.fac!==h.owner),own=h.owner,w0=t.wallOf(h),g0=h.gar;
  const lay=(troops,sd)=>{W.lords=[L];t.Timed.of(h);delete h.scar;Object.assign(L,{inside:null,state:'siege',tgt:h.name,troops,sd,dead:false,fight:null,cool:0,...t.TownWall.camp(h,{x:h.x,y:h.y+400})})};
  {h.gar=40;lay(['hum_levy'],3);t.resolveSiege(L,h);const a=h.scar;lay(['hum_levy'],E.days);t.resolveSiege(L,h);const b=h.scar;
   ok(h.owner===own&&!a&&b&&!b.gate&&!b.holes&&b.hurt.length>0,'a lord beaten back: no mark after 3 days, a battered stretch after '+E.days+' (a trebuchet)')}
  {h.gar=1;lay(Array(60).fill('hum_knight'),4);t.resolveSiege(L,h);const s=h.scar;
   ok(h.owner===L.fac&&s&&s.gate&&s.holes===1&&t.wallOf(h)===w0-1&&SC.holes(plan(h),s).size>0,h.name+' falls to '+L.name+': '+SC.line(h));
   const rec=JSON.parse(JSON.stringify(h.saveRec()));delete h.scar;h.loadRec(rec);ok(JSON.stringify(h.scar)===JSON.stringify(s),'saved with the holding and read back')}
  // ---- the next assault finds that gap, and no other
  {const s=JSON.parse(JSON.stringify(h.scar)),g=plan(h).gates.find(q=>q.side==='S'),[gx,gy]=plan(h).px(g.x+g.w/2,g.y+g.h/2);{const r=t.partyRoster(P);r.add('hum_foot',8);r.add('archer',4)}
   h.gar=8;t.Timed.of(P,'hostile').extend(h.owner,60);Kit.world();Kit.goTo(gx,gy+56);P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');Kit.engage();
   const w=t.B.works,down=w.secs.filter(q=>q.down).flatMap(q=>q.w),cur=t.RingWorks.curtain(plan(h)),live=w.secs.filter(q=>!q.ward);
   ok(cur.length===live.length&&cur.every((c,i)=>same(c.w,live[i].w)&&same(c.tiles,live[i].tiles)&&c.side===live[i].side),'the plan\'s stretches are the fight\'s own ('+cur.length+')');
   ok(same(down,s.at)&&w.gates.filter(q=>q.open&&!q.ward).length===1&&w.open,'stormed again: open where the map shows it ('+down.length+' tiles), its gate too');
   t.B=null;t.fieldDone();P.siege=null;Kit.world()}
  // ---- your assault by the dice
  {const z=hs.find(o=>o!==h&&o.owner&&o.owner!=='player'&&t.wallOf(o)>=2);t.Timed.of(P,'hostile').extend(z.owner,60);W.lords=[];const go=(n,gar)=>{delete z.scar;P.troops={hum_knight:n};z.gar=gar;P.hp=null;t.vitals();Kit.world();const c=t.TownWall.camp(z,{x:z.x,y:z.y+400});Kit.goTo(c.x,c.y);P.siege={town:z.name,days:E.days};G.bes=z;G.mode='besiege';t.startAssault(z,'siege',true)};
   go(60,1);const s=z.scar;ok(G.capture===z&&s&&s.gate&&s.holes===1,z.name+' stormed by the dice: '+SC.line(z));G.capture=null;P.siege=null;
   go(1,60);const b=z.scar;ok(G.capture!==z&&b&&!b.gate&&!b.holes&&b.hurt.length>0,'beaten back with a trebuchet: '+SC.line(z));
   // ---- a last wall lost leaves nothing to mend; an open village no mark
   z.wall=1;SC.storm(z,z,0,true);const had=!!z.scar;t.breach(z);ok(had&&!!z.scar&&t.wallOf(z)===1,'a palisade stormed still stands, broken where it was, till it is mended');
   const v=t.TOWNS.find(o=>!o.walled());SC.storm(v,P,3,true);ok(!v.scar,v.name+', no walls: no mark')}
  h.gar=g0;
 }finally{set(keep);t.B=null}
});
