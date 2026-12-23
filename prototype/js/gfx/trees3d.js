'use strict';

// One weather reading per view. Bend in world space even on rotated, unevenly scaled instances.
class Wind3D{
  static of(view){return view.wind??=new Wind3D()}
  constructor(){
    this.air={value:new THREE.Vector4()};
    // (the shadows' depth: the wind's steady lean, not its gusts (the owner, 2026-12-20: "Shall we enhance and optimize them?":
    //  the sun's map is drawn again every second or so, so a gust's sway in it froze and then jumped)
    this.depth=this.material(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),true)
  }
  still(){return this.air.value.set(0,0,0,0)}
  update(x,y,t=performance.now()/1000,weather){
    const n=Wind.read(x,y,t,weather);
    if(!WIND.on||!n.sway)return this.still();
    const ease=from=>Math.max(0,n.s-from)/(1-from);
    return this.air.value.set(t,n.d,ease(WIND.calm),ease(WIND.tree.from))
  }
  material(m,steady=false){
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+(steady?'-wind-steady':'-wind');
    m.onBeforeCompile=(s,r)=>{
      compile.call(m,s,r);
      s.uniforms.foliageWind=this.air;
      s.vertexShader='uniform vec4 foliageWind; attribute vec2 flex;\n'+
        s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(steady?Wind3D.bend.replace(Wind3D.gust,'.5'):Wind3D.bend))
    };
    return m
  }
  static gust='.5+.32*sin(phase)+.18*sin(phase*1.63+foot.y*.11)';
  static bend=`
    #ifdef USE_INSTANCING
      float force=dot(flex,foliageWind.zw);
      if(force>0.){
        vec2 foot=instanceMatrix[3].xz;
        float time=foliageWind.x, dir=foliageWind.y;
        float phase=time*1.9-dir*foot.x*.10+foot.y*.06;
        float gust=${Wind3D.gust};
        float lean=dir*force*(.22+.78*gust*gust)*instanceMatrix[1].y;
        vec3 dx=instanceMatrix[0].xyz,dz=instanceMatrix[2].xyz;
        transformed.xz+=lean*vec2(dx.x/dot(dx,dx),dz.x/dot(dz,dz));
      }
    #endif
  `
}

class LeafModel3D extends PropBatch3D{
  // Per vertex, store the maximum travel for light stems or woody plants in model units.
  geometry(){
    const g=super.geometry(),n=g.attributes.position.count,flex=new Float32Array(2*n);
    const [height,travel,stem]=this.bend;
    for(let i=0;i<n;i++){
      const y=Math.max(0,this.pos[3*i+1]/height);
      flex[2*i+(stem?0:1)]=travel*y*(stem?1:y)
    }
    g.setAttribute('flex',new THREE.BufferAttribute(flex,2));
    return g
  }
  // Share vertices within a leaf cluster so its light turns smoothly over the crown.
  crown(x,y,z,r,h,seed,n,cone=false){
    const u0=(this.tile%4)*16;
    const vertex=(dx,dy,dz,shade,u,v)=>{
      const c=this.tint.setHex(this.leaf[shade]);
      if(this.snow&&dy>.48)c.setHex(dy>.85?0xffffff:0xc4d6e0);
      this.col.push(c.r,c.g,c.b);
      this.uv.push((u0+.5+15*u)/64,(.5+15*v)/64);
      this.pos.push(x+r*dx,y+h*dy,z+r*dz);
      return this.pos.length/3-1
    };
    const foot=vertex(0,0,0,0,.5,0),tip=vertex(.04,1,-.05,4,.5,1);
    const ring=(radius,level,offset)=>Array.from({length:n},(_,i)=>{
      const a=(i+offset+seed*.37)*Math.PI*2/n,d=radius*(.92+hs(seed,i,23)*.16);
      const v=hs(i,seed,12),t=level+(v-.5)*(cone?.19:.11);
      const upper=level>.5,shade=upper?(v>.7?4:3):(v>.4?2:1);
      const u=n%2&&i===n-1?.5:(i+seed)%2;
      return vertex(d*Math.cos(a),t,d*Math.sin(a),shade,u,upper?0:1)
    });
    const low=ring(1,cone?.12:.32,0),high=ring(cone?.48:.85,cone?.57:.75,.5);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      this.idx.push(foot,low[i],low[j],low[i],high[i],low[j],low[j],high[i],high[j],high[i],tip,high[j])
    }
    return high
  }
}

// Unit-height trees. Their height in the game comes from the same plan as the 2D picture.
class TreeModel3D extends LeafModel3D{
  constructor(sp,snow,gold=false,coarse=false){
    super();this.coarse=coarse;
    const F=PX.flora,leaf=F.LEAVES[gold?'gold':sp==='bogtree'?'bog':sp]||F.LEAVES.oak;
    this.leaf=leaf.map(([r,g,b])=>r<<16|g<<8|b);
    this.snow=snow;
    this.bend=[1,sp==='dead'?0:snow?.035:sp==='palm'?.078:.056,false];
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
  conifer(sp){
    const radius=sp==='fir'?.32:.26;
    this.limb([0,-.06,0],[0,.83,0],.041,.016);
    for(let i=0;i<3;i++)this.crown(0,.14+i*.23,0,radius*(1-.22*i),.45-i*.025,i+2,this.coarse?6:10,true)
  }
  broad(sp){
    const [r,y,count,rise]=TreeModel3D.forms[sp]||TreeModel3D.forms.oak;
    const thin=sp==='birch'||sp==='poplar',lean=thin?.055:.03,h=1-y;
    const weep=sp==='willow'||sp==='bogtree',seed=sp.charCodeAt(0)+sp.length;
    this.limb([0,-.06,0],[lean,y+.2,0],thin?.04:.054,.027,5);
    this.crown(lean,y,0,r*.78,h,seed,this.coarse?6:8);
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count+.42*hs(i,seed,24),d=r*((weep?.62:.47)+.13*hs(i,seed,25));
      const x=lean+Math.cos(a)*d,z=Math.sin(a)*d;
      const by=weep?y-(sp==='willow'?.37:.36)+.2*hs(i,seed,37):y+h*rise*((i*3%count)/(count-1)-.25);
      const bh=weep?y+.65*h-by:Math.min(y+.88*h-by,h*(.53+hs(i,seed,28)*.21));
      if(!this.coarse&&!thin&&i<2)this.limb([lean*.66,y*.67,0],[x,by+bh*.54,z],.032,.015,3);
      this.crown(x,by,z,r*((weep?.32:.5)+.12*hs(i,seed,29)),bh,seed+i+1,this.coarse?4:5)
    }
  }
  bare(){
    this.limb([0,-.06,0],[.05,.7,0],.054,.029);
    for(let i=0;i<5;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a),y=.3+i*.09;
      const joint=[.04+.19*x,y+.15,.19*z];
      this.limb([.05*y/.7,y,0],joint,.028,.019,3);
      this.limb(joint,[.04+x*.23,y+.33,z*.24],.021,.006,3);
      if(!this.coarse)this.limb(joint,[.04+x*.34-z*.08,y+.21,z*.34+x*.08],.016,.004,3)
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
    oak:[.42,.27,5,.34],beech:[.35,.28,4,.47],ash:[.39,.36,4,.53],maple:[.36,.29,4,.35],
    birch:[.25,.37,4,.6],poplar:[.155,.16,4,.51],alder:[.32,.28,4,.46],
    apple:[.42,.23,4,.35],willow:[.44,.41,5],bogtree:[.38,.56,5],
    pine:[.3,.64,4,.62],acacia:[.58,.71,5,.43]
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
    return Wind3D.of(V).material(m)
  }
  begin(){for(const group of this.groups.values())group.n=0}
  add(tree,x,y,up,height,cover=1,coarse=false){
    const {sp,v,snow}=tree;
    const kind=sp==='bbirch'?'winterbirch':sp,gold=kind==='maple'&&v%2===1||kind==='birch'&&v===4;
    const key=kind+(gold?'+':'')+(snow?'*':'')+(coarse&&kind!=='palm'?':far':'');
    let group=this.groups.get(key);
    if(!group){
      group={geo:new TreeModel3D(kind,snow,gold,coarse).geometry(),n:0};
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
      next.customDepthMaterial=this.V.wind.depth;
      next.castShadow=next.receiveShadow=true;stopsAsTree(next);
      m=group.mesh=next;this.scene.add(m)
    }
    const seed=(v||0)*13,x2=Math.round(x*2),y2=Math.round(y*2);
    const K=WORLD3D.tall,a=hs(x2,y2,seed+401)*Math.PI*2,s=height*(.9+.16*hs(x2,y2,seed+402)),h=s*K.tree;
    const w=s*K.crown*(.9+.21*hs(x2,y2,seed+403)),q=.83+.37*hs(x2,y2,seed+404),warm=hs(x2,y2,seed+405)-.5;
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
