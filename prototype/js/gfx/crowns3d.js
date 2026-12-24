'use strict';

/* The living trees of buildings in the 3D view (the owner, 2026-12-24: "Check tree house"; before, a crown was a few flat lids over
   the roof): an elves' tree house and tree hall, a yard's fruit tree or palm, a clipped bush. The plan's own boxes and rounds say
   where each stands and how big it is (sm: {k: 'crown', sp}: engine/build-sylvan.js tree, build-vale.js); in their place stands the
   same tree as the forest's (TreeModel3D) of that size, its trunk grown up into its leaves. One mesh a building, swayed by the
   wind; the 2D pictures keep the plan's own. CROWNS3D: leaf: a crown's
   materials in the plan and their leaves' colours, deep to lit (null: its species'); tall: a crown's height by its radius; big: from what radius (px) it has more
   masses, how many; bush: a bush's leaves, its size by its round's; flowers: a flower
   box's, over its painted top: leaves and petals deep to lit, how high (px), its sprays */
const CROWNS3D={leaf:{canopy:null,blossom:[[150,84,116],[196,118,152],[228,158,186],[246,194,212],[255,226,236]]},tall:1.25,big:[14,9],bush:{sp:'oak',size:1.15,n:6},
  flowers:{leaf:[[52,84,42],[88,126,56],[214,96,122],[244,152,166],[255,214,210]],high:2,n:4}};

class Crowns3D{
  // faces parted: [the building's own, its trees' (a list each), its bushes' (a list each)]
  static part(faces){
    const own=[],trees=new Map(),bushes=new Map(),put=(M,k,f)=>{let l=M.get(k);if(!l)M.set(k,l=[]);l.push(f)};
    const round=new Set(faces.filter(f=>f.round&&f.mat in CROWNS3D.leaf).map(f=>f.part));
    for(const f of faces){
      if(f.sm?.k==='crown')put(trees,f.sm,f);
      else if(round.has(f.part))put(bushes,f.part,f);
      else{own.push(f);if(f.mat==='flower'&&!f.round&&f.P.every(P=>P[2]===f.P[0][2]))put(bushes,f.part,f)}
    }
    return [own,[...trees.values()],[...bushes.values()]]
  }
  static box(faces,at){const b=new THREE.Box3(),v=new THREE.Vector3();for(const f of faces)for(const P of f.P)b.expandByPoint(v.set(...at(P,f)));return b}
  // a tree of the plan's as the forest's, stood into model m
  static tree(m,faces,at,snow){
    const {sp}=faces[0].sm,leaves=faces.filter(f=>f.mat in CROWNS3D.leaf),wood=faces.filter(f=>!(f.mat in CROWNS3D.leaf));
    if(!leaves.length||!wood.length)return;
    const K=CROWNS3D,c=this.box(leaves,at),low=Math.min(...wood.flatMap(f=>f.P.map(P=>P[2]))),foot=this.box(wood.filter(f=>f.P.some(P=>P[2]===low)),at);
    const x=(foot.min.x+foot.max.x)/2,z=(foot.min.z+foot.max.z)/2,base=foot.min.y,r=(foot.max.x-foot.min.x)/2,R=Math.max(c.max.x-c.min.x,c.max.z-c.min.z)/2;
    const palm=sp==='palm',y=c.min.y-base,T=palm?(c.max.y+c.min.y-2*base)/1.6:y+Math.max(R*K.tall,c.max.y-c.min.y),F=TreeModel3D.forms[sp]||[];
    const form=[R/T,y/T,R>K.big[0]?K.big[1]:F[2],F[3],{...F[4],trunk:r/T,leaf:K.leaf[leaves[0].mat]}];
    m.absorb(new TreeModel3D(sp,snow,false,false,form),x,base,z,T)
  }
  static bush(m,faces,at,snow){
    const box=faces[0].mat==='flower',K=box?CROWNS3D.flowers:CROWNS3D.bush,b=this.box(faces,at),w=b.max.x-b.min.x,d=b.max.z-b.min.z,q=new LeafyModel3D();
    q.leaf=(K.leaf||PX.flora.LEAVES[K.sp]).map(([r,g,b])=>r<<16|g<<8|b);q.snow=snow;
    const r=box?Math.min(w,d)/2:Math.max(w,d)/2*K.size,h=box?K.high/2:(b.max.y-b.min.y)/2*K.size,n=box?Math.max(1,Math.round(Math.max(w,d)/2/r)):1;
    // (a long box: a row of them)
    q.foliage(Array.from({length:n},(_,i)=>{const t=n>1?(2*i/(n-1)-1)*(Math.max(w,d)/2-r):0;return[w>=d?t:0,h,w>=d?0:t,r,h]}),{n:K.n,seed:Math.round(b.min.x*7+b.min.z*13)%97});
    m.absorb(q,(b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2,1)
  }
  // the mesh of them all, to stand in the building's own; at: where a face's point is in it
  static mesh(V,U,trees,bushes,at,snow){
    const m=new LeafyModel3D();
    for(const f of trees)this.tree(m,f,at,snow);
    for(const f of bushes)this.bush(m,f,at,snow);
    if(!m.idx.length)return null;
    const g=m.geometry(),one=(n,v)=>new THREE.InstancedBufferAttribute(new Float32Array(n).fill(v),n);
    g.setAttribute('cover',one(1,1));g.setAttribute('soil',one(3,0));
    const o=new THREE.InstancedMesh(g,Trees3D.house(V,U),1);
    o.customDepthMaterial=Wind3D.of(V).depth;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
    return stopsAsTree(o)
  }
  // stood in building mesh b: its place in the world the wind's phase
  static stand(b,o){
    if(!o)return;const {x,z}=b.position;
    o.setMatrixAt(0,new THREE.Matrix4().makeTranslation(x,0,z));o.position.set(-x,0,-z);b.add(o);b.userData.crown=o
  }
  // the same leaves for another of the same building
  static copy(o){const c=new THREE.InstancedMesh(o.geometry,o.material,1);c.customDepthMaterial=o.customDepthMaterial;c.castShadow=c.receiveShadow=true;c.frustumCulled=false;c.position.copy(o.position);c.instanceMatrix.copy(o.instanceMatrix);return stopsAsTree(c)}
}
