'use strict';
// Settings (PREFS, ui.js): every setting reads its stored value, or its default, as it always did; a change writes the same
// storage key and value as before; blocked storage costs only the remembering. Town actions (townAct, town.js) still answer
// their names through act(): tabs, buying and selling, recruits and training, contracts, the broker, companions, the tournament.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),SP=Storage.prototype,gi=SP.getItem,si=SP.setItem;
try{
 const t=T,G=t.G,P=t.P;try{localStorage.clear()}catch(e){}
 const key=k=>localStorage.getItem('ashmark.'+k),panel=()=>document.getElementById('panel').innerHTML;
 // (the newest line on screen: town and system lines are toasts, not the journal's)
 const toastLast=()=>{const l=document.querySelector('#log')?.lastElementChild;return l?l.textContent:''};
 // the readers as they were before the table (the stored text → the value), and the defaults
 const sp=[.5,1,2,5],OLD={bpause:s=>s!=='0',grid:s=>s==='1',bspeed:s=>sp.includes(+s)?+s:1,hpbars:s=>s==='1',blood:s=>s!=='0',guide:s=>s!=='0',bdeploy:s=>s!=='0',autoskills:s=>s!=='0',bauto:s=>s==='1',bfog:s=>s!=='0',ambient:s=>s!=='0',bshake:s=>s!=='0',bfx:s=>s==='light'?'light':'full',opaths:s=>['all','sel','off'].includes(s)?s:'sel'};
 const DEF={bpause:true,grid:false,bspeed:1,hpbars:false,blood:true,guide:true,bdeploy:true,autoskills:true,bauto:false,bfog:true,ambient:true,bshake:true,bfx:'full',opaths:'sel'};
 const VIEW={grid:['GRID','on'],bspeed:['BSPEED','v'],hpbars:['HPBARS','on'],blood:['BLOOD','on'],guide:['GUIDE','on'],bdeploy:['BDEPLOY','on'],autoskills:['AUTOSK','on'],bauto:['BAUTO','on'],bfog:['FOG','on'],ambient:['AMBIENT','on'],bshake:['SHAKE','on']};
 ok(Object.keys(t.PREFS).sort().join()===[...Object.keys(OLD),'mute','volmaster','volmusic','volsfx','mapzoom','camfocus','res','fps','keepform','gfx','dev','painters','paintahead','gpu','casual','detail','men3d','rays3d','res3d','shadows3d','typewriter'].sort().join(),'the battle and world settings (fog of war: battlefog.js; order paths: ui/orderpaths.js; ambient life: gfx/ambient.js), the four of sound (audio.js), the map zoom (tests/mapzoom.js), what the camera keeps to (tests/camfocus.js), the resolution and frame rate (tests/render.js) the graphics level (tests/quality.js), the dev marks (ui/developer.js), the map painting (tests/settingsui.js), the command style (casual), the dialogue’s typing and the 3D view’s own (gfx/view3d.js) in one table: '+Object.keys(t.PREFS).join(', '));
 const inputs=[null,'1','0','','junk','2','0.5','.5','5','7','true'];
 for(const k in OLD){const bad=inputs.filter(s=>{if(s==null)localStorage.removeItem('ashmark.'+k);else localStorage.setItem('ashmark.'+k,s);return t.prefLoad(k)!==OLD[k](s)});
   ok(!bad.length&&t.PREFS[k].def===DEF[k],k+' reads ashmark.'+k+' as before (default '+DEF[k]+')'+(bad.length?': differs for '+bad.join('|'):''))}
 localStorage.clear();
 ok(Object.entries(VIEW).every(([k,[g,f]])=>t[g][f]===t.prefGet(k)),'the globals other files read are the settings: '+Object.values(VIEW).map(([g,f])=>g+'.'+f).join(', '));
 {const g0=t.GRID.on;t.GRID.on=!g0;ok(t.prefGet('grid')===!g0&&key('grid')===null,'setting GRID.on directly changes the setting for this session, stores nothing');t.GRID.on=g0}
 // the setters write the same key and value as before
 const SET={grid:'setGrid',blood:'setBlood',hpbars:'setHpBars',guide:'setGuide',bdeploy:'setDeploy',autoskills:'setAutoSkills'};
 for(const k in SET){const [g,f]=VIEW[k],bad=[];for(const v of [true,false,1,0,undefined,'x']){t[SET[k]](v);if(!(key(k)===(v?'1':'0')&&t[g][f]===!!v&&t.prefGet(k)===!!v))bad.push(String(v))}
   ok(!bad.length,SET[k]+' writes ashmark.'+k+' 1 or 0 and sets '+g+'.'+f+(bad.length?': wrong for '+bad.join('|'):''))}
 {const b=document.getElementById('hpBtn');t.setHpBars(false);const off=!b.classList.contains('on')&&b.getAttribute('aria-pressed')==='false';t.setHpBars(true);
  ok(off&&b.classList.contains('on')&&b.getAttribute('aria-pressed')==='true','the HP bars button follows its setting (its apply hook)')}
 t.setBattleSpeed(.5,true);ok(key('bspeed')==='0.5'&&t.BSPEED.v===.5,'setBattleSpeed(.5, save) writes ashmark.bspeed "0.5"');
 t.setBattleSpeed(2);ok(key('bspeed')==='0.5'&&t.BSPEED.v===.5,'without save it neither stores nor changes the setting');
 t.setBattleSpeed(3,true);ok(key('bspeed')==='0.5'&&t.BSPEED.v===.5,'a speed not offered is ignored');t.setBattleSpeed(1,true);ok(key('bspeed')==='1'&&t.BSPEED.v===1,'and back to 1');
 // the Settings buttons: one handler, the page redraws with the button on
 t.showTitle('settings');{const bad=[];
  for(const [a,arg,v] of [['grid','on',true],['grid','off',false],['blood','off',false],['blood','on',true],['hpbars','off',false],['hpbars','on',true],['bdeploy','off',false],['bdeploy','on',true],['guide','off',false],['guide','on',true],['bfog','off',false],['bfog','on',true],['ambient','off',false],['ambient','on',true],['bshake','off',false],['bshake','on',true],['opaths','all','all'],['opaths','off','off'],['opaths','sel','sel'],['bfx','light','light'],['bfx','full','full'],['bspeed','2',2],['bspeed','0.5',.5],['bspeed','1',1]]){
   t.act(a,arg);const b=document.querySelector('#panel [data-act="'+a+'"][data-arg="'+arg+'"]');
   if(!(t.prefGet(a)===v&&key(a)===(typeof v==='boolean'?(v?'1':'0'):String(v))&&G.menu==='settings'&&b&&b.classList.contains('on')))bad.push(a+' '+arg)}
  ok(!bad.length,'each Settings button sets, stores and shows its setting'+(bad.length?': wrong for '+bad.join(', '):''))}
 t.settingAct('settings-tab','gameplay');ok(!document.querySelector('#panel [data-act="bpause"]')&&!!document.querySelector('#panel [data-act="bdeploy"]')&&/Place your army before a manual battle/.test(panel()),'battle preparation: no pause button (battles open for Start Battle: f8cfe32), Manual deployment and what it does under Gameplay');
 ok(!/Realm economy/.test(panel())&&!document.querySelector('#panel [data-act="econmode"]'),'no Realm economy in Settings (the owner, 2026-11-18: a dev console tool now, tests/devtools.js)');
 ok(t.settingAct('autoskills','on')===true&&t.settingAct('bauto','on')===false&&t.settingAct('tab','trade')===false,'Automatic skills is a Settings button; actions that are none pass on');
 // storage blocked: the settings still change for this session; reading gives the defaults
 SP.setItem=function(){throw new Error('blocked')};SP.getItem=function(){throw new Error('blocked')};
 {let threw=null,blocked=false;try{localStorage.setItem('x','1')}catch(e){blocked=true}
  try{t.setGrid(true);t.setBlood(false);t.setBattleSpeed(5,true);t.showTitle('settings');t.act('guide','off');t.setAutoSkills(false)}catch(e){threw=e}
  ok(blocked&&!threw&&t.GRID.on===true&&t.BLOOD.on===false&&t.BSPEED.v===5&&t.GUIDE.on===false&&t.AUTOSK.on===false,'with storage blocked a setting still changes for this session'+(threw?': '+threw.message:''));
  ok(Object.keys(DEF).every(k=>t.prefLoad(k)===DEF[k]),'and reading blocked storage gives every default')}
 SP.setItem=si;SP.getItem=gi;t.setGrid(false);t.setBlood(true);t.setBattleSpeed(1,true);t.setGuide(true);t.setAutoSkills(true);
 // the AI in command (setAuto, in a battle) and Auto skills' message
 t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();
 t.startEncounter({kind:'party',ref:t.asParty({x:P.x,y:P.y,cool:0,troops:['militia','militia','militia']}),n:3,list:['militia','militia','militia']});t.act('fight');
 {t.setAuto(true,true);const on=key('bauto')==='1'&&t.BAUTO.on===true;t.setAuto(false,true);ok(t.B&&on&&key('bauto')==='0'&&t.BAUTO.on===false,'setAuto writes ashmark.bauto 1 or 0 and sets BAUTO.on')}
 t.setAutoSkills(false);ok(toastLast()==='Auto skills off: your hero and companions use no skills.'&&key('autoskills')==='0','Auto skills in battle: stored and said');t.setAutoSkills(true);
 t.B.over=true;t.B.endT=0;t.updateBattle(.01);t.act('cont');while(G.mode==='perk')t.act('perk',G.perkOffer[0]);
 // town actions through act(), each by its name
 t.act('begin','soldier');G.quietEvents=true;P.troops={};P.gold=5000;G.day=31;G.lastTown=null;
 const ash=t.townBy('Ashford'),last=toastLast;t.ensureEcon(ash);Object.assign(ash.stock,{iron:40,copper:10,tin:10,timber:40,grain:50,arrows:200});
 t.W.shops=t.W.shops||{};delete t.W.shops[ash.name];P.rep[ash.name]=90;ash.vol=5;
 {G.town=null;const g0=P.gold,n0=t.goodN('grain'),r=t.act('buy','grain:1');ok(r===undefined&&P.gold===g0&&t.goodN('grain')===n0,'outside a town a town action does nothing')}
 t.enterTown(ash);t.act('tab','trade');ok(G.mode==='town'&&G.town.tab==='trade'&&/data-act="deal"/.test(panel()),'tab: the trade tab');
 {const n0=t.goodN('grain'),g0=P.gold;t.act('qty','5');t.act('deal','b:grain');const f=document.activeElement;t.act('deal-ok');ok(t.goodN('grain')===n0+5&&P.gold<g0,'buy: 5 grain for '+(g0-P.gold)+'g');
  ok(f&&f.dataset.act==='deal'&&f.dataset.arg==='b:grain','the window redraws with the focus on the button pressed');
  const g1=P.gold;t.act('deal','s:grain');t.act('deal-ok');ok(t.goodN('grain')===n0&&P.gold>g1,'sell: 5 grain for '+(P.gold-g1)+'g')}
 // (sold here, it can be bought back a while: core/items.js BUYBACK)
 const back=' You can buy it back here for '+t.BUYBACK.days+' days.';
 {const gid=t.gearId(Object.keys(t.BASES)[0],0);t.invAdd('gear',gid,1);const i=P.inv.findIndex(x=>x&&x.k==='gear'&&x.id===gid),g=t.itemPrice(gid),g0=P.gold;t.act('sell-item',String(i));
  ok(P.gold===g0+g&&!P.inv[i]&&last()==='You sell the '+t.ITEMS[gid].n+' for '+g+' gold.'+back,'sell-item: '+last())}
 {const m=Object.keys(t.MATS)[0];t.invAdd('mat',m,2);const i=P.inv.findIndex(x=>x&&x.k==='mat'&&x.id===m),n=P.inv[i].n,g=t.ITEM_KINDS.mat.fetches(P.inv[i],ash),g0=P.gold;t.act('sell-loot',String(i));
  ok(P.gold===g0+g&&!P.inv[i]&&last()==='You sell '+n+' '+t.MATS[m].n.toLowerCase()+(n>1?'s':'')+' for '+g+' gold.'+back.replace(' it ',n>1?' them ':' it '),'sell-loot: '+last())}
 t.act('tab','smith');{t.act('buy-quiver','q_soldier');ok(last()==='You buy a soldier’s quiver, 40 iron arrows. Wear it in your inventory.','buy-quiver: '+last())}
 {const st=t.smithStock(ash),first=st[0],n0=st.length,c0=t.invCount('gear',first);t.act('buy-gear','0');ok(first&&st.length===n0-1&&t.invCount('gear',first)===c0+1&&last()==='You buy the '+t.ITEMS[first].n+'.','buy-gear: '+last())}
 t.act('tab','stable');{const id=t.stableStock(ash).find(k=>t.canBuyMount(ash,k));P.gear.mount=null;const g0=P.gold;t.act('buy-mount',id);
  ok(P.gear.mount===id&&P.gold===g0-t.gearPrice(id)&&last()==='You buy a '+t.ITEMS[id].n+' and ride it out of the stable.','buy-mount: '+last())}
 t.act('tab','recruit');{const kind=t.RACES.human.melee;t.act('rec-pick',kind);ok(G.town.pick===kind,'rec-pick picks the unit');
  t.act('hire',kind);ok(P.troops[kind]===1&&last()===t.cap1(t.an(t.ST[kind].n.toLowerCase()))+' joins your band.','hire: '+last());
  const g=t.partyRoster(P).groups.find(x=>x.type===kind),n=t.unitSize(kind);P.gold=Math.max(P.gold,5000);ash.vol=Math.max(ash.vol||0,40);t.act('rec-refill',g.id);if(G.town.recAsk)t.act('rec-ok');ok(g.count===n&&P.troops[kind]===n,'rec-refill: his unit filled to '+n);
  const to=t.UP[kind][0];t.rankGain(g,1e6);t.act('rec-tab','train');t.act('rec-upgroup',g.id+':'+to);ok(P.troops[to]===n&&!P.troops[kind]&&/upgraded to .*start again at rank 1/.test(last()),'upgrade: '+last())}
 t.act('tab','tavern');{const f=t.FACS[ash.owner].n;P.fac=null;t.act('contract');ok(P.fac===ash.owner&&last()==='You sign on with the '+f+'. Their enemies are now yours.','contract: '+last());
  t.act('end-contract');ok(P.fac===null&&last()==='You end your contract with the '+f+'.','end-contract: '+last())}
 {P.prisoners={militia:2};const v=t.ransomValue(),g0=P.gold;t.act('ransom');ok(v>0&&P.gold===g0+v&&!Object.keys(P.prisoners).length&&last()==='The broker pays '+v+' gold for 2 prisoners.','ransom: '+last())}
 t.act('leave');while(G.mode==='perk')t.act('perk',G.perkOffer[0]);
 {P.sk.lead.lv=9*PROF.per;const cid='brann',ct=t.townBy(t.COMPS[cid].town);G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.enterTown(ct);t.act('tab','tavern');t.act('hire-comp',cid);ok(!!P.comps[cid],'hire-comp: '+t.COMPS[cid].n+' joins');
  t.act('leave');while(G.mode==='perk')t.act('perk',G.perkOffer[0])}
 {const tw=t.TOWNS.find(x=>x.T.tourney);G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.enterTown(tw);t.act('tab','tavern');P.gold=100;t.act('tourney');ok(P.gold===90&&t.B&&t.B.opts.tournament,'tourney: 10 gold and into the lists')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}finally{SP.setItem=si;SP.getItem=gi}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
