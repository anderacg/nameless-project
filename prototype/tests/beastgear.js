'use strict';
// The beasts' finest gear (the owner, 2026-11-30: "Make even more cool equipments like dragon scale etc"; data/monsters.js ITEMS,
// MONSTERS gear; engine/doll.js scale; gfx/dollfigs.js DOLL_HELM dragon, griffin; gfx/people.js the hero's look): a dragon's set
// (scale armour, horned helm, fang greatsword, wing cloak), a sand wyrm's scale mail, a griffin's plumed helm, a blood widow's
// silk shroud. Each a whole item of its slot, dropped by its beast, and drawn as what it is on you: scale armour as overlapping
// scales (not mail's rings), the helms horned and plumed, the greatsword a greatsword.
Kit.suite(({ok,info})=>{const t=T,P=t.P,I=t.ITEMS,M=t.MONSTERS;Kit.begin('soldier',1);
 const NEW=['dragonscale','dragonhelm','dragonfang','dragoncloak','wyrmscale','griffhelm','widowcloak'],from={};
 for(const D of [M,t.MONSTER_BREEDS.kinds])for(const k in D)for(const [it] of D[k].gear||[])if(NEW.includes(it))(from[it]=from[it]||[]).push(k);// (and its breeds': a blood widow a spider's)
 ok(NEW.every(k=>I[k]&&t.SLOTS[I[k].slot]&&t.RARITY[I[k].r]&&/^#[0-9a-f]{6}$/.test(I[k].col)&&I[k].v>0&&I[k].d&&I[k].m&&I[k].n),'seven new pieces, each a whole item of its slot ('+NEW.map(k=>I[k].n).join(', ')+')');
 ok(NEW.every(k=>from[k]),'each dropped by its beast: '+NEW.map(k=>I[k].n+' ('+(from[k]||['none']).join('/')+')').join(', '));
 ok(t.itemArmor('dragonscale')==='plate'&&t.itemArmor('wyrmscale')==='plate'&&I.dragonscale.tag==='heavy','the scale armours count as plate, heavy against arrows');
 const g0={...P.gear},sp=gear=>{Object.assign(P.gear,{weapon:null,body:null,head:null,offhand:null,cape:null,mount:null},gear);const s=t.unitSprite('hero',0,true,0,0);return s.toDataURL()};
 try{const parts=gear=>{Object.assign(P.gear,{weapon:null,body:null,head:null,offhand:null,cape:null,mount:null},gear);const L=t.spriteLook('hero',0,true,0);return t.dollParts(L).map(p=>p[0])};
  const dr=parts({body:'dragonscale',head:'dragonhelm',weapon:'dragonfang'}),gr=parts({body:'wyrmscale',head:'griffhelm'});
  ok(dr.includes('scale')&&!dr.includes('mail')&&dr.includes('horns')&&gr.includes('scale')&&gr.includes('crest'),'drawn as what it is: scale armour as scales ('+dr.join(' ')+'), the dragon helm horned, the griffin helm plumed ('+gr.join(' ')+')');
  Object.assign(P.gear,{weapon:'dragonfang'});ok(t.spriteLook('hero',0,true,0).weapon==='great','the fang greatsword held as a greatsword');
  const a=sp({body:'dragonscale',head:'dragonhelm'}),b=sp({body:t.gearId('mail',5),head:t.gearId('helm',5)}),c=sp({body:'wyrmscale',head:'griffhelm'});
  ok(a!==b&&a!==c&&b!==c,'the dragon set, mithril and the wyrm scale each a picture of its own')
  // (a shield you equip its own colour, not your side's blue (the owner, 2026-11-30: "Shield should not always blue ... based on what is
  //  equip and items"; gfx/figures.js ShieldGear): a wooden and a mithril shield two pictures, neither with your side's blue on it)
  {const blue=t.pal('blue'),has=(u,c)=>{const cv=t.unitSprite('hero',0,true,0,0),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,h=c.toLowerCase();for(let i=0;i<d.length;i+=4)if(d[i+3]&&'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('')===h)return true;return false};
   // (his signature outfit's armband is his side's colour by design (gfx/people.js SIGNATURE): left off here, so only the shield counts)
   t.SIGNATURE.on=false;const w=sp({offhand:t.gearId('shield',0)}),wb=blue.some(c=>has(0,c)),mi=sp({offhand:t.gearId('shield',5)}),mb=blue.some(c=>has(0,c));t.SIGNATURE.on=true;
   ok(w!==mi&&!wb&&!mb,'a shield you equip shows its own material: a wooden and a mithril one two pictures, no side\'s blue on either')}
  // (his legs, feet and hands as worn (the owner, 2026-11-30: "Why heroe alway wears orange bottom? Do we have legs or bottom
  //  equipments?"): nothing on them, plain dark trousers (HERO_LOOK.bare.legs since 2026-12-13), not leather; greaves over his shins, boots and gauntlets in their colours)
  {const bare=parts({}),full=parts({legs:t.gearId('greaves',5),feet:t.gearId('boots',5),arms:t.gearId('gloves',5)}),L=t.spriteLook('hero',0,true,0),M=t.ITEMS[t.gearId('greaves',5)].col;
   const hose=t.dollParts(L).filter(p=>p[0]==='hose');Object.assign(P.gear,{legs:null,feet:null,arms:null});const L0=t.spriteLook('hero',0,true,0),h0=t.dollParts(L0).find(p=>p[0]==='hose');
   ok(h0&&h0[1]===t.HERO_LOOK.bare.legs&&hose.length===2&&hose[1][1]===M&&hose[1][2]?.cover==='k'&&full.includes('gauntlets')&&t.dollParts(L).find(p=>p[0]==='boots')[1]===t.ITEMS[t.gearId('boots',5)].col&&t.dollParts(L0).find(p=>p[0]==='gauntlets')?.[1]===t.HERO_LOOK.bare.hands,
    'his legs as worn: bare, dark trousers ('+(h0&&h0[1])+') and his own dark gloves; greaves over his shins, boots and gauntlets in their own colour ('+full.join(' ')+')')}}
 finally{Object.assign(P.gear,g0)}
});
