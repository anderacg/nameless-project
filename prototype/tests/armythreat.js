'use strict';
/* Your armies' rings (ui/armythreat.js, ui/highcommand.js, ui/fightgauge.js; the owner, 2027-01-01: "But the battle may fight with multiple
   enemies right", "Yes, build it for my hero and all armies"): an army's marker fills as a fight of its own nears, for the one it meets
   first, points to each foe and says how many; in the fight, who is winning; off the screen, a marker at its edge that shows the army. */
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,A=t.ArmyThreat,F=t.FightGauge,H=t.HighCommand,C=t.MapCam,O=t.ArmyOrders,X=t.ARMY_THREAT,TL=t.TILE,SZ=t.STRATEGIC_ZOOM,pn=performance.now;
 window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;let now=1e7;performance.now=()=>now;
 const cap0=t.RENDER.cap,dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});t.RENDER.cap=Infinity;
 try{
 const open=(tx,ty,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(t.tAt(tx+i,ty+j)!==t.T_OPEN)return false;return true};let S=null;
 for(const r of [14,10,7])for(let ty=60;ty<t.MH-60&&!S;ty+=2)for(let tx=80;tx<t.MW-80&&!S;tx+=2)if(open(tx,ty,r)&&t.TOWNS.every(z=>Math.hypot(z.x-tx*TL,z.y-ty*TL)>r*TL+60))S={x:tx*TL+8,y:ty*TL+8};
 t.seenArr().fill(1);const clear=()=>{W.monsters=[];W.critters=[];W.lords.forEach(l=>{if(Math.hypot(l.x-S.x,l.y-S.y)<900)l.x+=l.x>t.MW*8?-2500:2500});W.patrols=[];W.caravans=[];W.fights=[];t.bandits.length=0;P.food=900};
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null};
 const army=(id,x,y,n=12)=>{P.comps[id]={ap:5,role:''};const c=t.compInit(id);c.ap=5;c.lv=8;P.troops={hum_levy:30,hum_spear:30};t.cpGive(id,'hum_spear',n);const p=c.party;p.x=x;p.y=y;p.cool=0;O.take(p,'hold',null);return p};
 const band=(x,y,n)=>{const b=t.asParty({kind:'bandits',n,list:t.makeEnemies(n,false,'bandits'),x,y,t:0,a:0,idle:true,cool:9e9});t.bandits.push(b);return b};
 const look=p=>{now+=X.every+1;return A.of(p,now)},settle=p=>{let r;for(let k=0;k<60;k++){now+=30;r=A.of(p,now)}return r};
 clear();world();P.x=S.x-500;P.y=S.y;const b=army('brann',S.x,S.y);
 // ======== one foe
 let q=look(b);ok(q.n===0&&q.fill===0&&!q.L.length,'nobody about: its plain edge');
 const weak=band(S.x+70,S.y,4);ok(weak.power()<b.power(),'(a band weaker than it)');q=look(b);const f0=q.fill;ok(q.n===1&&f0>0&&f0<.5,'a band it turns on comes near: it begins to fill ('+f0.toFixed(2)+')');
 weak.x=S.x+40;q=look(b);ok(q.fill>f0,'nearer: fuller ('+q.fill.toFixed(2)+')');weak.x=S.x+X.meet.army;q=look(b);ok(q.fill>=.999,'where their fight begins: full');
 ok(settle(b).v>.97,'the ring as drawn comes up to it');weak.x=S.x+70;
 // (the fight really begins there: its own brain)
 weak.x=S.x+9;O.take(b,'hold',null);b.cool=0;b.brain.think(b,.05);ok(!!b.fight&&t.fightOf(b),'its brain opens the fight at that distance');q=look(b);
 ok(q.parts&&q.parts.own>.5&&q.parts.foes.length===1&&Math.abs(q.parts.own+q.parts.foes[0].v-1)<1e-6,'in the fight: the shares of the strength, its own the bigger ('+q.parts?.own.toFixed(2)+')');ok(q.parts.foes[0].c===t.WUI_K.col.foe,'a band\'s share in a foe\'s red');
 {const f=t.fightOf(b),s=q.parts.own;weak.removeAny(2);ok(look(b).parts.own>s,'the band thinned: its share grows');t.endFight(f,f.sides.findIndex(s=>s.includes(b.uid)))}
 // ======== several, and too strong
 clear();b.x=S.x;b.y=S.y;b.cool=0;O.take(b,'hold',null);const s1=band(S.x+50,S.y,4),s2=band(S.x,S.y-70,4);q=look(b);ok(q.n===2&&q.L[0].o===s1&&q.fill===q.L[0].fill,'two: filled for the one it meets first, both pointed at, the number 2');
 const h1=q.heat,big=band(S.x-60,S.y,60);ok(big.power()>b.power()*1.5,'(a third, far stronger)');q=look(b);const B3=q.L.find(z=>z.o===big);ok(q.n===3&&B3.fill===0&&q.fill>0,'one it only keeps clear of: pointed at, fills nothing');
 ok(q.heat>h1&&q.heat<=1,'together they outmatch it: redder ('+h1.toFixed(2)+' to '+q.heat.toFixed(2)+')');ok(B3.k>q.L.find(z=>z.o===s1).k,'the stronger\'s pointer the bigger');
 {const c=army('elske',S.x+20,S.y+20,20),h=q.heat;ok(c&&A.might(b)>b.power()&&look(b).heat<h,'a friend near enough to ride in: less red');delete P.comps.elske}
 big.x=S.x-400;ok(look(b).n===2,'out of its scouts\' sight: not told');
 O.take(b,'follow',null);ok(look(b).n===0,'following you: your own ring tells of them');O.take(b,'hold',null);b.cool=5;ok(look(b).fill===0&&look(b).n===2,'just out of a fight: no fight yet');b.cool=0;
 // ======== three sides
 clear();{const a=band(S.x+10,S.y,6),c=band(S.x-10,S.y,6),f=t.resumeArmyFight([b,a,c],(x,y)=>x===b||y===b);q=look(b);ok(f&&f.multi&&q.parts.foes.length===2&&Math.abs(q.parts.own+q.parts.foes[0].v+q.parts.foes[1].v-1)<1e-6,'against two sides at once: a share for each');W.fights=[];for(const o of [a,b,c])o.fight=null}
 // ======== drawn: from above, and at the edge
 const pass=ms=>{for(let i=0;i<ms/16;i++){now+=16;t.frame()}},cv=document.querySelector('canvas'),mark=p=>H.marks.find(m=>m.p===p);
 clear();b.x=S.x;b.y=S.y;b.cool=0;P.x=S.x-40;P.y=S.y+30;const n1=band(S.x+30,S.y,4),n2=band(S.x+40,S.y+30,4);SZ.force=true;document.getElementById('mainmenu')?.remove();P.stay=null;world();t.reveal();t.fitScreen();t.frame();G.paused=true;const s=C.stops().find(s=>C.band(s)==='country');world();C.pin=null;C.glideOn(s,()=>b);pass(1200);
 ok(C.afar&&mark(b)&&!mark(b).edge&&A.of(b,now).n===2,'from above: its marker, with its ring');
 {const a=A.way(b,n1),d=A.way(b,n2);ok(Math.abs(a)<.1&&d>a&&d<Math.PI/2,'each pointer to its foe\'s side on the screen')}
 {const w=cv.clientWidth;C.pin=null;C.glideOn(s,()=>({x:S.x+w*9,y:S.y}));pass(1500);const at=H.at(b.x,b.y),m=mark(b);{const e=document.elementFromPoint(w/2,cv.clientHeight/2);info('at '+at.x.toFixed()+', edge '+(m?m.x.toFixed()+','+m.y.toFixed():'none')+', on '+H.on()+', v '+A.of(b,now).v.toFixed(2)+', '+w+'x'+cv.clientHeight+', over the middle '+e?.tagName+'#'+e?.id+'.'+e?.className)}
  ok(at.x<0&&m?.edge&&m.x<w/3&&Math.cos(m.a)<-.5,'off the screen with a fight near: a marker at that edge, pointing to it');
  const g=m&&C.at({x:m.x*t.dprOf()/t.VS,y:m.y*t.dprOf()/t.VS});ok(m&&H.tap(g.x,g.y)&&H.army()===b,'a tap on it chooses the army');pass(1500);ok(mark(b)&&!mark(b).edge,'and brings it into view');H.drop();
  n1.x=n2.x=S.x+900;C.pin=null;C.glideOn(s,()=>({x:S.x+w*9,y:S.y}));pass(2500);ok(!mark(b),'off the screen with no fight near: nothing')}
 // ======== your hero: several
 {C.pin=null;world();clear();G.encCool=0;P.x=S.x;P.y=S.y;P.troops={};t.WORLD_LOD.on=false;const u=band(S.x+85,S.y,20),v=band(S.x,S.y+88,20),far=band(S.x-170,S.y,8);for(const o of [u,v,far]){o.cool=0;o.inView=()=>true}u.x=S.x+t.worldBattleReach(u)+50;v.y=S.y+t.worldBattleReach(v)+50;t.TravelAwareness.reset();t.TravelAwareness.notice(u);t.TravelAwareness.notice(v);(0,eval)('DETECT_LAST=null');
  F.at=-1e9;F.step(now+=200);for(let k=0;k<40;k++)F.step(now+=16);ok(F.all().length===3&&F.n>=2&&F.pts.size===F.n,'yours: each foe aware of you or near has its pointer ('+F.n+' of '+F.all().length+')');ok(F.pts.has(u)&&F.pts.has(v)&&Math.abs(F.pts.get(u).a-F.bearing(u))<.05,'turned to each');
  ok(F.heatTo>F.to,'together stronger than you alone: redder than it is full ('+F.to.toFixed(2)+', '+F.heatTo.toFixed(2)+')');const c=F.count(3);ok(c===F.count(3)&&c!==F.count(4),'its number\'s picture made once');ok(F.spot([])===F.spot([{a:0}])&&F.spot([{a:Math.PI/4}])!==Math.PI/4,'the number never on a pointer')}
 }finally{performance.now=pn;SZ.force=false;H.sel=null;G.paused=false;t.RENDER.cap=cap0;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio}
});
