'use strict';
// A siege in the battle test bench (battle/lab.js LabSiegeSetup, battle/siegeworks.js SiegeField; the owner, 2026-12-03: "can we have
// a test map for the seige"): type 'siege' (walls, ram, engines, place) normalized and checked; its preset storms a stone castle's
// wall, the left side before it, the right's shooters on its wall-walk, the gate shut, the ram and a trebuchet out; it is fought
// to its end and the campaign comes back as it was; each wall its kind; the form's Battle choice shows its own and reads them back.
Kit.suite(({ok,info})=>{const t=T,L=t.BattleLab,D=t.DevConsole,P=t.P,G=t.G;Kit.begin('soldier',1);G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();
 const rejects=(fn,label)=>{let failed=false;try{fn()}catch(e){failed=true}ok(failed,label)};
 const base={leftGroups:[{type:'hum_foot',count:20}],rightGroups:[{type:'hum_bow',count:8},{type:'hum_foot',count:8}],deploy:false,paused:true,ai:true,seed:7};
 {const c=L.validate({...base,type:'siege'});ok(JSON.stringify(c.type)===JSON.stringify({kind:'siege',walls:2,ram:true,engines:0,place:'castle'}),"'siege' alone: stone walls, the ram built, no trebuchets, a castle ("+JSON.stringify(c.type)+')')}
 rejects(()=>L.validate({...base,type:{kind:'siege',walls:0}}),'walls 0 (none to storm) is refused');
 rejects(()=>L.validate({...base,type:{kind:'siege',engines:4}}),'more than 3 trebuchets is refused');
 rejects(()=>L.validate({...base,type:{kind:'siege',place:'hamlet'}}),'a holding of a kind with no walls is refused');
 const player=JSON.stringify(P.troops);
 // (the preset: a stone castle stormed, the ram and one trebuchet)
 const pre=L.builtins().find(p=>p.config.type.kind==='siege');ok(!!pre,'a built-in siege preset ('+(pre&&pre.name)+')');
 L.start({...pre.config,deploy:false,paused:true,ai:true});const b=t.B,w=b&&b.works;
 ok(!!w&&w.kind==='stone'&&w.ram&&!w.open&&w.engines.length===1,'the assault on a stone wall: its gate shut, the ram and one trebuchet ('+(w&&w.kind)+')');
 ok(/Test battle/.test(b.env.text)&&/walls of/.test(b.env.text),'told as a test at the walls: '+b.env.text.slice(0,60)+'…');
 const left=b.units.filter(u=>u.team===0&&u.hp>0),arc=b.units.filter(u=>u.team===1&&u.hp>0&&/bow/.test(u.type));
 ok(left.every(u=>u.x<w.x0),'the stormers stand before the wall (all west of x '+w.x0+')');
 ok(arc.length&&arc.every(u=>u.x>=w.x0-1&&u.x<=w.x1+1),'the defenders\' shooters man its wall-walk ('+arc.length+')');
 ok(b.holds&&b.units.every(u=>!u.mount||u.dismounted),'everyone on foot, the defenders holding their posts');
 let n=0;while(!L.session.result&&n<40){L.step(600);n++}
 info('over after '+t.B.t.toFixed(1)+' s: '+L.session.result+'; the gate '+(w.open?'broken':'standing')+', left '+t.B.units.filter(u=>u.team===0&&u.hp>0).length+', right '+t.B.units.filter(u=>u.team===1&&u.hp>0).length);
 ok(!!L.session.result,'fought to its end ('+L.session.result+')');
 L.exit();ok(!t.B&&G.mode==='world'&&JSON.stringify(P.troops)===player&&!P.siege,'the campaign back as it was: no battle, your troops untouched, no siege of yours');
 // (each wall its kind; a palisade with no ram: ladders only)
 for(const [walls,kind] of [[1,'stake'],[3,'great']]){L.start({...base,type:{kind:'siege',walls,ram:walls>1,engines:0}});const v=t.B.works;
  ok(v.kind===kind&&v.ram===(walls>1)&&!v.engines.length,'walls '+walls+': a '+kind+' wall'+(walls>1?', the ram':', ladders only'));L.exit()}
 // (the form: Battle's Siege shows its own choices and reads them back)
 D.show('battle');const f=D.root.querySelector('[data-dev-battle]'),box=f.querySelector('[data-lab-siege]');
 D.applyBattleConfig({...base,type:'field'});ok(box.hidden,'an open field: no siege choices');
 D.applyBattleConfig({...base,type:{kind:'siege',walls:3,ram:false,engines:2,place:'city'}});const r=D.readBattleForm();
 ok(!box.hidden&&JSON.stringify(r.type)===JSON.stringify({kind:'siege',walls:3,ram:false,engines:2,place:'city'}),'a siege: its choices shown and read back ('+JSON.stringify(r.type)+')');
 f.elements.btype.value='bridge';f.elements.btype.dispatchEvent(new Event('change',{bubbles:true}));ok(box.hidden&&D.readBattleForm().type==='bridge','Battle changed to a bridge: the siege choices hidden');
 D.close();
});
