'use strict';
// Legacy windows, fieldbooks, HUD and external prompts share readable translucent materials.
window.RUN=()=>{const {ok,exc,out}=Kit.report(),t=T,p=t.panel,sc=document.getElementById('screen'),mode=sc.dataset.mode,classes=sc.className;
 window.requestAnimationFrame=()=>0;
 const css=e=>getComputedStyle(e),alpha=e=>{const m=css(e).backgroundColor.match(/[\d.]+/g);return m?.length===4?+m[3]:1};
 try{
  p.style.animation='none';
  for(const [name,body]of [
   ['legacy','<div class="top"><h2>Load game</h2></div><div class="slots"><button class="card save-slot">Slot 1</button></div>'],
   ['fieldbook','<div class="fb-shell"><div class="fb-head"><h2>Army</h2></div><div class="fb-body"><div class="fb-pane"><button class="btn">Recruit</button></div></div></div>'],
   ['rail','<div class="rail"><button class="rail-i on">Market</button></div><div class="rwin"><div class="top"><h2>Town</h2></div><div class="rwbody"><button class="btn">Trade</button></div></div>'],
   ['settings',t.settingsPage()]]){
   t.showPanel(body+t.nav(['close',null,'Back']));if(name==='rail')p.classList.add('railed');const c=css(p),b=p.querySelector('.btn');
   ok(c.borderImageSource==='none'&&c.borderTopColor==='rgb(170, 139, 93)',name+': thin brass window frame replaces textured rims');
   ok(alpha(p)>.8&&alpha(p)<.96&&c.opacity==='1',name+': only the background is translucent; content stays opaque');
   ok(c.backgroundImage==='none'&&!css(b).backgroundImage.includes('url('),name+': cover and controls have no wooden texture images');
   ok(css(b).opacity==='1'&&css(b).borderImageSource==='none',name+': text and button frames retain clear contrast');
  }
  t.showPanel('<div class="fb-shell"><div class="fb-pane"><button class="slot">Item</button></div></div><span class="ri-ico">'+t.icon('gold',20)+'</span>'+t.nav(['close',null,'Back']));ok(css(p.querySelector('.fb-pane')).backgroundImage==='none'&&css(p.querySelector('.ri-ico')).backgroundImage==='none'&&css(p.querySelector('.ri-ico')).borderTopWidth==='0px','inventory interiors and town icon wrappers do not add old brown gradients or dark icon boxes');
  t.showTitle('settings');const before=css(p).backgroundColor;t.settingAct('settings-tab','audio');ok(css(p).backgroundColor===before,'settings categories keep the same shared cover');
  t.showPanel('<button class="btn">Normal</button><button class="btn on">Selected</button><button class="btn" disabled>Unavailable</button>'+t.icon('gold',20)+t.nav(['close',null,'Back']));const bs=p.querySelectorAll('button');
  ok(css(bs[0]).backgroundImage!==css(bs[1]).backgroundImage&&+css(bs[2]).opacity<1,'selected and disabled states remain distinct');
  ok(css(p.querySelector('.gico')).backgroundImage==='none'&&css(p.querySelector('.gico')).opacity==='1','illustrated icons have transparent surroundings and remain fully opaque');
  for(const cls of ['gc-card','gc-tip','slot-menu','dice-card']){const e=document.createElement('div');e.className=cls;e.innerHTML='<span>Readable prompt</span>';document.body.appendChild(e);try{ok(alpha(e)>.8&&alpha(e)<.96&&!css(e).backgroundImage.includes('url(')&&css(e).borderImageSource==='none',cls+': external prompt shares translucent plum and brass')}finally{e.remove()}}
  // (the map's HUD is the ink look on every screen (ui/inkhud.js, tests/inklook.js; the owner, 2026-12-13): the battle's bar here)
  {sc.dataset.mode='battle';const e=document.createElement('div');e.className='btop';sc.appendChild(e);try{ok(alpha(e)>.8&&alpha(e)<.96&&css(e).borderImageSource==='none','battle: HUD uses the same translucent material')}finally{e.remove()}}
  sc.dataset.mode='battle';// (the dock's buttons are rings with no panel round them, as the map's: tests/mobilebattlehud.js)
  for(const cls of ['btop','btime','borders','binfo','bboss','mbh-drawer']){const e=document.createElement('div');e.className=cls;sc.appendChild(e);try{ok(alpha(e)>.8&&alpha(e)<.96&&css(e).borderImageSource==='none',cls+': PC/phone/boss battle panel uses the shared translucent cover')}finally{e.remove()}}
  {const e=document.createElement('button');e.className='obtn';e.style.transition='none';sc.appendChild(e);try{const base=css(e).backgroundImage;e.classList.add('armed');ok(css(e).backgroundImage!==base&&css(e).color==='rgb(49, 37, 54)','armed attack orders have a distinct brass state with readable dark text')}finally{e.remove()}}
  ok(!css(sc).getPropertyValue('--campaign-wood').includes('url('),'campaign wood token resolves to the shared plum surface');
 }catch(e){exc(e)}finally{sc.dataset.mode=mode;sc.className=classes;out()}
};
