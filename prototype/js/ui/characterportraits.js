'use strict';
/* Painted character portraits use stable names. Characters without a matching painting can keep their sprite. */
const PAINTED_CHARACTERS={
  brann:'brann',elske:'sister-elske',tavi:'tavi-quickfoot',ander:'ander',
  'Lord Aldric':'lord-aldric','Lady Maren':'lady-maren','Ser Corwin':'ser-corwin','Thane Borka':'clanmother-borka',
  'Thane Gimra':'clanmother-gimra','Lady Ithriel':'lady-ithriel','Warchief Ulgra':'warmother-ulgra','Admiral Cass':'admiral-cass',
  apexdragon:'ashmaw',wolfmother:'wolf-mother',banditking:'bandit-king',trollchief:'troll-chieftain',necromancer:'necromancer'
};
const PAINTED_HEROES={human:['m','soldier','road-captain'],elf:['f','exile','elf-pathfinder'],dwarf:['m','guard','dwarf-vanguard'],orc:['f','hedge','orc-hedge-mage']};
const CIVILIAN_PORTRAITS={
  human:{f:{folk:'town-human-villager',innkeeper:'town-human-innkeeper',smith:'ashford-blacksmith'},
    m:{folk:'town-human-field-worker',merchant:'town-human-merchant',herder:'pasture-herder'}},
  dwarf:{f:{folk:'town-dwarf-craftswoman'},m:{folk:'town-dwarf-worker'}},
  elf:{f:{folk:'town-elf-herbalist',artisan:'town-elf-dyer'},m:{folk:'town-elf-orchard-worker'}},
  orc:{f:{folk:'town-orc-baker',innkeeper:'town-orc-innkeeper'},m:{folk:'town-orc-potter'}}
};
const CIVILIAN_TRADES={trader:'merchant',stallholder:'merchant',alewife:'innkeeper',tapster:'innkeeper',dyer:'artisan',weaver:'artisan'};
const NAMED_PORTRAITS={
  "brann": "brann.webp?v=eb6e933d",
  "elske": "elske.webp?v=eec0d775",
  "tavi": "tavi.webp?v=1d1d699e",
  "ander": "ander.webp?v=a042c19e",
  "Lord Aldric": "lord_vale0.webp?v=0f02e5a6",
  "Lady Maren": "lord_vale1.webp?v=fca4d4cb",
  "Ser Corwin": "lord_vale2.webp?v=650036c2",
  "Lady Rowena": "lord_vale3.webp?v=f81576f6",
  "Thane Borka": "lord_karn0.webp?v=d97964f7",
  "Thane Hroth": "lord_karn1.webp?v=a44d9d70",
  "Thane Dain": "lord_karn2.webp?v=f5c79e19",
  "Thane Gimra": "lord_karn3.webp?v=ad7eaa66",
  "Lady Ithriel": "lord_sylvan0.webp?v=1ada833a",
  "Lord Caelan": "lord_sylvan1.webp?v=a37d100a",
  "Warden Sylas": "lord_sylvan2.webp?v=4198d035",
  "Lord Faelar": "lord_sylvan3.webp?v=daf869b2",
  "Warchief Ulgra": "lord_horde0.webp?v=39b70ce4",
  "Gash Bonecleaver": "lord_horde1.webp?v=a9065b84",
  "Mok the Red": "lord_horde2.webp?v=1fe6f74a",
  "Grukk Ironjaw": "lord_horde3.webp?v=3d4abf7f",
  "Admiral Cass": "lord_salt0.webp?v=0751c151",
  "Captain Ivo": "lord_salt1.webp?v=db0e092d",
  "Admiral Neri": "lord_salt2.webp?v=10dca47e",
  "Captain Mirelle": "lord_salt3.webp?v=fb560a66",
  "wolf": "wolf.webp?v=62f3f6d9",
  "dragon": "dragon.webp?v=b732f432",
  "boar": "boar.webp?v=9347dcf3",
  "tiger": "tiger.webp?v=b8988491",
  "bear": "bear.webp?v=86eccd29",
  "griffin": "griffin.webp?v=d24cc600"
};
// the new kinds' paintings till their own are made (doc/TROOPS_DESIGN.md): the Lancer a Squire's, the Crossbowman an Arbalester's
const PORTRAIT_LIKE={hum_lancer:'hum_squire',hum_crossbow:'hum_xbow',gob_stab:'orc_shield',gob_spear:'orc_grunt',gob_bow:'orc_hunter',gob_boss:'orc_brute',// (the goblins the orcs' until theirs are painted)
  band_looter:'militia',band_cutthroat:'militia',band_brigand:'militia',band_highway:'spearman',band_poacher:'archer',alpha_wolf:'wolf'};// (the outlaws the old bandits', the alpha a wolf: with faces off, every kind its picture)
for(const k of Object.keys(MONSTER_BREEDS.kinds))PORTRAIT_LIKE[k]??=breedOf(k);// (a breed its kind's painting)
class NamedPortraits{
  static path(file){return file?'art/portrait/game/characters/'+file+'.webp':''}
  static painted(key){const name=lordListed(key);return this.path(Object.hasOwn(PAINTED_CHARACTERS,name)?PAINTED_CHARACTERS[name]:null)}
  static of(key){const name=lordListed(key);return this.painted(name)||(Object.hasOwn(NAMED_PORTRAITS,name)?'art/portrait/game/'+NAMED_PORTRAITS[name]:'')}
  static hero(p){if(!Object.hasOwn(PAINTED_HEROES,p.race))return '';const [gender,past,file]=PAINTED_HEROES[p.race];
    return (p.gender||'m')===gender&&p.bg===past?this.path(file):''}
  static town(role,t,race=t?.races?.[0],person){
    if(person?.child||role==='child'||!Object.hasOwn(CIVILIAN_PORTRAITS,race))return '';
    const trade=CIVILIAN_TRADES[role]||role;
    const gender=genderOf(person?.gender)||genderOf(person?.name)||genderHash((t?.name||race)+'|'+(person?.id||trade||'folk'));
    const art=CIVILIAN_PORTRAITS[race][gender];
    if(race==='human'&&gender==='f'&&trade==='merchant'&&t?.owner==='salt')return this.path('salt-league-merchant');
    return this.path(Object.hasOwn(art,trade)?art[trade]:art.folk);
  }
  // (a troop's: its kind's painted portrait, data/unitportraits.js, after a named one)
  // (a kind with no painting of its own yet: its neighbour's, PORTRAIT_LIKE)
  static unit(type){const k=Object.hasOwn(UNIT_PORTRAITS,type)?type:PORTRAIT_LIKE[type];return this.of(type)||(k&&Object.hasOwn(UNIT_PORTRAITS,k)?'art/portrait/game/'+UNIT_PORTRAITS[k]:k?this.of(k):'')}
  static lord(l){
    const art=FACES.art&&!Busts.on()&&this.of(l.name);if(art)return art;
    const key=l.name||l.id||'lord';let h=2166136261;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
    return spritePic('lord:'+key,()=>{const L=lookOf(lordUnit(l),0,false,h%6);
      return peopleSprite({...L,mount:null,helm:['bare','cap','circlet','kettle'][(h>>>4)%4],hair:['brown','black','grey','ginger','blond'][(h>>>8)%5],weapon:null,shield:null},0)})
  }
}
// (a lord's: its face (ui/faces.js), while there are; else a lord of the realms his figure, the one the map and the battle draw
// (sprites.js CharFigure); one who is no lord of them (a family's kin, an heir to come) its painting, or a figure made for it)
// (while pictures are taken of the models (gfx/busts.js): his figure's, that very one; one who is no lord of the realms, the figure made for him)
const lordPic=l=>{if(Busts.on())return W.lords&&W.lords.includes(l)?Busts.pic(()=>CharFigure.sprite(l).who,()=>lordPic(l)):NamedPortraits.lord(l);
  const art=!FACES.art&&NamedPortraits.painted(l.heir?.cid||l.name);if(art)return art;
  const f=FACES.art&&typeof Faces!=='undefined'&&Faces.ok()?Faces.lord(l):null;return f?Faces.pic(f):W.lords&&W.lords.includes(l)?CharFigure.pic(l):NamedPortraits.lord(l)};
