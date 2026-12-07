'use strict';
// World depth (doc/WORLD_DESIGN.md §12.5, gfx/depth.js): what stands in front of a figure on the map is drawn again over it. The
// frame's depth pictures give what stands (depthPic: the trees and bushes as drawn, worldterrain.js propEnt, and the structures); each
// figure, once drawn, has the kept scene's pixels put back over it where something whose foot is lower stands. A party behind a
// tree is under its crown; every figure in your sight shows through at WDEPTH.fade, fading there smoothly (yours,
// an enemy's, a beast's alike); one in front has nothing over it; banners and labels stay on top; nothing outside your sight changes (the fog).
// The structures' shadows are their own pictures, laid in one pass as
// one mask (two never darken each other). Each case compares the frame with the depth on, off (WDEPTH.on: figures over all, as
// before) and without the figure (the scene), at one held clock (performance.now), so only the depth differs.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m),t=T,G=t.G,P=t.P,W=t.W,pn=performance.now,r0=Math.random;let now=1e7;
try{
 try{localStorage.clear()}catch(e){}
 Math.random=t.seeded(11);t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();G.encCool=1e9;G.clock=t.DAY*.3;P.troops={hum_spear:14,hum_bow:6};
 performance.now=()=>now;
 const D=t.WDEPTH,WA=t.WorldArt,TILE=t.TILE,MW=t.MW,MH=t.MH,VW=t.VW,VH=t.VH,tAt=(x,y)=>t.tiles[y*MW+x];
 D.ghost.on=false;// (the ghost over one of yours, hidden, has its own suite: frontcover.js)
 t.SEEN_FADE.on=false;// (a man out of your sight gone at once, not fading out over the next frames: marchdraw.js SeenFade)
 const park=()=>{for(const q of [...W.lords,...t.bandits,...W.monsters,...W.critters,...(W.patrols||[])]){q.x=-999;q.y=-999}W.folk=[];W.caravans=[];W.refugees=[];W.ships=[];W.fights=[];P.stay=null;P.tx=P.ty=null;G.chase=null};
 // (the fades settled: frames 50 ms apart; then frames at one clock: no fade moves, nothing animates)
 const settle=()=>{D.on=true;D.al.clear();D.cov.clear();D.t=0;for(let i=0;i<12;i++){now+=50;t.drawWorld()}};
 // (the frame in game px: the screen may be finer (core.js VS), each game px read at its first screen px)
 const shot=()=>{const k=Math.round(t.ctx.canvas.width/VW)||1,src=t.ctx.getImageData(0,0,VW*k,VH*k).data;if(k===1)return src;const out=new Uint8ClampedArray(VW*VH*4);
   for(let y=0;y<VH;y++)for(let x=0;x<VW;x++){const a=(y*k*VW*k+x*k)*4,b=(y*VW+x)*4;out[b]=src[a];out[b+1]=src[a+1];out[b+2]=src[a+2];out[b+3]=src[a+3]}return out};
 const grab=on=>{D.on=on;t.drawWorld();D.on=true;return shot()};
 const same=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2];
 // (what stands on the map's rect: the painted chunks' trees and bushes (worldterrain.js propEnt: each a depth picture as it is
 //  drawn; the standing index holds no sprites since the atlas), as the index gave them: its foot, its picture's opaque px, its box)
 const opq=new WeakMap(),opaque=s=>{let a=opq.get(s);if(!a)opq.set(s,a=Uint8Array.from(t.picFeet(s).F,v=>v>=0?1:0));return a};
 const stood=(x0,y0,x1,y1)=>{const out=[];for(const c of WA.chunks.values())for(const p of c.props||[]){if(p.low)continue;const r=c.fr||1,s=t.terrainHalf(p.s,r),dx=Math.round(p.x-p.ax/r),dy=Math.round(p.y-p.ay/r);
   if(dx>x1||dx+s.width<=x0||dy>y1||dy+s.height<=y0)continue;out.push({y:p.y,s:{a:opaque(s),width:s.width},dx,dy,box:[dx,dy,dx+s.width-1,dy+s.height-1]})}return out};
 // (what stands in front of feet fy within a canvas box: a set of canvas pixels)
 const camPx=()=>({x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)});// (the scene's whole px: the camera follows you to a part of one)
 const front=(box,fy)=>{const c=camPx(),m=new Set(),[x0,y0,x1,y1]=box;for(const e of stood(x0+c.x,y0+c.y,x1+c.x,y1+c.y)){if(e.y<=fy)continue;const b=e.box;
   for(let y=Math.max(b[1],y0+c.y);y<=Math.min(b[3],y1+c.y);y++)for(let x=Math.max(b[0],x0+c.x);x<=Math.min(b[2],x1+c.x);x++){if(e.s&&!e.s.a[(y-e.dy)*e.s.width+x-e.dx])continue;m.add((y-c.y)*VW+x-c.x)}}return m};
 const behind=(box,fy)=>{const c=camPx();return stood(box[0]+c.x,box[1]+c.y,box[2]+c.x,box[3]+c.y).filter(e=>e.y<=fy).length};
 // a figure's pixels: on, off, the scene without it (hide/show it); in its box, those it drew (off differs from the scene)
 const look=(q,fy,hide,show)=>{settle();const on=grab(true),box=D.boxes.find(b=>b[4]===fy),off=grab(false);hide();const z=grab(true);show();if(!box)return null;
   const px=[];for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++){const i=(y*VW+x)*4;if(!same(off,z,i))px.push(y*VW+x)}return{on,off,z,box,px}};
 const F=D.fade,near=(a,b,c,i)=>{for(let k=0;k<3;k++)if(Math.abs(a[i+k]-Math.round(F*c[i+k]+(1-F)*b[i+k]))>3)return false;return true};// (on ≈ fade × scene + the rest figure)
 const deep=[];for(let y=4;y<MH-4;y++)for(let x=4;x<MW-4;x++){let f=true;for(let b=-2;b<=2&&f;b++)for(let a=-3;a<=3;a++)if(tAt(x+a,y+b)!==t.T_FOREST){f=false;break}if(f)deep.push([x,y])}
 // (a wood's edge: open ground south of it, and a spot on that ground just before the trees where a lord stands with nothing in
 // front of him (lord): nothing standing whose foot is lower over his box and round it, and no kept-clear ground there (a holding's
 // buildings and yards, whose pictures stand before him, roads). The wood's fringe (engine/worldnature.js PX.WN_FRINGE) and a
 // generated world's sparse edges set bushes and lone trees on that ground, so the spot is looked for along the edge)
 const spot=(x,y)=>{for(let dy=3;dy<=9;dy++)for(let dx=-8;dx<=24;dx+=2){const lx=x*TILE+dx,ly=(y+1)*TILE+dy,r=[lx-24,ly-18,lx+24,ly+6];if(stood(...r).some(e=>e.y>ly))continue;
   let cl=false;for(let Y=r[1];Y<=r[3]&&!cl;Y++)for(let X=r[0];X<=r[2];X++)if(t.isClear(X,Y)){cl=true;break}if(!cl)return[lx,ly]}return null};
 let edge=null,lord=null;for(let y=6;y<MH-6&&!edge;y++)for(let x=6;x<MW-6;x++)if([[0,0],[0,-1],[-1,0],[1,0],[-1,-1],[1,-1]].every(([a,b])=>tAt(x+a,y+b)===t.T_FOREST)&&[[0,1],[0,2],[-1,1],[1,1],[2,1],[3,1],[3,2],[2,2]].every(([a,b])=>tAt(x+a,y+b)===t.T_OPEN)&&(lord=spot(x,y))){edge=[x,y];break}
 ok(deep.length>20&&edge,'a deep wood ('+deep.length+' tiles 7 x 5 deep) and a wood\'s south edge onto open ground ('+edge+'; a lord\'s spot before it '+lord+') to stand in');
 // ---- a picture's feet: a roof's eave stands by its wall's foot (a man behind a hut not drawn over its roof's edge; the owner,
 // 2026-12-02); a back house in a cluster's gap, wider than WDEPTH.eave, still stands behind; a building's fade is your men's alone
 {const pic=(w,h,rects)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#806040';for(const r of rects)g.fillRect(...r);return c};
  const hut=pic(20,20,[[6,8,8,10],[3,2,14,6]]),H=t.picFeet(hut),gap=t.picFeet(pic(20,20,[[0,4,6,16],[14,4,6,16],[6,0,8,10]])),at=(D,x,y)=>D.F[y*D.w+x];
  ok(at(H,3,5)===17&&at(H,16,5)===17&&at(H,9,3)===17&&at(H,2,5)===-1,'a hut\'s eaves, '+D.eave+' px over its wall, stand by its wall\'s foot (row '+at(H,3,5)+', 17; its roof '+at(H,9,3)+')');
  ok(at(gap,9,5)===9&&at(gap,10,5)===9&&at(gap,6,5)===19&&at(gap,2,5)===19,'a back house in an 8 px gap between two: its middle stands by its own foot (row '+at(gap,9,5)+', 9), its edges within '+D.eave+' px by theirs ('+at(gap,6,5)+')');
  park();const tw=t.townBy('Ashford');P.x=tw.x+40;P.y=tw.y+30;settle();const cam=G.cam,AL=D.al,hold=[...D.pics];
  const alpha=own=>{D.pics.length=0;D.pics.push([hut,40,40,null,0]);AL.set(hut,.5);t.overdrawBox(40,40,59,59,cam.x,cam.y,cam.y+39,own,cam,true);const st=D.img.width;return D.img.data[((10*st)+10)*4+3]};
  const mine=alpha(true),theirs=alpha(false);AL.delete(hut);D.pics.length=0;D.pics.push(...hold);
  ok(mine===128&&theirs===255,'a house faded over your men: over yours it shows at '+(mine/255).toFixed(2)+', over another\'s whole ('+(theirs/255).toFixed(2)+'): he stays hidden behind it')
  // ---- a picture's feet where it is drawn, to a part of a px: a tree at a half px with a half-px foot (the map finer than a game px)
  // stood a px lower than drawn, its crown over a man level with its trunk; a tree or a bush fades over anyone's (the owner, 2026-12-05)
  {const tree=pic(15,14,[[0,0,15,9],[6,9,3,5]]),held=[...D.pics],on0=D.on;D.on=true;D.pics.length=0;t.depthPic(tree,40.5,40.5,13.5,true);const e=D.pics[0];
   const hid=fy=>t.overdrawBox(40,40,59,59,cam.x,cam.y,cam.y+fy,false,cam,true)||0,level=hid(54),half=hid(54.4),behind=hid(53.5);
   ok(e&&e[5]===40.5&&e[3]===13.5&&level===0&&half===0&&behind>100,'a tree drawn at 40.5 with its foot 13.5 px down stands at 54: a man level with it, or before it, has nothing over him ('+level+', '+half+' px), one half a px behind is under its crown ('+behind+' px)');
   const al=soft=>{D.pics.length=0;t.depthPic(tree,40,40,13,soft);AL.set(tree,.5);t.overdrawBox(40,40,59,59,cam.x,cam.y,cam.y+50,false,cam,true);const st=D.img.width;return D.img.data[((5*st)+5)*4+3]};
   const soft=al(true),hard=al(false);AL.delete(tree);D.pics.length=0;D.pics.push(...held);D.on=on0;
   ok(soft===128&&hard===255,'a tree faded: over another\'s man behind it too it shows at '+(soft/255).toFixed(2)+' (a building\'s like whole, '+(hard/255).toFixed(2)+')')}}
 // ---- an enemy band in the deep wood: the crowns before it fade as over yours (WDEPTH.fade)
 // (a spot of the wood where crowns stand before its men: looked for among a few, its men's places their own)
 // (a band whose march puts one man on its own line, where its box is looked for, no other man's box over his (each is faded by
 //  his own feet): which of the world's bands that is, is their make; the first's four kinds of men march either side of its
 //  line, 2026-12-07)
 {P.dir=-1;const [x0,y0]=deep[0],alone=b=>{const m=D.boxes.filter(q=>q[4]===b.y);return m.length===1&&!D.boxes.some(q=>q!==m[0]&&q[0]<=m[0][2]&&q[2]>=m[0][0]&&q[1]<=m[0][3]&&q[3]>=m[0][1])};
  const b=t.bandits.slice(0,12).find(b=>{const n0=b.n;park();b.n=12;b.fight=null;P.x=x0*TILE+8+30;P.y=(y0+1)*TILE+12;b.x=x0*TILE+8;b.y=y0*TILE+7;settle();const on=alone(b);if(!on)b.n=n0;return on})||t.bandits[0];
  park();b.n=12;b.fight=null;let L=null,R=null;
  for(const [x,y] of deep.filter((q,i)=>i%Math.max(1,Math.floor(deep.length/10))===0)){P.x=x*TILE+8+30;P.y=(y+1)*TILE+12;b.x=x*TILE+8;b.y=y*TILE+7;const by=b.y;
   L=look(b,by,()=>{b.x=-999},()=>{b.x=x*TILE+8});if(!L)continue;const m=front(L.box,by);let inM=0,cov=0,bad=0,free=0;for(const p of L.px){const i=p*4;if(m.has(p)){inM++;if(near(L.on,L.off,L.z,i))cov++;else bad++}else if(!same(L.on,L.off,i))free++}
   R={inM,cov,bad,free};if(inM>15)break}
  if(!L)ok(false,'the band behind the trees is drawn');else{const {inM,cov,bad,free}=R;
   /* (a band is its marchers now (world/march.js), each faded by its own feet: a few of its pixels stand before a crown, not behind it) */
   ok(inM>15&&cov>=inM*.6&&!free,'an enemy band behind trees: the crowns in front of it ('+inM+' of its '+L.px.length+' px) fade to '+F+' over it ('+cov+'; '+bad+' not), the rest of it untouched ('+free+' changed)');
   const V=t.vis(),px0=P.x-G.cam.x,py0=P.y-G.cam.y;let inS=0,outS=0;for(let i=0;i<VW*VH;i++){if(same(L.on,L.off,i*4))continue;if(Math.hypot(i%VW-px0,(i/VW|0)-py0)<=V)inS++;else outS++}
   ok(inS>0&&!outS,'outside your sight nothing changes: the depth changed '+inS+' px within your sight, '+outS+' beyond it')}}
 // ---- hidden by the fog: a band in the wood out of your sight is not drawn, so nothing of it shows
 {park();const [x,y]=deep[deep.length-1];P.x=x*TILE+8;P.y=y*TILE+8;const b=t.bandits[0];b.x=P.x+t.vis()+120;/* (its men's places round it, a line some 70 px to each side: all of them beyond your sight) */b.y=P.y-2;settle();const on=grab(true),off=grab(false);let d=0;for(let i=0;i<VW*VH*4;i+=4)if(!same(on,off,i)&&Math.hypot((i/4)%VW-(P.x-G.cam.x),(i/4/VW|0)-(P.y-G.cam.y))>t.vis())d++;
  ok(!D.boxes.some(q=>q[4]===b.y)&&!d,'a band hidden in the wood beyond your sight is not drawn, and the depth reveals nothing there ('+d+' px)')}
 // ---- your band in a deep wood: the crowns before it fade to WDEPTH.fade, smoothly, and it shows through
 {park();P.troops={};const [x,y]=deep[Math.floor(deep.length/2)];P.x=x*TILE+8;P.y=y*TILE+8;const fy=P.y;// (you alone: each of a band's men fades by his own feet)
  const L=look(P,fy,()=>{P.stay={}},()=>{P.stay=null});
  if(!L)ok(false,'your band is drawn');else{const m=front(L.box,fy);let inM=0,good=0,free=0;for(const p of L.px){const i=p*4;if(m.has(p)){inM++;if(near(L.on,L.off,L.z,i))good++}else if(!same(L.on,L.off,i))free++}
   grab(true);const al=[...D.cov].map(k=>D.al.get(k));
   if(good<inM)for(const p of L.px){const i=p*4;if(m.has(p)&&!near(L.on,L.off,L.z,i))info('off '+(p%VW)+','+(p/VW|0)+' on '+[...L.on.slice(i,i+3)]+' fig '+[...L.off.slice(i,i+3)]+' scene '+[...L.z.slice(i,i+3)])}
   ok(inM>15&&good===inM&&!free&&al.length&&al.every(a=>Math.abs(a-F)<1e-9),'your band in a deep wood: the '+al.length+' crowns before it fade to '+F+'; its '+inM+' px under them show through ('+good+' at '+F+' scene + '+(1-F)+' band), the rest untouched ('+free+')');
   D.al.clear();D.cov.clear();D.t=0;t.drawWorld();now+=50;t.drawWorld();const a1=[...D.cov].map(k=>D.al.get(k));now+=50;t.drawWorld();const a2=[...D.cov].map(k=>D.al.get(k));
   ok(a1.length&&a1.every(a=>Math.abs(a-.8)<1e-9)&&a2.every(a=>Math.abs(a-.6)<1e-9),'smoothly, as in battle: '+t.PROPFADE.rate+' a second (a frame of 50 ms: 1 to '+a1[0].toFixed(1)+', then '+a2[0].toFixed(1)+')')}}
 // ---- your band behind a house in Ashford: the house fades the same way
 {park();const tw=t.townBy('Ashford'),l=tw.lots.find(l=>l.k==='house'&&l.st==='built');P.x=(l.x+l.n/2)*TILE;P.y=l.y*TILE+9+(l.n-1)*8;const fy=P.y;// (its middle: a house of 32 px)
  const L=look(P,fy,()=>{P.stay={}},()=>{P.stay=null});
  if(!L)ok(false,'your band in Ashford is drawn');else{let ch=0,good=0;for(const p of L.px){const i=p*4;if(same(L.on,L.off,i))continue;ch++;if(near(L.on,L.off,L.z,i))good++}
   ok(ch>10&&good>=ch*.9,'your band behind a house in Ashford: the house shows over it at '+F+' ('+ch+' px, '+good+' as '+F+' house + '+(1-F)+' band)')}}
 // ---- a lord in front of the trees: nothing over him
 {park();const [lx,ly]=lord;const l=W.lords.find(q=>!q.dead);Object.assign(l,{inside:null,fight:null,x:lx,y:ly,troops:Array(16).fill('hum_spear')});P.x=l.x+56;P.y=l.y+16;const fy=l.y;
  const L=look(l,fy,()=>{l.x=-999},()=>{l.x=lx});
  if(!L)ok(false,'the lord in front of the trees is drawn');else{let ch=0;for(const p of L.px)if(!same(L.on,L.off,p*4))ch++;const bh=behind(L.box,fy);
   ok(bh>3&&L.px.length>40&&!ch,'a lord in front of the trees ('+bh+' of them behind him in his box): nothing drawn over his '+L.px.length+' px ('+ch+' changed)')}}
 // ---- shadows: their own pictures, one pass, never darker where two meet
 {const tw=t.townBy('Ashford'),l=tw.lots.find(l=>l.k==='house'&&l.st==='built'),s=t.lotSprite(tw,l),d=s.getContext('2d', { willReadFrequently: true }).getImageData(0,0,s.width,s.height).data;let half=0;for(let i=3;i<d.length;i+=4)if(d[i]&&d[i]<255)half++;
  const g=t.ctx;g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#ffffff';g.fillRect(0,0,80,40);t.drawShadows([{sh:[s.sh,4,4]}]);const one=g.getImageData(0,0,80,40).data;g.fillRect(0,0,80,40);t.drawShadows([{sh:[s.sh,4,4]},{sh:[s.sh,6,5]}]);const two=g.getImageData(0,0,80,40).data;g.restore();
  let m1=255,m2=255;for(let i=0;i<one.length;i+=4){m1=Math.min(m1,one[i]);m2=Math.min(m2,two[i])}
  ok(!half&&s.sh&&l._sh===s.sh&&m1<255&&m1===m2,'a building\'s picture is its body only ('+half+' half-clear px), its shadow its own (the lot\'s _sh); two shadows laid together are no darker than one ('+m1+', '+m2+')')}
 // ---- what it costs: a busy view (Ashford, everyone about) and a wood full of parties
 {performance.now=pn;const time=(n,f)=>{f();const a=pn.call(performance);for(let i=0;i<n;i++){f();t.ctx.getImageData(0,0,1,1)}return(pn.call(performance)-a)/n};
  // (warmed up, then on and off in turn, five rounds of 30 frames: the least of each)
  const run=name=>{D.on=false;time(30,()=>t.drawWorld());D.on=true;time(30,()=>t.drawWorld());const nf=D.boxes.length;let on=1e9,off=1e9;
   for(let k=0;k<5;k++){D.on=true;on=Math.min(on,time(30,()=>t.drawWorld()));D.on=false;off=Math.min(off,time(30,()=>t.drawWorld()))}D.on=true;info(name+': drawWorld '+on.toFixed(2)+' ms a frame with the depth, '+off.toFixed(2)+' without ('+nf+' figures)');return on-off};
  Math.random=t.seeded(12);t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();G.encCool=1e9;G.clock=t.DAY*.25;const tw=t.townBy('Ashford');P.x=tw.x+40;P.y=tw.y+30;for(let i=0;i<200;i++)t.updateWorld(.016);G.encCool=1e9;
  const d1=run('Ashford');
  const [x,y]=deep[Math.floor(deep.length/3)];park();P.x=x*TILE+8;P.y=y*TILE+8;const ps=[...W.lords.filter(q=>!q.dead).slice(0,8),...t.bandits.slice(0,6)];ps.forEach((q,i)=>{Object.assign(q,{inside:null,fight:null,x:P.x-40+(i%5)*20,y:P.y-30+Math.floor(i/5)*22})});
  const d2=run('a wood with '+ps.length+' parties about you');
  ok(d1<2&&d2<2,'the depth adds '+d1.toFixed(2)+' ms a frame at Ashford and '+d2.toFixed(2)+' ms in a crowded wood (under 2)')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
finally{performance.now=pn;Math.random=r0;try{T.WDEPTH.on=true;T.WDEPTH.ghost.on=true;T.SEEN_FADE.on=true}catch(e){}}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
