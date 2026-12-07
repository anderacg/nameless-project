'use strict';
// Night lights (gfx/nightlights.js; the owner, 2026-11-30: "Make night lighting across the world"): at night a holding's buildings
// light their windows (their models' glass, one picture a building, kept), a warm pool before each lit one, a lantern by the door of
// a town's houses, braziers at its gate; all queued as lights (LIGHTQ, fire.js fireLights) within the cap, none by day, coming on
// window by window at dusk; nothing off the screen; never Math.random; NIGHT_LIGHTS.on false: none. The night's frame timed both ways.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,N=t.NIGHT_LIGHTS,F=t.FLAMES,on0=N.on,most0=N.most,cap0=F.lights,clock0=G.clock,now0=performance.now,rnd0=Math.random;
 const lights=(0,eval)('()=>LIGHTQ'),mine=()=>lights().filter(L=>L.nl),kind=k=>mine().filter(L=>L.nl===k);
 const at=ms=>{performance.now=()=>ms};
 // (the clock at darkness d, as night falls: core/clock.js darkness)
 const dark=d=>{G.clock=t.DAY*(t.NIGHT_AT+(1-t.NIGHT_AT)*.2*d)};
 const px=()=>{const c=t.ctx.canvas,d=t.ctx.getImageData(0,0,c.width,c.height).data;let h=2166136261;for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return h>>>0};
 // (a frame drawn the same way each time: the clock still, Math.random seeded)
 const frame=()=>{Math.random=t.seeded(7);try{t.drawWorld()}finally{Math.random=rnd0}};
 try{
  at(1e7);Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;F.on=true;N.on=true;
  const town=t.TOWNS.filter(z=>z.lots&&N.brazier.tiers.includes(t.LOT_TIER[z.kind])&&N.lantern.tiers.includes(t.LOT_TIER[z.kind])).sort((a,b)=>b.lots.length-a.lots.length)[0];
  Kit.goHome(town);for(let i=0;i<4;i++)frame();
  // ---- a building's glass: its model's, one picture, kept
  {const l=town.lots.find(l=>l.k==='house'&&l.st==='built'),s=t.lotSprite(town,l),g=t.nightGlass(s,t.lotModel(town,l));
   ok(g&&g.w.length>0&&g.pic.width===s.width&&t.nightGlass(s,null)===g,'a house\'s glass: '+(g?g.w.length:0)+' windows on one picture its size, kept on its picture');
   const d=g.pic.getContext('2d').getImageData(0,0,g.pic.width,g.pic.height).data,ch=t.lotModel(town,l).px.ch;let bad=0,n=0;
   for(let i=0;i<ch.length;i++){const lit=d[i*4+3]>0;if(lit)n++;if(lit!==(String.fromCharCode(ch[i]) in N.glass))bad++}
   ok(n>0&&!bad,'lit just where its model has glass ('+n+' px)')}
  // ---- by day: none
  G.clock=t.DAY*.3;frame();ok(t.Clock.darkness()===0&&!mine().length,'by day no lights of the holdings');
  // ---- at night: windows, lanterns, braziers, each a light within the cap
  dark(1);frame();const b=kind('b'),la=kind('lan'),br=kind('br');
  ok(b.length>0&&b.every(L=>L.w&&L.r>0&&L.g>0&&L.s>0),'at night '+b.length+' buildings in view light their windows, each its pool on the ground');
  ok(la.length>0&&br.length===2,'a town\'s houses their lanterns ('+la.length+'), its gate its two braziers ('+br.length+')');
  ok(mine().length<=N.most&&lights().length<=F.lights,'within the cap: '+mine().length+' of '+N.most+' a frame, '+lights().length+' lights in all ('+F.lights+')');
  ok(mine().every(L=>L.x>-60&&L.x<t.VW+60&&L.y>-60&&L.y<t.VH+90),'every one on the screen');
  const lit=dark1=>{dark(dark1);frame();return kind('b').reduce((a,L)=>a+L.s,0)};
  const fade=[0,.3,.5,.8,1].map(lit);
  // (which of them come on late is a hash of their lots' ids: some on and not all at a step between is the check. With the lots on
  //  the grid (2026-12-07) the six in view are all on by half dark, where it asked that some were still off then)
  ok(fade[0]===0&&fade.every((v,i)=>!i||v>=fade[i-1])&&fade.some(v=>v>0&&v<fade[4]),'at dusk they come on one by one ('+fade.map(v=>v.toFixed(1)).join(', ')+')');
  // ---- the cap: no more than most, and room left for the fires
  {N.most=3;dark(1);frame();const n=mine().length;N.most=most0;F.lights=N.keep+2;frame();const m=mine().length;F.lights=cap0;
   ok(n===3&&m<=2,'the cap holds: '+n+' at most 3; '+m+' with the queue\'s room for fires kept')}
  // ---- off the screen: none
  {const x=P.x,y=P.y,far=(u,v)=>Math.min(...t.TOWNS.map(z=>Math.hypot(z.x-u,z.y-v)));let spot=null,bd=0;
   for(let ty=20;ty<t.MH-20;ty+=6)for(let tx=20;tx<t.MW-20;tx+=6){const u=(tx+.5)*t.TILE,v=(ty+.5)*t.TILE,d=far(u,v);if(d>bd){bd=d;spot=[u,v]}}
   Kit.goTo(spot[0],spot[1]);frame();const n=mine().length;Kit.goTo(town.x+t.VW*.9,town.y);frame();const m=mine().filter(L=>L.x<-60||L.x>t.VW+60).length;
   ok(bd>t.VW&&n===0&&m===0,'away from every holding ('+Math.round(bd)+' px from the nearest) none; a holding at the screen\'s edge, none of its lights far off it ('+n+', '+m+')');Kit.goTo(x,y);frame()}
  // ---- never Math.random, and the flicker by the clock and id alone
  {let r=0;const L0=window.nightLot,W0=window.nightWindows;window.nightLot=function(...a){const m=Math.random;Math.random=()=>{r++;return rnd0()};try{return L0.apply(this,a)}finally{Math.random=m}};
   window.nightWindows=function(...a){const m=Math.random;Math.random=()=>{r++;return rnd0()};try{return W0.apply(this,a)}finally{Math.random=m}};
   try{dark(1);for(let i=0;i<3;i++){at(1e7+i*333);t.drawWorld()}}finally{window.nightLot=L0;window.nightWindows=W0;at(1e7)}
   ok(r===0,'drawing them draws no Math.random');
   const f=[];for(let i=0;i<3000;i++)f.push(t.nlFlick(i/30,77));const st=f.filter(v=>v===1).length/f.length;
   ok(f.every((v,i)=>v===t.nlFlick(i/30,77))&&st>.6&&Math.min(...f)<1,'a window steady '+Math.round(st*100)+'% of the time, now and then a flicker (to '+Math.min(...f).toFixed(2)+')')}
  // ---- on false: none; the frame as without them
  {dark(1);N.on=false;frame();const n=mine().length,off=px();N.on=true;frame();const on=px();
   ok(!n&&off!==on,'NIGHT_LIGHTS off: no lights of theirs, the night drawn otherwise');
   G.clock=t.DAY*.3;N.on=false;frame();const d0=px();N.on=true;frame();ok(d0===px(),'by day the frame the same either way')}
  // ---- the light map (the owner, 2026-12-03: "In the night time it should be dark and the light from light source should be actually a
  // thing"): the dark its own light where no light reaches, a light's own near its heart; the night darker than the tint's; by day none
  {const M=t.NIGHT_SKY.map,on1=M.on,lum=()=>{const c=t.ctx.canvas,d=t.ctx.getImageData(0,0,c.width,c.height).data;let a=0;for(let i=0;i<d.length;i+=4)a+=d[i]+d[i+1]+d[i+2];return a/(d.length/4)/3};
   try{dark(1);M.on=true;frame();const c=t.NightMap.c,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=M.cell,rgb=(x,y)=>{const i=4*(Math.floor(y/k)*c.width+Math.floor(x/k));return [d[i],d[i+1],d[i+2]]};
    let lo=1e9;for(let i=0;i<d.length;i+=4)lo=Math.min(lo,d[i]+d[i+1]+d[i+2]);const br=kind('br')[0],at1=rgb(br.x,br.y+br.g),A=M.amb;
    ok(lo===A[0]+A[1]+A[2]&&at1[0]>200&&at1[0]>=at1[2]&&at1[2]>A[2],'a light map: the dark\'s own '+A+' where no light reaches, a brazier\'s pool '+at1+' (warm, at full its true colours)');
    const on=lum();M.on=false;frame();const off=lum();ok(on<off,'the night darker than the tint\'s ('+on.toFixed(1)+' against '+off.toFixed(1)+' a px)');
    G.clock=t.DAY*.3;M.on=false;frame();const d0=px();M.on=true;frame();ok(d0===px(),'by day the frame the same either way')}finally{M.on=on1}}
  // ---- the night's frame, timed: with them and without, frame by frame in turn
  // (here, and at a phone's 844 x 390 @3 as tests/visual/fireperf.js draws it)
  const view=(0,eval)('v=>{const o=[VW,VH,VS];if(v)[VW,VH,VS]=v;return o}'),med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  for(const v of [null,[844,390,3]]){const was=view(v);try{dark(1);const ms={false:[],true:[]},fl=()=>t.ctx.getImageData(0,0,1,1);
   for(let i=0;i<10+2*40;i++){const on=!!(i&1);N.on=on;at(1e7+i*16);const a=now0.call(performance);t.drawWorld();fl();if(i>=10)ms[on].push(now0.call(performance)-a)}
   N.on=true;t.drawWorld();info('night frame at '+t.VW+'x'+t.VH+' @'+(0,eval)('VS')+' by '+town.name+': without '+med(ms.false).toFixed(2)+' ms, with '+med(ms.true).toFixed(2)+' ms (median of 40; '+mine().length+' lights of theirs, '+lights().length+' in all)');
   ok(med(ms.true)<med(ms.false)*1.5+3,'the lights cost little at '+t.VW+'x'+t.VH+': '+(med(ms.true)-med(ms.false)).toFixed(2)+' ms a frame')}finally{view(was)}}
 }finally{N.on=on0;N.most=most0;F.lights=cap0;G.clock=clock0;performance.now=now0;Math.random=rnd0}
});
