'use strict';
/* A roof on posts that people stand under (a market stall's awning, a shade before a door, a well's roof), hung over their heads in
   3D (the owner, 2026-12-27: "Make sure structure building is in correct proportion"). The 2D picture has only its own small square
   to draw one in, so its model stands it at a man's brow; here its posts are lengthened and all that hangs on it goes up with them.
   A roof is one by its shape: a part off the ground, a man wide or more, on two slim posts or more that end under it. The model, its
   2D pictures and its footing are as they were */
const HEADROOM={
  under:9.8,         // how high such a roof's lowest edge hangs at least, map px (a man 8.2, your hero 8.9)
  from:4.5,          // one lower than this is a shelf or a table, not a roof
  size:[6,3],        // its width and depth at least, map px
  post:2.2,meet:1.3, // a post's thickness at most; how near its head ends to the roof's foot
  rest:.6            // what stands no lower than this under the roof's foot, within its plan, hangs on it (a lantern, a skull)
};
class Headroom3D{
  static box(l){const b={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};
    for(const f of l)for(const [x,y,z] of f.P){b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);b.z0=Math.min(b.z0,z);b.z1=Math.max(b.z1,z)}
    return b}
  // its faces raised by d, all of each, or (stretch) only what is at its head
  static raise(f,d,head=null){
    const up=z=>head===null||z>head-.01?z+d:z,g={...f,P:f.P.map(([x,y,z])=>[x,y,up(z)])};
    if(f.O)g.O=[f.O[0],f.O[1],up(f.O[2])];
    if(head!==null&&f.cls==='wall'&&f.fh)g.fh=f.fh+d;
    return g
  }
  // (faces with their z in the picture's px, q map px to one; h: a height as it stands in 3D)
  static faces(faces,q,h){
    const K=HEADROOM,D=PX.MODEL_CAMERA.depth,by=new Map();
    for(const f of faces)if(f.part!=null){const l=by.get(f.part);if(l)l.push(f);else by.set(f.part,[f])}
    const parts=[...by].map(([k,l])=>({k,...Headroom3D.box(l)})),wide=b=>[(b.x1-b.x0)*q,(b.y1-b.y0)*q/D],px=z=>h(z)*q;
    const lift=new Map(),within=(a,b,m)=>a.x0>=b.x0-m&&a.x1<=b.x1+m&&a.y0>=b.y0-m&&a.y1<=b.y1+m;
    for(const r of parts){
      const [w,d]=wide(r),low=px(r.z0);
      if(low<K.from||low>=K.under||w<K.size[0]||d<K.size[1])continue;
      const posts=parts.filter(p=>p!==r&&p.z0<1&&Math.max(...wide(p))<=K.post&&Math.abs(p.z1-r.z0)*q<=K.meet&&within(p,r,2));
      if(posts.length<2)continue;
      let up=0;while(px(r.z0+up)<K.under)up+=.25;
      for(const p of parts){
        if(posts.includes(p))lift.set(p.k,[up,p.z1]);
        else if(p===r||p.z0*q>=r.z0*q-K.rest&&within(p,r,2))lift.set(p.k,[up,null])
      }
    }
    return lift.size?faces.map(f=>{const l=lift.get(f.part);return l?Headroom3D.raise(f,...l):f}):faces
  }
}
