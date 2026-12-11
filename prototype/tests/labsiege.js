'use strict';
// A siege in the battle test bench (battle/lab.js LabSiegeSetup; the owner, 2026-12-03: "can we have a test map for the seige";
// 2026-12-10: "make sure that the seige is only have one battle version so we dont have to make changes to all"): type 'siege'
// (walls, ram, engines, place) normalized and checked; its preset storms a real castle of the world, the siege's own fight on the
// map at its ring (battle/ringworks.js RingWorks), the left side before its gate, the right's shooters on its walk, the gate shut,
// the ram and a trebuchet out; the world stands still round it; it is fought to its end and the campaign comes back as it was (the
// holding's walls and what the fight left on it too); each wall its kind, the holding's own where it has them; the form's Battle
// choice shows its own and reads them back.
Kit.suite(({ok,info})=>{const t=T,L=t.BattleLab,D=t.DevConsole,P=t.P,G=t.G,TW=t.TOWN_WALL,keep={tw:TW.on,te:t.TERRAIN.on,fs:t.FIELD_SIZES.on};
 try{TW.on=true;t.TERRAIN.on=true;t.FIELD_SIZES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();
 const rejects=(fn,label)=>{let failed=false;try{fn()}catch(e){failed=true}ok(failed,label)};
 const base={leftGroups:[{type:'hum_foot',count:20}],rightGroups:[{type:'hum_bow',count:8},{type:'hum_foot',count:8}],deploy:false,paused:true,ai:true,seed:7};
 {const c=L.validate({...base,type:'siege'});ok(JSON.stringify(c.type)===JSON.stringify({kind:'siege',walls:2,ram:true,engines:0,place:'castle'}),"'siege' alone: stone walls, the ram built, no trebuchets, a castle ("+JSON.stringify(c.type)+')')}
 rejects(()=>L.validate({...base,type:{kind:'siege',walls:0}}),'walls 0 (none to storm) is refused');
 rejects(()=>L.validate({...base,type:{kind:'siege',engines:4}}),'more than 3 trebuchets is refused');
 rejects(()=>L.validate({...base,type:{kind:'siege',place:'hamlet'}}),'a holding of a kind with no walls is refused');
 // (what the test may touch, to see it back as it was)
 const castle=t.TOWNS.filter(h=>h.kind==='castle').sort((a,b)=>a.name.localeCompare(b.name))[0],w0=Object.getOwnPropertyDescriptor(castle,'wall'),sc0=JSON.stringify(castle.scar||null),march=t.MARCH_ARMIES.get(P),
   still=()=>JSON.stringify({lords:t.W.lords.map(l=>[l.x,l.y,l.troops.length]),gar:t.TOWNS.map(h=>h.gar),day:G.day}),world=()=>JSON.stringify({p:[P.x,P.y,P.troops,P.siege],s:still(),view:[t.BVW,t.BVH],seen:t.seenSave()}),before=world(),calm=still();
 // (the preset: a stone castle stormed, the ram and one trebuchet)
 const pre=L.builtins().find(p=>p.config.type.kind==='siege');ok(!!pre,'a built-in siege preset ('+(pre&&pre.name)+')');
 L.start({...pre.config,deploy:false,paused:true,ai:true});const b=t.B,w=b&&b.works,a=b&&b.world;
 ok(!!a&&w instanceof t.RingWorks&&w.t===castle&&t.wallOf(castle)===2&&w.kind==='stone'&&a.sealed,'the siege\'s own fight on the map, at '+castle.name+'\'s ring, its walls stone for the test ('+(w&&w.kind)+'; its own '+(w0?t.WALL_N[w0.value]:'none set')+')');
 ok(w.ram&&!w.open&&w.engines.length===1&&!b.muster&&!b.deploy,'its gates shut, the ram and one trebuchet out; no forming up');
 ok(t.seenAt(castle.x,castle.y)&&t.seenAt(a.x-a.span*.4,a.y)&&t.seenAt(a.x+a.span*.4,a.y)&&t.seenAt(a.x,a.y-a.span*.4)&&t.seenAt(a.x,a.y+a.span*.4),'its field known, as to a camp before its walls');
 ok(/Test battle/.test(b.env.text)&&/walls of/.test(b.env.text),'told as a test at the walls: '+b.env.text.slice(0,60)+'…');
 const left=b.units.filter(u=>u.team===0&&u.hp>0),arc=b.units.filter(u=>u.team===1&&u.hp>0&&/bow/.test(u.type));
 ok(left.length===60&&left.every(u=>!w.within(u)&&!w.high(u.x,u.y)&&a.inside(u)),'the '+left.length+' stormers stand before the ring, inside the fight\'s field');
 ok(arc.length&&arc.some(u=>w.high(u.x,u.y))&&arc.every(u=>w.high(u.x,u.y)||w.within(u)||u.residentHidden),'the defenders\' shooters man its wall ('+arc.filter(u=>w.high(u.x,u.y)).length+' of '+arc.length+' on the walk)');
 ok(b.holds&&b.units.every(u=>!u.mount||u.dismounted),'everyone on foot, the defenders holding their posts');
 let n=0;while(!L.session.result&&n<40){L.step(600);n++}
 info('over after '+t.B.t.toFixed(1)+' s: '+L.session.result+'; the gate '+(w.open?'broken':'standing')+', left '+t.B.units.filter(u=>u.team===0&&u.hp>0).length+', right '+t.B.units.filter(u=>u.team===1&&u.hp>0).length);
 ok(!!L.session.result,'fought to its end ('+L.session.result+')');
 ok(still()===calm,'the world stood still round it: no lord moved, no garrison changed, no day passed');
 L.exit();const w1=Object.getOwnPropertyDescriptor(castle,'wall');
 ok(!t.B&&G.mode==='world'&&world()===before&&!P.siege,'the campaign back as it was: no battle, your troops and place untouched, no siege of yours');
 ok(JSON.stringify(w1)===JSON.stringify(w0)&&JSON.stringify(castle.scar||null)===sc0&&t.MARCH_ARMIES.get(P)===march,'and '+castle.name+'\'s walls and scars as they were ('+t.WALL_N[t.wallOf(castle)]+'), your march army too');
 // (each wall its kind: the holding's own where one has them, a palisade with no ram ladders only)
 for(const [walls,place,kind] of [[1,'fort','stake'],[3,'city','great']]){L.start({...base,type:{kind:'siege',walls,ram:walls>1,engines:0,place}});const v=t.B.works;
  ok(v.t.kind===place&&t.wallOf(v.t)===walls&&v.kind===kind&&v.ram===(walls>1)&&!v.engines.length,'walls '+walls+' ('+place+', '+v.t.name+'): a '+kind+' wall'+(walls>1?', the ram':', ladders only'));L.exit()}
 // (the form: Battle's Siege shows its own choices and reads them back)
 D.show('battle');const f=D.root.querySelector('[data-dev-battle]'),box=f.querySelector('[data-lab-siege]');
 D.applyBattleConfig({...base,type:'field'});ok(box.hidden,'an open field: no siege choices');
 D.applyBattleConfig({...base,type:{kind:'siege',walls:3,ram:false,engines:2,place:'city'}});const r=D.readBattleForm();
 ok(!box.hidden&&JSON.stringify(r.type)===JSON.stringify({kind:'siege',walls:3,ram:false,engines:2,place:'city'}),'a siege: its choices shown and read back ('+JSON.stringify(r.type)+')');
 f.elements.btype.value='bridge';f.elements.btype.dispatchEvent(new Event('change',{bubbles:true}));ok(box.hidden&&D.readBattleForm().type==='bridge','Battle changed to a bridge: the siege choices hidden');
 D.close();
 }finally{if(L.active)L.exit();TW.on=keep.tw;t.TERRAIN.on=keep.te;t.FIELD_SIZES.on=keep.fs;t.Router.holdings()}
});
