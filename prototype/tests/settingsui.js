'use strict';
// Settings organization and interaction, without starting or modifying a campaign.
window.RUN=()=>{const {ok,exc,out}=Kit.report(),t=T,old=Object.fromEntries(Object.keys(t.PREFS).map(k=>[k,t.prefGet(k)])),tab=t.SettingsView.tab;
 try{
  t.SettingsView.tab='gameplay';t.showTitle('settings');const pn=document.getElementById('panel'),q=s=>pn.querySelector(s),visible=()=>[...pn.querySelectorAll('[role="tabpanel"]')].filter(e=>!e.hidden);
  ok(pn.querySelectorAll('[role="tab"]').length===7&&visible().length===1&&visible()[0].id==='settings-gameplay','seven familiar categories show one settings section at a time');
  ok(!!q('.nav [data-nav="back"]')&&/save automatically/.test(pn.textContent),'automatic saving and the existing Back navigation are explicit');
  ok([...pn.querySelectorAll('[role="tab"]')].every(e=>e.querySelector('[data-ui-icon]')&&document.getElementById(e.getAttribute('aria-controls'))),'category tabs have painted icons and associated panels');
  t.settingAct('settings-tab','audio');const audioTab=q('#tab-audio');ok(audioTab.getAttribute('aria-selected')==='true'&&audioTab===document.activeElement&&visible()[0].id==='settings-audio','changing categories focuses the selected tab and shows its panel');
  audioTab.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));ok(t.SettingsView.tab==='interface'&&document.activeElement.id==='tab-interface','arrow keys navigate and activate categories');
  q('#tab-interface').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));ok(t.SettingsView.tab==='gameplay','Home returns to the first category');
  t.settingAct('settings-tab','graphics');const body=q('.settings-body');body.scrollTop=80;const scroll=body.scrollTop,choice=q('[data-act="fps"][data-arg="30"]');choice.focus();choice.click();
  ok(t.prefGet('fps')===30&&t.prefLoad('fps')===30&&t.SettingsView.tab==='graphics'&&q('.settings-body').scrollTop===scroll&&document.activeElement.dataset.arg==='30','an option saves immediately while preserving category, focus and scroll');
  ok(q('[data-act="fps"][data-arg="30"]').getAttribute('aria-pressed')==='true'&&q('[data-act="fps"][data-arg="60"]').getAttribute('aria-pressed')==='false','selected and unselected controls expose accurate states');
  t.settingAct('settings-tab','audio');const slider=q('[data-setting-volume="volmusic"]');slider.focus();slider.value='37';slider.dispatchEvent(new Event('input',{bubbles:true}));
  ok(t.prefGet('volmusic')===.37&&t.prefLoad('volmusic')===.37&&q('#setting-volmusic-value').textContent==='37%'&&document.activeElement===slider,'volume sliders apply and save exact percentages without replacing the focused slider');
  t.settingAct('sound','off');ok(t.prefGet('mute')&&!!q('#settings-audio [role="status"]')&&q('[data-setting-volume="volmusic"]').value==='37','muting preserves volume levels and explains the state');
  const fps=t.prefGet('fps');t.settingAct('settings-reset');ok(t.prefGet('volmusic')===.37&&q('#reset-audio').textContent==='Confirm reset','reset requires confirmation before changing preferences');t.settingAct('settings-reset');
  ok(t.prefGet('volmusic')===t.PREFS.volmusic.def&&t.prefGet('mute')===t.PREFS.mute.def&&t.prefGet('fps')===fps,'reset restores only the current section');
  t.settingAct('settings-reset');t.settingAct('settings-tab','interface');ok(t.SettingsView.reset===false,'changing categories cancels a pending reset');
  t.settingAct('settings-tab','gameplay');t.settingAct('casual','on');ok([...pn.querySelectorAll('[data-act="bdeploy"]')].every(e=>e.disabled),'manual deployment is clearly unavailable under assisted command');t.settingAct('casual','off');ok([...pn.querySelectorAll('[data-act="bdeploy"]')].every(e=>!e.disabled),'manual command enables deployment choices');
  t.settingAct('settings-tab','advanced');ok(!q('.settings-tools').open,'developer diagnostics start collapsed in Advanced');
  t.settingAct('settings-tab','controls');ok(q('.settings-shortcuts dl dt')&&pn.querySelectorAll('.settings-shortcuts dt').length>10&&visible().length===1,'controls use grouped key/action rows instead of one dense paragraph');
  t.G.mode='esc';t.G.esc={page:'settings'};t.escSettings();t.settingAct('settings-tab','audio');ok(t.G.esc.page==='settings'&&t.SettingsView.tab==='audio'&&!!q('.nav [data-nav="close"]')&&q('.nav [data-nav="close"]').textContent==='Resume','the in-game menu shares the categories while retaining Back and Resume');
  ok(!q('[data-act="bpause"]')&&!q('[data-act="separate"]'),'obsolete battle-start and internal ring-cut switches are not exposed');
  // (the URL's switches as settings (the owner, 2026-12-02: "why not put all thise parameter in url to actual settings"): the painter
  //  workers, the land painted ahead, the map's painter, the GPU canvas)
  // (the two of the map's painting in Advanced, who paints and when: the owner, 2026-12-17, "Are they not the same?")
  t.settingAct('settings-tab','graphics');const inGfx=!!q('#settings-graphics [data-act="painters"]')||!!q('#settings-graphics [data-act="paintahead"]');
  t.settingAct('settings-tab','advanced');ok(!inGfx&&!!q('#settings-advanced [data-act="painters"][data-arg="on"]')&&!!q('#settings-advanced [data-act="paintahead"][data-arg="on"]')&&/Who paints new land/.test(q('#setting-painters-help').textContent)&&/When new land is painted/.test(q('#setting-paintahead-help').textContent),
    'Advanced offers the map\'s painting threads (who paints) and painting land ahead (when); Graphics neither');
  {const AW=t.ArtWorkers,L=AW.list,n=AW.n;let gone=0;AW.list=[{terminate:()=>gone++}];t.settingAct('painters','off');
   ok(t.prefLoad('painters')==='off'&&gone===1&&!AW.list.length&&AW.n===n+1&&AW.per()===0&&!AW.ok(),'Background painting Off: the workers let go at once, none started again');
   t.settingAct('painters','auto');ok(AW.per()===(matchMedia('(pointer: coarse)').matches?t.ART_WORKERS.phone:t.ART_WORKERS.most),'Auto: as many as the data gives this device ('+AW.per()+')');
   t.settingAct('painters','on');ok(AW.per()>=1,'On: one at least, a phone too');AW.list=L}
  t.settingAct('paintahead','on');ok(t.ART_PACE.ahead===t.ART_PACE.lead&&t.ART_PACE.lead>0&&t.prefLoad('paintahead')===true,'Paint land ahead On: '+t.ART_PACE.lead+' ms a frame for the land ahead');
  t.settingAct('paintahead','off');ok(t.ART_PACE.ahead===0,'Off: none, the frame\'s leftover alone');
  t.settingAct('settings-tab','advanced');ok(!q('[data-act="mapart"]')&&!!q('[data-act="gpu"][data-arg="on"]')&&!t.PREFS.mapart,'Advanced offers the GPU canvas, no map painter to choose (the atlas paints the map: the owner, 2026-12-03)');
  t.settingAct('gpu','on');ok(localStorage.getItem('ashmark.gpu')==='1','GPU canvas saved for the next load (core.js RENDER.gpu reads it)');t.settingAct('gpu','off');
 }catch(e){exc(e)}finally{for(const[k,v]of Object.entries(old))t.prefSet(k,v);t.SettingsView.tab=tab;t.SettingsView.reset=false;out()}
};
