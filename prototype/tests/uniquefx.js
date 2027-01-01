'use strict';
// the named weapons' own effects (gfx/uniquefx.js; the owner, 2027-01-01: "Make sure unique weapons have their own unique effects"):
// each of them a swing and a blow no other has, a plain weapon none, whoever holds it; drawn only, the fight the same with them or not
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,F=t.UNIQUE_FX,U=t.UniqueFx,LOOK=t.UNIQUE_LOOK,S=t.Sparks;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;t.WORLD_BATTLE.on=true;
 const ids=Object.keys(F.by),named=Object.keys(t.ITEMS).filter(k=>t.ITEMS[k].slot==='weapon'&&t.weaponFinish(k,t.ITEMS[k])===k);
 ok(ids.length===6&&ids.every(k=>t.ITEMS[k]?.slot==='weapon'&&LOOK[k]?.swing&&LOOK[k]?.hit),'six named weapons, each with a swing and a blow of its own ('+ids.join(', ')+')');
 ok(named.every(k=>F.by[k]),'every weapon drawn with a shape of its own is among them ('+named.length+')');
 ok(ids.every(k=>F.by[k].bits.every(([b])=>F.bits[b])&&(!F.by[k].held.shed||F.bits[F.by[k].held.shed[0]])),'what flies off each is a kind in the table');
 {const look=ids.map(k=>String(LOOK[k].swing)+LOOK[k].hit),bits=ids.map(k=>F.by[k].bits.map(b=>b[0]).join());ok(new Set(look).size===6&&new Set(bits).size===6,'no two alike: the swing, the blow, what flies')}
 const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_bow:2};const e=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+70,y:P.y,cool:0});G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});
 const B=t.B,c=t.ctx,hero=B.hero,foe=B.units.find(u=>u.team),pal=B.units.find(u=>!u.team&&u!==hero),rnd0=Math.random,gear0={...P.gear};
 const clear=()=>{B.vfx=[];B.slashes=[];S.list.length=0;t.FXP.length=0;U.list.length=0;U.held.clear()};
 const swing=(shape='arc')=>{B.slashes.push({kind:shape,x:hero.x,y:hero.y-6,a:0,life:.2,max:.2,arc:1,r:60,w:2,dir:1,area:7,col:'255,255,255'});t.battleEvent('swing',{u:hero,c:{shape,arc:1,dir:1},a:0,r:60,n:0})};
 const ink=fn=>{const N=['fill','stroke','fillRect'],old=N.map(n=>c[n]),out=[];N.forEach((n,i)=>c[n]=function(...a){out.push(n+':'+c.fillStyle+':'+c.globalCompositeOperation);return old[i].apply(this,a)});try{fn()}finally{N.forEach((n,i)=>c[n]=old[i])}return out};
 const arm=id=>{P.gear.weapon=id;P.gear.offhand=null;hero.look=null};
 // ---- a plain weapon: the swing everyone's
 {arm('sword2' in t.ITEMS?'sword2':gear0.weapon);clear();swing();t.vfxHit(hero,foe,20);ok(t.uniqueArm(hero)===null&&!U.list.length&&t.FXP.some(p=>p.k==='trail'),'a plain weapon has none, its trail as ever')}
 // ---- each in your hero's hands
 const inks=[];for(const id of ids){arm(id);clear();swing();const sw=U.list.slice(),own=U.own.has(B.slashes[0]),trail=t.FXP.some(p=>p.k==='trail');for(let i=0;i<10;i++){t.vfxStep(.01);U.step()}
  const a=ink(()=>U.air());clear();t.vfxHit(hero,foe,20);const hit=U.list.filter(p=>p.k===1),bits=S.list.filter(p=>p.S&&Object.values(F.bits).includes(p.S)).length;for(let i=0;i<12;i++){t.vfxStep(.01);U.step()}const b=ink(()=>{U.ground();U.air()});
  ok(sw.length===1&&own&&!trail&&a.length>3&&hit.length===1&&hit[0].u===foe&&bits>4&&b.length>3,t.ITEMS[id].n+': its swing ('+a.length+' strokes) in place of the plain one, its blow ('+b.length+') on the one struck, '+bits+' bits');
  ok(!a.concat(b).some(q=>q.startsWith('fillRect')),t.ITEMS[id].n+': no square in it');inks.push([...new Set(a.concat(b))].join())}
 ok(new Set(inks).size===6,'no two in the same colours');
 // ---- gone when it is over; still while the fight is
 {clear();swing();const p=U.list[0];U.step();const a0=p.age;U.step();U.step();ok(p.age===a0,'still while the fight is paused');for(let i=0;i<90;i++){t.vfxStep(.0125);U.step();S.step()}ok(!U.list.length&&!S.list.length,'all gone within a second or so')}
 // ---- an arrow or a spell of the same hero: not the weapon's
 {clear();t.vfxHit(hero,foe,20,{arrow:true});t.vfxHit(hero,foe,20,{magic:'fire'});ok(!U.list.length,'an arrow\'s or a spell\'s blow is not the weapon\'s')}
 // ---- the fight's own draws and lists left alone
 {clear();let n=0;const plain=()=>{n=0;Math.random=()=>{n++;return .5};try{clear();swing();t.vfxHit(hero,foe,20);return[n,B.vfx.length,B.slashes.length]}finally{Math.random=rnd0}};const A=plain();F.on=false;const Z=plain();F.on=true;
  ok(JSON.stringify(A)===JSON.stringify(Z),'the same draws by Math.random and the same lists with them or without ('+A+')');
  n=0;Math.random=()=>{n++;return .5};try{U.ground();U.air()}finally{Math.random=rnd0}ok(n===0,'drawn with no Math.random')}
 // ---- light effects, or reduced motion: the swing and the blow, nothing flying
 {const was=t.PREFS.fx?.v,few=U.few;U.few=()=>true;clear();swing();t.vfxHit(hero,foe,20);ok(U.list.length===2&&!S.list.some(p=>Object.values(F.bits).includes(p.S)),'light effects or reduced motion: nothing flies off it');U.few=few}
 // ---- never more than so many
 {clear();for(let i=0;i<80;i++)swing();ok(U.list.length<=F.most,'never more than '+F.most+' at once')}
 // ---- the weapon in his hand: where his model says, glowing, and dropped when he is gone from it
 {arm('dragonfang');clear();const w=B.world,at=i=>({x:w.x0+(hero.x+i*20)/w.scale,y:5+10/w.scale,z:w.y0+hero.y/w.scale});U.holds(hero,5,at);const o=U.held.get(hero);
  ok(o&&Math.abs(o.a[0]-hero.x)<.01&&Math.abs(o.b[0]-hero.x-20)<.01&&Math.abs(o.a[2]-10)<.01,'its glow lies from his hand to its point');ok(ink(()=>U.air()).length>=2,'and is drawn');
  o.at-=1e4;U.step();ok(!U.held.size,'no longer drawn once his model is not');arm(gear0.weapon);U.holds(hero,5,at);ok(!U.held.size,'a plain weapon has no glow')}
 // ---- a companion's, by the gear they hold; a boss's own
 {const keep=pal.unit?.o?.gear;if(pal.unit?.o){pal.unit.o.gear={weapon:'clawblade'};ok(t.uniqueArm(pal)==='clawblade','in anyone\'s hands whose gear it is');pal.unit.o.gear=keep}
  foe.boss={R:t.BOSSES.kinds.banditking||Object.values(t.BOSSES.kinds).find(k=>k.arm)};foe.look=null;const L=t.riderLook(foe);ok(t.uniqueArm(foe)==='kingsblade'&&L.weaponStyle==='kingsblade'&&L.weapon==='sword','the Bandit King carries and strikes with his own saber');delete foe.boss;foe.look=null}
 clear();P.gear=gear0;
});
