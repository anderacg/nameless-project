'use strict';
/* ---------- your pets (the owner, 2026-12-03: "Can you make a pet system? Like having birds flying around you, you can capture them in a
   wild as well"; data/pets.js PETS, PET_RULES): the birds you have lured, each {id, sp its species, name, out: flying with you (else in its
   cage), day caught}. Those out fly round your band (gfx/pets.js PetFlock) and give their perk (fx into state.js tmOf: Pets.fx; lead:
   world/huntleads.js). Caught from the map's ambient birds (gfx/ambient.js AMBV, drawn only): Lure on the action ring near one (supply.js
   mapRingItems), or on the Nearby page (world/roadguide.js). Saved; a world begins with none ---------- */
class PetRoster{
  constructor(){this.reset()}
  reset(v){this.list=Array.isArray(v)?v.filter(p=>p&&PETS[p.sp]).map(p=>({id:p.id|0,sp:p.sp,name:String(p.name||PETS[p.sp].n),out:!!p.out,day:p.day|0})):[];this.n=Math.max(0,...this.list.map(p=>p.id));this.fxc=null;this.ver=(this.ver|0)+1}
  save(){return this.list.length?this.list.map(p=>({...p})):undefined}
  out(){return this.list.filter(p=>p.out)}
  // (what the pets out give: stat k summed, made once a change (fxc))
  fx(k){if(!this.list.length)return 0;const c=this.fxc||(this.fxc=this.out().reduce((o,p)=>{const f=PETS[p.sp].fx||{};for(const q in f)o[q]=(o[q]||0)+f[q];return o},{}));return c[k]||0}
  lead(){return this.out().reduce((h,p)=>h+(PETS[p.sp].lead||0),0)}
  changed(){this.fxc=null;this.ver++;if(typeof PetFlock!=='undefined')PetFlock.sync();if(typeof updateHUD==='function')updateHUD(true)}
  /* the wild bird by (wx, wy) you could lure now: an ambient pecking flock on the ground (its species, gfx/ambient.js) or an owl gliding,
     within near px of the point and PET_RULES.reach of your band: {e, sp, d} (d its distance from you), else null; anywhere in reach with
     no point (the Nearby page); none while Settings → Ambient life is off (its birds not drawn) */
  near(wx,wy,near=18){if(G.mode!=='world'||P.stay||P.inside||heroKept()||typeof AMBV==='undefined'||!AMBIENT.on)return null;// (Ambient life off: none drawn, none to lure)
let best=null;
    for(const e of AMBV.list){const sp=e.k==='peck'&&e.st==='peck'?e.species:e.k==='owl'?'owl':null;if(!sp||!PETS[sp]||!PETS[sp].ambient.includes(e.k))continue;
      const d=Math.hypot(e.x-P.x,e.y-P.y);if(d>PET_RULES.reach||wx!=null&&Math.hypot(e.x-wx,e.y-(wy+(e.alt||0)))>near)continue;if(!best||d<best.d)best={e,sp,d}}
    return best}
  // (why you cannot lure one of species sp now: '' if you can)
  why(sp){const S=PETS[sp];return this.list.length>=PET_RULES.most?'You keep '+PET_RULES.most+' pets at most':goodN(S.bait)<1?'You need '+GOODS[S.bait].n.toLowerCase()+' as bait':''}
  // its chance for you now
  odds(sp){const O=PETS[sp].odds;return Math.min(O.most,O.base+O.hunt*skill('hunt'))}
  /* lure the bird h (near's): a bait taken, a roll; caught, one of its flock leaves it for your band (gfx/pets.js arrive: it flies to you
     from where it pecked), named; missed, its flock flies off. True if caught */
  lure(h){if(!h||!AMBV.list.includes(h.e))return false;const S=PETS[h.sp],why=this.why(h.sp);if(why){toast(why+'.','bad','band');return false}
    goodTake(S.bait,1);const R=rngOf('pets'),e=h.e;
    if(!R.chance(this.odds(h.sp))){if(e.k==='peck')ambScatter(e,P.x,P.y);else e.life=Math.min(e.life,e.t);toast('The '+S.n.toLowerCase()+' takes fright and flies off.','bad','band');return false}
    let x=e.x,y=e.y,alt=e.alt||0;if(e.k==='peck'&&e.m.length>1){const m=e.m.pop();x+=m.dx;y+=m.dy}else AMBV.list.splice(AMBV.list.indexOf(e),1);
    const used=new Set(this.list.map(p=>p.name)),free=S.names.filter(n=>!used.has(n)),name=free.length?R.pick(free):S.names[0]+' '+(this.list.length+1);
    const p={id:++this.n,sp:h.sp,name,out:this.out().length<PET_RULES.out,day:Clock.day|0};this.list.push(p);train('hunt',2);
    if(typeof PetFlock!=='undefined')PetFlock.arrive(p,x,y,alt);this.changed();
    toast(name+' the '+S.n.toLowerCase()+' takes the '+GOODS[S.bait].n.toLowerCase()+' from your hand and stays with you.'+(p.out?'':' It waits in its cage.'),'gold','band');return true}
  toggle(id){const p=this.list.find(p=>p.id===id);if(!p)return false;if(!p.out&&this.out().length>=PET_RULES.out){toast(PET_RULES.out+' pets fly with you at most.','bad','band');return false}p.out=!p.out;this.changed();return true}
  release(id){const i=this.list.findIndex(p=>p.id===id);if(i<0)return false;const p=this.list[i];this.list.splice(i,1);if(typeof PetFlock!=='undefined')PetFlock.release(p);this.changed();toast(p.name+' flies off, free.','','band');return true}
}
const Pets=new PetRoster();
onWorld(()=>Pets.reset());
Saves.add({key:'pets',order:288,defaults:[],save:()=>Pets.save(),load:v=>Pets.reset(v)});

/* the Pets page (the frame rule: its header, your pets and the choices for each, Back and Return to world), from the quick bar's Pets
   button (ui/questtrack.js QuickBar) or the Nearby page */
// (a bird's picture on its card: its model's (gfx/birds3d.js; the owner, 2027-01-01: "Recheck all portrait and fix to 3d models"), its sprite's if
// none can be taken; no pictures taken of models: the feather)
const petArt=sp=>Busts.on()?{pic:Busts.pic(()=>Birds3D.look(sp,false),()=>spritePic('pet:'+sp,()=>{const A=ambSpr();return A[sp]?A[sp][0][0]:A.air[sp][1]}))}:{ico:'feather'};
function openPets(){if(G.mode==='petpage'){renderPets();return true}if(G.mode!=='world'&&G.mode!=='roadguide'||G.modal&&G.mode!=='roadguide')return false;
  const from=G.mode;if(from==='roadguide'){G.mode='petpage';G.petFrom='roadguide'}else{if(!openOver('petpage',''))return false;G.petFrom=null}renderPets();return true}
function renderPets(){const L=Pets.list,h=Pets.near();
  const cards=L.map(p=>{const S=PETS[p.sp];return{...petArt(p.sp),name:htmlText(p.name),role:S.n+(p.out?' · flying with you':' · in its cage'),facts:[S.perk],note:S.d,
    acts:[['pet-out',p.id,p.out?'Cage':'Fly with me',!p.out&&Pets.out().length>=PET_RULES.out?PET_RULES.out+' fly with you at most':''],['pet-free',p.id,'Let go']]}});
  PAGE_SCREEN.show({ico:'feather',title:'Pets',sub:L.length?L.length+' of '+PET_RULES.most+' · '+Pets.out().length+' of '+PET_RULES.out+' flying with you':'Birds you lure in the wild',body:
    (h?railRow('A '+PETS[h.sp].n.toLowerCase()+' nearby',Math.round(Pets.odds(h.sp)*100)+'% to lure it with '+GOODS[PETS[h.sp].bait].n.toLowerCase()+' (you have '+goodN(PETS[h.sp].bait)+')',railBtn('pet-lure',null,'Lure it',Pets.why(h.sp))):'')+
    (AMBIENT.on?'':railRow('Ambient life is off','Turn it on in Settings to see wild birds to lure.'))+
    (L.length?railCards(cards):railRow('No pets yet','Sparrows and pigeons peck in the fields and woods, ravens in the frost, owls glide by at night. Come near, hold on one and Lure it with grain (seed-eaters) or meat (ravens, owls).'))+
    '<p class="muted">Pets that fly with you give their perk. The rest wait in their cage and give nothing.</p>',back:['pet-back',null,'Back'],close:['pet-close',null,'Return to world']},'petpage')}
onAct('pet-',(a,arg)=>{if(G.mode!=='petpage')return;
  if(a==='pet-close'){G.petFrom=null;closeOver();updateHUD(true);return}
  if(a==='pet-back'){if(G.petFrom==='roadguide'){G.mode='roadguide';G.petFrom=null;renderRoadGuide()}else closeOver();updateHUD(true);return}
  if(a==='pet-out')Pets.toggle(+arg);
  else if(a==='pet-free'){const p=Pets.list.find(p=>p.id===+arg);if(!p)return;railConfirm({title:'Let '+htmlText(p.name)+' go?',sub:PETS[p.sp].n,text:'It flies off and does not come back.',back:['pet-keep',null,'Keep it'],confirm:['pet-freeok',p.id,'Let go']});return}
  else if(a==='pet-freeok')Pets.release(+arg);
  else if(a==='pet-lure')Pets.lure(Pets.near());
  renderPets()});
