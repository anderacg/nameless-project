'use strict';
/* ---------- the 2D view's buildings and trees as pictures taken of their 3D models (doc/SPRITE_CAPTURE_DESIGN.md, waves 2 and 5; the
   owner, 2026-12-24: "Ok go for the buildings and trees"). What stands still: one picture each, no frames, on the figures' own
   sheet and in the same spare time (spritebake.js BakeView, SpriteBake.step: after the figures waiting), under the same switch
   (SPRITE_BAKE.on, ?bake=1). A building is the 3D view's mesh of its model (buildings3d.js modelMesh, build3d.js), seen as its painted
   picture sees it (the ground at half its depth, a height a px), in that picture's own frame: its yard, door, flag, chimney,
   windows by night, shade, footing and the pointer's hold on it are the painted one's, px for px. A tree is the 3D forest's own
   (trees3d.js TreeModel3D), as tall as the painted one of its kind and size. Until a picture is made the painted one stands. Looks
   only ---------- */
/* STILL_BAKE. house, tree: which are taken. mb: the pictures' size kept at most (the longest undrawn go first); wait: frames one
   asked for and not since is still made.
   light: the sun [east, up, south] (from the west, as the painted ones are lit), dark, bright: the share of a colour turned from
     it and to it, tones: in steps between (0: smooth), top: how much darker what faces
     up is (a roof under its walls' white, as painted); rich: the colours' strength.
   crease: an edge lying behind another by more px than that is shaded to that share (a wall under its eaves); deep: the steps of
     nearness a px; glass: the sky in a pane by day [r, g, b, its share]; snow: a face turned up more than lie[0] whitens (all of
     it from lie[1]); shade: its colour turned from the sun.
   trees: their own light; tall: as tall as the painted one, wide: as wide as the model is for that (slim: these kinds); turns: how each of a kind's six stands turned (rad apart); tint: how much darker
     and lighter they go; shade: the ground's shade under it [its half width by the crown's, half height px, strength];
     low: its foot's shade, under its crown [the share left, from and to what share of its height]; hue: its colours' [r, g, b];
     pad: how much further than the painted one's its crown may reach, game px; field: how tall one stands on a battle's field, px;
     as: a kind painted there as another (its pine is a cone) */
const STILL_BAKE={house:true,tree:true,mb:24,wait:240,
  light:{sun:[-.8,.45,.45],dark:.5,bright:1.14,tones:0,top:.13},rich:1.04,crease:[2.5,.8],deep:.6,glass:[.56,.7,.86,.3],
  snow:{lie:[.3,.62],col:[.95,.96,.98],shade:[.6,.68,.84]},
  trees:{sun:[-.6,.9,.35],dark:.42,bright:1.15,low:[.55,.12,.62],hue:[.93,1,1],tall:1,wide:1.12,slim:{fir:.76,spruce:.76,pine:1,poplar:1,palm:1},turns:1.05,tint:.1,shade:[.6,2.2,.38],col:[18,24,14],pad:14,field:28,as:{pine:'fir'}}};

const BAKE_TAN=.5;// (how the painted ones lay the ground: engine/model.js PX.MODEL_CAMERA depth)

/* one picture asked for: key; w, h: its box on the sheet (px), ax, up: its foot in it, from the left and from the bottom; model(): what
   stands there, made a step at a time (a generator, begun: gen), {mesh, plant: a tree's, snow: how much lies on it, tint, maps: a building's own sheets, thrown away with it}, or
   null; end(pic): the last touch to the picture */
class StillJob{
  constructor(key,o){this.key=key;this.at=0;this.M=this.gen=null;Object.assign(this,o)}
  // (its box of the sheet's px (D, W wide, the bottom row first) as a canvas, an edge behind another shaded; a tree's cut to what
  //  shows of it, its foot at ax, ay)
  cut(D,W,{x,y,w,h}){
    let x0=0,x1=w-1,y0=0,y1=h-1;
    if(this.trim){x0=w;x1=-1;y0=h;y1=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(D[((y+j)*W+x+i)*4+3]){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
      if(x1<0)return null;const S=STILL_BAKE.trees.shade,a=Math.ceil((x1-x0)/2*S[0]+S[1])+1;x0=Math.max(0,Math.min(x0,this.ax-a));x1=Math.min(w-1,Math.max(x1,this.ax+a));y0=Math.max(0,Math.min(y0,this.up-3))}
    const pw=x1-x0+1,ph=y1-y0+1,C=STILL_BAKE.crease,near=C[0]*STILL_BAKE.deep,row=W*4,c=mkc(pw,ph,g=>{
      const im=g.createImageData(pw,ph),P=im.data;let any=false;
      for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const o=((y+y1-j)*W+x+x0+i)*4,q=D[o+3];if(!q)continue;any=true;
        const a=q+near,u=i>0&&D[o-1]>a||i<pw-1&&D[o+7]>a||j<ph-1&&D[o-row+3]>a||j>0&&D[o+row+3]>a?C[1]:1,d=(j*pw+i)*4;P[d]=D[o]*u;P[d+1]=D[o+1]*u;P[d+2]=D[o+2]*u;P[d+3]=255}
      if(this.trim)this.shade(P,pw,ph,this.ax-x0,y1-this.up,(x1-x0)/2);
      if(any)g.putImageData(im,0,0)});
    c.ax=this.ax-x0;c.ay=y1-this.up;return c
  }
  // (the ground's shade under a tree, where nothing of it shows)
  shade(P,w,h,cx,cy,r){
    const [k,ry,a]=STILL_BAKE.trees.shade,C=STILL_BAKE.trees.col,rx=r*k+2;cx+=2;
    for(let y=Math.max(0,Math.floor(cy-ry));y<=Math.min(h-1,cy+ry);y++)for(let x=Math.max(0,Math.floor(cx-rx));x<=Math.min(w-1,cx+rx);x++){
      const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2,o=(y*w+x)*4;if(d>1||P[o+3])continue;P[o]=C[0];P[o+1]=C[1];P[o+2]=C[2];P[o+3]=a*(1-d*.6)*255}
  }
  // (handed over: null, nothing of it showed, and the painted one stays)
  done(pic){this.free();if(pic!==undefined)Stills.keep(this.key,pic&&this.end?this.end(pic):pic)}
  free(){const M=this.M;this.M=this.gen=null;if(!M?.maps)return;M.mesh.geometry.dispose();for(const t of M.maps)t?.dispose()}
}

const Stills={
  pics:new Map(),want:new Map(),out:new Map(),kit:null,bytes:0,stat:{made:0,ms:0,worst:0},
  // (key's picture; null: none yet, its job (o(): what it is) waiting its turn, or it can have none)
  ask(key,o){
    const f=SpriteBake.frame,e=this.pics.get(key);if(e){e.at=f;return e.pic}
    let j=this.want.get(key);if(!j&&this.want.size<256&&!this.out.has(key))this.want.set(key,j=new StillJob(key,o()));if(j)j.at=f;return null
  },
  // ---- who asks
  /* lot l's building of holding t, its painted picture s (structures.js lotSprite; one of before, out of your sight: the picture
     taken of it then, if it is still kept), n game px wide on the map */
  house(t,l,s,n){
    if(!STILL_BAKE.house||!SpriteBake.live())return null;if(s!==l._s){const e=this.pics.get(s);if(e)e.at=SpriteBake.frame;return e?.pic||null}
    const w=Math.round(n*sceneRes());return this.ask(s,()=>({w,h:w,ax:w/2,up:0,model:()=>this.buildingSteps(t,l,w),end:c=>l.st==='ruined'?charred(c,l.seed):c}))
  },
  // (a tree {sp, v, snow} whose painted picture's foot is ay px down it)
  tree(T,ay){
    if(!STILL_BAKE.tree||!SpriteBake.live())return null;const h=ay-2;return this.ask(T.sp+T.v+(T.snow?'*':':')+h,()=>this.plant(T,h))
  },
  // (one on a battle's own field, its foot at field px (x, y), as sharp as its men are, in half steps: a zoom's next one drawn once
  //  it is made, the last till then; false, none to draw)
  field(T,x,y){
    if(!T||!STILL_BAKE.tree||!SpriteBake.live())return false;const K=STILL_BAKE.trees;if(K.as[T.sp])T=T.as||(T.as={...T,sp:K.as[T.sp]});
    const q=Math.max(1,Math.ceil(SpriteBake.scale()*2-.05)/2),n=this.tree(T,Math.round(K.field*q)+2);if(n&&T.last?.k!==n)T.last={k:n,e:q};if(!T.last)return false;
    const {k,e}=T.last;ctx.drawImage(k,x-k.ax/e,y-k.ay/e,k.width/e,k.height/e);return true
  },
  // (picture k without what nearer ground hides of it: up[i], how far up its foot from column i - R of it, worldterrain.js cutUp)
  hide(k,up){
    const c=mkc(k.width,k.height,g=>{g.drawImage(k,0,0);const R=up.length>>1;for(let x=0;x<k.width;x++){const u=up[Math.max(0,Math.min(up.length-1,x-k.ax+R))];if(u>0)g.clearRect(x,k.ay-u+1,1,k.height)}});
    c.ax=k.ax;c.ay=k.ay;return c
  },
  // ---- their models
  // (a building's in steps: a city's hall is a hundred ms on a slow machine)
  *buildingSteps(t,l,w){
    const m=yield* lotModelSteps(t,l,2),M=yield* modelMeshSteps({tex:c=>View3D.prototype.tex(c),veiled:q=>q,dress:true},m,-w/2,-w,w);if(!M)return null;
    const Q=M.material,maps=[Q.map,Q.emissiveMap];Q.dispose();return{mesh:M,maps,snow:m.snow?1:0,tint:1}
  },
  plant(T,h){
    const K=STILL_BAKE.trees,g=this.wood(T),b=g.boundingBox,H=h*K.tall/b.max.y,W=H*(K.slim[T.sp]||K.wide),r=W*Math.hypot(Math.max(-b.min.x,b.max.x),Math.max(-b.min.z,b.max.z)),w=2*Math.ceil(r)+6,up=Math.ceil(Math.max(r*BAKE_TAN,STILL_BAKE.trees.shade[1]))+2;
    return{w,h:Math.ceil(h*K.tall+r*BAKE_TAN)+up+2,ax:w/2,up,trim:true,model:function*(){const M=new THREE.Mesh(g);M.scale.set(W,H,W);M.rotation.y=T.v*K.turns;
      return{mesh:M,plant:true,top:b.max.y,snow:0,tint:1+(T.v*2%5/2-1)*K.tint}}}
  },
  // (a kind's shape, as the 3D forest picks it: trees3d.js Trees3D add)
  wood({sp,v,snow}){
    const kind=sp==='bbirch'?'winterbirch':sp,gold=kind==='maple'&&v%2===1||kind==='birch'&&v===4,key=kind+(gold?'+':'')+(snow?'*':''),W=this.woods;let g=W.get(key);
    if(!g){g=new TreeModel3D(kind,snow,gold).geometry();g.computeBoundingBox();W.set(key,g)}return g
  },
  woods:new Map(),
  // ---- the bake's time (SpriteBake.step)
  // (the scene they stand in, a px of it a px of the sheet: heights and the ground as the painted ones show them)
  scene(V){
    if(this.kit?.V===V)return this.kit;const T=THREE,a=Math.atan(BAKE_TAN),W=V.W/2,H=V.H/2,h=H*Math.cos(a),cam=new T.OrthographicCamera(-W,W,h,-h,1,4000);
    cam.position.set(0,H+Math.sin(a)*2000,Math.cos(a)*2000);cam.lookAt(0,H,0);cam.updateMatrixWorld(true);return this.kit={V,cam,scene:new T.Scene(),mats:new Map(),leaves:View3D.prototype.tex(TreeArt3D.sheet())}
  },
  // (the material of the i-th on the sheet: a tree's (plant) or a building's)
  mat(i,plant){
    const M=this.kit.mats,k=i*2+(plant?1:0);let m=M.get(k);if(m)return m;const T=THREE,Q=STILL_BAKE,L=plant?Q.trees:Q.light,s=Math.hypot(...L.sun);
    m=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:plant,defines:plant?{PLANT:''}:{},vertexShader:STILL_GLSL.vert(),fragmentShader:STILL_GLSL.frag(),uniforms:{map:{value:null},wm:{value:null},hasWm:{value:0},snow:{value:0},tint:{value:1},tall:{value:1},
      glass:{value:new T.Vector4(...Q.glass)},lie:{value:new T.Vector2(...Q.snow.lie)},white:{value:new T.Vector3(...Q.snow.col)},cold:{value:new T.Vector3(...Q.snow.shade)},sun:{value:new T.Vector3(L.sun[0]/s,L.sun[1]/s,L.sun[2]/s)},lit:{value:new T.Vector4(L.dark,L.bright,Q.light.tones,plant?0:L.top)},rich:{value:Q.rich}}});
    M.set(k,m);return m
  },
  // (those waiting given their models, the dear part, till the clock says until: a step at least)
  work(V,until){
    const S=this.stat;this.scene(V);
    for(const j of this.want.values()){if(j.M)continue;const t=performance.now(),big=j.w>V.W||j.h>V.H;let q={done:big};
      try{j.gen=j.gen||j.model();while(!q.done){q=j.gen.next();if(performance.now()>=until)break}}catch(e){q={done:true};console.warn('Sprite capture: a model',e)}
      if(q.done&&!(j.M=q.value||null)){this.want.delete(j.key);j.done(null)}
      const d=performance.now()-t;S.ms+=d;if(d>S.worst)S.worst=d;if(performance.now()>=until)return}
  },
  // (those that have theirs stood side by side on the sheet, in rows, and drawn)
  shoot(V){
    const cells=[];let x=0,y=0,row=0,top=0;
    for(const j of this.want.values()){
      if(SpriteBake.frame-j.at>STILL_BAKE.wait){j.free();this.want.delete(j.key);continue}if(!j.M)continue;
      if(x+j.w>V.W){x=0;y+=row;row=0}if(y+j.h>V.H)break;cells.push({j,x,y,w:j.w,h:j.h});x+=j.w;row=Math.max(row,j.h);top=Math.max(top,y+j.h)
    }
    if(!cells.length)return;const K=this.scene(V);
    cells.forEach(({j,x,y},i)=>{const {mesh:q,maps,plant,snow,tint,top:tall}=j.M,m=q.material=this.mat(i,!!plant),U=m.uniforms;this.want.delete(j.key);this.out.set(j.key,j);
      U.map.value=plant?K.leaves:maps[0];U.wm.value=maps?.[1]||null;U.hasWm.value=maps?.[1]?1:0;U.snow.value=snow;U.tint.value=tint;U.tall.value=tall||1;q.position.x+=x+j.ax-V.W/2;q.position.y+=y+j.up;q.frustumCulled=false;K.scene.add(q)});
    V.expose(K.scene,K.cam,top,cells,null,()=>{for(const {j} of cells){K.scene.remove(j.M.mesh);j.free()}})
  },
  keep(key,pic){
    const f=SpriteBake.frame,n=pic?pic.width*pic.height*4:0,most=STILL_BAKE.mb*1048576;this.out.delete(key);this.pics.set(key,{pic,at:f,n});this.bytes+=n;this.stat.made++;if(this.bytes<=most)return;
    for(const [k,e] of [...this.pics].filter(q=>q[1].at<f).sort((a,b)=>a[1].at-b[1].at)){this.pics.delete(k);this.bytes-=e.n;if(this.bytes<most*.85)break}
  },
  drop(){for(const j of this.want.values())j.free();for(const g of this.woods.values())g.dispose();this.woods.clear();this.want.clear();this.out.clear();this.pics.clear();this.bytes=0;this.kit=null}
};
onWorld(()=>{for(const j of Stills.want.values())j.free();Stills.want.clear();Stills.pics.clear();Stills.bytes=0});

/* the shader: a face's own colours (its sheet's; a tree's by its corners' too) in the table's light, in the screen's colours; how near
   it is in the alpha (cut) */
const STILL_GLSL={
  vert:()=>{const [k,a,b]=STILL_BAKE.trees.low,f=v=>v.toFixed(3);return 'uniform float tall;\n#ifdef PLANT\nattribute vec2 leafy;\n#endif\nvarying vec2 vU;varying vec3 vN,vK,vW;varying float vD;void main(){vU=uv;vN=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;vK=vec3(1.);\n#ifdef PLANT\nvK=color*mix('+f(k**2.2)+',1.,smoothstep('+f(a)+','+f(b)+',position.y/tall))*vec3('+STILL_BAKE.trees.hue.map(v=>f(v**2.2))+');\n#endif\n'+
    'vW=(modelMatrix*vec4(position,1.)).xyz;vec4 p=modelViewMatrix*vec4(position,1.);vD=p.z-modelViewMatrix[3].z;gl_Position=projectionMatrix*p;\n#ifdef PLANT\nif(leafy.y>.99)gl_Position=vec4(2.,2.,2.,1.);\n#endif\n}'},
  frag:()=>'uniform sampler2D map,wm;uniform float hasWm,snow,tint,rich;uniform vec4 glass;uniform vec2 lie;uniform vec3 white,cold,sun;uniform vec4 lit;varying vec2 vU;varying vec3 vN,vK,vW;varying float vD;\n'+
    'float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+
    'void main(){vec4 t=texture2D(map,vU);if(t.a<.5)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=pow(t.rgb*vK,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,rich)*tint;\n'+
    'float pane=hasWm>.5?step(.5,texture2D(wm,vU).r):0.;c=mix(c,glass.rgb,pane*glass.a);\n'+
    'float l=dot(n,sun)*.5+.5;if(lit.z>0.)l=min(1.,floor(l*lit.z)/(lit.z-1.));c*=mix(lit.x,lit.y,l)*(1.-lit.w*max(n.y,0.));\n'+
    'float s=snow*smoothstep(lie.x,lie.y,n.y),g=min(1.,dot(c,vec3(.3,.59,.11))*2.4);c=mix(c,mix(cold,white,smoothstep(.45,.98,l)*mix(.62,1.,g)),step(rnd(floor(vW.xz))*.9+.1,s)*(1.-pane));gl_FragColor=vec4(clamp(c,0.,1.),clamp((vD*'+STILL_BAKE.deep.toFixed(2)+'+128.)/255.,.01,1.));}'
};
