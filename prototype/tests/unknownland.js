'use strict';
/* Setting out for land never seen (world/unknown.js UnknownLand; the owner, 2027-01-01: "let army or player move to unknown place in
   the map like clicking at them and mark as a travel point"): a tap there, near or from afar, sends you, or the army chosen; the mark
   stays where you tapped; water or an island: as near as one can walk, and told only once seen or reached; nothing hidden is told. */
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,U=t.UnknownLand,O=t.ArmyOrders,H=t.HighCommand,R=t.Router,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;let now=1e7;performance.now=()=>now;
 const L=[],to=window.toast;/* (a log line is a toast too) */window.toast=(m,...a)=>{L.push(m);return to(m,...a)};
 const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;L.length=0};
 const dark=()=>t.seenArr().fill(0),clear=()=>{W.monsters=[];W.critters=[];W.lords=[];W.patrols=[];W.caravans=[];t.bandits.length=0;P.food=900};
 try{
 const open=(tx,ty,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(t.tAt(tx+i,ty+j)!==t.T_OPEN)return false;return true};let S=null;
 for(const r of [14,10])for(let ty=60;ty<t.MH-60&&!S;ty+=2)for(let tx=80;tx<t.MW-80&&!S;tx+=2)if(open(tx,ty,r)&&t.TOWNS.every(z=>Math.hypot(z.x-tx*TL,z.y-ty*TL)>r*TL+60))S={x:tx*TL+8,y:ty*TL+8};
 const pc=t.landPieces(),home=pc[Math.floor(S.y/TL)*t.MW+Math.floor(S.x/TL)],at=i=>({x:(i%t.MW+.5)*TL,y:((i/t.MW|0)+.5)*TL});
 clear();world();P.x=S.x;P.y=S.y;P.troops={};dark();t.revealDisk(P.x,P.y,60);
 // ======== you
 const A={x:S.x+120,y:S.y+40};ok(!t.seenAt(A.x,A.y),'(a place in the dark, open ground)');t.worldMove(A.x,A.y);
 ok(P.tx===A.x&&P.ty===A.y&&U.mark().x===A.x,'a tap on land never seen: you set out for it, marked there');
 t.wuiSync(now);ok(t.WUI.dest&&t.WUI.dest.x===A.x&&t.WUI.dest.y===A.y,'the travel mark stands where you tapped');
 const walk=(s,until)=>{for(let k=0;k<s*20&&!until();k++){now+=50;t.revealDisk(P.x,P.y,60);t.marchStep(.05)}return until()};
 ok(walk(120,()=>P.tx==null)&&far(P,A)<12&&!G.unknown,'you walk there, and the land on the way becomes known ('+far(P,A).toFixed(1)+' px off)');ok(!L.some(m=>/no way|no farther/.test(m)),'nothing to say: you reached it');
 // (known land, as ever)
 world();t.worldMove(S.x+60,S.y);ok(P.tx===S.x+60&&!G.unknown,'on land you know a tap travels as it did');
 // (water far from any shore)
 {let w=-1,wd=0;for(let i=0;i<pc.length;i+=3){if(pc[i]>=0)continue;const p=at(i);let d=99;for(let r=1;r<=8&&d===99;r++)for(const [a,b] of [[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]]){const x=Math.floor(p.x/TL)+a,y=Math.floor(p.y/TL)+b;if(x>=0&&y>=0&&x<t.MW&&y<t.MH&&pc[y*t.MW+x]===home){d=r;break}}if(d<9&&d>wd){wd=d;w=i}}
  const q=at(w),g=U.ground(q.x,q.y,P);ok(w>=0&&R.reach(P,g)&&far(q,g)<=(wd+3)*TL*1.5,'a place out on the water: the nearest ground you can walk to ('+(far(q,g)/TL).toFixed(1)+' tiles from it)');
  let lo=1/0;for(let i=0;i<pc.length;i++)if(pc[i]===home){const p=at(i),d=far(p,q);if(d<lo&&d<20*TL){const o=R.open(p.x,p.y,P);if(far(o,p)<1)lo=d}}ok(far(q,g)<=lo*1.42+TL,'no nearer ground was left out ('+(far(q,g)/TL).toFixed(1)+' tiles, the nearest '+(lo/TL).toFixed(1)+')');
  world();dark();P.x=g.x;P.y=g.y;t.worldMove(q.x,q.y);const m=U.mark();ok(Math.abs(m.x-q.x)<1&&Math.abs(m.y-q.y)<1&&P.tx!=null&&(wd<=2||far({x:P.tx,y:P.ty},q)>TL),'marked where you tapped all the same: that it is water is not told');
  t.seenArr().fill(1);P.tx=G.unknown.tx;t.UnknownLand.step();ok(!G.unknown&&U.mark().x===P.tx&&(wd<=2||L.some(m=>/no way to the place you marked/.test(m))),'once seen: the mark goes to the ground you make for, and you are told ('+wd+' tiles out)')}
 // (an island: another piece of land)
 {const n={};for(const k of pc)if(k>=0&&k!==home)n[k]=(n[k]||0)+1;const k=+Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(!isNaN(k)){const q=at(pc.indexOf(k));P.x=S.x;P.y=S.y;const t0=pn.call(performance),g=U.ground(q.x,q.y,P),ms=pn.call(performance)-t0;ok(R.reach(P,g),'an island: the shore across from it');info('found in '+ms.toFixed(1)+' ms')}else info('no island in this world')}
 // (cancelled, another goal)
 world();dark();P.x=S.x;P.y=S.y;t.worldMove(A.x,A.y);P.tx=S.x-20;P.ty=S.y;U.step();ok(!G.unknown&&U.mark().x===P.tx,'another goal: the old mark is gone');
 // (a deadly province: warned, not named)
 {const P0=t.Provinces.at,D0=t.Provinces.danger,on0=t.PROVINCE.on;const p={name:'the Secret March'};try{t.PROVINCE.on=true;t.Provinces._warned={};t.Provinces.at=(x,y)=>x===P.x?null:p;t.Provinces.danger=()=>({lv:9,what:['wyrms'],word:'Deadly'});world();t.worldMove(A.x,A.y);ok(L.some(m=>/Few your size/.test(m))&&!L.some(m=>/Secret|wyrm/.test(m)),'a deadly way: you are warned, its name and what holds it not told')}finally{t.Provinces.at=P0;t.Provinces.danger=D0;t.PROVINCE.on=on0}}
 ok(!JSON.stringify(t.saveRecord()).includes('"unknown"'),'your mark is not saved, as your goal is not');
 // ======== an army
 world();dark();clear();P.x=S.x;P.y=S.y;t.revealDisk(S.x,S.y,60);P.comps.brann={ap:5,role:''};const c=t.compInit('brann');c.ap=5;c.lv=8;P.troops={hum_levy:30,hum_spear:30};t.cpGive('brann','hum_spear',12);const b=c.party;b.x=S.x-10;b.y=S.y;b.cool=0;O.take(b,'hold',null);
 H.select(b);const g=H.target(A.x,A.y);ok(g&&g.k==='go'&&g.aim.x===A.x&&g.aim.mark.x===A.x,'an army chosen, a tap in the dark: Go there');ok(O.give(b,'go',g.aim)&&b.order==='go'&&O.status(b)==='Going to unknown land','its order says only "'+O.status(b)+'"');
 const w=O.way(b),e=w.pts[w.pts.length-1];ok(w.mark&&e[0]===A.x&&e[1]===A.y&&w.h>0&&w.pts.slice(0,-1).every(([x,y])=>t.seenAt(x,y)),'its way: on land you know, then straight to the mark, '+O.long(w.h));
 {const T0={x:S.x,y:S.y},v=U.veil([[T0.x,T0.y],[T0.x,T0.y+90],[T0.x+120,T0.y+90],[A.x,A.y]],g.aim);ok(v.length===3&&v[1][0]===T0.x&&v[1][1]>T0.y&&v[1][1]<T0.y+90&&v[2][0]===A.x,'a way that winds in the dark is not shown to wind')}
 const sv=JSON.parse(JSON.stringify(t.saveRecord())).P.comps.brann.party;ok(sv.aim.mark&&sv.aim.mark.x===A.x,'saved with its mark');
 const run=(s,until)=>{for(let i=0;i<s/.2&&!until();i++){now+=200;b.brain.think(b,.2)}return until()};L.length=0;ok(run(900,()=>b.order==='hold')&&far(b,A)<14&&L.some(m=>/reached the place you marked/.test(m)),'it marches there and holds: '+L.find(m=>/reached/.test(m)));
 // (short of it)
 {const s={x:S.x+30,y:S.y};b.x=S.x;b.y=S.y;L.length=0;O.take(b,'go',{...s,mark:{x:S.x+30,y:S.y+200}});run(200,()=>b.order==='hold');ok(b.order==='hold'&&L.some(m=>/no farther toward the place you marked/.test(m)),'it cannot get there: it says so, and holds as near as it got')}
 {t.seenArr().fill(1);O.take(b,'go',g.aim);ok(!/unknown/.test(O.status(b))&&!O.way(b).mark,'the land seen since: told and drawn as any other')}
 H.select(null);ok(H.target(-50,-50)===null,'off the map: nowhere');
 // ======== what an army sees becomes known (the owner, 2027-01-01: "Yes player army is the same right")
 {world();clear();dark();P.x=S.x-4000;if(P.x<200)P.x=S.x+4000;P.y=S.y;b.x=S.x;b.y=S.y;b.order='hold';b.aim={x:S.x,y:S.y};b.next=null;b.cool=0;const sites=W.sites;
  try{W.sites=[];t.updateCParties(.01);const r=t.ARMY_RULES.see*t.visMulAt(b.x,b.y);ok(t.seenAt(S.x,S.y)&&t.seenAt(S.x+r-TL,S.y)&&!t.seenAt(S.x+r+TL*1.5,S.y),'an army far from you: the land its scouts see is known, '+r.toFixed(0)+' px round it');
   ok(!t.inSight(S.x,S.y),'known, not in your own sight');const k=(0,eval)('seenTick');t.updateCParties(.01);ok((0,eval)('seenTick')===k,'standing, nothing is looked at again');
   const s0={x:S.x+200,y:S.y,scoutable:true,seen:false,scoutLine:()=>'the cave'},s1={x:S.x+200,y:S.y+400,scoutable:true,seen:false,scoutLine:()=>'the far cave'};W.sites=[s0,s1];L.length=0;const X0=JSON.stringify(P.sk||P.skills||0);
   O.take(b,'go',U.aim(S.x+150,S.y,b));ok(U.hides(b.aim)&&/unknown/.test(O.status(b)),'(sent into the dark)');let open=0;
   for(let i=0;i<4000&&b.order==='go';i++){now+=100;t.updateCParties(.1);if(!open&&!U.hides(b.aim))open=S.x+150-b.x}
   ok(b.order==='hold'&&open>TL*2,'it uncovers the land as it goes: the mark\'s own ground seen '+(open/TL).toFixed(1)+' tiles ahead');let gap=0;for(let x=S.x;x<=S.x+150;x+=4)if(!t.seenAt(x,S.y))gap++;ok(!gap,'no gap on its way');
   ok(s0.seen&&L.filter(m=>/Brann’s scouts spot the cave/.test(m)).length===1,'a site it comes near is spotted, told once as its own find ('+s0.seen+': '+L.join(' | ')+')');ok(!s1.seen&&!L.some(m=>/far cave/.test(m)),'one out of its sight is not');ok(JSON.stringify(P.sk||P.skills||0)===X0,'your own scouting learns nothing by it');
   dark();b.inside='x';t.updateCParties(.01);ok(!t.seenAt(b.x,b.y),'inside a holding: it looks at nothing')}
  finally{b.inside=null;W.sites=sites}}}
 finally{performance.now=pn;window.toast=to}
});
