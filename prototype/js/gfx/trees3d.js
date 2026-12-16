'use strict';

// Unit-height trees. Their height in the game comes from the same plan as the 2D picture.
class TreeModel3D extends PropBatch3D{
  constructor(sp,snow,gold=false){
    super();
    const F=PX.flora,leaf=F.LEAVES[gold?'gold':sp==='bogtree'?'bog':sp]||F.LEAVES.oak;
    this.leaf=leaf.map(([r,g,b])=>r<<16|g<<8|b);
    this.snow=snow;
    this.tile=sp==='apple'?14:13;
    this.bark=sp==='birch'||sp==='winterbirch'?7:sp==='dead'||sp==='bogtree'?6:5;
    if(sp==='dead'||sp==='winterbirch')this.bare();
    else if(sp==='palm')this.palm();
    else if(sp==='fir'||sp==='spruce')this.conifer(sp);
    else this.broad(sp)
  }
  // A tapered limb between two points, with its rings perpendicular to the limb.
  limb(a,b,r,t,n=4){
    const T=THREE,A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize();
    const u=dir.clone().cross(Math.abs(dir.x)<.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),v=dir.clone().cross(u);
    const ring=(p,w)=>Array.from({length:n},(_,i)=>{
      const angle=i*2*Math.PI/n;
      return p.clone().addScaledVector(u,w*Math.cos(angle)).addScaledVector(v,w*Math.sin(angle)).toArray()
    });
    const base=ring(A,r),tip=ring(B,t);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      this.face(0xffffff,[base[i],base[j],tip[j],tip[i]],this.bark,[[0,.1],[0,.5],[1,.5],[1,.1]])
    }
    this.face(0x856041,tip)
  }
  // Uneven facets at the leaf line and shoulder. Snow sits on the upper faces.
  crown(x,y,z,r,h,seed,n=5,cone=false){
    const ring=(k,l)=>Array.from({length:n},(_,i)=>{
      const a=(i+seed*.32)*Math.PI*2/n,d=k*r*(.84+hs(seed,i,23)*.3);
      return [x+d*Math.cos(a),y+h*(l+.18*(hs(i,seed,12)-.5)),z+d*Math.sin(a)]
    });
    const low=ring(1,cone?.08:n<6?.46:.32),high=n<6?null:ring(cone?.54:.78,cone?.5:.76);
    const foot=[x,y,z],tip=[x+r*.09,y+h,z-r*.13];
    for(let i=0;i<n;i++){
      const j=(i+1)%n,lit=hs(i,seed,13)>.55?1:0,s=this.snow&&hs(i,seed,14)<.4;
      this.face(this.leaf[1],[foot,low[i],low[j]],this.tile,[[.5,0],[0,1],[1,1]]);
      if(!high){
        this.face(this.snow?0xe5eff5:this.leaf[2+lit],[low[i],tip,low[j]],this.snow?4:this.tile,[[0,1],[.5,0],[1,1]]);
        continue
      }
      this.face(s?0xb0c4cf:this.leaf[2+lit],[low[i],high[i],high[j],low[j]],s?4:this.tile,[[0,1],[0,0],[1,0],[1,1]]);
      this.face(this.snow?0xffffff:this.leaf[3+lit],[high[i],tip,high[j]],this.snow?4:this.tile,[[0,1],[.5,0],[1,1]])
    }
  }
  conifer(sp){
    const radius=sp==='fir'?.32:.26;
    this.limb([0,-.06,0],[0,.83,0],.049,.018);
    for(let i=0;i<3;i++)this.crown(0,.14+i*.23,0,radius*(1-.22*i),.45-i*.025,i+2,6,true)
  }
  broad(sp){
    // Radius, crown base, side clusters and their vertical spread.
    const [r,y,count,rise]=TreeModel3D.forms[sp]||TreeModel3D.forms.oak;
    const thin=sp==='birch'||sp==='poplar',lean=thin?.055:.03;
    this.limb([0,-.06,0],[lean,y+.2,0],thin?.043:.065,.029,5);
    const h=1-y;
    this.crown(lean,y,0,r*.8,h,4,6);
    for(let i=0;i<count;i++){
      const a=i*2.4+.18,d=r*(.49+.12*hs(i,0,25)),x=lean+Math.cos(a)*d,z=Math.sin(a)*d;
      const by=y+h*rise*(i/(count-1)-.5),bh=h*(.52+hs(i,0,28)*.21);
      if(!thin&&i<2)this.limb([lean*.66,y*.67,0],[x,by+bh*.41,z],.032,.015,3);
      this.crown(x,by,z,r*(.49+.12*hs(i,0,29)),bh,7+i);
      if(sp==='willow'||sp==='bogtree'){
        const l=sp==='willow'?.12:.27;
        this.crown(x*1.32,l+.13*hs(i,0,37),z*1.32,r*.34,by+.17-l,13+i,4)
      }
    }
  }
  bare(){
    this.limb([0,-.06,0],[.05,.7,0],.064,.032);
    for(let i=0;i<5;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a),y=.3+i*.09;
      const joint=[.04+.19*x,y+.15,.19*z];
      this.limb([.05*y/.7,y,0],joint,.028,.019,3);
      this.limb(joint,[.04+x*.23,y+.33,z*.24],.021,.006,3);
      this.limb(joint,[.04+x*.34-z*.08,y+.21,z*.34+x*.08],.016,.004,3)
    }
  }
  palm(){
    const bend=[.065,.38,0],top=[.23,.79,0];
    this.limb([0,-.06,0],bend,.054,.041,5);
    this.limb(bend,top,.043,.032,5);
    for(let i=0;i<9;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),t=i%2;
      const at=(d,h,w=0)=>[top[0]+c*d-s*w,h,s*d+c*w];
      const mid=at(.16,.88+t*.1),tip=at(.43-t*.09,.64+t*.15);
      for(const k of [-1,1]){
        const edge=at(.21,.83+t*.1,.076*k);
        this.face(this.leaf[k<0?2:3],[top,mid,edge],13,[[0,0],[1,0],[1,1]]);
        this.face(this.leaf[k<0?3:4],[mid,tip,edge],13,[[0,0],[1,.5],[0,1]])
      }
    }
  }
  static forms={
    oak:[.42,.27,3,.37],beech:[.35,.28,3,.47],ash:[.39,.36,3,.53],maple:[.36,.29,3,.35],
    birch:[.25,.37,2,.6],poplar:[.155,.16,2,.5],alder:[.32,.28,3,.46],
    apple:[.42,.23,3,.35],willow:[.44,.41,4,.16],bogtree:[.38,.56,3,.26],
    pine:[.3,.64,3,.62],acacia:[.58,.71,3,.43]
  }
}

// One instanced draw per visible species and snow cover. Keep the buffers between visits.
class Trees3D{
  constructor(V,scene=V.scene,U=V.veilU){
    this.V=V;this.scene=scene;this.U=U;this.groups=new Map()
  }
  material(){
    const V=this.V,U=this.U,known=U?.known&&V.r?.capabilities.vertexTextures;
    const m=V.veiled(new THREE.MeshLambertMaterial({map:V.tex(PropArt3D.sheet()),vertexColors:true,side:THREE.DoubleSide}),U,true,true);
    const veil=m.onBeforeCompile;
    m.customProgramCacheKey=()=>known?'forest-map':'forest';
    m.onBeforeCompile=(s,r)=>{
      veil.call(m,s,r);
      const limits=WORLD3D.known;
      // Sample the veil at the trunk, even when a tall crown reaches into unexplored land.
      s.vertexShader='attribute float cover; varying float vCover;\n'+
        (known?'uniform sampler2D known; uniform vec4 knownR;\n':'')+
        s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCover=cover;'+
          (known?'vec3 root=instanceMatrix[3].xyz;vCover*=1.-smoothstep('+limits[0]+','+limits[1]+',texture2D(known,(vec2(root.x,root.z-root.y)-knownR.xy)/knownR.zw).r);':''));
      s.fragmentShader='varying float vCover;\n'+DITHER_GLSL+s.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif(vCover<1. && vCover<=dith(gl_FragCoord.xy))discard;')
    };
    return m
  }
  begin(){for(const group of this.groups.values())group.n=0}
  add(tree,x,y,up,height,cover=1){
    const {sp,v,snow}=tree;
    const kind=sp==='bbirch'?'winterbirch':sp,gold=kind==='maple'&&v%2===1||kind==='birch'&&v===4;
    const key=kind+(gold?'+':'')+(snow?'*':'');
    let group=this.groups.get(key);
    if(!group){
      group={geo:new TreeModel3D(kind,snow,gold).geometry(),n:0};
      this.groups.set(key,group)
    }
    const T=THREE,i=group.n++;
    let m=group.mesh;
    if(!m||i===m.instanceMatrix.count){
      const cap=m?2*i:16;
      const next=new T.InstancedMesh(group.geo,this.mat||(this.mat=this.material()),cap);
      const alpha=new T.InstancedBufferAttribute(new Float32Array(cap),1);
      next.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
      if(m){
        next.instanceMatrix.array.set(m.instanceMatrix.array);next.instanceColor.array.set(m.instanceColor.array);
        alpha.array.set(group.geo.attributes.cover.array);
        this.scene.remove(m);m.dispose();group.geo.dispose()
      }
      group.geo.setAttribute('cover',alpha);
      next.castShadow=next.receiveShadow=true;stopsAsTree(next);
      m=group.mesh=next;this.scene.add(m)
    }
    const seed=(v||0)*13,x2=Math.round(x*2),y2=Math.round(y*2);
    const a=hs(x2,y2,seed+401)*Math.PI*2,h=height*(.9+.16*hs(x2,y2,seed+402));
    const w=h*(.9+.21*hs(x2,y2,seed+403)),q=.83+.37*hs(x2,y2,seed+404),warm=hs(x2,y2,seed+405)-.5;
    const mat=this.matrix||(this.matrix=new T.Matrix4()),scale=this.scale||(this.scale=new T.Vector3());
    mat.makeRotationY(a).scale(scale.set(w,h,w*(.86+.25*hs(x2,y2,seed+406)))).setPosition(x,up,y);
    m.setMatrixAt(i,mat);
    m.instanceColor.setXYZ(i,q*(1+warm*.47),q,q*(1-warm*.42));
    group.geo.attributes.cover.setX(i,cover)
  }
  end(){
    for(const {mesh:m,n} of this.groups.values()){
      m.visible=n>0;m.count=n;
      if(!n)continue;
      for(const a of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.cover]){
        a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
      }
      cullBy(m)
    }
  }
}
