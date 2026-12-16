'use strict';

// Local units are fine map pixels. Bushes use the trees' mottled leaf texture.
class PlantModel3D extends LeafModel3D{
  static flex={flowers:[4,1.24,true],fern:[6,1.12,true],agave:[7,.24,false],spike:[16,.76,false],snow:[8,.54,false]};
  constructor(kind,far){
    super();
    this.far=far;
    this.bend=PlantModel3D.flex[kind]||[8,1.08,false];
    if(kind==='flowers')this.flowers();
    else if(kind==='fern')this.fern();
    else if(kind==='agave'||kind==='spike')this.agave(kind==='spike');
    else this.bush(kind)
  }
  bush(kind){
    this.snow=kind==='snow';this.tile=13;
    this.leaf=PX.flora.LEAF[this.snow?'dark':'oak'].map(([r,g,b])=>r<<16|g<<8|b);
    const berry=kind==='berry',bloom=kind==='bloom',tall=berry?1.07:bloom?.84:1;
    this.crown(0,-1,0,this.far?5.5:4.6,9*tall,3,this.far?5:6);
    if(this.far)return;
    for(let i=0;i<3;i++){
      const a=i*2.094+.42,c=Math.cos(a),s=Math.sin(a),x=3.15*c,z=3.15*s;
      const h=(5.8+hs(i,2,4)*1.9)*tall;
      const rim=this.crown(x,-.65,z,2.9,h,6+i,5);
      if(berry||bloom){
        const color=berry?0xee5340:0xffc4da;
        const edge=rim.map(j=>this.pos.slice(3*j,3*j+3)).sort((a,b)=>c*(b[0]-a[0])+s*(b[2]-a[2]));
        for(const t of [.32,.69]){
          const point=edge[0].map((v,j)=>v+(edge[1][j]-v)*t);
          this.bud(...point,.63,color)
        }
      }
    }
  }
  bud(x,y,z,r,color){
    const top=[x,y+r,z],base=[x,y-r,z],a=[x-r,y,z-r*.6],b=[x,y,z+r],c=[x+r,y,z-r*.6];
    this.face(color,[a,b,top]);this.face(color,[b,c,top]);this.face(color,[c,a,top]);
    this.face(color,[a,base,b]);this.face(color,[b,base,c]);this.face(color,[c,base,a])
  }
  // Each fern frond arches out from one root. The side leaves alternate along the spine.
  fern(){
    const n=this.far?5:7;
    for(let i=0;i<n;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),r=4.3+hs(i,1,7)*3,h=8.7-r*.64;
      const at=(t,w=0)=>[c*r*t-s*w,h*(t<.52?t/.52:1-(t-.52)*.66)-.32,s*r*t+c*w];
      const left=at(.52,-.68),right=at(.52,.68);
      this.face(0x416f2d,[at(0),left,right]);
      this.face(0x88af48,[left,at(1),right]);
      if(!this.far)for(let j=0;j<6;j++){
        const t=.19+j*.12,w=(j%2?1:-1)*(2.15-t);
        this.face(j%2?0x68a33f:0x588334,[at(t),at(t+.18,w),at(t+.09)])
      }
    }
  }
  agave(spike){
    const n=this.far?6:11;
    for(let i=0;i<n;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),t=i/n,r=5.4-t*4.7,h=2.2+4.4*t;
      const tip=[r*c,h,r*s],root=[0,-.45,0];
      const l=[r*.58*c+.88*s,h*.35,r*.58*s-.88*c],b=[r*.58*c-.88*s,h*.35,r*.58*s+.88*c];
      if(this.far){this.face(i%2?0x6b9980:0x96b393,[root,l,tip,b]);continue}
      const mid=[r*.48*c,h*.55,r*.48*s];
      for(const side of [l,b]){
        this.face(0x446959,[root,side,mid]);
        this.face(side===b?0x9dbda1:0x6d9883,[mid,side,tip])
      }
    }
    if(spike){
      this.stem(0,0,15,.3,0x958044);
      this.bud(0,14.8,0,1.05,0xfcc54c);
      if(!this.far)for(const side of [-1,1])this.bud(.65*side,13.6,0,.81,0xe8aa38)
    }
  }
  stem(x,z,h,w,color){
    this.face(color,[[x-w,-.4,z],[x+w,-.4,z],[x+w*.6,h,z],[x-w*.6,h,z]]);
    this.face(color,[[x,-.4,z-w],[x,-.4,z+w],[x,h,z+w*.6],[x,h,z-w*.6]])
  }
  flowers(){
    for(let i=0;i<(this.far?3:5);i++){
      const a=i*2.4,x=Math.cos(a)*1.72*Math.sqrt(i),z=Math.sin(a)*1.4*Math.sqrt(i),h=2+hs(i,3,4)*1.9;
      if(this.far){
        this.face(0x519641,[[x-.6,-.2,z-.3],[x+.6,-.2,z+.3],[x,h,z]]);
        this.face(0x67a44d,[[x+.3,-.2,z-.55],[x-.3,-.2,z+.55],[x,h,z]]);
        this.face(0xffffff,[[x-1,h,z],[x,h-.6,z+1],[x+1,h,z],[x,h+.6,z-1]]);
        continue
      }
      this.stem(x,z,h,.195,0x53c037);
      for(const d of [-1,1])this.face(0x60ca40,[[x,.15,z],[x+d*1.48,h*.65,z+.63*d],[x,h*.55,z-.45*d]]);
      const at=(t,r,y)=>[x+r*Math.cos(t),h+y,z+r*Math.sin(t)];
      for(let j=0;j<5;j++){
        const t=a+j*2*Math.PI/5;
        this.face(j%2?0xfffaf3:0xffeeee,[[x,h,z],at(t+.64,.68,.15),at(t,.97,.44),at(t-.64,.68,.15)])
      }
      this.face(0xffbd37,[at(a,.4,.15),at(a-2.1,.4,.15),at(a+2.1,.4,.15)])
    }
  }
}

class Plants3D extends PropInstances3D{
  constructor(V,scene,U){
    super(V,scene,U);
    this.solid.map=V.tex(PropArt3D.sheet());
    this.wind=Wind3D.of(V);
    this.wind.material(this.solid);
    this.tint=new THREE.Color()
  }
  build(key){
    const [kind,far]=key.split(':');
    return {geo:new PlantModel3D(kind,!!far).geometry(),mat:this.solid}
  }
  // (grow: its size's part, the map zoomed out and the camera nearing it: terrain3d.js Ground3D forest)
  place(p,up,r,far,grow=1){
    const {x,y,kind,plant}=p,{v,pal,snow}=plant,X=x*r,Y=y*r;
    const turn=hs(X,Y,741)*Math.PI*2,shade=.91+.2*hs(X,Y,742);
    let name=kind,size=(.9+.23*hs(X,Y,743))/r;
    const c=this.tint.setHex(0xffffff);
    if(kind==='bush'){
      name=snow?'snow':far?'bush':v%4===1?'berry':v%4===2?'bloom':'bush';
      size=(9+2*(v%3))/(11*r);
      if(!snow)c.setRGB(...Plants3D.tints[pal])
    }else if(kind==='flowers')c.setHex(Plants3D.petals[v%5]);
    else if(kind==='agave'&&v%4===0)name='spike';
    size*=grow;
    this.add(far?name+':far':name,x,up,y,size,turn,size*(.89+.21*hs(X,Y,744)),c.r*shade,c.g*shade,c.b*shade)
  }
  end(){
    super.end();
    for(const [key,g] of this.groups){
      g.mesh.customDepthMaterial=this.wind.depth;
      g.mesh.castShadow=!key.includes(':')&&key!=='flowers'&&key!=='fern'
    }
  }
  static tints={oak:[1,1,1],birch:[1.68,1.36,1.28],dry:[2.25,1.04,1.84],dark:[.61,.72,1.02]};
  static petals=[0xffd94a,0xfff9ed,0x869fff,0xffa2bd,0xc79dec]
}
