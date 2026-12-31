'use strict';
/* What still has something on it to take, in the 3D view (the owner, 2026-12-31: "3d model loot effects not work, make the lootable
   corpse, carcass highlighted and have a light pointing up"). The 2D glow and outline (LOOT_GLOW; battle/drops.js lootGlow, depth.js
   ghostOver) never reached it: a glow is thin, and the figures' cards draw only what is solid. Here each body with something on it
   (world/carcasses.js BodyRot.ents: the fallen, a carcass, spoils, your own remains) has a gold edge round its model (LootRim3D),
   seen through what hides it too (unit3d.js seen), and a shaft of gold light standing up from it over a glow on it (LootLight3D).
   Picked clean, its edge goes at once and its light dies away.
   LOOT_LIGHT: col (rgb 0..1); long, wide (the shaft's height and half its width, px); strong [by day, at night]; pool (its glow: how
   far, a share of LOOT_GLOW's reach; how flat; how strong); crowd [px, k]: each other one this near takes k off it, so a field of
   the fallen is not one white blaze; motes (glints rising in it), rise (how fast, a second); breathe [share, rad a s]; fade (s to
   come up or go); near (px nearer the eye than it stands, over the grass); most (shafts at once)
   LOOT_RIM: col; wide (px, never under a px of the picture); pulse [share, rad a s]; near, as above; most (bodies edged at once, the
   nearest the view's middle), slow (and once the pace has stepped down) */
const LOOT_LIGHT={on:true,col:[1,.8,.36],long:54,wide:4.2,strong:[.85,.6],pool:{r:1.5,flat:.62,k:.17},crowd:[18,.24],motes:4,rise:.22,breathe:[.14,2],fade:.6,near:3,most:96};
const LOOT_RIM={on:true,col:'#ffd66a',wide:.55,pulse:[.22,2.6],near:1.5,most:48,slow:16};
class LootLight3D{
  constructor(V){this.V=V;this.up=new Map();this.n=0;this.last=0;this.frame=0}
  begin(){this.frame++}
  // (o lies there, something on it; r: its glow's reach. false: not drawn here, the 2D glow is)
  mark(o,x,y,z,r){if(!LOOT_LIGHT.on)return false;let q=this.up.get(o);if(!q)this.up.set(o,q={v:0,s:(Math.abs(x*.13+z*.07)*7)%1});q.x=x;q.y=y;q.z=z;q.r=r;q.at=this.frame;return true}
  // (their shape: two quads each, its glow and its shaft)
  make(){const T=THREE,L=LOOT_LIGHT,N=L.most*8,g=new T.BufferGeometry(),ix=[],f=v=>v.toFixed(3),a=(n,k)=>{const b=new T.BufferAttribute(new Float32Array(N*k),k);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b};
    this.foot=a('position',3);this.at=a('at',3);this.look=a('look',3);
    for(let i=0;i<L.most*2;i++){const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3);[[-1,0],[1,0],[1,1],[-1,1]].forEach((c,j)=>this.at.setXYZ(k+j,c[0],c[1],i%2))}
    g.setIndex(ix);this.U={t:{value:0},wide:{value:L.wide},col:{value:new T.Vector3(...L.col)}};
    // (at.z: 0 its glow, square to the eye; 1 its shaft, upright; look: how strong, its own beat, its glow's reach)
    const m=this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:'attribute vec3 at,look;uniform float wide;varying vec3 q;varying vec2 k;void main(){q=at;k=look.xy;vec4 p=viewMatrix*vec4(position+vec3(0.,at.z*at.y*'+f(L.long)+',0.),1.);'+
        'if(at.z>.5)p.x+=at.x*wide;else{q.y=at.y*2.-1.;p.xy+=vec2(at.x,q.y*'+f(L.pool.flat)+')*look.z;}p.z+='+f(L.near)+'+(1.-at.z)*look.z;gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform vec3 col;uniform float t;varying vec3 q;varying vec2 k;void main(){float a;vec3 c=col;'+
        'if(q.z<.5){a=max(0.,1.-dot(q.xy,q.xy));a*=a*'+f(L.pool.k)+';}'+
        'else{float x=1.-q.x*q.x,h=1.-q.y;a=(x*x*.45+smoothstep(.72,1.,x)*.55)*h*h*smoothstep(-.02,.2,q.y);c=mix(col,vec3(1.,.95,.8),smoothstep(.8,1.,x)*h*.6);'+
        'for(int i=0;i<'+L.motes+';i++){float s=k.y+float(i)*.37,y=fract(t*'+f(L.rise)+'+s);vec2 d=vec2((q.x-.6*sin(s*19.+y*5.))*'+f(L.wide)+',(q.y-y)*'+f(L.long)+');a+=(1.-y)*(1.-smoothstep(.35,.8,length(d)));}}'+
        'if(a<.004)discard;gl_FragColor=vec4(c*a*k.x,1.);}'}));
    m.frustumCulled=false;m.renderOrder=59;this.V.scene.add(m)}
  hide(){if(this.mesh)this.mesh.visible=false}
  // (the frame's, by how dark it is, 0..1: each marked comes up, each not goes)
  sync(dark=0,now=performance.now()/1000){const L=LOOT_LIGHT,dt=clamp(now-this.last,0,.25),still=reducedMotion();this.last=now;let n=0;
    if(!this.up.size){this.n=0;return this.hide()}if(!this.mesh)this.make();
    const on=[];for(const [o,q] of this.up){q.v=clamp(q.v+(q.at===this.frame?dt:-dt)/L.fade,0,1);if(q.v>0)on.push(q);else if(q.at!==this.frame)this.up.delete(o)}
    const k=L.strong[0]+(L.strong[1]-L.strong[0])*clamp(dark,0,1),[R,c]=L.crowd;this.U.t.value=still?0:now%1000;this.U.wide.value=Math.max(L.wide,LootLight3D.px(this.V)*1.5);
    for(const q of on){if(n>=L.most)break;let by=0;for(const o of on)if(o!==q&&Math.abs(o.x-q.x)<R&&Math.abs(o.z-q.z)<R)by++;
      const a=k*q.v/(1+c*by)*(1-(still?0:L.breathe[0]*(.5+.5*Math.sin(now*L.breathe[1]+q.s*6.283))));for(let j=n*8;j<n*8+8;j++){this.foot.setXYZ(j,q.x,q.y,q.z);this.look.setXYZ(j,a,q.s,q.r*L.pool.r)}n++}
    this.n=n;this.mesh.visible=n>0;this.mesh.geometry.setDrawRange(0,n*12);this.foot.needsUpdate=this.look.needsUpdate=true}
  // (a px of the picture, in the scene's px)
  static px(V){const c=V.cam;return c?.top&&V.cv?.height?(c.top-c.bottom)/(c.zoom||1)/V.cv.height:0}
}
/* The gold edge round the men's and beasts' models with something on them (Units3D spoil: 3 in their record): each drawn flat in gold
   three times, a little off to each side, before the models themselves, which cover all but the rim. M: the scene's Units3D */
class LootRim3D{
  constructor(M){this.M=M;this.n=0}
  make(){const T=THREE,M=this.M,R=LOOT_RIM,S=UNIT_AT.size;this.data=new Float32Array(R.most*S);const buf=this.buf=new T.InstancedInterleavedBuffer(this.data,S,3).setUsage(T.DynamicDrawUsage);
    this.geo=M.instanced(M.num,buf);this.U={...M.store.U,plain:M.whole,wide:{value:R.wide},col:{value:new T.Color(R.col)},a:{value:1}};
    const m=this.mesh=new T.Mesh(this.geo,new T.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:UNIT_GLSL+'uniform float wide;void main(){unitPut();if(unitD.x<.5){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 p=modelViewMatrix*vec4(uAt,1.);int i=gl_InstanceID%3;p.xy+=(i==0?vec2(0.,1.2):vec2(i==1?1.1:-1.1,-.8))*wide;p.z+='+R.near.toFixed(2)+';gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform vec3 col;uniform float a;void main(){gl_FragColor=vec4(col*a,1.);\n#include <colorspace_fragment>\n}'}));
    m.frustumCulled=m.matrixAutoUpdate=false;m.renderOrder=1.79;M.scene.add(m)}
  end(){const M=this.M,R=LOOT_RIM,S=UNIT_AT.size,a=M.data,most=World3D.pace.lv?R.slow:R.most;let L=[];if(R.on&&M.on)for(let i=0;i<M.n;i++)if(a[i*S+13]===3)L.push(i*S);
    this.n=0;if(!L.length){if(this.mesh)this.mesh.visible=false;return}if(!this.mesh)this.make();
    if(L.length>most){const c=MapCam.mid,d=j=>(a[j]-c.x)**2+(a[j+2]-c.y)**2;L=L.sort((p,q)=>d(p)-d(q)).slice(0,most)}
    L.forEach((j,i)=>this.data.set(a.subarray(j,j+S),i*S));this.n=L.length;this.mesh.visible=true;this.geo.instanceCount=this.n*3;this.geo.setDrawRange(0,L.reduce((m,j)=>Math.max(m,a[j+10]),0));this.buf.needsUpdate=true;
    this.U.wide.value=Math.max(R.wide,LootLight3D.px(M.V));this.U.a.value=1-(reducedMotion()?0:R.pulse[0]*(.5+.5*Math.sin(performance.now()/1000*R.pulse[1])))}
}
