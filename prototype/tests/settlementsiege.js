'use strict';
// The assault on a holding's own plan (battle/siegeworks.js SiegeWorks o.plan, scene/settlement.js SiegePlan; the owner, 2026-12-05:
// the siege fought on the holding's own walls and streets): the gate you camped at is the one you storm, its wall across the field
// with the town behind it as you walked it (its streets open, each building where it stands, the keep big, the standard in its
// court), the other three sides of its ring rock; the field as wide as the approach and the plan, as tall as the plan and the
// battle's bars need; the defenders posted on open ground; the gate broken, your men go in by its street. From another side the
// plan is turned. What an assault leaves stays (Scars): the gate broken and the wall brought down are remembered on the holding, saved,
// told on its page and drawn in its streets, the gate weaker when that side is stormed again, mended after SETTLEMENT.scar.days.
// SETTLEMENT.siege off: the wall across an open yard, as before.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.SETTLEMENT,SW=t.SIEGE_WALL,on0=SW.on,fs0=t.FIELD_SIZES.on,sg0=X.siege,B=()=>t.B,cs=t.TERRAIN.cs;
 try{
  SW.on=true;t.FIELD_SIZES.on=true;X.siege=true;Kit.begin('soldier',1);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('archer',8);r.add('hum_levy',24)}
  const h=t.TOWNS.find(z=>z.kind==='city'&&z.owner&&z.walled()&&t.SettlementLayout.of(z).gates.length>1),lay=t.SettlementLayout.of(h);t.Timed.of(P,'hostile').extend(h.owner,60);
  const D={N:[0,-60],S:[0,60],W:[-60,0],E:[60,0]};
  const assault=side=>{Kit.world();Kit.goTo(h.x+D[side][0],h.y+D[side][1]);P.siege={town:h.name,days:7};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');const b=B();if(b&&b.ready)t.beginFight();return B()};
  const done=()=>{t.B=null;t.fieldDone();P.siege=null;Kit.world()};
  // ---- the field and the wall
  const s1=lay.gates[0].side,b=assault(s1),w=b.works,M=w.map;
  ok(!!M&&M.side===s1&&M.lay===lay,'camped '+t.SIDE_N[s1]+' of '+h.name+', its '+t.SIDE_N[s1]+' gate is stormed, on its own plan ('+(M&&M.side)+')');
  ok(t.BW===(X.approach+SW.thick+lay.core-2)*cs&&w.R1-w.R0+1===lay.core&&w.c0===X.approach,'the field: the approach, the wall and the plan wide ('+t.BW+' px), the wall as long as the plan ('+(w.R1-w.R0+1)+' rows of '+lay.core+')');
  const gr={y:M.gate};ok(w.g0===M.off+gr.y-1&&w.g1===w.g0+SW.gate-1,'its gate where the plan has it (rows '+w.g0+'–'+w.g1+', the plan\'s '+(M.off+gr.y)+'–'+(M.off+gr.y+1)+')');
  ok(/at its \w+ gate/.test(b.env.text),'told which gate: '+b.env.text.slice(0,48)+'…');
  // ---- the town behind it
  ok(w.houses.length===lay.blds.length&&!w.houses.some(q=>q.out)&&w.houses.filter(q=>q.big).length===1,'each building of the plan stands on the field ('+w.houses.length+'), its keep big, none left out');
  {const T2=b.terrain,K=t.TKIND;let shut=0,open=0,streets=0;for(let r=0;r<T2.R;r++)for(let c=w.c1+1;c<T2.C;c++){const k=T2.kind[r*T2.C+c],ins=M.inside(c,r);if(ins&&M.kind(c,r)===t.S_PATH){streets++;if(k===K.rock)shut++}if(!ins&&k!==K.rock)open++}
   ok(streets>200&&!shut&&!open,'behind the wall: its streets open ('+streets+' cells, '+shut+' shut), all that is not inside its ring rock ('+open+' open)')}
  {const f=w.flag,kp=w.houses.find(q=>q.big),gy=(w.gy0+w.gy1)/2,len=t.wayLen({x:w.x1+24,y:gy},{x:f.x,y:f.y});
   ok(Math.hypot(f.x-(kp.x+kp.w/2),f.y-(kp.y+kp.h/2))<10*cs&&isFinite(len)&&len<3*t.BW,'the standard in the keep\'s court, a way to it from behind the gate ('+Math.round(len)+' px)')}
  {const T2=b.terrain,them=b.units.filter(u=>u.team===1&&u.hp>0),bad=them.filter(u=>u.x>w.x1&&T2.kindAt(u.x,u.y)===t.TKIND.rock).length,walk=them.filter(u=>u.x>=w.x0&&u.x<=w.x1).length,mine=b.units.filter(u=>u.team===0&&u.hp>0);
   ok(them.length>0&&!bad&&walk>0&&mine.every(u=>u.x<w.x0),'the defenders posted: '+walk+' on the wall-walk, the rest on the town\'s open ground ('+(them.length-walk)+', '+bad+' on rock); your men before the wall')}
  ok(w.ladders.length===SW.ladders&&w.stairs.length>0&&w.stairs.every(r=>M.inside(w.c1+1,r)),'ladders up ('+w.ladders.length+'), stairs down onto the town\'s ground ('+w.stairs.length+')');
  // ---- the gate broken: in by its street
  {const gy=(w.gy0+w.gy1)/2,from={x:w.x0-40,y:gy},to={x:w.flag.x,y:w.flag.y},shut=t.wayLen(from,to);w.breach();const open=t.wayLen(from,to),straight=Math.hypot(to.x-from.x,to.y-from.y);
   ok(w.open&&isFinite(open)&&open<shut&&open<straight*1.8,'the gate broken, a way in by its street to the keep\'s court ('+Math.round(open)+' px, '+Math.round(straight)+' straight; shut: '+(isFinite(shut)?Math.round(shut)+' by the ladders':'none')+')')}
  const box1=w.houses.map(q=>q.x+','+q.y).join(';');done();
  // ---- from another side: the plan turned
  const s2=lay.gates[1].side,b2=assault(s2),w2=b2.works;
  ok(w2.map&&w2.map.side===s2&&w2.houses.map(q=>q.x+','+q.y).join(';')!==box1&&w2.houses.length===lay.blds.length,'camped '+t.SIDE_N[s2]+' of it: its '+t.SIDE_N[s2]+' gate, the same town turned');
  // ---- what the first assault left
  const SC=t.Scars,sc=SC.of(h);ok(!!sc&&sc.side===s1&&sc.gate&&w2.hp===w2.hp0,'the broken '+t.SIDE_N[s1]+' gate is remembered on '+h.name+'; its '+t.SIDE_N[s2]+' gate stands whole');
  {const sec=w2.secs.find(q=>!q.tower&&!q.down);w2.collapse(sec);const s3=SC.of(h);ok(s3.side===s2&&s3.holes===1&&!s3.gate,'a stretch of the '+t.SIDE_N[s2]+' wall brought down: the newest side stormed is the one remembered ('+JSON.stringify(s3)+')')}
  done();
  ok(/wall is breached/.test(SC.line(h))&&new RegExp('day '+(G.day+X.scar.days)).test(SC.line(h)),'told on its page: '+SC.line(h));
  {const rec=h.saveRec(),keep=h.scar;delete h.scar;h.loadRec(rec);ok(JSON.stringify(h.scar)===JSON.stringify(keep),'saved with the holding and read back')}
  {const S2=t.genTown(h,s2);let err='';try{t.sceneCv(S2)}catch(e){err=e.message}ok(!err&&S2.in.side===s2,'its streets draw with the breach by that gate'+(err?': '+err:''))}
  {const b4=assault(s2),w4=b4.works,cracked=w4.secs.filter(q=>!q.tower&&q.hp<q.hp0).length;ok(cracked===1&&w4.hp===w4.hp0,'stormed again on that side: the breached stretch stands cracked ('+cracked+'), at '+X.scar.wall+' of its strength');w4.breach();done();
   const b5=assault(s2),w5=b5.works;ok(w5.hp===Math.round(w5.hp0*X.scar.gate)&&!w5.open,'and its gate, broken since, at '+X.scar.gate+' of its strength ('+w5.hp+' of '+w5.hp0+')');done()}
  {const d0=G.day;G.day+=X.scar.days;ok(!SC.of(h)&&!h.scar&&SC.line(h)==='','mended after '+X.scar.days+' days');G.day=d0}
  // ---- a castle and a fort have theirs; the switch off
  for(const k of ['castle','fort']){const c=t.TOWNS.find(z=>z.kind===k&&z.owner&&z.walled());if(!c)continue;t.Timed.of(P,'hostile').extend(c.owner,60);Kit.world();Kit.goTo(c.x,c.y+60);P.siege={town:c.name,days:3};G.bes=c;G.mode='besiege';t.startAssault(c,'siege');if(B()&&B().ready)t.beginFight();const v=B().works;
   ok(!!v.map&&v.map.S===t.SettlementLayout.of(c).core&&v.map.S<=X.size[k]&&v.houses.length===t.SettlementLayout.of(c).blds.length,'a '+k+'\'s assault on its plan ('+c.name+', '+v.map.S+' tiles, '+v.houses.length+' buildings)');done()}
  X.siege=false;{const b3=assault(s1),w3=b3.works;ok(!w3.map&&w3.c0===Math.round(t.BW*SW.x/cs),'SETTLEMENT.siege off: the wall across an open yard, as before');done()}
 }finally{SW.on=on0;t.FIELD_SIZES.on=fs0;X.siege=sg0;t.B=null}
});
