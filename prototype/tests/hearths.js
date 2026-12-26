'use strict';
// A forge burning (gfx/hearths.js Hearths, HEARTHS; engine/model.js FORGE, PROP.anvil; the owner, 2026-12-04: "The blacksmith building
// need more detail, especially that anvil looking and fire in the building"): a smithy's forge a hearth under its hood, its fire
// painted in it; in the world that fire burns (its pixels' heat wandering, tongues, sparks, a glow), its light at night with the
// windows'; drawing only, never Math.random; the anvil an anvil (a stump, a waist, a bright face, a horn); HEARTHS.on false: as painted.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,H=t.HEARTHS,Hs=t.Hearths,F=t.FLAMES,K=PX.modelKit,rnd0=Math.random,on0=H.on,clock0=G.clock;
 const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const sum=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return h>>>0};
 const setCtx=(0,eval)('c=>{const o=ctx;ctx=c;return o}'),lights=(0,eval)('()=>LIGHTQ');
 // ---- its model: the hearth, the anvil
 ok(K.DECAL.Forge.join('').match(/[oOfF]/g).length>=15&&/i/.test(K.DECAL.Forge[1]),'the forge: a hood over a fire of flames, heart and coals ('+K.DECAL.Forge.join('').match(/[oOfF]/g).length+' px of fire)');
 {const A=K.PROP.anvil,[st,ws,fc,hn]=A;
  ok(A.length===4&&st.wall==='log'&&ws.wall==='iron'&&ws.w<fc.w&&fc.topMat==='steel'&&hn.c&&hn.c[0]>fc.w/2&&hn.z[1]<=fc.z[1],'the anvil: on a stump, a narrow waist, a wide bright face, its horn out to one side');
  const m=PX.model({cell:16,detail:2,parts:[{k:'prop',type:'anvil',at:[0,0]}]}),M=PX.MODEL_MAT,seen=new Set(m.px.m.filter((v,i)=>m.px.fi[i]>=0));
  ok(seen.has(M.indexOf('log'))&&seen.has(M.indexOf('iron')),'drawn: its stump\'s wood and its iron')}
 const cult=['vale','karn','sylvan','ashgor'],fire=(c,seed)=>{const m=PX.buildingModel({type:'smithy',culture:c,seed,yaw:0,detail:2}),f=Hs.pix(cvs(m.cell,m.cell),m);return f?f.p.length:0};
 for(const c of cult){const n=[1,2,8].map(s=>fire(c,s));ok(n.every(v=>v>=6),c+'\'s smithy, each of its looks, a fire in it ('+n.join(', ')+' px)')}
 {const m=PX.buildingModel({type:'cottage',culture:'vale',seed:1,yaw:0,detail:2});ok(Hs.pix(cvs(m.cell,m.cell),m)===null,'a cottage none')}
 // (the Clans', the owner, 2026-12-22: "why dwarf build look like on fire?": their windows, slits and runes were painted in the
 //  flame's letters, so every building of theirs burned; now a fire only where one belongs: a forge's mouth, a brazier, a fire pit)
 {const D=K.DECAL,fl=k=>((D[k]||[]).join('').match(/[oOfF]/g)||[]).length,ks=Object.keys(D).filter(k=>/^(Win|Slit|Rune|Gate|Door)Karn/.test(k)),hot=ks.filter(fl);
  ok(ks.length>=10&&!hot.length,'the Clans\' windows, slits, runes, doors and gate no fire in them ('+ks.length+' decals)'+(hot.length?': '+hot.join(', '):''));
  ok(fl('ForgeKarn')>0&&fl('ForgeKarn')<=8,'their forge\'s mouth a small fire at its foot ('+fl('ForgeKarn')+' px)');
  const FIRE=new Set(['firepit','smithy','forge','townhouse','chapel','church','keep','village','citadel','stonehall','lairhole','yurt','chiefyurt','warcamp','watchtower']),bad=[];let n=0;// (watchtower: its beacon brazier, 2026-12-26)
  for(const type of Object.keys(PX.MODEL_SIZES.types))if(!FIRE.has(type)&&!/^camp_/.test(type))for(const seed of [1,2,3,5]){const m=PX.buildingModel({type,culture:'karn',seed,yaw:0,detail:2});n++;if(Hs.pix(cvs(m.cell,m.cell),m))bad.push(type+' '+seed)}
  ok(n>=40&&!bad.length,'their houses, halls and works none ('+n+' models)'+(bad.length?': '+bad.join(', '):''))}
 // ---- in the world (a smithy's, else the first lot with a fire, of 12 px or more)
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 let town=null,lot=null,s=null;for(const k of ['smithy',null])for(const z of t.TOWNS){if(lot)break;for(const l of z.lots||[]){if(l.st!=='built'||k&&l.k!==k)continue;const p=t.lotSprite(z,l);if((Hs.pix(p,t.lotModel(z,l))?.p.length|0)>=12){town=z;lot=l;s=p;break}}if(lot)break}
 ok(!!lot,'a lot of the world with a fire: '+(lot?town.name+'\'s '+lot.k:'none'));if(!lot)return;
 const g=cvs(s.width+40,s.height+40),c=g.getContext('2d'),draw=(now)=>{const o=setCtx(c);try{c.clearRect(0,0,g.width,g.height);Hs.draw(town,lot,s,20,20,s.width,now)}finally{setCtx(o)}return sum(g)};
 let calls=0;Math.random=()=>{calls++;return rnd0()};
 try{G.clock=t.DAY*.3;H.on=true;
  const a=draw(10),b=draw(10),k=new Set([0,.15,.3,.45,.6,.9,1.2].map(v=>draw(10+v)));
  ok(a===b&&k.size>=5,'it burns: the same at the same moment, changing as the clock runs ('+k.size+' of 7 moments differ)');
  const f=Hs.pix(s,null),[x0,y0,w,h]=f.box,q=s.width/s.width;let flick=0;
  for(const [x,y] of f.p.slice(0,12)){const at=n=>{draw(n);const d=c.getImageData(20+x*q,20+y*q,1,1).data;return d.join()};if(new Set([0,.2,.4,.6,.8,1].map(v=>at(10+v))).size>1)flick++}
  ok(flick>=6,'its pixels flicker each its own way ('+flick+' of 12)');
  {const g0=H.glow,tg=H.tongue;H.glow=0;H.tongue=0;let up=0;
   try{for(let i=0;i<40;i++){draw(10+i*.11);const d=c.getImageData(20,0,s.width,20+y0-1).data;for(let j=3;j<d.length;j+=4)if(d[j])up++}}finally{H.glow=g0;H.tongue=tg}
   ok(up>0,'sparks leap above it ('+up+' px over 40 moments)')}
  ok(!lights().includes(Hs.lots.get(lot)),'by day no light queued');
  G.clock=t.DAY*(t.NIGHT_AT+(1-t.NIGHT_AT)*.2);lights().length=0;draw(11);const L=Hs.lots.get(lot);
  ok(L&&lights().includes(L)&&L.r>0&&L.g>0,'at night its light queued with the windows\' (reach '+(L&&L.r)+' px)');
  ok(!calls,'drawn without Math.random ('+calls+' calls)');
  H.on=false;ok(draw(12)===sum(cvs(g.width,g.height)),'HEARTHS.on false: nothing drawn, the fire as painted')}
 finally{Math.random=rnd0;H.on=on0;G.clock=clock0}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
