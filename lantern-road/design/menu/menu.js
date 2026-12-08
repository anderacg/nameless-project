'use strict';
const art = {
  hamlet: 'assets/hamlet.webp', knight: 'assets/knight.webp', captain: 'assets/captain.webp',
  wayfinder: 'assets/wayfinder.webp', map: 'assets/map.webp', ride: 'assets/ride.webp',
  cache: 'assets/cache.webp', ford: 'assets/ford.webp', beacon: 'assets/beacon.webp'
};
const glyphs = {
  lantern:'M7 8h10l1 12H6L7 8Zm-2 0 7-5 7 5H5Zm5-4V3a2 2 0 0 1 4 0v1M9 11l6 6m0-6-6 6',
  arrow:'m9 6 6 6-6 6', back:'m14 6-6 6 6 6', pause:'M8 5v14m8-14v14',
  settings:'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h12m4 0h2M11 3v6M6 9v6m10 0v6',
  shield:'M12 2 4 5v6c0 5 4 8 8 11 4-3 8-6 8-11V5l-8-3Zm0 5v9m-4-6h8',
  flag:'M5 22V3c5-4 8 4 15 0l-3 5 3 3c-6 4-10-3-15 0',
  bow:'M5 20C6 9 11 4 20 3l-5 11-10 6Zm0 0L20 3',
  mill:'M12 11 7 4 4 6l7 6-7 5 2 3 6-7 5 7 3-2-7-6 7-5-2-3-6 7Zm-3 5-1 6h8l-1-6',
  bridge:'M2 8h20M2 11h20M4 6v12m16-12v12M7 18v-2a5 5 0 0 1 10 0v2',
  bell:'M5 16c3-3 2-5 3-8 1-4 7-4 8 0 1 3 0 5 3 8l1 2H4l1-2Zm5 5h4M12 3v2',
  road:'M5 22c-3-7 17-6 10-12-3-3-3-5 1-8M11 22c-3-4 15-5 9-12',
  check:'m4 12 5 5L20 6'
};
function icon(name){return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>'}
const heroes = {
  knight: ['Hedge Knight','Intercept','Stand between a raider and the cart.','shield'],
  captain: ['Banner Captain','Rally','Plant a banner to gather your escorts.','flag'],
  wayfinder: ['Wayfinder','Snare','Catch a raider before it reaches the cart.','bow']
};
const roads = {
  mill:['Watermill path','Sheltered · Follow the river through the reeds.','mill'],
  bridge:['Old bridge','Exposed · Help a carpenter on the high road.','bridge']
};
const rewards = {
  bell:['Cart bell','Call scattered escorts back to the cart.','bell'],
  shield:['Broad shield','Guard the cart against the next strike.','shield']
};
const app=document.querySelector('#app'), sheet=document.querySelector('#sheet');
const storageKey='lantern-road-menu-v1';
function read(){try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}}
const saved=read();
let run=saved.run||null, beacons=saved.beacons||0;
const settings={large:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...saved.settings};
let screen='home', draftHero='knight', draftRoad='mill', draftReward='bell', timer, remaining=4500, startedAt;
function save(){try{localStorage.setItem(storageKey,JSON.stringify({run,beacons,settings}))}catch{/* Storage can be disabled for local files. */}}
function prefs(){document.documentElement.classList.toggle('large',settings.large);document.documentElement.classList.toggle('reduced',settings.reduced)}
function button(action,label,symbol='',primary=false){return '<button class="btn '+(primary?'primary':'')+'" data-action="'+action+'">'+(symbol?icon(symbol):'')+label+(primary?'<span class="arrow">'+icon('arrow')+'</span>':'')+'</button>'}
function choice(group,key,title,detail,symbol,selected){return '<button class="choice" data-group="'+group+'" data-value="'+key+'" aria-pressed="'+selected+'"><span class="choice-icon">'+icon(symbol)+'</span><span><strong>'+title+'</strong><small>'+detail+'</small></span><span class="tick">'+(selected?icon('check'):'')+'</span></button>'}
function picture(key,caption,hero=false){
 const img='<img src="'+art[key]+'" alt="'+caption+'">';
 const illustration=hero?'<div class="portrait '+key+'">'+img+'</div>':img;
 return '<div class="art '+(hero?'sheet-art':'illustration')+'">'+illustration+'<span class="plate">'+caption+'</span></div>'
}
function roadMap(){
 const stops=Object.entries(roads).map(([id,[name,,symbol]])=>'<button class="map-stop '+id+'" data-group="road" data-value="'+id+'" aria-label="Select '+name+'" aria-pressed="'+(id===draftRoad)+'">'+icon(symbol)+'</button>').join('');
 const path=draftRoad==='mill'?'M46 77 Q44 68 35 62 T32 49':'M58 76 Q59 66 68 60 T76 49';
 return '<div class="art map-art" style="--valley:url('+art.map+')"><div class="map-page"><img src="'+art.map+'" alt="Valley roads from the hamlet to the mill, bridge and watchtower"><svg class="map-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'"/></svg>'+stops+'</div><span class="plate">The first valley</span></div>'
}
function home(){
 const title=beacons?'The beacon burns above the valley.':'Escort the lantern cart to the dark watchtower.';
 return '<div class="home">'+picture('hamlet','Lantern Hamlet')+'<section class="home-panel"><div class="home-inner"><div class="brand">'+icon('lantern')+' Ashmark</div><h1 tabindex="-1">The Lantern<br> Road</h1><p>'+title+'</p><div class="rule"></div><div class="actions">'+(run?button('continue','Continue expedition','road',true):'')+button('new',run?'New expedition':'Begin expedition','flag',!run)+button('settings','Settings','settings')+'</div></div></section></div>'
}
function spread(artwork,kicker,title,intro,body){
 return '<header class="mast"><div class="mast-brand">'+icon('lantern')+' The Lantern Road</div><div class="mast-end">'+(run&&screen!=='heroes'?'<div class="meter" aria-label="Cart integrity, '+run.hp+' of 3"><span class="cart-label">Cart</span><span class="hearts" aria-hidden="true">'+'♥'.repeat(run.hp)+'♡'.repeat(3-run.hp)+'</span></div>':'')+'<button class="tool" data-action="pause">'+icon('pause')+'Pause</button></div></header><div class="spread">'+artwork+'<section class="content"><div class="eyebrow">'+kicker+'</div><h1 tabindex="-1">'+title+'</h1><p class="intro">'+intro+'</p>'+body+'</section></div>'
}
function list(items,group,selected){return '<div class="choices">'+Object.entries(items).map(([id,[title,detail,symbol]])=>choice(group,id,title,detail,symbol,id===selected)).join('')+'</div>'}
function view(){
 if(screen==='home')return home();
 if(screen==='heroes'){
   const h=heroes[draftHero];
   return spread(picture(draftHero,h[0],true),'Lantern Hamlet','Choose your hero',h[1]+' · '+h[2],'<div class="choices">'+Object.entries(heroes).map(([id,[name,ability,,symbol]])=>choice('hero',id,name,ability,symbol,id===draftHero)).join('')+'</div>'+button('set-hero','Choose a road','road',true)+'<button class="back" data-action="home">'+icon('back')+' Hamlet</button>')
 }
 const h=heroes[run.hero],mill=run.road==='mill';
 switch(screen){
 case 'route':return spread(roadMap(),'At the crossroads','Choose a road','Both roads reach camp. Who you help along the way changes the fight at the tower.',list(roads,'road',draftRoad)+button('depart','Travel to '+(draftRoad==='mill'?'the watermill':'the bridge'),'road',true));
 case 'travel':return spread(picture('ride','The lantern convoy'),'On the road',roads[run.road][0],'Your company follows the road together.','<div class="progress" aria-label="Travelling"><i></i></div>'+button('arrive','Skip travel','arrow'));
 case 'event':return mill?
   spread(picture('cache','The hollow milepost'),'Roadside secret','The hollow milepost','A loose stone bears the miller’s mark. Something glints inside.',button('investigate','Open the cache','lantern',true)+button('pass','Pass by')):
   spread(picture('ride','The bridge road'),'Roadside encounter','A broken axle','A carpenter is stranded by the bridge. Raiders are closing on his wagon.',button('investigate','Help the carpenter','shield',true)+button('pass','Pass by'));
 case 'miller':return spread(picture('ford','The watermill'),'At the watermill','The miller’s crossing',(run.meal?'You found a meal in the cache. ':'')+'Escort the cart across the ford. The miller will open the sluice for you at the tower.',button('miller-help','Escort the cart','shield',true));
 case 'ford':return spread(picture('ford','Mill Ford'),'Protect the cart','Raiders at the ford',h[0]+', a raider is moving for the rear wheel. '+h[2],button('aim','Aim '+h[1],h[3],true)+button('take-hit','Drive through · lose one heart','road'));
 case 'aim':return spread(picture('ford','Mill Ford'),'Action paused',h[1],({knight:'Intercept the raider at the rear wheel.',captain:'Place the rally banner beside the rear wheel.',wayfinder:'Lay a snare on the raider’s approach.'})[run.hero],button('defend','Confirm '+h[1],h[3],true)+button('cancel-aim','Choose again'));
 case 'camp':return spread(picture('ride','The valley road'),'Roadside camp','Choose a camp gift',run.hp===3?'The cart made it through unharmed. Take one gift for the last climb.':'The cart lost a heart at the ford. Take one gift for the last climb.',list(rewards,'reward',draftReward)+button('take-gift','Take '+rewards[draftReward][0].toLowerCase(),rewards[draftReward][2],true));
 case 'tower':{
   const support=run.help?(mill?'Open the mill sluice':'Raise the carpenter’s barricade'):null;
   return spread(picture('beacon','The watchtower'),'Final approach','The dark watchtower',support?'Your roadside ally can cover the final approach. You can also rely on your camp gift.':'Your escorts gather around the lantern. Use your camp gift to lead them up the last stretch.',(support?button('ally',support,mill?'mill':'bridge',true):'')+button('gift','Use the '+rewards[run.reward][0].toLowerCase(),rewards[run.reward][2],!support))
 }
 case 'result':return spread(picture('beacon','The valley beacon'),'Expedition complete','The beacon is lit',run.ending+' The beacon will still be burning when you return.',button('finish','Return to the hamlet','lantern',true));
 }
}
function stopTimer(){if(timer!==undefined){clearTimeout(timer);remaining=Math.max(0,remaining-(performance.now()-startedAt));timer=undefined}}
function startTimer(){
 if(screen!=='travel'||sheet.open)return;
 startedAt=performance.now();
 const bar=app.querySelector('.progress i');
 if(bar)bar.style.animationDelay=String(remaining-4500)+'ms';
 timer=setTimeout(()=>step('event'),settings.reduced?0:remaining)
}
function paint(focus=false){
 stopTimer();app.innerHTML=view();window.scrollTo(0,0);
 if(focus)app.querySelector('h1')?.focus({preventScroll:true});
 startTimer()
}
function step(next){screen=next;run.stage=next;save();paint(true)}
function openDialog(kind){
 stopTimer();app.classList.add('paused');let title,content;
 if(kind==='settings'){title='Settings';content='<label class="switch">Larger text<input type="checkbox" id="large" '+(settings.large?'checked':'')+'></label><label class="switch">Reduce motion<input type="checkbox" id="reduced" '+(settings.reduced?'checked':'')+'></label><div class="actions">'+button('close','Done','check',true)+'</div>'}
 if(kind==='pause'){title='Journey paused';content='<div class="actions">'+button('close','Resume','arrow',true)+button('settings','Settings','settings')+button('leave','Return to hamlet','lantern')+'</div>'}
 if(kind==='replace'){title='Start a new expedition?';content='<p>This replaces your current journey. Your lit beacon stays in the hamlet.</p><div class="actions">'+button('close','Keep current journey','road',true)+button('replace','Start new expedition')+'</div>'}
 sheet.innerHTML='<div class="dialog-body"><h2 id="sheet-title">'+title+'</h2>'+content+'</div>';
 sheet.dataset.kind=kind;if(!sheet.open)sheet.showModal();sheet.querySelector('input,button').focus()
}
function closeDialog(){sheet.close();app.classList.remove('paused')}
function newHero(){draftHero='knight';screen='heroes';paint(true)}
function handle(action){
 switch(action){
 case 'settings':case 'pause':openDialog(action);break;
 case 'close':if(sheet.dataset.kind==='settings'&&screen!=='home')openDialog('pause');else closeDialog();break;
 case 'new':if(run)openDialog('replace');else newHero();break;
 case 'replace':closeDialog();newHero();break;
 case 'home':case 'leave':if(sheet.open)closeDialog();screen='home';paint(true);break;
 case 'continue':draftRoad=run.road||'mill';draftReward=run.reward||'bell';remaining=4500;screen=run.stage;paint(true);break;
 case 'set-hero':draftRoad='mill';draftReward='bell';run={hero:draftHero,road:null,hp:3};step('route');break;
 case 'depart':run.road=draftRoad;remaining=4500;step('travel');break;
 case 'arrive':step('event');break;
 case 'investigate':case 'pass':if(run.road==='mill'){run.meal=action==='investigate';step('miller')}else{run.help=action==='investigate';step('ford')}break;
 case 'miller-help':run.help=true;step('ford');break;
 case 'aim':step('aim');break;
 case 'cancel-aim':step('ford');break;
 case 'take-hit':run.hp--;step('camp');break;
 case 'defend':step('camp');break;
 case 'take-gift':run.reward=draftReward;step('tower');break;
 case 'ally':case 'gift':
   run.ending=action==='gift'?'Your '+rewards[run.reward][0].toLowerCase()+' carried the escort through.':run.road==='mill'?'The miller flooded the flank and cleared the climb.':'The carpenter’s barricade held the road.';
   beacons=1;step('result');break;
 case 'finish':run=null;save();screen='home';paint(true);break;
 }
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.action){handle(b.dataset.action);return}
 const {group,value}=b.dataset;
 if(group==='hero')draftHero=value;
 if(group==='road')draftRoad=value;
 if(group==='reward')draftReward=value;
 if(group){paint();app.querySelector((b.classList.contains('map-stop')?'.map-stop':'.choice')+'[data-group="'+group+'"][data-value="'+value+'"]').focus({preventScroll:true})}
});
sheet.addEventListener('change',e=>{if(['large','reduced'].includes(e.target.id)){settings[e.target.id]=e.target.checked;prefs();save()}});
sheet.addEventListener('cancel',e=>{e.preventDefault();handle('close')});
sheet.addEventListener('close',()=>{if(!sheet.open&&screen==='travel'){stopTimer();startTimer()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.open&&screen!=='home'){e.preventDefault();openDialog('pause')}});
prefs();paint();
