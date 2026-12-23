'use strict';
/* The water in the 3D view, moving (the owner, 2026-12-22, of a water shader: "moving waves, sun glints and foam at the shore",
   "Ok go for it"): the sea, the lakes, the rivers and the moats, worked out on the graphics chip by the land's own material
   (view3d.js relief), over the water as painted: its colour, its bed and its depth stay the picture's. Waves in a few directions, a
   fine px at a time as the art is; their crests lit and their troughs dark, nearly none by the bank; a line of foam that laps in and
   out along the bank, a fainter one behind it; the sky in it, more the lower you look; the sun, the moon or a lamp glinting on it.
   Moving only in your sight (see_); ice is land to it. While it is on, the glints and the shore's foam painted on the flat sheet
   each few frames are not (Flat3D lay): nothing sent to the graphics chip for them.
   Each water by what it is and where it lies (the owner, 2026-12-22: "apply water shaders to rivers and streams based on biomes
   and their characteristics. Shader color can be different"):
   - running water (a river, a brook) has no swell: ripples that run down it, the way it flows, as fast as it is (a brook quick and
     fine, a wide river slow and broad, a delta's channel slower, a brook quicker the more it falls), white on its rapids and where
     a brook tumbles; its bank's foam a still thin line, not lapping; a brook sparkles more;
   - still water's swell by its size: the sea's whole, a lake's less, a pool's or a moat's least;
   - its biome's look (WORLD3D.water.look): the colour of its crests and foam, of the sky in it and how much, a tint over it, how
     high its swell and ripples, how it glints, how much foam, and what floats on it (the frost's ice, the swamp's scum: bits that
     ride the current, thicker by the bank). One biome's look eases into the next over a tile or two.
   All of it read from one small picture of the world's tiles (field, lay: two texels a tile), smoothed between tiles.
   In rain (the owner, 2026-12-23: "Check the water at night and in rain"): the drops' marks on it, more the harder it rains where
   the view looks; and under any sky that hides the sun (rain, snow, a blizzard, a sandstorm, fog, cloud) less of its glint.
   WORLD3D.water its numbers; off on the pace's last step (pace water). Reduced motion: still. */
const Water3D={
  // (its clock (s, wrapped so that a phone's sums stay fine), how much of it is drawn: 1, or 0; the tiles' water (lay) and the
  //  world's size over it: px across and down, and half a tile's share of each; how hard it rains on it, and how much of the sun the sky hides from it, 0 to 1)
  u:{waterT:{value:0},waterOn:{value:0},waterMap:{value:null},waterR:{value:null},waterRain:{value:0},waterDull:{value:0}},m:null,mix_:null,
  on(){return WORLD3D.water.on&&World3D.pace.get('water')!==false},
  // (the sky where the view looks by a table K of its kinds: the weather's kinds there (Weather sample: fronts blended, each as it has built), 0 to 1)
  sky(K){if(!WEATHER.on)return 0;const m=Weather.sample(G.cam.x+VW/2,G.cam.y+VH/2,this.mix_||(this.mix_=new Float64Array(WEATHER_KINDS.length)));
    let r=0;for(const k in K)r+=m[WEATHER_KINDS.indexOf(k)]*K[k];return Math.min(1,r)},
  // (how hard it rains there; how much of the sun and the moon that sky hides)
  rain(){return this.sky(WORLD3D.water.rain.kinds)},
  dull(){return this.sky(WORLD3D.water.rain.dull)},
  tick(now){const W=WORLD3D.water;this.lay();this.u.waterOn.value=this.on()?1:0;this.u.waterRain.value=this.rain();this.u.waterDull.value=this.dull();this.u.waterT.value=reducedMotion()?0:now/1000*W.speed%W.wrap},
  /* (the tiles' water, for the graphics chip: a tile's bytes [the way it runs x, y (128: none; 127 from it: run.top px a second),
     how much of it runs (0: still), how white], and under them, h rows on, [the frost's share of it, the desert's, the swamp's (the
     rest the grassland's), how big a water it is]. A river's tiles along its course (two tiles each way, so it turns smoothly), the
     widest river's last; a brook's the way its tile drains; a river's other tiles and the land beside (reach tiles) as the nearest of
     those, so the water as drawn, off its tiles' middles, is whole; never the land beside still water (a lake's shore stays still).
     A biome's share from the tile and the eight round it) */
  field(m){const W=m.w,H=m.h,N=W*H,X=WORLD3D.water.run,K=m.kind,Rv=m.river,F=m.flow,E=m.elev,C=m.clim,BK=GEN_RIVER.brook,d=new Uint8Array(N*8),
      vx=new Float32Array(N),vy=new Float32Array(N),wh=new Float32Array(N),bg=new Float32Array(N).fill(X.pond),on=new Uint8Array(N),far=new Uint8Array(N),q=[];
    const still=i=>K[i]===T_WATER&&!(Rv[i]&3),step=(i,k)=>{const x=i%W+DIR8[k][0],y=(i/W|0)+DIR8[k][1];return x<0||y<0||x>=W||y>=H?-1:y*W+x},
      set=(i,x,y,s,w,b)=>{const l=Math.hypot(x,y)||1;vx[i]=x/l*s;vy[i]=y/l*s;wh[i]=w;bg[i]=b;if(!on[i]){on[i]=1;q.push(i)}};
    for(const r of (m.rivers||[]).slice().sort((a,b)=>a.width-b.width||a.id-b.id)){const p=r.path,n=p.length,rp=new Uint8Array(n);for(const [a,b] of r.rapids||[])for(let k=a;k<=b&&k<n;k++)rp[k]=1;
      for(let k=0;k<n;k++){const i=p[k],a=p[Math.max(0,k-2)],b=k+2<n?p[k+2]:r.mouth>=0?r.mouth:p[n-1],w=Math.max(1,Rv[i]&3);let x=b%W-a%W,y=(b/W|0)-(a/W|0);if(!x&&!y)[x,y]=DIR8[F[i]>>5];
        set(i,x,y,rp[k]?X.rapid:X.speed[w]*(Rv[i]&128?X.delta:1),rp[k],X.big[w])}}
    for(let i=0;i<N;i++){if(K[i]===T_WATER||K[i]===T_MOUNT||Rv[i]&3||(F[i]&31)<BK)continue;const [ax,ay]=DIR8[F[i]>>5],j=step(i,F[i]>>5),o=j>=0&&!still(j)?DIR8[F[j]>>5]:[0,0],fall=j>=0?Math.max(0,E[i]-E[j]):0;
      set(i,ax+o[0]*.5,ay+o[1]*.5,X.speed[0]*(1+Math.min(X.fall[1],fall*X.fall[0])),Math.min(1,fall*X.fall[2]),X.big[0])}
    const shore=i=>{for(let k=0;k<8;k+=2){const j=step(i,k);if(j>=0&&still(j))return true}return false};
    for(let h=0;h<q.length;h++){const i=q[h];for(let k=0;k<8;k++){const j=step(i,k);if(j<0||on[j]||still(j))continue;const rv=Rv[j]&3;if(!rv&&(far[i]>=X.reach||shore(j)))continue;
      on[j]=1;far[j]=rv?0:far[i]+1;vx[j]=vx[i];vy[j]=vy[i];wh[j]=wh[i];bg[j]=bg[i];q.push(j)}}
    for(let i=0;i<N;i++){const o=i*4,c=(N+i)*4,x=i%W,y=(i-x)/W,T=X.top;if(still(i))bg[i]=m.feat[i]&2?X.lake:1;
      d[o]=128+Math.round(Math.max(-1,Math.min(1,vx[i]/T))*127);d[o+1]=128+Math.round(Math.max(-1,Math.min(1,vy[i]/T))*127);d[o+2]=on[i]?255:0;d[o+3]=Math.round(wh[i]*255);
      let n=0,s1=0,s2=0,s3=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const u=x+a,v=y+b;if(u<0||v<0||u>=W||v>=H)continue;const ci=C[v*W+u];n++;if(ci===1)s1++;else if(ci===2)s2++;else if(ci===3)s3++}
      d[c]=Math.round(s1*255/n);d[c+1]=Math.round(s2*255/n);d[c+2]=Math.round(s3*255/n);d[c+3]=Math.round(bg[i]*255)}
    return {w:W,h:H,d}},
  // (sent to the graphics chip once a world (none in: all grassland's still water); its uniforms, for the land's material)
  lay(){const U=this.u,m=typeof WM!=='undefined'&&WM&&WM.river?WM:null;if(U.waterMap.value&&this.m===m)return U;this.m=m;
    const T=THREE,f=m?this.field(m):{w:1,h:1,d:new Uint8Array([128,128,0,0,0,0,0,255])};if(U.waterMap.value)U.waterMap.value.dispose();
    const t=U.waterMap.value=new T.DataTexture(f.d,f.w,f.h*2);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;U.waterR.value=new T.Vector4(f.w*TILE,f.h*TILE,.5/f.w,.5/f.h);return U},
  /* (for each px of a chunk's picture (Ground3D laid: shown, w across, N rows of the chunk north over its own): the lift it shows,
     and how far the water it shows lies from the bank, px (0: land, or ice; 255 at most): two bytes a px, or four (rgba)) */
  mix(shown,rec,nrec,Y,w,h,N,n){const o=new Uint8Array(shown.length*n);for(let i=0;i<shown.length;i++)o[i*n]=shown[i];
    const put=(r,j,row)=>{const D=r.dep,S=r.shd,E=r.wet,I=r.ice,H=r.cv.height,Y0=r.cy*CHUNK,e=j*w,b=row*w;if(!D||!S||!E)return;
      for(let x=0;x<w;x++){const d=D[e+x];if(d<0)continue;const k=Math.max(0,Math.min(H-1,d-Y0))*w+x;if(E[k]&&!(I&&I[k]))o[(b+x)*n+1]=Math.max(1,S[k])}};
    for(let j=0;j<h;j++)put(rec,j,j+N);
    if(nrec)for(let j=Math.max(0,nrec.cv.height-N);j<nrec.cv.height;j++)put(nrec,j,j-nrec.cv.height+N);
    return o},
  // (a number of each biome's look, by the biomes' shares at a px: wg the grassland's, cl.rgb the frost's, the desert's, the swamp's)
  by(get){const L=WORLD3D.water.look,S=['wg','cl.r','cl.g','cl.b'],g=v=>Array.isArray(v)?'vec'+v.length+'('+v.map(x=>x.toFixed(4)).join()+')':v.toFixed(4);
    return '('+CLIMS.map((c,i)=>g(get(L[c]))+'*'+S[i]).join('+')+')'},
  // (the fragment's own words: what it needs, before its main)
  pars(){const W=WORLD3D.water,X=W.run,R=W.rain,f=v=>v.toFixed(4),w=W.waves,B=g=>this.by(g);
    return 'uniform float waterT,waterOn;uniform sampler2D waterMap;uniform vec4 waterR;uniform float waterRain,waterDull;float wat_=0.;vec3 watN_=vec3(0.,1.,0.);float watG_=0.,watK_=1.;vec4 watS_=vec4(0.);\n'+
      'float wh(vec2 p){p=mod(p,512.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}'+
      'float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+vec2(1.,1.)),f.x),f.y);}'+
      // (a ripple at q: long along the way d it runs, thin across it; m its fineness along and across, o its own noise)
      'float wr(vec2 q,vec2 d,vec2 m,float o){return wn(vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))*m+o);}'+
      /* (the ripples at one step l of fineness (0 the smallest water's, 3 the biggest's; under 0 finer yet): carried to q1 and to
         q2, w1 of the first; along d0 and d1, wo of the second. A step at a time: a fineness that slid from place to place would
         crush them to specks, the ground's px being counted in thousands) */
      'float wq(vec2 q1,vec2 q2,vec2 d0,vec2 d1,float l,float w1,float wo){float sc='+f(X.scale[0])+'+l*'+f((X.scale[1]-X.scale[0])/3)+',o=l*13.7;vec2 m=vec2(sc*'+f(X.long)+',sc);'+
      'return mix(mix(wr(q2,d0,m,31.7+o),wr(q1,d0,m,7.3+o),w1),mix(wr(q2,d1,m,47.1+o),wr(q1,d1,m,19.9+o),w1),wo);}'+
      // (d: px from the bank; g: the ground's place, px. The colour c under it made the water's as it moves)
      'vec3 waterOver(vec3 c,vec2 g,float d){float t=waterT,a=waterOn*see_;if(a<=0.)return c;vec2 p=(floor(g*'+f(W.px)+')+.5)/'+f(W.px)+';'+
      // (what water it is: the tiles' (field); its biome's look)
      'vec2 wu=clamp(p/waterR.xy,waterR.zw,1.-waterR.zw);vec4 fl=texture2D(waterMap,vec2(wu.x,wu.y*.5)),cl=texture2D(waterMap,vec2(wu.x,.5+wu.y*.5));float wg=max(0.,1.-cl.r-cl.g-cl.b),run=fl.b,big=cl.a,st=1.-run;'+
      'vec2 fv=(fl.rg*255.-128.)*'+f(X.top/127)+';vec3 lt='+B(l=>l.light)+';vec4 lk='+B(l=>[l.swell,l.ripple,l.glint,l.foam])+',fk='+B(l=>[...l.fleck,l.bits])+';watS_='+B(l=>[...l.sky,l.skyA])+';watK_=lk.z;c=mix(c,c*'+B(l=>l.tint)+',a);'+
      'float n=wn(p*.07+vec2(t*.05,-t*.04)),far=smoothstep('+W.bank.map(f).join()+',d),nr=smoothstep('+X.bank.map(f).join()+',d),h=0.,rr=0.,w1=1.,as=0.,ar=0.;vec2 q1=p,q2=p;wat_=a*mix(far,nr,run);'+
      // (still water: the swell, its crests and troughs in steps, not a smooth wash; broken along their length)
      'if(st>.02){vec2 q=p+'+f(W.warp)+'*vec2(wn(p*.09+t*.12)-.5,wn(p.yx*.09-t*.1)-.5),s=vec2(0.);'+
      w.map(([L,x,y,A,sp])=>{const k=2*Math.PI/L,m=Math.hypot(x,y),kx=k*x/m,ky=k*y/m;return '{float e=dot(q,vec2('+f(kx)+','+f(ky)+'))-t*'+f(sp)+';h+='+f(A)+'*sin(e);s+=vec2('+f(kx)+','+f(ky)+')*'+f(A)+'*cos(e);}'}).join('')+
      'as=a*far*mix(.55,1.,n)*st*lk.x*mix('+f(X.calm)+',1.,big);watN_=normalize(vec3(-s.x*'+f(W.steep)+'*as,1.,-s.y*'+f(W.steep)+'*as));'+
      'float cr=step('+f(W.crest[0])+',h)*step(.5,wn(vec2(p.x*.16+t*.12,p.y*.9))),tr=step(h,-'+f(W.crest[0])+');c=mix(c,lt,cr*as*'+f(W.crest[1])+');c*=1.-tr*as*'+f(W.crest[2])+';}'+
      /* (running water: ripples carried down it, drawn twice half a turn apart and one faded into the other as each starts again, so
         they run on for ever though the way they run bends; each long along the current: laid along the two of the eight ways
         nearest it, one faded into the other (turned to the very way it runs, a bend would tear them); as fine as its water is
         small, by whole steps, one faded into the next where it changes (wq); white where it is white water) */
      'if(run>.02){float sp=length(fv),ph=t/'+f(X.cyc)+'+wn(p*.02)*2.,f1=fract(ph),f2=fract(ph+.5),wt=fl.a,lv=big*3.-wt*'+f(X.white[2])+',l0=floor(lv+.03),lf=clamp(lv-l0,0.,1.),nf=1.,an=(sp>.01?atan(fv.y,fv.x):1.5708)*1.27324,k0=floor(an),wo=fract(an);'+
      'vec2 d0=vec2(cos(k0*.785398),sin(k0*.785398)),d1=vec2(cos((k0+1.)*.785398),sin((k0+1.)*.785398));w1=1.-abs(2.*f1-1.);q1=p-fv*(f1*'+f(X.cyc)+');q2=p-fv*(f2*'+f(X.cyc)+');'+
      'rr=wq(q1,q2,d0,d1,l0,w1,wo);if(lf>.06){rr=mix(rr,wq(q1,q2,d0,d1,l0+1.,w1,wo),lf);nf=lf*lf+(1.-lf)*(1.-lf);}rr=(rr-.5)/sqrt((w1*w1+(1.-w1)*(1.-w1))*(wo*wo+(1.-wo)*(1.-wo))*nf);ar=a*nr*mix(.55,1.,n)*run*mix(lk.y,1.,fl.a);'+
      'float cr=step(mix('+f(X.crest[0])+','+f(X.white[0])+',wt),rr),tr=step(rr,-'+f(X.crest[2])+')*(1.-wt);c=mix(c,lt,cr*ar*mix('+f(X.crest[1])+','+f(X.white[1])+',wt));c*=1.-tr*ar*'+f(X.crest[3])+';}'+
      // (what floats on it: bits a px or so, in patches, thicker by the bank, carried as the ripples are)
      'if(fk.a>.002){float sh=fk.a*(.1+.9*step(.55,n))*mix('+f(W.bits.bank)+',1.,far);c=mix(c,fk.rgb,a*'+f(W.bits.a)+'*mix(step(1.-sh,wh(floor(q2/'+f(W.bits.px)+')+11.)),step(1.-sh,wh(floor(q1/'+f(W.bits.px)+')+11.)),w1));}'+
      // (the rain on it: in each square one drop at a time, where it will: its mark a lit px, then a ring of four about it)
      'if(waterRain>.01){vec2 pr=floor(p*'+f(W.px)+'),rc=floor(pr/'+f(R.cell)+');float rt=t*'+f(R.rate)+'+wh(rc+9.)*7.,rn=floor(rt),rp=rt-rn;vec2 rl=pr-rc*'+f(R.cell)+'-1.-floor(vec2(wh(rc+rn*.37+3.),wh(rc+rn*.61+5.))*'+f(R.cell-2)+');float md=abs(rl.x)+abs(rl.y);'+
      'c=mix(c,lt,a*'+f(R.a)+'*step(1.-waterRain*'+f(R.share)+',wh(rc+rn*.17+1.))*(step(md,.5)*step(rp,.4)+step(abs(md-1.),.5)*step(.4,rp)*step(rp,.8)));}'+
      // (the glints: short streaks, each on its own time, on the crests; more of them on a small running water)
      'vec2 gc=vec2(floor(p.x/'+f(W.glint.len)+'),floor(p.y*'+f(W.px)+'));float gr=wh(gc),gt=fract(t*'+f(W.glint.rate)+'+gr*7.);watG_=max(as*step(0.,h),ar*step(0.,rr))*step(1.-'+f(W.glint.share)+'*mix(1.,mix('+f(X.spark)+',1.,big),run),wh(gc+floor(t*'+f(W.glint.rate)+'+gr*7.)))*sin(gt*3.1416);'+
      // (the foam, by the bank only: its edge in and out with the swell, ragged; and the one before it, going out; a thin still line on running water)
      'if(d>'+f(W.foam.at+W.foam.lap+W.foam.back*1.5+2)+')return c;float sw=sin(t*'+f(W.foam.rate)+'+wn(p*.06)*9.)*st,ed='+f(W.foam.at)+'+'+f(W.foam.lap)+'*sw+(wn(p*.55)-.5)*1.6,f1=step(d,ed)*step(.25,wn(p*1.1+3.)+.25*sw),bk=ed+'+f(W.foam.back)+'*(1.-sw*.5),f2=step(abs(d-bk),.6)*step(.5,wn(p*.8-t*.15))*st;'+
      'return mix(c,lt,a*lk.w*mix(1.,'+f(X.foam)+',run)*max(f1*'+f(W.foam.a)+',f2*'+f(W.foam.b)+'));}\n'},
  // (after its lights: the sky in it by how low you look along it (amb: the hour's own light; its biome's colour of it, and how
  //  much), and the light's glints: the sun's or the moon's where no shadow lies and as the sky shows it (waterDull), a lamp's
  //  (vLampF), as its biome glints)
  lit(){const W=WORLD3D.water,f=v=>v.toFixed(4);
    return 'if(wat_>0.){vec3 wv_=normalize((viewMatrix*vec4(watN_,0.)).xyz),we_=normalize(vViewPosition);float wf_=pow(1.-clamp(dot(wv_,we_),0.,1.),'+f(W.sky.pow)+')*'+f(W.sky.a)+'*watS_.a*wat_;wf_=min(1.,floor(wf_*'+f(W.steps*4)+'+.5)/'+f(W.steps*4)+');outgoingLight=mix(outgoingLight,amb*watS_.rgb,wf_);vec3 wl_=vLampF;float ws_=0.;\n'+
      '#if NUM_DIR_LIGHTS > 0\nwl_+=directionalLights[0].color*'+f(W.glint.sun)+'*sun_*ml_*(1.-waterDull);ws_=pow(max(dot(wv_,normalize(directionalLights[0].direction+we_)),0.),'+f(W.shine[0])+')*wat_;ws_=floor(ws_*'+f(W.steps)+'+.35)/'+f(W.steps)+'*'+f(W.shine[1])+';\n#endif\n'+
      'outgoingLight+=wl_*watK_*(watG_*'+f(W.glint.a)+'+ws_);}\n'}
};
