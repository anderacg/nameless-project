'use strict';
// A character's one figure (the owner, 2026-12-02: "Can you ensure that the hero, companion,lord sprites and artwork show in army has
// the same sprite in world map or battle map, please use the same game data and object"; gfx/sprites.js CharFigure; ui/battlehud.js
// portrait, hudPic, figurePic; ui/characterportraits.js lordPic; ui/unitcard.js SpriteView; gfx/marchdraw.js marchSprite,
// marchLeaderSprite). Before, the Army window's sprite was drawn in no army's colour (a companion's not even his: 'comp_brann', no
// kind, a militiaman), a companion on the march wore one of six looks by his place in the column (in battle his first), and a lord's
// picture was a figure made apart (a random helm and hair, no mount). Now your hero, a companion and a lord are one figure, the very
// one (unitSprite's, kept in FIGURES), in the Army window, on the map and in a fight on the map.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,CF=t.CharFigure;Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});t.WORLD_BATTLE.on=true;G.mode='world';G.modal=false;
 const h=t.townBy('Ashford');Kit.goTo(h.x+160,h.y+120);P.troops={hum_foot:6};P.comps={brann:{ap:5,role:''}};t.compInit('brann');t.MARCH_ARMIES.delete(P);
 for(let i=0;i<20;i++)t.updateWorld(1/30);
 const faces=t.FACES.on;
 try{
  const A=t.MARCH_ARMIES.get(P),row=k=>A&&A.units.find(u=>k==='hero'?u.type==='hero':u.character&&u.type.replace(/^comp_/,'')===k);
  // ---- your hero and a companion: the Army window's sprite, the map's marcher and a fight's soldier, one figure
  {const col=P.look().col,hero=CF.sprite(P),brann=CF.sprite('brann'),hr=row('hero'),br=row('brann');
   ok(!!hr&&!!br&&t.marchSprite(hr,P,0)===hero&&t.marchSprite(br,P,0)===brann,'on the map: your hero and Brann marching are their figures, the same objects ('+(A?A.units.length:0)+' marchers)');
   const actor=(type,hero)=>t.actorSprite({type,hero,v:0,worldTint:col,worldSide:0},0);
   ok(actor('hero',true)===hero&&actor('brann',false)===brann,'in a fight on the map: a soldier dressed as worldbattle.js dresses him (first look, your colour) is the same figure');
   ok(CF.of('brann').type==='brann'&&CF.of(P).type==='hero'&&CF.of('brann').army===P,'Brann with you: his own kind, in your army\'s colour')}
  // ---- a companion on the march in his first look, wherever he walks in the column (in battle he is: worldbattle.js place)
  {const br=row('brann');if(br){const id=br.id;br.id=id+1;const a=t.marchSprite(br,P,0);br.id=id+2;const b=t.marchSprite(br,P,0);br.id=id;
   ok(a===b&&a===CF.sprite('brann'),'Brann on the march: the same figure whatever his place in the column')}}
  // ---- the Army window: the card's sprite is the figure; with faces off its picture too
  {const r=t.partyRoster(P),card=id=>t.partyUnitCard(t.partyUnit(id,r),r),div=document.createElement('div');document.body.appendChild(div);
   const seen=[],sp=CF.sprite;window.__cf=(w,...a)=>{const s=sp.call(CF,w,...a);seen.push(s);return s};
   try{CF.sprite=(...a)=>window.__cf(...a);
    for(const [id,who] of [['hero',P],['comp_brann','brann']]){div.innerHTML=card(id);const cv=div.querySelector('canvas.uc-anim');seen.length=0;t.SpriteView.draw(cv);
     ok(cv.dataset.fig===(id==='hero'?'hero':'brann')&&seen.length===1&&seen[0]===sp.call(CF,who),'the Army window\'s '+(id==='hero'?'hero':'Brann')+': "View sprite" draws his figure, the map\'s and the battle\'s (data-fig '+cv.dataset.fig+')')}
   }finally{CF.sprite=sp;div.remove()}
   t.FACES.on=false;try{ok(t.portrait('hero',true)===t.figurePic(CF.sprite(P))&&t.portrait('brann')===t.figurePic(CF.sprite('brann'))&&t.hudPic('brann')===t.portrait('brann'),'faces off: their pictures in the Army window and the battle\'s cards are that figure')}finally{t.FACES.on=faces}}
  // ---- a lord: on the map, in a fight and in a window, one figure
  {const l=t.W.lords.find(x=>!x.dead&&x.onMap());if(l){const s=CF.sprite(l),m=t.marchLeaderSprite(l,0).base,f=t.actorSprite({type:t.lordUnit(l),hero:false,v:0,worldTint:t.FACS[t.forceRealm(l)]?.col||l.look().col,worldSide:0},0);
   ok(m===s&&CF.of(l).type===t.lordUnit(l),'a lord on the map: his figure ('+l.name+', '+CF.of(l).type+')');
   ok(f===t.dressedIn(null,()=>t.unitSprite(t.lordUnit(l),0,false,0,0,false,false,l.look().col))||t.FACS[t.forceRealm(l)]?.col!==l.look().col,'in a fight his soldier wears his realm\'s colour, as on the map');
   t.FACES.on=false;try{ok(t.lordPic(l)===t.figurePic(s),'faces off: his picture (the realms\' list, a talk) is that figure, not one made apart')}finally{t.FACES.on=faces}}
   else info('no lord on the map to check')}
  ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{t.FACES.on=faces}
});
