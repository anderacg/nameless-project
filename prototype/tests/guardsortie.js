'use strict';
// The guards who come out beside you (world/guardtalk.js GuardTalk.sortie; the owner, 2026-12-21: "The defenders seem to stuck and
// not attack enemy"): they come out of a door of their holding (its gate nearest the fight, an open holding's hall door:
// battle/worldbattle.js DoorOut.gate), never made among its houses; among several armies their army is in the fight once they are
// out (stepIn: its captain thinks), so they go at the foe; your own men down, they fight on and win.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W;
 Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const z=t.TOWNS.find(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&!t.hostileTo(z.owner)&&(z.gar|0)>=8);
 ok(!!z,'an open holding at peace with you, its garrison 8 or more: '+(z&&z.name));
 Kit.goTo(z.x+12,z.y+30);
 const band=t.asParty({kind:'bandits',troops:Array(3).fill('militia'),x:P.x+20,y:P.y,t:0,a:0,idle:true,cool:9,n:3});t.bandits.length=0;t.bandits.push(band);
 W.lords=[];W.patrols=[];W.monsters=[];W.fights=[];P.troops={hum_foot:2};G.aid={t:z,ref:band};
 t.startEncounter({kind:'party',ref:band,n:3,list:band.troops.slice(),band:'bandits',mine:true});
 const al=(G.enc?.allies||[]).find(a=>a.kind==='garrison'&&a.src===z),c=t.lotCentre(z);
 ok(al&&al.door&&Number.isFinite(al.door.x)&&Number.isFinite(al.door.y)&&(!c||Math.hypot(al.door.x-(c.x+c.n/2)*t.TILE,al.door.y-(c.y+c.n/2)*t.TILE)<=(c.n+2)*t.TILE),'the guards of '+z.name+' come out of its hall\'s door ('+(al&&al.door?Math.round(al.door.x)+', '+Math.round(al.door.y):'none')+')');
 if(!t.B)t.act('fight');const b=t.B;ok(!!b&&!!b.world,'a fight on the map');if(!b)return;
 G.modal=false;t.hidePanel();for(let i=0;i<400&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();b.paused=false;b.sides.activate();
 const guards=()=>b.units.filter(u=>u.sourceArmy===al),foeHp=()=>b.units.filter(u=>u.team!==0&&!guards().includes(u)).reduce((a,u)=>a+Math.max(0,u.hp),0);
 ok(!!b.gateOut&&guards().length&&guards().every(u=>u.waiting),'held at the door, out of it one by one ('+guards().length+')');
 for(let i=0;i<60&&guards().some(u=>u.waiting);i++)t.updateBattle(.05);
 const R=b.sides.records.find(r=>r.force===al||r.owner===z);
 ok(guards().every(u=>!u.waiting)&&R&&R.joined&&b.sides.teams().includes(R.team),'out of the door, their army is in the fight (several armies: team '+(R&&R.team)+' of '+b.sides.teams().join(', ')+')');
 for(const u of b.units)if(u.team===0)u.hp=0;t.checkBattleOver();const h0=foeHp();
 for(let i=0;i<600&&!b.over;i++)t.updateBattle(.05);
 info('your army down: the foe\'s health '+h0+' → '+foeHp()+(b.over?', over, '+(b.win?'won':'lost'):''));
 ok(b.over&&b.win||foeHp()<h0*.5,'your men down, the guards go at the bandits and beat them ('+(b.over?b.win?'won':'lost':'still fighting')+')');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
