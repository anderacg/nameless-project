'use strict';
// Commands return outcomes; the screen decides how to describe them.
const RECRUIT_WHY={barracks:'Upgraded only at a barracks',amount:'Enter a positive whole number with a valid total cost',target:'Choose an existing group of this unit type, or a new group','wounded-group':'Wait for this group’s wounded to return before upgrading it',slot:'No free unit slot: one full unit of its new kind trains, the rest stay, and they need a slot of their own',groups:'Army slot or troop-group limit reached. Train Leadership, choose another group, or make room',gold:'Not enough gold for this order',capacity:'Not enough headcount capacity for this order',volunteers:'Not enough volunteers for this order',standing:'Not enough standing',closed:'No one will enlist while the holding recovers',unavailable:'This holding does not raise that troop',experience:'Needs more experience: fight with them',troops:'No soldiers of that kind',upgrade:'Not a valid troop upgrade','training-unavailable':'Needs an expert trainer of its role (here, or yours in your camp)','companion-unavailable':'This companion is not available here','companion-hired':'Already in your band','invalid-unit':'Unknown recruit'};
// (a troop name for many: Lancer, Lancers; Spearman, Spearmen)
const troopsWord=n=>/man$/.test(n)?n.slice(0,-3)+'men':/s$/.test(n)?n:n+'s';
const recruitmentWhy=r=>r.code==='horses'&&r.horses?r.horses.why:r.code==='special'?r.why:RECRUIT_WHY[r.code]||'';
function recruitmentFeedback(r,t){
  if(r.ok){
    if(r.code==='hire')worldEmit('company:hired',{n:r.count});
    if(r.code==='hire')log((r.count>1?r.count+' × '+ST[r.kind].n:cap1(an(ST[r.kind].n.toLowerCase())))+' join'+(r.count>1?'':'s')+' your band.');
    else if(r.code==='group-training')log(armyGroupLabel(r.id)+': '+r.count+' × '+ST[r.from].n+' upgraded to '+ST[r.to].n+(r.cost?' for '+r.cost+'g':'')+'. They start again at rank 1.'+(r.split?' The other '+r.stay+' stay as they were.':''),'good');
    else if(r.code==='companion')log(COMPS[r.id].n+' joins your band.','good');
    else if(r.code==='prisoner')log('A captured '+ST[r.kind].n.toLowerCase()+' swears to follow you.');
  }else if(r.code==='standing')toast('The people of '+t.name+' do not know you well enough yet.','bad');
  else if(r.code==='volunteers')toast('No one else in '+t.name+' will take up arms today.','bad');
  else if(r.code==='experience')toast(armyGroupLabel(r.id)+' needs rank '+RANKS.max+' first: fight with them.','bad');
  else if(recruitmentWhy(r))toast(recruitmentWhy(r)+'.','bad');
}
/* ---------- economy ---------- */
// prices come from each market's stock against its needs (economy.js); these are the next unit's
const price=(town,good)=>marketPrice(town,good);
const buyP=(t,g)=>nextBuy(t,g);
const sellP=(t,g)=>nextSell(t,g);
// (a trophy's and a piece's price at a market, a piece's at a smith or stable: their kinds', core/items.js)
const matPrice=k=>ITEM_KINDS.mat.price({id:k});
const itemPrice=id=>ITEM_KINDS.gear.price({id});
// a smith's stock: up to 6 pieces a week, forged from the metals in its holding's stock (FORGE: wood, bronze from copper and tin,
// iron, silver, gold, mithril, adamant), each piece taking its metal; it favours the best metal it has (Smithy stock)
const forgeTiers=t=>{ensureEcon(t);return FORGE.map((m,k)=>Object.keys(m).every(g=>(t.stock[g]||0)>=m[g])?k:-1).filter(k=>k>=0)};
const smithStock=t=>PLACES.smith.stock(t);
// the metals a smith has to work with, and what it lacks: for its tab
const forgeText=t=>{const ok=forgeTiers(t),has=MATERIALS.filter((m,k)=>k&&ok.includes(k)).map(m=>m.k);return has.length?'It can forge '+has.join(', ')+' and wooden pieces from the metals in '+t.name+'.':'There is no metal in '+t.name+': only wooden pieces until some is mined or brought in.'};
// a stable's mounts: commons everywhere, horses in towns, rare beasts by the folk who live there or the land around
const stableStock=t=>ITEM_KINDS.mount.stockAt(t);
const canBuyMount=(t,id)=>ITEM_KINDS.mount.canBuyAt({id},t);
const gearPrice=id=>ITEM_KINDS.gear.cost({id});
// a piece's metal, leather and bowstaves at a smithy: its tier's metal (data/economy.js FORGE) by its share (its worth ÷ its tier's
// middle worth, within FORGE_PART.w), and its kind's (FORGE_PART)
const forgeOf=id=>{const I=ITEMS[id],k=I.tier||0,F=FORGE_PART,w=clamp(I.v/(10*2**k),F.w[0],F.w[1]),o={};
  for(const g in FORGE[k])o[g]=FORGE[k][g]*w;for(const g of ['leather','bowstaves'])if(F[g].bases.includes(I.base))o[g]=F[g].n;return o};
// what a smith asks for a piece: its own price, its metal's share of it by what that metal costs in this market (SMITH_PRICE)
const smithPrice=(id,t)=>{const c=gearPrice(id),m=forgeOf(id),S=SMITH_PRICE;if(!t||!t.T)return c;ensureEcon(t);const E=Economy.of(t);let a=0,b=0;
  for(const g in m){a+=E.price(g)*m[g];b+=GOODS[g].base*m[g]}return b?Math.max(1,Math.round(c*(1-S.metal+S.metal*clamp(a/b,S.lo,S.hi)))):c};
// the quivers a holding sells at a place of it (trade, smith: core/items.js Quiver stockAt), as rows to buy (act: the place's verb)
const quiverStock=(t,place)=>ITEM_KINDS.quiver.stockAt(t,place);
function quiverRows(t,place,act){
  const ids=quiverStock(t,place);if(!ids.length)return '';
  return '<div class="lab" style="margin-top:6px">Quivers, your shots in every battle</div>'+ids.map(id=>{const I=ITEMS[id],p=gearPrice(id),own=P.gear.quiver===id;
    return '<div class="row"><div class="info"><strong style="color:'+RARITY[I.r]+'">'+ITEM_KINDS.quiver.title({id})+'</strong><small>'+I.d+'</small></div><div class="acts">'+railBtn(act,id,'Buy',P.gold<p?'Not enough gold':playerInventory.room('gear',id)<1?BAG_FULL:'')+'</div><span class="own gold">'+p+'g</span></div>'}).join('');
}
// a quiver bought where it is sold (place): into your bag, your standing up a little
function quiverBuy(id,t,place){
  const p=gearPrice(id);if(!quiverStock(t,place).includes(id)||P.gold<p||!invAdd('gear',id,1))return;
  P.gold-=p;addRep(t.name,ITEMS[id].v/120,true);toast('You buy a '+ITEM_KINDS.quiver.title({id}).toLowerCase()+'. Wear it in your inventory.','gold');
}
const ransomValue=()=>Object.keys(P.prisoners).reduce((a,k)=>a+P.prisoners[k]*RANSOM[ST[k].tier],0);

/* ---------- a holding's places (doc/STORY_DESIGN.md §7, wave D) ----------
   A Place is one area of a holding, as the rooms of a house: the market square, the tavern, the smithy, the stable, the
   barracks, the lord's hall, the notice board, the lists, the storehouse, the walls, the steward's office, the siege camp. One
   object each, kept in PLACES (its id, the window's old tab key, G.town.tab) in the order of the rail (townui.js showTown):
   definePlace(id, spec) takes a Place subclass (made with its id) or plain data with hooks (made a Place). Each knows:
     n, short, ico: its name, a short one for a slim rail, its icon (icons.js);
     at(t): the holding has it (by default: its kind's tabs, HOLDING_TYPES tabs); rail: it has an entry on the rail (the siege
       camp has not: it is on the overview); opens(t): its window opens (else the overview: a steward's office not yours);
     item(t, tab): its rail entry (window.js railWindow); dot(t): something there needs you (the rail's dot);
     page(t): its window's content: shut(t), the line when it is closed (burned, in turmoil), else body(t), its cards and rows
       (window.js railCards, railRow, railBtn), built from what it holds;
     verbs: {act: method}, its own actions (the buttons' data-act); act(a, arg, t) does one (handles(a): is it its own).
       The town window redraws after it (town.js townAct), unless the verb answers Place.AWAY: it opened another window (a
       picker, a confirm, a talk, a battle, the siege camp) or left the holding;
     focus(a, arg): after the redraw, the focus put where the verb wants it (true), else on the button pressed (window.js
       railFocus).
   Its single verbs with a reason to be greyed are Choices (story/choice.js: the lists' Enter, the hall's contract), their
   button greyed by need, done only when free. Adding a place (the tournament's stadium) is one definePlace. */
const PLACES={};
class Place{
  constructor(id,spec){
    this.id=id;
    this.rail=true;
    this.verbs={};
    Object.assign(this,spec);
  }
  at(t){
    return t.T.tabs.includes(this.id);
  }
  opens(t){
    return true;
  }
  dot(t){
    return false;
  }
  item(t,tab){
    return {act:'tab',arg:this.id,ico:this.ico,n:this.n,short:this.short,on:this.id===tab,dot:this.dot(t)};
  }
  // closed: '' (open), or why not (its window's whole content)
  shut(t){
    return '';
  }
  body(t){
    return '';
  }
  // its window: closed, or its own content, and under it the unit upgrades sold here, whichever building it is (data/buffs.js BUFFS
  // at: a building's id; the owner, 2026-11-01: "dynamic enough so that I can just switch building type")
  page(t){
    return this.shut(t)||this.body(t)+(Buffs.offer(t,this.id).length?buffShop(t,this.id):'');
  }
  handles(a){
    return Object.prototype.hasOwnProperty.call(this.verbs,a)||a==='buff-buy';
  }
  // (each verb's method has (arg, t, a): a, for one method doing two verbs; an upgrade bought, at any building that sells it)
  act(a,arg,t){
    if(a==='buff-buy'&&!this.verbs[a])return buffBuy(arg,t,this.id);
    return this[this.verbs[a]](arg,t,a);
  }
  focus(a,arg){
    return false;
  }
  // sacked or raided lately (its shops burned; none take up arms), or null
  static closed(t){
    return Timed.of(t).has('sacked')?'sacked':Timed.of(t).has('raided')?'raided':null;
  }
}
// a verb that opened another window (or left the holding): the town window is not drawn again
Place.AWAY=Object.freeze({away:true});
function definePlace(id,spec){
  const p=typeof spec==='function'?new spec(id):new Place(id,spec);
  PLACES[id]=p;
  return p;
}
// the place whose verb an action is (none: the window's own, or nobody's)
// (the place a verb is for: the one you are in first (a verb every place has, as buying an upgrade: Place#act), else the one that has it)
const placeActing=a=>{const cur=G.town&&PLACES[G.town.tab];return cur&&cur.handles(a)?cur:Object.values(PLACES).find(p=>p.handles(a))||null};

/* the market square: a trading screen (ui/trade.js): your pack on the left, the merchants' stalls on the right, the bargain between,
   struck on Confirm; its goods by category (bought and sold one unit at a time, each moving the price; a holding's old arrows are
   none), empty waterskins at their base price (world/supply.js skinsBuy; no market stocks them), its quivers, and what you carry
   to sell, by category (what its category lets you sell: a quest item never). The old verbs (buy, sell, sell-own: at once) are
   kept for the console and the tests */
// (a market's goods, and your things, grouped: each category's rows under its name, in ITEM_CATS's order)
const byCategory=(list,catOf,row)=>Object.keys(ITEM_CATS).map(c=>{const xs=list.filter(x=>catOf(x)===c);return xs.length?'<div class="lab lab-cat">'+ITEM_CATS[c].n+'</div>'+xs.map(row).join(''):''}).join('');
class Market extends Place{
  constructor(id){
    super(id,{n:'Market square',short:'Market',ico:'stall',verbs:{buy:'buy',sell:'sell','sell-loot':'sellOwn','sell-item':'sellOwn','sell-own':'sellOwn','market-quiver':'buyQuiver','skin-buy':'buySkins',
      deal:'deal',undeal:'deal','deal-clear':'dealClear','deal-ok':'dealOk','deal-haggle':'dealHaggle'}});
  }
  // its page: the trading screen, your pack, the bargain and the merchants' stalls (ui/trade.js)
  body(t){
    return supplyBuyRow(t)+TradeScreen.html(t);
  }
  // (the bargain: a row moved in, the qty of it (deal), or back out (undeal); cleared; struck)
  deal(arg,t,a){
    const s=String(arg),i=s.indexOf(':'),kind=s.slice(0,i),key=s.slice(i+1),D=TradeDeal.of(),n=G.town.qty||1;
    if(a==='deal')D.add(t,kind,key,n);else D.sub(kind,key,n);
  }
  dealClear(){TradeDeal.clear()}
  dealOk(arg,t){const line=TradeDeal.of().confirm(t);if(line)toast(line,'gold')}
  dealHaggle(arg,t){const line=TradeDeal.of().haggle(t);if(line)toast(line,t.today().haggle==='won'?'good':'bad')}
  // goods (g:n): bought, your standing up a little; sold, Trading learned and your standing up
  buy(arg,t){
    const [g,nStr]=arg.split(':');let n=+nStr;
    const r=buyGoods(t,g,n);if(r.got)addRep(t.name,r.spent/60,true);
  }
  sell(arg,t){
    const [g,nStr]=arg.split(':');let n=+nStr;
    const r=sellGoods(t,g,n);train('trade',r.earned/20);addRep(t.name,r.earned/60,true);
  }
  // a thing from your bag (sell-own; sell-loot and sell-item, as trophies and gear were sold): its kind's Sell, where its category
  // allows it (core/items.js)
  sellOwn(arg,t,a){
    const x=P.inv[+arg],v=x&&itemKind(x).verb('sell');if(v&&v.shown(+arg))v.perform(+arg);
  }
  buyQuiver(arg,t){quiverBuy(arg,t,this.id)}
  // empty waterskins (n), at their base price
  buySkins(arg){skinsBuy(+arg)}
}
definePlace('trade',Market);

/* the tavern: the innkeeper (lodgings), the ransom broker, the companions waiting for work, Ander The Fallen where he wanders
   (story/wounded.js Wanderer: his own card, never the hiring list); the rumours, the information the innkeeper sells (once a
   day: world/worldlog.js intelBuy) and the talk of the realm */
class Tavern extends Place{
  constructor(id){
    super(id,{n:'Tavern',ico:'mug',verbs:{'ransom-pick':'ransomPick',ransom:'ransom','hire-comp':'hireComp','ander-job':'anderJob','ander-pay':'anderPay','intel-pick':'pickIntel','intel-buy':'buyIntel','table-dice':'dice','table-arm':'arm'}});
  }
  body(t){
    const f=FACS[t.owner],here=P.stay&&P.stay.town===t.name,why=stayWhy(t),race=t.races[0];
    // the people in it: the innkeeper (lodgings), the ransom broker, the companions waiting for work
    return railCards([{pic:KeeperSpeaker.portrait('tavern',t),name:'The innkeeper',role:'Lodgings',facts:[here?['Your band is staying here','good']:stayFree(t)?['Free: they know you here','good']:stayCost(here?null:t)+'g a day'],
        note:here?'Your band is staying here: '+(stayFree(t)?'free, as long as you like':stayCost()+'g a day, your gold lasts until Day '+stayUntil())+'.':'Stay and let the days pass: you recover four times as fast, morale rises, the wounded heal twice as fast. '+(why||(stayOut(t)?(Retinue.at(t)?'Your band keeps its camp at the gate':'There is no room here for your '+partySize()+' men: they camp by the gate')+(stayFree(t)?'':', and you pay '+STAY_BASE+'g a day for yourself')+'.':stayFree(t)?'':STAY_BASE+'g, and 1g for every 2 of your people.'))+' Food for the road: the market.',
        acts:[here?['sy-leave',null,'Leave']:['sy-stay',t.name,'Stay',why]]},
      tapsterCard(t,race),// (drink for the road: world/supply.js)
      t.T.broker&&{pic:personPic('merchant',race,1),name:'The ransom broker',role:'Buys prisoners you bring in',facts:[prisonerCount()?prisonerCount()+' prisoners with you':'No prisoners with you',prisonerCount()?['Worth '+ransomValue()+'g','gold']:''],acts:[['ransom-pick',null,'Ransom',prisonerCount()?'':'No prisoners']]},
      Captivity.fenceCard(t,race),// (your gear from a captor's stash: world/captivity.js)
      ...Death.cards(t),// (your companions lost after the beasts, waiting or gone from your service: world/death.js)
      ...Claims.cards(t),// (what of your line's a companion keeps, or a lord's steward sells, or hangs as a trophy: world/claims.js)
      ...Questbook.offers('tavern',Stories.ctx({town:t.name})).map(id=>Questbook.card(id,t)),// (the questbook's: story/questbook.js)
      ...compsHere(t).map(id=>{const c=COMPS[id],quote=recruitment.quoteCompanion(t,id);return {pic:portrait(id),name:c.n,role:'Companion, looking for work',note:c.d,acts:[['hire-comp',id,'Hire '+c.cost+'g',quote.ok?'':recruitmentWhy(quote)||'Not available']]}}),
      ...KnackPlay.card(t,race)||[],// (dice and an arm to wrestle: ui/knackplay.js)
      Wanderer.card(t)].filter(Boolean))+
      // (the rumours: real news near here, two new a day (news.js), heard as you come in and kept while you stay: G.town.news;
      // then the standing talk of the realm: its wars, the camps, the most wanted, a mythic beast abroad)
      '<div class="lab">Rumours</div>'+rumourHtml(G.town.news||(G.town.news=rumourFrom(rumourSource('tavern',t.name,t,{from:'the tavern of '+t.name}))))+intelHtml(t)+
      '<div class="lab">Talk of the realm</div><p class="muted">'+(!f?'No realm rules '+t.name+': its free folk keep their own counsel.':enemiesOf(t.owner).length?'The '+f.n+' is at war with the '+enemiesOf(t.owner).map(g=>FACS[g].n).join(' and the ')+'.':'The '+f.n+' is at peace.')+'</p>'+'<p class="muted">Bandit camps sit near '+[...new Set(camps().filter(c=>!c.cleared).map(c=>Spatial.nearestHolding(c.x,c.y).name))].join(', ')+'.'+(mostWanted(1).map(w=>' The most wanted is '+chiefLabel(w.c)+(w.near?', last seen near '+w.near.name:'')+': '+bountyOf(w.c)+' gold on '+pr(w.c).his+' head.').join(''))+(mythicNews('was seen')?' '+mythicNews('was seen'):'')+'</p>';
  }
  dice(arg,t){return KnackPlay.table('dice',arg,t)}
  arm(arg,t){return KnackPlay.table('arm',arg,t)}
  // the ransom broker: which prisoners, in a picker first (window.js); then all of them, or kind:n,… from it
  ransomPick(arg,t){
    railPicker({title:'Ransom prisoners',sub:'The ransom broker of '+t.name,total:'The broker pays',unit:'g',confirm:['ransom','Ransom'],back:['tab','tavern','Back'],
      items:Object.keys(P.prisoners).filter(k=>P.prisoners[k]>0).map(k=>({id:k,name:ST[k].n,sub:'Tier '+ST[k].tier+', '+RANSOM[ST[k].tier]+'g each',pic:portrait(k),max:P.prisoners[k],unit:RANSOM[ST[k].tier]}))});
    return Place.AWAY;
  }
  ransom(arg,t){
    const pick=arg?Object.fromEntries(String(arg).split(',').map(x=>x.split(':')).filter(([k,n])=>ST[k]&&P.prisoners[k]>0).map(([k,n])=>[k,Math.min(P.prisoners[k],Math.max(0,Math.floor(+n)||0))])):{...P.prisoners},n=Object.values(pick).reduce((a,b)=>a+b,0),v=Object.keys(pick).reduce((a,k)=>a+pick[k]*RANSOM[ST[k].tier],0);
    if(n){P.gold+=v;log('The broker pays '+v+' gold for '+n+' prisoners.','gold');for(const k in pick){P.prisoners[k]-=pick[k];if(P.prisoners[k]<=0)delete P.prisoners[k]}mood('ransom')}
  }
  hireComp(arg,t){
    recruitmentFeedback(recruitment.hireCompanion(t,arg),t);
  }
  // Buy information: what the innkeeper knows, chosen in a picker (up to INTEL.n), once a day; refused, the picker again with why
  pickIntel(arg,t){
    intelPicker(t);
    return Place.AWAY;
  }
  buyIntel(arg,t){
    const keys=String(arg||'').split(',').map(x=>x.slice(0,x.lastIndexOf(':'))).filter(Boolean),why=intelBuy(t,keys);
    if(why){intelPicker(t,why+'.',Object.fromEntries(keys.map(k=>[k,1])));return Place.AWAY}
  }
  // Ander: finish the job, or pay his price
  anderJob(arg,t){
    Wanderer.job(t);
  }
  anderPay(arg,t){
    Wanderer.pay(t);
  }
}
definePlace('tavern',Tavern);

/* the smithy: its forge's pieces for sale (its week's stock), and its quivers */
// a building's upgrades for your units (world/buffs.js Buffs; the owner, 2026-10-31: the tech tree, bought at a holding's smith and the
// like): each it offers, a button for each of your groups it fits (its price for the whole group, or a mark when they have it)
function buffShop(t,place){const all=Buffs.offer(t,place),ids=all.filter(b=>!BUFFS[b].line),L='<div class="lab">Upgrades for your units</div>',arm=place==='smith'?armourShop(t,place):'';if(!ids.length)return arm+(all.length>ids.length?'':L+'<p class="muted">Nothing to offer yet.</p>');
  const gs=['hero',...Object.keys(P.comps).map(c=>'comp_'+c),...partyRoster(P).groups.map(g=>g.id)];
  return L+ids.map(b=>{const B=BUFFS[b],mine=gs.filter(id=>Buffs.fits(B,Buffs.kindOf(id),Buffs.statsOf(id)));
    return railRow(htmlText(B.n),(B.d?htmlText(B.d)+', ':'')+Buffs.text(B)+', '+(B.cost||0)+'g a man',mine.map(id=>railBtn('buff-buy',id+'|'+b,htmlText(armyGroupLabel(id))+(Buffs.has(id,b)?' ✓':', '+Buffs.price(id,b,t)+'g'),Buffs.why(t,place,id,b))).join('')||'<small class="muted">None of yours</small>')}).join('')+arm}
/* armour and weapons at the smithy (data/buffs.js ARMOUR_TIERS, WEAPON_TIERS; the owner, 2026-11-30: "Make add unit armor upgrade and
   change appearance when upgrade", "Same goes for weapons, can we have more variations from normal to legendary weapons"): each of your
   groups that wears armour, a man of it in his kit now and in the next suit up, what each ladder has reached and its next step, a
   button to its card for each (armourCard); forged there for the whole group (its price for all; the last two of each only at a
   city's or a castle's smithy) */
function armourShop(t,place){const L='<div class="lab">Armour and weapons for your soldiers</div>',gs=partyRoster(P).groups.filter(g=>armourable(g.type));if(!gs.length)return L+'<p class="muted">None of yours wears armour.</p>';
  return L+gs.map(g=>{const a=Buffs.step(g.id,'armour'),w=Buffs.step(g.id,'weapon'),b=Buffs.step(g.id,'barding'),ls=kitLines(g.type),nx={};for(const l of ls)nx[l]=Buffs.next(g.id,l);
    const pics='<span class="armour-pics">'+kitPic(g.type,a,w,b)+(nx.armour?'<i>›</i>'+kitPic(g.type,BUFFS[nx.armour].step,w,b):'')+'</span>',line=l=>KIT_LINE[l].n+': '+kitNow(g.id,l)+(nx[l]?' › '+BUFFS[nx[l]].n:', the finest');
    return railRow(htmlText(armyGroupLabel(g.id)),pics+htmlText(ls.map(line).join('. ')),ls.map(l=>railBtn('armour-open',g.id+'|'+l,(nx[l]?'Upgrade ':'See ')+KIT_LINE[l].n.toLowerCase())).join(''))}).join('')}
// (the ladders a kind may climb: armour; weapons if it fights with a blade or a spear (armable); barding if it rides)
const KIT_LINE={armour:{n:'Armour'},weapon:{n:'Weapons'},barding:{n:'Barding'}};
const kitLines=k=>['armour',...(armable(k)?['weapon']:[]),...(ST[k]?.mounted?['barding']:[])];
// (what a group has of a ladder: its step's name, or its own)
const kitNow=(id,line)=>{const n=Buffs.step(id,line);return n?BUFFS[LADDERS[line][n-1]].n:line==='armour'?'their own '+armorOf(ST[Buffs.kindOf(id)]):'their own'};
/* the kit card (the owner, 2026-11-30: "Make unit upgrade looks more interesting, like having a shiny effects and separated card
   screen"; and weapons): the smithy's window turned to one group and one ladder, armour or weapons (Smithy#openArmour; its header the
   group's, Back to the smithy; a switch between the two): a man of it in what he has and, shining, in the next step up (a light
   sweeping over him, cut to his figure, sparks about him, the step's own glow: data/buffs.js glow); for weapons the weapon itself, drawn
   large, shining the same (the men holding theirs: the smithy's list); what it changes; the six as a ladder, each drawn (had, the next, out of reach); a Forge button for
   the whole group; forged, a flash and the new step shown off (ARMOUR_REVEAL s). Reduced motion: still pictures */
const ARMOUR_REVEAL=1.6,ROMAN=['I','II','III','IV','V','VI'];
function armourCard(t,place,c){const id=c.id,k=Buffs.kindOf(id),ls=kitLines(k),line=ls.includes(c.line)?c.line:'armour',W=line==='weapon',H=line==='barding',T=LADDERS[line],n=Buffs.step(id,line),nx=Buffs.next(id,line),N=nx&&BUFFS[nx],cur=n?BUFFS[T[n-1]]:null,
    own=armorValue(ST[k]),men=Buffs.men(id),a0=Buffs.step(id,'armour'),w0=Buffs.step(id,'weapon'),b0=Buffs.step(id,'barding'),show=N||cur,fresh=c.forged&&performance.now()/1000-c.forged.at<ARMOUR_REVEAL,glow=(show&&show.glow)||'#b48654',
    why=N&&(!Buffs.offer(t,place).includes(nx)?'Forged at a city\'s or a castle\'s smithy':Buffs.why(t,place,id,nx));
  const at=step=>W?kitPicUrl(k,a0,step,b0):H?kitPicUrl(k,a0,w0,step):kitPicUrl(k,step,w0,b0),spark='<i class="asp a1"></i><i class="asp a2"></i><i class="asp a3"></i><i class="asp a4"></i>';
  const fig=(step,cls,cap)=>{const u=W?weaponPicUrl(k,step):at(step);return '<figure class="afig'+(W?' wpn':'')+(cls?' '+cls:'')+'" style="--pic:url('+u+')"><span class="afig-in"><img alt=""'+(W?'':kitClass(k))+' src="'+u+'">'+(cls?spark:'')+'</span><figcaption>'+cap+'</figcaption></figure>'};
  const stat=(l,a,b)=>'<div class="ast"><span>'+l+'</span><b>'+a+(b!=null?' <i>›</i> <em>'+b+'</em>':'')+'</b></div>';
  const sum=(step,m)=>Math.round(T.slice(0,step).reduce((v,b)=>v+(BUFFS[b].mods?.[m]||0),0)*100),dmg=step=>sum(step,'dmgPct'),hp=step=>sum(step,'hpPct'),A=line==='armour',av=cur&&A?cur.armour.av:own,kind=cur&&A?cur.armour.kind:armorOf(ST[k]);
  const ladder='<div class="aladder" aria-label="'+(W?'The six temperings':'The six suits')+'">'+T.map((b,i)=>{const B=BUFFS[b],had=Buffs.has(id,b)||A&&B.armour.av<=own,st=had?'worn':b===nx?'next':'far';
    return '<span class="apip '+st+(B.step===n?' cur':'')+'" style="--glow:'+B.glow+'" title="'+htmlText(B.n+(W?', +'+dmg(B.step)+'% damage':H?', +'+hp(B.step)+'% health':', '+B.armour.av+' armour'))+'"><img alt=""'+(W?'':kitClass(k))+' src="'+(W?weaponPicUrl(k,B.step):at(B.step))+'"><b>'+ROMAN[i]+'</b></span>'}).join('')+'</div>';
  const sw=ls.length>1?'<div class="aswitch">'+ls.map(l=>'<button class="tbtn'+(l===line?' on':'')+'" type="button" data-act="armour-open" data-arg="'+id+'|'+l+'"'+(l===line?' aria-pressed="true"':'')+'>'+KIT_LINE[l].n+'</button>').join('')+'</div>':'';
  const stats=W?stat('Damage','+'+dmg(n)+'%',N?'+'+dmg(N.step)+'%':null):H?stat('Health','+'+hp(n)+'%',N?'+'+hp(N.step)+'%':null):stat('Armour',av,N?N.armour.av+' (+'+(N.armour.av-av)+')':null)+stat('Kind',kind,N&&N.armour.kind!==kind?N.armour.kind:null);
  return sw+'<div class="acard'+(fresh?' forged':'')+'" style="--glow:'+glow+'">'+(fresh?'<div class="aforged" role="status">Forged: '+htmlText(c.forged.n)+'</div>':'')+
    '<div class="acard-top">'+(N?fig(n,'','Now: '+htmlText(kitNow(id,line)))+'<span class="aarrow">›</span>'+fig(N.step,'shiny','Next: '+htmlText(N.n)):fig(n,'shiny',htmlText(kitNow(id,line))+', the finest'))+
    '<div class="astats"><strong>'+htmlText(N?N.n:cur?cur.n:'Their own')+'</strong><small>'+htmlText(N?N.d:cur?cur.d:'')+'</small>'+stats+stat('Men',men)+(N?stat('Cost',N.cost+'g a man')+(LADDER_MAT[nx]?stat('From its stores',Buffs.matText(Buffs.mats(id,nx))):''):'')+
      (N?'<div class="aact">'+railBtn('armour-forge',id,'Forge, '+Buffs.price(id,nx,t)+'g',why)+'</div>':'<p class="muted">The finest there is.</p>')+'</div></div>'+ladder+'</div>'}
// (one of a kind's men standing in suit a and weapons tempered w (0 his own), cut to himself, three times his size; a weapon of his kind
// tempered w, raised, six times its size: pictures kept. While pictures are taken of the models (gfx/busts.js; the owner, 2027-01-01: "Recheck
// all portrait and fix to 3d models") all of his model, his mount and its barding too, and the weapon's alone; a rider's class ride)
const ARMOUR_PICS=new Map(),KIT_LOOKS=new Map(),suitKey=(type,a=0,w=0,b=0)=>type+'|'+a+'|'+w+'|'+b;
const kitLook=(type,a=0,w=0,b=0)=>{const k=suitKey(type,a,w,b);let L=KIT_LOOKS.get(k);if(!L)KIT_LOOKS.set(k,L=ST[type].beast?beastLook(type,0,0):kittedIn({armour:a,temper:w,barding:b},()=>unitSprite(type,0,false,0,0)).who);return L};
const kitClass=type=>Busts.on()&&(ST[type].beast||kitLook(type)?.mount)?' class="ride"':'';
const cropPic=(s,k)=>{const d=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let x0=s.width,y0=s.height,x1=-1,y1=-1;
  for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++)if(d[(y*s.width+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const w=Math.max(1,x1-x0+1),h=Math.max(1,y1-y0+1);return mkc(w*k,h*k,g=>{g.imageSmoothingEnabled=false;g.drawImage(s,x0,y0,w,h,0,0,w*k,h*k)}).toDataURL()};
const kitPic=(type,a,w,b)=>'<img alt=""'+kitClass(type)+' src="'+kitPicUrl(type,a,w,b)+'">',armourPic=(type,n)=>kitPic(type,n,0,0),armourPicUrl=(type,n)=>kitPicUrl(type,n,0,0);
function kitPicUrl(type,a,w=0,b=0){if(Busts.on())return Busts.pic(()=>kitLook(type,a,w,b),()=>kitPicUrl(type,a,w,b),false,'whole');
  const k=suitKey(type,a,w,b);let u=ARMOUR_PICS.get(k);if(!u){u=cropPic(kittedIn({armour:a,temper:w,barding:b},()=>unitSprite(type,0,false,0,0)),3);ARMOUR_PICS.set(k,u)}return u}
function weaponPicUrl(type,w){if(Busts.on())return Busts.pic(()=>{const L=kitLook(type,0,w,0);return L.beast?null:{...L,weapon:heldWeapon(L)||'sword'}},()=>weaponPicUrl(type,w),false,'arms');
  const L=lookOf(type,0,false,0),wk=heldWeapon(L)||'sword',k='wpn|'+wk+'|'+w;let u=ARMOUR_PICS.get(k);
  if(!u){u=cropPic(weaponSprite(wk,'blue',pal(L.skin)[1],Math.round(WEAPON_STEPS*7/8),undefined,false,w),6);ARMOUR_PICS.set(k,u)}return u}
// (one bought: its group, the upgrade, a line of it)
function buffBuy(arg,t,place){const [id,b]=String(arg).split('|');if(Buffs.buy(t,place,id,b))log(armyGroupLabel(id)+': '+BUFFS[b].n+' at '+t.name+'.','gold')}
class Smithy extends Place{
  constructor(id){
    super(id,{n:'Smithy',ico:'anvil',verbs:{'commission-tier':'pickTier','commission-make':'commission','anvil-work':'anvil','anvil-locks':'locks','buy-gear':'buyGear','buy-equip':'buyEquip','preview-gear':'previewGear','preview-close':'closePreview','buy-quiver':'buyQuiver','buff-buy':'buyBuff','mend-gear':'mendGear','armour-open':'openArmour','armour-close':'closeArmour','armour-forge':'forgeArmour'}});
  }
  // (the kit card open: one of your groups and a ladder (armour or weapon), at this holding (armourCard): its window that group's, Back to
  // the smithy; arg 'id|line', a bare id its armour)
  card(t){const c=this.armourAt;return c&&c.at===t.name&&partyRoster(P).groups.some(g=>g.id===c.id)?c:null}
  page(t){const c=this.card(t);return c?this.shut(t)||armourCard(t,this.id,c):super.page(t)}
  view(t){const c=this.card(t);return c?{title:(KIT_LINE[c.line]||KIT_LINE.armour).n,sub:armyGroupLabel(c.id)+', '+t.name,back:['armour-close',null,'Back']}:null}
  openArmour(arg,t){const [id,line]=String(arg).split('|');this.armourAt={at:t.name,id,line:KIT_LINE[line]?line:'armour'}}
  closeArmour(){this.armourAt=null}
  // (the next step up forged for the whole group: its reveal)
  forgeArmour(id,t){const c=this.card(t),nx=c&&Buffs.next(id,c.line);if(!nx||!Buffs.buy(t,this.id,id,nx))return;c.forged={n:BUFFS[nx].n,at:performance.now()/1000};log(armyGroupLabel(id)+': '+BUFFS[nx].n+', forged at '+t.name+'.','gold')}
  shut(t){
    const closed=Place.closed(t);
    return closed?'<p class="muted">The smithy was burned when '+t.name+' was '+closed+'. It reopens in '+(t[closed]-G.day)+' days.</p>':'';
  }
  // its stock (W.shops by the holding's name): forged again once a week, from the metals in stock (forgeTiers)
  stock(t){
    W.shops=W.shops||{};const sh=W.shops[t.name];
    if(!sh||Clock.daysSince(sh.day)>=7){const items=[],bases=Object.keys(BASES);
      for(let i=0;i<6;i++){const ok=forgeTiers(t);if(!ok.length)break;const w=ok.map(k=>k?1+k*.25:.6);let x=Math.random()*w.reduce((a,b)=>a+b,0),tier=ok[0];for(let j=0;j<ok.length;j++){x-=w[j];if(x<0){tier=ok[j];break}}
        const id=i<2?(styleGear(i?'head':'body',tier,t.races?.[0])||gearId(i?'helm':'mail',tier)):gearId(bases[rint(0,bases.length-1)],tier),m=forgeOf(id);
        for(const g in m)if(FORGE[tier][g]!=null||(t.stock[g]||0)>=m[g])t.stock[g]=Math.max(0,(t.stock[g]||0)-m[g]);items.push(id)}
      W.shops[t.name]={day:G.day,items}}
    return W.shops[t.name].items;
  }
  body(t){
    const st=this.stock(t);
    return railCards([{pic:KeeperSpeaker.portrait('smith',t),name:'The smith',role:'At the forge of '+t.name,facts:[st.length?st.length+' pieces for sale':'Sold out','New stock in '+(7-Clock.daysSince(W.shops[t.name].day)%7)+' days'],
      note:forgeText(t)+' Bring copper and tin, steel, silver, gold, mithril or adamantite to its market and the smith will forge with them; leather and bowstaves for the strapped pieces and the bows. Its prices follow what its metal costs here.'}])+this.previewPane(t)+'<div class="lab">For sale</div>'+(st.length?st.map((id,i)=>{const I=ITEMS[id],p=smithPrice(id,t);
      return '<div class="row"><div class="info"><strong style="color:'+RARITY[I.r]+'">'+I.n+'</strong><small>'+SLOTS[I.slot]+', '+I.d+'</small><small class="diff">'+(gearDiff(id).join(', ')||'<span class="muted">No change from what you wear.</span>')+'</small></div><div class="acts">'+railBtn('preview-gear',i,'Preview')+railBtn('buy-gear',i,'Buy',P.gold<p?'Not enough gold':playerInventory.room('gear',id)<1?BAG_FULL:'')+'</div><span class="own gold">'+p+'g</span></div>'}).join('')
      :'<p class="muted">Sold out until the next delivery.</p>')+this.commissionRows(t)+KnackPlay.anvilRow(t)+this.mendRows()+quiverRows(t,'smith','buy-quiver');
  }
  /* commissions (data/economy.js COMMISSION; the owner, 2026-12-04: "For Not done, do it"): a piece made of your own materials, the
     smith paid only for the work. A tier whose metal you carry (its button), then each kind of piece of it, what it takes from your
     bag and its fee; the beasts' own pieces, any whose trophies you carry */
  // (what a piece takes from your bag: its tier's metal, leather and bowstaves in whole bars; a beast's piece its recipe)
  cmNeed(id){const B=COMMISSION.beast[id];if(B)return {...B};const m=forgeOf(id),o={};for(const g in m)o[g]=Math.max(1,Math.ceil(m[g]-1e-9));return o}
  cmHas(g){return MATS[g]&&!GOODS[g]?invCount('mat',g):goodN(g)}
  // (its fee: a share of its price; less, for a smith's piece, what is left of your bars at this market: under nothing, the smith
  // pays you the difference (the owner, 2026-12-04: "Ok go with that"))
  cmFee(id,t){const w=gearPrice(id)*COMMISSION.work*KnackGrow.price;if(COMMISSION.beast[id])return Math.max(1,Math.round(w));ensureEcon(t);const m=forgeOf(id),n=this.cmNeed(id);let left=0;
    for(const g in n)left+=(n[g]-(m[g]||0))*nextSell(t,g);return Math.round(w-left)}
  cmWhy(id,t){const n=this.cmNeed(id),s=Object.keys(n).filter(g=>this.cmHas(g)<n[g]);return s.length?'You need '+s.map(g=>n[g]+' '+(MATS[g]&&!GOODS[g]?MATS[g].n:GOODS[g].n).toLowerCase()).join(', '):P.gold<this.cmFee(id,t)?'Not enough gold':''}
  cmTiers(){return FORGE.map((m,k)=>k).filter(k=>Object.keys(FORGE[k]).every(g=>goodN(g)>=1))}
  cmRow(id,t){const I=ITEMS[id],n=this.cmNeed(id),f=this.cmFee(id,t);
    return '<div class="row"><div class="info"><strong style="color:'+RARITY[I.r]+'">'+I.n+'</strong><small>'+SLOTS[I.slot]+', of your '+Object.keys(n).map(g=>n[g]+' '+(MATS[g]&&!GOODS[g]?MATS[g].n:GOODS[g].n).toLowerCase()).join(', ')+(f<0?'; the smith pays you for the rest':'')+'</small></div><div class="acts">'+railBtn('commission-make',id,'Have it made',this.cmWhy(id,t))+'</div><span class="own gold">'+(f<0?'+'+(-f):f)+'g</span></div>'}
  commissionRows(t){const ks=this.cmTiers(),sel=ks.includes(this.cmTier)?this.cmTier:null,bs=Object.keys(COMMISSION.beast).filter(id=>ITEMS[id]&&Object.keys(COMMISSION.beast[id]).some(g=>MATS[g]&&!GOODS[g]&&invCount('mat',g)>0));
    let h='<div class="lab">Have it made, of your own materials</div>';
    h+=ks.length?'<div class="row"><div class="info"><small>Bring the metal and the smith asks only for the work. Its metal:</small></div><div class="acts">'+ks.map(k=>railBtn('commission-tier',k,MATERIALS[k].n+(k===sel?' ✓':''))).join('')+'</div></div>':'<p class="muted">Carry timber, copper and tin, steel, silver, gold, mithril or adamantite, and the smith will make what you ask of it; your trophies too.</p>';
    if(sel!=null)h+=Object.keys(BASES).map(b=>gearId(b,sel)).filter(id=>ITEMS[id]).map(id=>this.cmRow(id,t)).join('');
    if(bs.length)h+='<div class="row"><div class="info"><small>Of your trophies:</small></div></div>'+bs.map(id=>this.cmRow(id,t)).join('');
    return h}
  pickTier(arg){this.cmTier=+arg}
  // (made: its materials from your bag (the rest of a bar into its stores), its fee paid, the piece yours; no room: nothing taken)
  commission(id,t){if(!ITEMS[id]||this.cmWhy(id,t))return;const B=COMMISSION.beast[id];if(!B&&!this.cmTiers().includes(ITEMS[id].tier))return;
    const n=this.cmNeed(id),f=this.cmFee(id,t),m=B?{}:forgeOf(id);
    for(const g in n)playerInventory.take(MATS[g]&&!GOODS[g]?'mat':'good',g,n[g]);
    if(!invAdd('gear',id,1)){for(const g in n)invAdd(MATS[g]&&!GOODS[g]?'mat':'good',g,n[g]);log(BAG_FULL,'bad');return}
    ensureEcon(t);for(const g in m)t.stock[g]=(t.stock[g]||0)+(n[g]-m[g]);
    P.gold-=f;addRep(t.name,gearPrice(id)*COMMISSION.work/120,true);log('The smith of '+t.name+' makes you '+ITEMS[id].n+' of your own materials, '+(f<0?'and pays you '+(-f)+' gold for the rest of your metal.':'for '+f+' gold.'),'gold');if(typeof updateHUD==='function')updateHUD(true);return KnackPlay.forged(t,f)}
  anvil(arg,t){return KnackPlay.anvil(t)}
  locks(arg,t){return KnackPlay.locks(t)}
  previewGear(arg,t){this.previewId=this.stock(t)[+arg]||null;this.previewAt=t.name}
  closePreview(){this.previewId=null;this.previewAt=null}
  focus(a){if(a!=='preview-gear')return false;const el=panel.querySelector('.equipment-buy-preview');if(!el)return false;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});return true}
  previewPane(t){const id=this.previewAt===t.name&&this.stock(t).includes(this.previewId)?this.previewId:null;if(!id)return '';const I=ITEMS[id],key=targetKey(id),current=P.gear[key],price=gearPrice(id),diff=gearDiff(id,key),blocked=heroEquipment.blockedWhy(key);
    let images=itemIllustration(I,64);if(['body','head','cape'].includes(I.slot)){
      const now=CharFigure.pic(P),look=lookOf('hero',0,true,0,null,null,{...P.gear,[key]:id}),
        next=spritePic('gear-preview:'+JSON.stringify(look),()=>cellOf(peopleSprite(look,0)),true);// (true: your hero's own cut, gfx/busts.js)
      images='<figure><img src="'+now+'" alt="Current equipment"><figcaption>Wearing now</figcaption></figure><figure><img src="'+next+'" alt="Preview with '+htmlText(I.n)+'"><figcaption>With '+htmlText(I.n)+'</figcaption></figure>';
    }
    return '<section class="equipment-buy-preview" aria-label="Equipment comparison" tabindex="-1"><header><strong>'+htmlText(I.n)+'</strong>'+railBtn('preview-close',null,'Close preview')+'</header><div class="equipment-preview-pictures">'+images+'</div><p>Compared with '+htmlText(current?ITEMS[current].n:'an empty '+SLOTS[I.slot].toLowerCase()+' slot')+'</p><div class="equipment-preview-diff">'+(diff.join(' ')||'Same stats as your current equipment.')+'</div><footer><b class="gold">'+price+'g</b>'+railBtn('buy-equip',id,'Buy & equip',P.gold<price?'Not enough gold':blocked)+railBtn('buy-gear',this.stock(t).indexOf(id),'Buy to bag',P.gold<price?'Not enough gold':playerInventory.room('gear',id)<1?BAG_FULL:'')+'</footer></section>';
  }
  buyEquip(id,t){const st=this.stock(t),i=st.indexOf(id);if(i<0||this.previewId!==id||this.previewAt!==t.name||!ITEMS[id])return false;
    const key=targetKey(id),price=smithPrice(id,t);if(P.gold<price||!heroEquipment.accepts(key,id)||heroEquipment.blockedWhy(key))return false;
    const result=heroEquipment.transaction(()=>{const old=P.gear[key];P.gear[key]=id;return !old||playerInventory.add('gear',old,1)===1},BAG_FULL);
    if(!equipmentFeedback(result))return false;P.gold-=price;st.splice(i,1);this.closePreview();addRep(t.name,ITEMS[id].v/120,true);log('You buy and equip the '+ITEMS[id].n+'.','gold');updateHUD(true);return true;
  }
  /* mending (the owner, 2026-11-13: damaged gear, data/gear.js DAMAGED): each damaged piece you carry or wear, once of a kind, made
     whole for mend × the difference of their prices */
  mendable(){const ids=new Set();for(const s of P.inv)if(s&&s.k==='gear'&&ITEMS[s.id]?.damaged)ids.add(s.id);for(const sl in P.gear)if(ITEMS[P.gear[sl]]?.damaged)ids.add(P.gear[sl]);return [...ids]}
  mendPrice(id){const I=ITEMS[id];return Math.max(1,Math.round(DAMAGED.mend*KnackGrow.price*(gearPrice(I.whole)-gearPrice(id))))}
  mendRows(){const L=this.mendable();if(!L.length)return '';
    return '<div class="lab">Mending</div>'+L.map(id=>{const I=ITEMS[id],W=ITEMS[I.whole],p=this.mendPrice(id),worn=Object.values(P.gear).includes(id);
      return '<div class="row"><div class="info"><strong style="color:'+RARITY[I.r]+'">'+I.n+(worn?' <small class="muted">(worn)</small>':'')+'</strong><small>Mended: '+W.n+', '+W.d+'</small></div><div class="acts">'+railBtn('mend-gear',id,'Mend',P.gold<p?'Not enough gold':'')+'</div><span class="own gold">'+p+'g</span></div>'}).join('')}
  // (one mended: the one you wear first, else one in your bag, made whole in its place)
  mendGear(id,t){const I=ITEMS[id];if(!I||!I.damaged)return;const p=this.mendPrice(id);if(P.gold<p)return;const sl=Object.keys(P.gear).find(k=>P.gear[k]===id);
    if(sl)P.gear[sl]=I.whole;else{const s=P.inv.find(s=>s&&s.k==='gear'&&s.id===id);if(!s)return;playerInventory.take('gear',id,1);invAdd('gear',I.whole,1)}
    P.gold-=p;addRep(t.name,p/200,true);log('The smith mends your '+I.n.replace(/^Damaged /,'').toLowerCase()+' for '+p+' gold.','gold');if(typeof updateHUD==='function')updateHUD(true)}
  buyBuff(arg,t){buffBuy(arg,t,this.id)}
  // a piece (its place in the stock): yours, your standing up a little
  buyGear(arg,t){
    const st=this.stock(t),id=st[+arg],p=id&&smithPrice(id,t);if(id&&P.gold>=p&&invAdd('gear',id,1)){P.gold-=p;st.splice(+arg,1);this.closePreview();addRep(t.name,ITEMS[id].v/120,true);log('You buy the '+ITEMS[id].n+'.','gold')}
  }
  // a quiver (its id): yours, your standing up a little
  buyQuiver(arg,t){quiverBuy(arg,t,this.id)}
}
definePlace('smith',Smithy);

/* the stable: its mounts (core/items.js Mount: what it sells, who may buy the rare ones), and horses for your riders */
// (a mounted unit's horses for its men without one (lost in battle, or new men come without: battle/dismount.js, core/army.js
// horsesShort): your spare ones first, the rest at this stable's price (core/recruitment.js horsesFor); not sold here, yours alone)
function horseQuote(t,g){const n=horsesShort(g);if(!n)return null;const q=horsesFor(t,null,g.type,n);return q.why&&q.own?horsesFor(t,null,g.type,q.own):q}
function horseRows(t){const gs=partyRoster(P).groups.filter(g=>horsesShort(g)>0);if(!gs.length)return '';
  return '<div class="lab">Horses for your riders</div>'+gs.map(g=>{const n=horsesShort(g),q=horseQuote(t,g),I=ITEMS[q.id];
    return railRow(htmlText(armyGroupLabel(g.id)),n+' of its men without a horse, '+I.n+(q.own?', '+q.own+' of yours':'')+(q.buy?', '+q.buy+' at '+gearPrice(q.id)+'g':''),
      railBtn('buy-horses',g.id,'Horse '+q.n+(q.cost?', '+q.cost+'g':''),q.why||(P.gold<q.cost?'Not enough gold':'')))}).join('')}
class Stable extends Place{
  constructor(id){
    super(id,{n:'Stable',ico:'shoe',verbs:{'buy-mount':'buyMount','buff-buy':'buyBuff','buy-horses':'buyHorses'}});
  }
  shut(t){
    const closed=Place.closed(t);
    return closed?'<p class="muted">The stable was burned when '+t.name+' was '+closed+'. It reopens in '+(t[closed]-G.day)+' days.</p>':'';
  }
  body(t){
    const cur=mountDef();
    return railCards([{pic:KeeperSpeaker.portrait('stable',t),name:'The stablemaster',role:'Mounts for sale',facts:[stableStock(t).length+' mounts',cur?'You ride a '+cur.n:'You travel on foot'],
      note:'A mount goes in its own slot and speeds your travel. Rare beasts need standing '+REP_NEED[2]+' here (yours: '+standingAt(t)+').'}])+'<div class="lab">In the stalls</div>'+
      stableStock(t).map(id=>{const I=ITEMS[id],p=gearPrice(id),ok=canBuyMount(t,id),own=P.gear.mount===id;
        return '<div class="row"><div class="info"><strong style="color:'+RARITY[I.r]+'">'+I.n+'</strong><small>'+I.d+'</small><small class="diff">'+(gearDiff(id).join(', ')||'<span class="muted">No change from your mount.</span>')+'</small></div><div class="acts">'+(ok?'':'<small class="bad">Needs standing '+REP_NEED[2]+'</small>')+
          railBtn('buy-mount',id,own?'Riding':'Buy',own?'You ride it':!ok?'Needs standing '+REP_NEED[2]:P.gold<p?'Not enough gold':P.gear.mount&&!invFree()?'Your bag is full':'')+'</div><span class="own gold">'+p+'g</span></div>'}).join('')+horseRows(t);
  }
  buyBuff(arg,t){buffBuy(arg,t,this.id)}
  // a unit's riders horsed again: your spare horses taken from your bag, the rest paid for
  buyHorses(arg,t){const r=partyRoster(P),g=r.groups.find(x=>x.id===arg),q=g&&horseQuote(t,g);if(!q||q.why||P.gold<q.cost)return;
    if(q.own)playerInventory.take('gear',q.id,q.own);P.gold-=q.cost;g.horses+=q.n;if(g.horses>=g.count+r.wounded(g.id))delete g.horses;
    log(armyGroupLabel(g.id)+': '+q.n+' '+ITEMS[q.id].n+(q.n>1?'s':'')+(q.cost?' for '+q.cost+'g':'')+' at '+t.name+'.','gold')}
  // ridden out at once with no mount of your own; else into your bag
  buyMount(arg,t){
    const id=arg,p=gearPrice(id);if(stableStock(t).includes(id)&&canBuyMount(t,id)&&P.gold>=p&&P.gear.mount!==id){
      if(!P.gear.mount){P.gear.mount=id;P.gold-=p;fitInv();toast('You buy a '+ITEMS[id].n+' and ride it out of the stable.','gold')}
      else if(invAdd('gear',id,1)){P.gold-=p;toast('You buy a '+ITEMS[id].n+'. Swap mounts in your inventory.','gold')}}
  }
}
definePlace('stable',Stable);

/* the barracks (the owner, 2026-10-28: casual recruiting): two tabs. Hire: the hiring desk (ui/hiredesk.js HireDesk, its acts
   rec-*): a row for each troop they raise, the standing each needs, those willing; Train: a row for each training, all that are
   ready in one press, or a whole group at once. The order (G.town.cart) belongs to this visit, never to a save */
// trainers' rows (a holding's, or yours): each his level, roles, the rank he trains to and what a lesson gives, his lessons left this
// week; a button for each of your groups of his roles (its badge, its price, or why not)
function trainerRows(trs){const gs=partyRoster(P).groups,where=tr=>tr.wander?', passing through, till Day '+tr.until:'';return '<div class="rec-rows">'+trs.map(tr=>{const mine=gs.filter(g=>tr.roles.includes(trainRole(g.type)));
  return '<div class="rec-row trainer"><div class="rec-txt"><strong>'+htmlText(tr.name)+'</strong><small>'+trainLevelN(tr)+', '+trainRolesN(tr)+', to rank '+TRAINERS.cap[tr.level-1]+', +'+TRAINERS.xp[tr.level-1]+' a lesson, '+trainLeft(tr)+' of '+TRAINERS.week+' left this week'+where(tr)+'</small></div>'+
    '<div class="rec-step">'+(mine.length?mine.map(g=>{const why=lessonWhy(tr,g),p=lessonPrice(tr,g);return '<button class="btn sm" type="button" data-act="trn-lesson" data-arg="'+htmlText(tr.id+'|'+g.id)+'"'+(why?' disabled title="'+htmlText(why)+'"':'')+'>'+groupBadge(g,12)+' Train '+htmlText(armyGroupLabel(g.id))+(p?', '+p+'g':'')+'</button>'}).join(''):'<small class="muted">None of your groups</small>')+'</div></div>'}).join('')+'</div>'}
/* the upgrade climb (the owner, 2026-12-12, with an advert's picture of one troop at three ranks on rising pedestals: "Make unit upgrade
   screen look like this"): a group's path as stone pedestals climbing like stairs, left to right: what it was (dim), what it is (its
   rank), and what it can become on the gold step at the top (glowing; ready, sparks about its men and a light over them); a gold
   arrow grows up each stair between, each bigger than the last (the owner, 2026-12-12: "Remove that three arrows chevron, make it a
   cool normal arrow progression growing effect instead"). Each man is his kind's own figure (kitPicUrl), and pressing him opens his card; the upgrades'
   buttons (btn(to)) sit under the top once the group is ready, else when it will be */
function climbCard(g,btn){const k=g.type,ups=UP[k],was=UP_FROM(k),ready=rankReady(g),L=rankLine(g),
    spark='<i class="asp a1"></i><i class="asp a2"></i><i class="asp a3"></i><i class="asp a4"></i>',tier=x=>'Tier '+ROMAN[(ST[x].tier||1)-1];
  const man=(x,lit)=>{const u=kitPicUrl(x,0,0,0);return '<button class="cman'+(lit?' shiny':'')+'" type="button" data-act="rec-info" data-arg="'+(x===k?x:k+'>'+x)+'" style="--pic:url('+u+')" aria-label="'+htmlText(ST[x].n)+'"><span class="afig-in"><img alt=""'+kitClass(x)+' src="'+u+'">'+(lit?spark:'')+'</span></button>'};
  const pick=(x,lit,sub)=>'<div class="cpick">'+man(x,lit)+'<div class="cped"><b>'+htmlText(ST[x].n)+'</b>'+sub+'</div></div>';
  const steps=[was&&['past',[pick(was,false,'<small>'+tier(was)+'</small>')]],['now',[pick(k,false,rankPips(g)||'<small>'+tier(k)+'</small>')]],
    ['top'+(ready?' ready':''),ups.map(to=>pick(to,ready,'<small>'+tier(to)+'</small>'))]].filter(Boolean);
  const stage=steps.map(([c,ps],i)=>(i?'<span class="clink" style="--lv:'+i+'" aria-hidden="true"><span class="cstair"></span><span class="carrow"><b></b></span></span>':'')+'<div class="cstep '+c+'" style="--lv:'+i+'">'+ps.join('')+'</div>').join('');
  return '<div class="climb'+(ready?' ready':'')+'"><div class="climb-head"><strong>'+groupBadge(g,14)+' '+htmlText(armyGroupLabel(g.id))+' ×'+g.count+'</strong><small>'+(ready?'<b class="gold">'+L.txt+'</b>':L.txt)+'</small></div>'+
    '<div class="climb-stage">'+stage+'</div><div class="climb-foot">'+(ready?ups.map(btn).join(''):'<small class="muted">'+(rankPeasant(k)?'When its experience is full':'At rank '+RANKS.max)+': '+ups.map(to=>htmlText(ST[to].n)).join(' or ')+'</small>')+'</div></div>'}
class Barracks extends Place{
  constructor(id){
    super(id,{n:'Barracks',ico:'barracks',verbs:{'rec-tab':'tab',hire:'hire','rec-upgroup':'upgroup',
      ...Object.fromEntries(['amt','pick','unit','refill','refillall','ok','no','info','info-back'].map(v=>['rec-'+v,'desk']))}});
  }
  shut(t){
    const closed=Place.closed(t);
    return closed||Timed.of(t).has('turmoil')?'<p class="muted">'+(closed?'No one here will take up arms: '+t.name+' was '+closed+' and is still burying its dead.':t.name+' is in turmoil after changing hands. No one will enlist for '+Timed.of(t).daysLeft('turmoil')+' more days.')+'</p>':'';
  }
  hires(t){return t.races.flatMap(r=>t.hires(r))}
  // (its desk: the town's troops and its people's specials (core/recruitment.js specialHires: a few of each, from your level and
  // renown, what it does on its row), their price, its willing, the standing each needs)
  deskOf(t){const sp=k=>specialOf(k)?.hire;return new HireDesk('rec-',{state:G.town,kinds:[...this.hires(t),...specialHires(t)],cost:hireCost,willing:Math.floor(t.vol||0),why:k=>!canHire(t,k)?'Needs standing '+needFor(k):specialWhy(k),
    avail:k=>sp(k)?Math.max(0,sp(k).cap-specialHave(k)):Infinity,
    line:k=>'You lead ×'+(P.troops[k]||0)+(sp(k)?' of '+sp(k).cap+'. <span class="rec-special">Special: '+htmlText(specialOf(k).what)+'</span>':''),note:'More volunteers come forward each day as the '+t.label+' grows and prospers.',extra:this.volunteers(t),
    hire:(k,n,tgt)=>{const r=recruitment.hire(t,k,n,tgt);if(r.ok)recruitmentFeedback(r,t);return {ok:r.ok,cost:r.cost,why:r.ok?'':recruitmentWhy(r)}}})}
  body(t){
    const s=G.town,tab=t.T.train&&s.recTab==='train'?'train':'hire',v=Math.floor(t.vol||0);
    const tabs=t.T.train?'<div class="rec-tabs" role="tablist">'+[['hire','Hire'],['train','Train & upgrade']].map(([k,n])=>'<button class="btn sm'+(k===tab?' on':'')+'" type="button" role="tab" aria-selected="'+(k===tab)+'" data-act="rec-tab" data-arg="'+k+'">'+n+'</button>').join('')+'</div>':'';
    const r=partyRoster(P),stat=(ico,label,value)=>'<span class="rec-resource">'+icon(ico,16)+'<span>'+label+' <b>'+value+'</b></span></span>';
    const head='<div class="rec-top">'+tabs+'<div class="rec-resources" aria-label="Recruitment resources">'+stat('gold','Gold',P.gold)+stat('troops','Units',r.slots+' / '+r.groupLimit)+stat('recruit','Willing',v)+stat('banner','Standing',standingAt(t))+'</div></div>';
    return head+(tab==='train'&&!s.info?this.trainTab(t):this.deskOf(t).body());
  }
  // (its free volunteers, world/volunteers.js: taking them while you stay here or camp on its lands, or why they will not come)
  volunteers(t){const R=P.recruit,on=R&&R.town===t.name,here=volunteerTown()===t,why=here?volunteerWhy(t):'Stay here, or camp on its lands, to take them';
    return '<div class="rec-row vol-row"><div class="rec-txt"><strong>'+icon('recruit',14)+' Free volunteers</strong><small>'+(on?'Joining your groups: '+R.n+' so far, about '+volunteerRate(t).toFixed(1)+' an hour':why?htmlText(why):'Its people would refill your tier-1 groups for free, about '+volunteerRate(t).toFixed(1)+' an hour')+'</small></div>'+
      '<div class="rec-step">'+(on?'<button class="btn sm" type="button" data-act="uw-vstop">Stop</button>':'<button class="btn sm primary" type="button" data-act="uw-vgo"'+(why?' disabled title="'+htmlText(why)+'"':'')+'>Take volunteers</button>')+'</div></div>'}
  desk(arg,t,a){this.deskOf(t).act(a,arg)}
  tab(arg){G.town.recTab=arg==='train'?'train':'hire';G.town.info=null}
  hire(arg,t){const result=recruitment.hire(t,arg,1);recruitmentFeedback(result,t)}
  // ---- Train (doc/RANKS_DESIGN.md §3: its trainers, world/trainers.js) and upgrade (§4): each of your groups that upgrades a climb (climbCard: its badge, its rank), a button for each kind
  // it upgrades into: at its last rank, here for its price (core/recruitment.js quoteGroupTraining), keeping its place; into a smaller
  // unit, one full unit of it ("Train 6 of 15 into Lancers"), the rest staying, a free unit slot needed
  trainTab(t){const trs=trainersAt(t);trs.forEach(trainerMeet);const lessons=trs.length?'<div class="lab">Trainers here</div>'+trainerRows(trs):'<p class="muted">No trainer here.</p>',gs=partyRoster(P).groups.filter(g=>UP[g.type]);
    if(!gs.length)return '<p class="muted">None of your groups upgrades further.</p>'+lessons;
    return '<div class="lab">Upgrades</div><div class="rec-rows climbs">'+gs.map(g=>climbCard(g,to=>{const q=recruitment.quoteGroupTraining(t,g.id,to);
      if(q.code==='slot')return '<button class="btn sm" type="button" disabled title="'+htmlText(recruitmentWhy(q))+'">No free unit slot</button>';// (a split: room for its new unit first)
      return '<button class="btn sm'+(q.ok?' primary':'')+'" type="button" data-act="rec-upgroup" data-arg="'+g.id+':'+to+'"'+(q.ok?'':' disabled title="'+htmlText(q.code==='experience'?(rankPeasant(g.type)?'Its experience is not full yet':'Needs rank '+RANKS.max+': fight with them'):recruitmentWhy(q)||'Not available')+'"')+'>'+htmlText(q.split?'Train '+q.count+' of '+g.count+' into '+troopsWord(ST[to].n):ST[to].n)+(q.cost?', '+q.cost+'g':'')+(q.horses?', '+q.horses.n+' '+htmlText(ITEMS[q.horses.id].n.toLowerCase())+(q.horses.n>1?'s':'')+(q.horses.own?' ('+q.horses.own+' yours)':''):'')+'</button>'})).join('')+'</div>'+lessons}
  upgroup(arg,t){const [id,to]=String(arg).split(':'),r=recruitment.trainGroup(t,id,to);recruitmentFeedback(r,t)}
  // (back from a unit's card: the list where you left it)
  focus(a){return this.deskOf(G.town.ref).focus(a)}
}
definePlace('recruit',Barracks);

/* the lord's hall: who holds it, the lords holding court here (a card each: Talk), and the realm's mercenary contract (its two
   verbs are Choices: greyed, and done, by the same need) */
class Hall extends Place{
  constructor(id){
    super(id,{n:'Lord’s hall',short:'Hall',ico:'hall',verbs:{'hall-talk':'talk',contract:'sign','end-contract':'end'}});
    this.signing=new Choice({label:'Sign',need:t=>Crown.rules?'You rule the '+FACS[Crown.rules].n:P.fac?'You serve a realm already':'',run:t=>{P.fac=t.owner;Timed.of(P,'hostile').clear(t.owner);log('You sign on with the '+FACS[t.owner].n+'. Their enemies are now yours.','gold')}});
    this.ending=new Choice({label:'End contract',need:t=>Crown.rules===t.owner?'You rule them':P.fac===t.owner?'':'You do not serve them',run:t=>{P.fac=null;log('You end your contract with the '+FACS[t.owner].n+'.')}});
  }
  // towns and castles have one; a village only while a lord is inside
  at(t){
    return !!t.owner&&(t.kind!=='village'||lordsInside(t).length>0);
  }
  body(t){
    const f=FACS[t.owner],ls=lordsInside(t),sw=g=>'<span style="color:'+FACS[g].col+'">'+FACS[g].n+'</span>',b=c=>railBtn(c===this.signing?'contract':'end-contract',null,c.label,c.why(t));
    return '<div class="lab">Held by</div><p>'+(t.owner==='player'?'You hold '+t.name+'. Its reeve keeps the ledgers in the Steward’s office.':f?'The '+sw(t.owner)+'. Your honor with them: '+honorWith(t.owner)+'. '+(enemiesOf(t.owner).length?'At war with the '+enemiesOf(t.owner).map(sw).join(' and the ')+'.':'At peace.'):'No realm.')+'</p>'+
      '<div class="lab">Lords holding court</div>'+(ls.length?railCards(ls.map(l=>({fac:l.fac,name:lordName(l),role:cap1(lordWord(l))+' of the '+sw(l.fac),facts:[l.troops.length+' soldiers quartered here','Toward you: '+relTag(relWith(l))],
        acts:[['hall-talk',l.id,'Talk',hostileTo(l.fac)&&!lordSpares(l)?'Your realms are at odds':'']]}))):'<p class="muted">None today.</p>')+
      (!t.T.contract||t.owner==='player'?'':'<div class="lab">Service</div>'+(Crown.rules===t.owner?railRow('Your realm','You rule the '+f.n+' ('+Crown.yourTitle()+'). Its treasury pays '+Math.round(BAND_PAY.merc*100)+'% of your soldiers’ wages each day: '+mercPay()+'g now.'):P.fac===t.owner?railRow('Your contract','The '+f.n+' pays you '+Math.round(BAND_PAY.merc*100)+'% of your soldiers’ wages each day: '+mercPay()+'g now.',b(this.ending))
        :P.fac?'<p class="muted">You serve the '+sw(P.fac)+'.</p>':railRow('Mercenary contract','Serve the '+f.n+' for 1 gold per troop each day. Their enemies become yours.',b(this.signing))));
  }
  // a lord holding court: his own talk, Leave back here (input.js)
  talk(arg,t){
    const l=lordsInside(t).find(l=>!l.gone&&String(l.id)===String(arg));
    if(G.mode==='town'&&G.town&&G.town.ref===t&&l&&(!hostileTo(l.fac)||lordSpares(l)))lordMeet(l);
    return Place.AWAY;
  }
  sign(arg,t){
    if(!this.signing.why(t))this.signing.perform(t);
  }
  end(arg,t){
    if(!this.ending.why(t))this.ending.perform(t);
  }
}
definePlace('hall',Hall);
const hallBody=t=>PLACES.hall.body(t);

/* the notice board: your quests to report here (its dot on the rail), and the work it offers (quests.js jobsBody; its q-
   actions: questAct). A plain entry, as a new place can be */
definePlace('jobs',{n:'Notice board',short:'Notices',ico:'noticeboard',dot:t=>questHere(t),body:t=>jobsBody(t)});

/* the temple, in a holding whose kind keeps one (HOLDING_TYPES temple; the owner, 2026-12-19: "Walk the street system should be
   removed": its priest, met in the streets till then, keeps it): a blessing once a day (BLESSING: morale), and the temple's quests
   (story/questbook.js Questbook.priest) */
class Temple extends Place{
  constructor(id){super(id,{n:'Temple',ico:'candle',verbs:{'tp-pray':'pray'}})}
  at(t){return !!t.T.temple}
  body(t){const done=t.today().bless;
    return '<p class="muted">'+(done?'You have prayed here today.':'Rest a while in the cool of the temple: morale +'+BLESSING.morale+', once a day.')+'</p>'+
      '<div class="btns">'+dlgBtn('tp-pray',null,'Pray',done?'once a day':'')+Questbook.priest(t)+'</div>'}
  pray(arg,t){if(t.today().bless)return;t.today().bless=1;P.morale=clamp(P.morale+BLESSING.morale,0,100);updateHUD(true);log('You rest in the cool of the temple of '+t.name+'. Morale +'+BLESSING.morale+'.')}
}
definePlace('temple',Temple);

/* the lists, held in the holding's arena, or with none on its drill ground (HoldSpots.lists; a castle's only with one or the other:
   HOLDING_TYPES tourney 'ground'; the owner, 2027-01-02: "Make sure the arena has its own building ... Otherwise the arena can be a drill
   open ground"), and fought right there (battle/arenabout.js): one bout a day against the town champion (today: a win paid 45 gold and renown as often as you walked in; its Enter a Choice: greyed, and done, while you have the fee) */
class Lists extends Place{
  constructor(id){
    super(id,{n:'The arena',short:'Arena',ico:'tourney',verbs:{tourney:'enter'}});
    this.entry=new Choice({label:'Enter 10g',need:t=>t.today().lists?'You have fought your bout today':P.gold<10?'Not enough gold':'',run:t=>{t.today().lists=1;P.gold-=10;updateHUD(true);const on=ArenaBout.of(t);if(on)ArenaBout.begin(t,on);else startBattle({enemies:['chief'],tournament:true,...(this.grounds(t)?{arena:{...TourneyArena.optsOf(t),stakes:true}}:{})})}});
  }
  // (held on the drill ground: no arena stands here)
  grounds(t){const l=HoldSpots.lists(t);return!!l&&!ARENA_YARD.types.includes(l.type)}
  at(t){
    return !!t.T.tourney&&(t.T.tourney!=='ground'||!!HoldSpots.lists(t));
  }
  body(t){
    return '<p>One-on-one against the champion of '+t.name+', '+(this.grounds(t)?'on the drill ground, before the garrison.':'before the crowd.')+'</p>'+railCards([{pic:portrait('chief'),name:'The town champion',role:'Waiting in the lists',facts:[['Win 45 gold and renown','gold'],'Entry 10 gold, you have '+P.gold],
      acts:[['tourney',null,this.entry.label,this.entry.why(t)]]}]);
  }
  enter(arg,t){
    if(this.entry.why(t))return;
    this.entry.perform(t);
    return Place.AWAY;
  }
}
definePlace('tourney',Lists);

/* the tilt yard: three courses against the holding's best rider, once a day, ridden on the yard itself (ui/joust.js) */
class TiltLists extends Place{
  constructor(id){
    super(id,{n:'The tilt yard',short:'Joust',ico:'joust',verbs:{joust:'enter'}});
  }
  at(t){
    return JOUST.on&&!!HoldSpots.tilt(t);
  }
  body(t){
    const r=Joust.rival(t),W=Joust.win(),L=KnackGrow.name(),up=KnackGrow.next(),n=P.joustWins||0,own=ITEMS[P.gear.mount];
    return '<p>Three courses along the barrier, blunted lances. A shield is worth 1, a helm 2, and a rider thrown ends it.</p>'+railCards([{pic:portrait(r.type,false,r.v),name:r.name,role:'Rides for '+t.name+', '+['new to the lists','a steady hand','seldom beaten'][Math.min(2,Math.floor(r.skill*3))],
      facts:[['Win '+W.gold+' gold and renown','gold'],L.n+(up?': '+(up.wins-n)+' more win'+(up.wins-n===1?'':'s')+' to '+up.n.charAt(0).toLowerCase()+up.n.slice(1):''),own?'You ride your '+own.n.toLowerCase():'A horse is lent to you','Entry '+JOUST.fee+' gold, you have '+P.gold],
      acts:[['joust',null,'Ride '+JOUST.fee+'g',Joust.why(t)]]}]);
  }
  enter(arg,t){
    if(Joust.why(t))return;
    if(Joust.of(t)&&Knack.can())toWorld();
    Joust.begin(t);
    return Place.AWAY;
  }
}
definePlace('joust',TiltLists);
const tourneyBody=t=>PLACES.tourney.body(t);

/* the storehouse: a castle's stores. It has no market, but it keeps a stockpile of what its land and the caravans bring (what you
   carry off if you sack it). In a castle of yours you keep goods there: put them in from your bags or take them out, free (its
   st- actions: its own prefix, onAct) */
class Storehouse extends Place{
  constructor(id){
    super(id,{n:'Storehouse',short:'Stores',ico:'storehouse'});
  }
  body(t){
    ensureEcon(t);const own=t.owner==='player',cap=Math.round(storeCap(t)),gs=Object.keys(GOODS).filter(g=>(t.stock[g]||0)>=1||own&&goodN(g)>0);
    const b=(act,g,n,label,no)=>'<button class="btn sm" type="button" data-act="'+act+'" data-arg="'+g+':'+n+'"'+(no?' disabled':'')+'>'+label+'</button>';
    return '<div class="lab">Stores, '+gs.filter(g=>(t.stock[g]||0)>=1).length+' goods, room for '+cap+' of each</div><p class="muted" style="font-size:13px">'+(own?'Your '+t.T.n+'’s stockpile. Put goods in for safe keeping or take out what you need. Nothing is bought or sold here.':
      'The '+t.T.n+'’s stockpile. A '+t.T.n+' has no market: nothing here is for sale. Take '+t.name+', and its stores are yours to keep or plunder.')+'</p>'+
      (gs.length?gs.map(g=>{const st=Math.floor(t.stock[g]||0),n=goodN(g);return '<div class="row"><div class="info"><strong>'+GOODS[g].n+'</strong><small>'+st+' in store'+(own?', you carry '+n:'')+'</small></div>'+
        (own?'<div class="acts">'+b('st-put',g,5,'Store 5',n<1||st>=cap)+b('st-put',g,'all','Store all',n<1||st>=cap)+b('st-take',g,5,'Take 5',st<1||goodRoom(g)<1)+b('st-take',g,'all','Take all',st<1||goodRoom(g)<1)+'</div>':'')+'</div>'}).join('')
        :'<p class="muted">The stores are empty.</p>');
  }
  // put in (st-put) or take out (st-take) g:n (n: 5 or all), in your own castle
  store(a,arg){
    const t=G.town&&G.town.ref;if(!t||t.owner!=='player')return;ensureEcon(t);const [g,ns]=String(arg).split(':');if(!GOODS[g])return;const st=Math.floor(t.stock[g]||0);
    if(a==='st-put'){const n=Math.min(ns==='all'?Infinity:+ns,goodN(g),Math.max(0,Math.round(storeCap(t))-st));const k=n>0?goodTake(g,n):0;t.stock[g]=(t.stock[g]||0)+k;if(k)toast('You store '+k+' '+GOODS[g].n.toLowerCase()+' in '+t.name+'.')}
    if(a==='st-take'){const n=Math.min(ns==='all'?Infinity:+ns,st,goodRoom(g));const k=n>0?keptIn(g,n,n):0;t.stock[g]-=k;if(k)toast('You take '+k+' '+GOODS[g].n.toLowerCase()+' from the stores of '+t.name+'.')}
    updateHUD(true);renderTown();
  }
}
definePlace('stores',Storehouse);
const storesBody=t=>PLACES.stores.body(t);
const storesAct=(a,arg)=>PLACES.stores.store(a,arg);
onAct('st-',storesAct);

/* the walls and garrison, at every holding: everyone who would defend it, how well, and for how long; in your own fief its
   soldiers (fief.js garrisonBody; their fief- orders are the steward's). A plain entry */
definePlace('garrison',{n:'Walls & garrison',short:'Walls',ico:'tower',at:t=>t.T.wallMax>0,body:t=>garrisonBody(t)});
/* the prison, at every holding (world/prisons.js Prisons, doc/PRISONS_DESIGN.md §5): who is held there, and what you can do for
   them (its verbs pz-); yours or your realm's, your own prisoners and the captives you lock up. A plain entry */
definePlace('prison',{n:'Prison',ico:'prison',at:t=>!!t.owner,dot:t=>Prisons.dot(t),body:t=>Prisons.body(t),handles:a=>a.startsWith('pz-'),act:(a,arg,t)=>Prisons.act(a,arg,t)});

/* the steward's office, in your own fief: its people, taxes, stores, land and income (fief.js fiefBody), or one of its
   buildings (G.town.bld: townui.js bldBody). Every fief- order (the garrison's, the buildings', the economy's) is its own
   (fief.js fiefAct). Not yours: the overview */
class Steward extends Place{
  constructor(id){
    super(id,{n:'Steward’s office',short:'Steward',ico:'banner'});
  }
  at(t){
    return t.owner==='player';
  }
  opens(t){
    return t.owner==='player';
  }
  body(t){
    return G.town.bld?bldBody(t,G.town.bld):fiefBody(t);
  }
  handles(a){
    return a.startsWith('fief-');
  }
  act(a,arg,t){
    fiefAct(a,arg,t);
  }
}
definePlace('fief',Steward);

/* the siege camp: attacking the whole holding, its defenders against you, and the way out to plan it. Any holding not yours nor
   your employer's; not on the rail: on its overview (townui.js townOverview) */
class SiegeCamp extends Place{
  constructor(id){
    super(id,{n:'Siege camp',short:'Siege',ico:'ladder',rail:false,verbs:{'siege-ask':'ask','plan-siege':'plan'}});
  }
  at(t){
    return t.owner!=='player'&&P.fac!==t.owner;
  }
  body(t){
    const f=FACS[t.owner];const def=siegeDefenders(t),lv=siegeLv(t),ep=rating(def.list,lv),pp=partyPower(),r=ep/Math.max(1,pp);
    return '<div class="lab">Attack '+t.name+'</div><p>Garrison '+t.gar+(def.lords.length?', with '+def.lords.map(l=>lordName(l)).join(' and ')+' inside':'')+'. '+(!walled(t)?''+(wallOf(t)?WALL_N[wallOf(t)]+': its militia fights as level '+lv+'. ':'It has no walls. ')+'You can raid it or seize it.':WALL_N[wallOf(t)]+' make every defender as strong as level '+lv+'. You will need a siege camp: ladders take '+LADDER_DAYS+' days, a ram '+RAM_DAYS+'.')+'</p>'+
      '<p class="'+(foeAt(t)?'muted':'bad')+'">'+this.cost(t)+'</p>'+
      railKeyActions([{icon:'ladder',label:'Attack',act:'siege-ask',facts:[(r<.6?'Easy':r<1?'Even':r<1.5?'Risky':'Deadly')+', power '+ep+' vs '+pp,walled(t)?'a siege camp: ladders '+LADDER_DAYS+' days':'raid or seize it'],tip:'Leave the gates and plan an attack'}]);
  }
  // (what attacking costs: its realm's anger, or, a free folk's, honour with every realm (siege.js FREE_FOE))
  cost(t){
    const f=FACS[t.owner];
    if(foeAt(t))return cap1(holderN(t))+(f?' is':' are')+' already your enemy.';
    // (a war declared first costs less: world/dispatches.js, the Journal's Letters)
    const w=Dispatches.why('war',t.owner)==='';
    return f?'Attacking makes the '+f.n+' hostile to you for '+HOSTILITY.siege.days+' days and costs '+HOSTILITY.siege.honor+' honor with them.'+(w?' Declared by letter first, war costs '+(Dispatches.role()==='ruler'?Crown.warCost(t.owner):DISPATCH.war.honor)+' honor.':''):'The free folk of '+t.name+' are no one’s subjects: attacking them costs '+FREE_FOE.honor+' honor with every realm.';
  }
  // it cannot be undone: a confirm first (window.js railConfirm); Confirm plans it
  ask(arg,t){
    const def=siegeDefenders(t),ep=rating(def.list,siegeLv(t)),pp=partyPower(),f=FACS[t.owner];
    railConfirm({title:'Attack '+t.name+'?',sub:cap1(t.label)+(f?' of the '+f.n:' of the free folk'),text:foeAt(t)?this.cost(t):'<span class="bad">'+this.cost(t)+'</span>',
      facts:['Defenders’ power '+ep+' vs yours '+pp,'Garrison '+t.gar+(def.lords.length?', with '+def.lords.map(l=>lordName(l)).join(' and ')+' inside':''),walled(t)?'You will need a siege camp: ladders take '+LADDER_DAYS+' days.':'You can raid it or seize it.'],confirm:['plan-siege',null,'Plan the attack'],back:['tab','home','Back']});
    return Place.AWAY;
  }
  // out of the gates to the siege camp (siege.js)
  plan(arg,t){
    G.town=null;hidePanel();G.mode='world';openSiege(t);
    return Place.AWAY;
  }
}
definePlace('siege',SiegeCamp);
const siegeBody=t=>PLACES.siege.body(t);

/* the town window's own actions (no prefix): act() (input.js) hands them here with the town t, once no prefix, menu, encounter
   or hero action took them. A place's verb is its own (Place act: the barracks' recruits and training, the hall's talk and
   contract, the tavern's broker and companions, the smith, the stable and the market, the lists, the siege camp, the steward's
   fief- orders); the window's: qty (how many a Buy and Sell takes: ×1, ×5 or typed), tab (a place opened; home: the overview), bld (one of your
   holding's buildings, townui.js). The window redraws where it was scrolled (window.js showRail), the focus back on the button
   pressed */
const TOWN_WINDOW_ACTS={
  qty:arg=>{G.town.qty=Math.max(1,Math.min(QTY_MAX,Math.floor(+arg)||1))},
  // (a building's window, walked to on the map (G.town.only: world/holdspots.js): its own page is its home, no overview behind it)
  tab:arg=>{G.town.tab=arg==='home'?G.town.only||null:arg;G.town.bld=null;G.town.news=null},
  bld:arg=>{G.town.tab='fief';G.town.bld=arg},
  estate:arg=>{const t=G.town.ref;G.town=null;estateMeet(estatePick(t,arg))}// (estateDoor)
};
function townAct(a,arg,t){
  const keep=panel.scrollTop,p=placeActing(a);
  const result=p?p.act(a,arg,t):TOWN_WINDOW_ACTS[a]?.(arg);
  return Dice.wait(result,result=>{
  if(result===Place.AWAY||!G.town)return;// (placing a new building: out on the map)
  updateHUD(true);renderTown();panel.scrollTop=keep;
  if(!(p&&p.focus(a,arg)))railFocus(a,arg);
  });
}
// the town's window (townui.js showTown): the rail of its places, and the place open: G.town.tab (none: the overview; a key no
// place has: the tavern)
function townPlace(t,tab){
  if(!tab)return null;
  const p=PLACES[tab]||PLACES.tavern;if(outsideWalls(t)&&p.id!=='trade'||!townShows(t,p.id))return null;
  return p.opens(t)?p:null;
}
// a place's keeper over its page (data/dialogue.js KEEPERS, story/conversation.js KeeperSpeaker): their face, name and today's greeting,
// and Talk (the dialogue box); none for a place shut, turned to one thing (the smith's armour card), one of your buildings, or with no keeper
function keeperHead(t,p){if(!p||!KEEPERS[p.id]||p.shut(t)||p.view?.(t)||p.id==='fief'&&G.town.bld)return '';const sp=new KeeperSpeaker(p.id,t),pic=sp.art()||sp.pic();
  return '<div class="keeper">'+(pic?'<img class="keeper-pic" src="'+pic+'" alt="">':'')+'<div class="keeper-say"><b>'+htmlText(sp.name())+'</b>, '+htmlText(sp.K.n)+'<br><i>&ldquo;'+sp.line()+'&rdquo;</i></div>'+railBtn('talk-keeper',p.id,'Talk')+'</div>'}
// a shop housed in an estate's building (the market's stalls in its market hall, the smith in its smithy: HOLD_SPOTS.at), the way
// to that estate's own window (its stores, its workers, a raid), its building answering no tap and its badge the shop's (the owner,
// 2026-12-21: "Remove clicking at building that popup the menu. We use icons right?")
const estateDoor=(t,id)=>{const k=HOLD_SPOTS.at[id],n=k&&ESTATES[k].n;return k&&bldLv(t,k)?'<div class="lab">'+n+'</div><button class="btn" type="button" data-act="estate" data-arg="'+k+'">Visit the '+n.toLowerCase()+'</button>':''};
function renderTown(){
  // (drawn again from a conversation over it (a lord's audience in its hall): that conversation is over, the town's window yours again;
  // else its buttons go to the conversation still open (the owner, 2026-11-01: "the right panel ... no response"))
  if(G.mode==='dialog'){G.enc=null;G.mode='town'}
  const t=G.town.ref,p=townPlace(t,G.town.tab);
  KNOWLEDGE.watch();showTown(t,p?keeperHead(t,p)+p.page(t)+estateDoor(t,p.id):townOverview(t));fillIcons();Finder.apply();// (items' pictures, where a page has them: the market's, ui/trade.js)
}
// (a quest to report here: straight to the Notices, Back to the overview; else the overview; the crier's proclamations that
// have reached it: news.js proclaimAt)
// k (world/holdspots.js): walked to one of its places on the map, that place alone (G.town.only); to its centre ('keep'), the rest of
// them (G.town.except: but the Notices a quest to report here opens stay, though their board has a badge of its own); none, all of
// them. Its entry logged once while you stay at it
function enterTown(t,k,outside){companyRules.cancel();const was=G.lastTown===t&&G.mode!=='town';G.lastTown=t;P.tx=null;G.town={ref:t,tab:P.quests.some(q=>canReportAt(q,t)&&(questReady(q)||Quest.as(q).talkAt?.(t)))?'jobs':null};
  if(outside){G.town.outside=true;G.town.tab='trade'}// (its market outside a gate that will not have you: no one within is met: world/gates.js)
  if(k==='keep')G.town.except=HoldSpots.shops(t).filter(s=>s!==G.town.tab);else if(k){G.town.only=k;G.town.tab=k}
  G.mode='town';companyRules.visit(t);if(!was){log('You enter '+t.name+'.');Retinue.logAt(t)}if(!outside){proclaimAt(t);questArrive(t)}renderTown()}
