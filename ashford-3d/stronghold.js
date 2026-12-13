const fort={edge:108,front:-90,rear:-320,walk:44};
const watch=[
 {name:'knight',label:'Gate knight',speed:7,route:[[-15,-68],[-57,-68],[-57,-62],[-15,-62]]},
 {name:'spearman',label:'East guard',speed:8,route:[[39,-64],[16,-64],[16,-72],[68,-72],[68,-64]]},
 {name:'guard',label:'West guard',speed:9,route:[[-48,-151],[-88,-151],[-88,-257],[-76,-257],[-76,-163],[-15,-163],[-15,-139]]},
 {name:'guard',label:'Yard guard',speed:8,route:[[54,-167],[16,-167],[16,-145],[89,-145],[89,-248],[77,-248],[77,-167]]},
 {name:'archer',label:'West archer',speed:7,route:[[-52,-90],[-87,-90],[-43,-90]],high:true},
 {name:'archer',label:'East archer',speed:6,route:[[72,-90],[43,-90],[87,-90]],high:true},
 {name:'archer',label:'West walk',speed:8,route:[[-108,-206],[-108,-295],[-108,-116]],high:true},
 {name:'archer',label:'East walk',speed:7,route:[[108,-139],[108,-295],[108,-116]],high:true}
];

function postWatch(){
 for(const post of watch){
  const [[x,z],...rest]=post.route;
  const a=actor(post.name,x,z,post.name==='knight'?.53:.5,[...rest,[x,z]]);
  a.post=post;
  a.pause=0;
  a.model.rig.facing=Math.atan2(rest[0][0]-x,rest[0][1]-z)
 }
}

function masonryTexture(c){
 const map=texture(c);
 map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;
 return map
}

function masonry(){
 const c=canvas(96,96,g=>{
  g.fillStyle='#665b55';g.fillRect(0,0,96,96);
  for(let j=0;j<12;j++){
   for(let i=0;i<6;i++){
    const x=i*16+(j%2)*8,y=j*8;
    const color=pick(['#a99b86','#b1a48e','#9b9186','#b9ae9e','#a69c90','#ac9f8b']);
    for(const u of [x,x-96]){
     g.fillStyle=color;g.fillRect(u,y,15,7);
     g.fillStyle='#d7c6a5';g.fillRect(u,y,15,1);
     g.fillStyle='#82776a';g.fillRect(u,y+6,15,1)
    }
    for(let p=0;p<5;p++){
     g.fillStyle=pick(['#948778','#c5b59f','#b6aa98']);
     g.fillRect((x+Math.floor(rand()*14))%96,y+1+Math.floor(rand()*5),2,1)
    }
   }
  }
 });
 const map=masonryTexture(c);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return new T.MeshLambertMaterial({map})
}

function roofTiles(){
 const tiles=masonryTexture(canvas(96,64,g=>{
  for(let row=0;row<16;row++){
   for(let x=0;x<96;x+=6){
    const y=row*4,u=x+3*(row%2);
    for(const start of [u,u-96]){
     g.fillStyle=pick(['#a33e2e','#ae4935','#b35138','#8d382a','#b8402b']);
     g.fillRect(start,y,6,4);
     g.fillStyle='#713027';g.fillRect(start,y+3,6,1);g.fillRect(start,y,1,3);
     g.fillStyle='#d6744a';g.fillRect(start+1,y,3,1)
    }
   }
  }
 }));
 tiles.wrapS=T.RepeatWrapping;
 tiles.repeat.set(1,.55);
 return new T.MeshLambertMaterial({map:tiles,flatShading:true})
}
function stronghold(){
 const stone=masonry(),tiles=roofTiles(),{front,rear,edge,walk}=fort;
 const gateX=24,gateRadius=12,depth=16;
 const base=0x766b65,cap=0xd3c6ad,dark=0x4c423d;
 function stonework(geo,x,y,z,w,h){
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/48,uv.getY(i)*h/48);
  const mesh=new T.Mesh(geo,stone);
  mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);return mesh
 }
 function curtain(x,z,length,angle){
  const cs=Math.round(Math.cos(angle)),sn=Math.round(Math.sin(angle));
  const section=(along,y,across,w,h,d,col)=>block(x+cs*along+sn*across,y,z-sn*along+cs*across,w,h,d,col,angle);
  // End the stone core inside the coping so only the cap draws the walking surface.
  const height=walk-.6;
  const wall=stonework(new T.BoxGeometry(length,height,depth),x,height/2,z,length,height);
  wall.rotation.y=angle;
  obstacle(x,z,cs?length:depth,cs?depth:length);
  section(0,2.6,0,length,5.2,depth+3,base);
  section(0,5.6,0,length,1.1,depth+2.6,0xb1a38c);
  section(0,walk-3,0,length,2,depth+1.5,base);
  section(0,walk-.95,0,length,1.9,depth+2.3,cap);
  section(0,walk+1.55,7,length,3.2,3.3,0x9a8e83);
  section(0,walk+3.2,7,length,.75,3.7,cap);
  section(0,walk+.82,-7,length,1.7,2,0xa3998c);
  const n=Math.round(length/10);
  for(let i=0;i<n;i++){
   const u=((i+.5)/n-.5)*length;
   section(u,walk+5.55,7,5.75,4.4,3.15,0xaa9f90);
   section(u,walk+7.96,7,6.2,.84,3.7,cap);
   section(u,walk-5.4,8.4,2.3,4,1.7,0x948a7d);
   if(i%2===0){
    section(u,walk-14,8.09,2.55,8,.55,0x82796d);
    section(u,walk-14,8.42,1.12,6.66,.48,0x312d31);
    section(u,walk-18,8.51,3.53,.85,1,cap)
   }
   if(i%2===1){
    section(u,18,8.46,3.8,36,2.36,0x998b7a);
    section(u,36.6,8.6,4.3,1.3,3.15,cap);
    section(u,6.4,9.13,5.1,12.8,3.5,base);
    section(u,12.94,9.18,5.3,1,3.75,0xb3a391)
   }
  }
 }
 function turret(x,z,r,h,gate){
  const sides=12;
  const drum=(rad,y,height,col)=>{
   const geo=new T.CylinderGeometry(rad,rad,height,sides);
   if(!col)return stonework(geo,x,y,z,2*pi*rad,height);
   const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:col}));
   mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  };
  drum(r,(h-.6)/2,h-.6);
  drum(r+1.15,1.75,3.5,base);
  drum(r+.89,3.9,1.1,cap);
  drum(r+.42,h*.47,1.3,0x998c7c);
  drum(r+.5,h-4.5,1.1,base);
  drum(r+1.16,h-2.45,2.9,0xaa9c88);
  drum(r+1.37,h-.6,1.2,cap);
  for(let i=0;i<sides;i++){
   const a=(i+.5)*2*pi/sides;
   const detail=(rad,y,w,height,depth,color)=>block(x+Math.sin(a)*rad,y,z+Math.cos(a)*rad,w,height,depth,color,a);
   detail(r,h-4.4,1.5,3.6,1.75,0x958575);
   if(i%2===0){
    detail(r*.975,16,1.25,7.3,.52,0x332e2a);
    detail(r*.99,12.24,3.15,.84,1.13,cap)
   }
   if(i%2===1)detail(r*.98,h-14,1.52,7.4,.6,0x312936);
   if(gate){
    detail(r,h+2.55,4.34,5.2,3.5,0xb1a48b);
    detail(r,h+5.32,4.9,.83,3.9,cap);
   }
  }
  if(!gate){
   const roof=new T.CylinderGeometry(.6,r+3,22,sides,1);
   const mesh=new T.Mesh(roof,tiles);
   mesh.position.set(x,h+11,z);mesh.castShadow=true;scene.add(mesh);
   drum(r+3.1,h+.17,1.24,0x5d3126);
   drum(.68,h+22.5,3.7,0x583b28);
   drum(.94,h+24.5,1.3,0xeab155)
  }
  obstacle(x,z,r*2,r*2);
  shadow(x,z,r*3,r*3)
 }
 for(const side of [-1,1]){
  curtain(side*(edge+gateX)/2,front,edge-gateX,0);
  curtain(side*edge,(front+rear)/2,front-rear,side*pi/2);
  turret(side*edge,front,14.5,56,false);
  turret(side*edge,rear,14.5,56,false);
  const x=side*gateX,z=front+gateRadius;
  turret(x,front,gateRadius,60,true);
  banner(x,front,82);
  lantern(side*12,front+15,.54);
  lantern(side*37,front-15,.38);
  lantern(side*23,-154,.42);
  block(x,31,z+.08,10,23,.8,0x254b94);
  block(x,19.5,z+.16,10,1.6,1,0xedb14b);
  block(x,31,z+.64,1.85,14,.4,0xffce58);
  block(x,33,z+.64,7.5,2,.44,0xffce58);
  block(x,43,z+.25,12,.96,1,0x5b3c29);
  const steps=24,tread=2.25;
  for(let j=0;j<steps;j++){
   const h=(j+1)*walk/steps;
   const sx=side*(40+(j+.5)*tread);
   block(sx,h/2,front-13,tread,h,9.72,0x978a7c);
   block(sx,h-.24,front-13,tread,.54,10,cap)
  }
  obstacle(side*67,front-13,steps*tread,10)
 }
 curtain(0,rear,2*edge,pi);
 const halfGate=gateX-gateRadius, spring=16, archRise=11;
 const lintel=spring+archRise;
 const span=halfGate*2+6;
 stonework(new T.BoxGeometry(span,walk-lintel,depth),0,(walk+lintel)/2,front,span,walk-lintel);
 block(0,walk,front,span,1.4,depth+1.3,cap);
 block(0,walk+2,front+7,span,3.1,3,base);
 for(let j=-1;j<=1;j++){
  block(j*9,walk+5.35,front+7,5.6,4.6,3.35,0xab9d89);
  block(j*9,walk+7.85,front+7,6,.84,3.85,cap)
 }
 const infill=new T.Shape();
 infill.moveTo(-span/2,lintel);
 infill.lineTo(-span/2,spring);
 for(let i=13;i>=0;i--){
  const a=pi*i/13;
  infill.lineTo((halfGate+1.5)*Math.cos(a),Math.min(lintel-.05,spring+(archRise+1.5)*Math.sin(a)))
 }
 infill.lineTo(span/2,spring);
 infill.lineTo(span/2,lintel);
 infill.closePath();
 const spandrel=new T.ExtrudeGeometry(infill,{depth:depth-.2,bevelEnabled:false});
 const backing=new T.Mesh(spandrel,new T.MeshLambertMaterial({color:0x958878}));
 backing.position.set(0,0,front-depth/2+.1);
 backing.castShadow=backing.receiveShadow=true;
 scene.add(backing);
 const archMaterials=[0xb2a18b,cap].map(color=>new T.MeshLambertMaterial({color}));
 for(let i=0;i<13;i++){
  const a=i*pi/13,b=(i+1)*pi/13;
  const wedge=new T.Shape();
  wedge.moveTo(halfGate*Math.cos(a),archRise*Math.sin(a));
  wedge.lineTo((halfGate+3)*Math.cos(a),(archRise+3.4)*Math.sin(a));
  wedge.lineTo((halfGate+3)*Math.cos(b),(archRise+3.4)*Math.sin(b));
  wedge.lineTo(halfGate*Math.cos(b),archRise*Math.sin(b));
  wedge.closePath();
  const arch=new T.ExtrudeGeometry(wedge,{depth:depth+1,bevelEnabled:false});
  const m=new T.Mesh(arch,archMaterials[i%2]);
  m.position.set(0,spring,front-(depth+1)/2);
  m.castShadow=m.receiveShadow=true;
  scene.add(m);
  block((i-6)*1.8,lintel,front+4,.6,5.7,.8,dark)
 }
 block(0,lintel-.7,front+4,24,.86,1,dark);
 for(const side of [-1,1]){
  block(side*(halfGate+1.5),spring/2,front,3,spring,depth+.8,0xad9d86);
  block(side*(halfGate+1.5),spring-.7,front,3.6,1.5,depth+2,cap)
 }
 banner(-19,-238,118)
}
