'use strict';
// Body armours and helms in shapes of their own on the 3D models, your hero's people and a dwarf's height (2026-12-30;
// gfx/rig3d.js RIG_SUIT, RIG_HELM, rigSuit, rigOwn, RIG3D.builds, RIG3D.stands): every armour and helm you can name has its shape,
// no two the same; a dwarf stands as far under a man as the table says; your hero is built as his people.
Kit.suite(({ok,info})=>{
  const t=T;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const base={...t.unitSprite('hum_sergeant',0,false,0,0,false,true,'#3a6ac0').who,weapon:null,shield:null,offShield:null,cape:null,cloth:null,sig:null,surcoat:null,beard:null},S=t.RIG_SUIT,H=t.RIG_HELM,I=t.ITEMS;
  const rig=(o,d=1,own=false)=>new t.Rig3D({...base,...o},{bare:true,detail:d,own}),faces=r=>r.points.length/9;
  // (a body's shape as one string: every corner and its colour, rounded)
  const shape=r=>{let s='';for(let i=0;i<r.points.length;i++)s+=Math.round(r.points[i]*50)+','+Math.round(r.colors[i]*40)+';';return s};
  const tall=r=>{let y=0;for(let i=1;i<r.points.length;i+=3)y=Math.max(y,r.points[i]);return y},wide=r=>{let x=0;for(let i=0;i<r.points.length;i+=3)x=Math.max(x,Math.abs(r.points[i]));return x};
  const tones=(r,parts)=>{const c=new Set();for(let i=0;i<r.points.length/3;i++)if(parts.includes(r.bones[r.joints[i*4]].userData.part))c.add([0,1,2].map(k=>Math.round(r.colors[i*3+k]*60)).join());return c.size};
  const same=L=>{const seen=new Map(),twice=[];for(const [k,s] of L){if(seen.has(s))twice.push(seen.get(s)+'='+k);else seen.set(s,k)}return twice};

  // ---- body armours: each kind a shape, each named armour its own
  const kinds={cloth:{armor:'none',outer:'cloth'},leather:{armor:'leather',outer:'leather'},mail:{armor:'mail',outer:'steel'},scale:{armor:'scale',outer:'steel'},plate:{armor:'plate',outer:'steel'},robe:{robe:true,outer:'purple'}};
  {const got=Object.entries(kinds).map(([k,o])=>[k,rig({helm:'bare',...o})]),bad=got.filter(([k,r])=>r.suit!==k).map(([k,r])=>k+':'+r.suit);
   ok(!bad.length&&Object.keys(kinds).every(k=>typeof S[k]==='function'),'each kind of armour is laid by its own shape: '+(bad.join()||Object.keys(kinds).join()));
   ok(!same(got.map(([k,r])=>[k,shape(r)])).length,'no two kinds of armour are the same shape')}
  const worn=id=>{const it=I[id],L=it.look||{};return {helm:'bare',outer:it.col,armor:L.armor||(it.base==='mail'||it.icon==='plate'?t.itemArmor(id)==='plate'?'plate':'mail':'leather'),harness:!!L.harness,armorStyle:it.portrait?.clothing||id}};
  const named=[...t.STYLE_GEAR.filter(k=>I[k].slot==='body'),...Object.keys(I).filter(k=>I[k].slot==='body'&&!I[k].portrait&&S[k])];
  {const styles=t.ARMOR_STYLES.body.map(r=>r[0]),beast=t.GEAR_SETS.beast.items.filter(k=>I[k]&&I[k].slot==='body'),none=[...styles,...beast].filter(k=>typeof S[k]!=='function');
   ok(styles.length>=17&&beast.length>=5&&!none.length,'every named body armour and every beast\'s has a shape of its own: '+(none.join()||styles.length+' styles, '+beast.length+' of beasts'));
   for(const d of [0,1]){
     const got=named.map(k=>[k,rig(worn(k),d,!d)]),wrong=got.filter(([k,r])=>r.suit!==worn(k).armorStyle).map(([k])=>k),twice=same([...got.map(([k,r])=>[k,shape(r)]),...Object.entries(kinds).map(([k,o])=>[k,shape(rig({helm:'bare',...o},d,!d))])]);
     ok(got.length>=22&&!wrong.length&&!twice.length,(d?'on a soldier':'on your hero')+' no two named armours are the same shape, none its kind\'s: '+(wrong.concat(twice).join()||got.length))
   }
   // (far off a named armour is still not its kind's plain trunk in another colour: its skirt, its shoulders)
   const far=named.map(k=>[k,shape(rig(worn(k),2))]),alike=same(far);
   info('far off '+(named.length-alike.length)+' of '+named.length+' named armours keep a shape of their own'+(alike.length?' ('+alike.join()+')':''));
   ok(alike.length<=3,'far off nearly every named armour is still told by its shape');
   const flat=named.filter(k=>tones(rig(worn(k)),['body','leg'])<4);
   ok(!flat.length,'no named armour is one flat colour: lights and darks on his trunk: '+(flat.join()||'all'))}

  // ---- helms: each kind a shape, each named helm its own
  {const keys=[...Object.keys(t.DOLL_HELM),'hood'],got=keys.map(k=>[k,shape(rig({helm:k,armor:'mail',outer:'steel',hood:'olive'}))]),twice=same(got);
   ok(keys.length>=21&&!twice.length,'no two kinds of helm are the same shape: '+(twice.join()||keys.length));
   const was=['plume','closedHorned','dragon','griffin','horned','straw','antlered'].filter(k=>typeof H[k]!=='function');
   ok(!was.length,'the helms that were another\'s shape crested or horned have their own: '+(was.join()||'plume, closedHorned, dragon, griffin, horned, straw, antlered'));
   const heads=t.ARMOR_STYLES.head.map(r=>r[0]),own=heads.filter(k=>typeof H[k]==='function'),helm=k=>({helm:I['a_'+k].look.helm,helmC:I['a_'+k].col,helmStyle:k,armor:'mail',outer:'steel'});
   for(const d of [0,1]){const twice=same(heads.map(k=>[k,shape(rig(helm(k),d,!d))]));ok(heads.length>=22&&!twice.length,(d?'on a soldier':'on your hero')+' no two named helms are the same shape: '+(twice.join()||heads.length))}
   info(own.length+' of '+heads.length+' named helms have a shape of their own; the rest are their kind\'s ('+heads.filter(k=>!own.includes(k)).join()+')');
   // (a closed helm shows no face, an open one does: the doll's part it stands for, HIDES)
   const skin=r=>{const c=new t.THREE.Color(t.pal(base.skin)[1]);let n=0;for(let i=0;i<r.colors.length;i+=3)if(Math.abs(r.colors[i]-c.r)+Math.abs(r.colors[i+1]-c.g)+Math.abs(r.colors[i+2]-c.b)<.004&&r.bones[r.joints[i/3*4]].userData.part==='head')n++;return n};
   ok(skin(rig(helm('closed-knight-helm')))===0&&skin(rig(helm('visored-bascinet')))===0&&skin(rig(helm('open-bascinet')))>0&&skin(rig(helm('nasal')))>0,'a closed helm hides his face, an open one shows it');
   const far=same(heads.map(k=>[k,shape(rig(helm(k),2))]));info('far off '+(heads.length-far.length)+' of '+heads.length+' named helms keep a shape of their own')}

  // ---- few faces: a named armour and a named helm cost a near man little, a far one nearly nothing
  {const plain=d=>faces(rig({helm:'kettle',armor:'mail',outer:'steel'},d)),rows=named.map(k=>[k,faces(rig({...worn(k),helm:'kettle'})),faces(rig({...worn(k),helm:'kettle'},2))]),most=rows.reduce((a,r)=>r[1]>a[1]?r:a),mean=rows.reduce((a,r)=>a+r[1],0)/rows.length,farMost=rows.reduce((a,r)=>r[2]>a[2]?r:a);
   info('a man in mail and a kettle hat '+plain(1)+' faces near, '+plain(2)+' far; in a named armour '+Math.round(mean)+' near ('+most[0]+' '+most[1]+' most), '+farMost[2]+' far at most ('+farMost[0]+')');
   ok(most[1]<plain(1)*1.45&&mean<plain(1)*1.25&&farMost[2]<=plain(2)+70&&most[1]*3<=t.WORLD3D.units.corners,'a named armour is cheap: near a quarter over a man in mail on average, far about the same');
   const hs=t.ARMOR_STYLES.head.map(r=>r[0]).map(k=>[k,faces(rig({helm:I['a_'+k].look.helm,helmStyle:k,armor:'mail',outer:'steel'})),faces(rig({helm:I['a_'+k].look.helm,helmStyle:k,armor:'mail',outer:'steel'},2))]),hm=hs.reduce((a,r)=>r[1]>a[1]?r:a),hf=hs.reduce((a,r)=>r[2]>a[2]?r:a);
   info('in a named helm '+Math.round(hs.reduce((a,r)=>a+r[1],0)/hs.length)+' near ('+hm[0]+' '+hm[1]+' most), '+hf[2]+' far at most ('+hf[0]+')');
   ok(hm[1]<plain(1)*1.3&&hf[2]<=plain(2)+70,'a named helm is cheap')}

  // ---- a dwarf's height: as far under a man as the table says, and broader
  {const K=t.RIG3D.stands.dwarf,bare={helm:'bare',hairStyle:'bald',armor:'leather',outer:'leather'},man=rig({...bare,race:'human'}),dwarf=rig({...bare,race:'dwarf'}),q=tall(dwarf)/tall(man);
   info('a dwarf stands '+q.toFixed(3)+' of a man ('+tall(dwarf).toFixed(2)+' of '+tall(man).toFixed(2)+'), the table '+K);
   ok(K<.9&&K>.7&&Math.abs(q-K)<.012,'a dwarf stands '+K+' of a man: visibly shorter');
   const trunk=r=>{let x=0;for(let i=0;i<r.points.length/3;i++)if(r.bones[r.joints[i*4]].userData.part==='body')x=Math.max(x,Math.abs(r.points[i*3]));return x};
   ok(trunk(dwarf)>trunk(man)*1.12,'and broader than a man: '+(trunk(dwarf)/trunk(man)).toFixed(2));
   const elf=rig({...bare,race:'elf'});ok(tall(elf)>tall(man)&&trunk(elf)<trunk(man),'an elf is taller and slighter than a man');
   // (his feet on the ground, his hands above it, his head on his shoulders: nothing left behind where a man's was)
   const low=r=>{let y=9;for(let i=1;i<r.points.length;i+=3)y=Math.min(y,r.points[i]);return y},hand=r=>r.arms[0].hand.userData.y;
   ok(Math.abs(low(dwarf))<.05&&hand(dwarf)>2&&hand(dwarf)<hand(man)&&dwarf.head.userData.y<man.head.userData.y,'a dwarf\'s feet are on the ground, his hands and his head lower than a man\'s')}

  // ---- your hero: built as his people
  {const B=t.RIG3D.builds,own=race=>rig({helm:'bare',hairStyle:'bald',armor:'none',race},0,true),man=own('human'),flat=b=>['leg','body','head','arm'].flatMap(k=>b[k]);
   ok(flat(man.build).every(v=>v===1),'a man\'s hero keeps your hero\'s own cut');
   const e=own('elf').build,stout=['dwarf','orc'].filter(race=>own(race).build!==B[race]);
   ok(['leg','body','head','arm'].every(k=>e[k].every((v,i)=>Math.abs(v-B.elf[k][i]/B.human[k][i])<1e-9))&&!stout.length,'an elf hero is your hero\'s cut drawn out as an elf\'s build is beside a man\'s; a dwarf and an orc hero are built as their soldiers: '+(stout.join()||'elf, dwarf, orc'));
   const dwarf=own('dwarf'),elf=own('elf'),orc=own('orc'),K=t.RIG3D.stands.dwarf;
   info('your hero stands '+tall(man).toFixed(2)+'; an elf '+tall(elf).toFixed(2)+', a dwarf '+tall(dwarf).toFixed(2)+', an orc '+tall(orc).toFixed(2)+'; across '+[man,elf,dwarf,orc].map(r=>wide(r).toFixed(2)).join(', '));
   ok(Math.abs(tall(dwarf)/tall(man)-K)<.03&&wide(dwarf)>wide(man)&&tall(elf)>tall(man)&&wide(elf)<wide(man)&&wide(orc)>wide(man),'a dwarf hero is short and broad, an elf tall and slight, an orc broad');
   // (a dwarf hero over a dwarf soldier as your hero over a man)
   const unit=race=>tall(rig({helm:'bare',hairStyle:'bald',armor:'none',race}));
   ok(Math.abs(tall(dwarf)/unit('dwarf')-tall(man)/unit('human'))<.04,'a dwarf hero stands over a dwarf soldier as your hero over a man');
   // (his ears and his tusks)
   const elfL=rig({helm:'bare',armor:'none',race:'elf',ears:true},0,true),plainL=rig({helm:'bare',armor:'none',race:'elf',ears:false},0,true),tusk=rig({helm:'bare',armor:'none',race:'orc',tusk:true},0,true),none=rig({helm:'bare',armor:'none',race:'orc',tusk:false},0,true);
   ok(wide(elfL)>=wide(plainL)&&shape(elfL)!==shape(plainL)&&faces(tusk)>faces(none),'an elf hero\'s long ears and an orc hero\'s tusks are on his model');
   // (his own coat in no armour; a named armour in its shape, not his coat in its colour)
   const coat=own('human'),jack=rig({helm:'bare',armor:'leather',outer:'#806047',armorStyle:'padded-jack'},0,true),gamb=rig({helm:'bare',armor:'leather',outer:'#806047',armorStyle:'gambeson'},0,true);
   ok(coat.plain&&!jack.plain&&jack.suit==='padded-jack'&&shape(jack)!==shape(gamb),'your hero\'s own coat in no armour; a named armour in its own shape');
   let L=null;try{L=t.lookOf('hero',0,true,0,undefined,undefined,{body:'a_gambeson',head:'a_sallet'})}catch(e){}
   info('a look names its armour and its helm (gfx/people.js lookOf): '+(L&&L.armorStyle==='gambeson'&&L.helmStyle==='sallet'?'yes':'not yet: armorStyle '+(L&&L.armorStyle)+', helmStyle '+(L&&L.helmStyle)))}
  // (the marks over a man's head follow his model's height in the 3D view (2026-12-30, the owner: "Fix leftovers", the squares sat
  //  high over a dwarf; ui/individualhealth.js IndividualHealth.head): a dwarf's lower than his picture's top by what his model is
  //  short of it, as the view's tilt shows a height; a man's, a rider's and the 2D view's where they were)
  {const IH=t.IndividualHealth,W3=t.World3D,M=t.UNIT_HEALTH.model,P=t.P,live=W3.live,V=W3.V,race=P.race,gear=P.gear,spr=ty=>t.unitSprite(ty,0,false,0,0,false,true,'#3a6ac0'),top=ty=>IH.top(spr(ty)),head=(u,ty)=>IH.head(u,spr(ty));
   const K=t.RIG3D.stands.dwarf,drop=rise=>rise*M.man*(1-K)-M.row;
   try{P.gear={...gear,mount:null};W3.live=()=>false;
     ok(head({type:'dw_shield'},'dw_shield')===top('dw_shield')&&head({type:'hum_foot'},'hum_foot')===top('hum_foot'),'in the 2D view a man\'s marks stand at his picture\'s top, a dwarf\'s too');
     W3.live=()=>true;const seen=[];
     for(const rise of [1,.707]){W3.V={rise};const dw=top('dw_shield')-head({type:'dw_shield'},'dw_shield'),fight=top('dw_thane')-head({s:{mounted:false},type:'dw_thane'},'dw_thane');seen.push(dw.toFixed(2));
       ok(Math.abs(dw-drop(rise))<1e-6&&Math.abs(fight-drop(rise))<1e-6&&dw>0,'in the 3D view a dwarf\'s marks stand lower by what his model is short, at a tilt showing '+rise+' of a height ('+dw.toFixed(2)+' px)');
       ok(head({type:'hum_foot'},'hum_foot')===top('hum_foot')&&head({type:'elf_blade'},'elf_blade')===top('elf_blade')&&head({type:'orc_grunt'},'orc_grunt')===top('orc_grunt'),'a man\'s, an elf\'s and an orc\'s where they were');
       ok(head({type:'dw_ram'},'dw_ram')===top('dw_ram')&&head({s:{mounted:true},type:'dw_thane'},'dw_thane')===top('dw_thane')&&head({type:'dw_ram',afoot:true},'dw_shield')<top('dw_shield'),'a dwarf who rides keeps his; one who walks his mount does not')}
     // (his model's top against the marks: within a px and a half of a man's gap, where it was a row and more further)
     W3.V={rise:1};const rigTop=ty=>tall(new t.Rig3D({...spr(ty).who},{bare:true})),gap=ty=>head({type:ty},ty)-rigTop(ty);
     info('marks over the model\'s top, upright: a man '+gap('hum_foot').toFixed(2)+' px, dwarves '+['dw_shield','dw_hammer','dw_berserk','dw_thane'].map(x=>gap(x).toFixed(2)).join(', ')+' (their marks lower by '+seen.join(' and ')+' px)');
     ok(['dw_shield','dw_hammer','dw_berserk','dw_thane'].every(x=>gap(x)>-3&&gap(x)<1.5),'the marks clear a dwarf\'s head and sit no higher over it than over a man\'s');
     // (your hero by his people and his mount)
     P.race='dwarf';const h=spr('dw_shield');ok(IH.head({type:'hero',hero:true},h)<IH.top(h),'a dwarf hero on foot: his marks lower too');
     P.race='human';ok(IH.head({type:'hero',hero:true},h)===IH.top(h),'a man hero: where they were')}
   finally{W3.live=live;W3.V=V;P.race=race;P.gear=gear}}
});
