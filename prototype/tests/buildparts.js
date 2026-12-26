'use strict';
// A building's parts combine (the owner, 2026-12-26: "Can you add more variations of roof windows, doors etc to the structures for each
// theme, races, cultures? So it can be used for combinations"; engine/buildmodels.js Detail#kind, Detail#top, KIT_MORE; engine/model.js
// roof clip, gablet, step; each culture's look.detail.kinds and tops). Each people has three windows and three doors of its own and
// other shapes for its roofs; a building takes one of each from its own dice, so they multiply: its windows all one, its doors all
// one, the same building the same every time. The new pictures fit their slots, and are openings in 3D as the old ones.
Kit.suite(({ok,info})=>{
  const t=T,CULT=['vale','league','karn','ashgor','sylvan'],TYPES=['cottage','townhouse','tavern','longhouse','hidehall'],E=PX.MODEL_EXTRA;
  const spec=(culture,type,seed,more)=>PX.buildingModelSpec(Object.assign({type,culture,seed,rank:seed%3,env:'grass'},more));
  const L=Object.fromEntries(CULT.map(c=>[c,PX.MODEL_LOOK[c].detail]));
  const KINDS={},TOPS={};
  // (a culture's say, from its buildings: the kinds its doors and windows went through, its roofs' shapes)
  const shape=p=>p.step?'step':p.clip?'clip':p.gablet?'gablet':p.form;
  for(const c of CULT){const K=KINDS[c]={win:new Set(),door:new Set(),combo:new Set()},R=TOPS[c]=new Set();
    for(const type of TYPES)for(let seed=1;seed<=60;seed++){let s;try{s=spec(c,type,seed)}catch(e){continue}
      const w=[...new Set(s.decals.filter(d=>/^Win/.test(d.kind)&&E.decals[d.kind]).map(d=>d.kind))],d=[...new Set(s.decals.filter(d=>/^Door/.test(d.kind)&&E.decals[d.kind]).map(d=>d.kind))];
      for(const k of w)K.win.add(k);for(const k of d)K.door.add(k);
      const main=s.parts.filter(p=>p.k==='roof'&&(p.form==='gable'||p.form==='hip')).sort((a,b)=>b.rise-a.rise)[0];if(main)R.add(shape(main));
      K.combo.add(w.sort().join('+')+'|'+d.sort().join('+')+'|'+(main?shape(main):''))}}

  // each people: more than one window, door and roof shape of its own, and many buildings of them
  {const bad=[];for(const c of CULT){const K=KINDS[c];if(K.win.size<3||K.door.size<3||TOPS[c].size<2||K.combo.size<9)bad.push(c+': '+K.win.size+' windows, '+K.door.size+' doors, '+TOPS[c].size+' roofs, '+K.combo.size+' together')}
   ok(!bad.length,'each people has three windows and doors of its own or more, two roof shapes or more, nine buildings of them or more ('+(bad.join('; ')||CULT.map(c=>c+' '+KINDS[c].combo.size).join(', '))+')')}

  // the same building the same parts; a building's kit windows of one style, its doors of one
  {const bad=[];let n=0;
   for(const c of CULT)for(const type of TYPES)for(let seed=1;seed<=24;seed++){let a,b;try{a=spec(c,type,seed);b=spec(c,type,seed)}catch(e){continue}n++;
     const sig=s=>s.decals.map(d=>d.kind).join(',')+'/'+s.parts.filter(p=>p.k==='roof').map(shape).join(',');if(sig(a)!==sig(b))bad.push(c+' '+type+' '+seed+' changes');
     // (the style a kind stands for: its place in its family's list, look.detail.kinds)
     const fam=L[c].kinds||{},at={};for(const base in fam)fam[base].forEach((k,i)=>{at[k||base]={i,door:/^Door/.test(base)}});
     for(const door of [true,false]){const got=new Set(a.decals.filter(d=>at[d.kind]&&at[d.kind].door===door&&!/Lo$/.test(d.kind)).map(d=>at[d.kind].i));
       // (a wing or a cluster's house is a building of its own: its own dice)
       if(got.size>1&&!a.decals.some(d=>/^[a-z]+\d*[._-]?\w*\./.test(d.wall)&&d.wall.split('.')[0]!=='h'))bad.push(c+' '+type+' '+seed+(door?' doors':' windows')+' of '+got.size+' styles')}}
   ok(n>=400&&!bad.length,n+' buildings: asked for again the same parts; one style of window and one of door on each ('+bad.slice(0,4).join('; ')+')')}

  // the new pictures: each in its family's slot (a window its window's size, a door its door's), its fine picture twice it
  {const bad=[];let n=0;
   for(const c of CULT){const fam=L[c]&&L[c].kinds;if(!fam){bad.push(c+' has none');continue}
     for(const base in fam)for(const k of fam[base]){if(!k)continue;n++;const A=E.decals[base],B=E.decals[k],F=E.fine[k];
       if(!A||!B){bad.push(k+' is no picture');continue}
       const w=r=>[...r[0]].length;if(B.length!==A.length||w(B)!==w(A))bad.push(k+' '+w(B)+'x'+B.length+', its slot '+w(A)+'x'+A.length);
       if(B.some(r=>[...r].length!==w(B)))bad.push(k+' ragged');
       if(F&&(F.length!==2*B.length||F.some(r=>[...r].length!==2*w(B))))bad.push(k+' fine not twice it')}}
   ok(n>=20&&!bad.length,n+' new windows and doors, each the size of the one it stands for, its fine picture twice it ('+bad.slice(0,4).join('; ')+')')}
  // lit at night (the owner, 2026-12-26: "Check the new windows lit at night"): every window of a people's has lit glass (NIGHT_LIGHTS.glass:
  // the letters the 2D view's night lights, gfx/nightlights.js nightGlass), coarse and fine, the new ones as the ones they stand for
  {const bad=[],G=Object.keys(t.NIGHT_LIGHTS.glass),lit=rows=>rows.join('').split('').filter(ch=>G.includes(ch)).length;let n=0;
   for(const c of CULT)for(const base in L[c].kinds){if(!/^Win/.test(base))continue;for(const k of [base,...L[c].kinds[base].filter(Boolean)]){n++;
     if(!lit(E.decals[k]))bad.push(k+' dark');if(E.fine[k]&&lit(E.fine[k])<4)bad.push(k+' fine dark')}}
   ok(n>=20&&!bad.length,n+' windows, old and new: each has glass the night lights ('+bad.join('; ')+')')}
  // a culture's own letters are kept whole (the owner, 2026-12-26: "Fix the orc hide door glow bug"; engine/model.js, each pixel's letter in
  // 16 bits): the orcs' hide seam (their own letter for the shared *) is no glass, so the 2D view's night lights no hide door
  {const own=E.decals.DoorAsh.join('').split('').filter(ch=>ch.charCodeAt(0)>255),seam=own.find(ch=>(ch.charCodeAt(0)&255)==='a'.charCodeAt(0)),D=L.ashgor,k0=D.kinds,bad=[];let n=0,lit=0;
   D.kinds={WinAsh:[''],DoorAsh:[''],DoorAshLo:['']};PX.modelCacheClear();
   try{for(const type of ['townhouse','cottage','tavern'])for(let seed=1;seed<=4;seed++){const m=PX.buildingModel({type,culture:'ashgor',seed,rank:seed%3,env:'grass'}),N=m.cell,ch=m.px.ch,cv=document.createElement('canvas');cv.width=cv.height=N;
      const nl=t.nightGlass(cv,m),d=nl&&nl.pic?nl.pic.getContext('2d').getImageData(0,0,N,N).data:null;
      for(let i=0;i<N*N;i++){if(d&&d[i*4+3])lit++;if(seam&&ch[i]===seam.charCodeAt(0)){n++;if(d&&d[i*4+3])bad.push(type+'/'+seed)}}}}
   finally{D.kinds=k0;PX.modelCacheClear()}
   ok(!!seam&&n>=40&&lit>0&&!bad.length,'the orcs\' own letters kept whole: '+n+' pixels of their hide doors\' seams, none lit at night as glass; their windows lit ('+lit+' px) ('+[...new Set(bad)].slice(0,4).join(', ')+')')}

  // roofs: a half hip never over a gable with a window in it; steps over stone alone; every face a flat one of numbers
  {const bad=[];const n={clip:0,gablet:0,step:0,faces:0};
   const flat=P=>{if(P.length<4)return true;const u=[0,1,2].map(k=>P[1][k]-P[0][k]),v=[0,1,2].map(k=>P[2][k]-P[0][k]),nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=Math.hypot(...nn)||1;
     return P.every(p=>Math.abs(nn[0]*(p[0]-P[0][0])+nn[1]*(p[1]-P[0][1])+nn[2]*(p[2]-P[0][2]))/m<.02)};
   for(const c of CULT)for(const type of TYPES)for(let seed=1;seed<=40;seed++){let s;try{s=spec(c,type,seed)}catch(e){continue}
     const own=s.parts.filter(p=>p.k==='roof'&&(p.clip||p.gablet||p.step));if(!own.length)continue;const who=c+' '+type+' '+seed;
     for(const p of own){const b=s.parts.find(q=>q.name===p.on);n[shape(p)]++;
       if(p.clip&&s.decals.some(d=>d.gable&&d.wall.slice(0,d.wall.lastIndexOf('.'))===p.on))bad.push(who+' clips a gable window');
       if(p.step&&!/stone|Granite|Sand/.test(b&&b.wall||''))bad.push(who+' steps over '+(b&&b.wall))}
     if(seed>12)continue;
     const m=PX.buildingModel({type,culture:c,seed,rank:seed%3,env:'grass',yaw:0,detail:2});
     for(const f of m.px.F){n.faces++;if(f.P.some(p=>p.some(v=>!isFinite(v)))){bad.push(who+' no number');break}if(!flat(f.P)){bad.push(who+' a bent face ('+f.name+')');break}}}
   ok(n.clip>=20&&n.gablet>=8&&n.step>=8&&!bad.length,'roofs of other shapes: '+n.clip+' half hips, '+n.gablet+' gablets, '+n.step+' stepped gables; none cuts a gable window, steps over stone alone, '+n.faces+' faces flat ('+bad.slice(0,4).join('; ')+')')}

  // in 3D: the new windows and doors are openings as the old (their glass, their leaves set back)
  {const bad=[],seen=new Set();
   for(const c of CULT)for(const type of TYPES)for(let seed=1;seed<=30;seed++){let m;const fam=L[c]&&L[c].kinds||{},mine=new Set(Object.values(fam).flat().filter(Boolean));
     try{if(!spec(c,type,seed).decals.some(d=>mine.has(d.kind)&&!seen.has(d.kind)))continue;m=PX.buildingModel({type,culture:c,seed,rank:seed%3,env:'grass',yaw:0,detail:2})}catch(e){continue}
     for(const f of m.px.F)for(const d of f.dec||[])if(mine.has(d.kind)&&!seen.has(d.kind)){seen.add(d.kind);const H=t.Build3D.hole(d);if(!H)bad.push(d.kind+' no opening');else if(H.door!==/^Door/.test(d.kind))bad.push(d.kind+' the wrong kind')}}
   ok(seen.size>=18&&!bad.length,seen.size+' of the new windows and doors found on buildings, each an opening in 3D ('+bad.slice(0,5).join('; ')+')')}
});
