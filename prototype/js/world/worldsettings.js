'use strict';
/* ---------- a world's settings (doc/WORLD_DESIGN.md §4, §15.2.1): the generator's one input (worldgen.js genWorld). Every value is
   clamped first (normSettings), and the clamped settings are what is stored (WM.settings, the save's world.map) and hashed
   (settingsKey, in WM.sum): the same settings and seed make the same world, byte for byte, in every browser. normSettings never
   reads the device (Huge on a phone is the New game screen's note, not a clamp), so one code makes one world everywhere.
   Settings later phases show (sacred, wild, sites, start) are stored, clamped and hashed now, and read by nothing yet; hamlets
   are read by the generator's hamlets stage (worldplace.js genHamlets).
   Seeded and isolated as the generator is (§8.1): no Math.random, no rnd, rint or pick, no Math.hypot, sin, cos, exp, pow, log
   or atan2 (tests/structure.js reads this file's text) ---------- */
// the keys, in their order (settingsKey's)
const SETTING_KEYS=['v','preset','w','h','seed','holdings','hamlets','sacred','wild','land','rivers','mountains','climate','seasonal','monsters','bandits','economy','sites','start'];
// the choices of each setting, its default first-named in SETTING_DEFAULT (§4.1)
const SETTING_CHOICES={
  preset:['classic','normal','large','huge','frontier','crowded','custom'],
  hamlets:['none','few','normal','many'],sacred:['rare','normal','common'],wild:['few','normal','vast'],land:['continent','coasts','sea','lakes'],
  rivers:['dry','normal','wet'],mountains:['flat','normal','rugged'],climate:['cold','temperate','warm'],seasonal:[true,false],
  monsters:['calm','normal','deadly'],bandits:['few','normal','many'],economy:['poor','normal','rich'],sites:['few','normal','many'],start:['wanderer','settler']
};
const SETTING_DEFAULT={hamlets:'normal',sacred:'normal',wild:'normal',land:'coasts',rivers:'normal',mountains:'normal',climate:'temperate',seasonal:true,
  monsters:'normal',bandits:'normal',economy:'normal',sites:'normal',start:'wanderer'};
/* the limits (§4.1, §4.5): w, h (tiles) in steps of step, w ÷ h within aspect, tiles at most (Huge, on every device: D44);
   holdings at least min, at most by the map's area (max: [tiles, holdings] points, linear between, the first below), x wild with
   Vast wild land, x sea with More sea, floored; the seed text cut to seed characters. def: the holdings a map of that area takes
   by default, 15 / 20 / 35 (the owner, 2026-10-22: "the holdings seem a bit too much", 27 / 40 / 66 then; 2026-11-27: "I feel
   it too dense please reduce it by 50%", about half of those, a whole number a realm (five realms: 3 / 4 / 7 each, so their land stays even), min and max halved; More gives 1.37 times: HOLDING_DENSITY) */
const WORLD_LIMITS={w:[320,1024],h:[224,768],step:32,aspect:[1.2,1.6],tiles:786432,seed:24,
  holdings:{min:12,max:[[143360,30],[286720,55],[786432,100]],def:[[143360,15],[286720,20],[786432,35]],wild:.75,sea:.85}};
// the holdings' density (the New game screen's Fewer, Normal, More): the area's default holdings times this, clamped
const HOLDING_DENSITY={fewer:.8,normal:1,more:1.37};
/* (the Classic preset is no longer offered to the player (the owner, 2026-11-27: "Delete classic world"; ui/worldsetup.js WS_TYPES):
   kept as the tests' and the wiki's fixed world (worldmap.js installClassic) and so a save made in it still loads) */
/* the presets (§4.2): each fills every setting; touching one afterwards makes it custom (the screen's). Classic: seed CLASSIC at
   Normal, the classic holdings as anchors (§8.15), every map setting locked to its default: only monsters, bandits and start free.
   Wild Frontier 0.7 x Large's holdings, Crowded Realms 1.5 x Normal's (D27); all but Classic's (its own 37, as designed) halved
   2026-11-27 */
const WORLD_PRESETS={
  classic:{w:448,h:320,seed:'CLASSIC',holdings:37},
  normal:{w:448,h:320,holdings:15},
  large:{w:640,h:448,holdings:20},
  huge:{w:1024,h:768,holdings:35},
  frontier:{w:640,h:448,holdings:15,hamlets:'few',sacred:'common',wild:'vast',land:'continent',rivers:'wet',mountains:'rugged',climate:'cold',monsters:'deadly',bandits:'many',economy:'rich',sites:'many'},
  crowded:{w:448,h:320,holdings:20,hamlets:'many',wild:'few',monsters:'calm',sites:'few'}
};
// (the settings Classic leaves free)
const CLASSIC_FREE=['monsters','bandits','start'];
// a preset's settings, whole (custom: Normal's), before clamping
function defaultSettings(preset){if(!WORLD_PRESETS[preset]&&preset!=='custom')preset='normal';
  return{v:1,preset,seed:'',...SETTING_DEFAULT,...(WORLD_PRESETS[preset]||WORLD_PRESETS.normal)}}
// (a value of a [tiles, value] table at n tiles: linear between its points, the first below them, the last above)
function areaTable(T,n){if(n<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(n<=T[i][0]){const [a,u]=T[i-1],[b,v]=T[i];return u+(v-u)*(n-a)/(b-a)}return T[T.length-1][1]}
// the most holdings a map of these settings takes (§4.1): by its area, fewer with Vast wild land or More sea
function maxHoldings(s){const L=WORLD_LIMITS.holdings;return Math.floor(areaTable(L.max,s.w*s.h)*(s.wild==='vast'?L.wild:1)*(s.land==='sea'?L.sea:1))}
// the holdings a density (HOLDING_DENSITY's) gives a map of these settings, within its limits; and the density its holdings are
// (null: a number of their own)
function densityHoldings(s,d){const L=WORLD_LIMITS.holdings;return clamp(Math.round(areaTable(L.def,s.w*s.h)*(HOLDING_DENSITY[d]||1)),L.min,maxHoldings(s))}
const densityOf=s=>Object.keys(HOLDING_DENSITY).find(d=>densityHoldings(s,d)===s.holdings)||null;
/* the settings clamped (§4.5): unknown keys dropped, unknown choices their default, numbers into their ranges, Classic's locks;
   normSettings(normSettings(s)) equals normSettings(s) */
function normSettings(s){
  s=s&&typeof s==='object'?s:{};const L=WORLD_LIMITS,preset=SETTING_CHOICES.preset.includes(s.preset)?s.preset:'custom',D=defaultSettings(preset),o={v:1,preset};
  const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:typeof v==='string'&&v.trim()!==''&&isFinite(+v)?+v:d,step=v=>Math.round(v/L.step)*L.step;
  for(const k in SETTING_CHOICES)if(k!=='preset')o[k]=SETTING_CHOICES[k].includes(s[k])?s[k]:D[k];
  // size: each side clamped and stepped, then the height moved into the aspect's range, then the area capped
  let w=step(clamp(num(s.w,D.w),L.w[0],L.w[1])),h=step(clamp(num(s.h,D.h),L.h[0],L.h[1]));
  const h0=Math.max(L.h[0],Math.ceil(w/L.aspect[1]/L.step)*L.step),h1=Math.min(L.h[1],Math.floor(w/L.aspect[0]/L.step)*L.step);h=clamp(h,h0,h1);
  while(w*h>L.tiles)h-=L.step;o.w=w;o.h=h;
  o.seed=String(s.seed==null?D.seed:s.seed).trim().slice(0,L.seed);
  // Classic: its size, seed and holdings, every map setting its default
  if(preset==='classic'){const C=WORLD_PRESETS.classic;Object.assign(o,{w:C.w,h:C.h,seed:C.seed});for(const k in SETTING_DEFAULT)if(!CLASSIC_FREE.includes(k))o[k]=SETTING_DEFAULT[k]}
  // holdings: the preset's at its size, else by the area (as the presets' are); Classic's 37
  const hd=Math.floor(num(s.holdings,preset!=='custom'&&o.w===D.w&&o.h===D.h?D.holdings:Math.round(areaTable(L.holdings.def,o.w*o.h))));
  o.holdings=preset==='classic'?WORLD_PRESETS.classic.holdings:clamp(hd,L.holdings.min,maxHoldings(o));
  const out={};for(const k of SETTING_KEYS)out[k]=o[k];const names=preset!=='classic'&&normWorldNames(s.names);if(names)out.names=names;return out}
// Optional naming configuration. Absent means the original names, key and ASH1 code remain byte-for-byte compatible.
function normWorldNames(n){if(!n||typeof n!=='object')return null;const out={style:n.style==='varied'?'varied':'familiar'},clean=v=>String(v??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim(),trim=v=>Array.from(v).slice(0,WORLD_NAMING.max).join('');
 const seed=typeof n.seed==='string'?n.seed.trim().slice(0,WORLD_NAMING.seed):'';if(seed)out.seed=seed;
 for(const k of ['places','lords']){const src=Array.isArray(n[k])?n[k]:typeof n[k]==='string'?n[k].split(/[\n,;]+/):[],seen=new Set(),list=[];
  for(const v of src){if(typeof v!=='string')continue;const name=trim(clean(v)),id=name.toLowerCase();if(name&&!seen.has(id)){seen.add(id);list.push(name)}if(list.length>=WORLD_NAMING.count)break}if(list.length)out[k]=list;
 }return out.style==='familiar'&&!out.seed&&!out.places&&!out.lords?null:out;
}
// the settings as one text: equal for equal clamped settings (the world's key: WM.sum, world reuse, the save)
function settingsKey(s){if(!s)return '';const n=normSettings(s),a=SETTING_KEYS.map(k=>n[k]);if(n.names)a.push(n.names);return JSON.stringify(a)}
// the classic world's settings (o: its free ones, monsters, bandits and start)
function classicSettings(o){return normSettings({...(o||{}),preset:'classic'})}
// a seed text as 32 bits: FNV-1a over its characters
function seedNum(text){let h=2166136261;text=String(text);for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;return h}
/* a world code (§4.4): the clamped settings as one short text to share, ASH1-<the preset's letter>-<every choice, the holdings and
   the size, one number in base 36>-<the seed>, for example ASH1-L-2Q8XK1C-redwater. parseWorldCode reads one back (clamped, as a
   hand-edited code may be anything): the same settings, so the same world; null if the text is no code */
const CODE_PRESET={classic:'C',normal:'N',large:'L',huge:'H',frontier:'F',crowded:'R',custom:'X'};
const CODE_KEYS=['hamlets','sacred','wild','land','rivers','mountains','climate','seasonal','monsters','bandits','economy','sites','start'];
// (the number's parts after the choices: [the key, its radix, its value as stored, and back])
const CODE_NUM=[['holdings',256,s=>s.holdings,v=>v],['w',33,s=>s.w/WORLD_LIMITS.step,v=>v*WORLD_LIMITS.step],['h',25,s=>s.h/WORLD_LIMITS.step,v=>v*WORLD_LIMITS.step]];
function worldCode(s){s=normSettings(s);let n=0;for(const k of CODE_KEYS)n=n*SETTING_CHOICES[k].length+SETTING_CHOICES[k].indexOf(s[k]);
  for(const [,r,get] of CODE_NUM)n=n*r+get(s);const base=CODE_PRESET[s.preset]+'-'+n.toString(36).toUpperCase()+'-';return s.names?'ASH2-'+base+encodeURIComponent(JSON.stringify(s.seed)).replace(/~/g,'%7E')+'~'+encodeURIComponent(JSON.stringify(s.names)):'ASH1-'+base+s.seed}
function parseWorldCode(text){text=String(text||'');if(/^\s*ASH2-/i.test(text)){const v=/^\s*ASH2-([A-Z])-([0-9A-Z]{1,12})-([^~]*)~(.+)$/i.exec(text);if(!v||text.length>WORLD_NAMING.code)return null;
 try{const base=parseWorldCode('ASH1-'+v[1]+'-'+v[2]+'-'+JSON.parse(decodeURIComponent(v[3])));return base?normSettings({...base,names:JSON.parse(decodeURIComponent(v[4]))}):null}catch(e){return null}}
 const m=/^\s*ASH1-([A-Z])-([0-9A-Z]{1,12})-(.*)$/i.exec(String(text||''));if(!m)return null;
  const preset=Object.keys(CODE_PRESET).find(p=>CODE_PRESET[p]===m[1].toUpperCase());let n=parseInt(m[2],36);if(!preset||!isFinite(n))return null;
  const s={preset,seed:m[3]};for(let k=CODE_NUM.length-1;k>=0;k--){const [key,r,,put]=CODE_NUM[k];s[key]=put(n%r);n=Math.floor(n/r)}
  for(let k=CODE_KEYS.length-1;k>=0;k--){const C=SETTING_CHOICES[CODE_KEYS[k]];s[CODE_KEYS[k]]=C[n%C.length];n=Math.floor(n/C.length)}
  return n?null:normSettings(s)}
