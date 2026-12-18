'use strict';
// Model buildings (engine/model.js, the world-map building redesign): every sample in its 4 facings (PX.MODEL_YAWS), and the 45°
// turns the renderer keeps though nothing uses them (all 8 directions), fits its power-of-two cell
// (the picture as wide and tall as the cell, standing on its bottom row: ax 0, ay the cell), every pixel opaque or empty, the
// navy outline round the silhouette only (every navy pixel beside an empty one or the cell's edge; the silhouette's edge navy, but
// for what lies low and flat, fences and garden beds, unoutlined), the same spec drawing the same pixels, the turned ones different, the ground shadow inside the cell and off the picture,
// the windows and door it records inside the cell; and it is quick enough to make a few hundred at load.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
try{
 const px=c=>c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data,bad={cell:[],soft:[],rim:[],same:[],turn:[],shadow:[],marks:[],ground:[]};let n=0,ms=0,nm=0;
 for(const name of PX.MODEL_SAMPLES){const seen=new Set();for(let yaw=0;yaw<8;yaw++){const sp=PX.modelSample(name,{yaw,seed:3}),b=PX.model(sp),N=sp.cell,id=name+'/'+yaw,a=px(b.img);n++;if(yaw%2===0){ms+=b.ms;nm++}
   if(b.img.width!==N||b.img.height!==N||b.w!==N||b.ax!==0||b.ay!==N||b.clipped||b.tiles[0]!==N/16)bad.cell.push(id);
   // (b.mask: 0 empty, 1 the body, 2 low and flat (fences, beds, tufts), 3 the outline: every outline pixel navy and beside empty or flat
   // ground, no body pixel beside an empty one)
   let soft=false,rim=false;const K=(x,y)=>x<0||y<0||x>=N||y>=N?0:b.mask[y*N+x],nb=(x,y)=>[K(x-1,y),K(x+1,y),K(x,y-1),K(x,y+1)],L=(x,y)=>{const i=(y*N+x)*4;return a[i]*.3+a[i+1]*.59+a[i+2]*.11},dark=(x,y)=>{const B=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([u,v])=>K(u,v)===1);return !B.length||L(x,y)<B.reduce((m,[u,v])=>m+L(u,v),0)/B.length};
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const al=a[(y*N+x)*4+3];if(al&&al!==255)soft=true;const k=K(x,y),i=(y*N+x)*4;
     if(k===3&&(!dark(x,y)||!nb(x,y).some(q=>q===0||q===2)))rim=true;if(k===4&&!dark(x,y))rim=true;if(k===1&&nb(x,y).includes(0))rim=true}
   if(soft)bad.soft.push(id);if(rim)bad.rim.push(id);
   const h=a.join(),b2=PX.model(sp);if(px(b2.img).join()!==h)bad.same.push(id);if(seen.has(h))bad.turn.push(id);seen.add(h);
   const s=px(b.shadow),gr=px(b.ground);for(let i=0;i<N*N;i++)if(s[i*4+3]&&a[i*4+3]||gr[i*4+3]&&gr[i*4+3]!==255){bad.shadow.push(id);break}
   // (the ground never a square: never along a whole edge of the cell)
   {const G=(x,y)=>gr[(y*N+x)*4+3]>0;let sq=false;for(const e of [0,N-1]){let r=0,c=0;for(let k=0;k<N;k++){if(G(k,e))r++;if(G(e,k))c++}if(r>=N-2||c>=N-2)sq=true}if(sq||(N>16&&!gr.some((v,i)=>i%4===3&&v)))bad.ground.push(id)}
   for(const [x,y] of b.windows.concat(b.door?[[b.door.x,b.door.y]]:[]))if(x<0||y<0||x>=N||y>=N){bad.marks.push(id);break}}}
 const L=(k,m)=>ok(!bad[k].length,m+(bad[k].length?': '+bad[k].slice(0,8).join(', '):''));
 L('cell',n+' models ('+PX.MODEL_SAMPLES.length+' samples x 8 directions): each exactly its cell, standing on its bottom row, nothing cut off');
 L('soft','every pixel opaque or empty');L('rim','the outline round the silhouette only, a shade darker than the body it borders (engine/pixel.js PX.rim)');L('same','the same spec draws the same pixels');
 L('turn','each direction draws its own picture');L('shadow','the layers apart: the shadow (a mask, shaded once by the game) off the picture, the flat ground opaque, inside the cell');L('ground','a plot or cluster has its flat ground, never a square (never along a whole edge of the cell)');L('marks','the windows and the door it records lie in its cell');
 // house plots: 1-4 dwellings each, each with its footprint (inside the plot), its floor area and a door; a row plot's houses reach both
 // its sides (so plots side by side make one row)
 {const bp=[];for(const name of PX.MODEL_PLOTS)for(let yaw=0;yaw<8;yaw++){const sp=PX.modelSample(name,{yaw,seed:5}),b=PX.model(sp),D=b.dwellings||[];
   if(D.length<1||D.length>4||D.some(d=>!(d.area>0)||!d.door||d.footprint.u[0]<-16||d.footprint.u[1]>16||d.footprint.v[0]<-16||d.footprint.v[1]>16))bp.push(name+'/'+yaw);
   if(name.startsWith('row')&&yaw===0&&!(Math.min(...D.map(d=>d.footprint.u[0]))<=-15&&Math.max(...D.map(d=>d.footprint.u[1]))>=15&&b.scale.u===1))bp.push(name+' not wall to wall')}
  ok(PX.MODEL_PLOTS.length>=4&&!bp.length,PX.MODEL_PLOTS.length+' house plots ('+PX.MODEL_PLOTS.join(', ')+'): 1-4 dwellings each, each its footprint, floor area and door; the row plots wall to wall'+(bp.length?': '+bp.slice(0,8).join(', '):''))}
 ok(PX.MODEL_YAWS.join()==='0,2,4,6','four facings by default: front, left side, back, right side (yaw 0, 2, 4, 6)');
 {const r=['human','dwarf','elf','orc'].map(pp=>PX.modelSample('row_b',{seed:2,people:pp}).parts.filter(p=>p.k==='roof').map(p=>p.mat));
  ok(r.every((m,i)=>m.every(x=>x===['tile','slate','leaf','hide'][i])),'each people its own roof on the same plot: humans tile, dwarves slate, elves leaf, orcs hide')}
 // clusters: several small buildings of any kind in one cell (a 64 quarter too), each with its kind, role, footprint and door; the
 // cluster its role
 {const bc=[];for(const name of PX.MODEL_CLUSTERS)for(const yaw of PX.MODEL_YAWS){const b=PX.model(PX.modelSample(name,{yaw,seed:3})),B=b.buildings||[];
   if(!b.role||B.length<(name==='market'?4:2)||B.some(d=>!d.kind||!d.role||!(d.area>0)||!d.door))bc.push(name+'/'+yaw+' ('+B.length+')')}
  ok(!bc.length,PX.MODEL_CLUSTERS.length+' clusters ('+PX.MODEL_CLUSTERS.join(', ')+'): each its role, its buildings each a kind, a role, a footprint and a door'+(bc.length?': '+bc.slice(0,8).join(', '):''))}
 // the fine grain (the owner, 2026-12-06: "Redesign the buildings and structures to be more detailed and like the reference"): at
 // the map's fine scale (detail 2, and a holding's defences by spec.grain) a texture's pieces are tiles, blocks, flags and frames
 // of their own size, not the coarse ones doubled; the coarse scale's pictures as they were; a top a tone or two deeper by topShade
 {const GRN=PX.MODEL_GRAIN,same=(a,b)=>{const p=px(a.img),q=px(b.img);if(p.length!==q.length)return false;for(let i=0;i<p.length;i++)if(p[i]!==q[i])return false;return true},
   mk=(d,on)=>{const o0=GRN.on;GRN.on=on;try{const sp=PX.buildingModelSpec({type:'townhouse',culture:'vale',seed:3});if(d>1)sp.detail=d;return PX.model(sp)}finally{GRN.on=o0}},
   deck=(grain,ts,deep=16)=>PX.model({cell:32,yaw:0,seed:7,grain,parts:[{k:'box',name:'d',u:[4,28],v:[8,8+2*deep],z:[0,4],wall:'stone',top:true,topMat:'stone',topShade:ts}],decals:[],dwellings:[],marks:{o:[0,0,0]}}),
   lum=b=>{const p=px(b.img);let s=0,n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]){s+=p[i]+p[i+1]+p[i+2];n++}return s/n},soft=b=>{const p=px(b.img);for(let i=3;i<p.length;i+=4)if(p[i]&&p[i]<255)return true;return false};
  ok(GRN.on&&same(mk(1,true),mk(1,false))&&!same(mk(2,true),mk(2,false))&&!soft(mk(2,true)),'the fine grain: a town house at the map\'s fine scale drawn in its own tiles, blocks and frames (not the coarse picture\'s), every pixel opaque or empty; at the coarse scale as it was');
  ok(!same(deck(2,0),deck(1,0))&&same(deck(2,0),deck(2,0))&&lum(deck(2,2,3))<lum(deck(2,0,3)),'a stone deck by its grain: flagstones at the fine one; a strip too thin for them (a parapet between its merlons) two tones deeper by its topShade')}
 // a round tower's crown (the owner, 2026-12-06: "But the circle tower is still not correct right?"): one drum, its top a paved floor
 // in a ring parapet as thick as its wall's with merlons standing on it, none hung outside the drum (they were 8 loose blocks on a lid)
 {const row={z:22,para:5,thick:4,crown:[9,5,7]},parts=[];PX.DEFENCE.towers.round({T:32,row:{},wall:row,z:34,out:5,mat:'stone',walk:'stone',look:{},gap:2},null,parts,[]);
  const rf=parts[0]&&parts[0].roof||{},m=PX.model({cell:96,yaw:0,seed:7,env:'grass',grain:2,parts,decals:[],dwellings:[],marks:{o:[0,0,0]}}),d=px(m.img),N=96,ws=[];let y0=-1;
  for(let y=0;y<N;y++){let a=N,b=-1;for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]){if(x<a)a=x;b=x}if(b<0)continue;if(y0<0)y0=y;ws.push(b-a+1)}
  const top=Math.max(...ws.slice(0,10)),all=ws[Math.floor(ws.length/2)];// the drum's width halfway down; its crown at most a px proud each side
  ok(parts.length===1&&rf.form==='crown'&&rf.t===row.thick&&rf.ph===row.para&&rf.ml===row.crown[0]&&top<=all+2,'a round tower\'s crown: one drum, a ring parapet '+rf.t+' px thick and '+rf.ph+' high, merlons '+rf.ml+' long on it, its top '+top+' px across against its drum\'s '+all+' (nothing hung outside it)')}
 // (the owner, 2026-12-06: "The circle must reach the ground as foundation as well": on the map's own models (DefenceArt.raw, a
 // plan's boxes twice as deep) a round tower's foot as low as a square one's; it was half as deep, the wall showing under it)
 // (and every square one by a culture's recipe (the owner, 2026-12-06: "fix any tower that not reach the ground"): a roofed, a
 // log, a hoarded and a lookout's foot was half its depth up, its front face ending above its wall's)
 {const foot=look=>{const c={T:32,row:{roof:['pyramid',9]},wall:{z:22,para:5,thick:4,crown:[9,5,7]},z:34,out:5,mat:'stone',walk:'stone',look:{},gap:2,crown:()=>{}},
    R=DefenceArt.raw(96,'grass','stone','stone',(box,parts,decals)=>PX.DEFENCE.towers[look](c,box,parts,decals));let y1=-1;
    for(let i=0;i<R.N*R.N;i++)if(R.D[i*4+3]&&R.I.fi[i]>=0)y1=Math.max(y1,(i/R.N)|0);return y1-R.oy},sq=foot('square'),rd=foot('round');
  ok(rd>=sq-1,'a round tower stands on the ground: its foot '+rd+' px below its plan\'s corner, a square one\'s '+sq);
  const looks=['roofed','log','hoard','legs','tiers','spire'],short=looks.filter(k=>foot(k)<32-1);
  ok(!short.length,'every tower stands on the ground, its foot on its tile\'s (32 px) or out before it: '+looks.map(k=>k+' '+foot(k)).join(', ')+' px, a square one\'s '+sq+(short.length?'; short: '+short.join(', '):''))}
 ok(ms/nm<15,'quick enough to make a few hundred at load: '+(ms/nm).toFixed(2)+' ms a model (its 4 facings)');
 // made a step at a time (PX.modelSteps, the owner, 2026-12-18: "Go with step 3"): the very model PX.model makes, in many small
 // pieces (none over MODEL_STEPS' work), two made at once, their steps taken in turn, the same as each made alone
 {const Q=PX.MODEL_STEPS,all=(m,b)=>[m.img,m.ground,m.shadow].map(c=>px(c).join()).join('|')+JSON.stringify([m.windows,m.door,m.flag,m.scale,m.chimneys,m.rotors,m.buildings])===b,
   key=m=>[m.img,m.ground,m.shadow].map(c=>px(c).join()).join('|')+JSON.stringify([m.windows,m.door,m.flag,m.scale,m.chimneys,m.rotors,m.buildings]),
   specs=PX.MODEL_SAMPLES.slice(0,6).map((name,i)=>Object.assign(PX.modelSample(name,{yaw:(i%4)*2,seed:11+i}),i%2?{detail:2}:{}));PX.modelFitClear();
   const one=specs.map(s=>key(PX.model(s)));PX.modelFitClear();let steps=0,most=0;
   const gens=specs.map(s=>PX.modelSteps(s)),got=new Array(specs.length);for(let left=gens.length;left;)for(let i=0;i<gens.length;i++){if(got[i])continue;const r=gens[i].next();steps++;if(r.done){got[i]=r.value;left--}}
   const same=got.every((m,i)=>all(m,one[i]));
   {const g=PX.modelSteps(specs[1]);let r,n=0;do{r=g.next();n++}while(!r.done);most=n}
   ok(same&&steps>specs.length*20&&most>20&&Q.scan>0&&Q.shade>0,specs.length+' models made a step at a time, two or more at once, their steps in turn: the same pixels, marks and scale as each made whole ('+steps+' steps; one drawn finer in '+most+')')}
}catch(e){o.push('EXC '+e.message+'\n'+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.join('\n');document.body.appendChild(d)};
