'use strict';
/* Ashford in 3D: the town as the game makes it today (assets.js, baked from the running game by bake.cjs), stood up in Three.js.
   One unit a game px across; the map's y doubled into depth, as the game draws the ground at half its depth (engine/model.js
   MODEL_CAMERA), so the buildings' own points, the painted ground, the trees and the people all agree */
const $=id=>document.getElementById(id),T=THREE,A=ASHFORD,pi=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// the view: pitch (rad), its range, zoom's range and the close-up's, the camera's arm, the screen's width in units [least, most, per screen ratio]
const VIEW={start:1.7,pitch:.62,pitchMin:.38,pitchMax:1.05,zoomMin:.55,zoomMax:12,closeup:6.5,arm:1800,width:[250,430,300]};
// walking: speeds (units a second), a frame of the walk every step units, a pause between strolls (s), how near a follower keeps
const WALK={hero:52,folk:20,guard:24,follow:50,step:3.4,pause:[2,7],near:26,far:46};
// where things are, in the bake's map px (Ashford, seed 1: bake.cjs); each the nearest walkable spot
const PLACES={ford:[436,516],gate:[320,374],market:[192,384],smithy:[404,420],well:[312,404],farm:[300,96],east:[560,330],bank:[250,520]};
// the people: who, where, what they do (hero: you; follow: behind you; wander: round their place; guard: stands; patrol: between places)
const CAST=[
  {fig:'hero',at:'ford',does:'hero'},
  {fig:'brann',at:'ford',does:'follow',off:[-22,10]},
  {fig:'elske',at:'ford',does:'follow',off:[22,12]},
  {fig:'tavi',at:'market',does:'wander',r:40},
  {fig:'spear',at:'gate',does:'guard',off:[-36,2],label:'Gate guard'},
  {fig:'spear2',at:'gate',does:'guard',off:[36,2],label:'Gate guard'},
  {fig:'levy',at:'market',does:'patrol',way:['market','well','smithy','gate'],label:'Watchman'},
  {fig:'archer',at:'well',does:'patrol',way:['well','market','well','east'],label:'Archer'},
  {fig:'militia',at:'east',does:'patrol',way:['east','smithy','ford'],label:'Militia'},
  {fig:'farmer0',at:'farm',does:'wander',r:50},{fig:'farmer1',at:'farm',does:'wander',r:50},
  {fig:'builder0',at:'well',does:'wander',r:60},{fig:'woodcutter0',at:'east',does:'wander',r:60},{fig:'fisher0',at:'bank',does:'wander',r:40}];

const world=$('world'),scene=new T.Scene(),camera=new T.OrthographicCamera(-200,200,120,-120,1,4000),clock=new T.Clock(),keys=new Set();
let renderer,hemi,sun,plants,town,grid,hero,marker,dark=false,night=0,time=0;
const people=[],buildings=[],glows=[];
const pics={tex(c){const t=new T.Texture(c);t.needsUpdate=true;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;return t},
  async img(src){const i=new Image();i.src=src;await i.decode();return i},
  canvas(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;if(paint)paint(c.getContext('2d'),w,h);return c}};
const to3=(x,y)=>[x,y*2];// (map px to the ground's x, z)

/* where one may walk: the game's own (its passable land, the buildings' footings: bake.cjs), a cell C map px across */
class WalkGrid{
  constructor(w){this.C=w.cell;this.w=w.w;this.h=w.h;this.ok=Uint8Array.from(w.bits,c=>c==='1')}
  cell(x,z){return [Math.floor(x/this.C),Math.floor(z/2/this.C)]}
  open(x,z){const [i,j]=this.cell(x,z);return i>=0&&j>=0&&i<this.w&&j<this.h&&!!this.ok[j*this.w+i]}
  mid(i,j){return [(i+.5)*this.C,(j+.5)*this.C*2]}
  // (the open cell nearest a point, rings outward)
  nearest(x,z){const [ci,cj]=this.cell(x,z);for(let r=0;r<40;r++)for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(Math.max(Math.abs(i-ci),Math.abs(j-cj))!==r||i<0||j<0||i>=this.w||j>=this.h)continue;if(this.ok[j*this.w+i])return this.mid(i,j)}return [x,z]}
  // (whether a straight walk between two points stays on open cells)
  clear(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let k=1;k<n;k++)if(!this.open(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true}
  // (the way from a to the open point nearest b: breadth first over the cells, then pulled straight)
  path(a,b){const W=this.w,start=(()=>{const [i,j]=this.cell(...this.nearest(...a));return j*W+i})(),[ti,tj]=this.cell(b[0],b[1]),prev=new Int32Array(W*this.h).fill(-1),q=[start];prev[start]=start;
    let best=start,bd=1e9;for(let n=0;n<q.length;n++){const k=q[n],i=k%W,j=(k-i)/W,d=(i-ti)**2+((j-tj)*2)**2;if(d<bd){bd=d;best=k;if(!d)break}
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+di,v=j+dj;if(u<0||v<0||u>=W||v>=this.h)continue;const m=v*W+u;if(prev[m]>=0||!this.ok[m]||di&&dj&&(!this.ok[j*W+u]||!this.ok[v*W+i]))continue;prev[m]=k;q.push(m)}}
    const pts=[];for(let k=best;k!==start;k=prev[k])pts.push(this.mid(k%W,Math.floor(k/W)));pts.reverse();if(bd<1&&this.open(b[0],b[1])&&pts.length)pts[pts.length-1]=[b[0],b[1]];
    const out=[];let from=a;for(let i=0;i<pts.length;i++){if(i+1<pts.length&&this.clear(from,pts[i+1]))continue;out.push(pts[i]);from=pts[i]}return out}
  place(name){const p=PLACES[name];return this.nearest(...to3(p[0],p[1]))}
}

/* one of the people: the game's own figure (its standing frame, its four steps: gfx/people.js peopleSprite), facing the way it walks */
class Person{
  constructor(o,frames){Object.assign(this,o);this.name=o.label||A.names[o.fig]||o.fig;this.frames=frames;this.route=[];this.dist=0;this.face=1;this.wait=Math.random()*3;
    const [x,z]=grid.nearest(...grid.place(o.at).map((v,i)=>v+(o.off?o.off[i]*(i?2:1):0)));this.x=x;this.z=z;this.home=[x,z];this.leg=0;
    this.mat=new T.SpriteMaterial({map:frames[0].tex,alphaTest:.5,side:T.DoubleSide});this.sprite=new T.Sprite(this.mat);this.pose(0);
    this.shade=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0x10140c,transparent:true,opacity:.26,depthWrite:false}));this.shade.rotation.x=-pi/2;this.shade.scale.set(4.5,6,1);
    scene.add(this.sprite,this.shade);this.put()}
  pose(n){const f=this.frames[n];this.mat.map=f.tex;this.sprite.center.set(.5,f.foot);this.sprite.scale.set(f.w*A.figK*this.face,f.h*A.figK,1)}
  put(){this.sprite.position.set(this.x,0,this.z);this.shade.position.set(this.x,.25,this.z)}
  go(x,z){this.route=grid.path([this.x,this.z],[x,z])}
  get speed(){return this.does==='hero'?WALK.hero:this.does==='follow'?WALK.follow:this.does==='wander'?WALK.folk:WALK.guard}
  // (what it does when its way is walked: a stroll round home, the next place of its round, close up behind you)
  think(dt){
    if(this.does==='follow'){const d=Math.hypot(hero.x-this.x,hero.z-this.z);if(d>WALK.far||!this.route.length&&d>WALK.near*1.6){this.wait-=dt;if(this.wait<0){this.wait=.6;
      const a=Math.atan2(this.z-hero.z,this.x-hero.x);this.go(...grid.nearest(hero.x+Math.cos(a)*WALK.near+this.off[0],hero.z+Math.sin(a)*WALK.near))}}return}
    if(this.route.length||this.does==='hero'||this.does==='guard')return;this.wait-=dt;if(this.wait>0)return;this.wait=WALK.pause[0]+Math.random()*(WALK.pause[1]-WALK.pause[0]);
    if(this.does==='wander'){const a=Math.random()*2*pi,r=Math.random()*this.r;this.go(...grid.nearest(this.home[0]+Math.cos(a)*r,this.home[1]+Math.sin(a)*r*2))}
    else if(this.does==='patrol'){this.leg=(this.leg+1)%this.way.length;this.go(...grid.place(this.way[this.leg]))}}
  update(dt){this.think(dt);let moved=0;
    if(this.route.length){const [tx,tz]=this.route[0],dx=tx-this.x,dz=tz-this.z,d=Math.hypot(dx,dz),s=this.speed*dt;
      if(d<=s){this.x=tx;this.z=tz;this.route.shift();moved=d}else{this.x+=dx/d*s;this.z+=dz/d*s;moved=s}
      // (faces left or right on the screen by the way it goes, as the game's figures do)
      const sx=dx*Math.cos(view.yaw)-dz*Math.sin(view.yaw);if(Math.abs(sx)>d*.2)this.face=sx<0?-1:1}
    this.dist+=moved;this.pose(moved?1+Math.floor(this.dist/WALK.step)%4:0);this.put()}
}

/* the camera: turned (yaw), tilted (pitch), zoomed, on a focus that follows who is looked at; the close-up looks at one person,
   the buildings before them left out */
const view={yaw:0,want:0,pitch:VIEW.pitch,zoom:1,focus:new T.Vector3(),close:false,sel:0,back:1,
  resize(){const w=innerWidth,h=innerHeight,s=Math.max(1.05,Math.min(w/560,h/330));renderer.setSize(Math.round(w/s),Math.round(h/s),false);
    const [lo,hi,k]=VIEW.width,width=clamp(k*w/h,lo,hi)/this.zoom;camera.left=-width/2;camera.right=width/2;camera.top=width/2*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix()},
  setZoom(z){this.zoom=clamp(z,VIEW.zoomMin,VIEW.zoomMax);const was=this.close;this.close=this.zoom>2.6;
    if(was!==this.close){$('picker').hidden=!this.close;$('lookrow').hidden=this.close;if(!this.close){for(const b of buildings)b.mesh.visible=true;this.pick(0)}else this.pick(this.sel)}
    $('look').setAttribute('aria-pressed',String(this.close));this.resize()},
  pick(i){this.sel=(i+people.length)%people.length;const p=people[this.sel];$('who').textContent=p.name;$('number').textContent=(this.sel+1)+' / '+people.length},
  toggleClose(){if(this.close){this.setZoom(this.back);return}this.back=this.zoom;this.setZoom(VIEW.closeup)},
  // (in a close-up: what stands between the camera and the one looked at, hidden)
  clear(p){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);for(const b of buildings){const dx=b.x-p.x,dz=b.z-p.z,front=s*dx+c*dz,side=Math.abs(dx*c-dz*s);b.mesh.visible=front<b.r*.3||side>b.r+6}},
  frame(dt){if(keys.has('q'))this.want-=dt*1.4;if(keys.has('e'))this.want+=dt*1.4;this.yaw+=(this.want-this.yaw)*(1-Math.exp(-10*dt));
    const p=people[this.sel],eye=this.close?p.frames[0].h*A.figK*.45:0;if(this.close)this.clear(p);
    this.focus.lerp(new T.Vector3(p.x,eye,p.z),1-Math.exp(-(this.close?20:6)*dt));
    const t=this.pitch,a=VIEW.arm;camera.position.set(this.focus.x+Math.sin(this.yaw)*Math.cos(t)*a,this.focus.y+Math.sin(t)*a,this.focus.z+Math.cos(this.yaw)*Math.cos(t)*a);camera.lookAt(this.focus)}};

async function load(){
  const W=A.W,H=A.H;
  // the ground as the map paints it, and round it a field of its own green so its edge never shows
  const gimg=mini.ground=await pics.img(A.ground),gt=pics.tex(gimg),ground=new T.Mesh(new T.PlaneGeometry(W,H*2),new T.MeshLambertMaterial({map:gt}));
  ground.rotation.x=-pi/2;ground.position.set(W/2,0,H);ground.receiveShadow=true;scene.add(ground);
  const avg=pics.canvas(1,1,g=>g.drawImage(gimg,0,0,1,1)).getContext('2d').getImageData(0,0,1,1).data,edge=new T.Color(`rgb(${avg[0]},${avg[1]},${avg[2]})`);
  const field=new T.Mesh(new T.PlaneGeometry(W*8,H*16),new T.MeshLambertMaterial({color:edge}));field.rotation.x=-pi/2;field.position.set(W/2,-.6,H);field.receiveShadow=true;scene.add(field);
  // the buildings: the game's own models, their faces in one atlas, the windows lit at night
  const aimg=await pics.img(A.atlas),atlas=pics.tex(aimg),win=pics.tex(await pics.img(A.windows));
  const mat=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,emissiveMap:win,emissive:0xffe2b0,emissiveIntensity:0});
  for(const m of A.models){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(m.uv.map((v,i)=>i&1?1-v/aimg.height:v/aimg.width),2));g.setIndex(m.idx);g.computeVertexNormals();g.computeBoundingBox();
    const mesh=new T.Mesh(g,mat),bb=g.boundingBox;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
    buildings.push({mesh,k:m.k,x:(bb.min.x+bb.max.x)/2,z:(bb.min.z+bb.max.z)/2,r:Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2})}
  buildings.mat=mat;
  // what stands on the ground (trees, bushes, stones, flowers, reeds): each its game picture, on its foot, turned to the camera
  const S=await Promise.all(Object.values(A.sprites).map(async s=>({img:await pics.img(s[0]),w:s[1],h:s[2],ax:s[3],ay:s[4],kind:s[5]})));
  plants=standing(S);scene.add(plants);
  // the people: each look's frames as textures, where its foot is
  const figs={};for(const [k,F] of Object.entries(A.figs))figs[k]=await Promise.all(F.map(async([src,w,h])=>{const img=await pics.img(src),c=pics.canvas(w,h,g=>g.drawImage(img,0,0)),d=c.getContext('2d').getImageData(0,0,w,h).data;
    let foot=h-1;while(foot>0&&![...Array(w).keys()].some(x=>d[(foot*w+x)*4+3]))foot--;return {tex:pics.tex(c),w,h,foot:(h-1-foot)/h}}));
  for(const o of CAST)if(figs[o.fig])people.push(new Person(o,figs[o.fig]));hero=people[0];
}

// (the standing things as one mesh: each a quad on its foot, turned to the camera in the vertex shader, shrunk when it stands
//  before the one looked at, so they are never hidden; a soft shadow under the trees)
function standing(S){
  const k=1/A.groundRes,N=1024,cv=pics.canvas(N,N),g=cv.getContext('2d'),uv0=[];let x=1,y=1,row=0;
  for(const s of S){if(x+s.w+1>=N){x=1;y+=row+2;row=0}row=Math.max(row,s.h);uv0.push([x,y]);g.drawImage(s.img,x,y);x+=s.w+2}
  const pos=[],uv=[],idx=[],anchor=[],shades=[];
  for(const [n,mx,my,low] of A.trees){const s=S[n],[u,v]=uv0[n],[X,Z]=to3(mx,my),i=pos.length/3;
    for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){pos.push((s.w*a-s.ax)*k,(s.ay-s.h*b)*k,0);uv.push((u+s.w*a)/N,1-(v+s.h*b)/N);anchor.push(X,0,Z)}
    idx.push(i,i+1,i+2,i,i+2,i+3);if(/tree|bush|rock/.test(s.kind)&&!low)shades.push([X,Z,s.w*k])}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('anchor',new T.Float32BufferAttribute(anchor,3));geo.setIndex(idx);
  const mat=new T.ShaderMaterial({uniforms:{atlas:{value:pics.tex(cv)},light:{value:new T.Color(1,1,1)},focus:{value:new T.Vector3()},close:{value:0}},side:T.DoubleSide,
    vertexShader:'attribute vec3 anchor;varying vec2 st;uniform vec3 focus;uniform float close;void main(){vec4 p=modelViewMatrix*vec4(anchor,1.);vec3 d=p.xyz-(modelViewMatrix*vec4(focus,1.)).xyz;'+
      'float keep=mix(1.,mix(.18,1.,smoothstep(6.,16.,abs(d.x)+max(0.,abs(d.y+8.)-12.))),close*step(1.,d.z));p.xy+=position.xy*keep;gl_Position=projectionMatrix*p;st=uv;}',
    fragmentShader:'uniform sampler2D atlas;uniform vec3 light;varying vec2 st;void main(){vec4 c=texture2D(atlas,st);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*light,1.);\n#include <colorspace_fragment>\n}'});
  const m=new T.Mesh(geo,mat);m.frustumCulled=false;
  // (their shadows: a soft dark patch each, one mesh)
  const tex=pics.tex(pics.canvas(32,32,(c,w,h)=>{const r=c.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(16,22,10,.42)');r.addColorStop(1,'rgba(16,22,10,0)');c.fillStyle=r;c.fillRect(0,0,w,h)}));
  const sm=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),shades.length),o=new T.Object3D();
  shades.forEach(([X,Z,w],i)=>{o.position.set(X+w*.12,.2,Z+w*.1);o.rotation.set(-pi/2,0,0);o.scale.set(w*.95,w*.95,1);o.updateMatrix();sm.setMatrixAt(i,o.matrix)});
  const grp=new T.Group();grp.add(sm,m);grp.mat=mat;return grp}

// (night's lamps: a glow by the gate, the market and the well, faded in with the dark)
function lamps(){const c=pics.canvas(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffe9a0');r.addColorStop(.35,'#ffa33988');r.addColorStop(1,'#ff6b1800');g.fillStyle=r;g.fillRect(0,0,64,64)}),tex=pics.tex(c);
  for(const [p,dx] of [['gate',-24],['gate',24],['market',0],['well',0],['smithy',0],['ford',0]]){const [x,z]=grid.place(p);
    const pool=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));pool.rotation.x=-pi/2;pool.position.set(x+dx,.4,z);scene.add(pool);glows.push(pool)}}

function lighting(){
  hemi=new T.HemisphereLight(0xfff3dc,0xa9b9dc,2.1);scene.add(hemi);
  sun=new T.DirectionalLight(0xffe7bd,1.7);sun.castShadow=true;sun.position.set(A.W/2-260,380,A.H+300);sun.target.position.set(A.W/2,0,A.H);scene.add(sun,sun.target);
  Object.assign(sun.shadow.camera,{left:-760,right:760,top:760,bottom:-760,near:1,far:1800});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.4;
  scene.background=new T.Color(0x22301b)}

function frame(){
  const dt=Math.min(.06,clock.getDelta());time+=dt;night+=((dark?1:0)-night)*(1-Math.exp(-4*dt));
  hemi.intensity=2.1-night*1.55;sun.intensity=1.7-night*1.45;hemi.color.setRGB(1-night*.72,.95-night*.55,.86-night*.1);
  buildings.mat.emissiveIntensity=night*1.4;for(const g of glows)g.material.opacity=night*.85;
  plants.mat.uniforms.light.value.setRGB(1-night*.78,1-night*.68,1-night*.4);
  for(const p of people){p.update(dt);p.mat.color.setRGB(1-night*.66,1-night*.58,1-night*.3)}
  // (the hero walks with WASD or the arrows too: a step's way each frame, turned with the view)
  const kx=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft')),kz=(keys.has('s')||keys.has('arrowdown'))-(keys.has('w')||keys.has('arrowup'));
  if((kx||kz)&&view.sel===0){const c=Math.cos(view.yaw),s=Math.sin(view.yaw),x=hero.x+(kx*c+kz*s)*12,z=hero.z+(-kx*s+kz*c)*12;if(grid.clear([hero.x,hero.z],[x,z]))hero.route=[[x,z]]}
  view.frame(dt);plants.mat.uniforms.focus.value.set(people[view.sel].x,0,people[view.sel].z);plants.mat.uniforms.close.value=view.close?1:0;
  marker.visible=!!hero.route.length&&view.sel===0;if(++mini.n%4===0)mini.draw();
  renderer.render(scene,camera);requestAnimationFrame(frame)}

function controls(){
  const hide=()=>$('hint').style.opacity=0;
  $('left').onclick=()=>view.want-=pi/4;$('right').onclick=()=>view.want+=pi/4;
  $('in').onclick=()=>view.setZoom(view.zoom*1.3);$('out').onclick=()=>view.setZoom(view.zoom/1.3);
  $('look').onclick=()=>view.toggleClose();$('prev').onclick=()=>view.pick(view.sel-1);$('next').onclick=()=>view.pick(view.sel+1);
  $('fort').onclick=()=>goTo('gate',0);$('home').onclick=()=>goTo('ford',0);$('dial').onclick=night_;
  if(!document.fullscreenEnabled)$('fullbox').hidden=true;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  const ptr=new Map();let drag=null;const span=()=>{const [a,b]=[...ptr.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={x:e.clientX,y:e.clientY,yaw:view.want,pitch:view.pitch,moved:ptr.size>1};if(ptr.size===2){drag.span=span();drag.zoom=view.zoom}};
  world.onpointermove=e=>{if(!ptr.has(e.pointerId)||!drag)return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;hide();
    if(ptr.size===2&&drag.span)view.setZoom(drag.zoom*span()/drag.span);else if(ptr.size===1&&!drag.span){view.want=drag.yaw-dx*.007;view.pitch=clamp(drag.pitch+dy*.004,VIEW.pitchMin,VIEW.pitchMax)}};
  world.onpointerup=e=>{if(drag&&!drag.moved&&ptr.size===1&&view.sel===0){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
      const pt=r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(pt){hero.go(pt.x,pt.z);const end=hero.route[hero.route.length-1];if(end)marker.position.set(end[0],.5,end[1])}hide()}
    ptr.delete(e.pointerId);drag=null};
  world.onpointercancel=e=>{ptr.delete(e.pointerId);drag=null};
  world.onwheel=e=>{e.preventDefault();view.setZoom(view.zoom*Math.exp(-e.deltaY*.001))};
  addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);if(e.repeat)return;
    if(view.close&&k==='[')view.pick(view.sel-1);if(view.close&&k===']')view.pick(view.sel+1);if(k==='c')view.toggleClose();if(k==='n')night_();if(k==='f')goTo('gate',0);if(k==='r')goTo('ford',0);
    if(k==='='||k==='+')view.setZoom(view.zoom*1.2);if(k==='-')view.setZoom(view.zoom/1.2);if(k==='escape'&&view.close)view.toggleClose();hide()});
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());addEventListener('resize',()=>{view.resize();sky()})}
function night_(){dark=!dark;sky()}
/* the HUD, the game's phone HUD on the world map (ui/inkhud.js): its gold and icons as baked (assets.js hud), the town's card as your
   army's, and the dial's hour: the sun at noon at its top, the moon at midnight at its foot (InkHud#placeIn) */
const DIAL={rim:.0375,band:.078,noon:.25,midnight:.75};
function hud(){const H=A.hud,root=document.documentElement.style;
  root.setProperty('--ink-frame','url('+H.frame+')');root.setProperty('--ink-rim','url('+H.rim+')');root.setProperty('--ink-dial','url('+H.dial+')');
  for(const i of document.querySelectorAll('img[data-icon]'))i.src=H.icons[i.dataset.icon];
  $('flag').src=H.flag;$('name').textContent=A.town;$('lord').textContent=[A.fac.n,A.kind&&A.kind[0].toUpperCase()+A.kind.slice(1)].filter(Boolean).join(' · ');
  $('pros').firstElementChild.style.width=clamp(A.pros,0,100)+'%';$('pros').querySelector('i').textContent=A.pros+'%';
  $('pop').textContent=A.pop;$('gar').textContent=A.gar;$('folk').textContent=people.length+' people · meet them close up';sky()}
function sky(){const r=$('dial').getBoundingClientRect(),w=r.width,a=pi+(dark?DIAL.midnight:DIAL.noon)*2*pi,rc=w/2-DIAL.rim*w-DIAL.band*w/2;
  Object.assign($('hour').style,{left:r.left+w/2+Math.cos(a)*rc+'px',top:r.top+w/2+Math.sin(a)*rc+'px'});
  $('hour').firstElementChild.src=A.hud.icons[dark?'moon':'sun'];$('day').textContent='Day 1 · Spring · '+(dark?'Night':'Noon')}
// (the minimap: the painted ground round the one looked at, north up; the people as dots, you in the gold ring, the view's way a wedge)
const mini={n:0,span:260,draw(){const c=$('mini'),g=c.getContext('2d'),n=c.width,p=people[view.sel],k=n/this.span,R=this.span/2;
  g.fillStyle='#4c5a2e';g.fillRect(0,0,n,n);g.drawImage(this.ground,(p.x-R)*A.groundRes,(p.z/2-R)*A.groundRes,this.span*A.groundRes,this.span*A.groundRes,0,0,n,n);
  g.fillStyle='rgba(16,12,8,.18)';g.fillRect(0,0,n,n);
  const at=q=>[n/2+(q.x-p.x)*k,n/2+(q.z-p.z)/2*k],[cx,cy]=at(p),a=Math.atan2(-Math.cos(view.yaw),-Math.sin(view.yaw));
  g.fillStyle='rgba(240,223,188,.28)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,n*.3,a-.5,a+.5);g.closePath();g.fill();
  for(const q of people){if(q===p)continue;const [x,y]=at(q);g.fillStyle=q.does==='follow'?'#e2bd68':'#f3e6cc';g.fillRect(x-2,y-2,4,4)}
  g.lineWidth=3;g.strokeStyle='#120d07';g.beginPath();g.arc(cx,cy,7,0,2*pi);g.stroke();g.lineWidth=2;g.strokeStyle='#e2bd68';g.stroke();g.fillStyle='#d8664f';g.fillRect(cx-2,cy-2,4,4)}};
// (you and your companions set down at a place, the view on you)
function goTo(place,yaw){if(view.close)view.toggleClose();const [x,z]=grid.place(place);
  for(const p of people)if(p===hero||p.does==='follow'){[p.x,p.z]=grid.nearest(x+(p.off?p.off[0]:0),z+(p.off?p.off[1]*2:0));p.route=[];p.put()}
  view.want=view.yaw=yaw;view.pitch=VIEW.pitch;view.setZoom(VIEW.start);view.focus.set(hero.x,0,hero.z)}

async function main(){
  renderer=new T.WebGLRenderer({canvas:world,antialias:false,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;// (the buildings never move: their shadows drawn once)
  
  grid=new WalkGrid(A.walk);lighting();await load();lamps();
  marker=new T.Mesh(new T.RingGeometry(4,5.2,24),new T.MeshBasicMaterial({color:0xe2bd68,side:T.DoubleSide}));marker.rotation.x=-pi/2;marker.visible=false;scene.add(marker);
  if(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches)$('hint').firstElementChild.textContent='Tap to walk';
  controls();view.pick(0);goTo('ford',0);hud();frame();$('loading').remove()}
main().catch(e=>{console.error(e);$('loading').textContent='This scene needs WebGL: open it in a recent browser.'});
