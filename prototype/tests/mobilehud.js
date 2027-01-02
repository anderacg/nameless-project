'use strict';
window.PHONE=true;// (run in a phone's window, 844 x 390 with touch: tests/run-tests.ps1)
Kit.suite(({ok})=>{
 const t=T,G=t.G;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);Kit.clear();Kit.world();G.paused=true;t.updateHUD(true);t.frame();t.MainMenu.frame(performance.now());
 // (a phone’s layout: run it in a phone-sized window, as 844 x 390 with touch)
 if(!window.mobileWorldHud.media.matches)return ok(false,'the mobile layout is on: this suite needs a phone-sized window ('+innerWidth+' x '+innerHeight+')');
 const hud=window.mobileWorldHud,root=hud.root,cv=document.getElementById('game'),stats=document.getElementById('stats'),speed=document.getElementById('speedToggle'),party=document.getElementById('partyToggle');
 const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).display!=='none',rect=e=>e.getBoundingClientRect(),click=id=>document.getElementById(id).click();
 ok(hud.enabled&&visible(root)&&!visible(stats)&&!visible(document.getElementById('wtop'))&&!visible(document.querySelector('.dock')),'mobile world starts with one bottom dock and collapsed party details');
 ok(rect(root).height<=52,'landscape phone HUD fits a single compact row ('+rect(root).height+'px, at most 52)');
 const shared=id=>document.getElementById(id).querySelector('.campaign-command-art');ok(shared('mapToggle')&&shared('charBtn')&&visible(shared('mapToggle'))&&visible(shared('charBtn'))&&shared('mapToggle').getAttribute('viewBox')===shared('mapBtn').getAttribute('viewBox'),'phone Map and Army show the same illustrated artwork as desktop');
 const survey=window.campaignHud.mobileMini,map=t.worldMiniRect(),game=rect(cv),picture=rect(survey.querySelector('canvas')),scale=game.width/t.VW;
 // (the ink look, ui/inkhud.js: the picture cut round, in a circle at the screen's edge by the HUD's one gap, so only its size is kept)
 ok(!survey.hidden&&Math.abs(picture.width-map.w*scale)<1,'painted phone frame preserves the minimap picture size (the ink look\'s round map, at the screen\'s edge with the HUD\'s one gap)');
 ok(document.elementFromPoint(picture.left+picture.width/2,picture.top+picture.height/2)===survey,'the phone minimap remains directly clickable');
 survey.click();t.frame();ok(G.mode==='fullmap'&&survey.hidden,'the painted phone minimap opens the full map and hides with the HUD');t.fullMapKey();t.frame();
 const conditions=[...party.querySelectorAll('.campaign-condition')],desktop=document.querySelector('#stats .campaign-condition');ok(conditions.length===3&&conditions.every(e=>e.querySelector('.campaign-condition-art')&&e.querySelector('.campaign-condition-gauge')),'phone fitness, morale and stamina use the shared icon and gauge components');
 ok(conditions.every(e=>getComputedStyle(e).fontFamily===getComputedStyle(desktop).fontFamily),'phone and desktop condition text use the same font family');
 const buttons=[document.getElementById('pause'),speed,...['mapToggle','charBtn','menuBtn'].map(id=>document.getElementById(id))],r=rect(root);
 ok(buttons.every(b=>{const p=rect(b);return root.contains(b)&&p.width>=44&&p.height>=44&&p.left>=r.left&&p.right<=r.right&&p.bottom<=r.bottom})&&buttons.every((b,i)=>!i||rect(b).left>=rect(buttons[i-1]).right),'the five thumb-sized controls fit in one row without overlapping');
 {const sc=rect(document.getElementById('screen'));ok(r.bottom<=sc.bottom+.5&&r.top>sc.top+sc.height/2,'the dock stays inside the screen at the bottom (the game’s screen: the tests’ fixed view)')}
 click('speedToggle');const choices=hud.choices,cr=rect(choices),sr=rect(speed);ok(!choices.hidden&&speed.getAttribute('aria-expanded')==='true'&&Math.abs(cr.left+cr.width/2-sr.left-sr.width/2)<1&&cr.bottom<=sr.top&&cr.bottom>=sr.top-6&&cr.width<=200,'compact speed choices open right above their own button, a gap between');
 ok([...choices.querySelectorAll('[data-speed]')].every(b=>rect(b).width>=44&&rect(b).height>=44)&&cr.left>=rect(document.getElementById('screen')).left&&cr.right<=rect(document.getElementById('screen')).right,'compact speed choices preserve thumb targets and stay on screen');
 // (the 3D view's camera buttons behind one Camera button beside the speeds (the owner, 2027-01-01: "Make these buttons hide under the
 // camera group button and move to the right panel near game speed menu"): shut till tapped, open through many taps, one drawer at a
 // time, over its own button and clear of the quick bar; no Camera button in the 2D view)
 {const pad=document.getElementById('viewPad'),was=pad.hidden,cam=document.getElementById('camToggle'),box=document.getElementById('worldCamChoices');pad.hidden=true;const flat=visible(cam);pad.hidden=false;
  const shut=visible(cam)&&!visible(pad),beside=rect(cam).left>=rect(speed).right&&rect(cam).left-rect(speed).right<12;click('camToggle');const open=visible(pad)&&choices.hidden,p=rect(box),s=rect(document.getElementById('screen')),b=rect(cam),
   keys=[...pad.querySelectorAll('[data-cam]')].filter(visible),clear=[...document.querySelectorAll('#quickbar .qb-btn')].filter(visible).every(q=>rect(q).left>=p.right||rect(q).bottom<=p.top);
  const say=JSON.stringify([p,b].map(q=>[q.left,q.top,q.right,q.bottom].map(Math.round)))+' '+keys.map(k=>k.dataset.cam+' '+Math.round(rect(k).width)).join(', '),fits=keys.every(k=>rect(k).width>=39.5&&rect(k).left>=p.left&&rect(k).right<=p.right);keys[0].click();keys[2].click();const stays=visible(pad);click('speedToggle');const one=!visible(pad)&&!choices.hidden;click('camToggle');cv.click();const gone=!visible(pad);
  ok(!flat&&shut&&beside,'the camera\'s buttons wait behind Camera, beside Speed; no Camera in the 2D view');
  ok(open&&keys.map(k=>k.dataset.cam).join()==='left,right,up,down,north,focus'&&p.bottom<=b.top&&p.bottom>=b.top-6&&p.left>=s.left&&p.right<=s.right&&clear&&fits,'opened: turn, turn, higher, lower, north, what it keeps to, right over their own button, on the screen and clear of the quick bar ('+say+(clear?'':', on the quick bar')+')');
  ok(stays&&one&&gone,'they stay open while you tap them, and shut for another drawer or a tap on the map');pad.hidden=was;click('speedToggle')}
 choices.querySelector('[data-speed="4"]').click();ok(G.speed===4&&choices.hidden&&speed.textContent.includes('4×'),'choosing a speed updates the existing clock and collapses the picker');
 click('pause');ok(!G.paused&&G.speed===4,'Pause/Play stays directly accessible without changing the selected speed');click('pause');
 click('speedToggle');cv.click();ok(choices.hidden,'tapping the map dismisses the speed picker');
 click('partyToggle');ok(visible(stats)&&party.getAttribute('aria-expanded')==='true'&&rect(stats).bottom<=r.top,'the condition card expands above the dock without covering controls ('+rect(stats).bottom+' <= '+r.top+')');
 ok(rect(stats.querySelector('.campaign-condition-gauge')).width>rect(stats).width*.5,'expanded phone condition meters use the available card width');
 click('speedToggle');ok(!visible(stats)&&!choices.hidden,'opening speed closes party details');
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));ok(choices.hidden&&G.mode==='world','Escape collapses the picker before opening a menu');
 click('menuBtn');t.frame();const panel=document.getElementById('panel');panel.style.animation='none';const p=rect(panel),screen=rect(document.getElementById('screen'));
 ok(G.mode==='esc'&&Math.abs(p.bottom-screen.bottom)<2&&p.top>screen.top,'Menu opens a bottom sheet and pauses the campaign');
 ok(['Skills','Help','Inventory','Quests'].every(name=>[...panel.querySelectorAll('.gm-tile strong')].some(e=>e.textContent===name)),'the menu sheet contains the other mobile windows');
 t.act('esc-resume');t.frame();ok(hud.enabled&&document.getElementById('pause').closest('.mwh-dock')&&G.paused,'Resume restores the same dock controls and pause state');
 click('mapToggle');ok(!hud.mapChoices.hidden&&rect(hud.mapChoices).bottom<=rect(root).top,'Map expands zoom controls above the dock');
 const z=t.VS,out=document.getElementById('zoomOut');if(z>t.MAPZOOM.lo){click('zoomOut');ok(t.VS<z&&!hud.mapChoices.hidden,'zoom out works without closing the Map controls');click('zoomIn');ok(t.VS===z,'zoom in restores the previous scale')}else ok(out.disabled&&!hud.mapChoices.hidden,'zoom limits stay disabled without hiding the Map controls');
 click('mapBtn');t.frame();ok(G.mode==='fullmap'&&!hud.enabled,'Map still opens the full map');t.fullMapKey();t.frame();
 click('charBtn');t.frame();ok(G.mode==='char'&&!hud.enabled,'Army still opens the roster');
 ok(!ERR.length,'mobile HUD interactions have no runtime errors');
});
