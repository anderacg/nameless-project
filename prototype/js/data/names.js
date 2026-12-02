'use strict';
/* ---------- data: the names you give your hero and your band (ui/names.js; the owner, 2026-10-23) ----------
   max: the longest a name may be (trimmed); band: your band's name while you have given it none (never stored: a save without
   one shows it). A random hero name is a folk name of her race with a byname (world/folk.js FOLK_NAMES, world/sites.js
   SWORD_BYNAMES); a random band name is one of BAND_FORMS filled from BAND_WORDS (the places by your race) */
const NAMING={max:24,band:'The Free Company'};
/* your army's flag (the owner, 2026-11-24: "add army flag customization at the start and use it everywhere for player faction";
   ui/names.js): its field's colour and its device (gfx/sprites.js BANNER_DEV), chosen on the New game page and in the Names window.
   def: the Free Banner's as it always was (a game that keeps it stores none); cols and devs: the choices, each with its name (more of both, the owner,
   2026-11-26: "add more color options and more emblems") */
const ARMY_FLAG={def:{col:'#f0d060',dev:'crown'},
  cols:[['#f0d060','Gold'],['#c23b3b','Crimson'],['#3f66c4','Royal blue'],['#3e8c4a','Forest green'],['#7d4fb0','Purple'],['#2f2b2b','Black'],['#ebe4d2','White'],['#d9782d','Orange'],['#2c8c8c','Teal'],['#7a5232','Brown'],
    ['#253a6e','Navy'],['#6aa6dc','Sky blue'],['#4a3b96','Indigo'],['#6b1e30','Wine'],['#d9809e','Rose'],['#a3482a','Rust'],['#b8862b','Amber'],['#d8c08a','Sand'],
    ['#6f7a2e','Olive'],['#8fbf3e','Lime'],['#a9afb8','Silver'],['#4a5663','Slate']],
  devs:[['crown','Crown'],['star','Star'],['sword','Sword'],['tower','Tower'],['sun','Sun'],['moon','Moon'],['key','Key'],['chevron','Chevron'],
    ['shield','Shield'],['heart','Heart'],['arrow','Arrow'],['eye','Eye'],['wolf','Wolf'],['eagle','Eagle'],['lozenge','Lozenge'],['flame','Flame'],
    ['horseshoe','Horseshoe'],['ring','Ring'],['paw','Paw'],['axe','Axe'],['bars','Bars']]};
const BAND_FORMS=['the adj noun','the adj noun','place noun','place adj noun'];
const BAND_WORDS={
  adj:['Grey','Black','Red','Iron','Free','Silver','Golden','Ashen','Wandering','Broken','Lone','Wild','Crimson','Last'],
  noun:['Company','Riders','Blades','Lances','Banners','Brothers','Swords','Hounds','Wolves','Ravens','Shields','Spears','Sworn','Band'],
  place:{human:['Ashford','Redwater','Millbrook','Harrowfield','Greyhollow','Westmarch'],dwarf:['Stonehold','Deepforge','Ironpeak','Hammerdeep','Coldvein'],
    elf:['Silverwood','Moonbrook','Thornvale','Starfall','Willowmere'],orc:['Bloodsand','Skullrock','Dustwater','Redfang','Ashgor']}};


// Generated-world naming pools: edit these without changing the familiar cast or old world codes.
const WORLD_NAMING={max:36,count:48,seed:24,code:65536,
 places:{
  human:[['Alder','Amber','Barrow','Briar','Cinder','Copper','Dawn','Dun','East','Fair','Fox','Green','Grey','Hazel','Kings','Lark','Raven','Red','Rose','West','White','Winter'],['bridge','brook','bury','crest','dale','fall','field','ford','haven','hearth','hill','holm','mere','stead','vale','watch','wick','wood']],
  dwarf:[['Anvil','Black','Bronze','Crag','Deep','Ember','Flint','Frost','Gold','Granite','Hammer','Iron','Karn','Khaz','Rune','Silver','Stone','Thorn'],['bastion','crag','deep','delve','drum','forge','gate','hall','hammer','hearth','hold','peak','rak','ridge','vault','vein']],
  elf:[['Ael','Amber','Briar','Dew','Dusk','Elder','Fern','Glimmer','Ivy','Laurel','Linden','Moon','Silver','Star','Thistle','Willow','Wind'],['bough','brook','dell','fall','glade','glen','grove','haven','leaf','mere','song','spring','vale','veil','well','wood']],
  orc:[['Ash','Black','Blood','Bone','Burnt','Crag','Dust','Fang','Gor','Iron','Red','Scorch','Skull','Storm','Sun','Thunder'],['claw','crag','fang','fire','gulch','maw','reach','ridge','rock','scar','spire','tooth','tusk','watch','well']],
  league:[['Anchor','Azure','Bright','Coral','Dawn','Fair','Gull','High','Pearl','Salt','Seaward','Silver','South','Storm','Tide','White'],['bay','break','cliff','cove','harbor','haven','isle','landing','light','mouth','port','quay','reach','sail','shore']]},
 given:{human:['Aldren','Ansel','Beatrice','Branwen','Cedric','Corwin','Edric','Elinor','Emrys','Gareth','Giselle','Isolde','Leofric','Lucan','Maren','Osric','Rosalind','Rowena','Theobald','Ysabel'],
 dwarf:['Balin','Bera','Borin','Dagna','Dori','Durin','Edda','Frida','Gilda','Gorin','Haldra','Hrogar','Kelda','Kilra','Morna','Nori','Ragna','Thrain','Torra','Varrik'],
 elf:['Aelion','Alara','Caelan','Elariel','Elowen','Faelar','Ilyra','Ithriel','Laerion','Liora','Lysara','Maelor','Naeris','Nyriel','Orion','Sylara','Thalion','Vaelis','Ylanna','Zeriel'],
 orc:['Azgra','Bolka','Durgan','Gashka','Gorak','Grukka','Hagra','Korga','Mogran','Mokra','Raznak','Rukara','Shagra','Snagra','Throg','Ulgra','Urnak','Vorga','Zugra','Zurna'],
 league:['Alessa','Armand','Cassian','Celia','Dario','Elisa','Ilario','Iona','Isabetta','Ivo','Leona','Marcello','Marina','Nerissa','Orsino','Renzo','Selene','Talia','Valerio','Vittoria']},
 women:{human:['Beatrice','Branwen','Elinor','Giselle','Isolde','Maren','Rosalind','Rowena','Ysabel'],dwarf:['Bera','Dagna','Edda','Frida','Gilda','Haldra','Kelda','Morna','Ragna','Torra'],elf:['Alara','Elariel','Elowen','Ilyra','Liora','Lysara','Nyriel','Sylara','Ylanna'],orc:['Azgra','Bolka','Gashka','Grukka','Hagra','Korga','Mokra','Rukara','Shagra','Snagra','Ulgra','Vorga','Zugra','Zurna'],league:['Alessa','Celia','Elisa','Iona','Isabetta','Leona','Marina','Nerissa','Selene','Talia','Vittoria']},
 bynames:{human:['Ashward','Blackthorn','Dawnward','Fairbourne','Greycloak','Hawthorne','Ironmere','Redwyne','Rookwood','Wintermere'],
 dwarf:['Anvilborn','Bronzebeard','Coalhand','Embervein','Flintshield','Goldmantle','Ironbrow','Runekeeper','Stoneheart','Deepdelver'],
 elf:['Dawnleaf','Duskweaver','Fernsong','Glenwarden','Moonwhisper','Silverbranch','Starfall','Thornweaver','Willowlight','Windwalker'],
 orc:['Ashfist','Bloodtusk','Bonebreaker','Dustrunner','Flamefang','Ironjaw','Redscar','Skullcleaver','Stormborn','Thundermaw'],
 league:['Brightsail','Coralwind','Fairwake','Gullwatch','Pearlwake','Saltwind','Seaglass','Stormsail','Tideborn','Whitewake']}};
