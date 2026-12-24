'use strict';
// Guards, patrols and garrisons under their own faction's flag (the owner, 2026-12-24: "Recheck guards, patrols, garrison unit flag
// whether they are corresponding with their faction"): every holding's day and night watch, the men on its walls and in its streets, a
// sortie, its garrison in a fight and its guards attacked at their post fly the flag over it, in its realm's colour (yours: your
// flag's; free folk's: grey, no device); an outpost's guards its realm's; a realm broken off another its parent's device in its own colour.
Kit.suite(({ok})=>{
 const t=T,G=t.G;Kit.begin('soldier',1);Kit.world();
 const want=z=>({col:t.facCol(z),dev:z.owner?t.facDev(z.owner):null}),is=(b,w)=>!!b&&b.col===w.col&&b.dev===w.dev;
 // (each force of holding z: its flag and its men's colour)
 const check=z=>{const w=want(z),bad=[],see=(k,o)=>{if(!is(o.banner(),w)||o.look().col!==w.col)bad.push(z.name+' '+k+' '+JSON.stringify(o.banner())+' '+o.look().col)};
  see('watch army',t.watchArmy(z));see('garrison',t.asParty({gar:z.name,troops:['hum_sword']}));see('garrison force',t.asParty({...t.garrisonForce(z),troops:['hum_sword']}));
  see('guards attacked',t.asParty({src:{town:z.name,fac:z.owner,x:z.x,y:z.y,n:1},fac:z.owner,name:'The guards of '+z.name,troops:['hum_sword']}));
  see('sortie to help you',t.asParty({kind:'garrison',src:z,name:'the guards of '+z.name,fac:z.owner,troops:['hum_sword']}));
  if(z.owner)for(const watch of ['day','night'])for(const sally of [false,true])see(watch+(sally?' sortie':' watch'),t.asParty({pt:true,sally,watch,home:z.name,fac:z.owner,troops:['hum_sword'],x:z.x,y:z.y}));
  return bad};
 const all=t.TOWNS.filter(z=>!z.gone),held=all.filter(z=>z.owner),bad=held.flatMap(check);
 ok(held.length>5&&new Set(held.map(z=>z.owner)).size>2&&!bad.length,'every realm\'s holdings ('+held.length+'): watches, walls, streets, garrison, sorties and guards attacked under its flag and colour'+(bad.length?': '+bad.slice(0,4).join('; '):''));
 const z=held[0],o0=z.owner;
 z.owner='player';{const b=check(z);ok(!b.length&&want(z).dev===t.armyFlag().dev,'a holding of yours: your flag, its colour and its device'+(b.length?': '+b.join('; '):''))}
 {const a=t.watchArmy(z);z.owner=o0;ok(is(a.banner(),want(z)),'its holder changed, its men fly the new one\'s at once')}
 z.owner=null;{const b=check(z);ok(!b.length&&want(z).dev===null,'a free holding\'s men: grey, no device, never the bandits\' rag'+(b.length?': '+b.join('; '):''))}z.owner=o0;
 // ---- in a real fight: its guards attacked where they stand, a realm's and free folk's
 {const GF=t.GuardFigure,TW=t.TownWatch,L=held.filter(z=>z.lots&&t.wallOf(z)<=0&&(z.gar|0)>3&&z.owner!==t.P.fac).slice(0,2),far=[];let n=0;
  L.forEach((z,i)=>{const o=z.owner;if(i)z.owner=null;try{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.encCool=0;Kit.goTo(z.x+12,z.y+30);TW.of.clear();for(let k=0;k<6;k++)TW.step(.1);const f=GF.all().find(f=>f.t===z);if(!f){far.push(z.name+' no guard out');return}
    t.GuardTalk.attack(f);if(!t.B)t.startBattle({enemies:G.enc.list});const w=want(z);for(const u of t.B.units.filter(u=>u.team!==0)){n++;if(u.worldTint!==w.col||!is(u.sourceArmy.banner(),w))far.push(z.name+' '+u.worldTint+' '+JSON.stringify(u.sourceArmy.banner()))}}finally{if(t.B)t.BattleSetup.undo();G.mode='world';G.enc=null;z.owner=o}});
  ok(L.length===2&&n>1&&!far.length,'attacked at their posts, a realm\'s guards and free folk\'s fight in their own colours under their own flag ('+n+' men)'+(far.length?': '+far.slice(0,3).join('; '):''))}
 // ---- on the map: the men of a watch march for it
 {const TW=t.TownWatch,s=held.find(z=>z.lots&&t.wallOf(z)<=0&&(z.gar|0)>3);Kit.goTo(s.x+12,s.y+30);TW.of.clear();for(let i=0;i<4;i++)TW.step(.1);const w=TW.of.get(s);ok(w&&is(w.o.banner(),want(s)),'the watch in the streets of '+s.name+' marches under it')}
 // ---- an outpost
 {const L=t.W.sites.filter(s=>s instanceof t.Outpost&&s.realm),b=L.filter(s=>{const w={col:t.FACS[s.realm].col,dev:t.facDev(s.realm)},o=s.sentryOwner();return !is(s.banner(),w)||!is(o.banner(),w)||o.look().col!==w.col});ok(L.length&&!b.length,'every outpost\'s sentries under its realm\'s flag ('+L.length+')');
  const s=L[0],r=s.owner;s.owner='player';ok(is(s.sentryOwner().banner(),{col:t.FACS.player.col,dev:t.armyFlag().dev}),'yours under yours');s.owner=r}
 // ---- a realm broken off another
 {t.FACS.rebel9={...t.FACS.vale,n:'Rebels',col:'#445566',rebelOf:'vale'};try{const l={fac:'rebel9'};ok(t.facDev('rebel9')==='vale'&&t.BANNER_DEV[t.facDev('rebel9')],'a realm broken off the Vale: the Vale\'s device in its own colour')}finally{delete t.FACS.rebel9}}
 // ---- every device reads on a pennant
 {const ks=[...Object.keys(t.FACS).map(t.facDev),...t.ARMY_FLAG.devs.map(d=>d[0])],no=ks.filter(k=>t.pennantDev(k).join('').replace(/\./g,'').length<3);ok(!no.length,'every device reads in small on a patrol\'s pennant'+(no.length?': not '+no.join():''))}
});
