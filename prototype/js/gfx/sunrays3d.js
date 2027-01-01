'use strict';
/* The sun's rays in the 3D view (the owner, 2026-12-31: "Can we have a 3d sun lightsource? And also add lightbeam or sun rays?"). The
   sun is the scene's one real light already (view3d.js skyAt, sunAt); no camera of this view ever looks up at it, so it is shown
   by what it does: its light in shafts over the ground, and a warm glow over the side of the view it stands on.
   It is read, not painted on (the owner, 2027-01-01: "The light beam seems untealistic and shadows look not align with it": it was
   thin strips at chance spots, leaning up the sun's way, across the shadows on the ground). One sheet over the view: each px of it
   looks up from the ground through the lowest high px of the air and asks the sun's own map, steps times, whether the sun gets
   there. So a roof, a tower or a tree cuts a dark shaft out of the light that ends in its own shadow. The light comes in broad uneven bands
   (beamBands), each a wall of light stood along the sun's way: from above its edges run as the shadows do, at every hour and however
   the camera is turned. It multiplies what is there (as the glow does): what it falls on is lit, nobody is hidden in a mist, and
   the dark past the map stays dark.
   In your sight, by day, in clear weather, strongest while the sun is low. Off: Settings → Graphics "Sun rays" (PREFS rays3d), with Shadows off, and as the pace steps down (WORLD3D.pace rays).
   SUN_RAYS: high (px over the ground the shafts are read), steps (looks up through it), bands [px across before they come again, px
   along], strong (how much light it adds at its best), even (that between the bands, a share), noon (that with the sun at its highest, a
   share), fade (s to come up or go), wx (by the weather there, a share; none named: none), glow: strong, from, to (where along the
   way to the sun it begins and is whole, half views) */
const SUN_RAYS={on:true,high:22,steps:4,bands:[460,1300],strong:1.7,even:.04,noon:.3,fade:1.4,wx:{clear:1,fog:.35,heat:.8},glow:{strong:.3,from:-.5,to:1.5}};
/* (the bands: w by h px, 0..255, across and along, coming again each way without a seam: soft ridges, some broad and some
   narrow, each strong over a part of its length only. By a fixed hash: the same ones always. Pure) */
function beamBands(w=256,h=32){const d=new Uint8Array(w*h*4),H=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)},B=[];
  for(let i=0;i<18;i++)B.push({x:(i+.1+.8*H(i))/18*w,r:w*(.006+.018*H(i+40)**2),k:.45+.55*H(i+80),p:H(i+120),l:1+Math.floor(H(i+160)*2)});
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(const b of B){const q=Math.abs(x-b.x),e=Math.min(q,w-q)/b.r,a=Math.max(0,.5+.75*Math.cos((y/h*b.l+b.p)*Math.PI*2));v+=b.k*Math.min(1,a)*Math.exp(-e*e)}
    const i=(y*w+x)*4;v=Math.min(1,v);d[i]=d[i+1]=d[i+2]=Math.round(255*v*v*(3-2*v));d[i+3]=255}
  return d}
class SunRays3D{
  constructor(V){this.V=V;this.v=0;this.last=0;this.at=null}
  // (their sheet, the glow on it, made when first shown)
  make(){const T=THREE,R=SUN_RAYS,U=this.V.veilU,f=v=>v.toFixed(3),sq=new T.PlaneGeometry(2,2),tex=new T.DataTexture(beamBands(),256,32);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
    this.U={inv:{value:new T.Matrix4()},ray:{value:new T.Vector3(0,1,0)},slope:{value:new T.Vector2()},dir:{value:new T.Vector2(0,1)},off:{value:new T.Vector2()},y0:{value:0},col:{value:new T.Color()},bands:{value:tex},to:{value:new T.Vector2()},tint:{value:new T.Color()},
      veilA:U.veilA,veilG:U.veilG,veilR:U.veilR,sunM:U.sunM,sunMap:U.sunMap,sunN:U.sunN,sunOld:U.sunOld,sunB:U.sunB,sunWas:U.sunWas};
    // (vG: the ground under the px at y0; ray: the way to the camera, a px up at a time; slope: the sun's way, a px up; what
    //  is h px up is lit by the light that lands at its foot: the bands' place there, across the sun's way and along it, read once, a
    //  third of the way up. It multiplies what is there: light on it, no mist before it)
    const beam=new T.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,
      vertexShader:'uniform mat4 inv,sunM;uniform vec3 ray;uniform vec4 veilR;uniform float y0;varying vec3 vSun,vUp;varying vec2 vG,vVeil,q;void main(){q=position.xy;vec3 p=(inv*vec4(position.xy,-1.,1.)).xyz;p+=ray*(y0-p.y);vG=p.xz;vVeil=(vec2(p.x,p.z-y0)-veilR.xy)/veilR.zw;vSun=(sunM*vec4(p,1.)).xyz;vUp=(sunM*vec4(ray,0.)).xyz;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D bands,veilA,veilG;uniform vec3 ray,col,tint;uniform vec2 slope,dir,off,to;varying vec3 vSun,vUp;varying vec2 vG,vVeil,q;'+SHADE_GLSL+'void main(){vec3 va_,vg_;float see_,s=0.;'+SEEN_GLSL+'if(see_>0.){vec2 g=vG+(ray.xz-slope)*'+f(R.high*.35)+'-off;float b='+f(R.even)+'+'+f(1-R.even)+'*texture2D(bands,vec2(g.x*dir.y-g.y*dir.x,dot(g,dir))/vec2('+R.bands.map(f).join()+')).r;'+
        'if(b>.01){for(int i=0;i<'+R.steps+';i++){float t=(float(i)+.5)/'+f(R.steps)+';s+=(1.-t)*sunLit(vSun+vUp*(t*'+f(R.high)+'));}s*=b*see_*'+f(2/R.steps)+';}}gl_FragColor=vec4(col*s+tint*smoothstep('+f(R.glow.from)+','+f(R.glow.to)+',dot(q,to)),1.);}'});
    const m=this.mesh=new T.Mesh(sq,beam);m.frustumCulled=false;m.renderOrder=60;
    this.V.scene.add(m)}
  // (how strong they are now, 0..1: k the sun as skyAt has it, mix the weather over the view (Weather.sample))
  static power(k,mix){if(!k||!k.day)return 0;const L=WORLD3D.light,R=SUN_RAYS,lo=Math.sin(L.el[0]),hi=Math.sin(L.el[1]),h=clamp((k.up-lo)/(hi-lo),0,1);let w=0;WEATHER_KINDS.forEach((id,i)=>{w+=(mix?mix[i]:id==='clear'?1:0)*(R.wx[id]||0)});
    return clamp(w,0,1)*Math.min(1,k.I/L.hour.sun)*(1-(1-R.noon)*h*h)}
  /* (where the bands are laid from, so that none sweeps over the ground: at {x, z: the point they turn about; a, b: how far off theirs
     it is, across and along}, moved to the view's middle (x, z) each frame with every band left where it lay; dx, dz: the
     sun's way over the ground, a unit. As the sun turns they turn about what you look at, as the shadows do. Pure) */
  static held(at,x,z,dx,dz){if(!at)return{x,z,a:0,b:0};const ex=x-at.x,ez=z-at.z;return{x,z,a:at.a+ex*dz-ez*dx,b:at.b+ex*dx+ez*dz}}
  hide(){if(this.mesh)this.mesh.visible=false}
  // (the frame's: b the ground in view, k and mix as power's)
  sync(b,k,mix,now=performance.now()/1000){const R=SUN_RAYS,V=this.V,dt=clamp(now-this.last,0,.25);this.last=now;
    const pw=R.on&&World3D.shadows()&&prefGet('rays3d')&&World3D.pace.get('rays')?SunRays3D.power(k,mix):0;if(pw<.02){this.v=0;return this.hide()}
    if(!this.mesh)this.make();const e=V.cam.matrixWorld.elements,U=this.U,C=V.sun.color,o=V.o||{fx:b.x+b.w/2,fy:0,fz:b.y+b.h/2};
    // (the sun's way by the clock: its map is laid by it, a step of shade.turn behind at most, so the shafts run as the shadows do and turn without a jump)
    const W=k.way,wl=Math.hypot(W[0],W[2])||1,dx=W[0]/wl,dz=W[2]/wl,A=this.at=SunRays3D.held(this.at,o.fx,o.fz,dx,dz),q=U.inv.value.multiplyMatrices(V.cam.matrixWorld,V.cam.projectionMatrixInverse).elements;
    this.v=Math.min(1,this.v+dt/R.fade);U.ray.value.set(q[8]/q[9],1,q[10]/q[9]);U.slope.value.set(W[0]/W[1],W[2]/W[1]);U.dir.value.set(dx,dz);U.y0.value=o.fy;
    // (off: a point with none of theirs: at, less a across and b along)
    U.off.value.set(A.x-A.a*dz-A.b*dx,A.z+A.a*dx-A.b*dz);U.col.value.copy(C).multiplyScalar(R.strong*pw*this.v);
    // (the glow: from the side of the view the sun stands on, as the ground lies in it)
    const hx=W[0]*e[0]+W[2]*e[2],hy=-(W[0]*e[8]+W[2]*e[10]),hl=Math.hypot(hx,hy)||1;U.to.value.set(hx/hl,hy/hl);U.tint.value.copy(C).multiplyScalar(R.glow.strong*pw*this.v);this.mesh.visible=true}
}
