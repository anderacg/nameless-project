const outfits={
 archer:{label:'Archer',cloth:0x335697,trim:0x82abd6,collar:0x2f4d87,hood:true,cape:10,gear:'bow'},
 guard:{label:'Guard',cloth:0x395d99,trim:0x637fc5,collar:0x8697a9,helm:'kettle',gear:'sword',armor:true,shield:true},
 hero:{label:'Hero',cloth:0xad552e,trim:0xc46737,collar:0x3062b0,cape:16,gear:'sword',armor:true},
 knight:{label:'Knight',cloth:0xeee5c9,trim:0xfff6dc,collar:0x8994a4,helm:'great',gear:'sword',shield:true,armor:true},
 spearman:{label:'Spearman',cloth:0x426bb0,trim:0x7196d3,collar:0x969fae,helm:'kettle',gear:'spear',shield:true,armor:true},
 brann:{label:'Brann',cloth:0x673825,trim:0x915737,collar:0x938575,cape:10,gear:'axe'},
 elske:{label:'Elske',cloth:0xeee9d7,trim:0xfff9de,collar:0xe9e1cd,hood:true,cape:18,gear:'staff'},
 militia:{label:'Militia',cloth:0xaa623d,trim:0xc97a4b,collar:0x743421,helm:'cap',gear:'sword'},
 tavi:{label:'Tavi',cloth:0x3c7435,trim:0x639843,collar:0x427f3e,hood:true,cape:11,gear:'bow'}
};

// Each ring is [height, width, depth, centerX, centerZ]. Adjacent rings form flat facets.
class CharacterRig {
 constructor(name,material){
  this.name=name;
  this.look=outfits[name];
  this.body=new T.Group();
  this.material=material;
  this.buildClothing();
  this.buildHead();
  this.limbs=[-1,1].map(side=>this.buildLimbs(side));
  if(this.look.cape)this.buildCape();
  this.combineRigidParts(this.body);
  this.facing=0;
  this.stride=0;
  this.motion=0;
 }
 combineRigidParts(joint){
  const parts=joint.children.filter(child=>child.isMesh);
  for(const child of joint.children)if(child.isGroup)this.combineRigidParts(child);
  if(parts.length<2)return;
  const combined=new T.BufferGeometry();
  const attributes={position:[],normal:[],color:[]};
  for(const part of parts){
   part.updateMatrix();
   part.geometry.applyMatrix4(part.matrix);
   for(const [key,values] of Object.entries(attributes))values.push(...part.geometry.getAttribute(key).array);
   joint.remove(part);
   part.geometry.dispose()
  }
  for(const [key,values] of Object.entries(attributes))combined.setAttribute(key,new T.Float32BufferAttribute(values,3));
  joint.add(new T.Mesh(combined,this.material))
 }
 joint(parent,x,y,z){
  const part=new T.Group();
  part.position.set(x,y,z);
  parent.add(part);
  return part
 }
 part(parent,color,rows){
  const vertices=[],colors=[];
  let prev;
  for(let i=0;i<rows.length;i++){
   const [y,w,d,x=0,z=0]=rows[i];
   const ring=[[-.29,.5],[-.5,.26],[-.5,-.26],[-.29,-.5],[.29,-.5],[.5,-.26],[.5,.26],[.29,.5]]
    .map(([u,v])=>[x+w*u,y,z+d*v]);
   const c=new T.Color(Array.isArray(color)?color[Math.max(0,i-1)]:color);
   const face=(a,b,d)=>{
    vertices.push(...a,...b,...d);
    for(let k=0;k<3;k++)colors.push(c.r,c.g,c.b)
   };
   for(let j=0;j<8;j++){
    const k=(j+1)%8;
    if(prev){
     face(prev[j],ring[j],ring[k]);face(prev[j],ring[k],prev[k])
    }else face([x,y,z],ring[j],ring[k]);
    if(i===rows.length-1)face([x,y,z],ring[k],ring[j])
   }
   prev=ring
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,this.material);
  parent.add(mesh);
  return mesh
 }
 band(parent,c,x,y,z,w,h,d){
  return this.part(parent,c,[[y-h/2,w,d,x,z],[y+h/2,w,d,x,z]])
 }
 buildClothing(){
  const {cloth,trim,collar,hood}=this.look,b=this.body;
  const robe=this.name==='elske',knight=this.name==='knight',brann=this.name==='brann';
  const bottom=robe?1.3:knight?6.9:9.3,width=robe?14.5:11.7;
  this.part(b,[robe?0x347d85:0x513025,cloth,0x6b3324,cloth,trim],[
   [bottom,width,8.6],[bottom+.85,width,8.6],[13.6,8.8,5.9],[15,8.4,5.6],[18.9,10.8,7],[20.6,7,5.4]]);
  for(const x of [-3.7,-1.4,1.4,3.7]){
   this.part(b,trim,[[bottom+.85,1.3,.84,x*width/11.7,4.3-Math.abs(x)*.11],[13.5,.65,.5,x*.76,2.9]])
  }
  if(!this.look.shield){
   this.part(b,0x502d1c,[[14.6,1.7,1.1,3.5,2.35],[18,1.9,1.1,-1,3.2],[20.1,1.5,1,-4.3,2.1]]);
  }else{
   const mark=knight?0x315fad:0xf4d793;
   this.band(b,mark,0,17.15,3.45,1.35,5.5,.7);
   this.band(b,mark,0,17.7,3.46,5.3,1.22,.68)
  }
  this.band(b,robe?0x27787d:0x412320,0,14,0,9.6,1.65,6.6);
  this.band(b,0xefac46,0,14,3.45,2.3,1.65,.7);
  this.band(b,0x7a4125,0,14,3.9,1,.68,.32);
  if(!this.look.shield){
   this.band(b,0x754021,4.4,13,.7,robe?4:2.35,robe?4.1:3,3.2);
   this.band(b,0xc88a42,4.65,13.65,.84,robe?4:2.4,.75,3.35)
  }
  this.band(b,0xc5784d,0,21,0,3.95,3.5,3.8);
  const edge=this.name==='hero'?0x19356c:collar;
  this.part(b,[edge,collar,hood?trim:collar],[[18.8,5,6.7,0,.43],[19.8,10,7.9],[20.9,8.9,6.8],[21.4,5.9,5.8]]);
  if(this.look.cape)this.band(b,0xffcb60,3.25,20,3,1.7,1.8,1);
  if(brann){
   for(let i=-3;i<=3;i++){
    this.part(b,i%2?0xb6a28a:0x938575,[[17.5+(i*i%3),1.35,5,i*2,-.2],[19.5,3.6,7,i*2.1,0],[21.7-.18*i*i,2.9,5.55,i*2,0]])
   }
  }
 }
 buildHelmet(h,type){
  const full=type==='great',brim=type==='kettle';
  this.part(h,[0x525b6c,0x98a5b5,0xc4d1dd,0xe8edf1],[
   [3.7,8.26,8.2],[4.32,8.7,8.45],[6.52,8.35,8.2],[8.43,6.3,6.5],[9,3.7,4.52]]);
  this.band(h,0x626e81,0,4,0,brim?12.3:8.9,.82,brim?11:8.7);
  if(full){
   this.part(h,[0x5c677a,0xc8d4dc,0x232e44,0xaabaca],[
    [-.4,6.6,7,0,.15],[.38,7.73,8.3,0,.46],[2.92,8.45,8.9,0,.3],[4.11,8.7,9.12,0,.38],[4.75,8.66,8.91,0,.34]]);
   this.band(h,0xe7cd87,0,3.8,4.93,.74,3.6,.58);
   for(const x of [-1.65,1.65])this.band(h,0x455064,x,1.4,4.71,.63,1.44,.61);
   this.part(h,[0x243975,0x3869b4,0x5484c8],[[8.5,2.2,3],[10.54,3,4.4,0,-.34],[12.66,2.6,5.7,0,-2.23],[13.7,1,2,0,-4.6]]);
   this.part(h,0x284e8f,[[7.55,.7,1,0,-6.5],[11,2.4,3,0,-5.25],[13.55,1,1.76,0,-4.61]])
  }else{
   this.part(h,this.name==='militia'?0xba763c:0x4c4540,[[1,6,2.88,0,-2.02],[4.21,7,4.04,0,-1.82]]);
   if(brim)for(const side of [-1,1])this.band(h,0x5a6175,side*3.4,2,.4,1,3.5,2.1)
  }
 }
 buildHood(h){
  const {cloth,trim}=this.look;
  this.part(h,cloth,[[-1,8.21,5.9,0,-1.9],[3.9,9.52,7.1,0,-1.3],[6.31,9.4,8.1,0,-.6],[8.72,7.69,7,0,-1],[9.78,4.3,4,0,-2.4]]);
  for(const s of [-1,1]){
   this.part(h,[cloth,trim,cloth],[[-.7,3.1,4.9,s*3.2,1],[2.8,2.35,5.23,s*3.6,1.28],[5.34,2.7,5.69,s*3.21,1.21],[7.64,3.8,4.5,s*2.25,.97]]);
  }
  this.part(h,[trim,cloth],[[4.89,7.92,2.33,0,3.51],[6.24,8.75,4.3,0,2.39],[8.74,6.8,3.51,0,.93]]);
  if(this.look.gear==='bow'){
   this.part(h,[0x973521,0xde4925,0xff8b37],[[4.14,.94,1,3.8,1],[7,1.8,1.9,4.27,.3],[9,1.73,1.8,5.1,-.72],[11.72,.32,.5,5.53,-2.5]])
  }
 }
 buildBeard(h){
  this.part(h,[0x9f4519,0xde6b25,0xaf4520],[[1.58,6.9,4.1,0,-1.52],[5.36,7.76,7.12],[7.9,7.15,7],[8.4,4.8,4.3]]);
  this.part(h,[0x97441f,0xbe5323,0xe47830],[[-3.22,2,2.1,0,3.56],[-.54,5.13,3.46,0,3.16],[1.2,6.84,3.27,0,2.52],[2.1,6.5,2.65,0,2.1]]);
  this.band(h,0xeeb451,0,-2.74,3.81,2.5,.84,2.36);
  this.band(h,0xad4f23,0,-3.72,3.95,1.86,1.45,1.82);
  for(const s of [-1,1])this.band(h,0xcc5f24,s*3.1,2.8,1.73,1.45,4,1.93)
 }
 buildShield(arm){
  const shield=this.joint(arm,1.55,-5.1,3.1);
  shield.rotation.y=.38;
  this.part(shield,[0x414a61,0x929faf,0xe0e5de],[[-6.6,.8,1.1],[-3.86,6.5,1.22],[4.73,9.35,1.7],[5.35,7.87,1.45]]);
  this.part(shield,0x2d528e,[[-5.5,.8,.6,0,.74],[-3.64,5.31,.7,0,.76],[4.32,8.2,.64,0,.74]]);
  this.band(shield,0x86a7d7,0,1,1.08,1.36,6.7,.48);
  this.band(shield,0xe3e9de,0,1.25,1.21,5.4,1.1,.45);
  this.band(shield,0xffd67b,0,1.25,1.43,1.9,2,.68)
 }
 buildProp(arm,side){
  const gear=this.look.gear;
  if(side>0&&this.look.shield)this.buildShield(arm);
  if(side!==(gear==='bow'?1:-1))return;
  const hand=this.joint(arm,side,-8,1.36);
  if(gear==='sword'){
   hand.rotation.z=-.52;hand.rotation.x=-.43;
   this.band(hand,0xefb449,0,-1.85,0,4.9,.86,1.35);
   this.part(hand,[0xfbefca,0xcedeec],[[-9.93,.18,.18],[-8.28,1.89,.83],[-2.08,2.24,.86]]);
   this.band(hand,0x7b94a8,.68,-5.39,.31,.69,6.15,.24)
  }else if(gear==='bow'){
   hand.rotation.y=.32;
   this.part(hand,0x8d5129,[[-10,.72,1,.2,0],[-7.4,1.34,1.5,1.82,1.15],[-3,1.33,1.37,2.6,2],[0,1.4,1.61,.79,.28],[3,1.33,1.37,2.6,2],[7.4,1.34,1.5,1.82,1.15],[10,.72,1,.2,0]]);
   this.band(hand,0xeab651,.72,0,0,1.1,3,1.7);
   this.band(hand,0xe8d89d,.22,0,0,.43,20,.45);
   const quiver=this.joint(this.body,3.85,15,-5.34);
   quiver.rotation.z=-.28;
   this.band(quiver,0x733c22,0,0,0,3.7,12,3.8);
   for(const i of [-1,1]){
    this.band(quiver,0xdeb36e,i,8.29,0,.58,5,.62);
    this.band(quiver,0xcd4222,i,10.22,0,1.25,2.6,1.5)
   }
  }else if(gear==='axe'){
   hand.rotation.z=.32;
   this.band(hand,0x905427,0,1.9,0,1.18,14,1.3);
   this.part(hand,0x83909c,[[4.3,1.4,1.4,-3],[6.2,4.8,2.65,-1.32],[8.72,5.41,2.84,-1.45],[9.33,2.7,1.61,-2.67]]);
   this.band(hand,0xe5e8e0,-3.85,6.95,0,1,4.95,1.42)
  }else{
   const long=gear==='spear';
   hand.rotation.z=.071;
   this.band(hand,0x794425,0,long?3:2,0,1.31,long?26:24,1.4);
   this.band(hand,0xd9a956,0,long?14:11,0,1.75,1.94,1.85);
   if(long)this.part(hand,0xbbcbd9,[[15,1.4,1.4],[17.19,3.39,2.38],[21.02,.19,.23]]);
   else{
    this.band(hand,0xa46833,0,13,0,4,1.2,1.5);
    this.part(hand,[0x296964,0x5cb5aa,0x8fdfcd],[[13.1,1,1],[14.3,3,3],[16.2,2.7,2.7],[17.6,1,1]])
   }
  }
 }
 buildHead(){
  const h=this.head=this.joint(this.body,0,21.3,.3);
  this.part(h,[0xb76643,0xe99560,0xffb879,0xca7243],
   [[.15,3,3.7,0,1],[.9,5.3,5.1,0,.53],[2.7,6.75,6.2,0,.2],[5.7,6.65,6.3],[7.3,5.4,5.4]]);
  this.part(h,0xf9a164,[[2.1,1.5,1,0,3.52],[2.8,1.48,1.6,0,3.5],[4.1,.65,.55,0,3.08]]);
  for(const side of [-1,1]){
   this.band(h,0xe18b58,side*3.38,3.17,0,1.14,1.86,1.55);
   if(this.name==='hero')this.part(h,0x592d20,[[2,1,1,side*3.1,1.75],[4.6,1.6,2.3,side*3,1.45],[6.45,1.6,2,side*2.94,.9]])
  }
  if(this.look.helm)return this.buildHelmet(h,this.look.helm);
  if(this.look.hood)return this.buildHood(h);
  if(this.name==='brann')return this.buildBeard(h);
  this.part(h,[0x40201b,0x542719,0x773920,0x984d29],[[1,5.7,3.3,0,-1.86],[3.7,7.4,4.9,0,-1.37],[5.2,7.7,7.2],[7.55,7.6,7.1,-.21,-.3],[8.6,5.8,5,-.6,-.55]]);
  this.part(h,[0x5a2b1a,0x8e4325,0xbc6634],[[4.78,1.6,1,-2.25,2.89],[5.9,5.4,2.5,-.94,2.9],[7.7,6.45,3.7,.1,2.05],[8.9,3.35,2.6,1.1,1.3]]);
  this.part(h,0x71311a,[[3.98,.9,1,2.66,2.39],[6.12,2.6,2.5,2.45,2.29],[7.8,2.4,2,1.9,1.2]]);
  for(let i=-1;i<=1;i++)this.part(h,0x69321e,[[.62,1,.6,i*1.88,-2.78],[4.14,2,1,i*2.2,-3.38],[6,1.8,1,i*2.15,-3.05]]);
 }
 buildLimbs(side){
  const knight=this.name==='knight',robes=this.name==='elske';
  const steel=[0x414958,0x9da9b4,0x8793a8,0xb3bfcd,0x525e77,0xc9d2df];
  const sleeve=this.look.hood?this.look.cloth:this.look.helm?0x395c93:0xc6b69a;
  const leg=this.joint(this.body,side*2.67,10.8,0);
  this.part(leg,knight?steel:[0x644328,0xa77a45,0x795638],[
   [-6.8,3.1,3.35],[-4,3.85,4,0,.35],[-2.6,3.5,3.55], [.25,4.45,4.9]]);
  const boot=this.joint(leg,0,-5.55,0);
  this.part(boot,knight?steel:[0x372125,0x754229,0x663621,0x854c2d,0x47271e,0xa26233],[
   [-5.25,3.98,6,0,1],[-4.48,4.12,6.12,0,1],[-3.45,3.72,5.38,0,.88],[-2.92,3.13,3.49],[-.74,3.49,3.9],[-.53,4.11,4.3],[.42,4.16,4.32]]);
  const arm=this.joint(this.body,side*5.69,18.83,0);
  this.part(arm,knight?steel:[0x57392b,sleeve,sleeve,sleeve],[
   [-7,2.6,3.1,side*.98,.56],[-5.35,2.91,3.6,side*.9,.48],[-3.85,3,3.3,side*.8],[-3.3,3.32,3.85,side*.8],[.5,3.3,4.3]]);
  this.part(arm,this.look.armor?[0x364054,0x8591a2,0xbfc4c7,0xe8dcc5]:[sleeve,sleeve,sleeve,sleeve],[
   [-2.25,4.2,5,side*.5],[-1.68,4.36,5.3,side*.5],[-.15,4.18,5.1,side*.35],[1.07,3.25,4.37],[1.52,2,2.8,-side*.33]]);
  this.band(arm,knight?0x98a6b9:robes?0x379287:0x794025,side,-6.5,.74,3.14,1.7,3.65);
  this.band(arm,0xd99746,side,-6.01,.75,3.23,.56,3.73);
  this.band(arm,knight?0xb3c2cd:0xe3935d,side,-8.04,1,2.7,2.47,2.93);
  this.buildProp(arm,side);
  return {side,leg,boot,arm}
 }
 buildCape(){
  const c=this.cape=this.joint(this.body,0,20.4,-2.14);
  const heroCape=this.name==='hero';
  const {cloth,trim,collar,cape}=this.look;
  const hemColor=this.name==='elske'?0x2e7c79:this.name==='brann'?0x56473e:0xc99646;
  const lengths=[14.6,15.8,15.1,16.3,15.1,15.8,14.6].map(n=>n*cape/16);
  const colors=heroCape?[0x203975,0x2f65bb,0x234ba0,0x386ec8,0x2b57ad,0x3c74c7,0x203975]:[collar,trim,collar,cloth,collar,trim,collar];
  for(let i=0;i<7;i++){
   const x=i-3,hem=-lengths[i],z=-4.5+(i%2)*.66+Math.abs(x)*.26;
   this.part(c,[hemColor,colors[i],colors[i],heroCape?0x2e58a4:collar],
    [[hem,2.17,1.14,x*2,z],[hem+.65,2.24,1.22,x*2,z+.07],[-7,2.1,1.31,x*1.8,-2.61+(i%2)*.53],[-2,1.98,1.4,x*1.64,-1.15],[.4,1.72,1.2,x*1.49,0]])
  }
  if(!heroCape)return;
  const crest=this.joint(c,0,-7,-3.66);
  crest.rotation.x=.264;
  this.band(crest,0xffcc60,0,0,0,1.27,7,.54);
  this.band(crest,0xffce6b,0,1,.01,5.06,1.26,.61);
  this.band(crest,0xffdf8e,0,1,-.22,2,2,.33)
 }
 animate(dt,dx,dz){
  const moving=Math.hypot(dx,dz)>.001;
  if(moving){
   const delta=Math.atan2(dx,dz)-this.facing;
   this.facing+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-20*dt));
   this.stride+=dt*(this.name==='hero'?14.5:6.2)
  }
  this.motion+=((moving?1:0)-this.motion)*(1-Math.exp(-15*dt));
  const t=this.stride,k=this.motion,swing=Math.sin(t)*k;
  this.body.rotation.y=this.facing-yaw;
  this.body.position.y=Math.abs(swing)*.21;
  this.head.rotation.y=.055*Math.sin(time*1.65)+swing*.082;
  this.head.rotation.x=.026*Math.cos(time*2);
  for(const {side,arm,leg,boot} of this.limbs){
   const lift=Math.max(0,side*Math.cos(t))*k;
   const step=this.name==='hero'?1:this.name==='elske'?.33:.6;
   leg.rotation.x=(side*swing*.55-lift*.21)*step;
   boot.rotation.x=(lift*.72-side*swing*.18)*step;
   const held=side<0&&['staff','spear'].includes(this.look.gear);
   arm.rotation.x=held?-.08:-side*swing*.46*step-.08;
   arm.rotation.z=side*(.028+.038*Math.cos(time*2.36));
  }
  if(!this.cape)return;
  this.cape.rotation.x=.033+.05*Math.sin(2*time)+k*(.24+.088*Math.cos(2*t));
  this.cape.rotation.z=.045*Math.sin(time*2.1)-.064*swing
 }
}

// Every character has a 64x64 tile in a single orthographic pass.
class CharacterAtlas {
 constructor(count){
  this.stage=new T.Scene();
  this.shade=new T.Mesh(plane,new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,
   vertexShader:'void main(){gl_Position=vec4(position.xy*2.,0.,1.);}',
   fragmentShader:'void main(){gl_FragColor=vec4(.07,.09,.16,.25);}'
  }));
  this.shade.visible=false;
  this.shade.frustumCulled=false;
  this.shade.renderOrder=9;
  scene.add(this.shade);
  this.count=count;
  this.camera=new T.OrthographicCamera(-24,48*this.count-24,24,-24,1,160);
  this.target=new T.WebGLRenderTarget(64*this.count,64,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  this.material=new T.ShaderMaterial({
   vertexColors:true,
   vertexShader:`
    varying vec3 pigment;
    void main(){
     vec3 n=normalize(normalMatrix*normal);
     float incidence=dot(n,normalize(vec3(-.62,.88,.52)));
     float level=incidence>.76?1.30:incidence>.18?1.:incidence>-.28?.65:.38;
     pigment=color*level;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`varying vec3 pigment;
    void main(){gl_FragColor=vec4(pigment,1.);}`
  });
 }
 render(){
  const angle=.12+pitch*.18;
  this.camera.position.set(0,15+68*Math.sin(angle),68*Math.cos(angle));
  this.camera.lookAt(0,15,0);
  const alpha=renderer.getClearAlpha();
  renderer.setClearAlpha(0);
  renderer.setRenderTarget(this.target);
  renderer.render(this.stage,this.camera);
  renderer.setRenderTarget(null);
  renderer.setClearAlpha(alpha)
 }
}
class PixelCharacter {
 constructor(atlas,name,size){
  this.rig=new CharacterRig(name,atlas.material);
  const index=atlas.stage.children.length;
  this.rig.body.position.x=index*48;
  atlas.stage.add(this.rig.body);
  const material=new T.ShaderMaterial({
   uniforms:{tile:{value:new T.Vector2(index,atlas.count)},span:{value:48*size},image:{value:atlas.target.texture},night:{value:0},ghost:{value:false}},
   vertexShader:`
    varying vec2 st;
    uniform float span;
    uniform vec2 tile;
    void main(){
     st=vec2((uv.x+tile.x)/tile.y,uv.y);
     vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
     p.xy+=(position.xy+vec2(0.,.324))*span;
     p.z+=1.4;
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying vec2 st;
    uniform sampler2D image;
    uniform vec2 tile;
    uniform float night;
    uniform bool ghost;
    void main(){
     vec4 col=texture2D(image,st);
     if(col.a<.5){
      vec2 d=vec2(1./(64.*tile.y),0.);vec2 up=vec2(0.,1./64.);
      float edge=texture2D(image,st+d).a+texture2D(image,st-d).a+
                 texture2D(image,st+up).a+texture2D(image,st-up).a;
      if(edge<.5)discard;
      col=vec4(.023,.013,.026,1.);
     }
     gl_FragColor=ghost?vec4(1.,.67,.2,.34):vec4(col.rgb*mix(vec3(1.),vec3(.51,.62,.87),night),1.);
     #include <colorspace_fragment>
    }`
  });
  this.mesh=new T.Mesh(plane,material);
  this.mesh.frustumCulled=false;
  scene.add(this.mesh);
  if(name!=='hero')return;
  const hidden=material.clone();
  hidden.uniforms.image.value=atlas.target.texture;
  hidden.uniforms.ghost.value=true;
  hidden.depthFunc=T.GreaterDepth;
  hidden.depthWrite=false;
  hidden.transparent=true;
  const silhouette=new T.Mesh(plane,hidden);
  silhouette.frustumCulled=false;
  silhouette.renderOrder=8;
  this.mesh.add(silhouette);
  this.silhouette=silhouette
 }
 setCloseup(inspecting){
  const mat=this.mesh.material;
  if(mat.transparent!==inspecting){
   mat.transparent=inspecting;
   mat.depthTest=!inspecting;
   mat.depthWrite=!inspecting;
   this.mesh.renderOrder=inspecting?10:0;
   if(this.silhouette)this.silhouette.visible=!inspecting;
   mat.needsUpdate=true
  }
 }
 update(dt,dx,dz){
  this.rig.animate(dt,dx,dz);
  this.mesh.material.uniforms.night.value=night
 }
}
