'use strict';
// The region view (doc/COMMANDER_DESIGN.md step 3; ui/regionview.js RegionView, world/sightings.js Sightings, data/armyorders.js
// REGION_VIEW): a host in your sight marked as seen now; out of sight, where it was last seen with its age, then forgotten; an army's
// scouts and a holding's watch mark too; no host given a number for it; a band by its size. Your holdings' plates: food and guards,
// "Besieged" under a siege, the worst first; clear of each other and of the armies' markers on the screen, on a phone upright and on
// its side; a tap on one opens its card, Defend for an army, and gives the order; a tap on a host's mark sends the chosen army. The
// land kept as a picture. The Armies window's pages. The switch hides it all and is remembered; off with the flag; save and load.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,O=t.ArmyOrders,H=t.HighCommand,R=t.RegionView,S=t.Sightings,C=t.MapCam,SZ=t.STRATEGIC_ZOOM,K=t.REGION_VIEW,TL=t.TILE,pn=performance.now;
 window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 // (the suite's clock starts at the page's own and runs slower than it, so handing the page's back steps no clock backwards)
 let now=pn.call(performance);performance.now=()=>now;const toast0=window.toast;window.toast=()=>{};
 // (a 3x screen, as tests/strategiczoom.js: the country's stops are there to see)
 const cap0=t.RENDER.cap,dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});t.RENDER.cap=Infinity;
 const fac0=P.fac,rules0=t.Crown.rules;
 try{
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.chase=null;P.tx=null;P.path=null;G.capture=null;P.stay=null},HS=t.DAY/24;
 W.monsters=[];W.critters=[];W.patrols=[];W.caravans=[];W.fights=[];t.bandits.length=0;P.food=900;W.lords.forEach(l=>{l.fight=null;l.inside=null;l.dead=true;l.back=1e9});world();t.seenArr().fill(1);
 // open ground, wide, far from every holding
 const open=(tx,ty,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(t.tAt(tx+i,ty+j)!==t.T_OPEN)return false;return true};
 let Q=null;for(const r of [16,12,9]){for(let ty=60;ty<t.MH-60&&!Q;ty+=2)for(let tx=80;tx<t.MW-80&&!Q;tx+=2)if(open(tx,ty,r)&&t.TOWNS.every(z=>Math.hypot(z.x-tx*TL,z.y-ty*TL)>r*TL+200))Q={x:tx*TL+8,y:ty*TL+8};if(Q)break}
 // a realm to rule with holdings, a foe with a lord
 const f=t.FIDS.find(x=>t.fiefsOf(x).length>2&&W.lords.some(l=>l.fac===x)),g=t.FIDS.find(x=>x!==f&&W.lords.some(l=>l.fac===x)),[D,E]=t.fiefsOf(f),a=W.lords.find(l=>l.fac===g);
 const lord=(l,x,y,n=20)=>{Object.assign(l,{dead:false,gone:false,held:null,inside:null,fight:null,follow:null,with:null,campaign:null,defend:null,aid:null,waylay:null,x,y,state:'rest',tgt:null,cool:0,sd:0});l.troops=Array(n).fill('hum_knight');return l};
 const army=(id,x,y,k='hum_spear',n=12)=>{P.comps[id]={ap:5,role:''};const c=t.compInit(id);c.ap=5;c.lv=8;P.troops={hum_levy:30,[k]:30};t.cpGive(id,k,n);const p=c.party;p.x=x;p.y=y;p.cool=0;p.order='hold';p.aim=null;p.next=null;return p};
 const band=(x,y,n)=>{const b=t.asParty({kind:'bandits',n,list:t.makeEnemies(n,false,'bandits'),x,y,t:0,a:0,idle:true,cool:9e9});t.bandits.push(b);return b};
 t.Crown.rules=f;P.fac=f;G.day=Math.max(G.day,20);t.setRel(f,g,'war');for(const z of t.TOWNS)t.ensureEcon(z);
 ok(!!Q&&!!f&&!!g&&!!D&&!!E&&!!a,'open ground, a realm to rule, a foe with a lord: '+[f,g,D&&D.name,E&&E.name,a&&a.name].join(', '));
 const far=()=>{P.x=t.clamp(Q.x+(Q.x>t.MW*TL/2?-1:1)*2600,40,t.MW*TL-40);P.y=Q.y},rec=o=>S.list.find(r=>S.host(r)===o);

 // ---- a host in your sight: marked, seen now; out of sight: where it was last seen, its age, then forgotten
 P.x=Q.x;P.y=Q.y;lord(a,Q.x+40,Q.y);delete a.uid;S.clear();S.look();let r=rec(a);
 ok(O.kindOf(a)==='foe'&&S.list.length===1&&r&&S.now(r)&&r.by==='you'&&r.m===a.fighters&&r.k==='lord'&&r.f===g&&Math.abs(r.x-a.x)<1,'a foe\'s lord in your sight is marked, seen now: '+JSON.stringify(r));
 ok(r&&!a.uid&&r.u==='l'+a.id,'the mark gives him no number: he is known by his id');
 ok(r&&S.strength(r)===a.fighters+' men'&&/^(A host of |.)/.test(r.n),'seen now his men are counted: '+r.n+', '+S.strength(r));
 a.x=Q.x+900;S.look();r=S.list[0];ok(S.list.length===1&&!S.now(r)&&r.x===Math.round(Q.x+40)&&S.host(r)===a,'out of sight the mark stays where he was last seen');
 ok(S.strength(r)===t.roughly(a.fighters)&&S.ago(r)==='just now','then roughly: '+S.strength(r)+', '+S.ago(r));
 G.day+=2;ok(/two days ago/.test(S.ago(r)),'its age in the news\' words: '+S.ago(r));S.look();ok(S.list.length===1,'two days on it is still marked');
 G.day+=K.seen.forget;S.look();ok(!S.list.length,'after '+K.seen.forget+' days it is forgotten');
 a.x=Q.x+40;S.look();a.dead=true;a.x=Q.x+900;S.look();ok(!S.list.length,'a host that is no more loses its mark at once');a.dead=false;
 // ---- an army's scouts, a holding's watch; the holding it marches on
 const b=army('brann',Q.x-30,Q.y);far();lord(a,Q.x+40,Q.y);S.clear();S.look();r=rec(a);ok(!t.spotted(a,t.vis())&&r&&S.now(r)&&r.by==='army','out of your sight, in an army\'s scouts\' reach: marked by them ('+(r&&r.by)+')');
 b.x=Q.x-900;S.look();ok(r&&!S.now(r),'the army gone, it is last seen');
 {const p=t.Router.open(D.x+46,D.y+10,P),d=Math.hypot(p.x-D.x,p.y-D.y);lord(a,p.x,p.y);a.state='siege';a.tgt=D.name;S.clear();S.look();r=rec(a);
  ok(d<t.DEFEND.see*K.seen.woods&&r&&S.now(r)&&r.by===D.name&&r.aim===D.name,'in sight of a holding of your realm: its watch marks it, and the holding it lies before ('+d.toFixed(0)+' px, '+(r&&r.by)+')');
  const p2=t.Router.open(D.x+t.DEFEND.see+200,D.y,P);a.x=p2.x;a.y=p2.y;S.look();ok(t.TOWNS.every(z=>!t.ArmySiege.yours(z)||Math.hypot(a.x-z.x,a.y-z.y)>=t.DEFEND.see)?!S.now(r):true,'beyond the watch\'s reach it is not seen')}
 // ---- a band by its size
 {S.clear();P.x=Q.x;P.y=Q.y;lord(a,-9999,-9999);const big=band(Q.x+40,Q.y+20,16),few=band(Q.x-40,Q.y+20,3);S.look();
  ok(big.fighters>=K.seen.band&&few.fighters<K.seen.band&&S.list.length===1&&S.list[0].k==='band'&&S.host(S.list[0])===big&&!big.uid,'a band of '+big.fighters+' is marked, one of '+few.fighters+' is not; no number given');t.bandits.length=0;S.clear()}

 // ---- your holdings: food, guards, the word that matters; the worst first
 far();lord(a,-9999,-9999);a.state='rest';a.tgt=null;
 {const rows=R.rows(),d=rows.find(h=>h.t===D),mine=t.TOWNS.filter(z=>R.mine(z));
  ok(rows.length===mine.length&&mine.length===t.fiefsOf(f).length&&d&&d.food===t.foodDays(D)&&d.gar===D.gar&&d.cap===D.garCap(),'a row a holding of the realm you rule: its food and guards ('+rows.length+'; '+D.name+' food '+d.food+' days, guards '+d.gar+' of '+d.cap+')');
  for(const z of mine){z.stock[t.FOODS[0]]=9999;z.gar=z.garCap()}ok(R.trouble(D)[0]===''&&R.rows().every(h=>h.rank===9),'fed and manned: calm, no word');
  E.gar=1;ok(R.trouble(E)[0]==='Under-manned','few guards: '+R.trouble(E)[0]);
  const p=t.Router.open(D.x+46,D.y+10,P);lord(a,p.x,p.y);a.state='siege';a.tgt=D.name;const r2=R.rows();
  ok(D.besieged()&&R.trouble(D)[0]==='Besieged'&&r2[0].t===D&&r2[1].t===E,'under a siege: Besieged, the worst first ('+r2.slice(0,3).map(h=>h.t.name+' '+h.word).join(', ')+')')}

 // ---- from above: the switch, the plates, the marks
 SZ.force=true;world();H.select(null);{const pb=t.Router.open(D.x-90,D.y+70,P);b.x=pb.x;b.y=pb.y}b.order='hold';b.aim=null;b.next=null;t.reveal();t.fitScreen();t.frame();G.paused=true;
 const pass=ms=>{for(let i=0,n=Math.ceil(ms/20);i<n;i++){now+=20;t.frame()}},cv=document.querySelector('canvas'),sw=()=>document.getElementById('camRegion'),panel=document.getElementById('panel');
 const fire=(type,c)=>cv.dispatchEvent(new PointerEvent(type,{...c,pointerId:1,isPrimary:true,pointerType:'touch',button:type==='pointermove'?-1:0,buttons:type==='pointerup'?0:1,bubbles:true,cancelable:true}));
 const tap=q=>{const z=cv.parentElement.getBoundingClientRect(),c={clientX:z.left+q.x,clientY:z.top+q.y};fire('pointerdown',c);fire('pointerup',c);pass(40)},plate=z=>R.holds.find(p=>p.t===z);
 const meet=(a0,b0,a1,b1,c0,d0,c1,d1)=>a0<c1&&c0<a1&&b0<d1&&d0<b1,M=t.HIGH_COMMAND;
 // (the plates shown: none on another, none on a marker's disc or its name, none on a holding's mark as the paper draws it (its
 // icon, its name under it, its province's word over it), all on the view)
 const clear=(marks,Wd,Hd)=>{const on=R.holds.filter(p=>p.on);let bad='';
   on.forEach((p,i)=>{if(p.x<0||p.y<0||p.x+p.w>Wd||p.y+p.h>Hd)bad+=' off:'+p.t.name;on.forEach((q,j)=>{if(j>i&&meet(p.x,p.y,p.x+p.w,p.y+p.h,q.x,q.y,q.x+q.w,q.y+q.h))bad+=' '+p.t.name+'/'+q.t.name});
     for(const m of marks)if(meet(p.x,p.y,p.x+p.w,p.y+p.h,m.x-M.on-2,m.y-M.on-14,m.x+M.on+2,m.y+M.on+2))bad+=' '+p.t.name+'/marker';
     for(let j=0,B=R.box;j<B.length;j+=5)if(B[j+2]>0&&meet(p.x,p.y,p.x+p.w,p.y+p.h,B[j]-B[j+2],B[j+1]-B[j+3],B[j]+B[j+2],B[j+1]+B[j+4]))bad+=' '+p.t.name+'/'+t.TOWNS[j/5].name+'\'s mark'});return{n:on.length,bad}};
 ok(sw()&&sw().hidden&&!R.shown(),'in the street: no switch, nothing of it');
 for(const band_ of ['country','realm']){const s=C.stops().find(s=>C.band(s)===band_&&(band_==='realm'||s<=2));world();C.pin=null;C.glideOn(s,()=>D);R.at=-1e9;pass(900);const p=plate(D),c=clear(H.marks,cv.clientWidth,cv.clientHeight);
  ok(C.band()===band_&&R.shown()&&R.live&&sw()&&!sw().hidden&&sw().getAttribute('aria-pressed')==='true','the '+band_+': the Region switch, on');
  ok(p&&p.on&&p.a===Math.min(t.foodDays(D),99)+'d'&&p.b===D.gar+'/'+D.garCap()&&p.word==='Besieged'&&p.bad&&p.h===K.plate.tall,'a plate over '+D.name+': '+(p&&[p.a,p.b,p.word].join(' ')));
  ok(c.n>=1&&!c.bad&&H.marks.some(m=>m.p===b),'the plates clear of each other and of the markers ('+c.n+' of '+R.holds.length+' shown'+c.bad+')');
  ok(R.spots.length===1&&R.spots[0].on&&R.spots[0].now&&R.spots[0].aim===D,'the besieger\'s mark, seen now by '+R.spots[0].r.by+', its arrow to '+D.name);
  // a phone upright and on its side: the same map seated on that view
  for(const [Wd,Hd] of [[390,844],[844,390]]){const dx=(Wd-cv.clientWidth)/2,dy=(Hd-cv.clientHeight)/2,marks=H.marks.map(m=>({...m,x:m.x+dx,y:m.y+dy,fx:m.fx+dx,fy:m.fy+dy}));R.seat(Wd,Hd);
   for(const q of R.spots){q.sx+=dx;q.sy+=dy}R.lay(marks,Wd,Hd);const c2=clear(marks,Wd,Hd);ok(c2.n>=1&&!c2.bad,Wd+' x '+Hd+': clear too ('+c2.n+' shown'+c2.bad+')')}
  R.at=-1e9;pass(40)}
 // (kept between two looks: a frame makes no new list, no new picture)
 {const h0=R.holds,s0=R.spots,l0=R.land;pass(200);ok(R.holds===h0&&R.spots===s0&&R.land===l0&&!!l0&&!!l0.cv&&l0.cv.width>0,'between two looks the frames draw from what is kept: the plates, the marks, the land\'s picture ('+(l0.cv&&l0.cv.width+' x '+l0.cv.height)+')');
  R.landAt=-1e9;const l1=R.landPic(now);ok(l1===l0,'the land looked at again, nothing changed: the same picture');a.state='rest';R.landAt=-1e9;const l2=R.landPic(now);ok(l2!==l0&&l2.key!==l0.key,'the siege lifted: made again');a.state='siege';R.landAt=-1e9}
 // (a still view keeps the land as one picture; a host's words give way to a marker's)
 {const g2=document.createElement('canvas').getContext('2d'),V=R.view,L=R.landPic(now);R.seat(390,844);V.L=null;R.landView(g2,L,390,844);const a1=V.ok;R.landView(g2,L,390,844);const a2=V.ok,c0=V.cv;R.landView(g2,L,390,844);
  const same=V.cv===c0;R.ox+=5;R.landView(g2,L,390,844);ok(!a1&&a2&&same&&!V.ok&&c0.width>=390&&c0.height>=844,'the land on a view: drawn afresh the first frame, kept as one picture from the second ('+c0.width+' x '+c0.height+'), afresh again once the camera moves');
  R.at=-1e9;pass(40);const q=R.spots[0];R.words(g2,[]);const up=q.on&&!q.dn;R.words(g2,[{x:q.sx,y:q.sy-12,fx:q.sx,fy:q.sy}]);ok(up&&q.dn,'a host\'s words stand over its mark; a marker\'s own standing there, under it');R.words(g2,H.marks)}

 // ---- a tap on a plate: its card; Defend for an army, given
 {const s=C.stops().find(s=>C.band(s)==='country'&&s<=2);world();C.pin=null;C.glideOn(s,()=>D);R.at=-1e9;pass(900);const p=plate(D);tap({x:p.x+p.w/2,y:p.y+p.h/2});
  const send=panel.querySelector('[data-act="region-send"]');
  ok(G.mode==='armies'&&G.modal&&panel.querySelector('h2').textContent===D.name&&/Food/.test(panel.querySelector('.regionfacts').textContent)&&/Guards \d+ of \d+/.test(panel.querySelector('.regionfacts').textContent)&&/Besieged/.test(panel.textContent),
   'a tap on the plate opens its card: '+panel.querySelector('.regionfacts')?.textContent);
  ok(send&&/Send Brann to defend/.test(send.textContent)&&!!panel.querySelector('.nav [data-nav="close"]')&&P.tx==null,'Send Brann to defend, the way out at the foot; you go nowhere: '+(send&&send.textContent));
  Kit.key('Escape','Escape');pass(40);ok(G.mode==='world'&&!G.modal&&b.order==='hold','Esc closes it, nothing ordered');
  tap({x:p.x+p.w/2,y:p.y+p.h+(K.plate.hit-p.h)/2-2});ok(G.mode==='armies','a tap just under the plate is still its own ('+K.plate.hit+' px down)');
  panel.querySelector('[data-act="region-send"]').click();pass(40);ok(G.mode==='world'&&H.army()===b&&(b.order==='defend'||b.next?.k==='defend')&&(b.next||b).aim?.town===D.name,'the button gives the order: Defend '+D.name+', that army chosen');
  H.drop();b.next=null;b.order='hold';b.aim=null}
 // ---- a foe's holding you lie before: Besiege
 {const A=t.TOWNS.find(z=>z.owner===g&&!z.gone);P.siege={town:A.name,days:1};const rows=R.rows(),h=rows.find(x=>x.t===A),html=R.cardHtml(A);P.siege=null;
  ok(h&&!h.mine&&h.word==='Your siege'&&/to besiege/.test(html)&&!/Food/.test(html),'a foe\'s holding under your siege has a plate; its card: Besiege')}
 // ---- a tap on a host's mark: the chosen army attacks it; none chosen, its card; last seen: Go there
 {const q=R.spots[0];H.select(b);tap({x:q.sx,y:q.sy});ok(G.mode==='world'&&(b.order==='attack'||b.next?.k==='attack')&&(b.next||b).aim?.uid===a.uid,'the chosen army, a tap on a host seen now: Attack');
  H.drop();b.next=null;b.order='hold';b.aim=null;tap({x:q.sx,y:q.sy});
  ok(G.mode==='armies'&&panel.querySelector('h2').textContent===q.r.n&&/In sight now/.test(panel.textContent)&&/Send Brann to attack/.test(panel.textContent),'none chosen: its card ('+panel.querySelector('.regionfacts')?.textContent+')');
  panel.querySelector('[data-nav="close"]').click();pass(40);ok(G.mode==='world','closed');
  {const all0=O.all;O.all=()=>[];try{tap({x:q.sx,y:q.sy});ok(G.mode==='world'&&!G.modal,'with no army to send, a tap on a mark is the map\'s own: no card')}finally{O.all=all0}world()}
  // (last seen: the lord gone far, his mark stays)
  const x0=a.x,y0=a.y,p2=t.Router.open(D.x+140,D.y+150,P);a.state='rest';a.tgt=null;a.x=p2.x;a.y=p2.y;S.look();a.x=-9999;a.y=-9999;R.at=-1e9;pass(40);const o=R.spots[0];
  ok(o&&!o.now&&o.on&&/,/.test(o.lab),'gone from sight: a paler mark where he was last seen: '+(o&&o.lab));
  H.select(b);tap({x:o.sx,y:o.sy});const aim=(b.next||b).aim;ok((b.order==='go'||b.next?.k==='go')&&aim&&Math.hypot(aim.x-o.r.x,aim.y-o.r.y)<40,'the chosen army, a tap on it: Go there');
  H.drop();b.next=null;b.order='hold';b.aim=null;tap({x:o.sx,y:o.sy});ok(G.mode==='armies'&&/Send Brann there/.test(panel.textContent)&&/Seen /.test(panel.textContent),'none chosen: its card says when, and Send Brann there');world();
  lord(a,x0,y0);a.state='siege';a.tgt=D.name;R.at=-1e9;pass(40)}

 // ---- the Armies window's pages
 {document.getElementById('camArmies').click();const tabs=[...panel.querySelectorAll('.regiontabs .btn')];
  ok(G.mode==='armies'&&tabs.length===3&&tabs[0].classList.contains('on')&&panel.querySelectorAll('.armyrow').length===2,'the Armies window: its three pages, the armies first');
  tabs[1].click();const rows=[...panel.querySelectorAll('.regionrow')];
  ok(panel.querySelector('h2').textContent==='The realm'&&rows.length===Math.min(K.list,t.fiefsOf(f).length)&&rows[0].textContent.includes(D.name)&&/Besieged/.test(rows[0].textContent)&&rows[0].classList.contains('bad')&&/Food \d+ days\. Guards \d+ of \d+/.test(rows[0].textContent),
   'The realm: your holdings, the worst first: '+rows[0]?.textContent);
  panel.querySelectorAll('.regiontabs .btn')[2].click();const seen=[...panel.querySelectorAll('.regionrow')];
  ok(panel.querySelector('h2').textContent==='Hosts seen'&&seen.length===1&&/in sight/.test(seen[0].textContent)&&seen[0].textContent.includes(D.name)&&!!panel.querySelector('.nav [data-nav="close"]'),'Seen: the hosts and how long ago: '+seen[0]?.textContent);
  panel.querySelector('[data-nav="close"]').click();pass(40);C.pin=null;C.glideOn(C.s,()=>E);pass(900);document.getElementById('camArmies').click();ok(panel.querySelector('.regiontabs .btn.on').textContent==='Armies','opened again it is on the armies');
  panel.querySelectorAll('.regiontabs .btn')[1].click();panel.querySelector('.regionrow').click();pass(900);ok(G.mode==='world'&&C.afar&&Math.abs(C.cx-D.x)<40&&Math.abs(C.cy-D.y)<40,'a row glides the map there')}

 // ---- the switch hides it all, and is remembered; off with the flag
 {const p=plate(D);sw().click();pass(40);ok(!R.open&&!R.shown()&&!R.live&&sw().getAttribute('aria-pressed')==='false'&&localStorage.getItem(K.key)==='0','the switch: off, and remembered');
  tap({x:p.x+p.w/2,y:p.y+p.h/2});ok(G.mode==='world','no plate there to tap');world();ok(new t.RegionMapView().open===false,'a new session starts with it off');
  sw().click();pass(40);ok(R.open&&R.live&&localStorage.getItem(K.key)==='1'&&new t.RegionMapView().open,'on again');
  K.on=false;R.at=-1e9;pass(40);const n=S.list.length;S.clear();S.hour();
  ok(!R.shown()&&!R.live&&sw().hidden&&!/regiontabs/.test(H.listHtml())&&!S.list.length&&n===1,'REGION_VIEW.on false: no layer, no switch, no pages, no look each hour');K.on=true;S.hour();ok(S.list.length===1,'on: the hour looks');
  C.home();pass(2500);ok(!C.afar&&sw().hidden&&!R.shown(),'back in the street: put away')}

 // ---- save and load
 {S.look();const v=JSON.parse(JSON.stringify(t.Saves.saveOf('sightings'))).sightings,r0=S.list[0],part=t.Saves.part('sightings');
  ok(Array.isArray(v)&&v.length===1&&v[0].u==='l'+a.id&&v[0].x===r0.x&&v[0].at===r0.at&&v[0].aim===D.name,'the marks are saved: '+JSON.stringify(v));
  part.load(v);ok(S.list.length===1&&S.list[0]!==r0&&!S.now(S.list[0])&&S.list[0].x===r0.x&&S.host(S.list[0])===a,'loaded: the mark where it was, last seen, its host found again');
  S.look();ok(S.list.length===1&&S.now(S.list[0]),'seen again it is the same mark, not a second');
  part.load(t.Saves.value(part,undefined));ok(!S.list.length,'an older save has none')}
 // ---- you rule nothing: no land of yours, no plates
 {t.Crown.rules=null;P.fac=null;R.landAt=-1e9;const l=R.landPic(now);ok(!R.rows().length&&l&&!l.cv,'ruling nothing and sworn to none: no plates, no land marked')}
 }finally{window.toast=toast0;performance.now=pn;SZ.force=false;K.on=true;H.sel=null;P.fac=fac0;t.Crown.rules=rules0;P.siege=null;t.RENDER.cap=cap0;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio;try{localStorage.removeItem(K.key)}catch(e){}}
});
