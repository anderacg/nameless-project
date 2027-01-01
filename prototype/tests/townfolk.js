'use strict';
// Townsfolk (world/townfolk.js, data/townfolk.js TOWNFOLK; the owner, 2026-11-15: "Add people to the town and make their daily
// life routines"): the people of the holdings near you, as many as each holds (a hamlet's few, a city's crowd), none far off; their
// day by the clock (indoors by night, out at their door at dawn, walking to work in the morning, some at the square, the market
// or the well at midday, the tavern or their door in the evening), in at once when a band comes near; never standing in a
// building, a field or a wall; drawn only within your sight; TOWNFOLK.on false: none; and never drawing on the world's Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,W=t.W,F=t.TOWNFOLK,TF=t.TownFolk,TILE=t.TILE;
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 // (the world's Math.random counted while fn runs)
 const r0=Math.random;let draws=0;const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 // (by holding h at share fr of the day, its people made afresh; n moments of d on, the clock on with them as the world's runs it)
 const near=(h,fr)=>{Kit.goTo(h.x,h.y+40);G.clock=t.DAY*fr;TF.of.clear();counted(()=>TF.step(.05));return TF.of.get(h)};
 let inside=0,seen=0;const lots=h=>(h.lots||[]).filter(l=>l.st==='built'||l.st==='building');
 // (a smith in his smithy's yard, at its anvil or its fire or on his way there from its door, is where he works: tests/smiths.js)
 const yard=(p,tx,ty)=>{const l=p.post&&p.post.lot;return !!l&&tx>=l.x&&ty>=l.y&&tx<l.x+l.n&&ty<l.y+l.n};
 const check=C=>{for(const p of C.ppl){if(p.hid)continue;seen++;const tx=Math.floor(p.x/TILE),ty=Math.floor(p.y/TILE);if((t.occAt(tx,ty)>0||!t.passable(t.tAt(tx,ty)))&&!yard(p,tx,ty))inside++}};
 const run=(C,n,d=.1)=>counted(()=>{for(let i=0;i<n;i++){G.clock=(G.clock+t.DAY*d/(t.WORLD_PACE*t.DAY_SECONDS))%t.DAY;TF.step(d);check(C)}});
 const city=t.TOWNS.filter(h=>h.lots&&h.kind==='city').sort((a,b)=>b.pop-a.pop)[0],ham=t.TOWNS.find(h=>h.lots&&h.kind==='hamlet');
 // ---- how many: one for every TOWNFOLK.per of its people, least to most
 {const C=near(city,.25),H=near(ham,.25);
  ok(C&&H&&C.ppl.length===t.clamp(Math.round(city.pop/F.per),F.least,F.most)&&H.ppl.length===t.clamp(Math.round(ham.pop/F.per),F.least,F.most)&&C.ppl.length>H.ppl.length,
   'a holding’s people as many as it holds: '+city.name+' (a city of '+city.pop+') '+C.ppl.length+', '+ham.name+' (a hamlet of '+ham.pop+') '+H.ppl.length);
  ok(C.ppl.every(p=>p.home&&p.home.area.length&&(p.child||p.mode)),'each has a home and a role: '+[...new Set(C.ppl.map(p=>p.role))].join(', '));
  ok([...TF.of.keys()].every(h=>Math.hypot(h.x-t.P.x,h.y-t.P.y)<=F.near)&&!TF.of.has(city),'only the holdings near you have theirs ('+[...TF.of.keys()].map(h=>h.name).join(', ')+'), none far off');
  info('city: '+C.ppl.map(p=>p.name+' '+p.role).join(', '))}
 // ---- by night: everyone indoors; at dawn: out at their doors
 {const C=near(city,.75);run(C,30);
  ok(C.ppl.length&&C.ppl.every(p=>p.hid),'by night none are out ('+C.ppl.filter(p=>!p.hid).length+' of '+C.ppl.length+')');
  // (with a cart or a stall standing before it, beside that, a step from the door)
  const beside=(C,p)=>p.home.area.some(k=>{const q=C.walk.mid(k);return t.FootGrid.tile(Math.floor(q.x/TILE),Math.floor(q.y/TILE))&&Math.hypot(q.x-p.x,q.y-p.y)<TILE*1.25})&&C.walk.okAt(p.x,p.y);
  const D=near(city,.045),door=D.ppl.filter(p=>!p.hid&&p.mode==='door');
  ok(door.length&&door.every(p=>Math.hypot(p.x-p.stand.x,p.y-p.stand.y)<1&&(p.home.area.includes(D.walk.at(Math.floor(p.x/TILE),Math.floor(p.y/TILE)))||beside(D,p))),'at dawn those awake stand at their doors ('+door.length+' of '+D.ppl.length+')')}
 // ---- the morning: from their doors they walk to work, and get there
 {const C=near(city,.045),wk=C.ppl.filter(p=>p.job&&!p.child),from=new Map(wk.map(p=>[p,{x:p.x,y:p.y}]));let moving=0;
  counted(()=>{for(let i=0;i<88;i++){G.clock+=t.DAY*.1/(t.WORLD_PACE*t.DAY_SECONDS);TF.step(.1);check(C);moving=Math.max(moving,wk.filter(p=>p.moving).length)}});
  // (there: in his work's area, standing, or shifting to another spot of it (TownFolk live), never on his way still)
  const inJob=(p,q)=>p.job.area.includes(C.walk.at(Math.floor(q.x/TILE),Math.floor(q.y/TILE)));
  const there=wk.filter(p=>p.mode==='work'&&!p.pend&&inJob(p,p)&&p.wp.every(q=>inJob(p,q)));
  ok(wk.length&&moving>0&&there.length>=wk.length*.8&&there.some(p=>Math.hypot(p.x-from.get(p).x,p.y-from.get(p).y)>TILE),
   'in the morning they walk to work: '+there.length+' of '+wk.length+' at it by '+t.Clock.frac.toFixed(2)+' of the day ('+moving+' walking at once)')}
 // ---- by the streets and lanes as drawn (2026-12-28: they cut across yards past the lanes laid to their doors): of their ways to
 // work, the share off a street, a lane or the square, against the same ways with no lanes known; never far round for it
 {const Pn=t.WorldArt.ensure(),LN=t.townLanes(Pn),H=t.TOWNS.filter(h=>h.lots&&!h.gone),bad=[];let L0=0,L1=0,o0=0,o1=0,worst=1,ms=0,n=0,lost=0;
  for(const h of H){const C=near(h,.25);if(!C)continue;const t0=performance.now(),W1=new t.TownWalk(h,true);ms=Math.max(ms,performance.now()-t0);const W0=new t.TownWalk(h),hb=t.heartBox(h),pts=LN[t.TOWNS.indexOf(h)].flatMap(p=>p.slice(1).flatMap((q,i)=>{const [a,b]=p[i],k=Math.max(1,Math.ceil(Math.hypot(q[0]-a,q[1]-b)/4));return Array.from({length:k+1},(_,s)=>[a+(q[0]-a)*s/k,b+(q[1]-b)*s/k])}));
   const on=(x,y)=>t.artRoadNear(Pn,x,y)[2]<=8||!!hb&&x>=hb.x*TILE&&x<(hb.x+hb.w)*TILE&&y>=hb.y*TILE&&y<(hb.y+hb.h)*TILE||pts.some(q=>Math.hypot(q[0]-x,q[1]-y)<=6);
   const walk=(w,a)=>{let l=0,off=0,x=a.x,y=a.y;for(const q of w){const d=Math.hypot(q.x-x,q.y-y),k=Math.max(1,Math.ceil(d/4));for(let s=0;s<k;s++)if(!on(x+(q.x-x)*(s+.5)/k,y+(q.y-y)*(s+.5)/k))off+=d/k;l+=d;x=q.x;y=q.y}return[l,off]};
   let a0=0,a1=0,b0=0,b1=0;
   for(const p of C.ppl){const s=p.job||C.square,a=W1.mid(p.home.area[0]),b=W1.mid(s.area[0]),w0=W0.way(a.x,a.y,b),w1=W1.way(a.x,a.y,b);if(!w0||!w1){if(w0)lost++;continue}const [l0,f0]=walk(w0,a),[l1,f1]=walk(w1,a);if(l0<2*TILE)continue;n++;a0+=l0;b0+=f0;a1+=l1;b1+=f1;worst=Math.max(worst,l1/l0)}
   L0+=a0;o0+=b0;L1+=a1;o1+=b1;if(a1&&b1/a1>.5)bad.push(h.name+' '+Math.round(b1/a1*100)+'% (was '+Math.round(b0/a0*100)+')')}
  info('off their ways over half the way still: '+(bad.join(', ')||'none')+'; the ground made in '+ms.toFixed(0)+' ms at most; the longest '+worst.toFixed(2)+' times the way without');
  ok(n>60&&!lost&&o1/L1<o0/L0*.6,n+' ways from home to work at '+H.length+' holdings: '+Math.round(o1/L1*100)+'% off a street, a lane or the square (with no lanes known '+Math.round(o0/L0*100)+'%)');
  ok(L1<L0*1.25,'and '+Math.round((L1/L0-1)*100)+'% longer in all')}
 // ---- midday: some at the square before the centre, the market or the well
 {const C=near(city,.25),noon=C.ppl.filter(p=>p.mode==='noon'),at=noon.filter(p=>C.noon.some(s=>s.area.includes(C.walk.at(Math.floor(p.x/TILE),Math.floor(p.y/TILE)))));
  ok(noon.length>=2&&at.length===noon.length&&noon.some(p=>p.spot===C.square),'at midday some are at the square, the market or the well ('+at.length+' of '+C.ppl.length+', '+noon.filter(p=>p.spot===C.square).length+' at the square)');
  run(C,200);
  // ---- the evening: the tavern where there is one (a brewery's door), else at their doors
  const pub=t.TOWNS.filter(h=>h.lots&&h.lots.some(l=>l.k==='brewery'&&l.st==='built')).sort((a,b)=>Math.hypot(a.x-city.x,a.y-city.y)-Math.hypot(b.x-city.x,b.y-city.y))[0];
  if(pub){const E=near(pub,.42);run(E,40);const tav=E.ppl.filter(p=>p.mode==='tavern');
   ok(E.tavern&&tav.length&&tav.every(p=>p.spot===E.tavern),'in the evening some go to '+pub.name+'’s tavern ('+tav.length+' of '+E.ppl.length+'), the rest chat at their doors')}
  else info('no holding with a brewery: no tavern to look at')
  const E=near(ham,.42);run(E,40);ok(E.ppl.every(p=>p.mode==='door'||p.mode==='chat'||p.mode==='home'||p.mode==='work'&&p.job===E.tavern),'no tavern in '+ham.name+': its evening at their doors')}
 // ---- a whole day: never in a building, a field or a wall, nor on water
 {const C=near(city,.02);run(C,700,.1);check(C);ok(seen>500&&!inside,'never standing in a building, a field or a wall: '+inside+' of '+seen+' looks at them over a day, clock at '+t.Clock.frac.toFixed(2))}
 // ---- in every holding: wherever one may be told to stand, he can walk there and away again (2027-01-01: with a cart before a door its
 // people stood in the house's wall, and stuck there all day)
 {const bad=[];let n=0;for(const h of t.TOWNS.filter(h=>h.lots&&!h.gone)){const C=near(h,.045);if(!C)continue;
   for(const p of C.ppl)for(const s of new Set([p.home,p.job,C.square,C.market,C.tavern].filter(Boolean)))for(let i=0;i<s.area.length;i++){p.shifts=i;const q=TF.stand(C,p,s),k=C.walk.at(Math.floor(q.x/TILE),Math.floor(q.y/TILE));n++;if(!(C.reach[k]<Infinity)||t.FootGrid.at(q.x,q.y))bad.push(h.name+' '+s.id)}}
  ok(n>1000&&!bad.length,'in every holding all stand on open ground they can reach, in no wall, cart or stall: '+bad.length+' of '+n+' not'+(bad.length?' ('+[...new Set(bad)].slice(0,6).join(', ')+')':''))}
 // ---- a band near: everyone indoors
 {const C=near(city,.15);const b=t.asParty({x:city.x+30,y:city.y+30,n:8,kind:'bandits',list:t.makeEnemies(8,false,'bandits'),t:0,a:0,idle:false,cool:0,ld:null});t.bandits.push(b);
  try{counted(()=>{for(let i=0;i<300;i++){TF.step(.1);check(C)}});ok(C.danger&&C.ppl.every(p=>p.hid),'a band near: everyone hurries in, by day too ('+C.ppl.filter(p=>p.hid).length+' of '+C.ppl.length+')')}finally{t.bandits.splice(t.bandits.indexOf(b),1)}}
 // ---- drawn within your sight only; their tip
 {const C=near(city,.25),cam={x:Math.floor(city.x-t.VW/2),y:Math.floor(city.y-t.VH/2)},V=t.vis(),S=t.yourSight(V),e=[];TF.draw(e,cam,V);
  const n=C.ppl.filter(p=>!p.hid&&S.sees(p.x,p.y,1.3)&&Math.abs(p.x-cam.x-t.VW/2)<t.VW/2&&Math.abs(p.y-cam.y-t.VH/2)<t.VH/2).length;ok(n>0&&e.length>=n,'drawn about the town within your sight ('+e.length+')');
  const sv=S.sees;try{S.sees=()=>false;const e2=[];TF.draw(e2,cam,V);ok(!e2.length,'out of your sight, none')}finally{S.sees=sv}
  const p=C.ppl.find(q=>!q.hid);ok(p&&t.TownFolk.all().includes(p)&&p.tip().includes(p.name)&&p.tip().includes(city.name)&&t.worldObjects().includes(p),'one hovered: '+p.tip().replace(/<[^>]+>/g,' ').trim())
  // A nearby townsperson who knows of work opens a personal conversation and leaves the town window closed.
  {const x=t.P.x,y=t.P.y;t.P.x=p.x;t.P.y=p.y;p.knows=()=>({work:true,news:true});
   try{const hit=t.pickAt(p.x,p.y-3);ok(hit===p,'clicked on, it is him that is picked, not '+(hit&&hit!==p?(hit.name||hit.mapKind):'his holding'));
    t.approach(p);ok(G.mode==='world'&&G.modal&&!G.town&&Kit.text().includes(p.name)&&Kit.q('[data-act="talk-work"]'),'clicked nearby, the resident offers a conversation with a Work option');
    t.act('talk-folk-leave');ok(!G.modal&&G.mode==='world','leaving a resident conversation returns to the map')}finally{delete p.knows;t.P.x=x;t.P.y=y;t.Speech.list.clear()}}
  // (clicked from afar: you walk up to him, nothing said from afar (the owner, 2026-12-05: "you cannot interact with person if you
  // are far away"), and met where he stands, never his holding's window (2026-11-15); clicked again once he has spoken, nothing more:
  // 2026-12-04, "ensure player cannot spam clicking with them")
  {const P=t.P,x0=P.x,y0=P.y,tx=P.tx,q0=G.quietEvents;P.x=p.x+120;P.y=p.y;G.chase=null;P.tx=null;t.Speech.list.clear();p.knows=()=>null;G.quietEvents=true;
   try{t.approach(p);ok(G.chase===p&&P.tx!=null&&!t.Speech.said(p)&&!G.modal,'clicked from afar: nothing said from there, you walk up to him');
    let i=0;for(;i<900&&G.chase===p&&!t.Speech.said(p)&&!G.modal;i++)t.updateWorld(.05);const s=t.Speech.said(p);
    ok(!!s&&!G.modal&&G.mode==='world'&&!G.town&&Math.hypot(p.x-P.x,p.y-P.y)<=t.worldBattleReach(p)+2,'reached ('+i+' frames): nothing for you, a word over his head, no window ("'+s+'")');
    const e=t.Speech.list.get(p).t;t.approach(p);ok(t.Speech.list.get(p).t===e&&!G.modal,'clicked again at once: nothing more from him')}
   finally{delete p.knows;P.x=x0;P.y=y0;P.tx=tx;G.chase=null;G.quietEvents=q0;t.Speech.list.clear()}}
  // (drawn as the workers and the armies are: their figures, to the screen's own pixel)
  {let bad='';for(const q of e)try{t.ctx.save();q.f()}catch(x){bad=x.message}finally{t.ctx.restore()}ok(!bad,'each drawn as a figure, no error'+(bad?': '+bad:''))}}
 // ---- where they live (the owner, 2026-11-15: "Are townfolks also live in houses?", then link them): a house's page lists who lives
 // there, each where he is now; one's tip names his house
 {const T=t.TownFolk,C=T.of.get(city)||T.make(city),p=C.ppl.find(q=>q.home?.lot?.k==='house'),l=p&&p.home.lot,R=l?T.residents(city,l):[];
  ok(p&&R.includes(p)&&R.every(q=>q.home.lot===l)&&/lives in a /.test(p.tip()),'each lives somewhere: '+(p?p.name+' '+p.lives()+', with '+(R.length-1)+' more there':'none'));
  t.houseMeet(t.housePick(city,l));const txt=Kit.text();ok(/Living here/.test(txt)&&R.every(q=>txt.includes(q.name))&&txt.includes(p.where()),'the house\'s page lists them, each where he is now ('+R.map(q=>q.name+', '+q.where()).join('; ')+')');t.act('house-close')}
 // ---- TOWNFOLK.on false: none at all
 {F.on=false;try{Kit.goTo(city.x,city.y+40);G.clock=t.DAY*.25;TF.step(.05);const e=[];TF.draw(e,{x:0,y:0},t.vis());ok(!TF.of.size&&!TF.all().length&&!e.length,'TOWNFOLK.on false: no townsfolk')}finally{F.on=true}}
 ok(!draws,'their life draws nothing from the world’s Math.random ('+draws+')');
});
