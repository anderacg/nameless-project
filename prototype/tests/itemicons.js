'use strict';
// Literal item artwork, complete catalog coverage and matching inventory/loot rendering.
window.RUN=async()=>{const {ok,exc,out}=Kit.report(),t=T;
 try{
  const tables={gear:t.ITEMS,mat:t.MATS,good:t.GOODS,val:t.VALUABLES,quest:t.QUEST_ITEMS},all=Object.entries(tables).flatMap(([kind,table])=>Object.getOwnPropertyNames(table).map(id=>({kind,id,def:table[id]})));
  ok(all.length>400&&all.every(({def})=>def?.n&&t.UI_ILLUSTRATIONS[t.itemArtName(def)]),'all item definitions, including non-enumerable road drinks, resolve to registered artwork');
  const cases=[['val','plate','item_dish'],['val','chalice','item_chalice'],['mat','antler','item_antler'],['mat','silk','silk'],['good','spice','item_spicejar'],['good','liquor','item_liquor'],['quest','map','map'],['gear','wyrmeye','eye'],['gear','g_warhammer_2','item_warhammer'],['gear','g_greatsword_2','item_greatsword'],['gear','g_chanfron_2','item_chanfron'],['gear','g_barding_2','item_barding'],['gear','g_saddle_2','item_saddle'],['gear','g_saddlebags_2','item_saddlebags'],['gear','q_hunter','item_quiver'],['gear','q_wornCase','item_boltcase'],['gear','a_orc-cross-harness','item_harness'],['gear','a_fur','item_furcoat'],['gear','a_arming-cap','item_armingcap'],['gear','a_coif','item_coif'],['gear','a_great-helm','item_greathelm'],['gear','a_horned-closed-helm','item_greathelm'],['gear','bearcoat','item_furcoat'],['gear','trollhide','item_leathercoat']];
  for(const [kind,id,art]of cases)ok(t.itemArtName(tables[kind][id])===art,id+' uses '+art+' rather than an unrelated object');
  ok(['ram','elk','warg','camel','strider','griffin','drake','mule'].every(id=>t.itemArtName(t.ITEMS['m_'+id])==='item_'+id),'non-horse mounts show their own animal species');
  ok(['pony','horse','destrier','courser'].every(id=>t.itemArtName(t.ITEMS['m_'+id])==='mount'),'horse-family mounts keep the shared horse illustration');
  ok(Object.entries(t.ITEMS).filter(([,d])=>d.damaged).every(([,d])=>t.itemArtName(d)===t.itemArtName(t.ITEMS[d.whole])),'damaged items retain the correct intact item family artwork');
  ok(Object.keys(t.BASES).every(base=>t.MATERIALS.every((m,i)=>t.ITEMS[t.gearId(base,i)].art===t.BASES[base].art)),'all material tiers copy their base artwork without changing item identity');
  ok(t.ITEMS.g_warhammer_2.icon==='club'&&t.ITEMS.g_saddle_2.icon==='belt'&&t.ITEMS.g_chanfron_2.icon==='helm','presentation overrides preserve icon keys used by existing game rules');
  ok(t.itemArtName(t.GOODS.water)==='waterskin'&&t.itemArtName(t.GOODS.skin_empty)==='waterskin'&&t.UI_ILLUSTRATIONS.water!==t.UI_ILLUSTRATIONS.waterskin,'physical waterskins remain containers, distinct from the water-need drop');
  ok(t.UI_ICON_SHEETS[t.UI_ILLUSTRATIONS.silk[4]][0]==='art/ui/spider-silk.png','spider silk uses raw web fibers rather than folded cloth');
  const unique=[...new Map(all.map(r=>[t.itemArtName(r.def),r.def])).values()];for(const def of unique)t.itemArtCanvas(def,32);await Promise.all(t.UI_SHEET_IMG.filter(Boolean).map(im=>im.decode()));
  ok(unique.every(def=>{const e=document.createElement('div');e.innerHTML=t.itemIllustration(def,32);return e.querySelector('[data-ui-icon="'+t.itemArtName(def)+'"]')&&t.itemArtCanvas(def,32)?.getContext('2d').getImageData(0,0,32,32).data.some((v,i)=>i%4===3&&v>0)}),'inventory SVGs and dropped-loot canvases render the same selected art for every item family');
  const hammer=t.itemArtCanvas(t.ITEMS.g_warhammer_2,32),club=t.itemArtCanvas({...t.ITEMS.trollclub,col:t.ITEMS.g_warhammer_2.col},32);ok(hammer!==club&&hammer.toDataURL()!==club.toDataURL(),'hammer and club artwork cannot collide in the canvas cache');
  const sheet=new Image();sheet.src=t.UI_ICON_SHEETS[8][0];await sheet.decode();const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;c.getContext('2d').drawImage(sheet,0,0);const g=c.getContext('2d');
  ok(sheet.width===1280&&sheet.height===1536,'new semantic item atlas loads at its registered size');
  ok(Object.entries(t.UI_ILLUSTRATIONS).filter(([k])=>k.startsWith('item_')).every(([k,a])=>{const data=g.getImageData(a[0],a[1],a[2],a[3]).data;let colors=new Set();for(let n=0;n<data.length;n+=4)if(data[n+3])colors.add(data[n]+','+data[n+1]+','+data[n+2]);return colors.size>30&&[[0,0],[255,0],[0,255],[255,255]].every(([x,y])=>g.getImageData(a[0]+x,a[1]+y,1,1).data[3]===0)}),'all new icons have colored foregrounds and transparent crop corners, without square backgrounds');
 }catch(e){exc(e)}finally{out()}
};
