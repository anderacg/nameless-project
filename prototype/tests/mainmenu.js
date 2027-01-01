'use strict';
// The main menu (ui/mainmenu.js) on the game's own page, loaded in a frame as a player opens it (no ?test=, so no world made at
// load): no map, holdings or camps until a campaign starts or a save loads; the menu alone, its five buttons, Continue dimmed with
// no save; the arrows move between the buttons and Esc does nothing there; New Campaign opens the New game page (your
// hero, Next to your past, a past then the New world screen; each Back a page back); it fits a phone on its side (844 x 390) and
// a desktop (1600 x 900); its scene is seeded (drawn twice, the same pixels); a campaign started makes the world, and the Esc
// menu's Main menu lets it go again.
window.RUN=()=>{
  const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);let done=false;
  window.requestAnimationFrame=()=>0;Kit.fresh();
  const frame=document.createElement('iframe');frame.width=844;frame.height=390;frame.style.cssText='position:absolute;left:-12000px;top:0;border:0';
  const finish=()=>{if(done)return;done=true;clearTimeout(timer);frame.remove();const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
  const timer=setTimeout(()=>{ok(false,'the page and its checks finish within 60 seconds');finish()},60000);
  const later=(ms,fn)=>setTimeout(()=>{try{fn()}catch(e){o.push('EXC '+e.message+' '+e.stack);finish()}},ms);
  // (the page's files run after its load now, by its launch screen: core/boot.js GAME_READY)
  frame.onload=()=>(frame.contentWindow.GAME_READY||Promise.resolve()).then(()=>later(400,()=>{
    const w=frame.contentWindow,d=frame.contentDocument,ev=s=>w.eval(s),mm=d.getElementById('mainmenu'),q=s=>mm.querySelector(s);
    const errs=[];w.addEventListener('error',e=>errs.push(e.message));
    // ---- at load: no world, the menu alone
    ok(ev('WM')===null&&ev('TOWNS.length')===0&&ev('CAMP_SPOTS.length')===0&&ev('MADE_HOLDINGS.length')===0,'the page opens with no world made: no map, holdings or camps');
    ok(ev('G.mode')==='title'&&ev('G.menu')==='main'&&!mm.hidden&&d.getElementById('ov').hidden&&d.getElementById('screen').dataset.mode==='title','on the main menu, alone (no window over it, the HUD hidden)');
    const names=[...mm.querySelectorAll('.mm-btn')].map(b=>b.textContent);
    ok(names.join()==='New Campaign,Continue,Load game,Settings,Quit','its five buttons: '+names.join(', '));
    // (which build this is, at the title's foot: core.js BUILD and the version tags' code, the owner 2026-12-17: "add version tags")
    {const b=q('.mm-build').textContent,code=ev('buildCode()'),tags=d.querySelectorAll('script[src*="?v="]').length;
     ok(tags>300&&/^[0-9a-f]{6}$/.test(code)&&b==='Build '+ev('BUILD')+' · '+code,'the title\'s foot names the build and the code of its '+tags+' tagged scripts: '+b)}
    ok(q('[data-mm="continue"]').disabled&&/No saved game/.test(q('[data-mm="continue"]').title),'Continue is dimmed with no save');
    // ---- it fits: every button and the lore on the screen, apart; no scrolling; buttons big enough for a thumb
    const fits=(W,H,tag)=>{const ban=q('.mm-banner').getBoundingClientRect(),lore=q('.mm-lore').getBoundingClientRect(),bs=[...mm.querySelectorAll('.mm-btn,.mm-more button')].map(b=>b.getBoundingClientRect()),mobile=mm.dataset.mobile==='true';
      const inside=r=>r.left>=0&&r.top>=0&&r.right<=W+.5&&r.bottom<=H+.5;
      ok(bs.every(inside)&&(mobile||inside(lore)&&lore.left>=ban.right)&&d.documentElement.scrollWidth<=W&&d.documentElement.scrollHeight<=H,tag+': every button fits, nothing scrolls');
      ok(bs.slice(0,5).every(r=>r.height>=(mobile?44:40)&&r.width>=150),tag+': all five buttons big enough to press ('+bs.slice(0,5).map(r=>Math.round(r.width)+'x'+Math.round(r.height)).join(', ')+')');
      const ti=q('.mm-title canvas').getBoundingClientRect(),art=q('.mm-art');
      if(mobile)ok(ban.width===W&&Math.abs(bs[0].left+bs[0].width/2-W/2)<1&&ev('MainMenu.scene')===null&&art.width===1&&q('.mm-cloth').width===1&&w.getComputedStyle(art).display==='none'&&w.getComputedStyle(q('.mm-lore')).display==='none',tag+': centred full-screen mobile menu, no scene or cloth allocated');
      else{const em=q('.mm-emblem canvas').getBoundingClientRect();ok(em.width>0&&em.bottom<=ti.top+1&&ti.width<=ban.width&&ev('MainMenu.scene')===null&&art.width===1&&w.getComputedStyle(mm).backgroundImage.includes('menu-world.webp'),tag+': emblem, title and static local world background restored on desktop')}};
    ev("MainMenu.size='';MainMenu.frame(performance.now())");fits(844,390,'844 × 390');
    // ---- the scene: seeded, the same pixels drawn twice
    ok(ev(`(()=>{const a=PX.canvas(400,240),b=PX.canvas(400,240);new MenuArt.MenuScene(400,240,100).draw(a.getContext('2d', { willReadFrequently: true }),3);new MenuArt.MenuScene(400,240,100).draw(b.getContext('2d', { willReadFrequently: true }),3);
      const x=a.getContext('2d', { willReadFrequently: true }).getImageData(0,0,400,240).data,y=b.getContext('2d', { willReadFrequently: true }).getImageData(0,0,400,240).data;for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true})()`),'the scene is seeded: drawn twice, the same pixels');
    // ---- the keys: arrows between the open buttons (Continue skipped), Esc nothing
    const key=k=>w.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,code:k,bubbles:true}));
    q('[data-mm="new"]').focus();key('ArrowDown');const a1=d.activeElement.textContent;key('ArrowUp');key('ArrowUp');const a2=d.activeElement.textContent;key('Escape');
    ok(a1==='Load game'&&a2==='Quit'&&ev('G.menu')==='main'&&ev('G.mode')==='title','the arrows move between the open buttons (down: '+a1+', up twice: '+a2+'); Esc does nothing on the main menu');
    q('[data-mm="load"]').click();ok(ev('G.menu')==='load'&&d.querySelectorAll('.save-slot').length===7,'Load game below Continue opens all seven slots, even with no save');
    d.querySelector('#panel .nav [data-nav="back"]').click();
    // ---- New Campaign: the New game page over the scene, in two pages since 2026-11-07 (ui.js showTitle: your hero, Next, then
    // your past); a past opens the New world screen, each Back a page back
    q('[data-mm="new"]').click();
    ok(ev('G.menu')==='new'&&mm.dataset.page==='new'&&w.getComputedStyle(q('.mm-banner')).display==='none'&&!d.getElementById('ov').hidden,'New Campaign: the New game page, the scene behind it, the banner put away');
    {d.querySelector('#panel .nav [data-act="menu"][data-arg="past"]').click();ok(ev('G.menu')==='past','its Next: your past');
      const art=[...d.querySelectorAll('#panel .origin-card .origin-art')];
      ok(art.length===8&&new Set(art.map(el=>el.getAttribute('src'))).size===8&&art.every(el=>ev('Busts').is(el.getAttribute('src'))||el.getAttribute('src').startsWith('art/portrait/game/pasts/')),'all eight pasts have a picture of their own: their scene of models, else their painting');
      const past=d.querySelector('#panel [data-act="begin"][data-arg="world:soldier"]'),color=el=>w.getComputedStyle(el).color;
      const ink=()=>color(past)==='rgb(33, 27, 39)'&&[...past.querySelectorAll(':scope > strong, :scope > span')].every(el=>color(el)===color(past));
      past.classList.add('ui-clicked');ok(ink(),'pressed past card uses dark ink for the title, weapon and description');past.classList.remove('ui-clicked');
      past.setAttribute('aria-selected','true');ok(ink(),'selected past card also uses dark ink');past.removeAttribute('aria-selected');
      const controls=d.createElement('div');past.parentElement.after(controls);
      controls.innerHTML='<button class="btn talk-r primary"><b class="talk-k">1</b><small class="talk-out">Reward</small><span class="talk-odds bad">10%</span></button>'+
        '<button class="fb-choice on"><span><strong>Pick</strong><small>Details</small></span></button><button class="gm-tile ui-clicked"><strong>Army</strong><kbd>C</kbd></button>'+
        '<button class="rail-i on"><span class="ri-t"><b>Market</b></span><kbd>1</kbd></button><button class="rkact ui-clicked"><span class="rka-t"><b>Recruit</b><small>Cost</small></span><kbd>R</kbd></button>'+
        '<button class="card menu save-slot ui-clicked"><span class="mt"><strong>Save</strong><span>Day 2</span></span></button><button class="btn ui-clicked"><small>Continue</small></button>';
      ok([...controls.querySelectorAll('button,strong,small,b,kbd,.mt span')].every(el=>color(el)==='rgb(33, 27, 39)')&&
        color(controls.querySelector('.talk-odds'))==='rgb(75, 23, 34)','shared gold controls keep labels and shortcuts dark, with distinct readable odds');
      const screen=d.getElementById('screen'),mode=screen.dataset.mode,pressed=controls.lastElementChild;
      const fill=w.getComputedStyle(pressed).backgroundImage;screen.dataset.mode='battle';
      ok(w.getComputedStyle(pressed).backgroundImage===fill&&color(pressed)===color(pressed.firstElementChild),'an open battle panel keeps its own pressed fill and readable label');
      screen.dataset.mode=mode;controls.remove();
      past.click();ok(ev('G.menu')==='world'&&/New world/.test(d.getElementById('panel').textContent)&&ev('WM')===null,'a past: the New world screen, still no world made');
      d.querySelector('#panel [data-act="ws-back"]').click();ok(ev('G.menu')==='past','its Back: your past again');
      d.querySelector('#panel .nav [data-nav="back"]').click();ok(ev('G.menu')==='new','and Back: your hero')}
    d.querySelector('#panel .nav [data-nav="back"]').click();ok(ev('G.menu')==='main'&&!mm.hidden&&mm.dataset.page==='main'&&d.getElementById('ov').hidden,'Back: the main menu again');
    // ---- portrait, then back to the desktop's illustrated menu
    frame.width=390;frame.height=844;
    later(250,()=>{ev('MainMenu.frame(performance.now())');fits(390,844,'390 x 844');
    frame.width=1600;frame.height=900;
    later(300,()=>{ev('MainMenu.frame(performance.now())');fits(1600,900,'1600 × 900');const bw=q('.mm-banner').getBoundingClientRect().width/1600;ok(bw>=.22&&bw<=.3,'the banner about a quarter of the width ('+Math.round(bw*100)+'%)');
      // ---- a campaign makes the world; the Esc menu's Main menu lets it go, the menu alone again
      ev("LOADING.sync=true;G.quietEvents=true;act('begin','soldier')");ok(!!ev('WM')&&ev('TOWNS.length')>0&&ev('G.mode')==='world','a campaign started makes its world ('+ev('WM.gen')+', '+ev('TOWNS.length')+' holdings)');
      ev('MainMenu.frame(performance.now())');ok(mm.hidden,'and the menu steps aside');
      ev("showEsc();escAct('esc-leave','main')");ev('MainMenu.frame(performance.now())');
      ok(ev('WM')===null&&ev('TOWNS.length')===0&&ev('G.mode')==='title'&&!mm.hidden&&mm.dataset.page==='main','the Game Menu’s Main menu (Leave anyway): back on the main menu, the world let go');
      ok(!errs.length,'no errors on the page'+(errs.length?': '+errs.join('; '):''));finish()})})}));
  frame.src='Ashmark.html';document.body.appendChild(frame);
};
