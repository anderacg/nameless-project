'use strict';
// Growing by the mini games (the owner, 2027-01-02: "Add skills and progression relevant to these minigames allow growing and etc";
// ui/knackgrow.js KNACK_GROW, data/tree.js smith, thief and the branches of ride and fist; doc/KNACKS_DESIGN.md "Growing"): practice by
// playing, once, shown at the end; what each tree gives each game; better locks; the smithy, the tavern and the lists. No scene is drawn.
window.RUN=async()=>{const r=Kit.report(),ok=r.ok,info=r.info,
 t=T,P=t.P,G=t.G,Q=t.Knack,N=t.KNACK,U=t.KnackPlay,X=t.KNACK_USE,GR=t.KNACK_GROW,K=t.KnackGrow,J=t.Joust,TR=t.TREE;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const can=Q.can,scenes=t.Knack3D.scenes,panel=()=>document.getElementById('panel'),el=()=>document.getElementById('knack'),say=window.sfx;
 class Still{draw(){}free(){}}
 const soon=()=>new Promise(r=>setTimeout(r,0)),end=(won,score)=>{const q=Q.now;q.start();if(score!=null)q.score=score;q.finish(won,'x');q.t+=1;q.close()},
  grown=k=>{let a=P.sk[k].xp;for(let i=0;i<P.sk[k].lv;i++)a+=t.SK_XP(i);return a},fresh=()=>{delete P.burst;G.day++},
  only=(ids,f)=>{const was=P.tree;P.tree=['start',...ids];try{return f()}finally{P.tree=was}},make=(k,o={p:.5})=>new Q.kinds[k](o),btn=a=>[...panel().querySelectorAll('[data-act="'+a+'"]')];
 try{
  window.sfx=()=>{};N.on=true;Q.can=()=>true;t.Knack3D.scenes=new Proxy({},{get:()=>Still});
  // ---- every game has its craft, every craft its tree
  ok(Object.keys(Q.kinds).every(k=>t.SKILLS[K.prof(k)]&&t.PROF_TREE[K.prof(k)]&&GR.pay[k]>0),'every game practises a proficiency: '+Object.keys(Q.kinds).map(k=>k+' '+t.SKILLS[K.prof(k)].n).join(', '));
  ok(['smith','thief'].every(k=>P.sk[k]&&t.PROF_GROUPS.some(([,L])=>L.includes(k))&&t.UI_ILLUSTRATIONS[t.skillIconName(k)]&&t.skillIconName(k)!=='skills'),'Smithing and Thievery: yours from the first, in the list of proficiencies, each its own icon');
  {const p={...t.makePlayerState()};delete p.joustWins;p.sk={oneh:{lv:3,xp:0}};const S=t.makePlayerState(),m={...S,...p,sk:{...t.mkSkills(),...p.sk}};ok(m.joustWins===0&&m.sk.thief.lv===0&&m.sk.smith.lv===0&&m.sk.oneh.lv===3,'an older save: both at 0, no wins in the lists')}
  // ---- practice: once as it ends, a lost one less, one given up none, harder more, the roll a little
  fresh();const g0=grown('thief');let did=0;Q.ask('lock',{p:.5},()=>{did++});Q.now.start();Q.now.finish(true,'x');const g1=grown('thief');ok(Math.abs(g1-g0-GR.pay.lock)<.01,'a lock picked: +'+(g1-g0).toFixed(1)+' Thievery');
  ok(/Thievery/.test(el().querySelector('.kn-grow')?.textContent||'')&&/A level gained|practice/.test(el().textContent)&&el().querySelector('.kn-grow u'),'and its last page says so: '+el().querySelector('.kn-grow').textContent);
  Q.now.finish(true,'x');ok(grown('thief')===g1,'(once)');Q.now.t+=1;Q.now.close();await soon();ok(did===1&&grown('thief')===g1,'closed: told once, no more practice');
  {const a=grown('thief');Q.ask('lock',{p:.5},()=>{});end(false);const b=grown('thief')-a;Q.ask('lock',{p:.5},()=>{});Q.now.start();const c=grown('thief');Q.now.quit();ok(!el().querySelector('.kn-grow'),'given up: no such line');Q.now.t+=1;Q.now.close();ok(Math.abs(b-GR.pay.lock*GR.lost)<.01&&grown('thief')===c,'lost: '+b.toFixed(1)+'; given up: nothing')}
  ok(K.worth('lock',true,.1)>K.worth('lock',true,.9)&&K.worth('lock',true,.9)>0,'the harder it is for you, the more it teaches: '+K.worth('lock',true,.1).toFixed(1)+' against '+K.worth('lock',true,.9).toFixed(1));
  {fresh();const a=grown('thief');Q.ask('lock',{p:1},()=>{});const q=Q.now;q.roll();const w=grown('thief')-a;ok(w>0&&w<GR.pay.lock*GR.lost,'left to the roll: a little ('+w.toFixed(1)+')');t.Dice.skip?.()}
  // (over and over in an hour: less and less, as every practice)
  {fresh();const L=[];for(let i=0;i<16;i++){const a=grown('ride');K.give('ride',8);L.push(grown('ride')-a)}ok(L[15]<L[0]*.5,'over and over within the hour it teaches less: '+L[0].toFixed(1)+', then '+L[15].toFixed(1))}
  // ---- what the trees give each game
  {const was=P.sk.thief.lv,sm=P.sk.smith.lv,rd=P.sk.ride.lv,fi=P.sk.fist.lv;for(const k of['thief','smith','ride','fist'])P.sk[k].lv=100;
   const two=(k,id,f)=>{const a=f(only([],()=>make(k))),b=f(only([id].flat(),()=>make(k)));return[a,b]},more=[['lock','thief_fingers',q=>q.good,'the right place wider'],['lock','thief_picks',q=>q.picks,'a pick more'],['lock','thief_feel',q=>q.give,'picks stand more'],['bars','thief_soft',q=>q.nerve,'the guard slower'],
     ['keys','thief_hook',q=>q.tries,'one more try'],['trap','thief_wire',q=>q.good,'the safe part wider'],['dice','thief_palm',q=>q.more,'one more throw'],['iron','smith_heat',q=>q.cool,'hot longer'],['iron','smith_eye',q=>q.good,'the right heat wider'],['horse','ride_beat',q=>-q.hard,'thrown less'],['arm','fist_forearm',q=>q.good,'a harder push'],['arm','fist_table',q=>q.wind,'more breath']];
   for(const [k,id,f,w] of more){const [a,b]=two(k,id,f);ok(b>a,TR[id].n+' ('+t.SKILLS[TR[id].prof].n+'): '+k+', '+w+', '+a.toFixed(2)+' → '+b.toFixed(2))}
   ok(two('lock','thief_picks',q=>q.picks).reduce((a,b)=>b-a)===1,'a whole pick, not part of one');
   {const A=only([],()=>J.win()),B=only(['ride_tilt'],()=>J.win());ok(B.gold>A.gold,'Tilt Champion: a win at the joust pays '+B.gold+', not '+A.gold)}
   const pane=id=>{t.G.skSel=id;try{return t.treeNodePane(t.P,'thief')}finally{t.G.skSel=null}};ok(/one more pick/.test(pane('thief_picks'))&&!/full strength/.test(pane('thief_picks'))&&/full strength/.test(pane('thief_fingers')),'(and its words on the page say nothing of a part, as an ordinary one\'s do)');const txt=Object.keys(TR).filter(id=>Object.keys(TR[id].m||{}).some(k=>/^k[A-Z]|^smithy$/.test(k)));ok(txt.length>20&&txt.every(id=>TR[id].d&&!/undefined|\{|k[A-Z]\w+/.test(TR[id].d)),txt.length+' nodes of theirs, each told in words: '+TR.thief_fingers.d+'; '+TR.ride_steady.d);
   P.sk.thief.lv=was;P.sk.smith.lv=sm;P.sk.ride.lv=rd;P.sk.fist.lv=fi}
  // ---- grown, each check is easier; nothing is harder than it was at the start
  {const o=()=>['lock','trap','forge'].map(k=>U.odds(k)),a=o(),s=[P.sk.thief.lv,P.sk.smith.lv];P.sk.thief.lv=P.sk.smith.lv=60;const b=o();[P.sk.thief.lv,P.sk.smith.lv]=s;ok(a.every((v,i)=>b[i]>v),'at 60 each is easier: '+a.map((v,i)=>Math.round(v*100)+'→'+Math.round(b[i]*100)+'%').join(', '))}
  // ---- better locks: harder, more in them, more of them where it is dangerous
  {const L=GR.locks,day=G.day,sum=d=>L.reduce((a,l)=>a+l.odds[0]+(l.odds[1]-l.odds[0])*d,0);ok(Math.abs(sum(0)-1)<1e-9&&Math.abs(sum(1)-1)<1e-9&&L.every((l,i)=>!i||l.hard>L[i-1].hard&&l.more>L[i-1].more),'three locks, each harder with more behind it');
   const site=t.W.sites.find(s=>s.chest)||t.W.sites[0],rng={i:0,next(){return(this.i++%100)/100+.005}},n=()=>{rng.i=0;let c=0;for(let i=0;i<100;i++)c+=L.indexOf(K.lock(site,rng));return c};G.day=1;const a=n();G.day=120;const b=n();G.day=day;ok(b>a,'later in the game more good ones ('+a+' → '+b+')')}
  // ---- the smithy: wage, fee, and its own price for a smith; never a way to make gold from nothing
  {const town=t.TOWNS.find(x=>x.T.smith!==false&&!x.gone),lv=P.sk.smith.lv,w0=U.wage();P.sk.smith.lv=60;const w1=U.wage();ok(w1[1]>w0[1]&&w0[1]===X.anvil.wage[1],'the wage at the anvil grows with Smithing: '+w0+' → '+w1);
   P.sk.smith.lv=0;const S=t.PLACES.smith,all=t.PROF_TREE.smith.flat().map(([id])=>id);if(S?.cmFee){t.ensureEcon(town);const ids=Object.keys(t.ITEMS).filter(id=>{try{const m=t.forgeOf(id);return m&&Object.keys(m).length&&t.ITEMS[id].tier!=null}catch(e){return false}});
     const gain=()=>ids.map(id=>{const n=S.cmNeed(id),f=S.cmFee(id,town);let m=0;for(const g in n)m+=n[g]*t.nextBuy(town,g);return[t.ITEM_KINDS.gear.price({id})-m-f+f*K.back,id]}).sort((a,b)=>b[0]-a[0]);const a=gain();P.sk.smith.lv=100;const b=only(all,gain);info('made and sold again, the best: at the start '+a[0][0].toFixed(0)+' ('+a[0][1]+', worth '+t.ITEMS[a[0][1]].v+'), a master '+b[0][0].toFixed(0)+' ('+b[0][1]+', worth '+t.ITEMS[b[0][1]].v+'); '+ids.length+' pieces, gaining '+a.filter(x=>x[0]>0).length+' and '+b.filter(x=>x[0]>0).length)}else info('no smithy found');
   P.sk.smith.lv=lv;
   delete P.locks;const gold=P.gold,a=grown('thief');fresh();ok(!U.locksWhy(town),'the smith\'s old locks');U.locks(town);ok(Q.now?.kind==='lock'&&!el().querySelector('[data-act="kn-chance"]:not([hidden])'),'one to try, by hand only');t.act('kn-back');ok(!U.locksWhy(town),'Back: still there');U.locks(town);end(true);const d=grown('thief')-a;ok(P.gold===gold&&d>0&&d<GR.pay.lock&&/tomorrow/.test(U.locksWhy(town)),'practice only (+'+d.toFixed(1)+'), once a day')}
  // ---- the tavern: the masters' stake
  {const town=t.TOWNS.find(x=>x.T.broker)||t.TOWNS[0],M=GR.masters,lv=P.sk.fist.lv;P.gold=500;fresh();delete P.games;P.sk.fist.lv=0;t.enterTown(town);t.act('tab','tavern');const b=()=>btn('table-arm').find(x=>x.dataset.arg===String(M.stake));ok(b()&&b().disabled,M.stake+' gold: not before Unarmed '+M.lv);U.table('arm',M.stake,town);ok(!Q.now,'(nor by asking)');
   P.sk.fist.lv=M.lv;t.act('tab','tavern');ok(!b().disabled,'at '+M.lv+': they play you for it');U.table('arm',M.stake,town);const q=Q.now;ok(/best/.test(el().textContent)&&q.o.p<U.odds('arm'),'against a better arm: '+Math.round(q.o.p*100)+'%, not '+Math.round(U.odds('arm')*100)+'%');end(true);await soon();ok(P.gold===500+M.stake,'won: '+M.stake+' gold');P.sk.fist.lv=lv;Kit.world()}
  // ---- the lists: your name there grows with your wins; better riders, bigger purses
  {const L=GR.lists,town=t.TOWNS[0],was=P.joustWins,at=n=>{P.joustWins=n;return{g:J.win().gold,s:J.rival(town).skill,n:K.name().n}},R=L.map(l=>at(l.wins));ok(R.every((x,i)=>!i||x.g>R[i-1].g&&x.s>=R[i-1].s)&&R[0].g===t.JOUST.win.gold,'the lists: '+R.map(x=>x.n+' '+x.g+'g, against '+x.s.toFixed(2)).join('; '));
   P.joustWins=L[1].wins-1;const ride=grown('ride');J.end(town,J.rival(town),true,()=>{});ok(P.joustWins===L[1].wins&&K.name()===L[1],'a win counts: now '+K.name().n);ok(grown('ride')===ride,'(its practice is the game\'s own, given once)');P.joustWins=was}
  // ---- switched off: nothing of it
  {GR.on=false;const a=grown('thief');Q.ask('lock',{p:.5},()=>{});end(true);ok(grown('thief')===a&&K.stakes('arm').length===X.table.stakes.length,'switched off: no practice, no masters\' stake');GR.on=true}
 }catch(e){r.exc(e)}finally{N.on=false;GR.on=true;Q.can=can;t.Knack3D.scenes=scenes;window.sfx=say;Q.now?.shut();r.out()}};
