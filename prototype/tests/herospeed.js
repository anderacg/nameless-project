'use strict';
// Your hero's pace in a fight (the owner, 2026-11-30: "Make hero speed in battle less"; data/speed.js HERO_SPEED): on foot about 10% over
// a Footman, riding a horse a Squire's; his quicker clock (SPEED.hero) quickens his blows, not his steps. And a hunt's wind (the owner,
// 2026-11-30: "make stamina burn in hunting less"; battle/fatigue.js FATIGUE.hunt): running down game tires your men and hero half as
// fast as a fight, so your band's stamina after a hunt (the average your side ended with) falls half as far.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,H=t.HERO_SPEED,ST=t.ST;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.paused=false;G.speed=1;
 const spd=()=>t.heroStats().spd,q=(a,p)=>{const v=a.slice().sort((x,y)=>x-y);return v.length?v[Math.floor((v.length-1)*p)]:NaN};
 // ---- the numbers: on foot, with boots, riding
 P.gear.mount=null;P.gear.feet=null;const foot=spd();P.gear.feet=t.gearId('boots',2);const boots=spd();P.gear.feet=null;
 P.gear.mount='m_horse';const horse=spd(),mounted=!!t.heroStats().mounted;P.gear.mount='m_courser';const courser=spd();P.gear.mount=null;
 info('your hero\'s battle speed: on foot '+foot.toFixed(1)+', in boots '+boots.toFixed(1)+', on a riding horse '+horse.toFixed(1)+', a courser '+courser.toFixed(1)+'; a Footman '+ST.hum_foot.spd+', a Squire '+ST.hum_squire.spd+', a Mounted Archer '+ST.hum_hbow.spd);
 ok(foot<=ST.hum_foot.spd*1.1+.01&&foot>ST.hum_foot.spd,'on foot your hero is at most 10% faster than a Footman ('+foot.toFixed(1)+' against '+ST.hum_foot.spd+'; was 50)');
 ok(boots>foot,'boots still add their battle speed ('+boots.toFixed(1)+')');
 ok(mounted&&Math.abs(horse/ST.hum_squire.spd-1)<=.05&&courser>horse,'on a riding horse a Squire\'s pace ('+horse.toFixed(1)+' against '+ST.hum_squire.spd+'), a courser faster ('+courser.toFixed(1)+')');
 // ---- on the field: his top pace against his footmen's, his clock's quickness off his steps (HERO_SPEED.clock) and on
 const home={x:P.x,y:P.y};
 const fight=mount=>{t.WORLD_BATTLE.on=false;G.mode='world';G.modal=false;P.x=home.x;P.y=home.y;P.troops={hum_foot:8};P.gear.mount=mount;
  const e=t.asParty({kind:'bandits',troops:['militia','militia','militia','militia'],x:P.x+70,y:P.y,cool:0});W.parties.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};
  t.startBattle({enemies:G.enc.list,tournament:false,deploy:false});const B=t.B;if(B.muster)B.muster.active=false;B.ready=true;B.paused=false;B.speed=1;
  for(const id of t.playerGroups())B.groups[id].charge({run:true});return B};// (every group of yours charges, your hero's too: out of his ranks)
 // (px a battle second, frame by frame: his top (95th of his steps) out of his ranks, the footmen's)
 const tops=mount=>{Math.random=t.seeded(7);const B=fight(mount),fr=1/60,hv=[],fv=[];
  for(let i=0;i<12*60&&t.B===B&&!B.over;i++){const was=new Map(B.units.map(m=>[m,[m.x,m.y]]));t.updateBattle(fr);
   for(const m of B.units){if(m.hp<=0||m.team)continue;const b=was.get(m),d=Math.hypot(m.x-b[0],m.y-b[1])/fr;if(!(d>0))continue;if(m.hero){if(!m.ranks)hv.push(d)}else if(m.type==='hum_foot')fv.push(d)}}
  B.over=true;window.eval('B=null');G.enc=null;return{hero:q(hv,.95),men:q(fv,.95),n:hv.length}};
 const clock=H.clock;
 try{
  const a=tops(null);info('on foot: your hero '+a.hero.toFixed(1)+' px a second at his top ('+a.n+' steps out of his ranks), his footmen '+a.men.toFixed(1));
  ok(a.n>20&&a.hero<=a.men*1.25,'in a fight your hero on foot runs about as fast as his footmen ('+(a.hero/a.men).toFixed(2)+' times; was 1.97)');
  const r=tops('m_horse');info('on a horse: your hero '+r.hero.toFixed(1)+', his footmen '+r.men.toFixed(1)+' ('+(r.hero/r.men).toFixed(2)+' times; a Squire\'s 70 on this grass, riders ×'+t.CLIM_GROUND.grass.mounted+', '+(ST.hum_squire.spd*t.CLIM_GROUND.grass.mounted/ST.hum_foot.spd).toFixed(2)+' a Footman\'s 36)');
  ok(r.n>20&&r.hero/r.men<=ST.hum_squire.spd/ST.hum_foot.spd*1.25&&r.hero>a.hero*1.3,'riding, as fast as a light rider, faster than on foot');
  H.clock=true;const c=tops(null);info('HERO_SPEED.clock on: your hero on foot '+c.hero.toFixed(1)+', his footmen '+c.men.toFixed(1));
  ok(c.hero>a.hero*1.2,'HERO_SPEED.clock on: his quicker clock quickens his steps again ('+(c.hero/a.hero).toFixed(2)+' times, SPEED.hero '+t.SPEED.hero.toFixed(2)+')');
 }finally{H.clock=clock;P.gear.mount=null}
 // ---- a hunt's wind: each spend in a hunt FATIGUE.hunt of a fight's
 {const F=t.FATIGUE,u={team:0,s:t.ST.hum_foot,sta:100,vig:1,x:0,y:0},run=()=>{u.sta=100;t.fatigueStep(u,1,true,false,false,false);return 100-u.sta};let fightRun,huntRun,blow;
  try{window.eval('B={}');fightRun=run();t.B.hunt={};huntRun=run();u.sta=100;t.fatigueCharge(u,1);blow=100-u.sta}finally{window.eval('B=null')}
  ok(Math.abs(huntRun/fightRun-F.hunt)<1e-9&&Math.abs(blow-F.charge*F.hunt)<1e-9,'a second\'s run costs '+fightRun.toFixed(3)+' in a fight, '+huntRun.toFixed(3)+' in a hunt (× FATIGUE.hunt '+F.hunt+'); a charge\'s lump '+blow+' of '+F.charge)}
 // ---- a whole hunt: footmen after deer, its stamina burnt with the table's .5 and with 1 (as before)
 const hunt=k=>{t.FATIGUE.hunt=k;Kit.clear();Kit.world();G.mode='world';G.modal=false;G.paused=false;Math.random=t.seeded(3);
  const h0=Kit.goHome('Ashford');Kit.goTo(h0.x+400,h0.y+350);const tx=Math.floor(P.x/t.TILE),ty=Math.floor(P.y/t.TILE);for(let y=ty-25;y<=ty+25;y++)for(let x=tx-25;x<=tx+25;x++){const i=y*t.MW+x;t.tiles[i]=t.T_OPEN;t.WM.edge[i]=0}
  P.troops={hum_foot:6};P.bsta=100;P.hp=null;t.vitals();P.gear.weapon=t.gearId('sword',2);
  const c=t.asHerd({crit:true,id:'deer',n:4,x:P.x+60,y:P.y,hx:P.x+60,hy:P.y,dir:1,t:5,a:0,cool:0,idle:true});W.critters=[c];t.frame();t.WildHunt.prepare(c);t.frame();
  const b=t.B;if(!b||!b.hunt)return null;t.setAuto(true,true);for(let i=0;i<600&&t.B===b&&!b.over;i++)t.updateBattle(.05);
  document.getElementById('huntEnd').click();const left=P.bsta;if(G.mode==='dialog')t.act('cont');return 100-left};
 const keep=t.FATIGUE.hunt;let now,before;try{now=hunt(keep);before=hunt(1)}finally{t.FATIGUE.hunt=keep}
 info('30 s of a hunt: your band\'s stamina falls '+(now==null?'?':now.toFixed(1))+' (was '+(before==null?'?':before.toFixed(1))+' with FATIGUE.hunt 1)');
 ok(now!=null&&before!=null&&before>5&&now<before*.7,'after a hunt your band\'s stamina falls about half as far as it did ('+(now/before).toFixed(2)+' of it)');
 t.frame();ok(!ERR.length,'no runtime errors');
});
