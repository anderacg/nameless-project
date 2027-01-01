// A man over an edge in the 3D view, by its own height (js/gfx/ledge3d.js, js/gfx/marchdraw.js MarchEdge; the owner, 2027-01-01:
// "Improve the climbing animation to match with the edge or ledge height rather than fixed 1 animation and make sure the animation is
// not weird climbing in the air").
window.RUN=()=>{const r=Kit.report(),s=document.createElement('script');s.src=WORLD3D.lib;
 s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};s.onload=()=>{try{run(r)}catch(e){r.exc(e)}r.out()};document.body.appendChild(s)};
function run({ok,info}){const t=T,N=t.LEDGE3D,E=t.Ledge3D,V=new THREE.Vector3();
 const near=(H,R,z,y)=>{// how far a point is from the bank: its ground, its face, its top
  const top=z>=0?y-H:Math.hypot(z,y-H),low=z<=-R?y:Math.hypot(z+R,y),L=Math.hypot(R,H),u=Math.max(0,Math.min(1,((z+R)*R+y*H)/(L*L))),face=Math.hypot(z+R-u*R,y-u*H);return Math.min(Math.abs(top),Math.abs(low),face)};
 const inside=(H,R,z,y)=>y<(z>=0?H:z<=-R?0:H*(1+z/R));
 const at=(b,p)=>{b.getWorldPosition(V);return[V.z+p.z,V.y+p.y]};
 // ---- up: something of his on the bank all the way, his body never in it
 const kinds=['hum_guard','spearman','orc_brute','elf_archer'],worst={hold:0,body:0,hand:0,foot:0};let hands14=0,hands5=0,bent=[];
 for(const type of kinds){const rig=new t.Rig3D(t.unitLook({type,id:3}),{detail:1});
  for(const [H,R] of [[5,4],[9,7],[14,8],[14,11],[14,0],[24,8]]){let sig='',hand=0;
   for(let i=0;i<=20;i++){const q=i/20,p=E.path('up',H,q,{},R);rig.act('ledge:up:'+H+':'+R,q);rig.hip.updateMatrixWorld(true);
    const F=rig.legs.map(l=>{const[z,y]=at(l.foot,p);return near(H,R,z,y-l.foot.userData.y)}),A=rig.arms.map(a=>{const[z,y]=at(a.hand,p);return near(H,R,z,y)});
    worst.hold=Math.max(worst.hold,Math.min(...F,...A));const[z,y]=at(rig.hip,p);if(inside(H,R,z,y))worst.body++;
    if(Math.min(...A)<1.2)hand++;if(H===14&&R===8&&type==='hum_guard')sig+=rig.legs[0].thigh.quaternion.x.toFixed(2)}
   if(H===14)hands14=Math.max(hands14,hand);if(H===5)hands5=Math.max(hands5,hand);if(type==='hum_guard')bent.push(sig+hand+':'+H)}}
 info('up: the nearest hold at worst '+worst.hold.toFixed(2)+' figure px off the bank; hands on it '+hands14+' of 21 moments of a face 14 high, '+hands5+' of one 5 high');
 ok(worst.hold<1.6,'going up, a foot or a hand of his is on the ground, the face or the top at every moment (at worst '+worst.hold.toFixed(2)+' figure px off it)');
 ok(worst.body===0,'his body is never inside the bank');
 ok(hands14>=6&&hands5<hands14,'his hands help him up a high one and not up a low one: a step');
 ok(E.knee(14,8)>E.knee(5,4),'the higher it is the later his knee is over its edge');
 // ---- down: clear of the face all the way, landing bent by the height
 {let cut=0,end=null;for(const [H,R] of [[7,6],[14,8],[14,0],[24,8]])for(let i=0;i<=40;i++){const p=E.path('down',H,i/40,{},R),s=p.z<=0?H:p.z>=R?0:H*(1-p.z/R);if(p.y<s-.3)cut++;if(i===40)end=p.y}
  ok(cut===0&&end===0,'going down, his feet never pass through the edge or the face, and he ends on the ground');
  const rig=new t.Rig3D(t.unitLook({type:'hum_guard',id:3}),{detail:1}),dip=H=>{let m=0;for(let i=0;i<=40;i++){rig.act('ledge:down:'+H+':8',i/40);m=Math.max(m,rig.hip.userData.y-rig.hip.position.y)}return m};
  const a=dip(7),b=dip(16);ok(b>a*1.3,'the higher he drops from the deeper his knees take it: '+a.toFixed(1)+' and '+b.toFixed(1)+' figure px')}
 // ---- lowering himself (the owner, 2027-01-01: "Drop down also not only jump right? Imagine heavy armor jumping.")
 {const S=t.ST;ok(E.way(14,E.heavy('hum_guard',S.hum_guard))==='lower'&&E.way(14,E.heavy('spearman',S.spearman))==='down'&&E.way(24,false)==='lower'&&E.way(5,false)==='lower','in plate he lowers himself, in lighter armour he jumps; too high to jump, anyone lowers himself; a low one is a step');
  const g=t.P.gear.body,kind=Object.keys(t.ITEMS).filter(k=>t.ITEMS[k].slot==='body'),plate=kind.find(k=>t.itemArmor(k)==='plate'),light=kind.find(k=>t.itemArmor(k)!=='plate');
  try{t.P.gear.body=plate;const a=E.heavy('hero');t.P.gear.body=light;ok(a&&!E.heavy('hero'),'your hero by the armour worn ('+plate+', '+light+')')}finally{t.P.gear.body=g}
  let off=0,body=0,low=99,fall=0,hand=0;
  for(const type of ['hum_guard','dw_iron','orc_ironjaw'])for(const [H,R] of [[9,7],[14,8],[14,11],[14,0]]){const rig=new t.Rig3D(t.unitLook({type,id:3}),{detail:1});let y0=null;
   for(let i=0;i<=40;i++){const q=i/40,p=E.path('lower',H,q,{},R);rig.act('ledge:lower:'+H+':'+R,q);rig.hip.updateMatrixWorld(true);const sl=(z,y)=>near(H,R?R:0,-z,y);
    const F=rig.legs.map(l=>{const[z,y]=at(l.foot,p);return sl(z,y-l.foot.userData.y)}),A=rig.arms.map(a=>{const[z,y]=at(a.hand,p);return sl(z,y)}),[z,y]=at(rig.hip,p);
    off=Math.max(off,Math.min(...F,...A,sl(z,y)-2.5));if(inside(H,R,-z,y))body++;if(y0!=null)fall=Math.max(fall,y0-y);y0=y;if(H===14&&q<.5)low=Math.min(low,y-H);if(Math.min(...A)<1.2)hand++}}
  info('lowered: most he is off the bank '+off.toFixed(2)+' figure px; his hips '+low.toFixed(1)+' over the edge at the lowest before half way; most they sink in a 40th '+fall.toFixed(2)+'; a hand on it '+hand+' moments');
  ok(off<1.6&&body===0,'lowering himself, a foot, a hand or his seat is on the bank at every moment, his body never in it');
  ok(low<4&&hand>12&&fall<2,'he sits down on the edge, a hand on it, and goes down smoothly: no leap, no fall')}
 // ---- on the land as it is drawn
 const was=E.on;E.on=()=>true;try{
  const k=t.WORLD_BATTLE.sprite/t.WORLD_BATTLE.scale;let L=null;
  const walk=(x,y)=>t.walkTile(Math.floor(y/t.TILE)*t.MW+Math.floor(x/t.TILE));
  for(let ty=8;ty<t.MH-8&&!L;ty++)for(let tx=8;tx<t.MW-8&&!L;tx++){const y=ty*t.TILE+8,x=tx*t.TILE,d=t.liftAt(x+8,y)-t.liftAt(x-8,y);if(d<6)continue;
   let good=true;for(let s=-36;s<=36&&good;s+=2)good=walk(x+s,y)&&!t.marchGraded(x+s,y)&&!t.marchOnBridge(x+s,y)&&Math.abs(t.land3(x+s,y)-(s<-10?t.liftAt(x-36,y):s>10?t.liftAt(x+36,y):t.land3(x+s,y)))<.01;if(good)L={x,y,h:d}}
  ok(!!L,'the land has an open edge to climb'+(L?', '+L.h+' px high':''));
  if(L)for(const up of [1,-1])for(const type of ['hum_guard','spearman','hum_knight']){
   const u={id:7,type,x:L.x-up*24,y:L.y,walking:true,walk:0,dir:up>0?0:Math.PI},S=t.ST[type];let sunk=0,air=0,jump=0,edge=0,px=null,py=null,late=0,pose=0,hi=0;
   for(let i=0;i<=110;i++){u.x=L.x-up*24+up*i*.5;t.Time.t+=.03;const A=t.MarchEdge.of(u),x=u.x+(A.dx||0),y=t.up3(u.x,u.y)+A.dy,g=t.land3(x,u.y+(A.dz||0));
    if(A.edge){edge++;hi=Math.max(hi,A.edge.h)}else{if(Math.abs(y-g)>.2)air++;if(i>95||i<20)if(t.marchSlope3(u))pose++}
    if(up>0?y<g-3.2:y<g-.6)sunk++;if(px!=null)jump=Math.max(jump,Math.hypot(x-px,y-py));px=x;py=y;if(i===110)late=Math.abs(A.dx||0)}
   const who=(S.mounted?'a rider':E.heavy(type,S)?'a man in plate':'a light man')+(up>0?' up':' down');
   info(who+': '+edge+' steps of the move, '+hi.toFixed(1)+' figure px high; most he is moved in a half-px step '+jump.toFixed(1)+' px');
   ok(S.mounted?edge===0:edge>6&&Math.abs(hi-L.h/k)<1.5,who+(S.mounted?' goes on his mount\'s feet':' climbs or drops by this edge\'s own height'));
   ok(air===0&&sunk===0,who+' stands on the land as it is drawn, not over it nor in it ('+air+', '+sunk+')');
   ok(late<.3&&pose===0&&jump<(S.mounted?2:2.6),who+' is where he walks again after, no climbing on level ground, no jump on the way')}
  // (stopped half way up, he goes on with it; turned back, he leaves it)
  if(L){const go=()=>{const u={id:7,type:'hum_guard',x:L.x-24,y:L.y,walking:true,walk:0,dir:0};for(let i=0;i<100&&!(u._edge&&u._edge.s/u._edge.span>.4);i++){u.x+=.5;t.Time.t+=.03;t.MarchEdge.of(u)}return u};
   const a=go();ok(!!a._edge,'he is on his way up');for(let i=0;i<60;i++){t.Time.t+=.05;t.MarchEdge.of(a)}ok(!a._edge&&!a._lag,'stopped half way, he finishes it and does not hang there');
   const b=go();for(let i=0;i<50;i++){b.x-=.5;t.Time.t+=.03;t.MarchEdge.of(b)}ok(!b._lag&&!(b._edge&&b._edge.h>0),'turned back, he leaves it')}
 }finally{E.on=was}
}
