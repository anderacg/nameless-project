'use strict';
/* ---------- inventory screen and command feedback ---------- */
// (what each thing in the bag is, its words, its worth and its verbs: its kind, core/items.js itemKind)
function equipmentFeedback(result){
  if(result.reason)toast(result.reason,'bad');
  if(result.ok&&result.moved.length)toast('Into the bag: '+result.moved.join(', ')+'.');
  return result.ok;
}
function equipInto(i,key){
  const s=P.inv[i];if(!equipmentFeedback(heroEquipment.equip(i,key)))return false;
  toast('You equip the '+ITEMS[s.id].n+(key==='offhand'&&ITEMS[s.id].slot==='weapon'?' in your off hand':'')+'.');return true;
}
const invEquip=i=>{const s=P.inv[i];return s&&s.k==='gear'?equipInto(i,targetKey(s.id)):false};
const invUnequip=(key,to)=>equipmentFeedback(heroEquipment.unequip(key,to));
// Drag and drop translate slot names into the same equipment commands used by buttons.
function invMove(from,to){
  if(from===to)return;const fe=String(from).startsWith('eq:'),te=String(to).startsWith('eq:');
  if(fe&&te){equipmentFeedback(heroEquipment.swap(from.slice(3),to.slice(3)));return}
  if(fe){const key=from.slice(3),s=P.inv[to];if(!s)invUnequip(key,to);else if(s.k==='gear'&&accepts(key,s.id))equipInto(to,key);return}
  if(te){const s=P.inv[from];if(s&&s.k==='gear')equipInto(from,to.slice(3));return}
  const a=P.inv[from],b=P.inv[to];
  if(a&&b&&a.k!=='gear'&&b.k===a.k&&a.id===b.id&&b.n<stackOf(b.k,b.id)){const n=Math.min(a.n,stackOf(b.k,b.id)-b.n);b.n+=n;a.n-=n;if(!a.n)P.inv[from]=null;return}
  P.inv[from]=b;P.inv[to]=a;
}
function invSort(){sortInventory();G.invSel=null}

/* the screen: a body with each slot where it is worn, the mount below it, and the bag beside it */
// how an item changes the hero against what it would replace, as a list of "+3 damage" strings
/* (the owner, 2026-11-30: "Make change to compare": a piece's worth is what it does with what you wear, its sets with it) what wearing
   id in key does to your sets: sa, sb, every set's bonus now and after (setMods: two-handed, your off hand into the bag); steps, a
   line for each set that reaches a step or falls below one ([good, words]) */
function setChange(id,key){const k=key||targetKey(id),then={...P.gear,[k]:id};if(twoHanded(id)&&k==='weapon')then.offhand=null;
  const a=gearSets(P.gear),b=gearSets(then),A=new Map(a.map(s=>[s.kind+':'+s.k,s])),Bm=new Map(b.map(s=>[s.kind+':'+s.k,s])),steps=[],of=s=>s.have+(s.of&&s.kind!=='beast'?' of '+s.of:'');
  for(const [n,s] of Bm){const o=A.get(n);if(s.step>(o?o.step:0))steps.push([true,s.n+' set, '+of(s)+': '+setSay(s.m)])}
  for(const [n,s] of A){const o=Bm.get(n),st=o?o.step:0;if(st<s.step)steps.push([false,s.n+' set, down to '+(o?of(o):'none')+(o&&o.m?': '+setSay(o.m):': its bonus lost')])}
  return{sa:setMods(P.gear),sb:setMods(then),steps}}
function gearDiff(id,key){
  const cur=P.gear[key||targetKey(id)],a=ITEMS[id].m,b=cur?ITEMS[cur].m:{},out=[],C=setChange(id,key);
  // (each stat with what the sets gain or lose by it: their bonus after less their bonus now)
  for(const k of Object.keys(GEAR_STAT)){const d=(a[k]||0)-(b[k]||0)+(C.sb[k]||0)-(C.sa[k]||0);if(Math.abs(d)<1e-9)continue;const [n,u,dir]=GEAR_STAT[k],v=u?Math.round(d*100):+d.toFixed(1),good=dir===-1?d<0:d>0;
    out.push('<span class="'+(good?'good':'bad')+'">'+(v>0?'+':'')+v+u+' '+n+'</span>')}
  const sk=new Set([...Object.keys(a.sk||{}),...Object.keys(b.sk||{}),...Object.keys(C.sa.sk),...Object.keys(C.sb.sk)]);for(const k of sk){const d=((a.sk||{})[k]||0)-((b.sk||{})[k]||0)+(C.sb.sk[k]||0)-(C.sa.sk[k]||0);if(d)out.push('<span class="'+(d>0?'good':'bad')+'">'+(d>0?'+':'')+d+' '+SKILLS[k].n+'</span>')}
  for(const [good,w] of C.steps)out.push('<span class="'+(good?'good':'bad')+'">'+w+'</span>');
  return out;
}
function openInv(){if(G.mode!=='world'||G.modal)return;G.mode='inv';G.invArmy=false;G.invSel=null;G.invArm=null;G.invMore=false;G.invTab=G.invTab||'all';renderInv()}
// the selected bag item, if it is gear
const selGear=()=>{const k=G.invSel;if(k==null||String(k).startsWith('eq:'))return null;const s=P.inv[k];return s&&s.k==='gear'?s.id:null};
// a slot: its record (s), its key (a bag slot's index, or eq:slot), its label when empty, its classes (a quest item's bound: marked)
function slotHtml(s,key,label,cls){
  const sel=String(G.invSel)===String(key),K=s&&itemKind(s),rc=s?K.colour(s):'',c=s&&K.cat(s);
  const name=s?K.title(s):label;
  const find=String(key).startsWith('eq:')?'':Finder.attrs('inv',s?name+' '+(c?c.n:''):'');// (the bag's search: ui/invtools.js)
  return '<button class="slot'+(s?'':' empty')+(cls?' '+cls:'')+(c&&!c.drop?' bound':'')+(sel?' sel':'')+'" type="button" data-act="inv-sel" data-arg="'+key+'" draggable="false" aria-pressed="'+sel+'" aria-label="'+name+'" title="'+name+'"'+(rc?' style="--rc:'+rc+'"':'')+find+'>'+
    (s?'<span data-icon="'+s.k+':'+s.id+'"></span>'+(s.n>1?'<b class="cnt">'+s.n+'</b>':''):String(key).startsWith('eq:')?'<small>'+label+'</small>':'')+'</button>';
}
const eqHtml=(key,label,cls)=>slotHtml(P.gear[key]?{k:'gear',id:P.gear[key],n:1}:null,'eq:'+key,label,cls||'eq');
const dropBtn=k=>'<button class="btn sm" type="button" data-act="inv-drop" data-arg="'+k+'">'+(G.invArm===k?'Confirm drop':'Drop')+'</button>';
// (Drop where its category allows it: a quest item is bound)
const dropIf=(k,K)=>K.verb('drop')&&K.verb('drop').shown(k)?dropBtn(k):'';
function detailHtml(){
  const k=G.invSel;if(k==null)return '<p class="muted">Select an item to compare it, then choose an action below.</p>';
  const eq=String(k).startsWith('eq:'),key=eq?k.slice(3):null,s=eq?(P.gear[key]?{k:'gear',id:P.gear[key],n:1}:null):P.inv[k];
  if(!s)return '<p class="muted">'+(eq?(blockedWhy(key)||SLOTS[slotOfKey(key)]+' slot is empty. '+(MOUNT_KEYS.includes(key)?'Stables and smiths sell mount gear.':key==='offhand'?'Hold a shield, a tome, a torch, or a second one-handed weapon.':'Smiths sell gear, and monsters and enemies drop it.')):'Empty slot.')+'</p>';
  const K=itemKind(s),C=K.cat(s)||{n:'Not an item'},over=!eq&&k>=playerInventory.size?'<p class="bad">In an overflow slot: it weighs on your pace.</p>':'';
  if(s.k==='good')return '<h3>'+K.name(s)+'</h3><p class="muted">'+C.n+', '+s.n+' of '+K.stack(s.id)+' in this slot</p><p>'+K.describe(s)+'</p><p class="muted">Worth about '+K.worth(s)+'g each. Prices change from town to town.</p>'+over+'<div class="btns">'+dropIf(k,K)+'</div>';
  if(s.k==='letter')return letterDetail(k,s)+over;// (its page: world/letters.js)
  if(s.k==='mat')return '<h3>'+K.name(s)+'</h3><p class="muted">'+C.n+', stack of '+s.n+' (max '+K.stack(s.id)+')</p><p>Worth about '+K.worth(s)+'g each, '+K.worth(s)*s.n+'g for the stack. Sell it at any town market.</p>'+over+'<div class="btns">'+dropIf(k,K)+'</div>';
  if(s.k==='val')return '<h3 style="color:'+K.colour(s)+'">'+K.name(s)+'</h3><p class="muted">'+C.n+', '+s.n+' of '+K.stack(s.id)+' in this slot</p><p>'+K.describe(s)+'</p><p class="muted">Worth about '+K.worth(s)+'g each. Any market buys it; a city pays best.</p>'+over+'<div class="btns">'+dropIf(k,K)+'</div>';
  if(s.k==='quest')return '<h3>'+K.name(s)+'</h3><p class="muted">'+C.n+'</p><p>'+K.describe(s)+'</p><p class="muted">Bound to its quest: it cannot be sold or left behind, and it is gone once the quest is over.</p>'+over;
  const I=ITEMS[s.id],head='<h3 style="color:'+K.colour(s)+'">'+K.name(s)+'</h3><p class="muted">'+cap1(I.r)+' '+K.label(s)+', worth about '+K.worth(s)+'g</p><p>'+K.describe(s)+'</p>'+itemSetHtml(s.id);
  if(eq){const g=key==='weapon'&&I.hand==='hybrid'?'<p class="gold">'+(offI()?'One-handed grip: your off hand is full.':'Two-handed grip: +20% damage, +4 reach.')+'</p>':key==='offhand'&&I.slot==='weapon'?'<p class="gold">Dual wield: half its damage adds to your main hand, and your combo turns quick.</p>':MOUNT_KEYS.includes(key)?'<p class="muted">Worn by your '+(mountDef()?mountDef().n:'mount')+'.</p>':'';
    return head+g+'<p class="muted">Equipped'+(key==='offhand'?' in your off hand':key==='weapon'?' in your main hand':'')+'.</p><div class="btns"><button class="btn sm" type="button" data-act="inv-unequip" data-arg="'+key+'"'+(invFree()?'':' disabled')+'>Unequip</button></div>'}
  const tk=K.keyOn(s.id),cur=P.gear[tk],why=K.verb('equip').why(k),diff=gearDiff(s.id,tk),off=K.verb('off').shown(k);
  const push=!why&&twoHanded(s.id)&&P.gear.offhand?'<p class="muted">Takes both hands: your '+ITEMS[P.gear.offhand].n+' goes into the bag.</p>':'';
  return head+'<p class="lab">'+(cur?'Compared with your '+ITEMS[cur].n:'Compared with an empty '+SLOTS[slotOfKey(tk)].toLowerCase()+' slot')+'</p><p class="diff">'+(diff.join(', ')||'<span class="muted">No change.</span>')+'</p>'+push+
    (why?'<p class="bad">'+why+'</p>':'')+
    '<div class="btns"><button class="btn sm primary" type="button" data-act="inv-equip" data-arg="'+k+'"'+(why?' disabled':'')+'>'+(I.slot==='weapon'?(cur?'Swap main hand':'Main hand'):cur?'Swap':'Equip')+'</button>'+
    (off?'<button class="btn sm" type="button" data-act="inv-off" data-arg="'+k+'"'+(K.verb('off').why(k)?' disabled':'')+'>'+(P.gear.offhand?'Swap off hand':'Off hand')+'</button>':'')+dropIf(k,K)+'</div>'+over;
}
// (the sets worn, each with how far it is, its bonus now and its next step's: data/gear.js GEAR_SETS, core/items.js gearSets; a
//  set shows from its first step, or with two of it worn)
function setsHtml(gear){const L=gearSets(gear).filter(s=>s.step||s.have>=2).sort((a,b)=>b.step-a.step||b.have-a.have);if(!L.length)return '';
  const what=s=>s.kind==='material'?' '+MATERIALS.find(m=>m.k===s.k).n.toLowerCase()+' pieces':s.kind==='beast'?' beast pieces':s.kind==='culture'?' pieces':'';
  return '<div class="fb-sets"><small>SETS</small>'+L.map(s=>'<p><b'+(s.step?' class="gold"':'')+'>'+s.n+'</b> <span class="muted">'+s.have+(s.of&&s.kind!=='beast'?' of '+s.of:'')+what(s)+'</span>'+(s.m?'<br>'+setSay(s.m):'')+(s.next?'<br><span class="muted">At '+s.next.at+': '+setSay(s.next.m)+'</span>':'')+'</p>').join('')+'</div>'}
// (the sets a piece is of, each with how many of it you wear and its steps)
function itemSetHtml(id){const I=ITEMS[id],S=GEAR_SETS;if(!I)return '';const cur=gearSets(P.gear),have=(k,kind)=>(cur.find(s=>s.k===k&&s.kind===kind)||{}).have||0,L=[];
  const steps=(st,by)=>st.map((a,i)=>a+': '+setSay(by[i])).join(' · '),mt=I.base&&I.tier!=null&&S.slots.includes(I.slot)&&MATERIALS[I.tier];
  if(mt&&S.material[mt.k])L.push([S.material[mt.k].n,have(mt.k,'material')+' '+mt.n.toLowerCase()+' pieces worn',steps(S.material.steps,S.material[mt.k].by)]);
  for(const k in S.named){const D=S.named[k];if(!D.items.includes(id))continue;const at=Object.keys(D.at).map(Number).sort((a,b)=>a-b);L.push([D.n,have(k,'named')+' of '+D.items.length+' worn: '+D.items.map(i=>ITEMS[i].n).join(', '),steps(at,at.map(a=>D.at[a]))])}
  if(S.beast.items.includes(id))L.push([S.beast.n,have('beast','beast')+' beast pieces worn',steps(S.beast.steps,S.beast.by)]);
  if(I.culture&&S.culture[I.culture]&&S.slots.includes(I.slot))L.push([S.culture[I.culture].n,have(I.culture,'culture')+' worn',steps(S.culture.steps,S.culture[I.culture].by)]);
  return L.map(([n,h,st])=>'<p class="set"><b class="gold">'+n+' set</b> <span class="muted">'+h+'</span><br><small>'+st+'</small></p>').join('')}
// Equipment slots retain their identities; each has its own labelled touch target.
const INV_SLOT_LABELS={ear:'Earring',head:'Head',face:'Face',arms:'Arms',body:'Body',cape:'Cape',offhand:'Off hand',weapon:'Main hand',belt:'Belt',bag:'Bag',quiver:'Quiver',legs:'Legs',feet:'Feet',mount:'Mount',mhead:'Barding head',marmor:'Barding',macc:'Accessory'};
// (the tabs: data/items.js BAG_TABS, each category's tab; Supplies shows your food, drink and morale over its items, read only)
function suppliesLine(){const S=supplyNow(),d=x=>(x>=10?Math.floor(x):Math.floor(x*10)/10)+' days';
  return '<p class="invsup muted">Food for about <b>'+d(S.foodDays)+'</b>, drink for about <b>'+d(S.drinkDays)+'</b>, morale <b>'+Math.round(P.morale)+'</b></p>'}
const GRIP_N={one:'One hand',dual:'Dual wield',shield:'Sword & board',two:'Two hands'};
function invItemPanel(){
 const box=document.createElement('div');box.innerHTML=detailHtml();const acts=[...box.querySelectorAll('.btns')].map(e=>{const v=e.innerHTML;e.remove();return v}).join(''),k=G.invSel,eq=String(k).startsWith('eq:'),rec=eq?(P.gear[String(k).slice(3)]?{k:'gear',id:P.gear[String(k).slice(3)],n:1}:null):P.inv[k];
 box.querySelectorAll('p').forEach(e=>{if(/Takes both hands|overflow slot|Bound to its quest|cannot|not enough/i.test(e.textContent))e.classList.add('fb-warning')});
 const diff=box.querySelector('.diff');if(diff){const lab=diff.previousElementSibling;box.prepend(diff);if(lab)box.prepend(lab)}
 const heading=box.querySelector('h3');if(heading){const wrap=document.createElement('div');wrap.className='fb-item-summary';wrap.innerHTML=(rec?'<span data-icon="'+rec.k+':'+rec.id+'"></span>':'')+heading.outerHTML;heading.remove();box.prepend(wrap)}
 return '<section class="fb-pane fb-item-detail" aria-label="Selected item"><div class="fb-scroll" data-fb-scroll="item:'+htmlText(k)+':'+htmlText(rec?.id||'empty')+'">'+box.innerHTML+'</div><div class="fb-item-actions">'+acts+fbBtn('inv-more',null,G.invMore?'Less':'Details',null,'fb-item-more')+'</div></section>';
}
function renderInv(){
 playerInventory.settle();
 const I=playerInventory,size=I.size,used=I.used,over=I.over,fit=selGear(),hs=heroStats(),tab=BAG_TABS.some(([k])=>k===G.invTab)?G.invTab:'all';
 const place=key=>{const label=key.startsWith('ring')?'Ring '+(+key.slice(4)+1):INV_SLOT_LABELS[key]||SLOTS[slotOfKey(key)],why=blockedWhy(key),c='eq'+(key.startsWith('ring')?' ring':'')+(why?(MOUNT_KEYS.includes(key)?' off':' lock'):fit&&accepts(key,fit)?' fit':'');return eqHtml(key,label,c)};
 const group=(title,keys)=>'<div class="fb-eq-group"><small>'+title+'</small><div class="fb-eq-grid">'+keys.map(place).join('')+'</div></div>';
 const equipment='<section class="fb-pane fb-equipment" aria-label="Equipment"><div class="fb-pane-head"><h3>Equipment</h3>'+fbIcon('hero')+'</div><div class="fb-scroll" data-fb-scroll="equipment">'+group('WORN',EQUIP.filter(k=>!k.startsWith('ring')&&!MOUNT_KEYS.includes(k)))+group('RINGS, TEN SEPARATE SLOTS',EQUIP.filter(k=>k.startsWith('ring')))+group('MOUNT, '+(mountDef()?mountDef().n:'ON FOOT'),MOUNT_KEYS)+'<div class="fb-stat-grid">'+fbStat('wounded','Health',hs.hp)+fbStat('power','Damage',Math.round(hs.dmg))+'</div>'+setsHtml(P.gear)+'</div></section>';
 const labels={all:['bag','All'],equip:['sword','Gear'],supplies:['food','Supply'],goods:['crate','Goods'],trophies:['gold','Loot'],quest:['scroll','Quest']};
 const bag='<section class="fb-pane fb-bag" aria-label="Bag"><div class="fb-bag-categories" role="tablist" aria-label="Item categories">'+BAG_TABS.map(([k,l])=>'<button class="btn sm'+(tab===k?' on':'')+'" type="button" role="tab" aria-selected="'+(tab===k)+'" tabindex="'+(tab===k?0:-1)+'" aria-label="'+l+'" data-act="inv-tab" data-arg="'+k+'">'+fbIcon(labels[k][0])+labels[k][1]+'</button>').join('')+'</div><div class="invcap'+(over?' over':'')+'" title="'+used+' of '+size+' slots'+(over?', '+over+' past them (at most '+BAG.maxOver+')':'')+'" role="meter" aria-label="Bag slots used" aria-valuenow="'+used+'" aria-valuemin="0" aria-valuemax="'+Math.max(size,used)+'"><i style="width:'+Math.min(100,100*used/size)+'%"></i></div>'+(tab==='supplies'?suppliesLine():'')+'<div class="fb-bag-find">'+Finder.html('inv','Search your bag')+'</div><div class="fb-scroll" data-fb-scroll="bag:'+tab+'"><p class="muted find-none" data-find-none="inv" hidden>Nothing in your bag by that name.</p><div class="invgrid">'+P.inv.map((rec,i)=>tab!=='all'&&(!rec||(itemCat(rec)||{}).tab!==tab)?'':slotHtml(rec,i,i<size?'Empty slot':'Overflow slot',i>=size?'over':'')).join('')+'</div></div><div class="fb-bag-footer"><span>'+used+' / '+size+' slots'+(over?', <b class="bad">'+over+' overflow, pace −'+Math.round((1-I.burden())*100)+'%</b>':'')+'</span>'+fbBtn('inv-sort',null,fbIcon('bag')+' Sort')+'</div></section>';
 const views='<div class="fb-inv-views">'+fbTabs([['bag','Bag'],['equipment','Equipment']],G.invView||'bag','inv-view','Inventory pages')+'</div>';
 const body='<div class="fb-inventory">'+views+'<div class="fb-inv-work '+(G.invView==='equipment'?'equipment ':'')+(G.invSel!=null?'picked ':'')+(G.invMore?'expanded':'')+'">'+equipment+bag+invItemPanel()+'</div></div>';
 fbShow('Inventory',fbIcon('gold')+' '+P.gold+' gold'+(over?', <span class="bad">Pace −'+Math.round((1-I.burden())*100)+'%</span>':''),'',body,fbMenu(G.invMore?['inv-back',null,'Back']:G.invArmy?['party-equipment-back',null,'Back to Army']:null),['inv-close',null,'Back to map'],'fb-inv');fillIcons();Finder.apply();GearCompare.rest();
}
function invAct(a,arg){
  if(!a.startsWith('inv-'))return false;
  if(a==='inv-close'){G.invArmy=false;G.mode='world';GearCompare.close();GearCompare.hide();hidePanel();return true}
  if(G.mode!=='inv')return true;
  const key=arg!=null&&!String(arg).startsWith('eq:')&&a!=='inv-unequip'&&a!=='inv-tab'?+arg:arg;
  if(a!=='inv-drop')G.invArm=null;
  if(a==='inv-sel'){G.invSel=String(G.invSel)===String(key)?null:key;G.invMore=false;
    // (a piece tapped on a touch screen: its comparison as a popup too, ui/invtools.js)
    if(SlotDrag.ptr==='touch'&&G.invSel!=null&&!String(G.invSel).startsWith('eq:')&&P.inv[G.invSel]&&P.inv[G.invSel].k==='gear'){updateHUD(true);renderInv();GearCompare.popup(G.invSel);return true}}
  else if(a==='inv-view'){G.invView=arg;G.invMore=false}
  else if(a==='inv-more')G.invMore=!G.invMore;
  else if(a==='inv-back')G.invMore=false;
  else if(a==='inv-tab')G.invTab=arg;
  // (a piece's verbs: its kind's Choices, core/items.js)
  else if(a==='inv-equip'){const s=P.inv[key];if(s&&s.k==='gear'){const tk=targetKey(s.id);if(itemKind(s).verb('equip').perform(key)){G.invSel='eq:'+tk;uiSfx('equip')}}}
  else if(a==='inv-off'){const s=P.inv[key],v=s&&s.k==='gear'&&itemKind(s).verb('off');if(v&&v.perform(key))G.invSel='eq:offhand'}
  else if(a==='inv-unequip'){if(invUnequip(arg)){G.invSel=null;uiSfx('unequip')}}
  else if(a==='inv-drop'){if(String(G.invArm)===String(key)){const s=P.inv[key],v=s&&itemKind(s).verb('drop');G.invArm=null;G.invSel=null;if(!s)P.inv[key]=null;else if(v&&v.shown(key))v.perform(key)}else G.invArm=key}
  else if(a==='inv-sort')invSort();
  updateHUD(true);renderInv();
  const again=panel.querySelector('[data-act="'+a+'"][data-arg="'+arg+'"]:not([disabled])')||panel.querySelector('.slot.sel');if(again)again.focus({preventScroll:true});
  return true;
}
// drag and drop between slots, with a mouse or a finger: ui/invtools.js SlotDrag; double-click wears a bag item or takes off a worn one
panel.addEventListener('dblclick',e=>{const b=e.target.closest('.slot');if(!b||G.mode!=='inv')return;const k=b.dataset.arg;
  if(k.startsWith('eq:')){if(P.gear[k.slice(3)])invAct('inv-unequip',k.slice(3))}else if(P.inv[+k]&&P.inv[+k].k==='gear')invAct('inv-equip',k);else if(P.inv[+k]&&P.inv[+k].k==='letter')act('ltr-open',P.inv[+k].id)});
onAct('inv-',invAct);
