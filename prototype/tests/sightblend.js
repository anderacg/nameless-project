'use strict';
// Sight eased from tile to tile, and men fading at its rim (the owner, 2026-11-29: "the vision view distance make the sprite drawing
// weird and keep disappearing and it make it look like flicking. Same goes for when you walk up hill or down that you have different
// view distance"; world/map.js visMulAt, visTile, tileBlend, sightCover, SLOPE.blend, wood; gfx/marchdraw.js SeenFade, SEEN_FADE): your
// sight by the ground was the one tile's under you, so it leapt by a third at a wood's edge and at each step of a slope, and a man on
// a wood's tile was hidden at once; both are eased between the tiles' middles now (each tile's own at its middle, as before), and a
// man coming into your sight or leaving it fades over a moment, staying while he is at its rim.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,S=t.SLOPE,TILE=t.TILE,MW=t.MW,MH=t.MH,F=t.SEEN_FADE,b0=S.blend,f0=F.on;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;
 try{
  // (an open tile with a wood's tile east of it, the rows over and under them the same: a walk east along the row's middle)
  const is=(x,y,k)=>x>1&&y>1&&x<MW-2&&y<MH-2&&t.tAt(x,y)===k;let at=null;
  for(let y=3;y<MH-3&&!at;y++)for(let x=3;x<MW-4;x++)if(is(x,y,t.T_OPEN)&&is(x-1,y,t.T_OPEN)&&is(x+1,y,t.T_FOREST)&&is(x+2,y,t.T_FOREST)&&t.climate[y*MW+x]===t.climate[y*MW+x+1]){at=[x,y];break}
  const [tx,ty]=at,cy=(ty+.5)*TILE,x0=(tx+.5)*TILE,x1=(tx+1.5)*TILE,walk=f=>{const v=[];for(let x=x0;x<=x1;x++)v.push(f(x,cy));return v},leap=v=>Math.max(...v.slice(1).map((q,i)=>Math.abs(q-v[i])));
  // ---- sight by the ground
  {S.blend=true;const v=walk(t.visMulAt),a=t.visTile(tx,ty),b=t.visTile(tx+1,ty);S.blend=false;const old=walk(t.visMulAt);S.blend=true;
   ok(Math.abs(v[0]-a)<1e-9&&Math.abs(v[v.length-1]-b)<1e-9&&Math.abs(old[0]-a)<1e-9&&b<a,'at a tile\'s middle sight by the ground is that tile\'s, as before (open '+a.toFixed(2)+', the wood '+b.toFixed(2)+')');
   ok(leap(v)<=(a-b)/TILE+1e-9&&leap(old)>=(a-b)-1e-9,'walking into the wood it eases a px at a time (at most '+leap(v).toFixed(3)+' a px; it leapt '+leap(old).toFixed(2)+' at the edge)');
   // (your own sight, px: no leap as you cross)
   const sight=on=>{S.blend=on;const w=[];for(let x=x0;x<=x1;x++){P.x=x;P.y=cy;w.push(P.sight())}S.blend=true;return w},now=sight(true),was=sight(false);
   ok(leap(now)<3&&leap(was)>20,'your sight changes '+leap(now).toFixed(1)+' px a px walked at most ('+Math.round(now[0])+' to '+Math.round(now[now.length-1])+' px over a tile); it leapt '+Math.round(leap(was))+' px in one step')}
  // ---- up a slope: each level's rise eased too
  {let hill=null;const lv=t.WM.lv;for(let y=3;y<MH-3&&!hill;y++)for(let x=3;x<MW-4;x++)if(t.tAt(x,y)===t.tAt(x+1,y)&&lv[y*MW+x+1]>lv[y*MW+x]&&lv[y*MW+x]*S.sight<S.sightMax){hill=[x,y];break}
   if(!hill)info('no rise found on this map: the slope not checked');else{const [hx,hy]=hill,v=[];for(let x=(hx+.5)*TILE;x<=(hx+1.5)*TILE;x++)v.push(t.visMulAt(x,(hy+.5)*TILE));
    ok(v[v.length-1]>v[0]&&leap(v)<=(v[v.length-1]-v[0])/TILE+1e-9,'up a step of the land sight grows a px at a time ('+v[0].toFixed(3)+' to '+v[v.length-1].toFixed(3)+')')}}
  // ---- a wood's cover
  {const c=walk(t.sightCover);S.blend=false;const old=walk(t.sightCover);S.blend=true;
   ok(c[0]===1&&Math.abs(c[c.length-1]-S.wood)<1e-9&&leap(c)<=(1-S.wood)/TILE+1e-9&&leap(old)>=1-S.wood-1e-9&&t.hiddenAt(x1,cy)&&!t.hiddenAt(x0,cy),'one walking into a wood is covered a little more each px (1 to '+S.wood+'; it fell at once at the edge); hidden or not, as before, by his tile')}
  // ---- one far off turned away before his cover is worked out (the owner, 2026-12-19: "Can you make movement smooth and not look
  //      lagging?"; world/worldobject.js sightNear, manSpotted, spotted): the answers the cover and your sight gave, for every one
  {const V=t.vis(),Sg=t.yourSight(V),mx=(Sg.x0+Sg.x1)/2,my=(Sg.y0+Sg.y1)/2,tb=window.tileBlend;let n=0,bad=0,seen=0,N=0;
   for(let a=0;a<64;a++)for(const d of [0,.3,.6,.9,1,1.05,1.5,3,9]){const u={x:mx+Math.cos(a)*Sg.rm*d,y:my+Math.sin(a*1.7)*Sg.rm*d},want=Sg.sees(u.x,u.y,t.sightCover(u.x,u.y));N++;seen+=want;if(t.manSpotted(Sg,u)!==want||t.spotted(u,V)!==want)bad++}
   window.tileBlend=(...a)=>{n++;return tb(...a)};
   try{const far=t.manSpotted(Sg,{x:mx+Sg.rm*4,y:my})||t.spotted({x:mx,y:my-Sg.rm*4},V),asked=n,near=t.manSpotted(Sg,{x:mx,y:my});
    ok(!bad&&seen>0&&seen<N&&!far&&asked===0&&n===1,'one past your men\'s longest reach is not seen, his cover not worked out ('+asked+' blends for two of them; '+n+' for one at hand'+(near?', seen':'')+'); '+N+' places near and far answered as the cover and your sight answer ('+seen+' seen, '+bad+' other)')}
   finally{window.tileBlend=tb}}
  // ---- at the rim: fading, never flickering
  {F.on=true;const u={},o=(seen,ts)=>t.SeenFade.of(u,seen,ts);const steps=(seen,from,secs)=>{let q=0;for(let i=1;i<=Math.round(secs*100);i++)q=o(seen,from+i/100);return q};let a=[o(true,10),steps(true,10,F.in/2),steps(true,10+F.in/2,F.in/2+.01)],e0=10+F.in+.01,b=[steps(false,e0,F.out/2),steps(false,e0+F.out/2,F.out/2+.01)];
   ok(a[0]===0&&Math.abs(a[1]-.5)<.05&&a[2]===1&&Math.abs(b[0]-.5)<.05&&b[1]===0,'coming into your sight a man fades in over '+F.in+' s, leaving it out over '+F.out+' s');
   const v={};let ts=20,lo=1;t.SeenFade.of(v,true,ts);for(let i=0;i<40;i++)t.SeenFade.of(v,true,ts+=1/60);for(let i=0;i<240;i++){const q=t.SeenFade.of(v,i%2===0,ts+=1/60);lo=Math.min(lo,q)}
   ok(lo>.3,'at the rim, seen one frame and not the next for 4 s, he stays (never under '+lo.toFixed(2)+' of himself): no flicker');
   const w={};t.SeenFade.of(w,true,30);t.SeenFade.of(w,true,30.1);t.SeenFade.of(w,true,30.3);const back=t.SeenFade.of(w,true,30.3+F.gap+1);F.on=false;const off=[t.SeenFade.of({},true,1),t.SeenFade.of({},false,1)];F.on=true;
   ok(back===0&&off[0]===1&&off[1]===0,'one not looked at for a while comes in afresh; SEEN_FADE.on false: there or not, as before');
   // (on the frame: another army by you, its men fading in)
   const e=t.asParty({kind:'bandits',troops:Array(6).fill('militia'),x:P.x+40,y:P.y,cool:99,t:0,a:0,idle:true});t.bandits.push(e);let err='',n=[];const pn=performance.now;let now=pn.call(performance)+500;
   try{performance.now=()=>now;for(let i=0;i<12;i++){now+=50;t.updateWorld(.01);const ents=[];t.marchDraw(ents,e,{x:P.x-200,y:P.y-100});n.push(ents.filter(q=>q.own===false).length);t.drawWorld()}}catch(x){err=x.message}finally{performance.now=pn;t.bandits.length=0}
   ok(!err&&n[0]===0&&n[n.length-1]>=3,'a band coming into your sight: none of its men drawn the first frame, then those in your sight ('+n[0]+' then '+n[n.length-1]+'), the map drawing'+(err?' ('+err+')':''))}
  // ---- everyone drawn by your sight comes and goes through it too (the owner, 2026-11-29, again: "I still see sprite flicking near
  //  buildings. Same goes for camp and hide outs"): it was the marching men's alone. A camp's man gone into his tent is still drawn
  //  the next frame, fading, and gone once out s have passed; come out again, he comes in over in s; so the town's people, a lair's
  //  and an outpost's men, the workers and the hunters
  {F.on=true;const W=t.W,s=W.sites.filter(x=>x instanceof t.Encampment&&x.kind===4).sort((a,b)=>b.pop-a.pop)[0],pn=performance.now;let now=pn.call(performance)+900;
   s.seen=true;W.monsters=W.monsters.filter(m=>Math.hypot(m.x-s.x,m.y-s.y)>500);t.bandits.length=0;t.CampFolk.forget(s);Kit.goTo(s.x,s.y+50);G.clock=t.DAY*.26;for(let i=0;i<6;i++)t.CampFolk.step(.05);
   const C=t.CampFolk.of.get(s),cam={x:P.x-200,y:P.y-150},V=t.vis(),Sg=t.yourSight(V),p=C.ppl.find(q=>!q.hid&&Sg.sees(q.x,q.y,1)&&C.ppl.filter(z=>z.x===q.x&&z.y===q.y).length===1),has=()=>{const e=[];t.CampFolk.draw(s,e,cam,V);return e.some(q=>q.x===p.x&&q.y===p.y)};
   try{performance.now=()=>now;const first=has();for(let i=0;i<10;i++){now+=50;has()}const full=t.SeenFade.of(p,true,now/1000);
    p.hid=true;now+=50;const going=has(),part=t.SeenFade.st.get(p).a;let gone=true;for(let i=0;i<Math.ceil(F.out/.05)+1;i++){now+=50;gone=has()}p.hid=false;now+=50;has();now+=50;const back=has(),rise=t.SeenFade.st.get(p).a;
    ok(!first&&full===1&&going&&part>0&&part<1&&!gone&&back&&rise>0&&rise<1,'a camp\'s man comes in from nothing; gone into his tent he is drawn the next frame, fading ('+part.toFixed(2)+'), and not once '+F.out+' s have passed; come out, he comes in again ('+rise.toFixed(2)+')')}
   finally{performance.now=pn;p.hid=false}
   const uses=[['a town\'s people',t.TownFolk.draw],['a lair\'s men',t.SiteLife.draw],['an outpost\'s',t.Outpost.prototype.draw],['a hunters\' band',t.HunterBand.prototype.draw],['a camp\'s people and animals',t.CampFolk.draw]].filter(([n,f])=>!/SeenFade\.of\(/.test(String(f))).map(q=>q[0]);
   ok(!uses.length&&t.SeenFade.of({},false,5)===0&&!t.SeenFade.st.has(P),'so do a town\'s people, a lair\'s and an outpost\'s men, the hunters, a camp\'s animals'+(uses.length?' (not: '+uses.join(', ')+')':'')+'; one never seen is kept no count of')}
 }finally{S.blend=b0;F.on=f0}
});
