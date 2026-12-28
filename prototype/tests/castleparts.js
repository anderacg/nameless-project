'use strict';
// A castle's parts (doc/CASTLE_PARTS_DESIGN.md; the owner, 2026-12-12, with six references: "Design and check the current all castes
// layout and components. Kindly incorporate these design in the castle designs and document them well"; "Go with recommendations").
// P1: a ward's own wall (world/mapplan.js WardWall) is drawn on the map as its curtain is (world/townwalls.js TownWall.specs).
// P2, the wall's section (§3.2): a stone wall's batter, machicolations over its gates (none round a tower since 2026-12-28, the
// owner's marked picture: "remove those weird platform around tower"; the recipe keeps them for a row that asks), turrets on its
// great tower, a ward's own wall a level over its curtain, none of them on timber; the pitch and the gallery are fought in ringfight.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,TL=t.TILE;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),warded=walled.filter(z=>(t.TownWall.of(z).plan.inners||[]).length),moated=walled.filter(z=>!!t.TownWall.of(z).plan.moat);
  info('walled '+walled.length+', with a ward\'s own wall '+warded.map(z=>z.name).join(', ')+'; moated '+moated.map(z=>z.name).join(', '));
  // ---- P1: ward walls drawn
  {const bad=[];let k=0;for(const z of warded){const [,...I]=t.TownWall.specs(z,t.TownWall.of(z)).map(([S,sc])=>t.DefenceArt.of(S,sc));if(!I.length||I.some(A=>!A.pieces.length))bad.push(z.name+' nothing drawn');else k+=I.reduce((a,A)=>a+A.pieces.length,0)}
   ok(warded.length>0&&!bad.length,'a ward\'s own wall is drawn on the map as its curtain is ('+k+' pictures at '+warded.length+')'+(bad.length?': '+bad.join('; '):''))}
  // ---- P2: the wall's section
  {const st=t.Defences.styled,D=t.DEFENCES,R=t.CASTLE_PLANS.inner.rise,bad=[];
   const ward=warded.map(z=>{const p=t.TownWall.of(z).plan,c=p.def.wallRow({k:'wall'}).z;return p.inners.map(I=>[z.name,I.def.wallRow({k:'wall'}).z-c,I.def.wallRow(I.pieces.find(q=>q.k==='tower')||{k:'wall'}).z-c])}).flat();
   ok(ward.length>0&&ward.every(([,a,b])=>a===R&&b===R),'a ward\'s own wall and its towers stand '+R+' px over its curtain ('+ward.length+' wards)'+(ward.some(([,a,b])=>a!==R||b!==R)?': '+ward.filter(([,a,b])=>a!==R||b!==R).map(q=>q.join(' ')).join('; '):''));
   const rows=[['vale','stone'],['vale','great'],['league','great'],['karn','great'],['sylvan','great'],['ashgor','great'],['vale','palisade']].map(([c,k])=>[c,k,st(c,'wall',k)]);
   info(rows.map(([c,k,r])=>c+' '+k+': batter '+JSON.stringify(r.batter||null)+', mach '+JSON.stringify(r.mach||null)+', gallery '+JSON.stringify(r.gallery||null)).join('; '));
   ok(rows.every(([c,k,r])=>(k==='palisade'||c==='sylvan'||c==='ashgor')===!r.batter)&&!!st('vale','gate','gatehouse').mach&&!st('sylvan','gate','gatehouse').mach&&!st('ashgor','gate','gatehouse').mach&&!st('vale','wall','stone').gallery&&!!st('vale','wall','great').gallery,
    'a stone wall is battered, a palisade, the elves\' and the Horde\'s not; a gatehouse machicolated but theirs; a gallery the great wall\'s alone');
   // (the recipes, their boxes recorded: a battered tower's foot out by its batter; its parapet on corbels; turrets on a great tower; a gate's front out on corbels)
   const PX=t.PX,rec=(look,row,wall,more={})=>{const B=[],box=(n,...a)=>B.push([n,...a]);box.prism=()=>{};const c={T:16,out:row.out||4,z:wall.z+(wall.over||0)+(row.up||0),row,wall,look:{},mat:row.mat,walk:'x',cut:0,low:0,crown:(b,n,x0,x1,y0,y1,h)=>b(n,x0,x1,y0,y1,h,h+3),edge:()=>{},...more};
     (look==='house'?PX.DEFENCE.gates.house:PX.DEFENCE.towers[look])(c,box,[],[]);return{B,c}};
   const wv=st('vale','wall','stone'),wg=st('vale','wall','great'),wp=st('vale','wall','palisade');
   {const {B,c}=rec('square',st('vale','tower','mid'),wv),f=B.find(q=>q[0]==='tb'),bt=wv.batter;ok(!!f&&f[1]===-c.out-bt[1]&&f[6]===bt[0],'a stone wall\'s tower: its foot '+bt[1]+' px out all round, '+bt[0]+' px high ('+(f?f.slice(1).join(','):'none')+')')}
   {const {B}=rec('square',st('vale','tower','log'),wp);ok(!B.some(q=>q[0]==='tb'),'a palisade\'s none')}
   {const bad=['vale','league','karn','sylvan','ashgor'].flatMap(c=>Object.keys(D.tower).filter(k=>st(c,'tower',k).mach).map(k=>c+' '+k));ok(!bad.length,'no tower\'s row asks for machicolations'+(bad.length?': '+bad.join(', '):''))}
   {const r=st('vale','tower','gatetower'),{B}=rec('square',r,wv);ok(!B.some(q=>q[0]==='tk'||q[0]==='tmf'),'a gate tower goes straight up to its parapet: no corbels, no floor out over them')}
   {const r={...st('vale','tower','gatetower'),mach:[3,2]},{B,c}=rec('square',r,wv),k=B.filter(q=>q[0]==='tk'),fl=B.find(q=>q[0]==='tmf');ok(k.length>4&&!!fl&&fl[1]===-c.out-r.mach[1],'a row that asks still has its parapet out '+r.mach[1]+' px on '+k.length+' corbels')}
   {const r=st('vale','tower','mid'),{B}=rec('square',r,wg);ok(!B.some(q=>q[0]==='tk'),'a plain tower\'s none, at a great wall too')}
   {const r=st('vale','tower','great'),{B}=rec('tiers',r,wg),tt=B.filter(q=>q[0]==='tt'),k=B.filter(q=>q[0]==='tk');ok(tt.length>=r.turrets[0]&&!k.length,'a great wall\'s great tower: '+r.turrets[0]+' turrets on its top ('+tt.length+' boxes), no corbels')}
   {const r=st('vale','gate','gatehouse'),gw=32,{B}=rec('house',r,wv,{gw}),k=B.filter(q=>q[0]==='gk'),f=B.find(q=>q[0]==='gf'&&q[3]===18);ok(k.length>4&&!!f&&f[4]===18+r.mach[1],'a gatehouse\'s front and back out '+r.mach[1]+' px on corbels ('+k.length+')')}}
 }catch(e){ok(false,'threw: '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}
});
