'use strict';
// Waterfalls and rapids (the owner, 2026-11-19: "I see waterfall in big river looks weird": a wide river stepping two levels at once
// above a lake drew a straight white band right across its water): a river's stepped surface falls (a wet face, its lip and pool)
// only where it drops falls' steps.min levels or more at once in a narrow reach, within its banks; a wide one's reach, one near still
// water at its end or near a bridge slopes down as rapids instead (gfx/worldways.js riverRamp, riverLevel; WORLD_TERRAIN.falls.rapid),
// so no fall over a lake or at a mouth, none under a bridge, none as a band across a big river. The painter of today (tileatlas.js)
// draws the land in terraces: a fall stands where a river runs off a terrace's edge, and a painted chunk keeps each px of it among
// its moving water (rec.flow: x, y on the picture, fine px, -1, its streak, 0; a running river's own px have their length there).
Kit.suite(({ok,info})=>{
 const t=T,WA=t.WorldArt,FR=t.WORLD_TERRAIN.falls.rapid;Kit.begin('soldier',1);Kit.world();
 const WY=WA.ensure().ways,RR=WY.RR||(WY.RR=t.riverRamp(WY)),X=WY.X,Y=WY.Y,LV=WY.LV,n=LV.length;
 // ---- the rule, over every river point: a fall's segment narrow, off still water and bridges, and a real drop
 {const segs=[];for(const a of WY.SP){if(a+1>=n)continue;const d=t.riverSurf(LV[a],LV[a+1],0)-t.riverSurf(LV[a],LV[a+1],1);if(d>=.5&&RR[a]!==RR[a]&&RR[a+1]!==RR[a+1])segs.push(a)}
  const wide=segs.filter(a=>WY.HW[a]>=FR.hw||WY.HW[a+1]>=FR.hw),bridged=segs.filter(a=>(WY.bridges||[]).some(b=>Math.hypot(X[a]-b.mx,Y[a]-b.my)<b.L/2+FR.bridge)),shallow=segs.filter(a=>LV[a]-LV[a+1]<t.WORLD_TERRAIN.steps.min&&t.riverSurf(LV[a],LV[a+1],0)-t.riverSurf(LV[a],LV[a+1],1)<.5);
  let ramped=0,wideAll=0;for(let k=0;k<n;k++)if(WY.HW[k]>=FR.hw){wideAll++;if(RR[k]===RR[k])ramped++}
  ok(segs.length>0&&!wide.length&&!bridged.length&&!shallow.length,'falls only in narrow reaches off bridges, each a real drop: '+segs.length+' falls; '+wide.length+' in a wide river, '+bridged.length+' by a bridge, '+shallow.length+' under the drop');
  ok(wideAll>0&&ramped===wideAll,'every wide reach slopes as rapids: '+ramped+' of '+wideAll+' wide river points on a ramp (half-width '+FR.hw+' game px or more)')}
 // ---- a ramp: its surface never rises downstream, and it meets still water at the river's end at its own level
 {let up=0,pts=0;for(const a of WY.SP){if(a+1>=n)continue;const r0=RR[a],r1=RR[a+1];if(r0!==r0||r1!==r1)continue;pts++;if(r1>r0+1e-4&&LV[a+1]<=LV[a]+1e-4)up++}
  ok(pts>0&&up===0,'a ramp never climbs where its river falls ('+pts+' ramped segments, '+up+' rising)')}
 // ---- as painted: the chunks the rivers run through, those that drop most first, till some falls are found: none across a wide river
 //      (the owner's straight white band), none wider than its river, none over still water or beside it
 {const W=t.CHUNK,ch=new Map();for(const a of WY.SP){if(a+1>=n)continue;const k=Math.floor(Y[a]/W)*WA.cols+Math.floor(X[a]/W);ch.set(k,Math.max(ch.get(k)||0,LV[a]-LV[a+1]))}
  const order=[...ch].sort((a,b)=>b[1]-a[1]).map(q=>q[0]);let painted=0,px=0,sea=0;const falls=[],wide=[],broad=[];
  for(const k of order){if(painted>=36||falls.length>=6)break;const cx=k%WA.cols,cy=(k-cx)/WA.cols;WA.chunks.delete(k);const j=WA.start(cx,cy);while(!j.gen.next().done);WA.done(j);WA.chunks.delete(k);painted++;
   const c=j.rec,F=c.flow,r=c.fr,S=new Map();for(let i=0;i<F.length;i+=5)if(F[i+2]===-1&&!F[i+4])S.set(F[i+1]*4096+F[i],1);px+=S.size;
   // (each fall: its px that touch (4 fine px), its columns from a to b, its place on the ground under its foot)
   for(const q0 of [...S.keys()]){if(!S.has(q0))continue;S.delete(q0);const Q=[q0];let x0=1e9,x1=-1,y1=-1;
    for(let h=0;h<Q.length;h++){const x=Q[h]%4096,y=(Q[h]-x)/4096;x0=Math.min(x0,x);x1=Math.max(x1,x);y1=Math.max(y1,y);for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const q=(y+b)*4096+x+a;if(S.delete(q))Q.push(q)}}
    const mx=(x0+x1)/2/r,sy=(y1+1)/r;let gy=Math.floor(sy);while(gy<W-1&&gy-c.lift[gy*W+Math.floor(mx)]/r<sy)gy++;const gx=cx*W+mx,g=cy*W+gy;
    let b=-1,bd=1e9;for(const a of WY.SP){const d=Math.hypot(X[a]-gx,Y[a]-g);if(d<bd){bd=d;b=a}}const w=(x1-x0+1)/r,at=Math.round(gx)+','+Math.round(g)+' '+w.toFixed(0)+' px, half-width '+WY.HW[b].toFixed(1);falls.push(at);
    if(WY.HW[b]>=FR.hw)wide.push(at);if(w>WY.HW[b]*2*1.5+6)broad.push(at);
    for(let v=-2;v<=4;v+=2)for(let u=Math.floor(x0/r);u<=x1/r;u+=2)if(c.wet[Math.min(W-1,Math.max(0,gy+v))*W+Math.min(W-1,u)]===1){sea++;v=9;break}}}
  info(painted+' chunks painted: '+falls.length+' falls, '+px+' px of white water ('+falls.slice(0,4).join('; ')+')');
  ok(falls.length>0&&!wide.length&&!broad.length,'falls stand across narrow reaches, none wider than its river: '+falls.length+' looked at'+(wide.length?'; across a wide river at '+wide.slice(0,3).join('; '):'')+(broad.length?'; too wide at '+broad.slice(0,3).join('; '):''));
  ok(falls.length>0&&!sea,'no fall over still water or beside it ('+sea+' of '+falls.length+')')}
});
