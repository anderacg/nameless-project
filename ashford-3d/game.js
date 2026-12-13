'use strict';
const $=id=>document.getElementById(id),T=THREE,pi=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
let seed=737;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)];
const world=$('world'),scene=new T.Scene(),camera=new T.OrthographicCamera(-200,200,120,-120,1,1400);
let renderer;
const buildings=[],sprites={},models={},clock=new T.Clock(),keys=new Set(),walls=[],actors=[],plants=[],boxes=[],glows=[],flags=[];
const river=x=>61+10*Math.sin(x*.028)+3*Math.cos(x*.059),half=x=>19+3*Math.sin(x*.038);
const wet=(x,z)=>Math.abs(z-river(x))<half(x);
const deck=(x,z)=>Math.abs(x)<14&&z>=30&&z<=98;
const rise=z=>Math.max(0,Math.min(4,(z-30)*.24,(98-z)*.24));
let yaw=.19,pitch=.64,zoom=1,time=0,dark=false,night=0,hero,water,mill,land,marker,ambient,sun,focus=new T.Vector3(),targetYaw=yaw;
let inspecting=false,returnZoom=1,returnYaw=0,selected=0,characterAtlas;
const targetPitch=.64, targetYaw0=.19;
function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return c
}
function texture(c){
 const t=new T.CanvasTexture(c);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;return t;
}
async function imageOf(src){
 const img=new Image();img.src=src;await img.decode();return img
}
async function load(){
 const atlas=texture(await imageOf(ASSETS.atlas));
 const windows=texture(await imageOf(ASSETS.windows));
 const material=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,emissiveMap:windows,emissive:0xffedce,emissiveIntensity:0});
 for(const [name,data] of Object.entries(ASSETS.models)){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.verts,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));g.setIndex(data.idx);g.computeVertexNormals();
  models[name]=new T.Mesh(g,material)
 }
 await Promise.all(Object.entries(ASSETS.sprites).map(async([name,[src,w,h,x,y]])=>{
  const tex=texture(await imageOf(src));sprites[name]={tex,w,h,x,y};
 }));
}
const unitBox=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1);
function block(x,y,z,w,h,d,color,angle=0){
 boxes.push([x,y,z,w,h,d,color,angle])
}
function finishBlocks(){
 const m=new T.InstancedMesh(unitBox,new T.MeshLambertMaterial(),boxes.length),obj=new T.Object3D();
 boxes.forEach(([x,y,z,w,h,d,c,a],i)=>{
  obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.set(w,h,d);obj.updateMatrix();
  m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(c));
 });
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
const shadowTex=texture(canvas(40,32,(g,w,h)=>{
 for(let i=0;i<5;i++){g.fillStyle='rgba(20,23,41,.15)';g.beginPath();g.ellipse(w/2,h/2,20-i*2,16-i*2,0,0,pi*2);g.fill()}
}));
const allShadows=[];
function shadow(x,z,w,d,h=.18,opacity=1){
 const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity}));
 m.rotation.x=-pi/2;m.scale.set(w,d,1);m.position.set(x,h,z);if(!hero&&w>14)allShadows.push(m);else scene.add(m);return m
}
function obstacle(x,z,w,d){walls.push([x,z,w/2,d/2])}
function building(name,x,z,scale,a,w,d,height=scale*1.15){
 const b=models[name].clone();b.position.set(x,.04,z);b.rotation.y=a;b.scale.set(scale,height,scale);b.castShadow=b.receiveShadow=true;scene.add(b);
 buildings.push({mesh:b,x,z,w,d});
 obstacle(x,z,w,d);shadow(x,z,w*1.5,d*1.65,.14,.75);return b
}
const roadX=z=>z<-60?0:-5+6*Math.sin((z-2)*.043);
const laneZ=x=>-2+7*Math.sin((x-8)*.032);
function road(x,z){
 const span=Math.max(-z-165,Math.abs(x-(z>30&&z<98?0:roadX(z)))-11);
 const cross=Math.abs(z-laneZ(x))-9;
 const plaza=Math.hypot(x*.72,z+9)-24;
 const north=Math.min(Math.abs(z+70)-6,
  Math.max(Math.abs(x)-90,Math.abs(z+151)-15),
  Math.max(Math.abs(Math.abs(x)-82)-10,Math.abs(z+204)-62));
 return Math.min(span,cross,plaza,north, Math.hypot(x+86,z+18)-20,Math.hypot(x-105,z+14)-16)
}
function ground(){
 const n=1024;
 const map=canvas(n,n,(g,w,h)=>{
  const data=g.createImageData(w,h);
  const colors=['536d43','698448','829e51','92ab56','a6b65c','bbc269','938557','b39360','c5a369','d2b174','e1c38d','80765a','655c50','b5ab8b'].map(s=>parseInt(s,16));
  const noise=Float32Array.from({length:65536},rand);
  function field(x,z,k){const a=x/k,b=z/k,i=Math.floor(a),j=Math.floor(b),f=a-i,t=b-j,o=(i+j*256)&65535;
   return (1-t)*((1-f)*noise[o]+f*noise[(o+1)&65535])+t*((1-f)*noise[(o+256)&65535]+f*noise[(o+257)&65535])
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i-512,z=j-512,r=Math.abs(z-river(x))-half(x),s=field(i,j,24)*.48+field(i,j,7)*.28+field(i,j,3)*.17+rand()*.12;
   const a=road(x,z)+(s-.5)*10+rand()*2;
   let k=clamp(Math.floor((s-.1)*7),0,5);
   if(a<0) k=clamp(Math.floor(6.4+4*s-a*.055),7,10);
   else if(a<1.9)k=rand()<.47?6:2;
   if(r<3+field(i,j,7)*3)k=rand()<.23?13:r<1?12:11;
   const c=colors[k],p=(j*w+i)*4;data.data.set([c>>16,c>>8&255,c&255,255],p)
  }
  g.putImageData(data,0,0);
  for(let i=0;i<82000;i++){
   const x=Math.floor(rand()*670-335),z=Math.floor(rand()*650-325),r=road(x,z);
   if(wet(x,z))continue;
   g.fillStyle=r<0?pick(['#edcf9d','#ae8959','#997550','#c09a68','#e5bd80']):pick(['#607739','#bcc562','#93b354','#e2d370','#748e47']);
   const w=1+Math.floor(rand()*3);g.fillRect(512+x,512+z,w,1);
   if(r<0&&w===3){g.fillStyle='#eccb8e';g.fillRect(512+x,511+z,w-1,1)}
  }
 });
 const geo=new T.PlaneGeometry(1024,1024,192,63);geo.rotateX(-pi/2);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const a=i%193,b=Math.floor(i/193);
  const x=a<6?-512+32*a:a>186?320+32*(a-186):(a-96)*320/90;
  const mid=river(x),edge=half(x);
  const z=b<29?-512+(mid-edge+504)*b/29:b>36?mid+edge+8+(504-mid-edge)*(b-36)/27:
    mid+[-edge-8,-edge-2,-edge, -edge+5,edge-5,edge,edge+2,edge+8][b-29];
  pos.setX(i,x);pos.setZ(i,z);geo.attributes.uv.setXY(i,x/1024+.5,.5-z/1024);
  let y=clamp(Math.abs(z-mid)-edge,-5,0);
  if(Math.abs(z)>180||Math.abs(x)>200)y+=clamp((Math.max(z,-z-162,Math.abs(x))-205)/80,0,1)*(28+Math.sin(x*.053)*9+Math.cos(z*.046)*12);
  pos.setY(i,y)
 }
 geo.computeVertexNormals();land=new T.Mesh(geo,new T.MeshLambertMaterial({map:texture(map)}));land.receiveShadow=true;scene.add(land);
 const shader=new T.ShaderMaterial({uniforms:{uTime:{value:0},night:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;uniform float uTime,night;float hash(vec2 p){return fract(sin(dot(p,vec2(14.22,42.635)))*4345.633);}void main(){vec2 q=floor(v.xz*1.25)/1.25;float bank=19.+3.*sin(q.x*.038)-abs(q.y-61.-10.*sin(q.x*.028)-3.*cos(q.x*.059));float t=floor(uTime*7.)/7.;float f=sin(q.y*.75+sin(q.x*.2+t)+sin(q.y*.39+t*.5));vec3 c=bank<2.?vec3(.48,.79,.71):bank<6.+f?vec3(.27,.69,.68):f>.49?vec3(.20,.59,.65):vec3(.17,.54,.62);float r=hash(floor(vec2((q.x+3.*t)/6.,q.y*1.25)));if(r>.968||bank<.85&&r>.3)c=vec3(.83,.93,.79);else if(r<.085)c*=.87;else if(r>.91)c*=1.16;gl_FragColor=vec4(c*mix(vec3(1.),vec3(.32,.50,.72),night),1.);}'});
 const riverPlane=new T.PlaneGeometry(1024,1024);riverPlane.rotateX(-pi/2);
 water=new T.Mesh(riverPlane,shader);water.position.y=-.7;scene.add(water)
}
function bridge(){
 for(let z=30;z<=98;z+=2){
  const y=rise(z);
  block(0,y-1.3,z,29,2.6,2.03,pick([0xaf7544,0xd19a59,0xc99659,0xc3874d]));
  for(let s of [-1,1]){
   block(s*13.5,y+.4,z,1.35,1.6,2.04,0x653f2b);
   if((z-30)%8===0){
    block(s*14,y/2-1,z,2.3,14+y,2.2,0x805437);
    block(s*14,y+6,z,2.35,.8,2.35,0xc39557);
    block(s*14,y+4.2,z,2.5,.8,2.5,0x544236)
   }
   block(s*14,y+4,z,1.1,1.1,2.1,0xa67245);
   if(z%4===0)block(s*11.4,y+.08,z,.7,.25,.7,0x574036)
  }
 }
 for(const z of [38,62,88])for(let s of [-1,1])block(s*12,-2,z,3,9,3,0x543e33)
}
function fence(x,z,n,a=0){
 const dx=Math.cos(a),dz=-Math.sin(a);
 for(let i=0;i<=n;i++){
  block(x+dx*i*8,3,z+dz*i*8,1.35,6,1.4,0x71462e,a);
  block(x+dx*i*8,6,z+dz*i*8,1.4,.45,1.45,0xc69558,a);
  if(i<n)for(let h of [2,4.5])block(x+dx*(i*8+4),h,z+dz*(i*8+4),8.2,.87,1,0xa37142,a)
 }
 obstacle(x+dx*n*4,z+dz*n*4,Math.abs(dx)*n*8+1,Math.abs(dz)*n*8+1)
}
function windmill(){
 building('windmill8',128,-40,2.18,0,55,54,2.32);
 mill=new T.Group();mill.position.set(128,42,-4);mill.scale.setScalar(1.19);scene.add(mill);
 function bar(g,x,y,z,w,h,d,c){
  const m=new T.Mesh(unitBox,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m)
 }
 for(let i=0;i<4;i++){
  const wing=new T.Group();mill.add(wing);wing.rotation.z=pi/2*i;
  bar(wing,0,17,0,1.7,34,1.4,0x513121);bar(wing,3.5,21,-.45,6,24,.6,0xffe6ab);
  bar(wing,6.8,21,0,.8,25,1,0x965a32);
  for(let j=9;j<35;j+=4)bar(wing,3.1,j,.3,8,.55,.7,0xad7143);
 }
 bar(mill,0,0,1,5,5,3,0x493329);bar(mill,0,0,3,2.9,2.9,2,0xe3ad62)
}
function banner(x,z,h){
 block(x,h/2,z,.8,h,1,0x63432c);block(x,h,z,1.6,2,1.6,0xffcf65);
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:texture(canvas(24,14,(g,w,h)=>{
  g.fillStyle='#223975';g.fillRect(0,0,w,h);g.fillStyle='#3f68b7';g.fillRect(0,1,w,11);
  g.fillStyle='#ffd061';g.fillRect(0,0,w,1);g.fillRect(0,13,w,1);g.fillRect(2,6,11,2);g.fillRect(6,2,3,10)
 }))});
 const geo=new T.PlaneGeometry(13,8,12,1);geo.translate(6.5,-4,0);
 const m=new T.Mesh(geo,mat);scene.add(m);m.position.set(x,h-1,z);flags.push(m)
}
function wheat(x,z,w,d){
 for(let i=0;i<w;i+=1.4)for(let j=0;j<d;j+=1.5){
  const h=2+rand()*2.5,X=x+i+rand(),Z=z+j+rand();
  block(X,h*.5,Z,1.22,h,1.3,pick([0xc7862b,0xd39837,0xb87827]));
  block(X,h+.5,Z,.75,1.5,1,pick([0xffcf54,0xf4c349,0xffdc71]))
 }
}
function decorate(){
 const atlas=canvas(512,512,()=>{}),g=atlas.getContext('2d'),uvs={};let x=1,y=1,row=0;
 for(const [name,s] of Object.entries(sprites)){
  if(x+s.w>=512){x=1;y+=row+2;row=0}row=Math.max(row,s.h);
  uvs[name]=[x,y];g.drawImage(s.tex.image,x,y);x+=s.w+2;
 }
 const pos=[],uv=[],idx=[],anchors=[],colors=[];
 function plant(name,x,z,k,y=0){
  const s=sprites[name],i=pos.length/3,[u,v]=uvs[name],c=new T.Color(0xffffff);
  if(!/rock|flower|reed/.test(name)){c.setRGB(1,.98,.82);if(z<-110)c.setRGB(.77,.89,1)}
  for(const [a,b] of [[0,0],[0,1],[1,1],[1,0]]){
   pos.push((s.w*a-s.x)*k,(s.y-s.h*b)*k,0);uv.push((u+s.w*a)/512,1-(v+s.h*b)/512);anchors.push(x,y,z);colors.push(c.r,c.g,c.b)
  }
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const trees=[];
 function tree(x,z,k,name){
  const h=k*28;
  if(z<-55&&z>fort.rear-22&&Math.abs(x)<fort.edge+20)return;
  if(wet(x,z)||road(x,z)<3||walls.some(([X,Z,w,d])=>Math.abs(x-X)<w+3&&Math.abs(z-Z)<d+3))return;
  if(trees.some(([X,Z])=>(X-x)**2+(Z-z)**2<120))return;
  trees.push([x,z]);plant((name||pick(['oak','beech','ash','pine','maple','birch']))+Math.floor(rand()*5),x,z,k);
  if(Math.abs(x)<195&&z>-315&&z<170){
   obstacle(x,z,4,4);shadow(x+4,z+1,h*.88,h*.44,.16,.82)
  }
 }
 for(const [x,z,k,n] of [[-100,25,1.36,'maple'],[-82,37,.84,'oak'],[-122,12,1.2,'pine'],[77,34,.61,'oak'],[137,17,1.4,'maple'],[-124,-52,1.7,'ash'],[-56,-78,1.4,'beech'],[54,-75,1.25,'maple'],[64,-92,1.48,'oak'],[-47,132,1.04,'ash'],[88,134,1.05,'beech'],[-78,113,1.22,'maple'],[21,-63,.65,'birch'],[-137,-3,1.2,'beech'],[155,-85,1.8,'pine']])tree(x,z,k,n);
 for(let i=0;i<1090;i++){
  let x=rand()*610-305,z=rand()*690-395;
  if(z<-155||Math.abs(x)>162||z>172||z>110&&Math.abs(x)>148)tree(x,z,.81+rand()*.75)
 }
 for(let i=0;i<2070;i++){
  const x=rand()*435-218,z=rand()*390-188;
  if(z<-59&&Math.abs(x)<fort.edge+14)continue;
  if(wet(x,z)||road(x,z)<1||walls.some(([X,Z,w,d])=>Math.abs(x-X)<w&&Math.abs(z-Z)<d))continue;
  const type=rand()<.5?'flower':rand()<.6?'bush':'fern';
  plant(type+Math.floor(rand()*5),x,z,.36+rand()*.55)
 }
 for(let i=0;i<420;i++){
  const x=rand()*466-233,side=rand()<.5?1:-1,z=river(x)+side*(half(x)+rand()*5-.75);
  if(Math.abs(x)>18)plant(pick(['rock','rock','reed','bush'])+Math.floor(rand()*5),x,z,.4+rand()*.74,-.25)
 }
 const geom=new T.BufferGeometry();
 for(const [key,values,n] of [['position',pos,3],['anchor',anchors,3],['uv',uv,2],['color',colors,3]])geom.setAttribute(key,new T.Float32BufferAttribute(values,n));geom.setIndex(idx);
 const mat=new T.ShaderMaterial({uniforms:{atlas:{value:texture(atlas)},night:{value:0},hero:{value:new T.Vector3()},sunset:{value:0}},side:T.DoubleSide,
 vertexShader:'attribute vec3 anchor,color;varying vec2 st;varying vec3 tint;uniform vec3 hero;void main(){vec4 p=modelViewMatrix*vec4(anchor,1.);vec3 d=p.xyz-(modelViewMatrix*vec4(hero,1.)).xyz;float cover=smoothstep(5.,14.,abs(d.x)+max(0.,abs(d.y+10.)-14.));if(d.z>1.)p.xy+=position.xy*mix(.15,1.,cover);else p.xy+=position.xy;gl_Position=projectionMatrix*p;st=uv;tint=color;}',fragmentShader:'uniform sampler2D atlas;uniform float night;varying vec2 st;varying vec3 tint;void main(){vec4 c=texture2D(atlas,st);if(c.a<.72)discard;gl_FragColor=vec4(c.rgb*tint*mix(vec3(1.22,1.15,1.1),vec3(.17,.29,.62),night),1.);\n#include <colorspace_fragment>\n}'});
 const m=new T.Mesh(geom,mat);m.frustumCulled=false;plants.push(m);scene.add(m)
}
function lantern(x,z,strength=1){
 block(x,6,z,1.1,12,1.1,0x4e3727);block(x,12,z,2.4,1,2.4,0x493829);block(x,16,z,2.7,1,2.7,0x44322a);
 const torch=new T.Mesh(unitBox,new T.MeshBasicMaterial({color:0xffdd79}));torch.scale.set(1.8,3,1.8);torch.position.set(x,14,z);scene.add(torch);
 const aura=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));aura.position.set(x,14,z);aura.scale.set(26,26,1);scene.add(aura);
 const pool=new T.Mesh(plane,new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pool.rotation.x=-pi/2;pool.position.set(x,.38,z);pool.scale.set(55,55,1);scene.add(pool);
 pool.userData.strength=strength;
 glows.push(aura,pool)
}
const glowTex=texture(canvas(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffe99d');r.addColorStop(.36,'#ffa33993');r.addColorStop(1,'#ff6b1800');g.fillStyle=r;g.fillRect(0,0,64,64)}));
function actor(name,x,z,size,route=[]){
 const model=new PixelCharacter(characterAtlas,name,size);
 const m=model.mesh;
 m.position.set(x,.4,z);
 const shade=shadow(x,z,14,7);
 const a={name,x,z,m,model,shade,size,route};
 actors.push(a);
 return a
}
function build(){
 characterAtlas=new CharacterAtlas(5+watch.length);
 ground();bridge();
 building('keep3',0,-239,1.04,0,129,133,1.2);
 stronghold();
 building('tavern7',-105,-33,.83,0,90,55,1);
 building('townhouse2',-118,27,1.04,.12,44,36);
 building('cottage3',57,-29,1,-.12,48,43);
 building('cottage7',-170,-72,1.18,.12,46,39);
 building('smithy4',-164,-143,1.31,.2,54,43);
 building('chapel4',158,-188,1.48,.05,46,54);
 building('tower1',166,-118,1.45,0,48,49);
 building('well2',-30,-16,1.05,0,21,17);
 building('stall4',-70,22,1.21,.08,30,22);
 building('stall4',-36,22,1.22,-.07,30,22);
 building('barn3',133,124,1.2,-.08,55,46);
 building('cottage7',-125,121,1.48,.1,54,55);
 windmill();
 banner(-15,30,22);banner(15,30,22);
 fence(43,13,8);fence(43,13,4,-pi/2);fence(51,45,7);
 wheat(47,17,56,25);fence(-99,105,4);fence(48,107,5);
 fence(-96,-3,3);fence(-142,48,7);
 for(const [x,z] of [[-19,24],[19,24],[-15,98],[15,98],[-32,-44],[-72,5],[76,1],[9,-12]])lantern(x,z);
 decorate();finishBlocks();
 const shades=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity:.84,depthWrite:false}),allShadows.length);
 allShadows.forEach((o,i)=>{o.updateMatrix();shades.setMatrixAt(i,o.matrix)});scene.add(shades);
 hero=actor('hero',0,42,.5);
 postWatch();
 actor('brann',-52,6,.52);
 actor('elske',-15,-2,.48,[[-55,-2],[-16,-2],[-11,-31],[-15,-2]]);
 actor('militia',53,6,.49,[[109,1],[65,5],[38,5],[11,-5]]);
 actor('tavi',-27,-32,.52,[[6,-32],[5,-52],[-22,-32]]);
 selectActor(0);
 const ring=new T.RingGeometry(5.5,6.5,24);marker=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xffeda1,side:T.DoubleSide}));marker.rotation.x=-pi/2;marker.visible=false;scene.add(marker);
 const cursor=new T.Mesh(new T.OctahedronGeometry(1.8),new T.MeshBasicMaterial({color:0xffdd70}));cursor.scale.y=1.5;hero.cursor=cursor;scene.add(cursor);
}
const limits=184, step=3, grid=127, originX=63,originZ=110,rows=162;
const blocked=(x,z)=>Math.abs(x)>limits||z<fort.rear+11||z>145||wet(x,z)&&!deck(x,z)||walls.some(([a,b,w,d])=>Math.abs(a-x)<w+2&&Math.abs(b-z)<d+2);
function walk(x,z){
 const cell=(x,z)=>Math.round(x/step)+originX+(Math.round(z/step)+originZ)*grid;
 const xy=i=>[(i%grid-originX)*step,(Math.floor(i/grid)-originZ)*step];
 const start=cell(hero.x,hero.z),prev=new Int32Array(rows*grid).fill(-1),q=[start];prev[start]=start;
 let best=start,dist=1e9;
 for(let i=0;i<q.length;i++){
  const k=q[i],[X,Z]=xy(k),d=(x-X)**2+(z-Z)**2;
  if(d<dist){dist=d;best=k;if(d<2)break}
  for(const offset of [1,-1,grid,-grid,grid+1,grid-1,-grid+1,-grid-1]){
   const j=k+offset;if(prev[j]>=0)continue;
   const [a,b]=xy(j);if(blocked(a,b)||blocked((X+a)/2,(Z+b)/2))continue;
   prev[j]=k;q.push(j)
  }
 }
 const path=[];for(let k=best;k!==start;k=prev[k])path.push(xy(k));
 hero.route=path.reverse();const [a,b]=xy(best);
 marker.position.set(a,deck(a,b)?rise(b)+.4:.4,b);marker.visible=!!path.length;
}
function updateActors(dt){
 for(const a of actors){
  const player=a===hero;let dx=0,dz=0,distance=0;
  if(player&&selected===0){
   const u=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
   const v=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
   if(u||v){dx=u*Math.cos(yaw)+v*Math.sin(yaw);dz=v*Math.cos(yaw)-u*Math.sin(yaw);a.route=[];distance=100}
  }
  const speed=player?40:(a.post?.speed??9);
  if(a.pause>0){
   a.pause-=dt;
   if(a.post.high){
    const facing=Math.abs(a.x)>fort.edge-1?Math.sign(a.x)*pi/2:0;
    const rig=a.model.rig,delta=facing-rig.facing;
    rig.facing+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-5*dt))
   }
  }
  else if(a.route.length){
   const [tx,tz]=a.route[0];dx=tx-a.x;dz=tz-a.z;distance=Math.hypot(dx,dz);
   if(distance<=Math.max(.01,dt*speed)){
    const p=a.route.shift();
    if(!player)a.route.push(p);
    if(a.post)a.pause=a.post.high?1.75:1.1
   }
  }
  const len=Math.hypot(dx,dz),move=len>0?Math.min(distance,dt*speed)/len:0;
  const oldX=a.x,oldZ=a.z;
  const nx=a.x+dx*move,nz=a.z+dz*move;
  if(player&&a.route.length&&!blocked(nx,nz)){a.x=nx;a.z=nz}
  else {
  if(!player||!blocked(nx,a.z))a.x=nx;
  if(!player||!blocked(a.x,nz))a.z=nz;}
  const y=a.post?.high?fort.walk:deck(a.x,a.z)?rise(a.z):0;
  a.m.position.set(a.x,y+.4,a.z);
  a.shade.position.set(a.x,y+.24,a.z);
  a.model.update(dt,a.x-oldX,a.z-oldZ);
  if(player){
   a.cursor.position.set(a.x,y+21+Math.sin(time*3)*.8,a.z);
   a.cursor.rotation.y=time*2;
   a.cursor.visible=!inspecting;
   marker.visible=!!a.route.length;
  }
 }
 characterAtlas.render()
}
function lighting(){
 ambient=new T.HemisphereLight(0xffefd8,0xb7c8fa,1.99);scene.add(ambient);
 sun=new T.DirectionalLight(0xffe6b9,1.94);sun.position.set(-156,224,95);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-355,right:355,top:315,bottom:-315,near:1,far:650});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00028;sun.shadow.normalBias=.21;scene.add(sun);
 scene.fog=new T.FogExp2(0xcbd3a1,.00016);scene.background=new T.Color(0x6a8448)
}
function resize(){
 const w=innerWidth,h=innerHeight;
 const scale=Math.max(1.1,Math.min(w/552,h/340));
 renderer.setSize(Math.round(w/scale),Math.round(h/scale),false);
 const width=Math.min(444,Math.max(238,288*w/h));
 camera.left=-width/(2*zoom);camera.right=-camera.left;camera.top=-camera.left*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix()
}
function clearView(subject){
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 for(const {mesh,x,z,w,d} of buildings){
  const dx=x-subject.x,dz=z-subject.z;
  const front=sin*dx+cos*dz;
  const width=(Math.abs(cos)*w+Math.abs(sin)*d)*.55;
  mesh.visible=front<1||Math.abs(dx*cos-dz*sin)>width+7
 }
}
function frame(){
 const dt=Math.min(.06,clock.getDelta());time+=dt;
 if(keys.has('q'))targetYaw-=dt*1.4;if(keys.has('e'))targetYaw+=dt*1.4;
 yaw+=(targetYaw-yaw)*(1-Math.exp(-12*dt));
 night+=((dark?1:0)-night)*(1-Math.exp(-5*dt));
 models.keep3.material.emissiveIntensity=night*1.6;
 ambient.intensity=2.05-night*1.25;sun.intensity=1.9-night*1.35;
 ambient.color.setRGB(1-night*.79,.93-night*.51,.86+night*.12);sun.color.setRGB(1-night*.61,.83-night*.37,.62+night*.24);
 for(const glow of glows)glow.material.opacity=(.06+.79*night)*(glow.userData.strength??1);

 water.material.uniforms.night.value=night;water.material.uniforms.uTime.value=time;
 mill.rotation.z=-time*.41+.4;
 for(const m of flags){const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i);pos.setZ(i,Math.sin(x*.6-time*4)*x*.13)}pos.needsUpdate=true}
 updateActors(dt);
 const subject=actors[selected];
 if(inspecting)clearView(subject);
 const inside=clamp((fort.front-hero.z)/48,0,1)*clamp((hero.z-fort.rear)/72,0,1)*clamp((fort.edge-Math.abs(hero.x))/24,0,1);
 const tilt=inspecting?pitch:pitch+inside*.24*clamp((1.18-pitch)/.56,0,1);
 for(const p of plants){
  p.material.uniforms.night.value=night;
  p.material.uniforms.hero.value.copy(subject.m.position)
 }
 const villageOffset=innerWidth<innerHeight?40:Math.min(74,camera.top*.53);
 const keepOffset=Math.min(123,camera.top*zoom*.97)*(1-.46*inside);
 const offset=inspecting?0:T.MathUtils.lerp(villageOffset,keepOffset,clamp((-hero.z-10)/37,0,1));
 focus.lerp(new T.Vector3(subject.x-Math.sin(yaw)*offset/zoom,inspecting?eyeLevel(subject):1,subject.z-Math.cos(yaw)*offset/zoom),1-Math.exp(-(inspecting?24:6)*dt));
 const arm=490;
 camera.position.set(focus.x+Math.sin(yaw)*Math.cos(tilt)*arm,focus.y+Math.sin(tilt)*arm,focus.z+Math.cos(yaw)*Math.cos(tilt)*arm);camera.lookAt(focus);
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
function eyeLevel(actor){
 return actor.m.position.y+actor.size*(actor.name==='knight'?17.4:15.2)/Math.cos(pitch)
}
function selectActor(index){
 const changed=index!==selected;
 actors[selected].model.setCloseup(false);
 selected=(index+actors.length)%actors.length;
 const actor=actors[selected];
 actor.model.setCloseup(inspecting);
 $('who').textContent=actor.post?.label??outfits[actor.name].label;
 $('number').textContent=(selected+1)+' / '+actors.length;
 if(inspecting){
  focus.set(actor.x,eyeLevel(actor),actor.z);
  if(changed)yaw=targetYaw=actor.model.rig.facing+.19
 }else{
  focus.set(hero.x,1,hero.z)
 }
}
function setZoom(n){
 zoom=clamp(n,.82,Math.min(14,Math.max(5,22*innerHeight/innerWidth)));
 const wasInspecting=inspecting;
 inspecting=zoom>2.2;
 if(inspecting!==wasInspecting){
  $('picker').hidden=!inspecting;
  $('heading').hidden=inspecting;
  $('hint').hidden=inspecting;
  characterAtlas.shade.visible=inspecting;
  if(!inspecting){
   for(const {mesh} of buildings)mesh.visible=true;
   if(selected!==0)yaw=targetYaw=returnYaw
  }else returnYaw=targetYaw;
  if(!inspecting&&selected!==0)selectActor(0);
  else actors[selected].model.setCloseup(inspecting)
 }
 $('inspect').setAttribute('aria-pressed',String(inspecting));
 resize()
}
function inspect(){
 if(inspecting){setZoom(returnZoom);return}
 returnZoom=zoom;
 setZoom(Math.min(9,Math.max(5,14*innerHeight/innerWidth)));
 selectActor(0)
}
function toggle(){
 dark=!dark;
 $('light').innerHTML=dark?'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 15A9 9 0 0 1 9 3a9.4 9.4 0 1 0 11 12"/></svg>':dayIcon;
}
const dayIcon=$('light').innerHTML;
function visitKeep(){
 setZoom(innerWidth<innerHeight ? .94 : 1.07);
 hero.x=0;hero.z=-47;hero.route=[];hero.model.rig.facing=pi;
 yaw=targetYaw=innerWidth<innerHeight ? .055 : .105;pitch=.62;
 const distance=Math.min(123/zoom,camera.top*.97);
 focus.set(-Math.sin(yaw)*distance,1,hero.z-Math.cos(yaw)*distance)
}
function reset(){
 setZoom(1);targetYaw=yaw=targetYaw0;pitch=targetPitch;hero.x=0;hero.z=42;hero.route=[];hero.model.rig.facing=0;focus.set(-12,1,42-Math.min(74,camera.top*.53))
}
function controls(){
 $('left').onclick=()=>targetYaw-=pi/4;$('right').onclick=()=>targetYaw+=pi/4;
 $('in').onclick=()=>setZoom(zoom*1.25);$('out').onclick=()=>setZoom(zoom/1.25);
 $('inspect').onclick=inspect;
 $('prev').onclick=()=>selectActor(selected-1);
 $('next').onclick=()=>selectActor(selected+1);
 $('fort').onclick=visitKeep;
 $('home').onclick=reset;$('light').onclick=toggle;
 if(navigator.maxTouchPoints)$('hint').firstElementChild.textContent='Tap to walk';
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 const hide=()=>$('hint').style.opacity=0;
 if(matchMedia('(pointer:coarse)').matches)$('hint').firstElementChild.textContent='Tap to walk';
 const pointers=new Map();let drag=null;
 function span(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 world.onpointerdown=e=>{
  world.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch,active:pointers.size>1};
  if(pointers.size===2){drag.span=span();drag.zoom=zoom}
 };
 world.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!drag)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>6)drag.active=true;
  if(!drag.active)return;hide();
  if(pointers.size===2&&drag.span)setZoom(drag.zoom*span()/drag.span);
  else if(pointers.size===1&&!drag.span){targetYaw=drag.yaw-dx*.007;pitch=clamp(drag.pitch+dy*.004,.38,1.18)}
 };
 world.onpointerup=e=>{
  if(selected===0&&drag&&!drag.active&&pointers.size===1){
   const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera);
   const pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(pt&&deck(pt.x,pt.z))ray.ray.at((rise(pt.z)-ray.ray.origin.y)/ray.ray.direction.y,pt);
   if(pt)walk(pt.x,pt.z);hide()
  }
  pointers.delete(e.pointerId);drag=null
 };
 world.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
 world.onwheel=e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001))};
 window.onkeydown=e=>{const k=e.key.toLowerCase();keys.add(k);if(!e.repeat){if(inspecting&&k==='[')selectActor(selected-1);if(inspecting&&k===']')selectActor(selected+1);if(k==='f')visitKeep();if(k==='c')inspect();if(k==='n')toggle();if(k==='r')reset();if(k==='='||k==='+')setZoom(zoom*1.2);if(k==='-')setZoom(zoom/1.2)}hide()};
 window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>keys.clear();window.onresize=()=>setZoom(zoom)
}
function crest(){
 const g=$('shield').getContext('2d');
 for(let y=1;y<=18;y++){const i=Math.max(1,Math.floor((y-10)*.88));g.fillStyle='#f4cf7d';g.fillRect(i,y,18-i*2,1);
 if(y>1&&y<18){g.fillStyle='#31569b';g.fillRect(i+1,y,16-i*2,1);g.fillStyle='#203d73';g.fillRect(9,y,8-i,1)}}
 g.fillStyle='#fbd677';g.fillRect(8,4,2,11);g.fillRect(4,7,10,2);g.fillRect(7,7,4,3)
}
async function main(){
 renderer=new T.WebGLRenderer({canvas:world,antialias:false,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 await load();lighting();build();controls();crest();visitKeep();frame();$('loading').remove()
}
main().catch(e=>{console.error(e);$('loading').textContent='This scene needs WebGL. Open it in a recent browser with hardware acceleration enabled.'})
