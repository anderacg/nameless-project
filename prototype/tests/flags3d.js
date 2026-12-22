'use strict';
/* flags as models (gfx/flags3d.js, the owner, 2026-12-22: "Can you make flag 3d?"): the 2D cloth cut by the same rows and device
   after the refactor, every shape and device a sheet in its parts (field, ink, gilt), a wave's shapes (its hoist still, its fly
   moving), a kind of flag one draw whatever its count, a planted flag at its place and height, a carried one at a man's back (a
   realm's banner hung from a crossbar), a flag spear in a marcher's hand, a cloth never edge on to the camera, the pictures'
   drawers handing over in the 3D view only, and no draw of Math.random */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const Q=WORLD3D.units,kept={...Q},was=ctx,now=World3D.now,V0=World3D.V,on=FLAGS3D.on,R0=Math.random;
    try{run(r)}catch(e){r.exc(e)}finally{Object.assign(Q,kept);ctx=was;delete ctx.__tape;World3D.now=now;World3D.V=V0;FLAGS3D.on=on;Math.random=R0}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,F3=FLAGS3D,gl=new T.WebGLRenderer({preserveDrawingBuffer:true});gl.setSize(160,96);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200);scene.add(new T.AmbientLight(0xffffff,3));cam.updateMatrixWorld(true);
  const V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},F=new Flags3D(V,scene,null,cam),v=new T.Vector3(),M4=new T.Matrix4();
  const kinds=['banner','rag','pennant','trade'],devs=[null,...Object.keys(BANNER_DEV)],sizes={pole:BANNER,battle:BATTLE_BANNER,march:MARCH_BANNER,hall:flagSizes(HOLD_FLAG)};
  const n=key=>F.groups.get(key)?.n||0,at=(key,i=0)=>{F.groups.get(key).mesh.getMatrixAt(i,M4);return v.setFromMatrixPosition(M4).toArray()},near=(a,b,e=1e-6)=>a.every((x,i)=>Math.abs(x-b[i])<=e);

  // ---- the 2D cloth: cut by the rows and the device the models use
  {const Q=BANNER,[cw,ch]=Q.cloth.banner,px=new Set(),rows=new Set(),cols=new Set();bannerCloth((x,y)=>{px.add(x+','+y);cols.add(x)},0,0,{k:'banner',col:'#3466c0',dev:null},0,Q.cloth,1,Q);
   for(let i=0;i<cw;i++)for(const [r0,r1] of bannerRows('banner',i,cw,ch,0,Q.notch))for(let y=r0;y<=r1;y++)rows.add(i+','+y);
   r.ok(px.size>cw*ch/2&&px.size===rows.size&&cols.size===cw,'a 2D banner\'s cloth is its rows\' px, each once: '+px.size+' in '+cw+' columns');
   const tails=kinds.map(k=>{const [w,h]=Q.cloth[k];let c=0;for(let i=0;i<w;i++)for(const [r0,r1] of bannerRows(k,i,w,h,0,Q.notch))c+=r1-r0+1;return c/(w*h)});
   r.ok(tails.every(t=>t>.4&&t<=1)&&tails[2]<tails[0],'each shape its own cut: '+kinds.map((k,i)=>k+' '+tails[i].toFixed(2)).join(', '));
   const d=bannerDevice({k:'banner',col:'#3466c0',dev:devs[1]},cw,ch,Q),none=bannerDevice({k:'banner',col:'#3466c0',dev:null},cw,ch,Q);
   r.ok(d&&d.T&&d.i0>=0&&d.r0>=0&&d.i0+d.T[0].length<=cw&&!none,'a device sits inside its field; none without one')}

  // ---- every shape, device and size: a sheet in its parts
  {const M=new FlagModel3D(),bad=[];let shapes=0,inked=0,gilt=0;
   for(const q in sizes)for(const k of kinds)for(const dev of devs){if(k==='pennant'&&dev==='coin')continue;const Q=sizes[q],s=F.shape({k,col:'#3466c0',dev},Q),C=M.cells(s.S),[cw,ch]=Q.cloth[k]||Q.cloth.banner,seen=new Set(C.map(c=>c[0]+','+c[1]));
    shapes++;if(s.ink)inked++;if(s.gilt)gilt++;
    if(!C.length||seen.size!==C.length||C.some(c=>c[0]<0||c[0]>=cw||c[1]<0||c[1]>=ch||c[2]<0||c[2]>2)||!C.some(c=>c[2]===0)||F.shape({k,col:'#a02020',dev},Q)!==s)bad.push(q+':'+k+':'+dev)}
   r.ok(!bad.length&&shapes===Object.keys(sizes).length*(kinds.length*devs.length-1),'every shape, device and size cuts a cloth, a cell once, a colour apart sharing it: '+(bad.slice(0,4).join()||shapes));
   r.ok(inked>shapes/3&&gilt>=devs.length,'devices are ink, a trade flag\'s coin gilt: '+inked+' inked, '+gilt+' gilt');
   const H=F.shape({k:'banner',col:'#3466c0',dev:devs[1]},BATTLE_BANNER,true),C=M.cells(H.S),W=BATTLE_BANNER.hang;
   r.ok(H.S.k==='hang'&&H.gilt&&H.ink&&C.some(c=>c[1]===W.h&&c[2]===2)&&C.filter(c=>c[0]===0&&c[1]<W.h).every(c=>c[2]===2),'a hung banner: gold trim at its sides and foot, a fringe under it, its device inside')}

  // ---- a wave's shapes
  {const s=F.shape({k:'banner',col:'#3466c0',dev:null},BANNER),[cw]=BANNER.cloth.banner,G=[];
   for(let f=0;f<F3.frames;f++){const m=new FlagModel3D();m.cloth(s.S,0,f);G.push(m.sheet())}
   const P=G.map(g=>g.attributes.position),x0=F3.pole.r,hoist=P.map(p=>{let z=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x0)<1e-6)z=Math.max(z,Math.abs(p.getZ(i)));return z});
   const fly=P.map(p=>{let z=-9;for(let i=0;i<p.count;i++)if(p.getX(i)>x0+cw-1.01)z=Math.max(z,p.getZ(i));return z}),span=Math.max(...fly)-Math.min(...fly);
   r.ok(P.every(p=>p.count===P[0].count&&p.count>0)&&new Set(fly.map(z=>z.toFixed(3))).size>=F3.frames/2,F3.frames+' shapes of one cloth, the same corners moved');
   r.ok(hoist.every(z=>z<=F3.faces[0]+1e-6)&&span>F3.wave.amp,'its hoist stays at its pole, its fly swings '+span.toFixed(1)+' px');
   const N=G[0].attributes.normal;let lit=true;for(let i=0;i<N.count;i++)if(!(N.getY(i)>.5))lit=false;r.ok(lit,'both its sides face the sky: lit alike whichever way it flies');
   F.begin(0);const f0=F.f;F.begin(F3.beat*3+.001);const f3=F.f;F.begin(F3.beat*(F3.frames+1)+.001);
   r.ok(f0===0&&f3===3&&F.f===1,'every flag on the clock\'s one shape, round again after '+F3.frames)}

  // ---- planted
  {const b={k:'banner',col:'#3466c0',dev:devs[1]},s=F.shape(b,BANNER),plain=F.shape({...b,dev:null},BANNER),kids=()=>scene.children.length;
   F.begin(0);F.plant(b,BANNER,18,100,5,200,7,1);F.end();const k0=s.keys[0],one=kids();
   r.ok(n('pole|18')===1&&near(at('pole|18'),[100,5,200])&&n(k0[0])===1&&near(at(k0[0]),[100,22,200])&&n(k0[1])===1&&!n(k0[2]),'a planted flag: its pole on its foot, its cloth a px under its top, its device with it');
   const c=F.groups.get(k0[0]).mesh.instanceColor,i1=F.groups.get(k0[1]).mesh.instanceColor,want=new T.Color(PX.ramp(b.col)[1]),ink=new T.Color(devInk(b.col).D[0]);
   r.ok(near([c.getX(0),c.getY(0),c.getZ(0)],want.toArray(),1e-5)&&near([i1.getX(0),i1.getY(0),i1.getZ(0)],ink.toArray(),1e-5),'its field its realm\'s colour as the 2D cloth has it, its device its ink');
   F.begin(0);for(let i=0;i<20;i++)F.plant(b,BANNER,18,100+i*9,5,200,i,1);F.end();
   r.ok(n('pole|18')===20&&n(k0[0])===20&&kids()===one,'twenty of a kind: the same '+(one-1)+' draws');
   F.begin(0);F.plant({...b,dev:null},BANNER,18,0,0,0,0,2);F.end();const kp=plain.keys[0];
   r.ok(!n(k0[0])&&!F.groups.get(k0[0]).mesh.visible&&n(kp[0])===1&&!plain.ink&&near(at(kp[0]),[0,34,0]),'a flag gone is hidden; a plain one has no device; a bigger px, a taller pole');
   F.begin(0);F.plant({k:'trade',col:'#c0a030',dev:'coin'},BANNER,12,0,0,0,0,1);F.end();const tr=F.shape({k:'trade',col:'#c0a030',dev:'coin'},BANNER);
   r.ok(tr.gilt&&n(tr.keys[0][2])===1,'a caravan\'s flag carries its coin')}

  // ---- never edge on
  {const e=cam.matrixWorld.elements,side=a=>Math.abs(Math.cos(a)*e[0]-Math.sin(a)*e[2])/Math.hypot(e[0],e[2]),A=[0,.3,Math.PI/2,Math.PI/2+.1,-Math.PI/2,Math.PI,2.2,4];
   r.ok(A.every(a=>side(F.shown(a))>=F3.show-1e-6)&&F.shown(0)===0&&F.shown(Math.PI)===Math.PI,'a cloth shows the camera '+F3.show+' of its width at the least; one flown across is left as it flies');
   const b={k:'rag',col:'#8a2a2a',dev:null},s=F.shape(b,BANNER),turned=[];
   for(const seed of [0,1,2,3,4,5,6,7]){F.begin(0);F.plant(b,BANNER,18,0,0,0,seed,1);F.end();F.groups.get(s.keys[0][0]).mesh.getMatrixAt(0,M4);turned.push(Math.atan2(-M4.elements[2],M4.elements[0]))}
   r.ok(new Set(turned.map(a=>a.toFixed(2))).size>3&&turned.every(a=>Math.abs(a)<=F3.turn+F3.veer+1e-6||side(a)>=F3.show-1e-6),'a town\'s flags stand off the wind each by its seed')}

  // ---- carried
  {const B=BATTLE_BANNER,b={k:'banner',col:'#3466c0',dev:devs[1]},p={k:'pennant',col:'#3466c0',dev:null},hung=F.shape(b,B,true),pen=F.shape(p,B);
   F.begin(0);const h=F.carry(b,B,10,20,30,1,0);F.end();
   r.ok(h===B.back.h-B.back.up+2&&n('pole|'+B.back.h)===1&&near(at('pole|'+B.back.h),[10,20-B.back.up,30])&&n('bar|'+B.hang.w)===1&&n(hung.keys[0][0])===1&&n(hung.keys[0][2])===1,
     'a realm\'s banner at a man\'s back: its pole from under his shoulders, a crossbar, its cloth hung, '+h+' px over him');
   F.begin(0);const h2=F.carry(p,B,10,20,30,.5,0);F.end();
   r.ok(h2===h/2&&!n('bar|'+B.hang.w)&&n(pen.keys[0][0])===1,'a pennant is flown, no crossbar; half the px, half the height');
   F.begin(0);const len=40,up=F.hold(p,MARCH_BANNER,0,10,0,1,0,len);F.end();const H=F3.held,c=at(F.shape(p,MARCH_BANNER).keys[0][0]);
   r.ok(n('spear|'+len)===1&&Math.abs(up-Math.cos(H.lean)*len*(1-H.grip))<1e-6&&c[0]>0&&c[1]>10&&c[1]<10+up&&Math.abs(c[2])<1e-6,'a flag spear in a marcher\'s hand: leaned the way he faces, its cloth under its head ('+up.toFixed(1)+' px up)')}

  // ---- a man's flag (unit3d.js Units3D.flag)
  {const Q=WORLD3D.units,M=new Units3D(V,scene,null,()=>0,cam),L={...unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who},b={k:'pennant',col:'#3a6ac0',dev:null};
   Q.on=true;Q.make=1e3;Q.cards=0;Q.plain=0;M.begin(1);
   if(!M.put(L,0,0,0,0,1,0,'idle',0,'idle',0))r.info('no body for a guard here: a man\'s flag not checked');
   else{const back=M.onCard(UNIT_SPOT.back).slice(),P=M.spot(UNIT_SPOT.back),p0=[P.x,P.y,P.z],C=M.flag(b,BATTLE_BANNER),G=M.flags,B=BATTLE_BANNER;M.end();
    G.groups.get('pole|'+B.back.h).mesh.getMatrixAt(0,M4);const q=v.setFromMatrixPosition(M4).toArray();
    r.ok(G.groups.get('pole|'+B.back.h).n===1&&near(q,[p0[0],p0[1]-B.back.up,p0[2]],1e-4)&&Math.abs(C[1]-back[1]-(B.back.h-B.back.up+2)*V.rise)<1e-6&&C[0]===back[0],'a flag man\'s flag stands at his back; its top on his card for his army\'s mark');
    M.begin(1);M.put(L,0,0,0,0,1,0,'idle',0,'idle',0);const hand=M.onCard(UNIT_SPOT.hand).slice(),C2=M.flag(b,MARCH_BANNER,'spear');M.end();
    r.ok([...G.groups.keys()].some(k=>k.startsWith('spear|')&&G.groups.get(k).n===1)&&!G.groups.get('pole|'+B.back.h).n&&C2[1]>hand[1],'a marching spearman holds his on a spear of its own; the back pole gone with it');
    M.begin(1);M.end();r.ok([...G.groups.values()].every(g=>!g.n&&!g.mesh.visible),'no men, no flags')}}

  // ---- the pictures' drawers hand over in the 3D view only
  {const b={k:'banner',col:'#3466c0',dev:null},got=[],units={flags:{plant:(...a)=>got.push(a)}},n0=World3D.now,V1=World3D.V;let drew=0;
   const fake={__tape:null,globalAlpha:1,drawImage:()=>drew++,save(){},restore(){},translate(){},scale(){},fillRect:()=>drew++,set fillStyle(_){},get fillStyle(){return'#000'}};
   try{ctx=fake;World3D.now=null;r.ok(World3D.flag(b,0,0,0,BANNER,18)===false,'no 3D figure being drawn: the picture');
    World3D.V={cam:{matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}},flip:{value:1},rise:.8};World3D.now={footX:500,footZ:700,up:12};
    r.ok(World3D.flag(b,0,0,0,BANNER,18)===false,'a figure with no tape (a picture\'s own canvas): the picture');
    fake.__tape={m:[2,0,0,2,-40,-80],units,fade:1};
    r.ok(World3D.flag(b,25,30,3,BANNER,18)===true&&got.length===1&&got[0][0]===b&&got[0][2]===18&&near(got[0].slice(3,6),[510,12+20/.8,700])&&got[0][6]===3&&got[0][7]===2,
      'a figure\'s flag: planted by its foot, across the camera and up by the card\'s px ('+(got[0]||[]).slice(3,6).map(x=>+x.toFixed(1))+')');
    drawFlag(b,25,30,3);drawPoleBanner(b,25,30,3);r.ok(got.length===3&&!drew&&got[1][2]===FLAG_POLE&&got[2][2]===BANNER.foot-BANNER.top,'drawFlag and drawPoleBanner plant it and draw no picture');
    fake.globalAlpha=.5;const faded=World3D.flag(b,25,30,3,BANNER,18);fake.globalAlpha=1;fake.__tape.m=[1,.2,-.2,1,0,0];const turned=World3D.flag(b,25,30,3,BANNER,18);fake.__tape.m=[2,0,0,2,-40,-80];
    F3.on=false;const off=World3D.flag(b,25,30,3,BANNER,18);F3.on=true;
    r.ok(!faded&&!turned&&!off&&got.length===3,'a faded or turned picture stays one; FLAGS3D.on off: the pictures again')}
   finally{World3D.now=n0;World3D.V=V1}}

  // ---- no draw of Math.random (parts made already: Three.js names a new object by one)
  {const R0=Math.random,b={k:'banner',col:'#3466c0',dev:devs[1]},p={k:'pennant',col:'#3466c0',dev:null};let rolls=0;Math.random=()=>{rolls++;return R0()};
   try{F.begin(0);F.plant(b,BANNER,18,1,2,3,4,1);F.carry(b,BATTLE_BANNER,1,2,3,1,.7);F.carry(p,BATTLE_BANNER,1,2,3,1,.7);F.hold(p,MARCH_BANNER,0,10,0,1,2,40);F.end();gl.render(scene,cam)}finally{Math.random=R0}
   r.ok(!rolls,'flags planted, carried and held draw nothing from Math.random: '+rolls)}
  r.info(F.groups.size+' parts made, '+F.shapes.size+' shapes');gl.dispose()
}
