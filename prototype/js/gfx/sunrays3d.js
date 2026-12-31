'use strict';
/* The sun's rays in the 3D view (the owner, 2026-12-31: "Can we have a 3d sun lightsource? And also add lightbeam or sun rays?"). The
   sun is the scene's one real light already (view3d.js skyAt, sunAt); no camera of this view ever looks up at it, so it is shown
   by what it does: soft shafts of its light slanting down the way it shines, and a warm glow over the side of the view it stands on.
   A shaft is one upright strip along the sun's way, turned to the camera, by a cell of the ground (the same ones always: a hash),
   each px of it read in the sun's own map: a roof, a tower or a tree cuts it, so it stands only where the sun truly comes through.
   Most of them where there is something to break the light, a wood or a holding, few in the open. In your sight, by day, in clear
   weather, strongest while the sun is low. The glow multiplies what is there, so the dark past the map stays dark.
   Off: Settings → Graphics "Sun rays" (PREFS rays3d), with Shadows off, and as the pace steps down (WORLD3D.pace rays).
   SUN_RAYS: cell (px a side), take (the share of cells with one), most (at once), wide [from, to] px, long (px up the sun's way),
   soft (px across it the light is read over: twigs cut no scratches in it), strong (how much light it adds at its best), open (that in open ground, a share), noon (that with the sun at its highest, a
   share), drift [share, rad a s] (it breathes this much, this slowly: no flicker), fade (s to come up or go), wx (by the weather
   there, a share; none named: none), glow: strong, from, to (where along the way to the sun it begins and is whole, half views) */
const SUN_RAYS={on:true,cell:30,take:.7,most:80,wide:[2,6.5],long:130,soft:6,strong:.6,open:.45,noon:.3,drift:[.35,.32],fade:1.4,wx:{clear:1,fog:.35,heat:.8},glow:{strong:.3,from:-.5,to:1.5}};
class SunRays3D{
  constructor(V){this.V=V;this.up=new Map();this.n=0;this.last=0}
  // (their shapes and materials, made when first shown)
  make(){const T=THREE,N=SUN_RAYS.most,g=new T.BufferGeometry(),ix=[],a=(n,k)=>{const b=new T.BufferAttribute(new Float32Array(N*4*k),k);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b},U=this.V.veilU;
    this.foot=a('position',3);this.at=a('at',2);this.look=a('look',2);
    for(let i=0;i<N;i++){const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3);[[-1,0],[1,0],[1,1],[-1,1]].forEach((c,j)=>this.at.setXY(k+j,c[0],c[1]))}
    g.setIndex(ix);this.U={way:{value:new T.Vector3(0,1,0)},side:{value:new T.Vector3(1,0,0)},far:{value:SUN_RAYS.long},col:{value:new T.Color()},sunM:U.sunM,sunMap:U.sunMap,sunN:U.sunN};
    // (each px of it: soft across, gone near the ground (no hard line where it goes in) and at its top, lit where the sun gets to)
    const beam=new T.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:'attribute vec2 at,look;uniform vec3 way,side;uniform float far;uniform mat4 sunM;varying vec2 q;varying float k,h;varying vec3 vSun,vS;void main(){vec3 p=position+way*at.y*far+side*at.x*look.x*(1.+.5*at.y);q=at;k=look.y;h=p.y-position.y;vSun=(sunM*vec4(p,1.)).xyz;vS=(sunM*vec4(side*'+SUN_RAYS.soft.toFixed(1)+',0.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:SHADE_GLSL+'uniform vec3 col;varying vec2 q;varying float k,h;varying vec3 vSun,vS;void main(){float a=1.-q.x*q.x;a*=a*smoothstep(0.,12.,h)*(1.-q.y);if(a<.004)discard;gl_FragColor=vec4(col*(a*k*.25*(sunLit(vSun-vS)+sunLit(vSun-vS*.33)+sunLit(vSun+vS*.33)+sunLit(vSun+vS))),1.);}'});
    const m=this.mesh=new T.Mesh(g,beam);m.frustumCulled=false;m.renderOrder=60;
    const G=SUN_RAYS.glow,f=v=>v.toFixed(3),sq=new T.PlaneGeometry(2,2);this.G={to:{value:new T.Vector2()},tint:{value:new T.Color()}};
    const w=this.glow=new T.Mesh(sq,new T.ShaderMaterial({uniforms:this.G,transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,
      vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}',fragmentShader:'uniform vec2 to;uniform vec3 tint;varying vec2 p;void main(){gl_FragColor=vec4(tint*smoothstep('+f(G.from)+','+f(G.to)+',dot(p,to)),1.);}'}));
    w.frustumCulled=false;w.renderOrder=61;this.V.scene.add(m,w)}
  // (how strong they are now, 0..1: k the sun as skyAt has it, mix the weather over the view (Weather.sample))
  static power(k,mix){if(!k||!k.day)return 0;const L=WORLD3D.light,R=SUN_RAYS,lo=Math.sin(L.el[0]),hi=Math.sin(L.el[1]),h=clamp((k.up-lo)/(hi-lo),0,1);let w=0;WEATHER_KINDS.forEach((id,i)=>{w+=(mix?mix[i]:id==='clear'?1:0)*(R.wx[id]||0)});
    return clamp(w,0,1)*Math.min(1,k.I/L.hour.sun)*(1-(1-R.noon)*h*h)}
  // (cell (cx, cz)'s shaft: where it stands, how wide, its place in its breath; null: none there)
  static cell(cx,cz){const R=SUN_RAYS,h=n=>{const v=Math.sin(cx*127.1+cz*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};if(h(0)>=R.take)return null;return{x:(cx+.15+.7*h(1))*R.cell,z:(cz+.15+.7*h(2))*R.cell,w:R.wide[0]+(R.wide[1]-R.wide[0])*h(3),p:h(4)*Math.PI*2}}
  // (whether something there breaks the light, a wood or a holding's houses toward the sun)
  static broken(x,z,W){const s=TILE*1.5,l=Math.hypot(W[0],W[2])||1,t=Spatial.nearestHolding(x,z);return hiddenAt(x,z)||hiddenAt(x+W[0]/l*s,z+W[2]/l*s)||!!t&&Math.hypot(t.x-x,t.y-z)<TILE*6}
  hide(){if(this.mesh)this.mesh.visible=this.glow.visible=false;this.n=0}
  // (the frame's: b the ground in view, k and mix as power's)
  sync(b,k,mix,now=performance.now()/1000){const R=SUN_RAYS,V=this.V,dt=clamp(now-this.last,0,.25);this.last=now;
    const pw=R.on&&World3D.shadows()&&prefGet('rays3d')&&World3D.pace.get('rays')?SunRays3D.power(k,mix):0;if(pw<.02){this.up.clear();return this.hide()}
    if(!this.mesh)this.make();const e=V.cam.matrixWorld.elements,W=k.way,l=Math.hypot(...W),U=this.U,C=V.sun.color,s=this.side||(this.side=new THREE.Vector3());
    U.way.value.set(W[0]/l,W[1]/l,W[2]/l);s.crossVectors(U.way.value,U.side.value.set(-e[8],-e[9],-e[10])).normalize();U.side.value.copy(s);U.col.value.copy(C);
    // (the glow: from the side of the view the sun stands on, as the ground lies in it)
    const hx=W[0]*e[0]+W[2]*e[2],hy=-(W[0]*e[8]+W[2]*e[10]),hl=Math.hypot(hx,hy)||1;this.G.to.value.set(hx/hl,hy/hl);this.G.tint.value.copy(C).multiplyScalar(R.glow.strong*pw);this.glow.visible=true;
    // (those of the cells in view, each coming up or going as you see the ground at its foot and the ground its top is drawn over: none over the fog)
    const c=R.cell,seen=new Map();let n=0;const cz1=Math.floor((b.y+b.h)/c)+1,cx1=Math.floor((b.x+b.w)/c),step=dt/R.fade,hi=R.long*.8/l,up=W[1]*hi/Math.max(.2,e[9]),fx=W[0]*hi-e[8]*up,fz=W[2]*hi-e[10]*up;
    for(let cz=Math.floor(b.y/c);cz<=cz1&&n<R.most;cz++)for(let cx=Math.floor(b.x/c);cx<=cx1&&n<R.most;cx++){const q=SunRays3D.cell(cx,cz);if(!q)continue;const id=cx+','+cz,o=this.up.get(id)||{v:0,y:liftAt(q.x,q.z),g:SunRays3D.broken(q.x,q.z,W)?1:R.open};
      o.v=clamp(o.v+(inSight(q.x,q.z)&&inSight(q.x+fx,q.z+fz)?step:-step),0,1);seen.set(id,o);if(!o.v)continue;
      const a=R.strong*pw*o.v*o.g*(1-R.drift[0]*(.5+.5*Math.sin(now*R.drift[1]+q.p)));for(let j=0;j<4;j++){this.foot.setXYZ(n*4+j,q.x,o.y,q.z);this.look.setXY(n*4+j,q.w,a)}n++}
    this.up=seen;this.n=n;this.mesh.visible=n>0;this.mesh.geometry.setDrawRange(0,n*6);this.foot.needsUpdate=this.look.needsUpdate=true}
}
