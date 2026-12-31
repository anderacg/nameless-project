'use strict';
// The windows of the menus (the owner, 2026-10-23): the Game Menu (ui/hub.js: Esc, Tab and the bar's one Menu; a tile per window, a registry),
// your Quests as a window of its own (ui/questwindow.js: Q, Main · Side · Jobs · Archive), the Journal (ui/journal.js: J on its
// last section, L on the Chronicle, the bar's Journal; Chronicle · Lords · Realms, a registry), and the Character window left
// with Hero and Party. Each follows the frame rule (Esc and the bar), from the map.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,q=Kit.q,qa=Kit.qa,scr=q('#screen');
 window.requestAnimationFrame=()=>0;
 Kit.begin('soldier',23);Kit.clear();Kit.world();Kit.goHome('Ashford');
 const esc=()=>Kit.key('Escape','Escape'),key=(c,k)=>Kit.key(c,k),tiles=()=>qa('.gm-tile'),tile=id=>q('.gm-tile[data-arg="'+id+'"]'),sys=()=>qa('.gm-sys-btn'),
  close=()=>q('#panel > .nav [data-nav="close"]'),back=()=>q('#panel > .nav [data-nav="back"]'),tabs=()=>qa('#panel .fb-shell > .fb-tabs .btn').map(b=>b.textContent.trim());
 // ---- the bar: one Menu (the Game Menu), and Journal (was Log)
 {const menus=qa('.dock .dbtn').filter(b=>b.querySelector('.dl')&&b.querySelector('.dl').textContent==='Menu');
  ok(menus.length===1&&menus[0].id==='menuBtn'&&!q('#hubBtn')&&q('#menuBtn kbd').textContent==='Esc'&&q('#journalBtn .dl').textContent==='Journal'&&q('#journalBtn kbd').textContent==='J','the bar: one Menu button (Esc), the Log button now Journal (J)')}
 // ---- the Game Menu: Tab, a tile per window with its key, then the game's own buttons
 key('Tab','Tab');
 ok(G.mode==='esc'&&tiles().map(b=>b.querySelector('strong').textContent+' '+b.querySelector('kbd').textContent).join(', ')==='Army C, Inventory I, Quests Q, Journal J, Map M, Skills K, Help H, Camp Z'&&tiles().every(b=>!b.disabled),
  'Tab: the Game Menu, a tile each: '+tiles().map(b=>b.querySelector('strong').textContent).join(', '));
 ok(sys().map(b=>b.querySelector('strong').textContent).join()==='Save game,Load game,Settings,Main menu,Exit game','under them: '+sys().map(b=>b.querySelector('strong').textContent).join(', '));
 ok(!back()&&close()&&close().textContent==='Resume','the frame rule: its bar, Resume on the right');
 key('Tab','Tab');ok(G.mode==='esc','Tab in the menu moves between its buttons: it stays open');
 esc();ok(G.mode==='world','Esc resumes');
 q('#menuBtn').click();ok(G.mode==='esc','the bar’s Menu opens it');q('#menuBtn').click();ok(G.mode==='world','and closes it');
 esc();ok(G.mode==='esc'&&tiles().length===8,'Esc with no window open: the same menu');esc();ok(G.mode==='world','(resumed)');
 // ---- over a window (the bar's Menu): every tile greyed, Resume back to the window; Esc in a window steps back first
 {Kit.world();t.openQuests();q('#menuBtn').click();ok(G.mode==='esc'&&tiles().every(b=>b.disabled&&/Close the window in front first/.test(b.textContent)),'over a window: every tile greyed (Close the window in front first)');
  esc();ok(G.mode==='quests','Esc: back to the window');esc();ok(G.mode==='esc'&&G.esc.html==null,'Esc in the window, at its top level: its Back, the Game Menu (the window closed)');esc();ok(G.mode==='world','one more Esc resumes');Kit.world()}
 // ---- each tile opens its window
 const opens={army:()=>G.mode==='char'&&G.char==='roster',inventory:()=>G.mode==='inv',quests:()=>G.mode==='quests',journal:()=>G.mode==='journal',map:()=>G.mode==='fullmap'};
 for(const [id,is] of Object.entries(opens)){Kit.world();t.showEsc();tile(id).click();ok(is(),'the '+id+' tile opens its window ('+G.mode+')');Kit.world()}
 {Kit.world();const c0=!!P.camp;t.showEsc();tile('camp').click();const b=q('#panel [data-act="road-camp"]'),near=G.mode;b?.click();const m=(q('#log')?.lastElementChild||{}).textContent||'';ok(near==='roadguide'&&b&&G.mode==='world'&&(!!P.camp!==c0||!!G.pitch||/camp here/.test(m)),'the camp tile opens Nearby, its Make camp makes camp, as Z does: '+m);if(P.camp)t.breakCamp();G.pitch=null;P.tx=P.ty=null}
 // ---- the Menu's registry: a window adds its tile
 {Kit.world();let opened=0;t.defineMenuEntry('zz_test',{label:'Test window',icon:'book',key:'X',open:()=>{opened++}});
  try{t.showEsc();ok(tile('zz_test')&&/Test window/.test(tile('zz_test').textContent)&&tiles().length===9,'a tile defined: it is in the Game Menu');tile('zz_test').click();ok(opened===1&&G.mode==='world','its tile opens it (the menu closed first)')}
  finally{delete t.MENU_ENTRIES.zz_test;Kit.world()}}
 // ---- your Quests: a window of its own, Q; the Character window keeps Hero and Party
 key('KeyQ','q');
 ok(G.mode==='quests'&&q('.fb-head h2').textContent==='Quests'&&qa('.qw-tabs [data-act="qw-tab"]').map(b=>b.textContent.split(', ')[0]).join('|')==='Main|Side|Jobs|Archive','Q: the Quests window, its tabs Main, Side, Jobs, Archive');
 ok(back()&&back().textContent==='Back'&&back().dataset.act==='fb-menu'&&close().textContent==='Back to map','its bar: Back to the Game Menu, the way out');
 key('KeyQ','q');ok(G.mode==='world','Q again: closed');t.openQuests();esc();ok(G.mode==='esc','Esc: its Back, the Game Menu');esc();ok(G.mode==='world','and resumes');
 t.openChar();ok(G.mode==='char'&&tabs().join('|')==='Roster|March formation|Army skills|Condition|Passengers'&&!q('[data-act="char-tab"][data-arg="quests"]'),'the Army window: Roster, March formation, Army skills, Condition, Passengers ('+tabs().join(', ')+')');
 t.act('char-tab','quests');ok(G.char==='roster','no Quests tab to turn to');Kit.world();
 // ---- the Journal: J on its last section; Chronicle, Lords, Realms, Crown (ui/crown.js), Trainers (ui/trainerlist.js), Family, Houses (ui/family.js); L on the Chronicle
 key('KeyJ','j');
 ok(G.mode==='journal'&&tabs().join('|')==='Chronicle|Lords|Realms|Crown|Letters|Trainers|Family|Houses','J: the Journal, its sections: '+tabs().join(', '));
 t.act('jn-sec','lords');ok(G.jsec==='lords'&&/How each lord feels about you/.test(Kit.text())&&W.lords.filter(l=>!l.gone).every(l=>Kit.text().includes(l.name)===t.KNOWLEDGE.knowsLord(l)),'Lords: only the lords you know');
 t.act('jn-sec','realms');ok(G.jsec==='realms'&&/Your standing/.test(Kit.text())&&/Relations/.test(Kit.text()),'Realms, moved too: your standing, the realms, their relations');
 key('KeyJ','j');ok(G.mode==='world','J again: closed');
 q('#journalBtn').click();ok(G.mode==='journal'&&G.jsec==='realms','the bar’s Journal: opened on the last section (Realms)');
 key('KeyL','l');ok(G.mode==='journal'&&G.jsec==='chronicle'&&q('.chron'),'L: turned to the Chronicle');key('KeyL','l');ok(G.mode==='world','L on the Chronicle: closed');
 t.openJournal('lords');Kit.world();key('KeyL','l');ok(G.jsec==='chronicle','L always opens the Chronicle');esc();ok(G.mode==='esc'&&G.esc.html==null,'Esc on the Journal: its Back, the Game Menu');esc();ok(G.mode==='world','and resumes');
 // ---- the Journal's registry: a section is one definition
 {const S=t.JOURNAL_SECTIONS;t.defineJournalSection('zz_test',{label:'Test pages',icon:'book',render:()=>'<div class="fb-scroll"><p id="zz">A test section.</p></div>',sub:()=>'for the test',back:()=>['jn-sec','chronicle','Back']});
  try{t.chronicleKey();const tb=q('[data-act="jn-sec"][data-arg="zz_test"]');ok(tb&&/Test pages/.test(tb.textContent)&&tabs().length===9,'a section defined: its tab in the Journal ('+tabs().join(', ')+')');
   tb.click();ok(G.jsec==='zz_test'&&q('#zz')&&/for the test/.test(q('.fb-head').textContent)&&back().textContent==='Back','turned to it: its content, its line, its Back');
   esc();ok(G.mode==='journal'&&G.jsec==='chronicle','Esc presses its Back');
   t.act('jn-sec','zz_test');t.act('journal-close');t.openJournal();ok(G.jsec==='zz_test','the last section opened is opened again');t.act('journal-close')}
  finally{delete S.zz_test;Kit.world()}}
 // ---- a phone on its side and upright: the Menu, Quests and the Journal on the screen, 44 px controls
 try{for(const [w,h] of [[844,390],[390,844]]){const back=Kit.screen(w,h);try{
   const s=scr.getBoundingClientRect(),inside=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.left>=s.left-.5&&r.right<=s.right+.5&&r.top>=s.top-.5&&r.bottom<=s.bottom+.5};
   Kit.world();t.showEsc();q('#panel').style.animation='none';
   const rows=els=>new Set(els.map(b=>Math.round(b.getBoundingClientRect().top))).size,sw=q('.gm-sys').getBoundingClientRect().width,hd=[...qa('.fb-gm .fb-head .btn')];
   ok(inside(q('#panel'))&&tiles().every(inside)&&tiles().every(b=>b.getBoundingClientRect().height>=44)&&sys().every(inside)&&sys().every(b=>b.getBoundingClientRect().height>=44)&&hd.every(inside)&&inside(close()),
    'at '+w+' x '+h+': the Game Menu all on the screen, its header, every tile and button at least 44 px ('+Math.round(Math.min(...tiles().map(b=>b.getBoundingClientRect().height)))+', '+Math.round(Math.min(...sys().map(b=>b.getBoundingClientRect().height)))+')'+(()=>{const f=el=>{const r=el.getBoundingClientRect();return[r.left-s.left,r.top-s.top,r.right-s.left,r.bottom-s.top].map(Math.round).join()};return[['panel',q('#panel')],...tiles().map(b=>['tile',b]),...sys().map(b=>['sys',b]),...hd.map(b=>['head',b]),['close',close()]].filter(([,e])=>!inside(e)).map(([n,e])=>'; '+n+' off at '+f(e)).join('')})());
   ok(w>h?rows(tiles())===2&&rows(sys())===1:rows(tiles())===4&&rows(sys())===3&&sys().at(-1).getBoundingClientRect().width>=sw-1,
    'at '+w+' x '+h+': the tiles in a grid ('+rows(tiles())+' rows), the game’s buttons '+(w>h?'in a row':'two a row, the way out full width')+' ('+rows(sys())+' rows)');
   tile('journal').click();q('#panel').style.animation='none';const jt=qa('[data-act="jn-sec"]');
   ok(inside(q('#panel'))&&jt.every(inside)&&jt.every(b=>b.getBoundingClientRect().height>=43.5)&&inside(close()),'at '+w+' x '+h+': the Journal’s sections and its bar on the screen');
   {const cut=jt.filter(b=>{const r=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(b);const c=g.getBoundingClientRect(),i=b.querySelector('.gico')?.getBoundingClientRect(),w=[...b.childNodes].filter(n=>n.nodeType===3&&n.data.trim()).map(n=>{g.selectNodeContents(n);return g.getBoundingClientRect()})[0];
     return c.left<r.left-.5||c.right>r.right+.5||c.top<r.top-.5||c.bottom>r.bottom+.5||i&&w&&i.right>w.left+.5&&i.left<w.right-.5&&i.bottom>w.top+.5&&i.top<w.bottom-.5});
    ok(jt.length>7&&!cut.length&&rows(jt)===(w>h?1:Math.ceil(jt.length/4)),'at '+w+' x '+h+': each section’s icon and word inside its tab, neither over the other ('+rows(jt)+' rows'+(cut.length?'; cut: '+cut.map(b=>b.textContent.trim()).join(', '):'')+')')}
   Kit.world();t.openQuests();q('#panel').style.animation='none';ok(inside(q('#panel'))&&qa('.qw-tabs .btn').every(inside)&&inside(close()),'at '+w+' x '+h+': the Quests window, its tabs and its bar on the screen');
   Kit.world();t.updateHUD(true);const dock=qa('.dock .dbtn').filter(b=>b.getBoundingClientRect().width>0);ok(dock.every(inside),'at '+w+' x '+h+': every button of the bar on the screen ('+dock.length+')')
   }finally{back()}}}
 finally{Kit.world()}
});
