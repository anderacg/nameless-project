'use strict';
/* the people's models (gfx/unit3d.js, gfx/rig3d.js): a look's body, its stances, the men put each frame, who stays a picture, and what
   gives up its room */
window.RUN=()=>{
  const r=Kit.report(),s=document.createElement('script');window.requestAnimationFrame=()=>0;s.src=WORLD3D.lib;
  s.onerror=()=>{r.ok(false,'Three.js loads');r.out()};
  s.onload=()=>{const Q=WORLD3D.units,kept={...Q},was=ctx,now=World3D.now;try{run(r)}catch(e){r.exc(e)}finally{Object.assign(Q,kept);ctx=was;World3D.now=now}r.out()};
  document.body.appendChild(s)
};
function run(r){
  const T=THREE,Q=WORLD3D.units,gl=new T.WebGLRenderer({preserveDrawingBuffer:true});gl.setSize(160,96);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,48,-0,-200,200);scene.add(new T.AmbientLight(0xffffff,3));
  const V={scene,cam,r:gl,cv:gl.domElement,rise:.8,flip:{value:1},veiled:m=>m},M=new Units3D(V,scene,null,()=>0,cam),S=M.store;
  const look=(k,o={})=>({...unitSprite(k,0,false,0,0,false,true,'#3a6ac0')?.who,...o});
  const put=(L,o={})=>M.put(L,o.v||0,o.x||0,0,o.z||0,o.k||1,o.dir||0,o.low||'idle',o.t||0,o.high||o.low||'idle',o.t||0);
  Q.on=true;Q.make=1e3;Q.cards=0;Q.plain=0;M.begin(1);
  r.ok(M.on&&scene.children.length===1,'nothing is made before the first man stands');

  // ---- looks to bodies
  const feet=Object.keys(ST).filter(k=>!ST[k].mounted),looks=feet.map(k=>[k,look(k)]).filter(([,L])=>unitLooks(L)),bad=[],most=[0,''];let sum=0,plain=0,n=0;
  for(const [k,L] of looks){M.begin(1);if(!put(L)){bad.push(k);continue}const b=S.body(L,0),t=b.near/3,f=b.far/3;n++;sum+=t;plain+=f;if(t>most[0]){most[0]=t;most[1]=k}if(!(f<t&&f>60&&b.near<=Q.corners&&b.far<=Q.corners))bad.push(k+':'+t+'/'+f)}
  const bare=looks.filter(([,L])=>!S.body(L,0)?.surface).map(([k])=>k);
  r.ok(!bare.length,'all '+n+' troop looks have a surface pattern '+bare.join());
  r.info(n+' looks on foot, '+Math.round(sum/n)+' faces each ('+most.join(' ')+' most), '+Math.round(plain/n)+' plain; '+S.rows.filter(v=>v>=0).length+' rows of '+Q.bodies);
  r.ok(n>40&&!bad.length,'every kind that walks has a body and a plainer one: '+(bad.join()||n));
  r.ok(sum/n<900&&plain/n<450&&most[0]<1400,'few faces: a fight\'s men are cheap');
  const races=new Set(looks.map(([,L])=>L.race));r.info('races '+[...races].join());
  const tall=race=>{const L=looks.find(([,l])=>l.race===race)[1],b=S.body(L,0),D=S.verts.image.data;let y=0;for(let i=0;i<b.near;i++)y=Math.max(y,D[(b.start+32+i)*4+1]);return y};
  r.ok(['human','elf','dwarf','orc','goblin'].every(k=>races.has(k))&&tall('dwarf')<tall('human')&&tall('goblin')<tall('human'),'each race its own build: '+['human','elf','dwarf','orc','goblin'].map(k=>k+' '+tall(k).toFixed(1)).join(', '));

  // a corner is kept whole in its texel: its place, its joint, its colour, its face
  const L0=look('hum_guard'),b0=S.body(L0,0),R0=new Rig3D(L0,{bare:true,detail:1}),D=S.verts.image.data;let far=0,joints=true;
  for(let i=0;i<b0.near;i++){const o=(b0.start+32+i)*4,w=S.bits[o+3],j=w>>>19&31,c=w>>>14&31;
    for(let k=0;k<3;k++)far=Math.max(far,Math.abs(D[o+k]-R0.points[i*3+k]),Math.abs(D[(b0.start+c)*4+k]-R0.colors[i*3+k]));if(j!==R0.joints[i*4])joints=false}
  r.ok(b0.near===R0.points.length/3&&joints&&far<.01,'a body reads back as it was built, off by '+far.toFixed(4));
  r.ok(S.body(look('hum_guard'),0)===b0&&S.body(L0,UNIT_TORCH)!==b0&&S.body(L0,UNIT_SHEATHED)!==b0,'like looks share a body; a torch in hand or a sword put by has its own');
  {const L=look('hum_guard',{helm:'horned'});Q.make=0;S.tick();const none=S.body(L,0);Q.make=1;const one=S.body(L,0),two=S.body({...L,helm:'great',outer:'gilt'},0);r.ok(none&&one&&two&&none!==one&&S.made===1,'new looks are made a few a frame; till then another of his people stands in, never a picture');Q.make=1e3}

  // ---- stances
  const st=b0.stance,P=S.poses.image.data,N=RIG3D.joints,sound=[];
  {
    const cache=new UnitStore({}, {bodies:1,stances:4}),s=cache.stance(R0),t=1.5/R0.clips.idle[0];
    const far=cache.pose(s,'idle',t,true),slots=cache.nPose;
    r.ok(s.clips.get('idle').sparse&&far===cache.pose(s,'idle',0,true),'distant idles share each pair of frames');
    const near=cache.pose(s,'idle',t);
    r.ok(near===far+1&&cache.nPose===slots&&cache.pose(s,'idle',t,true)===far,'approaching fills missing poses in the same slots');
    r.ok(cache.pose(s,'walk',.15,true)===cache.pose(s,'walk',.15),'walking keeps full cadence at a distance');
    if(!reducedMotion())r.ok(Units3D.idle('guard')===Units3D.idle('guard')&&Units3D.idle(1)!==Units3D.idle(2),'idle timing is stable and varies by unit')
  }
  for(const c of ['idle','guard','walk','run','march','climb','down','cliff',...Object.keys(BLOW3D.blows).map(k=>'atk:'+k),'atk:swing','atk:thrust','atk:overhead','aim','loose','load','block:high','block:low','cover:high','cover:low+','parry:high+','parry:low','hit','stun',...Object.values(UNIT_DOWN),...Object.values(UNIT_FALL)])
    for(const t of [0,.5,.99]){const p=S.pose(st,c,t),d=P.subarray(p*N*8,(p+1)*N*8);if(!(p>=0&&p<S.nPose&&d.every(Number.isFinite)&&d.some(v=>v)))sound.push(c+t)}
  r.ok(!sound.length,'every clip a fight or a march asks for is baked: '+(sound.join()||st.clips.size+' clips'));
  {
    const rig=new Rig3D({...L0,shield:'wood',weapon:'sword'},{bare:true}),sample=(clip,t)=>{
      rig.act(clip,t);rig.hip.updateMatrixWorld(true);
      const shield=rig.hold.matrixWorld.elements;
      return {y:shield[13],z:shield[14],blade:rig.grip.matrixWorld.elements[12],hip:rig.hip.position.y,foot:rig.legs[0].foot.matrixWorld.elements[14]}
    };
    const meet=sample('cover:high',.16),rock=sample('cover:high+',.36),step=sample('cover:high+',.57);
    r.ok(meet.y>sample('cover:low',.16).y+1&&meet.z>rock.z,'raise the shield to meet the blow and yield at contact');
    r.ok(step.hip<meet.hip&&step.foot<meet.foot,'a heavy block bends the knees and steps back');
    r.ok(Math.abs(sample('parry:high',.16).blade-sample('parry:high',.57).blade)>1,'sweep the weapon aside after the parry')
  }
  const nP=S.nPose;S.pose(st,'walk',.3);r.ok(S.nPose===nP&&S.pose(st,'walk',0)!==S.pose(st,'walk',.5)&&S.pose(st,'walk',1.25)===S.pose(st,'walk',.25)&&S.pose(st,'fall:back',2)===S.pose(st,'fall:back',1),'baked once; a stride comes round, a fall stays down');
  {const at=c=>{M.begin(1);put(L0,{low:c,t:1});const p=M.spot(UNIT_SPOT.back);return p.y};r.ok(at('fall:back')<at('idle')*.4&&at('fall:face')<at('idle')*.4,'the fallen lie on the ground')}
  {M.begin(1);S.nPose=Math.floor(S.poses.image.width*S.poses.image.height/(N*2))-2;st.clips.delete('run');const e=S.epoch,p=S.pose(st,'run',0);r.ok(S.epoch===e+1&&p===0,'a full sheet of stances begins again')}

  // ---- the men of a frame
  M.begin(1);for(let i=0;i<150;i++)put(looks[i%looks.length][1],{x:i%15*5-35,z:-(i/15|0)*4,dir:i,low:'walk',t:i/9});M.end();
  r.ok(M.n===150&&M.stands()&&scene.children.filter(m=>m.visible&&m.isMesh&&m.material.type!=='ShaderMaterial').length===1&&M.geos[0].instanceCount===150,'150 men of '+looks.length+' looks in one draw');
  r.ok(M.mesh.geometry.drawRange.count===M.most&&M.most<=Q.corners,'no more corners asked for than the fullest body has');
  const buf=M.data,sig=M.sig,frame=dx=>{M.begin(1);for(let i=0;i<150;i++)put(looks[i%looks.length][1],{x:i%15*5-35+dx,z:-(i/15|0)*4,dir:i,low:'walk',t:i/9});M.end()};
  frame(0);const still=M.sig===sig;frame(1);r.ok(M.data===buf&&still&&M.sig!==sig,'the next frame reuses the same room; their shadows are drawn again only once one moves');
  M.begin(1);M.end();r.ok(!M.stands()&&!M.mark.visible,'no men, nothing drawn');

  // they are really drawn: the picture has them, in their colours
  const px=new Uint8Array(160*96*4),shot=()=>{gl.render(scene,cam);const g=gl.getContext();g.readPixels(0,0,160,96,g.RGBA,g.UNSIGNED_BYTE,px);let n=0,b=0;for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]>30){n++;b+=px[i+2]-px[i]}return [n,b]};
  gl.setClearColor(0,1);M.begin(1);put(L0);M.end();const one=shot(),err=gl.info.programs.some(p=>p.diagnostics);
  M.begin(1);put(L0);M.wash(UNIT_HIT);M.end();const hit=shot();M.begin(1);put(L0);M.wade(12);M.end();const wet=shot();M.begin(1);M.end();const none=shot();
  r.ok(!err&&one[0]>100&&none[0]===0,'a man is drawn: '+one[0]+' px');
  r.ok(Math.abs(hit[1])<Math.abs(one[1])&&hit[0]>=one[0]*.95,'a blow flashes him white');
  {r.ok(wet[0]>0&&wet[0]<=one[0],'the water up him thins what is under it: '+wet[0]+' px still clear')}
  Q.plain=1e4;M.begin(1);put(L0);M.end();const low=shot();r.ok(M.plain&&M.plains.value===1&&Math.abs(low[0]/one[0]-1)<.2,'far off he is his plain body, as big: '+low[0]+' px');Q.plain=0;

  // ---- who stays a picture, and the off switch
  M.begin(1);r.ok(!put({...L0,mount:'none such'})&&!put(null)&&!put({})&&M.n===0,'a rider on a mount with no body, or one of no look, stays a picture');
  Q.on=false;M.begin(1);const off=!M.on&&!put(L0);M.end();r.ok(off&&!M.mesh.visible,'WORLD3D.units.on false: everyone a picture again');Q.on=true;
  {const pic=unitSprite('hum_guard',0,false,0,0,false,true,'#3a6ac0');World3D.now={x:0,y:0,up:0,L:0,footX:0,footZ:0,mine:false,foe:false};
    const tp=new Tape();tp.units=M;tp.begin(0,0);ctx=tp.ctx;M.begin(1);const a=M.figure(pic,0,0,1,1,0),b=M.figure({width:3},0,0,1,1,0);
    r.ok(a&&!b&&M.n===1,'one of the map\'s people by his picture\'s own look; a picture of no one stays one');
    // (at his rest or his work, a stance of the map's own, facing the way asked: the owner, 2026-12-24, "sit, etc")
    {const has=c=>[...S.stances.values()].some(s=>s.clips.has(c)),was=Time.t;M.begin(1);const sat=M.figure(pic,40,0,1,1,0,undefined,undefined,3,'rest:cross',1.2),f=M.crowd[M.nc-1],kn=M.figure(figKneel('pilgrim','human',1),-40,0,1,1,0),lain=figLain(figDown('traveller','human',0),0,30,1,undefined,undefined,0,'lie'),no=figLain(pic,0,30,1);
      r.ok(sat&&has('rest:cross')&&f.d===1.2&&f.w===1.2,'asked to sit, he sits, turned the way asked (a fire)');r.ok(kn&&has('crouch:pray'),'a kneeling pilgrim\'s picture: a model at his prayer');r.ok(lain&&has('lie')&&!no,'one lying: a model on his back; a picture of one standing is not taken for him');
      const P=UNIT_LOOP,l0=Units3D.loop('rest',0);Time.t+=P.rest/4;const l1=Units3D.loop('rest',0),d=((l1-l0)%1+1)%1;Time.t=was;
      r.ok(Math.abs(d-.25)<1e-6&&l0>=0&&l0<1&&Units3D.loop('rest:cross',2)>=0&&Units3D.loop('kneel',0)===1&&Units3D.loop('atk:overhead',1)<1,'each goes round in its own time ('+P.rest+' s seated, '+P.atk+' s a blow); a stance with no round is its last picture')}
    M.begin(1);const o={x:-1,y:-1,look:()=>({col:'#3a6ac0'})},m={id:3,z:9,dir:0,walk:0,walking:false,torch:false,type:'hum_guard',row:'g1',army:o,w:{o,torches:1}};const g=M.watch(m),up=M.data[1],i=M.watch({...m,inside:true});
    r.ok(g&&up>9&&!i,'a wall\'s guard stands up on it, one at a slit stays a shape in it')}

  // Each instance in the draw pays for the largest body, including the horse.
  {
    const squad=['hum_foot','hum_guard','hum_bow','hum_knight'].map(k=>unitSprite(k,0,false,0,0,false,false,'#366cca').who);
    squad.push(mountLook(squad[3]));
    const bodies=squad.map(L=>S.body(L,0));
    const peak=k=>Math.max(...bodies.map(b=>b[k]/3)),space=bodies.reduce((n,b)=>n+b.rows,0);
    r.ok(bodies.every(b=>b.near>b.far&&b.far>0)&&peak('near')<=880&&peak('far')<=570,
      'four soldiers and their horse fit both draws: '+peak('near')+' faces near, '+peak('far')+' far');
    r.ok(bodies[1].near/3<=640&&bodies[3].near/3<=850,'shield guard and knight fit their near budgets');
    r.ok(space<=18,'the five bodies together take '+space+' rows')
  }

  {
    Q.beasts=true;
    const wolf=beastLook('wolf',1,0),dragon=beastLook('dragon',1,0),knight=look('hum_knight');
    const tags=L=>{
      const b=S.body(L,0),out=new Set();
      for(let i=0;i<b.near;i+=3)out.add(S.bits[(b.start+32+i)*4+3]>>>24&31);
      return out
    };
    const armour=tags(knight),guard=tags(look('hum_guard',{shield:'wood',weapon:'sword',armor:'mail',outer:'steel'}));
    r.ok(tags(wolf).has(UnitAtlas.fur)&&tags(dragon).has(UnitAtlas.scales)&&armour.has(UnitAtlas.steel)&&armour.has(UnitAtlas.linen),'coats, scales, plate and cloth on near models');
    r.ok(guard.has(UnitAtlas.mail)&&guard.has(UnitAtlas.wood)&&guard.has(UnitAtlas.steel)&&guard.has(0),'mail, wooden shield, steel and plain details share a body');
    const same=new RigParts({}, {detail:1}),joint=same.joint(null,0,0,0);
    for(const tile of [0,UnitAtlas.wood,UnitAtlas.rough]){
      same.tile=tile;same.tri(joint,'#886644',[0,0,0],[0,1,0],[1,0,0])
    }
    const space=S.rows.findIndex(v=>v<0)*UnitStore.W*4;
    S.lay(same,space,32,new Map());
    r.ok([0,UnitAtlas.wood,UnitAtlas.rough].every((id,i)=>{
      const w=S.bits[space+(32+i*3)*4+3];
      return (w>>>24&31)===id&&(w>>>14&31)===0
    }),'one colour can have three surfaces without extra palette slots');
    const draw=(enabled,plain)=>{
      Q.atlas=enabled;Q.plain=plain;M.begin(1);put(knight,{k:1.5});M.end();shot();
      return {pixels:px.slice(),calls:gl.info.render.calls,tris:gl.info.render.triangles}
    };
    const off=draw(false,0),on=draw(true,0),atlas=M.surfaceMap.value;
    r.ok(atlas===UnitAtlas.texture()&&atlas.image.data.byteLength===65536&&atlas.format===T.RedFormat&&atlas.magFilter===T.NearestFilter,'one shared 64 KiB sheet with nearest filtering');
    r.ok(M.surfaces===1&&on.calls===off.calls&&on.tris===off.tris&&on.pixels.some((v,i)=>v!==off.pixels[i]),'near textures change the picture within the same draw and triangle counts');
    const a=draw(false,1e4),b=draw(true,1e4);
    r.ok(!M.surfaces&&a.pixels.every((v,i)=>v===b.pixels[i]),'distant bodies look identical with the atlas enabled');
    const sun=new T.DirectionalLight(0xffffff,2);
    sun.position.set(.3,.7,1);scene.add(sun);
    Q.glints=false;const matte=draw(true,0);
    Q.glints=true;const shiny=draw(true,0);
    r.ok(matte.pixels.some((v,i)=>v!==shiny.pixels[i])&&matte.calls===shiny.calls&&matte.tris===shiny.tris,'sunlit metal changes within the existing draw');
    scene.remove(sun);
    const small=plain=>{
      Q.plain=plain;M.begin(1);put(knight,{k:.4});M.end();shot();return px.slice()
    };
    const far=small(1e4),tiny=small(22),body=S.body(knight,0);
    r.ok(!M.plain&&!M.surfaces&&M.tris===body.far/3&&tiny.every((v,i)=>v===far[i]),'a tiny model uses the same geometry as the distant batch');
    M.begin(1);put(knight,{k:.4,x:-12});put(knight,{k:1.5,x:12});M.end();shot();
    r.ok(M.surfaces===1&&M.tris===(body.far+body.near)/3&&gl.info.render.calls===shiny.calls,'mixed sizes keep one batch and only texture the larger model');
    Q.plain=0
  }

  // ---- room given up
  const held=S.bodies.size,rows=()=>S.rows.filter(v=>v>=0).length,full=rows();S.clock+=Q.keep+1;M.begin(1);put(L0);let made=0;
  while(rows()<S.rows.length-6&&made<600){S.body(look('hum_guard',{skin:'#'+(made+4096).toString(16).padStart(6,'0')}),0);made++}
  for(let i=0;i<8;i++)S.body(look('hum_guard',{skin:'#a'+(i+4096).toString(16).padStart(5,'0')}),0);
  r.ok(b0.on&&S.body(L0,0)===b0&&S.bodies.size<held+made+8&&rows()<=S.rows.length,'bodies long unseen give their room up, never one in view: '+held+' then '+S.bodies.size+' ('+full+' rows to '+rows()+')');
  const gone=looks.find(([,L])=>{const M0=S.looks.get(L);return M0&&M0[0]&&!M0[0].on});r.ok(!!gone&&S.body(gone[1],0)?.on,'one whose room was taken is built again when seen');
  gl.dispose()
}
