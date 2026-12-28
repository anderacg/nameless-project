'use strict';
/* flags as models (gfx/flags3d.js, the owner, 2026-12-22: "Can you make flag 3d?"): the 2D cloth cut by the same rows and device
   after the refactor, every shape and device a sheet in its parts (field, ink, gilt), a wave's shapes (its hoist still, its fly
   moving), a kind of flag one draw whatever its count, a planted flag at its place and height, a carried one at a man's back (a
   realm's banner hung from a crossbar), a flag spear in a marcher's hand, a cloth never edge on to the camera, the pictures'
   drawers handing over in the 3D view only, a fight's standards and a pack's marker (shapes, sheets, place, size and order), a
   camp's banner planted, and no draw of Math.random */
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
   const low=Flags3D.back(B,B.cloth.pennant[1],false);
   r.ok(h2===(low-B.back.up+2)/2&&low<B.back.h&&!n('bar|'+B.hang.w)&&n(pen.keys[0][0])===1,'a pennant is flown, no crossbar, its pole no taller than it asks ('+low+' of '+B.back.h+' px); half the px, half the height');
   // (the owner, 2026-12-24: "Can you reduce the pole size of the flag holding or attached to the unit")
   {const Z=F3.worn,wide=(key,k)=>{const g=F.groups.get(key);g.mesh.getMatrixAt(0,M4);return v.setFromMatrixColumn(M4,0).length()},Q=MARCH_BANNER,th=Flags3D.back(Q,Q.hang.h,true);
    F.begin(0);F.carry(b,Q,0,0,0,.5,0);F.end();const worn=wide('pole|'+th);F.begin(0);F.plant(b,BANNER,18,0,0,0,1,.5);F.end();const set=wide('pole|18');
    r.ok(th<Q.back.h&&th-Q.back.up-1-Q.hang.h>=Z.clear&&Math.abs(worn-Math.max(.5*Z.w,Z.thin))<1e-6&&worn<set*.65,'a marcher\'s banner pole is thinner than a planted one ('+worn.toFixed(2)+' against '+set.toFixed(2)+') and shorter ('+th+' of '+Q.back.h+' px), its cloth still over his shoulders')}
   F.begin(0);const len=40,up=F.hold(p,MARCH_BANNER,0,10,0,1,0,len);F.end();const H=F3.held,c=at(F.shape(p,MARCH_BANNER).keys[0][0]);
   r.ok(n('spear|'+len)===1&&Math.abs(up-Math.cos(H.lean)*len*(1-H.grip))<1e-6&&c[0]>0&&c[1]>10&&c[1]<10+up&&Math.abs(c[2])<1e-6,'a flag spear in a marcher\'s hand: leaned the way he faces, its cloth under its head ('+up.toFixed(1)+' px up)')}

  // ---- a man's flag (unit3d.js Units3D.flag)
  {const Q=WORLD3D.units,M=new Units3D(V,scene,null,()=>0,cam),L={...unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0').who},b={k:'pennant',col:'#3a6ac0',dev:null};
   Q.on=true;Q.make=1e3;Q.cards=0;Q.plain=0;M.begin(1);
   if(!M.put(L,0,0,0,0,1,0,'idle',0,'idle',0))r.info('no body for a guard here: a man\'s flag not checked');
   else{const back=M.onCard(UNIT_SPOT.back).slice(),P=M.spot(UNIT_SPOT.back),p0=[P.x,P.y,P.z],C=M.flag(b,BATTLE_BANNER),G=M.flags,B=BATTLE_BANNER,tall=Flags3D.back(B,B.cloth.pennant[1],false);M.end();
    G.groups.get('pole|'+tall).mesh.getMatrixAt(0,M4);const q=v.setFromMatrixPosition(M4).toArray();
    r.ok(G.groups.get('pole|'+tall).n===1&&near(q,[p0[0],p0[1]-B.back.up,p0[2]],1e-4)&&Math.abs(C[1]-back[1]-(tall-B.back.up+2)*V.rise)<1e-6&&C[0]===back[0],'a flag man\'s flag stands at his back; its top on his card for his army\'s mark');
    M.begin(1);M.put(L,0,0,0,0,1,0,'idle',0,'idle',0);const hand=M.onCard(UNIT_SPOT.hand).slice(),C2=M.flag(b,MARCH_BANNER,'spear');M.end();
    r.ok([...G.groups.keys()].some(k=>k.startsWith('spear|')&&G.groups.get(k).n===1)&&!G.groups.get('pole|'+tall).n&&C2[1]>hand[1],'a marching spearman holds his on a spear of its own; the back pole gone with it');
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
    drawFlag(b,25,30,3);drawPoleBanner(b,25,30,3);r.ok(got.length===3&&!drew&&got[1][2]===FLAG_POLE&&got[2][2]===CAMP_FLAG.pole&&got[2][1]===flagSizes(CAMP_FLAG)&&CAMP_FLAG.pole<BANNER.foot-BANNER.top&&CAMP_FLAG.cloth.banner[0]<BANNER.cloth.banner[0],'drawFlag and drawPoleBanner plant it and draw no picture; a camp\'s flag smaller than a pole banner was');
    fake.globalAlpha=.5;const faded=World3D.flag(b,25,30,3,BANNER,18);fake.globalAlpha=1;fake.__tape.m=[1,.2,-.2,1,0,0];const turned=World3D.flag(b,25,30,3,BANNER,18);fake.__tape.m=[2,0,0,2,-40,-80];
    F3.on=false;const off=World3D.flag(b,25,30,3,BANNER,18);F3.on=true;
    r.ok(!faded&&!turned&&!off&&got.length===3,'a faded or turned picture stays one; FLAGS3D.on off: the pictures again')}
   finally{World3D.now=n0;World3D.V=V1}}

  // ---- a fight's standards and a pack's marker (gfx/flags3d.js Standards3D; the owner, 2026-12-22: "Make the order and party
  //      banners 3d too"): shapes, sheets, where one is put and how big, the later over the earlier, the pictures' drawers
  {const Q=STANDARDS3D,S=new Standards3D({r:gl,draw:(s,c)=>gl.render(s,c)}),W=160,H=96;let pa=0,pb=0,pc=0;
   const L={kind:'flag',w:9,h:15,key:'t-blue',paint:g=>{pa++;g.fillStyle='#2040ff';g.fillRect(0,0,9,16.5)}};
   const L2={kind:'flag',w:9,h:15,key:'t-red',paint:g=>{pc++;g.fillStyle='#ff3020';g.fillRect(0,0,9,16.5)}};
   const Pn={kind:'pin',w:9,h:9,key:'t-pin',strip:'#c58af0',paint:g=>{pb++;g.fillStyle='#211b16';g.fillRect(0,0,9,9);return pb>1}};
   const g0=S.shape(L,0),g2=S.shape(L,2),gp=S.shape(Pn,0),P0=g0.getAttribute('position'),P2=g2.getAttribute('position');g0.computeBoundingBox();gp.computeBoundingBox();
   const b=g0.boundingBox,bp=gp.boundingBox;let moved=0,high=-1e9;for(let i=0;i<P0.count;i++)if(Math.abs(P0.getZ(i)-P2.getZ(i))>1e-6){moved++;high=Math.max(high,P0.getY(i))}
   r.ok(g0===S.shape(L,0)&&g0!==g2&&g0.getAttribute('uv').count===P0.count&&g0.getAttribute('color').count===P0.count&&g0.index.count>0,'a standard\'s shape is made once a shape of its swing, every corner with a colour and a point of its sheet');
   r.ok(near([b.min.x,b.max.x],[-(4.5+Q.pad),4.5+Q.pad])&&near([b.min.y],[-(15+Q.pole.under)])&&b.max.y>Q.pole.over&&b.min.z<-Q.pole.back&&b.max.z>0,
     'a banner about its top middle: its cloth across, its pole behind it from over its top to under its foot ('+[b.min.x,b.max.x,b.min.y,b.max.y].map(x=>+x.toFixed(2))+')');
   r.ok(moved>0&&high<0&&P0.count===P2.count,'its swing moves its cloth under its top only: '+moved+' corners, the highest at '+high.toFixed(2));
   r.ok(near([bp.min.x,bp.max.x,bp.max.y],[-4.5,4.5,0])&&near([bp.min.y],[-(9+Q.pin.stem[1])])&&bp.max.z-bp.min.z>=Q.pin.deep,'a pack\'s marker: a plate with a thickness on its pin');
   const t=S.sheet(L),c=t.image,tp=S.sheet(Pn);for(let i=0;i<5;i++)S.sheet(L);
   r.ok(pa===1&&c.width===(9+2*Q.pad)*Q.px&&c.height===Math.ceil((Q.pad+15+Q.drop.flag+Q.gap+Q.strip)*Q.px),'a look\'s sheet is painted once: '+c.width+'x'+c.height);
   for(let i=0;i<29;i++)S.sheet(Pn);const waited=pb;S.sheet(Pn);const again=pb;for(let i=0;i<40;i++)S.sheet(Pn);
   r.ok(waited===1&&again===2&&pb===2,'a sheet whose picture was not loaded is painted again a while later, then no more: '+[waited,again,pb]);
   const px=(cv,x,y)=>[...cv.getContext('2d').getImageData(x,y,1,1).data],strip=px(tp.image,tp.image.width>>1,tp.image.height-3),plain=px(c,c.width>>1,c.height-3),gap=px(c,c.width>>1,c.height-Math.round((Q.strip+Q.gap/2)*Q.px));
   r.ok(near(strip,[0xc5,0x8a,0xf0,255],1)&&near(plain,[255,255,255,255],1)&&gap[3]===0,'a sheet\'s plain strip in its look\'s colour (white without one), clear of its picture');
   // (the test's camera shows 2 px a scene px: k 2 is the model's own size)
   const ok1=S.put(cam,W,H,60,20,2,L,1,0),m=S.pool[0],e=m.matrix.elements,top=v.set(0,0,0).applyMatrix4(m.matrix).project(cam),scr=[(top.x+1)/2*W,(1-top.y)/2*H];
   r.ok(ok1&&S.n===1&&near(scr,[60+9/2*2,20],1e-4)&&near([e[0],e[5],e[10]],[1,1,1],1e-6),'a standard is put with its top middle where its picture\'s is, a px of its art k px of the screen: '+scr.map(x=>+x.toFixed(2)));
   S.put(cam,W,H,60,20,4,L,.5,3);const m2=S.pool[1];
   r.ok(near([m2.matrix.elements[0],m2.matrix.elements[5]],[2,2],1e-6)&&m2.material.opacity===.5&&m.material.opacity===1&&m2.renderOrder>m.renderOrder,'twice the px, twice the size; its share shown is its own');
   const turned=cam.clone();turned.position.set(30,20,30);turned.lookAt(0,0,0);turned.updateMatrixWorld(true);S.put(turned,W,H,60,20,2,L,1,0);
   {const M=S.pool[2].matrix,o=v.set(0,0,0).applyMatrix4(M).project(turned),ox=(o.x+1)/2*W,oy=(1-o.y)/2*H,q=new T.Vector3(1,0,0).applyMatrix4(M).project(turned),u=new T.Vector3(0,-1,0).applyMatrix4(M).project(turned);
    r.ok(near([ox,oy],[69,20],1e-3)&&near([(q.x+1)/2*W-ox,(1-q.y)/2*H-oy],[2,0],1e-3)&&near([(u.x+1)/2*W-ox,(1-u.y)/2*H-oy],[0,2],1e-3),
      'a camera turned and lowered: the standard stands upright facing it at the same place and size')}
   r.ok(S.raise()===3&&S.n===0&&S.raise()===0,'raising draws those put and begins again');
   const read=(x,y)=>{const o=new Uint8Array(4),G=gl.getContext();G.readPixels(x,H-1-y,1,1,G.RGBA,G.UNSIGNED_BYTE,o);return[...o]};
   gl.setClearColor(0x000000,1);gl.clear();S.put(cam,W,H,60,20,2,L,1,0);S.raise();const blue=read(69,36);
   gl.clear();S.put(cam,W,H,60,20,2,L2,1,0);S.put(cam,W,H,60,20,2,L,1,0);S.raise();const over=read(69,36);
   gl.clear();S.put(cam,W,H,60,20,2,L,1,0);S.put(cam,W,H,60,20,2,L2,1,0);S.raise();const under=read(69,36),hid=S.pool.filter(x=>x.visible).length;
   r.ok(blue[2]>blue[0]+40&&over[2]>over[0]+40&&under[0]>under[2]+40&&hid===2,'a standard drawn in its sheet\'s colours, the later put over the earlier whatever their depth: '+[blue,over,under].map(p=>p.slice(0,3).join('/')).join(' '));
   let full=0;for(let i=0;i<Q.most+5;i++)if(S.put(cam,W,H,60,20,2,L,1,0))full++;S.n=0;
   r.ok(full===Q.most,'no more than '+Q.most+' put before they are raised');

   // (the pictures' drawers: a mark being laid in the live 3D view hands over, anything else draws its picture)
   const st=World3D.state,V1=World3D.V,S1=World3D.stds,lay=World3D.laying,cx=G.cam.x,cy=G.cam.y;let drew=0;const puts=[];
   const fake={__tape:null,globalAlpha:1,drawImage:()=>drew++,save(){},restore(){},translate(){},scale(){},fillRect:()=>drew++,set fillStyle(_){},get fillStyle(){return'#000'}};
   try{ctx=fake;World3D.state='ready';World3D.laying=false;G.cam.x=100;G.cam.y=50;World3D.V={cam,P:(x,y)=>[x-100+7,y-50-3]};
    World3D.stds={put:(...a)=>{puts.push(a);return true},raise(){}};
    r.ok(World3D.markAt(1,2)===null&&World3D.standard(0,0,1,L,1,0)===false&&flag3D(9,['#111','#222','#333'],'#000','sword',1,0)===false&&bandMarker3D('#c58af0',5,6)===false,'no tape (the 2D view, a picture\'s own canvas): the pictures');
    fake.__tape={m:[2,0,0,2,-40,-80]};r.ok(World3D.markAt(1,2)===null&&World3D.standard(0,0,1,L,1,0)===false,'no mark being laid: the picture');
    let p=null,sent=false;layUp(10,()=>{p=World3D.markAt(5,6);sent=World3D.standard(5,6,1.5,L,.7,4)},20,30);
    // (the mark's point (20, 30) is the tape's (0, -20), lifted 20 px; shown at (7, -43): moved by (7, -3))
    r.ok(p&&near([p.x,p.y,p.k],[-30+7,-68-3,2])&&sent&&puts.length===1&&puts[0][0]===cam&&near(puts[0].slice(1,6),[VW,VH,-23,-71,3])&&puts[0][6]===L&&puts[0][7]===.7&&puts[0][8]===4,
      'a mark being laid: its point moved with its mark, its px the tape\'s ('+(p?[p.x,p.y,p.k]:p)+')');
    STANDARDS3D.on=false;let off=true;layUp(10,()=>{off=World3D.standard(5,6,1,L,1,0)},20,30);STANDARDS3D.on=true;
    World3D.state='off';let dead=true;layUp(10,()=>{dead=World3D.standard(5,6,1,L,1,0)},20,30);World3D.state='ready';
    r.ok(off===false&&dead===false&&puts.length===1,'STANDARDS3D.on off, or the 3D view not live: the pictures again');
    let f=false,k=false;layUp(10,()=>{f=flag3D(9,['#111','#222','#333'],'#000','sword',1,2);k=bandMarker3D('#c58af0',5,6)},20,30);
    r.ok(f&&k&&puts.length===3&&puts[1][6].kind==='flag'&&puts[1][6].w===9&&puts[1][6].h===FLAG.ch&&puts[2][6].kind==='pin'&&puts[2][6].strip==='#c58af0'&&!drew,
      'a group\'s flag and a pack\'s marker hand over to their models and draw no picture');
    layUp(10,()=>flag3D(9,['#111','#222','#333'],'#000','sword',1,2),20,30);r.ok(puts[3][6]===puts[1][6],'a look is made once for its size, colours and kind')}
   finally{World3D.state=st;World3D.V=V1;World3D.stds=S1;World3D.laying=lay;G.cam.x=cx;G.cam.y=cy;STANDARDS3D.on=true}

   // (a camp's banner: planted on its own pole's ground while its camp is drawn into the 3D view)
   {const got=[],units={flags:{plant:(...a)=>got.push(a)}},n0=World3D.now,bn={k:'banner',col:'#3466c0',dev:null},lift=window.liftAt;
    try{ctx=fake;window.liftAt=()=>7;fake.__tape=null;World3D.now={footX:1,footZ:2,up:0};r.ok(World3D.flagAt(bn,300,400,5,BANNER,18)===false,'a camp\'s banner with no tape: its picture');
     fake.__tape={m:[1,0,0,1,0,0],units,fade:1};
     r.ok(World3D.flagAt(bn,300,400,5,BANNER,18)===true&&got.length===1&&got[0][0]===bn&&got[0][2]===18&&got[0][3]===300&&got[0][4]===7&&got[0][5]===400&&got[0][6]===5,'drawn into the 3D view: a flag planted at its own pole\'s foot ('+(got[0]||[]).slice(3,6)+')');
     World3D.now=null;r.ok(World3D.flagAt(bn,300,400,5,BANNER,18)===false&&got.length===1,'no 3D figure being drawn: its picture')}
    finally{World3D.now=n0;window.liftAt=lift}}
  }

  // ---- every place a flag flies has the one flag (the owner, 2026-12-24: "Make sure that all flags are correctly generated or in the correct new models. I saw a weird big green flag in bandit camps")
  {const L=['goblins','bandits','bog'].map(b=>Object.assign(Object.create((b==='goblins'?GoblinCamp:Hideout).prototype),{type:b==='goblins'?'goblins':'hideout',band:b,seed:7,x:800,y:800,tx:50,ty:50})),cv=L.map(s=>lairSprite(s,'grass'));
   r.ok(cv.every(c=>c.flag&&c.gr&&!c.rest)&&new Set(L.map(s=>s.flag().col)).size===3&&L.every(s=>s.flag().k==='rag'),'a dug-in lair flies its band\'s own flag at its mark, none painted on it: '+L.map(s=>s.band+' '+s.flag().col));}
  {const w0=TOWN_WALL.on;TOWN_WALL.on=true;WorldArt.ensure();const t=TOWNS.find(t=>!t.gone&&TownWall.of(t)&&TownWall.art(t,TownWall.of(t)).some(q=>q.fly)),got=[],was=World3D.flagAt,wf=World3D.flag;let drawn=0;
   try{World3D.flagAt=(...a)=>(got.push(a),true);World3D.flag=()=>(drawn++,true);const q=TownWall.art(t,TownWall.of(t)).filter(q=>q.fly);for(const p of q)TownWall.flag(p,{x:0,y:0});
    r.ok(got.length===q.length&&!drawn&&q.every((p,i)=>!p.solid&&got[i][0].dev===facDev(t.owner)&&got[i][5]===HOLD_FLAG.pole&&got[i][6]===p.up+p.fly.z&&p.fly.z>8),'a tower\'s flag a model on its top, its holder\'s, a hall\'s size: '+t.name+' '+q.length);
    World3D.flagAt=()=>false;TownWall.flag(q[0],{x:0,y:0});r.ok(drawn===1,'in the 2D view flown as a hall\'s')}
   finally{World3D.flagAt=was;World3D.flag=wf;TOWN_WALL.on=w0}}
  {const B0=B,S=SKILL_FX.banner,b=[{x:100,y:50,team:0,t:9,dur:10},{x:200,y:50,team:1,t:9,dur:10}],put=[],G={stand:(...a)=>put.push(a)};
   try{B={banners:b};for(const q of b)BANNER_AT.set(q,performance.now()/1000-1);warBanners3D(G,(x,y)=>[x,0,y,1]);FLAGS3D.on=false;warBanners3D(G,(x,y)=>[x,0,y,1]);FLAGS3D.on=true;
    r.ok(put.length===2&&put[0][0].col!==put[1][0].col&&put[0][0].dev===armyFlag().dev&&put.every(p=>p[2]===S.h&&Math.abs(p[4])<S.h),'a War Banner each side a model in its colour, yours with your device')}
   finally{B=B0;FLAGS3D.on=true}
   F.begin(0);const p0=n('bar|'+S.hang.w);F.stand({k:'banner',col:'#3466c0',dev:null},{hang:S.hang},S.h,1,2,3,1);F.end();r.ok(n('pole|'+S.h)===1&&n('bar|'+S.hang.w)===1,'stood: a pole, its crossbar and a hung cloth')}

  // ---- people's shadows on Static: a man's own flag lies no long shadow, a planted one keeps its own (the owner, 2026-12-27)
  {const was=prefGet('men3d'),b={k:'pennant',col:'#3466c0',dev:null},casts=()=>[...F.groups].filter(([,g])=>g.n>0).map(([k,g])=>[k.endsWith('|~'),g.mesh.castShadow]);
   try{prefSet('men3d','static');F.begin(0);F.carry(b,BATTLE_BANNER,1,2,3,1,.7);F.hold(b,MARCH_BANNER,0,10,0,1,2,40);const worn=casts();F.begin(0);F.plant(b,BANNER,18,1,2,3,4,1);const set=casts();
    prefSet('men3d','long');F.begin(0);F.carry(b,BATTLE_BANNER,1,2,3,1,.7);F.end();const long=casts();
    r.ok(World3D.shadows()&&worn.length>2&&worn.every(q=>q[0]&&!q[1])&&set.length&&set.every(q=>!q[0]&&q[1])&&long.length&&long.every(q=>!q[0]&&q[1]),'people\'s shadows on Static: a carried flag lies no long shadow, a planted one does; on Long both do')}
   finally{prefSet('men3d',was)}}

  // ---- no draw of Math.random (parts made already: Three.js names a new object by one)
  {const R0=Math.random,b={k:'banner',col:'#3466c0',dev:devs[1]},p={k:'pennant',col:'#3466c0',dev:null};let rolls=0;Math.random=()=>{rolls++;return R0()};
   try{F.begin(0);F.plant(b,BANNER,18,1,2,3,4,1);F.carry(b,BATTLE_BANNER,1,2,3,1,.7);F.carry(p,BATTLE_BANNER,1,2,3,1,.7);F.hold(p,MARCH_BANNER,0,10,0,1,2,40);F.end();gl.render(scene,cam)}finally{Math.random=R0}
   r.ok(!rolls,'flags planted, carried and held draw nothing from Math.random: '+rolls)}
  r.info(F.groups.size+' parts made, '+F.shapes.size+' shapes');gl.dispose()
}
