'use strict';
// The water's look by what it is and where it lies (the owner, 2026-12-22: "apply water shaders to rivers and streams based on
// biomes and their characteristics. Shader color can be different"; gfx/water3d.js Water3D field, lay, by, pars; WORLD3D.water
// look, run): the tiles' water for the graphics chip: which way each runs and how fast (a river by its course and width, its
// rapids, its delta; a brook by its fall), what is still (a lake, the sea, a shore), each biome's share; and the shader that
// reads it. The rain on it (the owner, 2026-12-23: "Check the water at night and in rain"; Water3D rain, dull; WORLD3D.water.rain), and the sun's glints gone under a sky
// that hides it (2026-12-23: "Check snow blizzard and sandstorm").
Kit.suite(({ok,info})=>{
 const t=T,Wt=t.Water3D,K=t.WORLD3D.water,X=K.run,TW=t.T_WATER,BK=t.GEN_RIVER.brook;
 // (a tile's bytes: x, y the way it runs (0: none; 127: run.top px a second), run, white; f, d, s the biomes' shares, big)
 const at=(f,x,y)=>{const i=y*f.w+x,o=i*4,c=(f.w*f.h+i)*4,d=f.d;return {x:d[o]-128,y:d[o+1]-128,run:d[o+2],white:d[o+3],f:d[c],d:d[c+1],s:d[c+2],big:d[c+3]}};
 const px=v=>Math.round(v/X.top*127),near=(a,b)=>Math.abs(a-b)<=1,pace=q=>Math.hypot(q.x,q.y);
 // ---- a small world made by hand ----
 {const W=40,H=24,m=new t.WorldMap(W,H,'water-test'),I=(x,y)=>y*W+x;m.elev.fill(80);
  const A=[];for(let x=2;x<=20;x++){A.push(I(x,6));m.kind[I(x,6)]=TW;m.river[I(x,6)]=2|4|(x>=19?128:0)}
  m.kind[I(5,7)]=TW;m.river[I(5,7)]=2;// (a tile of its water off its course)
  for(let y=4;y<=8;y++)for(let x=21;x<=26;x++){m.kind[I(x,y)]=TW;m.feat[I(x,y)]|=2}
  const B=[];for(let y=2;y<=18;y++){B.push(I(30,y));m.kind[I(30,y)]=TW;m.river[I(30,y)]=1}
  for(const [x,y,e] of [[10,14,90],[11,15,90],[12,16,84]]){m.flow[I(x,y)]=BK|1<<5;m.elev[I(x,y)]=e}
  for(let y=21;y<H;y++)for(let x=0;x<W;x++)m.kind[I(x,y)]=TW;
  for(let y=0;y<H;y++)for(let x=28;x<W;x++)m.clim[I(x,y)]=t.CLIM.frost;
  for(let y=12;y<=19;y++)for(let x=0;x<=3;x++)m.clim[I(x,y)]=t.CLIM.swamp;
  for(let y=10;y<=13;y++)for(let x=14;x<=18;x++)m.clim[I(x,y)]=t.CLIM.desert;
  m.rivers=[{id:0,width:2,path:A,mouth:I(21,6),rapids:[[8,10]]},{id:1,width:1,path:B,mouth:-1,rapids:[]}];
  const f=Wt.field(m),a=at(f,5,6),b=at(f,30,10),rp=at(f,11,6),dl=at(f,20,6);
  ok(f.w===W&&f.h===H&&f.d.length===W*H*8,'two texels a tile: the way it runs over its biomes\' shares');
  ok(a.run===255&&a.x===px(X.speed[2])&&a.y===0&&a.white===0&&near(a.big,X.big[2]*255),'a river runs the way its course goes, at its width\'s pace ('+X.speed[2]+' px a second)');
  ok(b.run===255&&b.x===0&&b.y===px(X.speed[1])&&b.y>a.x&&near(b.big,X.big[1]*255),'a narrow river quicker than a wide one ('+X.speed[1]+' against '+X.speed[2]+'), and a smaller water');
  ok(rp.white===255&&rp.x===px(X.rapid)&&at(f,9,6).white===0&&at(f,13,6).white===0,'white and fast on its rapids ('+X.rapid+' px a second), there only');
  ok(dl.run===255&&dl.x===px(X.speed[2]*X.delta)&&dl.x<a.x&&dl.y===0,'slower in its delta\'s channel, and on into its mouth');
  ok(at(f,5,7).run===255&&at(f,5,7).x===a.x,'a tile of its water off its course runs as the course beside it');
  ok(at(f,5,5).run===255&&at(f,5,5).x===a.x&&at(f,5,4).run===0&&X.reach===1,'the land beside it is its water too (it is drawn off its tiles\' middles), a tile further none');
  {const b0=at(f,10,14),b1=at(f,11,15),b2=at(f,12,16),s=v=>px(Math.SQRT1_2*v);
   ok(b0.run===255&&b0.x===s(X.speed[0])&&b0.y===b0.x&&b0.white===0&&near(b0.big,X.big[0]*255),'a brook runs the way its tile drains, the smallest water');
   ok(b1.x===s(X.speed[0]*(1+Math.min(X.fall[1],6*X.fall[0])))&&b1.y===b1.x&&pace(b1)>pace(b2)&&pace(b2)>pace(b0)&&b2.x>b2.y&&b2.y>0&&near(b1.white,Math.min(1,6*X.fall[2])*255)&&b2.white<b1.white&&b2.white>0,'quicker and whiter the more it falls to its next tile, leaning into that tile\'s own way');}
  {const l=at(f,23,6),s=at(f,10,22),sh=at(f,20,5);
   ok(l.run===0&&l.x===0&&l.y===0&&near(l.big,X.lake*255)&&s.run===0&&s.big===255,'a lake and the sea are still; the sea the biggest water, a lake less');
   ok(sh.run===0&&at(f,20,6).run===255,'the land beside still water is never running water, though a river runs by it: a lake\'s shore stays still');
   ok(near(at(f,36,12).big,X.pond*255)&&at(f,36,12).run===0,'water on the land far from any of it (a pool, a moat): still, the smallest');}
  {const g=at(f,10,5),fr=at(f,35,10),ed=at(f,27,10),sw=at(f,1,15),ds=at(f,16,11);
   ok(g.f===0&&g.d===0&&g.s===0&&fr.f===255&&fr.d===0&&fr.s===0&&sw.s===255&&sw.f===0&&ds.d===255,'each biome its own share: the grassland the rest');
   ok(ed.f===85&&at(f,28,10).f===170,'a biome eases into the next over its tile and the eight round it (3 of 9, 6 of 9)');}
 }
 // ---- the world that is in ----
 {const m=t.WM,W=m.w,t0=performance.now(),f=Wt.field(m),ms=performance.now()-t0;let tiles=0,with_=0,against=0,stillRun=0,brooks=0,brRun=0,white=0;
  for(const r of m.rivers)for(let k=0;k+1<r.path.length;k++){const i=r.path[k],j=r.path[k+1],q=at(f,i%W,(i/W)|0);const dot=q.x*(j%W-i%W)+q.y*(((j/W)|0)-((i/W)|0));tiles++;if(q.run===255&&dot>0)with_++;else if(dot<0)against++}
  for(let i=0;i<W*m.h;i++){const q=at(f,i%W,(i/W)|0);if(m.kind[i]===TW&&!(m.river[i]&3)){if(q.run)stillRun++}else if(m.kind[i]!==TW&&m.kind[i]!==t.T_MOUNT&&!(m.river[i]&3)&&(m.flow[i]&31)>=BK){brooks++;if(q.run===255&&(q.x||q.y))brRun++}if(q.white)white++}
  info('the world ('+W+' x '+m.h+', '+m.rivers.length+' rivers): '+tiles+' tiles of their courses, '+with_+' run on toward the next, '+against+' against it (a sharp turn, or a wider river\'s water over it); '+brooks+' brook tiles; '+white+' tiles with white water; made in '+ms.toFixed(0)+' ms');
  ok(tiles>100&&with_>=tiles*.95&&against<=tiles*.02,'the rivers\' tiles run down their courses');
  ok(stillRun===0,'no tile of a lake or the sea runs');
  ok(brooks>50&&brRun===brooks,'every brook runs');
 }
 // ---- each biome's look, and the shader that reads it ----
 {const L=K.look,keys=['light','sky','skyA','tint','swell','ripple','glint','foam','fleck','bits'],g=L.grass;
  ok(t.CLIMS.every(c=>L[c]&&keys.every(k=>k in L[c])&&L[c].light.length===3&&L[c].sky.length===3&&L[c].tint.length===3&&L[c].fleck.length===3),'a look for each biome');
  ok(g.swell===1&&g.ripple===1&&g.glint===1&&g.foam===1&&g.skyA===1&&g.bits===0&&g.tint.every(v=>v===1),'the grassland\'s the water as it was');
  ok(L.swamp.swell<L.frost.swell&&L.frost.swell<g.swell&&L.swamp.glint<L.frost.glint&&L.desert.glint>g.glint&&L.frost.bits>0&&L.swamp.bits>L.frost.bits&&L.desert.bits===0,
    'the swamp the stillest and dullest, with the most floating on it; the frost calm, with ice on it; the desert glinting most');
  ok(String(L.swamp.light)!==String(g.light)&&String(L.frost.light)!==String(g.light)&&String(L.desert.light)!==String(g.light)&&String(L.swamp.sky)!==String(g.sky),'each its own colours');
  const by=Wt.by(l=>l.swell),ps=Wt.pars(),lt=Wt.lit(),v3=a=>'vec3('+a.map(x=>x.toFixed(4)).join()+')',bal=(s,a,b)=>s.split(a).length===s.split(b).length;
  ok(by==='('+t.CLIMS.map((c,i)=>L[c].swell.toFixed(4)+'*'+['wg','cl.r','cl.g','cl.b'][i]).join('+')+')','a number of the look by the biomes\' shares at a px');
  ok(/^uniform float waterT,waterOn;uniform sampler2D waterMap;uniform vec4 waterR;/.test(ps)&&ps.split('texture2D(waterMap,').length===3&&t.CLIMS.every(c=>ps.includes(v3(L[c].light))&&ps.includes(v3(L[c].tint))),
    'the shader reads the tiles\' water twice a px (how it runs, its biomes) and holds every biome\'s colours');
  ok(/if\(st>\.02\)\{/.test(ps)&&/if\(run>\.02\)\{/.test(ps)&&ps.indexOf('if(st>.02){')<ps.indexOf('if(run>.02){')&&/q1=p-fv\*\(f1\*/.test(ps)&&/q2=p-fv\*\(f2\*/.test(ps)&&/atan\(fv\.y,fv\.x\)/.test(ps),
    'still water its swell, running water its ripples carried down the way it runs, each only where it is');
  ok(/watS_\.a\*wat_/.test(lt)&&/amb\*watS_\.rgb/.test(lt)&&/wl_\*watK_\*\(watG_\*/.test(lt)&&bal(ps,'{','}')&&bal(ps,'(',')')&&bal(lt,'{','}')&&bal(lt,'(',')'),'the sky in it and its glints by its biome');
  // (the graphics chip takes it: the fragment's words compiled as they are, where this browser has one)
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl')||cv.getContext('experimental-webgl');
  if(gl){const sh=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(sh,'precision highp float;float see_=1.;\n'+ps+'void main(){gl_FragColor=vec4(waterOver(vec3(.2,.4,.6),vec2(100.,200.),4.)+watS_.rgb*watK_*watG_*wat_+watN_,1.);}');gl.compileShader(sh);
   const good=gl.getShaderParameter(sh,gl.COMPILE_STATUS);ok(good,'the graphics chip compiles it'+(good?'':': '+String(gl.getShaderInfoLog(sh)).slice(0,300)));gl.deleteShader(sh)}
  else info('no graphics chip in this browser: the shader\'s words not compiled here');
 }
 // ---- a ripple's fineness by whole steps ----
 {const ps=Wt.pars();
  ok(X.big.every((v,i)=>Math.round(v*255)===i*85)&&Number.isInteger(X.white[2]),'a brook and each width of river a whole step of fineness apart; white water whole steps finer');
  ok(/float wq\(vec2 q1,vec2 q2,vec2 d0,vec2 d1,float l,float w1,float wo\)/.test(ps)&&/lv=big\*3\.-wt\*/.test(ps)&&/l0=floor\(lv\+\.03\)/.test(ps)&&/if\(lf>\.06\)\{rr=mix\(rr,wq\(q1,q2,d0,d1,l0\+1\.,w1,wo\),lf\)/.test(ps)&&!/mix\([^()]*,big\)\*\(1\.\+wt/.test(ps),
    'the ripples drawn at a step, and at the next only where the water changes, one faded into the other: no fineness that slides over the ground (it crushed them to specks where a river met its rapids)');
 }
 // ---- the rain on it ----
 {const R=K.rain,g=t.Weather.cells(),keep=[g.k.slice(),g.p.slice(),g.s.slice()],was=t.WEATHER.on,ps=Wt.pars();
  const sky=k=>{const i=t.WEATHER_KINDS.indexOf(k);g.k.fill(i);g.p.fill(i);g.s.fill(-1e9);return Wt.rain()};
  try{t.WEATHER.on=true;const c=sky('clear'),r=sky('rain'),st=sky('storm'),sn=sky('snow');
   ok(c===0&&Math.abs(r-R.kinds.rain)<1e-9&&st===1&&sn===0&&r>0&&r<st,'no rain on it under a clear sky or in snow; rain '+r+', a storm '+st);
   sky('storm');g.s.fill(t.Clock.hours()-t.WEATHER.build/2);g.p.fill(t.WEATHER_KINDS.indexOf('clear'));const half=Wt.rain();ok(half>0&&half<st,'a storm still building rains less on it ('+half.toFixed(2)+')');
   const D=R.dull,d=k=>{sky(k);return Wt.dull()};
   ok(d('clear')===0&&d('heat')===0&&['cloudy','fog','rain','snow','storm','blizzard','sandstorm'].every(k=>Math.abs(d(k)-D[k])<1e-9&&D[k]>0&&D[k]<1)&&D.cloudy<D.snow&&D.snow<D.blizzard&&D.rain<D.storm&&D.sandstorm>=D.storm,
     'the sun\'s glints on it whole under a clear sky; fewer under cloud, snow and rain; nearly none in a storm, a blizzard or a sandstorm');
   ok(/directionalLights\[0\]\.color\*[\d.]+\*sun_\*ml_\*\(1\.-waterDull\)/.test(Wt.lit())&&/vec3 wl_=vLampF;/.test(Wt.lit())&&/watK_=lk\.z;/.test(ps),'the sun\'s and the moon\'s only: a lamp glints on it in any weather');
   t.WEATHER.on=false;ok(Wt.rain()===0&&Wt.dull()===0,'none with the weather off');
  }finally{t.WEATHER.on=was;g.k.set(keep[0]);g.p.set(keep[1]);g.s.set(keep[2])}
  ok(/if\(waterRain>\.01\)\{/.test(ps)&&ps.includes('waterRain*'+R.share.toFixed(4))&&/uniform float waterRain,waterDull;/.test(ps),
    'the shader marks the water with its drops, more the harder it rains');
 }
 // ---- sent once a world ----
 {const th=window.THREE,was=[Wt.m,Wt.u.waterMap.value,Wt.u.waterR.value];
  if(!th)window.THREE={LinearFilter:1006,DataTexture:function(d,w,h){this.image={data:d,width:w,height:h}},Vector4:function(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w}};
  if(!th)window.THREE.DataTexture.prototype.dispose=function(){};
  try{const U=Wt.lay(),tx=U.waterMap.value,R=U.waterR.value,m=t.WM;
  ok(Wt.m===m&&tx.image.width===m.w&&tx.image.height===2*m.h&&tx.image.data.length===m.w*m.h*8&&tx.magFilter===window.THREE.LinearFilter&&tx.minFilter===window.THREE.LinearFilter,'the world\'s tiles as one small picture, read smoothly between tiles');
  ok(R.x===m.w*t.TILE&&R.y===m.h*t.TILE&&R.z===.5/m.w&&R.w===.5/m.h,'laid over the whole world, held half a tile in from its edges');
  ok(Wt.lay().waterMap.value===tx&&U===Wt.u,'made once: the same picture every frame');
  let gone=0;const dis=tx.dispose;tx.dispose=function(){gone++;return dis.call(this)};Wt.m=null;const t2=Wt.lay().waterMap.value;
  ok(t2!==tx&&gone===1&&Wt.m===m&&t2.image.data.every((v,i)=>v===tx.image.data[i]),'another world in: made again, the old one let go');
  Wt.u.waterRain.value=-1;Wt.tick(1000);Wt.u.waterDull.value=-1;Wt.tick(1000);ok(Wt.u.waterRain.value===Wt.rain()&&Wt.u.waterDull.value===Wt.dull()&&Wt.lay().waterRain===Wt.u.waterRain&&Wt.lay().waterDull===Wt.u.waterDull,'how hard it rains and how much the sky hides sent with it each frame');
  }finally{if(!th){delete window.THREE;[Wt.m,Wt.u.waterMap.value,Wt.u.waterR.value]=was}}
 }
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
