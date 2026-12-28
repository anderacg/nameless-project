'use strict';
/* A model's small parts drawn only where they can be seen (the owner, 2026-12-28: "only show full detail when zoomed, otherwise use
   less color or polygons for non focused area"). A building's or a wall's faces lie in its index the largest first (order); each
   time it is drawn (keep: three's onBeforeRender) it is drawn down to the size that is still px px of the picture at this zoom, out times as
   large out of your sight. One mesh: nothing is built again, nothing changes hands as the camera nears. Its shadow is of what was last
   drawn. */
const DETAIL3D={on:true,px:1.1,out:2.5};
class Detail3D{
  // (a face's size, map px: how thick it is, or how wide a square of its area; a long thin one by its thickness)
  static size(P){
    let A=0,l=0;const c=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
    for(let i=0;i<P.length;i++){const e=c(P[i],P[(i+1)%P.length]);l=Math.max(l,Math.hypot(...e));
      if(i>1){const a=c(P[0],P[i-1]),b=c(P[0],P[i]);A+=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])/2}}
    return l?Math.min(Math.sqrt(A),A/l*1.5):0
  }
  // The faces (each {P: its corners in the scene, first: its first corner's number}) as an index, the largest first; {idx, sizes, ends}.
  static order(faces){
    const F=faces.map(f=>({...f,s:Detail3D.size(f.P)})).sort((a,b)=>b.s-a.s),idx=[],sizes=new Float32Array(F.length),ends=new Uint32Array(F.length);
    F.forEach((f,n)=>{for(let i=2;i<f.P.length;i++)idx.push(f.first,f.first+i-1,f.first+i);sizes[n]=f.s;ends[n]=idx.length});
    return{idx,sizes,ends}
  }
  // (how many of L's corners to draw, none under s map px)
  static upTo(L,s){let a=0,b=L.sizes.length;while(a<b){const m=a+b>>1;if(L.sizes[m]>=s)a=m+1;else b=m}return a?L.ends[a-1]:0}
  static view=null;
  // Mesh m's small parts left out as it is drawn (its geometry's userData.lod: order's).
  static keep(m){
    m.onBeforeRender=(r,scene,cam,geo)=>{
      const L=geo.userData.lod;if(!L)return;let n=Infinity;
      if(DETAIL3D.on&&cam.isOrthographicCamera){
        const v=r.getCurrentViewport(Detail3D.view||(Detail3D.view=new THREE.Vector4())),k=v.z/(cam.right-cam.left)*cam.zoom;
        n=Detail3D.upTo(L,DETAIL3D.px/k*(Detail3D.unseen(m,scene)?DETAIL3D.out:1))
      }
      geo.setDrawRange(0,n)
    };
    return m
  }
  // (one mesh standing on the map (not a ring's many) out of your sight)
  static unseen(m,scene){
    if(m.isInstancedMesh||!World3D.V||scene!==World3D.V.scene||G.scene!=='map'||CHEAT.noFog||!VIEW_SEEN.on)return false;
    const e=m.matrixWorld.elements;return !yourSight().sees(e[12],e[14],1,40)
  }
}
