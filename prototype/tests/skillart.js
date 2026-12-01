'use strict';
// Semantic skill artwork across proficiency trees, assigned slots and shared battle rendering.
window.RUN=async()=>{const {ok,exc,out}=Kit.report(),t=T;
 try{
  const profs=Object.keys(t.SKILLS),abilities=Object.keys(t.HSKILLS),traits=t.HERO_TRAITS.map(d=>d.id),names=Object.keys(t.UI_ILLUSTRATIONS).filter(k=>k.startsWith('skill_'));
  ok(profs.length===19&&profs.every(k=>t.skillIconName(k)==='skill_prof_'+k),'all 19 proficiencies have dedicated semantic artwork');
  ok(abilities.length>=10&&abilities.every(k=>t.UI_ILLUSTRATIONS[t.skillIconName(k)])&&new Set(['whirl','leap','quake','dash','volley','fireball','nova','heal','cry','banner'].map(t.skillIconName)).size===10,'hero and weapon abilities resolve to matching action artwork; the ten core hero abilities remain distinct');
  ok(traits.length===4&&traits.every(k=>t.UI_ILLUSTRATIONS[t.skillIconName(k)])&&new Set(traits.map(t.skillIconName)).size===4,'combo, dodge, shove and shield bash have separate move illustrations');
  ok(names.length===42&&new Set(names.map(k=>JSON.stringify(t.UI_ILLUSTRATIONS[k]))).size===42,'42 skill illustrations have distinct native atlas crops');
  ok(t.skillIconName(null)==='skills'&&t.skillIconName('unknown-skill')==='skills'&&t.skillIconName('constructor')==='skills','empty slots and unknown skills retain the shared neutral symbol');
  const nodes=Object.values(t.TREE).filter(n=>n.t!=='b');ok(nodes.every(n=>t.UI_ILLUSTRATIONS[t.nodeIcon(n)]),'every non-bonus tree node resolves to registered artwork');
  ok(t.nodeIcon(t.TREE.lead_cry)==='skill_cry'&&t.nodeIcon(t.TREE.twoh_shake)==='skill_leap'&&t.nodeIcon(t.TREE.scout_eye)==='skill_prof_scout','active upgrades and scouting nodes select their action or discipline rather than unrelated items');
  ok(Object.entries(t.BAND_SKILL_ICON).every(([k,v])=>v===t.skillIconName(k)),'company proficiency summaries share the same skill illustrations');
  ok(t.UI_ORDER_ART.lunge[0]==='skill_dash'&&t.UI_ORDER_ART.volley[0]==='skill_volley'&&t.UI_ORDER_ART.rally[0]==='skill_cry'&&t.UI_ORDER_ART.counter[0]==='skill_riposte','battle skill buttons use matching action illustrations and retain command identities');
  ok(t.UI_ORDER_ART.mount[1]==='up'&&t.UI_ORDER_ART.dismount[1]==='down'&&t.UI_ORDER_ART.storm[1]==='bolt','battle action modifiers remain distinct over the new artwork');
  const saved=t.P.comps,who=t.G.skWho,c={lv:20,xp:0,tree:abilities.map(k=>t.HSKILLS[k].learn),slots:abilities.slice(0,10),sk:Object.fromEntries(profs.map(k=>[k,{lv:100,xp:0}])),gear:t.emptyGear()};
  try{t.P.comps={...saved,brann:c};t.G.skWho='brann';const e=document.createElement('div');e.innerHTML=t.skillBarBody();
   ok(c.slots.every((k,i)=>e.querySelector('[data-act="sk-slot"][data-arg="'+i+'"] [data-ui-icon="'+t.skillIconName(k)+'"]')),'every populated skill slot displays its assigned ability artwork');
   ok(abilities.every(k=>e.querySelector('.row [data-ui-icon="'+t.skillIconName(k)+'"]')),'known ability rows use the same icons as the assigned slots');
   c.slots[0]=null;e.innerHTML=t.skillBarBody();ok(c.slots[0]&&t.HSKILLS[c.slots[0]].wpn&&e.querySelector('[data-act="sk-slot"][data-arg="0"] [data-ui-icon="'+t.skillIconName(c.slots[0])+'"]'),'companion weapon-art autofill retains matching artwork');
   const learned=c.tree;c.tree=abilities.filter(k=>!t.HSKILLS[k].wpn).map(k=>t.HSKILLS[k].learn);c.slots[0]=null;e.innerHTML=t.skillBarBody();ok(e.querySelector('[data-act="sk-slot"][data-arg="0"] [data-ui-icon="skills"]'),'an empty slot without an available weapon art stays visually neutral');c.tree=learned;
   e.innerHTML=t.profBody();ok([...e.querySelectorAll('[data-ui-icon]')].filter(n=>n.dataset.uiIcon.startsWith('skill_prof_')).length===Object.keys(t.COMP_SK).length,'companion proficiency rows use their discipline artwork');
   e.innerHTML=t.traitBody();ok(traits.every(k=>e.querySelector('[data-ui-icon="'+t.skillIconName(k)+'"]')),'basic trait cards show their own move artwork');
  }finally{t.P.comps=saved;t.G.skWho=who;}
  for(const index of [14,15]){const sheet=t.UI_ICON_SHEETS[index],im=new Image();im.src=sheet[0];await im.decode();ok(im.width===sheet[1]&&im.height===sheet[2],'skill atlas '+index+' loads at registered dimensions');const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);ok(names.filter(k=>t.UI_ILLUSTRATIONS[k][4]===index).every(k=>{const a=t.UI_ILLUSTRATIONS[k],d=g.getImageData(a[0],a[1],256,256).data;let visible=0,colors=new Set();for(let n=0;n<d.length;n+=4)if(d[n+3]){visible++;colors.add(d[n]+','+d[n+1]+','+d[n+2]);const x=n/4%256,y=Math.floor(n/4/256);if(x<14||x>241||y<14||y>241)return false;}return visible>1000&&visible<256*256*.9&&colors.size>30;}),'skill atlas '+index+' has detailed foregrounds, consistent margins and transparent backgrounds');}
  ok(names.every(k=>{const e=document.createElement('div');e.innerHTML=t.icon(k,18);const n=e.firstElementChild;return n?.getAttribute('width')==='18'&&n.getAttribute('aria-hidden')==='true'&&n.querySelector('image');}),'all skill illustrations keep small-size rendering and decorative accessibility contracts');
 }catch(e){exc(e)}finally{out()}
};
