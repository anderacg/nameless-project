'use strict';
// Signature outfits (gfx/people.js SIGNATURE; the owner, 2026-12-01: "make hero and companions have more unique look", signature
// outfits, and "the cape should look fabric-like and distinctive"): your hero and each companion keep what they wear, wear no tabard,
// show their side by a band on the arm, and add their own pieces; a cape of cloth (figures.js CapeCloth) in several tones that sways
// with the walk and streams back in a run; every other figure as it was; drawn without Math.random.
Kit.suite(({ok,info})=>{
 const t=T,S=t.SIGNATURE,rnd0=Math.random,flag0=P.flag;
 const NAMED=['brann','elske','tavi','ander'];
 // (every sprite cache emptied, so a figure is drawn afresh)
 const fresh=()=>{for(const k in t.spr)delete t.spr[k];t.FIGURES.map.clear();PX.dollClear()};
 const look=(type,hero)=>t.spriteLook(type,0,hero,0),parts=L=>t.dollParts(L),names=L=>parts(L).map(p=>p[0]);
 const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data,url=c=>c.toDataURL();
 // (the pixels where two figures of one cell differ: [x, y, '#rrggbb'] of a)
 const diff=(a,b)=>{const A=px(a),B=px(b),o=[];for(let i=0;i<A.length;i+=4)if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]||A[i+3]!==B[i+3])if(A[i+3])o.push([(i/4)%a.width,((i/4)/a.width)|0,'#'+[A[i],A[i+1],A[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('')]);return o};
 const caped=(L,pose)=>[t.peopleSprite(L,pose),t.peopleSprite({...L,cloth:null},pose)];
 try{
  Kit.begin('soldier',1);Kit.clear();P.comps=P.comps||{};for(const id of NAMED){P.comps[id]={ap:0,role:''};t.compInit(id)}
  // ---- each named one signed: no tabard, a band on the arm in the side's colour, a cape of cloth, their own pieces
  const all=[['hero',true],...NAMED.map(id=>[id,false])];
  ok(all.every(([k,h])=>{const L=look(k,h),N=names(L);return L.sig&&L.tabard===false&&L.band&&!N.includes('tabard')&&parts(L).some(p=>p[0]==='armband'&&p[1]==='team')&&L.cloth&&!N.includes('cloak')}),
   'hero and companions: no tabard, an armband in the side’s colour, a cape of cloth (not the soldiers’ cloak)');
  ok(t.SIG_PARTS&&['armband','mantle','scarf','satchel','feather','beardBraid'].every(k=>PX.DOLL.PARTS[k]===t.SIG_PARTS[k]),'their pieces are the doll’s parts (dollfigs.js SIG_PARTS)');
  {const B=look('brann'),E=look('elske'),V=look('tavi'),A=look('ander'),H=look('hero',true);
   ok(names(B).includes('mantle')&&B.cloth.fur&&B.cloth.cloth==='wolf'&&(!t.Faces.ok()||B.beardStyle==='beardBraid'&&B.hair===S.brann.face.hair),'Brann: a wolf pelt over his shoulders and down his back, his ginger beard braided');
   ok(E.helm==='hood'&&E.hood==='white'&&parts(E).some(p=>p[0]==='sash'&&p[1]===S.elske.sash)&&names(E).includes('satchel')&&E.cloth.hem===S.elske.cape.hem,'Elske: a pale hood and mantle with a coloured hem, a healer’s sash and satchel');
   ok(V.helm==='hood'&&names(V).includes('feather')&&names(V).includes('strap')&&V.cloth.len==='short'&&V.cloth.cloth==='forest','Tavi: a feathered hood, a quiver strap, a short green cloak');
   ok(names(A).includes('scarf')&&A.cloth.lining===S.ander.cape.lining&&A.cloth.len==='long'&&A.scar,'Ander: a long dark cape lined red, a red scarf, his scar');
   // (the owner, 2026-12-13: "Can you make hero default sprite more cooler?": a crimson cape, a gold hem, a strap; a charcoal coat)
   ok(H.cloth.cloth===S.hero.cape.cloth&&H.cloth.hem===S.hero.cape.hem&&H.cloth.len==='long'&&names(H).includes('strap'),'your hero: a long crimson cape with a gold hem, a strap across him ('+H.cloth.cloth+')');
   ok(H.outer===t.HERO_LOOK.bare.outer&&H.handsC===t.HERO_LOOK.bare.hands&&H.feetC===t.HERO_LOOK.bare.feet&&parts(H).some(p=>p[0]==='belt'&&p[1]===t.HERO_LOOK.bare.belt),'nothing worn, your hero in his own clothes: a charcoal coat, dark gloves and boots, a gold belt')}
  // ---- what they wear still counts: armour drawn as armour, a helm over the hood, a cloak worn its own colour
  P.comps.brann.gear.body=t.gearId('mail',2);P.comps.tavi.gear.head=t.gearId('helm',1);P.gear.cape='dragoncloak';
  {const B=look('brann'),V=look('tavi'),H=look('hero',true);
   ok(names(B).includes('mail')&&!names(B).includes('tabard')&&names(B).includes('mantle'),'a companion in mail: the mail shows, the pelt over it, still no tabard');
   ok(V.helm!=='hood'&&!names(V).includes('feather'),'a helm worn: no hood, no feather');
   ok(H.cloth.cloth===t.ITEMS.dragoncloak.col&&!H.cloth.fur,'a cloak you wear: your cape in its colour')}
  P.comps.brann.gear.body=null;P.comps.tavi.gear.head=null;P.gear.cape=null;
  // ---- the cape is cloth: several tones, a lining, a hem; it sways with the walk and streams back in a run; on a horse too
  {const L=look('hero',true),[a,b]=caped(L,0),D=diff(a,b),cols=new Set(D.map(p=>p[2]));
   ok(D.length>=12&&cols.size>=4,'standing, the cape drawn behind him: '+D.length+' px in '+cols.size+' tones');
   const R=t.pal(L.cloth.cloth),hem=t.pal(L.cloth.hem);ok(D.some(p=>p[2]===R[1])&&D.some(p=>p[2]===R[2])&&D.some(p=>hem.includes(p[2])),'its cloth, a darker fold, its hem’s trim (its edge the figure’s blended outline)');
   const walk=[2,3,4,5].map(p=>{const [w,v]=caped(L,p);return diff(w,v).map(q=>q.slice(0,2).join(',')).sort().join(' ')});
   ok(new Set(walk).size>=3,'it moves with his steps: '+new Set(walk).size+' different shapes over the walk’s four frames');
   const back=(p)=>{const [w,v]=caped(L,p);return Math.min(...diff(w,v).map(q=>q[0]))},bot=(p)=>{const [w,v]=caped(L,p);return Math.max(...diff(w,v).map(q=>q[1]))};
   ok(back(15)<back(0)&&bot(15)<bot(0),'running it streams back and lifts (back edge '+back(15)+' < '+back(0)+', hem row '+bot(15)+' < '+bot(0)+')');
   const A=look('ander'),[c,d]=caped(A,15);ok(diff(c,d).some(p=>t.pal(A.cloth.lining).includes(p[2])),'its lining shows as it lifts (Ander’s red)');
   const [s0,s1]=caped(L,7);ok(diff(s0,s1).length>=10,'in a blow too');
   P.gear.mount=Object.keys(t.ITEMS).find(k=>t.ITEMS[k].slot==='mount'&&t.ITEMS[k].fig&&t.ITEMS[k].fig[0]==='horse');const M=look('hero',true),[m0,m1]=caped(M,2);
   ok(M.mount&&diff(m0,m1).length>=8,'riding, it lies back over the horse ('+diff(m0,m1).length+' px)');P.gear.mount=null}
  // ---- everyone else unchanged; the cache key tells signed from unsigned and your flag's colour
  const TROOPS=['militia','archer','spearman','hum_knight','hum_sergeant','dw_axe','elf_blade','orc_brute','gob_chief','band_poacher','hum_mage','ranger'];
  const sheet=()=>TROOPS.flatMap(k=>[0,1].flatMap(team=>[0,3,15,7].map(p=>url(t.unitSprite(k,team,false,1,p,p===7)))));
  fresh();const on=sheet();S.on=false;fresh();const off=sheet();const heroOff=url(t.unitSprite('hero',0,true,0,0)),brannOff=url(t.unitSprite('brann',0,false,0,0));S.on=true;
  ok(on.every((u,i)=>u===off[i]),'every troop’s figure the same pixel for pixel with the outfits on or off ('+on.length+' figures)');
  ok(url(t.unitSprite('hero',0,true,0,0))!==heroOff&&url(t.unitSprite('brann',0,false,0,0))!==brannOff,'the hero’s and a companion’s figure kept apart from an unsigned one (the key’s S)');
  {P.flag={col:'#3060c0',dev:'crown'};const L2=look('hero',true);P.flag=flag0;
   ok(L2.cloth&&L2.cloth.cloth===S.hero.cape.cloth,'a new flag colour keeps the crimson cape (since 2026-12-13 it is not the flag’s colour)')}
  // ---- drawn without Math.random
  fresh();let calls=0;Math.random=()=>{calls++;return rnd0()};
  try{for(const [k,h] of all)for(const p of [0,2,3,4,5,15,7,13])t.unitSprite(k,0,h,0,p,false)}finally{Math.random=rnd0}
  ok(calls===0,'their figures drawn without Math.random ('+calls+' calls)');
  // ---- a companion's portrait in their signature's hair, beard and mark
  if(t.Faces.ok()){const r=t.Faces.companion('brann'),a=t.Faces.companion('ander');ok(r.colors.hair===S.brann.face.hair&&r.config.beard==='braided'&&a.config.marks==='scar','portraits as the figures: Brann ginger and braided, Ander scarred')}
  else info('portraits off: not checked');
 }finally{Math.random=rnd0;S.on=true;P.flag=flag0}
});
