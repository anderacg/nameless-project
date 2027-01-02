'use strict';
/* ---------- hitching rails (the owner, 2027-01-02: "for mount units there should be a place for dismount and get into building") ----------
   Where a rider leaves his mount to go into a building: beside its door, its head to the wall, tied to a rail on that wall. A rail is
   a pole on two brackets with rings in it, fixed to the wall at a horse's chest, so nothing stands on the ground and no way is
   barred; on the side of the door where the wall is plain and a horse has room, a building of use to you (its hall, a shop, an
   estate, the barracks) and no plain house. By a door too near its wall's end for a rail, an iron ring on a block; where things
   stand all along the front, no more than a clear place further out. Worked out once a building as its model is made, one a frame (step); drawn only.
   HITCH: side: px along the wall from the door's middle to the rail's; half: half its length; near,
   ring: the same of a ring; h: how high; flush: how far its wall may be
   from the door's own plane (a thing that stands before it is no wall); deep: px out of the wall a mount stands, out: and where neither is, further out the more;
   free: px beside him kept clear ---------- */
const HITCH={on:true,side:[11,-11,13,-13,16,-16],half:3.5,near:[9,-9,8,-8,10,-10],ring:.8,h:4,flush:2.8,deep:8,out:[8,13,18],free:3.2};
class Hitch3D{
  static of=new WeakMap();static geo=[];static ray=null;
  // (a place for a mount by door w (doors3d.js way), {x, y, dir: its head to the wall, rail: {x, y, ring: a ring, no rail} its middle on the wall, or none}; null: no room)
  static spot(w){let q=this.of.get(w.door);if(q===undefined)this.of.set(w.door,q=this.find(w));return q}
  static find(w){const K=HITCH,tx=-w.ny,ty=w.nx,dir=Math.atan2(-w.ny,-w.nx),room=(x,y)=>[-K.free,0,K.free].every(a=>FootGrid.clear(x+tx*a-w.nx*3,y+ty*a-w.ny*3,x+tx*a+w.nx*3,y+ty*a+w.ny*3))&&FootGrid.clear(x,y,w.front.x+w.nx*4,w.front.y+w.ny*4);
    for(const [sides,half] of [[K.side,K.half],[K.near,K.ring]])for(const s of sides){const x=w.x+tx*s,y=w.y+ty*s,a=this.wall(w,x-tx*half,y-ty*half),b=a==null?null:this.wall(w,x+tx*half,y+ty*half);if(b==null||Math.abs(a-b)>=.4||Math.abs(a)>K.flush)continue;
      const d=(a+b)/2,X=x+w.nx*(d+K.deep),Y=y+w.ny*(d+K.deep);if(room(X,Y))return{x:X,y:Y,dir,rail:{x:x+w.nx*d,y:y+w.ny*d,ring:half===K.ring}}}
    for(const o of K.out)for(const s of K.side){const x=w.x+tx*s+w.nx*o,y=w.y+ty*s+w.ny*o;if(room(x,y))return{x,y,dir,rail:null}}
    return null}
  // (how far the wall behind map px (x, y) stands out from the door's foot, px; null: none there)
  static wall(w,x,y){const R=this.ray||=new THREE.Raycaster(),m=w.door.mesh,o=12;R.far=20;R.ray.origin.set(x+w.nx*o,m.position.y+HITCH.h,y+w.ny*o);R.ray.direction.set(-w.nx,0,-w.ny);const h=R.intersectObject(m,false)[0];return h?o-h.distance:null}
  // (the rail itself, or the ring, one shape for all: along x, out of the wall at z 0)
  static shape(V,U,ring){const n=ring?1:0;if(this.geo[n])return this.geo[n];const p=new Portal3D(),h=HITCH.half*2;p.point=(x,y,z)=>[x,y,z];
    const tone=(at,k)=>{for(const f of p.out.slice(at))f.tone=Portal3D.palette.timber.map(c=>c*k)};
    if(ring){p.box(-1.1,1.1,0,.6,-2,1.6,'timber');p.box(-.75,.75,.6,.8,-1.1,1.1,'iron');for(const [a,b,c,d] of [[-.9,-.6,-1.9,.3],[.6,.9,-1.9,.3],[-.9,.9,-2.2,-1.9],[-.9,.9,.2,.5]])p.box(a,b,.9,1.25,c,d,'steel')}
    else{for(const x of [-h+1.6,h-1.6]){let at=p.out.length;p.box(x-.55,x+.55,0,2.9,-.5,.6,'timber');tone(at,.86);at=p.out.length;p.box(x-.45,x+.45,0,.7,-2.8,-.5,'timber');tone(at,.78);p.box(x-.7,x+.7,2.15,2.35,-.75,.85,'iron')}
    for(const [a,b,k] of [[-h,-1.2,1.04],[-1.2,h,.96]]){const at=p.out.length;p.box(a,b,1.9,2.8,-.2,.7,'timber');tone(at,k)}
    for(const x of [-h*.45,h*.3]){p.box(x-.5,x+.5,2.75,3.05,-1.3,-1,'steel');p.box(x-.5,x-.25,2.75,3.05,-1.1,-.1,'steel');p.box(x+.25,x+.5,2.75,3.05,-1.1,-.1,'steel')}}
    const M=PX.runSteps(facesMeshSteps(p.out,(f,u,v)=>Portal3D.color(f,u,v),([x,y,z])=>[x/2,z/2,y/2],Build3D.relief));
    return this.geo[n]={geo:M.geo,mat:Build3D.lit(V.veiled(new THREE.MeshLambertMaterial({map:V.tex(M.sheet,true),side:THREE.DoubleSide}),U),0,1)}}
  // (whether lot l is a building one rides to)
  static wants(t,l){return l.k==='centre'||l.k!=='house'&&l.k!=='dwelling'||HoldSpots.housed(t).some(s=>HoldSpots.lotOf(t,s)===l)}
  // (a frame: one building more given its rail, hung on its own mesh)
  static step(W){if(!HITCH.on)return;for(const [l,o] of W.lots.lots){const m=o.mesh;if(!m||!m.visible||m.userData.hitch!==undefined)continue;m.userData.hitch=null;const L=m.geometry.userData.doors;if(!L||l.st!=='built')continue;
      const t=TOWNS.find(t=>t.lots?.includes(l));if(!t||!this.wants(t,l))continue;const e=LotDoors.at(t,l),w=e&&Door3D.way(e.x,e.y);if(!w||w.lot!==l)continue;const q=this.spot(w);if(!q?.rail)return;
      const g=this.shape(W.V,W.V.veilU,q.rail.ring),r=Detail3D.keep(new THREE.Mesh(g.geo,g.mat));r.position.set(q.rail.x-m.position.x,HITCH.h,q.rail.y-m.position.z);r.rotation.y=Math.atan2(w.nx,w.ny);r.castShadow=false;r.receiveShadow=true;m.add(r);m.userData.hitch=r;return}}
}
