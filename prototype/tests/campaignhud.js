'use strict';
// One HUD on every screen (the owner, 2026-12-13: "Please remove square mini map completely, use one design for pc and mobile"): at a
// PC's size (this suite's 1280 x 800 window, no touch) the map's HUD is the phone's ink design, the minimap only the round one, and
// none is drawn under a window; the Forged chrome and its setting are gone. The phone's own layout: tests/mobilehud.js, inklook.js.
Kit.suite(({ok})=>{
 const t=T,G=t.G;window.requestAnimationFrame=()=>0;Kit.begin('soldier',23);Kit.clear();Kit.world();G.paused=true;const home=Kit.goHome('Ashford');t.P.x=home.x+40;t.P.y=home.y+30;t.updateHUD(true);t.frame();t.MainMenu.frame(performance.now());
 const hud=window.campaignHud,screen=document.getElementById('screen'),rect=e=>e.getBoundingClientRect(),visible=e=>!!e&&!!e.getClientRects().length&&getComputedStyle(e).display!=='none',mini=hud.mobileMini;
 ok(!t.HOLD_PLAQUE.on,'holding banners are hidden by default while their artwork remains available');
 ok(innerWidth>=1000&&!window.mobileWorldHud.media.matches&&screen.classList.contains('mobile-world')&&screen.classList.contains('campaign-world')&&screen.classList.contains('ink')&&window.mobileWorldHud.enabled,'at a PC size ('+innerWidth+' x '+innerHeight+', no touch) the map has the one HUD, the phone\'s ink design');
 ok(visible(window.inkHud.hero)&&visible(document.querySelector('.mwh-dock'))&&visible(window.inkHud.dial),'its army card, round buttons and the day\'s dial show');
 ok(!document.querySelector('.campaign-chrome,.campaign-survey,.campaign-mini-slot,.campaign-company,.campaign-rail,.campaign-region'),'the Forged chrome is gone: no rail, company panel, region card or square map slot');
 ok(!('inklook' in t.PREFS)&&!t.SETTINGS_SECTIONS.some(s=>s.keys.includes('inklook')),'and its setting (Settings → Interface style)');
 // (the round minimap: over its spot on the map, its picture the live one, a tap on it the full map)
 const r=t.worldMiniRect(),c=rect(t.cv),k=c.width/t.VW,m=rect(mini),cs=getComputedStyle(mini);
 ok(visible(mini)&&hud.mini&&cs.borderRadius==='50%'&&mini.querySelector('canvas')?.width>0,'the minimap is the round one, its picture the live map ('+cs.borderRadius+')');
 ok(m.left>c.left+c.width*.7&&m.right<=c.right+1&&m.top<c.top+c.height/3,'at the top right, at the screen\'s edge (the ink look, ui/inkhud.js) ('+Math.round(m.left)+','+Math.round(m.top)+' '+Math.round(m.width)+')');
 ok(t.fullMapHit({x:r.x+r.w/2,y:r.y+r.h/2})&&!t.fullMapHit({x:r.x-5,y:r.y-5}),'its taps hit where it is drawn');
 // (under a window: no minimap at all, neither the round one nor a square one on the canvas; the HUD behind it hidden, as on a phone)
 {const was=window.drawMiniMap;let drawn=0;window.drawMiniMap=V=>{drawn++;return was(V)};
  try{t.showPanel('<div class="hd">A window</div>','test');t.frame();t.updateHUD(true);
   ok(!hud.mini&&mini.hidden&&!drawn&&[...document.querySelector('.hudlayer').children].every(e=>!visible(e)),'under a window no minimap is drawn, round or square, and the HUD behind it is hidden ('+drawn+' drawn)');
   t.hidePanel();t.frame();t.updateHUD(true);ok(hud.mini&&!mini.hidden&&drawn>0,'shut, the round one is back')}
  finally{window.drawMiniMap=was}}
 // (the same pieces' art: the commands' pictures, the conditions' icons)
 ok(document.querySelectorAll('.campaign-command-art').length>=5,'illustrated command icons survive input initialization');
 // (the panels' see-through fill, --campaign-surface, laid on a panel of an odd size: no pixel of it covered by two of its pieces
 //  (four corner halves each 51% across once laid it twice down the middle and across it, a dark cross: the owner, 2026-11-20))
 for(const v of ['--campaign-surface']){const el=document.createElement('div');el.style.cssText='position:absolute;left:0;top:0;width:83px;height:47px;border:1px solid transparent;background:var('+v+')';screen.appendChild(el);
   const cs=getComputedStyle(el),W=el.offsetWidth,H=el.offsetHeight,sz=cs.backgroundSize.split(','),pos=cs.backgroundPosition.split(','),cover=new Uint8Array(W*H);
   // (a length as computed: px, a share of L, or calc(a% - b px); an entry's two values, a calc() one of them
   const len=(q,L)=>{const m=/^calc\(([\d.]+)% - ([\d.]+)px\)$/.exec(q);return m?m[1]/100*L-m[2]:q.endsWith('%')?parseFloat(q)/100*L:parseFloat(q)},two=z=>z.trim().match(/calc\([^)]*\)|\S+/g);
   sz.forEach((z,i)=>{const [zw,zh]=two(z),w=len(zw,W),h=len(zh,H),[px,py]=two(pos[i]),x=len(px,W-w),y=len(py,H-h);for(let j=Math.round(y);j<Math.round(y+h);j++)for(let k=Math.round(x);k<Math.round(x+w);k++)if(j>=0&&k>=0&&j<H&&k<W)cover[j*W+k]++});
   el.remove();let twice=0,none=0;for(const c of cover){if(c>1)twice++;if(!c)none++}
   ok(sz.length>1&&!twice&&!none,v+': its '+sz.length+' pieces cover an 83 x 47 panel once each, nowhere twice ('+twice+' px), nowhere left bare ('+none+' px)')}
 // (a command's button not on the page when the HUD first looks (the owner's stack from a phone, 2026-11-21: a game's first update
 //  stopped in sync on a button it did not find): passed by, the rest given their art, and it given its own once it is there)
 {const b=document.getElementById('campBtn'),home=document.createComment('camp'),art=()=>b.querySelectorAll('.campaign-command-art').length;b.before(home);b.remove();b.querySelector('.campaign-command-art')?.remove();hud.iconsReady=false;
  let err='';try{hud.sync()}catch(x){err=x.message}ok(!err&&!hud.iconsReady&&document.querySelectorAll('#mapBtn .campaign-command-art').length===1,'a button missing from the page does not stop the HUD: the others keep their one picture'+(err?' ('+err+')':''));
  home.after(b);home.remove();hud.sync();hud.sync();ok(hud.iconsReady&&art()===1,'back on the page it is given its picture, once')}
 // (a fight on the map: the phone's battle dock, its balance of power no wider than 900 px on this wide screen and centred, its round
 //  buttons at the bottom right as the map's (the owner, 2026-12-13: "Make the battle bar's buttons round too"), the round minimap over it)
 {t.WORLD_BATTLE.on=true;const P=t.P;P.troops={hum_foot:5,hum_bow:4};const enemy=t.asParty({kind:'bandits',troops:['militia','archer'],x:P.x+70,y:P.y,cool:0});
  G.enc={kind:'party',ref:enemy,list:enemy.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});for(let i=0;i<1600&&t.B.muster?.active;i++)t.updateBattle(.1);t.frame();
  const bh=window.mobileBattleHud,d=rect(bh.root.querySelector('[data-bplace="status"]')),k=rect(bh.root.querySelector('.mbh-dock')),sc=rect(screen),mid=d.left+d.width/2-(sc.left+sc.width/2);
  ok(G.mode==='battle'&&t.B.world&&bh.enabled&&visible(bh.root)&&d.width<=901&&Math.abs(mid)<24&&sc.right-k.right<24,'a fight on the map has the phone\'s battle dock: its balance '+Math.round(d.width)+' px wide, centred on the screen ('+Math.round(mid)+' px off), its buttons '+Math.round(sc.right-k.right)+' px from the right');
  ok(hud.mini&&visible(mini)&&mini.querySelector('canvas')?.width>0,'and the round minimap over it');
  // (a tap on it in a fight: the view looks there, not the full map)
  {const was=window.camCentre,seen=[];window.camCentre=(x,y)=>seen.push([x,y]);
   try{const c=rect(mini.querySelector('canvas'));mini.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:c.left+c.width/2,clientY:c.top+c.height/2}))}finally{window.camCentre=was}
   ok(G.mode==='battle'&&seen.length===1&&seen[0].every(Number.isFinite)&&mini.getAttribute('aria-label')==='Look there','a tap on it looks there ('+JSON.stringify(seen[0]&&seen[0].map(Math.round))+'), the full map not opened')}
}
 G.mode='title';t.frame();ok(!visible(mini)&&!visible(window.inkHud.hero),'none of it leaks onto the title screen');
});
