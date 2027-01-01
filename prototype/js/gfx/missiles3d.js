'use strict';
/* Missiles in the 3D view (the owner, 2027-01-01: "Make sure anything in mini map or worlds gameplay dont use 2d sprites"): each
   arrow, javelin, sling stone and web in flight a model turned to its flight, its shadow on the ground under it, and an arrow spent
   stuck in the ground where it fell. The 2D view's are pictures (weapons.js missileSprite). One in each scene: the map's
   (world3d.js fight) and a field's own (scenes3d.js).
   MISSILE3D: each kind's shaft [from, to, half its width], head [from, to, half its width], fletch [from, to, how far out] along its
   flight, px, and their colours; ball [its size, its squash, colour], strands (a web's: how far out, colour); stuck (how steep it
   stands, 0..1; how deep its head is in, px); shade [half its length, half its width, how dark, px over the ground] */
const MISSILE3D={
  arrow:{shaft:[-5,2.8,.3],head:[2.4,4.8,.85],fletch:[-5,-2.7,1.05],wood:0xc8a878,steel:0xc4cad4,feather:0xe8e2d0},
  javelin:{shaft:[-7,3.6,.38],head:[3.2,7,.95],wood:0x9a6a3a,steel:0xc4cad4},
  stone:{ball:[1.15,.8,0x8f8b80]},web:{ball:[1.3,.85,0xe6e9ef],strands:[3.2,0xd3d7df]},
  stuck:{steep:.8,deep:1.4},shade:[3.2,.55,.3,.3]};
class Missiles3D{
  constructor(V,scene=V.scene,U=V.veilU){this.V=V;this.scene=scene;this.U=U;this.by={}}
  // (a kind's shape: its parts' faces in one, each in its colour, along x)
  static shape(D){const T=THREE,pos=[],nor=[],col=[],add=(g,hex)=>{const q=g.index?g.toNonIndexed():g,c=new T.Color(hex),n=q.attributes.position.count;q.computeVertexNormals();pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);for(let i=0;i<n;i++)col.push(c.r,c.g,c.b);if(q!==g)q.dispose();g.dispose()},
    rod=(a,b,r,r2,n)=>new T.CylinderGeometry(r2,r,b-a,n).rotateZ(-Math.PI/2).translate((a+b)/2,0,0);
    if(D.shaft)add(rod(...D.shaft,D.shaft[2],5),D.wood);
    if(D.head){const [a,b,r]=D.head,m=a+(b-a)*.3;add(rod(a,m,r*.35,r,4),D.steel);add(rod(m,b,r,0,4),D.steel)}
    if(D.fletch){const [a,b,h]=D.fletch;for(let i=0;i<3;i++)add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([a,0,0,b,0,0,a-.5,h,0,a-.5,h,0,b,0,0,b-1,h,0],3)).rotateX(i*2.0944),D.feather)}
    if(D.ball)add(new T.IcosahedronGeometry(D.ball[0],1).scale(1,D.ball[1],1),D.ball[2]);
    if(D.strands)for(let i=0;i<5;i++)add(rod(.4,D.strands[0]*(.7+.3*(i%2)),.22,.05,3).rotateY(i*1.2566).rotateX(i*.9),D.strands[1]);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g}
  // (kind k's models, room for n: made when first shot, and again with twice the room when it is short)
  kind(k,n){let q=this.by[k];if(q&&q.cap>=n)return q.mesh;const T=THREE,was=q,cap=Math.max(16,was?was.cap*2:0,n),S=MISSILE3D.shade;
    const geo=was?was.mesh.geometry:k==='shade'?new T.CircleGeometry(1,12).scale(S[0],S[1],1).rotateX(-Math.PI/2):Missiles3D.shape(MISSILE3D[k]);
    const mat=was?was.mesh.material:k==='shade'?new T.MeshBasicMaterial({color:0,transparent:true,opacity:S[2],depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}):this.V.veiled(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),this.U);
    const m=new T.InstancedMesh(geo,mat,cap);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;if(was){this.scene.remove(was.mesh);was.mesh.dispose()}
    this.scene.add(m);this.by[k]={mesh:m,cap};return m}
  hide(){for(const k in this.by)this.by[k].mesh.visible=false}
  /* (fight b's: at: where a field point is in the scene, [x, its ground's height, z, the scene's px a field px]; each model as big as
     those who shot it, k field px (on the map the men are smaller: WORLD_BATTLE.sprite). None: all put away) */
  sync(b,at){const list={};if(b)for(const a of b.arrows)if(!a.magic)(list[missileOf(a)]||(list[missileOf(a)]=[])).push(a);
    const stuck=b?b.parts.filter(p=>p.stuck):[],k=worldEffectScale();if(stuck.length)list.arrow=[...list.arrow||[],...stuck];
    const fly=b?b.arrows.filter(a=>!a.magic):[];if(!fly.length&&!stuck.length)return this.hide();
    const T=THREE,O=this.O||(this.O={m:new T.Matrix4(),q:new T.Quaternion(),d:new T.Vector3(),p:new T.Vector3(),s:new T.Vector3(),x:new T.Vector3(1,0,0)}),Q=MISSILE3D,
      put=(m,i,x,y,z,s)=>{O.q.setFromUnitVectors(O.x,O.d.normalize());O.m.compose(O.p.set(x,y,z),O.q,O.s.set(s,s,s));m.setMatrixAt(i,O.m)};
    for(const n in this.by)this.by[n].mesh.count=0;
    for(const n in list){const L=list[n],m=this.kind(n,L.length);L.forEach((a,i)=>{const [x,g,z,c]=Missiles3D.foot(a,at,k),s=c*k;
        if(a.stuck){const u=Q.stuck.steep,f=s*Math.min(1,a.life*2),up=(Q.arrow.head[1]-Q.stuck.deep)*u*f;O.d.set(a.stuck*Math.sqrt(1-u*u),-u,.12);put(m,i,x,g+up,z,f);return}
        if(a.arc)O.d.set(a.vx,a.vz,a.vy);else O.d.set(a.vx,0,a.vy);if(!O.d.lengthSq())O.d.set(1,0,0);
        put(m,i,x,g+Missiles3D.up(a,k)*c,z,s);if(n==='web'){O.q.setFromAxisAngle(O.x,a.t*9);O.m.multiply(new T.Matrix4().makeRotationFromQuaternion(O.q));m.setMatrixAt(i,O.m)}});
      m.count=L.length;m.visible=true;m.instanceMatrix.needsUpdate=true}
    const sh=this.kind('shade',fly.length);fly.forEach((a,i)=>{const [x,g,z,c]=Missiles3D.foot(a,at,k);O.d.set(a.vx,0,a.vy);if(!O.d.lengthSq())O.d.set(1,0,0);put(sh,i,x,g+Q.shade[3]*c*k,z,c*k)});
    sh.count=fly.length;sh.visible=fly.length>0;sh.instanceMatrix.needsUpdate=true}
  // (how high it flies over the ground, field px, and the ground under it: one shot flat is kept at its height up the picture
  //  already, battle/projectiles.js)
  static up(a,k){return a.arc?arrowUp(a):6*k}
  static foot(a,at,k){return at(a.x,a.arc||a.stuck?a.y:a.y+6*k)}
}
