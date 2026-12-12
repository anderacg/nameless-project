'use strict';
// Up on the walls in peace (scene/battlements.js WallWalk; the owner, 2026-12-12: "Normally, Can we go up to the battlement?", yes):
// a walled holding walked on foot has stairs up the inside of its walls, each reached from the gate you came in by, on ground of
// its own (shut to walkers, no door or keeper on it); at a stair's foot E (or a tap) takes you up it, onto the wall walk at its
// height, and you walk it with the keys or a tap (no talk to the streets' folk from up there, your retinue waits below); at its
// head E takes you down to the foot again; a tap on the streets takes you down and on to it; a sentry up there has a word for you.
// None in a holding with no walls, none with them off.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,X=t.BATTLEMENTS,on0=X.on,TL=t.TILE;
 const run=(s,f)=>{for(let k=0;k<s*10&&!(f&&f());k++)t.updateScene(.1)};
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  const walk=z=>{G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;P.x=z.x;P.y=z.y;t.enterTown(z);t.enterScene(z);t.sceneCv(G.scene);return G.scene};
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0),open=t.TOWNS.filter(z=>t.wallOf(z)===0);
  // ---- its stairs
  const most={};{const bad=[];let n=0;
   for(const z of walled){const S=walk(z),w=S.walls;if(!w||!w.stairs.length){bad.push(z.name+' none');continue}n+=w.stairs.length;most[z.name]=w.stairs.filter(c=>!c.side&&!w.beats[c.b].ward).length;
    const sx=Math.floor(S.start.x/TL),sy=Math.floor((S.start.y-1)/TL);
    for(const c of w.stairs){const fx=Math.floor(c.foot.x/TL),fy=Math.floor((c.foot.y-1)/TL);
     if(!(fx===sx&&fy===sy)&&!t.scenePath(S,sx,sy,fx,fy))bad.push(z.name+' foot out of reach');
     if(c.span.some(i=>S.tiles[i]!==t.S_SOLID))bad.push(z.name+' its ground open');
     if(S.blds.some(b=>b.door&&c.span.includes(b.door[1]*S.W+b.door[0])))bad.push(z.name+' on a door');
     if(!(c.z>0&&Math.abs(w.pos(c.b,c.s).z-c.z-(c.lf||0))<1))bad.push(z.name+' head not at the walk ('+c.z+')')}
    {const cnt=a=>a.reduce((n,v)=>n+v,0),was=cnt(t.WallWalk.reach({...S,tiles:S.lay.tiles})),now=cnt(t.WallWalk.reach(S)),shut=w.stairs.reduce((n,c)=>n+c.span.length,0);if(now!==was-shut)bad.push(z.name+' cuts off '+(was-shut-now)+' tiles')}
    if(S.npcs.concat(S.folk).some(o=>w.stairs.some(c=>c.span.includes(Math.floor((o.y-1)/TL)*S.W+Math.floor(o.x/TL)))))bad.push(z.name+' someone on its stair')}
   ok(!bad.length,'every walled holding has stairs up its walls ('+n+' at '+walled.length+'), each foot reached from the gate, its ground its own and nothing cut off by it, at the walk’s height'+(bad.length?': '+bad.slice(0,5).join('; '):''))}
  {const z=open[0];ok(!z||!walk(z).walls,'none where there are no walls'+(z?' ('+z.name+')':''))}
  // ---- up, along, down (the holding with the most stairs)
  const z=walled.filter(q=>most[q.name]&&walk(q).walls.beats.some(B=>B.hid.some(Boolean))).sort((a,b)=>(most[b.name]||0)-(most[a.name]||0))[0],S=walk(z),w=S.walls,p=S.p,c=w.stairs[0];
  p.x=c.foot.x;p.y=c.foot.y;const pr=t.WallWalk.prompt(S);
  ok(pr&&pr.k==='up'&&pr.st===c,'at a stair’s foot: E climbs it ('+t.WallWalk.label(pr||{k:'up'})+', at '+z.name+': the most stairs of a ring with towers)');
  S.esc=[{esc:true,type:'footman',x:p.x-12,y:p.y,dir:1,t:0,moving:false,ph:0}];const esc0=(S.esc||[]).map(e=>e.x+','+e.y).join();t.sceneUse();ok(p.on&&p.on.k==='climb','E: you climb');
  run(X.climb*.5);const mid=p.z;run(X.climb);const h=w.pos(c.b,c.s);
  ok(mid>0&&p.on&&p.on.k==='walk'&&p.on.b===c.b&&Math.abs(p.x-h.x)<1&&Math.abs(p.y-p.z-(h.y-h.z))<1,'half way up you are on its steps ('+Math.round(mid)+' px up), then on the walk at its height ('+Math.round(h.z)+' px)');
  ok(!t.sceneNear(S),'up there, no talk with the streets');
  {const s0=p.on.s,x0=p.x,B=w.beats[c.b],way=h.tx>=0?'d':'a',k0=Math.abs(h.tx)>.5;G.keys[way]=true;run(.6);G.keys[way]=false;
   ok(k0&&p.on&&p.on.k==='walk'&&p.on.b===c.b&&Math.abs(p.on.s-s0)>8&&Math.abs(p.x-x0)>8&&B.len>0,'the keys walk you along it ('+Math.round(Math.abs(p.on.s-s0))+' px) and keep you on it')}
  {const up=p.on.s;G.keys.s=true;run(.5);G.keys.s=false;ok(p.on&&Math.abs(p.on.s-up)<1,'straight off it: you stay on the walk')}
  ok((S.esc||[]).map(e=>e.x+','+e.y).join()===esc0,'your retinue waits below');
  {const hb=w.beats.findIndex(B=>B.hid.some(Boolean)),B=w.beats[hb],k=B?B.hid.findIndex(Boolean):-1,o0={...p.on};if(B){w.put(p,hb,(B.L[k]+B.L[k+1])/2)}
   ok(B&&p.hid,'through a tower by its walk doors: you show faint inside it');p.on=o0;w.put(p,o0.b,o0.s)}
  // (back to its head, down)
  {p.go=[{k:'s',s:c.s}];run(3,()=>!p.go.length);const d=t.WallWalk.prompt(S);ok(d&&d.k==='down'&&d.st===c,'at its head: E goes down');
   t.sceneUse();run(X.climb+.5);ok(!p.on&&Math.hypot(p.x-c.foot.x,p.y-c.foot.y)<TL&&!p.z,'and you stand at its foot again')}
  // ---- by a tap: onto the walk from the streets, then down and on
  {const cam=()=>t.sceneCam(S),Z=t.SCENE_ZOOM,tap=(x,y)=>{const q=cam();t.sceneClick((x-q.x)*Z,(y-q.y)*Z)},B=w.beats[c.b],s=t.clamp(c.s+(h.tx>=0?24:-24),0,B.len),q=w.pos(c.b,s);
   p.x=c.foot.x;p.y=c.foot.y+TL*2;if(!t.sceneFree(S,p.x,p.y)){p.x=c.foot.x;p.y=c.foot.y}
   tap(q.x,q.y-q.z);run(12,()=>p.on&&p.on.k==='walk'&&!(p.go&&p.go.length));
   ok(p.on&&p.on.k==='walk'&&Math.abs(p.on.s-s)<2,'a tap on the walk from the streets: you go up by its stair and along to it');
   const to=S.walk[0],gx=(to[0]+.5)*TL,gy=(to[1]+1)*TL-3;tap(gx,gy);run(40,()=>!p.on&&!(p.path&&p.path.length)&&!(p.go&&p.go.length));
   ok(!p.on&&Math.hypot(p.x-gx,p.y-gy)<TL*1.5,'a tap on the streets from up there: down by the stair and on to it ('+Math.round(Math.hypot(p.x-gx,p.y-gy))+' px off)')}
  // ---- a sentry's word
  {p.x=c.foot.x;p.y=c.foot.y;t.sceneUse();run(X.climb+.5);const m={sentry:true,x:p.x+6,y:p.y,z:p.z,dir:1,ph:0},s0=S.sentries;S.sentries=[m];
   {const B=w.beats[c.b],far=v=>Math.min(...w.stairs.filter(o=>o.b===c.b).map(o=>Math.abs(w.gap(c.b,v,o.s))));let v=0;for(let k=0;k<=B.len;k+=2)if(far(k)>far(v))v=k;p.on.s=v;w.put(p,c.b,v);m.x=p.x+6;m.y=p.y;m.z=p.z}
   const pr3=t.WallWalk.prompt(S);if(pr3)t.WallWalk.use(S,pr3);const html=document.getElementById('panel').innerHTML;S.sentries=s0;
   ok(pr3&&pr3.k==='sentry'&&X.say.some(l=>html.includes(l.slice(0,12)))&&/Back to the walls/.test(html),'beside a sentry up there: E, a word with him, and back to the walls');t.act('scene-back')}
  // ---- by an east or west stretch: a curtain with none on its north ones (rock under them all: Karn Hold on world 1)
  {const sides=walled.filter(q=>{const w=walk(q).walls;return w&&w.stairs.some(c=>c.side)}),z=sides[0],S=z&&walk(z),w=S&&S.walls,c=w&&w.stairs.find(c=>c.side),p=S&&S.p;
   ok(sides.length===1&&z.name==='Karn Hold'&&w.stairs.every(c=>c.side&&!w.beats[c.b].ward),'stairs by the east and west stretches only where its north ones take none: '+(z?z.name+' ('+w.stairs.length+')':'none'));
   if(c){p.on=null;p.x=c.foot.x;p.y=c.foot.y;const pr=t.WallWalk.prompt(S);t.sceneUse();run(X.climb*.5);const mid=p.z,my=p.y;run(X.climb);const h=w.pos(c.b,c.s);
    ok(pr&&pr.st===c&&mid>0&&my<c.foot.y-TL&&p.on&&p.on.k==='walk'&&Math.abs(p.y-p.z-(h.y-h.z))<1,'up one: north up its steps ('+Math.round(mid)+' px up half way), onto the walk at its height');
    t.sceneUse();run(X.climb+.5);ok(!p.on&&Math.hypot(p.x-c.foot.x,p.y-c.foot.y)<TL,'and down to its foot')}}
  // ---- off
  X.on=false;{const S2=walk(z);ok(!S2.walls,'BATTLEMENTS.on false: no stairs')}
 }finally{X.on=on0;for(const k in G.keys)G.keys[k]=false}
});
