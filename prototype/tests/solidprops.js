'use strict';
// Boulders and fallen logs have a collision (the owner, 2026-12-22: "Make boulders and logs have collision. Some small items may be
// able to cross-over"): each stands as discs of a tree trunk's own room (world/ground.js solidDiscs; MARCH_FOOT.trunk rock, log),
// so the trunks' rule holds them (world/march.js trunkHold; tests/treetrunks.js): a boulder a round room of its width's share, a
// log a row along it, each where its view draws it (the 3D view's log as its model is turned). A stone, a stump, a bush, ferns
// and the rest are stepped over.
Kit.suite(({ok,info})=>{
 const t=T,TL=t.TILE,WA=t.WorldArt,WG=t.WorldGround,P=t.P,X=t.MARCH_FOOT.trunk,r=X.r,N=[];
 const paint=(x0,y0,x1,y1)=>{for(let cy=Math.floor(y0/t.CHUNK);cy<=Math.floor(y1/t.CHUNK);cy++)for(let cx=Math.floor(x0/t.CHUNK);cx<=Math.floor(x1/t.CHUNK);cx++)WA.chunk(cx,cy)};
 const recAt=(x,y)=>WA.chunks.get(Math.floor(y/t.CHUNK)*WA.cols+Math.floor(x/t.CHUNK));
 const in3D=fn=>{const on=t.WORLD3D.on,st=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='ready';try{return fn()}finally{t.WORLD3D.on=on;t.World3D.state=st}};
 const near=(x,y)=>WG.trunksNear(x,y,8,N)?Math.hypot(N[0]-x,N[1]-y):9,inside=(x,y)=>WG.trunksNear(x,y,r-.001,N)>0;
 // (open walkable land near where the game begins: a 30 x 10 tile strip with no water, rock or holding on it)
 const open=()=>{const W=30,H=10,bad=(x,y)=>{const k=t.tAt(x,y);return k===t.T_WATER||k===t.T_MOUNT||t.occAt(x,y)>0||!t.walkAt(x*TL+8,y*TL+8)};
  const px=Math.floor(P.x/TL),py=Math.floor(P.y/TL);for(let d=0;d<120;d++)for(let ty=Math.max(4,py-d);ty<=Math.min(t.MH-H-4,py+d);ty++)for(let tx=Math.max(4,px-d);tx<=Math.min(t.MW-W-4,px+d);tx++){
   if(Math.max(Math.abs(tx-px),Math.abs(ty-py))!==d)continue;let okp=true;for(let y=0;y<H&&okp;y++)for(let x=0;x<W&&okp;x++)if(bad(tx+x,ty+y))okp=false;if(okp)return[tx,ty+(H>>1)]}return null};
 const start=()=>{Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;const [tx,ty]=open(),x=tx*TL+40,y=ty*TL+8;Kit.goTo(x,y);paint(x-200,y-200,x+600,y+200);return{x,y,tx,ty}};
 let W=start();const c=recAt(W.x,W.y),fr=c.fr||1,k=1/fr;
 // (the land's own: what the painter put there)
 {const kinds={};let discs=0,stood=0;for(const q of WA.chunks.values())if(WG.stood(q)){stood++;discs+=WG.trunksOf(q).X.length;for(const p of q.props)kinds[p.kind]=(kinds[p.kind]||0)+1}
  info('painted land round the strip (tile '+W.tx+','+W.ty+'; '+stood+' chunks at '+fr+' fine px): '+Object.entries(kinds).map(([a,b])=>b+' '+a).join(', ')+'; '+discs+' discs of '+r+' px that block');
  let miss=0,n=0;for(const q of WA.chunks.values())if(WG.stood(q))for(const p of q.props)if(p.s&&(p.kind==='rock'||p.kind==='log')){n++;const L=[];t.solidDiscs(q,p,2,L);if(!L.length||!inside(L[0],L[1]))miss++}
  ok(!miss,'each boulder and log the painter put there blocks where it lies ('+n+' of them)'+(miss?': '+miss+' not':''))}

 // --- set by hand on the strip's chunk: (x, y) from its middle ---
 const ox=Math.floor(W.x)+60.25,oy=Math.floor(W.y)+.25,keep=new Map();for(const q of WA.chunks.values())keep.set(q,q.props);
 // (with the painter's own pictures: a boulder w fine px wide, log v)
 const FL=t.PX.flora,pic=(o,x,y,kind,low)=>({x:ox+x,y:oy+y,s:o.img,ax:o.ax,ay:o.ay,kind,low:!!low}),rock=(x,y,w)=>pic(FL.boulderPic(1,w,0),x,y,'rock'),log=(x,y,v)=>pic(FL.logPic(10+v,v),x,y,'log',true);
 const set=L=>{for(const q of WA.chunks.values())q.props=q===recAt(ox,oy)?L:[]};
 const walk=(a,b,id=2,secs=14,spd=12)=>{const M={x:ox+a[0],y:oy+a[1],id},m={},bx=ox+b[0],by=oy+b[1];let now=0,min=9,len=0,met=0;
  for(let i=0;i<secs*30;i++){const dx=bx-M.x,dy=by-M.y,d=Math.hypot(dx,dy);if(d<.3)return{t:now,min,len,met};const wx=M.x,wy=M.y,l=Math.min(d,spd/30);M.x+=dx/d*l;M.y+=dy/d*l;
   if(t.trunkHold(M,m,wx,wy,now))met++;len+=Math.hypot(M.x-wx,M.y-wy);now+=1/30;if(!(m.byTree&&m.byTree.free))min=Math.min(min,near(M.x,M.y))}
  return{t:null,min,len,met}};
 const say=o=>(o.t==null?'never there':o.t.toFixed(2)+' s')+', '+o.len.toFixed(1)+' px walked, nearest a disc\'s heart '+o.min.toFixed(2)+' px';
 // (the room a shape fills: every point within in of its heart blocked, none past out)
 const room=(cx,cy,R)=>{let hole=0,over=0;for(let y=-7;y<=7;y+=.25)for(let x=-7;x<=7;x+=.25){const d=Math.hypot(x,y),b=inside(cx+x,cy+y);if(d<R-.35&&!b)hole++;if(d>R+.01&&b)over++}return{hole,over}};
 try{
  // a boulder: its room its width's share, behind its picture's foot on the 2D map
  const w=20,R=Math.max(r,Math.min(X.rock.most,w*k*X.rock.k)),cy=-R*X.rock.back;set([rock(0,0,w)]);
  {const o=room(ox,oy+cy,R);ok(!o.hole&&!o.over&&R>r,'a boulder '+(w*k).toFixed(1)+' px wide blocks a round room of '+R.toFixed(2)+' px ('+X.rock.k+' of its width), no hole in it and nothing past it, '+(-cy).toFixed(2)+' px behind its picture\'s foot'+(o.hole||o.over?': '+o.hole+' holes, '+o.over+' past':''))}
  const free=24/12,a=walk([-12,cy],[12,cy],2),b=walk([-12,cy],[12,cy],3),s=walk([-12,cy+R+.3],[12,cy+R+.3]);
  ok(a.t!=null&&b.t!=null&&a.min>=r-.03&&b.min>=r-.03&&a.t<free+2&&b.t<free+2,'walking dead on at it, he goes round it and on: '+say(a)+'; '+say(b)+' (straight: '+free.toFixed(2)+' s)');
  ok(s.t!=null&&!s.met&&Math.abs(s.len-24)<.31,'and beside it, '+.3+' px past its room, he walks straight on: '+say(s));
  {const q=t.trunkOff({x:ox+.2,y:oy+cy+.1});ok(!inside(q.x,q.y),'a place inside a boulder is moved out of it ('+Math.hypot(q.x-ox,q.y-oy-cy).toFixed(2)+' px from its heart)')}
  {const big={x:ox+30,y:oy,kind:'rock',s:{width:60*fr+4}},L=[];t.solidDiscs(c,big,2,L);const far=Math.max(...L.map((v,i)=>i&1?0:Math.hypot(v-big.x,L[i+1]-(big.y-X.rock.most*X.rock.back))));
   ok(Math.abs(far+r-X.rock.most)<1e-6,'the biggest boulder\'s room is '+X.rock.most+' px at most (one 60 px wide: '+(far+r).toFixed(2)+')')}
  // a fallen log on the 2D map: a row along its picture's slope
  for(const v of [5,3]){const lie=t.PX.flora.logLie(v),n=10+v,half=n*k/2,an=Math.atan(lie.sl),ux=Math.cos(an),uy=Math.sin(an),ly=-lie.d*k/2;set([log(0,0,v)]);
   let hole=0;for(let u=-half+.4;u<=half-.4;u+=.2)if(!inside(ox+ux*u,oy+ly+uy*u))hole++;
   ok(!hole&&!inside(ox+ux*(half+r),oy+ly+uy*(half+r))&&!inside(ox-uy*(r+.05),oy+ly+ux*(r+.05)),'a log '+(2*half).toFixed(1)+' px long (slope '+lie.sl+') blocks all along it, not past its ends nor '+r+' px to its side');
   const x=walk([-uy*-10,ly+ux*-10],[-uy*10,ly+ux*10],2),e=walk([ux*(half+r+.6)+uy*10,ly+uy*(half+r+.6)-ux*10],[ux*(half+r+.6)-uy*10,ly+uy*(half+r+.6)+ux*10]);
   ok(x.t!=null&&x.min>=r-.03&&x.len>20.5&&x.t<20/12+2.5,'walking across its middle, he goes round its end: '+say(x));
   ok(e.t!=null&&!e.met,'and past its end he walks straight on: '+say(e))}
  // a log hard by a tent (a march's ground refuses him the spots past its near end): round its other end, not held in the nook
  {set([log(0,0,5)]);const T=WG.trunksOf(recAt(ox,oy));let e=0;for(let i=1;i<T.X.length;i++)if(T.X[i]>T.X[e])e=i;const ex=T.X[e],ey=T.Y[e],wall=ex+.8;
   const nav={clear:(m,p)=>p.x<=wall,stand:()=>true,dip:()=>false},M={x:ex+.4,y:ey-6,id:2},m={},bx=ex+.4,by=ey+8;let now=0,at=null,past=0,through=false;
   for(let i=0;i<10*30;i++){const dx=bx-M.x,dy=by-M.y,d=Math.hypot(dx,dy);if(d<.3){at=now;break}const wx=M.x,wy=M.y,l=Math.min(d,12/30);M.x+=dx/d*l;M.y+=dy/d*l;
    t.trunkHold(M,m,wx,wy,now,nav);if(!nav.clear(m,M)){M.x=wx;M.y=wy}if(M.x>wall+1e-6)past++;if(m.byTree&&m.byTree.free)through=true;now+=1/30}
   ok(at!=null&&!past&&!through,'a log hard by a tent: he who slides along it to the tent goes round its other end ('+(at==null?'never there':at.toFixed(2)+' s')+(through?', let through it':'')+'; held '+X.most+' s and let through it before)')}
  // the 3D view's: the boulder about its foot, the log as its model is turned
  set([rock(0,0,w),log(20,0,6)]);const T2=WG.trunksOf(recAt(ox,oy));
  in3D(()=>{const T3=WG.trunksOf(recAt(ox,oy)),o=room(ox,oy,R),an=t.PropBatch3D.logTurn(ox+20,oy,6),half=16*k/2;let hole=0;for(let u=-half+.4;u<=half-.4;u+=.2)if(!inside(ox+20+Math.cos(an)*u,oy+Math.sin(an)*u))hole++;
   ok(T3!==T2&&T3.view===3&&!o.hole&&!o.over,'in the 3D view the boulder\'s room is about its foot, where its model stands');
   ok(!hole&&Math.abs(Math.sin(an))>.3,'and the log lies as its model is turned ('+Math.round(an*180/Math.PI)+'° round), blocked all along it')});
  ok(WG.trunksOf(recAt(ox,oy)).view===2&&!room(ox,oy+cy,R).hole,'back on the 2D map they block as its picture has them');
  // small things: stepped over
  const small=['stone','stump','bush','fern','mushroom','flowers','bones','agave','reeds','lily'];set(small.map((kd,i)=>pic(FL.stonePic(4,i),i*3-13,0,kd,true)));
  const sm=walk([-20,0],[20,0]);ok(WG.trunksOf(recAt(ox,oy)).X.length===0&&sm.t!=null&&!sm.met,'a stone, a stump, a bush, ferns and the other small things block nothing: he walks over them ('+small.length+' kinds: '+say(sm)+')');
  // across a chunk's edge: a boulder at the edge is met from the next chunk
  {const q=recAt(ox,oy),ex=q.cx*t.CHUNK+.5,ey=q.cy*t.CHUNK+100;q.props=[rock(ex-ox,ey-oy,w)];
   ok(inside(ex-R+.5,ey+cy)&&recAt(ex-R+.5,ey)!==q,'a boulder on its chunk\'s edge blocks on the next chunk\'s land too')}
  // an army through boulders and logs
  const field=[];for(let i=0;i<10;i++){field.push(rock(30+i*14,-12+(i*37%24),11+i%4*3));field.push(log(36+i*14,-10+(i*53%22),i%8))}
  const marched=X.march,march=on=>{W=start();X.on=on;X.march=true;try{set(field);P.troops={hum_foot:20,hum_bow:10};delete P.army.march;const a=t.MarchArmy.of(P);a.ground=null;
    const o={in:0,manSteps:0,stuck:0,flown:0},last=new Map();let time=0;
    for(let i=0;i<840;i++){if(i<600)P.x+=.4;a.step(1/30);time+=1/30;for(const u of a.units){if(u.dead)continue;o.manSteps++;const fl=u.byTree&&u.byTree.free;if(fl)o.flown++;if(!fl&&i>1&&near(u.x,u.y)<r-.05)o.in++;
      let q=last.get(u);if(!q)last.set(u,q={x:u.x,y:u.y,t:time});if(Math.hypot(u.x-q.x,u.y-q.y)>.5||!u.goal||Math.hypot(u.goal.x-u.x,u.goal.y-u.y)<=2||i>=600){q.x=u.x;q.y=u.y;q.t=time}else if(time-q.t>4){o.stuck++;q.t=time}}}
    o.n=a.units.length;o.left=a.units.filter(u=>!u.dead&&u.goal&&Math.hypot(u.x-u.goal.x,u.y-u.goal.y)>2).length;return o}finally{X.on=true;X.march=marched}};
  const off=march(false),on=march(true);info('an army of '+on.n+' through 10 boulders and 10 logs: before '+off.in+' of '+off.manSteps+' man-steps in one ('+(100*off.in/off.manSteps).toFixed(1)+'%), now '+on.in+'; let through '+on.flown+', stuck '+on.stuck+', off their places after '+on.left+' ('+off.left+' before)');
  ok(off.in>0&&on.in===0,'before, its men walked through them; now none is in one at any step');
  ok(on.stuck===0&&on.flown<on.manSteps/200&&on.left<=off.left+2,'none is stuck, few are let through, and halted its men come to their places as before');
 }finally{for(const [q,p] of keep)q.props=p}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
