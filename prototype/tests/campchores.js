'use strict';
// A camp's day and its chores (the owner, 2026-11-29: "make them have chore to do not just sitting only at the camp fire, give them
// some schedule"; world/encampments.js CampChore, CampFolk.part, chore; data/encampments.js CAMP_CHORES, ENCAMP.day.parts,
// ENCAMP.chores). The day's parts in turn: a meal at the fire (the cook on his feet), each at his calling with a chore between, the
// camp's hour of chores, work again, the evening round the fire, the night. A chore: its legs in turn, each a place of the camp
// and a while seen at it (chopping, hammering, kneeling), a tool in the hand, what is fetched on the back to where it goes. A
// chore whose place a camp lacks is not taken there. Water and wood: the nearest he walks straight to over dry ground. Nothing
// drawn from the world's Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,K=t.ENCAMP_KINDS,E=t.ENCAMP,X=E.chores,CC=t.CAMP_CHORES,CF=t.CampFolk,Ch=t.CampChore;
 Kit.begin('soldier',1);Kit.clear();Kit.world();
 const camps=()=>W.sites.filter(s=>s instanceof t.Encampment),of=k=>camps().filter(s=>s.kind===k).sort((a,b)=>b.pop-a.pop),kind=key=>K.findIndex(k=>k.key===key);
 const quiet=s=>{s.seen=true;W.monsters=W.monsters.filter(m=>Math.hypot(m.x-s.x,m.y-s.y)>E.folk.danger*4);t.bandits.length=0};
 const near=(s,fr,steps=6)=>{quiet(s);CF.forget(s);Kit.goTo(s.x,s.y+60);G.clock=t.DAY*fr;for(let i=0;i<steps;i++)CF.step(.05);return CF.of.get(s)};
 // ---- the tables
 {const bad=[];for(const [k,c] of Object.entries(CC)){if(!c.n||!c.legs.length)bad.push(k);for(const l of c.legs)if(!Ch.AT[l.at]||l.tool&&!t.MAP_HELD[l.tool]||l.take&&!t.LOADS[l.take]||!(l.time[1]>=l.time[0]&&l.time[0]>0)||l.act&&!['chop','work','kneel'].includes(l.act))bad.push(k+'/'+l.at)}
  for(const [r,R] of Object.entries(t.ENCAMP_ROLES))for(const c of R.chores||[])if(!CC[c])bad.push(r+':'+c);for(const c of X.any)if(!CC[c])bad.push('any:'+c);
  ok(!bad.length,'every chore ('+Object.keys(CC).length+': '+Object.values(CC).map(c=>c.n).join(', ')+') has its places, tools and loads; every role\'s chores are chores'+(bad.length?' (wrong: '+bad.join(', ')+')':''));
  const Pt=E.day.parts;ok(Pt.every((p,i)=>!i||p[0]>Pt[i-1][0])&&Pt[Pt.length-1][0]===t.NIGHT_AT&&CF.part(.01)==='meal'&&CF.part(.1)==='work'&&CF.part(.19)==='meal'&&CF.part(.25)==='chores'&&CF.part(.4)==='work'&&CF.part(.47)==='fire'&&CF.part(.7)==='night',
   'the day\'s parts in turn: '+Pt.map((p,i)=>p[1]+' till '+p[0]).join(', ')+', then night');
  const fire=Pt.reduce((a,p,i)=>a+(p[1]==='meal'||p[1]==='fire'?p[0]-(i?Pt[i-1][0]:0):0),0)/t.NIGHT_AT;
  ok(fire<.25,'they sit at the fire '+Math.round(fire*100)+'% of the daylight (it was 32%: till .06 and from .4)')}
 // ---- a meal: all seated but the cook, on his feet at the pot, and the guard walking the ring
 {const s=of(kind('merchants'))[0],C=near(s,.19),cook=C.ppl.filter(p=>p.role==='cook'),ring=C.ppl.filter(p=>p.watch==='ring'),rest=C.ppl.filter(p=>p.role!=='cook'&&p.watch!=='ring');
  ok(cook.length&&cook.every(p=>p.mode==='work'&&p.chore&&p.chore.k==='cook'&&Math.hypot(p.x-s.x,p.y-s.y)<12)&&ring.every(p=>p.mode==='ring')&&rest.length&&rest.every(p=>p.mode==='seat'),
   'at the midday meal the '+s.name.toLowerCase()+' sit at the fire ('+rest.length+'), the cook at the pot, a guard still walking the ring');
  // ---- the hour of chores: each takes one, but the guards
  const D=near(s,.25),free=D.ppl.filter(p=>p.R.work!=='ring'&&(X.hour[p.R.work]??1)===1),at=free.filter(p=>p.chore),kinds=new Set(D.ppl.filter(p=>p.chore).map(p=>p.chore.k));
  ok(free.length&&at.length===free.length&&D.ppl.filter(p=>p.R.work==='ring').every(p=>!p.chore),'in the hour of chores every one of them but the guards and traders is at a chore ('+at.length+' of '+free.length+': '+[...kinds].map(k=>CC[k].n).join(', ')+')');
  ok(D.ppl.filter(p=>p.chore).every(p=>(p.R.chores||X.any).includes(p.chore.k)),'each at a chore of his own role\'s');
  // (told on him)
  const one=D.ppl.find(p=>p.chore);ok(one.doing===CC[one.chore.k].n&&one.tip().includes(one.doing),'what he is at is told on him ("'+one.doing+'")')}
 // ---- a chore's places: none where the camp lacks one
 {const m=of(kind('merchants'))[0],C=near(m,.1),p=C.ppl[0],pil=of(kind('pilgrims'))[0],Cp=near(pil,.1);
  ok(!C.beasts.length&&Ch.plan(C,p,'feed')===null&&Ch.plan(C,p,'shrine')===null&&Ch.plan(Cp,Cp.ppl[0],'shrine')&&Ch.plan(C,p,'haul'),'no feeding of animals where there are none, no shrine but the pilgrims\'; stores carried where there are wagons')}
 // ---- a chore run through: fetching water. Off to the water, a while kneeling at it, back with a pail on his back, set down by the fire
 {const s=of(kind('refugees')).find(x=>{const C=near(x,.1);return Ch.near(C,'water')})||of(kind('refugees'))[0],C=near(s,.1),w=Ch.near(C,'water'),r0=Math.random;let draws=0;
  if(!w)info('no water by a refugees\' camp in this world: the chore\'s run not checked');else{
   const d=Math.hypot(w.x-s.x,w.y-s.y);let wet=0;for(let k=2;k<d-1;k++)if(t.WorldGround.wet(s.x+(w.x-s.x)*k/d,s.y+(w.y-s.y)*k/d))wet++;
   ok(d<=(X.reach+1.5)*t.TILE&&!t.WorldGround.wet(w.x,w.y)&&!wet&&Ch.ground(w.x,w.y),'its water: a bank '+(d/t.TILE).toFixed(1)+' tiles off, dry underfoot, walked to straight over dry ground, on no bridge');
   // (and no chore takes him over the water: the foragers' ground is on the camp's side of it)
   {const q0=C.ppl.find(q=>!q.R.unit);let n=0,bad=0;for(let i=0;i<60;i++){const f=Ch.plan(C,q0,'forage');if(!f)continue;for(const l of f.legs.slice(0,2)){n++;if(!Ch.dry(C,l))bad++}}
    ok(n>0&&!bad,'the foragers\' ground lies on the camp\'s side of the water, on no road or bridge ('+n+' places, '+bad+' not)')}
   const p=C.ppl.find(q=>!q.R.unit&&q.R.work==='idle')||C.ppl.find(q=>!q.R.unit),c=Ch.plan(C,p,'water');p.chore=c.begin(p);p.mode='work';const seen=[];let pail=0,moved=0,done=false;
   try{Math.random=()=>{draws++;return r0()};
    for(let i=0;i<4000&&!done;i++){G.clock=t.DAY*.1;CF.step(.1);if(p.chore!==c){done=true;break}const at=c.i+(c.there?'k':'w')+(p.act||'')+(p.load?'+'+p.load:'');if(seen[seen.length-1]!==at)seen.push(at);if(p.load==='herder'&&p.moving){pail++;moved+=1}}}
   finally{Math.random=r0}
   ok(done&&seen.join(' ')==='0w 0kkneel 1w+herder 1kkneel+herder'&&pail>0,'fetching water: to the bank, kneeling at it, back with the pail on his back ('+pail+' steps), kneeling to set it by the pot, done ('+seen.join(' > ')+')');
   ok(!p.load&&p.chore!==c&&!draws,'then nothing on his back, and on to what is next for him'+(p.chore?' ('+p.chore.name+')':'')+'; nothing drawn from the world\'s Math.random ('+draws+')')}}
 // ---- seen at it: a tool in the hand, a load on the back are other pictures; a blow's frames
 {const a=t.dressedIn('grass',()=>[t.personAt('folk','human',1,0),t.personSprite('folk','human',1,0),t.personAt('folk','human',1,0,'axe'),t.personAt('folk','human',1,0,null,'woodcutter'),t.personAt('folk','human',1,t.ATK_BASE.overhead,'axe'),t.personAt('folk','human',1,t.ATK_BASE.overhead+2,'axe')]);
  const px=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i++)h=(h*31+d[i])>>>0;return h},H=a.map(px);
  ok(a[0]===a[1]&&H[2]!==H[0]&&H[3]!==H[0]&&H[4]!==H[2]&&H[5]!==H[4]&&/personAt/.test(String(CF.draw)),'with nothing in hand he is drawn as ever; an axe in his hand, logs on his back, and the frames of his chopping are other pictures')}
 // ---- a day lived: an hour in every part of it, the chores taken
 {const s=of(kind('pilgrims'))[0];quiet(s);CF.forget(s);Kit.goTo(s.x,s.y+60);const took={},modes={};let n=0,chore=0,seat=0,err=null;
  try{for(let f=.005;f<t.NIGHT_AT;f+=.0025){G.clock=t.DAY*f;for(let i=0;i<8;i++)CF.step(.1);const C=CF.of.get(s);for(const p of C.ppl){n++;modes[p.mode]=(modes[p.mode]||0)+1;if(p.chore){chore++;took[p.chore.k]=(took[p.chore.k]||0)+1}if(p.mode==='seat')seat++}}}catch(e){err=e.message}
  ok(!err&&Object.keys(took).length>=5&&chore/n>.35&&seat/n<.3,'the pilgrims\' daylight, looked at '+Math.round(n/CF.of.get(s).ppl.length)+' times: at a chore '+Math.round(chore/n*100)+'% of it ('+Object.keys(took).map(k=>CC[k].n).join(', ')+'), seated at the fire '+Math.round(seat/n*100)+'%'+(err?' ERR '+err:''));
  G.clock=t.DAY*.7;for(let i=0;i<10;i++)CF.step(.1);const N=CF.of.get(s);ok(N.ppl.every(p=>!p.chore&&!p.load&&!p.tool&&!p.act)&&N.ppl.filter(p=>p.mode==='sleep').length>=N.ppl.length-2,'by night no chore is left in any hand: asleep, the watch up')}
});
