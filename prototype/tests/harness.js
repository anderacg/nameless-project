'use strict';
// Loads tests/kit.js (the shared helpers) and tests/<suite>.js, runs its RUN(), and the suite writes results into <pre id="OUT"> for run-tests.sh to read.
window.ERR=[];
addEventListener('error',e=>ERR.push(e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
// T.name reads any top-level game binding by name, including let/const ones that change (T.B, T.bandits)
window.T=new Proxy({},{get:(_,k)=>(0,eval)(String(k))});
// Older execution fixtures refer to a tactical role, not a particular persistent army formation.
// Resolve that role to a real ID; explicitly supply an empty fixture control when a case injects soldiers later.
function testGroup(role){
  const side=role.startsWith('e_')?'foe':role.startsWith('a_')?'ally':'player',kind=role.replace(/^[ea]_/,''),b=T.B;
  const found=Object.values(b.groups).find(g=>g[side]&&g.role===kind);if(found)return found.id;
  const id='fixture_'+role;b.groups[id]=new T.BattleControl(id,side==='foe'?1:0,{[side]:true,role:kind,name:kind,ax:100,ay:300});return id;
}
(()=>{
  const suite=new URLSearchParams(location.search).get('test'),s=document.createElement('script');
  const fail=m=>{const d=document.createElement('pre');d.id='OUT';d.textContent=m;document.body.appendChild(d)};
  s.src='tests/'+suite+'.js';
  // suites that just want out of an encounter call act('flee'): there it calls the fight off, as it always did; the real
  // escape (odds, being caught) is tested on its own through flee() (tests/flee.js)
  s.onload=()=>{try{const act0=(0,eval)('act');window.__act0=act0;(0,eval)('act=function(a,arg){if(a==="flee"&&G.enc){G.enc.mine=true;G.enc.noFlee=false;if(G.enc.ref)delete G.enc.ref.sab;G.enc.foes=[]}return __act0(a,arg)}');
    const seed=new URLSearchParams(location.search).get('seed');if(seed!==null&&/^\d+$/.test(seed))Math.random=T.seeded(+seed);
    // (world battles on, as in the game (the owner, 2026-10-30): an encounter on the map is fought in the map's own circle; a suite of the
    // battle screen's own rules (setup.js BattleSetup's field: caves, sieges, tournaments, the lab) says so first, window.ARENA=true)
    T.G.quietEvents=true;(0,eval)('WORLD_BATTLE.on=!window.ARENA;BIDE.on=false;DELVE.on=false;BDEPLOY.on=false;BAUTO.on=false;CASUAL.on=false;TERRAIN.on=false;FOG.on=false;BEAST_TACTICS.on=false;PHYSICS.on=false;DISMOUNT.on=false;FIELD.rest.on=false;DEFENCE.on=false;DUEL.on=false;ARENA_BOUT.on=false;JOUST.on=false;JOSTLE.on=false;AUDIO.on=false;FIELD_SIZES.on=false;EXITS.on=false;COMMAND_POWERS.on=false;AMBIENT.on=false;LOADING.sync=true;WORLD_KEEP.on=false;ART_KEEP.on=false;HUMBLE_START.on=false;INTERIOR.on=false;MARCH_RING.draw=true;TOWN_WALL.on=false;GATES.on=false;LORD_AUDIENCE.on=false;PROVINCE.on=false;WEATHER.on=false;DISCOVER.on=false;SEAMLESS.on=false;SURRENDER.on=false;DROPS.on=false;DEATH.on=false;DICE.on=false;KNACK.on=false;DETECT_SKILL.on=false;SEEN_FADE.on=false;SIEGE_FRONTS.stage.stop=false;SUPPLY_LINES.on=false;KEEP_FIGHT.on=false;LANDING.on=false');RUN();// (no soldier gives himself up (the older fights as they were): tests/surrender.js turns it on; no supply lines (a siege camp never hungry, no lord standing on a line, as the older suites drive their sieges): tests/supplylines.js turns them on; no stop to plan at a castle's inner ward (the fight held till you resume it; the older suites run it through): tests/wardfronts.js turns it on; every detection eye shown, unlearned (data/tree.js DETECT_SKILL): tests/detectskill.js turns it on; no dice shown over the screen (they wait for a click or a key): tests/dice.js turns them on; no weather (the old way: the frost's snow, clear elsewhere; nothing slowed, drawn or saved): tests/weather.js turns it on; no discovery (every place's name known, nothing saved): tests/discovery.js turns it on; no seamless battles (every encounter's window and muster, as the older suites drive them): tests/seamless.js turns them on; no ambient life (its birds and critters are drawn only, from its own PRNG, but the older pixel tests see the map as it was): tests/ambient.js turns it on; terrain: the older suites see today's flat field; tests/terrain.js turns it on; no fog of war: tests/battlefog.js turns it on; beasts as before, no pack tactics: tests/beastai.js turns them on; no unit physics (instant steps, the old charge push): tests/physics.js turns it on; no dismount (riders keep their horses, the older fingerprints as they were): tests/dismount.js turns it on; no sound: tests/audio.js turns it on; today's field, its size by the screen, and your edge and theirs the only ways off it: tests/fieldsize.js turns sizes and exits on; no commander powers: tests/commandpowers.js turns them on; long work (a new game, a load) runs at once, in order, with no overlay, and saves are plain JSON, never gzipped: loading.js, save.js; tests/loading.js and tests/worldsave.js turn it off)
    // Assertions are synchronous. Once the report exists, stop animating the finished scene while Chrome waits to dump it.
    if(document.getElementById('OUT'))window.requestAnimationFrame=()=>0;
  }catch(e){fail('EXC '+e.message+'\n'+e.stack)}};
  s.onerror=()=>fail('FAIL no suite named '+suite);
  // the test kit first (tests/kit.js: the shared helpers, Kit.*), then the suite
  const kit=document.createElement('script');kit.src='tests/kit.js';
  kit.onload=()=>document.body.appendChild(s);kit.onerror=()=>fail('FAIL the test kit (tests/kit.js) did not load');
  document.body.appendChild(kit);
})();
