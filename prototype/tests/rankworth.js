'use strict';
// Ranks, mastery and bought upgrades in Auto-resolve (battle/rankworth.js RankWorth, data/ranks.js RANKS.auto; the owner, 2027-01-01: "Count"): a
// group's worth by its rank, drills and picks; yours, an army's on the map, a garrison's; the same odds in the window; the outcome.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.W,R=t.RANKS,X=R.auto,WO=t.RankWorth,near=(a,b,e=1e-6)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(b));
 t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;const r=t.partyRoster(P),grp=k=>r.groups.find(g=>g.type===k),legend=R.levels.ends[4];
 P.comps={};P.troops={hum_foot:16,hum_bow:10};
 // ======== a group's worth
 {const of=(type,o)=>WO.of({type,...o});
  ok(of('hum_foot',{rank:1})===1&&of('wolf',{rank:5})===1,'new men, and beasts of any rank: no more than their kind');
  const v=[1,2,3,4,5].map(rank=>of('hum_foot',{rank}));ok(v.every((x,i)=>!i||x>v[i-1])&&v[4]>1.15&&v[4]<1.3,'each rank is worth more, an Elite unit about a fifth ('+v.map(x=>x.toFixed(2)).join(', ')+')');
  ok(of('hum_bow',{rank:5})>v[4],'a shooter\'s truer aim counts too');
  const m=p=>of('hum_foot',{rank:5,mxp:legend,picks:p});ok(m(['cleave'])>m(['counterstroke'])&&m(['counterstroke'])>m(['rallyUp'])&&m(['rallyUp'])>v[4]&&m(['drill'])>v[4],'every mastery pick counts, Cleave the most');
  ok(near(m(['cleave'])/v[4],1+X.picks.cleave),'by the table\'s share');
  ok(near(WO.of({type:'hum_foot',rank:5,keptPicks:['cleave']}),m(['cleave'])),'a pick kept through an upgrade counts as well')}
 ok(Object.keys(X.picks).every(id=>t.MASTERY[id]),'every pick in the table is a mastery pick');
 // ======== your band
 const base=t.power(t.playerList());ok(near(WO.mine(),base),'a band of recruits: as before');
 grp('hum_foot').rank=5;ok(near(WO.mine(),base+grp('hum_foot').count*t.power(['hum_foot'])*(WO.of(grp('hum_foot'))-1)),'an Elite unit adds its own share, the rest none');
 ok(near(t.partyPower(),base,1/base),'who attacks or flees you still goes by kinds and numbers');
 {const k={comps:[],g:{[grp('hum_foot').id]:3}};ok(near(WO.mine(k),t.power(['hero'])+3*t.power(['hum_foot'])*WO.of(grp('hum_foot'))),'inside a cave: only those who went in')}
 // ======== an army's
 const band=t.asParty({id:'zb',kind:'bandits',x:P.x+40,y:P.y,hx:P.x,hy:P.y,troops:Array(12).fill('militia').concat(Array(4).fill('spearman'))});
 {const gs=()=>t.partyRoster(band).groups;gs().forEach(g=>{g.rank=1});const p1=WO.army(band);ok(near(p1,t.power(band.troops)),'a band of new men: as before');
  gs().forEach(g=>{g.rank=5;g.mxp=legend});ok(WO.army(band)>p1*1.15,'theirs count the same way: a seasoned band is stronger');
  ok(near(WO.army(t.forceOf(band)),WO.army(band)),'and as it joins a fight as one side\'s help');
  ok(near(WO.army(band,band.troops.slice(0,1)),t.power(band.troops.slice(0,1))*WO.of(gs().find(g=>g.type===band.troops[0]),true)),'never more of them than fight');
  const town=t.TOWNS.find(x=>x.gar>0&&x.owner)||t.TOWNS[0];ok(near(WO.army(t.garrisonForce(town)),t.power(t.garList(town))),'a garrison is of new men, as in the fought battle')}
 // ======== the outcome, and the odds told
 const meet=(mine,his)=>{P.troops={hum_foot:16,hum_bow:10};P.hp=t.vitals()[0];r.groups.forEach(g=>{g.rank=mine});const o=t.asParty({id:'zc',kind:'bandits',x:P.x+30,y:P.y,hx:P.x,hy:P.y,cool:0,troops:[]});
   // (his men: just past yours unranked)
   const want=t.power(t.playerList())*1.06;const L=[];while(t.power(L)<want)L.push('hum_foot');o.troops=L;t.partyRoster(o).groups.forEach(g=>{g.rank=his});return o};
 const auto=(mine,his)=>{const o=meet(mine,his);G.enc=null;G.mode='world';G.encCool=0;const rnd=Math.random,end=window.concludeEncounter;let won=null,lost=0;
   try{t.startEncounter({kind:'party',ref:o,n:o.troops.length,list:o.troops.slice(),band:'bandits',allies:[],foes:[],mine:true});const h=document.getElementById('panel').innerHTML,told=(h.match(/Your power <strong>(\d+)<\/strong> vs <strong>(\d+)<\/strong> \(ranks and gear counted\)/)||[]).slice(1).map(Number),O=t.encOdds(G.enc);
    window.Math.random=()=>.5;window.concludeEncounter=(w,l)=>{won=w;lost=Object.values(l).reduce((a,n)=>a+n,0)};t.autoResolve();return{won,lost,told,O}}
   finally{window.Math.random=rnd;window.concludeEncounter=end;G.enc=null;G.mode='world';t.hidePanel()}};
 {const a=auto(1,1),b=auto(5,1),c=auto(5,5);ok(a.won===false&&b.won===true,'the same fight, lost with recruits, is won with Elite units');
  ok(c.won===false,'but not against an enemy just as seasoned');
  ok(a.told[0]===Math.round(a.O.mine)&&b.told[0]>a.told[0]&&b.told[1]===Math.round(b.O.them)&&c.told[1]>a.told[1],'the window tells the strengths it is settled by ('+a.told+' → '+b.told+' → '+c.told+')')}
 // ======== upgrades bought at a smith's (world/buffs.js)
 {const f=(type,...ids)=>WO.of({type,buffs:ids.map(id=>({id}))}),run=(l,n)=>t.LADDERS[l].slice(0,n);r.groups.forEach(g=>{g.rank=1});P.troops={hum_foot:16,hum_bow:10};
  const a=[1,2,3,4,5,6].map(n=>f('hum_foot',...run('armour',n))),w=[1,2,3,4,5,6].map(n=>f('hum_foot',...run('weapon',n)));
  ok([a,w].every(L=>L.every((x,i)=>x>=(i?L[i-1]:1)-1e-9)&&L[5]>1.1)&&a[5]<2&&w[5]<1.5,'each suit and each tempering is worth more (suits '+a.map(x=>x.toFixed(2)).join(', ')+'; weapons '+w.map(x=>x.toFixed(2)).join(', ')+')');
  ok(f('hum_foot',...run('armour',6),...run('weapon',6))>a[5]*1.1,'the two together more than either');
  ok(f('hum_knight',...run('barding',6))>1.05&&f('hum_foot',...run('barding',6))===1&&f('hum_bow',...run('weapon',6))===1,'barding for riders; one that does not fit their kind adds nothing');
  const g=grp('hum_foot'),b0=WO.mine();g.buffs=run('armour',6).map(id=>({id,from:'x'}));
  ok(near(WO.mine(),b0+g.count*t.power(['hum_foot'])*(a[5]-1)),'your band: the unit that wears them, no other');
  ok(near(t.partyPower(),b0,1/b0),'who attacks or flees you, as before');
  ok(WO.of({type:'hum_foot',rank:1,buffs:g.buffs},true)===1,'never an enemy\'s: they buy none');delete g.buffs;
  t.BUFFS._edge={n:'x',at:'smith',cost:1,mods:{dmgPct:.5}};P.unitBuffs={hero:[{id:'_edge'}]};try{ok(near(WO.mine()-b0,t.power(['hero'])*(Math.pow(1.5,X.gear)-1)),'your hero\'s own count too')}finally{delete P.unitBuffs;delete t.BUFFS._edge}}
 // ======== the switch
 {X.on=false;try{ok(near(WO.mine(),t.power(t.playerList())),'RANKS.auto off: kinds and numbers alone')}finally{X.on=true}}
});
