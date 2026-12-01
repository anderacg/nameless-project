'use strict';
// Flight (the owner, 2026-11-28: "Dragon and griffin should also flying in the map or when figthing as well ( make it like a
// phase where they can fly and land for attacks)"): the winged kinds' figures on the wing; on the map one who travels climbs,
// and comes down standing; in a fight a winged beast rises, flies at its mark out of a blade's reach (an arrow's still),
// dives, lands with its blow and fights on the ground, then rises again; off, as before.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,PX=t.PX,F=t.FLIGHT;Kit.begin('soldier',1);Kit.clear();Kit.world();
 const px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data,differ=(a,b)=>{const A=px(a),Bq=px(b);if(A.length!==Bq.length)return true;for(let i=0;i<A.length;i++)if(A[i]!==Bq[i])return true;return false};
 // ---- the figures
 {const bad=[];for(const k of ['griffin','dragon']){const st=t.unitSprite(k,1,false,0,0),f=[0,1,2,3].map(i=>t.unitSprite(k,1,false,0,PX.BEAST_FLY+i));
   if(!f.every(c=>c&&c.width===st.width&&differ(c,st))||!differ(f[0],f[1]))bad.push(k)}
  ok(!bad.length&&t.unitSprite('wolf',1,false,0,PX.BEAST_FLY)===t.unitSprite('wolf',1,false,0,15),'a griffin and the dragon have their own figures on the wing, beating; a beast with no wings only runs'+(bad.length?' BAD '+bad:''))}
 // (its feet raised on the wing (the owner, 2026-11-30: "When dragon or griffin flying it should have some shadow and make their feet
  //  raise"; engine/beasts.js PX.BEAST_TUCK): standing, its feet on its picture's ground rows; on the wing, its legs folded, none there)
 {const low=c=>{const d=px(c),w=c.width,h=c.height;let n=0;for(let y=h-4;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>0)n++;return n},rows=[];let good=true;
  for(const k of ['griffin','dragon']){const st=low(t.unitSprite(k,1,false,0,0)),fl=[0,1,2,3].map(i=>low(t.unitSprite(k,1,false,0,PX.BEAST_FLY+i)));rows.push(k+' '+st+' standing, '+fl.join('/')+' on the wing');if(!(st>0&&fl.every(v=>v<st*.35)))good=false}
  // (and its folded feet on it, none apart (the owner, 2026-11-30: "Check feet they are not stick to the dragon body"): every px of its
  //  picture on the wing joined to the rest by an edge: a claw only at a corner of the leg read as apart)
  const loose=c=>{const d=px(c),w=c.width,h=c.height,id=new Int32Array(w*h).fill(-1),on=i=>d[i*4+3]>0,size=[];
   for(let s0=0;s0<w*h;s0++){if(!on(s0)||id[s0]>=0)continue;const k=size.length,q=[s0];id[s0]=k;let n=0;while(q.length){const i=q.pop();n++;const x=i%w,y=(i-x)/w;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*w+X;if(X>=0&&Y>=0&&X<w&&Y<h&&id[j]<0&&on(j)){id[j]=k;q.push(j)}}}size.push(n)}
   const big=size.indexOf(Math.max(...size,0));let n=0;for(let i=0;i<w*h;i++)if(id[i]>=0&&id[i]!==big&&i/w>=h/2)n++;return n};// (px in its lower half, where its feet are, not joined to its body)
  const apart=['griffin','dragon'].map(k=>[0,1,2,3].map(i=>loose(t.unitSprite(k,1,false,0,PX.BEAST_FLY+i))).reduce((a,b)=>a+b,0));
  ok(!apart[0]&&!apart[1],'and its feet on its body: no px of it apart on the wing (griffin '+apart[0]+', dragon '+apart[1]+')');
  ok(good&&F.map.shadow&&F.battle.shadow,'on the wing its feet raised off the ground rows (px in the bottom four: '+rows.join('; ')+'), a shadow under it on the map and in a fight')}
 // (the dragon's legs hanging under it on the wing, bent, its claws on its feet (the owner's picture, 2026-11-30; PX.BEAST_HANG): its
 //  lowest px under its body (the picture's middle, not its tail) rows below where they are with its legs drawn right up (reach 0),
 //  the four frames each)
 {const low=c=>{const d=px(c),w=c.width;for(let y=c.height-1;y>=0;y--)for(let x=Math.round(w*.3);x<w*.8;x++)if(d[(y*w+x)*4+3]>0)return y;return -1},H0=PX.BEAST_HANG,drop=[];
  try{for(let i=0;i<4;i++){const o={pose:PX.BEAST_FLY+i,team:1},a=low(PX.beast('dragon',o));PX.BEAST_HANG={...H0,reach:0};drop.push(a-low(PX.beast('dragon',o)));PX.BEAST_HANG=H0}}finally{PX.BEAST_HANG=H0}
  ok(drop.every(v=>v>=4),'the dragon on the wing hangs its legs under it, their claws on its feet: its lowest px '+drop.join('/')+' rows below its legs drawn up')}
 // ---- the map: who flies
 const [x,y]=Kit.field(t.TOWNS[0]);Kit.goTo(x,y);P.troops={hum_levy:3};for(let i=0;i<6;i++)t.updateWorld(1/30);t.drawWorld();
 const A=t.MARCH_ARMIES.get(P),hu=A.units.find(u=>u.type==='hero'),man=A.units.find(u=>u.type!=='hero');
 {P.gear.mount=null;const k0=t.MapFlight.kind(hu,P);P.gear.mount='m_horse';const k1=t.MapFlight.kind(hu,P);P.gear.mount='m_griffin';const k2=t.MapFlight.kind(hu,P),k3=t.MapFlight.kind(man,P);P.gear.mount='m_drake';const k4=t.MapFlight.kind(hu,P);
  ok(!k0&&!k1&&k2==='griffin'&&!k3&&k4==='drake','on the map your hero flies on a griffin or a drake, not on a horse, and his men walk ('+[k0,k1,k2,k3,k4].join(', ')+')')}
 // ---- the map: the climb and the landing (drawn only, on the real clock: each look a tenth of a second on)
 {P.gear.mount='m_griffin';const look=(go,n)=>{let r;for(let i=0;i<n;i++){hu.walking=go;hu.tg=null;hu._flT=performance.now()/1000-.1;r={...t.MapFlight.of(hu,P)}}return r};
  hu._air=0;const g0=look(false,1),mid=look(true,4),top=look(true,12),up=t.MapFlight.up(hu),down=look(false,3),land=look(false,10);
  info('climb '+mid.up+' then '+top.up+' px, pose '+top.pose+'; coming down '+down.up+', landed '+land.up);
  ok(!g0.air&&mid.air>0&&mid.air<1&&top.air===1&&Math.abs(top.up-F.map.h.griffin)<=F.map.bob&&top.pose>=15&&top.pose<=18&&up&&down.air<1&&down.air>0&&!land.air&&!t.MapFlight.up(hu),'setting out he climbs to his height, his mount on the wing, over everyone he passes; standing he comes down and lands');
  let err='';try{hu.walking=true;hu._air=1;t.drawWorld();hu._air=0}catch(e){err=e.message}ok(!err,'the map drawn with you on the wing'+(err?' ('+err+')':''))}
 // ---- the map: a griffin flies while it hunts, walks while it wanders; the dragon whenever it travels
 {const u={type:'griffin',id:3,walking:true},gr={mapKind:'monster'},wd={mapKind:'monster'},dr={mapKind:'monster'};t.MapFlight.wing(gr,true);t.MapFlight.wing(wd,false);
  ok(t.MapFlight.kind(u,gr)==='griffin'&&t.MapFlight.wants(u,gr)&&!t.MapFlight.wants(u,wd)&&!('wing' in gr)&&t.MapFlight.wants({type:'dragon',walking:true},dr)&&!t.MapFlight.wants({type:'dragon',walking:false},dr)&&!t.MapFlight.kind({type:'wolf'},gr),'a griffin takes wing to hunt or flee and walks about its lair; the dragon flies wherever it goes; a wolf never')}
 // ---- a fight: the phases
 P.gear.mount=null;Kit.world();P.troops={hum_spear:6,hum_bow:3};
 const fight=kind=>{t.startBattle({enemies:[kind],tournament:false});Kit.engage();const B=t.B,b=B.units.find(u=>u.type===kind);return{B,b}};
 for(const kind of ['griffin','dragon']){const {B,b}=fight(kind),K=F.battle.kinds[kind],seen=[],hp0=B.units.filter(u=>u.team===0).reduce((a,u)=>a+u.hp,0);let zmax=0,aloftHit=null,arrowHit=null,err='',landed=0,fire=null;
  ok(!!b&&t.BattleFlight.flies(b),'a '+kind+' flies in a fight');
  try{for(let i=0;i<900&&b.hp>0&&landed<2;i++){b.hp=b.max;const br=b.br;t.updateBattle(.05);const ph=t.BattleFlight.phase(b);
    if(ph==='air'&&b.br>(br??0)+1&&!fire){const S=B.parts.slice(-34);fire={pose:t.beastPose(b,true),z:b.z,high:S.every(p=>p.y<b.y-b.z*.5),down:S.filter(p=>p.vy>0).length}}if(ph&&seen[seen.length-1]!==ph){seen.push(ph);if(ph==='ground'&&seen.length>1)landed++}zmax=Math.max(zmax,b.z||0);
    if(ph==='air'&&aloftHit==null){const h=b.hp,src=B.units.find(u=>u.team===0&&!u.hero);t.applyDmg(b,20,1,'slash',src,false);aloftHit=h-b.hp;const h2=b.hp;t.applyDmg(b,20,1,'pierce',src,true);arrowHit=h2-b.hp;if(i%7===0)t.drawBattle()}}}catch(e){err=e.message+' '+(e.stack||'').split('\n')[1]}
  const hp1=B.units.filter(u=>u.team===0).reduce((a,u)=>a+Math.max(0,u.hp),0);
  info(kind+': '+seen.join(' > ')+'; highest '+zmax.toFixed(1)+' px; yours hurt '+Math.round(hp0-hp1));
  ok(!err,'the fight with a '+kind+' runs'+(err?' ('+err+')':''));
  ok(seen.join(',').includes('rise,air,dive,ground')&&landed>=2,'it rises, flies, dives and lands, then fights on the ground, and rises again ('+seen.join(' > ')+')');
  ok(zmax>=K.h*t.BattleFlight.scale()*.95&&aloftHit===0&&arrowHit>0&&!b.aloft===(t.BattleFlight.phase(b)==='ground'||b.z<=F.battle.reach*t.BattleFlight.scale()),'on the wing ('+zmax.toFixed(0)+' px up) a blade does not reach it ('+aloftHit+'), an arrow does ('+arrowHit+')');
  ok(hp1<hp0,'it lands with its blow: your men are hurt ('+Math.round(hp0-hp1)+')');
  // (the dragon breathes fire on the wing too, its head aimed down (the owner, 2026-11-30: "When dragon perform fire breath, can you
  //  also add it when flying with head aim down?"): its own pose, PX.BEAST_FLY_BREATH; the fire from its jaws up there, falling)
  if(kind==='dragon')ok(fire&&fire.pose>=PX.BEAST_FLY_BREATH&&fire.pose<PX.BEAST_FLY_BREATH+3&&fire.high&&fire.down>=30,'the dragon breathes fire on the wing, its head aimed down (pose '+(fire&&fire.pose)+', '+(fire?Math.round(fire.z)+' px up, '+fire.down+' of 34 flames falling':'never')+')');
  Kit.world()}
 // ---- off: no one flies
 {F.on=false;try{const {B,b}=fight('griffin');for(let i=0;i<200;i++)t.updateBattle(.05);ok(!t.BattleFlight.flies(b)&&!b.aloft&&!t.BattleFlight.phase(b)&&!('fl' in b)&&!t.MapFlight.kind({type:'griffin'},{mapKind:'monster'}),'FLIGHT.on false: no one flies, in a fight or on the map')}finally{F.on=true;Kit.world()}}
});
